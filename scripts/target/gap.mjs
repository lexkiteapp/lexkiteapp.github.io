#!/usr/bin/env node
// Đo khoảng cách "Đích <tl>" tới 95 (ROADMAP #15): đọc content/pipeline/SCORE.md (MỘT nguồn số, do content-score.mjs ghi) + đếm tệp chờ ở content/target/<tl>/.
// Mỗi thành phần: điểm mất = trọng số × (1 − có/chuẩn). Dùng: node scripts/target/gap.mjs [de zh fi] [--json]. Chỉ báo cáo, không đỏ.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const num = s => +String(s).replace(/\./g, '').replace(',', '.');

/** Bảng "## Đích <tl>" của SCORE.md → [{name, have, std, weight, lost}] (lost = điểm trọng số còn thiếu, đã chuẩn hoá về 100). */
export function parseGap(md, tl) {
  const sec = md.split(/^## /m).find(s => s.startsWith(`Đích ${tl}\n`)); if (!sec) return null;
  const rows = [...sec.matchAll(/^\| (.+?) \| (\d[\d.,]*) \/ (\d[\d.,]*) \| [\d.,]+% \| (\d+) \|$/gm)].map(m => ({ name: m[1].replace(/ \(chưa làm\)$/, ''), have: num(m[2]), std: num(m[3]), weight: +m[4] }));
  const W = rows.reduce((a, r) => a + r.weight, 0) || 1;
  return rows.map(r => ({ ...r, lost: Math.round(1000 * r.weight / W * (1 - Math.min(1, r.have / r.std))) / 10 }));
}
/** Tệp chờ của một ngôn ngữ: lõi chưa duyệt (đủ chuẩn nếu reviewed) và từ Muse chờ dịch. */
export function pending(tl, root = ROOT) {
  const d = path.join(root, 'content/target', tl), rd = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const cores = fs.existsSync(d) ? fs.readdirSync(d).filter(f => /^core-\d+\.json$/.test(f)).map(f => rd(path.join(d, f))).filter(Boolean) : [];
  const mp = path.join(d, 'muse-pending'), pend = fs.existsSync(mp) ? fs.readdirSync(mp).filter(f => f.endsWith('.json')).map(f => rd(path.join(mp, f))).filter(Boolean) : [];
  return { coreUnreviewed: cores.filter(c => c.status !== 'reviewed').reduce((a, c) => a + (c.words || []).length, 0), museWaiting: pend.reduce((a, p) => a + (p.words || []).length, 0) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const md = fs.readFileSync(path.join(ROOT, 'content/pipeline/SCORE.md'), 'utf8'), a = process.argv.slice(2), tls = a.filter(x => /^[a-z]{2}$/.test(x)), out = {};
  for (const tl of tls.length ? tls : ['de', 'zh', 'fi']) {
    const g = parseGap(md, tl); if (!g) { console.error(`✗ SCORE.md không có mục "Đích ${tl}"`); process.exit(2); }
    out[tl] = { gap: g, score: Math.round(10 * (100 - g.reduce((s, r) => s + r.lost, 0))) / 10, ...pending(tl) };
  }
  if (a.includes('--json')) console.log(JSON.stringify(out, null, 1));
  else for (const [tl, o] of Object.entries(out)) {
    console.log(`\nĐích ${tl}: ${o.score}/100 (mục tiêu ≥ 95) · lõi chờ duyệt ${o.coreUnreviewed} từ · Muse chờ dịch ${o.museWaiting} từ`);
    for (const r of [...o.gap].sort((x, y) => y.lost - x.lost)) console.log(`  −${String(r.lost).padStart(5)} điểm  ${r.name}: ${r.have}/${r.std} (trọng số ${r.weight})`);
  }
}
