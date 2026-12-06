// 🧭 Ảnh trước/sau màn xếp lớp khóa đích (web/js/tlpl.js) – Playwright Chromium trên CI (.github/workflows/tlpl-shots.yml).
// TRƯỚC = web/ của commit gốc (#/placement = bài tiếng Anh dù đang học es/fr/pt); SAU = web/ hiện tại (#/placement → #/practice/<tl>l). ?sandbox=1, python http.server.
// Mỗi tl (es fr pt): 390 sáng/tối + 768 sáng + 390 ar (RTL): giới thiệu → một câu → kết quả (làm đúng A1–B1, sai B2 ⇒ B1). Ảnh: <out>/{before,after}-<tl>-<rộng>-<sáng|tối>[-ar]-<bước>.png + report.json
// Đỏ khi: lỗi JS, cuộn ngang ở 390, #/placement không chuyển sang màn đích, kết quả không lưu settings.placementTl, không ra cấp, hoặc không chụp được.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), BEFORE = (process.argv[3] || '').replace(/\/$/, ''), OUT = process.argv[4] || 'out/tlpl';
fs.mkdirSync(OUT, { recursive: true });
const TLS = ['es', 'fr', 'pt'], SIZES = { 390: { width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 }, 768: { width: 768, height: 1024, deviceScaleFactor: 1 } };
const browser = apiOffline(await chromium.launch());
const report = { shots: [], errors: [], overflow: [], missing: [] };
async function run(tag, base, tl, w, scheme, lang) {
  const vp = SIZES[w], ctx = await browser.newContext({ bypassCSP: true, viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, colorScheme: scheme, locale: lang });
  await ctx.addInitScript(tl => { try { localStorage.setItem('lk.' + tl, '1'); localStorage.setItem('lk.tl', tl); localStorage.setItem('lk.ux1.pk', '1'); } catch (e) { /* riêng tư */ } }, tl);
  const page = await ctx.newPage(); if (tag === 'after') page.on('pageerror', e => report.errors.push(`${tl}-${w}-${scheme}-${lang}: ${e.message}`));
  const name = s => `${tag}-${tl}-${w}-${scheme === 'dark' ? 'toi' : 'sang'}${lang === 'en' ? '' : '-' + lang}-${s}.png`, snap = async s => { await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/${name(s)}`, fullPage: true }); report.shots.push(name(s)); };
  await page.goto(`${base}/app/?sandbox=1&hl=${lang}#/placement`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForSelector('#go', { timeout: 20000 }).catch(() => {});
  if (tag === 'after' && !/#\/practice\/..l/.test(await page.evaluate(() => location.hash))) report.missing.push(`${name('intro')}: #/placement không chuyển sang #/practice/${tl}l`);
  await snap('1-gioi-thieu');
  if (tag === 'after') {
    await page.click('#go').catch(() => {});
    for (let i = 0; i < 24; i++) { // làm đúng từ A1 đến B1, sai ở B2
      const ok = await page.waitForSelector('.pl-wrap .option', { timeout: 5000 }).then(() => true).catch(() => false); if (!ok) break;
      if (i === 2) await snap('2-cau-hoi');
      const pick = await page.evaluate(tl => { const tag = (document.querySelector('.pl-tag') || {}).textContent || '', lv = tag.split('·').pop().trim(), q = (document.querySelector('.pl-q') || {}).textContent, it = ((self.TLPL || {})[tl] || { items: [] }).items.find(x => x.q === q); if (!it) return -1; return lv === 'B2' ? (it.a + 1) % 4 : it.a; }, tl);
      if (pick < 0) { report.missing.push(`${name('q')}: không tìm thấy câu trong gói TLPL.${tl}`); break; }
      await page.click(`.pl-wrap .option[data-k="${pick}"]`).catch(() => {}); await page.waitForTimeout(550); // câu mới chặn bấm 250 ms (chống chạm đúp) → chờ qua mốc đó
    }
    await page.waitForSelector('.pl-result[data-lesson-done]', { timeout: 8000 }).catch(() => {});
    await snap('3-ket-qua');
    const st = await page.evaluate(tl => ({ saved: ((App.state.settings.placementTl || {})[tl] || {}).level || '', h: (document.querySelector('.pl-h') || {}).textContent || '', over: document.documentElement.scrollWidth - document.documentElement.clientWidth }), tl);
    if (!/^(A1|A2|B1|B2)$/.test(st.saved) || !st.h.includes(st.saved)) report.missing.push(`${name('kq')}: ${JSON.stringify(st)}`);
    if (w === 390 && st.over > 2) report.overflow.push(`${name('kq')}: +${st.over}px`);
    await page.goto(`${base}/app/?sandbox=1&hl=${lang}#/practice/${tl}d`, { waitUntil: 'networkidle' }).catch(() => {}); await page.waitForTimeout(1500);
    if (lang === 'en' && w === 390 && scheme === 'light') await snap('4-lo-trinh');
  }
  await ctx.close();
}
for (const tl of TLS) {
  for (const [w, scheme, lang] of [[390, 'light', 'en'], [390, 'dark', 'en'], [768, 'light', 'en'], [390, 'dark', 'ar']]) {
    if (BEFORE && lang === 'en') await run('before', BEFORE, tl, w, scheme, lang);
    await run('after', AFTER, tl, w, scheme, lang);
  }
}
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
const bad = report.errors.length + report.overflow.length + report.missing.length;
console.log(`${bad ? '✗' : '✓'} tlpl-shots: ${report.shots.length} ảnh · ${report.errors.length} lỗi JS · ${report.overflow.length} cuộn ngang · ${report.missing.length} thiếu`);
for (const k of ['errors', 'overflow', 'missing']) report[k].slice(0, 10).forEach(e => console.log('✗', k, e));
process.exit(bad ? 1 : 0);
