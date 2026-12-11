// Tiến độ học & XP đếm đúng (owner 11/12) – chạy APP THẬT trong jsdom, đi hết các ngày của bài đầu:
//  ngày cuối bài vẫn "xong" + XP · 0 câu đúng không tính xong bước · "Ôn từ cũ" chấm FSRS thật, không tự hiện giữa buổi · gọi điện gõ chữ vẫn xong bước
//  qua nửa đêm không mất bước · bấm đúp cuối Turbo chỉ thưởng 1 lần · mốc chuỗi 7 ngày chỉ tặng khiên 1 lần · dữ liệu tạm không lưu theo thẻ
// Chạy: node scripts/test/learn-progress.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const jsdom = require('jsdom');
const { JSDOM } = jsdom;
const WEB = 'web';
async function boot() {
  const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const vc = new jsdom.VirtualConsole();
  const dom = new JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/home', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window, errors = [];
  w.localStorage.setItem('lk.ux1', '0');
  w.addEventListener('error', e => errors.push(e.message));
  w.console.error = (...a) => errors.push(a.join(' '));
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.CSS = { escape: s => s };
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
  for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
  require('./lazyfix.js')(w, fs, path, WEB, errors);
  const tick = (ms = 40) => new Promise(r => setTimeout(r, ms));
  const $ = (s, r = w.document) => r.querySelector(s), $$ = (s, r = w.document) => [...r.querySelectorAll(s)];
  const go = async (h, ms = 150) => { w.location.hash = h; await tick(ms); };
  const until = async (fn, ms = 3000) => { const t = Date.now(); while (!fn() && Date.now() - t < ms) await tick(20); return fn(); };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  w.UI.speak = () => {}; w.speechSynthesis = { speak() {}, cancel() {}, getVoices: () => [], pause() {}, resume() {} };
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.Audio = function () { return { play: async () => {}, pause() {}, addEventListener() {} }; };
  await tick(300);
  await go('#/welcome/setup'); for (let i = 0; i < 60 && !$('#go'); i++) { if ($('#obNext')) $('#obNext').click(); await tick(100); } if ($('#go')) $('#go').click(); await tick(1500);
  return { w, errors, tick, $, $$, go, until, click };
}
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗', m); } };
const B = await boot(), { w, tick, go, $, $$, click, until } = B, DP = w.DayPath, App = w.App, Core = w.Core;
const ev = detail => w.dispatchEvent(new w.CustomEvent('lexkite:practice-done', { detail }));
const D = async i => (await DP.days())[i - 1], keys = d => DP.plan(d).map(s => s.k).join(','), xp = () => App.state.game.xp;
const has = async (i, k) => ((await D(i)).rec.s || []).includes(k), page = async i => { await go('#/path', 100); await go('#/day/' + i, 300); };
const today = () => App.state.game.days[Core.todayKey()] || {};
async function step(i) { // làm 1 bước kế của Ngày i
  await page(i);
  const d = await D(i), nx = DP.plan(d).find(s => !s.ok); if (!nx) return null;
  if (nx.ext) { click($(`[data-step="${nx.k}"]`)); await tick(40); await App.reward({ [nx.ext]: 1, xp: 3 }); await page(i); } else if (nx.tap) { click($(`[data-step="${nx.k}"]`)); await tick(80); } else {
    w.localStorage.setItem('vb.daySess', d.id);
    const det = { mode: nx.mode, src: nx.src || 'topic:' + d.id, pct: 100, items: nx.k === 'learn' ? d.topic.words.map(x => ({ word: x.word })) : undefined };
    if (nx.k === 'test') det.wait = App.completeUnit(d.unit.topic.id, 100);
    ev(det); await tick(350);
  }
  return nx.k;
}
const full = async i => { const log = []; for (let k = 0; k < 14; k++) { const s = await step(i); if (!s) break; log.push(s); } return log; };

