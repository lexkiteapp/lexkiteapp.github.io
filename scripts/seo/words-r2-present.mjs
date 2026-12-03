#!/usr/bin/env node
// Sổ trang ĐÃ có trên R2 lexkite-words → content/seo/words-r2-present.json (docs/SEO-ARCH.md §4d). CHỈ ĐỌC R2: 1 lượt GET _words/manifest.json (Class B),
// chạy được cả khi R2 đóng băng ($0 guard chặn GHI, không chặn đọc). build-seo-pages.mjs dùng sổ để không liệt kê trang chưa lên R2 (404) trong sitemap/hreflang.
// Dùng (CI): node scripts/seo/words-r2-present.mjs   · --from <manifest.json>: dựng sổ từ tệp sổ có sẵn (test/khôi phục)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { r2Config, r2Get } from '../lib/media-store.mjs';
import { PRESENT_FILE } from '../lib/words-r2.mjs';
export function presentOf(manifest) {
  const langs = {};
  for (const k of Object.keys(manifest)) { const m = /^([a-z]{2})\/(words\/.+\.html)$/.exec(k); if (m) (langs[m[1]] = langs[m[1]] || []).push(m[2]); }
  for (const l of Object.keys(langs)) langs[l].sort();
  return { v: 1, note: 'Khoá trang có trên R2 lexkite-words theo _words/manifest.json – scripts/seo/words-r2-present.mjs', langs: Object.fromEntries(Object.keys(langs).sort().map(l => [l, langs[l]])) };
}
export const serialize = d => '{"v":1,"note":' + JSON.stringify(d.note) + ',"langs":{\n' + Object.entries(d.langs).map(([l, a]) => JSON.stringify(l) + ':[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]').join(',\n') + '\n}}\n';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--from');
  let man;
  if (i > 0) man = JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8'));
  else {
    const cfg = r2Config({ ...process.env, R2_BUCKET: 'lexkite-words' }, { stateFile: '/dev/null' }); // đọc thôi → bỏ qua cờ đóng băng (cờ chỉ chặn ghi)
    if (!cfg) { console.error('✗ words-r2-present: thiếu khoá S3'); process.exit(1); }
    const m = await r2Get(cfg, '_words/manifest.json'); if (!m) { console.error('✗ words-r2-present: không đọc được _words/manifest.json'); process.exit(1); }
    man = JSON.parse(m.toString());
  }
  const d = presentOf(man), n = Object.values(d.langs).reduce((s, a) => s + a.length, 0);
  if (n < 1000) { console.error(`✗ words-r2-present: sổ chỉ có ${n} trang – không ghi`); process.exit(1); }
  fs.writeFileSync(PRESENT_FILE, serialize(d));
  console.log(`✓ words-r2-present: ${n} trang / ${Object.keys(d.langs).length} ngôn ngữ → ${PRESENT_FILE}`);
}
