// Chụp MỌI màn chính (trừ luồng bài học) để soát giao diện: 375 & 1440 × sáng/tối. Chạy trên CI (ui-audit-shots.yml: mỗi đêm + chạy tay), không chạy trên Mac.
// Dùng: node scripts/test/ui-audit-shots.mjs <base> <out> [vi|en]
// Ra: <out>/sheets/<vp>-<theme>-<khu vực>-NN.jpg (tờ lưới ≤12 ô, nhãn "màn · rộng×cao · theme", JPEG ≤300 KB, ô lỗi có khung đỏ) · <out>/flagged/ (chỉ tờ có ô đỏ)
//     <out>/report.md (lỗi xếp theo mức) · <out>/summary.txt (1 dòng cho Health board) · <out>/metrics.json (số liệu thô)
// Máy chấm mỗi ô (hàm audit() — thuần, có test ở scripts/test/ui-audit-rules.mjs): tràn ngang, chữ bị che, tương phản <4.5, vùng chạm <44, ô trống/placeholder, nút chính ngoài màn đầu, lỗi JS.
import { chromium } from 'playwright';
import { noProd } from './lib/no-prod.mjs';
import { audit, SEV_ORDER } from './lib/ui-audit-rules.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';
const BASE = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'uiaudit-out', LANG = process.argv[4] || 'en';
for (const d of ['shots', 'sheets', 'flagged']) fs.mkdirSync(`${OUT}/${d}`, { recursive: true });
// lỗi chỉ có vì CI chạy offline (noProd chặn lexkite.com): không phải lỗi người dùng
const OFFLINE_RE = /Turnstile|sitekey|net::ERR|Failed to load resource|Failed to fetch|NetworkError|lexkite\.com|ERR_BLOCKED|datamuse|CORS policy/i;
const SKIP_RE = /sandbox|toast|🧪|thử nghiệm/i; // banner chế độ thử nghiệm của ?sandbox=1 không phải giao diện thật
const ROUTES = ['welcome/setup', 'home', 'vocab', 'skills', 'tests', 'me', 'path', 'day/1', 'review', 'practice', 'dict/hello', 'dict/zzqxv', 'deck', 'library', 'grammar', 'grammar/ed-s-endings', 'courses', 'course', 'speaking', 'call', 'roleplay', 'say', 'speak', 'pron', 'listening', 'dictation', 'reading', 'write', 'paraphrase', 'cbt', 'qstats', 'quick', 'stats', 'streak', 'league', 'goal', 'settings', 'mistakes', 'toeic', 'toefl', 'resources', 'placement', 'contact', 'practice/kod', 'practice/kod?d=1', 'practice/ko', 'zzz-not-found', 'cambridge/a2-t1?p=listening', 'cambridge/a2-t1?p=speaking'];
const STATES = [['home', 'toast'], ['home', 'modal'], ['me', 'signed'], ['home', 'examsheet'], ['home', 'langsheet'], ['practice/kod', 'tlko'], ['practice/kod?d=1', 'tlko']];
const AREA = { 'welcome': 'chao', 'home': 'hoc', 'path': 'hoc', 'day/1': 'hoc', 'review': 'hoc', 'practice': 'hoc', 'courses': 'hoc', 'course': 'hoc', 'deck': 'hoc', 'library': 'hoc', 'mistakes': 'hoc', 'placement': 'hoc',
  'vocab': 'tu', 'dict/hello': 'tu', 'dict/zzqxv': 'tu', 'skills': 'ky-nang', 'grammar': 'ky-nang', 'grammar/ed-s-endings': 'ky-nang', 'speaking': 'ky-nang', 'call': 'ky-nang', 'roleplay': 'ky-nang', 'say': 'ky-nang', 'speak': 'ky-nang', 'pron': 'ky-nang', 'listening': 'ky-nang', 'dictation': 'ky-nang', 'reading': 'ky-nang', 'write': 'ky-nang', 'paraphrase': 'ky-nang',
  'tests': 'thi', 'cambridge/a2-t1?p=listening': 'thi', 'cambridge/a2-t1?p=speaking': 'thi', 'cbt': 'thi', 'quick': 'thi', 'toeic': 'thi', 'toefl': 'thi', 'qstats': 'thi' };
