// Cổng SEO toàn site trên dist/ (docs/SEO-ARCH.md §4) – chặn cả LOẠI lỗi, không riêng trang mới:
//  1) mọi trang HTML index được (không noindex) có <link rel=canonical> tuyệt đối https://lexkite.com/…
//  2) trang tự-canonical: <title> và meta description không trùng nhau toàn site
//  3) hreflang: có chính nó + x-default, mỗi ngôn ngữ đúng 1 URL, và hai chiều (A → B thì B → A, cùng cụm); trang Từ điển/Giao tiếp bắt buộc có hreflang
//  4) không mồ côi: trang tự-canonical phải có ≥ 1 liên kết vào từ trang khác (trừ trang gốc ngôn ngữ /, /<lang>/)
//  5) trang noindex không nằm trong sitemap; dist < 18.000 file (trần Cloudflare Pages 20.000)
//  6) chuỗi trang tĩnh đủ 15 ngôn ngữ (scripts/lib/seo-pages-i18n.mjs)
//  7) độ dày trang từ /<lang>/words/<slug> index được ≥ DEPTH_MIN (scripts/lib/word-depth.mjs – docs/specs/seo-words-depth.md); FAQPage = đúng chữ <details> trên trang
//  9) mục lục /<lang>/words/: link tới trang noindex mang rel=nofollow, link không nofollow chỉ tới trang index được (lượt bò dồn vào trang index được)
//  8) hộp "từ trong bài" của blog (scripts/lib/blog-words.mjs, 13 ngôn ngữ): mọi link → /<lang>/words/<slug> tới trang CÓ THẬT, KHÔNG noindex; blog 13 ngôn ngữ có ≥ 1 bài có hộp (chống mất tính năng)
//  9) BreadcrumbList không trỏ `/` (302 theo nước/ngôn ngữ – SEO-ARCH §10): trang chủ của crumb = /<lang>/ của chính trang
// Dùng: node scripts/test/seo-pages.mjs [dist]
import fs from 'node:fs'; import path from 'node:path';
import { LANGS, S, POS, YOU } from '../lib/seo-pages-i18n.mjs';
import { measure, deep, DEPTH_MIN } from '../lib/word-depth.mjs';
import { BLOG_WORDS_LANGS } from '../lib/blog-words.mjs';
const D = process.argv[2] || 'dist', O = 'https://lexkite.com', MAX_FILES = 18000;
if (!fs.existsSync(path.join(D, 'sitemap.xml'))) { console.log(`⚠ seo-pages: chưa build ${D}/ – bỏ qua`); process.exit(0); }
const bad = [], B = (m) => bad.push(m);
// 6) chuỗi
for (const [n, T] of [['S', S], ['POS', POS]]) { const keys = Object.keys(T.en); for (const l of LANGS) { const miss = keys.filter(k => !(T[l] || {})[k]); if (miss.length) B(`seo-pages-i18n ${n}.${l} thiếu: ${miss.join(', ')}`); } }
for (const l of LANGS) if (!YOU[l]) B(`seo-pages-i18n YOU.${l} thiếu`);
for (const l of LANGS) { const t = S[l].wTitleM || ''; if (!t.includes('{w}') || !t.includes('{m}')) B(`seo-pages-i18n S.${l}.wTitleM thiếu hoặc không có {w}/{m} (tiêu đề có nghĩa phải đủ 15 ngôn ngữ)`); }
const ansLangs = new Set();
// quét HTML
const files = []; let nFiles = 0;
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { nFiles++; if (p.endsWith('.html')) files.push(p); } } };
const W = process.argv[3] || 'dist-words'; // dist-words/: trang từ ở R2 (docs/specs/words-off-pages.md) – quét cùng luật nhưng KHÔNG tính vào trần file Pages
const distFiles = (walk(D), nFiles); if (fs.existsSync(W)) walk(W);
const rl = f => path.relative(f.startsWith(W + path.sep) && W !== D ? W : D, f);
if (distFiles >= MAX_FILES) B(`dist có ${distFiles} file ≥ ${MAX_FILES} (cổng an toàn; Pages tối đa 20.000)`);
const urlOf = f => { let p = '/' + rl(f).split(path.sep).join('/'); p = p.endsWith('/index.html') ? p.slice(0, -10) : p.replace(/\.html$/, ''); return O + p; };
const SKIP = /^\/(app|admin|templates|bye|404|blog-lang)(\/|\.html|$)/; // app/quản trị/mẫu – noindex hoặc không phải trang nội dung
const pages = new Map(), inbound = new Map(), canonOf = new Map();
const blogWordLinks = [], blogBox = new Set(), blogLangs = new Set();
const norm = h => { try { const u = new URL(h, O + '/'); if (u.origin !== O) return null; let p = decodeURI(u.pathname); if (p.endsWith('/index.html')) p = p.slice(0, -10); p = p.replace(/\.html$/, ''); return O + p; } catch { return null; } };
for (const f of files) {
  const rel = '/' + rl(f).split(path.sep).join('/'); if (SKIP.test(rel)) continue;
  const h = fs.readFileSync(f, 'utf8'), u = urlOf(f), head = h.slice(0, h.indexOf('</head>') + 1 || 20000);
  const noindex = /<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(head);
  const canon = (head.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) || [])[1];
  const title = (head.match(/<title>([^<]*)<\/title>/i) || [])[1] || '', desc = (head.match(/<meta[^>]*name=["']description["'][^>]*content=(["'])(.*?)\1/i) || [])[2] || '';
  const alts = [...head.matchAll(/<link[^>]*rel=["']alternate["'][^>]*hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["']/gi)].map(m => [m[1], m[2]]);
  const lang = (h.match(/<html[^>]*\slang=["']([^"']+)/i) || [])[1] || '';
  const redirect = /http-equiv=["']refresh["']/i.test(head);
  pages.set(u, { f: rel, lang, noindex, canon, title, desc, alts, redirect });
  // 9) crumb trỏ / (chuyển hướng) thay vì trang chủ ngôn ngữ
  if (!noindex) for (const m of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { let j; try { j = JSON.parse(m[1]); } catch { continue; }
    if (j['@type'] === 'BreadcrumbList') for (const it of j.itemListElement || []) if (it.item === O + '/' || it.item === O) B(`${rel}: BreadcrumbList "${it.name}" trỏ / (302) – dùng /${lang || '<lang>'}/`); }
  // 7) độ dày + FAQPage khớp chữ hiển thị (trang từ index được)
  if (!noindex && /^\/[a-z]{2}\/words\/(?!index\.html)[^/]+\.html$/.test(rel)) {
    { const am = h.match(/<p class="ans" data-ans>([\s\S]*?)<\/p>/); // câu trả lời ngắn: có, ≤ 50 chữ, speakable trỏ đúng .ans
      if (!am) B(`${rel}: thiếu câu trả lời ngắn (.ans)`); else { ansLangs.add(rel.slice(1, 3)); const n = am[1].replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length; if (n > 50) B(`${rel}: câu trả lời ngắn ${n} chữ > 50`); if (!h.includes('"SpeakableSpecification"')) B(`${rel}: thiếu speakable cho .ans`); } }
    for (const m of h.matchAll(/<section class="qz"[\s\S]*?<\/section>/g)) for (const li of m[0].split('<li><p><b>').slice(1)) { // mini-quiz: 4 lựa chọn A–D khác nhau, đáp án trỏ đúng 1 lựa chọn
      const o = [...li.matchAll(/<li>([A-D])\. (.*?)<\/li>/g)].map(x => x[2].replace(/<[^>]+>/g, '')), ans = li.match(/<details><summary>[^<]*<\/summary><p><b>([A-D])\.<\/b> (.*?)<\/p>/);
      if (o.length !== 4 || new Set(o).size !== 4) B(`${rel}: quiz cần 4 lựa chọn khác nhau`); else if (!ans || o['ABCD'.indexOf(ans[1])] !== ans[2].replace(/<[^>]+>/g, '')) B(`${rel}: đáp án quiz không khớp lựa chọn`); }
    const d = measure(h); if (!deep(d)) B(`${rel}: dưới ngưỡng độ dày (${d.blocks} khối/${d.words} chữ < ${DEPTH_MIN.blocks}/${DEPTH_MIN.words}) mà vẫn index`);
    const un = s => String(s).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const shown = new Map([...h.matchAll(/<details><summary>([^<]*)<\/summary><p>([^<]*)<\/p><\/details>/g)].map(m => [un(m[1]), un(m[2])]));
    for (const m of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { let j; try { j = JSON.parse(m[1]); } catch { B(`${rel}: JSON-LD hỏng`); continue; }
      if (j['@type'] !== 'FAQPage') continue;
      if ((j.mainEntity || []).length < 2) B(`${rel}: FAQPage < 2 câu`);
      for (const q of j.mainEntity || []) if (shown.get(q.name) !== (q.acceptedAnswer || {}).text) B(`${rel}: FAQPage "${String(q.name).slice(0, 40)}" không khớp chữ hiển thị`); }
  }
  // 8) hộp blog → /words/
  if (BLOG_WORDS_LANGS.includes(lang)) for (const bx of h.matchAll(/<aside class="tool-links dict-links"[\s\S]*?<\/aside>/g)) { blogBox.add(lang); for (const m of bx[0].matchAll(/href="([^"]+)"/g)) { if (!m[1].startsWith(`/${lang}/words/`)) B(`${rel}: hộp từ của blog link ra ngoài /${lang}/words/ → ${m[1]}`); blogWordLinks.push([rel, norm(m[1])]); } }
  if (lang === 'en' || lang === 'vi') for (const bx of h.matchAll(/<aside class="tool-links dict-links"[\s\S]*?<\/aside>/g)) for (const m of bx[0].matchAll(/href="(\/(?:en|vi)\/words\/[^"]+)"/g)) blogWordLinks.push([rel, norm(m[1])]);
  for (const m of h.matchAll(/<a\s[^>]*href=["']([^"'#][^"']*)["']/gi)) { const t = norm(m[1]); if (t && t !== u) inbound.set(t, (inbound.get(t) || 0) + 1); }
}
// 9) mục lục /<lang>/words/: nofollow ⇔ đích noindex
for (const l of LANGS) { const f = path.join(D, l, 'words', 'index.html'); if (!fs.existsSync(f)) continue;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/<li><a href="(\/[a-z]{2}\/words\/[^"]+)"( rel="nofollow")?/g)) { const q = pages.get(norm(m[1])); if (!q) continue; if (q.noindex && !m[2]) B(`/${l}/words/: link tới trang noindex thiếu rel=nofollow → ${q.f}`); else if (!q.noindex && m[2]) B(`/${l}/words/: trang index được bị nofollow → ${q.f}`); } }
for (const [f, t] of blogWordLinks) { const q = pages.get(t); if (!q) B(`${f}: hộp từ link tới trang không có → ${t}`); else if (q.noindex) B(`${f}: hộp từ link tới trang noindex → ${q.f}`); }
for (const p of pages.values()) if (BLOG_WORDS_LANGS.includes(p.lang) && new RegExp(`^/${p.lang}/blog/`).test(p.f)) blogLangs.add(p.lang);
// Có hộp hay không tuỳ bài đã đăng có từ nhấn trùng trang /words/ (3/11: 10/13 ngôn ngữ có) → cổng chống mất cả tính năng: blog 13 ngôn ngữ có ≥ 1 bài có hộp
if (process.env.SEO_PAGES !== '0' && blogLangs.size && !blogBox.size) B(`blog ${[...blogLangs].join('/')}: không bài nào có hộp "từ trong bài" → /<lang>/words/ (scripts/lib/blog-words.mjs)`);
const titles = new Map(), descs = new Map();
for (const [u, p] of pages) {
  if (p.noindex || p.redirect) continue;
  if (!p.canon) { B(`${p.f}: thiếu canonical`); continue; }
  if (!p.canon.startsWith(O + '/')) { B(`${p.f}: canonical không tuyệt đối/sai miền → ${p.canon}`); continue; }
  canonOf.set(u, p.canon);
  if (p.canon !== u) continue; // trang trỏ canonical sang trang khác (bản sao có chủ đích) – chỉ kiểm trang gốc
  if (!p.title) B(`${p.f}: thiếu <title>`);
  const tk = p.lang + '|' + p.title, dk = p.lang + '|' + p.desc; // trùng trong CÙNG ngôn ngữ (bản dịch khác ngôn ngữ cùng chữ, vd. "Blog", là hợp lệ nhờ hreflang)
  (titles.get(tk) || titles.set(tk, []).get(tk)).push(p.f);
  if (p.desc) (descs.get(dk) || descs.set(dk, []).get(dk)).push(p.f); else B(`${p.f}: thiếu meta description`);
  const typed = /^\/[a-z]{2}\/(words|conversations)\//.test(p.f);
  if (typed && !p.alts.length) B(`${p.f}: thiếu hreflang`);
  if (p.alts.length) {
    if (!p.alts.some(([, h]) => h === u)) B(`${p.f}: hreflang không chứa chính nó`);
    if (!p.alts.some(([l]) => l === 'x-default')) B(`${p.f}: hreflang thiếu x-default`);
    { const seen = new Set(), dup = [...new Set(p.alts.map(([l]) => l).filter(l => seen.has(l) || !seen.add(l)))]; if (dup.length) B(`${p.f}: hreflang lặp ngôn ngữ ${dup.join(', ')} (mỗi ngôn ngữ đúng 1 URL – PROJECT_STATUS P1-7)`); }
    { const xd = (p.alts.find(([l]) => l === 'x-default') || [])[1], XD = ['en', 'es', 'pt', 'fr', 'de', 'id', 'ru', 'tr', 'ja', 'ko', 'zh', 'th', 'ar', 'hi', 'vi'], first = XD.map(x => p.alts.find(([l]) => l === x)).find(Boolean);
      if (xd && first && xd !== first[1]) B(`${p.f}: x-default ${xd} phải là bản ${first[0]} (en nếu có, không thì ngôn ngữ phổ biến nhất trong cụm)`); }
    for (const [l, h] of p.alts) { if (l === 'x-default' || h === u) continue; const q = pages.get(h); if (!q) { B(`${p.f}: hreflang ${l} → ${h} không có trang`); continue; } if (q.noindex) B(`${p.f}: hreflang ${l} → trang noindex ${q.f}`); else if (!q.alts.some(([, x]) => x === u)) B(`${p.f}: hreflang ${l} → ${q.f} không trỏ ngược lại`); }
  }
  const root = /^\/([a-z]{2}\/)?(index\.html)?$/.test(p.f);
  if (!root && !inbound.get(u)) B(`${p.f}: mồ côi (không trang nào liên kết tới)`);
}
for (const [m, k] of [[titles, 'tiêu đề'], [descs, 'mô tả']]) for (const [t, fs2] of m) if (fs2.length > 1) B(`trùng ${k} "${t.split('|').slice(1).join('|').slice(0, 70)}": ${fs2.slice(0, 4).join(', ')}${fs2.length > 4 ? ` … (+${fs2.length - 4})` : ''}`);
// 5) sitemap ↔ noindex
const locs = x => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
let nSm = 0; for (const s of locs(fs.readFileSync(path.join(D, 'sitemap.xml'), 'utf8'))) { const f = path.join(D, s.replace(O + '/', '')); if (!fs.existsSync(f)) continue; for (const u of locs(fs.readFileSync(f, 'utf8'))) { nSm++; const p = pages.get(u); if (p && p.noindex) B(`sitemap ${path.basename(f)}: ${u} là noindex`); } }
if (fs.existsSync(W)) for (const l of LANGS) if (!ansLangs.has(l)) B(`ngôn ngữ ${l}: không có trang từ nào có câu trả lời ngắn (.ans) – nâng cấp phải đủ 15 ngôn ngữ`);
if (bad.length) { console.log(`✗ seo-pages: ${bad.length} lỗi (${pages.size} trang, ${nFiles} file)`); bad.slice(0, +(process.env.N || 40)).forEach(x => console.log('  ' + x)); process.exit(1); }
console.log(`✓ seo-pages: ${pages.size} trang HTML, ${nSm} URL sitemap, ${nFiles}/${MAX_FILES} file – canonical, tiêu đề/mô tả không trùng, hreflang hai chiều, không mồ côi`);
