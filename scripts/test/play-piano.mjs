// 🎹 Đàn trọng âm (web/cpack/play-app/play-piano.js): lõi (câu hỏi/ngữ điệu, giai điệu nhấn cao–yếu thấp, chấm) + chơi thật trong jsdom với PronCoach THẬT:
// phím nhấn/yếu bằng chuột và bàn phím, ✓/✕ không chỉ màu, aria, SRS chỉ từ đến hạn khi cả câu ≥ 90 %, XP/nhiệm vụ, tắt âm, cờ + kill switch, nối dây.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import jsdom from 'jsdom';
import { withGameEnd } from '../lib/game-end-env.mjs';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const SRC = read('web/cpack/play-app/play-piano.js'), J = x => JSON.parse(JSON.stringify(x));
const ctx = { self: {} }; vm.createContext(ctx); vm.runInContext(SRC, ctx); const C = ctx.self.PlayPiano.core;
assert.equal(C.isQuestion('Do you like tea?'), true, 'Yes/No question → lên giọng');
assert.equal(C.isQuestion('Where do you live?'), false, 'Wh-question → xuống giọng'); assert.equal(C.isQuestion('I like tea.'), false);
const plan = [{ w: 'I', stress: false }, { w: 'like', stress: true }, { w: 'green', stress: true }, { w: 'tea', stress: true }];
const dn = J(C.melody(plan, false)), up = J(C.melody(plan, true));
assert.ok(dn[1].f > dn[0].f && dn[1].vel > dn[0].vel && dn[1].dur > dn[0].dur, 'nhấn: cao hơn, to hơn, dài hơn từ yếu');
assert.ok(dn[3].f < dn[2].f, 'câu kể: từ nhấn cuối hạ giọng'); assert.ok(up[3].f > up[2].f, 'câu hỏi: từ nhấn cuối lên giọng');
const r1 = J(C.judge(plan, [false, true, true, true])), r2 = J(C.judge(plan, [true, true, false]));
assert.deepEqual([r1.hits, r1.acc, r1.missed], [4, 100, []], 'đúng hết'); assert.deepEqual([r2.hits, r2.words[2], r2.words[3], r2.missed], [1, 'bad', 'bad', ['green', 'tea']], 'thiếu đáp án tính là sai; từ nhấn bị chọn yếu được ghi');
assert.equal(C.srsGrade(r1, 1), 2, 'cả câu đúng + từ đích đúng → Good'); assert.equal(C.srsGrade(r2, 2), null, 'từ đích sai → không chấm'); assert.equal(C.srsGrade(r1, -1), null, 'không có từ đích → không chấm');

