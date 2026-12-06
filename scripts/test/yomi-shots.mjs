// 読解 JLPT: ảnh trước/sau màn danh sách đề (#/practice/jax, nút 読解 mới) và màn đoạn văn (#/practice/jax?lv=N2&e=1&p=dk) – Playwright Chromium trên CI (.github/workflows/yomi-shots.yml).
// TRƯỚC = web/ của commit gốc (chỉ chụp danh sách, chưa có 読解); SAU = web/ của commit hiện tại – cả hai qua python http.server, ?sandbox=1 (không tài khoản), lk.tl=ja.
// 390×844 + 1280×800 × sáng/tối. Dùng: node scripts/test/yomi-shots.mjs <base-sau> <base-trước> [out=out/yomi]   → <out>/{before,after}-{list,passage}-<rộng>-<light|dark>.png + README.md
// Đỏ khi: lỗi JS/console error ở bản SAU, danh sách SAU không có nút 読解 (p=dk), màn đoạn SAU không có chữ đoạn văn, hoặc không chụp được ảnh nào.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), BEFORE = (process.argv[3] || '').replace(/\/$/, ''), OUT = process.argv[4] || 'out/yomi';
fs.mkdirSync(OUT, { recursive: true });
const SIZES = { 390: { width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 }, 1280: { width: 1280, height: 800, deviceScaleFactor: 1 } };
const browser = apiOffline(await chromium.launch());
const report = { shots: [], errors: [], missing: [] };
async function shot(tag, base, screen, w, scheme) {
  const vp = SIZES[w], ctx = await browser.newContext({ bypassCSP: true, viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, colorScheme: scheme, locale: 'en' });
  await ctx.addInitScript(() => { try { localStorage.setItem('lk.ja', '1'); localStorage.setItem('lk.tl', 'ja'); localStorage.setItem('lk.ux1.pk', '1'); localStorage.setItem('lk.theme', 'auto'); localStorage.setItem('lk.onboarded', '1'); } catch (e) { /* riêng tư */ } });
  const page = await ctx.newPage(), name = `${tag}-${screen}-${w}-${scheme}.png`;
  if (tag === 'after') {
    page.on('pageerror', e => report.errors.push(`${name}: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) report.errors.push(`${name}: console ${m.text().slice(0, 200)}`); });
  }
  await page.goto(`${base}/app/?sandbox=1&hl=en#/practice/jax${screen === 'passage' ? '?lv=N2&e=1&p=dk' : ''}`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForSelector(screen === 'passage' ? '#lsnBub p[lang="ja"]' : '#x-N2', { timeout: 15000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector('#view > .card[role="status"]'), null, { timeout: 15000 }).catch(() => {}); // không chụp lúc đang tải
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' }).catch(() => {});
  await page.waitForTimeout(800);
  if (tag === 'after') {
    const st = await page.evaluate(() => ({ dkBtns: document.querySelectorAll('#x-N2 a[href*="p=dk"]').length, passage: [...document.querySelectorAll('#lsnBub p[lang="ja"]')].map(p => p.innerText).join('').trim().length }));
    if (screen === 'list' && !st.dkBtns) report.missing.push(`${name}: không có nút 読解 (a[href*="p=dk"]) trong #x-N2`);
    if (screen === 'passage' && st.passage < 20) report.missing.push(`${name}: không có chữ đoạn văn (#lsnBub p[lang=ja]) – ${st.passage} ký tự`);
  }
  await page.screenshot({ path: `${OUT}/${name}`, fullPage: screen === 'list' }); report.shots.push(name);
  await ctx.close();
}
for (const w of [390, 1280]) for (const scheme of ['light', 'dark']) {
  if (BEFORE) await shot('before', BEFORE, 'list', w, scheme);
  await shot('after', AFTER, 'list', w, scheme);
  await shot('after', AFTER, 'passage', w, scheme);
}
await browser.close();
fs.writeFileSync(`${OUT}/README.md`, `# 読解 JLPT – ảnh trước/sau\n\nlist = #/practice/jax (nút 読解), passage = #/practice/jax?lv=N2&e=1&p=dk (chỉ bản sau). before = commit gốc của PR.\n\n${[...report.shots].sort().map(f => `- ${f}`).join('\n')}\n`);
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(`ảnh ${report.shots.length} · lỗi JS ${report.errors.length} · thiếu ${report.missing.length}`);
for (const k of ['errors', 'missing']) report[k].slice(0, 6).forEach(e => console.log('✗', k, e));
process.exit(!report.shots.length || report.errors.length || report.missing.length ? 1 : 0);
