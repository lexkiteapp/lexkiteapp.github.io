// D4 (ôn bằng trò chơi): ảnh TRƯỚC/SAU – thẻ "Ôn 3 phút bằng trò chơi" trên Hôm nay + một ván Ghép thẻ (?src=due). Chạy trên CI (workflow d4-shots.yml), KHÔNG chạy trên Mac.
// Cần ≥ 6 thẻ đến hạn (gieo 14 thẻ quá hạn). Không dùng ?sandbox (D4 tắt trong sandbox/webdriver) → ghi đè navigator.webdriver=false.
// Chạy: node scripts/test/d4-shots.mjs <web-sau> <web-trước> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = path.resolve(process.argv[2] || 'web'), BEFORE = process.argv[3] ? path.resolve(process.argv[3]) : '', OUT = process.argv[4] || 'out/d4-shots';
fs.mkdirSync(OUT, { recursive: true });
const DUE = async () => { const D = 864e5, now = Date.now();
  for (const [i, w] of IELTS_DATA.TOPICS[0].words.slice(0, 14).entries()) { await App.addWord(w, null, { silent: true }); const c = App.state.cards[w.word.toLowerCase()];
    if (c) c.srs = Object.assign(c.srs || {}, { reps: 2 + i % 3, interval: 3, last: now - 4 * D, due: now - (1 + i % 3) * D, S: 3, D: 5 }); }
  await Core.Store.set('cards', App.state.cards).catch(() => {}); };
const INFO = () => { const q = s => document.querySelector(s), c = q('[data-d4]'), r = e => { const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), h: Math.round(b.height) }; };
  return { card: !!c, cardText: c ? c.innerText.replace(/\s+/g, ' ').trim() : '', cardRect: c ? r(c) : null, tiles: document.querySelectorAll('.match-grid .tile').length, sw: document.documentElement.scrollWidth, iw: innerWidth, hOverflow: document.documentElement.scrollWidth > innerWidth,
    dir: document.documentElement.dir || getComputedStyle(document.body).direction, flag: localStorage.getItem('lk.d4') }; };
const VPS = { m375: { width: 375, height: 812 }, m320: { width: 320, height: 640 }, d1280: { width: 1280, height: 800 } };
const RUNS = []; if (BEFORE) RUNS.push(['before', 'main', ['m375', 'm320', 'd1280']]);
RUNS.push(['after', 'on', ['m375', 'm320', 'd1280']], ['after', 'off', ['m375', 'd1280']]);
const browser = apiOffline(await chromium.launch()); const index = []; let n = 0;
for (const [rootName, arm, vps] of RUNS) for (const vp of vps) for (const scheme of ['light', 'dark']) for (const lang of ['en', 'ar']) {
  const name = `${rootName}-${arm}-${vp}-${scheme}-${lang}`, ROOT = rootName === 'before' ? BEFORE : AFTER, rec = { name, root: rootName, arm, vp, scheme, lang };
  const ctx = await browser.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.addInitScript(a => { try { Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true }); } catch (e) { /* không có */ } if (a === 'on') localStorage.setItem('lk.d4', '1'); else if (a === 'off') localStorage.setItem('lk.d4', '0'); }, arm);
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?hl=${lang}#/${h}`;
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core && window.IELTS_DATA, null, { timeout: 30000 }); await page.evaluate(SEED); await page.evaluate(DUE);
    await page.goto(url('home'), { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('.v2s-today,.v2s-today-desk', { timeout: 20000 }).catch(() => {}); await page.waitForSelector('[data-d4]', { timeout: 6000 }).catch(() => {}); await page.waitForTimeout(1200);
    Object.assign(rec, await page.evaluate(INFO), { jsErrors: errs.slice(0, 3) });
    await page.screenshot({ path: path.join(OUT, `${name}-today.png`) }); await page.screenshot({ path: path.join(OUT, `${name}-today-full.png`), fullPage: true });
    // ván Ghép thẻ: sau = từ thẻ đến hạn (?src=due); trước (main) = cùng đường dẫn (main không biết src=due)
    await page.evaluate(() => { location.hash = '#/practice/match?src=due&d4=1'; }); await page.waitForTimeout(2500);
    Object.assign(rec, { round: await page.evaluate(() => ({ tiles: document.querySelectorAll('.match-grid .tile').length, hash: location.hash })) });
    await page.screenshot({ path: path.join(OUT, `${name}-match.png`) });
    n++; console.log('✓', name, 'card', rec.card, 'tiles', rec.round.tiles, 'hov', rec.hOverflow);
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
const md = ['# D4 shots', '', '| name | thẻ D4 | ô ghép | cuộn ngang | lỗi |', '|---|---|---|---|---|']; for (const r of index) md.push(`| ${r.name} | ${r.card} | ${r.round && r.round.tiles} | ${r.hOverflow} | ${r.error || (r.jsErrors || []).join(';')} |`);
md.push('', '## Chữ thẻ (m375 sáng)', ''); for (const r of index.filter(x => x.card && x.vp === 'm375' && x.scheme === 'light')) md.push(`- ${r.name}: ${r.cardText}`);
fs.writeFileSync(path.join(OUT, 'index.md'), md.join('\n')); console.log(`${n} bộ ảnh`); if (!n) process.exit(1);
