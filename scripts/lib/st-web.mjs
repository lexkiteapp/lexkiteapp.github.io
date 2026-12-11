// 🎨 Trang web tĩnh theo Stitch v2.1 (Lexkite Kit) – dựng LÚC BUILD (Node, không DOM).
//   Khung TỰ SINH: brand/stitch/web/gen/<trang>.js + chrome.js (node scripts/stitch-v2-convert.mjs --web, từ brand/stitch/web/<trang>-light|dark.html + bind/<trang>.json).
//   CSS biên dịch sẵn: web/css/st-w-<trang>.css (node scripts/build-stitch-css.mjs) → nhúng vào <style> (không thêm request, không CDN).
//   Chữ tĩnh: khóa Việt → web/js/i18n/<lang>/v2web.js (pipeline i18n chung: i18n-fixed.json + i18n-fix.mjs, 15 ngôn ngữ).
//   1 DOM cho cả sáng/tối (class lt:/dk: = prefers-color-scheme, như app). Giáo viên chỉ qua chars() (web/teach/characters.json – Ama/Carlos 2D).
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { hk } from './i18n-pack.mjs'; import { DEFAULTS } from '../../functions/api/config.js';

const ROOT = process.cwd(), cache = new Map();
const load = f => { if (!cache.has(f)) cache.set(f, fs.readFileSync(path.join(ROOT, f), 'utf8')); return cache.get(f); };
// Cùng phép escape với scripts/lib/site-layout.mjs (thuộc tính luôn trong ngoặc kép → không cần đổi '): chữ trên trang khớp từng ký tự với JSON-LD/test
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Từ điển v2web theo ngôn ngữ (vi = chính khóa; en = chữ Stitch; 13 ngôn ngữ khác do i18n-fix sinh)
const dicts = {};
export function tr(lang) {
  if (!dicts[lang]) { const g = {}; for (const l of new Set(['en', lang])) { const f = `web/js/i18n/${l}/v2web.js`; if (fs.existsSync(path.join(ROOT, f))) vm.runInNewContext(load(f), { self: g }); }
    // gói 13 ngôn ngữ dùng KHÓA BĂM từ #545 (hk() của lib/i18n-pack) → tra cả khóa gốc lẫn khóa băm; trước đây chỉ tra khóa gốc → mọi chữ v2web trên landing rơi về tiếng Anh (05/11)
    const D = g.I18N_DICT || {}, get = (d, k) => d ? (d[k] != null ? d[k] : d[hk(k)]) : null; dicts[lang] = s => lang === 'vi' ? s : (get(D[lang], s) ?? get(D.en, s) ?? s); }
  return dicts[lang];
}

// Gọi khung TỰ SINH (cùng định dạng file với app: (self.ST2 ||= {})[k] = (d, t, e) => ({...}))
function frame(k) { const g = { self: {} }; g.self.ST2 = {}; vm.runInNewContext(load(`brand/stitch/web/gen/${k}.js`), g); return g.self.ST2[k]; }
const css = k => load(`web/css/st-w-${k}.css`).replace(/^\/\*[^*]*\*\/\n/, '');

// Trả { css, body }: body = vỏ chung (đầu trang + chân trang từ chrome.js) quanh main của trang. Generator giữ nguyên <head> SEO của mình.
//   d = dữ liệu thật của trang (biểu thức trong bind map dùng d.*), chrome = dữ liệu đầu/chân trang (siteChrome() bên dưới).
export function render(k, d, { lang = 'en', chrome } = {}) {
  const t = tr(lang), f = frame(k)(d, t, esc), c = frame('chrome')(chrome || d.chrome || {}, t, esc);
  const body = `<div class="v2s-web-${k}"><div class="${f.root}">${c.header}${f.header || ''}<main id="main">${f.main}</main>${f.footer || ''}${c.footer}</div></div>`;
  return { css: css(k), body };
}

