// 📲 Băng rôn Tải app đầu trang (web/js/getapp-bar.js) trên Chromium thật – CI journey-e2e.yml (không chạy trên Mac).
// Kiểm: không chèn lúc mở đầu, chèn sau thao tác (đổi trang), băng rôn KHÔNG làm CLS tệ hơn (so với lượt đối chứng tắt cờ, cùng thao tác),
// cao ≤ 32 px, không che nút (elementFromPoint), ✕ gỡ + nhớ 14 ngày, sau ✕ không dịch bố cục.
// Chụp 390 (Android → Google Play) + 1280 (Chrome máy tính → Chrome Web Store) × sáng/tối để duyệt. Hermetic: noProd() + serve() + ?sandbox=1.
// Chạy: node scripts/test/getapp-shots.mjs [--root dist] [--out DIR]
import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './stitch-screens.mjs';
import { noProd } from './lib/no-prod.mjs';

const A = process.argv.slice(2), arg = (k, d) => (A.includes(k) ? A[A.indexOf(k) + 1] : d);
const ROOT = arg('--root', 'web'), OUT = arg('--out', ''), O = 'https://lk.test', Q = '/app/?sandbox=1&hl=vi';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let fails = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
const UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
};
const CASES = [
  { id: '390', vp: { width: 390, height: 844 }, ua: UA.android, touch: true, kind: 'play' },
  { id: '1280', vp: { width: 1280, height: 800 }, ua: UA.chrome, touch: false, kind: 'cws' },
];
const ROUTE = '#/dict', WARM = '#/stats'; // màn không thuộc HIDE – đổi trang bằng thao tác thật (phím) + hash, giống bấm link nhưng tất định trên mọi bố cục (thanh dưới điện thoại có thể mở sheet)
const clsNow = page => page.evaluate(() => window.__cls);

