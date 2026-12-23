/* Native P11 – chuỗi ngày học, đóng băng, lịch tuần/tháng, mốc & rương: vectors sinh từ CODE THẬT web/js/core.js (Core.Streak.active / count / freezeDays /
 * welcomeDue / firstWeek / grantDue, Core.Stats.freezeInfo) và web/js/retention.js (Ret.core.streak / weeks / week / month / gap / backTier / next / pending /
 * event / chests / nextPrize), đồng hồ truyền vào, TZ=UTC (khóa ngày = ngày ĐỊA PHƯƠNG của máy). SwiftUI/Compose đọc native/shared/gen/vectors/streak.json:
 * bản port (LKCore.Streak / :core Streak) phải ra ĐÚNG out → chuỗi, lượt đóng băng và mốc trên app khớp web sau đồng bộ (cùng tài liệu `game`: freezes, frozen, ret).
 * Chạy: node scripts/native/gen-streak.mjs (ghi) · --check (so byte; scripts/test/native-streak.mjs gọi). docs/plans/NATIVE-PARITY.md lát P11-V2. */
process.env.TZ = 'UTC';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/streak.json';
const DAY = 864e5, H = 3600e3, NOW = Date.UTC(2026, 11, 1, 9, 0); // 2026-12-01 09:00 UTC (thứ Ba)
const key = t => new Date(t).toISOString().slice(0, 10), plain = x => JSON.parse(JSON.stringify(x));
function load() {
  const run = f => { const g = { console, setTimeout, clearTimeout, navigator: {}, localStorage: { getItem: () => null, setItem() {} } }; g.self = g; g.window = g; vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), g, { filename: f }); return g; };
  const C = run('web/js/core.js').Core, R = run('web/js/retention.js').Ret.core;
  return { S: C.Streak, freezeInfo: C.Stats.freezeInfo, R };
}
const days = (...offs) => offs.map(o => key(NOW + o * DAY)), range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export function streakVectors() {
  const { S, freezeInfo, R } = load();
  // 1) tập ngày tính chuỗi = stats.days > 0 ∪ game.days[].xp > 0 ∪ game.frozen
  const active = [[null, null], [{ days: {} }, {}], [{ days: { '2026-11-30': 3, '2026-11-29': 0, '2026-11-28': -1 } }, null], [null, { days: { '2026-11-30': { xp: 5 }, '2026-11-29': { xp: 0 }, '2026-11-28': { reviews: 4 }, '2026-11-27': null } }],
    [{ days: { '2026-11-30': 1 } }, { days: { '2026-11-30': { xp: 9 }, '2026-11-29': { xp: 2 } }, frozen: { '2026-11-28': 1, '2026-11-20': 1 } }], [{}, { frozen: { '2026-11-28': 1 } }]]
    .map(([stats, game]) => ({ stats, game, out: [...S.active(stats, game)].sort(), ret: [...R.activeDays({ stats, game })].sort() }));
  // 2) chuỗi liền + ngày cần tự đóng băng + mốc tặng lượt
  const D = { none: [], today: days(0), 'yesterday only': days(-1), 'today + 2 before': days(0, -1, -2), '3 then gap 1': days(-2, -3, -4), '3 then gap 2': days(-3, -4, -5), '3 then gap 3': days(-4, -5, -6), 'gap then today': days(0, -2, -3),
    '10 in a row to yesterday': days(...range(-10, -1)), '30 in a row': days(...range(-29, 0)), 'only future': days(1, 2), 'long ago': days(-40, -41), 'first week': days(-6, -5, -1), 'started 8 days ago': days(-8, -1), 'across month': days(...range(-3, 0)), 'two days ago only': days(-2) };
  const count = [];
  for (const [name, a] of Object.entries(D)) for (const [tag, now] of [['09:00', NOW], ['00:00', NOW - 9 * H], ['23:59', NOW + 14 * H + 59 * 60e3]]) count.push({ name: `${name} @ ${tag}`, now, days: a, out: S.count(new Set(a), now), ret: R.streak(new Set(a), now), gap: R.gap(new Set(a), now), firstWeek: S.firstWeek(new Set(a), now) });
  count.push({ name: 'year boundary', now: Date.UTC(2027, 0, 1, 0, 5), days: ['2026-12-30', '2026-12-31'], out: S.count(new Set(['2026-12-30', '2026-12-31']), Date.UTC(2027, 0, 1, 0, 5)), ret: R.streak(new Set(['2026-12-30', '2026-12-31']), Date.UTC(2027, 0, 1, 0, 5)), gap: R.gap(new Set(['2026-12-30', '2026-12-31']), Date.UTC(2027, 0, 1, 0, 5)), firstWeek: S.firstWeek(new Set(['2026-12-30', '2026-12-31']), Date.UTC(2027, 0, 1, 0, 5)) },
    { name: 'leap day', now: Date.UTC(2028, 2, 1, 8), days: ['2028-02-28', '2028-02-29'], out: S.count(new Set(['2028-02-28', '2028-02-29']), Date.UTC(2028, 2, 1, 8)), ret: R.streak(new Set(['2028-02-28', '2028-02-29']), Date.UTC(2028, 2, 1, 8)), gap: R.gap(new Set(['2028-02-28', '2028-02-29']), Date.UTC(2028, 2, 1, 8)), firstWeek: S.firstWeek(new Set(['2028-02-28', '2028-02-29']), Date.UTC(2028, 2, 1, 8)) });
  const freeze = [];
  for (const name of ['none', 'today', 'yesterday only', '3 then gap 1', '3 then gap 2', '3 then gap 3', 'gap then today', 'two days ago only', 'long ago']) for (const freezes of [0, 1, 2, '2', 5]) freeze.push({ name: `${name}, ${JSON.stringify(freezes)} left`, game: { freezes }, days: D[name], now: NOW, out: plain(S.freezeDays({ freezes }, new Set(D[name]), NOW)) });
  freeze.push({ name: 'no game', game: null, days: D['3 then gap 1'], now: NOW, out: plain(S.freezeDays(null, new Set(D['3 then gap 1']), NOW)) });
  const grant = [];
  for (const st of [0, 1, 6, 7, 8, 13, 14, 21, 70]) for (const game of [null, { freezes: 0 }, { freezes: 1 }, { freezes: 2 }, { freezes: 1, freezeOn: key(NOW) }, { freezes: 0, freezeOn: key(NOW - DAY) }]) grant.push({ st, game, now: NOW, out: S.grantDue(game, st, NOW) });
  const welcome = [[null, { quizzes: 1 }], [{}, { quizzes: 1 }], [{ freezeWelcome: 1 }, { quizzes: 1 }], [{}, { quizzes: 0 }], [{}, { reviews: 5 }], [{}, null], [{ freezeWelcome: 0 }, { quizzes: 2 }]].map(([game, delta]) => ({ game, delta, out: S.welcomeDue(game, delta) }));
  const info = [undefined, {}, { freezes: 2 }, { freezes: '1', frozen: { '2026-11-28': 1 }, freezeSaved: '2026-11-28', freezeSavedN: 2 }, { frozen: Object.fromEntries(range(1, 9).map(i => [`2026-11-${String(i).padStart(2, '0')}`, 1])) }, { freezes: 'x', freezeSavedN: 0 }]
    .map(game => ({ game: game ?? null, out: plain(freezeInfo(game)) }));
  // 3) lịch tuần / tháng / chuỗi tuần 5 trên 7
  const cal = [['empty', NOW, [], {}], ['mixed week', NOW, days(-1, 0, -8, -9), { [key(NOW - 2 * DAY)]: 1 }], ['frozen wins over done', NOW, days(-1), { [key(NOW - DAY)]: 1 }], ['sunday', NOW + 5 * DAY, days(0, 2, 4, 5), {}], ['monday', NOW - DAY, days(-2, -3), {}],
    ['year end', Date.UTC(2026, 11, 31, 22), ['2026-12-28', '2026-12-31', '2027-01-01'], { '2026-12-29': 1 }]];
  const week = cal.map(([name, now, a, frozen]) => ({ name, now, days: a, frozen, out: plain(R.week(new Set(a), frozen, now)) }));
  const month = [];
  for (const [name, now, a, frozen] of cal.slice(0, 3)) for (const off of [0, -1, 1]) month.push({ name: `${name}, off ${off}`, now, off, days: a, frozen, out: plain(R.month(new Set(a), frozen, now, off)) });
  for (const [name, now] of [['feb 2027 (starts Monday)', Date.UTC(2027, 1, 14, 12)], ['feb 2028 (leap)', Date.UTC(2028, 1, 29, 12)], ['jan → dec previous year', Date.UTC(2027, 0, 10, 12)]]) month.push({ name, now, off: name.startsWith('jan') ? -1 : 0, days: [key(now), key(now - DAY)], frozen: {}, out: plain(R.month(new Set([key(now), key(now - DAY)]), {}, now, name.startsWith('jan') ? -1 : 0)) });
  const W = { 'nothing': [], '5 this week': days(-1, 0, 1, 2, 3), '4 this week': days(-1, 0, 1, 2), 'this week 2, last two weeks 5+': days(-1, 0, ...range(-8, -4), ...range(-15, -10)), 'three full weeks': days(...range(-15, 5)), 'last week 4 breaks run': days(...range(-1, 3), ...range(-8, -5), ...range(-15, -9)) };
  const weeks = []; for (const [name, a] of Object.entries(W)) for (const need of [undefined, 5, 3, 7]) weeks.push({ name, need: need ?? null, now: NOW, days: a, out: plain(R.weeks(new Set(a), NOW, need)) });
  // 4) quay lại sau nghỉ, mốc, sự kiện mùa, rương
  const backTier = [null, 0, 1, 2, 3, 6, 7, 13, 14, 400].map(gap => ({ gap, out: R.backTier(gap) }));
  const next = [0, 1, 2, 3, 6, 7, 13, 29, 30, 99, 100, 179, 180, 364, 365, 399, 400, 999, 1000].map(streak => ({ streak, out: R.next(streak) }));
  const pending = []; for (const streak of [0, 2, 3, 6, 7, 13, 14, 31, 365, 1000]) for (const ret of [null, {}, { ms: { 3: 1 } }, { ms: { 3: 1, 7: 1, 14: 1 } }, { ms: Object.fromEntries(R.MILESTONES.map(m => [m, 1])) }]) pending.push({ streak, ret, out: R.pending(ret, streak) });
  const event = ['2026-10-26', '2026-10-27', '2026-11-30', '2026-12-01', '2026-12-14', '2026-12-15', '2027-01-15', '2027-01-16', '2027-03-15', '2027-04-15', '2027-04-16', '2030-01-01'].map(today => ({ today, out: (R.event(today) || { id: null }).id }));
  const chests = [null, {}, { ms: { 3: 1 } }, { ms: { 3: 1, 7: 1 }, opened: 1 }, { ms: { 3: 1 }, evDone: { autumn26: 1 }, opened: 0 }, { ms: { 3: 1 }, opened: 5 }, { ms: { 3: 1, 7: 1 }, opened: '1' }, { evDone: { winter26: 1 }, opened: 'x' }].map(ret => ({ ret, out: R.chests(ret) }));
  const prize = [null, {}, { own: { 'f:ice': 1 } }, { own: { 'f:ice': 1, 's:star': 1, 'f:fire': 1 } }, { own: { 's:star': 1 } }, { own: Object.fromEntries(R.POOL.map(p => [p, 1])) }, { own: { 'f:leaf': 1 } }].map(ret => ({ ret, out: R.nextPrize(ret) }));
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-streak.mjs from web/js/core.js (Core.Streak, Core.Stats.freezeInfo) + web/js/retention.js (Ret.core) – REAL code in node:vm, TZ=UTC; every day key is the LOCAL calendar day YYYY-MM-DD of the device. active: day set = stats.days[k] > 0 ∪ game.days[k].xp > 0 ∪ keys of game.frozen (out = Core.Streak.active, ret = Ret.core.activeDays; both sorted, must be equal). count: out = Streak.count(days, now) = consecutive days ending today, or ending yesterday when today is not studied yet (ret = Ret.core.streak, same rule); gap = days since the last studied day (null when today is studied or never studied, search ≤ 800 days); firstWeek = earliest studied day is within the last 7 days. freeze: freezeDays(game, days, now) = the 1–2 missed days right before today to auto-freeze (oldest first) when a studied day precedes them and game.freezes covers ALL of them, else []. grant: grantDue(game, streak, now) = streak is a positive multiple of 7, freezes < 2 and game.freezeOn ≠ today. welcome: one free freeze for life after the first finished lesson (delta.quizzes > 0, flag game.freezeWelcome). info: freezeInfo(game) → {left, max 2, used = last 7 frozen keys, lastSave, savedN}. week: Monday → Sunday cells {k, dow, st} with st frozen > done > today > future > miss. month: Monday-first grid of the month `off` months from now, null padding, {k, day, st, today}; learned = done + frozen. weeks: 5-of-7 weekly streak {cur = active days this week, ok = cur ≥ need, run = consecutive weeks reaching need, this week counted only when ok; scan ≤ 104 weeks}; need null = default 5. backTier(gap) → 0|3|7|14. next(streak) = next milestone, after 365 the next multiple of 100. pending(ret, streak) = highest milestone ≤ streak not yet in ret.ms, else 0. event(today) → season event id or null. chests(ret) = milestones + events earned − opened (≥ 0). prize: nextPrize(ret) = first POOL entry not owned, "" when all owned.',
    now: NOW, consts: { MILESTONES: plain(R.MILESTONES), EVENTS: plain(R.EVENTS), POOL: plain(R.POOL), freezeMax: 2 }, active, count, freeze, grant, welcome, info, week, month, weeks, backTier, next, pending, event, chests, prize }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = streakVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ streak.json mới' : '✗ streak.json cũ – chạy node scripts/native/gen-streak.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
