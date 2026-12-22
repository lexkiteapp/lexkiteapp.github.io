#!/usr/bin/env node
// Cổng dữ liệu 60 bài đọc B1–C1 (content/muse-text/bai-doc/doc-<cấp>-<n>.json, Muse đợt 16): 20 bài/cấp, độ dài theo cấp, đúng 5 câu MCQ
// (4 phương án khác nhau, 1 đáp án, giải thích tiếng Việt cho đáp án + 3 phương án sai), id/tiêu đề không trùng nhau và không trùng bài đọc đã có.
// + luật chung scripts/content-qa/muse-lint.mjs (kiểm đột biến 21/12) và cổng đúng cấp level-fit cho từng bài (baseline chỉ giảm).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { mcq, mcqSet, passage, readBase, stale } from '../content-qa/muse-lint.mjs';
import { check, buildLex } from '../content-qa/level-fit.mjs';
const D = fileURLToPath(new URL('../../content/muse-text/bai-doc/', import.meta.url)), WC = { B1: [170, 240], B2: [210, 270], C1: [250, 320] };
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length, VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ\u1ea0-\u1ef9]/i, errs = [];
const have = new Set(); for (const f of fs.readdirSync('web/cpack/readings')) for (const m of fs.readFileSync('web/cpack/readings/' + f, 'utf8').matchAll(/"title":\s*"([^"]+)"|\btitle:\s*'([^']+)'/g)) have.add((m[1] || m[2]).toLowerCase().trim());
const FILES = fs.readdirSync(D).filter(f => /^doc-.*\.json$/.test(f)).sort().map(f => [`bai-doc/${f}`, JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')).passages]), P = FILES.flatMap(x => x[1]), BASE = readBase();
const ids = new Set(), titles = new Set(), cnt = {};
for (const p of P) { const id = p.id; cnt[p.level] = (cnt[p.level] || 0) + 1;
  if (!/^RD-(B1|B2|C1)-\d{3}$/.test(id) || id.slice(3, 5) !== p.level || ids.has(id)) errs.push(id + ': id sai/trùng'); ids.add(id);
  const t = String(p.title).toLowerCase().trim(); if (titles.has(t) || have.has(t)) errs.push(id + ': tiêu đề trùng'); titles.add(t);
  const w = wc(p.text), r = WC[p.level]; if (!r || w < r[0] || w > r[1]) errs.push(`${id}: ${w} từ ngoài ${r}`);
  if (!VI.test(p.summaryVi || '') || /[^\x00-\x7fÀ-ỹ’‘“”—–…]/.test(p.text) ) errs.push(id + ': summaryVi/ký tự lạ');
  if ((p.questions || []).length !== 5) errs.push(id + ': cần 5 câu');
  for (const [i, q] of (p.questions || []).entries()) { const o = q.options || [], tag = `${id}.q${i + 1}`;
    if (!q.q || o.length !== 4 || new Set(o.map(x => String(x).toLowerCase())).size !== 4 || !(q.answer >= 0 && q.answer < 4)) errs.push(tag + ': khuôn/đáp án');
    errs.push(...mcq(tag, q));
    const e = q.explain || {}; if (!VI.test(e.correct || '') || (e.distractors || []).length !== 3 || e.distractors.some(x => !VI.test(x))) errs.push(tag + ': giải thích VI (đáp án + 3 sai)'); } }
for (const p of P) errs.push(...passage(p.id, p));
for (const [tag, ps] of FILES) errs.push(...mcqSet(tag, ps.flatMap(p => p.questions || []), BASE));
errs.push(...stale(BASE.long, new Set(FILES.map(x => x[0])), 'bai-doc/'));
// đúng cấp: ≥ 95 % từ trong cấp, không từ vượt > 1 bậc (cùng luật bài đọc trong app); bài đỏ có sẵn ở baseline.level, chỉ giảm
errs.push(...check(P.map(p => ({ id: p.id, level: p.level, text: p.text, taught: new Set() })), await buildLex(), BASE.level || {}).errs);
for (const l of ['B1', 'B2', 'C1']) if (cnt[l] !== 20) errs.push(`cấp ${l}: ${cnt[l]} bài ≠ 20`);
if (errs.length) { console.error(`✗ muse-bai-doc-data: ${errs.length} lỗi\n` + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ muse-bai-doc-data: ${P.length} bài đọc B1–C1 (20/cấp), 5 câu MCQ + giải thích VI`);
