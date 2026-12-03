// Kiểm bản dịch giải thích (gx/<ngôn ngữ>.json) + mục tiêu can-do (cando.json) của khóa ja theo nguồn en – cùng quy tắc drill-pack.mjs, chạy được từng ngôn ngữ.
// Dùng: node scripts/target/ja-gx-check.mjs <lang> [--tl ko] [--cando-file <tệp>]   (mặc định đọc cando trong content/target/ja/cando.json)
import fs from 'node:fs';
import { readJSON } from './lib.mjs';

const ti = process.argv.indexOf('--tl'), TL = ti > 0 ? process.argv[ti + 1] : 'ja';
const D = `content/target/${TL}/`, l = process.argv[2], ci = process.argv.indexOf('--cando-file');
const en = readJSON(D + 'gx/en.json'), cdEn = readJSON(D + 'cando.json').en, errs = [];
const VN = /[ơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđă]/i;
const g = readJSON(D + `gx/${l}.json`), cd = ci > 0 ? readJSON(process.argv[ci + 1]) : readJSON(D + 'cando.json')[l] || {};
for (const id of Object.keys(en)) {
  const a = g[id], e = en[id];
  if (!a || !a.t || !a.x) { errs.push(`gx/${l}: thiếu ${id}`); continue; }
  if (a.x.length > 600 || a.t.length > 80) errs.push(`gx/${l}/${id}: quá dài (t ${a.t.length}, x ${a.x.length})`);
  if (l !== 'vi' && VN.test(a.t + a.x)) errs.push(`gx/${l}/${id}: lẫn tiếng Việt`);
  if (l !== 'en' && a.x === e.x) errs.push(`gx/${l}/${id}: chưa dịch`);
  for (const seg of e.x.match(/"[^"]+"/g) || []) if (!a.x.includes(seg)) errs.push(`gx/${l}/${id}: mất/sửa ví dụ ${TL} ${seg}`);
}
for (const id of Object.keys(cdEn)) { const v = cd[id]; if (!v || typeof v !== 'string') errs.push(`cando/${l}: thiếu ${id}`); else if (l !== 'vi' && VN.test(v)) errs.push(`cando/${l}/${id}: lẫn tiếng Việt`); else if (v === cdEn[id]) errs.push(`cando/${l}/${id}: chưa dịch`); }
if (errs.length) { console.error(`✗ ${l}: ${errs.length} lỗi\n  ` + errs.slice(0, 40).join('\n  ')); process.exit(1); }
console.log(`✓ ${l}: gx ${Object.keys(en).length} điểm + cando ${Object.keys(cdEn).length} mục`);
