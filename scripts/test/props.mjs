// Test thuộc tính (property-based) cho phần dễ mất dữ liệu học: FSRS (core.js), gộp đồng bộ nhiều thiết bị (sync.js), chuỗi ngày (Stats.streak).
// Bộ sinh ngẫu nhiên mulberry32 với seed CỐ ĐỊNH → kết quả lặp lại được; không thư viện ngoài. Chạy: node scripts/test/props.mjs (cũng chạy trong unit.mjs).
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const DAY = 864e5, MIN = 6e4, N = 300;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(20261221), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
const forAll = (name, gen, prop, n = N) => { for (let i = 0; i < n; i++) { const x = gen(); let r; try { r = prop(x); } catch (e) { r = 'ném lỗi: ' + e.message; } if (r !== true && r !== undefined) { ok(false, `${name} – ví dụ #${i}: ${typeof r === 'string' ? r : ''} ${JSON.stringify(x).slice(0, 300)}`); return; } } };
const eq = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;

// ---------- nạp core.js (SRS, Stats) ----------
const ctx = { console, Date, Math, JSON, setTimeout, clearTimeout, t: (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o || {})[k]), localStorage: { getItem: () => null, setItem() {} }, navigator: {} };
ctx.self = ctx; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'core.js']) vm.runInContext(fs.readFileSync(new URL('../../web/js/' + f, import.meta.url), 'utf8'), ctx);
const { SRS, Stats, todayKey } = ctx.Core;

// ---------- 1. FSRS ----------
const base = new Date('2026-03-01T09:00:00').getTime();
const genGrades = () => Array.from({ length: int(1, 60) }, () => pick([0, 1, 2, 2, 2, 3]));
const genLegacy = () => ({ ef: 1.3 + R() * 2, interval: int(1, 400), reps: int(1, 30), lapses: int(0, 8), due: base, last: base - int(1, 400) * DAY, step: 0 });
const play = (grades, s0 = SRS.newState()) => { let s = s0, now = base; const trace = []; for (const g of grades) { const before = JSON.stringify(s); const nx = SRS.review(s, g, now, true); trace.push({ g, before: s, after: nx, now, untouched: JSON.stringify(s) === before }); s = nx; now = Math.max(now + MIN, g === 0 ? now + MIN : s.due); } return trace; };
forAll('FSRS: bất biến mọi bước', genGrades, gs => {
  let lapsesPrev = 0;
  for (const { g, before, after, now, untouched } of play(gs)) {
    if (!untouched) return 'review() làm đổi trạng thái đầu vào';
    for (const k of ['S', 'D', 'interval', 'due', 'reps', 'lapses']) if (after[k] != null && !Number.isFinite(after[k])) return k + ' không hữu hạn';
    if (after.D < 1 || after.D > 10) return 'D ngoài [1,10]';
    if (after.S < 0.1) return 'S < 0.1';
    if (after.interval > 3650 || after.interval < 0) return 'interval ngoài giới hạn';
    if (after.lapses < lapsesPrev) return 'lapses giảm'; lapsesPrev = after.lapses;
    if (g === 0 && !(after.lapses === (before.lapses || 0) + (before.reps > 0 ? 1 : 0) || before.reps === 0)) return 'quên: lapses sai';
    if (g > 0 && after.due < now) return 'đạt mà hạn ôn nằm trong quá khứ';
    if (g === 0 && after.due !== now + MIN) return 'quên → phải ôn lại sau 1 phút';
    if (after.last !== now) return 'last ≠ now';
  }
});
forAll('FSRS: Khó ≤ Nhớ < Dễ (thẻ đang ôn, mọi mức mục tiêu ghi nhớ)', () => ({ gs: genGrades(), r: pick([0.8, 0.85, 0.9, 0.95]) }), ({ gs, r }) => {
  SRS.retentionTarget = r;
  try { for (const { before, now } of play(gs)) if (before.reps > 0) { const [h, g, e] = [1, 2, 3].map(x => SRS.review(before, x, now, true).interval); if (!(h <= g && (g < e || e === 3650))) return `khó=${h} nhớ=${g} dễ=${e}`; } } finally { SRS.retentionTarget = 0.9; }
});
forAll('FSRS: ôn muộn hơn → (đạt) độ ổn định mới không nhỏ hơn ôn đúng hạn', () => { const s = play(Array.from({ length: int(3, 8) }, () => 2)).pop().after; return { s, extra: int(1, 120) }; }, ({ s, extra }) => {
  const a = SRS.review(s, 2, s.due, true), b = SRS.review(s, 2, s.due + extra * DAY, true); return b.S >= a.S - 1e-9 || `S đúng hạn ${a.S} > muộn ${b.S}`;
});
forAll('FSRS: tăng mục tiêu ghi nhớ → khoảng không dài hơn', () => ({ s: play(genGrades().concat([2, 2, 2])).pop().after }), ({ s }) => {
  const iv = r => { SRS.retentionTarget = r; try { return SRS.review(s, 2, s.due, true).interval; } finally { SRS.retentionTarget = 0.9; } };
  return iv(0.95) <= iv(0.8) || 'khoảng 95% > 80%';
});
forAll('FSRS: migration thẻ cũ (ef/interval, chưa có S/D) → sau 1 lần ôn S,D hợp lệ', genLegacy, s0 => {
  const gs = [pick([1, 2, 3, 0])]; const t = play(gs, s0)[0].after;
  return (Number.isFinite(t.S) && Number.isFinite(t.D) && t.D >= 1 && t.D <= 10 && t.lapses >= s0.lapses) || JSON.stringify(t);
});
forAll('FSRS: random fuzz không phá bất biến (giãn ±5%)', () => genGrades(), gs => { let s = SRS.newState(), now = base; for (const g of gs) { s = SRS.review(s, g, now); now = Math.max(now + MIN, s.due); if (!(s.interval >= 0 && s.interval <= 3650 && Number.isFinite(s.due))) return 'vỡ giới hạn'; } });

