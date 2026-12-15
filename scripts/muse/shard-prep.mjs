#!/usr/bin/env node
// Chia lô CSV Muse thành N shard (xoay vòng theo lô): <out>/s<i>/csv/<lô>.csv + emma|james/<khóa>.mp3 lấy từ <root>/phan*/emma_james/. In số tệp mỗi shard.
//   node scripts/muse/shard-prep.mjs <csvDir> <tiền tố lô, cách nhau dấu phẩy: F-loigiaovien,T0,T1 | T0-001> <N> <root> <out>   (tiền tố khớp đúng tên lô hoặc `<tiền tố>-…`)
import fs from 'node:fs'; import path from 'node:path';
const [csvDir, re, n, root, out] = process.argv.slice(2), N = +n, pre = re.split(',').map(x => x.trim()).filter(Boolean);   // tiền tố (không dựng RegExp từ tham số – CodeQL)
const los = fs.readdirSync(csvDir).filter(f => f.endsWith('.csv')).map(f => f.slice(0, -4)).filter(l => pre.some(p => l === p || l.startsWith(p + '-'))).sort();
if (!los.length) { console.error('không có lô khớp ' + re); process.exit(1); }
const idx = new Map(); for (const p of fs.readdirSync(root).filter(d => /^phan/.test(d))) for (const v of ['emma', 'james']) { const d = path.join(root, p, 'emma_james', v); if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) idx.set(`${v}/${f}`, path.join(d, f)); }
const csvRows = f => { const s = fs.readFileSync(f, 'utf8').replace(/^﻿/, ''), rows = []; let r = [], c = '', q = false; for (let i = 0; i <= s.length; i++) { const ch = s[i]; if (q) { if (ch === '"' && s[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n' || ch === undefined) { if (c || r.length) { r.push(c); rows.push(r); } r = []; c = ''; } else if (ch !== '\r') c += ch; } return rows; };
const miss = []; const cnt = Array(N).fill(0);
los.forEach((lo, j) => { const i = j % N, S = path.join(out, 's' + i); fs.mkdirSync(path.join(S, 'csv'), { recursive: true }); fs.copyFileSync(path.join(csvDir, lo + '.csv'), path.join(S, 'csv', lo + '.csv'));
  const rows = csvRows(path.join(csvDir, lo + '.csv')), H = rows.shift(), k = H.indexOf('ten_tep_dich');
  for (const r of rows) { const f = r[k], src = idx.get(f); if (!src) { miss.push(f); continue; } fs.mkdirSync(path.join(S, path.dirname(f)), { recursive: true }); fs.copyFileSync(src, path.join(S, f)); cnt[i]++; } });
console.log(JSON.stringify({ lo: los.length, shard: cnt, missing: miss.length }));
if (miss.length) { console.error('thiếu: ' + miss.slice(0, 5).join(' ')); process.exit(2); }
