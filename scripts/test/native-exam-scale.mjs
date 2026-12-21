// Native P10: vectors thang điểm TOEIC / TOEFL (native/shared/gen/vectors/exam-scale.json) = đúng code web/js/toeic.js + web/js/toefl.js + bất biến sản phẩm:
// điểm luôn trong thang và đúng bước, không giảm khi đúng nhiều hơn, kỷ lục không tụt, lịch sử có trần (20 / 30 lần), band tổng = trung bình 4 phần làm tròn nửa.
import fs from 'node:fs';
import { examScaleVectors, OUT } from '../native/gen-exam-scale.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = examScaleVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'exam-scale.json cũ – chạy node scripts/native/gen-exam-scale.mjs');
ok(examScaleVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), T = d.toeic, F = d.toefl, half = x => x * 2 === Math.round(x * 2);
ok([...T.raw, ...T.odd].every(r => r.out >= T.min && r.out <= T.max && r.out % T.step === 0), 'TOEIC: mỗi phần 5…495, bội 5');
ok(T.raw.every((r, i, a) => i === 0 || r.out >= a[i - 1].out) && T.raw[0].out === 5 && T.raw[100].out === 495 && T.raw[50].out < 250, 'TOEIC: không giảm khi đúng nhiều hơn; 0 % = 5, 100 % = 495, 50 % < 250 (hiệu chỉnh lũy thừa 1,08)');
ok(T.odd.find(r => r.total === 0).out === 5, 'TOEIC: phần không có câu → 5, không chia 0');
for (const f of T.finish) {
  const o = f.out, old = (f.game.toeicBest || {}).total || 0, before = (f.game.toeicTests || []).length, tests = o.game.toeicTests, last = tests[tests.length - 1];
  ok(o.total === o.ls + o.rs && o.total >= 10 && o.total <= 990 && o.celebrate === (o.total >= T.celebrate), `${f.name}: tổng = nghe + đọc (10…990)`);
  ok(o.game.toeicBest.total === Math.max(old, o.total) && o.game.toeicBest.total >= old && o.game.toeicBest.at === f.at, `${f.name}: kỷ lục không tụt`);
  ok(tests.length === Math.min(T.keep, before + 1) && last.n === f.n && last.total === o.total && last.ls === o.ls && last.rs === o.rs && last.at === f.at, `${f.name}: thêm 1 lần thi, giữ ≤ ${T.keep} lần gần nhất`);
  ok(Object.keys(f.game).filter(k => !/^toeic/.test(k)).every(k => JSON.stringify(o.game[k]) === JSON.stringify(f.game[k])), `${f.name}: không đụng khóa khác của game`);
}
ok(T.finish.find(f => f.name.startsWith('21st')).out.game.toeicTests[0].at > T.finish.find(f => f.name.startsWith('21st')).game.toeicTests[0].at, 'lần thi thứ 21 đẩy lần cũ nhất ra');
ok(F.BAND.every(([m, b], i, a) => half(b) && b >= 1 && b <= 6 && (i === 0 || (m < a[i - 1][0] && b === a[i - 1][1] - 0.5))) && F.BAND[F.BAND.length - 1][0] === 0, 'TOEFL: bảng band giảm đều 0,5 từ 6 xuống 1, phủ tới 0 %');
ok(F.band.every(b => half(b.out) && b.out >= 1 && b.out <= 6) && F.band.slice(0, 101).every((b, i, a) => i === 0 || b.out >= a[i - 1].out), 'TOEFL: band 1…6, không giảm theo % đúng');
ok(Object.keys(F.B120).length === 11 && F.B120['6'] === 120 && F.B120['1'] === 0 && Object.keys(F.B120).map(Number).sort((a, b) => a - b).every((k, i, a) => i === 0 || F.B120[k] > F.B120[a[i - 1]]), 'TOEFL: thang 0…120 tăng theo band, đủ 11 mốc');
ok(F.halfUp.every(h => half(h.out) && Math.abs(h.out - h.x) <= 0.25), 'halfUp: bội 0,5 gần nhất');
for (const m of F.mock) {
  const o = m.out, mean = F.sections.reduce((a, k) => a + o.bands[k], 0) / 4, minP = Math.min(...F.sections.map(k => o.pcts[k]));
  ok(F.sections.every(k => Math.abs(o.pcts[k] - m.tasks[k].reduce((a, b) => a + b, 0) / m.tasks[k].length) < 1e-12) && half(o.total) && Math.abs(o.total - mean) <= 0.25 && o.scale === F.B120[String(o.total)] && o.scale !== undefined, `${m.name}: band tổng = trung bình 4 phần (làm tròn nửa), có điểm thang 120`);
  ok(o.weak === F.sections.find(k => o.pcts[k] === minP) && o.rec.total === o.total && o.rec.set === m.set && o.rec.at === m.at && /^\d{4}-\d\d-\d\d$/.test(o.rec.date) && o.count <= F.keep, `${m.name}: phần yếu nhất, bản ghi đủ trường, ≤ ${F.keep} lần`);
}
const M = Object.fromEntries(F.mock.map(m => [m.name, m.out]));
ok(M['mean 5.625 → 5.5'].total === 5.5 && M['mean 5.75 → 6 (half band rounds up)'].total === 6 && M['mean 3.25 → 3.5'].total === 3.5 && M['all zero'].scale === 0 && M['all perfect'].scale === 120 && M['31st run drops the oldest'].count === 30, 'mốc làm tròn + trần 30 lần');
ok(F.best.every(b => b.out >= (b.prev || 0) && b.out >= 0 && b.out <= 100 && Number.isInteger(b.out)), 'toeflBest: % nguyên 0…100, không tụt');
if (fail) { console.error(`✗ native-exam-scale: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-exam-scale: ${n} kiểm – TOEIC ${T.raw.length + T.odd.length} quy đổi + ${T.finish.length} lần nộp, TOEFL ${F.band.length} band + ${F.mock.length} thi thử khớp web/js/toeic.js + toefl.js`);
