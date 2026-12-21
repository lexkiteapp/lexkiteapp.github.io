// Native P11: vectors tiến độ & phần thưởng (native/shared/gen/vectors/game.json) = đúng code web/js/game.js + bất biến sản phẩm:
// cấp độ đơn điệu, 3 nhiệm vụ/ngày tất định (nhiệm vụ đầu là ôn thẻ), mỗi nhiệm vụ/huy hiệu chỉ trả một lần, chống cày lại cùng bài, tài liệu `game` không phình.
import fs from 'node:fs';
import { gameVectors, OUT } from '../native/gen-game.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = await gameVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'game.json cũ – chạy node scripts/native/gen-game.mjs');
ok(await gameVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s);
// cấp độ: công thức đóng – tới cấp L cần Σ(100 + 50·i), i = 0…L−2
const base = L => (L - 1) * 100 + 25 * (L - 1) * (L - 2);
for (const x of d.level) { const o = x.out; ok(base(o.level) + o.into === x.xp && o.into >= 0 && o.into < o.need && o.need === 100 + 50 * (o.level - 1), `levelOf(${x.xp}) = cấp ${o.level}, dư ${o.into}/${o.need}`); ok(o.title === d.levelTitles[Math.min(o.level - 1, d.levelTitles.length - 1)], `danh hiệu cấp ${o.level}`); }
ok(d.level.every((x, i, a) => i === 0 || x.out.level >= a[i - 1].out.level), 'cấp không giảm khi XP tăng');
// nhiệm vụ ngày
const pool = new Map(d.questPool.map(q => [q.id, q]));
ok(d.questPool.length === 11 && d.questPool.every(q => q.goal > 0 && q.xp > 0 && q.text && q.metric), '11 nhiệm vụ, đủ trường');
for (const q of d.quests) ok(q.out.length === 3 && new Set(q.out).size === 3 && q.out.every(id => pool.has(id)) && pool.get(q.out[0]).metric === 'reviews' && q.out.slice(1).every(id => !/^review/.test(id)), `${q.day}: 3 nhiệm vụ khác nhau, đầu tiên là ôn thẻ`);
ok(new Set(d.quests.map(q => q.out.join())).size > 12, 'nhiệm vụ đổi theo ngày');
// huy hiệu
const ids = d.badgeTable.map(b => b.id), by = Object.fromEntries(d.badges.map(b => [b.name, b.out]));
ok(ids.length === 19 && new Set(ids).size === 19 && d.badgeTable.every(b => b.name && b.desc && b.icon), '19 huy hiệu, đủ tên/mô tả');
ok(by.empty.length === 0 && by.everything.length === 19 && JSON.stringify(by.everything) === JSON.stringify(ids), 'sổ trống = 0 huy hiệu; đủ điều kiện = cả 19 theo thứ tự bảng');
for (const [lo, hi, id] of [['49 words', '50 words', 'words50'], ['9 mastered', '10 mastered', 'master10'], ['streak 2', 'streak 3', 'streak3'], ['499 reviews', '500 reviews', 'rev500'], ['49 spoken', '50 spoken', 'speaker'], ['match 25 s', 'match 24.9 s', 'speed'], ['night 4', 'night 5', 'night'], ['49 new words in a day', '50 new words in a day', 'hunter'], ['level 4 (699 xp)', 'level 5 (700 xp)', 'level5'], ['level 9 (2699 xp)', 'level 10 (2700 xp)', 'level10']])
  ok(!by[lo].includes(id) && by[hi].includes(id), `ngưỡng huy hiệu ${id}: "${lo}" chưa, "${hi}" được`);
