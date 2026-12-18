// 🎯 Luyện nhanh 2 phút (web/cpack/play-app/play-ex480.js + cpack/ex480/ex-*.js): dữ liệu 480 bài hợp lệ, lõi thuần (chọn phiên, chấm ghép câu/hội thoại)
// + chơi thật trong jsdom: giải cả 6 bài (nghe–chọn, ghép, sửa, hội thoại) → phản hồi tức thì, XP 1 lần, màn kết; chọn sai → sheet đỏ + lỗi người Việt.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import jsdom from 'jsdom';
import { withGameEnd } from '../lib/game-end-env.mjs';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const KINDS = ['listen', 'build', 'fix', 'branch'], SRC = read('web/cpack/play-app/play-ex480.js');
const ctx = { self: {} }; vm.createContext(ctx); for (const k of KINDS) vm.runInContext(read(`web/cpack/ex480/ex-${k}.js`), ctx); vm.runInContext(SRC, ctx);
const D = ctx.self.EX480, C = ctx.self.PlayEx480.core, J = x => JSON.parse(JSON.stringify(x));
/* ---------- dữ liệu ---------- */
for (const k of KINDS) assert.equal(D[k].length, 120, k + ': 120 bài');
const ids = KINDS.flatMap(k => D[k].map(x => x.id)); assert.equal(new Set(ids).size, 480, 'id không trùng');
for (const x of [...D.listen, ...D.fix]) { assert.ok([3, 4].includes(x.options.length)); assert.ok(x.answer >= 0 && x.answer < x.options.length, x.id + ': đáp án trong khoảng'); }
for (const x of D.build) { assert.ok(C.buildOk(x.chunks, x.target_en), x.id + ': ghép theo thứ tự chunks = câu đích'); assert.ok(x.prompt_vi); }
for (const x of D.branch) { assert.equal(x.turns.length, 3); for (const tu of x.turns) assert.deepEqual(J(tu.choices.map(c => c.quality).sort()), ['bad', 'best', 'ok'], x.id + ': mỗi lượt đủ best/ok/bad'); }
for (const k of KINDS) for (const x of D[k]) { assert.equal(x.viet_errors.length, 3, x.id + ': 3 lỗi người Việt'); assert.ok(x.explain_en && /^(A2|B1|B2)$/.test(x.level)); }
/* ---------- lõi ---------- */
assert.ok(C.buildOk(['we', 'have', 'lived', 'in this city', 'for', 'five years'], 'We have lived in this city for five years.'), 'bỏ hoa/thường/dấu câu');
assert.ok(!C.buildOk(['have', 'we'], 'We have'), 'sai thứ tự');
assert.deepEqual(J(C.branchScore(['best', 'best', 'ok'])), { pts: 5, max: 6, pass: true }); assert.equal(C.branchScore(['ok', 'ok', 'ok']).pass, false, '3 điểm < 4');
assert.deepEqual(['A1', 'A2', 'B1', 'B2', 'C1', ''].map(C.levelOf), ['A2', 'A2', 'B1', 'B2', 'B2', 'B1']);
const s1 = C.pickSession(D, [], 'B1', 'x'), s2 = C.pickSession(D, [], 'B1', 'x');
assert.deepEqual(J(s1.map(x => x.it.id)), J(s2.map(x => x.it.id)), 'cùng hạt giống → cùng phiên'); assert.deepEqual(J(s1.map(x => x.kind)), ['listen', 'build', 'fix', 'build', 'fix', 'branch']); assert.equal(new Set(s1.map(x => x.it.id)).size, 6, 'không lặp bài');
assert.ok(s1.every(x => x.it.level === 'B1'), 'đúng mức người học');
const seen = D.listen.filter(x => x.level === 'B1').slice(0, 39).map(x => x.id), s3 = C.pickSession(D, seen, 'B1', 'y');
assert.ok(!seen.includes(s3[0].it.id), 'ưu tiên bài chưa làm');
assert.equal(C.pickSession(D, ids, 'B1', 'z').length, 6, 'làm hết 480 → vòng lại');
/* ---------- chơi thật (jsdom) ---------- */
const dom = new jsdom.JSDOM('<!doctype html><html lang="en"><body><main id="view"></main></body></html>', { url: 'https://lexkite.com/app/#/practice/ex480', runScripts: 'outside-only', pretendToBeVisual: true });
const w = dom.window, view = w.document.getElementById('view'), rewards = [], done = [], answers = [], spoken = [];
w.t = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s); w.I18N = { tk: s => s, lang: () => 'en' };
w.Core = { todayKey: () => '2026-12-18', endOfToday: () => 1 };
w.Game = { xpFor: (m, o) => o.right * 5, weekDots: () => ({ on: [0, 0, 0, 0, 0, 0, 0], n: 0, today: 4, days: [] }), runOf: () => 0 };
w.App = { view, state: { cards: {}, settings: { placement: { vCefr: 'B1' } }, game: { best: {} } }, reward: async d => { rewards.push(d); }, backHref: () => '#/practice', streak: () => 1, activeDays: () => new Set(),
  need: async n => { if (n === 'ex480') for (const k of KINDS) w.eval(read(`web/cpack/ex480/ex-${k}.js`)); } };
