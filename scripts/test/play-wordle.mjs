// 🔤 Đoán từ mỗi ngày (web/cpack/play-app/play-wordle.js): lõi thuần (chấm chữ lặp, chọn từ ổn định trong ngày, lưới chia sẻ, chuỗi thắng)
// + chơi thật trong jsdom: bàn phím ảo/thật, từ sai độ dài/không phải từ, gợi ý, thắng/thua → XP 1 lần, SRS (Good/Hard/Again + sổ lỗi), lưu giữa chừng, cờ tắt.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import jsdom from 'jsdom';
import { withGameEnd } from '../lib/game-end-env.mjs';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const SRC = read('web/cpack/play-app/play-wordle.js');
const ctx = { self: {} }; vm.createContext(ctx); vm.runInContext(SRC, ctx); const C = ctx.self.PlayWordle.core, J = x => JSON.parse(JSON.stringify(x)); // J: bỏ khác biệt prototype giữa hai realm (vm)
assert.deepEqual(J(C.score('crane', 'crane')), ['g', 'g', 'g', 'g', 'g'], 'trúng hết');
assert.deepEqual(J(C.score('abbey', 'babes')), ['y', 'y', 'g', 'g', 'x'], 'chữ lặp: mỗi chữ chỉ vàng tối đa số lần có trong đáp án');
assert.deepEqual(J(C.score('llama', 'hello')), ['y', 'y', 'x', 'x', 'x'], 'hai chữ l, đáp án có hai l → cả hai vàng');
assert.deepEqual(J(C.score('eerie', 'there')), ['y', 'x', 'y', 'x', 'g'], 'chữ lặp e: một xanh cuối, một vàng, một xám');
const W = ['alpha', 'bravo', 'delta', 'tiger', 'plant', 'cat', 'elephant', 'to'].map(word => ({ word }));
const p1 = C.pick(W, '2026-12-17|deck'), p2 = C.pick(W.slice().reverse(), '2026-12-17|deck');
assert.equal(p1.word, p2.word, 'cùng ngày/nguồn → cùng từ dù thứ tự danh sách khác');
assert.ok(/^[a-z]{5}$/.test(p1.word), 'ưu tiên từ 5 chữ');
assert.equal(C.pick([{ word: 'cat' }, { word: 'elephant' }, { word: 'a-b' }], 'x'), null, 'không có từ 4–6 chữ → null');
assert.equal(C.pick([{ word: 'lion' }, { word: 'tigers' }], 'x').word.length, 4, 'không có từ 5 chữ → 4');
assert.ok(new Set(['a', 'b', 'c', 'd', 'e', 'f'].map(s => C.pick(W, s + '|deck').word)).size > 1, 'ngày khác nhau → từ khác');
assert.equal(C.share(['arose', 'crane'], 'crane'), C.score('arose', 'crane').map(s => ({ g: '🟩', y: '🟨', x: '⬜' }[s])).join('') + '\n🟩🟩🟩🟩🟩', 'lưới chia sẻ = màu từng lượt');
assert.ok(!/[a-z]/.test(C.share(['arose'], 'crane')), 'lưới không lộ chữ cái');
assert.deepEqual(J(C.keyStates(['arose', 'crane'], 'crane')), { a: 'g', r: 'g', o: 'x', s: 'x', e: 'g', c: 'g', n: 'g' }, 'phím: xanh > vàng > xám');
const yd = new Date(); yd.setDate(yd.getDate() - 1);
let st = C.bump(null, C.day(), true, 3); assert.deepEqual(J([st.played, st.wins, st.streak, st.dist[2]]), [1, 1, 1, 1], 'thắng lần 1');
st = C.bump({ ...st, last: C.day(yd) }, C.day(), true, 4); assert.equal(st.streak, 2, 'hôm qua thắng + hôm nay thắng → chuỗi 2');
st = C.bump(st, C.day(), false, 6); assert.equal(st.streak, 0, 'thua → chuỗi về 0');

