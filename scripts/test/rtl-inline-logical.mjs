// ↔️ RTL (ar): style nội tuyến trong mẫu HTML của màn người học phải dùng thuộc tính LOGIC (margin/padding/border-inline-start|end, text-align:start|end),
// không dùng left/right vật lý. Lỗi thật đã sửa: 49 chỗ ở 26 file – ở giao diện tiếng Ả Rập, đoạn văn/tóm tắt vẫn căn trái (text-align:left),
// nút/nhãn bị đẩy sai phía (margin-left:auto), danh sách thụt lề phía không có dấu đầu dòng (padding-left), vạch nhấn trích dẫn nằm sai cạnh (border-left).
// Thuộc tính logic cho kết quả Y HỆT ở LTR. rtl-i18n.mjs canh icon có hướng + bản dịch; file này canh hướng bố cục. Cổng tĩnh, < 1 s.
// KNOWN chỉ được giảm. Chạy: node scripts/test/rtl-inline-logical.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../web/js/', import.meta.url));
const KNOWN = { // file → số chỗ còn dùng left/right có lý do
  'method.js': 1,   // border-left-color: đổi màu vạch của lớp .tip (style.css đặt border-left vật lý) – đổi cùng lúc với CSS
  'speaking.js': 1, // như trên
};
const BAD = /\b(?:margin|padding|border)-(?:left|right)\b|text-align:\s*(?:left|right)\b|float:\s*(?:left|right)\b/g;
export const physical = src => [...src.matchAll(/style="([^"]*)"/g)].flatMap(m => (m[1].match(BAD) || []).map(p => ({ line: src.slice(0, m.index).split('\n').length, p })));
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/^(vendor|i18n)$/.test(e.name) ? [] : walk(path.join(d, e.name))) : /\.js$/.test(e.name) && !/^admin/.test(e.name) ? [path.join(d, e.name)] : []);
let fails = 0, n = 0, total = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
ok(physical('<p style="margin:0;padding-left:1rem;text-align: right">').length === 2 && physical('<p style="margin-inline-start:auto;text-align:start;border-inline-start:3px solid red;left:0">').length === 0, 'máy quét: bắt left/right vật lý, cho qua thuộc tính logic');
for (const f of walk(ROOT)) {
  const rel = path.relative(ROOT, f), hits = physical(fs.readFileSync(f, 'utf8')), max = KNOWN[rel] || 0; total += hits.length;
  ok(hits.length <= max, `web/js/${rel}: ${hits.length} style nội tuyến dùng left/right (cho phép ${max}) – đổi sang -inline-start/-inline-end, text-align:start/end: ${hits.slice(0, 5).map(h => `dòng ${h.line} ${h.p}`).join(' · ')}`);
  if (rel in KNOWN) ok(hits.length === max, `web/js/${rel}: còn ${hits.length} < ${max} – hạ số trong KNOWN (cổng chỉ đi xuống)`);
}
console.log(fails ? `✗ rtl-inline-logical: ${fails}/${n} lỗi` : `✓ rtl-inline-logical: ${n} kiểm tra – style nội tuyến của màn học dùng thuộc tính logic (còn ${total} chỗ đã biết)`);
process.exitCode = fails ? 1 : 0;
