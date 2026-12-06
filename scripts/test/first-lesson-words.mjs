// Test (thuần, không jsdom): bài đầu 3 phút – FirstLesson.words chọn 4 từ NỘI DUNG (không a/the/to/of…), null nếu đã ôn thẻ.
// Chạy: node scripts/test/first-lesson-words.mjs
import fs from 'node:fs';
import vm from 'node:vm';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const g = { document: {}, localStorage: {}, t: k => k }; g.self = g; g.window = g; vm.createContext(g); vm.runInContext(fs.readFileSync('web/js/firstlesson.js', 'utf8'), g);
const FL = g.FirstLesson, id = a => a, W = (word, pos = 'n') => ({ word, pos });
ok(FL && typeof FL.words === 'function' && typeof FL.order === 'function', 'FirstLesson có words + order');
const day1 = ['the', 'of', 'and', 'a', 'to', 'in'].map(w => W(w, 'det')).concat([W('apple'), W('water'), W('house'), W('book'), W('dog')]);
const r = FL.words(day1, () => true, () => null, id, { cards: {} });
ok(r && r.length === 4, '4 từ');
ok(r.every(w => !['the', 'of', 'and', 'a', 'to', 'in'].includes(w.word)), 'không có từ chức năng');
ok(FL.words(day1, () => true, () => null, id, { cards: { x: { srs: { reps: 2 } } } }) === null, 'đã ôn thẻ → không phải người mới');
const few = FL.words([W('the', 'det'), W('apple')], () => true, () => ({ words: [W('bread'), W('milk'), W('rice')] }), id, { cards: {} });
ok(few && few.length === 4, 'thiếu từ nội dung → bù từ chủ đề food');
ok(FL.words([W('the', 'det')], () => true, () => null, id, { cards: {} }) === null, 'không đủ 4 từ → null (quay về bài thường)');
console.log(`first-lesson-words: ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
