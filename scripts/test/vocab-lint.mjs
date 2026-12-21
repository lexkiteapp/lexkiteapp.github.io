// Test cổng vocab-lint bằng KIỂM ĐỘT BIẾN: mục từ tốt phải sạch; mỗi kiểu mục xấu từng lọt content-check + cổng QA + build-lexicon (đo 21/12)
// phải bị bắt đúng luật; baseline chỉ giảm; rồi chạy trên KHO THẬT.
import assert from 'node:assert/strict';
import { rules, check, run, fileRules } from '../content-qa/vocab-lint.mjs';

const good = (w = 'harvest') => [w, '/ˈhɑːvɪst/', 'n', 'vụ thu hoạch', 'the time when crops are gathered from the fields', `The ${w} was very good this year.`, `good ${w}|${w} time`, 'crop|yield', 'B1', '🌾', '/ˈhɑːrvɪst/'];
const mut = (i, v, w) => { const r = good(w); r[i] = v; return r; };
assert.deepEqual(rules(good()), [], 'đối chứng: mục từ tốt phải sạch');
for (const [name, ok] of Object.entries({
  'từ mượn nghĩa = chính từ (video)': mut(3, 'video', 'video'), 'nghĩa không dấu ngắn (xe ca)': mut(3, 'xe ca'), 'nghĩa có chữ "nan" (nan giải)': mut(3, 'vấn đề nan giải'),
  'từ viết tắt không cần IPA': (() => { const r = good('API'); r[1] = ''; r[5] = 'The API returns data in seconds.'; return r; })(), 'cụm từ không cần IPA': (() => { const r = good('raise awareness'); r[1] = ''; r[2] = 'collocation'; r[5] = 'We must raise awareness of this issue.'; return r; })(),
  'loại từ kép n/v': mut(2, 'n/v'), 'động từ bất quy tắc trong ví dụ': (() => { const r = good('go'); r[2] = 'v'; r[5] = 'She went home early yesterday.'; return r; })(), 'IPA trong ngoặc vuông': mut(1, '[ˈhɑːvɪst]'),
})) assert.deepEqual(rules(ok), [], `hợp lệ: ${name}`);
for (const [rule, bad] of Object.entries({
  'từ-thừa-khoảng-trắng': [mut(0, ' harvest '), mut(0, 'harvest  time')],
  'loại-từ-lạ': [mut(2, 'xyz'), mut(2, 'noun'), mut(2, 'n/xyz')],
  'giữ-chỗ': [mut(3, 'TODO dịch sau'), mut(5, 'The harvest {word} was good this year.'), mut(4, 'undefined')],
  'nghĩa-dính-nhãn-loại-từ': [mut(3, '(n) vụ thu hoạch'), mut(3, 'n. vụ thu hoạch')],
  'nghĩa-tiếng-Anh': [mut(3, 'the time of the year'), mut(3, 'a thing used for work')],
  'thiếu-ipa': [mut(1, '')], 'ipa-sai-khuôn': [mut(1, 'HAR-vist'), mut(1, 'ˈhɑːvɪst')],
  'thiếu-định-nghĩa': [mut(4, ' ')], 'định-nghĩa-vòng-tròn': [mut(4, 'harvest'), mut(4, 'Harvest.')],
  'thiếu-ví-dụ': [mut(5, '')], 'ví-dụ-cụt': [mut(5, 'harvest'), mut(5, 'Good harvest.')], 'ví-dụ-không-chứa-từ': [mut(5, 'The cat sat on the mat today.')],
  'thiếu-cấp': [mut(8, '')], 'đồng-nghĩa-là-chính-nó': [mut(7, 'harvest|crop'), mut(7, 'crop, Harvest')],
})) for (const [k, row] of bad.entries()) assert.ok(rules(row).includes(rule), `đột biến ${rule}#${k + 1} phải bị bắt – nhận: ${rules(row).join(', ') || '(sạch)'}`);

// ---- Cụm hay gặp (ô 7) – kiểm đột biến 22/12: 9 kiểu ô cụm xấu ở tệp nguồn từng lọt mọi cổng ----
for (const [name, ok] of Object.entries({ 'cụm có chữ Pháp (café)': mut(6, 'harvest café|harvest time'), 'cụm bỏ lửng "..."': mut(6, 'harvest, ...|harvest time'), 'cụm 9 từ': mut(6, 'bring the harvest in before the first autumn rain|harvest time') }))
  assert.deepEqual(rules(ok), [], `hợp lệ: ${name}`);
