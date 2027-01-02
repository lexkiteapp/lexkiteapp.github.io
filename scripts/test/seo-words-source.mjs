// 🧪 Trang từ "mỏng" đo TỪ NGUỒN (không cần dist): chạy đúng bodyOf() + measure()/deep() của builder cho mọi từ ứng viên index (idxW) của 15 ngôn ngữ.
// Cổng chỉ-tăng (docs/specs/seo-words-depth.md §4): số trang dày (vào sitemap) mỗi ngôn ngữ không được GIẢM dưới sổ content/seo/words-deep-floor.json,
// và tỉ lệ mỏng/ứng viên không được TĂNG quá sổ. Làm dày dữ liệu → chạy `node scripts/test/seo-words-source.mjs --write` để nâng sổ (không bao giờ hạ).
import fs from 'node:fs';
import { setOf, idxW, bodyOf } from '../lib/seo-words.mjs';
import { measure, deep, DEPTH_MIN } from '../lib/word-depth.mjs';
const F = 'content/seo/words-deep-floor.json', write = process.argv.includes('--write');
const old = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : { min: DEPTH_MIN, langs: {} };
const cur = {};
for (const l of Object.keys(setOf)) {
  let cand = 0, dense = 0, near = 0;
  for (const e of setOf[l]) { if (!idxW[l].has(e)) continue; cand++; const m = measure(bodyOf(l, e).body); if (deep(m)) dense++; else if (m.words >= DEPTH_MIN.words * 0.8) near++; }
  cur[l] = { cand, deep: dense, near };
}
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗ ' + m); } };
for (const [l, c] of Object.entries(cur)) {
  const o = old.langs[l]; if (!o) { ok(write, `${l}: chưa có trong sổ (chạy --write)`); continue; }
  ok(c.deep >= o.deep, `${l}: trang dày ${c.deep} < sổ ${o.deep} (không được giảm số trang dày)`);
  ok(c.cand - c.deep <= Math.max(0, o.cand - o.deep) + Math.max(0, c.cand - o.cand), `${l}: số trang mỏng ${c.cand - c.deep} tăng so với sổ ${o.cand - o.deep} (ứng viên ${o.cand}→${c.cand})`);
}
ok(DEPTH_MIN.words >= (old.min?.words ?? 0) && DEPTH_MIN.blocks >= (old.min?.blocks ?? 0), 'DEPTH_MIN bị hạ so với sổ');
if (write && !fails) {
  const langs = {}; for (const [l, c] of Object.entries(cur)) { const o = old.langs[l]; langs[l] = o && o.deep > c.deep ? o : c; }
  fs.writeFileSync(F, JSON.stringify({ _: 'Sổ chỉ-tăng trang từ dày đo từ nguồn (scripts/test/seo-words-source.mjs --write). near = mỏng nhưng ≥ 80 % ngưỡng chữ (ứng viên làm dày).', min: DEPTH_MIN, langs }, null, 1) + '\n');
}
for (const [l, c] of Object.entries(cur)) console.log(`  ${l}: ứng viên ${c.cand} · dày ${c.deep} · mỏng ${c.cand - c.deep} (gần ngưỡng ${c.near})`);
console.log(fails ? `✗ seo-words-source: ${fails}/${n} lỗi` : `✓ seo-words-source: ${n} kiểm tra`);
process.exit(fails ? 1 : 0);
