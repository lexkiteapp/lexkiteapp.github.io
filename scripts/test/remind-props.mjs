// ⏰ Thuộc tính của bộ lập lịch nhắc học (web/js/remind.js Remind.plan) qua các múi giờ có đổi giờ mùa hè – cài đặt + thời điểm ngẫu nhiên có hạt giống.
// Bất biến (docs/REMINDERS.md): không bao giờ nhắc TRONG giờ yên lặng · tin chính đúng giờ đồng hồ đã chọn (pickTime) · ≤ 1 tin chính mỗi ngày lịch · khóa ngày = ngày của giờ nhắc.
// Lỗi thật bắt được: giờ nhắc = nửa đêm + số phút (mili giây) → hôm đổi giờ (ngày 23/25 giờ) lệch 1 tiếng: nhắc 21:30 thành 22:30, rơi vào giờ yên lặng 22:00–08:00.
// reminders.mjs kiểm kịch bản cố định ở múi giờ của máy chạy; file này tự chạy lại với từng TZ. Chạy: node scripts/test/remind-props.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const SELF = fileURLToPath(import.meta.url);
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; if (fails <= 8) console.log('✗', `[${process.env.TZ || 'host'}]`, m); } };
const TZS = ['America/New_York', 'Europe/Berlin', 'Australia/Sydney', 'America/Santiago', 'Australia/Lord_Howe', 'Asia/Ho_Chi_Minh'];
if (!process.env.REMIND_PROPS_CHILD) {
  for (const tz of TZS) { const r = spawnSync(process.execPath, [SELF], { env: { ...process.env, TZ: tz, REMIND_PROPS_CHILD: '1' }, encoding: 'utf8', timeout: 60000 }); process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || ''); ok(r.status === 0, `múi giờ ${tz}: tiến trình con xanh (mã ${r.status})`); }
  console.log(fails ? `✗ remind-props: ${fails}/${n} lỗi` : `✓ remind-props: ${n} múi giờ – không nhắc trong giờ yên lặng, đúng giờ đồng hồ, ≤ 1 tin chính/ngày`);
  process.exit(fails ? 1 : 0);
}
const g = { self: null }; g.self = g; vm.runInNewContext(fs.readFileSync(new URL('../../web/js/remind.js', import.meta.url), 'utf8'), g); const P = g.Remind;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), int = k => Math.floor(R() * k), pick = a => a[int(a.length)];
const DAY = 864e5, T0 = Date.UTC(2025, 0, 1), minOf = d => d.getHours() * 60 + d.getMinutes(), hm = m => P.hm(m);
// thời điểm: ngẫu nhiên + dày quanh mỗi lần đổi giờ (để kế hoạch 0–7 ngày tới đi QUA hôm đổi giờ)
const times = []; for (let i = 0; i < 300; i++) times.push(T0 + Math.floor(R() * 3 * 365 * DAY));
let shifts = 0; for (let t = T0, prev = new Date(T0).getTimezoneOffset(); t < T0 + 3 * 365 * DAY; t += DAY) { const off = new Date(t).getTimezoneOffset(); if (off !== prev) { shifts++; for (let k = 0; k < 40; k++) times.push(t - 8 * DAY + Math.floor(R() * 9 * DAY)); } prev = off; }
let items = 0, saves = 0, gaps = 0;
for (const now of times) {
  const qa = pick([1320, 1320, 1290, 1380, 0, 60]), qb = pick([480, 480, 420, 360, 540]);
  const s = { quietStart: hm(qa), quietEnd: hm(qb), reminderAuto: false, reminderTime: hm(pick([1200, 1290, 1305, 1260, 1140, 1410, 30, 450, 495, 720, int(1440)])), dailyGoal: pick([0, 20]) };
  const key = P.keyOf(new Date(now)), studied = int(3) === 0;
  const x = { now, settings: s, stats: { days: studied ? { [key]: 5 } : {} }, streak: int(6), opens: int(2), cards: [{ word: 'apple', ctx: 'An apple a day.', srs: { reps: 2, last: now - DAY, due: now - 1 } }], hist: [] };
  const want = P.pickTime(x.stats, s, null), out = P.plan(x), at = new Date(now).toISOString() + ' ' + JSON.stringify(s);
  ok(!P.inQuiet(want, s), `${at}: pickTime ${hm(want)} nằm trong giờ yên lặng`);
  const mains = new Map(); let prev = 0;
  for (const it of out) {
    const d = new Date(it.at), m = minOf(d); items++; if (it.type === 'save') saves++;
    { const w = new Date(d); w.setHours(0, it.type === 'save' ? m : want, 0, 0); if (minOf(w) !== (it.type === 'save' ? m : want)) { gaps++; if (it.type !== 'save') mains.set(it.day, 1); continue; } } // giờ đã chọn KHÔNG tồn tại hôm vặn giờ lên (vd. 02:30) → trình duyệt đẩy sang giờ kế; bỏ qua (đếm, phải hiếm)
    ok(!P.inQuiet(m, s), `${at}: tin "${it.type}" lúc ${d.toString().slice(0, 24)} rơi vào giờ yên lặng ${s.quietStart}–${s.quietEnd}`);
    ok(it.day === P.keyOf(d), `${at}: khóa ngày ${it.day} ≠ ngày của giờ nhắc ${P.keyOf(d)}`);
    ok(it.at > now && it.at >= prev, `${at}: giờ nhắc phải ở tương lai và tăng dần`); prev = it.at;
    if (it.type !== 'save') { ok(m === want, `${at}: tin "${it.type}" ngày ${it.day} lúc ${hm(m)} ≠ giờ đã chọn ${hm(want)}`); ok(!mains.has(it.day), `${at}: 2 tin chính cùng ngày ${it.day}`); mains.set(it.day, 1); }
    else ok(m > want && mains.has(it.day), `${at}: tin giữ chuỗi phải SAU tin chính cùng ngày (${hm(m)} vs ${hm(want)})`);
  }
}
ok(items > 1500 && saves > 20 && gaps < items / 100, `kịch bản đủ đa dạng (${items} tin, ${saves} tin giữ chuỗi, ${gaps} giờ không tồn tại)`);
if (process.env.TZ !== 'Asia/Ho_Chi_Minh') ok(shifts >= 5, `múi giờ có đổi giờ trong 3 năm (${shifts} lần)`);
console.log(fails ? `✗ [${process.env.TZ}] ${fails}/${n} lỗi` : `  ✓ [${process.env.TZ}] ${n} kiểm tra, ${items} tin, ${shifts} lần đổi giờ`);
process.exit(fails ? 1 : 0);
