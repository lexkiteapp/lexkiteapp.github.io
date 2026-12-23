// ♿ Ô nhập / ô chọn trong màn người học phải có TÊN cho trình đọc màn hình (WCAG 1.3.1, 4.1.2): aria-label / aria-labelledby / title / placeholder,
// nằm trong <label>, hoặc có <label for="id">. Trước đây ô điền đáp án của đề đọc/nghe (qengine.js) và bài mẫu câu (phrases-model.js) chỉ đọc là "ô nhập" –
// không biết đang ở câu số mấy. Cổng tĩnh trên mẫu HTML trong web/js (bỏ admin, vendor, i18n); axe.js chỉ chạy vài màn và không tới các đề thi.
// KNOWN: chỗ đã có nhãn theo cách máy quét không thấy (hàm dựng hàng bọc <label>) – chỉ được GIẢM. Chạy: node scripts/test/field-labels.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../web/js/', import.meta.url));
const KNOWN = { // file → số ô máy quét chưa thấy nhãn
  'settings.js': 11,     // row()/slide() tự gắn aria-label + <label for> / bọc <label class="set-row"> lúc dựng hàng
  'goal.js': 5,          // fld() và <label id="gTargetF"> bọc ô (nhãn nằm ở hàm dựng)
  'deck-page.js': 1,     // ô chỉ đọc chứa liên kết chia sẻ, ngay dưới tiêu đề hộp thoại
  'phrases-model.js': 1, // ô chữ cái (slot) của bài ghép chữ
};
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/^(vendor|i18n)$/.test(e.name) ? [] : walk(path.join(d, e.name))) : /\.js$/.test(e.name) && !/^admin/.test(e.name) ? [path.join(d, e.name)] : []);
const OPEN = /<(input|select|textarea)\b/g;
// Thuộc tính của thẻ mở: quét tay tới dấu ">" đầu tiên nằm NGOÀI mọi ${…} (regex lồng nhau cho việc này dễ quay lui theo cấp số nhân)
const attrsAt = (src, i) => { let depth = 0; for (let j = i; j < src.length && j < i + 4000; j++) { const c = src[j]; if (c === '$' && src[j + 1] === '{') { depth++; j++; } else if (depth && c === '{') depth++; else if (depth && c === '}') depth--; else if (!depth && c === '>') return src.slice(i, j); } return null; };
export function unlabeled(src) {
  const out = [];
  for (const m of src.matchAll(OPEN)) {
    const a = attrsAt(src, m.index + m[0].length); if (a == null) continue;
    if (/type="(hidden|checkbox|radio|submit|button)"/.test(a) || /tabindex="-1"/.test(a)) continue; // ô chọn nằm trong <label>; bẫy bot ẩn
    if (/aria-label|aria-labelledby|\btitle=|placeholder=/.test(a)) continue;
    const id = (/\bid="([^"]+)"/.exec(a) || [])[1];
    if (id && src.includes(`for="${id}"`)) continue;
    const before = src.slice(Math.max(0, m.index - 300), m.index);
    if (before.lastIndexOf('<label') > before.lastIndexOf('</label')) continue;
    out.push({ line: src.slice(0, m.index).split('\n').length, tag: m[1], attrs: a.trim().slice(0, 80) });
  }
  return out;
}
let fails = 0, n = 0, total = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
// tự kiểm máy quét
ok(unlabeled('<input class="gap" data-qn="${it.n}">').length === 1 && unlabeled('<input class="gap" aria-label="${t(\'Câu {n}\', { n: it.n })}">').length === 0, 'máy quét: ô không tên bị bắt, có aria-label thì qua');
ok(unlabeled('<label>Tên <input id="a"></label><label for="b">x</label><select id="b"></select><input type="checkbox"><textarea placeholder="x"></textarea>').length === 0, 'máy quét: <label> bọc / for= / ô chọn / placeholder đều tính là có tên');
for (const f of walk(ROOT)) {
  const rel = path.relative(ROOT, f), hits = unlabeled(fs.readFileSync(f, 'utf8')), max = KNOWN[rel] || 0; total += hits.length;
  ok(hits.length <= max, `web/js/${rel}: ${hits.length} ô nhập/chọn không có tên (cho phép ${max}) – thêm aria-label: ${hits.slice(0, 4).map(h => `dòng ${h.line} <${h.tag} ${h.attrs}>`).join(' · ')}`);
  if (rel in KNOWN) ok(hits.length === max, `web/js/${rel}: còn ${hits.length} < ${max} – hạ số trong KNOWN (cổng chỉ đi xuống)`);
}
console.log(fails ? `✗ field-labels: ${fails}/${n} lỗi` : `✓ field-labels: ${n} kiểm tra – ô nhập/chọn của màn học đều có tên (còn ${total} chỗ đã biết)`);
process.exitCode = fails ? 1 : 0;
