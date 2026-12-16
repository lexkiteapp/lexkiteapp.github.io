// 🧭 journey-e2e: hành trình người dùng THẬT, đầu-cuối (Playwright) trên dist phục vụ cục bộ – docs/JOURNEY-E2E.md
// Mỗi hành trình × ngôn ngữ (vi/en/ar) × thiết bị (máy tính/điện thoại) kiểm thêm: 0 lỗi console/promise, không lớp nổi chồng nhau
// (hỏi nhắc học × màn "Tiếp theo" × toast × popover "Xem thêm"), không hỏi 2 lần, focus đúng, trạng thái còn sau tải lại, chạy tiếp khi mất mạng.
// Hermetic: mọi /api/* = giả lập trong tiến trình (đồng bộ, lớp học, cấu hình cờ TẮT), mọi host ngoài = rỗng → 0 lượt chạm prod, 0 tài khoản thật.
// Dùng: node scripts/test/journey-e2e.mjs --root dist [--lang vi,en,ar] [--device desktop,mobile,m360,m390] [--only 1,2,3] [--out je-out] [--ext]
//   --ext: chạy thêm hành trình 7 (add-on, cần bash scripts/build-extension.sh trước).
import { chromium, devices } from 'playwright';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { serve } from '../quality/serve.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg('root', 'dist')), OUT = path.resolve(arg('out', 'je-out'));
const LANGS = arg('lang', 'vi,en,ar').split(','), DEVS = arg('device', 'desktop,mobile').split(',');
const VISUAL_DEVS = ['m360', 'm390'], VWARN = []; // kiểm hình tự động chạy trên điện thoại nhỏ (docs/METHODS.md)
const ONLY = arg('only', '1,2,3,4,5,6,8').split(',').map(Number), EXT = process.argv.includes('--ext');
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT + '/shots', { recursive: true });
const CHECKS = fs.readFileSync(new URL('./journey-e2e/checks.js', import.meta.url), 'utf8');
const VP = { desktop: { viewport: { width: 1280, height: 820 } }, mobile: { ...devices['Pixel 7'] }, m360: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 }, screen: { width: 360, height: 740 } }, m390: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } } }; // m360: máy Android nhỏ phổ biến (bằng chứng mobile-polish)
const LOCALE = { vi: 'vi-VN', en: 'en-US', ar: 'ar-SA' };
const results = [];
const srv = await serve(ROOT, 0), O = srv.origin;
// Hermetic cả với service worker: Playwright 1.50 KHÔNG cho ctx.route chặn fetch() TỪ SW (sw.js lk-vimg/âm thanh/lexkite.com) trừ khi bật cờ này
// → không có cờ, ảnh vimg đi qua SW ra mạng thật (media.lexkite.com → 127.0.0.1) → lỗi → hộp 'gone' (J8 đỏ: không bao giờ 'on'), và vi phạm "0 lượt chạm prod".
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS ||= '1';
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

// ---------- máy chủ API giả lập (mỗi hành trình 1 trạng thái) ----------
function mockApi(st) {
  return (url, body) => {
    const p = url.pathname, j = (() => { try { return JSON.parse(body || '{}'); } catch { return {}; } })();
    if (p === '/api/config') return st.config || {};
    if (p === '/api/sync') {
      const D = st.sync || (st.sync = { docs: {}, push: 0, pull: 0 });
      if (j.op === 'pull') { D.pull++; const docs = {}; for (const [k, d] of Object.entries(D.docs)) if ((j.have || {})[k] !== d.h) docs[k] = JSON.parse(d.body); return { docs }; }
      if (j.op === 'push') { D.push++; for (const [k, d] of Object.entries(j.docs || {})) { D.docs[k] = { h: d.h, body: d.body, x: d.x }; } return { ok: true, n: Object.keys(j.docs || {}).length }; }
      return {};
    }
    if (p === '/api/class') {
      const C = st.cls || (st.cls = { joined: false });
      if (j.op === 'join') { C.joined = true; return { cls: { id: 'c1', name: 'Class 9A', code: j.code } }; }
      if (j.op === 'mine') return { teach: [], learn: C.joined ? [{ id: 'c1', name: 'Class 9A', me: 'Student', tasks: [], prog: [] }] : [] };
      if (j.op === 'progress') { C.progress = (C.progress || 0) + 1; return { n: 1 }; }
      return {};
    }
    return {};
  };
}
const FIREBASE_STUB = () => {
  const u = { uid: 'e2e-user', email: 'e2e@example.test', displayName: 'E2E', photoURL: '', getIdToken: async () => 'e2e-token' };
  const auth = { currentUser: u, onAuthStateChanged: cb => { setTimeout(() => cb(u), 50); return () => {}; }, signInWithPopup: async () => ({ user: u }), signOut: async () => {} };
  window.firebase = { initializeApp: () => ({}), auth: Object.assign(() => auth, { GoogleAuthProvider: class { setCustomParameters() {} } }) };
};
// Thông báo hệ thống: 'default' (chưa hỏi) – requestPermission = người dùng từ chối ở hộp hệ thống
const INIT = ({ ask, webdriverOff, seed }) => {
  try {
    class N { constructor() { (window.__notes = window.__notes || []).push([...arguments]); } static get permission() { return N._p; } static requestPermission() { N._p = 'denied'; (window.__perm = (window.__perm || 0) + 1); return Promise.resolve('denied'); } }
    N._p = 'default'; Object.defineProperty(window, 'Notification', { configurable: true, writable: true, value: N });
  } catch { /* */ }
  if (webdriverOff) try { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); } catch { /* */ }
  try { if (ask) localStorage.setItem('lk.e2e', '1'); for (const [k, v] of Object.entries(seed || {})) if (localStorage.getItem(k) == null) localStorage.setItem(k, v); } catch { /* */ }
  window.__cls = 0; window.__rej = [];
  window.__clsSrc = []; window.__clsReset = () => { window.__cls = 0; window.__clsSrc = []; };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; const n = e.sources && e.sources[0] && e.sources[0].node; const s0 = e.sources && e.sources[0], rr = r => r ? Math.round(r.y) + '→' : ''; window.__clsSrc.push((n ? (n.id ? '#' + n.id : (n.className || n.nodeName || '')).toString().slice(0, 50) : '?') + ' ' + e.value.toFixed(3) + (s0 ? ' y' + rr(s0.previousRect) + Math.round(s0.currentRect.y) + ' x' + Math.round(s0.previousRect.x) + '→' + Math.round(s0.currentRect.x) : '') + ' @' + Math.round(e.startTime)); } }).observe({ type: 'layout-shift', buffered: true }); } catch { /* */ }
  addEventListener('unhandledrejection', e => window.__rej.push(String((e.reason && (e.reason.stack || e.reason.message)) || e.reason).slice(0, 200)));
};

