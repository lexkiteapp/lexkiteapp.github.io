// preflight (docs/plans/ci-repeat-fail.md §3): (a) bảng §2 đủ trong preflight.rules.json · (b) kho giả có YAML hỏng/khoá JSON trùng/dấu xung đột → đỏ đúng mục, nhánh cũ → đỏ stale-main
// (c) bước treo bị giết đúng hạn, thoát 2 · (d) cây làm việc không đổi sau khi chạy (bước lỡ ghi tệp → hoàn nguyên + báo).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), PF = path.join(ROOT, 'scripts/preflight.mjs');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ preflight: ' + m); } };
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/preflight.rules.json'), 'utf8')), ids = new Set(RULES.rules.map(r => r.id));

// (a) mỗi dòng của bảng §2 có mặt; mọi lệnh trỏ tới tệp có thật; mẫu đường dẫn khớp đúng chỗ
const REQUIRED = ['stale-main', 'no-conflict-markers', 'json-dupkeys', 'workflow-yaml', 'ci-policy', 'required-gate', 'zizmor', 'size-budget', 'budget-shape', 'cpack-pr-clean', 'js-budget', 'big-data',
  'token-drift', 'token-contrast', 'docs-budget', 'vi-lint', 'syntax-check', 'is-main-guard', 'content-qa-gate', 'content-check', 'gen-pr-clean', 'factory-test', 'affected-tests'];
for (const id of REQUIRED) ok(ids.has(id), `thiếu dòng "${id}" trong scripts/preflight.rules.json (bảng §2)`);
for (const r of RULES.rules) for (const c of [r.cmd, r.fallback].filter(Boolean)) {
  const f = c.slice(1).find(a => /\.(m?js|py|sh)$/.test(a)); if (f) ok(fs.existsSync(f.replaceAll('{PF}', path.join(ROOT, 'scripts'))), `${r.id}: không có ${f}`);
}
const runs = f => new Set(spawnSync('node', [PF, '--list', '--files', f], { encoding: 'utf8' }).stdout.split('\n').map(l => l.split(/\s/)[0]).filter(Boolean));
ok(runs('.github/workflows/a.yml').has('workflow-yaml') && !runs('web/js/a.js').has('workflow-yaml'), 'workflow-yaml chỉ chạy khi đổi .github/**');
ok(runs('web/js/app.js').has('size-budget') && !runs('docs/a.md').has('size-budget'), 'size-budget chạy khi đổi web/**');
ok(runs('scripts/factory/audio.mjs').has('is-main-guard') && runs('anything').has('json-dupkeys'), 'is-main-guard theo *.mjs, json-dupkeys luôn chạy');

