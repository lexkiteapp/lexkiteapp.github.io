#!/usr/bin/env node
// Tệp nặng KHÔNG chạy ở runtime nằm ở kho ngoài lexkite-native-snapshots (docs/STORAGE.md §2c) – cây repo chính giữ ≤ 600 MB (size-guard).
// Khoá infra/offrepo.lock.json: mỗi bộ = thư mục trong repo chính ⇄ assets/<bộ>/ ở kho ngoài, ghim commit + số tệp + sha256 (danh sách "<đường dẫn>\t<sha256 tệp>").
// Dùng:  node scripts/media/offrepo.mjs pull [bộ…]    tải đúng commit ghim vào thư mục cũ (bỏ qua nếu đã khớp); LỖI (exit 1) nếu không tải được hoặc không khớp sha256
//        node scripts/media/offrepo.mjs check [bộ…]   chỉ so thư mục cục bộ với lock (không mạng)
//        node scripts/media/offrepo.mjs push [bộ…]    đẩy thư mục cục bộ lên kho ngoài (lô ≤ 18 MB/commit), ghi lại lock → commit infra/offrepo.lock.json trong PR (cần token ghi: SNAPSHOTS_TOKEN | GITHUB_TOKEN | gh lexkiteapp)
import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), LOCK = path.join(ROOT, 'infra/offrepo.lock.json');
const [cmd = 'pull', ...names] = process.argv.slice(2);
const lock = JSON.parse(fs.readFileSync(LOCK, 'utf8')), sets = names.length ? names : Object.keys(lock.sets);
for (const n of sets) if (!lock.sets[n]) { console.error(`offrepo: không có bộ "${n}" trong ${path.relative(ROOT, LOCK)}`); process.exit(1); }
const walk = (d, b = d) => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), b) : [path.relative(b, path.join(d, e.name))]);
const setFiles = n => walk(path.join(ROOT, lock.sets[n].dir)).filter(f => !lock.sets[n].ext || f.endsWith(lock.sets[n].ext)); // bộ có "ext": chỉ các tệp đuôi đó trong thư mục (phần còn lại ở repo chính)
const fp = n => { const dir = path.join(ROOT, lock.sets[n].dir), l = setFiles(n).map(f => `${f}\t${crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex')}`).sort(); return { count: l.length, sha256: crypto.createHash('sha256').update(l.join('\n')).digest('hex') }; };
const git = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
const token = () => process.env.SNAPSHOTS_TOKEN || process.env.GITHUB_TOKEN || (() => { try { return execFileSync('gh', ['auth', 'token', '--user', 'lexkiteapp'], { encoding: 'utf8' }).trim(); } catch { return ''; } })();
const auth = () => { const t = token(); return t ? ['-c', `http.extraHeader=Authorization: Basic ${Buffer.from('x-access-token:' + t).toString('base64')}`] : []; };
const url = `https://github.com/${lock.repo}.git`, ok = n => { const s = lock.sets[n], f = fp(n); return f.count === s.count && f.sha256 === s.sha256; };
let bad = 0;
if (cmd === 'check') { for (const n of sets) { const g = ok(n); console.log(`offrepo ${n}: ${g ? 'OK' : 'LỆCH'}`); if (!g) bad = 1; } process.exit(bad); }
if (cmd === 'pull') {
  const need = sets.filter(n => !ok(n)); if (!need.length) { console.log(`offrepo: ${sets.join(', ')} đã khớp lock`); process.exit(0); }
  for (const n of need) {
    const s = lock.sets[n], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-off-')), dst = path.join(ROOT, s.dir);
    for (const f of s.ext ? setFiles(n) : []) fs.rmSync(path.join(dst, f), { force: true });
    try { git(tmp, 'init', '-q'); git(tmp, 'remote', 'add', 'o', url); git(tmp, ...auth(), 'fetch', '-q', '--depth', '1', 'o', s.commit); git(tmp, 'checkout', '-q', 'FETCH_HEAD'); }
    catch (e) { console.error(`offrepo: KHÔNG tải được ${n} @ ${s.commit.slice(0, 8)} – ${e.message.split('\n')[0]}`); process.exit(1); }
    const src = path.join(tmp, 'assets', n); if (!s.ext) fs.rmSync(dst, { recursive: true, force: true });
    for (const f of walk(src)) { fs.mkdirSync(path.dirname(path.join(dst, f)), { recursive: true }); fs.copyFileSync(path.join(src, f), path.join(dst, f)); }
    fs.rmSync(tmp, { recursive: true, force: true });
    const f = fp(n); if (f.count !== s.count || f.sha256 !== s.sha256) { console.error(`offrepo: ${n} sau tải ${f.count} tệp ≠ lock ${s.count} (sha256 lệch)`); process.exit(1); }
    console.log(`offrepo: tải ${n} ${f.count} tệp @ ${s.commit.slice(0, 8)}`);
  }
  process.exit(0);
}
if (cmd === 'push') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-off-')); git(tmp, 'init', '-q', '-b', 'main'); git(tmp, 'remote', 'add', 'o', url);
  git(tmp, ...auth(), 'fetch', '-q', '--depth', '1', 'o', 'main'); git(tmp, 'checkout', '-q', '-B', 'main', 'FETCH_HEAD');
  for (const n of sets) { const d = path.join(tmp, 'assets', n); fs.rmSync(d, { recursive: true, force: true }); for (const f of setFiles(n)) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, lock.sets[n].dir, f), path.join(d, f)); } }
  git(tmp, 'add', '-A'); const files = git(tmp, 'status', '--short').split('\n').filter(Boolean).map(l => l.slice(3).replace(/^"|"$/g, ''));
  if (files.length) {
    git(tmp, 'reset', '-q'); let n = 0, sz = 0, batch = [];
    const flush = () => { if (!batch.length) return; git(tmp, 'add', '--', ...batch); git(tmp, '-c', 'user.name=lexkite-bot', '-c', 'user.email=bot@lexkite.com', 'commit', '-qm', `offrepo ${new Date().toISOString().slice(0, 10)} lô ${++n}`); git(tmp, ...auth(), 'push', '-q', 'o', 'main'); batch = []; sz = 0; };
    for (const f of files) { const p = path.join(tmp, f), s = fs.existsSync(p) ? fs.statSync(p).size : 0; if (sz + s > 18e6) flush(); batch.push(f); sz += s; } flush();
  }
  const head = git(tmp, 'rev-parse', 'HEAD').trim();
  for (const n of sets) { const f = fp(n); lock.sets[n] = { ...lock.sets[n], commit: head, count: f.count, sha256: f.sha256 }; }
  fs.writeFileSync(LOCK, JSON.stringify(lock, null, 2) + '\n'); console.log(`offrepo: đẩy ${files.length} thay đổi @ ${head.slice(0, 8)}; lock cập nhật → commit infra/offrepo.lock.json`); process.exit(0);
}
console.error('offrepo: lệnh pull | check | push'); process.exit(1);