const areaOf = name => /^(popup|newtab|panel)/.test(name) ? name.split('-')[0] : name.startsWith('welcome') ? 'chao' : AREA[name.split('+')[0]] || 'toi-he-thong';
const VPS = { m: { width: 375, height: 812, isMobile: true, hasTouch: true }, d: { width: 1440, height: 900 } };
// UIA_VPS='390x844,768x1024' → khổ tùy chọn (chương trình rà soát toàn app 23/11: 390 + 768); UIA_ALL=1 → mọi route trong docs/ui-inventory.json
if (process.env.UIA_VPS) { for (const k of Object.keys(VPS)) delete VPS[k]; for (const v of process.env.UIA_VPS.split(',')) { const [w, h] = v.split('x').map(Number); VPS['w' + w] = { width: w, height: h, isMobile: w < 700, hasTouch: w < 700 }; } }
if (process.env.UIA_ALL && process.env.UIA_ALL !== 'cases') { try { const inv = JSON.parse(fs.readFileSync('docs/ui-inventory.json', 'utf8')); for (const r of inv.routes) { const h = r.hash.replace(/^#\//, ''); if (h && !ROUTES.includes(h) && !/^(welcome|lesson)/.test(h)) ROUTES.push(h); } } catch (e) { /* chưa có kiểm kê */ } }
// UIA_TL=es → chụp hub ngôn ngữ đích (docs/specs/tl-hubs.md) thay bộ route tiếng Anh; UIA_CFG = JSON cấu hình lk.cfg (vd {"v":{"tl_hubs":0}} = ảnh TRƯỚC qua kill switch)
const TL = /^[a-z]{2}$/.test(process.env.UIA_TL || '') ? process.env.UIA_TL : '';
if (TL) { ROUTES.splice(1, ROUTES.length, 'practice/' + TL, 'vocab', 'practice/' + TL + '?go=1', 'practice/' + TL + 'd'); STATES.length = 0; }
// UIA_EXT=1 → chụp add-on Chrome (extension/ nạp unpacked): popup 360, tab mới 1440/390, bảng tra từ content.js chèn lên trang; không chụp web app
const EXT = !!process.env.UIA_EXT;
if (EXT) { for (const k of Object.keys(VPS)) delete VPS[k]; Object.assign(VPS, { p: { width: 360, height: 640 }, n: { width: 1440, height: 900 }, t: { width: 390, height: 844, isMobile: true, hasTouch: true }, c: { width: 1280, height: 800 } }); }
const metrics = [], shots = [];
const still = '*,*::before,*::after{animation:none!important;transition:none!important}';
const safe = s => s.replace(/[^a-z0-9]+/gi, '_');
// UIA_BANNER=1 → chỉ chụp banner đồng ý Meta (docs/META-WEB.md): trang tĩnh /en/ + cấu hình/vùng giả (lk.cfg, lk.rg = eea | us) → nạp js/meta-pixel.js. 390 & 1280 × sáng/tối; fbevents.js bị chặn (không gọi Meta).
if (process.env.UIA_BANNER) {
  fs.mkdirSync(`${OUT}/banner`, { recursive: true }); const bb = await chromium.launch(); const out = [];
  for (const rg of ['eea', 'us']) for (const [w, h] of [[390, 844], [1280, 800]]) for (const scheme of ['light', 'dark']) {
    const ctx = await bb.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, locale: 'en', reducedMotion: 'reduce' }), pg = await ctx.newPage();
    await ctx.route(/connect\.facebook\.net|facebook\.com/, r => r.abort()); await noProd(ctx);
    await pg.addInitScript(() => { Object.defineProperty(navigator, 'webdriver', { get: () => false }); }); // meta-pixel.js tắt khi webdriver (bot) – chỉ để chụp ảnh
    await pg.addInitScript(([r]) => { try { localStorage.setItem('lk.cfg', JSON.stringify({ at: Date.now(), v: { meta_pixel: '123456789012345' } })); localStorage.setItem('lk.rg', r); localStorage.setItem('lk.rgAt', String(Date.now())); } catch (e) { /* bỏ qua */ } }, [rg]);
    await pg.goto(`${BASE}/en/`, { waitUntil: 'load' }).catch(() => {});
    await pg.addScriptTag({ url: '/packs/meta/pixel.js' }).catch(() => {}); await pg.waitForSelector('#lk-mp', { timeout: 9000 }).catch(() => {}); await pg.addStyleTag({ content: still }).catch(() => {});
    const f = `${rg}-${w}-${scheme}.jpg`, m = await pg.evaluate(() => { const b = document.getElementById('lk-mp'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth, btn: [...b.querySelectorAll('button')].map(x => { const q = x.getBoundingClientRect(); return [x.textContent, Math.round(q.width), Math.round(q.height)]; }) }; });
    await pg.screenshot({ path: `${OUT}/banner/${f}`, type: 'jpeg', quality: 80 }); out.push({ f, banner: !!m, ...(m || {}) }); await ctx.close();
  }
  await bb.close(); fs.writeFileSync(`${OUT}/banner/metrics.json`, JSON.stringify(out, null, 1));
  fs.writeFileSync(`${OUT}/summary.txt`, `Banner Meta: ${out.filter(o => o.banner).length}/${out.length} ảnh có banner; tràn ngang ${out.filter(o => o.docW > o.vw).length}\n`);
  console.log('✓ banner', out.length, 'ảnh'); process.exit(out.every(o => o.banner) ? 0 : 1);
}
// Đo trong trang: chỉ thu số liệu thô; mọi phán xét (ngưỡng, mức) nằm ở audit() để test được không cần trình duyệt.
async function measure(page, modal) {
  return page.evaluate(modal => {
    const H = innerHeight, W = innerWidth;
    const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && +cs.opacity > 0 ? r : null; };
    const sel = e => (e.tagName + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '')).toLowerCase();
    const txt = e => (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const rgba = c => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; };
    const view = document.getElementById('view'), vr = view && view.getBoundingClientRect();
    const prim = [...document.querySelectorAll('#view .btn.primary, #view .btn.pri, #view button.primary, #view .cta')].filter(vis);
    const first = prim[0], fr = first && first.getBoundingClientRect(), fixed = first && (() => { for (let n = first; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.position === 'fixed' || (c.position === 'sticky' && c.bottom !== 'auto')) return true; } return false; })(); /* nút (hoặc thanh chứa nó) cố định / dính ĐÁY màn → luôn ở màn đầu */
    const small = [...document.querySelectorAll('button,a[href],[role=button]')].filter(e => vis(e) && !e.closest('[aria-hidden=true]') && e.getBoundingClientRect().top < H).map(e => { const q = e.getBoundingClientRect(), ext = { w: 0, h: 0 }; if (getComputedStyle(e).position !== 'static') for (const pe of ['::after', '::before']) { const ps = getComputedStyle(e, pe); if (ps.position === 'absolute' && ps.content !== 'none') { ext.w = Math.max(ext.w, parseFloat(ps.width) || 0); ext.h = Math.max(ext.h, parseFloat(ps.height) || 0); } } /* vùng chạm mở rộng bằng ::after/::before tuyệt đối (after:-inset-y-…, before:-inset-2) */ return { e, q: { width: Math.max(q.width, ext.w), height: Math.max(q.height, ext.h) } }; }).filter(x => Math.min(x.q.width, x.q.height) < 44).map(x => ({ el: sel(x.e), text: txt(x.e), w: Math.round(x.q.width), h: Math.round(x.q.height), inline: getComputedStyle(x.e).display === 'inline' && !!x.e.closest('p,li,div,span') && x.e.parentElement && x.e.parentElement.textContent.trim().length > x.e.textContent.trim().length + 3 }));
    const leaf = [...document.querySelectorAll('body *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2) && !e.closest('script,style,[aria-hidden=true]'));
    const inView = leaf.filter(e => { const r = vis(e); return r && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; }).slice(0, 400);
    // chữ bị che: điểm giữa ô chữ (trong màn) rơi vào phần tử khác không cùng nhánh
    const barOf = t => { for (let n = t; n && n !== document.body; n = n.parentElement) { const ps = getComputedStyle(n).position; if (ps === 'fixed' || ps === 'sticky') { const b = n.getBoundingClientRect(); return b.top + b.height / 2 < H / 2 ? 'top' : 'bottom'; } } return null; };
    const inV = () => leaf.filter(e => { const r = vis(e); return r && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; }).slice(0, 400);
    const clipped = (e, x, y) => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const o = getComputedStyle(n); if (o.overflowX === 'visible' && o.overflowY === 'visible') continue; const q = n.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) return true; } return false; };
    const coverNow = pos => inV().map(e => { const r = e.getBoundingClientRect(); const t0 = Math.max(0, r.top), b0 = Math.min(H - 1, r.bottom), l0 = Math.max(0, r.left), r0 = Math.min(W - 1, r.right); if (b0 - t0 < 4 || r0 - l0 < 4) return null; /* điểm mẫu phải NẰM TRONG phần ô còn thấy (ô chỉ lộ mép màn hình từng bị kẹp ra ngoài → báo nhầm) */ const x = (l0 + r0) / 2, y = t0 + Math.min((b0 - t0) / 2, 12); const t = document.elementFromPoint(x, y); return t && t !== e && !e.contains(t) && !t.contains(e) && !clipped(e, x, y) && !(/^(input|textarea|select)$/i.test(t.tagName) && /material-symbols/.test(String(e.className))) && !(/^select$/i.test(t.tagName) && +getComputedStyle(t).opacity === 0 && t.closest('label') && t.closest('label').contains(e)) ? { el: sel(e), text: txt(e), by: sel(t), side: barOf(t), pos, dom: e.parentElement.outerHTML.slice(0, 260) + ' ⟵⟶ ' + t.outerHTML.slice(0, 200), disp: getComputedStyle(e).display + '/' + getComputedStyle(e).position, twin: !!(t.innerText && e.innerText && t.innerText.includes(e.innerText.trim().slice(0, 20))), wrap: getComputedStyle(e).display === 'inline' && e.getClientRects().length > 1, stretch: (() => { const q = getComputedStyle(t, '::after'); return q.position === 'absolute' && !!t.closest('button,a[href]') && (q.backgroundColor === 'rgba(0, 0, 0, 0)' || q.backgroundColor === 'transparent') && q.backgroundImage === 'none'; })(), overlay: getComputedStyle(e).pointerEvents === 'none', closed: !!(e.closest('details:not([open])') && !e.closest('summary')), iconCtl: /material-symbols/.test(String(e.className)) && !!t.closest('button,a[href],[role=button]') } : null; }).filter(Boolean).filter(c => !/sandbox|toast/i.test(c.by + ' ' + c.el + ' ' + c.text));
    // chữ bị che: đo ở ĐẦU trang và ở CUỐI trang; thanh dính che chữ đang trượt qua (cuộn tới được) thì lib bỏ, che lúc nghỉ thì giữ (lib/ui-audit-rules.mjs coverReal)
    const covered = modal ? [] : (() => { const y0 = scrollY; scrollTo(0, 0); const a = coverNow('top'); scrollTo(0, 1e6); const b = coverNow('bottom'); scrollTo(0, y0); return [...a, ...b].slice(0, 12); })();
    // tương phản chữ/nền (chỉ nền đặc; nền ảnh/gradient/trong suốt một phần thì bỏ qua)
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const contrast = [];
    for (const e of inView.slice(0, 160)) {
      const cs = getComputedStyle(e), fg = rgba(cs.color); if (!fg || fg.a < 0.95) continue;
      let bg = null, n = e, skip = false;
      while (n && n.nodeType === 1) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') { skip = true; break; } const c = rgba(s.backgroundColor); if (c && c.a >= 0.95) { bg = c; break; } if (c && c.a > 0.05) { skip = true; break; } n = n.parentElement; }
      if (skip || !bg) continue;
      const l1 = lum(fg), l2 = lum(bg), ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05), fs = parseFloat(cs.fontSize), big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
      contrast.push({ el: sel(e), text: txt(e), ratio: Math.round(ratio * 100) / 100, big, icon: /material-symbols/.test(String(e.className)) });
    }
    const placeholders = [...(view ? view.innerText.match(/\b(undefined|null|NaN|TODO|lorem ipsum)\b|\[object [A-Za-z]+\]|\{\{[^}]*\}\}|%[sd]\b/gi) || [] : [])].slice(0, 4);
    const emptyBoxes = [...document.querySelectorAll('#view [class*=bubble], #view [class*=placeholder], #view [class*=empty]')].filter(e => vis(e) && !e.matches('input,textarea,select') && !e.innerText.trim() && !e.querySelector('img,svg,canvas,input,textarea,video,picture')).slice(0, 4).map(sel);
    const brokenImgs = [...document.querySelectorAll('#view img')].filter(i => vis(i) && i.complete && i.naturalWidth === 0).slice(0, 4).map(i => (i.getAttribute('src') || '').slice(0, 60));
    return { touch: matchMedia('(pointer: coarse)').matches, vw: W, vh: H, docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, primary: prim.length, primaryInFold: first ? fr.bottom <= H || fixed : null, small, covered, contrast, placeholders, emptyBoxes, brokenImgs, contentW: vr ? Math.round(vr.width) : null, textLen: view ? view.innerText.trim().length : 0 };
  }, modal).catch(e => ({ measureFail: String(e.message).slice(0, 80) }));
}
// Ca riêng (màn sâu cần ngôn ngữ đích/route có tham số, không nằm trong ROUTES): luôn chụp, sáng + tối, ra <out>/cases/<tên>-<theme>.png (cả trang) + ô trong report.
// UIA_ALL=cases (input "all" của workflow) → CHỈ chụp các ca này (vài giây), bỏ lượt toàn app.
// ko 읽기 TOPIK II đề 1 (korean-reading.md, #3412): kiểm xuống dòng/cỡ chữ Hàn của đoạn văn trong khung cuộn, 390px.
const CASES = EXT ? [] : [{ name: 'ko-doc-TOPIK2-e1', tl: 'ko', hash: '#/practice/kox?lv=TOPIK2&e=1&p=dk', wait: '#lsnBub p[lang="ko"]', vp: { width: 390, height: 844, isMobile: true, hasTouch: true } }];
// Màn học → Stitch (#3700+): trước = cờ ux1 tắt (khung cũ), sau = ux1 bật (Stitch) · 390 + 1280 · sáng/tối. ls = localStorage ghim trước khi tải.
const VP_M = { width: 390, height: 844, isMobile: true, hasTouch: true }, VP_D = { width: 1280, height: 800, isMobile: false, hasTouch: false };
if (!EXT) for (const [nm, hash, wait] of [['verb-went', '#/verb/went', '#vbW'], ['verb', '#/verb', '#vbQ']]) for (const [st, ux1] of [['before', '0'], ['after', '1']]) for (const vp of [VP_M, VP_D])
  CASES.push({ name: `${nm}-${st}`, hash, wait: ux1 === '1' ? '[data-vb2] ' + wait : wait, vp, ls: { 'lk.ux1': ux1 } });
