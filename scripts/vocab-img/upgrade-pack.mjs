#!/usr/bin/env node
// Hàng đợi NÂNG ẢNH nghĩa từ cho Muse: ảnh scene Lexkite (CF/FLUX) điểm vision thấp nhất, từ cụ thể (n/v/adj), cấp A1→B2, bỏ hư từ + nghĩa nhạy cảm.
//   node scripts/vocab-img/upgrade-pack.mjs --out <rows.json> [--n 300] [--exclude-dir <thư mục có part-*.json đã giao>]
// Ảnh Muse thay ảnh cũ cùng nghĩa (owner_import.py stage/index --by Muse). 0 mạng.
import fs from 'fs';
import path from 'path';
import { rd, key, normPos, loadAllPlus } from '../lexicon/lib.mjs';
import { prompt } from './muse-pack.mjs';
import { fileKey } from './muse.mjs';
import { FUNC } from './coverage.mjs';
const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const SENS = /^(suicide|massacre|behead|genocide|rape|sex|sexy|naked|nude|porn|murder|kill|corpse|terror|bomb|gun|weapon|drug|cocaine|alcohol|drunk|cigarette|smoke|vagina|penis|breast|buttock|erotic|torture|slave|racist|nazi|abortion|devil|hell|curse|damn)/i;
const LV = ['A1', 'A2', 'B1'];
const ex = new Set(); for (const d of (arg('exclude-dir') || '').split(',').filter(Boolean)) for (const f of fs.readdirSync(d).filter(f => /^part-.*\.json$/.test(f))) for (const e of JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))) ex.add(e.id);
const IMG = JSON.parse(rd('content/lexicon/img.json')).items, seen = new Set(), all = [];
for (const r of (await loadAllPlus()).map(e => e.row)) {
  const k = key(r); if (seen.has(k) || ex.has(k)) continue; seen.add(k);
  const it = IMG[k], pos = normPos(r[2]); if (!it || !it.src || it.src.by !== 'Lexkite' || !it.q || typeof it.q.score !== 'number') continue;
  if (!['n', 'v', 'adj'].includes(pos) || FUNC.has(pos) || SENS.test(r[0]) || !LV.includes(r[8])) continue;
  all.push({ k, sc: it.q.score, lv: r[8], word: r[0], pos: r[2], vi: r[3], def: r[4], ex: r[5], file: fileKey(k) + '.png' });
}
all.sort((a, b) => a.sc - b.sc || (a.k < b.k ? -1 : 1));
const out = all.slice(0, +(arg('n') || 300)).map(e => ({ file: e.file, id: e.k, word: e.word, pos: e.pos, score: e.sc, lv: e.lv, prompt: prompt(e) }));
fs.writeFileSync(arg('out'), JSON.stringify(out, null, 1)); console.log(out.length, 'từ; điểm', out[0].score, '→', out[out.length - 1].score, '| ví dụ:', out.slice(0, 12).map(e => e.id).join(' '));