// --- kho giả
const sh = (cwd, ...a) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd, encoding: 'utf8' });
const mk = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-')); sh(d, 'init', '-q', '-b', 'main'); return d; };
const put = (d, f, t) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); };
const commit = (d, m) => { sh(d, 'add', '-A'); sh(d, 'commit', '-q', '-m', m); };
const GOOD = 'name: x\non: { push: { branches: [main] } }\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo hi\n';
const TMPS = [];
const rulesFile = (extra, keep) => {   // bản rút gọn của bảng thật, lệnh trỏ tuyệt đối vào ROOT (các cổng đọc tệp theo cwd = kho giả)
  const rules = RULES.rules.filter(r => keep.includes(r.id)).map(r => r.cmd ? { ...r, cmd: r.cmd.map(a => /^scripts\//.test(a) ? path.join(ROOT, a) : a) } : r);
  const f = path.join(os.tmpdir(), `pfr-${process.pid}-${Math.random().toString(36).slice(2)}.json`); fs.writeFileSync(f, JSON.stringify({ ...RULES, rules: [...rules, ...extra] })); TMPS.push(f); return f;
};
const pf = (cwd, rf, ...a) => { const t = Date.now(), r = spawnSync('node', [PF, '--rules', rf, '--no-fetch', ...a], { cwd, encoding: 'utf8', timeout: 60000 }); return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), ms: Date.now() - t }; };
const porcelain = d => sh(d, 'status', '--porcelain=v1', '-uall').stdout;

const d = mk(); put(d, '.github/workflows/ok.yml', GOOD); put(d, 'data/ok.json', '{"a":1}\n'); put(d, 'docs/INDEX.md', 'x\n'); commit(d, 'base');
const rf = rulesFile([], ['no-conflict-markers', 'json-dupkeys', 'workflow-yaml']);
const g = pf(d, rf, '--base', 'HEAD');
ok(g.code === 0 && /preflight OK/.test(g.out), `kho sạch phải xanh (thoát ${g.code}): ${g.out.slice(-300)}`);

// (b) ba lỗi cùng lúc → đúng ba mục đỏ
put(d, '.github/workflows/bad.yml', 'name: x\non: { push: { branches: [main] } }\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: bash s.sh "Bản sinh: gói dịch"\n');
put(d, 'infra/dup.json', '{"a":1,"a":2}\n'); put(d, 'notes.txt', 'x\n<<<<<<< HEAD\na\n=======\nb\n>>>>>>> main\n');
sh(d, 'add', '-A');   // các cổng đọc tệp ĐÃ theo dõi (git ls-files)
const before = porcelain(d), b = pf(d, rf, '--base', 'HEAD');
ok(b.code === 1, `lỗi phải thoát 1 (được ${b.code}): ${b.out.slice(-300)}`);
if (/CHƯA CHẠY: workflow-yaml/.test(b.out)) console.log('⚠ preflight: máy này không có PyYAML → bỏ qua kiểm workflow-yaml trong test');
else ok(/✗ workflow-yaml/.test(b.out), 'YAML hỏng phải làm đỏ workflow-yaml');
ok(/✗ json-dupkeys/.test(b.out), 'khoá JSON trùng phải làm đỏ json-dupkeys');
ok(/✗ no-conflict-markers/.test(b.out), 'dấu xung đột phải làm đỏ no-conflict-markers');
ok(porcelain(d) === before, '(d) git status phải y nguyên sau khi chạy preflight');
const only = pf(d, rf, '--base', 'HEAD', '--only', 'json-dupkeys');
ok(/✗ json-dupkeys/.test(only.out) && !/workflow-yaml|no-conflict/.test(only.out), '--only chỉ chạy mục được chọn');

// nhánh cũ so main: main đổi docs/INDEX.md sau điểm rẽ nhánh, nhánh sửa docs/** → đỏ stale-main
const s = mk(); put(s, 'docs/INDEX.md', 'a\n'); put(s, 'docs/x.md', 'a\n'); commit(s, 'base'); sh(s, 'checkout', '-q', '-b', 'topic');
sh(s, 'checkout', '-q', 'main'); put(s, 'docs/INDEX.md', 'b\n'); commit(s, 'main moves'); sh(s, 'checkout', '-q', 'topic'); put(s, 'docs/x.md', 'b\n');
const srf = rulesFile([], ['stale-main']), st = pf(s, srf, '--base', 'main');
ok(st.code === 1 && /✗ stale-main/.test(st.out) && /docs\/INDEX\.md/.test(st.out), `nhánh cũ phải đỏ stale-main: ${st.out.slice(-250)}`);
sh(s, 'merge', '-q', '--no-edit', 'main'); const st2 = pf(s, srf, '--base', 'main');
ok(st2.code === 0, `sau khi merge main phải xanh: ${st2.out.slice(-250)}`);

// (c) bước treo bị giết đúng hạn → CHƯA CHẠY, thoát 2 (không xanh, không đỏ)
const hang = rulesFile([{ id: 'hang', when: ['always'], cmd: ['node', '-e', 'setInterval(() => {}, 1000)'] }], []), h = pf(d, hang, '--base', 'HEAD', '--files', 'x', '--step', '1');
ok(h.code === 2 && /CHƯA CHẠY: hang/.test(h.out), `bước treo phải thoát 2 + CHƯA CHẠY (được ${h.code}): ${h.out.slice(-200)}`);
ok(h.ms < 15000, `bước treo phải bị giết sau ~1 s (mất ${h.ms} ms)`);

// (d) bước lỡ ghi tệp → hoàn nguyên + báo, cây làm việc không đổi
const w = rulesFile([{ id: 'writer', when: ['always'], cmd: ['node', '-e', "const fs=require('fs');fs.writeFileSync('stray.txt','x');fs.appendFileSync('data/ok.json','\\n')"] }], []);
const pre = porcelain(d), wr = pf(d, w, '--base', 'HEAD', '--files', 'x');
ok(/đã hoàn nguyên/.test(wr.out) && porcelain(d) === pre && !fs.existsSync(path.join(d, 'stray.txt')), `bước ghi tệp phải được hoàn nguyên: ${wr.out.slice(-250)}`);

for (const x of [d, s, ...TMPS]) fs.rmSync(x, { recursive: true, force: true });
if (bad) process.exit(1); console.log('✓ preflight: bảng §2 đủ, kho giả đỏ đúng mục, bước treo bị giết (thoát 2), cây làm việc không đổi');