// ---------- khung 1 lượt chạy ----------
async function journey(id, name, lang, dev, fn, opts = {}) {
  const st = { config: opts.config || {} }, api = mockApi(st), tag = `j${id}-${lang}-${dev}`;
  const ctx = await browser.newContext({ bypassCSP: true, ...VP[dev], locale: LOCALE[lang], reducedMotion: 'reduce', serviceWorkers: 'allow' });
  await ctx.addInitScript(INIT, { ask: !!opts.ask, webdriverOff: !!opts.webdriverOff, seed: opts.seed || {} });
  if (opts.firebase) await ctx.addInitScript(FIREBASE_STUB);
  await ctx.addInitScript(CHECKS);
  const fails = [], notes = [], reqs = [];
  const fail = m => { fails.push(m); console.log(`  ✗ [${tag}] ${m}`); };
  const ok = (c, m) => { if (!c) fail(m); return !!c; };
  await ctx.route('**/*', async r => {
    const u = new URL(r.request().url()); reqs.push(u.pathname + (u.origin === O ? '' : ' @' + u.host));
    if (u.pathname.startsWith('/api/')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(api(u, r.request().postData())) });
    if (u.origin === O) return r.continue();
    const t = r.request().resourceType();
    return r.fulfill({ status: 200, contentType: t === 'script' ? 'text/javascript' : t === 'stylesheet' ? 'text/css' : t === 'image' ? 'image/gif' : 'text/plain', body: t === 'image' ? Buffer.from('R0lGODlhAQABAAAAACw=', 'base64') : '' });
  });
  if (opts.routes) await opts.routes(ctx);   // tuyến riêng của hành trình (đăng ký SAU → được ưu tiên)
  const page = await ctx.newPage();
  const errs = [];
  const watch = p => {
    p.on('pageerror', e => errs.push('pageerror: ' + String(e.message).slice(0, 160) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).map(x => x.trim().replace(/https?:\/\/[^/]+/, '')).join(' < ').slice(0, 200)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
  };
  watch(page); ctx.on('page', watch);
  const h = {
    lang, dev, page, ctx, st, fail, ok, notes, reqs, mobile: dev !== 'desktop', q: opts.q ?? 'sandbox=1',
    url: (hash, q = 'sandbox=1') => `${O}/app/?${q ? q + '&' : ''}hl=${lang}#${hash}`,
    async boot(hash, q = h.q) { await page.goto(h.url(hash, q), { waitUntil: 'load', timeout: 45000 }); await h.ready(); },
    async ready() { await page.waitForFunction(() => window.App && document.querySelector('#view') && document.querySelector('#view').children.length > 0, null, { timeout: 30000 }); await sleep(700); },
    async go(hash) { await page.evaluate(x => { location.hash = x; }, hash); await sleep(900); },
    /** Hộp "Lên cấp N!" (app.js → modal) bật trễ sau khi cộng XP → che nút đang bấm (J2 en: #cfGo timeout). Người dùng thật bấm "Tuyệt vời!" rồi đi tiếp. */
    async dismissLevelUp() { const b = page.locator('#modal:not([hidden]) #modalBox > .celebrate:has(> .em:text-is("🎖️")) > button[data-close]').first(); if (!(await b.isVisible().catch(() => false))) return false; notes.push('đóng hộp "Lên cấp"'); await b.click({ timeout: 5000 }).catch(() => {}); await page.locator('#modal').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {}); return true; },
    /** Tờ mời cài app (js/install-sheet.js) hiện ~6 s sau bài đầu tiên trên điện thoại Android/iPhone → che nút đang bấm. Người dùng thật bấm "Để sau" rồi đi tiếp (docs/INSTALL-GROWTH.md). */
    async dismissInstall() { const b = page.locator('#modal:not([hidden]) #isNo').first(); if (!(await b.isVisible().catch(() => false))) return false; notes.push('đóng tờ mời cài app'); await b.click({ timeout: 5000 }).catch(() => {}); await page.locator('#modal').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {}); return true; },
    async click(sel, o = {}) {
      const l = page.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: o.timeout || 10000 }); await l.scrollIntoViewIfNeeded().catch(() => {});
      const end = Date.now() + 20000, inModal = /#modal/.test(sel);
      for (;;) { // chờ tới khi bấm được (tối đa 20 s), mỗi vòng gỡ hộp "Lên cấp" nếu nó vừa bật đè lên
        if (!inModal) { await h.dismissLevelUp(); await h.dismissInstall(); }
        try { await l.click({ timeout: 5000 }); break; } catch (e) { if (Date.now() > end) throw new Error(`click ${sel}: ${String(e.message).split('\n')[0]}`); }
      }
      await sleep(o.wait ?? 400);
    },
    has: (sel) => page.locator(sel).first().isVisible().catch(() => false),
    async wait(sel, ms = 10000) { return page.locator(sel).first().waitFor({ state: 'visible', timeout: ms }).then(() => true, () => false); },
    async audit(step) { const bad = await page.evaluate(s => window.LKJC ? LKJC.audit(s) : [{ t: 'probe', msg: 'không nạp được đầu dò' }], step).catch(e => [{ t: 'probe', msg: e.message }]); for (const b of bad) fail(b.t + ': ' + b.msg); return bad; },
    async shot(n) {
      const buf = await page.screenshot({ path: `${OUT}/shots/${tag}-${n}.png` }).catch(() => null);
      if (!VISUAL_DEVS.includes(dev)) return;
      // Kiểm hình tự động (checks.js LKJC.visual): (a)(b)(d) FAIL · (c)(f) cảnh báo · (e) ảnh gần như đơn sắc → cảnh báo
      const v = await page.evaluate(s => window.LKJC && LKJC.visual ? LKJC.visual(s) : { fail: [], warn: ['đầu dò kiểm hình không nạp được'] }, `J${id} ${n}`).catch(e => ({ fail: [], warn: ['kiểm hình lỗi: ' + e.message.slice(0, 120)] }));
      if (buf) { const mono = await page.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = 72; c.height = Math.max(1, Math.round(72 * im.height / im.width)); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data, m = new Map(); for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3); m.set(k, (m.get(k) || 0) + 1); } return Math.max(...m.values()) / (d.length / 4); }, buf.toString('base64')).catch(() => 0);
        if (mono > 0.95) v.warn.push(`(e) [J${id} ${n}] ảnh gần như đơn sắc ${Math.round(mono * 100)} % điểm ảnh cùng màu`); }
      for (const f of v.fail) fail('visual ' + f);
      for (const w of v.warn) VWARN.push(`${lang}/${dev} ${w}`);
    },
    async reload() { await page.reload({ waitUntil: 'load' }); await h.ready(); },
    async swReady() { return page.evaluate(async () => { if (!navigator.serviceWorker) return false; const r = await Promise.race([navigator.serviceWorker.ready, new Promise(y => setTimeout(() => y(null), 20000))]); return !!r; }); },
    /** Mất mạng giữa chừng → tải lại → app vẫn mở được + trạng thái cũ còn (check(page) → bool) */
    async offline(hash, check, label) {
      if (!(await h.swReady())) return fail('offline: service worker không sẵn sàng sau 20 s');
      await h.reload(); // lần tải đầu do SW kiểm soát
      await ctx.setOffline(true);
      try { await page.goto(h.url(hash, h.q), { waitUntil: 'load', timeout: 30000 }); await h.ready(); ok(await check(), `offline: ${label}`); }
      catch (e) { fail('offline: không mở được app khi mất mạng – ' + String(e.message).slice(0, 120)); }
      await ctx.setOffline(false);
    },
    ls: k => page.evaluate(k => localStorage.getItem(k), k),
  };
  const t0 = Date.now();
  try { await fn(h); } catch (e) { fail('kịch bản dừng: ' + String(e.message).split('\n')[0].slice(0, 220)); await h.shot('crash'); }
  const rej = await page.evaluate(() => window.__rej || []).catch(() => []);
  for (const e of [...new Set([...errs, ...rej.map(x => 'unhandledrejection: ' + x)])]) fail(e);
  if (fails.length) await h.shot('end');
  results.push({ id, name, lang, dev, ok: !fails.length, fails, notes, ms: Date.now() - t0 });
  console.log(`${fails.length ? '✗' : '✓'} J${id} ${name} [${lang}/${dev}] ${Math.round((Date.now() - t0) / 1000)} s`);
  await ctx.close();
}

// ---------- các bước dùng chung ----------
// Thiết lập từng bước (onboard.js): mục tiêu → Tiếp tục → trình độ → Tiếp tục tới màn cuối → Bắt đầu
async function toLast(h) { for (let i = 0; i < 8 && !(await h.has('#go')); i++) await h.click('#obNext', { wait: 250 }); }
async function setup(h, { test = false } = {}) {
  await h.boot('/welcome/setup', h.q);
  if (await h.has('#noAcct')) await h.click('#noAcct');
  await h.click('[data-track]'); await h.click('#obNext', { wait: 250 });
  await h.click(test ? '[data-lv="test"]' : '[data-lv]:not([data-lv="test"])');
  await toLast(h);
  await h.click('#go', { wait: 1500 });
}
async function learnLesson(h) { // bài học thật nhanh nhất: "Học từ mới" – bấm "Mình đã biết từ này" cho từng từ
  for (let i = 0; i < 14 && !(await h.has('.study-wrap .celebrate')); i++) {
    if (await h.has('#known')) await h.click('#known', { wait: 450 });
    else if (await h.has('#gotIt')) await h.click('#gotIt', { wait: 450 });
    else await sleep(600);
  }
  return h.wait('.study-wrap .celebrate', 6000);
}
const softAskShown = h => h.has('#modal:not([hidden]) #raY');

