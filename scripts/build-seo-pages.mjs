#!/usr/bin/env node
// Trang tĩnh index được cho nội dung app (docs/SEO-ARCH.md): Từ điển /<lang>/words/<slug> + Giao tiếp tự tin /<lang>/conversations/<id>, 15 ngôn ngữ.
// MỘT NGUỒN, chỉ đọc: kho từ + gói nghĩa + ghi chú qua scripts/lib/seo-words.mjs (chọn trang + nội dung trang từ, dùng chung với build-blog),
//   content/confidence/units/*.json + content/confidence/i18n/<lang>.json.
// Ghi: dist/<lang>/words/**, dist/<lang>/conversations/**, dist/sitemap-words-<lang>.xml, dist/sitemap-conversations.xml,
//   dist/data/seo-twins.json (app → bản tĩnh, web/js/seo-twin.js), .seo-urls.txt (URL + băm nội dung cho IndexNow – không deploy).
// Chạy trong build-web.sh sau build-samples*/blog, trước build-sitemap-index. Tắt: SEO_PAGES=0. N: SEO_N_MAIN (1500), SEO_N_PRIORITY (650), SEO_N_OTHER (400).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { fitTitle } from './lib/title-fit.mjs';
import { CSS, SEO_CSS, UI_JS, esc, themePage, clip, ld, siteHeader, siteFooter, crumbsHtml, landingHref, appHref, LANG_NAMES } from './lib/site-layout.mjs';
import { LANGS, S, POS, YOU, fill } from './lib/seo-pages-i18n.mjs';
import { toolPath, toolStrings } from './lib/tools-links.mjs';
import { lastmodStore } from './lib/lastmod.mjs';
import { measure, deep } from './lib/word-depth.mjs';
// Liên kết nội bộ sang bài kiểm tra trình độ miễn phí (docs/SEO-TOOLS.md) – chuỗi theo ngôn ngữ trang, thiếu bản dịch → không hiện
const toolLine = l => { const s = toolStrings(l); return s ? `<p><a href="${toolPath(l, 'test')}">${esc(s.toeic.otherTool)}</a></p>` : ''; };