async function open(browser, C, scheme, flag) {
  const ctx = await browser.newContext({ viewport: C.vp, userAgent: C.ua, hasTouch: C.touch, isMobile: C.touch, colorScheme: scheme, ignoreHTTPSErrors: true, serviceWorkers: 'block' });
  await noProd(ctx); // media/audio → GitHub, /api → offline (luật no-prod-hosts); serve() đăng ký sau nên phục vụ lk.test trước
  await serve(ctx, ROOT);
  await ctx.addInitScript(f => {
    try { if (!sessionStorage.getItem('__ga')) { sessionStorage.setItem('__ga', '1'); localStorage.setItem('sbx.settings', JSON.stringify({ onboarded: true })); localStorage.setItem('vb.flag.getapp', f); } } catch (e) { /* bỏ qua */ }
    window.__gl = []; const lg = m => { window.__gl.push(Math.round(performance.now()) + ' ' + m); }; // nhật ký chẩn đoán khi băng rôn không hiện
    addEventListener('keydown', e => lg('kd ' + e.key + (e.isTrusted ? '' : ' (giả)')), true); addEventListener('hashchange', () => lg('hc ' + location.hash));
    document.addEventListener('DOMContentLoaded', () => { try { new MutationObserver(l => { for (const r of l) { for (const n of r.addedNodes) if (n.id === 'gab') lg('+gab'); for (const n of r.removedNodes) if (n.id === 'gab') lg('-gab'); } }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* bỏ qua */ } });
    window.__cls = 0; // dịch bố cục KHÔNG do thao tác (Chrome bỏ qua dịch ≤ 500 ms sau input – hadRecentInput)
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { /* bỏ qua */ }
  }, flag);
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.goto(O + Q + '#/home', { waitUntil: 'load' });
  await page.waitForFunction(() => window.App && window.App.routeToken && window.App.routeToken() > 0 && window.App.drawn().tok > 0, null, { timeout: 30000 }).catch(() => {});
  return { ctx, page, errs };
}
// thao tác thật (phím Escape → keydown tin cậy) đổi trang NGAY trong chính sự kiện đó – như bấm link; không để khoảng
// giữa phím và đổi trang phụ thuộc độ trễ CI (cửa sổ 400 ms của băng rôn). Chờ trang mới vẽ xong + lắng.
async function navigate(page, route = ROUTE) {
  await page.evaluate(h => { document.addEventListener('keydown', e => { if (e.key === 'Escape') location.hash = h; }, { once: true }); }, route);
  await page.keyboard.press('Escape');
  await page.waitForFunction(h => location.hash === h && window.App.drawn && window.App.drawn().tok > 0, route, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1500);
}

const browser = await chromium.launch();
for (const C of CASES) for (const scheme of ['light', 'dark']) {
  const tag = `${C.id} ${scheme}`;
  // lượt đối chứng: cờ tắt, cùng thao tác → CLS nền của chính app (đổi trang, ảnh, phông) – băng rôn không được cộng thêm
  const base = await open(browser, C, scheme, '0');
  await base.page.waitForTimeout(C.kind === 'cws' ? 1300 : 300);
  await navigate(base.page, WARM);
  const b0 = await clsNow(base.page); await navigate(base.page); const baseCls = (await clsNow(base.page)) - b0;
  ok(!(await base.page.$('#gab')), `${tag}: cờ vb.flag.getapp = '0' → không có băng rôn`);
  await base.ctx.close();

  const { ctx, page, errs } = await open(browser, C, scheme, '1');
  const loaded = await page.waitForFunction(() => !!(window.App && window.App.getappBar), null, { timeout: 25000 }).then(() => true).catch(() => false);
  ok(loaded, `${tag}: gói getapp nạp lúc rảnh`);
  if (C.kind === 'cws') await page.waitForTimeout(1300); // get-app.js cần ~1 s để biết add-on đã cài chưa
  ok(loaded && await page.evaluate(k => window.LKGetApp.kind() === k, C.kind), `${tag}: đích = ${C.kind}`);
  ok(!(await page.$('#gab')), `${tag}: lần mở đầu (chưa thao tác) không chèn`);
  await navigate(page, WARM); // thao tác đầu: nạp phông của dải (không nạp lúc rảnh) – như người dùng thật đổi trang vài lần
  if (await page.$('#gab')) { await page.evaluate(() => window.App.getappBar.drop()); await page.waitForTimeout(400); } // phông có sẵn từ trước → đã chèn; gỡ để đo lần chèn dưới cùng điều kiện
  // phông của dải nạp lúc thao tác đầu (bất đồng bộ) – chưa sẵn thì lần đổi trang này không chèn (đúng thiết kế); chờ có điều kiện, tối đa 10 s
  const fontOk = await page.waitForFunction(() => window.App.getappBar.fontReady(), null, { timeout: 10000 }).then(() => true).catch(() => false);
  ok(fontOk, `${tag}: phông của dải nạp xong sau thao tác đầu`);
  const c0 = await clsNow(page);
  await navigate(page);
  const shown = await page.waitForSelector('#gab', { state: 'visible', timeout: 3000 }).then(() => true).catch(() => false);
  const why = shown ? '' : await page.evaluate(() => { const g = window.App.getappBar; return JSON.stringify({ hash: location.hash, eligible: g && g.eligible(), hidden: g && g.hidden(), font: g && g.fontReady(), kind: g && g.kind(), main: !!document.querySelector('.main'), modal: !!document.querySelector('#modal:not([hidden]),dialog[open]'), lkf: document.documentElement.classList.contains('lk-f'), why: g && g.why(), log: window.__gl.slice(-12) }); });
  ok(shown, `${tag}: đổi trang sau thao tác → băng rôn hiện ${why}`);
  const m = await page.evaluate(() => {
    const b = document.getElementById('gab'); if (!b) return null;
    const r = b.getBoundingClientRect(), go = b.querySelector('.gab-go'), x = b.querySelector('.gab-x'), g = go.getBoundingClientRect(), xr = x.getBoundingClientRect();
    const top = (el, rr) => { const e = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2); return !!e && (e === el || el.contains(e)); };
    const first = b.parentElement.firstElementChild === b;
    return { h: r.height, top: r.top, go: top(go, g), x: top(x, xr), href: go.href, first };
  });
  const barCls = (await clsNow(page)) - c0;
  ok(m && m.h > 0 && m.h <= 32, `${tag}: cao ${m && m.h} px ≤ 32`);
  ok(m && m.first && Math.abs(m.top) < 1, `${tag}: nằm đầu trang, trong dòng chảy (top ${m && m.top})`);
  ok(m && m.go && m.x, `${tag}: nút cài và ✕ không bị phủ (elementFromPoint)`);
  ok(m && (C.kind === 'play' ? /play\.google\.com.*referrer=/.test(m.href) : /chromewebstore\.google\.com.*utm_campaign=bar/.test(m.href)), `${tag}: link cửa hàng có nguồn (${m && m.href})`);
  ok(barCls <= baseCls + 0.001, `${tag}: CLS ngoài thao tác khi đổi trang ${barCls.toFixed(4)} ≤ đối chứng tắt cờ ${baseCls.toFixed(4)} (+0,001)`);
  if (OUT && shown) await page.screenshot({ path: `${OUT}/getapp-${C.id}-${scheme}.png`, clip: { x: 0, y: 0, width: C.vp.width, height: Math.min(C.vp.height, 360) } });
  if (OUT && shown && scheme === 'light') await page.screenshot({ path: `${OUT}/getapp-${C.id}-${scheme}-full.png` });
  // ✕ → gỡ, nhớ 14 ngày, không dịch bố cục ngoài thao tác
  if (shown) {
    const x0 = await clsNow(page);
    await page.click('#gab .gab-x');
    const gone = await page.waitForSelector('#gab', { state: 'detached', timeout: 3000 }).then(() => true).catch(() => false);
    const st = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('lk.gab')); } catch (e) { return null; } });
    ok(gone && st && st.n === 1 && st.u - Date.now() > 13.9 * 864e5, `${tag}: ✕ gỡ băng rôn + ẩn 14 ngày`);
    await page.waitForTimeout(800);
    const dx = (await clsNow(page)) - x0;
    ok(dx < 0.001, `${tag}: sau ✕ CLS ngoài thao tác ${dx.toFixed(4)} = 0`);
  }
  ok(!errs.length, `${tag}: 0 lỗi trang (${errs.join(' | ')})`);
  await ctx.close();
}
await browser.close();
console.log(fails ? `✗ getapp-shots: ${fails}/${n} lỗi` : `✓ getapp-shots: ${n} kiểm đạt`);
process.exit(fails ? 1 : 0);
