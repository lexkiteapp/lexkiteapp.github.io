// Cổng <img> trong mã app (web/js, web/cpack, web/app): thẻ có src phải có decoding (không chặn luồng chính khi giải mã) và width+height (chống CLS).
// Ngưỡng CHỈ ĐI XUỐNG theo từng tệp (img-dims.baseline.json): thêm thẻ thiếu → đỏ; sửa bớt mà chưa hạ baseline → đỏ (khoá thành quả); baseline không được tăng so với nhánh gốc.
// Bỏ qua: admin*, i18n, vendor, notes. Cập nhật baseline sau khi sửa: node scripts/test/img-dims.mjs --update
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const BL = 'scripts/test/img-dims.baseline.json';
const files = execFileSync('git', ['ls-files', 'web/js', 'web/cpack', 'web/app'], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n')
  .filter(f => /\.(js|html)$/.test(f) && !/\/(i18n|vendor|notes)\/|\/admin/.test(f));
const TAG = /<img\b(?:[^>"'`$]|"[^"]*"|'[^']*'|\$\{[^}]*\}|\$(?!\{))*>/g;
const cur = {};
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8'); let dims = 0, dec = 0;
  for (const m of s.matchAll(TAG)) { const t = m[0]; if (!/\bsrc\s*=/.test(t)) continue; if (!(/\bwidth\s*=/.test(t) && /\bheight\s*=/.test(t))) dims++; if (!/\bdecoding\s*=/.test(t)) dec++; }
  if (dims || dec) cur[f] = { dec, dims };
}
if (process.argv.includes('--update')) { fs.writeFileSync(BL, JSON.stringify(Object.fromEntries(Object.entries(cur).sort()), null, 1) + '\n'); console.log('đã ghi', BL); process.exit(0); }
const base = JSON.parse(fs.readFileSync(BL, 'utf8')), errs = [];
for (const f of new Set([...Object.keys(cur), ...Object.keys(base)])) {
  const c = cur[f] || { dec: 0, dims: 0 }, b = base[f] || { dec: 0, dims: 0 };
  for (const k of ['dec', 'dims']) {
    const lbl = k === 'dec' ? 'thiếu decoding' : 'thiếu width/height';
    if (c[k] > b[k]) errs.push(`${f}: ${c[k]} thẻ <img> ${lbl} > baseline ${b[k]} – thêm ${k === 'dec' ? 'decoding="async"' : 'width/height cố định (chống CLS)'}`);
    else if (c[k] < b[k]) errs.push(`${f}: ${lbl} còn ${c[k]} < baseline ${b[k]} – hạ baseline (node scripts/test/img-dims.mjs --update) để khoá thành quả`);
  }
}
for (const ref of [process.env.SHELL_BASE, 'origin/main', 'real/main'].filter(Boolean)) { // baseline không được tăng so với nhánh gốc
  let o; try { o = JSON.parse(execFileSync('git', ['show', `${ref}:${BL}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { continue; }
  for (const [f, v] of Object.entries(base)) for (const k of ['dec', 'dims']) if (v[k] > ((o[f] || {})[k] || 0)) errs.push(`${BL}: ${f}.${k} ${v[k]} > ${(o[f] || {})[k] || 0} của ${ref} – baseline không được nâng`);
  break;
}
if (errs.length) { console.error('✗ img-dims:\n  - ' + errs.join('\n  - ')); process.exit(1); }
const sum = k => Object.values(cur).reduce((a, v) => a + v[k], 0);
console.log(`✓ img-dims: thẻ <img> thiếu decoding ${sum('dec')} · thiếu width/height ${sum('dims')} (baseline chỉ-giảm, ${Object.keys(cur).length} tệp)`);
