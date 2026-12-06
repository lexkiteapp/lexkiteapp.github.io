// Test thước CEFR-J: parse CSV có ngoặc kép, mục con kế thừa mục cha, thiếu/muộn/phủ, bản đối chiếu hỏng bị bắt. Không mạng.
import fs from 'node:fs';
import { parseCsv, compare, report } from '../content-qa/cefrj-grammar.mjs';
let bad = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) bad++; };
const csv = 'ID,Shorthand Code,Grammatical Item,Sentence Type,CEFR-J Level\n1,A.x,"I am, you are",AFF,A1.1\n1-1,A.y,not,NEG,\n2,B.x,"two\nlines",AFF,A2.1\n3,C.x,third,AFF,B1.2\n4,D.x,none,AFF,\n';
const rows = parseCsv(csv);
ok(rows.length === 5 && rows[0]['Grammatical Item'] === 'I am, you are' && rows[2]['Grammatical Item'] === 'two\nlines', 'parseCsv: dấu phẩy và xuống dòng trong ngoặc kép');
const inv = { points: [{ id: 'p1', level: 'A1' }, { id: 'p2', level: 'B1' }] };
let c = compare(rows, inv, { 1: ['p1'], 2: ['p2'], 3: [] });
ok(!c.errs.length && c.items.length === 3 && c.covered.A1 === 1 && c.late.A2.length === 1 && c.late.A2[0].ours === 'B1' && c.missing.B1.length === 1, 'phủ đúng cấp / dạy muộn / thiếu');
c = compare(rows, inv, { 1: ['p1'], 2: ['px'], 9: [] });
ok(c.errs.some(e => e.includes('"px"')) && c.errs.some(e => e.includes('"9"')) && c.errs.some(e => e.includes('mục CEFR-J 3')), 'điểm lạ, mã lạ, mục chưa xếp đều báo lỗi');
ok(/Thiếu/.test(report(compare(rows, inv, { 1: ['p1'], 2: ['p2'], 3: [] }), 2)), 'report có phần Thiếu');
const m = JSON.parse(fs.readFileSync('content/framework/cefrj-grammar-map.json', 'utf8')).map, ids = new Set(JSON.parse(fs.readFileSync('content/framework/grammar-inventory.json', 'utf8')).points.map(p => p.id));
ok(Object.values(m).flat().every(i => ids.has(i)), 'cefrj-grammar-map.json: mọi id điểm có trong kho');
process.exit(bad ? 1 : 0);
