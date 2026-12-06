// Test dữ liệu xếp lớp khóa đích: 5 ngôn ngữ × 40 câu (10/cấp), chuẩn hoá 3 khuôn nguồn, ngưỡng 80 % (8/10 qua, 7/10 trượt), gói đã dựng khớp nguồn.
import { TLS, PACKS, LEVELS, passes, normalize, validate, build } from '../target/placement-pack.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) bad++; };
ok(passes(8, 10) && !passes(7, 10) && passes(10, 10) && !passes(0, 0), 'ngưỡng: 8/10 qua, 7/10 trượt, 0 câu không qua');
for (const tl of TLS) { const b = build(tl); ok(!b.errs.length && b.items.length === 40, `${tl}: 40 câu hợp lệ${b.errs.length ? ' – ' + b.errs[0] : ''}`); if (PACKS.includes(tl)) ok(fs.existsSync(b.file) && fs.readFileSync(b.file, 'utf8') === b.text, `${tl}: gói web/cpack/tl-placement/${tl}.js khớp nguồn`); else ok(!fs.existsSync(b.file), `${tl}: chưa có màn → không dựng gói mồ côi`); }
const n = normalize({ items: [{ id: 'x', lv: 'A1', s: 'a ___', a: 'b', o: ['c', 'b', 'd', 'e'], en: 'e' }, { id: 'y', level: 'B2', q: 'q ___', a: 2, o: [1, 2, 3, 4], en: 'e' }] });
ok(n[0].a === 1 && n[0].l === 'A1' && n[0].q === 'a ___' && n[1].a === 2 && n[1].l === 'B2', 'normalize: khuôn {lv,s,a:chữ} và {level,q,a:chỉ số}');
ok(validate('t', [{ id: 'z', l: 'A1', q: 'no blank', o: ['a', 'a', 'b', 'c'], a: 9, en: '' }]).length >= 4, 'validate bắt: thiếu ___, phương án trùng, đáp án lạ, thiếu en, thiếu câu');
ok(LEVELS.join() === 'A1,A2,B1,B2', 'bốn cấp A1–B2');
process.exit(bad ? 1 : 0);
