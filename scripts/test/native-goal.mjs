// Native P10: vectors mục tiêu & mức sẵn sàng thi (native/shared/gen/vectors/goal.json) = đúng code web/js/goal.js + bất biến sản phẩm:
// chỉ dùng điểm THẬT (chưa đo → 0 %, không bịa số), chỉ tiêu tuần trong khoảng hợp lý, kỹ năng yếu nhất được gợi ý luyện, không quá hạn vẫn không lỗi.
import fs from 'node:fs';
import { goalVectors, OUT } from '../native/gen-goal.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = await goalVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'goal.json cũ – chạy node scripts/native/gen-goal.mjs');
ok(await goalVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), C = d.consts, EX = ['ielts', 'ieltsgt', 'toeic', 'toefl', 'general'];
for (const e of EX) ok(Math.abs(Object.values(C.SPLIT[e]).reduce((a, b) => a + b, 0) - 1) < 1e-9 && C.SCALE[e].length === 5 && C.SCALE[e][1] < C.SCALE[e][2] && C.SCALE[e][3] >= C.SCALE[e][1] && C.SCALE[e][3] <= C.SCALE[e][2], `${e}: SPLIT cộng đủ 100 %, thang điểm hợp lệ`);
for (const c of d.current) ok(c.out >= C.SCALE[c.exam][1] && c.out <= C.SCALE[c.exam][2], `current ${c.name}/${c.exam} = ${c.out} nằm trong thang`);
const cur = (name, exam) => d.current.find(c => c.name === name && c.exam === exam).out;
ok(cur('none', 'ielts') === 5 && cur('none', 'toeic') === 450 && cur('none', 'toefl') === 3.5 && cur('none', 'general') === 2, 'mặc định khi chưa có điểm: 5 / 450 / 3.5 / A2');
ok(cur('mock 6.5', 'ielts') === 6.5 && cur('mock without overall', 'ielts') === 6 && cur('placement band text', 'ielts') === 5 && cur('toeic tests', 'toeic') === 705, 'thi thử gần nhất → kiểm tra đầu vào → mặc định; TOEIC lấy lần cuối');
ok(cur('placement cefr B1/B2', 'general') === 4 && cur('placement cefr A2/C1', 'general') === 4 && cur('placement vocab only C1', 'general') === 5 && cur('placement grammar only A1', 'general') === 1, 'CEFR: trung bình từ vựng + ngữ pháp (làm tròn), hoặc cái có');
for (const w of d.weekly) {
  const o = w.out, e = w.g.exam, cap = C.SCALE[e][4], keys = Object.keys(C.SPLIT[e]).filter(k => C.SPLIT[e][k] > 0);
  ok(o.hrs >= 3 && o.hrs <= cap && w.weeksLeft >= 1 && o.gap >= (e === 'toeic' ? 50 : 0.5), `weekly ${e} ${w.g.target}←${w.cur} (${w.g.date}): 3 ≤ giờ ≤ ${cap}, ≥ 1 tuần`);
  ok(JSON.stringify(Object.keys(o.t)) === JSON.stringify(keys) && keys.every(k => Number.isInteger(o.t[k]) && o.t[k] >= 1), `weekly ${e} ${w.g.date}: mỗi hoạt động có tỉ trọng ≥ 1 đơn vị, không có hoạt động tỉ trọng 0`);
}
ok(d.weekly.filter(w => w.g.exam === 'toeic').every(w => !('writes' in w.out.t) && !('spoken' in w.out.t)), 'TOEIC L&R: không giao chỉ tiêu viết/nói');
const sameGoal = d.weekly.filter(w => w.g.exam === 'ielts' && w.g.target === 7 && w.cur === 6); ok(sameGoal.every((w, i, a) => i === 0 || w.weeksLeft >= a[i - 1].weeksLeft && w.out.hrs <= a[i - 1].out.hrs), 'càng nhiều tuần → giờ mỗi tuần không tăng');
for (const t of d.thisWeek) ok(t.out.dow === (new Date(t.now).getUTCDay() + 6) % 7 && Object.values(t.out.out).every(v => v >= 0), `thisWeek ${t.name}: thứ Hai = 0`);
const tw = Object.fromEntries(d.thisWeek.map(t => [t.name, t.out.out]));
ok(tw['thursday, 4 days + last week ignored'].words === 8 && tw.sunday.words === 35 && tw.monday.words === 5 && tw['unknown metrics'].words === 0, 'chỉ cộng thứ Hai → hôm nay; tuần trước và ngày mai không tính');
for (const r of d.readiness) {
  const o = r.out, e = r.g.exam, [, mn, mx] = C.SCALE[e];
  ok(o.real ? o.pct >= 4 && o.pct <= 100 && o.cur !== '' : o.pct === 0 && o.cur === '' && o.skills.length === 0 && o.drill === null, `${r.name}: ${o.real ? 'có điểm thật → 4…100 %' : 'chưa có điểm → 0 %, không bịa số'}`);
  ok(o.raw.mn === mn && o.raw.mx === mx && o.raw.tg === r.g.target && o.raw.cur === r.cur && o.emptyHref === C.mockHref[e] && o.mock.href === C.mockHref[e], `${r.name}: thang + đường dẫn thi thử đúng kỳ thi`);
  ok(o.skills.every(s => s.top === (e === 'toeic' ? 495 : 9) && s.weak === (e === 'toeic' ? s.v < r.g.target / 2 - 25 : s.v < r.g.target - 0.25) && s.bars.length >= 1 && s.bars.length <= 5 && s.bars.every(b => b >= 12 && b <= 100) && s.href === '#/skill/' + s.k), `${r.name}: kỹ năng yếu theo ngưỡng, cột lịch sử ≤ 5`);
  if (o.skills.length) { const min = Math.min(...o.skills.map(s => s.v)); ok(o.weakK === o.skills.find(s => s.v === min).k && o.drill && o.drill.href === '#/skill/' + o.weakK, `${r.name}: gợi ý luyện kỹ năng thấp nhất (${o.weakK})`); } else ok(o.weakK === '' && o.drill === null, `${r.name}: không có điểm kỹ năng → không gợi ý`);
  ok((o.days === '') === (r.g.date <= new Date(d.now).toISOString().slice(0, 10)) && !/NaN|undefined|null|\{\w+\}/.test(JSON.stringify(o).replace(/"drill":null/, '')), `${r.name}: ngày thi hôm nay/đã qua → không hiện đếm ngược; không lọt NaN/biến chưa thế`);
}
const R = Object.fromEntries(d.readiness.map(r => [r.name, r.out]));
ok(R['ielts, mock above target'].pct === 100 && R['ielts, target = min'].pct === 100 && R['toefl, never real'].real === false && R['general, placement B1/B2 → B2'].of === '' && R['general, placement B1/B2 → B2'].target === 'B2', 'vượt mục tiêu = 100 %; mục tiêu = sàn không chia 0; TOEFL chưa có điểm thật; CEFR hiện nhãn cấp');
if (fail) { console.error(`✗ native-goal: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-goal: ${n} kiểm – ${d.current.length} điểm hiện tại, ${d.weekly.length} chỉ tiêu tuần, ${d.thisWeek.length} tuần này, ${d.readiness.length} mức sẵn sàng khớp web/js/goal.js`);
