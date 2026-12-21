// Test cổng bank-lint bằng KIỂM ĐỘT BIẾN: 40 câu tốt (đối chứng) phải sạch; mỗi kiểu câu xấu bơm vào phải bị bắt đúng luật;
// baseline chỉ giảm; rồi chạy trên KHO THẬT. Mỗi đột biến dưới đây từng lọt content-check + bank-balance + cổng QA (đo 21/12).
import assert from 'node:assert/strict';
import { rules, unitStats, unitBad, scan, check, run } from '../content-qa/bank-lint.mjs';
import { loadContent } from '../lib/content-load.mjs';
import { auditBank } from '../content-qa/bank-audit.mjs';

const SUBJ = ['The manager', 'My sister', 'Our teacher', 'The driver', 'That engineer', 'His neighbour', 'The doctor', 'A farmer'];
const good = i => {
  const s = SUBJ[i % 8], options = ['checks', 'check', 'checking', 'checked'], a = i % 4; [options[0], options[a]] = [options[a], options[0]];
  return { group: 'G', unit: 'u1', level: 'A2', q: `${s} ___ the report every week, number ${i + 1}.`, options, a, ctx: '', id: i,
    explain: `${s} là ngôi ba số ít, thói quen hằng tuần (câu ${i + 1}) → checks. check thiếu -s; checking thiếu trợ động từ; checked là quá khứ.` };
};
const bank = f => Array.from({ length: 40 }, (_, i) => f(good(i), i));
const other = (x, v) => { const options = [...x.options]; options[(x.a + 1) % 4] = v; return { ...x, options }; };
assert.deepEqual(check(bank(x => x), {}).errs, [], 'đối chứng: 40 câu tốt phải sạch');

// 1) luật theo câu
const PER = {
  'giữ-chỗ': [x => ({ ...x, explain: `${x.explain} TODO viết nốt.` }), x => ({ ...x, explain: x.explain.replace('checks', '{answer}') }), x => ({ ...x, q: x.q + ' undefined' })],
  'câu-cụt': [x => ({ ...x, q: 'She' }), x => ({ ...x, q: '___' }), x => ({ ...x, q: '' })],
  'phương-án-trùng-hoa-thường': [x => other(x, x.options[x.a].toUpperCase()), x => other(x, ` ${x.options[x.a]}  `)],
  'phương-án-chỉ-khác-dấu-chấm': [x => other(x, x.options[x.a] + '.')],
  'all-of-the-above': [x => other(x, 'All of the above'), x => other(x, 'none of the above')],
  'đáp-án-lộ-trong-câu-hỏi': [x => ({ ...x, q: x.q.replace('___', `___ (${x.options[x.a]})`) })],
  'lời-giải-ngắn': [x => ({ ...x, explain: 'Đúng ngữ pháp.' })],
  'lời-giải-trỏ-sai-chữ': [x => ({ ...x, explain: `${x.explain} Đáp án ${'ABCD'[(x.a + 1) % 4]}.` }), x => ({ ...x, explain: `${x.explain} Vì vậy đáp án (${'ABCD'[(x.a + 2) % 4]}) đúng.` })],
};
for (const [rule, muts] of Object.entries(PER)) for (const [k, f] of muts.entries()) {
  const r = check(bank(f), {});
  assert.ok(r.cnt[`G/${rule}`] === 40 && r.errs.some(e => e.startsWith(`G/${rule}:`)), `đột biến ${rule}#${k + 1} phải bị bắt (40/40 câu)`);
}
assert.deepEqual(rules({ ...good(1), q: '', ctx: 'Number 1. Where is the station?' }), [], 'câu nghe/điền chỗ trống có ngữ cảnh: q rỗng là hợp lệ');
assert.deepEqual(rules({ ...good(1), q: 'She ___ (check) the report every week.' }), [], 'gợi ý dạng nguyên mẫu trong ngoặc ≠ đáp án → sạch');
assert.deepEqual(rules({ ...good(1), explain: `${good(1).explain} Đây là vấn đề nan giải; todo nghĩa là tất cả trong tiếng Tây Ban Nha.` }), [], 'chữ thật "nan", "todo" (thường) không phải chữ giữ chỗ');
assert.deepEqual(rules({ ...good(1), q: 'Câu nào ĐÚNG?' }), [], 'câu hỏi tiếng Việt ngắn vẫn đủ 2 từ');
assert.deepEqual(rules({ ...good(2), explain: `${good(2).explain} Đáp án C đúng.` }), [], 'lời giải trỏ ĐÚNG chữ → sạch');
assert.deepEqual(rules({ ...good(2), explain: `${good(2).explain} Đáp án A sai vì thiếu -s.` }), [], '“đáp án A sai vì…” không phải khẳng định đáp án');
assert.ok(check(bank((x, i) => ({ ...x, explain: good(i & ~1).explain })), {}).cnt['G/lời-giải-chép-y'] === 20, 'lời giải chép y câu khác → bắt 20 bản chép');

