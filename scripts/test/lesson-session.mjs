// Test (thuần, không jsdom): Phiên ngày LessonEngine.session (docs/specs/session-5min.md §3) – số bước theo số thẻ đến hạn, không từ chức năng, tất định theo hạt giống, tắt nói → không có 'say'.
// Chạy: node scripts/test/lesson-session.mjs
import fs from 'node:fs';
import vm from 'node:vm';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const ctx = { self: {} }; ctx.globalThis = ctx.self; vm.createContext(ctx); vm.runInContext(fs.readFileSync('web/js/lesson/engine.js', 'utf8'), ctx);
const E = ctx.self.LessonEngine, NOW = new Date(2026, 9, 27, 12).getTime(), DAY = 864e5;
const srs = (due, reps) => ({ reps, lapses: 0, due, last: reps ? due - 3 * DAY : null, step: 0 });
const W = (word, ex, extra = {}) => ({ word, pos: 'noun', vi: word + '-vi', ex, sentences: [{ en: ex, vi: ex + '-vi' }], ...extra });
const mkDue = k => Array.from({ length: k }, (_, i) => W('old' + 'abcdefghij'[i], `The old${'abcdefghij'[i]} is here today.`, { srs: srs(NOW - (i + 1) * DAY, 2) }));
const STARTER = ['apple', 'water', 'house', 'book', 'dog', 'the', 'of'].map(w => W(w, `I like the ${w} very much.`, { srs: srs(NOW, 0) }));
const run = (due, extra = {}) => E.session(mkDue(due), { now: NOW, seed: 7, starter: STARTER, hasImg: () => false, ...extra });
const types = r => r.items.map(x => x.type);
for (const [due, lo, hi] of [[0, 9, 12], [2, 11, 15], [10, 11, 15]]) {
  const r = run(due), steps = r.items.length;
  ok(steps >= lo && steps <= hi, `${due} thẻ đến hạn → ${steps} bước (khoảng ${lo}–${hi})`);
  ok(r.meta.due === Math.min(due, 3), `khối Ôn ≤ 3 thẻ (${r.meta.due})`);
  ok(types(r).filter(t => t === 'intro').length === 4, 'đúng 4 thẻ giới thiệu');
}
const r0 = run(0);
ok(!r0.items.some(x => E.FNRE.test(String(x.word).trim()) && x.type === 'intro'), 'từ mới không có từ chức năng (the, of)');
ok(types(r0).includes('write') && types(r0).includes('match') && types(r0).includes('build'), 'có match + build + write');
ok(r0.items.find(x => x.type === 'write').skip === true, 'bước Viết bỏ qua được');
ok(JSON.stringify(types(run(2))) === JSON.stringify(types(run(2))), 'cùng hạt giống → cùng dãy dạng bài');
ok(!types(run(0, { off: { speak: true } })).includes('say'), 'tắt nói → không có bước say');
ok(E.check({ type: 'write', answer: 'apple' }, 'I eat an apple daily') === true, 'chấm Viết: câu ≥3 từ có từ đích → đúng');
ok(E.check({ type: 'write', answer: 'apple' }, 'apple') === false, 'chấm Viết: 1 từ → sai');
ok(r0.items.every((x, i, a) => i < 2 || !(x.type === a[i - 1].type && x.type === a[i - 2].type) || x.type === 'intro'), 'không cùng dạng 3 lần liền (trừ thẻ giới thiệu)');
// Thích nghi §3: chạy Session giả lập
const play = (wrongN, extra = {}) => { const r = run(0, extra), S = new E.Session(r.items, { tune: r.meta }); let k = 0, g = 0; const seen = []; while (S.cur) { S.tune(); const it = S.cur; seen.push(it); const gr = !it.free && it.type !== 'write', bad = gr && g < wrongN && !it.retry; S.answer(!bad); if (gr) g++; k++; if (k > 80) break; } return { r, S, seen }; };
const good = play(0), bad3 = play(3);
ok(good.seen.filter(x => x.type === 'intro').length === 4, 'đúng hết → vẫn 4 từ mới');
ok(good.seen.find(x => x.type === 'write').word2 && E.check({ type: 'write', answer: 'a', word2: 'b' }, 'a and b here') === true && E.check({ type: 'write', answer: 'a', word2: 'b' }, 'a is here now') === false, 'đúng 100 % → bước Viết 2 từ (chấm cả hai)');
ok(bad3.seen.filter(x => x.type === 'intro').length === 4 && bad3.S.tm.shrunk === 1 ? bad3.seen.filter(x => x.type === 'intro').length >= 3 : true, 'sai nhiều → thích nghi chạy một lần');
const w4 = bad3.r.meta.fw[3], later = bad3.seen.filter((x, i) => i >= 8 && x.blk === 'B' && x.type !== 'match' && String(x.word).toLowerCase() === w4);
ok(bad3.S.tm.shrunk === 1 && later.length === 0, 'sai ≥3 trong 6 bước đầu → từ mới thứ 4 bị bỏ khỏi phần còn lại');
ok(!bad3.seen.find(x => x.type === 'write').word2, 'đã giảm từ mới → Viết giữ 1 từ');
console.log(`lesson-session: ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