// ---------- 1. Lần đầu: giới thiệu → app → kiểm tra đầu vào → bài đầu tiên → hỏi nhắc học ĐÚNG 1 lần sau bài → từ chối → không bao giờ hỏi lại ----------
async function j1(h) {
  const { page, lang } = h;
  await page.goto(`${O}/${lang}/`, { waitUntil: 'load' });
  const cta = page.locator('[data-cta=start], .ctas a.btn.lg').first()  /* nút chính hero (khung Stitch: data-cta=start) */;
  const href = await cta.getAttribute('href');
  h.ok(href && href.startsWith(`/app/?hl=${lang}#/welcome/setup`), `trang giới thiệu: nút chính trỏ ${href}`);
  // giữ ?sandbox=1 khi bấm vào app (dữ liệu tách riêng)
  await page.route(/\/app\/\?hl=/, r => r.request().isNavigationRequest() && !/sandbox=1/.test(r.request().url()) ? r.fulfill({ status: 302, headers: { location: r.request().url().replace('/app/?', '/app/?sandbox=1&') } }) : r.fallback());
  await cta.click(); await h.ready();
  h.ok(/#\/welcome\/setup/.test(page.url()), 'bấm "Bắt đầu" → màn thiết lập, đang ở ' + page.url().replace(O, ''));
  await sleep(2500);
  h.ok(!(await softAskShown(h)), 'KHÔNG hỏi nhắc học lúc mở app lần đầu');
  await h.audit('first-load');
  if (await h.has('#noAcct')) await h.click('#noAcct');
  await h.click('[data-track]'); await h.click('#obNext', { wait: 250 }); await h.click('[data-lv="test"]'); await toLast(h); await h.click('#go', { wait: 1500 });
  h.ok(/#\/placement/.test(page.url()), 'chọn "kiểm tra đầu vào" → #/placement');
  await h.click('#go', { wait: 600 });
  for (let i = 0; i < 26 && !(await h.has('.pl-result')); i++) { const o = page.locator('.pl-wrap .option[data-k]:not([data-k="-1"])'); if (await o.count()) { await o.nth(i % 2).click().catch(() => {}); } await sleep(520); }
  h.ok(await h.wait('.pl-result', 8000), 'kiểm tra đầu vào có kết quả');
  h.ok(!(await softAskShown(h)), 'không hỏi nhắc học ngay sau kiểm tra đầu vào (chưa phải bài học)');
  await h.click('.pl-result a[href="#/path"]', { wait: 1200 });
  await h.click('a.path-cta, a[data-path-cta]', { wait: 1200 }); // khung cũ / khung Stitch (cờ ux1 + lv2_kill, #3758)
  await h.click('.dayv2-steps a[data-step="learn"]', { wait: 1200 });
  h.ok(await learnLesson(h), 'xong bài học đầu tiên (Học từ mới)');
  const stat = await page.locator('#learnStats').textContent().catch(() => '');
  h.ok(!/^\s*0\D/.test(stat || ''), 'học xong mà 0 câu trả lời → không hiện "0 câu trả lời · 0 lần sai": ' + stat);
  await h.shot('learn-done');
  if (!h.mobile && await h.has('details.sf-more > summary')) await page.locator('details.sf-more > summary').click().catch(() => {}); // người dùng đang mở "⋯ Xem thêm" đúng lúc hỏi
  const asked = await h.wait('#modal:not([hidden]) #raY', 6000);
  h.ok(asked, 'hỏi nhắc học (soft-ask) xuất hiện sau bài học đầu tiên');
  await h.audit('soft-ask'); await h.shot('soft-ask');
  if (asked) h.ok(!(await page.locator('#toast.show').count()), 'toast không hiện cùng lúc với hộp thoại (xếp hàng sau khi đóng)');
  if (asked) {
    await h.click('#raN', { wait: 500 });
    h.ok(await page.locator('#modal').isHidden(), '"Để sau" đóng hộp');
    await sleep(400); await h.shot('after-ask'); // toast xếp hàng hiện lúc này – phía trên nút đáy
    const tb = await page.evaluate(() => { const t = document.querySelector('#toast.show'); if (!t) return null; const r = t.getBoundingClientRect(); return [...document.querySelectorAll('#view .btn.primary, .learn-bar, .bottom-nav')].filter(b => { const q = b.getBoundingClientRect(); return q.height && q.top > innerHeight * .45 && q.top < innerHeight && r.bottom > q.top + 2 && r.top < q.bottom && r.left < q.right && r.right > q.left; }).map(b => b.textContent.trim().slice(0, 30)); });
    h.ok(!tb || !tb.length, 'toast không che nút/thanh ở đáy: ' + (tb || []).join(' | '));
    h.ok(await page.evaluate(() => document.activeElement && document.activeElement !== document.body), 'focus được trả về (không rơi về <body>) sau khi đóng hộp');
    { const v = await h.ls('lk.reask'), r = typeof v === 'string' ? JSON.parse(v || 'null') : v; h.ok(r && r.n === 1 && r.no === 1 && r.at > 0, 'đã ghi lk.reask {n:1, "để sau"} – chỉ hỏi lại sau ≥ 7 ngày + ≥ 3 ngày học (' + JSON.stringify(r) + ')'); }
    h.ok(!(await page.evaluate(() => window.__perm || 0)), 'từ chối → KHÔNG gọi hộp quyền của trình duyệt');
  }
  // bài thứ 2 (cùng phiên) + sau khi tải lại → không bao giờ hỏi lại
  if (await h.has('#again')) { await h.click('#again', { wait: 900 }); await learnLesson(h); await sleep(3500); h.ok(!(await softAskShown(h)), 'bài thứ 2: không hỏi lại'); }
  await h.reload();
  h.ok(!/welcome/.test(page.url()), 'tải lại: không quay về màn chào (đã lưu onboarded)');
  await h.go('#/day/1'); await h.click('.dayv2-steps a[data-step="learn"]', { wait: 1000 }); await learnLesson(h); await sleep(3500);
  h.ok(!(await softAskShown(h)), 'sau tải lại + bài mới: không hỏi lại');
  await h.audit('after-reload');
  await h.offline('/day/1', async () => { await page.waitForSelector('.dayv2-steps a', { timeout: 10000 }).catch(() => {}); return page.locator('.dayv2-steps a[data-step="learn"].ok').count().then(n => n > 0); }, 'Ngày 1 vẫn ghi "Học từ mới" đã xong');
}

// ---------- 2. Học viên quay lại: home → ngày lộ trình có ngữ pháp + phát âm → xong → "Tiếp theo" → bài tự tin B2 → nhập vai B2 ----------
async function j2(h) {
  const { page } = h;
  await setup(h);
  await h.reload(); await h.go('#/home');
  h.ok(!/welcome/.test(page.url()) && await h.has('#view h1, #view .card, #view .v2s-today, #view .v2s-today-new'), 'quay lại: vào thẳng trang chủ (v1 hoặc khung Hôm nay v2 – máy mới giờ = v2, #1789)');
  await h.audit('home');
  await h.go('#/day/1');
  const gl = await page.locator('.dayv2-steps a[data-step="gl"]').count(), pr = await page.locator('.dayv2-steps a[data-step="pr"]').count();
  h.ok(gl === 1, 'Ngày 1 có bước ngữ pháp (gl)'); h.ok(pr === 1, 'Ngày 1 có bước phát âm (pr)');
  if (gl) {
    await h.click('.dayv2-steps a[data-step="gl"]', { wait: 1200 });
    const u = new URL(page.url()); if (!/view=full/.test(u.hash)) await h.go(u.hash.split('?')[0] + '?view=full');
    const items = page.locator('#gQuiz .q-item');
    for (let i = 0; i < await items.count(); i++) { await items.nth(i).locator('.opts button').first().click().catch(() => {}); await sleep(250); }
    await h.audit('grammar');
    await h.go('#/day/1'); await sleep(600);
    h.ok(await page.locator('.dayv2-steps a[data-step="gl"].ok').count(), 'bước ngữ pháp được đánh dấu xong');
  }
  if (pr) {
    await h.click('.dayv2-steps a[data-step="pr"]', { wait: 1200 });
    await h.wait('#view .q-item, #startPairs', 8000);
    const items = page.locator('#view .q-item');
    if (!(await items.count()) && await h.has('#startPairs')) { await h.click('#startPairs', { wait: 900 }); for (let r = 0; r < 10 && !(await h.has('#startPairs2')); r++) { await page.locator('#pairGame .option').first().click().catch(() => {}); await sleep(1100); } }
    for (let i = 0; i < await items.count(); i++) { await items.nth(i).locator('.opts button').first().click().catch(() => {}); await sleep(250); }
    await h.audit('pron');
    await h.go('#/day/1'); await sleep(600);
    h.ok(await page.locator('.dayv2-steps a[data-step="pr"].ok').count(), 'bước phát âm được đánh dấu xong');
  }
  await h.click('.dayv2-steps a[data-step="learn"]', { wait: 1000 });
  h.ok(await learnLesson(h), 'xong bước Học từ mới');
  h.ok(await h.wait('.celebrate .path-reward', 6000), 'màn "Tiếp theo" (path-reward) hiện');
  const next = await page.locator('.path-reward a.btn.primary').first().getAttribute('href').catch(() => null);
  h.ok(next && next.startsWith('#/'), '"Tiếp theo" có nút bước kế tiếp: ' + next);
  await sleep(2500); await h.audit('whats-next'); await h.shot('whats-next');
  // bài tự tin B2
  await h.go('#/confidence');
  h.ok(await page.locator('a.cf-unit[href="#/confidence/salary"]').count(), 'danh sách bài tự tin có bài B2 (salary)');
  await h.go('#/confidence/salary');
  await h.click('#cfGo', { wait: 700 });
  for (let i = 0; i < 8 && !(await h.has('#cfRp')); i++) { if (await h.has('#cfSkip')) await h.click('#cfSkip', { wait: 500 }); else if (await h.has('#cfNext')) await h.click('#cfNext', { wait: 500 }); else await sleep(500); }
  if (h.ok(await h.has('#cfRp'), 'bài tự tin đi tới bước nhập vai')) { await h.click('#cfRp', { wait: 1500 }); h.ok(/\bB2\b/.test(await page.locator('#view').innerText()), 'nhập vai từ bài tự tin hiển thị mức B2'); }
  await h.audit('confidence');
  // 🗣️ Say it like a native (docs/SAY-NATIVE.md): danh sách loạt → thẻ (mặt trước) → lật (mặt sau); web/data/say.json do CI say-native.yml dựng
  if (await page.evaluate(() => fetch('data/say.json').then(r => r.ok, () => false))) {
    await h.go('#/say'); await h.wait('#sayList a', 8000);
    h.ok(await page.locator('#sayList a').count() >= 3, 'Say it like a native: ≥ 3 loạt thẻ');
    await h.audit('say-list'); await h.shot('say-list');
    await h.click('#sayList a', { wait: 1200 });
    h.ok(await h.has('#sCard[data-face="front"] img'), 'thẻ mặt trước có giáo viên (Chars)');
    await h.audit('say-front'); await h.shot('say-front');
    await h.click('#sFlip', { wait: 900 });
    h.ok(await h.has('#sCard[data-face="back"]'), 'chạm "Lật" → mặt sau');
    await h.audit('say-back'); await h.shot('say-back');
    // giao diện tối (cùng 3 màn) – ảnh để soát trước/sau với ref Stitch tối, không thêm cổng
    await page.emulateMedia({ colorScheme: 'dark' });
    try { await h.go('#/say'); await h.wait('#sayList a', 8000); await h.shot('say-list-dark'); await h.click('#sayList a', { wait: 1200 }); await h.shot('say-front-dark'); await h.click('#sFlip', { wait: 900 }); await h.shot('say-back-dark'); }
    finally { await page.emulateMedia({ colorScheme: 'light' }); }
  } else console.log('⚠ journey: chưa có web/data/say.json (CI say-native.yml chưa dịch xong) – bỏ qua bước Say it like a native');
  // 🔤 Động từ bất quy tắc (#/irregular): bảng → tờ chi tiết → luyện; sáng + tối (ảnh để soát với ref Stitch irv-*)
  if (await page.evaluate(() => fetch('js/irv/core.json').then(r => r.ok, () => false))) {
    await h.go('#/irregular'); await h.wait('#irvList article', 8000);
    h.ok(await page.locator('#irvList article').count() >= 20, 'Động từ bất quy tắc: bảng có hàng');
    await h.audit('irregular-table'); await h.shot('irregular-table');
    await h.go('#/irregular/go'); await h.wait('#irvH', 8000); await h.audit('irregular-detail'); await h.shot('irregular-detail');
    await h.go('#/irregular/practice'); await h.wait('#irvIn', 8000); await h.audit('irregular-drill'); await h.shot('irregular-drill');
    await page.emulateMedia({ colorScheme: 'dark' });
    try { await h.go('#/irregular'); await h.wait('#irvList article', 8000); await h.shot('irregular-table-dark'); await h.go('#/irregular/go'); await h.wait('#irvH', 8000); await h.shot('irregular-detail-dark'); await h.go('#/irregular/practice'); await h.wait('#irvIn', 8000); await h.shot('irregular-drill-dark'); }
    finally { await page.emulateMedia({ colorScheme: 'light' }); }
  } else console.log('⚠ journey: chưa có web/js/irv/core.json – bỏ qua bước Động từ bất quy tắc');
  await h.go('#/roleplay/salary');
  // nhóm trình độ theo vai trò (role="group" + aria-pressed), không theo class: brief v2 (#2821, khung Stitch) không còn .rp-seg của trang cũ (#2891)
  await h.wait('#view [role="group"] [data-lv][aria-pressed="true"]', 8000);
  const lv = await page.locator('#view [role="group"] [data-lv][aria-pressed="true"]').first().innerText({ timeout: 5000 }).catch(() => '');
  h.ok(/B2/.test(lv), 'nhập vai: mức chọn sẵn B2 (' + lv + ')');
  await h.click('#rpGo', { wait: 1200 });
  h.ok(/\bB2\b/.test(await page.locator('.page-head').first().innerText().catch(() => '')), 'phòng chat nhập vai ghi B2');
  if (await h.has('#rpIn')) {
    const n0 = await page.locator('#view .rp-b.ai').count();
    await page.fill('#rpIn', 'I would like to discuss my salary, please.'); await h.click('#rpSend', { wait: 2500 });
    for (let i = 0; i < 16 && (await page.locator('#view .rp-b.ai').count()) <= n0; i++) await sleep(500);
    h.ok((await page.locator('#view .rp-b.ai').count()) > n0, 'nhập vai: gửi câu → có phản hồi');
  }
  await h.audit('roleplay');
  await h.reload(); await h.go('#/day/1');
  h.ok(await page.locator('.dayv2-steps a.ok').count() >= 1 + (gl ? 1 : 0) + (pr ? 1 : 0), 'tải lại: tiến độ Ngày 1 còn nguyên');
  await h.offline('/day/1', async () => { await page.waitForSelector('.dayv2-steps a', { timeout: 10000 }).catch(() => {}); return page.locator('.dayv2-steps a.ok').count().then(n => n >= 1); }, 'tiến độ Ngày 1 còn khi mất mạng');
}

// ---------- 3. Ôn tập trộn lật/gõ/nghe + thẻ "câu của bạn" (từ add-on) → điểm lưu → đồng bộ khứ hồi (giả lập) ----------
const DAY = 864e5, NOW = Date.now();
const card = (word, vi, extra = {}) => ({ word, vi, pos: 'noun', ex: '', contexts: [], added: NOW - 9 * DAY, mod: NOW - 2 * DAY, srs: { ef: 2.5, interval: 3, reps: 3, lapses: 0, due: NOW - DAY, last: NOW - 4 * DAY, step: 0, S: 3, D: 4 }, ...extra });
const SEED = {
  resilience: card('resilience', 'khả năng phục hồi', { ctx: 'Dense canopies improve the resilience of neighbourhoods during heatwaves.', src: 'bbc.com', contexts: [{ text: 'Dense canopies improve the resilience of neighbourhoods during heatwaves.', source: 'https://www.bbc.com/', title: 'Why cities are planting forests', at: NOW - 3 * DAY }] }),
  sustainable: card('sustainable', 'bền vững'), negotiate: card('negotiate', 'đàm phán', { pos: 'verb' }), budget: card('budget', 'ngân sách'), deadline: card('deadline', 'hạn chót'),
};
async function j3(h) {
  const { page } = h;
  await h.boot('/review');
  const ctx = page.locator('figure.rctx.own').first();
  await sleep(800);
  const modes = ['flip', 'type', 'audio', 'flip', 'type'], seen = new Set();
  let ownSeen = false;
  for (let i = 0; i < 24 && !(await h.has('.rev-done')); i++) {
    const m = modes[i % modes.length];
    if (await h.has('#rmSel')) { await page.selectOption('#rmSel', m).catch(() => {}); await sleep(500); }
    if (await ctx.isVisible().catch(() => false)) { ownSeen = true; const src = await page.locator('figure.rctx.own .rctx-src').first().innerText().catch(() => ''); h.ok(/bbc\.com/.test(src), 'thẻ "câu của bạn" ghi nguồn bbc.com (' + src + ')'); await h.audit('ctx-card'); }
    if (await h.has('#typeIn')) { seen.add('type'); await page.fill('#typeIn', 'zzz'); await page.press('#typeIn', 'Enter'); await sleep(600); }
    else if (await h.has('[data-opt="0"]')) { seen.add('audio'); await h.click('[data-opt="0"]', { wait: 600 }); }
    else if (await h.has('#flipBtn')) { seen.add('flip'); await h.click('#flipBtn', { wait: 400 }); }
    if (await h.has('[data-grade="2"]')) await h.click('[data-grade="2"]', { wait: 700 }); // "Tốt" (không xếp lại trong phiên)
    else await sleep(500);
    await h.audit('review-' + i);
  }
  h.ok(ownSeen, 'thẻ "câu của bạn" (figure.rctx.own) hiện cho từ lưu từ add-on');
  h.ok(seen.size === 3, 'đã ôn đủ 3 kiểu lật/gõ/nghe: ' + [...seen].join(','));
  h.ok(await h.wait('.rev-done', 6000), 'xong phiên ôn');
  await sleep(2500); await h.audit('review-done');
  await h.reload();
  const after = await page.evaluate(async () => { const c = await Core.Cards.all(); return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { reps: v.srs.reps, last: v.srs.last, due: v.srs.due, ctx: v.ctx || '' }])); });
  for (const w of Object.keys(SEED)) h.ok(after[w] && after[w].last > NOW - 60e3 && after[w].due > Date.now(), `điểm ôn của "${w}" được lưu sau tải lại`);
  h.ok(after.resilience && /canopies/.test(after.resilience.ctx), 'câu ngữ cảnh của thẻ add-on còn nguyên');
  await h.offline('/review', () => page.locator('#view').innerText().then(t => t.trim().length > 20), 'mở ôn tập khi mất mạng');
  h.notes.push(JSON.stringify(after).slice(0, 300));
  h.result = after;
}
// đồng bộ khứ hồi: máy A (đăng nhập giả, không sandbox) đẩy lên → máy B mới kéo về đúng điểm + câu ngữ cảnh
async function j3sync(h) {
  const { page, st } = h;
  await h.boot('/home', '');
  for (let i = 0; i < 40 && !(st.sync && st.sync.push); i++) await sleep(500);
  h.ok(st.sync && st.sync.push > 0, 'máy A: đẩy dữ liệu lên /api/sync (giả lập)');
  const docs = (st.sync && st.sync.docs) || {};
  h.ok(Object.values(docs).some(d => d.x === 1), 'gói thẻ có câu ngữ cảnh gắn cờ x:1 (máy chủ làm sạch ctx)');
  // máy B: hồ sơ trống, cùng tài khoản
  const ctxB = await browser.newContext({ bypassCSP: true, ...VP[h.dev], locale: LOCALE[h.lang] });
  await ctxB.addInitScript(INIT, { seed: { 'ielts.settings': JSON.stringify({ onboarded: true }) } }); await ctxB.addInitScript(FIREBASE_STUB);
  const api = mockApi(st);
  await ctxB.route('**/*', r => { const u = new URL(r.request().url()); if (u.pathname.startsWith('/api/')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(api(u, r.request().postData())) }); return u.origin === O ? r.continue() : r.fulfill({ status: 200, body: '' }); });
  const pb = await ctxB.newPage(); const errB = []; pb.on('pageerror', e => errB.push(e.message));
  await pb.goto(`${O}/app/?hl=${h.lang}#/home`, { waitUntil: 'load' });
  let got = null;
  for (let i = 0; i < 40; i++) { got = await pb.evaluate(async () => window.Core ? Core.Cards.all() : {}).catch(() => ({})); if (got && got.resilience) break; await sleep(500); }
  h.ok(got && got.resilience, 'máy B: kéo về thẻ "resilience"');
  if (got && got.resilience) { h.ok(/canopies/.test(got.resilience.ctx || (got.resilience.contexts || [])[0]?.text || ''), 'máy B: câu ngữ cảnh đi theo thẻ'); h.ok(got.resilience.srs && got.resilience.srs.reps === SEED.resilience.srs.reps && got.resilience.srs.due === SEED.resilience.srs.due, 'máy B: lịch ôn (srs) đi theo thẻ'); }
  for (const e of errB) h.fail('máy B pageerror: ' + e.slice(0, 160));
  await ctxB.close();
}

