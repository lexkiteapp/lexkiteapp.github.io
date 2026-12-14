// 🧪 Tầng index (docs/specs/seo-index-tiers.md): build-sitemap-index.mjs trên dist giả – tầng A ≤ cap, đủ trang ưu tiên + trang từ dày nhất,
// index chỉ liệt kê tầng đang mở, sitemap họ trang vẫn đủ (không cắt trang), mở tầng kế khi index ≥ minRate, 28 ngày không tăng → mở hết. Không mạng.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
const S = path.resolve('scripts/build-sitemap-index.mjs'), REAL = JSON.parse(fs.readFileSync('content/seo/tiers.json', 'utf8'));
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗ ' + m); } };
const U = p => `<url><loc>https://lexkite.com${p}</loc><lastmod>2026-11-0${(p.length % 9) + 1}</lastmod></url>`;
const sm = ps => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ps.map(U).join('\n')}\n</urlset>\n`;
const sec = k => `<section data-d="s${k}"><p>${'từ '.repeat(k * 10)}</p></section>`;
function run({ cfg = {}, status = null, gsc = null, noHtml = false } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tiers-')), w = (f, x) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), x); };
  const words = Array.from({ length: 40 }, (_, i) => `/en/words/w${i}`), blog = ['en', 'vi', 'fr', 'ja'].flatMap(l => Array.from({ length: 6 }, (_, i) => `/${l}/blog/p${i}/`));
  w('dist/sitemap.xml', sm(['/', '/en/', '/vi/', '/go/en/', '/en/samples/a', '/en/samples/b']));
  w('dist/sitemap-words-en.xml', sm(['/en/words/', ...words])); w('dist/sitemap-tools.xml', sm(['/en/tools/x/'])); w('dist/sitemap-blog-all.xml', sm(blog));
  const page = (p, main = '') => w('dist' + p + (p.endsWith('/') ? 'index.html' : '.html'), `<link rel="canonical" href="https://lexkite.com${p}"><main>${main}</main>`);
  ['/', '/en/', '/vi/', '/go/en/', '/en/samples/a', '/en/samples/b', '/en/words/', '/en/tools/x/', ...blog].forEach(p => page(p));
  if (!noHtml) words.forEach((p, i) => page(p, Array.from({ length: (i % 10) + 1 }, (_, k) => sec(k + 1)).join('')));
  w('content/seo/tiers.json', JSON.stringify({ ...REAL, cap: 20, words: 5, ...cfg }));
  if (status) w('reports/seo/index-status.json', JSON.stringify(status)); if (gsc) w('reports/seo/gsc-2026-12-01.json', JSON.stringify({ pages: gsc }));
  try { execFileSync('node', [S], { cwd: d, stdio: 'pipe' }); } catch (e) { return { err: String(e.stderr) }; }
  const ss = (() => { try { return execFileSync('node', [path.resolve('scripts/test/seo-sitemap.mjs'), path.join(d, 'dist'), path.join(d, 'none')], { stdio: 'pipe' }).toString(); } catch (e) { return String(e.stdout); } })();
  const rd = f => fs.existsSync(path.join(d, 'dist', f)) ? fs.readFileSync(path.join(d, 'dist', f), 'utf8') : '', locs = x => [...x.matchAll(/<loc>https:\/\/lexkite\.com([^<]*)<\/loc>/g)].map(m => m[1]);
  return { ix: locs(rd('sitemap.xml')), A: locs(rd('sitemap-tier-a.xml')), B: locs(rd('sitemap-tier-b.xml')), C: locs(rd('sitemap-tier-c.xml')), ss, fam: locs(rd('sitemap-words-en.xml')), j: JSON.parse(rd('data/seo-tiers.json') || '{}'), rd };
}
{ const r = run();
  ok(r.ix.length === 1 && r.ix[0] === '/sitemap-tier-a.xml', 'index chỉ liệt kê tầng A khi mới mở: ' + r.ix.join());
  ok(r.A.length === 20 && new Set(r.A).size === 20, 'tầng A đúng cap, không trùng: ' + r.A.length);
  ok(['/', '/en/', '/vi/', '/go/en/', '/en/words/', '/en/tools/x/'].every(p => r.A.includes(p)), 'tầng A có trang chủ, /go, mục lục, công cụ');
  ok(['/en/words/w9', '/en/words/w19', '/en/words/w29', '/en/words/w39', '/en/words/w18'].every(p => r.A.includes(p)) && r.A.filter(p => /\/words\/w/.test(p)).length === 5, 'tầng A có đúng 5 trang từ dày nhất');
  ok(['en', 'vi', 'fr', 'ja'].every(l => r.A.some(p => p.startsWith(`/${l}/blog/`))), 'blog trong tầng A xen kẽ đủ ngôn ngữ');
  ok(r.fam.length === 41, 'sitemap họ trang vẫn đủ 41 URL (không cắt trang)');
  ok(r.A.length + r.B.length + r.j.n.C === 6 + 41 + 1 + 24 && !r.A.some(p => r.B.includes(p)) && !r.C.length, 'A+B+C = mọi URL, không chồng; không có tệp tầng C');
  ok(/✓ seo-sitemap: 72 URL/.test(r.ss), 'seo-sitemap kiểm đủ A+B+C (72 URL qua sitemap họ trang), không chỉ tầng mở: ' + r.ss.trim().slice(0, 120));
  ok(r.j.open === 1 && r.j.n.A === 20 && r.j.files['sitemap-words-en.xml'].A.length === 6, 'dist/data/seo-tiers.json: open, số theo tầng, đường dẫn theo họ');
  ok(/<lastmod>2026-11-0\d<\/lastmod><\/sitemap>/.test(r.rd('sitemap.xml')), 'lastmod tầng = lastmod mới nhất bên trong'); }
{ const r = run({ gsc: [{ page: 'https://lexkite.com/en/samples/b', impressions: 3 }] }); ok(r.A.includes('/en/samples/b') && !r.A.includes('/en/samples/a'), 'trang có hiển thị GSC vào tầng A trước'); }
{ const st = (rate, extra = {}) => ({ tiers: { A: { sampled: 50, indexed: Math.round(50 * rate), est: 10 } }, ...extra });
  ok(run({ status: st(0.6) }).ix.join() === '/sitemap-tier-a.xml,/sitemap-tier-b.xml', 'tầng A index ≥ 60 % → mở thêm B');
  ok(run({ status: st(0.5) }).ix.length === 1, 'tầng A index < 60 % → giữ A');
  ok(run({ status: { tiers: { A: { sampled: 10, indexed: 10 } } } }).ix.length === 1, 'mẫu < minSample → chưa mở');
  ok(run({ status: st(0.5, { open: 2 }) }).ix.length === 2, 'chốt một chiều: B đã mở, tỉ lệ A tụt 0,5 → vẫn giữ B (không nhấp nháy)');
  const all = run({ status: st(0.1, { base: { date: '2020-01-01', A: 10 } }) });
  ok(all.ix.length === 4 && !all.ix.some(f => /tier/.test(f)) && !all.C.length, '28 ngày từ mốc, tầng A không tăng → mở hết: index liệt kê lại sitemap họ trang (≤ 50.000 URL/tệp), không tệp tầng C');
  ok(run({ status: st(0.1, { base: { date: '2020-01-01', A: 5 } }) }).ix.length === 1, 'quá 28 ngày nhưng có tăng → giữ tầng');
  ok(run({ status: st(0.1, { base: { date: '2099-01-01', A: 10 } }) }).ix.length === 1, 'chưa đủ 28 ngày từ mốc đo đầu → giữ tầng'); }
ok(/không đo được độ dày/.test(run({ noHtml: true }).err || ''), 'trang từ không có tệp (thiếu dist-words) → build đỏ, không xếp tầng A theo bảng chữ cái');
ok(REAL.cap <= 1500 && REAL.words === 600 && REAL.minRate >= 0.6 && REAL.reopenDays === 28, 'content/seo/tiers.json: A ≤ 1.500, 600 trang từ, mở tầng ở ≥ 60 %, mở lại sau 28 ngày');
console.log(fails ? `✗ seo-tiers: ${fails}/${n} lỗi` : `✓ seo-tiers: ${n} kiểm tra`);
process.exit(fails ? 1 : 0);
