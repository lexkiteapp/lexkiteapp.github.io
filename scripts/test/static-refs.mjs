// Cổng tham chiếu tĩnh không gãy (không cần build): mọi tệp NGUỒN được trỏ tới bằng đường dẫn có đuôi tệp phải tồn tại trong web/:
//  (1) SHELL của web/sw.js (thiếu 1 tệp → cache.addAll lỗi → service worker không cài được, mất ngoại tuyến);
//  (2) href/src/poster trong web/**/*.html (tính <base href> của trang) + url() trong web/css/**/*.css.
// Bỏ qua: URL ngoài, data:, đường dẫn có biến (${…}, {…}), trang sạch không đuôi (do build sinh – đã có links-js/seo-sitemap trên dist), web/cpack|packs (gói sinh).
// Ngưỡng: 0 – không baseline (hiện trạng sạch), nên mọi tham chiếu gãy mới đều đỏ. Chạy: node scripts/test/static-refs.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const files = execFileSync('git', ['ls-files', 'web'], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean), exist = new Set(files);
const EXT = /\.(js|mjs|css|png|jpe?g|webp|avif|svg|ico|json|woff2?|mp3|mp4|webm|wav|txt|xml|webmanifest|gif)$/i;
const errs = []; let checked = 0;
const skip = u => /^(https?:|\/\/|mailto:|tel:|data:|javascript:|blob:|#)/i.test(u) || /[${}<>+]/.test(u);
const resolve = (from, u, base) => { const clean = u.split(/[?#]/)[0]; return path.posix.normalize(clean.startsWith('/') ? 'web' + clean : path.posix.join(base || path.posix.dirname(from), clean)); };
const check = (from, u, base) => { if (!u || skip(u)) return; const clean = u.split(/[?#]/)[0]; if (!EXT.test(clean)) return; checked++; const p = resolve(from, u, base); if (!exist.has(p)) errs.push(`${from}: trỏ tới ${u} → ${p} không có trong web/`); };
// (1) SHELL của sw.js
{ const sw = fs.readFileSync('web/sw.js', 'utf8'), m = sw.match(/const SHELL = \[([\s\S]*?)\];/); if (!m) errs.push('web/sw.js: không thấy mảng SHELL'); else for (const e of m[1].matchAll(/'([^']+)'/g)) check('web/sw.js', e[1]); }
// (2) html + css
for (const f of files) {
  if (/^web\/(cpack|packs)\//.test(f)) continue;
  if (f.endsWith('.html')) {
    const s = fs.readFileSync(f, 'utf8'), b = s.match(/<base\s+href="([^"]*)"/i), base = b ? (b[1].startsWith('/') ? 'web' + b[1] : path.posix.join(path.posix.dirname(f), b[1])) : null;
    for (const m of s.matchAll(/<(?:link|script|img|source|video|audio)\b[^>]*?\b(?:href|src|poster)="([^"]+)"/gi)) check(f, m[1], base);
  } else if (f.endsWith('.css')) { for (const m of fs.readFileSync(f, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)/g)) check(f, m[1]); }
}
if (errs.length) { console.error(`✗ static-refs: ${errs.length} tham chiếu gãy\n  - ` + [...new Set(errs)].slice(0, 40).join('\n  - ')); process.exit(1); }
console.log(`✓ static-refs: ${checked} tham chiếu tĩnh (SHELL sw.js, html, css url()) đều trỏ tới tệp có thật`);
