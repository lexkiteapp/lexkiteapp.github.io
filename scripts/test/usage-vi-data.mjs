#!/usr/bin/env node
// Cổng dữ liệu lời giải TIẾNG VIỆT của "Cách dùng từ" (content/explain/usage.json, khoá `vi`; Muse đợt 17): đủ 805/805, khuôn như en,
// why 6–45 từ · hook 3–30 từ · ghi chú sai 3–35 từ, why có dấu tiếng Việt (hook/ghi chú có thể là công thức *x* + …), dấu * cân, không trùng why, không URL/chữ số lạ/ký tự điều khiển.
import fs from 'node:fs';
const DB = JSON.parse(fs.readFileSync(new URL('../../content/explain/usage.json', import.meta.url), 'utf8'));
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length, VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i;
const errs = [], whys = new Set(); let n = 0;
const chk = (id, tag, s, lo, hi, dia) => { if (typeof s !== 'string' || !s.trim()) return errs.push(`${id} ${tag}: rỗng`); const w = wc(s);
  if (w < lo || w > hi) errs.push(`${id} ${tag}: ${w} từ (cần ${lo}–${hi})`); if (dia && !VI.test(s)) errs.push(`${id} ${tag}: thiếu dấu tiếng Việt`);
  if ((s.match(/\*/g) || []).length % 2) errs.push(`${id} ${tag}: dấu * lệch`); if (/https?:|www\.|[\u0000-\u001f\u{1F300}-\u{1FAFF}]/u.test(s)) errs.push(`${id} ${tag}: URL/ký tự lạ`); };
for (const [id, e] of Object.entries(DB)) {
  const v = e.vi; if (!v) { errs.push(`${id}: thiếu vi`); continue; } n++;
  if (Object.keys(v.wrong || {}).sort().join('|') !== Object.keys(e.en.wrong || {}).sort().join('|')) errs.push(`${id}: wrong lệch khoá en`);
  chk(id, 'why', v.why, 6, 45, true); chk(id, 'hook', v.hook, 3, 30); for (const [k, t] of Object.entries(v.wrong || {})) chk(id, `wrong[${k}]`, t, 3, 35);
  if (whys.has(v.why)) errs.push(`${id}: why trùng`); whys.add(v.why);
}
if (errs.length) { console.error(`✗ usage-vi-data: ${errs.length} lỗi\n` + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ usage-vi-data: ${n}/${Object.keys(DB).length} lời giải tiếng Việt, đủ khuôn`);
