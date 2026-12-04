// 📱 Soát WEB MOBILE như app lớn (chạy trên GitHub Actions – mobile-qa.yml, KHÔNG chạy nặng trên Mac):
//   • tràn ngang ở 360/390/412 px · vùng chạm ≥ 44 px · safe-area (thanh cố định sát mép trên/dưới phải chừa env(safe-area-inset-*))
//   • bàn phím ảo: ô nhập được focus khi màn hình thấp lại (bàn phím ~42 %) phải nằm trong vùng nhìn thấy và không bị lớp cố định che;
//     ô nhập nằm trong khối cố định sát đáy là lỗi (Chrome Android mặc định resizes-visual: khối cố định nằm SAU bàn phím)
//   • CLS khi đổi màn/tương tác + INP (Event Timing, CPU chậm 4×) trên quiz & ôn tập · Lighthouse mobile (LCP/CLS/TBT) – bật bằng MQA_LH=1
//   • thẻ kết quả luyện tập + ô "Cơ hội thứ 2"/"Nhân đôi XP" (web/js/ad-offers.js) nếu có trong bản dựng
// Chạy: node scripts/test/mobile-qa.mjs http://localhost:8080 out/mobile-qa   → report.json + REPORT.md; thoát 1 nếu vượt mobile-qa.budget.json.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { rateFor } from './lib/perf-calibrate.mjs';
import { median, RUNS, RETRY_GAP_MS } from './lib/perf-median.mjs';
import { noProd } from './lib/no-prod.mjs';

const BASE = process.argv[2] || 'http://localhost:8080', OUT = process.argv[3] || 'out/mobile-qa';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const BUDGET = JSON.parse(fs.readFileSync(new URL('./mobile-qa.budget.json', import.meta.url), 'utf8'));
const LH = process.env.MQA_LH === '1', WEB = process.env.MQA_WEB || ROOT + 'web';
fs.mkdirSync(OUT, { recursive: true });
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'; // điện thoại thật (UA máy tính làm hiện lời mời add-on chỉ dành cho máy tính)
const VPS = [{ w: 360, h: 740 }, { w: 390, h: 844 }, { w: 412, h: 915 }];
const ROUTES = ['home', 'path', 'review', 'dict/hello', 'me', 'practice/mcq?src=topic:education', 'practice/test?src=topic:education', 'toefl-p/cw'];
// Vỏ ux1 (5 tab Stitch – bản chủ thấy trên lexkite.com): soát thêm ở 390 px với lk.ux1=1 (chỉ báo tab đang chọn, ô điền chữ, tiêu đề dưới thanh trên)
const UX1_ROUTES = ['toefl-p/cw', 'train'];
const issues = [], perf = [], errs = [], seen = new Set();
let pages = 0, offerSeen = 0;
const add = (vp, route, list) => { for (const it of list) { const k = it.t + '|' + it.k + '|' + route; if (seen.has(k)) continue; seen.add(k); issues.push({ ...it, vp, route }); } };