if (process.env.SEO_PAGES === '0') { console.log('· SEO pages: tắt (SEO_PAGES=0)'); process.exit(0); }
const SITE = 'https://lexkite.com', D = process.env.SEO_DIST || 'dist';
const { r2Langs, WORDS_DIR, loadPresent, missingOnR2, r2Key } = await import('./lib/words-r2.mjs'), R2L = new Set(r2Langs()), PRESENT = loadPresent(); // trang /<lang>/words/** của các ngôn ngữ này ghi ra dist-words/ (đồng bộ R2, Function đọc ra)
// Chọn trang + nội dung trang từ: scripts/lib/seo-words.mjs (dùng chung với hộp từ của build-blog.mjs) – nạp sau công tắc SEO_PAGES
const { J, RTL, cap, setOf, idxW, slug, gloss, wPath, bodyOf, imgOf, en, appLink, cta, goLine } = await import('./lib/seo-words.mjs');
const { topicPages, topicPath } = await import('./lib/seo-topics.mjs'); // trang chủ đề 13 ngôn ngữ (docs/specs/seo-topic-hubs.md)
const today = new Date().toISOString().slice(0, 10);
const gitDate = (...f) => { try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', ...f], { encoding: 'utf8' }).trim() || today; } catch { return today; } };

// ---------- Khung trang ----------
const urls = []; // [url, lastmod, alts, type, lang]
const hashes = [];
const LM = lastmodStore();
const url = p => SITE + p;
const fileOf = p => path.join(R2L.has(p.split('/')[1]) && p.split('/')[2] === 'words' && p.split('/')[3] !== 'topic' ? WORDS_DIR : D, p.endsWith('/') ? p + 'index.html' : p + '.html');
// Tiêu đề/mô tả viết tay theo truy vấn GSC thật cho trang hạng 8–12 hiển thị cao mà CTR 0 (22/11) – { path: { t, d, base: {impr, clicks, pos, date} } };
// base = số gốc để so sau 2–4 tuần (giữ nếu CTR tăng, bỏ mục nếu không). Cổng: scripts/test/serp-overrides.mjs.
const SERP = (() => { try { return JSON.parse(fs.readFileSync('content/seo/serp-overrides.json', 'utf8')).pages || {}; } catch { return {}; } })();
const usedT = new Set(), usedD = new Set(); // tiêu đề/mô tả duy nhất trong mỗi ngôn ngữ (cổng seo-pages)
const uniq = (set, l, s, alt) => { let v = s; if (set.has(l + v)) v = alt; set.add(l + v); return v; };
const write = (p, html, { lm, alts, type, lang, index, im }) => {
  html = themePage(html); // chống nháy giao diện (site-layout themePage)
  if (!index && isR2Word(p)) return shardAdd(p, html); // trang từ noindex của ngôn ngữ R2 → shard tĩnh trên Pages, Function dựng lại (docs/specs/words-noindex-dynamic.md)
  const f = fileOf(p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  // lastmod + băm IndexNow theo nội dung chính của từng trang (scripts/lib/lastmod.mjs) – đổi khung/asset không đẩy cả site về "hôm nay"
  if (index) { urls.push([url(p), LM.date(p, html, lm), alts, type, lang, im]); hashes.push(url(p) + ' ' + LM.hash(p)); }
};
// ---------- Trang từ noindex của ngôn ngữ R2 → shard NDJSON trên Pages (docs/specs/words-noindex-dynamic.md) ----------
// Không file html, không ghi R2: khung chung/ngôn ngữ (dòng 0) + giá trị theo chỗ trống MARK; build kiểm khứ hồi fillShell(khung, v) === html từng trang.
const { MARK, SHARD_MAX, shardOf, shardCount, fillShell } = await import('../functions/[lang]/words/[[path]].js');
// en cũng dùng shard (docs/specs/words-noindex-en.md) nhưng ghép ở TRÌNH DUYỆT (/en/words/404.html): không Function, 0 lượt. Cầu dao build: SEO_WORDS_EN_DYN=0 → trang noindex en về file html như cũ.
const SHL = new Set([...R2L, ...(process.env.SEO_WORDS_EN_DYN === '0' ? [] : ['en'])]);
const isR2Word = p => { const s = p.split('/'); return SHL.has(s[1]) && s[2] === 'words' && s.length === 4 && !!s[3] && s[3] !== 'topic'; };
const SH = {}, shells = {}; let nShard = 0, nShardFull = 0;
const shellOf = l => shells[l] ||= themePage(page({ lang: l, title: MARK, desc: MARK, p: `/${l}/words/${MARK}`, alts: [], crumbs: [[MARK, MARK]], body: '', robots: 'noindex,follow', langHref: () => MARK, section: `/${l}/words/` }))
  .replace(/<script type="application\/ld\+json">[\s\S]*?(?=<style)/, MARK).replace(/(<main id="nd">)[\s\S]*?(<\/main>)/, `$1${MARK}$2`);
const unfill = (shell, html) => { // tách giá trị theo khung; null nếu không khớp
  const seg = shell.split(MARK), v = []; if (!html.startsWith(seg[0])) return null;
  let pos = seg[0].length;
  for (let i = 1; i < seg.length; i++) {
    const j = i === seg.length - 1 ? (html.endsWith(seg[i]) ? html.length - seg[i].length : -1) : html.indexOf(seg[i], pos);
    if (j < pos || !seg[i]) return null; v.push(html.slice(pos, j)); pos = j + seg[i].length;
  }
  return fillShell(shell, v) === html ? v : null;
};
const shardAdd = (p, html) => {
  const [, l, , s] = p.split('/'), v = unfill(shellOf(l), html);
  ((SH[l] ||= Array.from({ length: shardCount(l) }, () => []))[shardOf(s, shardCount(l))]).push(JSON.stringify(v ? { s, v } : { s, f: html }));
  nShard++; if (!v) nShardFull++;
};
// Khung tải trang noindex en: Pages trả file này (404.html gần nhất, status 404) cho /en/words/<slug> KHÔNG có file tĩnh; script băm slug như shardOf, tải đúng 1 shard (~200 KB), ghép khung + giá trị rồi document.write.
// Không có dòng → thông báo + link mục lục (noindex). Chỉ dùng thuật toán trong functions/[lang]/words/[[path]].js (shardOf/fillShell) – test words-noindex-dyn chạy script này thật.
const EN_LOADER = `(async()=>{var N=${shardCount('en')},M='\\uE000',b=document.getElementById('wnd');try{var s=location.pathname.replace(/\\/+$/,'').split('/').pop();if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))throw 0;var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}var r=await fetch('/en/words/_n/'+(h%N)+'.ndjson');if(!r.ok)throw 0;var t=await r.text(),e0=t.indexOf('\\n'),k=t.indexOf('\\n{"s":'+JSON.stringify(s)+',');if(k<0)throw 0;var e=t.indexOf('\\n',k+1),w=JSON.parse(t.slice(k+1,e<0?t.length:e)),o;if(typeof w.f==='string')o=w.f;else{var g=JSON.parse(t.slice(0,e0)).shell.split(M);o=g[0];for(var j=1;j<g.length;j++)o+=(w.v[j-1]==null?'':w.v[j-1])+g[j]}document.open();document.write(o);document.close()}catch(x){b.hidden=false}})();`;
const writeEnLoader = () => {
  const f = path.join(D, 'en', 'words', '404.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); // Pages phục vụ 404.html gần nhất (thư mục /en/words/) cho URL không có file: _redirects 200 đè cả file tĩnh (đo preview 15/12) nên không dùng
  fs.writeFileSync(f, themePage(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lexkite – word</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Lexkite word page – English vocabulary with examples."><meta name="robots" content="noindex,follow"><style>body{font:16px/1.5 system-ui,sans-serif;margin:0;padding:2rem 1rem;text-align:center}@media(prefers-color-scheme:dark){body{background:#0b1220;color:#e5e7eb}a{color:#7dd3fc}}</style></head><body><p id="wnd" hidden>Word not found. <a href="/en/words/">All words</a></p><noscript><p>This page needs JavaScript. <a href="/en/words/">All words</a></p></noscript><script>${EN_LOADER}</script></body></html>\n`));
};
const writeShards = l => { // gọi cuối mỗi ngôn ngữ → chỉ 1 ngôn ngữ nằm trong RAM
  if (!SHL.has(l)) return;
  if (l === 'en') writeEnLoader();
  for (let i = 0; i < shardCount(l); i++) {
    const f = path.join(D, l, 'words', '_n', `${i}.ndjson`), txt = JSON.stringify({ shell: shellOf(l) }) + '\n' + ((SH[l] || [])[i] || []).join('\n') + '\n';
    if (Buffer.byteLength(txt) > SHARD_MAX) throw new Error(`${f}: ${Buffer.byteLength(txt)} B > ${SHARD_MAX} (trần asset Pages 25 MiB) – tăng SHARD_N`);
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt);
  }
  delete SH[l];
};
const hl = alts => alts.map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${url(p)}">`).join('');
// x-default: bản en nếu index được; không thì ngôn ngữ phổ biến nhất có trong cụm (thứ tự cố định → mọi thành viên cùng 1 đích). Trước đây rơi về alts[0] = vi (de/outcome → /vi/words/outcome).
const XD = ['en', 'es', 'pt', 'fr', 'de', 'id', 'ru', 'tr', 'ja', 'ko', 'zh', 'th', 'ar', 'hi', 'vi'];
const withDefault = (alts, enPath) => (alts.length ? [...alts, ['x-default', enPath || (XD.map(x => alts.find(a => a[0] === x)).find(Boolean) || alts[0])[1]]] : []);
const CSS2 = `.wd .qz ol{padding-inline-start:1.2rem}.wd .qz .opts{list-style:none;padding:0;margin:.3rem 0}.wd .qz .opts li{margin:.2rem 0}.wd .qz details{margin:.3rem 0 .8rem}.wd .ans{font-size:1.05rem;line-height:1.5;margin:.5rem 0 1rem;padding:.6rem .8rem;border-inline-start:4px solid var(--brand,#12807A);background:var(--surface,transparent);border-radius:8px}.wd .mean{font-size:1.25rem;margin:.2rem 0 .6rem}.wd .ipa{font-family:var(--ipa,inherit)}.wd .pr{display:flex;gap:1rem;flex-wrap:wrap;align-items:center}.wd blockquote{margin:.4rem 0;padding:.6rem .9rem;border-inline-start:4px solid var(--accent);background:var(--accent-soft);border-radius:8px}.wd .chips a,.wd .chips span{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;margin:.2rem .3rem .2rem 0;padding:.25rem .6rem;border:1px solid var(--line);border-radius:999px;text-decoration:none;color:inherit}.wd .note{margin:.3rem 0}.wd .mt{font-size:.8rem;color:var(--muted)}.az{columns:3 12rem;column-gap:1.5rem}.az li{break-inside:avoid;margin:.15rem 0}.az small{color:var(--muted)}.letters{display:flex;flex-wrap:wrap;gap:.4rem;margin:.8rem 0}.letters a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;box-sizing:border-box;padding:.2rem .5rem;border:1px solid var(--line);border-radius:6px;text-decoration:none}.dlg p{margin:.35rem 0}.dlg b{display:inline-block;min-width:4.5rem}.ph{border:1px solid var(--line);border-radius:12px;padding:.8rem 1rem;margin:.7rem 0;background:var(--surface)}.ph .say{font-size:1.1rem;font-weight:600}.ph .no{color:var(--muted);text-decoration:line-through}.pager{display:flex;justify-content:space-between;gap:1rem;margin:1.2rem 0}.wd section{margin:1.1rem 0}.wd h2{font-size:1.15rem;margin:.2rem 0 .4rem}.wd h3{font-size:1rem;margin:.6rem 0 .3rem}.wd .senses{padding-inline-start:1.3rem}.wd .senses li,.wd .pat li,.wd .mis li,.wd .cf li,.wd .xt li{margin:.4rem 0}.wd .senses .mean{font-size:1.05rem}.wd .no{color:var(--muted);text-decoration:line-through}.wd details{border:1px solid var(--line);border-radius:10px;padding:0 .8rem;margin:.4rem 0}.wd summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}.wd details p{margin:0 0 .6rem}.wd .chips small{margin-inline-start:.4em;color:var(--muted);font-size:.85em}.wd .vf{border-collapse:collapse}.wd .vf th,.wd .vf td{border:1px solid var(--line);padding:.35rem .7rem;text-align:start}`;
const page = ({ lang, title, desc, p, alts, crumbs, body, jsonld = [], robots = '', langHref, section, ogImage = '' }) => {
  const t = S[lang], dir = RTL.has(lang) ? ' dir="rtl"' : '';
  const nav = [[`/${lang}/blog/`, 'Blog'], [`/${lang}/words/`, t.words], [`/${lang}/conversations/`, t.conv]].map(([h, n]) => [h, esc(n), h === section ? ' aria-current="page"' : '']);
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(fitTitle(title))}</title><meta name="description" content="${esc(desc)}">${robots ? `<meta name="robots" content="${robots}">` : ''}<meta name="theme-color" content="#0F3D3E"><link rel="canonical" href="${url(p)}">${hl(alts)}<meta property="og:type" content="article"><meta property="og:site_name" content="Lexkite"><meta property="og:url" content="${url(p)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${ogImage || SITE + '/og-default.png'}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/icons/icon.svg?v=3" type="image/svg+xml"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png?v=3">${[...jsonld, crumbsLd(crumbs)].map(ld).join('')}`;
  return `<!doctype html><html lang="${lang}"${dir}><head>${head}<style>${CSS}\n${SEO_CSS}\n${CSS2}</style></head><body><a class="skip" href="#nd">${esc(t.skip)}</a>
${siteHeader({ nav, open: [appHref(lang), esc(t.open)], home: landingHref(lang), lang, langHref })}
<main id="nd">
${crumbsHtml(crumbs)}
${body}
</main>
${siteFooter({ lang, text: `Lexkite – ${esc(t.words)} · ${esc(t.conv)}`, langHref })}
<script>${UI_JS}</script></body></html>`;
};
const crumbsLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) });