// tuần + chuỗi liền
for (const w of d.week) {
  const o = w.out, set = new Set(w.act), today = new Date(w.now).toISOString().slice(0, 10);
  ok(o.days.length === 7 && o.on.length === 7 && o.days[o.today] === today && new Date(o.days[0] + 'T00:00:00Z').getUTCDay() === 1, `${w.name}: tuần bắt đầu thứ Hai, hôm nay đúng ô`);
  ok(o.on[o.today] === true && o.on.every((v, i) => v === (i === o.today || set.has(o.days[i]))) && o.n === o.on.filter(Boolean).length, `${w.name}: ô sáng = ngày đã học (hôm nay luôn sáng)`);
  let r = 1; for (let t = w.now - 864e5; set.has(new Date(t).toISOString().slice(0, 10)); t -= 864e5) r++;
  ok(w.run === r && w.run >= 1, `${w.name}: chuỗi liền ${w.run}`);
}
ok(d.totals.find(t => t.s.days && !t.s.total).out.listens === 6.5 && d.totals.find(t => t.s.total && t.s.total.listens === 7).out.listens === 7, 'totalOf: thiếu total.listens → cộng từ ngày; có rồi thì giữ');
// Game.track
const T = Object.fromEntries(d.track.map(t => [t.name, t]));
for (const t of d.track) {
  const quests = t.out.flatMap(o => o.events.filter(e => e.type === 'quest').map(e => e.id)), bd = t.out.flatMap(o => o.events.filter(e => e.type === 'badge').map(e => e.id));
  const oneDay = new Set(t.steps.map(x => new Date(x.at).toISOString().slice(0, 10))).size === 1;
  if (oneDay) ok(new Set(quests).size === quests.length, `${t.name}: mỗi nhiệm vụ chỉ trả một lần trong ngày`);
  ok(new Set(bd).size === bd.length, `${t.name}: mỗi huy hiệu chỉ trao một lần`);
  ok(t.out.every(o => o.gained === (o.xp || 0) + o.events.filter(e => e.type === 'quest').reduce((a, e) => a + e.xp, 0)), `${t.name}: gained = XP sau cắt lặp + XP nhiệm vụ`);
  ok(t.state.xp === ((t.seed && t.seed.xp) || 0) + t.out.reduce((a, o) => a + o.gained, 0), `${t.name}: tổng XP = cộng dồn gained`);
  ok(Object.keys(t.state.questsDone).length <= 1 && (t.state.daysCount || Object.keys(t.state.days).length) <= 400 && !JSON.stringify(t.state.days).includes('"src"'), `${t.name}: questsDone chỉ giữ hôm nay, ≤ 400 ngày, src không lọt vào số liệu`);
}
ok(JSON.stringify(T['same lesson 6 times (repeat cut 20,20,10,10,2,2)'].out.map(o => o.xp)) === '[20,20,10,10,2,2]', 'chống cày: cùng bài 6 lần = 20,20,10,10,2,2');
ok(JSON.stringify(T['other lesson + next day reset the repeat count'].out.map(o => o.xp)) === '[20,20,10,20,20]', 'bài khác / ngày mới không bị cắt');
ok(T['night owl counted once per day (22:00–03:59)'].state.total.night === 2 && T['early bird (04:00–06:59), no XP = no flag'].state.total.early === 1, 'cú đêm / chim sớm: mỗi ngày một lần, chỉ khi có XP');
ok(T['best scores'].state.best.match === 24.2 && T['best scores'].state.best.blitz === 12, 'kỷ lục: ghép thẻ nhỏ nhất, blitz lớn nhất');
ok(T['old quest marks dropped, days trimmed to 400'].state.daysCount === 400 && T['unknown metric kept per day only'].state.total.shadow === undefined, 'cắt còn 400 ngày; chỉ số lạ không vào total');
ok(T['quest + level up in one step'].out[0].events.some(e => e.type === 'level' && e.level === 2), 'lên cấp phát sự kiện level');
if (fail) { console.error(`✗ native-game: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-game: ${n} kiểm – ${d.level.length} mốc cấp, ${d.quests.length} ngày nhiệm vụ, ${d.badges.length} ca huy hiệu, ${d.week.length} tuần, ${d.track.length} kịch bản track khớp web/js/game.js`);