// ---- Máy dò chạy trong trang
function detect() {
  const out = [], W = innerWidth, H = innerHeight;
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none') return null; return r; };
  const sel = e => { const one = x => x.tagName.toLowerCase() + [...x.classList].filter(c => !/^(on|active|show|open|is-|has-|sel|done|cur)/.test(c)).slice(0, 2).map(c => '.' + c).join('') + (x.id && !/\d/.test(x.id) ? '#' + x.id : ''); let p = e.parentElement; while (p && !p.classList.length && !p.id && p !== document.body) p = p.parentElement; return (p && p !== document.body ? one(p) + ' > ' : '') + one(e); };
  const push = (t, e, r, x) => out.push({ t, k: sel(e), x: (x || (e.innerText || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).slice(0, 60), r: [r.left, r.top + scrollY, r.width, r.height].map(Math.round) });
  const scroller = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return p; } return null; };
  // 1) tràn ngang cả trang
  if (document.scrollingElement.scrollWidth > W + 1) {
    let worst = null; for (const e of document.body.querySelectorAll('*')) { const r = vis(e); if (!r || scroller(e.parentElement)) continue; if (r.right > W + 1 || r.left < -1) worst = e; }
    push('hscroll', worst || document.body, (worst || document.body).getBoundingClientRect(), 'scrollWidth ' + document.scrollingElement.scrollWidth + ' > ' + W);
  }
  // 2) vùng chạm ≥ 44 px (bỏ link nằm trong đoạn văn – ngoại lệ WCAG 2.5.8 inline)
  for (const b of document.querySelectorAll('a[href],button,[role=button],[role=tab],[role=switch],input:not([type=hidden]),select,textarea,summary,.option,.chip,.btn')) {
    const r = vis(b); if (!r || b.closest('[aria-hidden="true"],[inert]')) continue;
    if (r.bottom <= 0 || r.right <= 0 || r.left >= W) continue; // ngoài màn (skip-link ẩn, phần tử trượt ra)
    const act = x => x.matches('a[href],button,input,select,textarea,summary,[role=button],[role=tab],[role=switch],[tabindex]:not([tabindex="-1"])') || !!x.onclick;
    if (!act(b)) continue; // nhãn/chip chỉ để đọc
    const outer = b.parentElement && b.parentElement.closest('a[href],button,[role=button]'); if (outer) continue; // nằm trong vùng chạm lớn hơn
    const cs = getComputedStyle(b); if (cs.display === 'inline' && b.closest('p,li,small,span,label,h1,h2,h3,td')) continue;
    if (/^(checkbox|radio)$/.test(b.type) && b.closest('label')) continue;
    if (b.tagName === 'A' && b.closest('button,.btn') && b.closest('button,.btn') !== b) continue;
    const hit = e => { const af = getComputedStyle(e, '::after'); return af.content !== 'none' && af.position === 'absolute' ? Math.min(parseFloat(af.minWidth) || 0, parseFloat(af.minHeight) || 0) : 0; };
    const lb = b.matches('input,select,textarea') && b.closest('label'), ext = Math.max(hit(b), lb ? hit(lb) : 0); // ô nhập inline (điền chữ): vùng chạm ở nhãn bọc ngoài – chạm nhãn = focus ô
    const m = Math.max(Math.min(r.width, r.height), ext);
    if (m < 44 - 0.5) push('tap<44', b, r, Math.round(r.width) + '×' + Math.round(r.height) + ' ' + (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40));
  }
  // 3) safe-area: phần tử fixed/sticky chạm mép trên/dưới phải có luật env(safe-area-inset-*) cho chính nó hoặc con của nó
  const saRules = []; for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; } const walk = list => { for (const r of list) { if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.selectorText && /safe-area-inset-(top|bottom)/.test(r.cssText)) saRules.push([r.selectorText, /safe-area-inset-top/.test(r.cssText), /safe-area-inset-bottom/.test(r.cssText)]); } }; walk(rs); }
  const hasSA = (e, edge) => { const ok = x => (x.getAttribute('style') || '').includes('safe-area-inset-' + edge) || saRules.some(([s, top, bot]) => (edge === 'top' ? top : bot) && (() => { try { return x.matches(s); } catch (er) { return false; } })()); if (ok(e)) return true; for (const c of e.querySelectorAll('*')) if (ok(c)) return true; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (ok(p)) return true; return false; };
  for (const e of document.body.querySelectorAll('*')) {
    const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const r = vis(e); if (!r || r.bottom <= 0 || r.top >= H || r.width < W * 0.5 || r.height > H * 0.9 || e.closest('.sheet-bg,.modal-bg,.toast,.xp-float,[class*="confetti"]') && r.height < 4) continue;
    if (cs.position === 'fixed' && r.bottom >= H - 1 && r.top > H * 0.4 && !hasSA(e, 'bottom')) push('safe-area-bottom', e, r);
    if (r.top <= 1 && r.bottom < H * 0.4 && (cs.position === 'fixed' || cs.position === 'sticky' && r.top <= 0.5) && !hasSA(e, 'top')) push('safe-area-top', e, r);
  }
  // 4) ô nhập trong khối cố định sát đáy (bàn phím ảo Android resizes-visual sẽ che)
  for (const i of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,[contenteditable="true"]')) {
    const r = vis(i); if (!r) continue;
    for (let p = i; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.position === 'fixed') { const pr = p.getBoundingClientRect(); if (pr.bottom >= H - 2 && pr.top > H * 0.35 && !document.documentElement.dataset.vkFix) push('kbd-fixed-input', i, r); break; } }
  }
  // 5) ô nhập inline trong đoạn văn (điền chữ) không cao hơn dòng chữ – cao hơn thì đẩy lệch chữ quanh ô, gạch chân lệch baseline (#/toefl-p/cw 01/11)
  for (const i of document.querySelectorAll('#view input')) {
    const r = vis(i), cs = getComputedStyle(i), p = i.parentElement; if (!r || !p || !/^inline/.test(cs.display)) continue;
    if (![...p.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; // chỉ ô nằm giữa chữ
    const lh = parseFloat(getComputedStyle(p).lineHeight), fs = parseFloat(getComputedStyle(p).fontSize);
    if (r.height > Math.max(fs * 1.6, Math.min(lh || 0, fs * 1.6)) + 0.5) push('inline-input-tall', i, r, Math.round(r.height) + ' px > dòng ' + Math.round(fs * 1.6) + ' px');
  }
  // 6) thanh tab dưới: tab đang chọn chỉ có MỘT khối nền (không chồng viên nền icon + nhãn + khối tab)
  for (const a of document.querySelectorAll('#bnav a.active, #bnav a[aria-current="page"]')) {
    const r = vis(a); if (!r) continue;
    const bg = [a, ...a.querySelectorAll('*')].filter(e => { const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); return m && (m.length < 4 || +m[3] > 0.02) && vis(e); });
    if (bg.length > 1) push('nav-active-multi', a, r, bg.length + ' khối nền');
  }
  // 7) tiêu đề trang không nằm dưới thanh trên dính khi mở trang (scrollTo 0)
  { const tb = document.querySelector('.topbar'), h = document.querySelector('#view h1, #view .page-head'); const tr = tb && vis(tb), hr = h && vis(h);
    if (tr && hr && scrollY < 2 && hr.top < tr.bottom - 1 && getComputedStyle(tb).position !== 'static') push('title-under-bar', h, hr, 'tiêu đề ' + Math.round(hr.top) + ' < thanh ' + Math.round(tr.bottom)); }
  return out;
}

