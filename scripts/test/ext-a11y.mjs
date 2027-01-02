// ♿ Trợ năng add-on (docs/CWS-FEATURED.md §2, tiêu chí Featured): mọi nút chỉ có biểu tượng (🔊 🐢 ← × …) phải có tên đọc được (aria-label) – title một mình chưa đủ cho trình đọc màn hình.
// Quét các nút <button …>biểu-tượng</button> trong content.js / popup.html / popup.js / newtab.html / newtab.js / nt-quiz.js; nút có chữ hoặc ${tx(…)} không bị tính. Chạy trong npm test.
import fs from 'node:fs';
const FILES = ['content.js', 'popup.html', 'popup.js', 'newtab.html', 'newtab.js', 'nt-quiz.js'], bad = []; let nb = 0;
for (const f of FILES) {
  const s = fs.readFileSync('extension/' + f, 'utf8'), re = /<button\b([^>]*)>([^<]{1,12})<\/button>/g; let m;
  while ((m = re.exec(s))) {
    const txt = m[2].trim(); if (!txt || /\$\{/.test(txt) || /[A-Za-zÀ-ỹ]{2,}/.test(txt)) continue; // có chữ / chữ dịch → có tên
    nb++; if (!/aria-label="[^"]+"/.test(m[1])) bad.push(`${f}:${s.slice(0, m.index).split('\n').length} ${m[0].slice(0, 90)}`);
  }
}
if (nb < 8) { console.error(`✗ ext-a11y: chỉ thấy ${nb} nút biểu tượng (< 8) – bộ quét hỏng hoặc nút bị xoá`); process.exit(1); }
if (bad.length) { console.error('✗ ext-a11y: nút biểu tượng thiếu aria-label:\n- ' + bad.join('\n- ')); process.exit(1); }
const cs = fs.readFileSync('extension/content.js', 'utf8');
if (!/e\.key === 'Escape'/.test(cs)) { console.error('✗ ext-a11y: Esc không còn đóng thẻ tra từ'); process.exit(1); }
console.log(`✓ ext-a11y: ${nb} nút biểu tượng đều có aria-label; Esc đóng thẻ`);
