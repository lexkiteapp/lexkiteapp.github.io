// Test vòng ngày có NÓI (ROADMAP-17-12 #2): chọn câu, chấm từng từ, tắt phần nói, cờ + chèn bước vào kế hoạch ngày. Offline: không mạng, không micro.
// Chạy: node scripts/test/day-sw.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { appSrc } from './lib/app-src.mjs';
let n = 0; const ok = (c, m) => { n++; assert.ok(c, m); };

const ctx = { self: {} }; ctx.globalThis = ctx.self; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('web/js/day-sw.js', 'utf8'), ctx);
const D = ctx.self.DaySW;
const W = [{ word: 'salary', ex: 'Her salary is paid every month.' }, { word: 'afford', ex: 'We can afford it.' }, { word: 'x', ex: 'Hi' }, { word: 'late', ex: 'I am never late for work, honestly speaking to you today, and really, truly, so.' }];
// pickSay
ok(D.pickSay(W, 1).word === 'salary' && D.pickSay(W, 2).word === 'afford', 'pickSay: xoay theo ngày, câu 4–12 từ chứa từ');
ok(D.pickSay(W, 3).word === 'salary', 'pickSay: vòng lại, bỏ câu quá ngắn/dài');
ok(D.pickSay([], 1) === null && D.pickSay([{ word: 'a', ex: 'No match here at all' }], 1) !== null, 'pickSay: rỗng → null; câu không chứa từ vẫn dùng khi không có câu tốt hơn');
// gradeSay
const al = [{ w: 'Her', ok: true }, { w: 'salary', ok: false }, { w: 'is', ok: true }, { w: 'paid', ok: true }, { w: 'every', ok: true }, { w: 'month.', ok: true }];
let r = D.gradeSay(al);
ok(r.ok && r.right === 5 && r.total === 6 && r.miss.join() === 'salary' && r.items.length === 1 && r.items[0].w === 'salary', 'gradeSay: 5/6 đạt, nêu đúng từ sai');
r = D.gradeSay(al.map((x, i) => ({ ...x, ok: i === 0 })));
ok(!r.ok && r.items.length === 3 && r.miss.length === 5, 'gradeSay: đúng 1/6 không đạt, phản hồi ≤ 3 điểm');
ok(!D.gradeSay([]).ok && !D.gradeSay(null).ok, 'gradeSay: rỗng không đạt');
// sayOff
ok(D.sayOff(JSON.stringify({ speak: 2000 }), 1000) && !D.sayOff(JSON.stringify({ speak: 500 }), 1000) && !D.sayOff('hỏng{', 1) && !D.sayOff(null, 1), 'sayOff: tắt 1 giờ, hết hạn, JSON hỏng');

