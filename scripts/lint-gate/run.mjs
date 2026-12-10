// Cổng ratchet: ESLint (lỗi thật) + jscpd (chép-dán) + knip (scripts/, functions/). Chỉ đỏ khi số đếm TĂNG so với baseline.json.
//   LINT_DEPS=<thư mục có node_modules> node scripts/lint-gate/run.mjs [--write]   (CI: .github/workflows/code-gate.yml)
//   node scripts/lint-gate/run.mjs --self   → kiểm phần so sánh (không cần cài gì)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

/** Khoá tăng so với ngưỡng (khoá mới = ngưỡng 0). */
export const grown = (now, base) => Object.entries(now).filter(([k, v]) => v > (base[k] || 0)).map(([k, v]) => `${k}: ${v} > ${base[k] || 0}`);

const DIR = 'scripts/lint-gate', BASE = `${DIR}/baseline.json`, OUT = 'out/lint-gate';
const bin = n => path.join(path.resolve(process.env.LINT_DEPS || '.'), 'node_modules/.bin', n);
const run = (cmd, args) => { // eslint/knip thoát 1 khi có phát hiện – vẫn đọc kết quả; thoát khác = công cụ hỏng
  try { return execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 }); }
  catch (e) { if (e.status === 1 && e.stdout) return e.stdout; throw new Error(`${path.basename(cmd)} lỗi (${e.status}): ${String(e.stderr || e.message).slice(0, 800)}`); }
};
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

function eslint() {
  const counts = {}, list = [];
  for (const f of JSON.parse(run(bin('eslint'), ['-c', `${DIR}/eslint.config.mjs`, '-f', 'json', '.']))) {
    const file = path.relative(process.cwd(), f.filePath);
    for (const m of f.messages) { const rule = m.ruleId || 'parse'; bump(counts, `${rule} ${file}`); list.push({ rule, file, line: m.line, message: m.message }); }
  }
  return { counts, list };
}
function jscpd() {
  run(bin('jscpd'), ['-c', `${DIR}/jscpd.json`, '-o', `${OUT}/jscpd`, '.']);
  const r = JSON.parse(fs.readFileSync(`${OUT}/jscpd/jscpd-report.json`, 'utf8'));
  return { counts: { lines: r.statistics.total.duplicatedLines }, list: r.duplicates.map(d => ({ lines: d.lines, a: `${d.firstFile.name}:${d.firstFile.start}`, b: `${d.secondFile.name}:${d.secondFile.start}` })) };
}
function knip() {
  const r = JSON.parse(run(bin('knip'), ['-c', `${DIR}/knip.json`, '--include', 'files,exports,unlisted,unresolved,duplicates', '--reporter', 'json', '--no-progress']));
  const counts = {}, list = [];
  for (const f of r.files || []) { bump(counts, `files ${f}`); list.push({ type: 'files', file: f }); }
  for (const i of r.issues || []) for (const [type, v] of Object.entries(i)) {
    if (!Array.isArray(v) || !v.length) continue;
    bump(counts, `${type} ${i.file}`, v.length); list.push({ type, file: i.file, names: v.flat().map(x => x.name || x) });
  }
  return { counts, list };
}

if (process.argv.includes('--self')) {
  const g = grown({ a: 2, b: 1, c: 1 }, { a: 2, b: 3 });
  if (g.join() !== 'c: 1 > 0' || grown({ a: 3 }, { a: 2 }).length !== 1) { console.error('✗ lint-gate --self', g); process.exit(1); }
  console.log('✓ lint-gate --self');
} else if (process.argv[1] && process.argv[1].endsWith(path.join('lint-gate', 'run.mjs'))) {
  fs.mkdirSync(OUT, { recursive: true });
  const res = { eslint: eslint(), jscpd: jscpd(), knip: knip() };
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(res, null, 1));
  const now = Object.fromEntries(Object.entries(res).map(([k, v]) => [k, Object.fromEntries(Object.entries(v.counts).sort())]));
  fs.writeFileSync(`${OUT}/baseline.json`, JSON.stringify(now, null, 1) + '\n'); // bản đo được – chép đè baseline.json khi số GIẢM
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  console.log(`lint-gate: eslint ${sum(now.eslint)} · dòng lặp ${now.jscpd.lines} · knip ${sum(now.knip)}`);
  if (process.argv.includes('--write')) { fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + '\n'); process.exit(0); }
  const base = JSON.parse(fs.readFileSync(BASE, 'utf8'));
  const bad = Object.keys(now).flatMap(k => grown(now[k], base[k] || {}).map(x => `${k} ${x}`));
  for (const b of bad) console.error('✗', b);
  for (const m of res.eslint.list) if (bad.some(b => b.startsWith(`eslint ${m.rule} ${m.file}:`))) console.error(`  ${m.file}:${m.line} ${m.message}`);
  console.log(bad.length ? `✗ lint-gate: ${bad.length} mục TĂNG so với baseline (danh sách đầy đủ: artifact lint-gate)` : '✓ lint-gate: không tăng');
  process.exit(bad.length ? 1 : 0);
}
