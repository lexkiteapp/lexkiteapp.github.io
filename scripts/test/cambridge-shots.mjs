// Ảnh + số đo phòng thi Cambridge (#/cambridge/<id>?p=rw|listening|speaking): 390 & 1280 × sáng/tối × 3 tab,
// thêm trạng thái "đã chọn đáp án + cờ" và "đã nộp". Số đo: dải .lq-instr rỗng, số thanh "Xem lại sau", vùng chạm < 44, tràn ngang, thanh tab bị cắt.
// Chạy trên CI (cambridge-shots.yml, so main vs nhánh): node scripts/test/cambridge-shots.mjs <base> <outDir> [id] [lang]
import { chromium } from 'playwright'; import fs from 'fs';
const BASE = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), OUT = process.argv[3] || 'out', ID = process.argv[4] || 'a2-t1', LANG = process.argv[5] || 'en';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { 390: { width: 390, height: 844, isMobile: true, hasTouch: true }, 1280: { width: 1280, height: 900 } }, PAPERS = ['rw', 'listening', 'speaking'], report = [];
const probe = () => {
  const box = document.getElementById('camBody') || document.body, vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const tabs = document.querySelector('.tabs[role=tablist]');
  return {
    emptyInstr: [...box.querySelectorAll('.lq-instr')].filter(e => !e.textContent.trim()).length,
    reviewBars: box.querySelectorAll('.qe-rv').length,
    flagBtns: box.querySelectorAll('.qe-flag').length,
    smallTargets: [...box.querySelectorAll('button,a[href],input[type=radio],label')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) < 43.5; }).length,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    tabsClipped: tabs ? tabs.scrollWidth - tabs.clientWidth : 0,
    fixedFloaters: [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); return s.position === 'fixed' && vis(e) && !e.closest('nav,header'); }).map(e => (e.id || e.className || e.tagName).toString().slice(0, 40)),
    clockEmoji: (box.innerText.match(/[\u{1F550}-\u{1F567}]/gu) || []).length,
  };
};
const browser = await chromium.launch();
for (const [vn, vp] of Object.entries(VPS)) for (const scheme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, colorScheme: scheme, locale: LANG, reducedMotion: 'reduce', permissions: [] });
  await ctx.route(/lexkite\.com|googletagmanager|google-analytics|pagead|cloudflareinsights/, r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('lk.es', '1'); } catch (e) { /* riêng tư */ } });
  const page = await ctx.newPage();
  for (const p of PAPERS) {
    const tag = `${p}-${vn}-${scheme}`;
    try {
      await page.goto(`${BASE}/app/?sandbox=1&hl=${LANG}#/cambridge/${ID}?p=${p}`, { waitUntil: 'networkidle' }).catch(() => {});
      await page.waitForSelector('#camBody', { timeout: 12000 });
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' }); await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/${tag}-top.png` });
      await page.screenshot({ path: `${OUT}/${tag}-full.png`, fullPage: true });
      const before = await page.evaluate(probe), step = { f: tag, ...before };
      if (p !== 'speaking') { // chọn 1 đáp án + cờ câu 1 → ảnh trạng thái làm dở; rồi nộp → ảnh kết quả
        await page.evaluate(() => { const r = document.querySelector('#camBody input[type=radio]'); if (r) { r.click(); } const f = document.querySelector('#camBody .qe-flag'); if (f) f.click(); });
        await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/${tag}-answered.png` });
        await page.evaluate(() => document.getElementById('camSub')?.click()); await page.waitForTimeout(1200);
        await page.screenshot({ path: `${OUT}/${tag}-result.png`, fullPage: true });
        step.result = await page.evaluate(() => ({ stats: !!document.querySelector('.qe-stats'), resText: (document.getElementById('camRes')?.innerText || '').slice(0, 120) }));
      }
      report.push(step);
    } catch (e) { report.push({ f: tag, error: String(e.message).slice(0, 160) }); }
  }
  await ctx.close();
}
await browser.close(); fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1)); console.log(JSON.stringify(report, null, 1));
