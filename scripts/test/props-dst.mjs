// 🕛 Thuộc tính ranh giới NGÀY qua đổi giờ mùa hè (DST) – web/js/core.js: todayKey / startOfToday / endOfToday / daysTo / Streak.
// streak-tz.mjs kiểm vài thời điểm cố định ở múi giờ lệch xa; file này quét NGẪU NHIÊN có hạt giống ở các múi giờ đổi giờ ĐÚNG NỬA ĐÊM
// (Santiago, Cairo, Havana, Beirut: 00:00 không tồn tại / lặp lại), lệch 30 phút (Lord Howe), ngày dài 23/25 giờ – nơi phép "trừ 24 giờ" hay sai.
// Tiến trình chính tự chạy lại với từng TZ. Chạy: node scripts/test/props-dst.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const SELF = fileURLToPath(import.meta.url), ROOT = new URL('../../', import.meta.url);
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; if (fails <= 12) console.log('✗', `[${process.env.TZ || 'host'}]`, m); } };
const TZS = ['America/Santiago', 'Africa/Cairo', 'America/Havana', 'Asia/Beirut', 'Australia/Lord_Howe', 'Europe/London', 'America/Sao_Paulo', 'Pacific/Auckland'];

if (!process.env.PROPS_DST_CHILD) {
  for (const tz of TZS) {
    const r = spawnSync(process.execPath, [SELF], { env: { ...process.env, TZ: tz, PROPS_DST_CHILD: '1' }, encoding: 'utf8', timeout: 60000 });
    process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
    ok(r.status === 0, `múi giờ ${tz}: tiến trình con xanh (mã ${r.status})`);
  }
  // Cổng tĩnh: màn người học không tính KHÓA NGÀY bằng "bây giờ − k × 24 giờ" (ngày 23/25 giờ → nhảy cóc hoặc đếm đôi một ngày); lùi bằng setDate.
  // remind.js: 2 chỗ chỉ là ngưỡng lọc lịch sử 8/14 ngày (≥), lệch 1 ngày không đổi kết quả hiển thị.
  const BAD = /\b\w*[kK]ey\w*\(new Date\([^()]*(?:Date\.now\(\)|getTime\(\))\s*-\s*[^()]*\*\s*(?:DAY|864e5|86400000)\)\)/g, ALLOW = { 'remind.js': 2 };
  const dir = new URL('web/js/', ROOT);
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js') && !/^admin/.test(x))) {
    const hits = (fs.readFileSync(new URL(f, dir), 'utf8').match(BAD) || []).length;
    ok(hits <= (ALLOW[f] || 0), `web/js/${f}: ${hits} chỗ tính khóa ngày bằng trừ bội 24 giờ (cho phép ${ALLOW[f] || 0}) – dùng d.setDate(d.getDate() - k)`);
  }
  console.log(fails ? `✗ props-dst: ${fails}/${n} lỗi` : `✓ props-dst: ${TZS.length} múi giờ đổi giờ + cổng tĩnh (${n} kiểm tra) – ranh giới ngày, daysTo, chuỗi, XP tuần đều đúng`);
  process.exit(fails ? 1 : 0);
}

// ---------- Tiến trình con (TZ cố định), đồng hồ giả ----------
let NOW = 0;
class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } }
const ctx = { console, Date: FakeDate, Math, JSON, setTimeout, clearTimeout, t: s => s, localStorage: { getItem: () => null, setItem() {} }, navigator: {} };
ctx.self = ctx; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('web/js/data.js', ROOT), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(new URL('web/js/core.js', ROOT), 'utf8'), ctx);
const { Streak, todayKey, startOfToday, endOfToday, daysTo, DAY } = ctx.Core;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), int = k => Math.floor(R() * k);
// Lịch thuần (không phụ thuộc múi giờ): khóa ngày ± k ngày
const shift = (key, k) => { const [y, m, d] = key.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d) + k * DAY).toISOString().slice(0, 10); };
const key = ms => todayKey(new Date(ms));

// Các thời điểm thử: ngẫu nhiên 2024–2028 + dày quanh mọi lần đổi giờ (dò bằng độ lệch UTC thay đổi giữa hai ngày liền nhau)
const T0 = Date.UTC(2024, 0, 1), SPAN = 5 * 365 * DAY, times = [];
for (let i = 0; i < 1500; i++) times.push(T0 + Math.floor(R() * SPAN));
let shifts = 0;
for (let t = T0, prev = new Date(T0).getTimezoneOffset(); t < T0 + SPAN; t += DAY) {
  const off = new Date(t).getTimezoneOffset();
  if (off !== prev) { shifts++; for (let k = 0; k < 60; k++) times.push(t - 2 * DAY + int(3 * DAY)); for (let h = -30; h <= 6; h++) times.push(t + h * 3600000 + int(3600000)); }
  prev = off;
}

