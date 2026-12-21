// ♿ Cổng tĩnh: nút chỉ có biểu tượng (emoji / ký hiệu / SVG, không chữ) PHẢI có tên truy cập (aria-label, title hoặc chữ ẩn).
// Quét mã nguồn web/app/index.html + web/js/**/*.js (chuỗi mẫu tạo HTML).  Nút nghe (data-speak…) được app.js tự gắn nhãn lúc chạy nên bỏ qua.
// Chạy: node scripts/test/icon-labels.mjs (cũng chạy trong unit.mjs).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../web/', import.meta.url)), files = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!/^(i18n|lib|node_modules)$/.test(f.name)) walk(p); } else if (/\.(js|html)$/.test(f.name) && f.name !== 'sw.js') files.push(p); } };
walk(path.join(root, 'js')); files.push(path.join(root, 'app/index.html'));
const hasText = s => /[\p{L}\p{N}]/u.test(s.replace(/\$\{[^}]*\}/g, 'X').replace(/<[^>]*>/g, '').replace(/&[#\w]+;/g, '')); // chữ/số thật (kể cả ${…} = nội dung động)
const found = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'), rel = path.relative(root, f);
  for (const m of src.matchAll(/<button\b([^>]*)>([\s\S]{0,200}?)<\/button>/g)) {
    const attrs = m[1], inner = m[2];
    if (/data-(speak|saysent|say|speak-text|slow)\b/.test(attrs)) continue; // app.js labelSay() tự gắn nhãn "Nghe: …" lúc chạy
    if (/aria-label|aria-labelledby|\btitle=|\bhidden\b/.test(attrs)) continue;
    if (/<span[^>]*\bid=/.test(inner)) continue; // span điền chữ bằng JS
    if (/\$\{/.test(inner) && !/^\s*\$\{[^}]*\}\s*$/.test(inner)) continue; // có nội dung động trộn chữ
    if (/class="[^"]*sr-only|visually-hidden/.test(inner)) continue;
    if (/\$\{[^}]*\}/.test(inner) && hasText(inner.replace(/\$\{[^}]*\}/g, ''))) continue;
    const plain = inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, '').trim();
    if (hasText(plain) || /<(span|b|i|strong)[^>]*>[^<]*[\p{L}]/u.test(inner)) continue;
    if (!plain && !/<svg|<img/.test(inner)) continue; // nút rỗng do JS điền sau – ngoài phạm vi tĩnh
    if (/<img[^>]*alt="[^"]+"/.test(inner)) continue;
    if (/id="tlBtn"/.test(attrs) || (rel === 'js/site-ui.js' && inner === '×')) continue; // nhãn gắn lúc chạy (hubs.js updateExamChip / site-ui.js setAttribute)
    found.push(rel + ' :: ' + m[0].replace(/\s+/g, ' ').slice(0, 90));
  }
}
for (const x of found) console.log('✗ nút biểu tượng thiếu aria-label/title:', x);
console.log(found.length ? `✗ icon-labels: ${found.length} nút thiếu nhãn` : '✓ icon-labels: mọi nút chỉ có biểu tượng đều có tên truy cập');
if (found.length) process.exitCode = 1;
