// 🗺️ Ảnh trước/sau hub "Lộ trình ngày" mọi ngôn ngữ đích (web/cpack/es-app/day-ui.js) – Playwright Chromium trên CI (.github/workflows/tlpath-shots.yml).
// TRƯỚC = web/ của commit gốc (input before, lưới ô cũ); SAU = web/ của commit hiện tại – cả hai qua python http.server, ?sandbox=1 (không tài khoản).
// Route lấy TỪ bảng Target (mọi tl có `home` = #/practice/<tl>d) → thêm ngôn ngữ mới tự được chụp. Mỗi route: 390 + 768 × sáng/tối, trạng thái giả lập
// (9 ngày xong → có Xong / Hôm nay / Chưa tới, tuần 2 mở) + 1 ảnh RTL (ar, 390 tối) + 1 ảnh tuần sau mở.
// Dùng: node scripts/test/tlpath-shots.mjs <base-sau> <base-trước> [out=out/tlpath]   → <out>/{before,after}-<tl>-<rộng>-<sáng|tối>[-ar|-wk].png + report.json
// Đỏ khi: lỗi JS, cuộn ngang ở 390 (cả cỡ chữ 125 %), hub không nằm trong khung Hôm nay chung (thanh tab, nút chính, kế hoạch), còn emoji, thiếu tuần, còn lưới ô cũ, hoặc không chụp được ảnh nào.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), BEFORE = (process.argv[3] || '').replace(/\/$/, ''), OUT = process.argv[4] || 'out/tlpath';
fs.mkdirSync(OUT, { recursive: true });
const TLS = [...fs.readFileSync('web/js/target.js', 'utf8').matchAll(/^ {4}([a-z]{2}): \{ em: [^\n]*?home: '#\/practice\/([a-z]{2})d'/gm)].map(m => m[1]);
if (!TLS.length) { console.error('✗ không đọc được ngôn ngữ nào có home trong web/js/target.js'); process.exit(1); }
const SIZES = {
  390: { width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 },
  768: { width: 768, height: 1024, deviceScaleFactor: 1 },
  1280: { width: 1280, height: 900, deviceScaleFactor: 1 }, // desktop: cột phải
};
const browser = apiOffline(await chromium.launch());
const report = { shots: [], errors: [], overflow: [], missing: [], legacyGrid: [] };
async function shot(tag, base, tl, w, scheme, lang, extra) {
  const vp = SIZES[w], ctx = await browser.newContext({ bypassCSP: true, viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, colorScheme: scheme, locale: lang });
  const day = Object.fromEntries(Array.from({ length: 9 }, (_, n) => [n, 'wgpc']));
  await ctx.addInitScript(([tl, day]) => { try { localStorage.setItem('lk.' + tl, '1'); if (tl !== 'en') localStorage.setItem('lk.tl', tl); localStorage.setItem('lk.ux1.pk', '1'); localStorage.setItem('lk.' + tl + '.day', JSON.stringify(day)); localStorage.setItem('lk.theme', 'auto'); localStorage.setItem('lk.onboarded', '1'); } catch (e) { /* riêng tư */ } }, [tl, day]);
  const page = await ctx.newPage();
  if (tag === 'after') page.on('pageerror', e => report.errors.push(`${tl}-${w}-${scheme}: ${e.message}`));
  await page.goto(`${base}/app/?sandbox=1&hl=${lang}#/${tag === 'en' ? 'home' : 'practice/' + tl + 'd'}`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForSelector(tag === 'after' ? '.tp-hub .tp-in, .tp-today' : tag === 'en' ? '.v2s-today, .v2s-today-desk' : '.tp-today, a.chip[href*="d?d="]', { timeout: 15000 }).catch(() => {});
  if (tag === 'en') { await page.evaluate(async () => { App.state.game = App.state.game || {}; App.state.game.xp = 225; await App.route(); }).catch(() => {}); await page.waitForSelector('.v2s-today', { timeout: 15000 }).catch(() => {}); } // người học cũ: Hôm nay đầy đủ (không phải màn chào người mới)
  if (extra === 'fs125') await page.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
  await page.waitForTimeout(800);
  if (tag === 'after' && extra === 'wk') { await page.evaluate(() => { const d = document.querySelectorAll('details.tp-w')[2]; if (d) { d.open = true; d.dispatchEvent(new Event('toggle')); } }); await page.waitForTimeout(300); }
  const name = `${tag}-${tl}-${w}-${scheme === 'dark' ? 'toi' : 'sang'}${lang === 'en' ? '' : '-' + lang}${extra ? '-' + extra : ''}.png`;
  if (tag !== 'en') await page.waitForFunction(() => !document.querySelector('#view > .card[role="status"]'), null, { timeout: 15000 }).catch(() => {}); // không chụp lúc đang tải (tuyến có thể chạy lại 1 lần sau khi khởi động)
  await page.screenshot({ path: `${OUT}/${name}`, fullPage: w < 1024 }); report.shots.push(name); // desktop: chụp đúng khung nhìn 1280×900 (cột phải cố định cao 100vh)
  if (tag === 'after') {
    const st = await page.evaluate(() => ({ shell: !!document.querySelector(':is(.v2s-today, .v2s-today-desk) > .tp-hub') && !document.body.classList.contains('focus') && document.querySelectorAll('nav a[data-tab]').length >= 5, cta: !!document.querySelector('.tp-hub [data-cont]'), plan: document.querySelectorAll('.tp-hub [data-blk="plan"] a, .tp-hub [data-blk="plan"] [data-href]').length, emoji: /[🔤📘🎧📞🏅🎯🔒▶↺]/u.test((document.querySelector('.tp-hub') || document.body).innerText), weeks: document.querySelectorAll('details.tp-w').length, openWeeks: document.querySelectorAll('details.tp-w[open]').length, grid: document.querySelectorAll('a.chip[href*="d?d="]').length, over: document.documentElement.scrollWidth - window.innerWidth }));
    if (!st.shell || !st.cta || (w < 1024 && st.plan < 2) || st.emoji || st.weeks < 2 || !st.openWeeks) report.missing.push(`${name}: ${JSON.stringify(st)}`);
    if (w >= 1024) { // cột phải desktop theo ngôn ngữ đích: kế hoạch của lộ trình ngày (có bài trên thẻ chính), không thẻ/tên kỳ thi tiếng Anh
      const rl = await page.evaluate(() => { const r = document.getElementById('ux1Rail'), x = r ? r.innerText : ''; return { plan: !!(r && r.querySelector('[data-blk="plan"]')), exam: !!(r && r.querySelector('[data-blk="exam"]')), en: /IELTS|TOEIC|TOEFL/.test(x), rows: r ? r.querySelectorAll('[data-blk="plan"] :is(a,[data-href])').length : 0, same: !!(r && [...document.querySelectorAll('.tp-hub h2')].some(h => h.innerText.trim() && x.includes(h.innerText.trim())))}; });
      if (!rl.plan || rl.rows < 2 || rl.exam || rl.en || !rl.same) report.missing.push(`${name} cột phải: ${JSON.stringify(rl)}`);
    }
    const ch = await page.evaluate(() => { const c = document.getElementById('examChip'), on = [...document.querySelectorAll('[data-tab][aria-current="page"]')].map(x => x.dataset.tab); return { exam: !!(c && c.offsetParent), tab: on.length && on.every(x => x === 'home') ? 'home' : on.join() }; }); // thanh đầu/thanh tab: không nút kỳ thi tiếng Anh; tab sáng = Hôm nay
    if (ch.exam || ch.tab !== 'home') report.missing.push(`${name} khung: ${JSON.stringify(ch)}`);
    if (st.grid) report.legacyGrid.push(`${name}: ${st.grid} ô cũ`);
    if (w === 390 && st.over > 2) report.overflow.push(`${name}: +${st.over}px`);
  }
  await ctx.close();
}
for (const tl of TLS) {
  for (const w of [390, 768]) for (const scheme of ['light', 'dark']) {
    if (BEFORE) await shot('before', BEFORE, tl, w, scheme, 'en');
    await shot('after', AFTER, tl, w, scheme, 'en');
  }
  await shot('after', AFTER, tl, 390, 'dark', 'en', 'wk');
  await shot('after', AFTER, tl, 390, 'dark', 'ar');
  if (BEFORE) await shot('before', BEFORE, tl, 1280, 'dark', 'vi');
  await shot('after', AFTER, tl, 1280, 'dark', 'vi'); // desktop: cột phải theo ngôn ngữ đích
  await shot('after', AFTER, tl, 390, 'light', 'vi', 'fs125'); // cỡ chữ 125 % + chế độ sáng + câu tiếng Việt (tên ngôn ngữ theo giao diện)
}
for (const scheme of ['light', 'dark']) await shot('en', AFTER, 'en', 390, scheme, 'en');
await shot('en', AFTER, 'en', 1280, 'dark', 'vi'); // ảnh đặt cạnh: Hôm nay tiếng Anh cùng khung
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(`tl ${TLS.join(',')} · ảnh ${report.shots.length} · lỗi JS ${report.errors.length} · thiếu ${report.missing.length} · lưới cũ ${report.legacyGrid.length} · tràn ngang ${report.overflow.length}`);
for (const k of ['errors', 'missing', 'legacyGrid', 'overflow']) report[k].slice(0, 6).forEach(e => console.log('✗', k, e));
process.exit(!report.shots.length || report.errors.length || report.missing.length || report.legacyGrid.length || report.overflow.length ? 1 : 0);