// ---------- Trang từ ----------
// Độ dày (docs/specs/seo-words-depth.md): khối nào có dữ liệu thật mới hiện; trang dưới DEPTH_MIN → noindex,follow (vẫn sinh, vẫn được liên kết).
const lmW = gitDate('web/js/data.js', 'web/js/lib', 'web/cpack/lib', 'web/packs', 'web/js/notes', 'web/cpack/usage', 'content/dict/wordnet.json', 'content/dict/wordnet.json.gz', 'web/cpack/write/models.js', 'web/cpack/speak/samples.js', 'scripts/dict/build.mjs', 'scripts/build-seo-pages.mjs', 'scripts/lib/seo-words.mjs', 'scripts/lib/seo-pages-i18n.mjs', 'scripts/lib/word-depth.mjs');
const twins = { v: 1, w: {}, c: {}, t: {} };
const built = {}; // l → Map(mục → { body, faq, m }) – dựng ở scripts/lib/seo-words.mjs (bodyOf), cùng nguồn với hộp từ của blog
let nW = 0, nWthin = 0, nWshallow = 0, nWr2miss = 0, nTopic = 0;
for (const l of LANGS) {
  built[l] = new Map();
  for (const e of setOf[l]) {
    const b = bodyOf(l, e);
    if (idxW[l].has(e) && missingOnR2(PRESENT, R2L, l, wPath(l, e))) { idxW[l].delete(e); nWr2miss++; } // chưa có trên R2 (R2 đóng băng) → noindex, ngoài sitemap/hreflang (§4d)
    if (idxW[l].has(e) && !deep(measure(b.body))) { idxW[l].delete(e); nWshallow++; } // dưới ngưỡng độ dày → noindex (trước khi dựng hreflang của mọi ngôn ngữ) – y hệt indexable() của lib
    built[l].set(e, b);
  }
}
const TP = topicPages(idxW, LANGS); // sau khi lọc mỏng: chủ đề có ≥ 10 từ index được + tên/đoạn giới thiệu bản ngữ
for (const l of LANGS) {
  const t = S[l], list = setOf[l];
  twins.w[l] = {};
  list.forEach(e => {
    const w = e.word, k = w.toLowerCase(), idx = idxW[l].has(e), { body: bodyAll, faq, m } = built[l].get(e);
    const alts = idx ? withDefault(LANGS.filter(x => idxW[x].has(e)).map(x => [x, wPath(x, e)]), idxW.en.has(e) ? wPath('en', e) : '') : [];
    const p = wPath(l, e), W = cap(w);
    const tid = idx ? TP.of(l, e) : null, tpg = tid && TP.pages[l].get(tid); // link ngược lên chủ đề (nội bộ, không thêm khối độ dày)
    const body = tpg ? bodyAll.replace(/<\/article>\s*$/, `<p class="mt">${esc(TP.ui[l].tocrumb)}: <a href="${topicPath(l, tid)}">${esc(tpg.name)}</a></p></article>`) : bodyAll;
    // Có nghĩa ngay trong tiêu đề (th/ar/id/ko, hạng 8–12 mà 0 bấm: người tìm "X แปลว่า/معنى X/arti X/X 뜻" thấy luôn đáp án) – chỉ dùng khi vừa ≤ 60 ký tự, không thì tiêu đề cũ.
    const tM = t.wTitleM && m ? fill(t.wTitleM, { w: W, m }) : '', ov = idx ? SERP[p] : null; // ghi đè có đo (content/seo/serp-overrides.json) – chỉ trang index được
    const title = ov?.t ? ov.t + ' | Lexkite' : (tM && [...tM].length <= 50 ? tM : fill(t.wTitle, { w: W })) + ' | Lexkite', desc = ov?.d ? uniq(usedD, l, ov.d, clip(`${W} – ${m}: “${e.ex}”`)) : uniq(usedD, l, clip(fill(t.wDesc, { w: W, m, ipa: e.ipa || '' })), clip(`${W} – ${m}: “${e.ex}”`));
    const im = idx ? imgOf(e) : null; // ảnh của chính từ (chỉ trang index được)
    const jl = { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: w, description: m, inLanguage: l, url: url(p), inDefinedTermSet: { '@type': 'DefinedTermSet', name: t.words, url: `${SITE}/${l}/words/` } };
    if (im) jl.image = { '@type': 'ImageObject', contentUrl: im.url, url: im.url, name: im.alt }; // ảnh riêng của từ (dòng riêng: không nối vào dòng registry cũ – gen-guard)
    const fq = faq && { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }; // chữ = đúng <details> trên trang (cổng seo-pages kiểm)
    const langHref = x => (idxW[x] && idxW[x].has(e) ? wPath(x, e) : `/${x}/words/`);
    write(p, page({ lang: l, title, desc, p, alts, crumbs: [[t.home, landingHref(l)], [t.words, `/${l}/words/`], [w, p]], body, jsonld: [jl, ...(body.includes('data-ans') ? [{ '@context': 'https://schema.org', '@type': 'WebPage', url: url(p), inLanguage: l, speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.ans'] } }] : []), ...(fq ? [fq] : [])], robots: idx ? '' : 'noindex,follow', langHref, section: `/${l}/words/`, ogImage: im ? im.url : '' }), { lm: lmW, alts, type: 'words', lang: l, index: idx, im });
    nW++; if (!idx) nWthin++;
    if (idx) twins.w[l][k] = slug.get(e);
  });
  writeShards(l);
  // Mục lục A–Z (mọi trang trong ngôn ngữ đều được liên kết → không mồ côi). Trang noindex: rel=nofollow – đo 6/12: 51 % (en 4.222/8.234) / 54 % (vi)
  // link của mục lục trỏ trang noindex, 66 % URL sitemap Google chưa biết (URL Inspection 3/12) → lượt bò dồn vào trang index được (seo-pages.mjs §9)
  const by = {}; for (const e of [...list].sort((a, b) => a.word.localeCompare(b.word, 'en'))) (by[e.word[0].toUpperCase()] ||= []).push(e);
  const hp = `/${l}/words/`, n = list.length, title = fill(t.hubW, { n }), desc = clip(fill(t.hubWd, { n }));
  const alts = withDefault(LANGS.map(x => [x, `/${x}/words/`]), '/en/words/');
  const body = `<article class="page"><header class="hero"><h1>${esc(title)}</h1><p>${esc(desc)}</p></header>
<nav class="letters" aria-label="A–Z">${Object.keys(by).map(c => `<a href="#l-${c}">${c}</a>`).join('')}</nav>
${Object.entries(by).map(([c, es]) => `<section aria-labelledby="l-${c}"><h2 id="l-${c}">${c}</h2><ul class="az">${es.map(e => `<li><a href="${wPath(l, e)}"${idxW[l].has(e) ? '' : ' rel="nofollow"'} lang="en" dir="ltr">${esc(e.word)}</a> <small>${esc(clip(l === 'en' ? e.def : l === 'vi' ? e.vi : gloss(l, e)[0], 40))}</small></li>`).join('')}</ul></section>`).join('\n')}
${cta(t.ctaB, t.ctaWn, appLink(l, 'vocab'), t.open)}${goLine(l, 'hub')}${toolLine(l)}</article>`;
  const jl = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: t.words, description: desc, inLanguage: l, url: url(hp) };
  write(hp, page({ lang: l, title: title + ' | Lexkite', desc, p: hp, alts, crumbs: [[t.home, landingHref(l)], [t.words, hp]], body, jsonld: [jl], langHref: x => `/${x}/words/`, section: hp }), { lm: lmW, alts, type: 'words', lang: l, index: true });
  // Trang chủ đề (13 ngôn ngữ): tên + đoạn giới thiệu bản ngữ + danh sách từ index được + liên kết sang chủ đề khác → /<lang>/words/topic/<id>
  const tpl = TP.pages[l], u = TP.ui[l];
  for (const [id, tp] of tpl) {
    const p = topicPath(l, id), n = tp.words.length, ws = [...tp.words].sort((a, b) => a.word.localeCompare(b.word, 'en'));
    const alts = withDefault(LANGS.filter(x => TP.pages[x].has(id)).map(x => [x, topicPath(x, id)]));
    const title = uniq(usedT, l, fill(u.title, { name: tp.name, n }) + ' | Lexkite', fill(u.title, { name: tp.name, n: n + '+' }) + ' | Lexkite'), desc = uniq(usedD, l, clip(fill(u.desc, { name: tp.name, n })), clip(fill(u.desc, { name: tp.name, n }) + ' ' + tp.intro));
    const others = [...tpl.values()].filter(x => x.id !== id).slice(0, 12);
    const body = `<article class="page wd"><header class="hero"><h1>${esc(tp.name)}</h1><p>${esc(tp.intro)}</p></header>
<section><h2>${esc(u.list)}</h2><ul class="az">${ws.map(e => `<li><a href="${wPath(l, e)}"${idxW[l].has(e) ? '' : ' rel="nofollow"'} lang="en" dir="ltr">${esc(e.word)}</a> <small>${esc(clip(gloss(l, e)[0], 40))}</small></li>`).join('')}</ul></section>
<section><h2>${esc(u.more)}</h2><p class="chips">${others.map(x => `<a href="${topicPath(l, x.id)}">${esc(x.name)}</a>`).join('')}</p></section>
${cta(t.ctaB, t.ctaWn, appLink(l, 'vocab'), t.open)}${goLine(l, 'hub')}${toolLine(l)}</article>`;
    const jl = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: tp.name, description: tp.intro, inLanguage: l, url: url(p), isPartOf: { '@type': 'DefinedTermSet', name: t.words, url: `${SITE}/${l}/words/` }, mainEntity: { '@type': 'ItemList', numberOfItems: n, itemListElement: ws.slice(0, 50).map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: url(wPath(l, e)), name: e.word })) } };
    write(p, page({ lang: l, title, desc, p, alts, crumbs: [[t.home, landingHref(l)], [t.words, hp], [tp.name, p]], body, jsonld: [jl], langHref: x => (TP.pages[x] && TP.pages[x].has(id) ? topicPath(x, id) : `/${x}/words/`), section: hp }), { lm: lmW, alts, type: 'words', lang: l, index: true });
    nTopic++;
  }
}

if (nShard && nShardFull > nShard * .01) throw new Error(`shard noindex: ${nShardFull}/${nShard} trang không tách được theo khung (> 1 %) – khung trang đổi? (scripts/build-seo-pages.mjs shellOf)`);

// ---------- Giao tiếp tự tin ----------
const UD = 'content/confidence/units';
const units = fs.readdirSync(UD).filter(f => f.endsWith('.json')).map(f => J(`${UD}/${f}`)).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
const CI = Object.fromEntries(LANGS.filter(l => l !== 'vi' && l !== 'en').map(l => [l, J(`content/confidence/i18n/${l}.json`)]));
const lmC = gitDate('content/confidence', 'scripts/build-seo-pages.mjs', 'scripts/lib/seo-pages-i18n.mjs');
const LEVELS = ['A1', 'A2', 'B1', 'B2'];
const cPath = (l, u) => `/${l}/conversations/${u.id}`;
// Độ phủ bản dịch: < 90 % chuỗi của bài có bản dịch → noindex (vẫn sinh trang, chữ thiếu hiện tiếng Anh)
const tr = (l, o, miss) => { if (!o) return ''; if (l === 'vi') return o.vi; if (l === 'en') return o.en; const v = CI[l][o.vi]; if (!v) miss.n++; miss.t++; return v || o.en; };
const cov = {}, idxC = {};
for (const l of LANGS) { idxC[l] = new Set(); for (const u of units) { const m = { n: 0, t: 0 }; [u.title, u.goal, ...u.phrases.flatMap(p => [p.mean, p.why])].forEach(o => tr(l, o, m)); cov[l + u.id] = m.t ? 1 - m.n / m.t : 1; if (cov[l + u.id] >= .9) idxC[l].add(u.id); } }
let nC = 0, nCthin = 0;
for (const l of LANGS) {
  const t = S[l], x = { n: 0, t: 0 }; twins.c[l] = [];
  units.forEach((u, i) => {
    const idx = idxC[l].has(u.id), p = cPath(l, u), ti = tr(l, u.title, x), goal = tr(l, u.goal, x);
    const alts = idx ? withDefault(LANGS.filter(y => idxC[y].has(u.id)).map(y => [y, cPath(y, u)]), idxC.en.has(u.id) ? cPath('en', u) : '') : [];
    const title = uniq(usedT, l, fill(t.cTitle, { t: ti }) + ' | Lexkite', fill(t.cTitle, { t: `${ti} (${u.title.en})` }) + ' | Lexkite'), desc = clip(fill(t.cDesc, { g: goal, n: u.phrases.length, lv: u.level }));
    const dl = u.dialogue || { lines: [] }, who = s => (s === 'a' ? dl.a || 'A' : YOU[l]);
    const prev = units[i - 1], next = units[i + 1];
    const body = `<article class="page wd">
<header class="hero"><h1><span class="em" aria-hidden="true">${esc(u.em || '')}</span>${esc(ti)}</h1><p>${esc(goal)}</p><div class="sub"><span class="chip">${esc(fill(t.lv, { l: u.level }))}</span><span class="chip">${esc(t.phrases)}: ${u.phrases.length}</span></div></header>
<section aria-labelledby="h-d"><h2 id="h-d">${esc(t.dlg)}</h2><div class="dlg" lang="en" dir="ltr">${dl.lines.map(([s, line]) => `<p><b>${esc(who(s))}:</b> ${esc(line)}</p>`).join('')}</div></section>
<section aria-labelledby="h-ph"><h2 id="h-ph">${esc(t.phrases)}</h2>${u.phrases.map(ph => `<div class="ph"><p class="say" lang="en" dir="ltr">${esc(ph.say)}</p><p>${esc(tr(l, ph.mean, x))}</p>${ph.not ? `<p><b>${esc(t.not)}:</b> <span class="no" lang="en" dir="ltr">${esc(ph.not)}</span></p>` : ''}${ph.why ? `<p><b>${esc(t.why)}:</b> ${esc(tr(l, ph.why, x))}</p>` : ''}</div>`).join('')}</section>
${cta(t.ctaC, t.ctaCn, appLink(l, 'confidence/' + u.id), t.ctaB)}${goLine(l, 'conv')}
<nav class="pager" data-lmx aria-label="${esc(t.conv)}">${prev ? `<a href="${cPath(l, prev)}" rel="prev">← ${esc(tr(l, prev.title, { n: 0, t: 0 }))}</a>` : '<span></span>'}${next ? `<a href="${cPath(l, next)}" rel="next">${esc(tr(l, next.title, { n: 0, t: 0 }))} →</a>` : ''}</nav>
</article>`;
    const jl = { '@context': 'https://schema.org', '@type': 'LearningResource', name: ti, description: goal, inLanguage: [l, 'en'], url: url(p), learningResourceType: 'Lesson', educationalLevel: u.level, isAccessibleForFree: true, teaches: u.phrases.map(q => q.say).slice(0, 8), isPartOf: { '@type': 'Course', name: t.conv, url: `${SITE}/${l}/conversations/` }, provider: { '@type': 'Organization', name: 'Lexkite', url: SITE + '/' } };
    write(p, page({ lang: l, title, desc, p, alts, crumbs: [[t.home, landingHref(l)], [t.conv, `/${l}/conversations/`], [ti, p]], body, jsonld: [jl], robots: idx ? '' : 'noindex,follow', langHref: y => (idxC[y].has(u.id) ? cPath(y, u) : `/${y}/conversations/`), section: `/${l}/conversations/` }), { lm: lmC, alts, type: 'conversations', lang: l, index: idx });
    nC++; if (!idx) nCthin++; else twins.c[l].push(u.id);
  });
  const hp = `/${l}/conversations/`, n = units.length, title = fill(t.hubC, { n }), desc = clip(fill(t.hubCd, { n }));
  const alts = withDefault(LANGS.map(y => [y, `/${y}/conversations/`]), '/en/conversations/');
  const body = `<article class="page"><header class="hero"><h1>${esc(title)}</h1><p>${esc(desc)}</p></header>
${LEVELS.map(lv => { const us = units.filter(u => u.level === lv); return us.length ? `<section class="grp" aria-labelledby="lv-${lv}"><h2 id="lv-${lv}">${esc(fill(t.lv, { l: lv }))}</h2><ul>${us.map(u => `<li><a href="${cPath(l, u)}">${esc(u.em || '')} ${esc(tr(l, u.title, { n: 0, t: 0 }))}</a> – ${esc(tr(l, u.goal, { n: 0, t: 0 }))}</li>`).join('')}</ul></section>` : ''; }).join('\n')}
${cta(t.ctaC, t.ctaCn, appLink(l, 'confidence'), t.ctaB)}${goLine(l, 'conv')}</article>`;
  const jl = { '@context': 'https://schema.org', '@type': 'Course', name: t.conv, description: desc, inLanguage: l, url: url(hp), isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'Lexkite', url: SITE + '/' }, hasPart: units.map(u => ({ '@type': 'LearningResource', name: tr(l, u.title, { n: 0, t: 0 }), url: url(cPath(l, u)) })) };
  write(hp, page({ lang: l, title: title + ' | Lexkite', desc, p: hp, alts, crumbs: [[t.home, landingHref(l)], [t.conv, hp]], body, jsonld: [jl], langHref: y => `/${y}/conversations/`, section: hp }), { lm: lmC, alts, type: 'conversations', lang: l, index: true });
}

// ---------- Bản tĩnh có sẵn (bộ từ, ngữ pháp) cho app → canonical ----------
const ids = dir => (fs.existsSync(path.join(D, dir)) ? fs.readdirSync(path.join(D, dir)).filter(f => f.endsWith('.html') && f !== 'index.html').map(f => f.slice(0, -5)) : []);
twins.t = { vi: { topic: ['/tu-vung/', ids('tu-vung')], grammar: ['/ngu-phap/', ids('ngu-phap')] }, en: { topic: ['/en/vocabulary/', ids('en/vocabulary')], grammar: ['/en/grammar/', ids('en/grammar')] } };
fs.mkdirSync(path.join(D, 'data'), { recursive: true });
fs.writeFileSync(path.join(D, 'data/seo-twins.json'), JSON.stringify(twins));

// ---------- Sitemap theo loại × ngôn ngữ ----------
const xl = alts => alts.map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(p)}"/>`).join('');
const sm = (f, list) => fs.writeFileSync(path.join(D, f), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${list.map(([u, lm, alts, , , im]) => `  <url><loc>${u}</loc><lastmod>${lm}</lastmod>${xl(alts)}${im ? `<image:image><image:loc>${esc(im.url)}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`);
// Cổng: mọi URL words của ngôn ngữ R2 trong sitemap phải có file trên R2 (theo sổ) – không bao giờ liệt kê URL 404 (§4d)
if (PRESENT) { const bad = urls.filter(u => u[3] === 'words' && R2L.has(u[4]) && missingOnR2(PRESENT, R2L, u[4], new URL(u[0]).pathname)); if (bad.length) throw new Error(`build-seo-pages: ${bad.length} URL sitemap words không có trên R2 (vd ${bad[0][0]})`); if (nWr2miss) console.log(`· words R2: ${nWr2miss} trang chưa có trên R2 → noindex, ngoài sitemap (content/seo/words-r2-present.json)`); }
for (const l of LANGS) sm(`sitemap-words-${l}.xml`, urls.filter(u => u[3] === 'words' && u[4] === l));
sm('sitemap-conversations.xml', urls.filter(u => u[3] === 'conversations'));
// + trang bài học tiếng Anh (build-samples-en.mjs: ngữ pháp, phát âm, IELTS Writing) → cùng một danh sách IndexNow
const extra = fs.existsSync('.seo-urls-en.txt') ? fs.readFileSync('.seo-urls-en.txt', 'utf8').split('\n').filter(Boolean) : [];
fs.writeFileSync('.seo-urls.txt', [...hashes, ...extra].join('\n') + '\n');
if (LM.save({ prefixes: LANGS.flatMap(l => [`/${l}/words/`, `/${l}/conversations/`]) })) console.log('· lastmod: đã ghi sổ content/seo/lastmod.json');
const per = LANGS.map(l => `${l} ${setOf[l].length}`).join(', ');
console.log(`✓ SEO trang app: ${nW} trang từ (${nWthin} noindex, trong đó ${nWshallow} vì dưới ngưỡng độ dày, ${nShard} vào shard động${nShardFull ? ` (${nShardFull} nguyên trang)` : ''}; ${per}) + ${nTopic} trang chủ đề + ${nC} bài giao tiếp (${nCthin} noindex) + ${LANGS.length * 2} mục lục · ${urls.length} URL index được · dist/data/seo-twins.json`);
