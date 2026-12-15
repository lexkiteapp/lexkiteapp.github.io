// (mở rộng 15/12: quét MỌI trạng thái clip × sáng/tối × Emma/James, gate viền trái/trên/phải ≤2 – xem khối "QUÉT MỌI TRẠNG THÁI")
// 🗣️ Ảnh chụp + số đo clip speak (đang nói, LOOP) và attentive (đang nghe, LOOP) của giáo viên ảnh trong BÀI HỌC (#/lesson/go, web/cpack/teacher/live.js lô 3).
// Hermetic (phục vụ web/ không mạng, ux-guard-lib) ở 390×844, sáng + tối, Emma + James, dùng user-seed chung. Không đổi UI: chỉ đo cái đã có.
// Cách kích hoạt: bọc LessonTeacher.mount (trước khi gói nạp) để lấy đối tượng giáo viên thật → listen(true) = attentive, say(...) = speak; ảnh trước (idle) / giữa (clip phát, dừng hình) / sau (về idle).
// Cổng (đỏ khi): clip không phát · lệch khung clip↔ảnh > 2 px · nền clip lệch nền bài học > 2/kênh · INP > 200 ms (chạm một nút trong bài lúc clip còn chạy) · byte clip > 230 KB · CLS tăng · lỗi trang.
// Màn Call (Ama/Carlos vẽ + ảnh đổi biểu cảm) KHÔNG có clip (live.js: clip chỉ trong #lsn) nên không có gì để đo ở đó.
// Dùng: node scripts/test/speak-shots.mjs [web] [out]
import fs from 'node:fs';
import { chromium } from 'playwright';
import { serve } from './ux-guard-lib.mjs';
import { seedUser } from './user-seed.mjs';
import { apiOffline } from './lib/api-offline.mjs';

