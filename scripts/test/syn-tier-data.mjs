// Cổng dữ liệu đồng nghĩa phân cấp (content/lexicon/syn-tier.json, Muse đợt 15): khóa "từ#loại" có trong kho, syn ≤ 3 với tier easier|same|harder + sắc thái EN 4–16 từ,
// syn + rel = 3, w chữ thường ≤ 2 từ, không chính từ gốc/biến thể, không trùng, ex 6–20 từ chứa gốc từ, không thương hiệu/URL.
import fs from 'node:fs'; import { loadAllPlus, key } from '../lexicon/lib.mjs';
const J = JSON.parse(fs.readFileSync('content/lexicon/syn-tier.json', 'utf8')).items, fold = k => k.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), store = new Set((await loadAllPlus()).map(e => fold(key(e.row))));   // bỏ dấu: kho giữ "café#n", gói viết "cafe#n"   // kho gốc + mục mở rộng
const wc = s => (String(s || '').match(/[A-Za-z][A-Za-z'’-]*/g) || []).length, BAN = /(duolingo|babbel|chatgpt|gemini|claude|google|facebook|youtube|tiktok|netflix|https?:\/\/|www\.)/i, W = /^[a-z]+([ '-][a-z]+)?$/;
const stem = w => w.toLowerCase().replace(/(ing|ed|es|s|ly|er|est|ness|ment|ation|ion|ity)$/, '').replace(/e$/, '').replace(/(.)\1$/, '$1');
const errs = [], bad = (k, m) => errs.push(k + ': ' + m); let n = 0, missing = 0;
for (const [k, x] of Object.entries(J)) { n++; const head = k.split('#')[0]; if (!store.has(fold(k))) missing++;
  if (!Array.isArray(x.syn) || x.syn.length > 3 || !Array.isArray(x.rel) || x.syn.length + x.rel.length !== 3) { bad(k, 'syn+rel phải = 3, syn ≤ 3'); continue; }
  const seen = new Set();
  for (const s of x.syn) { if (!W.test(s.w) || s.w === head || (head.length >= 3 && stem(s.w) === stem(head)) || seen.has(s.w)) bad(k, 'syn.w "' + s.w + '"'); seen.add(s.w);
    if (!['easier', 'same', 'harder'].includes(s.tier)) bad(k, 'tier'); if (wc(s.n) < 4 || wc(s.n) > 16 || /[^\x00-\x7f’]/.test(s.n) || BAN.test(s.n)) bad(k, 'sắc thái "' + s.w + '"'); }
  for (const r of x.rel) { if (!W.test(r.w) || r.w === head || seen.has(r.w) || !['broader', 'narrower', 'related', 'partner'].includes(r.rel)) bad(k, 'rel.w "' + r.w + '"'); seen.add(r.w); }
  const lw = String(x.ex).toLowerCase(), root = head.length > 4 ? head.slice(0, head.length - 2) : head; if (wc(x.ex) < 6 || wc(x.ex) > 20 || !/[.!?]$/.test(x.ex) || !lw.includes(root) || BAN.test(x.ex)) bad(k, 'ex'); }
if (missing) errs.push(`${missing} khóa không có trong kho từ vựng`);
if (errs.length) { console.error('✗ syn-tier-data: ' + errs.length + ' lỗi\n' + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ syn-tier-data: ${n} từ#loại đồng nghĩa phân cấp, đều có trong kho`);