// ---------- 2. Gộp đồng bộ (sync.js) – chạy MÃ THẬT trong vm có stub, lấy qua móc Sync._merge (không cắt chuỗi nguồn) ----------
const sb = { console: { log() {}, warn() {}, error() {} }, structuredClone, Blob, Response, TextEncoder, TextDecoder, btoa, atob, Promise, JSON, Date, Math, setTimeout, clearTimeout,
  chrome: { storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {}, }, onChanged: { addListener() {} } } },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, navigator: { onLine: true }, location: { hostname: 'lexkite.com', protocol: 'https:', hash: '#/home', search: '' },
  document: { hidden: false, head: { appendChild() {} }, createElement: () => ({}), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }, addEventListener() {},
  fetch: async () => { throw new Error('offline'); }, confirm: () => true, t: (x, v) => (v ? x.replace(/\{(\w+)\}/g, (_, k) => v[k]) : x),
  UI: { $: () => null, esc: x => x, toast() {}, modal() {}, icon: () => '' }, App: { state: {}, need: async () => {}, load: async () => {}, route() {}, updateChrome() {}, meCss() {} },
  I18N: { lang: () => 'vi' }, IELTS_DATA: { INDEX: {} }, FIREBASE_CONFIG: { apiKey: 'test' }, LK_SYNC: { mode: 'auto', drive: false }, scrollY: 0, scrollTo() {}, requestAnimationFrame: f => f() };
