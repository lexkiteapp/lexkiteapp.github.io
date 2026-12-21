/* Kiểm tra nhẹ (không jsdom): bài IELTS Writing Task 2 Band 7/6 để so sánh trong khối T2_BANDS (cuối web/cpack/write/models20.js).
 * Mỗi đề × 2 band, 250–300 từ, ≥ 4 đoạn, có mở bài + kết bài, 4 tiêu chí TR/CC/LR/GRA bằng tiếng Việt (8–60 từ), TR có chỉ dẫn "Lên band …",
 * câu trích trong nhận xét phải có thật trong bài, band 7 không chứa lỗi mà nhận xét band 6 nêu, gắn đúng vào bài mẫu band 8;
 * mỗi dạng trong 4 dạng chính (Agree/Disagree, Discussion, Problem–Solution, Two-part question) có ≥ 2 đề trong khối và không dạng nào tụt số đề đủ 3 mức band. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const sb = {}; sb.self = sb; vm.createContext(sb);
const dir = 'web/cpack/write', num = (a, b) => a.localeCompare(b, undefined, { numeric: true });
const all = fs.readdirSync(path.join(root, dir)).sort(num); // thứ tự như gói 'writing' trong bundles.js: task2-more* trước, models* sau
for (const f of [...all.filter(f => /^task2-more\d*\.js$/.test(f)), ...all.filter(f => /^models\d*\.js$/.test(f))]) vm.runInContext(fs.readFileSync(path.join(root, dir, f), 'utf8'), sb, { filename: f });

const fails = [], bad = m => fails.push(m);
const words = s => (s.match(/[A-Za-z0-9£][A-Za-z0-9£'’.\-]*/g) || []).length;
const KEYS = ['TR', 'CC', 'LR', 'GRA'];
const VI = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const TYPES = { 'Agree/Disagree': 23, 'Discussion': 21, 'Problem–Solution': 18, 'Two-part question': 15 }; // số đề đủ band 8/7/6 tối thiểu sau khối này (chỉ đi lên)
const bands = sb.T2_BANDS || [], seen = new Set(), texts = new Set(), inBlock = {};
if (bands.length < 8) bad(`cần ≥ 8 đề, có ${bands.length}`);
for (const b of bands) {
  if (seen.has(b.id)) bad(`trùng id ${b.id}`);
  seen.add(b.id);
  const m = sb.MODELS.find(x => x.id === b.id), p = m && sb.WRITE_MORE.find(x => x[0] === m.ref);
  if (!m || m.task !== 2 || !p) { bad(`${b.id}: không có bài mẫu band 8 / đề Task 2 tương ứng`); continue; }
  if (m.band7 !== b.band7 || m.band6 !== b.band6) bad(`${b.id}: chưa gắn band7/band6 vào MODELS`);
  inBlock[p[1]] = (inBlock[p[1]] || 0) + 1;
  for (const k of ['band7', 'band6']) {
    const x = b[k];
    if (!x || typeof x.text !== 'string') { bad(`${b.id}.${k}: thiếu text`); continue; }
    const w = words(x.text), paras = x.text.split('\n\n');
    if (w < 250 || w > 300) bad(`${b.id}.${k}: ${w} từ (cần 250–300)`);
    if (x.words !== w) bad(`${b.id}.${k}: words=${x.words} lệch số đếm ${w}`);
    if (texts.has(x.text)) bad(`${b.id}.${k}: trùng nội dung`);
    texts.add(x.text);
    if (/\[\[|\{\{|<</.test(x.text)) bad(`${b.id}.${k}: bài so sánh là văn bản thuần, không dùng cú pháp chú thích`);
    if (paras.length < 4) bad(`${b.id}.${k}: cần ≥ 4 đoạn`);
    if (!/^(In conclusion|To sum up)\b/.test(paras[paras.length - 1])) bad(`${b.id}.${k}: đoạn cuối phải là kết bài (In conclusion / To sum up)`);
    if (x.text === m.text || words(x.text) >= m.words) bad(`${b.id}.${k}: bài so sánh phải ngắn hơn bài band 8 (${m.words} từ)`);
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
    if (!new RegExp(`Lên band ${k === 'band7' ? 8 : 7}`).test(x.notes.TR || '')) bad(`${b.id}.${k}.TR: thiếu chỉ dẫn "Lên band ${k === 'band7' ? 8 : 7}"`);
  }
  if (b.band7 && b.band6 && words(b.band7.text) < words(b.band6.text) - 15) bad(`${b.id}: bài band 7 ngắn hơn hẳn bài band 6`);
  if (b.band7 && /\bcan not\b|\binformations\b|\bhomeworks\b|\bmore (happy|busy|close)\b/.test(b.band7.text)) bad(`${b.id}.band7: chứa lỗi cơ bản chỉ nên có ở bài band 6`);
}
const cover = {};
for (const p of sb.WRITE_MORE) { const m = sb.MODELS.find(x => x.task === 2 && x.ref === p[0]); if (m && m.band7 && m.band6) cover[p[1]] = (cover[p[1]] || 0) + 1; }
for (const [t, min] of Object.entries(TYPES)) {
  if ((inBlock[t] || 0) < 2) bad(`dạng ${t}: khối T2_BANDS mới có ${inBlock[t] || 0} đề (cần ≥ 2)`);
  if ((cover[t] || 0) < min) bad(`dạng ${t}: ${cover[t] || 0} đề đủ band 8/7/6 (cần ≥ ${min})`);
}
const bun = fs.readFileSync(path.join(root, 'web/js/bundles.js'), 'utf8'), at = bun.indexOf("'cpack/write/models20.js'");
if (at < 0 || at < bun.lastIndexOf("'cpack/write/task2-more") || at < bun.lastIndexOf("'cpack/write/models19.js'") || at > bun.indexOf("'js/phrases-model.js'")) bad("bundles.js: 'cpack/write/models20.js' phải nằm sau task2-more*.js, models*.js khác và trước js/phrases-model.js");

if (fails.length) { console.error('t2-bands: FAIL\n' + fails.join('\n')); process.exit(1); }
console.log(`t2-bands: OK (${bands.length} đề × 2 band = ${bands.length * 2} bài; đủ 3 mức band: ${Object.keys(TYPES).map(t => t + ' ' + cover[t]).join(', ')})`);
