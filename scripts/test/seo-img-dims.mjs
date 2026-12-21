// 🧪 Cổng Core Web Vitals (CLS) cho trang SEO: mọi <img> do bộ dựng trang tĩnh/SEO sinh ra hoặc nằm sẵn trong web/*.html phải có width + height (trình duyệt giữ chỗ → không nhảy bố cục).
// Chỉ-tăng: số <img> thiếu kích thước không vượt sàn scripts/test/seo-img-dims.floor (còn 1 = ảnh markdown ![](url) của bài blog: bộ dựng không biết kích thước ảnh ngoài). Không mạng.
import fs from 'node:fs';
const SRC = ['scripts/build-blog.mjs', 'scripts/build-authority.mjs', 'scripts/build-go.mjs', 'scripts/build-legal.mjs', 'scripts/build-seo-pages.mjs', 'scripts/build-seo-verbs.mjs', 'scripts/build-landing.mjs', 'scripts/build-tools.mjs', 'scripts/build-install-links.mjs', 'scripts/lib/site-layout.mjs', 'scripts/lib/samples-ui.mjs'];
const HTML = ['web/index.html', 'web/privacy.html', 'web/schools.html', ...fs.readdirSync('web').filter(d => /^[a-z]{2}$/.test(d) && fs.existsSync(`web/${d}/index.html`)).map(d => `web/${d}/index.html`)];
let n = 0, missing = [];
for (const f of [...SRC, ...HTML]) { if (!fs.existsSync(f)) continue; for (const m of fs.readFileSync(f, 'utf8').matchAll(/<img\b[^>]*>/g)) { n++; if (!/\bwidth=/.test(m[0]) || !/\bheight=/.test(m[0])) missing.push(`${f}: ${m[0].slice(0, 90)}`); } }
const floor = +fs.readFileSync('scripts/test/seo-img-dims.floor', 'utf8').trim();
if (missing.length > floor) { console.log(`✗ seo-img-dims: ${missing.length} <img> thiếu width/height > sàn ${floor} (chống CLS)`); missing.forEach(x => console.log('  ' + x)); process.exit(1); }
console.log(`✓ seo-img-dims: ${n} <img>, thiếu kích thước ${missing.length} ≤ sàn ${floor}`);
