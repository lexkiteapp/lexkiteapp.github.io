// D2 (kết bài có lý do quay lại): ảnh TRƯỚC/SAU màn "Hoàn thành bài học" – chạy trên CI (workflow d2-shots.yml), KHÔNG chạy trên Mac.
// Dùng lại bộ lái bài thử của lesson-complete-geometry.mjs. Bài thử (demo) KHÔNG phát 'lexkite:lesson-done' (ui.js: !L.demo) → ảnh "sau" dùng
// KÍCH HOẠT TỔNG HỢP: phát sự kiện bằng tay khi .lsn-end đã dựng (đánh dấu synthetic=true trong chỉ mục). Phần còn lại là mã thật (remind.js → cpack/d2).
// Chạy: node scripts/test/d2-shots.mjs <web-sau> <web-trước> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = path.resolve(process.argv[2] || 'web'), BEFORE = process.argv[3] ? path.resolve(process.argv[3]) : '', OUT = process.argv[4] || 'out/d2-shots';
fs.mkdirSync(OUT, { recursive: true });

const PLAY = async wrongEvery => {
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)], w = ms => new Promise(r => setTimeout(r, ms)), nz = s => String(s || '').trim().toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, '');
  let c = 0;
  for (let n = 0; n < 220 && !q('.lsn-end'); n++) {
    const it = App._lsn && App._lsn.sess && App._lsn.sess.cur;
    if (!it) { if (App._lsn && App._lsn.sess && App._lsn.sess.done && q('#lsnNext')) q('#lsnNext').click(); await w(300); continue; }
    if (q('#lsnGo')) { q('#lsnGo').click(); await w(300); continue; }
    if (q('#lsnNext') && q('#lsnFoot') && !q('#lsnFoot').hidden) { q('#lsnNext').click(); await w(250); continue; }
    const wrong = wrongEvery && (c++ % wrongEvery === 1);
    if (q('.lsn-opts .lsn-opt')) { const os = qa('.lsn-opts .lsn-opt'), o = wrong ? os.find(b => b.dataset.o !== String(it.answer)) : os.find(b => b.dataset.o === String(it.answer)); (o || os[0]).click(); }
    else if (q('#lsnBank')) { const used = new Set(), ws = String(it.answer).split(/\s+/); if (wrong) ws.reverse(); for (const x of ws) { const b = qa('#lsnBank .lsn-tile').find(t => !used.has(t) && nz(t.textContent) === nz(x)); if (b) { used.add(b); b.click(); await w(40); } } }
    else if (q('#lsnIn')) { q('#lsnIn').value = wrong ? 'zzz' : it.answer; q('#lsnIn').dispatchEvent(new Event('input', { bubbles: true })); }
    else if (q('.lsn-match')) { for (const a of qa('.lsn-match [data-s="w"]')) { a.click(); const b = q(`.lsn-match [data-s="m"][data-m="${a.dataset.m}"]`); if (b) b.click(); await w(60); } }
    else if (q('#lsnNoS')) { q('#lsnNoS').click(); await w(300); continue; }
    await w(150); if (q('#lsnCheck') && !q('#lsnCheck').disabled) q('#lsnCheck').click(); await w(200);
  }
  return !!q('.lsn-end');
};

