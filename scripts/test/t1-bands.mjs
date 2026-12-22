/* Kiểm tra nhẹ (không jsdom): bài IELTS Academic Task 1 Band 7/6 để so sánh trong web/cpack/write/t1-bands.js.
 * Mỗi đề × 2 band, 150–200 từ, 4 tiêu chí TA/CC/LR/GRA bằng tiếng Việt (8–60 từ), không trùng, gắn đúng vào bài mẫu band 8, nằm trong gói 'writing' sau mọi models*.js;
 * mọi con số trong bài (biểu đồ tròn: số %; đường / cột / bảng: mọi số) phải có trong dữ liệu đề; mỗi dạng trong 6 dạng (line, bar, pie, table, process, map) có ≥ 4 đề đủ 3 mức band. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const sb = {}; sb.self = sb; vm.createContext(sb);
const dir = 'web/cpack/write', num = (a, b) => a.localeCompare(b, undefined, { numeric: true });
for (const f of [...fs.readdirSync(path.join(root, dir)).filter(f => /^(task1-more\d*|models\d*)\.js$/.test(f)).sort(num), 't1-bands.js']) vm.runInContext(fs.readFileSync(path.join(root, dir, f), 'utf8'), sb, { filename: f });

const fails = [], bad = m => fails.push(m);
const words = s => (s.match(/[A-Za-z0-9£][A-Za-z0-9£'’.\-]*/g) || []).length;
const KEYS = ['TA', 'CC', 'LR', 'GRA'];
const VI = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const bands = sb.T1_BANDS || [], seen = new Set(), texts = new Set();
if (bands.length < 12) bad(`cần ≥ 12 đề, có ${bands.length}`);
for (const b of bands) {
  if (seen.has(b.id)) bad(`trùng id ${b.id}`);
  seen.add(b.id);
  const m = sb.MODELS.find(x => x.id === b.id), p = m && sb.TASK1_MORE.find(x => x.id === m.ref);
  if (!m || m.task !== 1 || !p) { bad(`${b.id}: không có bài mẫu band 8 / đề Task 1 tương ứng`); continue; }
  if (m.band7 !== b.band7 || m.band6 !== b.band6) bad(`${b.id}: chưa gắn band7/band6 vào MODELS`);
  const data = new Set((p.pies || []).flatMap(([, rows]) => rows.map(r => r[1])));
  for (const k of ['band7', 'band6']) {
    const x = b[k];
    if (!x || typeof x.text !== 'string') { bad(`${b.id}.${k}: thiếu text`); continue; }
    const w = words(x.text);
    if (w < 150 || w > 200) bad(`${b.id}.${k}: ${w} từ (cần 150–200)`);
    if (x.words !== w) bad(`${b.id}.${k}: words=${x.words} lệch số đếm ${w}`);
    if (texts.has(x.text)) bad(`${b.id}.${k}: trùng nội dung`);
    texts.add(x.text);
    if (/\[\[|\{\{|<</.test(x.text)) bad(`${b.id}.${k}: bài so sánh là văn bản thuần, không dùng cú pháp chú thích`);
    if (x.text.split('\n\n').length < 4) bad(`${b.id}.${k}: cần ≥ 4 đoạn (mở bài, tổng quan, 2 thân bài)`);
    if (!/\b(Overall|In general)\b/.test(x.text)) bad(`${b.id}.${k}: thiếu câu tổng quan (Overall / In general)`);
    if (p.pies) for (const n of x.text.match(/\d+(?=%)/g) || []) if (!data.has(+n)) bad(`${b.id}.${k}: ${n}% không có trong dữ liệu đề`);
    if (p.series || p.rows) { // line / bar / table: mọi con số trong bài phải có trong dữ liệu đề (giá trị, nhãn trục, năm trong đề bài); nhắc đủ mọi chuỗi / hàng
      const ok = new Set([...(p.series || []).flatMap(r => r[1]), ...(p.rows || []).flatMap(r => r.slice(1)), ...[p.title, ...(p.x || []), ...(p.head || [])].join(' ').match(/\d+(?:\.\d+)?/g).map(Number)]);
      for (const n of x.text.match(/\d+(?:\.\d+)?/g) || []) if (!ok.has(+n)) bad(`${b.id}.${k}: số ${n} không có trong dữ liệu đề`);
      for (const [name] of p.series || p.rows) if (!x.text.toLowerCase().includes(String(name).toLowerCase())) bad(`${b.id}.${k}: chưa nhắc tới "${name}"`);
    }
    if (p.steps && !/\beight (steps|stages)\b/.test(x.text) && p.steps.length === 8) bad(`${b.id}.${k}: chưa nêu số bước của quy trình`);
    if (p.maps) for (const [, areas] of p.maps) for (const [name] of areas) if (!x.text.toLowerCase().includes(name.toLowerCase().replace('’', "'").replace(/s$/, ''))) bad(`${b.id}.${k}: chưa nhắc tới "${name}"`);
    if (!x.notes) { bad(`${b.id}.${k}: thiếu notes`); continue; }
    const extra = Object.keys(x.notes).filter(n => !KEYS.includes(n));
    if (extra.length) bad(`${b.id}.${k}: khóa lạ ${extra}`);
    for (const c of KEYS) {
      const n = x.notes[c];
      if (!n || typeof n !== 'string') { bad(`${b.id}.${k}.${c}: thiếu`); continue; }
      const nw = n.trim().split(/\s+/).length;
      if (nw > 60) bad(`${b.id}.${k}.${c}: ${nw} từ (> 60)`);
      if (nw < 8) bad(`${b.id}.${k}.${c}: quá ngắn`);
      if (!VI.test(n)) bad(`${b.id}.${k}.${c}: không phải tiếng Việt`);
      if (/(^|[^\p{L}])[\p{L}]*ho[áà]([^\p{L}]|$)/u.test(n)) bad(`${b.id}.${k}.${c}: dùng 'hóa' không 'hoá'`);
      for (const q of n.match(/"[^"]+"/g) || []) { const frag = q.slice(1, -1).split('…').map(s => s.trim()).filter(s => s.length > 3); // trích dẫn trong nhận xét phải có thật trong bài
        if (/[a-z]/i.test(q) && !VI.test(q) && frag.length && !frag.every(f => x.text.toLowerCase().includes(f.toLowerCase()))) bad(`${b.id}.${k}.${c}: trích ${q} không có trong bài`); }
    }
    if (!/Lên band [78]/.test(x.notes.TA)) bad(`${b.id}.${k}.TA: thiếu chỉ dẫn "Lên band …"`);
  }
}
const cover = {};
for (const p of sb.TASK1_MORE) { const m = sb.MODELS.find(x => x.task === 1 && x.ref === p.id); if (m && m.band7 && m.band6) cover[p.type] = (cover[p.type] || 0) + 1; }
for (const t of ['line', 'bar', 'pie', 'table', 'process', 'map']) if ((cover[t] || 0) < 4) bad(`dạng ${t}: mới ${cover[t] || 0} đề đủ band 8/7/6 (cần ≥ 4)`);
const bun = fs.readFileSync(path.join(root, 'web/js/bundles.js'), 'utf8'), at = bun.indexOf("'cpack/write/t1-bands.js'");
if (at < 0 || at < bun.lastIndexOf("'cpack/write/models20.js'") || at > bun.indexOf("'js/phrases-model.js'")) bad("bundles.js: 'cpack/write/t1-bands.js' phải nằm trong gói writing, sau models*.js và trước js/phrases-model.js");

if (fails.length) { console.error('t1-bands: FAIL\n' + fails.join('\n')); process.exit(1); }
console.log(`t1-bands: OK (${bands.length} đề × 2 band = ${bands.length * 2} bài; đủ 3 mức band: ${Object.entries(cover).map(([k, v]) => k + ' ' + v).join(', ')})`);