// Màn học → Stitch lô A2 (cpack/learn, gói learnv2): Cách dùng từ (chính · chuyên mục · trang từ), Viết thư (danh sách · luyện viết), Lộ trình, Gói học – cùng khung trước/sau
if (!EXT) for (const [nm, hash, wait] of [['usage', '#/usage', '#usQ'], ['usage-prep', '#/usage?c=prep', '#usRows a'], ['usage-depend', '#/usage/depend', '#usW'], ['letters', '#/letters', 'a[href="#/letters/gt1"]'], ['letter-gt1', '#/letters/gt1', '#lt'], ['path', '#/path', '[data-day]'], ['tracks', '#/tracks', 'select[data-lvsel]']]) for (const [st, ux1] of [['before', '0'], ['after', '1']]) for (const vp of [VP_M, VP_D])
  CASES.push({ name: `${nm}-${st}`, hash, wait: ux1 === '1' ? '[data-lv2] ' + wait : wait, vp, ls: { 'lk.ux1': ux1 } });
// 🏙️ Truyện tranh LexKite City (docs/specs/lexkite-city.md): lối vào, chọn tập, khung đọc, cuối chương · cờ ghim bật
if (!EXT) for (const [nm, hash, wait] of [['city-entry', '#/stories', '.cm-entry'], ['city-eps', '#/stories/city', '.cm-ep img'], ['city-panel', '#/stories/city-s01-e02/0/2', '.cm-fig img'], ['city-end', '#/stories/city-s01-e02/0/12', '#cmQuiz']]) for (const vp of [VP_M, VP_D])
  CASES.push({ name: nm, hash, wait, vp, ls: { 'lk.city': '1' } });
// seri có công tắc riêng (đang tắt cho mọi người): ghim máy để chụp
if (!EXT) for (const [nm, hash, wait] of [['city2-eps', '#/stories/city/s02', '.cm-ses ~ .cm-eps img'], ['city2-panel', '#/stories/city-s02-e01/0/8', '.cm-fig img'], ['city2-b1', '#/stories/city-s02-e11/0/2', '.cm-fig img'], ['city4-eps', '#/stories/city/s04', '.cm-ses ~ .cm-eps img'], ['city4-panel', '#/stories/city-s04-e01/0/8', '.cm-fig img'], ['city4-b1', '#/stories/city-s04-e10/0/2', '.cm-fig img'], ['city6-eps', '#/stories/city/s06', '.cm-ses ~ .cm-eps img'], ['city6-panel', '#/stories/city-s06-e02/0/8', '.cm-fig img'], ['city6-b1', '#/stories/city-s06-e09/0/2', '.cm-fig img'], ['city7-eps', '#/stories/city/s07', '.cm-ses ~ .cm-eps img'], ['city7-panel', '#/stories/city-s07-e02/0/8', '.cm-fig img'], ['city7-b1', '#/stories/city-s07-e09/0/2', '.cm-fig img'], ['city9-eps', '#/stories/city/s09', '.cm-ses ~ .cm-eps img'], ['city9-panel', '#/stories/city-s09-e02/0/8', '.cm-fig img'], ['city9-b1', '#/stories/city-s09-e03/0/2', '.cm-fig img']]) for (const vp of [VP_M, VP_D])
  CASES.push({ name: nm, hash, wait, vp, ls: { 'lk.city': '1', 'lk.city_s02': '1', 'lk.city_s03': '1', 'lk.city_s04': '1', 'lk.city_s05': '1', 'lk.city_s10': '1', 'lk.city_s06': '1', 'lk.city_s07': '1', 'lk.city_s08': '1', 'lk.city_s09': '1' } });
const browser = await chromium.launch();
fs.mkdirSync(`${OUT}/cases`, { recursive: true });
for (const c of CASES) for (const scheme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: c.vp.width, height: c.vp.height }, isMobile: c.vp.isMobile, hasTouch: c.vp.hasTouch, colorScheme: scheme, locale: LANG, reducedMotion: 'reduce' });
  await noProd(ctx);
  if (c.tl) await ctx.addInitScript(tl => { try { localStorage.setItem('lk.' + tl, '1'); localStorage.setItem('lk.tl', tl); } catch (e) { /* riêng tư */ } }, c.tl); // bật + chọn ngôn ngữ đích như người học beta
  if (c.ls) await ctx.addInitScript(ls => { try { for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v); } catch (e) { /* riêng tư */ } }, c.ls);
  const page = await ctx.newPage(), errs = [], name = `${c.name}@${c.vp.width}`;
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 100)));
  page.on('console', m => { if (m.type() === 'error' && !OFFLINE_RE.test(m.text())) errs.push('console: ' + m.text().slice(0, 100)); });
  try {
    await page.goto(`${BASE}/app/?sandbox=1&hl=${LANG}#/welcome/setup`, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForSelector('#obNext, #go', { timeout: 8000 }).catch(() => {});
    for (let i = 0; i < 8 && !(await page.$('#go')) && (await page.$('#obNext')); i++) { await page.click('#obNext').catch(() => {}); await page.waitForTimeout(200); }
    const go = await page.$('#go'); if (go) { await go.click().catch(() => {}); await page.waitForTimeout(1800); }
    await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, c.hash); await page.waitForSelector(c.wait, { timeout: 15000 }); await page.waitForTimeout(800);
    await page.addStyleTag({ content: still }).catch(() => {});
    await page.evaluate(() => { const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t._msg = null; } document.activeElement && document.activeElement.blur && document.activeElement.blur(); }).catch(() => {});
    const f = `${OUT}/cases/${c.name}-${c.vp.width}-${scheme}.png`;
    await page.screenshot({ path: f, fullPage: true });
    metrics.push({ vn: 'case', cvp: c.vp, scheme, route: name, ...(await measure(page)), errs: [...errs] });
  } catch (e) { metrics.push({ vn: 'case', cvp: c.vp, scheme, route: name, fail: String(e.message).slice(0, 80) }); }
  await ctx.close();
}
if (process.env.UIA_ALL === 'cases') for (const k of Object.keys(VPS)) delete VPS[k]; // chỉ ca riêng