const INFO = () => {
  const q = s => document.querySelector(s), d2 = q('.lsn-d2'), cta = q('.lsn-cta'), r = e => { const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right), h: Math.round(b.height) }; };
  const wide = [...document.querySelectorAll('.v2-lesson-complete *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > innerWidth + 1 || b.left < -1); }).length;
  return { d2: !!d2, d2Text: d2 ? d2.innerText.replace(/\s+/g, ' ').trim() : '', ask: !!q('#d2Y'), d2Rect: d2 ? r(d2) : null, cta: cta ? r(cta) : null,
    ctaInViewport: cta ? (r(cta).b <= innerHeight + 1 && r(cta).t >= 0) : null, ih: innerHeight, iw: innerWidth, sw: document.documentElement.scrollWidth, hOverflow: document.documentElement.scrollWidth > innerWidth, offscreenEls: wide,
    dir: document.documentElement.dir || getComputedStyle(document.body).direction, perm: typeof Notification !== 'undefined' ? Notification.permission : 'n/a', d2flag: localStorage.getItem('lk.d2') };
};

const VPS = { m375: { width: 375, height: 812 }, m320: { width: 320, height: 640 }, d1280: { width: 1280, height: 800 } };
const SCHEMES = ['light', 'dark'];
// [root, arm, perm, viewports, langs]
const RUNS = [];
if (BEFORE) RUNS.push(['before', 'main', 'default', ['m375', 'm320', 'd1280'], ['en', 'ar']]);
RUNS.push(['after', 'on', 'default', ['m375', 'm320', 'd1280'], ['en', 'ar']], ['after', 'off', 'default', ['m375', 'd1280'], ['en', 'ar']], ['after', 'on-denied', 'denied', ['m375', 'd1280'], ['en', 'ar']]);

const browser = apiOffline(await chromium.launch()); const index = []; let n = 0;
for (const [rootName, arm, perm, vps, langs] of RUNS) for (const vp of vps) for (const scheme of SCHEMES) for (const lang of langs) {
  const name = `${rootName}-${arm}-${vp}-${scheme}-${lang}`, ROOT = rootName === 'before' ? BEFORE : AFTER, rec = { name, root: rootName, arm, vp, scheme, lang, perm, synthetic: rootName === 'after' && arm !== 'off' };
  const ctx = await browser.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.addInitScript(([p, a]) => { try { Object.defineProperty(Notification, 'permission', { get: () => p, configurable: true }); } catch (e) { /* không có */ }
      if (a === 'on' || a === 'on-denied') { localStorage.setItem('lk.d2', '1'); localStorage.setItem('lk.e2e', '1'); /* ASKOFF (remind.js) tắt xin quyền trong sandbox/webdriver trừ khi lk.e2e=1 */ } else if (a === 'off') localStorage.setItem('lk.d2', '0'); }, [perm, arm]);
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?sandbox=1&hl=${lang}#/${h}`;
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core, null, { timeout: 30000 }); await page.evaluate(SEED);
    await page.goto(url('lesson/go?demo=1'), { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => App._lsn && App._lsn.sess && App._lsn.sess.cur, null, { timeout: 30000 }).catch(() => {});
    await page.mouse.click(2, 2);
    const done = await page.evaluate(PLAY, 0); rec.reached = done;
    if (!done) { await page.screenshot({ path: path.join(OUT, `fail-${name}.png`) }); rec.error = 'không tới màn kết'; index.push(rec); await ctx.close(); continue; }
    await page.waitForSelector('#lsnTch img', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(1800);
    if (rec.synthetic) { await page.evaluate(() => dispatchEvent(new CustomEvent('lexkite:lesson-done', { detail: { acc: 100 } }))); await page.waitForSelector('.lsn-d2', { timeout: 10000 }).catch(() => {}); await page.waitForSelector('#d2Y', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500); }
    await page.evaluate(() => window.scrollTo(0, 0));
    Object.assign(rec, await page.evaluate(INFO), { jsErrors: errs.slice(0, 3) });
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    await page.screenshot({ path: path.join(OUT, `${name}-full.png`), fullPage: true });
    n++; console.log('✓', name, rec.d2 ? 'd2' : '-', rec.ask ? 'ask' : '-', 'cta', rec.ctaInViewport, 'hov', rec.hOverflow);
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
const md = ['# D2 shots', '', 'synthetic = true: bài thử (demo) không phát lexkite:lesson-done → sự kiện được phát tay khi .lsn-end đã dựng (phần còn lại là mã thật).', '', '| name | synthetic | .lsn-d2 | ask | CTA trong viewport | cuộn ngang | perm | lỗi |', '|---|---|---|---|---|---|---|---|'];
for (const r of index) md.push(`| ${r.name} | ${r.synthetic} | ${r.d2} | ${r.ask} | ${r.ctaInViewport} | ${r.hOverflow} (off-screen ${r.offscreenEls}) | ${r.perm} | ${r.error || (r.jsErrors || []).join(';')} |`);
md.push('', '## Chữ khối D2 (mẫu)', ''); for (const r of index.filter(x => x.d2 && x.vp === 'm375' && x.scheme === 'light')) md.push(`- ${r.name}: ${r.d2Text}`);
fs.writeFileSync(path.join(OUT, 'index.md'), md.join('\n'));
console.log(`${n} ảnh`); if (!n) process.exit(1);
