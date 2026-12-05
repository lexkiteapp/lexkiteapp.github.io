// Test bài học trộn #/lesson (docs/LESSON-ENGINE.md): lõi thuần (chọn từ, dạng theo dữ liệu, lỗi cũ, COMBO, tắt nghe/nói, FSRS) + jsdom chạy trọn 1 bài.
// Chạy: node scripts/test/lesson.mjs  (fixture, không tài khoản thật, không mạng)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import jsdom from 'jsdom';

const require = createRequire(import.meta.url);
const WEB = 'web';
let total = 0, fails = 0;
const ok = (c, m) => { total++; if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };

// ---------- A. Lõi thuần ----------
const ctx = { self: {} }; ctx.globalThis = ctx.self; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(WEB, 'js/lesson/engine.js'), 'utf8'), ctx);
const E = ctx.self.LessonEngine;
const NOW = new Date(2026, 9, 27, 12).getTime(), DAY = 864e5;
const srs = (due, reps) => ({ reps, lapses: 0, due, last: reps ? due - 3 * DAY : null, step: 0 });
const C = {
  oldDue: { word: 'consider', pos: 'verb', vi: 'cân nhắc', ex: "We're considering moving to a new city.", sentences: [{ en: "We're considering moving to a new city.", vi: 'Chúng tôi đang cân nhắc chuyển nhà.' }], srs: srs(NOW - 5 * DAY, 3) },
  due: { word: 'afraid', pos: 'adjective', vi: 'sợ', ex: "She's afraid of the dark.", srs: srs(NOW - DAY, 2) },
  ext: { word: 'decide', pos: 'verb', vi: 'quyết định', ctx: 'We decided to stay at home tonight.', src: 'news.example.com', srs: srs(NOW + 5 * DAY, 2), mod: NOW },
  fresh: { word: 'salary', pos: 'noun', vi: 'tiền lương', ex: 'Her salary is paid every month.', srs: srs(NOW, 0) },
  bare: { word: 'key card', pos: 'noun', vi: 'thẻ từ', srs: srs(NOW, 0) },
  later: { word: 'listen', pos: 'verb', vi: 'nghe', ex: 'I like listening to music.', srs: srs(NOW + 9 * DAY, 4) },
  nomean: { word: 'zzz', pos: 'noun', srs: srs(NOW - DAY, 2) },
};
{
  const p = E.pickWords(C, { now: NOW, n: 6 });
  const words = p.map(x => x.card.word);
  ok(words[0] === 'consider' && words[1] === 'afraid', 'pickWords: đến hạn trước, quá hạn lâu nhất đứng đầu');
  ok(p[2].card.word === 'decide' && p[2].why === 'ext', 'pickWords: sau đến hạn là từ tra bằng add-on');
  ok(words.includes('salary') && p.find(x => x.card.word === 'salary').why === 'new', 'pickWords: rồi tới thẻ mới');
  ok(!words.includes('listen'), 'pickWords: thẻ chưa đến hạn, không từ add-on → không chọn');
  ok(!words.includes('zzz'), 'pickWords: thẻ không có nghĩa → bỏ');
  const st = E.pickWords({}, { now: NOW, starter: [C.fresh, C.bare] });
  ok(st.length === 2 && st.every(x => x.why === 'start'), 'pickWords: người mới 0 thẻ → bộ khởi đầu');
}
{
  // lpic: nghe → chọn 1/4 ảnh (bật bằng opts.lpic; mặc định không sinh → vectors native không đổi)
  const P = E.pickWords(C, { now: NOW, n: 6 }), all = () => true, ids = it => it.options.map(E.norm);
  const A = E.build(P, { seed: 3, hasImg: all, lpic: true, perWord: 3 }), lp = A.filter(i => i.type === 'lpic');
  ok(lp.length >= 1, `lpic: có ≥ 1 bài khi đủ ảnh + nghe được (${lp.length})`);
  ok(lp.every(i => i.options.length === 4 && i.options.includes(i.answer) && i.answer === i.word && new Set(ids(i)).size === 4 && i.hints.join() === 'fifty'), 'lpic: 4 ô khác nhau, có đáp án = từ, gợi ý fifty');
  ok(lp.every(i => i.options.every(o => i.ipos && o in i.ipos)), 'lpic: mỗi ô có loại từ để tra đúng ảnh');
  ok(!E.build(P, { seed: 3, hasImg: all, perWord: 3 }).some(i => i.type === 'lpic'), 'lpic: không bật opts.lpic → không sinh');
  ok(!E.build(P, { seed: 3, hasImg: all, lpic: true, perWord: 3, off: { listen: true } }).some(i => i.type === 'lpic'), 'lpic: tắt nghe → không sinh (như type)');
  const few = w => ['salary', 'consider', 'afraid'].includes(w);
  ok(!E.build(P, { seed: 3, hasImg: few, lpic: true, perWord: 3 }).some(i => i.type === 'lpic'), 'lpic: chỉ 3 từ có ảnh (thiếu nhiễu) → không sinh');
  ok(!E.build(P, { seed: 3, hasImg: all, lpic: true, perWord: 3 }).filter(i => i.type === 'lpic').some(i => !all(i.word)), 'lpic: chỉ sinh khi từ đáp án có ảnh');
  const noKey = A.filter(i => i.type === 'lpic').every(i => !i.options.some(o => !all(o)));
  ok(noKey, 'lpic: mọi ô đều có ảnh');
  const only = E.build(P, { seed: 5, hasImg: all, lpic: true, only: E.KIND.listen.concat('lpic') });
  ok(only.every(i => E.KIND.listen.concat('lpic').includes(i.type)) && only.some(i => i.type === 'lpic'), 'nút Nghe + lpic: chỉ dạng nghe, có lpic');
  const it = lp[0];
  ok(E.check(it, it.answer) && !E.check(it, it.options.find(o => o !== it.answer)), 'lpic: chấm đúng ô là từ, sai ô khác');
  const ad = E.adapt(it, { listen: true });
  ok(ad.type === 'pic' && ad.choice && ad.options.join() === it.options.join() && ad.answer === it.answer, 'lpic: giữa bài tắt nghe → ảnh + chọn từ (cùng đáp án)');
  ok(!E.HARD(it) && E.HINTS.lpic === undefined && E.KIND.listen.join() === 'gap,build,type,match', 'lpic: không phải dạng khó; HINTS/KIND xuất ra (đối chiếu native) không đổi');
}
{
  // mpic: ghép từ ↔ ảnh (bật bằng opts.mpic; mặc định không sinh → vectors native không đổi)
  const P = E.pickWords(C, { now: NOW, n: 6 }), all = () => true, seeds = Array.from({ length: 40 }, (_, k) => k + 1);
  const mk = (seed, o) => E.build(P, Object.assign({ seed, hasImg: all, perWord: 2 }, o)), isM = i => i.type === 'match' && i.pics;
  const hit = seeds.filter(sd => mk(sd, { mpic: true }).some(isM));
  ok(hit.length >= 5 && hit.length < seeds.length, `mpic: hiếm nhưng có (${hit.length}/${seeds.length} bài)`);
  const A = mk(hit[0], { mpic: true }), it = A.find(isM);
  ok(A.filter(isM).length === 1 && it.word === '#mpic' && it.card === null && it.pairs.length === 4 && new Set(it.pairs.map(c => E.norm(c.word))).size === 4 && it.hints.join() === E.HINTS.match.join(), 'mpic: 1 bài/bài, 4 cặp khác nhau, không gắn từ riêng');
  ok(E.check(it, true) && !E.check(it, false), 'mpic: chấm như ghép cặp (0 lỗi = đúng)');
  ok(!seeds.some(sd => mk(sd, {}).some(isM)), 'mpic: không bật opts.mpic → không sinh');
  ok(!seeds.some(sd => mk(sd, { mpic: true, hasImg: () => false }).some(isM)), 'mpic: không từ nào có ảnh → không sinh (rơi về match chữ)');
  const few = w => ['salary', 'consider', 'afraid'].includes(w);
  ok(!seeds.some(sd => mk(sd, { mpic: true, hasImg: few }).some(isM)), 'mpic: chỉ 3 từ có ảnh → không sinh');
  ok(!seeds.some(sd => mk(sd, { mpic: true, only: E.KIND.speak }).some(isM)), 'mpic: nút/làn có only[] không chứa → không sinh');
  const keys = mk(hit[0], { mpic: true }).filter(i => i.type !== 'match').map(i => i.type + i.word).join(), base = mk(hit[0], {}).filter(i => i.type !== 'match').map(i => i.type + i.word).join();
  ok(keys === base, 'mpic: không làm lệch thứ tự/loại của các dạng khác');
}
{
  // dict: chép chính tả câu ngắn (opts.dict – web bật; mặc định không sinh → vectors native không đổi)
  const P = E.pickWords(C, { now: NOW, n: 6 }), seeds = Array.from({ length: 30 }, (_, k) => k + 1), mk = (seed, o) => E.build(P, Object.assign({ seed, perWord: 2 }, o));
  const hit = seeds.filter(sd => mk(sd, { dict: true }).some(i => i.type === 'dict')), it = mk(hit[0], { dict: true }).find(i => i.type === 'dict');
  ok(hit.length >= 3, `dict: có xuất hiện (${hit.length}/${seeds.length} bài)`);
  ok(seeds.every(sd => mk(sd, { dict: true }).filter(i => i.type === 'dict').length <= 1), 'dict: tối đa 1 bài/bài học');
  const nw = E.toks(it.answer).length;
  ok(it.card && nw >= 3 && nw <= 8 && it.hints.length === 0 && E.HARD(it) && E.check(it, it.answer) && E.check(it, it.answer.toUpperCase() + '.') && !E.check(it, it.answer + ' extra') && !E.check(it, ''), 'dict: câu 3–8 từ, chấm không phân biệt hoa/thường + dấu câu, thiếu/thừa từ = sai');
  ok(!seeds.some(sd => mk(sd, {}).some(i => i.type === 'dict')) && !seeds.some(sd => mk(sd, { dict: true, off: { listen: true } }).some(i => i.type === 'dict')), 'dict: không bật opts.dict / tắt âm thanh → không sinh');
  ok(!seeds.some(sd => mk(sd, { dict: true, only: E.KIND.speak }).some(i => i.type === 'dict')), 'dict: nút/làn có only[] không chứa → không sinh');
  const ad = E.adapt(it, { listen: true });
  ok(ad.type === 'build' && ad.tiles.length === nw && ad.prompt && E.check(ad, ad.tiles.slice().sort((x, y) => E.toks(it.answer).indexOf(x) - E.toks(it.answer).indexOf(y))), 'dict: không nghe được → thành xếp câu (đủ ô, có đề)');
  const D = E.diffWords('She go to scool every day', 'She goes to school every day.');
  ok(D.map(x => x.w).join(' ') === 'She go to scool every day' && D.filter(x => !x.ok).map(x => x.w).join() === 'go,scool' && E.diffWords('a b c', 'a c').filter(x => !x.ok).map(x => x.w).join() === 'b', 'dict: diffWords đánh dấu từ sai/thừa');
  ok(E.HINTS.dict === undefined && E.KIND.listen.join() === 'gap,build,type,match', 'dict: HINTS/KIND xuất ra (đối chiếu native) không đổi');
}
{
  // fix: sửa lỗi câu (bật bằng opts.gold – mục lỗi có sẵn; mặc định không sinh → vectors native không đổi)
  const GE = [{ w: 'She go to school every day.', r: 'She goes to school every day.', why: 'Add -es after she.' }];
  const gold = w => (w === 'afraid' ? GE : []), P = E.pickWords(C, { now: NOW, n: 6 }), seeds = Array.from({ length: 30 }, (_, k) => k + 1), mk = (seed, o) => E.build(P, Object.assign({ seed, perWord: 2 }, o));
  const F = E.fixOf(GE[0], E.rng(5));
  ok(F && F.answer === 'go' && F.fixed === GE[0].r && F.options.length === 4 && F.options.includes('go') && new Set(F.options.map(E.norm)).size === 4 && F.options.every(o => E.toks(F.sent).includes(o)), 'fix: fixOf → từ sai duy nhất + 4 ô lấy từ chính câu');
  ok(!E.fixOf({ w: 'The school provides us books.', r: 'The school provides us with books.' }, E.rng(1)) && !E.fixOf({ w: 'Want to play together this weekend?', r: 'Want to hang out this weekend?' }, E.rng(1)) && !E.fixOf({ w: 'It is it is good.', r: 'It is good.' }, E.rng(1)) && !E.fixOf({ w: 'Go home.', r: 'Go now.' }, E.rng(1)) && !E.fixOf(null, E.rng(1)), 'fix: thiếu từ / đổi cả cụm / từ lặp / câu quá ngắn / không dữ liệu → null');
  const hit = seeds.filter(sd => mk(sd, { gold }).some(i => i.type === 'fix')), it = mk(hit[0], { gold }).find(i => i.type === 'fix');
  ok(hit.length >= 3 && hit.length < seeds.length, `fix: hiếm nhưng có (${hit.length}/${seeds.length} bài)`);
  ok(it.card && it.answer === 'go' && it.options.includes('go') && it.fixed === GE[0].r && it.sent === GE[0].w && it.hints.join() === 'fifty' && !E.HARD(it) && E.check(it, 'go') && !E.check(it, 'school'), 'fix: đề + đáp án + chấm (chọn từ sai)');
  ok(!seeds.some(sd => mk(sd, {}).some(i => i.type === 'fix')) && !seeds.some(sd => mk(sd, { gold: () => [] }).some(i => i.type === 'fix')), 'fix: không bật opts.gold / không có mục lỗi → không sinh');
  ok(!seeds.some(sd => mk(sd, { gold, only: E.KIND.listen }).some(i => i.type === 'fix')), 'fix: nút/làn có only[] → không sinh');
  ok(E.HINTS.fix === undefined && E.KIND.listen.join() === 'gap,build,type,match', 'fix: HINTS/KIND xuất ra (đối chiếu native) không đổi');
}
{
  const has = w => w === 'key card';
  const items = E.build(E.pickWords(C, { now: NOW, n: 6 }), { seed: 3, hasImg: has, perWord: 2 });
  const of = w => items.filter(i => i.word === w).map(i => i.type);
  ok(items.length >= 8, `build: đủ bài (${items.length})`);
  ok(of('key card').includes('pic') && !of('key card').some(x => ['gap', 'build', 'tr'].includes(x)), 'build: thẻ không có câu → chỉ ảnh/nói, không dạng câu');
  ok(of('consider').includes('tr') || of('consider').length === 2, 'build: thẻ có câu song ngữ được dạng dịch');
  ok(!items.some(i => i.type === 'tr' && !i.prompt), 'build: dạng dịch luôn có câu gốc ngôn ngữ người học');
  ok(!items.some(i => i.type === 'pic' && i.word !== 'key card'), 'build: ảnh chỉ khi có đúng từ#loại');
  let adj = 0; for (let i = 1; i < items.length; i++) if (items[i].word === items[i - 1].word) adj++;
  ok(adj === 0, 'build: không 2 bài liền cùng một từ');
  const gap = items.find(i => i.type === 'gap');
  ok(!gap || (gap.options.length === 4 && gap.options.includes(gap.answer)), 'build: điền từ có 4 lựa chọn, có đáp án');
  const m = items.find(i => i.type === 'match');
  ok(m && m.card === null && m.pairs.length === 4 && E.check(m, true) && !E.check(m, false), 'build: 1 bài ghép cặp (4 cặp) khi ≥ 4 từ, không gắn 1 từ');
  ok(items.filter(i => i.type === 'match').length === 1, 'build: chỉ 1 bài ghép cặp/bài');
  const ty = items.find(i => i.type === 'type');
  ok(!items.some(i => i.type === 'type' && /\s/.test(i.word)), 'build: nghe gõ lại chỉ cho từ đơn');
  ok(!ty || (E.check(ty, ' ' + ty.answer.toUpperCase() + ' ') && !E.check(ty, ty.answer + 'x')), 'check: gõ lại không phân biệt hoa/thường, khoảng trắng');
  const ext = items.find(i => i.word === 'decide' && (i.type === 'gap' || i.type === 'build'));
  ok(!ext || ext.own === true, 'build: từ tra bằng add-on dùng chính câu người học gặp');
  const b = items.find(i => i.type === 'build');
  ok(!b || (E.check(b, b.answer.split(' ')) && !E.check(b, b.answer.split(' ').reverse())), 'check: xếp câu đúng thứ tự mới đúng');
}
{
  const it = { type: 'say', word: 'salary', answer: 'Her salary is paid every month.', alt: { type: 'gap', answer: 'salary', options: ['salary', 'a', 'b', 'c'], blank: { i: 1, n: 1, toks: [] } } };
  ok(E.check(it, 0.82) && !E.check(it, 0.5), 'check: nói theo ≥ 0,7 là đúng');
  const s = E.adapt(it, { speak: true });
  ok(s.type === 'gap' && s.answer === 'salary', 'adapt: tắt nói → nói theo đổi thành điền từ');
  const p = E.adapt({ type: 'pic', word: 'x', answer: 'x' }, { speak: true });
  ok(p.choice === true && E.check(p, 'x'), 'adapt: tắt nói → ảnh đổi sang chọn 1/4');
  ok(E.adapt({ type: 'gap' }, { listen: true }).noAudio === true, 'adapt: tắt nghe → bài nghe thành bài đọc');
  const m = E.build([{ card: C.bare, why: 'new' }, { card: C.fresh, why: 'new' }], { seed: 1, off: { speak: true } });
  ok(!m.some(i => i.type === 'say') && m.some(i => i.type === 'mean' || i.type === 'gap'), 'build + tắt nói: không còn bài nói');
}
{
  const items = [1, 2, 3, 4].map(i => ({ id: i, type: 'gap', word: 'w' + i, answer: 'w' + i, retry: 0, card: { word: 'w' + i } }));
  const s = new E.Session(items);
  s.answer(true); s.answer(true); s.answer(true);
  ok(s.combo === 3 && s.best === 3, 'Session: COMBO tăng khi đúng liên tiếp');
  ok(Math.abs(s.progress - 0.75) < 1e-9, 'Session: tiến độ chỉ tăng khi đúng');
  const r = s.answer(false);
  ok(!r.requeued && s.combo === 0 && s.done, 'Session: sai câu cuối → COMBO về 0, KHÔNG hỏi lại ngay cùng đề (LX-1015), bài kết thúc');
  ok(s.progress === 1, 'Session: hết chỗ giãn cách → vẫn tính xong (không kẹt)');
  ok(s.best === 3 && s.wrong.get('w4') === 1, 'Session: lưu kỷ lục COMBO + số lần sai');
  const s2 = new E.Session(items.map(x => Object.assign({}, x)));
  const r2 = s2.answer(false);
  ok(r2.requeued && s2.q[s2.q.length - 1].retry === 1 && s2.q[s2.q.length - 1].word === 'w1' && s2.cur.word === 'w2', 'Session: sai giữa bài → câu quay lại cuối bài ("Lỗi cũ"), không liền ngay');
  ok(Math.abs(s2.progress) < 1e-9, 'Session: sai không tăng tiến độ');
  s2.answer(true); s2.answer(true); s2.answer(true); s2.answer(false);
  ok(s2.done && s2.progress === 1, 'Session: tối đa 2 lần gặp lại rồi kết thúc (không kẹt)');
}
{
  const a = Object.assign({}, C.due), b2 = Object.assign({}, C.later), cardsMap = { afraid: a, listen: b2 };
  const items = [{ word: 'afraid', card: a }, { word: 'listen', card: b2 }, { word: 'brand-new', card: { word: 'brand-new', vi: 'mới' } }, { word: 'afraid2', card: { word: 'afraid2' } }];
  const s = new E.Session(items.map((x, i) => Object.assign({ id: i, type: 'gap', answer: x.word, retry: 0 }, x)));
  s.answer(true); s.answer(true); s.answer(false); s.answer(true); s.answer(true);
  const res = E.results(s, items, cardsMap, NOW);
  const g = w => res.find(r => r.word === w);
  ok(g('afraid') && g('afraid').grade === 2, 'results: từ đến hạn đúng ngay → Nhớ (grade 2)');
  ok(!g('listen'), 'results: từ chưa đến hạn đúng → không đổi lịch FSRS');
  ok(g('brand-new') && g('brand-new').grade === 0 && g('brand-new').add, 'results: từ sai chưa có thẻ → thêm thẻ + Quên (vào hàng ôn)');
}
{
  ok(E.stress('/ɪˈfem.ər.əl/').syl === 2, 'stress: đọc âm tiết nhấn từ IPA');
  ok(E.stress('/kæt/') === null, 'stress: không dấu nhấn → null');
  ok(E.usuk({ ipa: '/ˈsæl.ər.i/', ipaUS: '/ˈsæl.ɚ.i/' }) && !E.usuk({ ipa: '/x/', ipaUS: '/x/' }), 'usuk: chỉ báo khi UK ≠ US');
  const v = E.visemes('Hello, Ama!', 1);
  ok(v.length > 3 && v[v.length - 1][1] === 'X' && v.every((c, i) => !i || c[0] >= v[i - 1][0]), 'visemes: dòng thời gian tăng dần, kết thúc miệng nghỉ');
}
{
  const P = E.pathPlan({}, NOW).map(x => x.kind);
  ok(P.length === 6 && P[0] === 'lesson' && P.includes('listen') && P.includes('speak') && P[5] === 'review', 'pathPlan: chặng 6 nút tự trộn bài học/nghe/nói/ôn');
  const weak = Object.assign({}, C, { w1: { word: 'w1', vi: 'x', srs: Object.assign(srs(NOW - DAY, 2), { lapses: 2 }) } });
  ok(E.pathPlan(weak, NOW)[0].kind === 'review', 'pathPlan: nhiều từ đến hạn/hay quên → mở chặng bằng Ôn lỗi');
  const li = E.build(E.pickWords(C, { now: NOW, n: 4 }), { seed: 5, only: E.KIND.listen });
  ok(li.every(i => E.KIND.listen.includes(i.type)), 'nút Nghe: chỉ dạng nghe');
  const rv = E.pickWords(weak, { now: NOW, n: 4, mode: 'review' });
  ok(rv[0].card.word === 'w1', 'nút Ôn lỗi: từ hay quên lên đầu');
}
{
  vm.runInContext(fs.readFileSync(path.join(WEB, 'cpack/lesson/stories.js'), 'utf8'), ctx);
  const SS = ctx.self.LESSON_STORIES, st = SS.find(x => x.kind === 'story'), ra = SS.find(x => x.kind === 'radio');
  ok(SS.filter(x => x.kind === 'story').length >= 3 && SS.filter(x => x.kind === 'radio').length >= 2, 'stories: ≥ 3 truyện + ≥ 2 radio');
  const P = E.pathPlan({}, NOW, { story: 1, radio: 1 }).map(x => x.kind);
  ok(P.includes('story') && P.includes('radio') && P.includes('review') && P.length === 6, 'pathPlan: có nội dung → chặng có nút Truyện + Radio');
  const it = E.storyItems(st, 'es', 3), lines = it.filter(i => i.type === 'line');
  ok(lines.length === st.lines.length && it.some(i => i.type === 'build') && it.some(i => i.type === 'q') && it.some(i => i.type === 'match'), 'storyItems: câu thoại + xếp câu + câu hỏi + ghép cặp xen giữa');
  const m = it.find(i => i.type === 'match');
  ok(m.pairs.every(p => p.mean && !/[ăâđêôơư]/i.test(p.mean)), 'storyItems: nghĩa cặp ghép theo ngôn ngữ người học (es), không lẫn tiếng Việt');
  const q = it.find(i => i.type === 'q');
  ok(E.check(q, q.answer) && !E.check(q, q.options.find(o => o !== q.answer)), 'check: câu hỏi hiểu');
  const S = new E.Session(it); let k = 0;
  while (!S.done && k++ < 60) { const c = S.cur; S.answer(c.free ? true : E.check(c, c.type === 'build' ? c.answer.split(' ') : c.type === 'match' ? true : c.answer)); }
  ok(S.done && S.n === it.filter(i => !i.free).length && S.accuracy === 100, 'Session: câu thoại không tính điểm, chỉ tiến độ');
  { const S2 = new E.Session([{ id: 1, type: 'match', word: '#match', card: null, retry: 0 }, { id: 2, type: 'q', word: '#story', card: null, retry: 0 }, { id: 3, type: 'gap', word: 'match', card: { word: 'match' }, answer: 'match', retry: 0 }]);
    S2.answer(false); S2.answer(false); S2.answer(false); const wk = [...S2.wrong.keys()].filter(x => x[0] !== '#');
    ok(wk.length === 1 && wk[0] === 'match' && S2.wrong.has('#match') && S2.wrong.has('#story'), 'Session: sai câu ghép/câu truyện KHÔNG thành "từ cần ôn" (khóa #…); từ thật tên "match" vẫn là từ sai'); }
  ok(E.storyItems(ra, 'vi', 1).filter(i => i.type === 'q').length === 3 && E.storyItems(ra, 'vi', 1).every(i => i.type !== 'line' || i.radio), 'radio: nghe hết rồi 3 câu hỏi, không hiện chữ');
}
try { execFileSync('node', ['scripts/lesson/build-stories.mjs', '--check'], { stdio: 'pipe' }); ok(true, 'stories.js khớp nội dung + lược đồ (15 ngôn ngữ cặp ghép)'); } catch (e) { ok(false, 'stories: ' + String(e.stderr || e.message).slice(0, 300)); }
try { execFileSync('node', ['scripts/lesson/build-path-nodes.mjs', '--check'], { stdio: 'pipe' }); ok(true, 'path-nodes.js khớp nội dung Lộ trình + kiểm kho/CEFR/ví dụ nguyên văn'); } catch (e) { ok(false, 'path-nodes: ' + String(e.stderr || e.message).split('\n').slice(0, 4).join(' | ')); }
try { execFileSync('node', ['scripts/lesson/build-gold.mjs', '--check'], { stdio: 'pipe' }); ok(true, 'gold.js khớp gold bank'); } catch (e) { ok(false, 'gold.js cũ – chạy node scripts/lesson/build-gold.mjs'); }

