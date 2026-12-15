// 🎤 Clip giáo viên ảnh trên thẻ Nói (#/say/<loạt>/<thẻ>, web/js/say.js → TeacherHello.speak): ảnh trước/giữa/sau + đo viền, INP, LCP, CLS.
// Nền thẻ Nói = nền thẻ Hôm nay (#FFFFFF / #162528) → dùng lại clip `-thumbs-today-`. Cổng (đỏ): clip không phát · viền clip ↔ thẻ > 2/kênh (so điểm trong/ngoài khung trong CÙNG ảnh chụp, mép trái + mép trên)
// · mp4 > 230 KB · INP > 200 ms · LCP sau > LCP trước + 150 · CLS tăng > 0,01 · lỗi trang. Dùng: node scripts/test/speak-card-shots.mjs [web] [out]
import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './ux-guard-lib.mjs';
import { seedUser } from './user-seed.mjs';
import { apiOffline } from './lib/api-offline.mjs';

const [ROOT = 'web', OUT = 'out/speak-card'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
fs.mkdirSync(OUT, { recursive: true });
const day = new Date().toISOString().slice(0, 10), errs = [], rows = [];
const browser = apiOffline(await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()));
const probe = () => {
  window.__m = { lcp: 0, cls: 0, inp: 0 };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = Math.max(window.__m.lcp, e.startTime); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { /* */ }
};
const open = async (page, force) => {
  await page.goto('https://lk.test/app/?sandbox=1&ux1=1&ret=1&hl=en' + (force ? '&thello=thumbs' : '') + '#/say', { waitUntil: 'load' }).catch(e => errs.push(`goto: ${e.message}`));
  await page.waitForSelector('a[href^="#/say/"]', { timeout: 9000 }).catch(() => {});
  await page.evaluate(() => { const a = document.querySelector('a[href^="#/say/"]'); if (a) location.hash = a.getAttribute('href'); });
  await page.waitForSelector('#sCard', { timeout: 9000 }).catch(() => errs.push('không vào được thẻ Nói'));
};
const tapIdle = page => page.touchscreen.tap(2, 400).catch(() => {});   // chạm vùng trống (lề trái): lần tương tác ĐẦU → clip mới phát, LCP đã chốt
const tapFlip = async page => { const pt = await page.evaluate(() => { const b = document.querySelector('#sFlip'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (!pt) return false; for (let i = 0; i < 2; i++) { await page.touchscreen.tap(pt[0], pt[1]).catch(() => {}); await page.waitForTimeout(700); } return true; };
for (const who of ['emma', 'james']) for (const scheme of ['light', 'dark']) {
  const tag = `${who}-${scheme}`, res = { tag };
  for (const phase of ['truoc', 'sau']) {
    const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, serviceWorkers: 'block' });
    await seedUser(ctx, { who, helloDay: day, extra: phase === 'truoc' ? { 'lk.thello.sp': day } : {} }); await ctx.addInitScript(probe); await serve(ctx, ROOT);
    const page = await ctx.newPage(), mp4 = {};
    page.on('pageerror', e => errs.push(`${tag}/${phase}: ${e.message}`));
    page.on('response', async r => { try { if (/\/cpack\/teacher\/motion\/.*\.mp4/.test(r.url())) mp4[r.url().split('/').pop()] = (await r.body()).length; } catch (e) { /* */ } });
    await open(page, phase === 'sau');
    if (phase === 'truoc') { await page.waitForTimeout(3000); await page.screenshot({ path: `${OUT}/${tag}-truoc.png` }); await tapIdle(page); await tapFlip(page); const m = await page.evaluate(() => window.__m); res.truoc = { lcp: Math.round(m.lcp), cls: +m.cls.toFixed(4), mp4: Object.keys(mp4).length }; if (res.truoc.mp4) errs.push(`${tag}: đã phát hôm nay mà vẫn tải clip`); }
    else {
      await page.waitForTimeout(2500); await tapIdle(page);
      let playing = false; for (let i = 0; i < 40 && !playing; i++) { playing = await page.evaluate(() => { const v = document.querySelector('#sCard video.tph-today'); return !!(v && !v.paused && v.currentTime > 0.05); }); if (!playing) await page.waitForTimeout(250); }
      res.sau = { played: playing, shown: await page.evaluate(() => (document.querySelector('#sCard img.tph') || {}).className && /tph-j/.test(document.querySelector('#sCard img.tph').className) ? 'james' : 'emma') }; // người HIỆN trên thẻ (vai ama/carlos hoán theo lựa chọn lk.tpw, photo.js person) – không nhất thiết = who
      if (!playing) errs.push(`${tag}: clip không phát`);
      else {
        await page.waitForFunction(() => { const v = document.querySelector('#sCard video.tph-today'); return !v || v.currentTime >= Math.min(1.7, (v.duration || 3) * 0.5); }, null, { timeout: 8000 }).catch(() => {});
        await page.evaluate(() => document.querySelector('#sCard video.tph-today').pause());
        await page.screenshot({ path: `${OUT}/${tag}-giua.png` });
        const g = await page.evaluate(() => { const r = document.querySelector('#sCard video.tph-today').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
        const png = (await page.screenshot()).toString('base64');
        res.sau.edge = await page.evaluate(async ([d, g]) => {
          const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
          const P = (px, py) => Array.from(x.getImageData(Math.round(px * 2), Math.round(py * 2), 1, 1).data.slice(0, 3)), D = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
          let left = 0, top = 0; const det = [];
          if (g.x > 8) for (const f of [.15, .3, .45, .6]) { const a = P(g.x + 3, g.y + g.h * f), b = P(g.x - 4, g.y + g.h * f); left = Math.max(left, D(a, b)); det.push(['L', f, a, b]); }
          for (const f of [.3, .5, .7]) { const a = P(g.x + g.w * f, g.y + 3), b = P(g.x + g.w * f, g.y - 4); top = Math.max(top, D(a, b)); det.push(['T', f, a, b]); }
          return { left, top, det };
        }, [png, g]);
        if (res.sau.edge.left > 2 || res.sau.edge.top > 2) errs.push(`${tag}: viền clip ↔ thẻ lệch trái ${res.sau.edge.left} / trên ${res.sau.edge.top} (> 2) ${JSON.stringify(res.sau.edge.det)}`);
        await page.evaluate(() => document.querySelector('#sCard video.tph-today') && document.querySelector('#sCard video.tph-today').play().catch(() => {}));
        await page.waitForFunction(() => !document.querySelector('#sCard video.tph-today'), null, { timeout: 12000 }).catch(() => errs.push(`${tag}: clip không kết thúc/gỡ`));
        await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/${tag}-sau.png` });
        res.sau.marked = await page.evaluate(d => localStorage.getItem('lk.thello.sp') === d, day);
        if (!await tapFlip(page)) errs.push(`${tag}: không chạm được nút lật (đo INP)`);
        const m = await page.evaluate(() => window.__m); Object.assign(res.sau, { inp: Math.round(m.inp), lcp: Math.round(m.lcp), cls: +m.cls.toFixed(4), mp4 });
        if (m.inp > 200) errs.push(`${tag}: INP ${Math.round(m.inp)} ms > 200`);
        for (const [n, b] of Object.entries(mp4)) if (b > 230e3) errs.push(`${tag}: ${n} ${b} B > 230 KB`);
      }
    }
    await ctx.close();
  }
  if (res.sau && res.truoc && res.sau.lcp > res.truoc.lcp + 150) errs.push(`${tag}: LCP sau ${res.sau.lcp} ms > trước ${res.truoc.lcp} + 150`);
  if (res.sau && res.truoc && res.sau.cls > res.truoc.cls + 0.01) errs.push(`${tag}: CLS tăng (${res.truoc.cls} → ${res.sau.cls})`);
  rows.push(res);
}
await browser.close();
fs.writeFileSync(`${OUT}/metrics.json`, JSON.stringify({ errs, rows }, null, 1));
const line = r => `| ${r.tag} (hiện ${r.sau && r.sau.shown}) | ${r.sau && r.sau.played} | ${r.sau && r.sau.edge ? r.sau.edge.left + ' / ' + r.sau.edge.top : '–'} | ${r.sau && r.sau.inp} ms | ${r.truoc && r.truoc.lcp}→${r.sau && r.sau.lcp} ms | ${r.truoc && r.truoc.cls}→${r.sau && r.sau.cls} | ${r.sau && r.sau.mp4 ? Object.entries(r.sau.mp4).map(([n, b]) => n + ':' + b).join(' ') : '–'} |`;
fs.writeFileSync(`${OUT}/report.md`, `# Clip trên thẻ Nói (390×844)\n\n| ca | phát | viền trái / trên (max Δ) | INP | LCP trước→sau | CLS trước→sau | byte clip |\n|---|---|---|---|---|---|---|\n${rows.map(line).join('\n')}\n\n${errs.length ? 'Lỗi:\n' + errs.map(e => '- ' + e).join('\n') : 'Không lỗi.'}\n`);
console.log(fs.readFileSync(`${OUT}/report.md`, 'utf8'));
if (errs.length) { console.error(`✗ speak-card-shots: ${errs.length} lỗi`); process.exit(1); }
console.log('✓ speak-card-shots OK');
