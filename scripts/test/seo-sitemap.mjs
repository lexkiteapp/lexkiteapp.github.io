// Chặn lỗi GSC "Excluded by 'noindex'" và "Duplicate, Google chose different canonical":
// mọi URL trong sitemap (đọc từ dist/) phải: không noindex (meta), có canonical = chính nó, hreflang (nếu có) chứa chính nó.
// Dùng: node scripts/test/seo-sitemap.mjs [dist]
import fs from 'fs'; import path from 'path';
const D = process.argv[2] || 'dist', ORIGIN = 'https://lexkite.com';
if (!fs.existsSync(path.join(D, 'sitemap.xml'))) { console.log(`⚠ seo-sitemap: không có ${D}/sitemap.xml (chưa build) – bỏ qua`); process.exit(0); }
const locs = x => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const W = process.argv[3] || 'dist-words'; // trang từ ở R2 (docs/specs/words-off-pages.md): dist-words/ – kiểm cùng luật, không nằm trong dist
const root = f => (fs.existsSync(path.join(D, f)) || !fs.existsSync(path.join(W, f)) ? D : W);
const rd = f => fs.readFileSync(path.join(root(f), f), 'utf8');
let files = ['sitemap.xml'], urls = [];
const ext = []; // sitemap do Worker phục vụ (sitemap-dict-*: dict-pages.mjs + live-audit.mjs kiểm) – không có trong dist
// Tầng index (docs/specs/seo-index-tiers.md): index chỉ liệt kê sitemap-tier-*.xml (bản sao một phần) → kiểm MỌI sitemap họ trang (đủ A+B+C), không chỉ tầng mở
const fam = () => fs.readdirSync(D).filter(f => /^sitemap-[\w-]+\.xml$/.test(f) && !/^sitemap-tier-/.test(f));
for (const f of files) { if (/^sitemap-tier-/.test(f)) { for (const x of fam()) if (!files.includes(x)) files.push(x); continue; } if (!fs.existsSync(path.join(D, f))) { ext.push(f); continue; } const x = rd(f); if (x.includes('<sitemapindex')) files.push(...locs(x).map(u => u.replace(ORIGIN + '/', ''))); else urls.push(...[...x.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1])); }
const hdr = fs.existsSync(path.join(D, '_headers')) ? rd('_headers') : '';
const fileFor = u => { const p = decodeURI(u.replace(ORIGIN, '')).replace(/^\//, ''); return [p + (p && !p.endsWith('/') ? '' : 'index.html'), p + '.html', p + '/index.html'].map(x => x.replace('//', '/')).find(x => x && [D, W].some(r => fs.existsSync(path.join(r, x)) && fs.statSync(path.join(r, x)).isFile())); };
const bad = []; let n = 0;
for (const b of urls) {
  const u = locs(b)[0]; n++;
  if (!u.startsWith(ORIGIN + '/')) { bad.push(`${u}: sai tên miền`); continue; }
  const f = fileFor(u); if (!f) { bad.push(`${u}: không có file trong ${D}/`); continue; }
  const h = rd(f);
  const ro = (h.match(/<meta[^>]*name=["']robots["'][^>]*>/i) || [''])[0];
  if (/noindex/i.test(ro)) bad.push(`${u}: noindex nằm trong sitemap`);
  const c = (h.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) || [])[1];
  if (!c) bad.push(`${u}: thiếu canonical`); else if (c !== u) bad.push(`${u}: canonical lệch → ${c}`);
  const alts = [...b.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)].map(m => m[1]);
  if (alts.length && !alts.includes(u)) bad.push(`${u}: hreflang không chứa chính nó`);
  if (alts.includes(ORIGIN + '/')) bad.push(`${u}: hreflang trỏ "/" (302 theo nước) – x-default phải là /en/ (P1-9)`);
  { const hl = [...b.matchAll(/hreflang="([^"]+)"/g)].map(m => m[1]), d = hl.filter((x, i) => hl.indexOf(x) !== i); if (d.length) bad.push(`${u}: hreflang lặp ngôn ngữ ${[...new Set(d)]} (P1-7)`); }
}
const dup = urls.map(b => locs(b)[0]).filter((u, i, a) => a.indexOf(u) !== i); if (dup.length) bad.push(`trùng URL trong sitemap: ${[...new Set(dup)].slice(0, 5)}`);
if (bad.length) { console.log(`✗ seo-sitemap: ${bad.length} lỗi / ${n} URL`); bad.slice(0, 30).forEach(x => console.log('  ' + x)); process.exit(1); }
console.log(`✓ seo-sitemap: ${n} URL trong sitemap${ext.length ? ` (bỏ ${ext.length} sitemap ngoài dist: ${ext.join(', ')})` : ''} – không noindex, canonical = chính nó, hreflang có chính nó`);