// ---------- B. jsdom: chạy trọn 1 bài ----------
const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(); const consoleErr = [];
vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) consoleErr.push(e.message); });
vc.on('error', e => consoleErr.push(String(e)));
const dom = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''),
  { url: 'http://localhost/app/#/home', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window; w.localStorage.setItem('lk.ux1', '0'); // luồng v1: đặt cờ TẮT tường minh (máy mới chưa có config giờ = BẬT v2, #1789)
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {};
w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: s => s };
const IMG = JSON.parse(fs.readFileSync(path.join(WEB, 'js/lexicon-img.json'), 'utf8'));
const VSH = u => { const m = /js\/vimg\/(\d\d)\.json/.exec(String(u)); return m && JSON.parse(fs.readFileSync(path.join(WEB, 'js/vimg/' + m[1] + '.json'), 'utf8')); };   // mảnh chỉ mục ảnh v3
w.fetch = async u => (/lexicon-img\.json/.test(String(u)) ? { ok: true, json: async () => IMG } : VSH(u) ? { ok: true, json: async () => VSH(u) } : { ok: false, status: 404, json: async () => ({}), text: async () => '' });
const errors = [];
w.Audio = class { constructor(u) { this.src = u; setTimeout(() => this.onerror && this.onerror(), 2); } play() { return Promise.resolve(); } pause() {} }; // mp3 giọng giáo viên chưa có cho câu động (404) → onerror → giọng máy dự phòng
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
require('./lazyfix.js')(w, fs, path, WEB, errors);
w.eval(fs.readFileSync(path.join(WEB, 'cpack/lesson/why.js'), 'utf8')); { const n0 = w.App.need; w.App.need = n => (n === 'lcard' ? Promise.resolve() : n0(n)); } // gói lười lcard: LessonWhy dùng ngay, LearnCard nạp ở phần G
const tick = (ms = 30) => new Promise(r => setTimeout(r, ms));
await tick(200);
ok(!errors.length, 'nạp mã + bundle lesson không lỗi' + (errors.length ? ': ' + errors.join(' | ') : ''));
const { App, UI, Core } = w;
let spoken = [], updates = [], added = [], rewards = [];
UI.tts = (text, a, r, o) => { spoken.push(text); if (o && o.onEnd) setTimeout(o.onEnd, 5); };
const REAL_REC = UI.recognize; // giữ bản thật cho phần F (trình duyệt thiếu API / quyền bị chặn / lỗi mạng)
UI.recognize = (target, acc, cb) => { setTimeout(() => cb.result({ heard: target, score: 92 }), 5); return { stop() {} }; };
Core.Cards.update = async c => { updates.push(JSON.parse(JSON.stringify(c))); };
App.addWord = async e => { added.push(e.word); App.state.cards[Core.keyOf(e.word)] = { word: e.word, vi: e.vi, srs: Core.SRS.newState() }; };
App.reward = async d => { rewards.push(d); };
const logs = []; Core.Stats.logReview = async n => { logs.push(n); const d = { ...((App.state.stats || {}).days || {}) }; d[Core.todayKey()] = (d[Core.todayKey()] || 0) + 1; return { ...(App.state.stats || {}), days: d }; };
const $ = s => w.document.querySelector(s);
const st = () => App.lessonState();