// Bàn phím ảo: thu viewport còn 58 % rồi focus từng ô nhập → ô phải nằm trong màn & không bị lớp cố định che
async function keyboard(page, vp) {
  const n = await page.evaluate(() => [...document.querySelectorAll('#view input[type=text],#view input[type=search],#view input:not([type]),#view input[type=email],#view textarea')].filter(e => e.getBoundingClientRect().width > 2).length);
  if (!n) return [];
  const out = [];
  await page.setViewportSize({ width: vp.w, height: Math.round(vp.h * 0.58) });
  for (let i = 0; i < Math.min(n, 3); i++) {
    const r = await page.evaluate(async i => {
      const el = [...document.querySelectorAll('#view input[type=text],#view input[type=search],#view input:not([type]),#view input[type=email],#view textarea')].filter(e => e.getBoundingClientRect().width > 2)[i];
      if (!el) return null; el.blur(); el.focus(); el.scrollIntoView({ block: 'nearest' }); await new Promise(r => setTimeout(r, 450)); // bàn phím mở: trình duyệt cuộn ô đang focus vào vùng nhìn thấy
      const vv = window.visualViewport, H = vv ? vv.height : innerHeight, b = el.getBoundingClientRect();
      const cx = b.left + Math.min(b.width / 2, 20), cy = b.top + b.height / 2, hit = document.elementFromPoint(cx, cy);
      const sel = e => e.tagName.toLowerCase() + [...e.classList].slice(0, 2).map(c => '.' + c).join('') + (e.id ? '#' + e.id : '');
      const bad = b.bottom > H + 1 || b.top < -1 ? 'ngoài màn (top ' + Math.round(b.top) + ', đáy màn ' + Math.round(H) + ')' : hit && hit !== el && !el.contains(hit) && !hit.contains(el) && !(el.labels && [...el.labels].includes(hit)) ? 'bị che bởi ' + sel(hit) : '';
      el.blur(); return bad ? { t: 'kbd-cover', k: sel(el), x: bad, r: [b.left, b.top, b.width, b.height].map(Math.round) } : null;
    }, i).catch(() => null);
    if (r) out.push(r);
  }
  await page.setViewportSize({ width: vp.w, height: vp.h });
  return out;
}

