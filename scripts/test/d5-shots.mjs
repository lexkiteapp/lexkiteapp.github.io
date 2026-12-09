// D5 (lỗi sai quay lại đúng lúc): ảnh khối "Vì sao:" sau khi trả lời SAI một câu Mini-test biến thể (MVar.run, tương đương #/mistakes?variant=1 khi cờ ux1 tắt), cờ d5 bật (?d5=1) vs tắt (?d5=0).
// Chạy trên CI (workflow d5-shots.yml), KHÔNG chạy trên Mac. Gieo 4 lỗi từ vựng đến hạn → bật: tối đa 2 câu (1/2), tắt: 4 câu (1/4).
// Khối chỉ hiện sau khi làm sai nên kịch bản bấm phương án sai (tải lại + thử lại tới khi sai). Chạy: node scripts/test/d5-shots.mjs <web> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const ROOT = path.resolve(process.argv[2] || 'web'), OUT = process.argv[3] || 'out/d5-shots';
fs.mkdirSync(OUT, { recursive: true });
const MIST = async () => { const now = Date.now(), D = 864e5, ws = IELTS_DATA.TOPICS[0].words.filter(w => App.meanOf(w)).slice(0, 4), list = [];
  for (const w of ws) list.push({ key: 'vocab|n' + w.word, kind: 'vocab', q: `Nghĩa của “${w.word}”?`, qK: { k: 'Nghĩa của “{word}”?', v: { word: w.word } }, answer: App.meanOf(w), given: '?', ref: w.word, n: 2, at: now - 2 * D, fixed: false });
  await Core.Store.set('mistakes', list); return list.length; };
const INFO = () => { const q = s => document.querySelector(s), tip = q('#fb .mb-tip');
  return { progress: (q('.study-top .small') || {}).textContent || '', tip: tip ? tip.innerText.replace(/\s+/g, ' ').trim() : '', hasWhy: !!(tip && tip.querySelector('b')), wrong: !!q('.option.wrong'), sw: document.documentElement.scrollWidth, iw: innerWidth, hOverflow: document.documentElement.scrollWidth > innerWidth, flag: localStorage.getItem('lk.d5') }; };
const VPS = { m390: { width: 390, height: 844 }, d1280: { width: 1280, height: 800 } };
const browser = apiOffline(await chromium.launch()); const index = []; let n = 0;
for (const arm of ['on', 'off']) for (const vp of Object.keys(VPS)) for (const scheme of ['light', 'dark']) {
  const name = `${arm}-${vp}-${scheme}`, rec = { name, arm, vp, scheme };
  const ctx = await browser.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.addInitScript(a => { try { Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true }); } catch (e) { /* không có */ } localStorage.setItem('lk.d5', a === 'on' ? '1' : '0'); }, arm);
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?hl=en#/${h}`;
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core && window.IELTS_DATA, null, { timeout: 30000 }); await page.evaluate(SEED); rec.seeded = await page.evaluate(MIST);
    const dbg = async tag => { fs.writeFileSync(path.join(OUT, `${name}-${tag}.html`), (await page.content()).slice(0, 200000)); await page.screenshot({ path: path.join(OUT, `${name}-${tag}.png`) }).catch(() => {}); rec[tag] = await page.evaluate(() => ({ hash: location.hash, mvar: typeof window.MVar, d5: typeof window.D5, d5on: window.D5 && D5.on(), mist: Core.Store.get('mistakes', []).then(l => l.length), view: (document.querySelector('#view') || document.body).innerText.slice(0, 200) })).then(async r => ({ ...r, mist: await r.mist })).catch(e => String(e)); };
    for (let t = 0; t < 8 && !rec.wrong; t++) {
      // #/mistakes?variant=1 với cờ ux1 bật được trang Stitch bao (không biết ?variant) → mở thẳng MVar.run() sau khi nạp gói 'mvar'
      await page.goto(url('mistakes'), { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(800);
      await page.evaluate(async () => { await App.need('mvar'); window.__run = MVar.run(); });
      await page.waitForSelector('.option', { timeout: 20000 }).catch(async e => { await dbg('debug'); throw e; });
      if (!t) { await page.waitForTimeout(600); await page.screenshot({ path: path.join(OUT, `${name}-question.png`) }); }
      await page.locator('.option').nth(t % 4).click(); await page.waitForSelector('#fb .card', { timeout: 5000 }); await page.waitForTimeout(500);
      Object.assign(rec, await page.evaluate(INFO)); // khi bấm trúng đáp án → tải lại, câu/vị trí được xáo lại
    }
    Object.assign(rec, { jsErrors: errs.slice(0, 3) });
    await page.screenshot({ path: path.join(OUT, `${name}-wrong.png`) }); await page.screenshot({ path: path.join(OUT, `${name}-wrong-full.png`), fullPage: true });
    n++; console.log('✓', name, rec.progress, 'wrong', rec.wrong, 'why', rec.hasWhy, JSON.stringify(rec.tip));
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
const md = ['# D5 shots', '', '| name | tiến độ | sai | có "Vì sao:" | cuộn ngang | lỗi |', '|---|---|---|---|---|---|']; for (const r of index) md.push(`| ${r.name} | ${r.progress} | ${r.wrong} | ${r.hasWhy} | ${r.hOverflow} | ${r.error || (r.jsErrors || []).join(';')} |`);
md.push('', '## Chữ khối giải thích', ''); for (const r of index.filter(x => x.vp === 'm390' && x.scheme === 'light')) md.push(`- ${r.name}: ${r.tip}`);
fs.writeFileSync(path.join(OUT, 'index.md'), md.join('\n')); console.log(`${n} bộ ảnh`); if (!n) process.exit(1);