// ---------- 4. Tra từ → trang từ → liên kết "song sinh" SEO → quay lại; ô ảnh từ vựng KHÔNG có khi cờ TẮT, không xê dịch bố cục ----------
async function j4(h) {
  const { page, lang } = h;
  await h.boot('/dict');
  await page.evaluate(() => window.__clsReset());
  await page.fill('#q', 'sustainable'); await page.press('#q', 'Enter');
  h.ok(await h.wait('.entry-word', 15000), 'tra "sustainable" có kết quả');
  await sleep(1500);
  const cls = await page.evaluate(() => ({ v: window.__cls, src: window.__clsSrc.slice(0, 5).join(', ') }));
  h.ok(cls.v < 0.1, `CLS trang từ ${cls.v.toFixed(3)} < 0.1 [${cls.src}]`);
  h.ok(!(await page.locator('.vimg').count()), 'không có ô ảnh từ vựng (cờ vocab_img TẮT)');
  h.ok(!h.reqs.some(r => /lexicon-img\.json/.test(r)), 'không tải chỉ mục ảnh khi cờ TẮT');
  await h.audit('dict');
  await page.addScriptTag({ url: '/js/seo-twin.js' }); // trên lexkite.com notices.js tự nạp
  const want = await page.evaluate(l => fetch('/data/seo-twins.json').then(r => r.json()).then(j => (j.w[l] || {}).sustainable || '').catch(() => ''), lang);
  const tw = await h.wait('#lk-twin a', 6000);
  const href = tw ? await page.locator('#lk-twin a').getAttribute('href') : '';
  if (want) h.ok(tw && href === `/${lang}/words/${want}`, `liên kết song sinh SEO /${lang}/words/${want}: ` + href);
  else { h.ok(!tw, 'không có trang tĩnh ' + lang + ' cho từ này → không hiện liên kết song sinh'); h.notes.push('không có twin ' + lang); }
  if (tw) {
    await page.locator('#lk-twin a').click(); await page.waitForLoadState('load');
    const r = await page.evaluate(() => ({ h1: (document.querySelector('h1') || {}).innerText || '', path: location.pathname }));
    h.ok(/sustainable/i.test(r.h1) && r.path === href.replace(/\/?$/, r.path.endsWith('/') ? '/' : ''), 'trang tĩnh song sinh mở đúng từ: ' + r.path + ' · ' + r.h1.slice(0, 40));
    await h.audit('twin-static');
    await page.goBack({ waitUntil: 'load' }); await h.ready();
    h.ok(/#\/dict/.test(page.url()), 'quay lại → về app ' + page.url().replace(O, ''));
  }
}

// ---------- 5. Cài đặt nhắc học → tải lại → còn; cờ quảng cáo TẮT → không ô quảng cáo ở đâu cả ----------
async function j5(h) {
  const { page } = h;
  await h.boot('/settings/remind'); // Cài đặt = mục lục + trang con (docs/specs/me-settings-ux.md): ô nhắc học ở #/settings/remind
  if (!(await page.locator('#sRem').isChecked())) await page.locator('#sRem').check();
  const set = async (sel, v) => { await page.locator(sel).fill(v); await page.locator(sel).dispatchEvent('change'); await sleep(250); };
  await set('#sTime', '07:30'); await set('#sQ1', '23:00'); await set('#sQ2', '06:30');
  if (await page.locator('#sTy_week').isChecked()) { await page.locator('#sTy_week').uncheck(); await sleep(250); }
  await h.audit('settings');
  await h.reload(); await h.go('#/settings/remind');
  const v = await page.evaluate(() => ({ t: document.querySelector('#sTime').value, a: document.querySelector('#sQ1').value, b: document.querySelector('#sQ2').value, w: document.querySelector('#sTy_week').checked, d: document.querySelector('#sTy_due').checked, on: document.querySelector('#sRem').checked }));
  h.ok(v.on && v.t === '07:30' && v.a === '23:00' && v.b === '06:30' && !v.w && v.d, 'cài đặt nhắc học còn sau tải lại: ' + JSON.stringify(v));
  const plan = await page.evaluate(() => (JSON.parse(localStorage.getItem('lk.remp') || '[]')).length);
  h.notes.push('lk.remp ' + plan);
}
async function j5ads(h) { // không sandbox, navigator.webdriver = false → chỉ cờ quyết định
  const { page, lang } = h;
  await h.boot('/home', '');
  for (const r of ['/home', '/dict/sustainable', '/review', '/path', '/settings', '/vocab']) { await h.go('#' + r); await sleep(500); await h.audit('ads' + r); }
  await page.goto(`${O}/${lang}/blog/`, { waitUntil: 'load' }); await sleep(3800); await h.audit('ads-blog');
  h.ok(!h.reqs.some(r => /\/js\/ads\/(run|policy|config)\.js|googlesyndication|doubleclick/.test(r)), 'không tải mã quảng cáo khi cờ TẮT');
}

// ---------- 6. Học sinh lớp học: không quảng cáo, không hỏi nhắc học ----------
async function j6(h) {
  const { page, st } = h;
  await h.boot('/home', '');
  for (let i = 0; i < 30 && !(await page.evaluate(() => !!(window.Sync && Sync.user)).catch(() => false)); i++) await sleep(400);
  await h.go('#/class/join/K7M2QX'); await h.wait('#crJoin', 10000);
  if (await h.has('#crName')) await page.fill('#crName', 'Student');
  if (await h.has('#crCode') && !(await page.inputValue('#crCode'))) await page.fill('#crCode', 'K7M2QX');
  await h.click('#crJoin button[type="submit"], #crJoin .btn.primary', { wait: 1500 });
  h.ok(st.cls && st.cls.joined, 'vào lớp bằng mã (API giả lập)');
  h.ok((await h.ls('lk.edu')) === '1', 'đánh dấu tài khoản lớp học (lk.edu)');
  await h.go('#/day/1'); await h.click('.dayv2-steps a[data-step="learn"]', { wait: 1000 });
  h.ok(await learnLesson(h), 'học sinh làm xong 1 bài');
  await sleep(4000);
  h.ok(!(await softAskShown(h)), 'học sinh lớp học: KHÔNG hỏi nhắc học');
  h.ok(!(await h.has('#prRem')), 'học sinh lớp học: không dải mời nhắc học trong màn thưởng');
  await h.go('#/home'); await sleep(1200);
  await h.audit('class-home'); // ô quảng cáo (cờ BẬT ở /api/config giả lập – lk.edu phải chặn)
  h.ok(!h.reqs.some(r => /\/js\/ads\/run\.js/.test(r)), 'học sinh: không tải mã quảng cáo dù cờ BẬT');
}

// ---------- 7. Add-on: tra từ → lưu kèm câu → thẻ tab mới → mở app ----------
async function j7(lang) {
  const tag = `j7-${lang}`, fails = [], t0 = Date.now(), fail = m => { fails.push(m); console.log(`  ✗ [${tag}] ${m}`); }, ok = (c, m) => (c || fail(m), !!c);
  // Cờ route fetch từ SW (dòng 27, cần cho J8) làm hỏng SW MV3 của add-on (#416, cùng lý do ext-e2e tắt): lúc xanh 8 s, lúc bảng tra không bao giờ hiện → "shadowRoot của null". Playwright đọc cờ khi tạo SW; J7 chạy tuần tự sau cùng nên tắt riêng ở đây là đủ.
  const swFlag = process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS; delete process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS;
  const EXTD = path.resolve('extension'), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'lkj7-'));
  const ctx = await chromium.launchPersistentContext(prof, { channel: 'chromium', headless: true, locale: LOCALE[lang], viewport: { width: 1280, height: 860 }, args: [`--disable-extensions-except=${EXTD}`, `--load-extension=${EXTD}`, `--lang=${LOCALE[lang]}`] });
  const errs = [];
  try {
    const ART = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Why cities are planting forests</title></head><body style="font:18px/1.7 Georgia;max-width:760px;margin:30px auto"><h1>Why cities are planting forests</h1><p>Urban planners argue that trees are infrastructure. Dense canopies improve the <span id="w">resilience</span> of neighbourhoods during heatwaves.</p></body></html>`;
    await ctx.route('https://news.example.test/**', r => r.fulfill({ contentType: 'text/html', body: ART }));
    await ctx.route(/lexkite\.com|googleapis|dictionaryapi|tatoeba|wiktionary|datamuse|mymemory|wikimedia/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    ctx.on('page', p => p.on('pageerror', e => errs.push('pageerror ' + p.url().slice(0, 80) + ': ' + e.message.slice(0, 90) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).map(x => x.trim()).join(' ').slice(0, 200))));
    let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent('serviceworker');
    for (let i = 0; i < 75 && !(await sw.evaluate(() => !!(self.chrome && chrome.storage && chrome.storage.local)).catch(() => false)); i++) await sleep(200); // API add-on gắn sau sự kiện serviceworker
    const base = `chrome-extension://${new URL(sw.url()).host}/`;
    // SW vừa khởi động có thể chưa gắn chrome.storage (đỏ ngẫu nhiên "reading 'local'" ở 0 s): chờ sẵn sàng rồi mới dùng, hết hạn thì để lỗi thật lộ ra
    for (let i = 0; i < 50 && !await sw.evaluate(() => !!(globalThis.chrome && chrome.storage && chrome.storage.local)).catch(() => false); i++) await sleep(100);
    await sw.evaluate(l => chrome.storage.local.set({ uiLang: l }), lang);
    await sw.evaluate(() => chrome.storage.local.get('settings').then(({ settings }) => chrome.storage.local.set({ settings: { ...(settings || {}), selectMode: 'icon', dblclickOn: true } })));
    await sleep(1500); for (const p of ctx.pages()) if (p.url().startsWith(base)) await p.close().catch(() => {});
    const pg = await ctx.newPage(); await pg.goto('https://news.example.test/article'); await sleep(1200);
    // boot.js chạy lúc document_idle rồi mới nhờ SW chèn content.js → chờ ĐIỀU KIỆN (bảng tra hiện), nhấp đúp lại nếu lần trước rơi vào lúc mồi chưa gắn
    const popUp = () => pg.waitForFunction(() => { const b = document.querySelector('ielts-lexi-popup')?.shadowRoot?.querySelector('.box'); return !!(b && !b.hidden && b.getBoundingClientRect().height > 0); }, null, { timeout: 8000 }).then(() => true, () => false);
    let shown = false; for (let i = 0; i < 4 && !shown; i++) { await pg.locator('#w').dblclick(); shown = await popUp(); }
    // Đỏ ngẫu nhiên (1 lần ở #760, ar): bảng tra không hiện mà không pageerror → ghi trạng thái từng khâu để lần sau chỉ thẳng gốc
    // (mồi boot.js có chạy/tự gỡ không · content.js đã chèn chưa · SW còn trả lkInject · phần tử bảng tra có trong DOM không)
    if (!shown) {
      const dom = await pg.evaluate(() => ({ el: !!document.querySelector('ielts-lexi-popup'), sr: !!document.querySelector('ielts-lexi-popup')?.shadowRoot, sel: String(getSelection() || '') })).catch(e => ({ err: e.message }));
      const iso = await sw.evaluate(async () => { const [t] = await chrome.tabs.query({ url: 'https://news.example.test/*' }); if (!t) return { tab: 0 }; const [r] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: () => ({ boot: !!window.__lkBoot, off: !!(window.__lkBoot && window.__lkBoot.off), cs: !!window.__lkCS }) }); return { tab: t.id, ...(r && r.result) }; }).catch(e => ({ err: String(e.message || e).slice(0, 120) }));
      fail('chẩn đoán bảng tra không hiện: ' + JSON.stringify({ dom, iso }));
    }
    await pg.waitForFunction(() => { const r = document.querySelector('ielts-lexi-popup')?.shadowRoot; return !!(r && r.querySelector('#save') && /\S/.test((r.querySelector('.ctx') || {}).innerText || '')); }, null, { timeout: 15000 }).catch(() => {});
    const pop = () => pg.evaluate(() => { const r = document.querySelector('ielts-lexi-popup')?.shadowRoot; return r ? { box: !!(r.querySelector('.box') && !r.querySelector('.box').hidden), ctx: (r.querySelector('.ctx') || {}).innerText || '', save: !!r.querySelector('#save'), saved: !!(r.querySelector('#save') || {}).disabled } : null; });
    const p1 = await pop();
    ok(p1 && p1.box, 'add-on: nhấp đúp → bảng tra hiện');
    ok(p1 && /canopies/.test(p1.ctx), 'add-on: bảng tra kèm câu ngữ cảnh sẽ lưu');
    await pg.evaluate(() => document.querySelector('ielts-lexi-popup').shadowRoot.querySelector('#save').click());
    const getCard = () => sw.evaluate(() => chrome.storage.local.get('cards').then(o => (o.cards || {}).resilience || null));
    let c = null; for (let i = 0; i < 40 && !(c && c.ctx); i++) { c = await getCard(); if (!(c && c.ctx)) await sleep(250); }
    ok(c && /canopies/.test(c.ctx || '') && c.src === 'news.example.test', 'add-on: thẻ lưu kèm ctx + src: ' + JSON.stringify(c && { ctx: (c.ctx || '').slice(0, 30), src: c.src }));
    await pg.screenshot({ path: `${OUT}/shots/${tag}-popup.png` }).catch(() => {});
    const nt = await ctx.newPage(); await nt.goto(base + 'newtab.html'); await sleep(1500);
    for (let i = 0; i < 15 && !/resilience/i.test(await nt.locator('.nt-word').first().innerText().catch(() => '')); i++) { await nt.keyboard.press('n'); await sleep(400); }
    ok(/resilience/i.test(await nt.locator('.nt-word').first().innerText().catch(() => '')), 'tab mới: thẻ "resilience"');
    ok(/canopies/.test(await nt.locator('#ntEx').innerText().catch(() => '')), 'tab mới: hiện câu ngữ cảnh đã lưu');
    await nt.screenshot({ path: `${OUT}/shots/${tag}-newtab.png` }).catch(() => {});
    const [app] = await Promise.all([ctx.waitForEvent('page', { timeout: 10000 }), nt.click('#ntOpen')]);
    await app.waitForLoadState('load'); await app.locator('#view > *').first().waitFor({ state: 'attached', timeout: 20000 }).catch(() => {}); // không dùng waitForFunction: Playwright dựng hàm bằng eval → CSP MV3 của add-on chặn, bắn pageerror 'unsafe-eval' giả
    ok(app.url().startsWith(base + 'app/'), 'tab mới → "Mở app" mở app trong add-on: ' + app.url().replace(base, ''));
    await app.evaluate(() => { location.hash = '#/deck'; }); await sleep(1800);
    ok(/resilience/i.test(await app.locator('#view').innerText().catch(() => '')), 'app (add-on) có từ vừa lưu');
  } catch (e) { fail('kịch bản dừng: ' + String(e.message).split('\n')[0].slice(0, 200)); }
  for (const e of errs) fail(e);
  results.push({ id: 7, name: 'add-on', lang, dev: 'desktop', ok: !fails.length, fails, notes: [], ms: Date.now() - t0 });
  console.log(`${fails.length ? '✗' : '✓'} J7 add-on [${lang}] ${Math.round((Date.now() - t0) / 1000)} s`);
  await ctx.close();
  if (swFlag) process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = swFlag;
}


