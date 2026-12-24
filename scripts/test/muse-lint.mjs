// Test luật chung dữ liệu chữ Muse (scripts/content-qa/muse-lint.mjs) bằng KIỂM ĐỘT BIẾN: mẫu tốt phải sạch, mỗi kiểu dữ liệu xấu
// (từng lọt 3 cổng muse-*-data, đo 21/12) phải bị bắt đúng lý do; trần baseline chỉ giảm. Thuần hàm, không đọc mạng.
import assert from 'node:assert/strict';
import { mcq, mcqSet, passage, dialogue, dialogueSet, stale, readBase } from '../content-qa/muse-lint.mjs';

const has = (errs, re, m) => assert.ok(errs.some(e => re.test(e)), `${m} – nhận: ${errs.join(' ¦ ') || '(không lỗi)'}`);
const Q = i => ({ q: `What does the writer say about topic number ${i + 1}?`, answer: i % 4, options: ['It grows fast in spring', 'It needs a lot of water', 'It is easy to look after', 'It costs too much money'].map((o, j) => `${o} ${i}${j}`),
  explain: { correct: `Bài đọc nói rõ ý này ở đoạn ${i + 1}, nên đây là đáp án đúng.`, distractors: [0, 1, 2].map(j => `Phương án sai ${j + 1} của câu ${i + 1}: bài không hề nhắc tới chi tiết này.`) } });
const set = f => Array.from({ length: 40 }, (_, i) => { const q = Q(i); f && f(q, i); return q; });
const all = S => S.flatMap((q, i) => mcq(`q${i + 1}`, q));
assert.deepEqual([...all(set()), ...mcqSet('f', set())], [], 'đối chứng: 40 câu tốt phải sạch');

// 1) từng câu
const other = (q, v) => { q.options[(q.answer + 1) % 4] = v; };
for (const [name, f, re] of [
  ['đáp án là chuỗi "1"', q => { q.answer = String(q.answer); }, /số nguyên/], ['đáp án 1.5', q => { q.answer = 1.5; }, /số nguyên/], ['đáp án vượt số phương án', q => { q.answer = 4; }, /số nguyên/],
  ['phương án rỗng', q => other(q, ''), /rỗng/], ['phương án chỉ có dấu', q => other(q, '…'), /rỗng/], ['phương án không phải chuỗi', q => other(q, 7), /rỗng/],
  ['phương án chỉ khác dấu chấm', q => other(q, q.options[q.answer] + '.'), /hoa-thường/], ['phương án chỉ khác hoa-thường', q => other(q, q.options[q.answer].toUpperCase()), /hoa-thường/],
  ['all of the above', q => other(q, 'All of the above'), /of the above/], ['câu hỏi cụt', q => { q.q = 'Ở?'; }, /câu hỏi cụt/], ['thiếu câu hỏi', q => { delete q.q; }, /câu hỏi cụt/],
  ['lời giải cụt', q => { q.explain.correct = 'Đúng.'; }, /lời giải cụt/], ['lời giải sai cụt', q => { q.explain.distractors[2] = 'Sai ạ.'; }, /lời giải cụt/], ['lời giải tiếng Anh', q => { q.explain.correct = 'The passage clearly says this in paragraph two.'; }, /không phải tiếng Việt/],
  ['thiếu lời giải', q => { delete q.explain; }, /lời giải cụt/], ['lời giải chép y trong câu', q => { q.explain.distractors = q.explain.distractors.map(() => 'Phương án này sai so với nội dung bài đọc.'); }, /chép y/],
  ['chữ giữ chỗ TODO', q => { q.explain.correct += ' TODO viết nốt.'; }, /giữ chỗ/], ['chữ giữ chỗ {answer}', q => { q.explain.correct += ' Xem {answer}.'; }, /giữ chỗ/], ['undefined trong phương án', q => other(q, 'It is undefined here'), /giữ chỗ/],
]) has(all(set(f)), re, `đột biến câu: ${name}`);
assert.deepEqual(mcq('vi', { ...Q(1), explain: { ...Q(1).explain, correct: 'Bài nói đây là vấn đề nan giải của cả vùng, nên đáp án này đúng.' } }), [], 'chữ thật "nan" không phải chữ giữ chỗ');
assert.deepEqual(mcq('p5', { ...Q(1), q: 'The manager ------- the report.' }), [], 'TOEIC Part 5 (ô trống -------) hợp lệ');
assert.deepEqual(mcq('p6', { ...Q(1), q: undefined, blank: 2 }), [], 'TOEIC Part 6 (câu không có q, có blank) hợp lệ');

