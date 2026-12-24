#!/usr/bin/env node
// Cổng dữ liệu TOEIC Reading bổ sung (content/muse-text/toeic-reading/part5|6|7, Muse đợt 17): 900 câu Part 5 (300 cũ + 20 chủ đề kỹ năng × 30 câu, đợt 27c), 80 đoạn Part 6 (320 câu), 80 văn bản Part 7 đơn (240 câu).
// Khuôn: 4 phương án khác nhau, 1 đáp án, giải thích tiếng Việt (đáp án + từng phương án sai), id liên tục, câu/đoạn không trùng nhau và không trùng đề TOEIC đã có.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../content/muse-text/toeic-reading/', import.meta.url)), errs = [];
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹẠ-ỹ]/i, ld = (d, k) => fs.readdirSync(path.join(R, d)).filter(f => f.endsWith('.json')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).flatMap(f => JSON.parse(fs.readFileSync(path.join(R, d, f), 'utf8'))[k]);
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), have = new Set();
for (const f of fs.readdirSync('web/cpack/toeic').filter(f => /^(reading\d+|practice)\.js$/.test(f))) for (const m of fs.readFileSync('web/cpack/toeic/' + f, 'utf8').matchAll(/\bq:\s*'((?:[^'\\]|\\.)*)'|"q":\s*"((?:[^"\\]|\\.)*)"/g)) have.add(norm(m[1] || m[2]));
const opts = (tag, q) => { const o = q.options || []; if (o.length !== 4 || new Set(o.map(x => x.toLowerCase().trim())).size !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) errs.push(tag + ': phương án/đáp án'); };
const expl = (tag, e) => { e = e || {}; if (!VI.test(e.correct || '') || (e.distractors || []).length !== 3 || e.distractors.some(x => !VI.test(x))) errs.push(tag + ': giải thích VI (đáp án + 3 sai)'); };
const id = (tag, items, pre, n) => items.forEach((x, i) => { if (x.id !== `${pre}-${String(i + 1).padStart(3, '0')}`) errs.push(`${tag}: id ${x.id} lệch thứ tự (cần ${pre}-${String(i + 1).padStart(3, '0')})`); });
const P5 = ld('part5', 'items'), P6 = ld('part6', 'texts'), P7 = ld('part7', 'texts'), seen = new Set();
if (P5.length !== 900) errs.push('Part 5: ' + P5.length + ' ≠ 900'); id('P5', P5, 'T5');
for (const q of P5) { const k = norm(q.q), t = q.id; if (seen.has(k) || have.has(k)) errs.push(t + ': câu trùng'); seen.add(k); opts(t, q); expl(t, q.explain); if (!/-{5,}/.test(q.q) || !q.cue || !q.q.includes(q.cue.replace(/-+/g, '-------').slice(0, 8)) && !q.q.toLowerCase().includes(q.cue.toLowerCase().slice(0, 6))) errs.push(t + ': ô trống/cue'); }
{ const sk = {}; for (const q of P5.slice(300)) sk[q.skill] = (sk[q.skill] || 0) + 1; if (Object.keys(sk).length !== 20 || Object.values(sk).some(n => n !== 30)) errs.push('Part 5 đợt 27c: cần 20 chủ đề × 30 câu, có ' + JSON.stringify(sk)); }
if (P6.length !== 80) errs.push('Part 6: ' + P6.length + ' ≠ 80'); id('P6', P6, 'T6');
for (const t of P6) { if (t.questions.length !== 4) errs.push(t.id + ': cần 4 chỗ trống'); const k = norm(t.title + t.text.slice(0, 60)); if (seen.has(k)) errs.push(t.id + ': đoạn trùng'); seen.add(k);
  t.questions.forEach((q, i) => { opts(`${t.id}.${i + 1}`, q); expl(`${t.id}.${i + 1}`, q.explain); if (q.blank !== i + 1 || !t.text.includes(`-----(${i + 1})-----`)) errs.push(`${t.id}.${i + 1}: chỗ trống không khớp bài`); }); }
if (P7.length !== 80) errs.push('Part 7: ' + P7.length + ' ≠ 80'); id('P7', P7, 'T7');
for (const t of P7) { if (t.questions.length !== 3) errs.push(t.id + ': cần 3 câu'); const k = norm(t.title + t.text.slice(0, 60)); if (seen.has(k)) errs.push(t.id + ': văn bản trùng'); seen.add(k);
  t.questions.forEach((q, i) => { const g = `${t.id}.${i + 1}`; opts(g, q); expl(g, q.explain); }); }
if (errs.length) { console.error(`✗ muse-toeic-reading-data: ${errs.length} lỗi\n` + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ muse-toeic-reading-data: Part 5 ${P5.length} · Part 6 ${P6.length} đoạn (${P6.length * 4} câu) · Part 7 ${P7.length} văn bản (${P7.length * 3} câu)`);