for (const now of times) {
  NOW = now;
  const today = todayKey(), s = startOfToday(), e = endOfToday(), at = new Date(now).toISOString();
  // 1. Hôm nay là một khoảng liền [đầu ngày, cuối ngày], hai mép thuộc đúng ngày kề
  ok(s <= now && now <= e, `${at}: đầu ngày ≤ bây giờ ≤ cuối ngày`);
  ok(key(s) === today && key(e) === today, `${at}: đầu/cuối ngày cùng khóa ${today} (${key(s)} … ${key(e)})`);
  ok(key(e + 1) === shift(today, 1), `${at}: 1 ms sau cuối ngày là ngày mai (${key(e + 1)})`);
  ok(key(s - 1) === shift(today, -1), `${at}: 1 ms trước đầu ngày là hôm qua (${key(s - 1)})`);
  ok(e - s + 1 >= 22.9 * 3600000 && e - s + 1 <= 25.1 * 3600000, `${at}: ngày dài 23–25 giờ (${(e - s + 1) / 3600000})`);
  // 2. daysTo đếm theo LỊCH (không lệch ±1 khi giữa chừng có ngày 23/25 giờ)
  const k = int(800) - 400;
  ok(daysTo(today) === 0 && daysTo(shift(today, 1)) === 1 && daysTo(shift(today, -1)) === -1, `${at}: daysTo hôm nay/mai/qua = 0/1/−1`);
  ok(daysTo(shift(today, k)) === k, `${at}: daysTo(${shift(today, k)}) = ${k} (được ${daysTo(shift(today, k))})`);
  // 3. Chuỗi: L ngày lịch liền tới hôm nay → đúng L, bất kể giờ nào trong ngày và có đổi giờ ở giữa
  const L = 1 + int(120), days = new Set(); for (let i = 0; i < L; i++) days.add(shift(today, -i));
  ok(Streak.count(days, now) === L, `${at}: chuỗi ${L} ngày liền (được ${Streak.count(days, now)})`);
  days.delete(today);
  ok(Streak.count(days, now) === L - 1, `${at}: hôm nay chưa học → giữ ${L - 1}`);
  const cut = 1 + int(L); days.delete(shift(today, -cut));
  ok(Streak.count(days, now) === cut - 1, `${at}: thủng ngày −${cut} → chuỗi ${cut - 1} (được ${Streak.count(days, now)})`);
  // 4. Đóng băng: lỡ 1–2 ngày ngay trước hôm nay → đúng các khóa lịch đó, cũ → mới
  const miss = 1 + int(2), base = new Set([shift(today, -miss - 1), shift(today, -miss - 2)]);
  const fz = Streak.freezeDays({ freezes: 2 }, base, now), want = Array.from({ length: miss }, (_, i) => shift(today, -miss + i));
  ok(fz.join() === want.join(), `${at}: freezeDays lỡ ${miss} ngày → ${want.join()} (được ${fz.join()})`);
  ok(Streak.firstWeek(new Set([shift(today, -7)]), now) && !Streak.firstWeek(new Set([shift(today, -8)]), now), `${at}: tuần đầu = ngày sớm nhất trong 7 ngày lịch`);
}
// 5. Thẻ khoe thành tích: XP tuần = tổng 7 ngày LỊCH gần nhất (share-card.js)
{
  const g = { Date: FakeDate, Math, JSON, document: { getElementById() {}, head: {}, body: {}, documentElement: {} }, location: { hostname: 'lexkite.com' }, I18N: { lang: () => 'en' }, t: s => s, UI: {}, navigator: {}, localStorage: { getItem: () => null, setItem() {} }, Core: ctx.Core, App: { state: { game: { days: {} }, stats: { days: {} }, settings: {} } } };
  g.self = g; g.window = g; vm.createContext(g); vm.runInContext(fs.readFileSync(new URL('web/js/share-card.js', ROOT), 'utf8'), g);
  for (const now of times) {
    NOW = now; const today = todayKey(), days = {}; let want = 0;
    for (let i = 0; i < 10; i++) { days[shift(today, -i)] = { xp: 2 ** i }; if (i < 7) want += 2 ** i; }
    g.App.state.game.days = days;
    const got = g.ShareCard.stats(0).week;
    ok(got === want, `${new Date(now).toISOString()}: XP tuần trên thẻ khoe = 7 ngày lịch gần nhất (${want}, được ${got})`);
  }
}
if (process.env.TZ !== 'America/Sao_Paulo') ok(shifts >= 8, `múi giờ có đổi giờ trong 2024–2028 (${shifts} lần) – test thật sự đi qua DST`); // Brazil bỏ DST từ 2019: nhóm đối chứng
console.log(fails ? `✗ [${process.env.TZ}] ${fails}/${n} lỗi` : `  ✓ [${process.env.TZ}] ${n} kiểm tra, ${shifts} lần đổi giờ`);
process.exit(fails ? 1 : 0);