{ // Ngày 1: từ ngữ pháp không vào sổ; ngày vẫn xong + mở Ngày 2
  await full(1); const d = await D(1);
  ok(!!d.rec.done, 'Ngày 1 xong khi làm đủ bước'); ok(!['the', 'and', 'of', 'to'].some(x => App.state.cards[x]), 'and/of/the không vào sổ từ'); ok((await D(2)).status !== 'locked', 'mở Ngày 2');
}
{ // Ngày 2: danh sách bước không đổi giữa buổi; 0% không tính; nửa đêm; gõ chữ
  for (const c of Object.values(App.state.cards)) if (c.srs.last) { c.srs = { ...c.srs, reps: 1, due: Date.now() + 9 * 864e5 }; await Core.Cards.update(c); }
  const k0 = keys(await D(2)); ok(await step(2) === 'learn', 'Ngày 2 bắt đầu bằng Học từ mới');
  const k1 = keys(await D(2)); ok(k0 === k1, `danh sách bước giữ nguyên sau khi học: ${k0} → ${k1}`);
  const d = await D(2), q = DP.plan(d).find(s => /^(mcq|cloze|listen)$/.test(s.k)); w.localStorage.setItem('vb.daySess', d.id);
  ev({ mode: q.mode, src: 'topic:' + d.id, pct: 0 }); await tick(250); ok(!await has(2, q.k), '0% đúng → bước chưa xong');
  ev({ mode: q.mode, src: 'topic:' + d.id, pct: 40 }); await tick(250); ok(await has(2, q.k), 'có câu đúng → bước xong (không nhốt người học yếu)');
  const x = DP.plan(await D(2)).find(s => s.ext), y = new Date(); y.setDate(y.getDate() - 1);
  w.localStorage.setItem('vb.dayExt', JSON.stringify({ id: d.key, k: x.k, c: x.ext, base: 5, day: Core.todayKey(y) })); await App.reward({ [x.ext]: 1, xp: 1 }); await page(2);
  ok(await has(2, x.k), 'bước mở trước nửa đêm, xong sau nửa đêm → vẫn tính');
  const base = (today().spoken || 0) + (today().talks || 0);
  w.localStorage.setItem('vb.dayExt', JSON.stringify({ id: d.key, k: 'zz', c: 'spoken', base, day: Core.todayKey() })); await App.reward({ spoken: 0, talks: 4, xp: 1 }); await page(2);
  ok(await has(2, 'zz'), 'cuộc gọi trả lời bằng gõ/chọn (không micro) → bước nói xong');
}
{ // Ngày cuối bài: đạt kiểm tra → ngày xong + XP
  await full(2); const last = (await D(1)).of; for (let i = 3; i < last; i++) await full(i);
  const x0 = xp(), log = await full(last), d = await D(last), day = w.Game.xpFor('day');
  ok(log.includes('test'), 'ngày cuối có bài kiểm tra: ' + log); ok(!!d.rec.done, 'ngày cuối bài được ghi xong'); ok(xp() - x0 >= day, `ngày cuối có +${day} XP (được ${xp() - x0})`);
  const x1 = xp(); ev({ mode: 'match', src: 'topic:' + d.id, pct: 100 }); await tick(250); ok(xp() === x1, 'làm lại bước của ngày đã xong → không thưởng ngày lần 2');
}
{ // "Ôn nhanh từ cũ" = ôn thật
  const cs = Object.values(App.state.cards).slice(0, 6).map(c => c.word.toLowerCase());
  for (const c of Object.values(App.state.cards)) { c.srs = { ...c.srs, reps: 2, S: 3, D: 5, last: Date.now() - 5 * 864e5, due: Date.now() + (cs.includes(c.word.toLowerCase()) ? -1 : 9) * 864e5 }; await Core.Cards.update(c); }
  const before = Core.Cards.dueList(App.state.cards, { practicable: true }).length; await go('#/practice/mcq?src=due', 700);
  for (let i = 0; i < 12; i++) {
    if (!await until(() => $('.option') || $('.celebrate'), 2000) || $('.celebrate')) break;
    await tick(280); click($('.option')); await until(() => $('#nextQ'), 800); await tick(280); click($('#nextQ')); await tick(120);
  }
  await tick(200); const left = cs.filter(k => App.state.cards[k].srs.last < Date.now() - 864e5);
  ok(before === 6 && !left.length, `ôn ${before} thẻ đến hạn → mọi thẻ được chấm (chưa chấm: ${left})`);
}
{ // Turbo: bấm đúp nút cuối
  await App.need('turbo').catch(() => {}); ok(!!w.Turbo, 'gói Turbo');
  const real = w.VImg || {}; w.VImg = { ...real, ready: async () => {}, has: () => true, slot: x => `<img alt="${x}">`, need: async () => {}, prefetch() {} }; w.UI.recognize = () => null;
  const R = App.reward, got = []; App.reward = async (d, el) => { if (d.quizzes) got.push(d); return R(d, el); };
  await go('#/vocab', 300); w.Turbo.run(); await until(() => $('[data-turbo]'), 2000);
  for (let i = 0; i < w.Turbo.N && !$('[data-turbo="done"]'); i++) { if ($('[data-skip]')) click($('[data-skip]')); await until(() => $('.option'), 600); click($('.option')); await tick(40); const nx = $('[data-next]'); click(nx); if (i === w.Turbo.N - 1) click(nx); await tick(40); }
  await until(() => $('[data-turbo="done"]'), 5000); await tick(300); App.reward = R; ok(got.length === 1, `Turbo: thưởng ${got.length} lần khi bấm đúp`);
}
{ // khiên mốc 7 ngày: hôm nay mới chỉ tra từ → không tặng lại mốc của hôm qua
  const days = {}, k = i => { const d = new Date(); d.setDate(d.getDate() - i); return Core.todayKey(d); }; for (let i = 1; i <= 7; i++) days[k(i)] = { xp: 20 };
  App.state.game = await w.Game.mutate(g => { g.days = days; g.freezes = 0; g.freezeOn = k(1); g.freezeAt = 7; g.freezeWelcome = k(6); g.frozen = []; });
  App.state.stats = { ...App.state.stats, days: {} }; for (const f of Object.keys(App.state.stats)) if (/hist|log/.test(f)) App.state.stats[f] = {};
  const act0 = App.activeDays().has(k(0)); await App.reward({ lookups: 1 }); ok(!act0 && App.streak() === 7, `chuỗi 7 ngày tới hôm qua (${App.streak()})`); ok(!App.state.game.freezes, `chỉ tra từ → không tặng khiên lần 2 (${App.state.game.freezes})`);
}
{ // dữ liệu tạm không nằm trong thẻ lưu · gõ nhầm từ khác = Quên · biến thể viết đúng = đúng
  await go('#/review', 500); const M = w.StudyModes; ok(!!M, 'StudyModes');
  if (!w.Lex) w.eval(fs.readFileSync('web/js/lex.js', 'utf8')); // app nạp lúc rảnh (dictionary.js needLex)
  if (M) {
    const c = { word: 'happy', vi: 'vui', pos: 'adj', srs: { reps: 3 } }; M.pick(c, 'audio'); ok(!!c._opt && !JSON.stringify(c).includes('_opt'), '_opt không được lưu/đồng bộ');
    for (const [a, b, want] of [['effect', 'affect', 99], ['recieve', 'receive', 1], ['well known', 'well-known', 0], ['color', 'colour', 0], ['hapy', 'happy', 1]]) ok(M.typeDist(a, b) === want, `gõ ${a} cho ${b}: ${M.typeDist(a, b)} ≠ ${want}`);
  }
  await App.need('lfx').catch(() => {}); const C = w.ChoiceKit; ok(!!C, 'ChoiceKit');
  if (C) for (const [a, b, want] of [['well known', 'well-known', true], ['ice-cream', 'ice cream', true], ['cafe', 'café', true], ['color', 'colour', true], ['organize', 'organise', true], ['for', 'four', false], ['hor', 'hour', false], ['ano', 'año', false], ['ship', 'shop', false]]) ok(C.accept(a, b).ok === want, `điền ${a} cho ${b} → ${want}`);
}
const real = B.errors.filter(e => !/404|Not implemented|fetch/i.test(e)); ok(!real.length, 'lỗi JS: ' + real.slice(0, 3).join(' | '));
console.log(bad ? `✗ learn-progress: ${bad}/${n} lỗi` : `✓ learn-progress: ${n} kiểm tra`); process.exit(bad ? 1 : 0);
