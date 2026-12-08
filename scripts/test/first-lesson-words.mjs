// Test (thuần, không jsdom): bài đầu 3 phút – FirstLesson.plan chọn 4 từ NỘI DUNG (không a/the/to/of…), 2 giai đoạn; null khi không phải người mới / không phải bài con 1 / đã kiểm tra trình độ / không học tiếng Anh.
// Chạy: node scripts/test/first-lesson-words.mjs
import fs from 'node:fs';
import vm from 'node:vm';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const mk = (extra = {}) => { const g = { document: {}, localStorage: {}, t: k => k, App: { topicOf: () => null, flFirst: 'ngsl1.1~1' }, ...extra }; g.self = g; g.window = g; vm.createContext(g); vm.runInContext(fs.readFileSync('web/js/firstlesson.js', 'utf8'), g); return g.FirstLesson; };
const id = a => a, W = (word, pos = 'n') => ({ word, pos }), yes = () => true, S = (o = {}) => ({ cards: {}, settings: {}, ...o });
const FUNC = ['the', 'of', 'and', 'a', 'to', 'in'];
const day1 = FUNC.map(w => W(w, 'det')).concat([W('apple'), W('water'), W('house'), W('book'), W('dog')]), SRC = 'topic:ngsl1.1~1';
const FL = mk();
ok(FL && typeof FL.plan === 'function', 'FirstLesson có plan');
const r = FL.plan(SRC, day1, S(), yes, id);
ok(r && r.items.length === 4, '4 từ'); ok(r.items.every(w => !FUNC.includes(w.word)), 'không có từ chức năng');
ok(r.stages.length === 2 && r.stages[0] === 'mcq-vi', '2 giai đoạn (nhận diện → nghe gõ)');
ok(FL.plan('topic:ngsl1.1~2', day1, S(), yes, id) === null, 'chỉ bài con 1');
ok(FL.plan('due', day1, S(), yes, id) === null, 'không phải bộ theo chủ đề → thường');
ok(FL.plan(SRC, day1, S({ cards: { x: { srs: { reps: 2 } } } }), yes, id) === null, 'đã ôn thẻ → không phải người mới');
ok(FL.plan(SRC, day1, S({ settings: { flDone: 1 } }), yes, id) === null, 'đã học bài đầu → thường');
ok(FL.plan(SRC, day1, S({ settings: { placement: { band: '4.0', stage: 's0' } } }), yes, id)?.items.length === 4, 'người mới đã làm kiểm tra trình độ nhưng vẫn đứng đầu lộ trình (path-day đặt flFirst) → vẫn có bài đầu');
ok(mk({ App: { topicOf: () => null } }).plan(SRC, day1, S({ settings: { placement: { band: '6.0' } } }), yes, id) === null, 'xếp cao hơn / không qua path-day đầu lộ trình (không có flFirst) → bài thường');
ok(mk({ App: { topicOf: () => null, flFirst: 'ngsl3.1~1' } }).plan(SRC, day1, S(), yes, id) === null, 'flFirst của bài khác → thường');
const few = [W('the', 'det'), W('apple')], food = { words: [W('bread'), W('milk'), W('rice')] };
ok(mk({ App: { topicOf: () => food, flFirst: 'ngsl1.1~1' } }).plan(SRC, few, S(), yes, id)?.items.length === 4, 'thiếu từ nội dung → bù từ chủ đề food');
ok(FL.plan(SRC, [W('the', 'det')], S(), yes, id) === null, 'không đủ 4 từ → thường');
ok(mk({ Target: { isEn: () => false, accent: a => a } }).plan(SRC, day1, S(), yes, id) === null, 'gói ngôn ngữ đích khác tiếng Anh → thường (không trộn từ tiếng Anh)');
console.log(`first-lesson-words: ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
