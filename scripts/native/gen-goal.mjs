/* Native P10 – mục tiêu & mức sẵn sàng thi (#/goal): vectors sinh từ CODE THẬT web/js/goal.js (current / weeklyTargets / thisWeek / readiness + bảng SCALE, SPLIT, UNIT, HOURS)
 * chạy trong node:vm cùng web/js/core.js thật (daysTo, todayKey) và App.goalLabel thật (web/js/hubs.js), đồng hồ cố định, TZ=UTC.
 * SwiftUI/Compose đọc native/shared/gen/vectors/goal.json: bản port (LKStore.Goal / :core Goal) phải ra ĐÚNG out – điểm ước tính, chỉ tiêu tuần, % sẵn sàng, kỹ năng yếu
 * trên app khớp web sau đồng bộ (settings.goal, settings.placement, game.days, game.toeicTests, kho `mocks`). Chữ = khóa tiếng Việt đã thế biến → L10n sinh; KHÔNG viết tay.
 * Chạy: node scripts/native/gen-goal.mjs (ghi) · --check (so byte; scripts/test/native-goal.mjs gọi). docs/plans/NATIVE-PARITY.md lát P10-V1. */
process.env.TZ = 'UTC';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/goal.json';
const DAY = 864e5, NOW = Date.UTC(2026, 11, 3, 9, 0); // 2026-12-03 09:00 UTC (thứ Năm → tuần này có 4 ngày T2–T5)
const key = t => new Date(t).toISOString().slice(0, 10), plain = x => JSON.parse(JSON.stringify(x));
const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
/** Phần THUẦN của goal.js: từ đầu IIFE tới hết hàm readiness() (phần sau là màn hình DOM), xuất các hàm ra window.__G. */
function goalCore() {
  const s = src('web/js/goal.js'), at = s.indexOf('\n  async function readiness('); if (at < 0) throw new Error('gen-goal: không thấy readiness() trong web/js/goal.js');
  let i = s.indexOf(') {', at) + 2, depth = 0;
  for (; i < s.length; i++) { const c = s[i]; if (c === '{') depth++; else if (c === '}' && --depth === 0) break; }
  return s.slice(0, i + 1) + '\n  window.__G = { HOURS, UNIT, SPLIT, SCALE, NAME, CEFR, cefrN, weeksLeft, current, weeklyTargets, thisWeek, readiness, pathFor, MOCKH };\n})();';
}
function load(clock, mocks) {
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(clock.t); } static now() { return clock.t; } }
  const g = { console, Date: D, setTimeout, clearTimeout, navigator: {}, localStorage: { getItem: () => null, setItem() {} } }; g.self = g; g.window = g;
  vm.createContext(g); vm.runInContext(src('web/js/core.js'), g, { filename: 'web/js/core.js' });
  g.Core.Store = { get: async (k, d) => (k === 'mocks' && mocks.v ? JSON.parse(JSON.stringify(mocks.v)) : d), set: async () => {} };
  const lab = /App\.goalLabel = [^\n]*?;\n/.exec(src('web/js/hubs.js')); if (!lab) throw new Error('gen-goal: không thấy App.goalLabel trong web/js/hubs.js');
  g.t = (k, v) => (v ? k.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m)) : k);
  g.UI = { $: () => null, esc: x => x, toast() {} }; g.App = { state: { settings: {}, game: {} }, routes: {}, view: () => null };
  g.Chars = { name: w => (w === 'ama' ? 'Ama' : 'Carlos') }; g.ST = { tImg: w => w }; g.I18N = { lang: () => 'en' };
  vm.runInContext(lab[0], g); vm.runInContext(goalCore(), g, { filename: 'web/js/goal.js' });
  return { G: g.__G, App: g.App };
}
export async function goalVectors() {
  const clock = { t: NOW }, mocks = { v: null }, { G, App } = load(clock, mocks), st = App.state;
  const set = (o = {}) => { st.settings = o.settings || {}; st.game = o.game || {}; mocks.v = o.mocks || null; clock.t = o.now || NOW; };
  const date = n => key(NOW + n * DAY);
  // 1) điểm hiện tại: thi thử gần nhất → kiểm tra đầu vào → mặc định
  const S = { none: {}, 'placement band 5.5': { settings: { placement: { band: '5.5' } } }, 'placement band text': { settings: { placement: { band: 'B1' } } }, 'placement cefr B1/B2': { settings: { placement: { vCefr: 'B1', gCefr: 'B2' } } },
    'placement cefr A2/C1': { settings: { placement: { vCefr: 'A2', gCefr: 'C1' } } }, 'placement vocab only C1': { settings: { placement: { vCefr: 'c1' } } }, 'placement grammar only A1': { settings: { placement: { gCefr: 'A1' } } },
    'mock 6.5': { settings: { placement: { band: '5.0' } }, mocks: [{ overall: 6.5, bands: { listening: 7, reading: 6.5, writing: 6, speaking: 6.5 } }, { overall: 6, bands: { listening: 6.5, reading: 6, writing: 5.5, speaking: 6 } }, { overall: 5.5, bands: { listening: 6, reading: 5.5, writing: 5, speaking: 5.5 } }] },
    'mock without overall': { settings: { placement: { band: '6.0' } }, mocks: [{ bands: { listening: 7 } }] }, 'mock, two skills only': { mocks: [{ overall: 7, bands: { listening: 7.5, reading: 6.5 } }] }, 'mock without bands': { mocks: [{ overall: 7 }] },
    'toeic tests': { game: { toeicTests: [{ total: 520, ls: 280, rs: 240 }, { total: 610, ls: 330, rs: 280 }, { total: 705, ls: 380, rs: 325 }] } }, 'toeic one test': { game: { toeicTests: [{ total: 400, ls: 150, rs: 250 }] } } };
  const current = [];
  for (const [name, o] of Object.entries(S)) for (const exam of ['ielts', 'ieltsgt', 'toeic', 'toefl', 'general']) { set(o); current.push({ name, exam, state: plain(o), out: await G.current(exam) }); }
  // 2) chỉ tiêu tuần: giờ cần = HOURS(khoảng cách) / số tuần còn lại, kẹp 3…trần của kỳ thi; chia theo SPLIT, đổi ra số bài theo UNIT
  const weekly = [];
  for (const [exam, target, cur] of [['ielts', 7, 6], ['ielts', 6.5, 6.5], ['ielts', 6, 7.5], ['ielts', 9, 4], ['ieltsgt', 7, 5.5], ['toeic', 750, 450], ['toeic', 990, 300], ['toeic', 600, 590], ['toefl', 4.5, 3.5], ['toefl', 6, 2], ['general', 4, 2], ['general', 6, 1], ['general', 3, 3]])
    for (const d of [-3, 0, 1, 7, 8, 30, 90, 365]) { set(); const g = { exam, target, date: date(d) }; weekly.push({ g, cur, weeksLeft: G.weeksLeft(g), out: plain(G.weeklyTargets(g, cur)) }); }
  // 3) tuần này (thứ Hai → hôm nay) cộng từ game.days
  const gd = (now, m) => Object.fromEntries(Object.entries(m).map(([o, v]) => [key(now + o * DAY), v]));
  const full = { newWords: 5, listens: 1, readings: 2, writes: 1, spoken: 4, grammar: 1, xp: 50 };
  const tw = [['empty', NOW, {}], ['thursday, 4 days + last week ignored', NOW, gd(NOW, { 0: full, '-1': { newWords: 3 }, '-2': { listens: 2, spoken: 6 }, '-3': { readings: 1, grammar: 2 }, '-4': { newWords: 99, writes: 9 }, 1: { newWords: 50 } })],
    ['monday', NOW - 3 * DAY, gd(NOW - 3 * DAY, { 0: full, '-1': { newWords: 40 } })], ['sunday', NOW + 3 * DAY, gd(NOW + 3 * DAY, Object.fromEntries([0, -1, -2, -3, -4, -5, -6, -7].map(o => [o, full])))], ['unknown metrics', NOW, gd(NOW, { 0: { reviews: 30, lookups: 4, quizzes: 2 } })]]
    .map(([name, now, days]) => { set({ game: { days }, now }); return { name, now, days, out: plain(G.thisWeek()) }; });
  // 4) mức sẵn sàng thi: chỉ dùng điểm THẬT (thi thử / kiểm tra đầu vào); chưa có → trạng thái trống, không bịa số
  const R = [['ielts, no score', 'ielts', 7, 60, S.none], ['ielts, placement only', 'ielts', 7, 60, S['placement band 5.5']], ['ielts, mock 6.5 → 7', 'ielts', 7, 45, S['mock 6.5']], ['ielts, mock 6.5 → 6.5', 'ielts', 6.5, 45, S['mock 6.5']], ['ielts, mock above target', 'ielts', 6, 45, S['mock 6.5']],
    ['ielts, target = min', 'ielts', 4, 45, S['mock 6.5']], ['ielts, two skills', 'ielts', 7.5, 10, S['mock, two skills only']], ['ielts, mock without bands', 'ielts', 8, 10, S['mock without bands']], ['ielts, exam today', 'ielts', 7, 0, S['mock 6.5']], ['ielts, exam passed', 'ielts', 7, -5, S['mock 6.5']],
    ['ieltsgt, mock', 'ieltsgt', 7, 30, S['mock 6.5']], ['toeic, no test', 'toeic', 750, 60, S.none], ['toeic, 3 tests → 750', 'toeic', 750, 60, S['toeic tests']], ['toeic, 3 tests → 990', 'toeic', 990, 20, S['toeic tests']], ['toeic, one weak listening', 'toeic', 600, 20, S['toeic one test']],
    ['toefl, never real', 'toefl', 4.5, 40, S['mock 6.5']], ['general, no placement', 'general', 4, 90, S.none], ['general, placement B1/B2 → B2', 'general', 4, 90, S['placement cefr B1/B2']], ['general, placement A2/C1 → C2', 'general', 6, 200, S['placement cefr A2/C1']]];
  const readiness = [];
  for (const [name, exam, target, d, o] of R) {
    set(o); const g = { exam, target, date: date(d) }, cur = await G.current(exam), w = G.weeklyTargets(g, cur), wl = G.weeksLeft(g), r = plain(await G.readiness(g, cur, wl, w.hrs, null));
    readiness.push({ name, g, state: plain(o), cur, weeksLeft: wl, hrs: w.hrs, out: { real: r.real, pct: r.pct, raw: r.raw, weakK: r.weakK, chip: r.chip, cur: r.cur, target: r.target, of: r.of, pctL: r.pctL, days: r.days, hrs: r.hrs, emptyHref: r.empty.href, emptyCta: r.empty.cta,
      skills: r.skills.map(s => ({ k: s.k, v: s.v, top: s.top, band: s.band, weak: s.weak, status: s.status, href: s.href, bars: s.bars })), drill: r.drill ? { title: r.drill.title, href: r.drill.href } : null, mock: { title: r.mock.title, sub: r.mock.sub, href: r.mock.href } } });
  }
  const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, plain(v)]));
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-goal.mjs from web/js/goal.js (the pure half: everything up to and including readiness(); REAL code in node:vm with the real web/js/core.js daysTo/todayKey and App.goalLabel of web/js/hubs.js; fixed clock, TZ=UTC, local day keys). consts: SCALE[exam] = [step, min, max, default target, max hours/week]; SPLIT = share of weekly minutes per activity; UNIT = minutes per unit; hours[exam] = HOURS(gap) for gap 1 (linear: ielts/ieltsgt 150·gap, toeic 60·gap/100 → listed for gap 100, toefl 120·gap, general 200·gap). current(exam): toeic → total of the LAST game.toeicTests entry else 450; toefl → 3.5; general → round(mean(vCefr, gCefr) as 1…6) or the one present, else 2; ielts/ieltsgt → mocks[0].overall (store `mocks`, newest first) → parseFloat(placement.band) || 5 → 5. weekly: weeklyTargets(g, cur) with weeksLeft = max(1, ceil(daysTo(g.date) / 7)); gap = max(0.5 (toeic 50), target − cur); hrs = min(cap, max(3, HOURS(gap) / weeksLeft)); t[k] = max(1, round(hrs·60·share / UNIT[k])) for share > 0; out.hrs rounded to 0.1. thisWeek: sums newWords→words, listens, readings, writes, spoken, grammar over Monday…today of game.days; dow = 0 Monday. readiness(g, cur, weeksLeft, hrs): real = a real score exists (ielts: mocks[0].overall or placement.band; toeic: a test; general: any placement; toefl: never); pct = real ? clamp(round((cur − min) / max(0.1, target − min) · 100), 4, 100) : 0; skills only for bands present (ielts 4 skills, toeic listening/reading = ls/rs), weak = v < target − 0.25 (toeic: v < target/2 − 25), top 9 (toeic 495), bars = last ≤ 5 results oldest → newest as max(12, round(v/top·100)); weakK = lowest skill (first on ties, order listening, reading, writing, speaking); strings are the Vietnamese L10n keys with variables filled in (days "" when the exam day is today or past; hrs = round(hrs · weeksLeft)); mock.title here is always the no-date variant (next = null).',
    now: NOW, consts: { SCALE: J(G.SCALE), SPLIT: J(G.SPLIT), UNIT: plain(G.UNIT), NAME: plain(G.NAME), CEFR: plain(G.CEFR), hours: { ielts: G.HOURS.ielts(1), ieltsgt: G.HOURS.ieltsgt(1), toeic: G.HOURS.toeic(100), toefl: G.HOURS.toefl(1), general: G.HOURS.general(1) },
      pathFor: Object.fromEntries(['ielts', 'ieltsgt', 'toeic', 'toefl', 'general'].map(e => [e, G.pathFor(e)])), mockHref: Object.fromEntries(['ielts', 'ieltsgt', 'toeic', 'toefl', 'general'].map(e => [e, G.MOCKH(e)])) },
    current, weekly, thisWeek: tw, readiness }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = await goalVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ goal.json mới' : '✗ goal.json cũ – chạy node scripts/native/gen-goal.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
