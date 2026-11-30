// Trang pháp lý đa ngôn ngữ: content/legal/{en,vi}/*.html (viết tay) → web/<lang>/{privacy,terms}.html cho 15 ngôn ngữ.
// - en là bản gốc có giá trị pháp lý; vi viết tay; 13 ngôn ngữ còn lại dịch máy từ en theo từng dòng (mỗi dòng = 1 khối HTML),
//   lưu đệm content/legal/cache/<lang>.json theo nội dung dòng → sửa bản en chỉ dịch lại dòng đổi.
// - Dòng chưa dịch được (mạng/giới hạn) → giữ tiếng Anh, không bao giờ lẫn tiếng Việt.
// - /privacy, /terms (gốc) = bản tiếng Anh + tự chuyển sang ngôn ngữ người dùng đã chọn trong app hoặc của trình duyệt.
// Dùng: node scripts/build-legal.mjs [--translate]   (--translate: gọi Google Translate cho dòng còn thiếu – chạy trong GitHub Action)
import fs from 'fs';
import { siteFooter, FOOT_CSS, SEO_L, landingHref, langSwitch, FOOT, themePage, themeSwitch, TSW_CSS, twinOr } from './lib/site-layout.mjs';
const R = new URL('../', import.meta.url), rd = p => fs.readFileSync(new URL(p, R), 'utf8');
const LANGS = { en: 'English', vi: 'Tiếng Việt', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', id: 'Bahasa Indonesia', th: 'ไทย', zh: '简体中文', ja: '日本語', ko: '한국어', hi: 'हिन्दी', ar: 'العربية', ru: 'Русский', tr: 'Türkçe' };
const PAGES = ['privacy', 'terms', 'schools', 'credits'], SITE = 'https://lexkite.com';
const NOTE = 'This translation is provided for your convenience. If there is any difference between versions, the English version prevails.';
const TRANSLATE = process.argv.includes('--translate');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const tagsOf = s => (s.match(/<\/?[a-z0-9]+/gi) || []).map(x => x.toLowerCase()).join(',');

async function gtx(line, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl === 'zh' ? 'zh-CN' : tl}&dt=t&format=html&q=${encodeURIComponent(line)}`;
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url); if (r.ok) { const j = await r.json(); const out = j[0].map(x => x[0]).join(''); if (tagsOf(out) === tagsOf(line)) return out; } } catch (e) { /* thử lại */ }
    await sleep(1500 * (i + 1));
  }
  return null;
}
const keep = s => /^<\/?table>$|^<!--VIMG-ROWS-->$/.test(s.trim()); // dòng chỉ có cấu trúc, không cần dịch
// /credits/: bảng ghi công ảnh Wikimedia sinh từ content/lexicon/img.json (trường photo, tier wiki) – tên/tác giả/giấy phép giữ nguyên, không dịch
const escA = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VIMG_ROWS = (() => { try { const img = JSON.parse(rd('content/lexicon/img.json')); return Object.entries(img.items || {}).filter(([, e]) => e.photo && e.photo.src && e.photo.src.tier === 'wiki').map(([k, e]) => { const s = e.photo.src, f = decodeURIComponent(String(s.ref).split('/File:')[1] || 'file').replace(/_/g, ' '); return `<tr><td lang="en">${escA(k.split('#')[0])}</td><td><a href="${escA(s.ref)}" rel="nofollow noopener">${escA(f)}</a></td><td>${escA(s.by)}</td><td>${escA(s.lic)}</td></tr>`; }).join('\n') || '<tr><td colspan="4">–</td></tr>'; } catch { return '<tr><td colspan="4">–</td></tr>'; } })();

const OK = {}; // name → ngôn ngữ đã dịch đủ (không nháp): hreflang chỉ liệt kê các bản này (docs/SEO-ARCH.md – không trỏ hreflang tới trang noindex)
const page = (lang, name, body, translated, draft) => {
  body = body.replace(/href="\/#\//g, 'href="/app/#/'); // liên kết vào app (form liên hệ…) – app học ở /app/
  const h1 = (body.match(/<h1>(.*?)<\/h1>/) || [, 'Lexkite'])[1].replace(/<[^>]+>/g, '');
  const desc = ((body.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [, h1])[1]).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/"/g, '&quot;').trim().slice(0, 155);
  const twin = twinOr({ ...Object.fromEntries(Object.keys(LANGS).filter(l => !OK[name] || OK[name].has(l)).map(l => [l, `/${l}/${name}`])), [lang]: `/${lang}/${name}` }); // bản dịch đủ (= hreflang) → còn lại /<l>/blog/
  const alt = draft ? '' : Object.keys(LANGS).filter(l => !OK[name] || OK[name].has(l)).map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}/${l}/${name}">`).join('\n  ');
  return themePage(`<!doctype html>
<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${h1} – Lexkite</title>
  <meta name="description" content="${desc}">${draft ? '\n  <meta name="robots" content="noindex">' : ''}
  <link rel="canonical" href="${SITE}/${lang}/${name}">
  ${alt}
  ${draft ? '' : `<link rel="alternate" hreflang="x-default" href="${SITE}/en/${name}">`}
  <meta name="theme-color" content="#0F3D3E">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Lexkite"><meta property="og:url" content="${SITE}/${lang}/${name}"><meta property="og:title" content="${h1.replace(/"/g, '&quot;')} – Lexkite"><meta property="og:description" content="${desc}"><meta property="og:image" content="${SITE}/og-default.png"><!-- OG cho mọi trang pháp lý 15 ngôn ngữ (web-sweep meta, 5/11) -->
  <link rel="icon" href="/icons/icon.svg?v=3" type="image/svg+xml">
  <link rel="stylesheet" href="/css/style.css">
  <style>${FOOT_CSS}${TSW_CSS}.lg .tbx{display:flex;align-items:center;gap:8px}.doc{max-width:760px;margin:0 auto;padding:2.5rem 1.25rem 4rem}.doc h2{margin-top:2rem}.doc li{margin:.35rem 0}.doc a,footer .bar>p a{text-decoration:underline;text-underline-offset:2px}.doc table{width:100%;border-collapse:collapse;font-size:.92rem;display:block;overflow-x:auto}.doc td,.doc th{overflow-wrap:break-word}.doc td,.doc th{border:1px solid var(--line);padding:.5rem .6rem;text-align:left;vertical-align:top}.lg{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.5rem}.lg .brand{display:inline-flex;align-items:center;min-height:44px}.tnote{background:var(--line);border-radius:10px;padding:.6rem .8rem;font-size:.85rem}</style>
</head>
<body>
  <main class="doc"${draft && lang !== 'en' ? ' lang="en" dir="ltr"' : ''}>
    <div class="lg"><a class="brand" href="${landingHref(draft ? 'en' : lang)}" style="padding:0"><img class="logo" src="/icons/icon.svg?v=3" alt=""><span class="wordmark">lex<b>kite</b></span></a>
      <div class="tbx">${themeSwitch(draft ? 'en' : lang)}${langSwitch({ lang, langHref: twin, label: FOOT[draft ? 'en' : lang][16] })}</div></div>
${translated ? `    <p class="tnote">${translated}</p>\n` : ''}${body.replace(/<table>/g, '<table tabindex="0">').split('\n').filter(Boolean).map(l => '    ' + l).join('\n')}
  </main>
${siteFooter({ lang: draft ? 'en' : lang, text: SEO_L[lang === 'vi' && !draft ? 'vi' : 'en'].foot, tm: SEO_L[lang === 'vi' && !draft ? 'vi' : 'en'].tm, langHref: twin }).replace('<footer class="site-foot">', `<footer class="site-foot"${draft && lang !== 'en' ? ' lang="en"' : ''}>`)}
</body>
</html>
`);
};

