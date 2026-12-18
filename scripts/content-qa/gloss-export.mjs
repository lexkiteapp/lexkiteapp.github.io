#!/usr/bin/env node
// Xuất lô từ có nghĩa cờ 0/1 (dịch máy/cũ chưa kiểm) của web/packs/<lang>.json để agent dịch lại theo (từ, loại, def, ví dụ, vi).
// Dùng: node scripts/content-qa/gloss-export.mjs <lang> --out DIR [--size 150] [--max N]
// Ra: DIR/<lang>-NN.json = [{k, pos, def, ex, vi, cur}] (cur = nghĩa hiện tại, chỉ để so; agent KHÔNG tin cur).
// Kết quả agent ghi DIR/<lang>-NN.out.json = {k: "nghĩa"} → node scripts/content-qa/gloss-merge.mjs <lang> DIR
import { lexFiles } from '../lib/lex-files.mjs';
import path from 'node:path';
import fs from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const lang = process.argv[2], out = arg('out', 'gloss-batches'), size = +arg('size', 150), max = +arg('max', 1e9);
globalThis.t = s => s;
const g = {};
new Function('self', fs.readFileSync('web/js/data.js', 'utf8'))(g);
const CORE = ['ngsl.js', 'ngsl3.js', 'ngsl2.js', 'tsl-a.js', 'tsl-b.js', 'topics-more.js', 'exam-vocab.js', 'exam-vocab2.js', 'exam-vocab3.js'];
const rank = f => (CORE.indexOf(f) + 1) || 99;
for (const p of lexFiles(f => !/^notes/.test(f)).sort((a, b) => rank(path.basename(a)) - rank(path.basename(b)) || path.basename(a).localeCompare(path.basename(b)))) { try { new Function('self', fs.readFileSync(p, 'utf8'))(g); } catch (e) { /* bỏ qua */ } }
const W = new Map();
for (const tp of g.IELTS_DATA.TOPICS) for (const w of tp.words || []) { const k = String(w.word || '').toLowerCase().trim(); if (k && !W.has(k)) W.set(k, w); }
const pack = JSON.parse(fs.readFileSync(`web/packs/${lang}.json`, 'utf8'));
const rows = [];
for (const [k, v] of Object.entries(pack)) {
  if (!Array.isArray(v) || v[1] >= 2) continue;
  const w = W.get(k.split('#')[0]); if (!w) continue;
  rows.push({ k, pos: w.pos || '', def: w.def || '', ex: w.ex || '', vi: w.vi || '', cur: v[0] });
}
rows.sort((a, b) => a.k.localeCompare(b.k));
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (let i = 0; i < rows.length && i / size < max; i += size) fs.writeFileSync(`${out}/${lang}-${String(++n).padStart(2, '0')}.json`, JSON.stringify(rows.slice(i, i + size)));
console.log(`${lang}: ${rows.length} từ cờ<2 → ${n} lô ${size}`);