/* ---------- chơi thật (jsdom) ---------- */
const dom = new jsdom.JSDOM('<!doctype html><html lang="en"><body><main id="view"></main></body></html>', { url: 'https://lexkite.com/app/#/practice/piano', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, view = w.document.getElementById('view'), reviews = [], rewards = [], done = [], said = [], tones = [];
w.t = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s); w.I18N = { tk: s => s, lang: () => 'en' };
const SENT = ['I like green tea every morning.', 'She wants to buy a new car.', 'We often walk along the river.', 'They finished the project yesterday.', 'He always drinks coffee after dinner.'];
const WORDS = ['tea', 'car', 'river', 'project', 'coffee'];
const deck = Object.fromEntries(WORDS.map((x, i) => [x, { word: x, vi: 'nghĩa ' + x, ex: SENT[i], srs: { reps: 1, last: 1, due: 100, lapses: 0 } }]));
w.Core = { Cards: { update: async () => {} }, SRS: { review: (s, gr) => (reviews.push(gr), { ...s, due: 9e9 }) }, Stats: { logReview: async () => ({}) }, endOfToday: () => 5000 };
w.App = { view, state: { cards: deck, settings: { accent: 'en-US' }, game: { best: {} } }, reward: async d => { rewards.push(d); }, backHref: () => '#/practice', cleanup: null };
w.UI = { esc: s => String(s).replace(/[<>&"]/g, ''), speak: x => said.push(x), toast() {}, WEAK: {} };
w.Sfx = { correct() {}, wrong() {}, pop() {} };
w.AudioContext = class { constructor() { this.currentTime = 0; this.destination = {}; } createOscillator() { const o = { frequency: {}, connect() {}, start() { tones.push(o.frequency.value); }, stop() {} }; return o; } createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; } close() {} };
for (const f of ['web/cpack/play-app/play-blitz.js', 'web/js/pron/coach.js', 'web/cpack/play-app/play-rhythm.js']) w.eval(read(f));
withGameEnd(w); await w.App.need('gend'); w.eval(SRC);
const H = { accent: () => 'en-US', emptySource: () => { view.innerHTML = 'EMPTY'; }, mean: x => x.vi, norm: x => x, pool: s => (s === 'due' ? WORDS : []).map(x => deck[x]), practiceDone: d => done.push(d), srcName: () => 'Deck' };
const $ = s => view.querySelector(s), $$ = s => [...view.querySelectorAll(s)], tick = ms => new Promise(r => setTimeout(r, ms));
w.localStorage.setItem('lk.rhythm.mute', '0');
w.PlayPiano.run(H, 'deck');
assert.ok($('.pn') && $('#pnHi') && $('#pnLo') && $('#pnW'), 'khung game'); assert.equal($('#pnHi').tagName, 'BUTTON'); assert.ok($('#pnLive').getAttribute('aria-live') === 'polite', 'vùng đọc');
const real = () => w.PronCoach.plan(SENT.find(s => view.textContent.includes(s.split(' ')[0]) && $$('#pnW .pn-w').map(e => e.textContent.replace(/[✓✕]/g, '')).join(' ') === s.replace(/[.?!,]/g, '')) || '', 'en-US', {});
let perfectSentences = 0, wrongOnce = false;
for (let n = 0; n < 5; n++) {
  const words = $$('#pnW .pn-w').map(e => e.querySelector('b').textContent), sent = SENT.find(s => s.replace(/[.?!,]/g, '').split(' ').join(' ') === words.join(' ')); assert.ok(sent, 'câu hiện đúng từ ví dụ: ' + words.join(' '));
  const pl = w.PronCoach.plan(sent, 'en-US', {});
  for (let k = 0; k < pl.length; k++) {
    let hi = !!pl[k].stress; if (n === 0 && k === 0 && !wrongOnce) { hi = !hi; wrongOnce = true; } // một lần chọn sai có chủ ý ở câu đầu
    if ((n + k) % 2) $('#' + (hi ? 'pnHi' : 'pnLo')).click(); else w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: hi ? 'ArrowUp' : 'ArrowDown', bubbles: true }));
    const el = $$('#pnW .pn-w')[k]; assert.ok(el.classList.contains(hi === !!pl[k].stress ? 'ok' : 'bad'), `từ ${k + 1} chấm ${hi === !!pl[k].stress ? 'đúng' : 'sai'}`);
    assert.ok(/[✓✕]/.test(el.textContent) && el.getAttribute('aria-label'), 'có dấu ✓/✕ + aria-label (không chỉ màu)');
  }
  if (n === 0) assert.equal(wrongOnce, true);
  assert.ok($('#pnHi').disabled && /\d+\/\d+/.test($('#pnCue').textContent), 'xong câu: khoá phím + hiện kết quả');
  if (!pl.some((x, k) => false)) perfectSentences += n === 0 ? 0 : 1;
  const before = tones.length; await tick(300); // giai điệu cả câu phát lại
  await tick(350 + pl.length * 330 + 1700 + 500);
  assert.ok(tones.length - before >= pl.length, 'phát lại giai điệu cả câu (' + (tones.length - before) + ' nốt)');
}
await tick(600);
assert.equal(rewards.length, 1, 'XP 1 lần'); assert.ok(rewards[0].quizzes === 1 && rewards[0].piano === 1 && rewards[0].xp > 0, 'App.reward: quizzes (nhiệm vụ ngày) + xp');
assert.ok(reviews.length >= 1 && reviews.every(x => x === 2), 'từ đích đến hạn của câu đúng ≥ 90 % → Good (câu 1 có chọn sai nên có thể bị loại)');
assert.equal(done.at(-1).mode, 'piano', 'practiceDone'); assert.ok(/\d+\/\d+/.test(view.textContent), 'màn kết');
assert.ok(said.length >= 5, 'đọc to cả câu sau giai điệu');
// tắt âm: không phát nốt
w.localStorage.setItem('lk.rhythm.mute', '1'); tones.length = 0; rewards.length = 0; w.PlayPiano.run(H, 'deck'); $('#pnHi').click(); assert.equal(tones.length, 0, 'tắt âm → không phát nốt');
// cờ
w.localStorage.clear(); w.localStorage.setItem('vb.flag.piano', '0'); view.innerHTML = ''; w.PlayPiano.run(H, 'deck'); assert.ok(!$('.pn'), 'vb.flag.piano=0 → không vào game');
w.localStorage.clear(); w.localStorage.setItem('lk.cfg', '{"v":{"piano":"0"}}'); assert.equal(w.PlayPiano.on(), false, 'kill switch lk.cfg.v.piano=0');
w.localStorage.clear(); assert.equal(w.PlayPiano.on(), true, 'mặc định bật');
// nối dây
const bu = read('web/js/bundles.js'), sg = read('web/js/study-games.js'), sd = read('web/js/study.js'), ap = read('web/js/app.js');
assert.ok(/ppn: \[[^\]]*'cpack\/play-app\/play-piano\.js'\]/.test(bu), 'gói lười ppn');
assert.ok(/runPiano: src => App\.need\('ppn'\)/.test(sg) && /piano: \{ em: '🎹'/.test(sd) && /\['piano', '🎹'/.test(ap), 'có trong Luyện tập');
assert.ok(!/[:\s(]#[0-9a-f]{3,8}\b/i.test(SRC.slice(SRC.indexOf('const CSS'), SRC.indexOf('const css ='))), 'CSS chỉ dùng token app');
console.log('✓ play-piano: lõi + chơi thật (jsdom)');
