#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
// Gói ảnh cho ngôn ngữ đích (es/fr/pt/de/zh/ko/ja): từ đích → nghĩa tiếng Anh `gl.en` → khoá kho `en#loại`; CHƯA có ảnh thì vào gói. 0 mạng, chỉ đọc.
//   node scripts/vocab-img/tl-pack.mjs --out <dir> [--part 200] [--start 300] [--concrete-first]
// Ưu tiên: danh từ → tính từ → động từ → trạng từ, rồi hạng tần suất thấp trước (rank). Ra: part-NN.json (n = số thứ tự, tên tệp trả về n.png; id = en#loại; ví dụ + từ đích các ngôn ngữ dùng nó), MUCLUC.md.
// LƯU Ý cổng "ảnh ngoài kho từ" (coverage.mjs): khoá en#loại phải có trong kho từ tiếng Anh trước khi nạp – nạp ảnh chưa có nghĩa tương ứng bị chặn.
import fs from 'fs';
import path from 'path';

const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const POS = { noun: 'n', n: 'n', verb: 'v', v: 'v', adj: 'adj', adjective: 'adj', adv: 'adv', adverb: 'adv' };
const ORDER = { n: 0, adj: 1, v: 2, adv: 3 };
export function need(root = '.') {
  const img = JSON.parse(fs.readFileSync(path.join(root, 'content/lexicon/img.json'), 'utf8')).items, M = new Map();
  for (const tl of ['es', 'fr', 'pt', 'de', 'zh', 'ko', 'ja']) {
    const dir = path.join(root, 'content/target', tl);
    for (const f of fs.readdirSync(dir).filter(f => /^core-.*\.json$/.test(f) && !/review|report/.test(f))) {
      let W; try { W = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).words || []; } catch { continue; }
      for (const x of W) {
        const pos = POS[x.pos]; if (!pos) continue;
        const en = String((x.gl && x.gl.en) || '').toLowerCase().split(';')[0].split(',')[0].split('(')[0].trim().replace(/^(to|a|an|the)\s+/, '');
        if (!en || /\s/.test(en)) continue; const k = `${en}#${pos}`; if (img[k]) continue;
        const e = M.get(k) || { id: k, word: en, pos, rank: 9e9, cefr: x.cefr || '', example: (x.ex && x.ex.en) || '', tl: {} };
        e.rank = Math.min(e.rank, x.rank || 9e9); e.tl[tl] = x.word; if (!e.example) e.example = (x.ex && x.ex.en) || ''; M.set(k, e);
      }
    }
  }
  return [...M.values()].sort((a, b) => ORDER[a.pos] - ORDER[b.pos] || a.rank - b.rank || (a.id < b.id ? -1 : 1));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = arg('out'); if (!out) { console.error('--out <dir>'); process.exit(2); }
  const N = +(arg('part') || 200), S = +(arg('start') || 300), list = need('.'); fs.mkdirSync(out, { recursive: true });
  let md = `# Gói ảnh ngôn ngữ đích – ${list.length} nghĩa tiếng Anh chưa có ảnh (dùng chung 7 ngôn ngữ) · ${Math.ceil(list.length / N)} phần ≤ ${N}\n\n| Phần | Số ảnh | n | Loại | Ví dụ |\n|---|---|---|---|---|\n`;
  for (let i = 0; i < list.length; i += N) {
    const L = list.slice(i, i + N), nn = String(i / N + 1).padStart(2, '0');
    const rows = L.map((e, j) => ({ n: String(S + i + j).padStart(4, '0'), id: e.id, word: e.word, pos: e.pos, example: e.example, cefr: e.cefr, target_words: e.tl }));
    fs.writeFileSync(path.join(out, `part-${nn}.json`), JSON.stringify(rows, null, 1) + '\n');
    md += `| ${nn} | ${L.length} | ${rows[0].n}–${rows[rows.length - 1].n} | ${[...new Set(L.map(e => e.pos))].join('/')} | ${L.slice(0, 3).map(e => e.id).join(', ')}… |\n`;
  }
  fs.writeFileSync(path.join(out, 'MUCLUC.md'), md); console.log(md);
}
