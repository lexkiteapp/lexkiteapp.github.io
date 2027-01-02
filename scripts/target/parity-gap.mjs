#!/usr/bin/env node
// Khoảng cách "Ngang EN" theo ngôn ngữ đích (ROADMAP-17-12 #16): đọc content/pipeline/SCORE.md (đã commit, không mạng) → với mỗi ngôn ngữ in điểm,
// các thành phần mất điểm nhiều nhất (trọng số × (1 − %)), và điểm tối đa nếu lấp từng thành phần. Dùng: node scripts/target/parity-gap.mjs [--md] [--lang ja] [--target 85]
// Báo cáo thuần (không đổi sàn, không hạ ngưỡng). Test: scripts/test/parity-gap.mjs.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';

/** Thuần: SCORE.md → { ja: { score, parts:[{name, have, std, pct, weight, lost}] } } cho mọi mục "## Ngang EN <lang>". */
export function parse(md) {
  const out = {}, score = {};
  for (const m of md.matchAll(/^\| Ngang EN (\w+) \| \*\*([\d.]+)\*\*/gm)) score[m[1]] = +m[2];
  for (const sec of md.split(/^## /m)) {
    const h = /^Ngang EN (\w+)\s*$/m.exec(sec.split('\n')[0]); if (!h) continue;
    const parts = [];
    for (const r of sec.matchAll(/^\| (.+?) \| (\d+) \/ (\d+) \| (\d+)% \| (\d+) \|$/gm)) {
      const have = +r[2], std = +r[3], weight = +r[5], pct = Math.min(1, have / (std || 1));
      parts.push({ name: r[1].replace(/ \((chưa làm|báo cáo[^)]*)\)/g, '').replace(/\s+/g, ' ').trim(), have, std, pct, weight, lost: +(weight * (1 - pct)).toFixed(2) });
    }
    out[h[1]] = { score: score[h[1]] ?? null, parts };
  }
  return out;
}
/** Thuần: thành phần mất điểm > 0, nhiều nhất trước; need = số điểm thiếu để đạt target. */
export const gaps = (L, target = 85) => ({ score: L.score, need: Math.max(0, +(target - L.score).toFixed(1)), lost: L.parts.filter(p => p.lost > 0).sort((a, b) => b.lost - a.lost) });

function main() {
  const A = process.argv.slice(2), arg = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; }, target = +arg('--target') || 85, only = arg('--lang');
  const P = parse(fs.readFileSync('content/pipeline/SCORE.md', 'utf8')), md = A.includes('--md'), rows = [];
  for (const [l, L] of Object.entries(P)) { if (only && l !== only) continue; const g = gaps(L, target);
    rows.push(md ? `| ${l} | ${g.score} | ${g.lost.slice(0, 3).map(p => `${p.name} −${p.lost}`).join(' · ')} |` : `${l}: ${g.score} (cần +${g.need} cho ${target}) ← ${g.lost.map(p => `${p.name} ${p.have}/${p.std} −${p.lost}`).join('; ')}`); }
  console.log((md ? '| ngôn ngữ | điểm | mất điểm nhiều nhất |\n|---|---:|---|\n' : '') + rows.join('\n'));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
