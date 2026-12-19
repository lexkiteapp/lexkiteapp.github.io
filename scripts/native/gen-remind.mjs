/* Native C06 – luật nhắc học chung: vectors sinh từ CODE THẬT web/js/remind.js (Remind.plan / pickTime / clampQuiet / permStep / askDue / ignoredOf), TZ=UTC.
 * SwiftUI/Compose đọc native/shared/gen/vectors/remind.json: mỗi ca {in, out} – bản port phải ra ĐÚNG at/day/d/type/tpl/url/vars (≤ 1 tin/ngày + tin 2 giữ chuỗi,
 * giờ yên lặng, giãn cách sau 3 lần bỏ qua, ngày 7 lời cuối, không lặp mẫu 7 ngày). Chữ hiển thị = khóa tpl → t(khóa Việt, vars) ở native/shared/strings; KHÔNG viết tay.
 * Chạy: node scripts/native/gen-remind.mjs (ghi) · --check (so byte; scripts/test/native-remind.mjs gọi). docs/REMINDERS.md, docs/NATIVE-PARITY.md (C06). */
process.env.TZ = 'UTC'; // trước khi nạp remind.js: lịch theo giờ địa phương = UTC (native test chạy TimeZone UTC)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/remind.json';
const DAY = 864e5, NOW = Date.UTC(2026, 11, 1, 9, 0); // 2026-12-01 09:00 UTC (thứ Ba)
const key = t => new Date(t).toISOString().slice(0, 10);
const hours = h => { const a = Array(24).fill(0); a[h] = 20; a[(h + 5) % 24] = 3; return a; };
const daysAgo = (k, v = 5, skip = 0) => Object.fromEntries(Array.from({ length: k }, (_, i) => [key(NOW - (i + 1 + skip) * DAY), v]));
const card = (word, due, ctx) => ({ word, ctx, srs: { reps: 2, last: 1, due } });
const load = () => { const g = { self: null }; g.self = g; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'web/js/remind.js'), 'utf8'), g, { filename: 'web/js/remind.js' }); return g.Remind; };
export function remindVectors() {
  const R = load(), cards = [card('resilient', NOW + 2 * DAY, 'She stayed resilient under pressure.'), card('mitigate', NOW + DAY, 'We must mitigate the risk.'), card('plain', NOW - DAY, '')];
  const quiet = { quietStart: '22:00', quietEnd: '07:00' };
  const base = { now: NOW, settings: { reminderOn: true, reminderAuto: true, ...quiet }, stats: { hours: hours(20), days: daysAgo(5) }, streak: 4, cards };
  const P = [['base', base], ['studied-today', { ...base, stats: { ...base.stats, days: { ...base.stats.days, [key(NOW)]: 3 } } }],
    ['partial-goal', { ...base, settings: { ...base.settings, dailyGoal: 20 }, stats: { ...base.stats, days: { ...base.stats.days, [key(NOW)]: 5 } } }],
    ['off', { ...base, settings: { reminderOn: false } }], ['remote-fcm', { ...base, remote: true }], ['s2-off', { ...base, s2: false }], ['opens-1-streak-1', { ...base, streak: 1, opens: 1 }],
    ['ignored-3', { ...base, hist: [1, 2, 3].map(i => ({ day: key(NOW - i * DAY), tpl: 'due' + i })), stats: { hours: hours(20), days: {} }, streak: 0 }],
    ['manual-time', { ...base, settings: { reminderOn: true, reminderAuto: false, reminderTime: '07:45', ...quiet }, stats: {} }],
    ['quiet-clamp', { ...base, settings: { reminderOn: true, reminderAuto: false, reminderTime: '23:10', ...quiet }, stats: {}, streak: 0 }],
    ['types-only-week', { ...base, settings: { ...base.settings, remTypes: { due: false, word: false, streak: false, conf: false, goal: false, path: false, diary: false } } }],
    ['path-next', { ...base, cards: [], streak: 0, next: { u: 'Greetings', url: '#/lesson/go' } }], ['new-user-goal', { ...base, cards: [], streak: 0, settings: { ...base.settings, dailyGoal: 15 }, stats: {} }],
    ['diary', { ...base, diary: { at: NOW + 2 * DAY, m: 30 } }], ['past', { ...base, now: Date.UTC(2026, 11, 1, 21, 0), past: true }],
    ['recent-habit', { ...base, recent: Array.from({ length: 7 }, (_, i) => ({ day: key(NOW - (i + 1) * DAY), m: 7 * 60 + 40 })) }]];
  const plan = P.map(([name, x]) => {
    const calls = [], tt = (k, v) => { calls.push({ k, v: v ? { ...v } : {} }); return k; };
    const out = R.plan({ ...x, t: tt }), vecs = [];
    for (let i = 0; i < out.length; i++) vecs.push({ at: out[i].at, day: out[i].day, d: out[i].d, type: out[i].type, tpl: out[i].tpl, url: out[i].url, title: calls[2 * i].k, body: calls[2 * i + 1].k, vars: calls[2 * i].v });
    const { t, ...inp } = x; return { name, in: inp, out: vecs };
  });
  const times = [], quietS = [{}, quiet, { quietStart: '08:00', quietEnd: '08:00' }, { quietStart: '00:00', quietEnd: '06:00' }];
  for (const q of quietS) for (const n of [0, 359, 360, 420, 1199, 1200, 1259, 1260, 1320, 1380, 1439]) times.push({ n, s: q, in: R.inQuiet(n, q), clamp: R.clampQuiet(n, q) });
  const pick = [[{ hours: hours(20), days: daysAgo(5) }, { reminderAuto: true }], [{ hours: hours(6), days: daysAgo(4) }, {}], [{ hours: hours(20), days: daysAgo(2) }, { reminderTime: '08:15' }], [{}, { reminderAuto: false, reminderTime: '21:00' }], [{}, {}], [{ hours: hours(23), days: daysAgo(6) }, { ...quiet }]]
    .map(([stats, s]) => ({ stats, s, min: R.pickTime(stats, s, null) }));
  const habit = [[], [{ m: 450 }], Array.from({ length: 6 }, () => ({ m: 450 })), Array.from({ length: 8 }, (_, i) => ({ m: 1430 + (i % 3) * 5 - (i % 2) * 20 })), Array.from({ length: 10 }, (_, i) => ({ m: i < 5 ? 480 : 1200 }))].map(recent => ({ recent, min: R.habitMin(recent) }));
  const perm = []; for (const prev of ['', 'default', 'granted', 'denied', 'prompt']) for (const st of ['default', 'granted', 'denied', 'prompt']) perm.push({ prev, st, out: R.permStep(prev, st) });
  const d0 = Date.UTC(2026, 10, 1), study = days => Object.fromEntries(days.map(k => [k, 2]));
  const ask = [[null, {}], [{ n: 0 }, {}], [{ n: 1, at: d0, no: 1 }, study(['2026-11-10'])], [{ n: 1, at: d0, no: 1 }, study(['2026-11-10', '2026-11-11', '2026-11-12'])], [{ n: 1, at: d0, no: 0 }, study(['2026-11-10', '2026-11-11', '2026-11-12'])], [{ n: 2, at: d0, no: 1 }, study(['2026-11-10', '2026-11-11', '2026-11-12'])]]
    .flatMap(([r, days]) => [d0 + 6 * DAY, d0 + 8 * DAY].map(now => ({ r, days, now, out: R.askDue(r, days, now) })));
  const ign = [[[], {}, '2026-12-01'], [[{ day: '2026-11-29' }, { day: '2026-11-30' }], {}, '2026-12-01'], [[{ day: '2026-11-29' }, { day: '2026-11-30' }], { '2026-11-30': 3 }, '2026-12-01'], [[{ day: '2026-12-01' }], {}, '2026-12-01']].map(([hist, days, today]) => ({ hist, days, today, out: R.ignoredOf(hist, days, today) }));
  const tpl = Object.fromEntries(Object.entries(R.TPL).map(([k, v]) => [k, v.map(([id]) => id)]));
  const tplText = Object.fromEntries(Object.entries(R.TPL).map(([k, v]) => [k, v.map(([id, title, body]) => ({ id, title, body }))])); // nguồn chữ cho native (khóa Việt → strings), không viết tay
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-remind.mjs from web/js/remind.js (Remind.plan/pickTime/clampQuiet/permStep/askDue/ignoredOf), TZ=UTC, now=2026-12-01T09:00Z. Native ports (iOS LKCore, Android :core) must reproduce every out exactly. title/body are Vietnamese i18n KEYS (t(key, vars) from native/shared/strings); at = epoch ms.', now: NOW, seq: R.SEQ, final: R.FINAL, types: R.TYPES, tpl, tplText, plan, quiet: times, pick, habit, perm, ask, ignored: ign }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = remindVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ remind.json mới' : '✗ remind.json cũ – chạy node scripts/native/gen-remind.mjs'); process.exit(ok ? 0 : 1); }
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
