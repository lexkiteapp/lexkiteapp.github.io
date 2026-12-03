// Test luyện theo định dạng TOPIK (korean-course.md W5): bộ đề đạt cổng, spec không đoán số, cổng bắt được đầu vào hỏng.
import fs from 'node:fs';
import { check, load, D } from '../target/exam-ko.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };

const e = check(load(), { allLangs: true }); ok(!e.length, 'exam-ko --check --all-langs: 4 bộ' + (e.length ? ' – ' + e.slice(0, 3).join('; ') : ''));
const spec = JSON.parse(fs.readFileSync(D + 'spec.json', 'utf8'));
ok(spec.rule === null && Object.values(spec.topik).every(x => x.pass === null && x.listen.min === null && x.listen.items === null && x.read.items === null), 'spec TOPIK: số chưa xác minh = null');
ok(spec.label.vi === 'Luyện theo định dạng TOPIK' && spec.label.en === 'TOPIK format practice', 'nhãn luyện theo định dạng');

const broken = (m, f, re) => { const s = load(); f(s['topik1-1'], s['topik2-1']); ok(check(s).some(x => re.test(x)), 'bắt lỗi: ' + m); };
broken('thiếu câu', a => a.items.pop(), /15 câu/);
broken('id trùng', a => { a.items[1].id = a.items[0].id; }, /trùng/);
broken('câu trùng', a => { a.items[1] = { ...a.items[0], id: 'x' }; }, /câu hỏi trùng/);
broken('lựa chọn trùng', a => { a.items[0].options[1] = a.items[0].options[0]; }, /4 lựa chọn/);
broken('đáp án ngoài khoảng', a => { a.items[0].answer = 4; }, /answer/);
broken('evidence bịa', a => { a.items[0].evidence = '없는 문장'; }, /evidence/);
broken('vị trí lệch', a => a.items.forEach(i => { i.answer = 0; }), /vị trí đáp án/);
broken('đáp án dài nhất', a => a.items.forEach(i => { i.options[i.answer] += ' 그리고 아주 긴 설명입니다'; }), /dài nhất/);
broken('thiếu why vi', a => { delete a.items[0].why.vi; }, /why/);
broken('ngôn ngữ thứ ba chưa đủ 15', a => { delete a.items[0].why.tr; }, /15 ngôn ngữ/);
broken('thiếu câu viết', (a, b) => b.writing.pop(), /51,52,53,54/);
broken('regex hỏng', (a, b) => { b.writing[0].keyPoints = ['(']; }, /regex/);
{ const s = load(); for (const i of s['topik1-1'].items) for (const k of Object.keys(i.why)) if (k !== 'en' && k !== 'vi') delete i.why[k]; ok(check(s, { allLangs: true }).some(x => /15 ngôn ngữ/.test(x)), '--all-langs: đòi đủ 15 ngôn ngữ'); }
if (fails) { console.error(`✗ ko-exam: ${fails} lỗi`); process.exit(1); } console.log('✓ ko-exam: đạt');