for (const [rule, bad] of Object.entries({
  'cụm-là-chính-từ': [mut(6, 'harvest|good harvest'), mut(6, 'good harvest|Harvest ')],
  'cụm-lặp': [mut(6, 'good harvest|harvest time|Good harvest')],
  'cụm-rỗng': [mut(6, 'good harvest||harvest time'), mut(6, 'good harvest|')],
  'cụm-giữ-chỗ': [mut(6, 'TODO|harvest time'), mut(6, 'good {word}|harvest time')],
  'cụm-tiếng-Việt': [mut(6, 'vụ thu hoạch tốt|harvest time')],
  'cụm-là-cả-câu': [mut(6, 'The harvest was good.|harvest time'), mut(6, 'the harvest was so good this year that we sold it all|harvest time')],
})) for (const [k, row] of bad.entries()) assert.ok(rules(row).includes(rule), `đột biến ${rule}#${k + 1} phải bị bắt – nhận: ${rules(row).join(', ') || '(sạch)'}`);
assert.deepEqual(fileRules('web/cpack/lib/x.js', mut(6, '')), ['thiếu-cụm'], 'mục viết tay thiếu cụm hay gặp → đỏ');
assert.deepEqual(fileRules('web/cpack/lib/x.js', good()), [], 'mục viết tay có cụm → sạch');
assert.deepEqual(fileRules('content/lexicon/expand/20261201.json', mut(6, '')), [], 'mục mở rộng do máy sinh: col.json lấp dần, không chặn');
assert.ok(check([{ file: 'web/cpack/lib/x.js', line: 0, row: mut(6, '') }], {}).errs[0].startsWith('x.js/thiếu-cụm'), 'thiếu-cụm đi qua check() theo tệp');

// ---- Ví dụ / định nghĩa – đột biến 22/12 (đợt 2): câu nguồn rụng ký hiệu, định nghĩa chỉ là một từ đồng nghĩa, hai mục dùng chung một ví dụ ----
for (const [rule, bad] of Object.entries({
  'ví-dụ-lỗi-khoảng-trắng': [mut(5, 'The harvest  was good this year.'), mut(5, 'Was the harvest good this year ?'), mut(5, 'The harvest , we think, was good.')],
  'định-nghĩa-một-từ': [mut(4, 'crop'), mut(4, 'Gathering.')],
})) for (const [k, row] of bad.entries()) assert.ok(rules(row).includes(rule), `đột biến ${rule}#${k + 1} phải bị bắt – nhận: ${rules(row).join(', ') || '(sạch)'}`);
assert.deepEqual(rules((() => { const r = good('raise awareness'); r[1] = ''; r[2] = 'collocation'; r[4] = 'publicise'; r[5] = 'We must raise awareness of this issue.'; return r; })()), [], 'cụm từ: định nghĩa một từ không bị xét (luật chỉ cho từ đơn)');
{ const two = [{ file: 'web/cpack/lib/x.js', line: 0, row: good() }, { file: 'web/cpack/lib/y.js', line: 0, row: (() => { const r = good('season'); r[5] = good()[5]; r[6] = 'dry season|season ticket'; return r; })() }];
  assert.ok(check(two, {}).errs.some(e => e.startsWith('y.js/ví-dụ-trùng-mục-khác') || e.startsWith('y.js/ví-dụ-không-chứa-từ')), 'hai mục dùng chung một câu ví dụ → đỏ');
  assert.ok(check(two, {}).errs.some(e => e.startsWith('y.js/ví-dụ-trùng-mục-khác')), 'luật ví-dụ-trùng-mục-khác ghi ở mục đến sau');
  assert.deepEqual(check([two[0], { ...two[0], line: 1 }], {}).errs, [], 'cùng một từ lặp ví dụ (hai nghĩa/loại từ) không tính là trùng mục khác');
  const col = good('good harvest'); col[1] = ''; col[2] = 'collocation'; col[5] = good()[5]; col[6] = 'a good harvest|good harvest year';
  assert.ok(!check([two[0], { file: 'web/cpack/lib/y.js', line: 0, row: col }], {}).errs.some(e => e.includes('ví-dụ-trùng-mục-khác')), 'cụm chứa chính từ đầu mục được dùng chung ví dụ với từ đó'); }

// baseline chỉ giảm (đếm theo tệp × luật)
const E = rows => rows.map((row, line) => ({ file: 'web/js/lib/x.js', line, row })), nine = E([good(), ...Array.from({ length: 9 }, () => mut(8, ''))]), k = 'x.js/thiếu-cấp';
assert.deepEqual(check(E([good(), good('season')]), {}).errs, [], 'kho sạch, baseline rỗng → qua');
assert.ok(check(nine, {}).errs[0].startsWith(k), 'mục mới vi phạm, không có baseline → đỏ');
assert.deepEqual(check(nine, { counts: { [k]: 9 } }).errs, [], 'bằng baseline → qua');
assert.ok(check(nine, { counts: { [k]: 8 } }).errs[0].startsWith(k), 'thêm 1 mục xấu so với baseline → đỏ');
assert.ok(/hạ baseline/.test(check(nine, { counts: { [k]: 10 } }).errs[0]), 'đã sửa bớt mà chưa hạ baseline → đỏ (chỉ giảm)');
console.log('✓ vocab-lint: đối chứng + 8 ca hợp lệ sạch · 14 luật / 24 đột biến bị bắt · baseline chỉ giảm');
await run([]);
