#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
// Dựng GÓI PROMPT cho Muse AI (chủ chạy tay) từ nghĩa còn thiếu / ảnh hạng icon – 0 mạng, 0 credit.
//   node scripts/vocab-img/muse-pack.mjs --out <thư mục> [--lot 100] [--exclude 'a#n,b#v'] [--exclude-pack <thư mục vimgpack>]
// Ưu tiên: (1) nghĩa chưa có ảnh không phải hư từ, (2) ảnh hạng icon emoji (nâng thành ảnh cảnh), (3) hư từ (cảnh quan hệ/không gian) – mỗi nhóm CEFR A1→C2 rồi A→Z.
// Ra: <out>/lot-NN.txt (mỗi dòng 'STT | TÊN TỆP | prompt'), part-NN.json (n = tên tệp không đuôi, id = từ#loại → owner_import.py stage), PROMPT.txt, MUCLUC.md.
// Tên tệp = muse.mjs fileKey (<từ-slug>__<loại>.png) → cùng đường nạp. Prompt giữ phong cách lô VOC đã duyệt.
import fs from 'fs';
import path from 'path';
import { rd, key, normPos, loadAllPlus } from '../lexicon/lib.mjs';
import { fileKey } from './muse.mjs';
import { FUNC } from './coverage.mjs';

const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const STYLE = 'Create ONE wordless flat vector icon-style illustration, square 1:1. One clear centered composition, fully visible, simple geometric shapes, soft rounded edges, clean outlines, limited palette of deep teal, warm orange, golden yellow, soft pink and cream. Plain solid light cream background, generous empty space, purely pictorial, friendly, culturally neutral, suitable for young children.';
export const TAIL = 'Choose a recognizable object or a compact everyday scene that represents this specific sense. Express the meaning through visible objects, actions and relationships; for abstract concepts, use a representative contextual scene. Render the scene pictorially: NO text, letters, numbers, signs, logos or speech bubbles anywhere. At most two people with clear faces. Keep the composition simple (about 12 objects at most, large flat colour areas, no fine patterns, no crowds) so it still reads when shrunk to 96–160 px and compressed under 6 KB.';
const REL = 'This is a function word: show the relationship it expresses with two or three large simple objects and one clear spatial or logical relation (for example a ball IN a box, a bird ON a branch), never the letters.';
export const prompt = (e) => `${STYLE} Illustrate the specific meaning of “${e.word}” (${e.pos}): ${e.def || e.vi}. Use this example as the scene context: “${e.ex}” ${FUNC.has(normPos(e.pos)) ? REL + ' ' : ''}${TAIL}`;

export async function build({ exclude = new Set() } = {}) {
  const rows = (await loadAllPlus()).map(e => e.row), IMG = JSON.parse(rd('content/lexicon/img.json')).items, seen = new Set(), all = [];
  for (const r of rows) {
    const k = key(r); if (seen.has(k) || exclude.has(k)) continue; seen.add(k);
    const it = IMG[k], tier = it && it.src && it.src.tier, pos = normPos(r[2]);
    const grp = !it ? (FUNC.has(pos) ? 3 : 1) : tier === 'icon' ? 2 : 0; if (!grp) continue;
    all.push({ k, grp, lv: r[8] || 'C2', word: r[0], pos: r[2], vi: r[3], def: r[4], ex: r[5], file: fileKey(k) + '.png' });
  }
  const lvi = l => (LV.includes(l) ? LV.indexOf(l) : 9);
  return all.sort((a, b) => a.grp - b.grp || lvi(a.lv) - lvi(b.lv) || (a.k < b.k ? -1 : 1));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = arg('out'); if (!out) { console.error('--out <thư mục>'); process.exit(2); }
  const LOT = +(arg('lot') || 100), ex = new Set((arg('exclude') || '').split(',').filter(Boolean));
  if (arg('exclude-pack')) for (const f of fs.readdirSync(arg('exclude-pack')).filter(f => /^part-.*\.json$/.test(f))) for (const e of JSON.parse(fs.readFileSync(path.join(arg('exclude-pack'), f), 'utf8'))) ex.add(e.id);
  const list = await build({ exclude: ex }); fs.mkdirSync(out, { recursive: true });
  const names = new Set(); for (const e of list) { if (names.has(e.file)) throw new Error('trùng tên tệp ' + e.file); names.add(e.file); }
  const lots = []; for (let i = 0; i < list.length; i += LOT) lots.push(list.slice(i, i + LOT));
  const GN = { 1: 'nghĩa CHƯA có ảnh (không phải hư từ)', 2: 'ảnh hạng icon emoji → nâng thành ảnh cảnh', 3: 'hư từ (cảnh quan hệ/không gian; đã có ô khái niệm SVG dự phòng)' };
  let md = `# Mục lục gói Muse – ${list.length} ảnh · ${lots.length} lô (≤ ${LOT}/lô)\n\n| Lô | Số ảnh | STT | Nhóm | Cấp |\n|---|---|---|---|---|\n`;
  lots.forEach((L, i) => {
    const nn = String(i + 1).padStart(2, '0'), base = i * LOT;
    fs.writeFileSync(path.join(out, `lot-${nn}.txt`), L.map((e, j) => `${String(base + j + 1).padStart(4, '0')} | ${e.file} | ${prompt(e)}`).join('\n') + '\n');
    fs.writeFileSync(path.join(out, `part-${nn}.json`), JSON.stringify(L.map(e => ({ n: e.file.replace(/\.png$/, ''), id: e.k, word: e.word, pos: e.pos, example: e.ex })), null, 1) + '\n');
    const gs = [...new Set(L.map(e => e.grp))].map(g => GN[g]).join(' + '), ls = [...new Set(L.map(e => e.lv))].sort((a, b) => lvi2(a) - lvi2(b)).join('/');
    md += `| ${nn} | ${L.length} | ${base + 1}–${base + L.length} | ${gs} | ${ls} |\n`;
  });
  fs.writeFileSync(path.join(out, 'MUCLUC.md'), md);
  console.log(md);
}
function lvi2(l) { return LV.includes(l) ? LV.indexOf(l) : 9; }
