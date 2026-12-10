// ⚡ Học từ siêu tốc: ảnh trước/sau – tab Từ vựng (turbo tắt = trước, bật = sau) + màn xem ảnh, chọn tranh, phản hồi, tổng kết. 390/1280 sáng+tối.
// Chạy trên CI (workflow turbo-shots.yml), KHÔNG chạy trên Mac. Ảnh từ vựng lấy thật từ media.lexkite.com. Chạy: node scripts/test/turbo-shots.mjs <web> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const ROOT = path.resolve(process.argv[2] || 'web'), OUT = process.argv[3] || 'out/turbo-shots';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { m390: { width: 390, height: 844 }, d1280: { width: 1280, height: 800 } };
const browser = apiOffline(await chromium.launch()); const index = []; let n = 0;
for (const vp of Object.keys(VPS)) for (const scheme of ['light', 'dark']) {
  const name = `${vp}-${scheme}`, rec = { name };
  const ctx = await browser.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.route(/^https:\/\/media\.lexkite\.com\/vimg\//, r => r.continue()); // đăng ký sau serve → ưu tiên: ảnh thật
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?hl=en#/${h}`;
    const shot = async tag => { await page.waitForTimeout(900); await page.screenshot({ path: path.join(OUT, `${name}-${tag}.png`) }); };
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core, null, { timeout: 30000 }); await page.evaluate(SEED);
    for (const [tag, v] of [['before-vocab', '0'], ['after-vocab', '1']]) {
      await page.evaluate(x => localStorage.setItem('lk.turbo', x), v); await page.goto(url('vocab'), { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' }); await shot(tag);
    }
    await page.goto(url('vocab?fast=1'), { waitUntil: 'load' });
    await page.waitForSelector('[data-turbo="show"] .vimg img', { timeout: 30000 }).catch(async e => { fs.writeFileSync(path.join(OUT, `${name}-debug.html`), (await page.content()).slice(0, 200000)); await shot('debug'); throw e; });
    await page.waitForFunction(() => [...document.querySelectorAll('.vimg img')].every(i => i.complete), null, { timeout: 10000 }).catch(() => {});
    await shot('1-show');
    await page.locator('[data-skip]').click(); await page.waitForSelector('[data-turbo="pick"]', { timeout: 5000 });
    await page.waitForTimeout(1200); await shot('2-pick');
    await page.locator('.option').first().click(); await shot('3-feedback');
    rec.words = 0;
    for (let i = 0; i < 12; i++) {
      await page.locator('[data-next]').click(); rec.words = i + 1;
      if (await page.locator('[data-turbo="done"]').waitFor({ timeout: 1500 }).then(() => true).catch(() => false)) break;
      await page.locator('[data-skip]').click(); await page.locator('.option').first().click();
    }
    await page.waitForSelector('[data-turbo="done"]', { timeout: 10000 }); await shot('4-done');
    rec.done = (await page.locator('[data-turbo="done"]').innerText()).replace(/\s+/g, ' '); rec.hOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth); rec.jsErrors = errs.slice(0, 3);
    n++; console.log('✓', name, rec.words, rec.hOverflow, rec.done);
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
console.log(`${n} bộ ảnh`); if (!n) process.exit(1);
