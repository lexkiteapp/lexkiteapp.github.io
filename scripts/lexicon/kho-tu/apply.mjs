#!/usr/bin/env node
// Áp gói Muse "kho từ" đã qua cổng vào kho (hạng mục #22). Mặc định chỉ in kế hoạch.  node scripts/lexicon/kho-tu/apply.mjs [--write]
//   syn → content/lexicon/syn.json (CHỈ khoá chưa có) · col → content/lexicon/col.json (CHỈ khoá chưa có) · ex_en → content/lexicon/overrides.json `ex` (chỉ khi chưa có ex ghi tay).
// Sau --write: node scripts/build-lexicon.mjs --write (CI) và node scripts/lexicon/kho-thieu.mjs --write (hạ sàn).
import fs from 'node:fs'; import path from 'node:path';
const D = 'content/muse-text/kho-tu', W = process.argv.includes('--write'), J = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const syn = J('content/lexicon/syn.json'), col = J('content/lexicon/col.json'), ov = J('content/lexicon/overrides.json'), c = { syn: 0, col: 0, ex: 0, skip: 0 }, addS = {}, addC = {}, addO = {};
const files = fs.existsSync(D) ? fs.readdirSync(D).filter(f => /^kt\d+-\d+\.json$/.test(f)).sort() : [];
for (const f of files) for (const r of J(path.join(D, f)).items) {
  if (r.syn) { if (syn[r.k]) c.skip++; else { addS[r.k] = r.syn.join('|'); c.syn++; } }
  if (r.col) { if (col[r.k]) c.skip++; else { addC[r.k] = r.col.join('|'); c.col++; } }
  if (r.ex_en) { if (ov[r.k]?.ex || addO[r.k]) c.skip++; else { addO[r.k] = r.ex_en; c.ex++; } } }
console.log(`${W ? 'áp' : 'sẽ áp'}: syn ${c.syn} · col ${c.col} · ví dụ ${c.ex} · bỏ qua (đã có) ${c.skip} · ${files.length} tệp`);
// Chèn theo DÒNG để diff nhỏ, giữ định dạng tệp: syn/col xếp theo khoá (mã ký tự) – chèn đúng vị trí; overrides thêm cuối.
const KEY = /^\s*("(?:[^"\\]|\\.)*"):/, one = (k, v) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`;
const sorted = (p, add) => { if (!Object.keys(add).length) return; const L = fs.readFileSync(p, 'utf8').split('\n'), a = L.indexOf('{'), z = L.lastIndexOf('}'), body = L.slice(a + 1, z).filter(Boolean).map(l => l.replace(/,$/, ''));
  for (const [k, v] of Object.entries(add)) body.push(one(k, v)); body.sort((x, y) => { const kx = JSON.parse(KEY.exec(x)[1]), ky = JSON.parse(KEY.exec(y)[1]); return kx < ky ? -1 : kx > ky ? 1 : 0; });
  fs.writeFileSync(p, [...L.slice(0, a + 1), ...body.map((l, i) => l + (i < body.length - 1 ? ',' : '')), ...L.slice(z)].join('\n')); };
if (W) { sorted('content/lexicon/syn.json', addS); sorted('content/lexicon/col.json', addC);
  if (c.ex) { const p = 'content/lexicon/overrides.json', L = fs.readFileSync(p, 'utf8').split('\n'), z = L.lastIndexOf('}'); let b = z - 1; while (!L[b].trim()) b--; L[b] = L[b].replace(/,?$/, ','); const add = Object.entries(addO).map(([k, v], i, a) => `  ${JSON.stringify(k)}: { "ex": ${JSON.stringify(v)} }${i < a.length - 1 ? ',' : ''}`); L.splice(b + 1, 0, ...add); fs.writeFileSync(p, L.join('\n')); JSON.parse(L.join('\n')); } }
