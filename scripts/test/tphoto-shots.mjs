// Giáo viên ảnh (tphoto): ảnh TRƯỚC/SAU – Hôm nay, bài học (#/lesson/go), buổi học (#/day/1), Cài đặt (chọn Emma/James). Chạy trên CI (workflow tphoto-shots.yml), KHÔNG chạy trên Mac.
// Ép cờ bằng lk.tphoto (1 = ảnh, 0 = đối chứng 2D); trước = main (không có cờ → 2D). Chạy: node scripts/test/tphoto-shots.mjs <web-sau> <web-trước> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = path.resolve(process.argv[2] || 'web'), BEFORE = process.argv[3] ? path.resolve(process.argv[3]) : '', OUT = process.argv[4] || 'out/tphoto-shots';
fs.mkdirSync(OUT, { recursive: true });
const INFO = () => { const imgs = [...document.querySelectorAll('img.tph')], r = e => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  return { photos: imgs.length, loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length, srcs: [...new Set(imgs.map(i => (i.currentSrc || i.src).replace(/^.*cpack\/teacher\//, '')))].slice(0, 6), rects: imgs.slice(0, 3).map(r), alts: [...new Set(imgs.map(i => i.alt))].slice(0, 2),
    old2d: document.querySelectorAll('.tslot img:not(.tph),.tch-poster:not(.tph)').length, sw: document.documentElement.scrollWidth, iw: innerWidth, hOverflow: document.documentElement.scrollWidth > innerWidth,
    dir: document.documentElement.dir || getComputedStyle(document.body).direction, flag: localStorage.getItem('lk.tphoto'), who: localStorage.getItem('lk.tpw') }; };
const VPS = { m375: { width: 375, height: 812 }, m320: { width: 320, height: 640 }, d1280: { width: 1280, height: 800 } };
const SHOTS = [['today', 'home'], ['lesson', 'lesson/go?demo=1'], ['day', 'day/1'], ['settings', 'settings']];
const RUNS = []; if (BEFORE) RUNS.push(['before', 'main', ['m375', 'm320', 'd1280']]);
RUNS.push(['after', 'on', ['m375', 'm320', 'd1280']], ['after', 'off', ['m375', 'd1280']], ['after', 'james', ['m375']]);
const browser = apiOffline(await chromium.launch()); const index = []; let n = 0;
for (const [rootName, arm, vps] of RUNS) for (const vp of vps) for (const scheme of ['light', 'dark']) for (const lang of ['en', 'ar']) {
  const name = `${rootName}-${arm}-${vp}-${scheme}-${lang}`, ROOT = rootName === 'before' ? BEFORE : AFTER, rec = { name, root: rootName, arm, vp, scheme, lang, pages: {} };
  const ctx = await browser.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.addInitScript(a => { try { Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true }); } catch (e) { /* không có */ } if (a === 'on' || a === 'james') localStorage.setItem('lk.tphoto', '1'); else if (a === 'off') localStorage.setItem('lk.tphoto', '0'); if (a === 'james') localStorage.setItem('lk.tpw', 'james'); }, arm);
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?hl=${lang}#/${h}`;
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core, null, { timeout: 30000 }); await page.evaluate(SEED);
    for (const [k, h] of SHOTS) {
      await page.goto(url(h), { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2800);
      if (k === 'lesson') { await page.waitForTimeout(1500); }
      rec.pages[k] = await page.evaluate(INFO); await page.screenshot({ path: path.join(OUT, `${name}-${k}.png`) });
    }
    rec.jsErrors = errs.slice(0, 3); n++; console.log('✓', name, Object.entries(rec.pages).map(([k, v]) => `${k}:${v.photos}/${v.loaded}${v.hOverflow ? ' HOV' : ''}`).join(' '));
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
const md = ['# tphoto shots', '', '| name | ' + SHOTS.map(s => s[0]).join(' | ') + ' | lỗi |', '|---|' + SHOTS.map(() => '---').join('|') + '|---|'];
for (const r of index) md.push(`| ${r.name} | ${SHOTS.map(([k]) => { const v = r.pages[k]; return v ? `${v.photos} ảnh/${v.old2d} 2D${v.hOverflow ? ' · cuộn ngang' : ''}` : '–'; }).join(' | ')} | ${r.error || (r.jsErrors || []).join(';')} |`);
fs.writeFileSync(path.join(OUT, 'index.md'), md.join('\n')); console.log(`${n} bộ ảnh`); if (!n) process.exit(1);
