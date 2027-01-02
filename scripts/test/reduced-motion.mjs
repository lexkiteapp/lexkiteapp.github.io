// 🌀 Giảm chuyển động trên Chromium thật – cổng #24: người bật "reduce motion" không bị hoạt ảnh lặp vô hạn / chuyển cảnh dài.
// Với prefers-reduced-motion: reduce × các trang chính: mọi hoạt ảnh CSS đang chạy phải hữu hạn (không lặp vô hạn) và ≤ 0,05 s; vi phạm so với reduced-motion-baseline.json
// (chỉ-giảm: mục mới = đỏ; mục cũ đã hết = đỏ để xóa khỏi baseline). --update-print in danh sách hiện có.
// Dùng: node scripts/test/reduced-motion.mjs [thư-mục-dist]   (CI: .github/workflows/web-sweep.yml)
import { readFileSync } from 'node:fs';
import { serveDist, defaultRoot } from './lib/static-dist.mjs';
import { noProd } from './lib/no-prod.mjs'; // CI không chạm prod (scripts/test/no-prod-hosts.mjs)
const args = process.argv.slice(2), update = args.includes('--update-print'), root = args.find(a => !a.startsWith('--'));
let pw; try { pw = await import('playwright'); } catch (e) { console.log('reduced-motion: playwright chưa cài – bỏ qua'); process.exit(0); }
const srv = await serveDist(root || defaultRoot()).catch(e => { console.log('✗ reduced-motion: ' + e.message); process.exit(1); });
const browser = await pw.chromium.launch().catch(e => { console.log('✗ reduced-motion: không mở được Chromium (' + String(e).split('\n')[0] + ')'); return null; });
if (!browser) { srv.close(); process.exit(1); }
const ROUTES = ['home', 'vocab', 'library', 'review', 'practice', 'stats', 'settings', 'me', 'skills', 'tests', 'grammar', 'pron'];
const base = JSON.parse(readFileSync(new URL('./reduced-motion-baseline.json', import.meta.url), 'utf8')), allowed = new Set(base.allowed || []);
const found = new Set(), fails = []; let n = 0;
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }); await noProd(ctx);
await ctx.route(u => new URL(u).hostname !== 'localhost', r => r.abort());
const page = await ctx.newPage();
await page.goto(`${srv.origin}/app/?sandbox=1#/welcome/setup`, { waitUntil: 'load' });
await page.waitForTimeout(2500); const go = await page.$('#go'); if (go) { await go.click().catch(() => {}); await page.waitForTimeout(2000); }
n++; if (!(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))) fails.push('trình duyệt không bật prefers-reduced-motion: reduce');
for (const r of ROUTES) {
  await page.evaluate(h => { location.hash = h; }, '#/' + r); await page.waitForTimeout(900);
  const bad = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').map(a => {
    const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null, el = a.effect && a.effect.target;
    if (!t || !el) return null;
    const infinite = t.iterations === Infinity, long = t.duration > 50 && !infinite;
    if (!infinite && !long) return null;
    const sel = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
    return `${a.animationName || a.transitionProperty || 'anim'} @ ${sel}${infinite ? ' (lặp vô hạn)' : ' (' + Math.round(t.duration) + 'ms)'}`;
  }).filter(Boolean));
  n++; for (const b of bad) found.add(b);
}
await ctx.close(); await browser.close(); srv.close();
if (update) { console.log(JSON.stringify([...found].sort(), null, 2)); process.exit(0); }
for (const f of found) if (!allowed.has(f)) fails.push(`hoạt ảnh vẫn chạy khi reduce-motion: ${f}`);
for (const a of allowed) if (!found.has(a)) fails.push(`baseline cũ đã hết (xóa khỏi reduced-motion-baseline.json): ${a}`);
for (const f of fails) console.log('✗ ' + f);
console.log(fails.length ? `✗ reduced-motion: ${fails.length} lỗi` : `✓ reduced-motion: ${n} kiểm tra, ${found.size} hoạt ảnh còn lại (đều trong baseline)`);
process.exit(fails.length ? 1 : 0);
