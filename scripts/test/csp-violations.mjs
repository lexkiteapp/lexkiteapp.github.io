// 🛡️ CSP thật không chặn chức năng – cổng #24. web/_headers vẫn để CSP ở chế độ Report-Only (docs/AUDIT-2026-10.md); trước khi bật enforce phải biết app có vi phạm
// chính chính sách của mình không. Test này lấy ĐÚNG chuỗi CSP (Report-Only hoặc enforce) của khối "/*" trong _headers, ÉP nó thành Content-Security-Policy thật
// khi phục vụ app, đi qua các trang chính trên Chromium, gom mọi sự kiện securitypolicyviolation (inline/eval/nguồn lạ) rồi so với scripts/test/csp-baseline.json:
//  • vi phạm MỚI không có trong baseline → đỏ (chặn chức năng khi bật enforce);
//  • baseline chỉ được GIẢM: mục đã hết vi phạm phải xóa khỏi baseline (đỏ nếu còn thừa) → chỉ-tăng chất lượng.
// Dùng: node scripts/test/csp-violations.mjs [thư-mục-dist] [--update-print]   (CI: .github/workflows/web-sweep.yml)
import fs from 'node:fs';
import path from 'node:path';
import { serveDist, defaultRoot } from './lib/static-dist.mjs';
import { noProd } from './lib/no-prod.mjs'; // CI không chạm prod (scripts/test/no-prod-hosts.mjs); route chặn mọi host ngoài localhost đăng ký SAU nên vẫn thắng
let pw; try { pw = await import('playwright'); } catch (e) { console.log('csp-violations: playwright chưa cài – bỏ qua'); process.exit(0); }
const root = path.resolve(process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || defaultRoot());
const hdr = fs.readFileSync(path.join(root, '_headers'), 'utf8');
const m = hdr.match(/^\s*Content-Security-Policy(?:-Report-Only)?:\s*(default-src[^\n]*)$/m);
if (!m) { console.log('✗ csp-violations: _headers không có CSP đầy đủ (default-src …)'); process.exit(1); }
// /app/ ở dist còn có CSP ĐANG CHẶN thật (script-src theo mã băm, scripts/build-csp.mjs appCspLines) – ép cả hai cùng lúc = đúng điều sẽ xảy ra khi CSP chung được bật enforce (nhiều chính sách = giao nhau)
const appLines = []; { let cur = ''; for (const l of hdr.split('\n')) { if (!/^\s/.test(l) && l.trim() && !l.startsWith('#')) cur = l; else if ((cur === '/app/' || cur === '/app/*') && /^\s+Content-Security-Policy:/i.test(l)) appLines.push(l.replace(/^\s+Content-Security-Policy:\s*/i, '').trim()); } }
const POLICY = [m[1].trim(), ...appLines].join(', ');
const BASE = path.join(path.dirname(new URL(import.meta.url).pathname), 'csp-baseline.json');
const baseline = new Set(fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')).allowed : []);
const srv = await serveDist(root).catch(e => { console.log('✗ csp-violations: ' + e.message); process.exit(1); });
srv.csp(POLICY);
const browser = await pw.chromium.launch().catch(e => { console.log('✗ csp-violations: không mở được Chromium (' + String(e).split('\n')[0] + ')'); return null; });
if (!browser) { srv.close(); process.exit(1); }
const ROUTES = ['home', 'vocab', 'library', 'review', 'practice', 'practice/learn', 'stats', 'settings', 'me', 'skills', 'tests', 'grammar', 'pron', 'listening', 'reading', 'write', 'phrases', 'roleplay', 'toeic', 'goal'];
const seen = new Map(); // khóa → ví dụ
for (const [lang, vp] of [['en', { width: 1280, height: 800 }], ['ar', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: vp.isMobile, hasTouch: vp.hasTouch, locale: lang }); await noProd(ctx);
  await ctx.route(u => new URL(u).hostname !== 'localhost', r => r.abort()); // CSP kiểm TRƯỚC khi mạng chạy → vi phạm vẫn được báo; không đi ra ngoài thật
  await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push({ d: e.effectiveDirective, b: e.blockedURI, s: e.sourceFile, l: e.lineNumber, x: (e.sample || '').slice(0, 60) })); });
  const page = await ctx.newPage();
  const take = async () => { for (const v of await page.evaluate(() => window.__csp.splice(0)).catch(() => [])) { const host = /^https?:/.test(v.b) ? new URL(v.b).host : v.b || 'inline'; const k = `${v.d}|${host}`; if (!seen.has(k)) seen.set(k, `${lang} ${v.s ? v.s.replace(srv.origin, '') + ':' + v.l : ''} ${v.x}`.trim()); } };
  await page.goto(`${srv.origin}/app/?sandbox=1&hl=${lang}#/welcome/setup`, { waitUntil: 'load' });
  await page.waitForTimeout(2500); const go = await page.$('#go'); if (go) { await go.click().catch(() => {}); await page.waitForTimeout(2000); } await take();
  for (const r of ROUTES) { await page.evaluate(h => { location.hash = h; }, '#/' + r); await page.waitForTimeout(600); await take(); }
  await ctx.close();
}
await browser.close(); srv.close();
const found = [...seen.keys()].sort(), fresh = found.filter(k => !baseline.has(k)), stale = [...baseline].filter(k => !seen.has(k));
for (const k of found) console.log(`${baseline.has(k) ? '·' : '✗'} ${k}   ← ${seen.get(k)}`);
if (process.argv.includes('--update-print')) console.log('allowed = ' + JSON.stringify(found));
for (const k of stale) console.log(`✗ baseline thừa (đã hết vi phạm – xóa khỏi csp-baseline.json): ${k}`);
console.log(fresh.length || stale.length ? `✗ csp-violations: ${fresh.length} vi phạm mới, ${stale.length} mục baseline thừa (CSP chung + ${appLines.length} chính sách /app/)` : `✓ csp-violations: ${found.length} vi phạm (đều trong baseline), 0 mới – CSP thật không chặn thêm chức năng`);
process.exit(fresh.length || stale.length ? 1 : 0);