// path-day.js: cờ + bước trong kế hoạch (nguồn)
const pd = fs.readFileSync('web/js/path-day.js', 'utf8');
ok(/const dswOn = /.test(pd) && /lk\.cfg/.test(pd) && /flag\.dsw/.test(pd), 'path-day: cờ dsw (kill switch lk.cfg.v.dsw + vb.flag.dsw)');
ok(/swSteps\(d, sk, X\)/.test(pd) && /'#\/dsay\/' \+ d\.n, 'spoken'/.test(pd), 'path-day: bước nói chèn vào plan(), xong khi bộ đếm spoken tăng');
ok(/d\.n < 2 \|\| speakOff\(\)/.test(pd) && /s\.ext === 'spoken'/.test(pd), 'path-day: ngày 1, tắt phần nói, bước gói đã là nói → không chèn');
// đăng ký route/bundle/i18n/tts
ok(/dsay: \['words', 'dsw'\]/.test(appSrc()), 'app.js: ROUTE_BUNDLE dsay');
ok(/dsw: \[[^\]]*'js\/speak\/score\.js', 'js\/day-sw\.js'\]/.test(fs.readFileSync('web/js/bundles.js', 'utf8')), 'bundles.js: dsw');
ok(JSON.parse(fs.readFileSync('scripts/audio/tts-sites.json', 'utf8')).sites['web/js/day-sw.js'], 'tts-sites: day-sw.js đã khai');
ok(/UI\.speak\(/.test(fs.readFileSync('web/js/day-sw.js', 'utf8')) && !/speechSynthesis/.test(fs.readFileSync('web/js/day-sw.js', 'utf8')), 'day-sw: mọi phát âm qua UI.speak');

// ✍️ bước VIẾT: chọn từ, chấm cụ thể từng lỗi (dùng LK_WRITE thật – offline)
const ctx2 = { self: {} }; ctx2.globalThis = ctx2.self; vm.createContext(ctx2);
vm.runInContext(fs.readFileSync('web/js/writecheck-rules.js', 'utf8'), ctx2);
const LW = ctx2.self.LK_WRITE, G = (t, w) => D.gradeWrite(t, w, LW.check(t));
ok(D.pickWrite(W, 1).word !== D.pickSay(W, 1).word || W.length < 2, 'pickWrite: khác từ của bước nói');
ok(D.pickWrite([], 1) === null && D.pickWrite([{ word: '12' }, { word: 'a b' }], 1) === null, 'pickWrite: rỗng/không phải từ viết được → null');
let g1 = G('My salary is very good this year.', 'salary');
ok(g1.ok && g1.usesWord && g1.enough && !g1.items.length, 'gradeWrite: câu đúng + có từ → đạt');
g1 = G('She go to school every day.', 'school');
ok(!g1.ok && g1.items.some(x => x.k === 'fix' && /go/.test(x.from) && /goes/.test(x.to)), 'gradeWrite: lỗi chia động từ → nêu đúng "go" → "goes"');
g1 = G('I like my job very much.', 'salary');
ok(!g1.ok && g1.items[0].k === 'word' && g1.items[0].w === 'salary', 'gradeWrite: thiếu từ của ngày → báo đúng từ');
g1 = G('Salary good', 'salary');
ok(!g1.ok && g1.items.some(x => x.k === 'short' && x.min === 4), 'gradeWrite: quá ngắn → báo số từ tối thiểu');
ok(G('We are thinking about the salaries.', 'salary').usesWord, 'gradeWrite: chấp nhận dạng biến đổi (salaries)');
ok(G('x y z w v u t s r q p', 'salary').items.length <= 3 && D.gradeWrite('a', 'b', Array.from({ length: 9 }, (_, i) => ({ s: i, e: i + 1, type: 'grammar', reps: ['z'] }))).items.length <= 3, 'gradeWrite: phản hồi ≤ 3 điểm');
ok(!D.gradeWrite('', 'a', null).ok && !D.gradeWrite(null, null, undefined).ok, 'gradeWrite: rỗng không đạt');
ok(D.gradeWrite('My salary is very good this year.', 'salary', [{ s: 3, e: 9, type: 'upgrade', reps: ['pay'] }]).ok, 'gradeWrite: gợi ý nâng cấp từ không chặn');
ok(/wrSteps\(d, sk, X\)/.test(pd) && /'#\/dwrite\/' \+ d\.n, 'writes'/.test(pd) && /s\.ext === 'writes'/.test(pd) && /dswOn\(\) \|\| d\.n < 2/.test(pd), 'path-day: bước viết cùng cờ dsw, xong khi bộ đếm writes tăng, bỏ khi bước gói đã là viết');
ok(/dwrite: \['words', 'dsw'\]/.test(appSrc()) && /js\/writecheck-rules\.js/.test(fs.readFileSync('web/js/bundles.js', 'utf8').match(/dsw: \[[^\]]*\]/)[0]), 'app.js + bundles.js: route dwrite, gói dsw có bộ luật soát lỗi');

// 🔁 câu viết sai → thẻ SRS của từ (câu đã sửa làm ngữ cảnh + đến hạn ôn ngay)
let fx = D.fixedText('She go to school every day.', LW.check('She go to school every day.'));
ok(fx === 'She goes to school every day.', 'fixedText: áp đúng phần sửa → ' + fx);
ok(D.fixedText('My salary is very good this year.', LW.check('My salary is very good this year.')) === null && D.fixedText('', []) === null, 'fixedText: câu đúng/rỗng → null (không tạo hàng ôn)');
ok(D.fixedText('abcdef', [{ s: 0, e: 4, type: 'grammar', reps: ['X'] }, { s: 2, e: 6, type: 'spelling', reps: ['Y'] }]) === 'abY' || D.fixedText('abcdef', [{ s: 0, e: 4, type: 'grammar', reps: ['X'] }, { s: 2, e: 6, type: 'spelling', reps: ['Y'] }]) === 'Xef', 'fixedText: lỗi chồng nhau không phá câu');
const card = { word: 'school', contexts: [], srs: { due: 9e12, interval: 6 } };
ok(D.mistakeRow(card, fx, 1000) && card.srs.due === 1000 && card.contexts[0].text === fx && card.srs.interval === 6, 'mistakeRow: thêm câu đã sửa + đến hạn ôn ngay, giữ phần còn lại của thẻ');
D.mistakeRow(card, fx, 2000);
ok(card.contexts.length === 1 && card.srs.due === 1000, 'mistakeRow: gọi lại không nhân đôi, không đẩy hạn lùi');
ok(!D.mistakeRow(null, fx, 1) && !D.mistakeRow(card, null, 1), 'mistakeRow: không có thẻ/không có câu sửa → không làm gì');
ok(/Cards\.patch\(|C\.patch\(pick\.word/.test(fs.readFileSync('web/js/day-sw.js', 'utf8')) && /tries >= 2 && fixedText/.test(fs.readFileSync('web/js/day-sw.js', 'utf8')), 'day-sw: chỉ ghi vào thẻ khi hết lượt mà câu vẫn còn lỗi');
console.log(`✓ day-sw: ${n} kiểm`);