// 2) cả tệp
const toA = q => { const k = q.options[q.answer]; q.options = [k, ...q.options.filter(o => o !== k)]; q.answer = 0; };
has(mcqSet('f', set(toA)), /dồn một ô/, 'đáp án dồn ô A'); has(mcqSet('f', set((q, i) => { if (i % 2) toA(q); })), /dồn một ô/, 'nửa số câu dồn ô A (62 %)');
const long = q => { q.options[q.answer] += ' in a clear and careful way'; };
has(mcqSet('f', set(long)), /dài nhất 100 % > 30 %/, 'đáp án đúng dài nhất');
has(mcqSet('f', set(q => { q.explain.correct = 'Đây là đáp án đúng theo nội dung của bài đọc.'; })), /lời giải đáp án khác nhau/, 'lời giải đáp án rập khuôn');
has(mcqSet('f', set(q => { q.explain.distractors = ['Sai so với bài, không có chi tiết này.', 'Bài đọc nói điều ngược lại hoàn toàn.', 'Chi tiết này không được nhắc tới.']; })), /phương án sai khác nhau/, 'lời giải phương án sai rập khuôn');
assert.deepEqual(mcqSet('f', set(long).slice(0, 19)), [], 'tệp < 20 câu: chưa đủ mẫu');
// trần chỉ giảm
const third = set((q, i) => { if (i < 16) long(q); }); // 40 %
has(mcqSet('f', third), /40 % > 30 %/, 'vượt trần, không có baseline → đỏ');
assert.deepEqual(mcqSet('f', third, { long: { f: 0.4 } }), [], 'vượt trần nhưng bằng baseline → qua');
has(mcqSet('f', third, { long: { f: 0.35 } }), /tệ hơn baseline/, 'tệ hơn baseline → đỏ');
has(mcqSet('f', set(), { long: { f: 0.4 } }), /xoá khỏi/, 'đã về dưới trần mà còn trong baseline → phải xoá');
assert.deepEqual(stale({ 'a/x.json': 0.4, 'b/y.json': 0.5 }, new Set(['a/z.json']), 'a/'), ['a/x.json: không còn trong dữ liệu – xoá khỏi content/qa/muse-lint.baseline.json'], 'baseline trỏ tệp đã mất → đỏ (chỉ xét tiền tố của cổng)');

// 3) bài đọc
const S = ['Many people now grow herbs on a small balcony.', 'A few pots and some good soil are enough to start.', 'Water the plants early, before the sun is strong.', 'Fresh leaves make simple meals taste much better.', 'Neighbours often share seeds and useful advice.', 'In winter the pots can move inside near a window.'];
const P = () => ({ id: 'RD', text: S.join(' '), summaryVi: 'Trồng rau thơm trên ban công nhỏ rất đơn giản và mang lại nhiều lợi ích.', questions: [Q(0), Q(1)] });
assert.deepEqual(passage('RD', P()), [], 'đối chứng bài đọc sạch');
has(passage('RD', { ...P(), text: S.join(' ') + ' ' + S[1] }), /câu lặp lại/, 'bài chép lặp một câu');
has(passage('RD', { ...P(), text: Array.from({ length: 30 }, (_, i) => `The dog and the cat run to the big red house ${i % 2 ? 'today' : 'now'},`).join(' ') }), /vốn từ lặp/, 'bài lặp cụm từ');
has(passage('RD', { ...P(), summaryVi: 'Ờ.' }), /tóm tắt/, 'tóm tắt cụt'); has(passage('RD', { ...P(), summaryVi: 'Growing herbs on a balcony is simple and useful for everyone.' }), /tóm tắt/, 'tóm tắt không phải tiếng Việt');
has(passage('RD', { ...P(), questions: [Q(0), Q(0)] }), /câu hỏi trùng/, 'câu hỏi trùng trong bài');
assert.deepEqual(passage('T6', { id: 'T6', text: S.join(' '), questions: [{ blank: 1, options: ['on', 'at', 'by', 'in'] }, { blank: 2, options: ['on', 'at', 'by', 'in'] }] }), [], 'Part 6: câu không có q không tính trùng');