// Khuôn Stitch cho nội dung dựng lúc build (bind map `protos` – vd thân bài markdown: h2/p/bảng/FAQ đúng class của mẫu bài viết) →
//   { tên: d => HTML } (brand/stitch/web/gen/<trang>.js, ST2.P.<trang>). Chữ tĩnh trong khuôn dịch theo lang như khung chính.
export function protos(k, lang = 'en') { const g = { self: { ST2: {} } }; vm.runInNewContext(load(`brand/stitch/web/gen/${k}.js`), g); const P = (g.self.ST2.P || {})[k]; return P ? P(tr(lang), esc) : {}; }

// ---- render('hub', d, …): KHUNG DANH SÁCH dùng chung (brand/stitch/web/hub-*.html + bind/hub.json) – chỉ mục blog (/<lang>/blog/, /page/N/, chuyên mục, thẻ);
//   sau này chỉ mục Speaking topics + Writing samples dùng lại y nguyên. Hợp đồng dữ liệu d (CHỮ THÔ – khung tự escape; trường *html / cover / date / crumbs / teacher là HTML dựng sẵn):
//   title, intro                      – h1 + đoạn giới thiệu của thẻ hero
//   crumbs, crumbsL                   – HTML đường dẫn (liên kết inline) trong viên đầu hero + aria-label của nav
//   chips [{ v: 'ok'|'free', text }]   – viên dưới đoạn giới thiệu (icon verified | lock_open)
//   teacher                           – teacher('carlos', 'wave') (cột phải hero; không khung/hào quang)
//   search, countL, count             – placeholder ô lọc (lọc thẻ trên trang, data-hub-q) + "Showing <strong>count</strong>" (data-hub-n, JS cập nhật)
//   filtersL, filters [{ label, href, on }] – viên lọc = liên kết (on → aria-current="page")
//   featured { href, title, excerpt, cat, date, read, cover, more } – thẻ nổi bật (bài đầu trang); {} → ẩn
//   listH, items [{ href, title, excerpt, cat, date, read, cover }] – lưới thẻ (cover: <picture> lấp khung, absolute inset-0); empty – HTML khi danh sách rỗng
//   pager { label, links [{ href, label, rel }] } – vào chỗ nút "Load more" (không có link → ẩn)
//   cta { kicker, h, p, chips [chữ], btn [href, chữ], ext [href, chữ] } – thẻ kêu gọi cuối; ext = nút add-on (data-ext-cta="hub" hidden, ext-cta.js mở trên Chromium máy tính)