// ---------- 8. Ảnh từ vựng BẬT (fixture): hộp cố định, hiện sau decode, CLS 0, đúng nghĩa, CDN thiếu tệp → không icon vỡ, tối → không nền sáng, RTL ----------
const VIMG_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const VIMG_IX = { v: 2, base: 'https://media.lexkite.com/vimg/', sv: 's1', on: true, m: { 'sustainable#adj': '1111111111111111', 'environment#n': '4040404040404040', 'resilience#v': '2222222222222222' }, x: [], w: [], a: ['environment#n'], s: [] };
async function vimgRoutes(ctx) {
  await ctx.route('**/js/lexicon-img.json', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(VIMG_IX) }));
  await ctx.route('https://media.lexkite.com/vimg/**', async r => { await sleep(250); return /4040404040404040/.test(r.request().url()) ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ status: 200, contentType: /\.avif$/.test(r.request().url()) ? 'image/avif' : 'image/webp', body: VIMG_PNG, headers: { 'access-control-allow-origin': '*' } }); });
}
async function j8(h) {
  const { page, lang } = h;
  await h.boot('/dict');
  const look = async w => { await page.evaluate(() => window.__clsReset()); await page.fill('#q', w); await page.press('#q', 'Enter'); await h.wait('.entry-word', 15000); await sleep(1500); };
  await look('sustainable');
  h.ok(await page.locator('.vimg').count() === 1, 'cờ BẬT: đúng 1 hộp ảnh cho nghĩa sustainable#adj');
  const box = await page.evaluate(() => { const b = document.querySelector('.vimg'), i = b && b.querySelector('img'); if (!b) return null; const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), on: !!(i && i.classList.contains('on')), op: i ? getComputedStyle(i).opacity : '', l: r.left, r: r.right, vw: innerWidth, dir: document.documentElement.dir || getComputedStyle(document.body).direction }; });
  h.ok(box && box.w === 160 && box.h === 160, 'hộp tra từ cố định 160×160: ' + JSON.stringify(box));
  h.ok(box && box.on && box.op === '1', 'ảnh chỉ hiện sau decode() (lớp on, opacity 1)');
  h.ok(box && box.l >= 0 && box.r <= box.vw + 0.5, `hộp nằm trong khung nhìn (${lang === 'ar' ? 'RTL' : 'LTR'})`);
  const cls = await page.evaluate(() => ({ v: window.__cls, src: window.__clsSrc.slice(0, 5).join(', ') }));
  h.ok(cls.v <= 0.001, `CLS khi ảnh BẬT = ${cls.v.toFixed(4)} (≈ 0) [${cls.src}]`);
  await look('resilience');
  h.ok(!(await page.locator('.vimg').count()), 'không bao giờ hiện ảnh của nghĩa khác (resilience#n ≠ resilience#v)');
  await look('environment');
  const gone = await page.evaluate(() => { const b = document.querySelector('.vimg'); return b ? { gone: b.classList.contains('gone'), vis: getComputedStyle(b).visibility } : null; });
  h.ok(!gone || (gone.gone && gone.vis === 'hidden'), 'CDN thiếu tệp → hộp ẩn (không icon vỡ): ' + JSON.stringify(gone));
  h.ok((await page.evaluate(() => window.__cls)) <= 0.001, 'CDN thiếu tệp → không xê dịch bố cục');
  await page.emulateMedia({ colorScheme: 'dark' });
  await look('sustainable');
  const dark = await page.evaluate(() => [...document.querySelectorAll('.vimg')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.hasAttribute('data-a')));
  h.ok(dark.every(Boolean), 'chế độ tối: chỉ ảnh nền trong suốt được hiện (không ô nền sáng trên nền tối)');
  await page.emulateMedia({ colorScheme: 'light' });
  await h.audit('dict-vimg');
}

