// 📴 PWA ngoại tuyến + cập nhật service worker trên Chromium thật (cổng chất lượng #24 – trước đây chỉ có test sw giả lập ở landing-routing.mjs).
// Máy chủ tĩnh cục bộ (localhost = ngữ cảnh an toàn → sw chạy thật), mọi nguồn ngoài bị chặn nên bước "online" cũng không phụ thuộc mạng. Kiểm:
//  1. Mở /app/ lần đầu → sw cài, cache khung (CACHE) có /app/ + file lõi, trang được sw điều khiển sau khi tải lại.
//  2. "Ngày 2" MẤT MẠNG: mở lại /app/ và chuyển trang #/home → #/vocab → #/settings vẫn có nội dung, không lỗi JS.
//  3. sw MỚI (CACHE đổi tên): cập nhật → cache khung cũ bị xóa, cache mới có khung; lk-meta/lk-audio (dữ liệu người dùng) và localStorage còn nguyên.
//  4. Sau cập nhật vẫn mở được app khi mất mạng.
// Dùng: node scripts/test/pwa-offline.mjs [thư-mục-dist]   (mặc định dist/ nếu có, không thì web/; cần playwright + chromium – CI: .github/workflows/web-sweep.yml)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { noProd } from './lib/no-prod.mjs'; // CI không chạm prod (scripts/test/no-prod-hosts.mjs); route chặn mọi host ngoài localhost đăng ký SAU nên vẫn thắng
let pw; try { pw = await import('playwright'); } catch (e) { console.log('pwa-offline: playwright chưa cài – bỏ qua'); process.exit(0); }
const ROOT = path.resolve(process.argv[2] || (fs.existsSync('dist/app/index.html') ? 'dist' : 'web'));
if (!fs.existsSync(path.join(ROOT, 'sw.js')) || !fs.existsSync(path.join(ROOT, 'app/index.html'))) { console.log(`✗ pwa-offline: ${ROOT} thiếu sw.js hoặc app/index.html`); process.exit(1); }
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2', ico: 'image/x-icon' };
let swBump = '';            // khác rỗng → phục vụ sw.js với tên CACHE mới (mô phỏng bản phát hành mới)
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  let body = fs.readFileSync(f);
  if (p === '/sw.js' && swBump) body = Buffer.from(String(body).replace(/lexkite-\d+(?:-[0-9a-f]+)?(?=['\"])/, m => m + swBump));
  res.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const ORIGIN = 'http://localhost:' + server.address().port;
const browser = await pw.chromium.launch().catch(e => { console.log('✗ pwa-offline: không mở được Chromium (' + String(e).split('\n')[0] + ')'); return null; });
if (!browser) { server.close(); process.exit(1); }
const fails = []; let n = 0; const ok = (c, m) => { n++; console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails.push(m); };
const NETERR = /Failed to fetch|NetworkError|Load failed|net::ERR|fetch|ERR_INTERNET_DISCONNECTED/i; // app đã bắt lỗi mạng; chỉ lỗi logic mới tính
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en-US' }); await noProd(ctx);
await ctx.route(u => new URL(u).hostname !== 'localhost', r => r.abort()); // hermetic: không đi ra ngoài
const page = await ctx.newPage(); const errs = []; let phase = 'online';
page.on('pageerror', e => { if (!NETERR.test(String(e.message))) errs.push(`${phase}: ${String(e.message).slice(0, 160)}`); });
const keys = () => page.evaluate(() => caches.keys());
const view = () => page.evaluate(() => { const v = document.getElementById('view'); return v ? (v.innerText || '').trim().length : -1; });
const cacheHas = (name, p) => page.evaluate(async ([n, u]) => !!(await (await caches.open(n)).match(u)), [name, p]);
const cacheName = ks => ks.find(k => /^lexkite-/.test(k));
// Tên file trong cache khung có thể đã băm (build-hash.mjs: /js/app.<hash>.js) → kiểm theo LOẠI, không theo tên cố định; khi đỏ in rõ mọi cache + khoá để đọc log là biết nguyên nhân
const keysOf = n => page.evaluate(async n => (await (await caches.open(n)).keys()).map(r => new URL(r.url).pathname), n);
const dump = async tag => { const out = await page.evaluate(async () => { const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname); return o; }); for (const [k, v] of Object.entries(out)) console.log(`  ℹ [${tag}] cache ${k}: ${v.length} khoá` + (/^lexkite-/.test(k) ? ' → ' + v.slice(0, 40).join(' ') : '')); };
const hasShell = ks => ks.includes('/app/') || ks.includes('/app/index.html');
try {
  // 1. lần đầu: cài sw, cache khung
  await page.goto(`${ORIGIN}/app/?sandbox=1#/welcome/setup`, { waitUntil: 'load' });
  await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(1500);
  let ks = await keys(); const C1 = cacheName(ks);
  ok(!!C1, `sw cài xong, có cache khung (${C1})`);
  const K1 = C1 ? await keysOf(C1) : []; await dump('sau cài sw');
  ok(hasShell(K1) && K1.some(k => /\.js$/.test(k)) && K1.some(k => /\.css$/.test(k)), `cache khung có /app/ + ≥1 .js + ≥1 .css (${K1.length} khoá: ${K1.slice(0, 6).join(' ')} …)`);
  // dữ liệu người dùng "ngày 1": phải còn nguyên qua mọi lần cập nhật
  await page.evaluate(async () => { localStorage.setItem('lk-pwa-probe', 'day1'); await (await caches.open('lk-meta')).put('/__probe', new Response('meta')); await (await caches.open('lk-audio')).put('/__probe.mp3', new Response('a')); });
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(800);
  ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'sau khi tải lại trang được sw điều khiển');
  // 2. ngày 2: mất mạng
  phase = 'offline'; await ctx.setOffline(true);
  await page.goto(`${ORIGIN}/app/?sandbox=1#/home`, { waitUntil: 'load' }).catch(e => ok(false, 'mất mạng: không mở được /app/ – ' + String(e).split('\n')[0]));
  await page.waitForTimeout(1500);
  ok(await view() > 20, 'mất mạng: /app/ mở được, khung #view có nội dung');
  for (const r of ['vocab', 'settings', 'home']) { await page.evaluate(h => { location.hash = h; }, '#/' + r); await page.waitForTimeout(700); ok(await view() > 20, `mất mạng: #/${r} có nội dung`); }
  ok(await page.evaluate(() => localStorage.getItem('lk-pwa-probe')) === 'day1', 'mất mạng: dữ liệu localStorage còn nguyên');
  await ctx.setOffline(false); phase = 'update';
  // 3. sw mới
  swBump = '-pwa-test-v2';
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration('/app/'); await r.update(); });
  const swSrc = await (await fetch(`${ORIGIN}/sw.js`)).text(); ok(swSrc.includes('-pwa-test-v2'), 'máy chủ thử phục vụ sw.js với tên cache mới (nếu đỏ: dòng CACHE trong sw.js dist đổi dạng – ' + (swSrc.match(/.{0,30}lexkite-\d.{0,30}/) || ['không thấy hằng lexkite-<số>'])[0] + ')');
  for (let i = 0; i < 30 && !(await keys()).some(k => /-pwa-test-v2$/.test(k)); i++) await page.waitForTimeout(500);
  // cache mới xuất hiện ngay lúc install (caches.open) – SAU đó mới tới skipWaiting → activate → xóa cache cũ: chờ tới khi cache cũ biến mất (tối đa 15 s) rồi mới kết luận
  for (let i = 0; i < 30 && (await keys()).includes(C1); i++) await page.waitForTimeout(500);
  let diag = '';
  if ((await keys()).includes(C1)) { // cache cũ còn sau 15 s → tự mô tả: trạng thái đăng ký sw, đoạn activate/skipWaiting thật của sw.js đang phục vụ, số khoá còn trong cache cũ; rồi thử như người dùng thật (đóng/mở lại tab)
    diag = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration('/app/'), f = w => (w ? `${w.state} ${new URL(w.scriptURL).pathname}` : '–'); return r ? `installing=${f(r.installing)} waiting=${f(r.waiting)} active=${f(r.active)} controller=${f(navigator.serviceWorker.controller)}` : 'không có đăng ký /app/'; });
    const swT = await (await fetch(`${ORIGIN}/sw.js`)).text(), around = re => { const i = swT.search(re); return i < 0 ? `(không thấy ${re})` : swT.slice(Math.max(0, i - 150), i + 350).replace(/\s+/g, ' '); };
    console.log(`  ℹ cache cũ ${C1} còn ${(await keysOf(C1)).length} khoá · registration: ${diag}`);
    console.log('  ℹ sw.js quanh activate: ' + around(/['"]activate['"]/)); console.log('  ℹ sw.js quanh skipWaiting: ' + around(/skipWaiting/));
    await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration('/app/'); if (r && r.waiting) r.waiting.postMessage({ type: 'SKIP_WAITING' }); });
    await page.goto('about:blank'); await page.waitForTimeout(800); await page.goto(`${ORIGIN}/app/?sandbox=1#/home`, { waitUntil: 'load' });
    for (let i = 0; i < 20 && (await keys()).includes(C1); i++) await page.waitForTimeout(500);
    const still = (await keys()).includes(C1); console.log(`  ℹ sau SKIP_WAITING + đóng/mở lại tab: cache cũ ${still ? 'VẪN CÒN (→ lỗi sản phẩm: rò cache khung mỗi lần cập nhật)' : 'đã xóa (→ chỉ chậm kích hoạt, không rò)'}`);
  }
  await page.waitForTimeout(500); ks = await keys(); const C2 = ks.find(k => /-pwa-test-v2$/.test(k));
  ok(!!C2, `sw mới cài, tạo cache khung mới (${C2}; mọi cache: ${ks.join(', ')})`);
  ok(!ks.includes(C1), `cache khung cũ bị xóa khi sw mới kích hoạt (còn: ${ks.join(', ')}${diag ? ' · ' + diag : ''})`);
  const K2 = C2 ? await keysOf(C2) : []; await dump('sau cập nhật sw');
  ok(hasShell(K2) && K2.some(k => /\.js$/.test(k)), `cache khung mới có /app/ + ≥1 .js (${K2.length} khoá)`);
  ok(await cacheHas('lk-meta', '/__probe') && await cacheHas('lk-audio', '/__probe.mp3'), 'lk-meta và lk-audio (dữ liệu người dùng) còn nguyên sau cập nhật');
  ok(await page.evaluate(() => localStorage.getItem('lk-pwa-probe')) === 'day1', 'cập nhật: localStorage còn nguyên');
  // 4. sau cập nhật, mất mạng vẫn mở được
  phase = 'offline2'; await ctx.setOffline(true);
  await page.goto(`${ORIGIN}/app/?sandbox=1#/vocab`, { waitUntil: 'load' }).catch(e => ok(false, 'sau cập nhật + mất mạng: không mở được /app/ – ' + String(e).split('\n')[0]));
  await page.waitForTimeout(1500);
  ok(await view() > 20, 'sau cập nhật + mất mạng: /app/ vẫn mở được');
  ok(errs.length === 0, 'không lỗi JS ở mọi bước' + (errs.length ? ' – ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''));
} catch (e) { ok(false, 'pwa-offline: ngoại lệ ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' ')); }
await browser.close(); server.close();
console.log(fails.length ? `✗ pwa-offline: ${fails.length}/${n} lỗi` : `✓ pwa-offline: ${n} kiểm tra – app mở được khi mất mạng, sw mới thay cache khung không mất dữ liệu`);
process.exit(fails.length ? 1 : 0);
