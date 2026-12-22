// Cổng đồng bộ (kế hoạch beat-duolingo, "Cổng lỗi tiềm ẩn"): gộp dữ liệu hai máy phải GIAO HOÁN, LUỸ ĐẲNG và KẾT HỢP (→ gộp theo mọi thứ tự ra cùng trạng thái)
// trên 500 ca sinh ngẫu nhiên có hạt giống, chạy mã thật web/js/sync.js (Sync._m) trong jsdom: thẻ (kèm dấu xoá, hoà giờ hoạt động), thống kê, trò chơi, ret.
// "Gói cũ đọc được": ca sinh trộn thẻ/bảng điểm dạng CŨ (thiếu srs/rl/contexts/ret/freezes…) – gộp không văng lỗi, không mất khoá, kết quả vẫn thoả đại số.
// Thêm: gộp không làm mất thẻ nào của hai bên (trừ thẻ có dấu xoá mới hơn hoạt động cuối). Nhẹ: ~1 s, không mạng. Cạnh sync-drive.mjs (luồng thật) – bổ sung, không thay.
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { if (fails++ < 25) console.log('✗', m); } };
const dom = new JSDOM('<!DOCTYPE html><html><body><div id="toast"></div></body></html>', { url: 'https://lexkite.com/app/#/home', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window;
w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
w.t = k => k; w.I18N = { lang: () => 'vi' };
w.Core = { Store: { get: async (k, d) => d, set: async () => {}, isExtension: false, sandbox: false }, Cards: { all: async () => ({}), save: async () => {}, make: x => ({ ...x }) }, Stats: { get: async () => ({ days: {} }) } };
w.Game = { get: async () => ({ xp: 0, days: {} }) }; w.IELTS_DATA = { INDEX: {} }; w.LK_SYNC = { drive: false };
w.fetch = async () => { throw new TypeError('offline'); };
w.UI = { icon: () => '', addIcons() {}, glyph: e => e, $: s => w.document.querySelector(s), esc: s => String(s), toast() {}, modal: () => w.document.body, closeModal() {} };
w.App = { state: { cards: {} }, updateChrome() {}, load: async () => {}, route() {}, need: async () => {} };
w.FIREBASE_CONFIG = { apiKey: 'test' }; w.confirm = () => true; w.scrollTo = () => {};
w.firebase = { initializeApp: () => ({}), auth: Object.assign(() => ({ currentUser: null, onAuthStateChanged: cb => cb(null), getRedirectResult: async () => null }), { GoogleAuthProvider: class { addScope() {} setCustomParameters() {} } }) };
w.eval(fs.readFileSync('web/js/sync.js', 'utf8'));
const m = w.Sync && w.Sync._m;
if (!m) { console.log('✗ sync-algebra: không có Sync._m (đổi tên/bỏ hook kiểm thử?)'); process.exit(1); }

let seed = 20261206; const rnd = k => (seed = (seed * 1103515245 + 12345) % 2147483648) % k;
const T0 = 1_700_000_000_000;
const mkCard = (word, legacy) => {
  const c = { word, vi: 'nghĩa ' + rnd(4), added: T0 + rnd(3) * 1000 };
  if (!legacy || rnd(2)) { const last = T0 + rnd(4) * 1000; c.srs = { last, due: last + 864e5 * (1 + rnd(5)), interval: 1 + rnd(5), reps: rnd(4), lapses: rnd(2) }; }
  if (rnd(2)) c.contexts = Array.from({ length: rnd(4) }, () => ({ text: 'c' + rnd(7) }));
  if (!legacy && rnd(2)) c.rl = Array.from({ length: rnd(5) }, () => (Math.floor(T0 / 1000) + rnd(30)) * 4 + rnd(4)).sort((x, y) => x - y); // SRS.log ghi theo thời gian → tăng dần
  if (rnd(3) === 0) c.mod = T0 + rnd(4) * 1000;
  if (rnd(2)) c.note = 'n' + rnd(3);
  return c;
};
const cards = legacy => { const o = {}; for (let i = 0, k = rnd(7); i < k; i++) { const w0 = 'w' + rnd(9); o[w0] = mkCard(w0, legacy); } return o; };
const dels = () => { const o = {}; if (rnd(2)) o['w' + rnd(9)] = T0 + rnd(5) * 1000; return o; };
const stats = legacy => { const o = { days: {} }; for (let i = 0, k = rnd(4); i < k; i++) o.days['2026-10-0' + rnd(5)] = rnd(30); if (!legacy || rnd(2)) o.newToday = { day: '2026-10-0' + rnd(5), n: rnd(9) }; if (!legacy && rnd(2)) o.hours = Array.from({ length: 24 }, () => rnd(5)); return o; };
const game = legacy => {
  const g = { xp: rnd(60), days: { ['2026-10-0' + rnd(3)]: { xp: rnd(9), review: rnd(4) } }, total: { review: rnd(9), xp: rnd(40) }, best: { match: 10 + rnd(5) } };
  if (!legacy || rnd(2)) Object.assign(g, { badges: { ['b' + rnd(3)]: rnd(5) }, freezes: rnd(3), freezeAt: rnd(9), frozen: { ['d' + rnd(3)]: 1 }, unitDone: { ['u' + rnd(3)]: rnd(4) }, readDone: { ['r' + rnd(3)]: rnd(3) }, questsDone: { ['q' + rnd(3)]: 1 }, listenDone: { ['l' + rnd(3)]: rnd(9) }, grammarDone: { ['g' + rnd(3)]: rnd(9) }, pronDone: { ['p' + rnd(3)]: rnd(9) }, listenBest: { ['s' + rnd(3)]: rnd(9) }, rtype: (() => { const t = 1 + rnd(9); return { ['t' + rnd(3)]: { t, v: t * 3 } }; })(), toeicBest: { total: rnd(900) } });
  if (!legacy && rnd(2)) g.ret = { ms: { ['m' + rnd(3)]: rnd(9) }, own: {}, evDone: {}, ev: { e1: ['2026-10-0' + rnd(5)] }, opened: rnd(9), frame: 'f' + rnd(3), frameAt: rnd(5) };
  return g;
};
const S = m.stable, perms = (a, b, c) => [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];
const fold = (f, xs) => xs.reduce((x, y) => f(x, y));
const noEmpty = x => x != null;

// KNOWN = LỖI THẬT đã biết, gate phát hiện lần đầu (6/12/2026): mergeGame gộp `badges` và `readDone` bằng {...b, ...a}; `freezes` lấy theo bên nhiều XP hơn nên 2 máy HOÀ XP mà khác số lượt đóng băng → phụ thuộc thứ tự.
// Chi tiết badges/readDone: {...b, ...a} (bên "a" thắng theo thứ tự `ord`), KHÔNG lấy max →
// 3 máy có giá trị khác nhau cho cùng khoá thì kết quả phụ thuộc thứ tự gộp (2 máy vẫn giao hoán nhờ ord) và readDone có thể LÙI (2 → 0). Sửa ở web/js/sync.js (maxMerge) là PR riêng
// (brief cổng chỉ đụng scripts/test/**). Khi sửa xong: xoá khỏi KNOWN – test tự đỏ nếu quên (mục dưới), nên KNOWN không thể sống lâu hơn lỗi.
const KNOWN = ['badges', 'readDone', 'freezes'], knownSeen = { badges: 0, readDone: 0, freezes: 0 };
const N = 500;
for (let i = 0; i < N; i++) {
  const legacy = i % 3 === 0; // 1/3 ca trộn dạng gói cũ
  const [a, b, c] = [cards(legacy), cards(i % 2 === 0 ? legacy : false), cards(false)], del = dels();
  try {
    const ab = m.mergeCards(a, b, del), ba = m.mergeCards(b, a, del);
    ok(S(ab) === S(ba), `#${i} thẻ: không giao hoán`);
    ok(S(m.mergeCards(ab, ab, del)) === S(ab) && S(m.mergeCards(ab, a, del)) === S(ab) && S(m.mergeCards(ab, b, del)) === S(ab), `#${i} thẻ: không luỹ đẳng / gộp lại bản đã gộp làm đổi`);
    const outs = new Set(perms(a, b, c).map(([x, y, z]) => S(m.mergeCards(m.mergeCards(x, y, del), z, del))));
    ok(outs.size === 1, `#${i} thẻ: gộp 3 máy theo thứ tự khác nhau ra ${outs.size} kết quả`);
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) ok(k in ab || (del[k] != null && Math.max(0, ...[a[k], b[k]].filter(noEmpty).map(x => Math.max(x.srs && x.srs.last || 0, x.added || 0, x.mod || 0))) < del[k]), `#${i} thẻ "${k}" mất khi gộp`);
    for (const k of Object.keys(ab)) { const rl = ab[k].rl; if (rl) ok(rl.length <= 50 && rl.every((v, j) => !j || rl[j - 1] <= v), `#${i} rl "${k}" không tăng dần/≤50`); }
    const [sa, sb, sc] = [stats(legacy), stats(false), stats(false)];
    ok(S(m.mergeStats(sa, sb)) === S(m.mergeStats(sb, sa)), `#${i} stats: không giao hoán`);
    const sm = m.mergeStats(sa, sb); ok(S(m.mergeStats(sm, sm)) === S(sm) && S(m.mergeStats(sm, sa)) === S(sm), `#${i} stats: không luỹ đẳng`);
    ok(new Set(perms(sa, sb, sc).map(p => S(fold(m.mergeStats, p)))).size === 1, `#${i} stats: gộp 3 máy phụ thuộc thứ tự`);
    const [ga, gb, gc] = [game(legacy), game(false), game(false)];
    ok(S(m.mergeGame(ga, gb)) === S(m.mergeGame(gb, ga)), `#${i} game: không giao hoán`);
    const gm = m.mergeGame(ga, gb); ok(S(m.mergeGame(gm, gm)) === S(gm) && S(m.mergeGame(gm, ga)) === S(gm) && S(m.mergeGame(gm, gb)) === S(gm), `#${i} game: không luỹ đẳng`);
    const g3 = perms(ga, gb, gc).map(p => fold(m.mergeGame, p)), strip = r => { const o = { ...r }; for (const k of KNOWN) delete o[k]; return o; };
    ok(new Set(g3.map(r => S(strip(r)))).size === 1, `#${i} game: gộp 3 máy phụ thuộc thứ tự (ngoài KNOWN)`);
    for (const k of KNOWN) if (new Set(g3.map(r => S(r[k]))).size > 1) knownSeen[k]++;
    if (ga.ret || gb.ret) { const ra = ga.ret, rb = gb.ret; const rm = m.mergeRet(ra, rb); ok(S(rm) === S(m.mergeRet(rb, ra)) && S(m.mergeRet(rm, rm)) === S(rm), `#${i} ret: không giao hoán/luỹ đẳng`); }
  } catch (e) { ok(false, `#${i} gộp văng lỗi: ${String(e && e.message).slice(0, 120)}`); }
}
{ // từ trùng tên thuộc tính của Object.prototype vẫn là thẻ bình thường (kết quả gộp không kế thừa prototype): không mất, không biến thành prototype
  const names = ['__proto__', 'constructor', 'toString', 'hasOwnProperty'], side = v => JSON.parse('{' + names.map(k => `${JSON.stringify(k)}:{"word":${JSON.stringify(k)},"vi":"${v}","added":${T0}}`).join(',') + '}');
  for (const [a, b, why] of [[{}, side('x'), 'máy trống nhận'], [side('x'), {}, 'máy có gửi'], [side('x'), side('y'), 'hai máy cùng có']]) {
    const r = m.mergeCards(a, b);
    ok(names.every(k => Object.keys(r).includes(k) && r[k] && r[k].word === k) && Object.keys(r).length === names.length, `thẻ tên ${names.join('/')} (${why}) → còn đủ ${names.length} thẻ`);
  }
}
for (const k of KNOWN) ok(knownSeen[k] > 0, `KNOWN "${k}" không còn phụ thuộc thứ tự trong ${N} ca → lỗi đã sửa, xoá "${k}" khỏi KNOWN`);
console.log(fails ? `✗ sync-algebra: ${fails}/${n} kiểm lỗi` : `✓ sync-algebra: ${N} ca (${n} kiểm) – giao hoán, luỹ đẳng, kết hợp, không mất thẻ, gói cũ đọc được`);
w.close(); process.exit(fails ? 1 : 0);
