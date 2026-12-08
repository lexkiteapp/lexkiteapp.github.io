#!/usr/bin/env node
// preflight (08/12/2026, docs/plans/ci-repeat-fail.md §3): MỘT lệnh CHỈ ĐỌC, ≤ 90 s, chạy đúng các cổng hay làm CI đỏ lặp theo tệp đã đổi so với main.
// Dùng: npm run preflight [-- --base real/main] [--no-fetch] [--only id,id] [--skip id,id] [--files a,b] [--list] [--step 20] [--budget 90] [--rules file]
// Thoát 0 = xanh · 1 = có mục đỏ · 2 = có bước CHƯA CHẠY (quá giờ / thiếu công cụ), không đỏ. Không ghi tệp (bước nào lỡ ghi → hoàn nguyên + báo). Bảng cổng: scripts/preflight.rules.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const has = k => argv.includes('--' + k);
const opt = (k, d = '') => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const list = k => opt(k).split(',').filter(Boolean);

const git = (args, o = {}) => { const r = spawnSync('git', args, { encoding: o.buf ? 'buffer' : 'utf8', maxBuffer: 1 << 28, timeout: o.timeout || 15000 }); return r.status === 0 ? (o.buf || o.raw ? r.stdout : r.stdout.trim()) : null; };
const glob = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '\u0001').replace(/\*\*/g, '\u0002').replace(/\*/g, '[^/]*').replace(/\u0001/g, '(?:.*/)?').replace(/\u0002/g, '.*') + '$');
const matches = (file, globs) => globs.some(g => g === 'always' || glob(g).test(file));

const RULES = JSON.parse(fs.readFileSync(opt('rules', path.join(HERE, 'preflight.rules.json')), 'utf8'));
if (has('list')) { const fs_ = list('files'); for (const r of RULES.rules) if (!fs_.length || fs_.some(f => matches(f, r.when))) console.log(`${r.id.padEnd(20)} ${r.when.join(' ')}`); process.exit(0); }   // --list [--files a,b]: bảng cổng (hoặc chỉ cổng sẽ chạy cho các tệp đó)

const T0 = Date.now(), BUDGET = +opt('budget', RULES.total || 90) * 1000, STEP = +opt('step', RULES.stepTimeout || 20) * 1000;
const secs = (t = T0) => ((Date.now() - t) / 1000).toFixed(1);

// Công cụ Python (PyYAML cho workflow-yaml) có thể nằm ở venv của máy dev
const venv = path.join(os.homedir(), '.config/lexkite/venv312/bin');
const ENV = { ...process.env, PATH: fs.existsSync(path.join(venv, 'python3')) ? `${venv}:${process.env.PATH}` : process.env.PATH };

// --- nhánh gốc + tệp đã đổi
let base = opt('base');
if (!base) base = ['real/main', 'upstream/main', 'origin/main', 'main'].find(r => git(['rev-parse', '--verify', '-q', r + '^{commit}'])) || '';
if (base && /^[\w.-]+\/[\w.-]+$/.test(base) && !has('no-fetch') && !argv.includes('--files')) { const [rem, br] = base.split('/'); if (git(['remote']).split('\n').includes(rem)) git(['fetch', '-q', rem, br], { timeout: 15000 }) ?? console.log(`ℹ không fetch được ${base} (offline?) – dùng bản đã có`); }
const MB = (base && git(['merge-base', 'HEAD', base])) || base || 'HEAD';
const baseName = /^[0-9a-f]{40}$/.test(base) ? base.slice(0, 10) : base;
const lines = s => (s || '').split('\n').filter(Boolean);
const changed = argv.includes('--files') ? list('files') : [...new Set([...lines(git(['diff', '--name-only', MB])), ...lines(git(['ls-files', '-o', '--exclude-standard']))])].sort();
const sha = git(['rev-parse', '--short', 'HEAD']) || 'no-git';

// --- bảo vệ cây làm việc: bước nào lỡ ghi tệp thì hoàn nguyên (chỉ tệp trước đó sạch) rồi báo
const tree = () => ({ st: git(['status', '--porcelain=v1', '-uall'], { timeout: 30000, raw: true }) ?? '', df: crypto.createHash('sha1').update(git(['diff'], { buf: true, timeout: 30000 }) || '').digest('hex') });
const before = tree(), beforeFiles = new Set(lines(before.st).map(l => l.slice(3)));
const guard = id => {
  const now = tree(); if (now.st === before.st && now.df === before.df) return null;
  const touched = lines(now.st).filter(l => !beforeFiles.has(l.slice(3)));
  for (const l of touched) { const f = l.slice(3); if (l.startsWith('??')) fs.rmSync(f, { force: true }); else git(['checkout', '-q', '--', f]); }
  const after = tree(); const ok = after.st === before.st && after.df === before.df;
  return `${id} ghi ${touched.map(l => l.slice(3)).join(', ') || 'tệp'} (${ok ? 'đã hoàn nguyên' : 'KHÔNG hoàn nguyên được'})`;
};

