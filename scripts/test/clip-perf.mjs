// ⏱️ Bảng INP / LCP / CLS / tác vụ dài của MỌI trang có clip giáo viên ảnh (Today, bài học, Call): clip BẬT (lk.tmotion=1) so với clip TẮT (công tắc khẩn lk.tmotion=0), 390×844, sáng + tối, Emma + James, user-seed chung.
// LCP chốt SAU lần chạm đầu (spec: LCP ngừng ghi khi có tương tác) → số LCP là số người dùng thật gặp, không phải phần tử video lúc script kích hoạt. INP = max thời lượng các tương tác (2 lần chạm).
// Cổng (đỏ khi, clip BẬT so TẮT cùng ca): INP > 200 ms · LCP bật > LCP tắt + 150 ms · CLS bật > tắt + 0,01 · lỗi trang. Call không có clip (chỉ ảnh đổi biểu cảm) – vẫn đo để có bảng đủ ba trang.
// Dùng: node scripts/test/clip-perf.mjs [web] [out]
import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './ux-guard-lib.mjs';
import { seedUser } from './user-seed.mjs';
import { apiOffline } from './lib/api-offline.mjs';

const [ROOT = 'web', OUT = 'out/clip-perf'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
fs.mkdirSync(OUT, { recursive: true });
const errs = [], rows = [];
const browser = apiOffline(await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()));
const init = () => {
  window.__m = { lcp: 0, lcpEl: '', cls: 0, long: 0, inp: 0 };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; const n = e.element; window.__m.lcpEl = (n ? n.tagName + (typeof n.className === 'string' && n.className ? '.' + n.className.split(' ')[0] : '') : '?') + ' ' + (e.url || '').split('/').pop(); } }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long += e.duration; }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* */ }
};
// mỗi trang: URL, chờ gì trước khi chạm (clip đã vào cuộc), chạm vào đâu (không rời trang)
const PAGES = {
  today: { url: 'https://lk.test/app/?sandbox=1&ux1=1&ret=1&hl=en#/home', wait: async p => { await p.waitForFunction(() => !!document.querySelector('video.tph-today'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(2500); },
    tap: p => p.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(x => x.offsetParent && /^\s*(continue|resume)\s*$/i.test(x.innerText || '')); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }) },
  lesson: { url: 'https://lk.test/app/?sandbox=1&ux1=1&ret=1&hl=en#/lesson/go', wait: async p => { await p.waitForFunction(() => !!document.querySelector('#lsn video.tph-vid'), null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(3000); },
    tap: p => p.evaluate(() => { const b = [...document.querySelectorAll('#lsn button, #lsn [role=button], #lsn a')].find(x => x.offsetParent && /(^|\s)(hint|skip)\s*$/i.test(x.innerText || '')); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }) },
  call: { url: 'https://lk.test/app/?sandbox=1&ux1=1&ret=1&hl=en#/call', wait: p => p.waitForTimeout(5000),
    tap: p => p.evaluate(() => { const b = [...document.querySelectorAll('.card p, .card b, .page-head *')].find(x => x.offsetParent && (x.innerText || '').trim()); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }) },
};
for (const [pg, P] of Object.entries(PAGES)) for (const who of ['emma', 'james']) for (const scheme of ['light', 'dark']) {
  const res = { tag: `${pg}-${who}-${scheme}`, pg };
  for (const mode of ['off', 'on']) {
    const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, serviceWorkers: 'block' });
    await seedUser(ctx, { who, helloDay: '', extra: mode === 'off' ? { 'lk.tmotion': '0' } : {} }); await ctx.addInitScript(init); await serve(ctx, ROOT);
    const page = await ctx.newPage(), mp4 = {};
    page.on('pageerror', e => errs.push(`${res.tag}/${mode}: ${e.message}`));
    page.on('response', async r => { try { if (/\/cpack\/teacher\/motion\/.*\.mp4/.test(r.url())) mp4[r.url().split('/').pop()] = (await r.body()).length; } catch (e) { /* */ } });
    await page.goto(P.url, { waitUntil: 'load' }).catch(e => errs.push(`${res.tag}/${mode}: ${e.message}`));
    await P.wait(page);
    const clip = await page.evaluate(() => { const v = document.querySelector('video.tph-today, #lsn video.tph-vid'); return !!(v && !v.paused); });
    const pt = await P.tap(page); let tapped = false;
    for (let i = 0; i < 2; i++) { if (pt) { await page.touchscreen.tap(pt[0], pt[1]).catch(() => {}); tapped = true; } await page.waitForTimeout(700); }
    const m = await page.evaluate(() => ({ ...window.__m }));
    res[mode] = { clip, tapped, lcp: Math.round(m.lcp), lcpEl: m.lcpEl, inp: Math.round(m.inp), cls: +m.cls.toFixed(4), long: Math.round(m.long), mp4 };
    await ctx.close();
  }
  if (!res.off.tapped) errs.push(`${res.tag}: không có nút để chạm (đo INP/LCP)`);
  if (res.on.inp > 200) errs.push(`${res.tag}: INP ${res.on.inp} ms > 200 (clip bật)`);
  if (res.on.lcp > res.off.lcp + 150) errs.push(`${res.tag}: LCP bật ${res.on.lcp} ms > tắt ${res.off.lcp} ms + 150`);
  if (res.on.cls > res.off.cls + 0.01) errs.push(`${res.tag}: CLS bật ${res.on.cls} > tắt ${res.off.cls} + 0,01`);
  rows.push(res);
}
await browser.close();
fs.writeFileSync(`${OUT}/metrics.json`, JSON.stringify({ errs, rows }, null, 1));
const f = r => `${r.inp} ms / ${r.lcp} ms / ${r.cls} / ${r.long} ms`;
fs.writeFileSync(`${OUT}/report.md`, `# INP / LCP / CLS / tác vụ dài – clip BẬT vs TẮT (390×844)\n\nLCP chốt sau lần chạm đầu. Ô = INP / LCP / CLS / tác vụ dài.\n\n| trang | người | nền | clip TẮT | clip BẬT | clip phát | phần tử LCP (bật) | mp4 tải |\n|---|---|---|---|---|---|---|---|\n${rows.map(r => `| ${r.pg} | ${r.tag.split('-')[1]} | ${r.tag.split('-')[2]} | ${f(r.off)} | ${f(r.on)} | ${r.on.clip} | ${r.on.lcpEl} | ${Object.entries(r.on.mp4).map(([n, b]) => n.replace(/\.mp4$/, '') + ' ' + Math.round(b / 1024) + 'KB').join(', ') || '–'} |`).join('\n')}\n\n${errs.length ? 'Lỗi:\n' + errs.map(e => '- ' + e).join('\n') : 'Không lỗi.'}\n`);
console.log(fs.readFileSync(`${OUT}/report.md`, 'utf8'));
if (errs.length) { console.error(`✗ clip-perf: ${errs.length} lỗi`); process.exit(1); }
console.log('✓ clip-perf OK');