// ---------- 9–12. E2E học thật (docs/specs/learn-e2e.md): chạy bằng `--only 9,10,11,12` (workflow learn-e2e.yml) ----------
const snapLS = h => h.page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(sbx|lk)\./.test(k)) o[k] = localStorage.getItem(k).length; } return o; });
const lostKeys = (a, b) => Object.keys(a).filter(k => !(k in b) && !/^lk\.(reask|e2e|esb)$/.test(k));
// 9. Học từ → tải lại GIỮA phiên → 0 mất tiến độ, không về màn chào, học tiếp được
async function j9(h) {
  const { page } = h;
  await setup(h);
  await h.go('#/day/1'); await h.click('.dayv2-steps a[data-step="learn"]', { wait: 1000 });
  for (let i = 0; i < 3 && await h.has('#known'); i++) await h.click('#known', { wait: 450 }); // vài từ, CHƯA xong bài
  const before = await snapLS(h);
  h.ok(Object.keys(before).length > 0, 'học vài từ: có dữ liệu lưu (sbx./lk.)');
  await h.reload();
  const after = await snapLS(h);
  h.ok(!/welcome/.test(page.url()), 'tải lại giữa phiên: không quay về màn chào: ' + page.url().replace(O, ''));
  h.ok(!lostKeys(before, after).length, 'tải lại giữa phiên: không mất khóa tiến độ: ' + lostKeys(before, after).join(','));
  h.ok(await h.has('#view h1, #view .card, #view .study-wrap, #view .dayv2-steps'), 'tải lại giữa phiên: màn không rỗng');
  await h.go('#/day/1'); await h.click('.dayv2-steps a[data-step="learn"]', { wait: 1000 });
  h.ok(await learnLesson(h), 'sau tải lại: học tiếp tới hết bài');
  await h.audit('learn-reload');
  await h.offline('/day/1', async () => page.locator('.dayv2-steps a[data-step="learn"].ok').count().then(n => n > 0), 'Ngày 1 còn "đã học" khi mất mạng');
}
// 10. Thi thử (Writing – không cần mic/âm thanh): hẹn giờ chạy · nhập bài · tải lại giữa bài → "bài thi dở" → tiếp tục · nộp
async function j10(h) {
  const { page } = h;
  await h.boot('/mock/run?s=writing&l=1&r=1');
  if (await h.has('#mkStart')) await h.click('#mkStart', { wait: 900 });
  h.ok(await h.wait('#t1, #t2, #mkSubmit', 12000), 'thi thử: màn Viết hiện (ô nhập + nút nộp)');
  const c1 = await page.locator('#mkClock').first().innerText().catch(() => '');
  await sleep(2200);
  const c2 = await page.locator('#mkClock').first().innerText().catch(() => '');
  h.ok(!c1 || c1 !== c2 || !/\d/.test(c1), `đồng hồ thi chạy (${c1} → ${c2})`);
  if (await h.has('#t1')) await page.fill('#t1', 'Dear Sir, I am writing to complain about the service I received last week.');
  await h.audit('mock-writing');
  await h.reload();
  const saved = await h.wait('#mkCont', 8000);
  h.ok(saved || await h.has('#t1, #mkSubmit'), 'tải lại giữa bài thi: hiện "bài thi đang làm dở" hoặc quay lại đúng bài (không mất / không rỗng)');
  if (saved) { await h.click('#mkCont', { wait: 900 }); h.ok(await h.wait('#mkSubmit, #mkStart', 8000), 'tiếp tục bài thi → vào lại kỹ năng đang làm'); }
  if (await h.has('#mkStart')) await h.click('#mkStart', { wait: 900 });
  if (await h.has('#t1')) await page.fill('#t1', 'Dear Sir, I am writing to complain about the service I received last week. '.repeat(4));
  if (await h.has('#mkSubmit')) { await h.click('#mkSubmit', { wait: 2500 }); h.ok(await h.has('#view h1, #view .card'), 'nộp bài: có màn kết quả (không rỗng)'); }
  await h.audit('mock-submit');
}
// 11. Lùi giọng: tệp âm thanh 404 → giọng máy đọc (speechSynthesis.speak) hoặc báo + "Thử lại"; không im lặng
async function j11(h) {
  const { page } = h;
  await page.addInitScript(() => { window.__spoken = 0; try { const s = window.speechSynthesis; if (s) { const o = s.speak.bind(s); s.speak = u => { window.__spoken++; try { o(u); } catch { /* */ } }; } } catch { /* */ } });
  await h.ctx.route(/\.(mp3|ogg|m4a|opus|wav)(\?|$)/, r => r.fulfill({ status: 404, body: '' }));
  await h.boot('/review');
  let played = 0;
  for (let i = 0; i < 6 && !(await h.has('.rev-done')); i++) {
    if (await h.has('#rmSel')) await page.selectOption('#rmSel', 'audio').catch(() => {});
    const b = page.locator('#view button[id*="play" i], #view [data-say], #view .speak, #view button[aria-label*="play" i], #view button[aria-label*="nghe" i]').first();
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 3000 }).catch(() => {}); played++; }
    await sleep(900);
    const next = page.locator('#view .rev-grade button, #view #flip, #view #rvShow').first(); if (await next.isVisible().catch(() => false)) await next.click({ timeout: 2000 }).catch(() => {});
  }
  const st = await page.evaluate(() => ({ spoken: window.__spoken || 0, retry: !!document.querySelector('#view [data-retry], #toast.show, #modal:not([hidden])') }));
  h.ok(played > 0, 'ôn: có nút phát âm để thử (đã bấm ' + played + ' lần)');
  h.ok(!played || st.spoken > 0 || st.retry, 'âm thanh 404 → giọng máy đọc hoặc có thông báo/Thử lại (spoken=' + st.spoken + ', retry=' + st.retry + '), không im lặng');
  await h.audit('audio-fallback');
}
// 12. Ngôn ngữ đích (es/pt/fr/de/zh/ko/ja): vào đúng trang chủ ngôn ngữ, không rỗng, 0 lỗi, còn sau tải lại
const TL_HOME = { es: '#/practice/esd', pt: '#/practice/ptd', fr: '#/practice/frd', de: '#/tlprep/de', zh: '#/tlprep/zh', ko: '#/practice/kod', ja: '#/practice/jad' };
async function j12(h, tl) {
  const { page } = h;
  await h.boot(TL_HOME[tl].slice(1));
  h.ok(await h.ls('lk.tl') === tl, `${tl}: ngôn ngữ đích được giữ (lk.tl)`);
  const txt = async () => (await page.locator('#view').innerText().catch(() => '')).trim();
  h.ok((await txt()).length > 40, `${tl}: trang chủ ngôn ngữ không rỗng`);
  const a = page.locator('#view a[href^="#/"]:visible, #view [data-go]:visible').first();
  if (await a.count()) { await a.click({ timeout: 5000 }).catch(() => {}); await sleep(1200); h.ok((await txt()).length > 20, `${tl}: bấm mục đầu tiên → màn không rỗng`); }
  await h.audit('tl-' + tl);
  await h.reload();
  h.ok(await h.ls('lk.tl') === tl, `${tl}: tải lại vẫn giữ ngôn ngữ đích`);
  h.ok((await txt()).length > 40, `${tl}: tải lại → không rỗng`);
}

