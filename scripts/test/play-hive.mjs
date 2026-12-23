// 🐝 Tổ ong chữ (web/cpack/play-app/play-hive.js): lõi (dựng bảng 7 chữ từ kho người học, ổn định trong ngày, kiểm từ, điểm, hạng)
// + chơi thật trong jsdom: bàn phím ảo/thật, từ sai (ngắn/thiếu chữ giữa/chữ lạ/trùng/ngoài kho), gợi ý, SRS Good/Hard chỉ từ đến hạn, XP 1 lần, lưu giữa chừng, cờ.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import jsdom from 'jsdom';
import { withGameEnd } from '../lib/game-end-env.mjs';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const SRC = read('web/cpack/play-app/play-hive.js'), J = x => JSON.parse(JSON.stringify(x));
const ctx = { self: {} }; vm.createContext(ctx); vm.runInContext(SRC, ctx); const C = ctx.self.PlayHive.core;
const WORDS = ['capital', 'capable', 'cable', 'plain', 'place', 'pencil', 'lace', 'clap', 'pace', 'plan', 'table', 'apple', 'ball', 'cat', 'elephant'];
const b = C.board(WORDS, '2026-12-17|deck', ['clip', 'pail', 'zzzz']);
assert.ok(b && b.all.length === 7 && new Set(b.all).size === 7, 'đúng 7 chữ khác nhau'); assert.equal(b.all[0], b.centre, 'chữ giữa đứng đầu');
assert.ok(b.answers.size >= 3, '≥ 3 từ của người học');
for (const w of b.answers) assert.ok(w.length >= 4 && w.includes(b.centre) && [...w].every(c => b.set.has(c)), `${w}: đủ 4 chữ, có chữ giữa, chỉ dùng chữ trong tổ`);
assert.ok(![...b.answers].some(w => w === 'cat' || w === 'elephant' && !b.set.has('h')), 'từ < 4 chữ không vào bảng');
assert.deepEqual(J([...C.board(WORDS.slice().reverse(), '2026-12-17|deck', []).answers].sort()), J([...b.answers].sort()), 'cùng ngày/nguồn → cùng bảng dù thứ tự kho khác');
assert.equal(C.board(['cat', 'dog', 'to'], 's', []), null, 'kho quá nhỏ → null');
const f = new Set(), w1 = [...b.answers][0];
assert.equal(C.check('abc', b, f).why, 'short'); assert.equal(C.check(w1, b, f).ok, true, 'từ của người học hợp lệ'); assert.equal(C.check(w1, b, new Set([w1])).why, 'dup', 'trùng');
const out = 'zqxjkvw'.split('').find(c => !b.set.has(c)); assert.equal(C.check('abc' + out + 'e', b, f).why, 'letters', 'chữ ngoài tổ');
const noCentre = [...b.answers].length && 'aaaa'.replace(/a/g, b.outer[0]); assert.equal(C.check(noCentre, b, f).why, 'centre', 'thiếu chữ giữa');
assert.equal(C.points('word', false), 2); assert.equal(C.points('bonus', false), 1); assert.equal(C.points('word', true), 5, 'đủ 7 chữ +3');
assert.deepEqual([0, 20, 50, 80, 100].map(C.rank), [1, 2, 3, 4, 5], 'hạng ong 1–5');

