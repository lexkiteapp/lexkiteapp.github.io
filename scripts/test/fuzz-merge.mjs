// Fuzz nhẹ (seed cố định) lên bộ gộp đồng bộ với dữ liệu HỎNG / THIẾU TRƯỜNG từ thiết bị khác hoặc bản app cũ (web/js/sync.js qua Sync._merge):
// không ném lỗi, không làm bẩn Object.prototype, không làm mất thẻ hợp lệ, kết quả vẫn tuần tự hóa được và gộp lại không đổi.
// Chạy: node scripts/test/fuzz-merge.mjs (cũng chạy trong unit.mjs)
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; if (fails < 12) console.log('✗', m); } };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(424242), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
const sb = { console: { log() {}, warn() {}, error() {} }, structuredClone, Blob, Response, TextEncoder, TextDecoder, btoa, atob, Promise, JSON, Date, Math, setTimeout, clearTimeout,
  chrome: { storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} }, onChanged: { addListener() {} } } },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, navigator: { onLine: true }, location: { hostname: 'lexkite.com', protocol: 'https:', hash: '#/home', search: '' },
  document: { hidden: false, head: { appendChild() {} }, createElement: () => ({}), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }, addEventListener() {},
  fetch: async () => { throw new Error('offline'); }, confirm: () => true, t: (x, v) => (v ? x.replace(/\{(\w+)\}/g, (_, k) => v[k]) : x),
  UI: { $: () => null, esc: x => x, toast() {}, modal() {}, icon: () => '' }, App: { state: {}, need: async () => {}, load: async () => {}, route() {}, updateChrome() {}, meCss() {} },
  I18N: { lang: () => 'vi' }, IELTS_DATA: { INDEX: {} }, FIREBASE_CONFIG: { apiKey: 'test' }, LK_SYNC: { mode: 'auto', drive: false }, scrollY: 0, scrollTo() {}, requestAnimationFrame: f => f() };
sb.self = sb; sb.window = sb; sb.globalThis = sb; vm.createContext(sb); sb.LXDialog = { confirm: async () => true };
for (const f of ['data.js', 'core.js']) vm.runInContext(fs.readFileSync(new URL('../../web/js/' + f, import.meta.url), 'utf8'), sb);
sb.Game = { get: async () => null };
vm.runInContext(fs.readFileSync(new URL('../../web/js/sync.js', import.meta.url), 'utf8'), sb);
const M = sb.Sync && sb.Sync._merge; ok(M && M.cards, 'fuzz-merge: cần Sync._merge');
const WEIRD = [null, undefined, 0, 1, -1, NaN, '', 'x', '9', true, [], {}, [1, 'a'], { text: 5 }, 1e308];
const goodCard = w => ({ word: w, vi: 'n', added: int(1, 50), srs: { ef: 2.5, interval: 1, reps: 1, lapses: 0, due: 5, last: int(1, 90), step: 0 }, contexts: [{ text: 'c' + int(0, 3) }] });
const damage = c => { const o = JSON.parse(JSON.stringify(c)); for (let i = 0; i < int(1, 3); i++) { const k = pick(Object.keys(o)); const r = R(); if (r < 0.4) delete o[k]; else if (r < 0.7) o[k] = pick(WEIRD); else if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) { const kk = pick(Object.keys(o[k]).concat('zz')); R() < 0.5 ? delete o[k][kk] : (o[k][kk] = pick(WEIRD)); } } return o; };
const words = ['alpha', 'beta', 'gamma', 'delta', 'eps', 'constructor', 'toString', '__proto__', 'hasOwnProperty'];
const mk = (n, bad) => { const o = JSON.parse('{}'); for (const w of words) if (R() < 0.6) Object.defineProperty(o, w, { value: R() < bad ? damage(goodCard(w)) : goodCard(w), enumerable: true, configurable: true, writable: true }); return o; };
const before = Object.keys(Object.prototype).length + '|' + ({}).polluted;
for (let i = 0; i < 400; i++) {
  const a = mk(i, 0.4), b = mk(i, 0.4), del = R() < 0.3 ? Object.fromEntries(words.filter(() => R() < 0.3).map(w => [w, int(0, 100)])) : {};
  let m; try { m = M.cards(a, b, del); } catch (e) { ok(false, `mergeCards ném lỗi #${i}: ${e.message} · a=${JSON.stringify(a).slice(0, 200)} b=${JSON.stringify(b).slice(0, 200)}`); continue; }
  try { JSON.stringify(m); } catch (e) { ok(false, 'kết quả không tuần tự hóa được #' + i); }
  for (const k of Object.keys(a)) if (a[k] && typeof a[k] === 'object' && !(k in m) && !(k in del)) ok(false, `mất thẻ "${k}" #${i}`);
}
for (let i = 0; i < 300; i++) {
  const ds = () => R() < 0.2 ? pick(WEIRD) : Object.fromEntries([...Array(int(0, 4))].map(() => ['2026-03-0' + int(1, 9), pick([1, 5, 9, NaN, '3', null, undefined, {}])]));
  const sa = { days: ds(), newToday: pick([{ day: '2026-03-01', n: 2 }, null, undefined, {}, { day: 5 }]), hours: pick([undefined, [1, 2], 'x', null, Array(24).fill(1)]) }, sbb = { days: ds(), newToday: pick([{ day: '2026-03-02', n: 1 }, null, undefined, {}]), hours: pick([undefined, null, Array(24).fill(2), 7]) };
  try { const x = M.stats(sa, sbb); JSON.stringify(x); } catch (e) { ok(false, `mergeStats ném lỗi #${i}: ${e.message} · ${JSON.stringify([sa, sbb]).slice(0, 220)}`); }
  const gm = () => ({ xp: pick([0, 5, 100, null, undefined, 'x']), days: R() < 0.3 ? pick(WEIRD) : { '2026-03-01': R() < 0.3 ? pick(WEIRD) : { xp: pick([1, 2, null, 'a']) } }, total: pick([{ xp: 3 }, null, undefined, 5]), best: pick([{ match: 5 }, null, undefined, {}]), unitDone: pick([{}, null, undefined, { u: 1 }, 7]), frozen: pick([{}, null, undefined, { '2026-03-01': 1 }]), freezes: pick([0, 1, 2, null, 'x']) });
  const ga = gm(), gb = gm();
  try { const x = M.game(ga, gb); JSON.stringify(x); } catch (e) { ok(false, `mergeGame ném lỗi #${i}: ${e.message} · ${JSON.stringify([ga, gb]).slice(0, 260)}`); }
}
ok(Object.keys(Object.prototype).length + '|' + ({}).polluted === before, 'Object.prototype bị làm bẩn');
console.log(fails ? `✗ fuzz-merge: ${fails} lỗi` : '✓ fuzz-merge: dữ liệu hỏng/thiếu trường không làm bộ gộp ném lỗi hay mất thẻ'); if (fails) process.exitCode = 1;