// ---------- chạy ----------
const ONB = { 'sbx.settings': JSON.stringify({ onboarded: true }) };
for (const lang of LANGS) for (const dev of DEVS) {
  if (ONLY.includes(1)) await journey(1, 'lần đầu → bài đầu → hỏi nhắc 1 lần', lang, dev, j1, { ask: true });
  if (ONLY.includes(2)) await journey(2, 'quay lại → ngày ngữ pháp+phát âm → Tiếp theo → B2', lang, dev, j2, { ask: true, seed: { 'lk.reask': String(Date.now()) } });
  if (ONLY.includes(3)) {
    await journey(3, 'ôn trộn lật/gõ/nghe + câu của bạn', lang, dev, j3, { seed: { ...ONB, 'sbx.cards': JSON.stringify(SEED) } });
    await journey(3, 'đồng bộ khứ hồi (giả lập)', lang, dev, j3sync, { q: '', firebase: true, seed: { 'ielts.settings': JSON.stringify({ onboarded: true }), 'ielts.cards': JSON.stringify(SEED) } });
  }
  if (ONLY.includes(4)) await journey(4, 'tra từ → song sinh SEO → quay lại', lang, dev, j4, { seed: { ...ONB, 'lk.cfg': JSON.stringify({ at: Date.now(), v: { vocab_img: '0' } }) }, config: { vocab_img: '0' } }); // cờ TẮT tường minh: chưa đặt = bật dần theo nhóm lk.vb (10 %) → nạp chỉ mục là đúng thiết kế
  if (ONLY.includes(9)) await journey(9, 'học từ → tải lại giữa phiên → 0 mất tiến độ', lang, dev, j9, { ask: true, seed: { 'lk.reask': String(Date.now()) } });
  if (ONLY.includes(10)) await journey(10, 'thi thử Viết: đồng hồ, tải lại giữa bài, nộp', lang, dev, j10, { seed: ONB });
  if (ONLY.includes(11)) await journey(11, 'lùi giọng khi âm thanh 404', lang, dev, j11, { seed: { ...ONB, 'sbx.cards': JSON.stringify(SEED) } });
  if (ONLY.includes(12)) for (const tl of Object.keys(TL_HOME)) await journey(12, 'ngôn ngữ đích ' + tl, lang, dev, h => j12(h, tl), { seed: { ...ONB, 'lk.tl': tl, 'lk.adm': '1', ['lk.' + tl]: '1' } });
  if (ONLY.includes(8)) await journey(8, 'ảnh từ vựng BẬT (fixture): CLS 0, decode, đúng nghĩa, CDN thiếu, tối, RTL', lang, dev, j8, { seed: { ...ONB, 'lk.vimg': '1' }, routes: vimgRoutes });
  if (ONLY.includes(5)) {
    await journey(5, 'cài đặt nhắc học còn sau tải lại', lang, dev, j5, { seed: ONB });
    await journey(5, 'cờ quảng cáo TẮT → không ô quảng cáo', lang, dev, j5ads, { q: '', webdriverOff: true, config: { ads_web: '0', ads_kill: '0' }, seed: { 'ielts.settings': JSON.stringify({ onboarded: true }) } });
  }
  if (ONLY.includes(6)) await journey(6, 'học sinh lớp học: không QC, không hỏi nhắc', lang, dev, j6, { q: '', ask: true, firebase: true, webdriverOff: true, config: { ads_web: '1' }, seed: { 'ielts.settings': JSON.stringify({ onboarded: true }) } });
}
if (EXT) for (const lang of LANGS) await j7(lang);
await browser.close(); srv.close();

// ---------- báo cáo ----------
const bad = results.filter(r => !r.ok);
fs.writeFileSync(OUT + '/results.json', JSON.stringify(results, null, 1));
const md = [`## 🧭 journey-e2e: ${results.length - bad.length}/${results.length} lượt đạt`, '', '| # | Hành trình | Ngôn ngữ | Thiết bị | Kết quả |', '|---|---|---|---|---|',
  ...results.map(r => `| ${r.id} | ${r.name} | ${r.lang} | ${r.dev} | ${r.ok ? '✅' : '❌ ' + r.fails.slice(0, 4).join(' · ').replace(/\|/g, '/')} |`)].join('\n');
const vw = [...new Set(VWARN)], vmd = vw.length ? `\n\n### 👁️ Kiểm hình – cảnh báo (${vw.length})\n` + vw.slice(0, 40).map(x => '- ' + x.replace(/\|/g, '/')).join('\n') : '';
fs.writeFileSync(OUT + '/visual-warn.json', JSON.stringify(vw, null, 1));
fs.writeFileSync(OUT + '/summary.md', md + vmd + '\n');
console.log('\n' + md);
process.exit(bad.length ? 1 : 0);