w.UI = { esc: s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), speak: x => spoken.push(x), toast() {} };
w.Sfx = { answer: ok => answers.push(ok), pop() {}, finish() {}, verdict() {} };
withGameEnd(w); await w.App.need('gend');
w.eval(SRC);
const H = { accent: () => 'en-US', practiceDone: d => done.push(d) };
const $ = s => view.querySelector(s), $$ = s => [...view.querySelectorAll(s)], tick = (ms = 20) => new Promise(r => setTimeout(r, ms));
const byQ = (k, f, v) => w.EX480[k].find(x => f(x) === v);
async function solve(correct) {
  const h = $('.ex4-h').textContent;
  if (h === 'Nghe và chọn đáp án') { const it = byQ('listen', x => x.question_en, $('.ex4-q').textContent); assert.ok(it); assert.ok($('#ex4Ear'), 'nút nghe lại'); $$('.ex4-opt')[correct ? it.answer : (it.answer + 1) % it.options.length].click(); }
  else if (h === 'Chọn câu đúng') { const it = byQ('fix', x => x.wrong_en, $('.ex4-q s').textContent); assert.ok(it); $$('.ex4-opt')[correct ? it.answer : (it.answer + 1) % it.options.length].click(); }
  else if (h === 'Ghép câu tiếng Anh') {
    const it = byQ('build', x => x.prompt_vi, $('.ex4-q').textContent); assert.ok(it);
    for (const c of (correct ? it.chunks : [...it.chunks].reverse())) { const b = $$('#ex4Bank [data-a]').find(x => x.textContent === c && !x.disabled); assert.ok(b, 'ô ' + c); b.click(); }
    $('#ex4Chk').click();
  } else if (h === 'Hội thoại: chọn lời hay nhất') {
    const turns = w.EX480.branch.flatMap(b => b.turns);
    for (let n = 0; n < 3; n++) {
      const line = $$('.ex4-box p').map(p => p.textContent).find(x => turns.some(tu => x.endsWith(tu.npc_en))), tu = turns.find(u => line.endsWith(u.npc_en)); assert.ok(tu, 'lượt thoại');
      const pick = tu.choices.find(c => c.quality === (correct ? 'best' : 'bad')), b = $$('.ex4-opt').find(x => x.textContent === pick.text_en); assert.ok(b); b.click(); await tick();
      assert.ok($('#ex4Step'), 'phản hồi từng lượt'); $('#ex4Step').click(); await tick();
    }
    assert.ok($('.ex4-sheet'), 'tổng kết hội thoại'); $('#ex4Next').click(); await tick(60); return;
  } else assert.fail('màn lạ: ' + h);
  await tick(); assert.ok($('.ex4-sheet'), 'phản hồi tức thì'); assert.equal(!!$('.ex4-sheet.ok'), correct, correct ? 'đúng → sheet xanh' : 'sai → sheet đỏ');
  assert.ok($('.ex4-sheet details summary'), 'có "Lỗi người Việt hay gặp"'); assert.equal($$('.ex4-sheet details li').length, 3); $('#ex4Next').click(); await tick();
}
await w.PlayEx480.run(H); await tick(50);
assert.ok($('.ex4') && $('[role=progressbar]'), 'khung bài');
for (let i = 0; i < 4; i++) await solve(true);
await solve(false); // câu 5: cố tình sai
await solve(true); // câu 6: hội thoại, chọn lời hay nhất
await tick(80);
assert.ok(answers.filter(Boolean).length >= 4, 'Sfx.answer đúng ≥ 4'); assert.ok(answers.includes(false), 'Sfx.answer sai có gọi'); assert.ok(spoken.length >= 1, 'bài nghe có đọc');
assert.equal(rewards.length, 1, 'XP đúng 1 lần/phiên'); assert.equal(rewards[0].quizzes, 1); assert.ok(rewards[0].xp > 0);
assert.ok($('.gend') || /\+\d+ XP/.test(view.textContent), 'màn kết chung'); assert.equal(done.length, 1);
assert.equal(JSON.parse(w.localStorage.getItem('lk.ex480.seen')).length, 6, 'ghi 6 bài đã làm');
w.localStorage.setItem('vb.flag.ex480', '0'); view.innerHTML = ''; await w.PlayEx480.run(H); assert.equal(view.innerHTML, '', 'cờ tắt → không dựng'); assert.equal(w.location.hash, '#/practice');
console.log('✓ play-ex480');