// --- chạy một lệnh có hạn giờ, giết cả nhóm tiến trình
const run = (cmd, timeoutMs, env) => new Promise(res => {
  const p = spawn(cmd[0], cmd.slice(1), { env: { ...ENV, ...env }, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', killed = false; const add = d => { out = (out + d).slice(-20000); }; p.stdout.on('data', add); p.stderr.on('data', add);
  const timer = setTimeout(() => { killed = true; try { process.kill(-p.pid, 'SIGKILL'); } catch (e) { /* đã thoát */ } }, timeoutMs);
  p.on('error', e => { clearTimeout(timer); res({ code: 127, out: String(e) }); });
  p.on('close', code => { clearTimeout(timer); res({ code: killed ? null : code, out, killed }); });
});

// --- bước dựng sẵn: nhánh cũ so main
const staleMain = () => {
  if (!base) return { ok: true, note: 'không có nhánh gốc để so' };
  const tip = git(['rev-parse', base]); if (!tip || tip === MB) return { ok: true };
  const mainChanged = new Set(lines(git(['diff', '--name-only', MB, base])));
  const hard = [], soft = [];
  for (const s of RULES.sensitive || []) if (mainChanged.has(s.file)) (changed.includes(s.file) || changed.some(f => matches(f, s.with)) ? hard : soft).push(`${s.file} [cổng ${s.gate || '?'}]`);
  if (hard.length) return { ok: false, text: `main đã đổi sau điểm rẽ nhánh: ${hard.join(', ')} → nhánh cũ: các cổng đó sẽ so ngưỡng/mục lục cũ (đỏ lặp #3558: size-budget) – merge ${baseName} vào nhánh trước khi push` };
  return { ok: true, note: soft.length ? `main đã đổi ${soft.join(', ')} (nhánh không đụng cổng liên quan)` : '' };
};

const hasZizmor = () => !!(process.env.ZIZMOR || spawnSync('zizmor', ['--version'], { env: ENV }).status === 0);
const only = list('only'), skip = list('skip');
const sub = c => c.map(a => a.replaceAll('{PF}', HERE).replaceAll('{BASE}', base || 'HEAD').replaceAll('{MB}', MB));
const results = []; let lite = false;
console.log(`preflight ${sha} · gốc ${baseName || '(không có)'} · ${changed.length} tệp đổi · tối đa ${BUDGET / 1000}s`);
const picked = RULES.rules.filter(r => (!only.length || only.includes(r.id)) && !skip.includes(r.id) && (r.when.includes('always') || changed.some(f => matches(f, r.when))));
for (const r of picked) {
  const left = BUDGET - (Date.now() - T0), t = Date.now();
  if (left < 1500) { results.push({ id: r.id, st: 'notrun', why: 'hết 90 s tổng' }); continue; }
  if (r.builtin === 'stale-main') { const s = staleMain(); results.push({ id: r.id, st: s.ok ? 'ok' : 'red', text: s.text, note: s.note, s: secs(t) }); continue; }
  let cmd = r.cmd, note = '';
  if (r.needs === 'zizmor' && !hasZizmor()) { cmd = r.fallback; lite = true; note = 'chưa chạy zizmor thật – bộ kiểm nhẹ (zizmor-lite)'; }
  cmd = sub(cmd);
  const script = cmd.slice(1).find(a => /\.(m?js|py|sh)$/.test(a));
  if (script && !fs.existsSync(script)) { results.push({ id: r.id, st: 'skip', why: `không có ${script}` }); continue; }
  const limit = r.rest ? left : Math.min(r.timeout ? r.timeout * 1000 : STEP, left);
  const x = await run(cmd, limit, r.env);
  const g = guard(r.id), tail = x.out.trim().split('\n').slice(-12).join('\n');
  const missing = x.code === 2 && /No module named|cần python3|command not found|ENOENT/.test(x.out);
  results.push({ id: r.id, st: x.killed ? 'notrun' : missing ? 'notrun' : x.code === 0 ? 'ok' : 'red', why: x.killed ? `quá ${Math.round(limit / 1000)}s – đã giết` : missing ? 'thiếu công cụ' : '', code: x.code, tail, note, guard: g, s: secs(t) });
}

// --- bảng kết quả
const icon = { ok: '✓', red: '✗', notrun: '⏱', skip: '–' };
for (const r of results) {
  const label = r.st === 'notrun' ? `CHƯA CHẠY: ${r.id} (${r.why})` : r.st === 'skip' ? `bỏ qua ${r.id} (${r.why})` : r.id + (r.st === 'red' && r.code != null ? ` (thoát ${r.code})` : '');
  console.log(`${icon[r.st]} ${label}${r.s ? ` ${r.s}s` : ''}${r.note ? ` – ${r.note}` : ''}`);
  if (r.text) console.log('    ' + r.text);
  if (r.st === 'red' && r.tail) console.log(r.tail.split('\n').map(l => '    ' + l).join('\n'));
  if (r.guard) console.log(`    ↺ ${r.guard}`);
}
const end = tree(); let red = results.filter(r => r.st === 'red').length; const notrun = results.filter(r => r.st === 'notrun').length;
if (end.st !== before.st || end.df !== before.df) { red++; console.log('✗ cây làm việc đổi sau preflight (git status khác lúc đầu) – xem `git status`'); }
const ran = results.filter(r => r.st === 'ok' || r.st === 'red').length;
if (red) { console.log(`preflight ĐỎ ${red} mục (${ran} bước, ${secs()}s) – sửa rồi chạy lại trước khi push`); process.exit(1); }
if (notrun) { console.log(`preflight CHƯA ĐỦ: ${notrun} bước chưa chạy (${ran} bước đã xanh, ${secs()}s) – không phải xanh`); process.exit(2); }
console.log(`preflight OK ${sha} ${ran} bước ${secs()}s${lite ? ' (zizmor-lite, chưa chạy zizmor thật)' : ''}`);