/* ---------- chơi thật (jsdom) ---------- */
const dom = new jsdom.JSDOM('<!doctype html><html lang="en"><body><main id="view"></main></body></html>', { url: 'https://lexkite.com/app/#/practice/hive', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, view = w.document.getElementById('view'), reviews = [], rewards = [], done = [];
w.t = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s); w.I18N = { tk: s => s, lang: () => 'en' };
const deck = Object.fromEntries(WORDS.map(x => [x, { word: x, vi: 'nghĩa ' + x, srs: { reps: 1, last: 1, due: 100, lapses: 0 } }]));
w.Core = { Cards: { update: async () => {} }, SRS: { review: (s, gr) => (reviews.push(gr), { ...s, due: 9e9 }) }, Stats: { logReview: async () => ({}) }, endOfToday: () => 5000 };
w.App = { view, state: { cards: deck, game: { best: {} } }, reward: async d => { rewards.push(d); }, backHref: () => '#/practice', cleanup: null };
w.UI = { esc: s => String(s).replace(/[<>&"]/g, ''), speak() {}, toast() {} }; w.Sfx = { correct() {}, wrong() {} };
w.IELTS_DATA = { INDEX: { clip: 1, pail: 1 } };
w.eval(read('web/cpack/play-app/play-blitz.js')); withGameEnd(w); await w.App.need('gend'); w.eval(SRC);
const H = { accent: () => 'en-US', emptySource: () => { view.innerHTML = 'EMPTY'; }, mean: x => x.vi, pool: s => (s === 'due' ? WORDS : []).map(x => deck[x]), practiceDone: d => done.push(d), srcName: () => 'Deck' };
const $ = s => view.querySelector(s), $$ = s => [...view.querySelectorAll(s)], tick = (ms = 20) => new Promise(r => setTimeout(r, ms));
const type = s => { for (const ch of s) w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: ch, bubbles: true })); };
const enter = () => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
await w.PlayHive.run(H, 'deck');
const B = C.board(WORDS, C.day() + '|deck', ['clip', 'pail']);
assert.ok($('.hv') && $$('#hvFl .hv-h').length === 7, 'tổ 7 nút'); assert.ok($('#hvFl .hv-h.c').dataset.l === B.centre, 'nút giữa đúng chữ');
assert.ok($$('#hvFl .hv-h').every(x => x.getAttribute('aria-label')), 'mọi nút có nhãn'); assert.equal($('#hvLive').getAttribute('aria-live'), 'polite');
type('ab'); enter(); assert.ok(/4 chữ/.test($('#hvMsg').textContent), 'quá ngắn'); assert.equal($('#hvIn').textContent.replace('…', '').trim(), '', 'ô nhập được xoá sau khi gửi');
const [first] = [...B.answers]; type(first); $('#hvDel').click(); assert.equal($('#hvIn').textContent.length, first.length - 1, 'nút xoá'); type(first.slice(-1)); enter();
assert.ok($$('#hvFound .hv-f').some(x => x.textContent.startsWith(first)), 'từ tìm được vào danh sách'); assert.ok(/Đúng|7 chữ/.test($('#hvMsg').textContent));
type(first); enter(); assert.ok(/Đã tìm/.test($('#hvMsg').textContent), 'từ trùng');
$('#hvHint').click(); assert.equal($$('.hv-clue').length, 1, 'gợi ý hiện nghĩa + số chữ'); $('#hvHint').click(); assert.ok($('#hvHint').disabled, 'tối đa 2 gợi ý');
const saved = JSON.parse(w.localStorage.getItem('lk.hv.' + C.day() + '.deck')); assert.ok(saved.found.includes(first) && saved.hints.length === 2, 'lưu giữa chừng');
const bonus = [...B.bonus][0]; if (bonus) { type(bonus); enter(); assert.ok($$('#hvFound .hv-f.b').some(x => x.textContent === bonus), 'từ ngoài kho nhưng hợp lệ → thưởng nhẹ'); }
for (const x of [...B.answers].slice(1)) { type(x); enter(); }
await tick(300);
assert.equal(rewards.length, 1, 'tìm hết → kết thúc, XP 1 lần'); assert.ok(rewards[0].quizzes === 1 && rewards[0].hive === 1 && rewards[0].xp > 0, 'App.reward: quizzes + xp');
assert.ok(reviews.length === B.answers.size && reviews.every(x => x === 1 || x === 2) && reviews.includes(1), 'mỗi từ đến hạn tìm được chấm SRS; từ có gợi ý → Hard');
assert.equal(done.at(-1).mode, 'hive', 'practiceDone'); assert.ok(/🐝|Ong/.test(view.textContent), 'màn kết có hạng ong');
await w.PlayHive.run(H, 'deck'); await tick(200); assert.equal(rewards.length, 1, 'mở lại cùng ngày không cộng XP');
w.localStorage.clear(); w.localStorage.setItem('vb.flag.hive', '0'); view.innerHTML = ''; await w.PlayHive.run(H, 'deck'); assert.ok(!$('.hv'), 'vb.flag.hive=0 → không vào game');
w.localStorage.clear(); w.localStorage.setItem('lk.cfg', '{"v":{"hive":"0"}}'); assert.equal(w.PlayHive.on(), false, 'kill switch lk.cfg.v.hive=0');
w.localStorage.clear(); assert.equal(w.PlayHive.on(), true, 'mặc định bật');
const bu = read('web/js/bundles.js'), sg = read('web/js/study-games.js'), sd = read('web/js/study.js'), ap = read('web/js/app.js') + '\n' + sd; // ô chế độ (modeTiles) nằm ở study.js
assert.ok(/phv: \[[^\]]*'cpack\/play-app\/play-hive\.js'\]/.test(bu), 'gói lười phv');
assert.ok(/runHive: src => App\.need\('phv'\)/.test(sg) && /hive: \{ em: '🐝'/.test(sd) && /\['hive', '🐝'/.test(ap), 'có trong Luyện tập');
assert.ok(!/[:\s(]#[0-9a-f]{3,8}\b/i.test(SRC.slice(SRC.indexOf('const CSS'), SRC.indexOf('const css ='))), 'CSS chỉ dùng token app');
console.log('✓ play-hive: lõi + chơi thật (jsdom)');