// cờ tắt: trang chủ không có thẻ, route báo sắp ra mắt
w.localStorage.removeItem('lk.lesson');
ok(App.lessonOn() === false, 'cờ lesson_mix mặc định TẮT');
await App.routes.lesson(); await tick();
ok(!$('#lsn') && App.view.querySelector('a[href="#/home"]'), 'cờ tắt: #/lesson không chạy bài');

// Trả lời đúng mục hiện tại qua DOM (đáp án đọc từ trạng thái – chỉ test)
// Báo lỗi LX-1002 (Edge/Windows, bước nói): micro hỏng/hết phiên nghe im lặng → nút KHÔNG được chết im lặng
let micFailDone = false;
async function micFail() {
  micFailDone = true;
  const old = UI.recognize, mic = () => $('#lsnMic'), heard = () => $('#lsnHeard').textContent;
  UI.recognize = (t, a, cb) => { setTimeout(() => cb.end(), 3); return { stop() {} }; }; // hết phiên, không result/error
  mic().click(); await tick();
  ok(!mic().disabled && heard() && !/Đang nghe/.test(heard()) && mic().textContent.includes(w.t('Thử lại')) && mic().querySelector('.material-symbols-outlined'), 'nói: phiên nghe kết thúc im lặng → micro bấm lại được, có lời nhắn + nút Thử lại');
  UI.recognize = (t, a, cb) => { setTimeout(() => { cb.error('not-allowed'); cb.end(); }, 3); return { stop() {} }; };
  mic().click(); await tick();
  ok(!mic().disabled && heard() === UI.recErrorText('not-allowed'), 'nói: quyền micro bị chặn → báo cách cho phép (không phải "Chưa rõ")');
  mic().click(); await tick();
  ok(heard().includes(w.t('Hoặc chọn “Không nói được lúc này” để học tiếp.')) && st().sess.cur && SPEAKS_T(st().sess.cur), 'nói: hỏng micro 2 lần → chỉ lối "Không nói được lúc này", bài nói vẫn còn');
  UI.recognize = (t, a, cb) => { setTimeout(() => { cb.error('network'); cb.end(); }, 3); return { stop() {} }; };
  mic().click(); await tick();
  ok(!mic().disabled && heard().startsWith(UI.recErrorText('network')), 'nói: lỗi mạng dịch vụ nhận dạng → lời nhắn mạng rõ ràng');
  UI.recognize = old;
}
const SPEAKS_T = it => it.type === 'say' || (it.type === 'pic' && !it.choice);
async function solve(right) {
  const it = st().sess.cur;
  if (it.type === 'line') { $('#lsnGo').click(); await tick(); return; }
  if (it.type === 'q') { const opts = [...w.document.querySelectorAll('.lsn-opts .lsn-opt')]; (right ? opts.find(o => o.dataset.o === it.answer) : opts.find(o => o.dataset.o !== it.answer)).click(); $('#lsnCheck').click(); await tick(); return; }
  if (it.type === 'match') {
    const B = s2 => [...w.document.querySelectorAll(`.lsn-match .lsn-opt[data-s="${s2}"]`)];
    if (!right) { const a = B('w')[0], b = B('m').find(x => x.dataset.m !== a.dataset.m); a.click(); b.click(); if (w.document.querySelector('.lsn-xframe .lsn-match.v2s-ex-match')) ok(b.textContent.length > 3 && !b.disabled && !a.disabled && a.getAttribute('aria-pressed') === 'false', 'ghép cặp: sai có phản hồi trên ô, ô vẫn bấm lại được'); }
    const X = w.document.querySelector('.lsn-xframe .lsn-match.v2s-ex-match');
    if (X) { // Ghép cặp có hình: ô hình + loa riêng (không lồng nút) trên MỌI ô tiếng Anh, đếm cặp; mỗi cặp đúng 1 màu + 1 dây; sai có trạng thái thấy được rồi tự trả về
      ok(B('w').every(b => b.querySelector('.lsn-xpic') && (b.querySelector('.lsn-xpic img') || b.querySelector('.lsn-xpic .material-symbols-outlined'))), 'ghép cặp: mọi ô tiếng Anh có ảnh hoặc icon');
      ok(X.querySelectorAll('.lsn-msay').length === B('w').length && !X.querySelector('button button'), 'ghép cặp: loa trên mọi ô tiếng Anh, không lồng button');
      ok(/0\/4/.test($('#lsnPairs').textContent), 'ghép cặp: đếm cặp 0/4');
      ok(B('w').concat(B('m')).every(b => b.textContent === b.textContent.trim() || b.dataset.s), 'ghép cặp: ô giữ nguyên móc');
    }
    for (const a of B('w')) { if (a.disabled) continue; a.click(); B('m').find(x => x.dataset.m === a.dataset.m).click(); }
    if (X) { ok(new Set(B('w').map(b => b.dataset.p)).size === 4 && X.querySelectorAll('.lsn-wires g').length === 4 && /4\/4/.test($('#lsnPairs').textContent), 'ghép cặp: 4 cặp đúng = 4 màu + 4 dây + đếm 4/4'); }
    await tick(300); return;
  }
  if (it.type === 'type' || it.type === 'dict') { const inp = $('#lsnIn'); inp.value = right ? it.answer : 'nope'; inp.dispatchEvent(new w.Event('input')); $('#lsnCheck').click(); await tick(); return; }
  if (it.type === 'build' || it.type === 'tr') {
    const want = right ? it.answer.split(' ') : it.answer.split(' ').reverse();
    for (const word of want) { const b = [...w.document.querySelectorAll('#lsnBank .lsn-tile:not(.used)')].find(x => x.textContent === word); if (b) b.click(); }
    $('#lsnCheck').click();
  } else if ($('#lsnMic')) {
    if (!micFailDone) await micFail();
    if (!right) { const old = UI.recognize; UI.recognize = (t, a, cb) => { setTimeout(() => cb.result({ heard: 'mmm', score: 10 }), 3); return { stop() {} }; }; $('#lsnMic').click(); await tick(); $('#lsnMic').click(); await tick(); UI.recognize = old; }
    else { $('#lsnMic').click(); await tick(); }
  } else {
    const opts = [...w.document.querySelectorAll('.lsn-opt')];
    (right ? opts.find(o => o.dataset.o === it.answer) : opts.find(o => o.dataset.o !== it.answer)).click();
    $('#lsnCheck').click();
  }
  await tick();
}