async function open(browser, vp) {
  const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA, locale: 'en', reducedMotion: 'reduce' });
  await noProd(ctx); // CI: media/audio → GitHub, /api → offline (0 lượt prod)
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(`${vp.w} pageerror: ${String(e.message).slice(0, 120)}`));
  await page.addInitScript(() => { try { if (localStorage.getItem('lk.ux1') == null) localStorage.setItem('lk.ux1', '0'); } catch (e) { /* bỏ qua */ } }); // lượt chính = v1 TƯỜNG MINH (máy mới chưa có config giờ = v2, #1789); lượt ux1 bên dưới bật '1'
  await page.addInitScript(() => {
    window.__cls = 0; window.__ev = []; window.__sh = [];
    const sel = n => n && n.tagName ? n.tagName.toLowerCase() + [...n.classList].slice(0, 2).map(c => '.' + c).join('') + (n.id ? '#' + n.id : '') : '?';
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__sh.push([+e.value.toFixed(4), (e.sources || []).slice(0, 3).map(s => sel(s.node) + '@' + [s.previousRect.y, s.previousRect.height, s.currentRect.y, s.currentRect.height].map(Math.round).join(',') + (Math.round(s.previousRect.x) !== Math.round(s.currentRect.x) || Math.round(s.previousRect.width) !== Math.round(s.currentRect.width) ? ' x:' + [s.previousRect.x, s.previousRect.width, s.currentRect.x, s.currentRect.width].map(Math.round).join(',') : '')).join(' ') + ' ' + location.hash.slice(0, 30) + ' t=' + Math.round(e.startTime) + ' y=' + Math.round(scrollY)]); } }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push([e.interactionId, e.duration, e.name, (e.target && e.target.className || '') + ' trễ ' + Math.round(e.processingStart - e.startTime) + '/xử lý ' + Math.round(e.processingEnd - e.processingStart) + '/vẽ ' + Math.round(e.startTime + e.duration - e.processingEnd)]); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (e) {}
  });
  await page.goto(`${BASE}/app/?sandbox=1&hl=en#/welcome/setup`, { waitUntil: 'networkidle' }).catch(() => {});
  return { ctx, page };
}
async function visit(page, route) {
  // người dùng chuyển trang bằng CHẠM → chạm thật vào chỗ trống (không phải nút) rồi đổi hash; dịch chuyển > 500 ms sau chạm vẫn bị tính CLS
  // [tabindex] loại cả <main id="view" tabindex="-1"> (đích focus của skip-link, không bấm được) → trước 14/11 MỌI điểm bị loại, KHÔNG lượt nào chạm
  // → CLS đo như đổi trang không có chạm (#1311: thanh trên hiện lúc rời màn thiết lập = 0.0757). Chỉ miễn #view (vùng nội dung); [tabindex=-1] khác có thể bắt click (mở modal → che màn sau, mqa 14/11) nên vẫn loại. Không có chỗ chạm = lỗi (fails).
  const pt = await page.evaluate(() => { for (let y = innerHeight - 140; y > 80; y -= 37) for (const x of [8, innerWidth / 2, innerWidth - 8]) { const e = document.elementFromPoint(x, y); if (e && !e.closest('a,button,input,select,textarea,label,summary,[onclick],[role=button],[tabindex]:not(#view),.option,.flash')) return [x, y]; } return null; });
  if (pt) await page.touchscreen.tap(pt[0], pt[1]).catch(() => {});
  else errs.push(`${page.viewportSize().width} #/${route}: không có chỗ trống để chạm trước khi đổi trang (CLS đo không có chạm)`);
  await page.evaluate(h => { location.hash = h; scrollTo(0, 0); }, '#/' + route);
  await page.waitForTimeout(1100);
}
// Trả lời hết quiz (câu đầu SAI để có câu cần ôn → ô "Cơ hội thứ 2"), đo INP; trả về true nếu tới thẻ kết quả
async function playQuiz(page, onSheet) {
  for (let i = 0; i < 40; i++) {
    const st = await page.evaluate(async i => {
      if (document.querySelector('#view .score-ring')) return 'done';
      const vis = e => e && e.getBoundingClientRect().width > 0 && !e.disabled;
      const nq = document.getElementById('nextQ'); if (vis(nq)) { nq.click(); return 'next'; }
      const inp = [...document.querySelectorAll('#view input[type=text],#view input:not([type])')].find(vis);
      if (inp) { inp.id = inp.id || 'mqaInp'; return 'type#' + inp.id; }
      const opts = [...document.querySelectorAll('#view .option')].filter(vis);
      if (opts.length) return 'opt' + (i === 0 ? opts.length - 1 : 0);
      const nx = [...document.querySelectorAll('#view .btn.primary,#view .btn')].find(e => vis(e) && !/^#\//.test(e.getAttribute('href') || ''));
      if (nx) { nx.click(); return 'next'; }
      return 'stuck';
    }, i).catch(() => 'err');
    if (st === 'done') return true;
    if (st === 'stuck' || st === 'err') return false;
    if (st.startsWith('type#')) { const l = page.locator('#' + st.slice(5)); await l.fill('zzqx'); await l.press('Enter'); } // gõ thật (thao tác tin cậy như người dùng)
    if (st.startsWith('opt')) { const k = +st.slice(3); await page.locator('#view .option').nth(k).tap().catch(() => page.locator('#view .option').nth(k).click()); }
    await page.waitForTimeout(st === 'next' ? 400 : 900);
    if (i === 0 && st !== 'next' && onSheet) await onSheet(); // soát tấm đáp án (sheet) của câu đầu
  }
  return false;
}
// Nút đổi ngôn ngữ (🌐 #langBtn, js/lang-menu.js) phải HIỆN + CHẠM ĐƯỢC ở mọi trang không phải màn học, menu đủ mọi ngôn ngữ giao diện (chủ 28/10: từng bị gỡ khỏi thanh trên)
async function langSwitch(page) {
  const r = await page.evaluate(() => {
    const b = document.getElementById('langBtn'); if (!b) return 'không có trong trang';
    const q = b.getBoundingClientRect(), cs = getComputedStyle(b);
    if (q.width < 20 || q.height < 20 || cs.visibility !== 'visible' || +cs.opacity === 0) return `bị ẩn (${Math.round(q.width)}×${Math.round(q.height)} ${cs.visibility})`;
    const h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    if (!h || !(h === b || b.contains(h))) return 'bị che' + (h ? ' bởi ' + h.tagName.toLowerCase() + (h.className ? '.' + String(h.className).split(' ')[0] : '') : '');
    return '';
  }).catch(e => 'lỗi ' + String(e.message).slice(0, 60));
  if (r) return r;
  await page.locator('#langBtn').click().catch(() => {});
  await page.waitForTimeout(500);
  const n = await page.evaluate(() => { const m = document.getElementById('langMenu'); return { open: !!(m && !m.hidden && m.getBoundingClientRect().height > 0), n: m ? m.querySelectorAll('[role^=menuitem]').length : 0, want: (window.I18N && I18N.SUPPORTED || []).length }; }).catch(() => ({ open: false, n: 0, want: 0 }));
  await page.keyboard.press('Escape').catch(() => {});
  if (!n.open) return 'bấm không mở menu';
  if (!n.want || n.n < n.want) return `menu thiếu ngôn ngữ (${n.n}/${n.want})`;
  return '';
}
const inpOf = ev => { const by = new Map(); for (const [id, d] of ev) by.set(id, Math.max(by.get(id) || 0, d)); const v = [...by.values()].sort((a, b) => b - a); return v.length ? v[Math.min(v.length - 1, Math.floor(v.length / 50))] : 0; };

const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
// Chuỗi tương tác đo INP (CPU 4× hiệu chuẩn): ôn tập = lật + chấm 6 thẻ; luyện tập = trả lời hết quiz. Trả về true nếu quiz tới thẻ kết quả.
async function interact(page, cdp, route, onSheet) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: (await rateFor(browser, 4)).rate }); // hiệu chuẩn theo tốc độ thật của runner (lib/perf-calibrate.mjs)
  await page.evaluate(() => { window.__ev = []; });
  let done = false;
  if (route === 'review') {
    for (let i = 0; i < 6; i++) { const b = page.locator('#view .flash, #view .btn.primary').first(); if (!(await b.count())) break; await b.tap().catch(() => {}); await page.waitForTimeout(500); const g = page.locator('#view [data-grade="2"], #view .option').first(); if (await g.count()) { await g.tap().catch(() => {}); await page.waitForTimeout(500); } }
  } else done = await playQuiz(page, onSheet);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  return done;
}

