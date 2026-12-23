// Native P11: vectors chuỗi ngày học + đóng băng + lịch tuần/tháng + mốc (native/shared/gen/vectors/streak.json) = đúng code web/js/core.js (Core.Streak)
// và web/js/retention.js (Ret.core) + bất biến sản phẩm: hôm nay chưa học vẫn giữ chuỗi, đóng băng chỉ cứu 1–2 ngày khi đủ lượt, lượt ≤ 2, mỗi mốc một lần.
import fs from 'node:fs';
import { streakVectors, OUT } from '../native/gen-streak.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = streakVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'streak.json cũ – chạy node scripts/native/gen-streak.mjs');
ok(streakVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), DAY = 864e5, key = t => new Date(t).toISOString().slice(0, 10), C = d.consts;
for (const a of d.active) ok(JSON.stringify(a.out) === JSON.stringify(a.ret), 'Core.Streak.active = Ret.core.activeDays (một luật, hai nơi không lệch)');
ok(d.active.some(a => a.out.includes('2026-11-28') && a.game && a.game.frozen), 'ngày đóng băng tính vào chuỗi');
for (const c of d.count) {
  const set = new Set(c.days), today = key(c.now);
  let t = set.has(today) ? c.now : c.now - DAY, r = 0; while (set.has(key(t))) { r++; t -= DAY; }
  ok(c.out === r && c.ret === r, `${c.name}: chuỗi ${c.out} (web core = retention = tính lại độc lập)`);
  ok(set.has(today) ? c.gap === null : (c.gap === null ? ![...set].some(k => k < today) : set.has(key(c.now - c.gap * DAY)) && c.gap >= 1), `${c.name}: gap ${c.gap}`);
}
const cnt = Object.fromEntries(d.count.map(c => [c.name, c]));
ok(cnt['10 in a row to yesterday @ 09:00'].out === 10 && cnt['10 in a row to yesterday @ 23:59'].out === 10, 'hôm nay chưa học vẫn giữ chuỗi tới hết ngày');
ok(cnt['3 then gap 1 @ 09:00'].out === 0 && cnt['year boundary'].out === 2 && cnt['leap day'].out === 2, 'lỡ hôm qua → chuỗi 0; qua năm mới / ngày nhuận không đứt');
for (const f of d.freeze) {
  const left = +(f.game && f.game.freezes) || 0, set = new Set(f.days);
  ok(f.out.length <= Math.min(2, left) && f.out.every(k => !set.has(k) && k < key(f.now)) && f.out.every((k, i, a) => i === 0 || k > a[i - 1]), `${f.name}: ≤ 2 ngày, không vượt số lượt, chỉ ngày lỡ trước hôm nay, cũ → mới`);
  if (f.out.length) ok(f.out[f.out.length - 1] === key(f.now - DAY) && set.has(key(f.now - (f.out.length + 1) * DAY)), `${f.name}: ngày lỡ liền ngay trước hôm nay, trước đó có học`);
}
const fz = Object.fromEntries(d.freeze.map(f => [f.name, f.out]));
ok(fz['3 then gap 2, 1 left'].length === 0 && fz['3 then gap 2, 2 left'].length === 2 && fz['3 then gap 3, 5 left'].length === 0 && fz['3 then gap 1, 0 left'].length === 0 && fz['today, 2 left'].length === 0 && fz['none, 2 left'].length === 0, 'thiếu lượt / lỡ ≥ 3 ngày / hôm qua có học / chưa từng học → không đóng băng');
for (const g of d.grant) ok(g.out === (g.st > 0 && g.st % 7 === 0 && ((g.game && g.game.freezes) || 0) < C.freezeMax && (g.game && g.game.freezeOn) !== key(g.now)), `grantDue chuỗi ${g.st} ${JSON.stringify(g.game)}`);
ok(d.welcome.filter(w => w.out).every(w => !(w.game && w.game.freezeWelcome) && w.delta.quizzes > 0) && d.welcome.some(w => w.out) && d.welcome.some(w => !w.out), 'quà bài đầu: một lần đời, chỉ khi xong bài');
ok(d.info.every(i => i.out.max === C.freezeMax && i.out.left >= 0 && i.out.used.length <= 7 && i.out.savedN >= 1), 'freezeInfo: max 2, ≤ 7 ngày gần nhất');
for (const w of d.week) {
  const o = w.out, set = new Set(w.days), today = key(w.now);
  ok(o.length === 7 && new Date(o[0].k + 'T00:00:00Z').getUTCDay() === 1 && o.every((c, i) => c.dow === i && c.k === key(Date.parse(o[0].k) + i * DAY)), `${w.name}: tuần thứ Hai → Chủ nhật`);
  ok(o.every(c => c.st === (w.frozen[c.k] ? 'frozen' : set.has(c.k) ? 'done' : c.k === today ? 'today' : c.k > today ? 'future' : 'miss')), `${w.name}: trạng thái ô (frozen > done > today > future > miss)`);
}
for (const m of d.month) { const o = m.out, real = o.cells.filter(Boolean); ok(o.cells.length % 7 === 0 && real.length === new Date(Date.UTC(o.y, o.m + 1, 0)).getUTCDate() && real.every((c, i) => c.day === i + 1) && o.cells.indexOf(real[0]) === (new Date(Date.UTC(o.y, o.m, 1)).getUTCDay() + 6) % 7 && o.learned === real.filter(c => c.st === 'done' || c.st === 'frozen').length && real.filter(c => c.today).length <= 1, `${m.name}: lưới tháng đúng số ngày, lệch đầu tuần, đếm ngày học`); }
ok(d.month.find(m => m.name.startsWith('jan')).out.y === 2026 && d.month.find(m => m.name.startsWith('jan')).out.m === 11 && d.month.find(m => m.name.startsWith('feb 2028')).out.cells.filter(Boolean).length === 29, 'lùi tháng qua năm; tháng 2 nhuận 29 ngày');
for (const w of d.weeks) ok(w.out.ok === (w.out.cur >= (w.need || 5)) && w.out.run >= (w.out.ok ? 1 : 0) && w.out.cur >= 0 && w.out.cur <= 7, `${w.name} (cần ${w.need || 5}): tuần đạt ⇔ đủ ngày`);
ok(d.weeks.find(w => w.name.startsWith('this week 2') && w.need === null).out.run === 2, 'tuần này chưa đạt không làm đứt chuỗi tuần');
ok(d.backTier.every(b => [0, 3, 7, 14].includes(b.out)) && d.backTier.every((b, i, a) => i === 0 || b.out >= a[i - 1].out), 'backTier ∈ 0/3/7/14, không giảm theo số ngày nghỉ');
ok(d.next.every(x => x.out > x.streak && (C.MILESTONES.includes(x.out) || x.out % 100 === 0)), 'mốc kế luôn lớn hơn chuỗi');
ok(d.pending.every(p => p.out === 0 || (C.MILESTONES.includes(p.out) && p.out <= p.streak && !((p.ret && p.ret.ms) || {})[p.out])), 'mốc chờ chúc mừng: ≤ chuỗi, chưa chúc');
ok(d.pending.find(p => p.streak === 31 && p.ret === null).out === 30, 'nhảy nhiều mốc → chỉ chúc mốc cao nhất (một màn)');
ok(d.event.every(e => e.out === null || C.EVENTS.some(v => v.id === e.out && e.today >= v.from && e.today <= v.to)), 'sự kiện mùa đúng khoảng ngày');
ok(d.chests.every(c => c.out >= 0) && d.prize.every(p => p.out === '' || (C.POOL.includes(p.out) && !((p.ret && p.ret.own) || {})[p.out])), 'rương không âm; quà kế = món đầu chưa có');
if (fail) { console.error(`✗ native-streak: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-streak: ${n} kiểm – ${d.count.length} ca chuỗi, ${d.freeze.length} đóng băng, ${d.grant.length} tặng lượt, ${d.week.length + d.month.length} lịch, ${d.weeks.length} chuỗi tuần khớp web/js/core.js + retention.js`);
