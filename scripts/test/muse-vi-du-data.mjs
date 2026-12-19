#!/usr/bin/env node
// Cổng dữ liệu 1.200 ví dụ tự nhiên (content/muse-text/vi-du/ex-NN.json, Muse đợt 17): khoá từ#loại duy nhất, câu 5–16 từ chứa từ gốc (hoặc dạng biến cách),
// kết thúc . ? !, có bản dịch Việt có dấu, không trùng câu giữa các mục và không trùng ví dụ đã có trong kho mở rộng (content/lexicon/expand).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('../../content/muse-text/vi-du/', import.meta.url)), VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹẠ-ỹ]/i, errs = [];
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length, norm = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
const have = new Set(); const ED = 'content/lexicon/expand/'; if (fs.existsSync(ED)) for (const f of fs.readdirSync(ED).filter(f => f.endsWith('.json'))) { try { for (const e of Object.values(JSON.parse(fs.readFileSync(ED + f, 'utf8')).items || {})) for (const x of e.ex || []) have.add(norm(x)); } catch { /* lô lỗi do cổng khác báo */ } }
const keys = new Set(), sents = new Set(); let n = 0;
for (const f of fs.readdirSync(D).filter(f => /^ex-\d+\.json$/.test(f)).sort()) for (const r of JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')).items) { n++; const k = r.k, tag = `${f} ${k}`;
  if (!/^[a-z][a-z' -]*#(n|v|adj|adv|prep|conj|pron|det)$/.test(k) || keys.has(k)) errs.push(tag + ': khoá sai/trùng'); keys.add(k);
  const w = wc(r.ex_en); if (w < 5 || w > 16 || !/[.?!]$/.test(r.ex_en || '')) errs.push(`${tag}: ex_en ${w} từ/không dấu kết`);
  const stem = k.split('#')[0].replace(/(e|y)$/, ''); if (!norm(r.ex_en).includes(stem.slice(0, Math.max(3, stem.length - 1)))) errs.push(tag + ': câu không chứa từ');
  if (!VI.test(r.vi || '') || wc(r.vi) < 3) errs.push(tag + ': vi thiếu/không dấu');
  const s = norm(r.ex_en); if (sents.has(s) || have.has(s)) errs.push(tag + ': câu trùng'); sents.add(s); }
if (n !== 1200) errs.push(`${n} mục ≠ 1200`);
if (errs.length) { console.error(`✗ muse-vi-du-data: ${errs.length} lỗi\n` + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ muse-vi-du-data: ${n} ví dụ tự nhiên (5–16 từ, có bản dịch Việt, không trùng kho)`);