/* ---------- chơi thật (jsdom) ---------- */
const dom = new jsdom.JSDOM('<!doctype html><html lang="en"><body><main id="view"></main></body></html>', { url: 'https://lexkite.com/app/#/practice/wordle', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, view = w.document.getElementById('view'), reviews = [], rewards = [], missed = [], done = [], added = [];
w.t = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s); w.I18N = { tk: s => s, lang: () => 'en' };
const END = 5000, WORDS = ['alpha', 'bravo', 'delta', 'tiger', 'plant'];
const deck = Object.fromEntries(WORDS.map(x => [x, { word: x, vi: 'nghĩa ' + x, srs: { reps: 1, last: 1, due: 100, lapses: 0 } }])); // đều đến hạn
w.Core = { Cards: { update: async () => {}, patch: async () => {} }, SRS: { review: (s, gr) => (reviews.push(gr), { ...s, due: 9e9 }) }, Stats: { logReview: async () => ({}) }, endOfToday: () => END };
w.App = { view, state: { cards: deck, game: { best: {} } }, reward: async d => { rewards.push(d); }, backHref: () => '#/practice', inDeck: k => !!deck[k], addWord: async x => { added.push(x.word || x); }, cleanup: null, streak: () => 2, activeDays: () => new Set() };
w.UI = { esc: s => String(s).replace(/[<>&"]/g, ''), speak() {}, toast() {} };
w.Sfx = { answer() {}, pop() {}, finish() {} };
w.eval(read('web/cpack/play-app/play-blitz.js')); w.PlayBlitz.miss = x => missed.push(x.word);
withGameEnd(w); await w.App.need('gend');
w.eval(SRC);
const H = { accent: () => 'en-US', emptySource: () => { view.innerHTML = 'EMPTY'; }, mean: x => x.vi, pool: s => (s === 'due' ? WORDS : []).map(x => deck[x]), practiceDone: d => done.push(d), srcName: () => 'Deck' };
const $ = s => view.querySelector(s), $$ = s => [...view.querySelectorAll(s)], tick = (ms = 30) => new Promise(r => setTimeout(r, ms));
const type = s => { for (const ch of s) w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: ch, bubbles: true })); };
const enter = async () => { w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(); };
const back = n => { for (let i = 0; i < n; i++) $('#wgKb [data-k="Backspace"]').click(); };
const today = C.pick(WORDS.map(word => ({ word })), C.day() + '|deck').word, wrong = WORDS.find(x => x !== today);
await w.PlayWordle.run(H, 'deck');
assert.ok($('.wg') && $('#wgGrid') && $('#wgKb'), 'khung game');
assert.equal($$('#wgGrid .wg-c').length, 6 * 5, 'lưới 6×5');
assert.ok(view.textContent.includes('nghĩa ' + today), 'gợi ý = nghĩa của từ hôm nay');
assert.equal($('#wgGrid').getAttribute('role'), 'grid'); assert.equal($('#wgLive').getAttribute('aria-live'), 'polite', 'vùng đọc cho screen reader');
assert.ok($$('#wgKb button').length === 28 && $$('#wgKb button').every(b => b.getAttribute('aria-label')), 'bàn phím ảo: 26 chữ + Enter + Xóa, đều có nhãn');
type('abc'); await enter();
assert.equal($$('#wgGrid .wg-c.g,#wgGrid .wg-c.y,#wgGrid .wg-c.x').length, 0, 'thiếu chữ → không nộp'); assert.ok(/5/.test($('#wgLive').textContent), 'báo cần đủ 5 chữ');
back(3);
w.Lex = { get: async () => ({ entry: null }) };
type('qqqqq'); await enter(); assert.equal($$('#wgGrid .wg-c.x').length, 0, 'không phải từ tiếng Anh → không tốn lượt'); assert.ok(/Chưa phải/.test($('#wgLive').textContent));
back(5); w.Lex = null;
$('#wgHint').click(); assert.ok($('#wgHint').disabled, 'gợi ý tối đa 1 lần'); assert.ok(/Chữ thứ \d là [A-Z]/.test($('#wgLive').textContent), 'gợi ý đọc ra chữ');
type(wrong); await enter();
assert.equal($$('#wgGrid .wg-row')[0].querySelectorAll('.wg-c.g,.wg-c.y,.wg-c.x').length, 5, 'hàng 1 đã chấm màu');
assert.ok($$('#wgGrid .wg-c.g i').every(i => i.textContent === '✓'), 'đúng chỗ có dấu ✓ (không chỉ màu)');
const saved = JSON.parse(w.localStorage.getItem('lk.wd.' + C.day() + '.deck')); assert.deepEqual([saved.ans, saved.rows.length, saved.hint > 0], [today, 1, true], 'lưu giữa chừng');
type(today); await enter(); await tick(1400);
assert.equal(rewards.length, 1, 'XP đúng 1 lần'); assert.ok(rewards[0].quizzes === 1 && rewards[0].wordle === 1 && rewards[0].xp > 0, 'App.reward: quizzes (nhiệm vụ ngày) + xp luật chung');
assert.equal(reviews.at(-1), 1, 'thẻ đến hạn thắng nhưng có gợi ý → Hard');
assert.equal(done.at(-1).mode, 'wordle', 'practiceDone'); assert.ok(/2\/6/.test(view.textContent), 'màn kết hiện số lượt');
const stats = JSON.parse(w.localStorage.getItem('lk.wd.stats')); assert.deepEqual([stats.played, stats.wins, stats.streak], [1, 1, 1], 'bảng điểm ngày');
await w.PlayWordle.run(H, 'deck'); await tick(1400); assert.equal(rewards.length, 1, 'mở lại cùng ngày không cộng XP');
// thua: 6 lần sai → Again + sổ lỗi
w.localStorage.clear(); rewards.length = 0; reviews.length = 0; missed.length = 0; for (const x of WORDS) deck[x].srs = { reps: 1, last: 1, due: 100, lapses: 0 };
await w.PlayWordle.run(H, 'deck');
for (let i = 0; i < 6; i++) { type(wrong); await enter(); }
await tick(1800);
assert.equal(rewards.length, 1, 'thua vẫn ghi 1 lượt chơi'); assert.equal(reviews.at(-1), 0, 'thua → Again'); assert.deepEqual(missed, [today], 'từ thua vào sổ lỗi');
assert.ok(view.textContent.includes(today), 'màn kết lộ đáp án khi thua');
// cờ tắt
w.localStorage.clear(); w.localStorage.setItem('vb.flag.wordle', '0'); view.innerHTML = '';
await w.PlayWordle.run(H, 'deck'); assert.ok(!$('.wg'), 'vb.flag.wordle=0 → không vào game');
w.localStorage.clear(); w.localStorage.setItem('lk.cfg', '{"v":{"wordle":"0"}}'); assert.equal(w.PlayWordle.on(), false, 'kill switch lk.cfg.v.wordle=0');
w.localStorage.clear(); assert.equal(w.PlayWordle.on(), true, 'mặc định bật');
// nối dây
const bu = read('web/js/bundles.js'), sg = read('web/js/study-games.js'), sd = read('web/js/study.js'), ap = read('web/js/app.js') + '\n' + sd; // ô chế độ (modeTiles) nằm ở study.js
assert.ok(/pwd: \[[^\]]*'cpack\/play-app\/play-wordle\.js'\]/.test(bu), 'gói lười pwd');
assert.ok(/runWordle: src => App\.need\('pwd'\)/.test(sg) && /wordle: \{ em: '🔤'/.test(sd) && /\['wordle', '🔤'/.test(ap), 'có trong Luyện tập (MODES + ô chế độ)');
assert.ok(!/[:\s(]#[0-9a-f]{3,8}\b/i.test(SRC.slice(SRC.indexOf('const CSS'), SRC.indexOf('const css ='))), 'CSS chỉ dùng token app (không mã màu cứng)');
console.log('✓ play-wordle: lõi + chơi thật (jsdom)');