const hasOffer = fs.existsSync(WEB + '/js/ad-offers.js');
for (const vp of VPS) {
  const { ctx, page } = await open(browser, vp);
  const cdp = await ctx.newCDPSession(page);
  for (const route of ROUTES) {
    try {
      await page.evaluate(() => { window.__cls = 0; window.__ev = []; window.__sh = []; });
      await visit(page, route); pages++;
      add(vp.w, route, await page.evaluate(detect));
      add(vp.w, route, await keyboard(page, vp));
      // màn học (body.lk-learn, khung FOCUS bật mặc định – docs/specs/learn-flow-nav.md) không có thanh trên → thay vào đó phải có nút Thoát hiện + chạm được
      const learn = await page.evaluate(() => document.body.classList.contains('lk-learn')).catch(() => false);
      if (!learn) { const l = await langSwitch(page); if (l) errs.push(`${vp.w} #/${route}: nút ngôn ngữ ${l}`); }
      else { const x = await page.evaluate(() => { const b = document.querySelector('#view [data-exit]'); if (!b) return 'không có'; const q = b.getBoundingClientRect(); if (q.width < 20 || q.height < 20) return 'bị ẩn'; const h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return h && (h === b || b.contains(h)) ? '' : 'bị che'; }).catch(e => 'lỗi ' + String(e.message).slice(0, 60)); if (x) errs.push(`${vp.w} #/${route}: nút Thoát màn học ${x}`); }
      if (route.startsWith('practice/') || route === 'review') {
        const done = await interact(page, cdp, route, async () => { await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); add(vp.w, route + ' [đáp án]', await page.evaluate(detect)); await cdp.send('Emulation.setCPUThrottlingRate', { rate: (await rateFor(browser, 4)).rate }); });
        const m = await page.evaluate(() => ({ cls: window.__cls, ev: window.__ev, sh: window.__sh }));
        perf.push({ vp: vp.w, route, cls: +m.cls.toFixed(4), shifts: m.sh.sort((a, b) => b[0] - a[0]).slice(0, 3), inp: Math.round(inpOf(m.ev)), n: new Set(m.ev.map(e => e[0])).size, worst: m.ev.sort((a, b) => b[1] - a[1])[0] || null });
        if (route.startsWith('practice/')) {
          if (!done) { errs.push(`${vp.w} ${route}: không tới được thẻ kết quả`); continue; }
          await page.waitForTimeout(1500); // chờ bundle adoffer tải lười
          const offer = await page.evaluate(() => !!document.querySelector('#aoHost .ad-offer'));
          if (offer) offerSeen++;
          add(vp.w, route + ' [kết quả]', await page.evaluate(detect));
          if (offer && vp.w === 360) await page.locator('.ad-offer').screenshot({ path: `${OUT}/ad-offer-${route.split('/')[1].split('?')[0]}-360.png` }).catch(() => {});
          // Nhân đôi XP chỉ hiện khi có video → giả lập Ads có video để soát bố cục cả 2 ô
          if (hasOffer) {
            const both = await page.evaluate(async () => {
              const h = document.getElementById('aoHost'); if (!h || !window.AdOffers) return false;
              const real = window.Ads; window.Ads = { rewarded: async () => true, on: () => true, slot: () => '' };
              h.innerHTML = ''; await window.AdOffers.attach(h, { wrong: 1, total: 10, score: 9, pct: 90, unit: false, xp: 42 });
              window.Ads = real; return h.querySelectorAll('.ao-row').length;
            }).catch(() => false);
            if (both !== 2) errs.push(`${vp.w} ${route}: ô "Nhân đôi XP" không dựng được (${both})`);
            else { offerSeen++; add(vp.w, route + ' [kết quả+x2]', await page.evaluate(detect)); if (vp.w === 360) await page.locator('.ad-offer').screenshot({ path: `${OUT}/ad-offer-both-360.png` }).catch(() => {}); }
          }
        }
      } else {
        const m = await page.evaluate(() => ({ cls: window.__cls, sh: window.__sh }));
        perf.push({ vp: vp.w, route, cls: +m.cls.toFixed(4), inp: null, shifts: m.sh.sort((a, b) => b[0] - a[0]).slice(0, 3) });
      }
    } catch (e) { errs.push(`${vp.w} #/${route}: ${String(e.message).split('\n')[0].slice(0, 120)}`); }
  }
  if (vp.w === 390) { // lượt ux1 (vỏ Stitch) trên cùng phiên: bật cờ, soát, rồi tắt lại
    await page.evaluate(() => { try { localStorage.setItem('lk.ux1', '1'); } catch (e) { /* bỏ qua */ } });
    await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
    for (const route of UX1_ROUTES) { try { await visit(page, route); pages++; add(vp.w, 'ux1 ' + route, await page.evaluate(detect)); } catch (e) { errs.push(`${vp.w} ux1 ${route}: ${String(e.message).slice(0, 120)}`); } }
    await page.evaluate(() => { try { localStorage.setItem('lk.ux1', '0'); } catch (e) { /* bỏ qua */ } }); // về lượt v1 tường minh
  }
  await ctx.close();
}
// ---- INP chập chờn (05/12: main dfa4f2b5 216 ms, #3050 208 ms > 200 – cùng luồng quiz 160–208 ms giữa 3 vp, phần "vẽ" dao động theo runner):
// ĐỐI XỨNG: MỌI màn đo INP luôn đo đủ RUNS lượt (lượt chính + lượt trên ngữ cảnh MỚI, đủ chi phí lần đầu/lạnh, cách quãng RETRY_GAP_MS), chấm TRUNG VỊ
// (lib/perf-median.mjs) – lượt xanh và lượt đỏ như nhau, không cho riêng lượt đỏ thêm cơ hội. Lượt thiếu tương tác (<80% lượt chính) không tính;
// không đủ RUNS lượt hợp lệ → lấy lượt TỆ nhất. Ngưỡng inp_ms giữ nguyên; trung vị vẫn > ngưỡng = khựng thật, phải sửa mã.
for (const p of perf) {
  if (p.inp == null) continue;
  const vp = VPS.find(v => v.w === p.vp), runs = [p.inp];
  for (let k = 1; k < RUNS && vp; k++) {
    await new Promise(r => setTimeout(r, RETRY_GAP_MS));
    const { ctx, page } = await open(browser, vp);
    try {
      const cdp = await ctx.newCDPSession(page);
      await visit(page, p.route); await interact(page, cdp, p.route);
      const ev = await page.evaluate(() => window.__ev), n = new Set(ev.map(e => e[0])).size;
      if (n >= Math.ceil(p.n * 0.8)) runs.push(Math.round(inpOf(ev)));
    } catch (e) { /* lượt hỏng không tính */ }
    await ctx.close();
  }
  p.inpRuns = runs; p.inp = runs.length >= RUNS ? median(runs) : Math.max(...runs);
}
// ---- Chẩn đoán LCP trang sâu (22/11, path lưỡng cực 1,9 s/8 s): MỖI lần đo ghi mọi ứng viên LCP (phần tử · cỡ · url · startTime/renderTime/loadTime), TTFB, FCP,
// byte đã tải trước LCP – dưới mạng 4G chậm + CPU 4× thật (CDP). In cả lần nhanh lẫn lần chậm để so (thủ phạm lộ ở lần chậm). Không đổi ngưỡng/đỏ-xanh.
const probe = [];
if (LH) { const prate = (await rateFor(browser, 4)).rate;
  for (const [route, i, fast] of [['path', 0, 0], ['path', 1, 1], ['path', 2, 0], ['review', 0, 0], ['review', 1, 1], ['dict/hello', 0, 0]]) {
    const c = await browser.newContext({ bypassCSP: true, viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA, locale: 'en' });
    try {
      await noProd(c); // CI: media/audio → GitHub, /api → offline (0 lượt prod)
      const pg = await c.newPage(), cdp = await c.newCDPSession(pg);
      await cdp.send('Network.enable'); if (!fast) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 }); if (!fast) await cdp.send('Emulation.setCPUThrottlingRate', { rate: prate });
      await pg.addInitScript(() => { window.__lcp = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) { const el = e.element, cn = el && typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; window.__lcp.push({ t: Math.round(e.startTime), render: Math.round(e.renderTime), load: Math.round(e.loadTime), size: e.size, url: e.url ? e.url.replace(/^.*\//, '') : '', tx: el && el.textContent ? el.textContent.trim().slice(0, 50) : '', el: el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cn ? '.' + cn : '') : '' }); } }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) { /* bỏ qua */ } });
      await pg.goto(`${BASE}/app/?sandbox=1&hl=en#/${route}`, { waitUntil: 'load', timeout: 90e3 }); await pg.waitForTimeout(fast ? 4000 : 14000);
      const r = await pg.evaluate(() => { const nav = performance.getEntriesByType('navigation')[0], fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0, L = window.__lcp || [], last = L.length ? L[L.length - 1].t : 0;
        const res = performance.getEntriesByType('resource').filter(x => x.responseEnd <= last); return { ttfb: Math.round(nav.responseStart), fcp: Math.round(fcp), lcp: L, bytesBeforeLcp: Math.round(res.reduce((a, x) => a + (x.transferSize || 0), 0) / 1024), reqBeforeLcp: res.length, lastBefore: res.sort((x, y) => y.responseEnd - x.responseEnd).slice(0, 4).map(x => Math.round(x.responseEnd) + ' ' + x.name.replace(/^.*\//, '')) }; });
      r.view = await pg.evaluate(() => { const v = document.getElementById('view'); return { len: v ? v.innerText.length : -1, head: v ? v.innerText.trim().replace(/\s+/g, ' ').slice(0, 70) : '', hero: !!document.getElementById('lkHero'), cls: document.body.className.slice(0, 60) }; }); if (route === 'path') await pg.screenshot({ path: `${OUT}/probe-path-${i + 1}${fast ? 'f' : ''}.png` });
      probe.push({ route, run: i + 1, fast, ...r });
    } catch (e) { probe.push({ route, run: i + 1, error: String(e.message || e).slice(0, 120) }); }
    await c.close();
  } }
for (const x of probe) console.log('LCP-probe', JSON.stringify(x));
await browser.close();

// ---- Lighthouse mobile (giả lập 4G chậm + CPU 4×) cho từng route – lần tải lạnh
const lh = [], lhRuns = [];
// 16/11: TBT 202 > 200 ms đỏ #552/#362/#1427 (PR không đụng trang) – Lighthouse giả lập CPU 4× trên số đo THẬT của runner; runner EPYC chậm gấp ~2,2× nên TBT phình. Hiệu chuẩn như INP (ngưỡng KHÔNG đổi)
const cpuLh = LH ? (await rateFor(browser, 4)).rate : 4;
if (LH) for (const route of ['home', 'path', 'review', 'dict/hello', 'me', 'practice/mcq?src=topic:education']) {
  const f = `${OUT}/lh-${route.replace(/[^a-z]+/g, '_')}.json`;
  const runs = [];
  for (let i = 0; i < 3; i++) {
    try { execFileSync('npx', ['-y', 'lighthouse@12.2.1', `${BASE}/app/?sandbox=1&hl=en#/${route}`, '--form-factor=mobile', '--only-categories=performance,accessibility', '--chrome-flags=--headless=new --no-sandbox', '--output=json', `--output-path=${f}`, '--save-assets', `--throttling.cpuSlowdownMultiplier=${cpuLh}`, '--quiet'], { stdio: 'ignore', timeout: 180e3 }); } catch (e) { continue; }
    const d = JSON.parse(fs.readFileSync(f, 'utf8')), a = d.audits;
    fs.copyFileSync(f, f.replace(/\.json$/, `-run${i + 1}.json`));
    let cands = []; try { // ứng viên LCP trong trace Lighthouse (phần tử audit của LH 12.2 lỗi RootCauses): [ms từ navigationStart, cỡ, loại]
      const tf = fs.readdirSync(OUT).filter(x => /\.trace\.json$/.test(x)).map(x => `${OUT}/${x}`).sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs)[0];
      if (tf) { const ev = JSON.parse(fs.readFileSync(tf, 'utf8')).traceEvents || [], ns = ev.find(e => e.name === 'navigationStart' && e.args && e.args.data && e.args.data.isOutermostMainFrame !== false), t0 = ns ? ns.ts : 0;
        cands = ev.filter(e => e.name === 'largestContentfulPaint::Candidate' && e.args && e.args.data).map(e => [Math.round((e.ts - t0) / 1000), e.args.data.size, e.args.data.type, e.args.data.nodeName || '']); fs.rmSync(tf, { force: true }); }
    } catch (e) { cands = [String(e.message).slice(0, 80)]; } const mt = (a.metrics && a.metrics.details && a.metrics.details.items[0]) || {}; lhRuns.push({ route, run: i + 1, lcp: Math.round(a['largest-contentful-paint'].numericValue), obsLcp: Math.round(mt.observedLargestContentfulPaint || 0), obsFcp: Math.round(mt.observedFirstContentfulPaint || 0), cands });
    runs.push({ route, perf: Math.round(d.categories.performance.score * 100), a11y: Math.round(d.categories.accessibility.score * 100), lcp: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(4), tbt: Math.round(a['total-blocking-time'].numericValue), fcp: Math.round(a['first-contentful-paint'].numericValue), tap: a['target-size'] ? a['target-size'].score : null });
  }
  if (!runs.length) { errs.push('lighthouse lỗi: ' + route); continue; }
  const med = k => runs.map(r => r[k]).sort((x, y) => x - y)[Math.floor((runs.length - 1) / 2)]; // trung vị TỪNG chỉ số (máy CI dao động)
  lh.push({ route, ...Object.fromEntries(['perf', 'a11y', 'lcp', 'cls', 'tbt', 'fcp'].map(k => [k, med(k)])), runs: runs.length });
}

// ---- Tổng hợp + cổng ngân sách
const count = {}; for (const i of issues) count[i.t] = (count[i.t] || 0) + 1;
const maxCls = Math.max(0, ...perf.map(p => p.cls), ...lh.map(l => l.cls)), maxInp = Math.max(0, ...perf.map(p => p.inp || 0)), maxLcp = Math.max(0, ...lh.map(l => l.lcp)), maxTbt = Math.max(0, ...lh.map(l => l.tbt));
const fails = [];
for (const k of ['hscroll', 'tap<44', 'safe-area-top', 'safe-area-bottom', 'kbd-cover', 'kbd-fixed-input', 'inline-input-tall', 'nav-active-multi', 'title-under-bar']) if ((count[k] || 0) > BUDGET[k]) fails.push(`${k}: ${count[k]} > ${BUDGET[k]}`);
if (maxCls > BUDGET.cls) fails.push(`CLS ${maxCls} > ${BUDGET.cls}`);
if (maxInp > BUDGET.inp_ms) fails.push(`INP ${maxInp} ms > ${BUDGET.inp_ms}`);
// LCP: trang vào đầu tiên (home) ≤ 2,5 s; mở thẳng trang sâu (#/review, #/dict…) phải khởi động cả khung app → ngân sách riêng lcp_deep_ms, chỉ được GIẢM
for (const l of lh) { const cap = l.route === 'home' ? BUDGET.lcp_ms : BUDGET.lcp_deep_ms; if (l.lcp > cap) fails.push(`LCP ${l.route} ${l.lcp} ms > ${cap}`); }
// Máy gác hồi quy LCP (chạy cả trên main sau mỗi lần merge – mobile-qa.yml push: main): mỗi route so với MỐC riêng (lcp_base, chỉ được GIẢM); xấu hơn > lcp_regress (×1,2) = ĐỎ → lỗi như ux1 bật mặc định (path 1,65 → 8,1 s) không lọt lần sau
for (const l of lh) { const base = (BUDGET.lcp_base || {})[l.route.split(/[/?]/)[0]]; if (base && l.lcp > base * (BUDGET.lcp_regress || 1.2)) fails.push(`LCP ${l.route} ${l.lcp} ms xấu hơn mốc ${base} ms quá ${Math.round(((BUDGET.lcp_regress || 1.2) - 1) * 100)} % – tìm commit làm nặng đường tới LCP (docs/UX-PUBLIC.md › Luật LCP)`); }
if (LH && maxTbt > BUDGET.tbt_ms) fails.push(`TBT ${maxTbt} ms > ${BUDGET.tbt_ms}`);
if (pages < (VPS.length * ROUTES.length + UX1_ROUTES.length) * 0.9) fails.push(`chỉ soát được ${pages}/${VPS.length * ROUTES.length + UX1_ROUTES.length} trang`); // không cho xanh khi chạy rỗng
if (perf.filter(p => p.inp !== null && p.n > 0).length < VPS.length) fails.push('không đo được INP (0 tương tác)');
if (hasOffer && offerSeen < VPS.length) fails.push(`ô Cơ hội thứ 2/Nhân đôi XP chỉ soát được ${offerSeen} lần`);
if (LH && lh.length < 4) fails.push(`Lighthouse chỉ chạy được ${lh.length} route`);
if (errs.some(e => /không tới được thẻ kết quả|Nhân đôi XP/.test(e))) fails.push('luồng quiz/kết quả lỗi');
if (errs.some(e => /nút ngôn ngữ/.test(e))) fails.push('nút đổi ngôn ngữ không hiện/không bấm được');
if (errs.some(e => /không có chỗ trống để chạm/.test(e))) fails.push('kịch bản không chạm được trước khi đổi trang – số CLS không đáng tin');
if (errs.some(e => /nút Thoát màn học/.test(e))) fails.push('nút Thoát màn học không hiện/không bấm được');

const report = { at: new Date().toISOString(), pages, count, maxCls, maxInp, maxLcp, maxTbt, lh, lhRuns, probe, perf, issues, errs, fails, hasOffer, offerSeen };
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
const md = [`# Mobile QA – ${pages} trang × ${VPS.map(v => v.w).join('/')} px`, '',
  `**Kết quả:** ${fails.length ? '❌ ' + fails.join(' · ') : '✅ đạt ngân sách'}`, '',
  `| Chỉ số | Giá trị | Ngưỡng |`, `|---|---|---|`,
  ...['hscroll', 'tap<44', 'safe-area-top', 'safe-area-bottom', 'kbd-cover', 'kbd-fixed-input', 'inline-input-tall', 'nav-active-multi', 'title-under-bar'].map(k => `| ${k} | ${count[k] || 0} | ${BUDGET[k]} |`),
  `| CLS tối đa (đổi màn + tương tác${LH ? ' + LH' : ''}) | ${maxCls} | ${BUDGET.cls} |`, `| INP (CPU 4×) | ${maxInp} ms | ${BUDGET.inp_ms} ms |`,
  ...(LH ? [`| LCP Lighthouse home | ${(lh.find(l => l.route === 'home') || {}).lcp} ms | ${BUDGET.lcp_ms} ms |`, `| LCP Lighthouse trang sâu tối đa | ${Math.max(0, ...lh.filter(l => l.route !== 'home').map(l => l.lcp))} ms | ${BUDGET.lcp_deep_ms} ms |`, `| TBT Lighthouse tối đa | ${maxTbt} ms | ${BUDGET.tbt_ms} ms |`] : []), '',
  ...(lh.length ? ['## Lighthouse mobile', '| route | perf | a11y | LCP | CLS | TBT |', '|---|---|---|---|---|---|', ...lh.map(l => `| ${l.route} | ${l.perf} | ${l.a11y} | ${l.lcp} | ${l.cls} | ${l.tbt} |`), ''] : []),
  '## INP / CLS theo màn', '| vp | route | CLS | INP | tương tác | chậm nhất | nguồn CLS |', '|---|---|---|---|---|---|---|', ...perf.map(p => `| ${p.vp} | ${p.route} | ${p.cls} | ${p.inp ?? ''}${p.inpRuns ? ' (' + p.inpRuns.join('·') + ')' : ''} | ${p.n ?? ''} | ${p.worst ? Math.round(p.worst[1]) + ' ms ' + p.worst[2] + ' ' + String(p.worst[3]).slice(0, 70) : ''} | ${(p.shifts || []).filter(x => x[0] >= 0.005).map(x => x[0] + ' ' + x[1]).join('; ').replace(/\|/g, '/')} |`), '',
  `## Lỗi (${issues.length})`, '| loại | phần tử | vp | route | chi tiết |', '|---|---|---|---|---|', ...issues.slice(0, 150).map(i => `| ${i.t} | \`${i.k.replace(/\|/g, '/')}\` | ${i.vp} | ${i.route} | ${String(i.x).replace(/\|/g, '/')} |`), '',
  ...(errs.length ? ['## Lỗi chạy', ...errs.slice(0, 30).map(e => '- ' + e)] : []), `\nÔ Cơ hội thứ 2/x2 XP: ${hasOffer ? offerSeen + ' lần soát' : 'chưa có trong bản dựng'}`].join('\n');
fs.writeFileSync(`${OUT}/REPORT.md`, md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
console.log(md.split('\n').slice(0, 20).join('\n'));
if (fails.length && process.env.MQA_REPORT_ONLY !== '1') process.exit(1);