// Giáo viên: CHỈ qua Chars.* như app. Mặc định = ảnh Emma/James (web/cpack/teacher/photo.js chạy thật trên Chars); DEFAULTS.tphoto = '0' (functions/api/config.js) + dựng lại → về bộ 2D.
let CH = null;
export const PHOTO = DEFAULTS.tphoto !== '0';
const chars = () => {
  if (CH) return CH;
  const g = { location: { search: '', hash: '' }, localStorage: { getItem: k => (k === 'lk.tphoto' ? (PHOTO ? '1' : '0') : null), setItem() {} } };
  vm.runInNewContext(load('web/js/characters.js'), { self: g }); if (PHOTO) vm.runInNewContext(load('web/cpack/teacher/photo.js'), { self: g, localStorage: g.localStorage, location: g.location, navigator: {} });
  return (CH = g.Chars);
};
/** Ảnh đại diện vuông (trang /go): src tuyệt đối. */
export const teacherAvatar = who => '/' + chars().avatar(who);
export function teacher(who, pose, { size = 240, cls = 'chr', alt } = {}) {
  const C = chars(); return C.img(who, { pose, size, cls, alt: alt ?? C.name(who), lazy: true }).replace(/src="(teach|cpack)\//g, 'src="/$1/').replace(/( srcset="|, )cpack\//g, '$1/cpack/').replace(/ data-fb="[^"]*" onerror="[^"]*"/, ''); // trang tĩnh: không cần dự phòng 2D
}
// Giáo viên "sống" (landing): Chars.idle(who) – poster mắt mở (khung 554×480, width/height giữ tỉ lệ → CLS 0) + vòng nghỉ 1–3 s VP9 alpha TẮT TIẾNG.
//   Video không có src lúc tải (data-src) → không tốn băng thông trước khi trang xong; /js/site.js (IDLE_JS) gắn nguồn sau 'load', chỉ khi trình duyệt
//   phát được VP9 và người dùng không bật giảm chuyển động; đang phát mới hiện (opacity) → Safari/iOS (mp4 xếp chồng alpha cần WebGL) giữ poster.
export const IDLE_W = 554, IDLE_H = 480;
export function teacherIdle(who, { w = 240, cls = '', alt, eager = false } = {}) {
  const C = chars(), load_ = eager ? ' fetchpriority="high"' : ' loading="lazy"';
  if (PHOTO) { // ảnh nửa người đứng sau "sàn" của mẫu; cùng chiều cao khung 2D cũ (w × 480/554) → không đẩy bố cục, không tải clip
    const ih = Math.round(w * IDLE_H / IDLE_W), p = C.poster(who), sz = who === 'carlos' ? [1122, 1397] : [1080, 1397], iw = Math.round(ih * sz[0] / sz[1]);
    return `<span class="${cls} inline-block" data-teacher="${who}"><img class="block h-auto mx-auto" style="width:${(iw / w * 100).toFixed(1)}%;border-radius:0 0 50% 50%/0 0 7% 7%" src="/${p}" srcset="/${p} 320w, /cpack/teacher/${p.split('/')[2]}/hero-480.webp 480w" sizes="${iw}px" alt="${esc(alt ?? C.name(who))}" width="${iw}" height="${ih}" decoding="async"${load_}><span aria-hidden="true" class="block" style="height:18px;margin:-9px 6% -9px;border-radius:50%;background:radial-gradient(closest-side,rgb(0 0 0/.32),transparent)"></span></span>`; // đáy bo + bóng tiếp đất: không vệt cắt ngang
  }
  const I = C.idle(who), h = Math.round(w * IDLE_H / IDLE_W), src = x => '/' + x;
  return `<span class="${cls} inline-block" data-idle><img class="block w-full h-auto" src="${src(I.poster)}" alt="${esc(alt ?? C.name(who))}" width="${w}" height="${h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>` +
    `<video class="absolute inset-0 w-full h-full opacity-0 transition-opacity" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="${src(I.webm)}" width="${w}" height="${h}"></video></span>`;
}
// Bật vòng nghỉ sau khi trang tải xong (không chặn LCP): bỏ qua nếu giảm chuyển động / không có VP9; hiện video khi đã phát được.
export const IDLE_JS = `addEventListener('load',function(){var d=document,m=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');if(!m||m.matches)return;[].forEach.call(d.querySelectorAll('[data-idle] video[data-src]'),function(v){if(!v.canPlayType('video/webm; codecs="vp9"'))return;v.addEventListener('playing',function(){v.style.opacity=1},{once:true});v.src=v.getAttribute('data-src');v.removeAttribute('data-src');var p=v.play();p&&p.catch&&p.catch(function(){})})});`;

// ---- Thu gọn trang đã dựng (KHÔNG đổi hình): CSS Stitch biên dịch cho cả nhóm → chỉ giữ luật trang thật dùng + đổi tên lớp Tailwind dài thành tên ngắn ----
//   1) bỏ luật có lớp không xuất hiện trong trang (lớp trong <script> coi như có – JS thêm lúc chạy) · 2) trang không có data-theme (web tĩnh theo
//   prefers-color-scheme) → bỏ nhánh :root[data-theme=…] (không bao giờ khớp) · 3) bỏ biến --st-*/--tw-* không ai dùng · 4) đổi tên lớp (cùng lúc trong
//   class="" ngoài <script> và bộ chọn CSS). Giữ nguyên: lớp JS nhắc tới, v2s-web-* (cổng stitch-web-diff), lớp khớp [class*=…] trong CSS.
//   Dùng cho trang có ngân sách gzip cứng (landing ≤ 16 KB). html phải có đúng 1 <style>.
export const blocks = s => { const out = []; let d = 0, st = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2) + 1; st = i + 1; continue; } if (s[i] === '{') d++; else if (s[i] === '}' && --d === 0) { out.push(s.slice(st, i + 1).trim()); st = i + 1; } } return out; };
export const splitSel = s => { const r = []; let d = 0, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '\\') { i++; continue; } if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (c === ',' && !d) { r.push(s.slice(a, i)); a = i + 1; } } r.push(s.slice(a)); return r.map(x => x.trim()).filter(Boolean); };
const CLS = /\.((?:\\.|[\w-])+)/g, unesc = s => s.replace(/\\(.)/g, '$1');
export function compact(html) {
  const m = html.match(/<style>([\s\S]*?)<\/style>/); if (!m) return html;
  const page = html.replace(m[0], () => '\u0000'), scripts = [...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x => x[1]).join('\n'), markup = page.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
  const used = new Map(); for (const a of markup.matchAll(/\sclass="([^"]*)"/g)) for (const c of a[1].split(/\s+/)) if (c) used.set(c, (used.get(c) || 0) + 1);
  // + lớp do JS NGOÀI trang thêm (vd dải gợi ý ngôn ngữ của /js/site-ui.js): khai báo trong data-lhint="lớp …" → không bị lọc khỏi CSS
  const words = new Set([...(scripts.match(/[A-Za-z_][\w-]*/g) || []), ...[...markup.matchAll(/\sdata-lhint="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/))]), theme = /data-theme/.test(page), have = c => used.has(c) || words.has(c);
  const keepSel = sel => (theme || !/(?<!:not\()\[data-theme=/.test(sel)) && [...sel.matchAll(CLS)].every(x => /^\d/.test(x[1]) || have(unesc(x[1])));
  const purge = css => blocks(css).map(b => { const j = b.indexOf('{'), sel = b.slice(0, j).trim();
    if (/^@(media|supports)/.test(sel)) { const inner = purge(b.slice(j + 1, -1)); return inner ? sel + '{' + inner + '}' : ''; }
    if (sel.startsWith('@')) return b; const k = splitSel(sel).filter(keepSel); return k.length ? k.join(',') + b.slice(j) : ''; }).join('');
  let css = purge(m[1]);
  if (!/<dialog/.test(markup)) css = css.replace(/(^|\})::backdrop\{[^}]*\}/, '$1'); // biến --tw-* cho ::backdrop: trang không có <dialog> Tailwind (hộp Tải app tự mang CSS)
  const refs = new Set([...css.matchAll(/var\((--(?:st|tw)-[\w-]+)/g), ...markup.matchAll(/var\((--(?:st|tw)-[\w-]+)/g)].map(x => x[1]));
  css = css.replace(/(--(?:st|tw)-[\w-]+):[^;}]*;?/g, (all, v) => refs.has(v) ? all : '').replace(/;}/g, '}').replace(/[^{}]+\{\}/g, '');
  // đổi tên: lớp có trong CSS lẫn trang, không bị JS/[class*=] nhắc tới → tên ngắn theo tần suất (cùng lúc trong bộ chọn CSS và class="" ngoài <script>)
  const inCss = new Set([...css.matchAll(CLS)].map(x => unesc(x[1]))), subs = [...css.matchAll(/\[class[*^]=["']?([^"'\]]+)/g)].map(x => x[1]);
  const names = [...used.keys()].filter(c => inCss.has(c) && !words.has(c) && !/^v2s-|^material-symbols/.test(c) && !subs.some(x => c.includes(x)) && c.length > 2).sort((a, b) => used.get(b) - used.get(a) || (a < b ? -1 : 1));
  const taken = new Set([...used.keys(), ...words]), map = new Map(); let n = 0;
  const id = i => { const A = 'abcdefghijklmnopqrstuvwxyz', B = A + '0123456789'; let s = A[i % 26]; i = Math.floor(i / 26); while (i > 0) { i--; s += B[i % 36]; i = Math.floor(i / 36); } return s; };
  for (const c of names) { let k; do k = id(n++); while (taken.has(k)); map.set(c, k); }
  css = css.replace(CLS, (all, e) => { const k = map.get(unesc(e)); return k ? '.' + k : all; });
  const re = s => s.replace(/(\sclass=")([^"]*)"/g, (_, a, v) => a + v.split(/\s+/).filter(Boolean).map(c => map.get(c) || c).join(' ') + '"');
  const body = page.split(/(<script[^>]*>[\s\S]*?<\/script>)/).map((x, i) => i % 2 ? x : re(x)).join('');
  return body.replace('\u0000', () => '<style>' + css + '</style>');
}
