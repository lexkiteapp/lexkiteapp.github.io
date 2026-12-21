// Máy nạp đồng nghĩa bù (scripts/muse/ingest-syn.mjs → content/lexicon/syn.json): luật từng từ, chèn theo dòng giữ thứ tự, chỉ ô trống; và hiện trạng syn.json (xếp khoá, định dạng, sàn chỉ tăng). Không mạng, không ghi vào kho.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { checkSyn, insertSorted, run } from '../muse/ingest-syn.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
ok(checkSyn('purchase#n', ['buy', 'acquisition']).length === 0, 'đạt: 2 từ hợp lệ');
ok(checkSyn('doorbell#n', []).length === 0, 'mảng rỗng = để trống, không lỗi');
ok(checkSyn('big#adj', ['Large']).length === 1, 'bắt chữ hoa');
ok(checkSyn('big#adj', ['very big thing']).some(x => />/.test(x)), 'bắt > 2 từ');
ok(checkSyn('big#adj', ['huge', 'huge']).some(x => /lặp/.test(x)), 'bắt lặp');
ok(checkSyn('big#adj', ['a', 'b', 'c', 'd', 'e']).some(x => /4/.test(x)), 'bắt > 4 từ');
ok(checkSyn('walk#v', ['walking']).some(x => /biến thể/.test(x)), 'bắt biến thể của từ gốc');
ok(checkSyn('walk#v', 'stroll').length === 1, 'bắt syn không phải mảng');
const t0 = '{\n "abide#v": "comply|obey",\n "abolish#v": "end|scrap",\n "zebra#n": "animal"\n}\n';
const t1 = insertSorted(t0, { 'abort#v': 'cancel', '-x#n': 'y' }), j = JSON.parse(t1), ks = Object.keys(j);
ok(JSON.stringify(ks) === JSON.stringify([...ks].sort()) && ks.length === 5 && t1.endsWith('}\n') && j['abort#v'] === 'cancel', 'insertSorted giữ thứ tự khoá + định dạng');
// hiện trạng syn.json: hợp lệ, xếp khoá, định dạng từng dòng; sàn số khoá CHỈ TĂNG
const S = JSON.parse(fs.readFileSync('content/lexicon/syn.json', 'utf8')), K = Object.keys(S);
ok(JSON.stringify(K) === JSON.stringify([...K].sort((a, b) => a < b ? -1 : a > b ? 1 : 0)), 'syn.json xếp theo khoá');
ok(K.length >= 4864, `syn.json ≥ 4864 khoá (chỉ tăng; hiện ${K.length})`);
ok(K.every(k => S[k].split('|').length <= 4 && S[k].split('|').every(Boolean)), 'mọi giá trị 1–4 từ, không rỗng');
// run() trên gói giả: 1 khoá lạ, 1 chữ hoa, 1 mục trống, 1 khoá đã có syn → không có mục nhận mới; không --write nên không ghi
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'syn-')); fs.writeFileSync(path.join(tmp, 'syn-1.json'), JSON.stringify({ items: [{ k: K[5], syn: ['happy'] }, { k: 'zzzunknown#n', syn: ['a'] }, { k: 'abide#v', syn: [] }, { k: 'abolish#v', syn: ['Bad Caps'] }] }));
const lines = []; const log = console.log; console.log = x => lines.push(x); try { await run([tmp]); } finally { console.log = log; }
const r = JSON.parse(lines[0]); ok(r.items === 4 && r.added === 0 && r.haveSyn === 1 && r.noKey === 1 && r.bad === 1 && r.empty === 1, 'run: ' + lines[0]);
if (bad) process.exit(1); console.log('✓ muse-ingest-syn: máy nạp đồng nghĩa bù');
