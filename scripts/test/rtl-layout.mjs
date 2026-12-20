// ↔️ RTL (ar) trên Chromium thật – cổng #24: bố cục không vỡ khi đảo chiều (trước đây chỉ có e2e hằng ngày trên bản live + jsdom).
// Với ar (điện thoại 390 và 320 px) × các trang chính: <html dir=rtl lang=ar>, không tràn ngang (scrollWidth ≤ rộng màn hình), thanh dưới (#bnav) đảo thứ tự
// (mục đầu nằm bên PHẢI), khung nội dung có chữ; đối chứng en: ltr, thanh dưới không đảo. Lỗi JS (ngoài lỗi mạng) = đỏ.
// Dùng: node scripts/test/rtl-layout.mjs [thư-mục-dist]   (CI: .github/workflows/web-sweep.yml)
import { serveDist, defaultRoot } from './lib/static-dist.mjs';
import { noProd } from './lib/no-prod.mjs'; // CI không chạm prod (scripts/test/no-prod-hosts.mjs); route chặn mọi host ngoài localhost đăng ký SAU nên vẫn thắng
let pw; try { pw = await import('playwright'); } catch (e) { console.log('rtl-layout: playwright chưa cài – bỏ qua'); process.exit(0); }
const srv = await serveDist(process.argv[2] || defaultRoot()).catch(e => { console.log('✗ rtl-layout: ' + e.message); process.exit(1); });
const browser = await pw.chromium.launch().catch(e => { console.log('✗ rtl-layout: không mở được Chromium (' + String(e).split('\n')[0] + ')'); return null; });
if (!browser) { srv.close(); process.exit(1); }
const ROUTES = ['home', 'vocab', 'library', 'review', 'practice', 'stats', 'settings', 'me', 'skills', 'tests', 'grammar', 'pron'];
const NETERR = /Failed to fetch|NetworkError|Load failed|net::ERR|fetch/i;
const fails = []; let n = 0; const ok = (c, m) => { n++; if (!c) { fails.push(m); console.log('✗ ' + m); } };
async function run(lang, width) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, locale: lang }); await noProd(ctx);
  await ctx.route(u => new URL(u).hostname !== 'localhost', r => r.abort());
  const page = await ctx.newPage(), tag = `${lang}/${width}px`;
  page.on('pageerror', e => { if (!NETERR.test(String(e.message))) fails.push(`${tag}: lỗi JS ${String(e.message).slice(0, 140)}`); });
  await page.goto(`${srv.origin}/app/?sandbox=1&hl=${lang}#/welcome/setup`, { waitUntil: 'load' });
  await page.waitForTimeout(2500); const go = await page.$('#go'); if (go) { await go.click().catch(() => {}); await page.waitForTimeout(2000); }
  const rtl = lang === 'ar';
  ok(await page.evaluate(() => [document.documentElement.dir, document.documentElement.lang]).then(([d, l]) => (rtl ? d === 'rtl' : d !== 'rtl') && l === lang), `${tag}: <html> dir/lang đúng (${rtl ? 'rtl' : 'không rtl'})`);
  for (const r of ROUTES) {
    await page.evaluate(h => { location.hash = h; }, '#/' + r); await page.waitForTimeout(700);
    const st = await page.evaluate(() => {
      const v = document.getElementById('view'), de = document.documentElement, wide = [];
      for (const e of v ? v.querySelectorAll('*') : []) { const b = e.getBoundingClientRect(); if (b.width && b.right > innerWidth + 1 && wide.length < 3 && !e.closest('[style*="overflow-x"],.scroll-x,.chips,.tabs,table,pre')) wide.push((e.id || e.className || e.nodeName).toString().slice(0, 30)); }
      return { text: v ? (v.innerText || '').trim().length : -1, sw: de.scrollWidth, iw: innerWidth, wide };
    });
    ok(st.text > 20, `${tag} #/${r}: khung nội dung trống`);
    ok(st.sw <= st.iw + 1, `${tag} #/${r}: tràn ngang ${st.sw}px > ${st.iw}px (phần tử rộng: ${st.wide.join(', ') || '?'})`);
  }
  const xs = await page.$$eval('#bnav a', a => a.map(x => { const b = x.getBoundingClientRect(); return b.left + b.width / 2; }));
  ok(xs.length >= 4 && (rtl ? xs[0] > xs[xs.length - 1] : xs[0] < xs[xs.length - 1]), `${tag}: thanh dưới ${rtl ? 'đảo (mục đầu bên phải)' : 'không đảo (mục đầu bên trái)'} (${xs.map(Math.round).join(',')})`);
  await ctx.close();
}
for (const [lang, w] of [['ar', 390], ['ar', 320], ['en', 390]]) await run(lang, w);
await browser.close(); srv.close();
console.log(fails.length ? `✗ rtl-layout: ${fails.length}/${n} lỗi` : `✓ rtl-layout: ${n} kiểm tra – ar không vỡ bố cục (390/320 px), en đối chứng ổn`);
process.exit(fails.length ? 1 : 0);
