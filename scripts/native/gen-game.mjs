/* Native P11 – tiến độ & phần thưởng (cấp độ, nhiệm vụ ngày, huy hiệu, tuần học, chuỗi liền): vectors sinh từ CODE THẬT web/js/game.js
 * (Game.levelOf / questsFor / BADGES[].test / weekDots / runOf / totalOf / track), đồng hồ cố định, TZ=UTC. SwiftUI/Compose đọc native/shared/gen/vectors/game.json:
 * bản port (LKCore.GameRules / :core GameRules) phải ra ĐÚNG out – cùng tài liệu `game` của data contract (đồng bộ web ↔ app không lệch XP/cấp/huy hiệu).
 * Chữ hiển thị = khóa tiếng Việt (title/text/name/desc) → L10n sinh; KHÔNG viết tay. XP từng hoạt động: vectors/rewards.json (gen-rewards.mjs).
 * Chạy: node scripts/native/gen-game.mjs (ghi) · --check (so byte; scripts/test/native-game.mjs gọi). docs/plans/NATIVE-PARITY.md lát P11-V1. */
process.env.TZ = 'UTC';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/game.json';
const DAY = 864e5, H = 3600e3, NOW = Date.UTC(2026, 11, 1, 9, 0); // 2026-12-01 09:00 UTC (thứ Ba)
const key = t => new Date(t).toISOString().slice(0, 10);
const plain = x => JSON.parse(JSON.stringify(x));
/** game.js thật trong sandbox có đồng hồ điều khiển được (Date.now / new Date() = clock.t; todayKey = ngày UTC của clock). */
function load(clock = { t: NOW }, store = new Map()) {
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const Store = { get: async (k, d) => (store.has(k) ? JSON.parse(store.get(k)) : d), set: async (k, v) => { store.set(k, JSON.stringify(v)); } };
  const sb = { Core: { Store, todayKey: (d = new D()) => key(+d) }, Date: D, matchMedia: () => ({ matches: false }), navigator: {}, localStorage: { getItem: () => '0', setItem() {} }, console };
  sb.self = sb; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'web/js/game.js'), 'utf8'), sb, { filename: 'web/js/game.js' });
  return { Game: sb.Game, store, clock };
}
const evOut = e => (e.type === 'quest' ? { type: 'quest', id: e.quest.id, xp: e.quest.xp } : e.type === 'badge' ? { type: 'badge', id: e.badge.id } : { type: 'level', level: e.level, title: e.title });
export async function gameVectors() {
  const { Game: G } = load();
  // 1) cấp độ: cấp n cần 100 + 50·(n−1) XP; danh hiệu = LEVEL_TITLES[min(cấp−1, cuối)]
  const level = [0, 1, 99, 100, 101, 249, 250, 449, 450, 700, 999, 1000, 1349, 1350, 2499, 2500, 4000, 6249, 6250, 9999, 12000, 50000, 250000].map(xp => ({ xp, out: plain(G.levelOf(xp)) }));
  // 2) nhiệm vụ ngày: 3 nhiệm vụ tất định theo chuỗi ngày 'YYYY-MM-DD' (băm 31 + LCG), nhiệm vụ đầu luôn là ôn thẻ
  const days = []; for (let i = -3; i < 60; i++) days.push(key(NOW + i * DAY)); days.push('2024-02-29', '2027-01-01', '2030-12-31', '1999-12-31');
  const pool = new Map(); for (let i = 0; i < 800; i++) for (const q of G.questsFor(key(NOW + i * DAY))) pool.set(q.id, { id: q.id, icon: q.icon, text: q.text, metric: q.metric, goal: q.goal, xp: q.xp });
  const quests = days.map(day => ({ day, out: G.questsFor(day).map(q => q.id) }));
  // 3) huy hiệu: test(state, ctx) – ctx = { cards, mastered, streak } do app tính từ sổ từ
  const S = (o = {}) => ({ xp: 0, days: {}, best: {}, badges: {}, questsDone: {}, ...o, total: { reviews: 0, newWords: 0, quizzes: 0, perfect: 0, matches: 0, spoken: 0, readings: 0, listens: 0, lookups: 0, ...(o.total || {}) } });
  const C0 = { cards: 0, mastered: 0, streak: 0 };
  const bIn = [['empty', S(), C0], ['first review', S({ total: { reviews: 1 } }), C0], ['49 words', S(), { ...C0, cards: 49 }], ['50 words', S(), { ...C0, cards: 50 }], ['200 words', S(), { ...C0, cards: 200 }], ['500 words', S(), { ...C0, cards: 500 }],
    ['9 mastered', S(), { ...C0, mastered: 9 }], ['10 mastered', S(), { ...C0, mastered: 10 }], ['100 mastered', S(), { ...C0, cards: 120, mastered: 100 }], ['streak 2', S(), { ...C0, streak: 2 }], ['streak 3', S(), { ...C0, streak: 3 }],
    ['streak 7', S(), { ...C0, streak: 7 }], ['streak 30', S(), { ...C0, streak: 30 }], ['499 reviews', S({ total: { reviews: 499 } }), C0], ['500 reviews', S({ total: { reviews: 500 } }), C0], ['5 perfect', S({ total: { perfect: 5 } }), C0],
    ['49 spoken', S({ total: { spoken: 49 } }), C0], ['50 spoken', S({ total: { spoken: 50 } }), C0], ['5 readings', S({ total: { readings: 5 } }), C0], ['match 25 s', S({ best: { match: 25 } }), C0], ['match 24.9 s', S({ best: { match: 24.9 } }), C0],
    ['night 5', S({ total: { night: 5 } }), C0], ['night 4', S({ total: { night: 4 } }), C0], ['early 5', S({ total: { early: 5 } }), C0], ['49 new words in a day', S({ days: { '2026-11-30': { newWords: 49 } } }), C0],
    ['50 new words in a day', S({ days: { '2026-11-29': { newWords: 12 }, '2026-11-30': { newWords: 50 } } }), C0], ['level 4 (699 xp)', S({ xp: 699 }), C0], ['level 5 (700 xp)', S({ xp: 700 }), C0], ['level 10 (2700 xp)', S({ xp: 2700 }), C0], ['level 9 (2699 xp)', S({ xp: 2699 }), C0],
    ['everything', S({ xp: 9000, total: { reviews: 900, perfect: 9, spoken: 80, readings: 9, night: 6, early: 6 }, best: { match: 12 }, days: { '2026-11-30': { newWords: 60 } } }), { cards: 600, mastered: 150, streak: 45 }]];
  const badges = bIn.map(([name, s, c]) => ({ name, s, c, out: G.BADGES.filter(b => b.test(s, c)).map(b => b.id) }));
  // 4) tuần này (thứ 2 → CN) + chuỗi liền tới hôm nay; act = tập khóa ngày đã học
  const act = (...offs) => offs.map(o => key(NOW + o * DAY)), keyOf = d => key(+d);
  const wIn = [['none', NOW, []], ['today only', NOW, act(0)], ['yesterday + today', NOW, act(-1, 0)], ['mon tue', NOW, act(-1, 0, -8)], ['gap', NOW, act(-3, -2, 0)], ['5 in a row', NOW, act(-5, -4, -3, -2, -1)], ['future ignored by run', NOW, act(1, 2)],
    ['sunday', NOW + 5 * DAY, act(0, 3, 4, 5)], ['monday', NOW - DAY, act(-2, -3, -4)], ['year end', Date.UTC(2026, 11, 31, 23, 30), ['2026-12-28', '2026-12-30', '2026-12-31', '2027-01-02']], ['new year', Date.UTC(2027, 0, 1, 0, 5), ['2026-12-28', '2026-12-30', '2026-12-31']],
    ['30 in a row', NOW, act(...Array.from({ length: 30 }, (_, i) => -i))], ['leap day', Date.UTC(2028, 1, 29, 12), ['2028-02-27', '2028-02-28']]];
  const week = wIn.map(([name, now, a]) => { const w = G.weekDots(new Set(a), now, keyOf); return { name, now, act: a, out: { on: plain(w.on), days: w.days.map(keyOf), today: w.today, n: w.n }, run: G.runOf(new Set(a), now, keyOf) }; });
  // 5) tổng số liệu: bản cũ thiếu total.listens → cộng lại từ ngày
  const totals = [{ total: { reviews: 3 }, days: {} }, { total: { reviews: 3, listens: 0 }, days: { a: { listens: 4 } } }, { days: { a: { listens: 4 }, b: { listens: 2.5 }, c: {}, d: null } }, { total: { listens: 7, night: 2 }, days: { a: { listens: 4 } } }, {}]
    .map(s => ({ s, out: plain(G.totalOf(s)) }));
  // 6) Game.track: chuỗi bước { at, delta, ctx? } trên một máy → sau mỗi bước { gained, delta.xp sau cắt lặp, events } và tài liệu `game` cuối (đồng bộ nguyên văn)
  const T = (h, m = 0, d = 0) => NOW - 9 * H + d * DAY + h * H + m * 60e3, ctx = { cards: 60, mastered: 12, streak: 3 };
  const scen = [
    ['first review of the day', null, [{ at: T(9), delta: { reviews: 1, xp: 5 }, ctx: C0 }]],
    ['quest + level up in one step', { xp: 95 }, [{ at: T(10), delta: { reviews: 20, xp: 8 }, ctx: C0 }]],
    ['three quests of the day, each paid once', null, [{ at: T(9), delta: { reviews: 40, xp: 40 }, ctx }, { at: T(9, 30), delta: { newWords: 10, quizzes: 1, perfect: 1, matches: 2, spoken: 10, readings: 1, lookups: 5, xp: 60 }, ctx }, { at: T(10), delta: { reviews: 40, newWords: 10, quizzes: 1, perfect: 1, matches: 2, spoken: 10, readings: 1, lookups: 5, xp: 10 }, ctx }]],
    ['same lesson 6 times (repeat cut 20,20,10,10,2,2)', null, Array.from({ length: 6 }, (_, i) => ({ at: T(11, i), delta: { quizzes: 1, xp: 20, src: 'gq:a' } }))],
    ['other lesson + next day reset the repeat count', null, [...Array.from({ length: 3 }, (_, i) => ({ at: T(11, i), delta: { xp: 20, src: 'gq:a' } })), { at: T(11, 9), delta: { xp: 20, src: 'gq:b' } }, { at: T(8, 0, 1), delta: { xp: 20, src: 'gq:a' } }]],
    ['night owl counted once per day (22:00–03:59)', null, [{ at: T(22), delta: { reviews: 1, xp: 2 } }, { at: T(23, 30), delta: { reviews: 1, xp: 2 } }, { at: T(3, 59, 1), delta: { reviews: 1, xp: 2 } }, { at: T(4, 0, 1), delta: { reviews: 1, xp: 2 } }]],
    ['early bird (04:00–06:59), no XP = no flag', null, [{ at: T(5), delta: { lookups: 1 } }, { at: T(6, 59), delta: { reviews: 1, xp: 2 } }, { at: T(7), delta: { reviews: 1, xp: 2 } }]],
    ['best scores', null, [{ at: T(9), delta: { matches: 1, matchTime: 31.5, xp: 10 } }, { at: T(9, 5), delta: { matches: 1, matchTime: 24.2, blitzScore: 12, xp: 10 }, ctx: C0 }, { at: T(9, 9), delta: { matchTime: 40, blitzScore: 9, xp: 1 }, ctx: C0 }]],
    ['badges from ctx, never twice', { total: { reviews: 499 } }, [{ at: T(9), delta: { reviews: 1, xp: 2 }, ctx: { cards: 50, mastered: 10, streak: 7 } }, { at: T(9, 1), delta: { reviews: 1, xp: 2 }, ctx: { cards: 500, mastered: 100, streak: 30 } }, { at: T(9, 2), delta: { reviews: 1, xp: 2 } }]],
    ['unknown metric kept per day only', null, [{ at: T(9), delta: { listens: 2, shadow: 3, xp: 4 } }]],
    ['old quest marks dropped, days trimmed to 400', { questsDone: { '2026-11-30': ['review20'] }, days: Object.fromEntries(Array.from({ length: 402 }, (_, i) => [key(NOW - (i + 1) * DAY), { xp: 1 }])) }, [{ at: T(9), delta: { reviews: 1, xp: 2 } }]],
    ['zero xp step', null, [{ at: T(9), delta: { lookups: 5 }, ctx: C0 }]],
  ];
  const track = [];
  for (const [name, seed, steps] of scen) {
    const store = new Map(); if (seed) store.set('game', JSON.stringify(S(seed)));
    const { Game, clock } = load({ t: steps[0].at }, store), out = [];
    for (const st of steps) { clock.t = st.at; const delta = { ...st.delta }, r = await Game.track(delta, st.ctx); out.push({ gained: r.gained, xp: delta.xp ?? null, events: r.events.map(evOut) }); }
    const fin = JSON.parse(store.get('game')), n = Object.keys(fin.days).length;
    if (n > 20) { const ks = Object.keys(fin.days).sort(); fin.days = { [ks[0]]: fin.days[ks[0]], [ks[n - 1]]: fin.days[ks[n - 1]] }; fin.daysCount = n; fin.daysFirst = ks[0]; } // ca cắt 400 ngày: chỉ giữ đầu/cuối + số đếm
    track.push({ name, seed: seed ? S(seed.days && Object.keys(seed.days).length > 20 ? { ...seed, days: undefined, daysFill: { from: key(NOW - 402 * DAY), to: key(NOW - DAY), value: { xp: 1 } } } : seed) : null, steps: steps.map(s => ({ at: s.at, delta: s.delta, ctx: s.ctx ?? null })), out, state: fin, xprep: store.has('xprep') ? JSON.parse(store.get('xprep')) : null });
  }
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-game.mjs from web/js/game.js (REAL code in node:vm, fixed clock, TZ=UTC; local day key = YYYY-MM-DD). level: levelOf(xp) → {level, into, need, title} (level n needs 100 + 50·(n−1) XP; title = Vietnamese L10n key or a literal "Band x"). questPool = the 11 daily quests; quests: questsFor(day) → 3 ids (h = Σ h·31 + charCode over the day string, uint32; first = pool[h % 2]; then h = h·1103515245 + 12345 (uint32), pool[2 + h % 9], no repeats). badgeTable = id/icon/name/desc keys in display order; badges: ids whose test(s, c) passes (c = {cards, mastered, streak}). week: weekDots(act, now) → on[7] Monday-first (today always on), days[7] keys, today index, n; run = runOf(act, now) = consecutive days ending today, today counted even when not in act. totals: totalOf(s) (missing total.listens → sum of days[].listens). track: Game.track(delta, ctx) steps on one device – out[i] = {gained (incl. quest XP), xp = delta.xp after the same-src repeat cut (rewards.json repCut), events}; state = the stored `game` document afterwards (badges values = clock ms at award); xprep = per-device repeat counter {k: day, m: {src: count}} (not synced). Metric keys add to days[day] and, when present in total, to total; xp/src never stored as metrics; night flag 22:00–03:59 and early flag 04:00–06:59 local, once per day, only when XP was gained; days trimmed to the newest 400 keys; questsDone keeps today only. seed.daysFill = {from, to, value}: fill every day key in the range before running.',
    now: NOW, levelTitles: plain(G.LEVEL_TITLES()), level, questPool: [...pool.values()], quests, badgeTable: G.BADGES.map(b => ({ id: b.id, icon: b.icon, name: b.name, desc: b.desc })), badges, week, totals, track }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = await gameVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ game.json mới' : '✗ game.json cũ – chạy node scripts/native/gen-game.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