// 4) hội thoại
const T = (i, best = i % 2) => { const good = `I would like to book a table for ${i + 2}, please.`, bad = `I want book a table for ${i + 2} people right now.`; return { ai: `Good evening, how can I help you with request ${i + 1}?`, best, options: best ? [{ text: bad, why: `${i + 2} người – thiếu to sau want và nghe khá cộc lốc.` }, { text: good, why: `${i + 2} chỗ – lịch sự, đúng cấu trúc would like to.` }] : [{ text: good, why: `${i + 2} chỗ – lịch sự, đúng cấu trúc would like to.` }, { text: bad, why: `${i + 2} người – thiếu to sau want và nghe khá cộc lốc.` }] }; };
const Dg = f => { const d = { id: 'RP-A2-001', turns: Array.from({ length: 8 }, (_, i) => T(i)) }; f && d.turns.forEach(f); return d; };
assert.deepEqual([...dialogue(Dg()), ...dialogueSet('f', [Dg(), Dg(), Dg()])], [], 'đối chứng hội thoại sạch');
for (const [name, f, re] of [
  ['lượt AI cụt', u => { u.ai = '?'; }, /lượt AI cụt/], ['lượt AI lặp', u => { u.ai = 'Hello, how can I help you today?'; }, /lượt AI lặp/],
  ['2 lựa chọn chỉ khác hoa-thường', u => { u.options[1 - u.best].text = u.options[u.best].text.toUpperCase(); }, /hoa-thường/], ['2 lựa chọn chỉ khác dấu', u => { u.options[1 - u.best].text = u.options[u.best].text.replace(/[.,]/g, '') + '!'; }, /hoa-thường/],
  ['lựa chọn tiếng Việt', u => { u.options[u.best].text = 'Dạ vâng ạ, em cảm ơn anh chị nhiều.'; }, /tiếng Anh/], ['lựa chọn 1 từ', u => { u.options[1 - u.best].text = 'No.'; }, /tiếng Anh/],
  ['lời giải cụt', u => { u.options[0].why = 'Sai ngữ pháp.'; }, /lời giải cụt/], ['lời giải giữ chỗ', u => { u.options[1].why = 'TODO viết lời giải cho lựa chọn này sau.'; }, /giữ chỗ/],
]) has(dialogue(Dg(f)), re, `đột biến hội thoại: ${name}`);
const DS = best => [0, 1, 2].map(() => ({ id: 'x', turns: Array.from({ length: 8 }, (_, i) => T(i, best(i))) }));
has(dialogueSet('f', DS(() => 0)), /dồn một ô/, 'best luôn = 0'); has(dialogueSet('f', DS(i => (i < 6 ? 1 : 0))), /75 % đáp án hay nhất dồn/, 'best lệch 75 %');
const longer = DS(i => i % 2).map(d => ({ ...d, turns: d.turns.map(u => { const o = u.options.map(x => ({ ...x })); o[u.best].text += ' If that is all right with you, thank you.'; o[1 - u.best].text = 'No.'; return { ...u, options: o }; }) }));
has(dialogueSet('f', longer), /dài hơn hẳn 100 % > 60 %/, 'lựa chọn đúng luôn dài hơn'); assert.deepEqual(dialogueSet('f', longer, { bestLonger: { f: 1 } }), [], 'bằng baseline → qua');
has(dialogueSet('f', DS(i => i % 2), { bestLonger: { f: 0.9 } }), /xoá khỏi/, 'đã về dưới trần → phải xoá khỏi baseline');

const tpl = DS(i => i % 2).map((d, j) => ({ ...d, turns: d.turns.map((u, i) => ({ ...u, options: u.options.map((o, k) => ({ ...o, why: `${['Cách diễn đạt về', 'Giọng điệu khi nói'][k]} chủ đề số ${j * 8 + i} ${k ? 'quá thẳng nên dễ gây cảm giác đối đầu' : 'tự nhiên và đúng mức trang trọng'}.` })) })) }));
has(dialogueSet('f', tpl), /rập khuôn .*100 % > 20 %/, 'lời giải xoay vòng 2 câu mẫu, chỉ đổi chủ đề'); assert.deepEqual(dialogueSet('f', tpl, { whyTpl: { f: 1 } }), [], 'rập khuôn bằng baseline → qua');
has(dialogueSet('f', DS(i => i % 2), { whyTpl: { f: 1 } }), /rập khuôn .*xoá khỏi/, 'lời giải đã riêng từng câu → phải xoá khỏi baseline');

// 5) baseline thật chỉ giảm: không thêm dòng, không nâng số so với lúc đo (21/12: 5 tệp long, 5 tệp bestLonger, 14 bài vượt cấp)
const B = readBase(), n = k => Object.keys(B[k] || {}).length, mx = k => Math.max(0, ...Object.values(B[k] || {}));
assert.ok(n('long') <= 5 && n('bestLonger') <= 5 && n('level') <= 14, `muse-lint.baseline.json chỉ giảm (đang ${n('long')}/${n('bestLonger')}/${n('level')}, trần 5/5/14)`);
assert.ok(mx('long') <= 0.433 && mx('bestLonger') <= 0.875, 'muse-lint.baseline.json: không nâng số đã ghi');
assert.ok(n('whyTpl') <= 2 && Object.keys(B.whyTpl || {}).every(k => /hoithoai-C1-[23]\.json$/.test(k)), 'muse-lint.baseline.json: whyTpl chỉ còn C1-2, C1-3 (đo 22/12) – không thêm tệp');
console.log('✓ muse-lint: mẫu tốt sạch · 19 đột biến câu + 9 tệp/trần + 5 bài đọc + 13 hội thoại bị bắt · baseline chỉ giảm');
