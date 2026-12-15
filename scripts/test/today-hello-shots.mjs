// 👋 Ảnh chụp + số đo clip chào giáo viên ảnh trên thẻ Hôm nay (web/js/teacher-hello.js, docs/CHARACTERS.md §Clip chào trên thẻ Hôm nay).
// Chạy hermetic (phục vụ web/ không mạng, ux-guard-lib) ở 390×844, sáng + tối, cho Emma và James: TRƯỚC (đã chào hôm nay → ảnh tĩnh) và SAU (clip phát một lần).
// Xuất: <out>/<người>-<sáng|tối>-{truoc,giua,sau}.png, <người>-<sáng|tối>.webm (quay trang), metrics.json (LCP, CLS, tác vụ dài, byte clip, lệch khung clip ↔ ảnh) + report.md.
// Đỏ khi: clip không phát / lệch khung > 2 px / byte clip > 230 KB / LCP sau > LCP trước + 150 ms / có CLS do clip / lỗi trang.
// Dùng: node scripts/test/today-hello-shots.mjs [web] [out]
import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './ux-guard-lib.mjs';
import { seedUser } from './user-seed.mjs';
import { apiOffline } from './lib/api-offline.mjs';

const [ROOT = 'web', OUT = 'out/today-hello'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
fs.mkdirSync(OUT, { recursive: true });
const day = new Date().toISOString().slice(0, 10), errs = [], rows = [];
const browser = apiOffline(await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()));   // Chrome thật có H.264 (Chromium của Playwright thì không → clip mp4 không phát)
const probe = () => {   // cài trước khi trang chạy: LCP, CLS, tác vụ dài
  window.__m = { lcp: 0, cls: 0, long: 0, inp: 0 };
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = Math.max(window.__m.lcp, e.startTime); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long += e.duration; }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* */ }
};
const KINDS = (process.env.KINDS || 'hello').split(',');
for (const kind of KINDS) for (const who of ['emma', 'james']) for (const scheme of ['light', 'dark']) {
  const tag = kind === 'hello' ? `${who}-${scheme}` : `${kind}-${who}-${scheme}`, res = { tag };
  for (const phase of ['truoc', 'sau']) {
    const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, serviceWorkers: 'block',
      ...(phase === 'sau' ? { recordVideo: { dir: `${OUT}/rec-${tag}`, size: { width: 390, height: 844 } } } : {}) });
    await seedUser(ctx, { who, helloDay: phase === 'truoc' ? day : '' });
    await ctx.addInitScript(probe); await serve(ctx, ROOT);
    const page = await ctx.newPage(), reqs = [], cons = [];
    page.on('console', m => { if (/error|warn/.test(m.type())) cons.push(`${m.type()}: ${m.text().slice(0, 160)}`); }); page.on('pageerror', e => errs.push(`${tag}/${phase}: ${e.message}`)); page.on('requestfinished', async r => { if (/-today-(light|dark)\.(mp4|webp)/.test(r.url())) { let sz = 0; try { sz = (await r.sizes()).responseBodySize; } catch (e) { /* */ } reqs.push([r.url().split('/').pop(), sz]); } });
    // người đã thiết lập (settings.onboarded) mới vào thẻ Hôm nay; người mới thấy màn chào (docs/specs/welcome.md)
    await page.goto('https://lk.test/app/?sandbox=1&ux1=1&ret=1&hl=en' + (phase === 'sau' ? '&thello=' + kind : '') + '#/home', { waitUntil: 'load' }).catch(e => errs.push(`${tag}/${phase}: ${e.message}`));
    await page.waitForTimeout(phase === 'truoc' ? 4500 : 1500);
    if (phase === 'truoc') {
      await page.screenshot({ path: `${OUT}/${tag}-truoc.png` });
      const m = await page.evaluate(() => window.__m); res.truoc = { lcp: Math.round(m.lcp), cls: +m.cls.toFixed(4), long: Math.round(m.long), hello_req: reqs.length };
    } else {
      await page.evaluate(() => { const t = document.querySelector('[data-tch] .tslot'); if (t) t.scrollIntoView({ block: 'center' }); }).catch(() => {});
      const t0 = Date.now(); let playing = false;
      for (let i = 0; i < 40 && !playing; i++) { playing = await page.evaluate(() => { const v = document.querySelector('video.tph-today'); return !!(v && !v.paused && v.currentTime > 0.05); }); if (!playing) await page.waitForTimeout(250); }
      res.sau = { played: playing, t_play_ms: Date.now() - t0 };
      if (playing) {
        await page.waitForFunction(() => { const v = document.querySelector('video.tph-today'); return !v || v.currentTime >= Math.min(1.7, (v.duration || 3) * 0.5); }, null, { timeout: 8000 }).catch(() => {});
        await page.evaluate(() => { const v = document.querySelector('video.tph-today'); if (v) v.pause(); });   // đứng hình ở giữa clip: clip ngắn (≈1,3 s) không kết thúc trước khi chụp/đo
        await page.screenshot({ path: `${OUT}/${tag}-giua.png` });
        // Nền clip vs nền thẻ: lấy mẫu 4 góc (lùi 3 px) của khung video khi hiện, so với CÙNG điểm khi ẩn video; lệch > 2/kênh = đỏ (hộp nền lộ).
        const g0 = await page.evaluate(() => { const v = document.querySelector('video.tph-today'); const r = v.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
        const A = (await page.screenshot()).toString('base64'); await page.evaluate(() => { document.querySelector('video.tph-today').style.visibility = 'hidden'; }); const B = (await page.screenshot()).toString('base64'); await page.evaluate(() => { const v = document.querySelector('video.tph-today'); if (v) v.style.visibility = ''; });
        res.sau = { ...(res.sau || {}), bg: await page.evaluate(async ([a, b, g]) => { const px = async (d) => { const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x; };
          const [xa, xb] = [await px(a), await px(b)], k = 2, o = 3, pts = [[g.x + o, g.y + o], [g.x + g.w - o, g.y + o], [g.x + o, g.y + g.h - o], [g.x + g.w - o, g.y + g.h - o]]; let max = 0; const det = [];
          for (const [cx, cy] of pts) { const p = xa.getImageData(Math.round(cx * k), Math.round(cy * k), 1, 1).data, q = xb.getImageData(Math.round(cx * k), Math.round(cy * k), 1, 1).data; for (let i = 0; i < 3; i++) max = Math.max(max, Math.abs(p[i] - q[i])); det.push('#' + [...p].slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join('') + '→#' + [...q].slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join('')); } window.__bgdet = det.join(' '); return max; }, [A, B, g0]) };
        res.sau.bgdet = await page.evaluate(() => window.__bgdet);
        if (res.sau.bg > 2) errs.push(`${tag}: nền clip lệch nền thẻ ${res.sau.bg}/kênh (> 2) – hộp nền lộ quanh giáo viên`);
        res.sau.geom = await page.evaluate(() => { const v = document.querySelector('video.tph-today'), im = document.querySelector('img.tslot-img.tph'); if (!v || !im) return null; const a = v.getBoundingClientRect(), b = im.getBoundingClientRect(); return { dx: +(a.left - b.left).toFixed(2), dy: +(a.top - b.top).toFixed(2), dw: +(a.width - b.width).toFixed(2), dh: +(a.height - b.height).toFixed(2), dur: +v.duration.toFixed(2) }; });
        await page.evaluate(() => { const v = document.querySelector('video.tph-today'); if (v) v.play().catch(() => {}); });
        await page.waitForFunction(() => !document.querySelector('video.tph-today'), null, { timeout: 12000 }).catch(() => errs.push(`${tag}: clip không kết thúc/gỡ`));
        await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/${tag}-sau.png` });
        res.sau.day_marked = await page.evaluate(d => localStorage.getItem('lk.thello') === d, day);
      } else { const dg = await page.evaluate(() => { const v = document.querySelector('video.tph-today'); const cs = v && getComputedStyle(v); return { rs: v && v.readyState, paused: v && v.paused, ct: v && v.currentTime, disp: cs && cs.display, vis: cs && cs.visibility, op: cs && cs.opacity, h264: document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'), has: !!v, err: v && v.error && v.error.code, tph: !!(window.TPhoto && TPhoto.on()), slot: !!document.querySelector('[data-tch] .tslot'), loaded: !!window.TeacherHello }; }); errs.push(`${tag}: clip KHÔNG phát trong 10 s ${JSON.stringify(dg)} console=${JSON.stringify(cons.slice(0, 8))}`); }
      { const c = page.getByText(/^\s*Continue\s*$/).first(); await c.tap({ timeout: 4000 }).catch(() => c.click({ timeout: 2000 }).catch(() => errs.push(`${tag}: không chạm được Continue (đo INP)`))); await page.waitForTimeout(800); }
      const m = await page.evaluate(() => window.__m); res.sau.inp = Math.round(m.inp); if (m.inp > 200) errs.push(`${tag}: INP ${Math.round(m.inp)} ms > 200`); Object.assign(res.sau, { lcp: Math.round(m.lcp), cls: +m.cls.toFixed(4), long: Math.round(m.long), hello_req: reqs });
    }
    await ctx.close();
  }
  const rec = fs.existsSync(`${OUT}/rec-${tag}`) ? fs.readdirSync(`${OUT}/rec-${tag}`).filter(f => f.endsWith('.webm'))[0] : null; if (rec) { fs.renameSync(`${OUT}/rec-${tag}/${rec}`, `${OUT}/${tag}.webm`); fs.rmSync(`${OUT}/rec-${tag}`, { recursive: true, force: true }); }
  const g = res.sau && res.sau.geom; if (g && (Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2 || Math.abs(g.dw) > 2 || Math.abs(g.dh) > 2)) errs.push(`${tag}: clip lệch khung ảnh ${JSON.stringify(g)}`);
  if (res.sau && res.sau.hello_req) for (const [f, sz] of res.sau.hello_req) if (/mp4$/.test(f) && sz > 230e3) errs.push(`${tag}: ${f} ${sz} B > 230 KB`);
  if (res.sau && res.truoc && res.sau.lcp > res.truoc.lcp + 150) errs.push(`${tag}: LCP sau ${res.sau.lcp} ms > trước ${res.truoc.lcp} ms + 150`);
  if (res.sau && res.sau.cls > (res.truoc ? res.truoc.cls : 0) + 0.01) errs.push(`${tag}: CLS tăng do clip (${res.truoc && res.truoc.cls} → ${res.sau.cls})`);
  rows.push(res);
}
await browser.close();
fs.writeFileSync(`${OUT}/metrics.json`, JSON.stringify({ errs, rows }, null, 1));
fs.writeFileSync(`${OUT}/report.md`, `# Clip chào Hôm nay (390×844)\n\n| ca | phát | t_play | lệch khung (dx,dy,dw,dh) | nền clip↔thẻ (max Δ/kênh) | INP | LCP trước→sau | CLS trước→sau | tác vụ dài trước→sau | byte clip |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.map(r => `| ${r.tag} | ${r.sau.played} | ${r.sau.t_play_ms} ms | ${r.sau.geom ? [r.sau.geom.dx, r.sau.geom.dy, r.sau.geom.dw, r.sau.geom.dh].join(', ') : '–'} | ${r.sau.bg} (${r.sau.bgdet}) | ${r.sau.inp} ms | ${r.truoc.lcp}→${r.sau.lcp} ms | ${r.truoc.cls}→${r.sau.cls} | ${r.truoc.long}→${r.sau.long} ms | ${(r.sau.hello_req || []).map(x => x.join(':')).join(' ')} |`).join('\n')}\n\n${errs.length ? '## Lỗi\n' + errs.map(e => '- ' + e).join('\n') : 'Không lỗi.'}\n`);
console.log(fs.readFileSync(`${OUT}/report.md`, 'utf8'));
if (errs.length) { console.error(`✗ today-hello-shots: ${errs.length} lỗi`); process.exit(1); }
console.log('✓ today-hello-shots OK');
