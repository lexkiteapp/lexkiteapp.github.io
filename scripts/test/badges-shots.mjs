// 🏅 Ảnh trước/sau huy hiệu SVG (PR 2: handsfree xong, rtype xong dạng, confidence nói tự tin, grammar đúng cấu trúc, league thăng hạng) – Playwright Chromium (.github/workflows/badges-shots.yml).
// Hermetic: mở app ?sandbox=1, dựng khung HTML y hệt mã nguồn từng màn (cùng class/markup), TRƯỚC = emoji/Kit cũ, SAU = sau LKBadge.hydrate (đúng đường nạp lười App.need('badges')). Không đụng cổng/số liệu.
// Dùng: node scripts/test/badges-shots.mjs <base=http://localhost:8080> [out=out/badges] → <out>/{before,after}-m375-<sáng|tối>-<en|ar>-<màn>.png + report.json
import fs from 'node:fs';
import { chromium } from 'playwright';
const BASE = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), OUT = process.argv[3] || 'out/badges';
fs.mkdirSync(OUT, { recursive: true });
const KIT = (n, s) => `(window.Kit ? Kit.svg('${n}', ${s}, true) : '🎉')`;
const FX = {
  handsfree: `<div class="card" style="text-align:center"><div class="hf-word" aria-hidden="true" data-lkbd="review_complete" data-s="72">🎉</div><h2>Great!</h2><div class="small muted">10/10</div></div>`,
  rtype: `<div class="card celebrate empty"><div class="em" data-lkbd="perfect_lesson" data-s="72" aria-hidden="true">🎉</div><h2>All done</h2><div class="row center"><a class="btn primary" href="#/rtype">Pick another</a></div></div>`,
  confidence: () => `<div class="card"><div class="cf-hero"><span data-lkbd="speaking_success" data-s="72" aria-hidden="true">\${${KIT('win', 72)}}</span><div class="grow"><h2 style="margin:0">You finished this lesson!</h2><p class="muted" style="margin:.2rem 0">Every time you speak you get more confident.</p></div></div></div>`,
  grammar: () => `<div class="card"><div class="feedback ok" style="position:static;margin-top:.6rem;display:flex;gap:.8rem;align-items:center"><span data-lkbd="correct_answer" data-s="56" aria-hidden="true">\${${KIT('cheer', 56)}}</span><div><b>Nice! You used the structure correctly.</b> +15 XP</div></div></div>`,
  league: `<div class="card league-result-banner banner-up"><div style="font-size:1.15rem;font-weight:800;color:var(--good-text);display:flex;align-items:center;gap:.5rem"><span data-lkbd="new_badge" data-s="40" aria-hidden="true">🎉</span> Congratulations! You moved up!</div><div class="small" style="margin-top:.2rem">Last week you ranked #3/30 with 420 XP.</div></div>`,
};
const browser = await chromium.launch(), report = { shots: [], errors: [], missing: [] };
for (const lang of ['en', 'ar']) for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, colorScheme: theme });
  const page = await ctx.newPage(); page.on('pageerror', e => report.errors.push(`${lang}-${theme}: ${e.message}`));
  await page.goto(`${BASE}/app/?sandbox=1&hl=${lang}#/home`, { waitUntil: 'networkidle' }).catch(() => {}); await page.waitForTimeout(2000);
  await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
  for (const [k, v] of Object.entries(FX)) {
    const html = typeof v === 'function' ? v() : v, tag = `m375-${theme === 'light' ? 'sang' : 'toi'}-${lang}-${k}`;
    await page.evaluate(h => { document.getElementById('bdFx')?.remove(); const d = document.createElement('div'); d.id = 'bdFx'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--bg,#fff);display:flex;align-items:center;justify-content:center;padding:16px'; d.innerHTML = '<div style="width:100%;max-width:343px">' + (0, eval)('`' + h + '`') + '</div>'; document.body.appendChild(d); }, html);
    await page.waitForTimeout(300); await page.screenshot({ path: `${OUT}/before-${tag}.png` }); report.shots.push(`before-${tag}`);
    const ok = await page.evaluate(async () => { await App.need('badges'); LKBadge.hydrate(document.getElementById('bdFx')); return !!document.querySelector('#bdFx svg.lkbd'); }).catch(() => false);
    if (!ok) report.missing.push(tag);
    await page.waitForTimeout(1600); await page.screenshot({ path: `${OUT}/after-${tag}.png` }); report.shots.push(`after-${tag}`);
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log(`ảnh ${report.shots.length} · lỗi JS ${report.errors.length} · thiếu huy hiệu ${report.missing.length}`);
report.errors.slice(0, 5).forEach(e => console.log('✗', e)); report.missing.forEach(e => console.log('✗ thiếu', e));
process.exit(!report.shots.length || report.errors.length || report.missing.length ? 1 : 0);