const [ROOT = 'web', OUT = 'out/speak'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
fs.mkdirSync(OUT, { recursive: true });
const errs = [], rows = [], STATES = ['attentive', 'speak'], ALL = ['idle', 'attentive', 'speak', 'think', 'correct', 'try', 'hello', 'surprise', 'thumbs', 'fist'];
const browser = apiOffline(await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()));   // Chrome thật có H.264
const init = () => {   // trước khi trang chạy: số đo + móc lấy đối tượng LessonTeacher.mount (gói nạp lười, có thể gán LessonTeacher trước/sau khi bọc mount)
  window.__m = { lcp: 0, cls: 0, long: 0, inp: 0 }; window.__lt = [];
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__m.lcp = Math.max(window.__m.lcp, e.startTime); const n = e.element; window.__m.lcpEl = (n ? n.tagName + (n.className && n.className.baseVal === undefined ? '.' + String(n.className).slice(0, 40) : '') : '?') + ' ' + (e.url || '').slice(-50) + ' @' + Math.round(e.startTime); } }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { /* */ }
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long += e.duration; }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* */ }
  // live.js tự định nghĩa lại accessor window.LessonTeacher (get/set) → bọc getter của CHÍNH nó: trả Proxy có mount ghi lại đối tượng giáo viên
  const px = new WeakMap(), P = v => { if (!v || typeof v !== 'object') return v; if (!px.has(v)) px.set(v, new Proxy(v, { get(t, k) { const x = t[k]; if (k !== 'mount' || typeof x !== 'function') return x; const w = (...a) => { const r = x(...a); if (r) window.__lt.push(r); return r; }; w.__tph = x.__tph; return w; } })); return px.get(v); };
  const dp = Object.defineProperty; Object.defineProperty = function (o, k, d) { if (o === window && k === 'LessonTeacher' && d && d.get) { const og = d.get; d = { ...d, get: () => P(og()) }; } return dp.call(this, o, k, d); };
};
async function measure(page, sel) {   // ảnh chụp hiện tại → nền trong/ngoài khung (phải) + viền trái/trên của video khớp sel
    const box = await page.evaluate(sel => { const v = document.querySelector(sel), q = v.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; }, sel);
    const A = (await page.screenshot()).toString('base64');
    const bg = await page.evaluate(async ([a, g]) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + a; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const k = 2, at = (px, py) => x.getImageData(Math.round(px * k), Math.round(py * k), 1, 1).data; let max = 0; const det = [];
      for (const fy of [.08, .2]) for (const [fx, ox] of [[.1, -8], [.9, 8]]) { if (ox < 0 && g.x < 10) continue;   // mép trái sát màn hình: không có điểm ngoài
        const py = g.y + g.h * fy, p = at(g.x + g.w * fx, py), q = at(ox < 0 ? g.x + ox : g.x + g.w + ox, py); for (let i = 0; i < 3; i++) max = Math.max(max, Math.abs(p[i] - q[i])); det.push([...p].slice(0, 3).join(',') + ' vs ' + [...q].slice(0, 3).join(',')); }
      return { max, det };
    }, [A, box]);
    // viền hộp: quét HÀNG (mép trái, ngay dưới mép trên khung, trên đầu nhân vật) và CỘT (mép trên) qua nền bài học; lệch so điểm chuẩn ngoài khung > 2/kênh = lộ viền
    const edge = await page.evaluate(async ([a, g]) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + a; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const k = 2, at = (px, py) => x.getImageData(Math.round(px * k), Math.round(py * k), 1, 1).data; let rowMax = 0, colMax = 0, rowAt = null, colAt = null;
      for (const fy of [.04, .08, .12]) { const py = g.y + g.h * fy, ref = at(4, py); for (let px = 6; px < g.x + g.w * .25; px += 1) { const p = at(px, py); const d = Math.max(Math.abs(p[0] - ref[0]), Math.abs(p[1] - ref[1]), Math.abs(p[2] - ref[2])); if (d > rowMax) { rowMax = d; rowAt = [px, Math.round(py)]; } } }
      for (const fx of [.08, .15, .22]) { const px = g.x + g.w * fx, ref = at(px, g.y - 4); for (let py = g.y - 3; py < g.y + g.h * .15; py += 1) { const p = at(px, py); const d = Math.max(Math.abs(p[0] - ref[0]), Math.abs(p[1] - ref[1]), Math.abs(p[2] - ref[2])); if (d > colMax) { colMax = d; colAt = [Math.round(px), py]; } } }
      return { rowMax, rowAt, colMax, colAt, rect: [g.x, g.y, g.w, g.h].map(Math.round) };
    }, [A, box]);
  return { bg, edge, box };
}
for (const who of ['emma', 'james']) for (const scheme of ['light', 'dark']) {
  const tag = `${who}-${scheme}`, res = { tag, st: {} };
  const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme, serviceWorkers: 'block', recordVideo: { dir: `${OUT}/rec-${tag}`, size: { width: 390, height: 844 } } });
  await seedUser(ctx, { who, helloDay: '' }); await ctx.addInitScript(init); await serve(ctx, ROOT);
  const page = await ctx.newPage(), mp4 = {};
  page.on('pageerror', e => errs.push(`${tag}: ${e.message}`));
  page.on('response', async r => { try { if (/\/cpack\/teacher\/motion\/.*\.mp4/.test(r.url())) mp4[r.url().split('/').pop()] = (await r.body()).length; } catch (e) { /* */ } });
  await page.goto('https://lk.test/app/?sandbox=1&ux1=1&ret=1&hl=en#/lesson/go', { waitUntil: 'load' }).catch(e => errs.push(`${tag}: ${e.message}`));
  const mounted = await page.waitForFunction(() => window.__lt && window.__lt.length > 0 && document.querySelector('#lsn .tph-rig'), null, { timeout: 15000 }).then(() => true).catch(() => false);
  if (!mounted) {
    errs.push(`${tag}: không thấy giáo viên ảnh trong bài học (#lsn .tph-rig)`);
    res.dom = await page.evaluate(() => ({ hash: location.hash, lsn: !!document.querySelector('#lsn'), lt: window.__lt && window.__lt.length, tph: typeof window.TPhoto, on: window.TPhoto && TPhoto.on && TPhoto.on(), body: document.body.innerText.slice(0, 200) })).catch(() => null);
    await page.screenshot({ path: `${OUT}/${tag}-loi.png` }).catch(() => {}); rows.push(res); await ctx.close(); continue;
  }
  // chào đầu bài (hello, ONCE) chạy xong / bị bỏ → về idle rồi mới đo
  await page.waitForFunction(() => { const v = document.querySelector('#lsn video.tph-vid'); return !v || !/-hello-/.test(v.currentSrc || v.src || ''); }, null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/${tag}-truoc.png` });
  const m0 = await page.evaluate(() => ({ ...window.__m })); res.truoc = { lcp: Math.round(m0.lcp), cls: +m0.cls.toFixed(4) };
  for (const st of STATES) {
    const r = res.st[st] = {};
    await page.evaluate(([s]) => { const t = window.__lt[window.__lt.length - 1]; t.stop && t.stop(); t.listen(false); if (s === 'attentive') t.listen(true); else t.say('Good morning. Let us begin with a short warm-up today.', { dur: 30, show: false }); }, [st]);
    const t0 = Date.now();
    r.played = await page.waitForFunction(s => { const v = document.querySelector('#lsn video.tph-vid'); return !!(v && (v.currentSrc || '').includes(`-${s}-`) && !v.paused && v.currentTime > 0.15 && document.querySelector('#lsn .tph-rig.mv')); }, st, { timeout: 12000 }).then(() => true).catch(() => false);
    r.t_play_ms = Date.now() - t0;
    if (!r.played) {
      errs.push(`${tag}/${st}: clip không phát`);
      r.dbg = await page.evaluate(() => { const v = document.querySelector('#lsn video.tph-vid'), cs = v && getComputedStyle(v); return { has: !!v, src: v && v.currentSrc, rs: v && v.readyState, paused: v && v.paused, ct: v && v.currentTime, op: cs && cs.opacity, mv: !!document.querySelector('#lsn .tph-rig.mv'), err: v && v.error && v.error.code, h264: document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'), pose: document.querySelector('#lsn .tph-rig') && document.querySelector('#lsn .tph-rig').dataset.pose }; });
      await page.screenshot({ path: `${OUT}/${tag}-${st}-loi.png` }); continue;
    }
    await page.evaluate(() => { const v = document.querySelector('#lsn video.tph-vid'); if (v) v.pause(); });   // dừng hình giữa clip để chụp/đo ổn định
    await page.screenshot({ path: `${OUT}/${tag}-${st}-giua.png` });
    // hình học: clip vs ảnh tĩnh cùng khung
    r.geom = await page.evaluate(() => { const v = document.querySelector('#lsn video.tph-vid'), im = document.querySelector('#lsn .tph-rig img'); if (!v || !im) return null; const a = v.getBoundingClientRect(), b = im.getBoundingClientRect(); return { dx: +(a.left - b.left).toFixed(2), dy: +(a.top - b.top).toFixed(2), dw: +(a.width - b.width).toFixed(2), dh: +(a.height - b.height).toFixed(2) }; });
    // nền clip vs nền bài học: trong CÙNG ảnh chụp (clip đang hiện) so điểm TRONG khung video (10 %/90 % ngang) với điểm ngay NGOÀI khung (cách mép 8 px) ở cùng độ cao;
    // lệch > 2/kênh = lộ hộp nền. (So video hiện/ẩn không đủ: ảnh tĩnh dưới clip cũng có hộp.)
    { const ms = await measure(page, '#lsn video.tph-vid'); r.bg = ms.bg; r.edge = ms.edge; }
    if (r.edge.rowMax > 2 || r.edge.colMax > 2) errs.push(`${tag}/${st}: viền hộp lộ (mép trái Δ${r.edge.rowMax} @${r.edge.rowAt}, mép trên Δ${r.edge.colMax} @${r.edge.colAt}, khung ${r.edge.rect})`);
    if (r.bg.max > 2) errs.push(`${tag}/${st}: nền clip lệch nền bài học ${r.bg.max}/kênh (> 2) – ${r.bg.det.join(' | ')}`);
    const g = r.geom; if (g && (Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2 || Math.abs(g.dw) > 2 || Math.abs(g.dh) > 2)) errs.push(`${tag}/${st}: clip lệch khung ảnh ${JSON.stringify(g)}`);
    await page.evaluate(() => { const v = document.querySelector('#lsn video.tph-vid'); if (v) v.play().catch(() => {}); });
    await page.waitForTimeout(900);
  }
  // QUÉT MỌI TRẠNG THÁI (tệp clip thật, đúng CSS/khung/nền bài học): nạp từng mp4 vào một <video> cùng khung với ảnh tĩnh, đứng hình giữa clip, đo viền trái/trên + nền phải ≤ 2.
  // Mép dưới nằm dưới thẻ đề bài (thẻ đặc che hết) nên không có viền nhìn thấy để đo.
  res.sweep = {};
  for (const st of ALL) {
    const w = res.sweep[st] = {};
    const ok = await page.evaluate(async ([who, st, scheme]) => {
      const rig = document.querySelector('#lsn .tph-rig'), im = rig && rig.querySelector('img'); if (!rig || !im) return 'no-rig';
      document.querySelectorAll('#lsn video.tph-vid:not(.sw)').forEach(x => { x.pause(); x.style.display = 'none'; });
      let v = rig.querySelector('video.sw'); if (!v) { v = document.createElement('video'); v.className = 'tph-vid sw'; v.muted = true; v.playsInline = true; v.preload = 'auto'; rig.appendChild(v); }
      const c = getComputedStyle(im); for (const k of ['left', 'top', 'width', 'height', 'objectFit', 'objectPosition', 'transform']) v.style[k] = c[k]; v.style.right = v.style.bottom = 'auto'; v.style.opacity = '1'; rig.classList.add('mv');
      v.src = `https://lk.test/cpack/teacher/motion/${who}-${st}-${scheme}.mp4`;
      try { await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('load')); setTimeout(() => rej(new Error('timeout')), 8000); }); } catch (e) { return String(e.message); }
      v.currentTime = Math.min(1.5, (v.duration || 3) * 0.5); await new Promise(r => { v.onseeked = r; setTimeout(r, 2000); });
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return 'ok';
    }, [who, st, scheme]);
    if (ok !== 'ok') { w.err = ok; errs.push(`${tag}/quét ${st}: không nạp được clip (${ok})`); continue; }
    await page.screenshot({ path: `${OUT}/${tag}-${st}-quet.png` });
    const ms = await measure(page, '#lsn video.sw'); w.edge = ms.edge; w.bg = ms.bg;
    if (ms.edge.rowMax > 2 || ms.edge.colMax > 2 || ms.bg.max > 2) errs.push(`${tag}/quét ${st}: viền/nền lộ (trái Δ${ms.edge.rowMax}, trên Δ${ms.edge.colMax}, phải Δ${ms.bg.max})`);
  }
  // INP: chạm một nút trong bài lúc clip còn chạy (nói) — nút Hint/Skip của bài (chạm thật, không phải chỉ số tĩnh)
  const tapped = await page.evaluate(() => { const bs = [...document.querySelectorAll('#lsn button, #lsn [role=button], #lsn a')].filter(b => b.offsetParent && /(^|\s)(hint|skip)\s*$/i.test(b.innerText || '')); const b = bs[0]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, n: bs.length, t: (b.innerText || b.getAttribute('aria-label') || '').slice(0, 30) }; });
  if (tapped) { await page.touchscreen.tap(tapped.x, tapped.y).catch(() => {}); await page.waitForTimeout(900); res.tap = tapped.t; } else errs.push(`${tag}: không có nút để chạm (đo INP)`);
  await page.screenshot({ path: `${OUT}/${tag}-sau.png` });
  const m = await page.evaluate(() => ({ ...window.__m })); Object.assign(res, { lcpEl: m.lcpEl, inp: Math.round(m.inp), lcp: Math.round(m.lcp), cls: +m.cls.toFixed(4), long: Math.round(m.long), mp4 });
  if (m.inp > 200) errs.push(`${tag}: INP ${Math.round(m.inp)} ms > 200`);
  if (m.cls > res.truoc.cls + 0.01) errs.push(`${tag}: CLS tăng (${res.truoc.cls} → ${+m.cls.toFixed(4)})`);
  for (const [f, sz] of Object.entries(mp4)) if (sz > 230e3) errs.push(`${tag}: ${f} ${sz} B > 230 KB`);
  await ctx.close();
  const rec = fs.existsSync(`${OUT}/rec-${tag}`) ? fs.readdirSync(`${OUT}/rec-${tag}`).filter(f => f.endsWith('.webm'))[0] : null; if (rec) { fs.renameSync(`${OUT}/rec-${tag}/${rec}`, `${OUT}/${tag}.webm`); fs.rmSync(`${OUT}/rec-${tag}`, { recursive: true, force: true }); }
  rows.push(res);
}
await browser.close();
fs.writeFileSync(`${OUT}/metrics.json`, JSON.stringify({ errs, rows }, null, 1));
const line = (r, st) => { const s = r.st && r.st[st] || {}; return `| ${r.tag} | ${st} | ${s.played} | ${s.t_play_ms ?? ''} ms | ${s.geom ? [s.geom.dx, s.geom.dy, s.geom.dw, s.geom.dh].join(', ') : '–'} | ${s.bg ? 'Δ' + s.bg.max : '–'} / viền ${s.edge ? 'trái Δ' + s.edge.rowMax + ', trên Δ' + s.edge.colMax : '–'} | ${r.inp ?? '–'} | ${r.truoc ? r.truoc.lcp + '→' + r.lcp : '–'} | ${r.truoc ? r.truoc.cls + '→' + r.cls : '–'} | ${r.mp4 ? Object.entries(r.mp4).filter(([f]) => f.includes('-' + st + '-')).map(([f, n]) => n).join('/') : '–'} |`; };
fs.writeFileSync(`${OUT}/report.md`, `# Clip speak/attentive trong bài học (390×844)\n\n| ca | clip | phát | t_play | lệch khung (dx,dy,dw,dh) | nền clip↔bài (phải) / viền trái, trên | INP | LCP trước→sau | CLS trước→sau | byte clip |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.flatMap(r => STATES.map(st => line(r, st))).join('\n')}\n\n## Quét từng trạng thái (viền trái / trên / nền phải, max Δ/kênh)\n\n| ca | ${ALL.join(' | ')} |\n|---|${ALL.map(() => '---').join('|')}|\n${rows.map(r => `| ${r.tag} | ${ALL.map(st => { const w = r.sweep && r.sweep[st]; return w && w.edge ? w.edge.rowMax + '/' + w.edge.colMax + '/' + w.bg.max : (w && w.err) || '–'; }).join(' | ')} |`).join('\n')}\n\nLCP sau – phần tử: ${rows.map(r => r.tag + ': ' + r.lcpEl).join(' · ')}\n\n${errs.length ? 'Lỗi:\n' + errs.map(e => '- ' + e).join('\n') : 'Không lỗi.'}\n`);
console.log(fs.readFileSync(`${OUT}/report.md`, 'utf8'));
if (errs.length) { console.error(`✗ speak-shots: ${errs.length} lỗi`); process.exit(1); }
console.log('✓ speak-shots OK');