// ── Add-on: popup / tab mới / bảng tra từ ──────────────────────────────────────
// Shadow DOM của bảng tra là 'open' khi navigator.webdriver (content.js) → đo được nút nhỏ, chữ tràn, bảng ra ngoài màn.
async function measureBox(page) {
  return page.evaluate(() => {
    const host = document.querySelector('ielts-lexi-popup'); const root = host && host.shadowRoot; if (!root) return { noRoot: true };
    const box = root.querySelector('.box'); if (!box || box.hidden) return { hidden: true };
    const r = box.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const small = [...root.querySelectorAll('button,a,[role=button],select,input')].map(e => { const q = e.getBoundingClientRect(), a = getComputedStyle(e, '::after'), ext = a.position === 'absolute' && a.content !== 'none' ? { w: parseFloat(a.width) || 0, h: parseFloat(a.height) || 0 } : { w: 0, h: 0 }; return { e, q: { width: Math.max(q.width, ext.w), height: Math.max(q.height, ext.h) } }; }).filter(x => x.q.width > 2 && Math.min(x.q.width, x.q.height) < 44) /* vùng chạm mở rộng bằng ::after tuyệt đối */.map(x => ({ el: x.e.tagName.toLowerCase() + (x.e.className ? '.' + String(x.e.className).split(' ')[0] : ''), text: (x.e.innerText || x.e.getAttribute('aria-label') || x.e.title || '').trim().slice(0, 24), w: Math.round(x.q.width), h: Math.round(x.q.height) }));
    const over = [...root.querySelectorAll('.box *')].filter(e => e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && getComputedStyle(e).overflowX === 'visible' && !/^(svg|path)$/i.test(e.tagName)).slice(0, 5).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + (e.innerText || '').trim().slice(0, 30));
    return { rect: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }, W, H, outside: r.left < 0 || r.top < 0 || r.right > W + 1 || r.bottom > H + 1, small, over, text: box.innerText.trim().replace(/\s+/g, ' ').slice(0, 160), btns: [...root.querySelectorAll('button')].map(b => (b.innerText || b.title || b.getAttribute('aria-label') || '').trim().slice(0, 14)) };
  }).catch(e => ({ fail: String(e.message).slice(0, 80) }));
}
const boxIssues = (b, coarse) => { const o = []; if (!b || b.noRoot) o.push({ sev: 'high', rule: 'panel', msg: 'bảng tra không xuất hiện (không có ielts-lexi-popup)' }); else if (b.hidden) o.push({ sev: 'high', rule: 'panel', msg: 'bảng tra ẩn sau thao tác' }); else if (!b.fail) { if (b.outside) o.push({ sev: 'high', rule: 'panel', msg: `bảng ra ngoài màn: ${JSON.stringify(b.rect)} trong ${b.W}×${b.H}` }); for (const s of coarse ? b.small.slice(0, 6) : []) o.push({ sev: 'medium', rule: 'touch', msg: `nút trong bảng nhỏ ${s.w}×${s.h} (<44): ${s.el} "${s.text}"` }); for (const s of b.over) o.push({ sev: 'medium', rule: 'overflow', msg: `chữ tràn khỏi ô trong bảng: ${s}` }); } return o; };
const snap = async (pg, f, full) => { await pg.bringToFront().catch(() => {}); for (const fp of full ? [true, false] : [false]) { try { await pg.screenshot({ path: f, type: 'jpeg', quality: 70, fullPage: fp, timeout: 10000 }); return; } catch (e) { console.log('chụp lỗi', f, String(e.message).slice(0, 60)); } } fs.writeFileSync(f, ''); };
// Vùng chạm (kể cả ::after mở rộng) của hai điều khiển khác nhau giao nhau > 4px cả hai chiều → chạm nhầm. Chạy trong trang (shadow=true: gốc là shadowRoot của bảng tra).
const ovlFn = shadow => {
  const root = shadow ? (document.querySelector('ielts-lexi-popup') || {}).shadowRoot : document; if (!root) return [];
  const rects = [...root.querySelectorAll('button,a[href],[role=button],select,input')].map(e => { const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2 || e.closest('[hidden]') || getComputedStyle(e).visibility === 'hidden') return null; const a = getComputedStyle(e, '::after'); let l = q.left, r = q.right, t = q.top, b = q.bottom; const clip = { l: -1e9, r: 1e9, t: -1e9, b: 1e9 }; for (let n = e.parentElement; n && n !== document.documentElement; n = n.parentElement) { const o = getComputedStyle(n); if (o.overflowX !== 'visible' || o.overflowY !== 'visible') { const c = n.getBoundingClientRect(); clip.l = Math.max(clip.l, c.left); clip.r = Math.min(clip.r, c.right); clip.t = Math.max(clip.t, c.top); clip.b = Math.min(clip.b, c.bottom); } } /* phần đã cuộn khuất trong khung cuộn không chạm được */ if (a.position === 'absolute' && a.content !== 'none') { const w = parseFloat(a.width) || 0, h = parseFloat(a.height) || 0, cx = (a.left !== 'auto' && a.right !== 'auto') ? [q.left + parseFloat(a.left), q.right - parseFloat(a.right)] : [q.left, q.right], cy = (q.top + q.bottom) / 2; if (w) { l = Math.min(l, cx[0]); r = Math.max(r, cx[1]); } if (h) { t = Math.min(t, cy - h / 2); b = Math.max(b, cy + h / 2); } } l = Math.max(l, clip.l); r = Math.min(r, clip.r); t = Math.max(t, clip.t); b = Math.min(b, clip.b); if (r - l < 2 || b - t < 2) return null; return { e, l, r, t, b, n: (e.innerText || e.getAttribute('aria-label') || e.title || e.tagName).trim().slice(0, 18) }; }).filter(Boolean);
  const out = []; for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const A = rects[i], B = rects[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue; const w = Math.min(A.r, B.r) - Math.max(A.l, B.l), h = Math.min(A.b, B.b) - Math.max(A.t, B.t); if (w > 4 && h > 4) out.push(`"${A.n}" × "${B.n}" ${Math.round(w)}×${Math.round(h)}px`); }
  return out.slice(0, 4);
};
const ovlIssues = list => list.map(m => ({ sev: 'medium', rule: 'touch-overlap', msg: 'vùng chạm chồng nhau: ' + m }));
async function extShots() {
  const EXT_DIR = path.resolve('extension');
  const FIX = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fixture</title><style>body{font:18px/1.7 Georgia,serif;max-width:720px;margin:30px auto;padding:0 20px}.end{margin-top:60vh;text-align:right}.dk{background:#111418;color:#e6e6e6}</style></head><body><h1>Why cities are planting forests</h1><p>Urban planners argue that trees are infrastructure. Dense canopies improve the <span id="w">resilience</span> of neighbourhoods during <span id="w2">heatwaves</span>.</p><p id="s">Although the initial cost is considerable, the long-term benefits to public health far outweigh the investment.</p><p>A <span id="x">zzqxvplm</span> and an <span id="long">incomprehensibilities</span>.</p><p class="end">Residents demand <span id="edge">action</span></p></body></html>`;
  const mk = async (scheme, lang, vp) => { const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'uiaext-')), { channel: 'chromium', headless: true, locale: lang, viewport: { width: vp.width, height: vp.height }, colorScheme: scheme, reducedMotion: 'reduce', isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, args: [`--disable-extensions-except=${EXT_DIR}`, `--load-extension=${EXT_DIR}`, `--lang=${lang}`] }); await noProd(ctx); await ctx.route('https://t1.example.com/**', r => r.fulfill({ contentType: 'text/html', body: FIX })); let sw = ctx.serviceWorkers()[0]; if (!sw) sw = await ctx.waitForEvent('serviceworker', { timeout: 15000 }); return { ctx, id: new URL(sw.url()).host }; };
  const LANGS = ['en', 'vi', 'de', 'ru', 'ja', 'ar'];
  const note = (vn, scheme, name, f, extra, mm) => { shots.push({ vn, scheme, name, f }); metrics.push({ vn, scheme, route: name, f, ...mm, extra, errs: [] }); };
  for (const scheme of ['light', 'dark']) {
    // 1) Popup + tab mới: tối đa 6 ngôn ngữ × (trống | có dữ liệu mẫu)
    for (const vn of ['p', 'n', 't']) {
      const { ctx, id } = await mk(scheme, 'en-US', VPS[vn]); const pg = await ctx.newPage(); await pg.bringToFront(); const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 100)));
      const url = vn === 'p' ? `chrome-extension://${id}/popup.html` : `chrome-extension://${id}/newtab.html`, stem = vn === 'p' ? 'popup' : 'newtab';
      for (const seeded of [false, true]) {
        if (seeded) { const ap = await ctx.newPage(); await ap.goto(`chrome-extension://${id}/app/index.html?demo=1&hl=en#/home`, { waitUntil: 'domcontentloaded' }).catch(() => {}); await ap.waitForTimeout(6000); await ap.close(); }
        for (const lang of seeded ? LANGS : ['en', 'vi']) {
          if (vn !== 'p' && !['en', 'vi', 'ar'].includes(lang) && !(lang === 'de' && vn === 'n')) continue;
          await pg.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => {}); await pg.evaluate(l => chrome.storage.local.set({ uiLang: l }), lang).catch(() => {});
          const t0 = Date.now(); await pg.goto(url, { waitUntil: 'load' }).catch(() => {});
          let tm = null; if (vn === 'p' && scheme === 'light' && ['en', 'vi'].includes(lang)) { // đo lúc #dueChips có nội dung (popup.js đã đọc xong storage) bằng MutationObserver chạy từ document_start → không dính trang cũ
            if (!pg.__tm) { pg.__tm = 1; await pg.addInitScript(() => { const ob = new MutationObserver(() => { const c = document.getElementById('dueChips'); if (c && c.children.length && window.__ready == null) { window.__ready = Math.round(performance.now()); ob.disconnect(); } }); ob.observe(document, { childList: true, subtree: true }); }); }
            const xs = []; for (let k = 0; k < 4; k++) { await pg.goto(url, { waitUntil: 'load' }).catch(() => {}); await pg.waitForFunction(() => window.__ready != null, null, { timeout: 4000 }).catch(() => {}); xs.push(await pg.evaluate(() => ({ ready: window.__ready == null ? -1 : window.__ready, fcp: Math.round((performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0) })).catch(() => ({ ready: -1, fcp: 0 }))); } xs.shift(); xs.sort((p, q) => p.ready - q.ready); tm = xs[1]; console.log('popup-open', lang, seeded ? 'seed' : 'empty', JSON.stringify(xs)); } if (vn === 'p') await pg.waitForFunction(() => { const d = document.getElementById('due'); return d && d.textContent !== '0' || document.querySelector('#recent *, #quick *'); }, null, { timeout: 4000 }).catch(() => {}); const ready = Date.now() - t0;
          await pg.addStyleTag({ content: still }).catch(() => {}); await pg.waitForTimeout(500);
          const name = `${stem}-${lang}-${seeded ? 'seed' : 'empty'}`, f = `${OUT}/shots/${vn}-${scheme}-${safe(name)}.jpg`; await snap(pg, f, vn === 'p');
          const extra = tm ? [{ sev: tm.ready > 150 ? 'medium' : 'low', rule: 'perf', msg: `popup: nội dung đủ sau ${tm.ready} ms, vẽ đầu ${tm.fcp} ms (trung vị 3 lần, mục tiêu <150)` }] : [];
          if (vn === 'p') { const w = await pg.evaluate(() => document.documentElement.scrollHeight); if (w > 600) extra.push({ sev: 'low', rule: 'popup-h', msg: `popup cao ${w}px > 600 (Chrome cắt + cuộn)` }); }
          if (vn === 'p' && scheme === 'light' && lang === 'en' && seeded) { const pp = await pg.evaluate(() => ({ due: document.getElementById('due').textContent.trim(), streak: document.getElementById('streak').textContent.replace(/\D/g, '') })); const ap = await ctx.newPage(); await ap.goto(`chrome-extension://${id}/app/index.html#/home`, { waitUntil: 'domcontentloaded' }).catch(() => {}); await ap.waitForTimeout(5000); const aa = await ap.evaluate(() => ({ due: ([...document.querySelectorAll('[data-due]')].find(e => !e.hidden) || {}).textContent || '0', streak: (document.querySelector('#streakPill span') || {}).textContent || '' })).catch(() => ({})); await ap.close(); const dn = String(aa.due).replace(/\D/g, ''); console.log('parity', JSON.stringify({ pp, aa })); if (dn !== String(pp.due).replace(/\D/g, '') && !(aa.due === '99+' && +pp.due > 99)) extra.push({ sev: 'high', rule: 'sync', msg: `thẻ cần ôn lệch web app: popup ${pp.due} vs app ${aa.due}` }); if (String(aa.streak).trim() !== pp.streak) extra.push({ sev: 'high', rule: 'sync', msg: `streak lệch web app: popup ${pp.streak} vs app ${aa.streak}` }); }
          if (vn !== 'p') extra.push(...ovlIssues(await pg.evaluate(ovlFn, false).catch(() => [])));
          note(vn, scheme, name, f, extra, { ...(await measure(pg, false)), textLen: await pg.evaluate(() => document.body.innerText.trim().length).catch(() => 0), errs: [...errs] }); errs.length = 0;
        }
      }
      await ctx.close();
    }
    // 2) Bảng tra từ trên trang bài báo
    for (const [lang, vp] of [['en-US', 'c'], ['vi-VN', 'c'], ['en-US', 't']]) {
      const { ctx, id } = await mk(scheme, lang, VPS[vp]); const ap = await ctx.newPage(); await ap.goto(`chrome-extension://${id}/app/index.html?demo=1&hl=${lang.slice(0, 2)}#/home`, { waitUntil: 'domcontentloaded' }).catch(() => {}); await ap.waitForTimeout(4000);
      const pg = await ctx.newPage(); await pg.goto('https://t1.example.com/article', { waitUntil: 'load' }); if (scheme === 'dark') await pg.evaluate(() => document.body.parentElement.classList.add('dk') || document.body.classList.add('dk')); await pg.waitForTimeout(800);
      for (const [key, sel] of [['word', '#w'], ['word2', '#w2'], ['unknown', '#x'], ['long', '#long'], ['edge', '#edge'], ['sentence', '#s']]) {
        await pg.evaluate(() => window.scrollTo(0, 0)); await pg.locator(sel).scrollIntoViewIfNeeded().catch(() => {});
        if (key === 'sentence') { // bôi cả câu (kéo chuột) → hiện nút 🌐 (chế độ 'icon') → bấm nút → bảng dịch đoạn
          const b0 = await pg.locator(sel).boundingBox(); if (b0) { await pg.mouse.move(b0.x + 1, b0.y + 4); await pg.mouse.down(); await pg.mouse.move(b0.x + b0.width - 1, b0.y + b0.height - 4, { steps: 8 }); await pg.mouse.up(); }
          const fab = pg.locator('ielts-lexi-popup .fab'); await fab.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {}); await fab.click({ timeout: 3000 }).catch(() => {});
          await pg.waitForFunction(() => { const h = document.querySelector('ielts-lexi-popup'), t = h && h.shadowRoot && h.shadowRoot.querySelector('#tr'); return t && t.getAttribute('aria-busy') !== 'true'; }, null, { timeout: 25000 }).catch(() => {}); }
        else await pg.locator(sel).dblclick().catch(() => {});
        await pg.waitForFunction(() => { const h = document.querySelector('ielts-lexi-popup'); const b = h && h.shadowRoot && h.shadowRoot.querySelector('.box'); return b && !b.hidden && b.innerText.trim().length > 3; }, null, { timeout: key === 'sentence' ? 19000 : 6000 }).catch(() => {});
        await pg.waitForTimeout(2500);
        const b = await measureBox(pg), name = `panel-${lang.slice(0, 2)}-${key}-${vp === 'c' ? 'desk' : 'phone'}`, f = `${OUT}/shots/${vp}-${scheme}-${safe(name)}.jpg`; await snap(pg, f, false);
        note(vp, scheme, name, f, [...boxIssues(b, vp === 't'), ...(vp === 't' ? ovlIssues(await pg.evaluate(ovlFn, true).catch(() => [])) : [])], { vw: VPS[vp].width, vh: VPS[vp].height, small: [], covered: [], contrast: [], placeholders: [], emptyBoxes: [], brokenImgs: [], textLen: 99, docW: VPS[vp].width, panel: b });
        await pg.keyboard.press('Escape').catch(() => {}); await pg.mouse.click(5, 5).catch(() => {});
      }
      await ctx.close();
    }
  }
}
if (EXT) await extShots();
// Mỗi khổ × sáng/tối = một context riêng (localStorage riêng): hai khổ chạy song song, sáng → tối lần lượt trong từng khổ (tuần tự cả 4 mất 23–25 phút, chạm trần job)
const group = async (vn, vp, scheme) => {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, colorScheme: scheme, locale: LANG, reducedMotion: 'reduce' });
  await noProd(ctx);
  if (TL) await ctx.addInitScript(([tl, cfg]) => { try { localStorage.setItem('lk.' + tl, '1'); localStorage.setItem('lk.tl', tl); if (cfg) localStorage.setItem('lk.cfg', cfg); } catch (e) { /* bỏ qua */ } }, [TL, process.env.UIA_CFG || '']);
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 100)));
  page.on('console', m => { if (m.type() === 'error' && !OFFLINE_RE.test(m.text())) errs.push('console: ' + m.text().slice(0, 100)); });
  // 1) Welcome landing (#/welcome) – chỉ ảnh, không chấm; 2) bước thiết lập; 3) câu đầu Bài 1 + màn thưởng (bước 3 ở dưới)
  await page.goto(`${BASE}/app/?sandbox=1&hl=${LANG}#/welcome`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(800); await page.addStyleTag({ content: still }).catch(() => {});
  await page.evaluate(() => { const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t._msg = null; } }).catch(() => {});
  { const f = `${OUT}/shots/${vn}-${scheme}-welcome_landing.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: 'welcome landing', f }); }
  await page.goto(`${BASE}/app/?sandbox=1&hl=${LANG}#/welcome/setup`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForSelector('#obNext, #go', { timeout: 8000 }).catch(() => {});
  // chụp từng bước Welcome rồi hoàn tất
  for (let i = 0; i < 8; i++) {
    const f = `${OUT}/shots/${vn}-${scheme}-welcome_step${i}.jpg`; await page.addStyleTag({ content: still }).catch(() => {});
    await page.evaluate(() => { const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t._msg = null; } }).catch(() => {}); // toast 'Chế độ thử nghiệm' của ?sandbox=1 không che bước Welcome
    await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: 'welcome step ' + i, f });
    const mm = await measure(page);
    // chữ bị nút dính (CTA) che khi đã cuộn tới đáy: mỗi bước Welcome không được có chữ bị che
    const cov = await page.evaluate(() => { scrollTo(0, 1e6); const out = []; for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 3)) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) continue; const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 2), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 2), t = document.elementFromPoint(x, y); if (t && !t.closest('header,[class*=topbar]') && !e.contains(t) && !t.contains(e) && !/toast|sandbox/i.test(t.className + ' ' + (t.closest('[class*=toast]') ? 'toast' : ''))) out.push((e.textContent || '').trim().slice(0, 40) + ' ← ' + t.tagName.toLowerCase() + '.' + String(t.className).slice(0, 30)); } scrollTo(0, 0); return out; }).catch(() => []);
    metrics.push({ vn, scheme, route: 'welcome step ' + i, f, ...mm, covered: [...(mm.covered || []), ...cov.filter(c => !SKIP_RE.test(c)).map(t => ({ el: 'đáy trang', text: String(t).slice(0, 40), by: 'nút dính' }))].slice(0, 6), errs: [] });
    if ((await page.$('#go')) || !(await page.$('#obNext'))) break; await page.click('#obNext').catch(() => {}); await page.waitForTimeout(200);
  }
  // bước trình độ: người thật chọn 1 mức (chưa chọn = nút chính là bài kiểm tra đầu vào, không vào Bài 1) → chọn mức đầu rồi mới bấm #go; ghi nhãn nút trước/sau
  { const f0 = `${OUT}/shots/${vn}-${scheme}-welcome_level_before.jpg`; const g0 = await page.$('#go'); if (g0) { const lbl = ((await g0.innerText().catch(() => '')) || '').trim(); fs.appendFileSync(`${OUT}/first-lesson.txt`, `${vn} ${scheme} nút #go khi chưa chọn mức: "${lbl}"\n`); await page.locator('#view').getByText(/^A1/).first().click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(300); const lbl2 = ((await (await page.$('#go'))?.innerText().catch(() => '')) || '').trim(); fs.appendFileSync(`${OUT}/first-lesson.txt`, `${vn} ${scheme} nút #go sau khi chọn mức: "${lbl2}"\n`); } }
  const go = await page.$('#go'); if (go) { await go.click().catch(() => {}); await page.waitForTimeout(1800); }
  // Đi bài đầu: chụp câu đầu + từng bước tới màn thưởng (tối đa 14 ảnh, không chấm, lỗi không làm hỏng lần chụp). Đếm chạm ghi ở first-lesson.txt
  if (go) try {
    let taps = 1, tries = 0, lastQ = ''; const known = []; const t0 = Date.now(), log = [];
    for (let i = 0; i < 70; i++) {
      await page.addStyleTag({ content: still }).catch(() => {});
      await page.evaluate(() => { const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t._msg = null; } }).catch(() => {});
      const fbt = await page.evaluate(() => { const n = document.querySelector('#lsnNext'); if (!n) return ''; let e = n; for (let k = 0; k < 4 && e.parentElement; k++) e = e.parentElement; return e.innerText || ''; }).catch(() => ''); if (fbt) known.push(fbt);
      const good = !fbt ? [] : await page.evaluate(() => [...document.querySelectorAll('[data-o]')].filter(e => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(e).borderTopColor + ' ' + getComputedStyle(e).backgroundColor); return m && +m[2] > +m[1] + 25 && +m[2] > +m[3] + 10; }).map(e => e.dataset.o)).catch(() => []); for (const g of good) if (!known.includes(g)) known.push(g);
      const reward = await page.evaluate(() => !/practice\/learn/.test(location.hash) || !!document.querySelector('.celebrate, [data-reward], .reward') || /\+\d+\s*XP/.test((document.getElementById('view') || document.body).innerText.slice(0, 600)) && !document.querySelector('.option, [data-opt]'));
      const nm = i === 0 ? 'lesson q1' : reward ? 'lesson reward' : 'lesson step ' + i, f = `${OUT}/shots/${vn}-${scheme}-${safe(nm)}.jpg`;
      if (i < 4 || i % 6 === 0 || reward) { await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: nm, f }); } log.push(`${nm}\t${JSON.stringify((fbt || '').replace(/\s+/g, ' ').slice(0, 70))}\tgood=${JSON.stringify(known.slice(-2).map(x => x.slice(0, 30)))}\t${taps} chạm\t${((Date.now() - t0) / 1000).toFixed(1)}s`);
      if (reward && i > 0) break;
      // thứ tự: Tiếp tục (#lsnNext/#lsnGo) → Kiểm tra (#lsnCheck, đã chọn xong) → chọn đáp án ([data-o]; ưu tiên nghĩa đã thấy ở thẻ phản hồi) → nút chính
      const btn = (await page.$('#nextQ:not([disabled]), #gotIt:not([disabled])')) || (await page.$('#lsnNext:not([disabled]), #lsnGo:not([disabled])')) || (await page.locator('#view button').filter({ hasText: /don.t know|show answer|skip/i }).locator('visible=true').first().elementHandle({ timeout: 600 }).catch(() => null)) || (await page.$('#lsnCheck:not([disabled]):not([hidden])')) || (await (async () => { const q = await page.evaluate(() => ((document.querySelector('#lsnBub') || document.querySelector('#view') || {}).innerText || '').slice(0, 60)); tries = q === lastQ ? tries + 1 : 0; lastQ = q; const os = await page.$$('[data-o]'); if (!os.length) return null; const lines = await page.evaluate(() => (document.getElementById('view') || document.body).innerText.split('\n').map(x => x.trim().toLowerCase())); for (const o of os) { const w = ((await o.getAttribute('data-o').catch(() => '')) || '').toLowerCase(); if (w && lines.includes(w)) return o; } for (const o of os) { const tx = (await o.getAttribute('data-o').catch(() => '')) || ''; if (tx.length > 3 && known.some(k => k.includes(tx))) return o; } return os[tries % os.length]; })()) || (await page.$('[data-lk-primary]:not([disabled]), #view .btn.primary:not([disabled])'));
      if (!btn) break; await btn.evaluate(e => e.click()).catch(() => {}); taps++; await page.waitForTimeout(700);
    }
    fs.appendFileSync(`${OUT}/first-lesson.txt`, `${vn} ${scheme}\n${log.join('\n')}\n`);
  } catch (e) { /* ảnh bài đầu là phụ, không chặn */ }
  // D6 thẻ âm–hình–câu (cờ wi): Phiên 5 phút ghim ?ses=1&wi=1 → thẻ giới thiệu từ đầu tiên · 2 ảnh: như thật (có ảnh nếu từ có) + ép thiếu ảnh (icon lớp từ) · chỉ ảnh, lỗi không chặn
  try {
    for (const noimg of [false, true]) {
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/'); await page.waitForTimeout(300);
      await page.evaluate(n => { if (n && window.App && !window.__wiVr) { window.__wiVr = App.vimgReady; App.vimgReady = () => Promise.resolve(null); } }, noimg);
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/lesson/go?ses=1&wi=1'); await page.waitForTimeout(2500);
      for (let i = 0; i < 14 && !(await page.$('.wi-card')); i++) { let b = null; for (const q of ['#nextQ:not([disabled])', '#gotIt:not([disabled])', '#lsnGo:not([disabled])', '#lsnNext:not([disabled])', '#lsnSk', '#lsnIdk:not([disabled])']) { b = await page.$(q); if (b) break; } if (!b) break; await b.evaluate(e => e.click()).catch(() => {}); await page.waitForTimeout(900); }
      await page.waitForTimeout(900); await page.addStyleTag({ content: still }).catch(() => {});
      const nm = 'wi_card' + (noimg ? '_noimg' : ''), f = `${OUT}/shots/${vn}-${scheme}-${nm}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: nm, f });
      fs.appendFileSync(`${OUT}/first-lesson.txt`, `WI ${vn} ${scheme} ${nm}: ${(await page.$('.wi-card')) ? 'thẻ wi' : 'KHÔNG tới thẻ wi'}\n`);
      await page.evaluate(() => { if (window.__wiVr) { App.vimgReady = window.__wiVr; delete window.__wiVr; } });
    }
    await page.evaluate(() => { try { localStorage.removeItem('lk.wi'); localStorage.removeItem('lk.ses'); } catch (e) {} });
  } catch (e) { /* ảnh thẻ wi là phụ, không chặn */ }
  // D7 nói/viết có phản hồi (cờ sw): Phiên ?ses=1 với sw=0 (trước, nhóm đối chứng) và sw=1 (sau) · bước nói: lời giả (máy CI không có micro) → sau: chấm từng từ + Nghe mẫu/Nghe lại mình,
  // trước: dòng "Bạn nói: …" như bản cũ · bước viết (#lsn.ses-w, KHÔNG nhầm ô gõ từ): gõ câu sai → sau: bấm Kiểm tra, chờ khối câu đã sửa + Vì sao; trước: nhóm đối chứng không có Kiểm tra (nút Xong đi tiếp) nên chụp ô đã gõ + câu mẫu
  // đo: cuộn ngang, nút < 44 px, khối phản hồi che nút chân → ghi first-lesson.txt (SWM …) · chỉ ảnh, lỗi không chặn
  try {
    if (VPS[vn] && VPS[vn].width) await page.setViewportSize(vn === 'm' ? { width: 390, height: 844 } : { width: 1280, height: 800 }); // brief D7: ảnh 390 + 1280
    const BTN = ['#nextQ:not([disabled])', '#gotIt:not([disabled])', '#lsnGo:not([disabled])', '#lsnNext:not([disabled])', '#lsnSk', '#lsnIdk:not([disabled])'];
    const step = async () => { for (const q of BTN) { const b = await page.$(q); if (b) { await b.evaluate(e => e.click()).catch(() => {}); await page.waitForTimeout(600); return true; } } return false; };
    const WR = '#lsn.ses-w #lsnBody .lsn-in', SAY = '#lsnMic';
    const measure = async nm => fs.appendFileSync(`${OUT}/first-lesson.txt`, `SWM ${vn} ${scheme} ${nm}: ` + await page.evaluate(() => {
      const de = document.documentElement, hs = de.scrollWidth > de.clientWidth + 1 ? `cuộn ngang ${de.scrollWidth}>${de.clientWidth}` : 'không cuộn ngang';
      const bs = [...document.querySelectorAll('.sw-ab .btn, #lsnGo, #lsnSk, #lsnMic')].filter(b => b.offsetParent), small = bs.filter(b => b.getBoundingClientRect().height < 44).map(b => b.id || b.dataset.sw || b.className);
      const fb = document.querySelector('.sw-spk, .sw-wr, .sw-tip'), r = fb && fb.getBoundingClientRect(), cover = r ? bs.filter(b => { const q = b.getBoundingClientRect(); return !fb.contains(b) && q.top < r.bottom && q.bottom > r.top && q.left < r.right && q.right > r.left; }).map(b => b.id) : [];
      return `${hs} · nút <44px: ${small.join(',') || 'không'} · khối che nút: ${cover.join(',') || 'không'}`; }) + '\n');
    for (const sw of ['0', '1']) {
      const tag = sw === '1' ? '' : '_before';
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/'); await page.waitForTimeout(300);
      const off0 = await page.evaluate(() => { let v = ''; try { v = localStorage.getItem('lk.lsn.off') || ''; localStorage.removeItem('lk.lsn.off'); } catch (e) {} return v; }); // các khối chụp trước có thể đã bấm "Không nói được" (tắt nói 1 giờ) → Phiên đổi bước nói thành chọn nghĩa
      if (off0) fs.appendFileSync(`${OUT}/first-lesson.txt`, `SW ${vn} ${scheme}: gỡ lk.lsn.off=${off0}\n`);
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, `#/lesson/go?ses=1&sw=${sw}`); await page.waitForTimeout(2500);
      // "chống nản" của Session (sai 2 câu liền → đưa bài dễ lên trước) có thể đẩy bước viết lên TRƯỚC bước nói → gặp bước nào chụp bước đó, bỏ qua (không trừ điểm) rồi đi tiếp tới bước còn lại
      let sayAt = false, inp = null, fbk = false;
      for (let i = 0; i < 80 && !(sayAt && inp); i++) {
        if (!sayAt && await page.$(SAY)) {
          sayAt = true;
          await page.evaluate(on => { const el = document.getElementById('lsnHeard'), b = document.querySelector('#lsnBody b, #lsnBody [lang="en"], #lsnBub b'), tgt = ((b && b.textContent) || 'I drink coffee every morning').trim(), w = tgt.split(/\s+/), heard = w.filter((x, i) => w.length < 2 || i !== 1).join(' ');
            if (!el) return; if (on && window.SpeakWrite) SpeakWrite.speak(el, { target: tgt, heard, audio: 'blob:demo', say: () => {}, note: '' }); else el.textContent = (window.t ? t('Bạn nói: {s}', { s: heard }) : 'You said: ' + heard); el.scrollIntoView({ block: 'center' }); }, sw === '1');
          await page.waitForTimeout(400); await page.addStyleTag({ content: still }).catch(() => {});
          const f = `${OUT}/shots/${vn}-${scheme}-sw_say${tag}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: 'sw_say' + tag, f }); await measure('sw_say' + tag);
          if (!(await step())) break; continue;
        }
        const wr = !inp && await page.$(WR);
        if (wr) {
          inp = wr;
          const w = await page.evaluate(() => { const m = /[“"«„]([^”"»“]+)[”"»“]/.exec((document.getElementById('lsnBub') || {}).textContent || ''); return m ? m[1] : 'coffee'; });
          await wr.fill(`i could of used ${w} yesterday`).catch(() => {});
          if (sw === '1') { const go = await page.$('#lsnGo'); if (go) { await go.evaluate(e => e.click()); await page.waitForSelector('#swWr .sw-wr, #swWr .sw-tip', { timeout: 8000 }).catch(() => {}); } fbk = !!(await page.$('#swWr .sw-wr, #swWr .sw-tip')); }
          await page.evaluate(() => { const x = document.getElementById('swWr') || document.querySelector('#lsnBody .lsn-in'); if (x) x.scrollIntoView({ block: 'center' }); });
          await page.waitForTimeout(300); await page.addStyleTag({ content: still }).catch(() => {});
          const f = `${OUT}/shots/${vn}-${scheme}-sw_write${tag}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: 'sw_write' + tag, f }); await measure('sw_write' + tag);
          const sk = await page.$('#lsnSk'); if (sk) { await sk.evaluate(e => e.click()); await page.waitForTimeout(600); continue; }
        }
        if (!(await step())) break;
      }
      fs.appendFileSync(`${OUT}/first-lesson.txt`, `SW ${vn} ${scheme} sw=${sw}: ${sayAt ? 'tới bước nói' : 'KHÔNG tới bước nói'} · ${inp ? 'tới bước viết' : 'KHÔNG tới bước viết'}${sw === '1' ? (fbk ? ' · có phản hồi viết' : ' · KHÔNG có phản hồi viết') : ''}\n`);
    }
    await page.evaluate(() => { try { localStorage.removeItem('lk.sw'); localStorage.removeItem('lk.ses'); } catch (e) {} });
  } catch (e) { /* ảnh D7 là phụ, không chặn */ } finally { if (VPS[vn] && VPS[vn].width) await page.setViewportSize({ width: VPS[vn].width, height: VPS[vn].height }).catch(() => {}); }
  // Ôn thẻ (#/review → phiên): mặt trước → mặt sau → cuộn tới đáy, thường + chữ lớn (125%) · chỉ ảnh + đo, ép chế độ 'flip' để có thẻ lật như người học thường gặp
  try {
    for (const big of [false, true]) {
      await page.evaluate(() => { try { window.UI && UI.closeModal && UI.closeModal(); } catch (e) { /* bỏ qua */ } }).catch(() => {}); // modal 'Take Lexkite to your phone' sau bài đầu (máy tính) không che ảnh ôn thẻ
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/review/'); await page.waitForTimeout(300);
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/review'); await page.waitForTimeout(1200);
      await page.evaluate(() => { try { window.UI && UI.closeModal && UI.closeModal(); } catch (e) { /* bỏ qua */ } }).catch(() => {});
      const st0 = await page.$('#view a.btn.primary[href="#/review"], #view a[href="#/review"][class*="primary"], #view a[href="#/review"]'); if (st0 && !(await page.$('#flipBtn'))) { await st0.evaluate(e => e.click()); await page.waitForTimeout(1200); }
      const sel = await page.$('#rmSel'); if (sel) { await sel.selectOption('flip').catch(() => {}); await page.waitForTimeout(500); }
      const sty = big ? await page.addStyleTag({ content: 'html{font-size:125%!important}' }) : null;
      const sfx = big ? '_big' : '';
      const snap = async (nm, full) => { await page.evaluate(() => { try { window.UI && UI.closeModal && UI.closeModal(); } catch (e) { /* bỏ qua */ } }).catch(() => {}); await page.waitForTimeout(200); await page.addStyleTag({ content: still }).catch(() => {}); await page.evaluate(() => { const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t._msg = null; } }).catch(() => {}); const f = `${OUT}/shots/${vn}-${scheme}-${safe(nm)}.jpg`; await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: nm, f }); metrics.push({ vn, scheme, route: nm, f, ...(await measure(page)), errs: [] }); };
      await snap('review_card_front' + sfx);
      const fb = await page.$('#flipBtn'); if (fb) { await fb.evaluate(e => e.click()); await page.waitForTimeout(700); }
      await snap('review_card_back' + sfx);
      await page.evaluate(() => scrollTo(0, 1e6)); await page.waitForTimeout(300);
      await snap('review_card_back_end' + sfx);
      if (sty) await sty.evaluate(e => e.remove());
    }
  } catch (e) { console.warn('⚠ ảnh ôn thẻ lỗi (phụ, không chặn):', e && e.message); }
  // Phiên 5 phút (cờ ses, docs/specs/session-5min.md): #/lesson/go?ses=0 (trước) vs ?ses=1 (sau) – tối đa 24 bước (giới thiệu/ghép/câu hỏi/viết; bấm Tiếp tục hoặc Bỏ qua), chỉ ảnh, lỗi không chặn
  try {
    const sesErr = e => fs.appendFileSync(`${OUT}/first-lesson.txt`, `PAGEERR ${vn} ${scheme}: ${String(e && (e.stack || e.message) || e).slice(0, 400)}\n`); page.on('pageerror', sesErr);
    for (const [on, solve] of [[1, true], [0, false]]) { // ses=1 TRƯỚC: lượt đầu xong bài sẽ đẩy lộ trình sang nút kế (có thể là 'listen' – Phiên không áp dụng); ses=1 tự giải ghép cặp (match_done) rồi đi tiếp tới Giới thiệu/Viết
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/'); await page.waitForTimeout(300);
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/lesson/go?ses=' + on); await page.waitForTimeout(2500);
      let same = 0, prevTxt = '';
      for (let i = 0; i < 24; i++) {
        await page.addStyleTag({ content: still }).catch(() => {}); const f = `${OUT}/shots/${vn}-${scheme}-ses${on}${solve ? 'm' : ''}_step${i}.jpg`;
        await page.screenshot({ path: f, type: 'jpeg', quality: 70 }).catch(() => {}); shots.push({ vn, scheme, name: `ses${on}_step${i}`, f });
        { const ov = await page.evaluate(() => { const W = innerWidth; let w = null; for (const e of document.querySelectorAll('#view *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && (!w || r.width > w.r.width)) w = { e, r }; } const ch = []; for (let e = w && w.e; e && e.id !== 'view' && ch.length < 6; e = e.parentElement) { const r = e.getBoundingClientRect(); ch.push(e.tagName + '.' + String(e.className).slice(0, 40) + '#' + e.id + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } return w ? ch.join(' < ') + ' /' + W : ''; }).catch(() => ''); if (ov) fs.appendFileSync(`${OUT}/first-lesson.txt`, `OVERFLOW ${vn} ${scheme} ses${on} step${i}: ${ov}\n`); }
        if (solve && (await page.$('.lsn-match [data-s=w][data-m]:not([disabled])'))) { await page.evaluate(async () => { const ms = [...new Set([...document.querySelectorAll('.lsn-match [data-s=w][data-m]')].map(e => e.dataset.m))]; for (const m of ms) { for (const sd of ['w', 'm']) { const e = document.querySelector(`.lsn-match [data-s=${sd}][data-m="${m}"]`); if (e) e.click(); await new Promise(r => setTimeout(r, 120)); } } }).catch(() => {}); await page.waitForTimeout(900); await page.addStyleTag({ content: still }).catch(() => {}); await page.screenshot({ path: `${OUT}/shots/${vn}-${scheme}-ses${on}_match_done.jpg`, type: 'jpeg', quality: 70 }).catch(() => {}); } // ghép cặp: tự giải (bấm từ rồi nghĩa cùng data-m) để audit đi tiếp, đặc biệt AR/RTL
        { const tx = await page.evaluate(() => (document.getElementById('view') || document.body).innerText.slice(0, 400)).catch(() => ''); same = tx === prevTxt ? same + 1 : 0; prevTxt = tx; if (same >= 2) { fs.appendFileSync(`${OUT}/first-lesson.txt`, `STUCK ${vn} ${scheme} ses${on} step${i}: màn không đổi sau 3 lần bấm (hồi quy: kẹt sau ghép cặp AR)\n`); break; } }
        if (await page.$('#lsnNext')) await page.waitForTimeout(800); // nút Tiếp tục khoá ~0,5 s sau chấm
        let b = null; for (const q of ['#nextQ:not([disabled])', '#gotIt:not([disabled])', '#lsnGo:not([disabled])', '#lsnNext:not([disabled])', '#lsnSk', '#lsnIdk:not([disabled])']) { b = await page.$(q); if (b) break; } // theo THỨ TỰ ưu tiên: page.$('a, b') lấy phần tử đầu theo DOM – #lsnIdk (đứng trước #lsnNext) bị bấm thay Tiếp tục → kẹt sau ghép cặp (AR)
        b = b || (await page.locator('#view button').filter({ hasText: /don.t know|show answer|skip|bỏ qua/i }).locator('visible=true').first().elementHandle({ timeout: 600 }).catch(() => null)); if (!b) break; await b.evaluate(e => e.click()).catch(() => {}); await page.waitForTimeout(600);
      }
    }
    await page.evaluate(() => { try { localStorage.removeItem('lk.ses'); } catch (e) {} });
    page.off('pageerror', sesErr);
  } catch (e) { /* ảnh Phiên là phụ, không chặn */ }
  const list = [...ROUTES.slice(1).map(r => [r, null]), ...STATES];
  for (const [r, st] of list) {
    errs.length = 0;
    try {
      await page.keyboard.press('Shift').catch(() => {});
      await page.evaluate(() => { try { window.UI && UI.closeModal && UI.closeModal(); const t = document.getElementById('toast'); if (t) { t.classList.remove('show'); t._msg = null; } } catch (e) { /* bỏ qua */ } }); // rà soát 23/11: modal/toast của trạng thái trước không rò sang ảnh sau (me_signed hiện 'Locked day' giả; toast thử nghiệm che welcome)
      await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/' + r); await page.waitForTimeout(1100);
      await page.addStyleTag({ content: still }).catch(() => {});
      if (st) await page.evaluate(async k => { const U = window.UI || {}; if (k === 'tlko') { localStorage.setItem('lk.adm', '1'); localStorage.setItem('lk.tl', 'ko'); localStorage.setItem('lk.cfg', JSON.stringify({ v: { ko_shell: true } })); const h = location.hash; location.hash = '#/home'; await new Promise(q => setTimeout(q, 400)); location.hash = h; } if (k === 'examsheet' && window.App) window.App.examPicker(); if (k === 'langsheet' && window.TLPick) window.TLPick.open(); if (k === 'toast' && U.toast) U.toast('Saved to your deck — a longer notification text to check wrapping', 15000); if (k === 'modal' && U.modal) U.modal('<h3>Locked day</h3><p>Complete the previous day first to unlock this day.</p><button class="btn primary">OK</button>'); if (k === 'signed' && window.Sync) { window.Sync.user = window.Sync.user || { uid: 'ua', displayName: 'Audit Learner', email: 'audit@example.com' }; const h = location.hash; location.hash = '#/home'; await new Promise(q => setTimeout(q, 300)); location.hash = h; await new Promise(q => setTimeout(q, 1000)); } }, st).catch(() => {});
      if (st) await page.waitForTimeout(600);
      await page.mouse.move(0, 0).catch(() => {}); await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()).catch(() => {}); // chuột/tiêu điểm còn kẹt từ bước bấm trước → hover/focus giả (viền cam lạ trong ảnh)
      const name = r + (st ? '+' + st : ''), f = `${OUT}/shots/${vn}-${scheme}-${safe(name)}.jpg`;
      await page.screenshot({ path: f, type: 'jpeg', quality: 70 }); shots.push({ vn, scheme, name, f });
      metrics.push({ vn, scheme, route: name, st, f, ...(await measure(page, !!st && /^(modal|examsheet|langsheet)$/.test(st))), errs: [...errs] });
    } catch (e) { metrics.push({ vn, scheme, route: r, fail: String(e.message).slice(0, 80) }); }
  }
  await ctx.close();
};
if (!EXT) await Promise.all(Object.entries(VPS).map(async ([vn, vp]) => { for (const scheme of ['light', 'dark']) await group(vn, vp, scheme); }));
{ const ord = [...Object.keys(VPS), 'case'], at = m => { const i = ord.indexOf(m.vn); return (i < 0 ? ord.length : i) * 2 + (m.scheme === 'dark' ? 1 : 0); }; metrics.sort((x, y) => at(x) - at(y)); } // giữ báo cáo theo thứ tự cố định
// ── chấm từng ô, ghi số liệu thô ──
for (const m of metrics) { m.issues = m.fail ? [{ sev: 'high', rule: 'js', msg: 'không chụp/đo được: ' + m.fail }] : [...audit(m), ...(m.extra || [])]; m.area = areaOf(m.route); }
fs.writeFileSync(OUT + '/metrics.json', JSON.stringify(metrics.map(({ f, ...m }) => m), null, 1));
// ── tờ lưới theo khu vực, ≤12 ô/tờ, khung đỏ ô lỗi, JPEG ≤300 KB ──
const cellOf = new Map(metrics.filter(m => m.f).map(m => [m.f, m]));
const sheetCtx = await browser.newContext({ viewport: { width: 1500, height: 900 } }); const sp = await sheetCtx.newPage();
const flaggedSheets = [], sheetsOut = [];
const rank = iss => iss.some(i => i.sev === 'high') ? 'high' : iss.some(i => i.sev === 'medium') ? 'medium' : iss.length ? 'low' : '';
const SHEET_MAX = 300 * 1024;
for (const vn of Object.keys(VPS)) for (const scheme of ['light', 'dark']) {
  const vp = VPS[vn], arr = shots.filter(s => s.vn === vn && s.scheme === scheme);
  for (const area of [...new Set(arr.map(s => areaOf(s.name)))]) {
    const inArea = arr.filter(s => areaOf(s.name) === area);
    for (let i = 0, k = 1; i < inArea.length; i += 12, k++) {
      const chunk = inArea.slice(i, i + 12), cols = VPS[vn].width < 700 ? 6 : 4;
      const cells = chunk.map(s => { const m = cellOf.get(s.f) || {}, sev = rank(m.issues || []), col = sev === 'high' || sev === 'medium' ? '#e11' : sev === 'low' ? '#e90' : '#444';
        return `<figure style="margin:0;background:#fff;outline:${sev === 'high' || sev === 'medium' ? 5 : 2}px solid ${col};outline-offset:-1px"><figcaption style="background:${col};color:#fff;padding:3px 5px;font-weight:600">${s.name} · ${vp.width}×${vp.height} · ${scheme}${(m.issues || []).length ? ` · ⚠${m.issues.length}` : ''}</figcaption><img style="width:100%;display:block" src="data:image/jpeg;base64,${fs.readFileSync(s.f).toString('base64')}"></figure>`; });
      const html = `<body style="margin:0;background:#777;font:13px sans-serif"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px">${cells.join('')}</div>`;
      const file = `${vn}-${scheme}-${area}-${String(k).padStart(2, '0')}.jpg`; let buf;
      for (const w of [1500, 1200, 1000, 800]) { await sp.setViewportSize({ width: w, height: 900 }); await sp.setContent(html); for (const q of [72, 58, 46, 36]) { buf = await sp.screenshot({ type: 'jpeg', quality: q, fullPage: true }); if (buf.length <= SHEET_MAX) break; } if (buf.length <= SHEET_MAX) break; }
      fs.writeFileSync(`${OUT}/sheets/${file}`, buf);
      const bad = chunk.some(s => ['high', 'medium'].includes(rank((cellOf.get(s.f) || {}).issues || [])));
      if (bad) { fs.writeFileSync(`${OUT}/flagged/${file}`, buf); flaggedSheets.push(file); }
      sheetsOut.push({ file, kb: Math.round(buf.length / 1024), bad, names: chunk.map(s => s.name) });
    }
  }
}
await browser.close();
// ── report.md: lỗi xếp theo mức, mỗi dòng chỉ tờ chứa ô ──
const sheetOf = new Map(); for (const sh of sheetsOut) for (const n of sh.names) sheetOf.set(sh.file.split('-').slice(0, 2).join('-') + '|' + n, sh.file);
const rows = []; for (const m of metrics) for (const i of m.issues) rows.push({ ...i, route: m.route, vp: String((VPS[m.vn] || m.cvp).width), scheme: m.scheme, sheet: sheetOf.get(`${m.vn}-${m.scheme}|${m.route}`) || '' });
rows.sort((a, b) => SEV_ORDER.indexOf(a.sev) - SEV_ORDER.indexOf(b.sev));
const cnt = s => rows.filter(r => r.sev === s).length, cells = metrics.length, badCells = metrics.filter(m => m.issues.some(i => i.sev !== 'low')).length;
const md = [`# UI audit – ${new Date().toISOString().slice(0, 10)} (${LANG})`, '', `${cells} ô · ${badCells} ô có lỗi cao/trung · 🔴 cao ${cnt('high')} · 🟠 trung ${cnt('medium')} · 🟡 thấp ${cnt('low')} · tờ có ô đỏ: ${flaggedSheets.length}/${sheetsOut.length}`, '',
  '> CI chạy offline (noProd): chữ tiếng Việt ở trang ngữ pháp en, "Invalid sitekey", khung xương từ điển ở từ lạ, "Sign-in … lexkite.com" ở Me là hiện tượng CI, không phải lỗi người dùng.', '',
  '| Mức | Màn | Cỡ | Theme | Luật | Chi tiết | Tờ |', '|---|---|---|---|---|---|---|', ...rows.map(r => `| ${r.sev} | ${r.route} | ${r.vp} | ${r.scheme} | ${r.rule} | ${r.msg.replace(/\|/g, '/')} | ${r.sheet} |`), '', `Tờ: ${sheetsOut.map(s => `${s.file} (${s.kb} KB${s.bad ? ' 🔴' : ''})`).join(', ')}`];
fs.writeFileSync(OUT + '/report.md', md.join('\n') + '\n');
fs.writeFileSync(OUT + '/summary.txt', `UI audit ${new Date().toISOString().slice(0, 10)}: ${cells} ô, cao ${cnt('high')}, trung ${cnt('medium')}, thấp ${cnt('low')}; tờ đỏ ${flaggedSheets.length}/${sheetsOut.length} (artifact ui-audit-shots → report.md)\n`);
console.log('✓', shots.length, 'ảnh,', sheetsOut.length, 'tờ,', 'cao', cnt('high'), 'trung', cnt('medium'), 'thấp', cnt('low'));