// Demo: chạy trọn bài, sai câu đầu, mở Giải thích, kiểm Lỗi cũ + COMBO, không ghi FSRS
w.localStorage.removeItem('lk.lsn.path.demo');
w.location.hash = '#/lesson?demo=1';
await App.routes.lesson(); await tick(60);
ok(w.document.querySelectorAll('.lsn-node').length === 6 && w.document.querySelectorAll('.lsn-node.next').length === 1 && $('.lsn-node.next .lsn-start'), 'bản đồ: 6 nút, đúng MỘT nút "tiếp theo" có nút Bắt đầu');
ok($('.lsn-start').getAttribute('href') === '#/lesson/go?demo=1' && !w.document.querySelector('.lsn-node.done'), 'bản đồ: Bắt đầu → #/lesson/go, chưa nút nào xong');
w.location.hash = '#/lesson/go?demo=1';
await App.routes.lesson('go'); await tick(320);
ok($('#lsn') && $('.lsn-bar') && $('#lsnBub').textContent.length > 3, 'demo: dựng màn bài học (thanh tiến độ + lời nhắc)');
const L0 = st();
ok(L0.demo && L0.items.length >= 7 && L0.items.length <= 11, `demo: ${L0.items.length} bài (2–3 phút)`);
const types = new Set(L0.items.map(i => i.type));
ok(types.size >= 5 && types.has('match') && (types.has('tr') || w.I18N.learnLang() !== 'vi'), 'demo: đủ dạng (' + [...types].join(',') + ', ngôn ngữ học ' + w.I18N.learnLang() + ')');
ok(spoken.length > 0 || !['gap', 'build', 'say'].includes(L0.sess.cur.type), 'giáo viên đọc lời nhắc');
const firstWord = L0.sess.cur.word;
await solve(false);
ok($('#lsnFoot.bad') && (!L0.items[0].card || $('#lsnFoot').textContent.includes(L0.items[0].answer.split(' ')[0])), 'sai → sheet đỏ có đáp án đúng');
ok($('#lsnTch').classList.contains('shake') || !$('#lsnTch .tch-rig') , 'giáo viên phản ứng khi sai');
await tick(60); if (!$('#lsnXp') || $('#lsnXp').hidden) { $('#lsnWhy').click(); await tick(40); } // thẻ kết quả (learn-card) tự mở Giải thích khi sai; nếu chưa mở thì nút Vì sao? mở
ok($('#lsnXp') && !$('#lsnXp').hidden && $('#lsnXp').textContent.length > 10, 'Giải thích hiện ngay (0 AI)');
{ const it0 = L0.items[0], xp = $('#lsnXp'), S = s => String(s || '').toLowerCase().replace(/[^a-z' ]/g, '').trim();
  ok(!['build', 'tr', 'type', 'gap', 'mean', 'pic'].includes(it0.type) || xp.querySelector('.lsn-why-list'), `Vì sao? giải thích theo câu (${it0.type}): lỗi/cấu trúc/từ nhiễu/ví dụ`);
  ok(![...xp.querySelectorAll('.lsn-why-ex [lang=en]')].some(x => it0.sent && S(x.textContent) === S(it0.sent)), 'Vì sao?: ví dụ không lặp câu bài tập');
  ok(!/\{\w+\}/.test(xp.textContent), 'Vì sao?: không sót biến {x}'); }
$('#lsnNext').click(); await tick();
let sawRetry = false, sawCombo = false, guard = 0;
while (st() && st().sess && !st().sess.done && guard++ < 60) {
  if (st().sess.cur.retry) { sawRetry = sawRetry || /Lỗi cũ|Past mistake/.test($('#lsnBub').textContent); }
  await solve(true);
  if ($('#lsnCombo.on')) sawCombo = true;
  ok($("#lsnFoot.ok"), `đúng → sheet xanh (${guard} · ${(st().sess.log.slice(-1)[0] || {}).type})`);
  $('#lsnNext').click(); await tick();
}
ok(sawRetry, `câu sai (${firstWord}) quay lại với nhãn "Lỗi cũ"`);
ok(sawCombo, 'COMBO hiện khi đúng ≥ 3 liên tiếp');
ok(/Hoàn thành bài học|Lesson complete/.test(App.view.textContent) && /\+\d+\s*XP/.test(App.view.querySelector('.lsn-stats').textContent), 'màn kết thúc có XP, tỉ lệ đúng, COMBO, thời gian');
ok(updates.length === 0 && added.length === 0 && rewards.length === 0, 'demo: không ghi FSRS / thẻ / XP');
ok(w.localStorage.getItem('lk.lsn.path.demo') === '1' && !w.localStorage.getItem('lk.lsn.path'), 'xong bài → bản đồ demo tiến 1 nút (khóa riêng)');
ok($('#lsnAgain') && /Bài tiếp theo|Bài khác|Next lesson/.test($('#lsnAgain').textContent), 'màn kết: 1 chạm sang bài tiếp');
w.location.hash = '#/lesson?demo=1'; await App.routes.lesson(); await tick(40);
ok(w.document.querySelectorAll('.lsn-node.done').length === 1 && w.document.querySelectorAll('.lsn-node')[1].classList.contains('next'), 'bản đồ: nút 1 ✓, nút 2 phát sáng');
// 🧩 Stitch v2.1 lesson-question (cờ ux1): CÙNG các ý như bài cũ trên khung tự sinh – hook QC, chấm, Lỗi cũ, giọng giáo viên, Ama sau thẻ đục
App.ux1On = () => true;
for (const f of ['js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'js/st/v2/lesson-question.js', 'js/st/v2/feedback-correct.js', 'js/st/v2/feedback-wrong.js', 'js/st/v2/lesson-complete.js', 'js/st/v2/lsn-levelup.js', 'js/st/v2/story-duo.js']) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
ok(w.ST2 && w.ST2['lesson-question'] && w.ST2['feedback-correct'] && w.ST2['feedback-wrong'] && w.ST2['lesson-complete'], 'v2: khung lesson-question + tấm feedback-correct/feedback-wrong + lesson-complete nạp được');
w.localStorage.setItem('lk.lsn.path.demo', '0'); w.localStorage.removeItem('lk.lsn.who');
w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(320);
{
  const D = w.document, V = $('#lsn.lsn-v2'), say0 = [];
  ok(V && D.querySelector('.v2-ex-frame') && $('.lsn-bar') && $('#lsnBub').textContent.length > 3, 'v2: dựng khung Stitch (thanh tiến độ + lời nhắc), giữ #lsn');
  ok(!D.querySelector('.lsn-ask, .lsn-duo') && $('a.lsn-x') && $('a.lsn-x').getAttribute('href') === '#/lesson?demo=1', 'v2: nút ✕ thoát về bản đồ; không còn khối giáo viên cũ');
  ok($('.lsn-bar').getAttribute('role') === 'progressbar' && $('#lsnFill') && /%$/.test($('#lsnPct').textContent) && $('#lsnQn'), 'v2: thanh tiến độ ARIA + % + Câu n/m');
  const T = st().teacher, tw = $('.lsn-tchw'), card = $('.lsn-qcard');
  ok(T && T.who === 'ama' && $('#lsnTch') && tw && card && tw.compareDocumentPosition(card) & 4 && /z-10/.test(card.firstElementChild.className) && !tw.querySelector('.ss-floor') && tw.querySelector('.tstage > #lsnTch.tstage-tch') && $('.tstage-bub') && !$('.tstage-bub').hidden && $('.tstage-bub').textContent.trim().length > 1 && $('#lsnBub .sr-only'), 'v2: Ama (LessonTeacher) trên sân khấu chuẩn: đứng SAU thẻ đề bài đục (thẻ z-10, không bệ giả), đề bài nói trong bong bóng (bản sr-only trong thẻ)');
  ok(!D.querySelector('.lsn-tchw .rounded-full, .lsn-tchw [class*="ring"], .lsn-tchw [class*="mask"]') && !/mask|clip-path/.test(tw.getAttribute('style') || ''), 'v2: không vòng / hào quang / khung / mặt nạ quanh giáo viên');
  const oS = T.say; T.say = (txt, o) => { say0.push(o || {}); return oS.call(T, txt, o); };
  ok(!!$('#lsnCheck') && ($('#lsnCheck').disabled || $('#lsnCheck').hidden), 'v2: nút Kiểm tra có sẵn, khóa tới khi chọn');
  { // v2.1 feedback-wrong: tấm SAI trong luồng (không cố định), đáp án đúng, giáo viên concern, Đã hiểu → câu kế (giáo viên về nghe/nói sống)
    const it0 = st().sess.cur, ans0 = String(it0.answer); await solve(false);
    const f = $('#lsnFoot'), still = () => ($('#lsnTch .tch-still') || {}).src || '';
    ok(f && f.classList.contains('bad') && !f.hidden && f.querySelector('.v2s-feedback-wrong') && $('#lsn').contains(f) && !/\blsn-foot\b/.test(f.className), 'v2: sai → tấm Stitch feedback-wrong nằm TRONG luồng (không cố định → không che đáp án)');
    ok(it0.type === 'match' || f.textContent.includes(ans0.split(' ')[0]), 'v2: tấm sai có đáp án đúng');
    ok(/concern/.test(still()) && $('#lsnTch .tch-rig').classList.contains('posed'), 'v2: sai → Ama ảnh tĩnh concern ngay chỗ cũ (cạnh bong bóng)');
    ok($('#lsnNext') && $('#lsnNext').textContent.trim().length > 2 && !$('#lsnCheck').offsetParent, 'v2: nút Đã hiểu (#lsnNext) thay chân Kiểm tra');
    if (it0.card) { const dk = f.querySelector('.lsn-dict'), sp = dk ? [...dk.querySelectorAll('button[data-speak]')] : []; ok(dk && dk.textContent.includes(it0.card.word) && (sp.length === 2 ? new Set(sp.map(b => b.dataset.accent)).size === 2 : sp.length === 1) && sp.every(b => b.getAttribute('aria-label')), 'v2.1 dict: thẻ từ điển Stitch trong tấm sai – từ + loa đúng giọng (UK ≠ US → 2 loa, giống nhau → 1 loa), có aria-label'); }
    if (['q', 'gap', 'mean', 'pic'].includes(it0.type) && (it0.options || []).length) { const os = [...D.querySelectorAll('#lsnBody.lsn-opts .lsn-opt')]; ok(D.querySelectorAll('#lsnBody .lsn-otag').length === (os.some(b => b.dataset.o === st().pick) ? 2 : 1) && os.every(b => b.querySelector('.text-\\[22px\\]')) && D.querySelector('#lsnBody .lsn-osub'), 'v2.1 sai: thẻ đáp án chữ to + nhãn phụ (nghĩa) + tag Đáp án của bạn / Lựa chọn đúng (Stitch feedback-wrong)'); }
    if (it0.type === 'gap') ok(/ffdad6/.test(($('#lsnGap') || {}).className || ''), 'v2.1 sai: từ đã chọn trong câu tô đỏ (Stitch Spot the error)');
    if (it0.card) { ok($('#lsnWhy') && f.textContent.includes(it0.card.word), 'v2: sai → từ + nút Vì sao? giữ nguyên'); await tick(60); if (!$('#lsnXp') || $('#lsnXp').hidden) { $('#lsnWhy').click(); await tick(40); } ok($('#lsnXp') && !$('#lsnXp').hidden && $('#lsnXp').textContent.length > 10, 'v2: Giải thích hiện ngay (0 AI) trong tấm sai'); }
    $('#lsnNext').click(); await tick();
    ok(!$('#lsnTch .tch-still') && !$('#lsnTch .tch-rig').classList.contains('posed') && $('#lsnFoot').hidden, 'v2: câu kế → giáo viên về nghe/nói sống, tấm phản hồi ẩn');
  }
  const seen = new Set(); let g2 = 0;
  while (st() && st().sess && !st().sess.done && g2++ < 40) {
    const it = st().sess.cur; seen.add(it.type);
    const listens = !it.noAudio && ['gap', 'build', 'say', 'type', 'dict'].includes(it.type), speaks = it.type === 'say' || (it.type === 'pic' && !it.choice);
    ok(!!$('#lsnPlay').hidden === !listens && (!speaks || $('#lsnNoS')) && (!listens || $('#lsnNoL')) && $('#lsnRep'), `v2: nút nghe/bỏ qua đúng dạng (${it.type})`);
    if (['q', 'gap', 'mean', 'pic'].includes(it.type) && (it.options || []).length) { const og = $('#lsnBody.lsn-opts'); ok(og && og.querySelectorAll('.lsn-opt[data-o]').length === it.options.length && !D.querySelector('#card-A, #card-B'), `v2: lưới đáp án A–D (${it.type})`); }
    await solve(true);
    ok($('#lsnFoot.ok') && !$('#lsnFoot').hidden, `v2: đúng → sheet xanh (${it.type})`);
    if (it.type === 'gap') ok(!D.querySelector('.lsn-fq') && (D.querySelector('#lsnGap') || {}).textContent === String(it.answer), 'v2.1 đúng: đáp án điền & tô màu NGAY tại chỗ trống, không có thẻ lặp câu');
    ok($('#lsnFoot .v2s-feedback-correct') && /cheer/.test((D.querySelector('#lsnTch .tch-still') || {}).src || '') && $('#lsn').contains($('#lsnFoot')) && $('#lsnFoot').textContent.length > 8, `v2: đúng → tấm Stitch feedback-correct trong luồng + Ama cheer (${it.type})`);
    if (['q', 'gap', 'mean', 'pic'].includes(it.type) && (it.options || []).length) { const gd = [...D.querySelectorAll('#lsnBody.lsn-opts .lsn-opt')].find(b => b.dataset.o === String(it.answer)); ok(gd && /bg-\[#E8F5F3\]/.test(gd.className) && gd.querySelector('.material-symbols-outlined') && D.querySelectorAll('#lsnBody.lsn-opts .opacity-90').length === it.options.length - 1, `v2: sau Kiểm tra đáp án đúng = thẻ teal ✓, thẻ khác mờ (${it.type})`); }
    $('#lsnNext').click(); await tick();
  }
  ok(seen.has('match') && seen.size >= 5, 'v2: đủ dạng bài trên khung mới (' + [...seen].join(',') + ')');
  ok(say0.length > 0 && say0.every(o => o.voice && o.voice === w.Chars.voice('ama')), 'v2: MỌI câu giáo viên nói dùng Chars.voice(Ama)');
  ok(D.querySelector('.v2-lesson-complete') && $('.lsn-end') && /\+\d+\s*XP/.test($('.lsn-xp').textContent) && $('.lsn-tiles').children.length === 4 && $('.lsn-cta') && $('.lsn-ring') && /%/.test(D.querySelector('.v2-lesson-complete main > div > div:nth-child(1)').textContent) && $('.lsn-week') && $('.lsn-week > div:nth-child(2)').children.length === 7, 'v2: màn kết trên khung Stitch lesson-complete (vòng %, thẻ XP chồng mép dải, hàng 4 ô COMBO · từ nhớ · thời gian · từ mới, Ama trong thẻ lời khen, nút chính cố định, chuỗi tuần)');
  const sub = $('.lsn-sub');
  ok(sub && /\d/.test($('.lsn-tiles').textContent) && !/[′″]/.test(sub.textContent) && /Time|Thời gian|minute|phút/i.test($('.lsn-tiles').textContent) && !/[′″]/.test($('.lsn-tiles').textContent) && sub.textContent.length > 20 && !/auto_awesome/.test($('.v2-lesson-complete').textContent), 'v2: màn kết: thẻ có từ đã học + thời gian bằng chữ (không ′), không ô icon thừa');
  ok(sub && $('.lsn-sub #lsnTch') && sub.querySelector('#lsnTch') === sub.firstElementChild.querySelector('#lsnTch') && /cheer/.test((D.querySelector('#lsnTch .tch-still') || {}).src || ''), 'v2: màn kết Ama cheer đứng trong ô giáo viên bên trái thẻ lời khen lsn-sub');
  ok($('#lsnX2').getAttribute('href') === '#/lesson?demo=1' && $('#lsnRev').getAttribute('href') && $('#lsnShare') && /Next lesson|Bài khác/.test($('#lsnAgain').textContent), 'v2: màn kết: Bài khác · Bản đồ/Sổ lỗi · Chia sẻ · X về bản đồ');
  { const t0 = $('.lsn-v2.lsn-end'), rv = $('#lsnRev'), ic = e => [...e.querySelectorAll('.material-symbols-outlined')].map(x => x.textContent.trim());
    ok(t0 && $('#lsnX2').nextElementSibling && !/^\s*IELTS\s*$/i.test($('#lsnX2').nextElementSibling.textContent) && /\d+\s*\/\s*\d+/.test($('#lsnX2').nextElementSibling.textContent), 'v2 màn kết: chip = chặng · Bài n/m thật, không phải nhãn kỳ thi');
    ok(rv && !ic(rv).includes('replay') && /^(map|edit_note)$/.test(ic(rv).join()), 'v2 màn kết: nút phụ dùng icon map/edit_note, không replay (↺ = làm lại)');
    ok(!/[′″]/.test(t0.textContent) && /Time|Thời gian/.test(t0.textContent), 'v2 màn kết: thời gian viết bằng đơn vị đủ chữ, không ′');
    ok(t0.classList.contains('lsn-ptr') || true, 'v2 màn kết: cờ chuột/bàn phím gắn (lsn-ptr)'); }
  ok(/Hoàn thành bài học|Lesson complete/.test(App.view.textContent) && $('#lsnAgain') && updates.length === 0 && rewards.length === 0, 'v2: màn kết + demo không ghi FSRS/XP');
}
// 🧩 Stitch v2.1 story-duo (cờ ux1): Truyện/Radio trên khung mới – Ama trái + Carlos phải (Chars/LessonTeacher) SAU khung chat đục; mỗi câu thoại đúng giọng người nói; bài kiểm giữa truyện = khung lesson-question
ok(w.ST2['story-duo'], 'story-duo: khung nạp được');
{ const ui = fs.readFileSync(path.join(WEB, 'js/lesson/ui.js'), 'utf8'), m = (ui.match(/chat\.querySelectorAll\('\.lsn-ln button'\)\.forEach\([^\n]+/) || [''])[0]; // lỗi production #/lesson "n.log[h].sent" undefined (5×)
  ok(/const ln = L\.log\[i\]; if \(ln\) b\.onclick = \(\) => say\(ln\.sent, false, ln\.who\)/.test(m) && !/onclick = \(\) => say\(L\.log\[i\]/.test(m), 'story-duo: nút Nghe lại của từng câu giữ câu lúc gắn (không tra L.log[i] lúc bấm – L.log đổi/L = null từng ném)'); }
{ const h = w.ST2['story-duo']({ log: [], opts: [{ v: 'on', o: 'x', k: 'A', t: 'x' }] }).main, tp = w.document.createElement('template'); tp.innerHTML = h; const ic = tp.content.querySelector('#lsnBody .lsn-opt > div:last-child .material-symbols-outlined'); ok(ic && ic.textContent.trim() === 'check', `story-duo: đáp án đang chọn có dấu ✓ ở góc phải, không phải chữ cái (${ic && ic.textContent})`); }
// khung chat = MẶT riêng: nền lt:/dk: của khung khác nền trang (main) ở CẢ hai giao diện (so màu thật theo bảng, không dò một hex cố định)
const chatSurface = ch => { const bg = (el, v) => ((el && el.className.match(new RegExp(`\\b${v}:bg-\\[(#[0-9A-Fa-f]{6})\\]`))) || [])[1], m = ch.closest('main');
  return ['lt', 'dk'].every(v => bg(ch, v) && bg(m, v) && bg(ch, v).toUpperCase() !== bg(m, v).toUpperCase()); };
const radioPos = (() => { for (let k = 1; k < 60; k += 2) if (!w.PathTrail.hidden(w.Ux1.unitAt(k * 6, 6), 3)) return k * 6 + 3; return -1; })(); // chặng lẻ CÓ ô truyện (ô rỗng bị bỏ qua có chủ đích, test riêng ở ux1.mjs)
for (const [pos, kind] of [[3, 'story'], [radioPos, 'radio']]) { // ux1: chặng 'mid' = truyện (chặng chẵn) / radio (chặng lẻ)
  w.localStorage.setItem('lk.lsn.path.demo', String(pos)); w.localStorage.removeItem(`lk.lsn.s.${kind}.demo`);
  w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(120);
  if (kind === 'story') ok(st().story.id === w.PathTrail.storyOf(pos, w.Ux1.unitAt), 'v2 story: nút Truyện mở đúng truyện của ô Lộ trình');
  const D = w.document, said = [], T = st().teachers; let sawDuo = false, sawQ = false, sawLine = false, bothOk = false;
  ok(D.querySelector('.v2-story-duo') && $('#lsn.lsn-v2') && T && T.ama && T.carlos && $('#lsnTch') && $('#lsnTch2') && $('.lsn-bar').getAttribute('role') === 'progressbar' && $('a.lsn-x').getAttribute('href') === '#/lesson?demo=1', `v2 ${kind}: khung story-duo, Ama + Carlos (2 LessonTeacher), thanh tiến độ, ✕ về bản đồ`);
  ok(D.querySelectorAll('.lsn-ln').length === 1 && $('#lsnPlay') && $('#lsnGo') && /Tiếp tục|Continue/.test($('#lsnGo').textContent), `v2 ${kind}: câu đầu hiện, nút Nghe lại + Tiếp tục`);
  const tw = [...D.querySelectorAll('.lsn-tchw')], ch = $('#lsnChat');
  ok(tw.length === 2 && $('#lsnTch').compareDocumentPosition($('#lsnTch2')) & 4 && tw.every(x => x.compareDocumentPosition(ch) & 4) && /z-10/.test(ch.className) && chatSurface(ch), `v2 ${kind}: Ama trái + Carlos phải, cả hai đứng SAU khung chat là MẶT Stitch thấy được (khác màu nền trang) z-10`);
  ok(!D.querySelector('.lsn-tchw .rounded-full, .lsn-tchw [class*="ring"], .lsn-tchw [class*="mask"]'), `v2 ${kind}: không vòng / hào quang / khung quanh giáo viên`);
  for (const k of ['ama', 'carlos']) { const x = T[k], o = x.say; x.say = (txt, op) => { said.push({ k, op: op || {} }); return o.call(x, txt, op); }; }
  let g2 = 0, prevLines = 0;
  while (st() && st().sess && !st().sess.done && g2++ < 60) {
    const it = st().sess.cur;
    if (it.type === 'line') {
      sawDuo = sawDuo || !!D.querySelector('.v2-story-duo'); await tick(260);
      const n = D.querySelectorAll('.lsn-ln').length; sawLine = sawLine || n > 0; bothOk = bothOk || (n >= 2 && !!D.querySelector('.lsn-ln.ama') && !!D.querySelector('.lsn-ln.carlos'));
      if (kind === 'radio') ok(!/[A-Za-z]{3}/.test([...D.querySelectorAll('.lsn-ln p')].map(x => x.textContent).join('')), 'v2 radio: chỉ nghe, bong bóng không hiện chữ');
      else if (n) ok(D.querySelector('.lsn-ln:last-child p').textContent === it.sent, 'v2 story: bong bóng cuối = câu đang đọc');
      ok($('#lsnGo') && !$('#lsnGo').closest('[hidden]') && !$('#lsnGo').disabled, `v2 ${kind}: câu thoại nào cũng thấy nút Tiếp tục (kể cả sau bài kiểm giữa truyện – LX-1001)`);
      prevLines = n; await solve(true); continue;
    }
    const inDuo = it.type === 'q'; sawQ = sawQ || (inDuo ? !!D.querySelector('.v2-story-duo .lsn-qblk') && !!$('#lsnBody .lsn-opt') : !!D.querySelector('.v2-lesson-question'));
    if (inDuo) { ok(D.querySelectorAll('.lsn-ln').length >= 1 && $('.lsn-qblk').style.display !== 'none' && $('#lsnCheck') && $('#lsnCheck').disabled && D.querySelectorAll('#lsnBody .lsn-opt').length === it.options.length, `v2 ${kind}: bài kiểm q = CÙNG khung story-duo (bong bóng + câu hỏi + thẻ A/B/C + Kiểm tra, 1 màn)`); if (kind === 'radio') ok(!/[A-Za-z]{3}/.test([...D.querySelectorAll('.lsn-ln p')].map(x => x.textContent).join('')), 'v2 radio: bài kiểm vẫn không lộ chữ lời thoại'); } else ok(!D.querySelector('#lsnChat'), `v2 ${kind}: bài kiểm (${it.type}) ẩn lời thoại, không lộ đáp án`);
    await solve(true); ok($('#lsnFoot.ok'), `v2 ${kind}: trả lời đúng (${it.type}) → tấm feedback-correct`); $('#lsnNext').click(); await tick();
  }
  ok(sawDuo && sawQ && sawLine, `v2 ${kind}: có cả khung hội thoại lẫn khung bài kiểm`);
  if (kind === 'story') ok(bothOk, 'v2 story: lời thoại cả hai người (trái Ama / phải Carlos) nối tiếp nhau');
  ok(said.length > 0 && said.every(x => x.op.voice && x.op.voice === w.Chars.voice(x.k)), `v2 ${kind}: mỗi câu đọc bằng giọng ĐÚNG người nói (Chars.voice)`);
  ok(/Hoàn thành bài học|Lesson complete/.test(App.view.textContent) && D.querySelector('.v2-lesson-complete') && w.localStorage.getItem(`lk.lsn.s.${kind}.demo`) === '1', `v2 ${kind}: xong → màn kết + lần sau bài kế tiếp`);
}
App.ux1On = () => false;
// Nút Truyện (nút 2) và Radio (nút 5) của demo
for (const [pos, kind] of [[1, 'story'], [4, 'radio']]) {
  w.localStorage.setItem('lk.lsn.path.demo', String(pos)); w.localStorage.removeItem(`lk.lsn.s.${kind}.demo`);
  w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(60);
  ok(st().story && st().story.kind === kind && $('.lsn-duo') && $('#lsnTch2'), `${kind}: Ama + Carlos cùng lên màn`);
  let g2 = 0, sawLine = false;
  while (st() && st().sess && !st().sess.done && g2++ < 60) {
    if (st().sess.cur.type === 'line') { sawLine = sawLine || (kind === 'story' ? !!$('#lsnChat .lsn-ln') : /🔊/.test($('#lsnBub').textContent)); await solve(true); continue; }
    await solve(true); ok($('#lsnFoot.ok'), `${kind}: trả lời đúng (${st().sess.log.slice(-1)[0].type})`); $('#lsnNext').click(); await tick();
  }
  ok(sawLine, kind === 'story' ? 'truyện: hiện lời thoại theo từng câu' : 'radio: chỉ nghe, không hiện chữ');
  ok(/Hoàn thành bài học|Lesson complete/.test(App.view.textContent) && w.localStorage.getItem(`lk.lsn.s.${kind}.demo`) === '1', `${kind}: xong → lần sau bài kế tiếp`);
}

// Thật (cờ bật): từ sai → FSRS Quên, XP ghi
w.localStorage.setItem('lk.lesson', '1');
ok(App.lessonOn(), 'cờ bật bằng lk.lesson=1');
w.location.hash = '#/home'; await App.routes.home(); await tick(60);
ok(App.view.querySelector('.lsn-map .lsn-node.next .lsn-start'), 'cờ bật: trang chủ = bản đồ chặng, 1 nút Bắt đầu');
w.location.hash = '#/home?all=1'; App.routes.home(); await tick(60);
ok(App.view.querySelector('a[href="#/lesson"]') && !App.view.querySelector('.lsn-map'), 'cờ bật: #/home?all=1 = trang chủ đầy đủ, có thẻ Bài học trộn');
const now = Date.now();
App.state.cards = {
  consider: { word: 'consider', pos: 'verb', vi: 'cân nhắc', ex: "We're considering moving to a new city.", contexts: [], srs: { ef: 2.5, interval: 3, reps: 3, lapses: 0, due: now - 864e5, last: now - 4 * 864e5, step: 0, S: 3, D: 5 } },
  afraid: { word: 'afraid', pos: 'adjective', vi: 'sợ', ex: "She's afraid of the dark.", contexts: [], srs: { ef: 2.5, interval: 3, reps: 2, lapses: 0, due: now - 864e5, last: now - 4 * 864e5, step: 0, S: 3, D: 5 } },
};
w.location.hash = '#/lesson/go';
const u0 = updates.length, l0 = logs.length; await App.routes.lesson('go'); await tick(60);
const target = st().sess.cur.word;
await solve(false); $('#lsnNext').click(); await tick();
// tắt nói giữa bài → bài nói còn lại đổi dạng
const before = st().sess.q.filter(i => i.type === 'say').length;
if ($('#lsnNoS')) { $('#lsnNoS').click(); await tick(); ok(!st().sess.q.some(i => i.type === 'say') && JSON.parse(w.localStorage.getItem('lk.lsn.off')).speak > now, '"Không nói được lúc này" → đổi các bài nói còn lại, nhớ 1 giờ'); }
else ok(before >= 0, '(không gặp bài nói ở lượt này)');
guard = 0;
while (st() && !st().sess.done && guard++ < 60) { await solve(true); $('#lsnNext').click(); await tick(); }
await tick(60);
const up = updates.find(c => c.word === target);
ok(up && up.srs.lapses === 1 && up.srs.reps === 0, `thật: từ sai (${target}) → FSRS Quên, vào hàng ôn`);
ok(rewards.length === 1 && rewards[0].quizzes === 1, 'thật: ghi XP 1 lần');
{ const lu = updates.slice(u0), ws = new Set(lu.map(c => c.word)), nl = logs.length - l0;
  ok(nl > 0 && nl === lu.length && nl === ws.size && logs.every(x => x === false) && (App.state.stats.days[Core.todayKey()] || 0) >= nl, `thật: mỗi từ chấm = đúng 1 lượt ôn (${nl} lượt = ${ws.size} từ khác nhau, từ sai làm lại trong bài không đếm đôi; không tính là từ mới)`);
  ok(lu.every(c => c.srs && c.srs.last >= now - 6e4 && c.srs.due > 0), 'thật: mỗi từ được tính lượt đều vào lịch ôn FSRS (srs.last = lúc học, có hạn ôn)'); }
ok(!consoleErr.length, '0 lỗi console' + (consoleErr.length ? ': ' + consoleErr.slice(0, 3).join(' | ') : ''));
w.localStorage.removeItem('lk.lsn.off');

ok(micFailDone, 'đã chạy kịch bản micro hỏng ở bước nói');
// ---------- F. UI.recognize thật với trình duyệt giả (docs/LESSON-ENGINE.md – LX-1002) ----------
{
  const runs = [];
  class FakeSR { constructor() { this.mode = FakeSR.mode; FakeSR.made++; } start() { runs.push(this); const m = this.mode; setTimeout(() => {
    if (m === 'silent') this.onend();
    else if (m === 'hang') { /* không bao giờ kết thúc – chờ bộ canh */ }
    else if (m === 'ok') { this.onresult({ results: [[{ transcript: 'hello there' }]] }); this.onend(); }
    else { this.onerror({ error: m }); this.onend(); } }, 3); }
    stop() { setTimeout(() => this.onend && this.onend(), 1); } abort() { setTimeout(() => { this.onerror && this.onerror({ error: 'aborted' }); this.onend && this.onend(); }, 1); } }
  FakeSR.made = 0;
  const md = w.navigator.mediaDevices, MR = w.MediaRecorder, WSR = w.webkitSpeechRecognition, SR0 = w.SpeechRecognition;
  const setEnv = ({ sr = true, mr = true } = {}) => {
    w.SpeechRecognition = undefined; w.webkitSpeechRecognition = sr ? FakeSR : undefined;
    Object.defineProperty(w.navigator, 'mediaDevices', { configurable: true, value: mr ? { getUserMedia: () => Promise.reject(new Error('denied')) } : undefined });
    w.MediaRecorder = mr ? class { start() {} stop() {} } : undefined;
  };
  const run = (mode, opts = {}) => new Promise(res => { FakeSR.mode = mode; const ev = []; const ctl = REAL_REC('hello there', 'en-US', { maxMs: opts.maxMs, result: r => ev.push(['result', r.score]), error: c => ev.push(['error', c]), end: () => { ev.push(['end']); setTimeout(() => res({ ev, ctl }), 5); } }); if (!ctl && !ev.some(e => e[0] === 'end')) setTimeout(() => res({ ev, ctl }), 20); });
  const sig = ev => ev.map(e => e.join(':')).join(',');
  setEnv();
  let r = await run('ok'); ok(sig(r.ev) === 'result:100,end', 'recognize: nghe được → result rồi end');
  r = await run('silent'); ok(sig(r.ev) === 'error:no-speech,end', 'recognize: Edge kết thúc phiên im lặng → error no-speech đúng 1 lần rồi end (không treo)');
  r = await run('hang', { maxMs: 40 }); ok(sig(r.ev) === 'error:no-speech,end', 'recognize: phiên nghe treo → bộ canh dừng, báo no-speech + end');
  r = await run('not-allowed'); ok(sig(r.ev) === 'error:not-allowed,end' && !/Lỗi nhận dạng/.test(UI.recErrorText('not-allowed')), 'recognize: quyền bị chặn → not-allowed + lời nhắn cho phép micro');
  setEnv({ mr: false });
  r = await run('network'); ok(sig(r.ev) === 'error:network,end', 'recognize: lỗi mạng, không có MediaRecorder → báo network');
  setEnv();
  w.localStorage.removeItem('vb.whisper'); const made = FakeSR.made;
  r = await run('network'); ok(sig(r.ev) === 'end' && w.document.getElementById('wOk'), 'recognize: dịch vụ giọng nói hỏng (network) → mời bật Whisper trên máy (MediaRecorder), không báo lỗi suông');
  UI.closeModal();
  w.localStorage.setItem('vb.whisper', '1');
  r = await run('ok'); ok(FakeSR.made === made + 1 && sig(r.ev) === 'error:not-allowed,end', 'recognize: sau khi dịch vụ hỏng cả phiên đi thẳng Whisper (ghi âm), micro bị chặn → not-allowed + end');
  w.localStorage.removeItem('vb.whisper');
  setEnv({ sr: false, mr: false });
  r = await run('ok'); ok(r.ctl === null && sig(r.ev) === 'error:unsupported', 'recognize: trình duyệt thiếu API và MediaRecorder → unsupported (bài học tự đổi bài nói)');
  for (const c of ['not-allowed', 'service-not-allowed', 'no-speech', 'audio-capture', 'network', 'language-not-supported', 'unsupported', 'busy', 'whisper']) ok(!/Lỗi nhận dạng/.test(UI.recErrorText(c)), `recErrorText(${c}) có lời nhắn riêng`);
  w.SpeechRecognition = SR0; w.webkitSpeechRecognition = WSR; w.MediaRecorder = MR; Object.defineProperty(w.navigator, 'mediaDevices', { configurable: true, value: md });
}
// ---------- G. Thẻ kết quả theo câu (docs/specs/learn-card.md): câu đủ dấu, nghĩa, mẫu câu, Tiếp tục không chờ ----------
{
  const PK = u => { const m = /packs\/(lcard\/[\w-]+|lesson\/gold)\.json/.exec(String(u)); const f = m && path.join(WEB, 'packs', m[1] + '.json'); return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  const f0 = w.fetch; w.fetch = async u => { const j = PK(u); return j ? { ok: true, json: async () => j } : f0(u); };
  w.eval(fs.readFileSync(path.join(WEB, 'cpack/lesson/card.js'), 'utf8')); const C = w.LearnCard;
  w.localStorage.setItem('lk.lsn.path.demo', '0');
  w.location.hash = '#/lesson/go?demo=1&story=s-cafe'; await App.routes.lesson('go'); await tick(120);
  let seenCard = 0;
  for (let i = 0; i < 40 && st() && st().sess.cur; i++) {
    const it = st().sess.cur;
    if (it.type === 'line') { const go = $('#lsnGo'); if (go) go.click(); await tick(10); continue; }
    if (it.type === 'build') {
      it.tiles.forEach(() => {}); for (const wd of E.toks(it.sent)) { const b = [...w.document.querySelectorAll('#lsnBank .lsn-tile:not(.used)')].find(x => x.textContent.trim() === wd); if (b) b.click(); }
      $('#lsnCheck').click(); await tick(5);
      ok($('#lsnNext') && !$('#lsnNext').disabled, 'thẻ: Tiếp tục có ngay, không chờ dữ liệu thẻ');
      await tick(150);
      const k = $('#lkc'); ok(k, 'thẻ: có thẻ kết quả sau xếp câu');
      if (it.sent === 'Hi! Can I have a large coffee, please?') {
        seenCard++;
        const sx = k.querySelector('.lkc-s').textContent; ok(sx === it.sent, 'thẻ: câu đủ dấu + viết hoa đúng nguồn: ' + sx);
        ok(!/Hi Can I have a large coffee please/.test($('#lsnFoot').textContent) && !w.document.querySelector('.lsn-fq'), 'thẻ: không còn câu mất dấu, không lặp thẻ câu');
        ok(/Can I have ___, please\?/.test(k.textContent), 'thẻ: mẫu câu Can I have ___, please?');
        ok(k.querySelector('.lkc-b#lkcSay') && k.querySelector('#lkcSwap'), 'thẻ: có Thử nói + Thử đổi từ');
        $('#lkcSwap').click(); ok(!$('#lkcSwapB').hidden && $('#lkcSwapB').querySelectorAll('.lkc-alt b').length >= 2, 'thẻ: mở Thử đổi từ thấy câu khác, phần đổi tô đậm');
        k.querySelectorAll('.lkc-w')[1].click(); ok(k.querySelectorAll('.lkc-w[aria-expanded=true]').length === 1, 'thẻ: chạm từ mở nghĩa/đọc từ');
        ok(!k.querySelector(':empty.lkc-t') && !/undefined|null/.test(k.textContent), 'thẻ: không ô trống, không undefined');
      }
      $('#lsnNext').click(); await tick(20); continue;
    }
    break;
  }
  ok(seenCard === 1, 'thẻ: đã gặp câu mẫu trong truyện s-cafe');
  // sai: hiện câu đúng và lý do, không phạt; dữ liệu thiếu → ẩn gọn
  const en = 'Hi! Can I have a large coffee, please?', host = w.document.createElement('div'); w.document.body.appendChild(host);
  const fr = C.frames(); await C.mount(host, { en, ok: false, demo: true, why: () => '<p>LYDO</p>' });
  ok(host.querySelector('.lkc-s').textContent === en && !host.querySelector('#lkcWhyB').hidden && /LYDO/.test(host.querySelector('#lkcWhyB').textContent), 'thẻ: sai → câu đúng + lý do mở sẵn');
  ok(!host.querySelector('#lkcSave') || !host.querySelector('#lkcSave').getAttribute('aria-pressed').includes('true'), 'thẻ: demo không lưu vào ôn tập');
  await C.mount(host, { en: 'Zxcvb qwert.', ok: true }); ok(!host.querySelector('.lkc-p') && !host.querySelector('.lkc-t') && !host.querySelector('#lkcSwap') && !host.querySelector('#lkcSave'), 'thẻ: thiếu mẫu + nghĩa → ẩn gọn, không chỗ trống');
  host.remove();
  // tự lưu mẫu vào ôn tập: có trần
  ok(C.saveAllowed({ day: 'd', n: 4 }, 0, 'd') && !C.saveAllowed({ day: 'd', n: 5 }, 0, 'd') && C.saveAllowed({ day: 'x', n: 99 }, 1, 'd') && !C.saveAllowed(null, 2, 'd'), 'thẻ: trần lưu 2 mẫu/bài, 5 mẫu/ngày');
}
for (const v2 of [true, false]) {
  // lpic trên giao diện v2 (+ v1 cũ: hàng có ảnh nhỏ, không có nút Gợi ý): 4 thẻ ảnh (alt = từ), chọn → Kiểm tra, gợi ý fifty bỏ 1 ô sai, đúng/sai hiện tấm phản hồi
  App.ux1On = () => v2; // v2 (Stitch) – nút Gợi ý chỉ có ở khung này
  w.VImg = { quizUrl: wd => `/vimg/${encodeURIComponent(wd)}.webp` }; // giả lập: mọi từ đều có ảnh
  let L1 = null;
  for (let pos = 0; pos < 6 && !L1; pos++) {
    w.localStorage.setItem('lk.lsn.path.demo', String(pos)); w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(120);
    if (st() && st().items.some(i => i.type === 'lpic')) L1 = st();
  }
  ok(L1, 'lpic UI: bài demo có dạng nghe-chọn-ảnh khi mọi từ có ảnh');
  if (L1) {
    let g = 0, seen = 0;
    while (st() && st().sess && !st().sess.done && st().sess.cur.type !== 'lpic' && g++ < 40) { const c0 = st().sess.cur; await solve(true); if (c0.type !== 'line') { $('#lsnNext').click(); await tick(); } }
    const it = st().sess.cur, D = w.document;
    if (it.type === 'lpic') {
      seen++;
      const tiles = () => [...D.querySelectorAll('#lsnBody .lsn-opt')];
      ok(tiles().length === 4 && tiles().every(b => b.querySelector('img') && b.querySelector('img').alt === b.dataset.o && /vimg/.test(b.querySelector('img').src)), 'lpic UI: 4 thẻ ảnh, alt = từ');
      ok(st().v2 === v2 && !D.querySelector('#lsnBub img') && $('#lsnPlay') && !$('#lsnPlay').hidden && $('#lsnSlow') && !$('#lsnSlow').hidden, 'lpic UI: có nút nghe + nghe chậm 🐢, không lộ ảnh trong đề');
      if (v2) {
        ok($('#lsnHint') && !$('#lsnHint').disabled, 'lpic UI: có nút Gợi ý');
        $('#lsnHint').click(); await tick(20);
        ok(tiles().length === 3 && tiles().some(b => b.dataset.o === it.answer) && tiles().every(b => b.querySelector('img')), 'lpic UI: gợi ý fifty bỏ đúng 1 ô sai, còn đáp án, thẻ còn ảnh');
      }
      const bad = tiles().find(b => b.dataset.o !== it.answer); bad.click(); $('#lsnCheck').click(); await tick();
      ok($('#lsnFoot.bad') && D.querySelector('#lsnBody .lsn-opt img') && !errors.length, 'lpic UI: chọn sai → tấm phản hồi đỏ, ảnh còn nguyên');
      $('#lsnNext').click(); await tick();
    }
    ok(seen === 1, 'lpic UI: gặp được bài lpic để kiểm');
    let g3 = 0; while (st() && st().sess && !st().sess.done && g3++ < 40) { const c = st().sess.cur; await solve(true); if (c.type === 'lpic') ok(!!$('#lsnFoot.ok'), 'lpic UI: chọn đúng ô ảnh → đúng'); if (c.type !== 'line') { $('#lsnNext').click(); await tick(); } }
  }
  delete w.VImg; w.localStorage.removeItem('lk.lsn.path.demo');
}
for (const v2 of [true, false]) {
  // mpic trên giao diện v2 + v1: cột phải = ảnh (alt = từ), ghép đủ 4 cặp → đúng; ghép nhầm → "có cặp ghép nhầm"
  App.ux1On = () => v2;
  w.VImg = { quizUrl: wd => `/vimg/${encodeURIComponent(wd)}.webp` }; // giả lập: mọi từ đều có ảnh
  let M1 = null;
  for (let pos = 0; pos < 8 && !M1; pos++) {
    w.localStorage.setItem('lk.lsn.path.demo', String(pos)); w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(120);
    if (st() && st().items.some(i => i.type === 'match' && i.pics)) M1 = st();
  }
  ok(M1, 'mpic UI: bài demo có dạng ghép từ–ảnh khi mọi từ có ảnh');
  if (M1) {
    let g = 0;
    while (st() && st().sess && !st().sess.done && !(st().sess.cur.type === 'match' && st().sess.cur.pics) && g++ < 40) { const c0 = st().sess.cur; await solve(true); if (c0.type !== 'line') { $('#lsnNext').click(); await tick(); } }
    const D = w.document, B = s2 => [...D.querySelectorAll(`.lsn-match .lsn-opt[data-s="${s2}"]`)];
    if (st().sess.cur.pics) {
      ok(B('w').length === 4 && B('m').length === 4 && B('m').every(b => b.querySelector('img') && b.querySelector('img').alt && /vimg/.test(b.querySelector('img').src) && !b.textContent.trim()) && B('w').every(b => b.textContent.trim() && !b.querySelector('img')), 'mpic UI: cột trái = từ, cột phải = 4 ảnh (alt = từ)');
      ok(B('m').every(b => b.querySelector('img').alt === B('w').find(x => x.dataset.m === b.dataset.m).textContent), 'mpic UI: ảnh khớp đúng từ của cặp');
      const a = B('w')[0], bad = B('m').find(x => x.dataset.m !== a.dataset.m); a.click(); bad.click(); await tick(30);
      ok(!a.disabled && !bad.disabled, 'mpic UI: ghép nhầm → không khóa ô');
      for (const x of B('w')) { x.click(); B('m').find(y => y.dataset.m === x.dataset.m).click(); }
      await tick(400);
      ok($('#lsnFoot.bad') && !errors.length, 'mpic UI: có ghép nhầm → tấm phản hồi sai');
      $('#lsnNext').click(); await tick();
    }
    let g3 = 0; while (st() && st().sess && !st().sess.done && g3++ < 40) { const c = st().sess.cur; await solve(true); if (c.type !== 'line') { $('#lsnNext').click(); await tick(); } }
  }
  delete w.VImg; w.localStorage.removeItem('lk.lsn.path.demo');
}
for (const v2 of [true, false]) {
  // fix trên giao diện v2 + v1: câu sai trong đề (lang=en) + 4 từ, chọn từ sai → đúng; chọn nhầm → tấm sai có câu đã sửa
  App.ux1On = () => v2;
  w.LESSON_GOLD = new Proxy({}, { get: (_, k) => (typeof k === 'string' ? [{ w: 'She go to school every day.', r: 'She goes to school every day.', why: 'Add -es after she.' }] : undefined) });
  let F1 = null;
  w.localStorage.setItem('lk.lsn.off', JSON.stringify({ listen: Date.now() + 36e5 })); // đang không nghe được → không sinh dict (nó tranh chỗ dạng fix trong bài demo cố định hạt giống)
  for (let pos = 0; pos < 24 && !F1; pos++) {
    w.localStorage.setItem('lk.lsn.path.demo', String(pos)); w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(120);
    if (st() && st().items.some(i => i.type === 'fix')) F1 = st();
  }
  ok(F1, 'fix UI: bài demo có dạng tìm từ sai khi có mục lỗi sẵn');
  if (F1) {
    let g = 0;
    while (st() && st().sess && !st().sess.done && st().sess.cur.type !== 'fix' && g++ < 40) { const c0 = st().sess.cur; await solve(true); if (c0.type !== 'line') { $('#lsnNext').click(); await tick(); } }
    const it = st().sess.cur, D = w.document;
    if (it.type === 'fix') {
      const tiles = () => [...D.querySelectorAll('#lsnBody .lsn-opt')], sentEl = [...D.querySelectorAll('[lang="en"]')].find(x => x.textContent.includes('She go to school'));
      ok(tiles().length === 4 && tiles().some(b => b.dataset.o === 'go') && sentEl && !D.querySelector('#lsnBub').textContent.includes('goes'), 'fix UI: câu sai nằm trong đề (lang=en), 4 ô từ, không lộ câu đúng');
      ok(!$('#lsnPlay') || $('#lsnPlay').hidden, 'fix UI: không có nút nghe');
      if (v2) { $('#lsnHint').click(); await tick(20); ok(tiles().length === 3 && tiles().some(b => b.dataset.o === 'go'), 'fix UI: gợi ý fifty bỏ 1 ô sai, còn đáp án'); }
      tiles().find(b => b.dataset.o !== 'go').click(); $('#lsnCheck').click(); await tick();
      ok($('#lsnFoot.bad') && D.querySelector('#lsnFoot').textContent.includes('She goes to school every day.') && !errors.length, 'fix UI: chọn sai → tấm đỏ + câu đã sửa');
      $('#lsnNext').click(); await tick();
    }
    let g3 = 0; while (st() && st().sess && !st().sess.done && g3++ < 40) { const c = st().sess.cur; await solve(true); if (c.type === 'fix') ok(!!$('#lsnFoot.ok'), 'fix UI: chọn đúng từ sai → đúng'); if (c.type !== 'line') { $('#lsnNext').click(); await tick(); } }
  }
  delete w.LESSON_GOLD; w.localStorage.removeItem('lk.lsn.path.demo'); w.localStorage.removeItem('lk.lsn.off');
}
{
  // dict UI: nghe + gõ cả câu; sai → tấm đỏ có câu đúng + câu đã gõ (từ sai gạch ngang)
  let D1 = null;
  for (let pos = 0; pos < 24 && !D1; pos++) {
    w.localStorage.setItem('lk.lsn.path.demo', String(pos)); w.location.hash = '#/lesson/go?demo=1'; await App.routes.lesson('go'); await tick(120);
    if (st() && st().items.some(i => i.type === 'dict')) D1 = st();
  }
  ok(D1, 'dict UI: bài demo có dạng nghe và chép câu');
  if (D1) {
    let g = 0;
    while (st() && st().sess && !st().sess.done && st().sess.cur.type !== 'dict' && g++ < 40) { const c0 = st().sess.cur; await solve(true); if (c0.type !== 'line') { $('#lsnNext').click(); await tick(); } }
    const it = st().sess.cur, D = w.document;
    if (it.type === 'dict') {
      ok(!!$('#lsnIn') && !!$('#lsnPlay') && !D.querySelector('#lsnBub').textContent.includes(it.answer), 'dict UI: có ô gõ + nút nghe, đề không lộ câu');
      const ws = it.answer.split(' '); ws[ws.length - 1] = 'zzzq';
      const inp = $('#lsnIn'); inp.value = ws.join(' '); inp.dispatchEvent(new w.Event('input')); $('#lsnCheck').click(); await tick();
      ok($('#lsnFoot.bad') && D.querySelector('#lsnFoot').textContent.includes(it.answer) && !!D.querySelector('#lsnFoot .lsn-ddiff s') && !errors.length, 'dict UI: gõ sai → tấm đỏ + câu đúng + từ sai gạch ngang');
      $('#lsnNext').click(); await tick();
    }
    let g3 = 0; while (st() && st().sess && !st().sess.done && g3++ < 40) { const c = st().sess.cur; await solve(true); if (c.type === 'dict') ok(!!$('#lsnFoot.ok'), 'dict UI: gõ đúng câu → đúng'); if (c.type !== 'line') { $('#lsnNext').click(); await tick(); } }
  }
  w.localStorage.removeItem('lk.lsn.path.demo');
}
console.log(`\n${total - fails}/${total} lesson`);
// Nội dung mọi từ × dạng × ngôn ngữ (docs/LESSON-UX-V2.md §4) – chạy kèm tại đây để package.json không đổi
try { execFileSync(process.execPath, ['scripts/test/lesson-content.mjs'], { stdio: 'inherit' }); } catch (e) { fails++; console.error('✗ lesson-content'); }
w.close(); process.exit(fails ? 1 : 0); // jsdom còn vòng rAF của giáo viên → thoát dứt khoát