// 2) luật theo bài (≥ 12 câu): dồn một ô · lộ qua độ dài · rập khuôn – bơm vào chương 17 câu tốt vẫn bị bắt
const posA = x => { const k = x.options[x.a]; return { ...x, options: [k, ...x.options.filter(o => o !== k)], a: 0 }; };
const longest = x => { const options = [...x.options]; options[x.a] += ' regularly and carefully'; return { ...x, options }; };
const templ = (x, i) => ({ ...x, explain: `Đây là đáp án đúng vì ngữ pháp yêu cầu như vậy trong câu số ${i + 1}, các phương án khác đều sai.` });
for (const [name, f, key] of [['đáp án dồn một ô', posA, 'pos'], ['đáp án đúng dài nhất', longest, 'long'], ['lời giải rập khuôn', templ, 'lead']]) {
  const mixed = [...Array.from({ length: 17 }, (_, i) => good(i)), ...bank(f).map((x, i) => ({ ...x, q: x.q + ` (m${i})` }))], s = unitStats(mixed);
  assert.ok(unitBad(s) && s[key] > 0.5, `${name}: 40 câu xấu + 17 câu tốt cùng chương → bài đỏ (${key}=${s[key]})`);
  assert.ok(check(mixed, {}).errs.some(e => e.includes('bài G:u1') && e.includes(name)), `${name}: báo đúng bài + lý do`);
  assert.ok(!unitBad(unitStats(bank(f).slice(0, 11))), 'bài < 12 câu: chưa đủ mẫu để kết luận');
}
const three = Array.from({ length: 12 }, (_, i) => ({ ...good(i), options: ['is', 'are', 'be'], a: 0, q: `They ___ here, item ${i}.` }));
assert.ok(unitBad(unitStats(three)), 'câu 3 phương án dồn ô A cũng bị bắt');

// 3) baseline chỉ giảm
const bad9 = [...bank(x => x), ...bank(x => ({ ...x, explain: 'Đúng ngữ pháp.', unit: 'u2' })).slice(0, 9)], k = 'G/lời-giải-ngắn';
assert.deepEqual(check(bad9, { counts: { [k]: 9 } }).errs, [], 'lỗi cũ đúng bằng baseline → qua');
assert.ok(check(bad9, { counts: { [k]: 8 } }).errs[0].startsWith(k), 'thêm 1 câu xấu so với baseline → đỏ');
assert.ok(/hạ baseline/.test(check(bad9, { counts: { [k]: 10 } }).errs[0]), 'đã sửa bớt mà chưa hạ baseline → đỏ (chỉ giảm)');
const skew = bank(posA), sb = scan(skew).bad['G:u1'];
assert.deepEqual(check(skew, { units: { 'G:u1': sb } }).errs, [], 'bài đỏ có sẵn trong baseline, không tệ hơn → qua');
assert.ok(/tệ hơn/.test(check(skew, { units: { 'G:u1': { ...sb, pos: 0.6 } } }).errs[0]), 'bài trong baseline tệ hơn → đỏ');
assert.ok(/xoá khỏi/.test(check(bank(x => x), { units: { 'G:u1': sb } }).errs[0]), 'bài đã sạch còn trong baseline → phải xoá');

// 4) kho thật: mọi câu có `unit` khi nằm trong chương/đề có id; rồi chạy cổng (đỏ → exit 1)
const real = auditBank(loadContent()).items;
assert.ok(real.filter(x => x.unit).length / real.length > 0.95, 'auditBank phải gắn unit (id chương/đề) cho câu');
console.log('✓ bank-lint: đối chứng sạch · 13 đột biến theo câu + 3 theo bài bị bắt · baseline chỉ giảm');
run([]);
