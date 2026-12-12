// Cổng độ phủ kho ảnh từ vựng (chỉ đi lên, không nới): không mất ảnh, không thêm nghĩa thiếu ngoài hư từ, không thêm ảnh dùng chung giữa từ anh em,
// mọi ảnh trỏ đúng tệp <h>.webp trên media.lexkite.com. Số nền = đo 12/12 (scripts/vocab-img/coverage.mjs). Thêm ảnh → hạ số nền ở đây.
import assert from 'assert/strict';
import { coverage, FUNC } from '../vocab-img/coverage.mjs';
import { rd } from '../lexicon/lib.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const c = await coverage(), img = JSON.parse(rd('content/lexicon/img.json')).items;

ok(c.withImg >= 10552, `số ảnh không được giảm (${c.withImg} < 10552)`);
ok(c.coverage >= 0.987, `độ phủ ≥ 98,7 % (${c.coverage})`);
ok(c.missing <= 136, `nghĩa thiếu ảnh không được tăng (${c.missing} > 136)`);
// thiếu chỉ được là hư từ (ô khái niệm) hoặc 11 nghĩa đã biết (4 thành ngữ, 4 cụm, 3 từ nhạy cảm cố ý bỏ); nghĩa mới thêm vào kho phải kèm ảnh
const KNOWN = new Set(['hit the books#idiom', 'call it a day#idiom', 'on a shoestring#idiom', 'hustle and bustle#idiom', 'make the most of#collocation', 'take responsibility for#phr', 'keep in touch#phr', 'do harm#phr', 'suicide#n', 'massacre#v', 'behead#v']);
ok(c.missOther.every(k => KNOWN.has(k)), 'nghĩa mới thêm vào kho từ chưa có ảnh: ' + c.missOther.filter(k => !KNOWN.has(k)).join(', '));
ok(c.missFunc.every(k => FUNC.has(k.split('#')[1])), 'missFunc chỉ gồm hư từ');
ok(c.imgNotInLex.length === 0, 'ảnh mồ côi (không còn nghĩa trong kho từ): ' + c.imgNotInLex.slice(0, 5));
// ảnh dùng chung: chỉ 6 nhóm icon đã biết (P1 ở coverage.mjs); nhóm mới = hai từ anh em dùng chung một hình → chặn
const BASE = new Set(['beverage#n,coffee#n,cup#n', 'bulb#n,lamp#n', 'doctor#n,nurse#n', 'guard#n,soldier#n', 'ocean#n,sea#n,wave#n', 'plant#n,potted plant#n']);
for (const g of c.shared) ok(BASE.has(g.join(',')), 'nhóm ảnh dùng chung mới: ' + g.join(', '));
// toàn vẹn từng mục: url = media/vimg/<h>.webp, có webp, có nguồn (ảnh chụp: photo.h + src)
let bad = [];
for (const [k, x] of Object.entries(img)) {
  if (x.photo) { if (!/^[0-9a-f]{16}$/.test(x.photo.h) || !x.photo.src || !x.photo.fmt.includes('webp')) bad.push(k); continue; }
  if (!/^[0-9a-f]{16}$/.test(x.h) || x.url !== `https://media.lexkite.com/vimg/${x.h}.webp` || !(x.fmt || []).includes('webp') || !x.alt || !x.src) bad.push(k);
}
ok(bad.length === 0, 'mục ảnh hỏng: ' + bad.slice(0, 8));
console.log(`vocab-img-coverage: ${n} kiểm tra OK (${c.withImg}/${c.senses} = ${(c.coverage * 100).toFixed(1)} %)`);