const cachePath = l => new URL(`content/legal/cache/${l}.json`, R);
let missing = 0, fails = 0, blocked = false; const PENDING = []; // ghi sau khi biết đủ bản nào là nháp
for (const lang of Object.keys(LANGS)) {
  const cache = fs.existsSync(cachePath(lang)) ? JSON.parse(fs.readFileSync(cachePath(lang), 'utf8')) : {};
  const used = {};
  const tr = async line => {
    if (keep(line)) return line;
    if (cache[line]) return (used[line] = cache[line]);
    if (TRANSLATE && !blocked) { const t = await gtx(line, lang); await sleep(1200); if (!t && ++fails > 5) blocked = true; /* bị chặn → dừng, lần sau chạy tiếp */ if (t) return (used[line] = cache[line] = t); }
    missing++; return line; // giữ tiếng Anh
  };
  fs.mkdirSync(new URL(`web/${lang}/`, R), { recursive: true });
  for (const name of PAGES) {
    let body, note = '', before = missing;
    if (lang === 'en' || lang === 'vi') body = rd(`content/legal/${lang}/${name}.html`);
    else {
      const lines = rd(`content/legal/en/${name}.html`).split('\n');
      const out = []; for (const l of lines) out.push(l.trim() ? await tr(l) : l);
      body = out.join('\n'); note = await tr(NOTE);
    }
    PENDING.push([lang, name, body, missing > before ? '' : note, missing > before]); if (!(missing > before)) (OK[name] ||= new Set()).add(lang); // còn dòng chưa dịch → bản nháp tiếng Anh, chặn lập chỉ mục
  }
  if (!['en', 'vi'].includes(lang)) fs.writeFileSync(cachePath(lang), JSON.stringify(used, null, 1)); // chỉ giữ dòng còn dùng
}
for (const [lang, name, body, note, draft] of PENDING) fs.writeFileSync(new URL(`web/${lang}/${name}.html`, R), page(lang, name, body.replace('<!--VIMG-ROWS-->', VIMG_ROWS), note, draft)); // còn dòng chưa dịch → bản nháp tiếng Anh, chặn lập chỉ mục
// Trang gốc /privacy, /terms: bản tiếng Anh + chuyển sang ngôn ngữ ưa thích (lựa chọn trong app → trình duyệt)
for (const name of PAGES) {
  const pick = `<script>(function(){try{var S=${JSON.stringify(Object.keys(LANGS))},s=localStorage.getItem('vb.uiLang'),l=s&&S.indexOf(s)>=0?s:null;if(!l){var n=navigator.languages||[navigator.language];for(var i=0;i<n.length;i++){var b=String(n[i]||'').toLowerCase().split('-')[0];if(S.indexOf(b)>=0){l=b;break}}}if(l&&l!=='en')location.replace('/'+l+'/${name}')}catch(e){}})();</script>`;
  const html = page('en', name, rd(`content/legal/en/${name}.html`).replace('<!--VIMG-ROWS-->', VIMG_ROWS), '').replace(`<link rel="canonical" href="${SITE}/en/${name}">`, `<link rel="canonical" href="${SITE}/en/${name}">\n  ${pick}`);
  fs.writeFileSync(new URL(`web/${name}.html`, R), html);
}
console.log(`✓ build-legal: ${Object.keys(LANGS).length} ngôn ngữ × ${PAGES.length} trang${missing ? ` · ${missing} dòng chưa dịch (đang hiện tiếng Anh – chạy --translate)` : ''}`);
if (blocked) console.log(`::warning title=build-legal: dịch máy bị chặn::gtx lỗi > 5 lần – dừng dịch, ${missing} dòng vẫn tiếng Anh (trang đó là bản nháp noindex). Bản dịch thật: content/legal/cache/<lang>.json, cổng scripts/test/legal-i18n.mjs`);