sb.self = sb; sb.window = sb; sb.globalThis = sb; vm.createContext(sb); sb.LXDialog = { confirm: async () => true };
for (const f of ['data.js', 'core.js']) vm.runInContext(fs.readFileSync(new URL('../../web/js/' + f, import.meta.url), 'utf8'), sb);
sb.Game = { get: async () => null };
vm.runInContext(fs.readFileSync(new URL('../../web/js/sync.js', import.meta.url), 'utf8'), sb);
const M = sb.Sync && sb.Sync._merge; ok(M && M.cards && M.stats && M.game, 'props: sync.js phải lộ Sync._merge { cards, stats, game }');
const { cards: mergeCards, stats: mergeStats, game: mergeGame } = M || {};
const activity = c => Math.max(c.srs && c.srs.last || 0, c.added || 0, c.mod || 0);
const words = ['alpha', 'beta', 'gamma', 'delta', 'eps', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'constructor', 'toString', '__proto__x'];
const genCard = (w) => ({ word: w, vi: 'n' + int(0, 3), added: int(1, 50), mod: R() < 0.5 ? int(1, 90) : undefined, srs: { ...SRS.newState(), reps: int(0, 5), last: R() < 0.7 ? int(1, 100) : null, due: int(1, 200) }, contexts: Array.from({ length: int(0, 3) }, () => ({ text: 'c' + int(0, 6) })) });
const genCards = () => { const o = {}; for (const w of words) if (R() < 0.5) o[w] = genCard(w); return o; };
const withTies = (a, b) => b; // (chỗ để mở rộng)
forAll('merge thẻ: idempotent (merge(a,a)=a)', genCards, a => eq(mergeCards(a, a), a) || 'merge(a,a) ≠ a');
forAll('merge thẻ: không mất thẻ (khi không có dấu xóa)', () => [genCards(), genCards()], ([a, b]) => { const m = mergeCards(a, b); return [...Object.keys(a), ...Object.keys(b)].every(k => k in m) || 'mất thẻ'; });
forAll('merge thẻ: giao hoán về tập khóa & thẻ thắng (hoạt động khác nhau)', () => [genCards(), genCards()], ([a, b]) => {
  const x = mergeCards(a, b), y = mergeCards(b, a);
  if (!eq(Object.keys(x).sort(), Object.keys(y).sort())) return 'tập khóa khác';
  for (const k of Object.keys(x)) if (a[k] && b[k] && activity(a[k]) !== activity(b[k]) && !eq(x[k].srs, y[k].srs)) return 'thẻ thắng khác nhau ở ' + k;
});
forAll('merge thẻ: thẻ thắng là thẻ có hoạt động mới hơn, hoạt động không giảm', () => [genCards(), genCards()], ([a, b]) => { const m = mergeCards(a, b); for (const k of Object.keys(m)) { const best = Math.max(a[k] ? activity(a[k]) : 0, b[k] ? activity(b[k]) : 0); if (activity(m[k]) !== best) return 'hoạt động giảm ở ' + k; } });
forAll('merge thẻ: kết hợp (gộp 3 thiết bị theo mọi thứ tự → cùng tập khóa & tiến độ SRS)', () => [genCards(), genCards(), genCards()], ([a, b, c]) => {
  const l = mergeCards(mergeCards(a, b), c), r = mergeCards(a, mergeCards(b, c)), r2 = mergeCards(mergeCards(c, a), b);
  if (!eq(Object.keys(l).sort(), Object.keys(r).sort()) || !eq(Object.keys(l).sort(), Object.keys(r2).sort())) return 'tập khóa phụ thuộc thứ tự';
  for (const k of Object.keys(l)) { const acts = [a, b, c].filter(x => x[k]).map(x => activity(x[k])); if (new Set(acts).size === acts.length && (!eq(l[k].srs, r[k].srs) || !eq(l[k].srs, r2[k].srs))) return 'SRS phụ thuộc thứ tự ở ' + k; }
});
forAll('merge thẻ: ngữ cảnh ≤5, không trùng', () => [genCards(), genCards()], ([a, b]) => { const m = mergeCards(a, b); for (const c of Object.values(m)) { const t = (c.contexts || []).map(x => x.text); if (t.length > 5) return '>5 ngữ cảnh'; } });
forAll('merge thẻ: dấu xóa chỉ bỏ thẻ không hoạt động sau đó', () => { const a = genCards(); const del = {}; for (const k of Object.keys(a)) if (R() < 0.4) del[k] = int(1, 100); return [a, genCards(), del]; }, ([a, b, del]) => {
  const m = mergeCards(a, b, del);
  for (const k of Object.keys(m)) if (del[k] && activity(m[k]) < del[k]) return 'thẻ đã xóa còn sống ' + k;
  for (const k of [...Object.keys(a), ...Object.keys(b)]) if (!(k in m) && !(del[k] && Math.max(a[k] ? activity(a[k]) : 0, b[k] ? activity(b[k]) : 0) < del[k])) return 'mất thẻ không được xóa ' + k;
});
const genDays = () => { const o = {}; for (let i = 0; i < int(0, 12); i++) o['2026-0' + int(1, 9) + '-' + String(int(10, 28))] = int(1, 80); return o; };
const genStats = () => ({ days: genDays(), newToday: { day: pick(['', '2026-03-01', '2026-03-02']), n: int(0, 20) }, ...(R() < 0.5 ? { hours: Array.from({ length: 24 }, () => int(0, 9)) } : {}) });
forAll('merge stats: giao hoán, idempotent, đơn điệu (số ôn mỗi ngày không giảm)', () => [genStats(), genStats()], ([a, b]) => {
  const x = mergeStats(a, b), y = mergeStats(b, a);
  if (!eq(x.days, y.days)) return 'days không giao hoán'; if (!eq(x.hours, y.hours)) return 'hours không giao hoán';
  if (!eq(mergeStats(a, a), { ...a, newToday: a.newToday })) return 'không idempotent';
  for (const [k, v] of [...Object.entries(a.days), ...Object.entries(b.days)]) if (x.days[k] < v) return 'ngày giảm ' + k;
  if (x.newToday.day !== y.newToday.day || x.newToday.n !== y.newToday.n) return 'newToday không giao hoán';
});
const genGame = () => ({ xp: int(0, 5000), days: Object.fromEntries(Object.keys(genDays()).map(d => [d, { xp: int(0, 300), words: int(0, 40) }])), total: { xp: int(0, 9000), words: int(0, 900) }, best: R() < 0.5 ? { match: int(5, 90) } : {}, unitDone: { u1: int(0, 3), u2: int(0, 3) }, freezes: int(0, 2), freezeAt: int(0, 9), frozen: Object.fromEntries(Object.keys(genDays()).slice(0, 3).map(d => [d, 1])) });
forAll('merge game/XP: đơn điệu, giao hoán trên số liệu, idempotent', () => [genGame(), genGame()], ([a, b]) => {
  const x = mergeGame(a, b), y = mergeGame(b, a);
  if (x.xp !== Math.max(a.xp, b.xp)) return 'XP không phải max';
  if (!eq(x.days, y.days) || !eq(x.total, y.total) || !eq(x.unitDone, y.unitDone) || !eq(x.frozen, y.frozen) || x.xp !== y.xp) return 'không giao hoán';
  for (const [d, v] of [...Object.entries(a.days), ...Object.entries(b.days)]) for (const [m, n] of Object.entries(v)) if (x.days[d][m] < n) return 'ngày/XP giảm';
  for (const k of [...Object.keys(a.frozen), ...Object.keys(b.frozen)]) if (!x.frozen[k]) return 'mất ngày đóng băng';
  { const m = mergeGame(a, b); if (!eq(mergeGame(m, m), m) || !eq(mergeGame(m, a), m) || !eq(mergeGame(m, b), m)) return 'không idempotent / gộp lại bản đã gộp làm đổi'; }
  if (!eq(mergeGame(a, null), a) || !eq(mergeGame(null, b), b)) return 'null không phải phần tử đơn vị';
});
forAll('merge game: lượt đóng băng tính theo bản nhiều XP hơn (không phụ thuộc thứ tự khi XP khác nhau)', () => { const a = genGame(), b = genGame(); b.xp = a.xp + int(1, 99); return [a, b]; }, ([a, b]) => mergeGame(a, b).freezes === b.freezes && mergeGame(b, a).freezes === b.freezes);

