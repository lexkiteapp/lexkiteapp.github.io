// Cổng API chặn luồng chính trên đường TẢI ĐẦU (SHELL sw.js ∪ script nạp ngay trong /app/, xem scripts/lib/gz-canon.mjs):
//  (1) CẤM tuyệt đối (0, không baseline): document.write, XMLHttpRequest, eval/new Function, alert/confirm/prompt – chặn parser/luồng chính hoặc phá CSP.
//  (2) `.innerHTML =` (dựng DOM lớn lúc khởi động) theo từng tệp, baseline CHỈ ĐI XUỐNG (sync-apis.baseline.json): thêm → đỏ; bớt mà chưa hạ baseline → đỏ; baseline không được nâng so với nhánh gốc.
// Hạ baseline sau khi sửa: node scripts/test/sync-apis.mjs --update
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { firstLoadFiles } from '../lib/gz-canon.mjs';
const BL = 'scripts/test/sync-apis.baseline.json';
const BAN = { 'document.write': /document\s*\.\s*write(ln)?\s*\(/g, XMLHttpRequest: /new\s+XMLHttpRequest\b/g, 'eval/new Function': /(?<![\w.$])eval\s*\(|new\s+Function\s*\(/g, 'alert/confirm/prompt': /(?<![\w.$])(alert|confirm|prompt)\s*\(/g };
const IH = /\.innerHTML\s*\+?=(?!=)/g;
const files = firstLoadFiles().map(u => u.replace(/^\//, '')).filter(u => u.endsWith('.js') && fs.existsSync('web/' + u)).sort(), cur = {}, errs = [];
for (const u of files) {
  const s = fs.readFileSync('web/' + u, 'utf8'), code = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"`])\/\/.*$/gm, '$1');
  for (const [name, re] of Object.entries(BAN)) { const n = (code.match(re) || []).length; if (n) errs.push(`web/${u}: ${n}× ${name} trên đường tải đầu (cấm) – dùng DOM API / fetch bất đồng bộ / dialog của app`); }
  const n = (code.match(IH) || []).length; if (n) cur['web/' + u] = n;
}
if (process.argv.includes('--update')) { fs.writeFileSync(BL, JSON.stringify(cur, null, 1) + '\n'); console.log('đã ghi', BL); process.exit(0); }
const base = JSON.parse(fs.readFileSync(BL, 'utf8'));
for (const f of new Set([...Object.keys(cur), ...Object.keys(base)])) {
  const c = cur[f] || 0, b = base[f] || 0;
  if (c > b) errs.push(`${f}: ${c} chỗ .innerHTML= > baseline ${b} – dựng DOM lúc khởi động đắt; dùng gói lười hoặc template/DocumentFragment`);
  else if (c < b) errs.push(`${f}: .innerHTML= còn ${c} < baseline ${b} – hạ baseline (node scripts/test/sync-apis.mjs --update) để khoá thành quả`);
}
for (const ref of [process.env.SHELL_BASE, 'origin/main', 'real/main'].filter(Boolean)) {
  let o; try { o = JSON.parse(execFileSync('git', ['show', `${ref}:${BL}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { continue; }
  for (const [f, v] of Object.entries(base)) if (v > (o[f] || 0)) errs.push(`${BL}: ${f} ${v} > ${o[f] || 0} của ${ref} – baseline không được nâng`);
  break;
}
if (errs.length) { console.error('✗ sync-apis:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log(`✓ sync-apis: ${files.length} tệp tải đầu – 0 document.write/XHR/eval/alert; .innerHTML= ${Object.values(cur).reduce((a, v) => a + v, 0)} chỗ (baseline chỉ-giảm)`);
