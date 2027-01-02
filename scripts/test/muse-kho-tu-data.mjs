#!/usr/bin/env node
// Cổng dữ liệu gói Muse "kho từ" (content/muse-text/kho-tu/kt<n>-NN.json, hạng mục #22): đối chiếu manifest (content/lexicon/kho-tu/manifest.json):
// khoá có trong gói, không lặp, đúng thứ tự; syn 1–4 mục a–z; col đúng 3 cụm chứa từ gốc; ex_en 6–18 từ + vi có dấu. Chưa có tệp nào = đạt (gói chưa về).
import fs from 'node:fs'; import path from 'node:path';
const D = 'content/muse-text/kho-tu', M = JSON.parse(fs.readFileSync('content/lexicon/kho-tu/manifest.json', 'utf8')).packs, errs = [];
const wc = s => (String(s).match(/[A-Za-z][A-Za-z'’-]*/g) || []).length, VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹẠ-ỹ]/i, BAD = /[^\x00-\x7f’‘“”—–…]|https?:|www\.|\d/;
const files = fs.existsSync(D) ? fs.readdirSync(D).filter(f => /^kt\d+-\d+\.json$/.test(f)).sort() : [], seen = new Set(); let n = 0;
const allKeys = new Map(M.flatMap(p => p.keys.map(k => [k, p.n])));
for (const f of files) { const pn = +f.match(/^kt(\d+)-/)[1]; for (const r of JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')).items) { n++; const k = r.k, tag = `${f} ${k}`, w = String(k).split('#')[0].toLowerCase(), stem = w.slice(0, Math.max(3, w.length - 2));
  if (allKeys.get(k) !== pn || seen.has(k)) errs.push(tag + ': khoá lạ/lặp/sai gói'); seen.add(k);
  if ('syn' in r) { const s = r.syn; if (!Array.isArray(s) || s.length < 1 || s.length > 4 || new Set(s).size !== s.length || s.some(x => !/^[a-z][a-z' -]{1,24}$/.test(x) || x === w)) errs.push(tag + ': syn'); }
  if ('col' in r) { const c = r.col; if (!Array.isArray(c) || c.length !== 3 || new Set(c).size !== 3 || c.some(x => wc(x) < 2 || wc(x) > 5 || BAD.test(x) || !x.toLowerCase().includes(stem))) errs.push(tag + ': col'); }
  if ('ex_en' in r) { const e = r.ex_en, c = wc(e); if (c < 6 || c > 18 || !/[.?!]$/.test(e) || BAD.test(e) || !e.toLowerCase().includes(stem) || !VI.test(r.vi || '')) errs.push(tag + ': ex_en/vi'); } } }
for (const p of M) { const got = p.keys.filter(k => seen.has(k)); const order = got.join('|') === [...seen].filter(k => allKeys.get(k) === p.n).join('|'); if (got.length && !order) errs.push(`gói ${p.n}: sai thứ tự`); }
if (errs.length) { console.error(`✗ muse-kho-tu-data: ${errs.length} lỗi\n` + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ muse-kho-tu-data: ${n} mục đã về / ${allKeys.size} giao (${files.length} tệp)`);