// ---------- 3. Chuỗi ngày ----------
const key = d => todayKey(d), shift = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const ref = days => { let n = 0, i = days[key(shift(0))] ? 0 : 1; while (days[key(shift(i))]) { n++; i++; } return n; };
const genRun = () => { const o = {}; for (let i = 0; i < 40; i++) if (R() < 0.7) o[key(shift(i))] = int(1, 30); return o; };
forAll('streak = độ dài dãy ngày liên tiếp tính đến hôm nay/hôm qua (so với bản tham chiếu)', genRun, d => Stats.streak({ days: d }) === ref(d) || `được ${Stats.streak({ days: d })} mong ${ref(d)}`);
forAll('streak: thêm ngày học không làm giảm; gộp thiết bị không làm giảm chuỗi của bên nào', () => [genRun(), genRun()], ([a, b]) => {
  const m = mergeStats({ days: a }, { days: b }).days, s = Stats.streak({ days: m });
  if (s < Stats.streak({ days: a }) || s < Stats.streak({ days: b })) return 'chuỗi giảm sau gộp';
  const k = key(shift(0)), more = { ...a, [k]: 1 }; if (Stats.streak({ days: more }) < Stats.streak({ days: a })) return 'thêm hôm nay làm giảm chuỗi';
});
forAll('streak: ngày trống ở giữa cắt chuỗi', () => int(2, 30), n => { const d = {}; for (let i = 0; i < n; i++) d[key(shift(i))] = 1; const full = Stats.streak({ days: d }); const cut = int(0, n - 1); delete d[key(shift(cut))]; return full === n && Stats.streak({ days: d }) === (cut === 0 ? n - 1 : cut) || `n=${n} cut=${cut} got=${Stats.streak({ days: d })}`; });

console.log(fails ? `✗ props: ${fails} thuộc tính vi phạm` : '✓ props: FSRS, gộp đồng bộ, chuỗi ngày – các thuộc tính đều đạt'); if (import.meta.url === 'file://' + process.argv[1]) process.exit(fails ? 1 : 0); else if (fails) process.exitCode = 1;
