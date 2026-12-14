// Chạy CUỐI trong build: dist/sitemap.xml (urlset của app + trang SEO) → dist/sitemap-pages.xml,
// rồi sinh dist/sitemap.xml dạng <sitemapindex> liệt kê mọi dist/sitemap-*.xml (sitemap-blog.xml, -2, -3… do blog engine sinh).
import fs from 'node:fs';
import { lastmodStore, mainHash } from './lib/lastmod.mjs';
import { measure } from './lib/word-depth.mjs';
import { WORDS_DIR } from './lib/words-r2.mjs';
const SITE = 'https://lexkite.com/', D = 'dist/';
const today = new Date().toISOString().slice(0, 10);
const cur = fs.existsSync(D + 'sitemap.xml') ? fs.readFileSync(D + 'sitemap.xml', 'utf8') : '';
if (cur.includes('<urlset')) fs.renameSync(D + 'sitemap.xml', D + 'sitemap-pages.xml');
else if (!fs.existsSync(D + 'sitemap-pages.xml')) throw new Error('build-sitemap-index: thiếu dist/sitemap.xml (urlset)');
// lastmod THẬT cho sitemap tĩnh (SEO-AUDIT 12/11 #2, 15/11 #1 – đo live 22/11: 1.146 URL ở 6 file luôn = ngày build vì generator dùng
// gitDate của code chung → Google bỏ qua lastmod CẢ SITE). Ở đây (chạy cuối, một chỗ cho mọi generator): băm <main> của file dist theo URL
// (scripts/lib/lastmod.mjs) → có trong sổ & không đổi → ngày sổ; đổi → hôm nay; chưa có trong sổ → BỎ <lastmod> (tùy chọn theo chuẩn, tốt hơn ngày sai).
// LASTMOD_WRITE=1 (CI) ghi sổ để lần sau có ngày ổn định. words/blog/conversations đã có ngày thật ở generator riêng – không đụng.
export const STATIC_SM = ['sitemap-pages.xml', 'sitemap-authority.xml', 'sitemap-grammar.xml', 'sitemap-ielts-writing.xml', 'sitemap-pronunciation.xml', 'sitemap-tools.xml'];
const htmlOf = (loc, R = D) => { const p = decodeURIComponent(loc.replace(SITE, '').split(/[?#]/)[0]);
  for (const f of [R + p + (p.endsWith('/') || !p ? 'index.html' : '/index.html'), R + p + '.html', R + p]) if (fs.existsSync(f) && fs.statSync(f).isFile()) return fs.readFileSync(f, 'utf8');
  return null; };
const store = lastmodStore(), write = process.env.LASTMOD_WRITE === '1';
let fixed = 0, dropped = 0;
for (const f of STATIC_SM) {
  if (!fs.existsSync(D + f)) continue;
  const x = fs.readFileSync(D + f, 'utf8').replace(/<url>([\s\S]*?)<\/url>/g, (all, body) => {
    const loc = (/<loc>([^<]+)<\/loc>/.exec(body) || [])[1], html = loc && htmlOf(loc);
    if (!html) return all;
    const d = store.date('/' + loc.replace(SITE, ''), html, write ? today : '');
    fixed++; if (!d) dropped++;
    const b = body.replace(/<lastmod>[^<]*<\/lastmod>/, '');
    return `<url>${d ? b.replace(/(<\/loc>)/, `$1<lastmod>${d}</lastmod>`) : b}</url>`;
  });
  fs.writeFileSync(D + f, x);
}
if (write) store.save({ prefixes: [] });
// Thứ tự tự nhiên: pages, blog, blog-2, blog-10…
const files = fs.readdirSync(D).filter(f => /^sitemap-[\w-]+\.xml$/.test(f) && !/^sitemap-tier-/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
// lastmod của từng sitemap con = lastmod mới nhất bên trong (không phải ngày build) – Google bỏ qua lastmod nếu nó luôn "hôm nay";
// sitemap rỗng (vd. video chưa có bài) không liệt kê → GSC không báo "Sitemap không có URL"
let n = 0; const lm = {}, empty = [];
for (const f of files) {
  const x = fs.readFileSync(D + f, 'utf8'), c = (x.match(/<loc>/g) || []).length; n += c;
  if (!x.includes('<urlset') || c > 50000 || Buffer.byteLength(x) > 50 * 1024 * 1024) throw new Error(`build-sitemap-index: ${f} không hợp lệ hoặc vượt giới hạn (${c} URL)`);
  if (!c) empty.push(f);
  lm[f] = [...x.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})/g)].map(m => m[1]).filter(d => d <= today).sort().at(-1) || '';
}
const listed = files.filter(f => !empty.includes(f));
// IndexNow cho MỌI URL có trong sitemap (công cụ, authority, landing, /go, trang vi tĩnh, blog khi sửa…): URL + băm <main> → .seo-urls-static.txt;
// seo-indexnow.yml gộp với .seo-urls.txt (words/conversations/bài học) rồi chỉ báo URL mới/đổi. Trước đây chỉ 2 generator ghi danh sách → ~260 trang + bài blog sửa không bao giờ được báo.
const urls = new Map();
for (const f of listed) for (const m of fs.readFileSync(D + f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) { const html = !urls.has(m[1]) && htmlOf(m[1]); if (html) urls.set(m[1], mainHash(html)); }
fs.writeFileSync('.seo-urls-static.txt', [...urls].map(([u, h]) => `${u} ${h}`).join('\n') + '\n');
// Tầng index (docs/specs/seo-index-tiers.md, content/seo/tiers.json): sitemap họ trang (words-en, blog-vi…) vẫn sinh đủ cho test/IndexNow nhưng index
// chỉ liệt kê sitemap-tier-<a|b|c>.xml của tầng đang mở. A = ≤ cap URL (cap − words trang không phải từ theo thứ tự lớp, xen kẽ ngôn ngữ + words trang từ dày nhất);
// B, C = phần còn lại, vẫn sống/vẫn link được. Mở tầng kế khi tầng trước index ≥ minRate (reports/seo/index-status.json); sau reopenDays không tăng → mở hết.
const TC = fs.existsSync('content/seo/tiers.json') ? JSON.parse(fs.readFileSync('content/seo/tiers.json', 'utf8')) : null;
const TIERS = ['A', 'B', 'C'];
export function tierOpen(tc, st, day = today) {
  const t = st && st.tiers || {}, ok = k => t[k] && t[k].sampled >= tc.minSample && t[k].indexed / t[k].sampled >= tc.minRate;
  // chốt một chiều: không bao giờ thấp hơn lần trước (st.open) → index không nhấp nháy theo nhiễu mẫu; đồng hồ 28 ngày tính từ mốc đo đầu (base.date)
  const due = st && st.base && Date.parse(day) >= Date.parse(st.base.date) + tc.reopenDays * 864e5, flat = due && t.A && t.A.est != null && t.A.est <= st.base.A;
  let o = Math.max(1, tc.open || 1, (st && st.open) || 1); if (flat) return 3; // 28 ngày không tăng → mở lại toàn bộ (spec §Rủi ro)
  while (o < 3 && ok(TIERS[o - 1])) o++;
  return o;
}
let tiered = null;
if (TC) {
  const st = (() => { try { return JSON.parse(fs.readFileSync('reports/seo/index-status.json', 'utf8')); } catch { return null; } })();
  const open = tierOpen(TC, st), gsc = (() => { const d = 'reports/seo', f = fs.existsSync(d) && fs.readdirSync(d).filter(x => /^gsc-\d{4}-\d{2}-\d{2}\.json$/.test(x)).sort().at(-1); try { return f ? JSON.parse(fs.readFileSync(`${d}/${f}`, 'utf8')).pages || [] : []; } catch { return []; } })();
  const seen = new Set(gsc.filter(r => r.impressions > 0).map(r => '/' + String(r.page).replace(SITE, ''))), dup = new Set(), cls = TC.order.map(r => new RegExp(r)), all = [], words = [];
  for (const f of listed) for (const m of fs.readFileSync(D + f, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (/<loc>([^<]+)<\/loc>/.exec(m[1]) || [])[1], p = loc && '/' + loc.replace(SITE, '');
    if (!p || dup.has(p)) continue; dup.add(p);
    const e = { p, f, b: m[0], l: (/^\/([a-z]{2})\//.exec(p) || [, 'en'])[1] };
    if (/^sitemap-words-/.test(f) && /\/words\/[^/]+$/.test(p)) { e.d = measure(htmlOf(loc) || htmlOf(loc, WORDS_DIR + '/') || '').words; words.push(e); }
    else { e.c = seen.has(p) ? -1 : (i => i < 0 ? cls.length : i)(cls.findIndex(r => r.test(f + p))); all.push(e); }
  }
  // xen kẽ ngôn ngữ trong cùng lớp: hạng = thứ tự xuất hiện của URL trong (lớp, ngôn ngữ)
  const rk = {}; for (const e of all.sort((a, b) => a.c - b.c || (a.p < b.p ? -1 : 1))) e.r = rk[e.c + e.l] = (rk[e.c + e.l] ?? -1) + 1;
  all.sort((a, b) => a.c - b.c || a.r - b.r || (a.p < b.p ? -1 : 1)); words.sort((a, b) => b.d - a.d || (a.p < b.p ? -1 : 1)).forEach(e => { e.r = rk['w' + e.l] = (rk['w' + e.l] ?? -1) + 1; }); words.sort((a, b) => b.d - a.d || a.r - b.r || (a.p < b.p ? -1 : 1)); // cùng độ dày → xen kẽ ngôn ngữ
  const nA = Math.min(all.length, TC.cap - Math.min(TC.words, words.length)), A = [...all.slice(0, nA), ...words.slice(0, TC.cap - nA)];
  const rest = [...all.slice(nA), ...words.slice(TC.cap - nA)], tierOf = new Map([...A.map(e => [e, 'A']), ...rest.slice(0, TC.cap).map(e => [e, 'B']), ...rest.slice(TC.cap).map(e => [e, 'C'])]);
  const NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"', out = {}, map = {};
  for (const [e, t] of tierOf) { (out[t] ||= []).push(e.b); ((map[e.f] ||= {})[t] ||= []).push(e.p); }
  const z = words.filter(e => !e.d).length; if (z > words.length * 0.05) throw new Error(`build-sitemap-index: ${z}/${words.length} trang từ không đo được độ dày (thiếu tệp ở dist/ và ${WORDS_DIR}/) – tầng A sẽ sai`);
  // mở hết (tầng 3) → liệt kê lại sitemap họ trang (mỗi tệp ≤ 50.000 URL), không dồn C vào một tệp; chỉ A, B có tệp tầng
  tiered = open >= 3 ? null : TIERS.slice(0, open).filter(t => out[t]).map(t => `sitemap-tier-${t.toLowerCase()}.xml`);
  for (const t of ['A', 'B']) if (out[t]) fs.writeFileSync(D + `sitemap-tier-${t.toLowerCase()}.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${NS}>\n${out[t].join('\n')}\n</urlset>\n`);
  for (const t of TIERS) lm[`sitemap-tier-${t.toLowerCase()}.xml`] = (out[t] || []).join('').match(/<lastmod>(\d{4}-\d{2}-\d{2})/g)?.map(x => x.slice(9)).filter(d => d <= today).sort().at(-1) || '';
  fs.mkdirSync(D + 'data', { recursive: true });
  fs.writeFileSync(D + 'data/seo-tiers.json', JSON.stringify({ v: 1, date: today, open, cap: TC.cap, n: Object.fromEntries(TIERS.map(t => [t, (out[t] || []).length])), files: map }));
  console.log(`· tầng index: mở ${open}/3 · độ dày 0: ${z}/${words.length} · A ${(out.A || []).length} URL (${nA} trang + ${A.length - nA} trang từ) · B ${(out.B || []).length} · C ${(out.C || []).length}`);
}
// Trang từ điển (docs/SEO-DICT-PAGES.md §4): shard sitemap do Worker lexkite-dict phục vụ – chỉ liệt kê khi bộ điều khiển giai đoạn đã mở index (content/dict/stage.json)
const ST = fs.existsSync('content/dict/stage.json') ? JSON.parse(fs.readFileSync('content/dict/stage.json', 'utf8')) : null;
const dict = ST && ST.index ? ['vi', 'en'].flatMap(l => Array.from({ length: Math.ceil(ST.n / 10000) }, (_, i) => `sitemap-dict-${l}-${i + 1}.xml`)) : [];
fs.writeFileSync(D + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...(tiered || listed).map(f => [f, lm[f]]), ...dict.map(f => [f, today])].map(([f, d]) => `  <sitemap><loc>${SITE}${f}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</sitemap>`).join('\n')}\n</sitemapindex>\n`);
console.log(`✓ Sitemap index: ${(tiered || listed).length} file (${(tiered || listed).join(', ')}), ${n} URL (IndexNow: ${urls.size}) · lastmod tĩnh ${fixed - dropped} theo sổ, ${dropped} bỏ (chưa có ngày thật)${empty.length ? ` · bỏ sitemap rỗng: ${empty.join(', ')}` : ''}`);
