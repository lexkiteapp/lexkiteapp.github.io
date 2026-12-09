// Giáo viên ảnh (tphoto): ảnh TRƯỚC/SAU – Hôm nay, bài học (#/lesson/go), buổi học (#/day/1), Cài đặt (chọn Emma/James). Chạy trên CI (workflow tphoto-shots.yml), KHÔNG chạy trên Mac.
// Ép cờ bằng lk.tphoto (1 = ảnh, 0 = đối chứng 2D); trước = main (không có cờ → 2D). Chạy: node scripts/test/tphoto-shots.mjs <web-sau> <web-trước> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const AFTER = path.resolve(process.argv[2] || 'web'), BEFORE = process.argv[3] ? path.resolve(process.argv[3]) : '', OUT = process.argv[4] || 'out/tphoto-shots';
fs.mkdirSync(OUT, { recursive: true });
const INFO = () => { const imgs = [...document.querySelectorAll('img.tph')], r = e => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  return { photos: imgs.length, loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length, srcs: [...new Set(imgs.map(i => (i.currentSrc || i.src).replace(/^.*cpack\/teacher\//, '')))].slice(0, 6), rects: imgs.slice(0, 3).map(r), alts: [...new Set(imgs.map(i => i.alt))].slice(0, 2),
    old2d: document.querySelectorAll('.tslot img:not(.tph),.tch-poster:not(.tph)').length, sw: document.documentElement.scrollWidth, iw: innerWidth, hOverflow: document.documentElement.scrollWidth > innerWidth,
    video: (v => v ? { playing: !v.paused, shown: !!v.closest('.mv'), src: (v.currentSrc || '').replace(/^.*cpack\/teacher\//, ''), t: Math.round(v.currentTime * 10) / 10, ended: v.ended, loop: v.loop, err: v.error && v.error.code } : null)(document.querySelector('video.tph-vid')),
    dir: document.documentElement.dir || getComputedStyle(document.body).direction, flag: localStorage.getItem('lk.tphoto'), who: localStorage.getItem('lk.tpw') }; };
// Trả lời ĐÚNG câu hiện tại qua DOM như người học (bản của exercise-shots.mjs) → tới phản hồi + kết bài
const step = () => { const L = App._lsn, it = L && L.sess && L.sess.cur; if (!it) return 'end'; const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const go = q('#lsnNext') || q('#lsnGo'); if (go && go.offsetParent) { go.click(); return 'next'; }
  if (it.type === 'match') { for (const a of qa('.lsn-match [data-s="w"]')) { a.click(); const b = q(`.lsn-match [data-s="m"][data-m="${a.dataset.m}"]`); if (b) b.click(); } return 'a'; }
  if (it.type === 'build' || it.type === 'tr') { for (const w of String(it.answer).split(' ')) { const b = qa('#lsnBank .lsn-tile:not(.used)').find(x => x.textContent.trim() === w); if (b) b.click(); } const c = q('#lsnCheck'); if (c) c.click(); return 'a'; }
  if (it.type === 'type') { const i = q('#lsnIn'); i.value = it.answer; i.dispatchEvent(new Event('input')); q('#lsnCheck').click(); return 'a'; }
  const o = qa('.lsn-opt').find(x => x.dataset.o === String(it.answer)); if (o) { o.click(); q('#lsnCheck').click(); return 'a'; }
  const s = q('#lsnNoS') || q('#lsnNoL'); if (s) { s.click(); return 's'; } return 'stuck'; };
const VPS = { m375: { width: 375, height: 812 }, m320: { width: 320, height: 640 }, d1280: { width: 1280, height: 800 } };
const SHOTS = [['today', 'home'], ['lesson-hello', null], ['lesson', 'lesson/go?demo=1'], ['lesson-attentive', null], ['lesson-think', null], ['lesson-correct', null], ['lesson-try', null], ['lesson-surprise', null], ['lesson-thumbs', null], ['lesson-speak', null], ['lesson-fb', null], ['lesson-end', null], ['lesson-fist', null], ['day', 'day/1'], ['settings', 'settings']];
const RUNS = []; if (BEFORE) RUNS.push(['before', 'main', ['m375', 'm320', 'd1280']]);
RUNS.push(['after', 'on', ['m375', 'm320', 'd1280']], ['after', 'off', ['m375', 'd1280']], ['after', 'james', ['m375']], ['after', 'motion', ['m375', 'd1280']], ['after', 'mjames', ['m375']]);
// clip idle cần H.264 → Google Chrome (channel 'chrome', có sẵn trên runner ubuntu); Chromium của Playwright không có H.264 → clip lỗi → ảnh tĩnh (đúng đường dự phòng)
const chrome = await chromium.launch({ channel: 'chrome' }).catch(() => null);
const browser = apiOffline(await chromium.launch()), browserC = chrome ? apiOffline(chrome) : browser; const index = []; let n = 0;
for (const [rootName, arm, vps] of RUNS) for (const vp of vps) for (const scheme of ['light', 'dark']) for (const lang of ['en', 'ar']) {
  const name = `${rootName}-${arm}-${vp}-${scheme}-${lang}`, ROOT = rootName === 'before' ? BEFORE : AFTER, rec = { name, root: rootName, arm, vp, scheme, lang, pages: {} };
  const mot = /^m/.test(arm) && arm !== 'main', ctx = await (mot ? browserC : browser).newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.addInitScript(a => { try { Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true }); } catch (e) { /* không có */ } if (/^(on|james|motion|mjames)$/.test(a)) localStorage.setItem('lk.tphoto', '1'); else if (a === 'off') localStorage.setItem('lk.tphoto', '0'); if (/james/.test(a)) localStorage.setItem('lk.tpw', 'james'); localStorage.setItem('lk.tmotion', /^m(otion|james)$/.test(a) ? '1' : '0'); }, arm);
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?hl=${lang}#/${h}`;
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core, null, { timeout: 30000 }); await page.evaluate(SEED);
    for (const [k, h] of SHOTS.filter(x => x[1])) {
      await page.goto(url(h), { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2800);
      if (k === 'lesson' && mot) { // lô chào: clip chào phát một lần khi vào bài → chụp giữa clip, rồi chờ về idle
        const hv = s => { const v = document.querySelector('video.tph-vid'); return v && v.closest('.mv') && v.currentSrc.includes(s) && !v.paused; }; // chạy trong trang: s truyền qua đối số
        await page.waitForFunction(hv, '-hello-', { timeout: 9000 }).then(() => page.waitForTimeout(300), () => {});
        rec.pages['lesson-hello'] = await page.evaluate(INFO); await page.screenshot({ path: path.join(OUT, `${name}-lesson-hello.png`) });
        await page.waitForFunction(hv, '-idle-', { timeout: 12000 }).catch(() => {});
      }
      if (k === 'lesson') { await page.waitForTimeout(1500); if (mot) await page.waitForSelector('.tph-rig.mv', { timeout: 9000 }).then(() => page.waitForTimeout(1200), () => {}); }
      rec.pages[k] = await page.evaluate(INFO); await page.screenshot({ path: path.join(OUT, `${name}-${k}.png`) });
      if (k === 'lesson') { // lô 2A: trạng thái đang nghe (listen) + suy nghĩ (pose concern → think) qua App._lsn.teacher – clip nếu có, không thì ảnh tĩnh
        for (const [sk, fn] of [['lesson-attentive', 'T.listen(true)'], ['lesson-think', 'T.listen(false); T.pose("concern")'], ['lesson-correct', 'T.pose("cheer")'], ['lesson-try', 'T.pose("encourage")'], ['lesson-surprise', 'T.pose("surprise")'], ['lesson-thumbs', 'T.pose("laugh")'], ['lesson-speak', 'T.pose(""); T.say("Let us practise this sentence together, slowly and clearly, one more time, and then we will move on.", { rate: 0.8 })']]) {
          const once = /correct|try|surprise|thumbs/.test(sk), tag = { 'lesson-think': '-think-', 'lesson-attentive': '-attentive-', 'lesson-correct': '-correct-', 'lesson-try': '-try-', 'lesson-surprise': '-surprise-', 'lesson-thumbs': '-thumbs-', 'lesson-speak': '-speak-' }[sk];
          const ok = await page.evaluate(f => { const T = window.App && App._lsn && App._lsn.teacher; if (!T) return false; new Function('T', f)(T); return true; }, fn).catch(() => false);
          await page.waitForTimeout(600); if (mot) await page.waitForFunction(s => { const v = document.querySelector('video.tph-vid'); return v && v.closest('.mv') && v.currentSrc.includes(s); }, tag, { timeout: 9000 }).then(() => once ? page.waitForFunction(() => { const v = document.querySelector('video.tph-vid'); return v && v.ended; }, null, { timeout: 12000 }).then(() => page.waitForTimeout(800), () => {}) : page.waitForTimeout(1200), () => {}); // ONCE: chụp khung cuối được giữ sau khi hết clip
          rec.pages[sk] = Object.assign(await page.evaluate(INFO), { driven: ok }); await page.screenshot({ path: path.join(OUT, `${name}-${sk}.png`) });
        }
        await page.evaluate(() => { const T = App._lsn && App._lsn.teacher; if (T) T.pose(''); }).catch(() => {});
      }
      if (k === 'lesson') { // đi hết bài: chụp phản hồi sau câu đúng (biểu cảm) + kết bài .lsn-end
        let fb = 0;
        for (let i = 0; i < 140; i++) {
          const r = await page.evaluate(step).catch(() => 'end'); await page.waitForTimeout(r === 'a' ? 600 : 220);
          if (r === 'a' && !fb) { fb = 1; rec.pages['lesson-fb'] = await page.evaluate(INFO); await page.screenshot({ path: path.join(OUT, `${name}-lesson-fb.png`) }); }
          if (r === 'end' || r === 'stuck' || await page.$('.lsn-end')) break;
        }
        await page.waitForTimeout(1800); if (mot) await page.waitForFunction(() => { const v = document.querySelector('video.tph-vid'); return v && v.currentSrc.includes('-fist-') && v.ended; }, null, { timeout: 12000 }).then(() => page.waitForTimeout(600), () => {}); // lô 3: kết bài = clip ăn mừng một lần → chụp khung cuối giữ lại
        rec.pages['lesson-end'] = await page.evaluate(INFO); await page.screenshot({ path: path.join(OUT, `${name}-lesson-end.png`) });
        if (mot) { const ok = await page.evaluate(() => { const T = App._lsn && App._lsn.teacher; if (!T) return false; T.pose('cheer'); return true; }).catch(() => false); // kết bài, không chuỗi: cheer → nắm tay/ăn mừng (clip một lần)
          await page.waitForFunction(() => { const v = document.querySelector('video.tph-vid'); return v && v.currentSrc.includes('-fist-') && v.ended; }, null, { timeout: 12000 }).then(() => page.waitForTimeout(600), () => {});
          rec.pages['lesson-fist'] = Object.assign(await page.evaluate(INFO), { driven: ok }); await page.screenshot({ path: path.join(OUT, `${name}-lesson-fist.png`) }); }
      }
    }
    rec.jsErrors = errs.slice(0, 3); n++; console.log('✓', name, Object.entries(rec.pages).map(([k, v]) => `${k}:${v.photos}/${v.loaded}${v.hOverflow ? ' HOV' : ''}`).join(' '));
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}

// ── Hiệu năng (m375, sáng, en, cache lạnh): ảnh tĩnh vs clip, mạng thường + 3G chậm (1,6 Mb/s, 150 ms) + CPU ×4; tiết kiệm dữ liệu / giảm chuyển động phải 0 byte clip ──
const PERF = [];
for (const [nm, net] of [['normal', null], ['slow3g', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }]]) for (const mode of ['still', 'motion', 'saveData', 'reduced']) {
  const ctx = await browserC.newContext({ viewport: VPS.m375, deviceScaleFactor: 2, colorScheme: 'light', serviceWorkers: 'block', reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  const r = { net: nm, mode };
  try {
    await serve(ctx, AFTER);
    await ctx.addInitScript(m => { Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true }); localStorage.setItem('lk.tphoto', '1'); if (m === 'still') localStorage.setItem('lk.tmotion', '0'); else if (m === 'motion') localStorage.setItem('lk.tmotion', '1');
      if (m === 'saveData') Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true, effectiveType: '4g', addEventListener() {} }), configurable: true });
      window.__lcp = 0; window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); }, mode);
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page); await cdp.send('Performance.enable');
    if (net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', net); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
    const mp4 = []; page.on('requestfinished', async q => { if (/\.mp4(\?|$)/.test(q.url())) { const z = await q.sizes().catch(() => null); mp4.push({ u: q.url().replace(/^.*cpack\/teacher\//, ''), b: z ? z.responseBodySize + z.responseHeadersSize : 0 }); } });
    await page.goto('https://lk.test/app/?hl=en#/home', { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core, null, { timeout: net ? 150000 : 60000 }); await page.evaluate(SEED);
    const t0 = Date.now(); await page.goto('https://lk.test/app/?hl=en#/lesson/go?demo=1', { waitUntil: 'load' }); await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#lsn .tph-rig', { timeout: net ? 150000 : 60000 }); r.teacherMs = Date.now() - t0;
    if (mode === 'motion') await page.waitForSelector('.tph-rig.mv', { timeout: 30000 }).then(() => { r.firstPlayMs = Date.now() - t0; }, () => {});
    if (mode === 'motion') { r.firstSrc = await page.evaluate(() => { const v = document.querySelector('video.tph-vid'); return v ? v.currentSrc.replace(/^.*motion\//, '') : ''; });
      await page.waitForFunction(() => { const v = document.querySelector('video.tph-vid'); return v && v.closest('.mv') && v.currentSrc.includes('-idle-') && !v.paused; }, null, { timeout: 30000 }).then(() => { r.helloToIdleMs = Date.now() - t0; }, () => {}); }
    const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); await page.waitForTimeout(6000);
    const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    Object.assign(r, await page.evaluate(() => { const v = document.querySelector('video.tph-vid'), q = v && v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : null;
      return { lcpMs: Math.round(window.__lcp), cls: Math.round(window.__cls * 1000) / 1000, video: !!v, playing: !!(v && !v.paused), dropped: q ? q.droppedVideoFrames : null, frames: q ? q.totalVideoFrames : null }; }));
    if (mode !== 'still') { // đổi trạng thái → clip think trên CÙNG <video>; đếm decoder + clip đoán trước
      const t1 = Date.now(); await page.evaluate(() => { const T = App._lsn && App._lsn.teacher; if (T) T.pose('concern'); });
      await page.waitForFunction(() => { const v = document.querySelector('video.tph-vid'); return v && v.closest('.mv') && v.currentSrc.includes('-think-') && !v.paused; }, null, { timeout: 30000 }).then(() => { r.thinkMs = Date.now() - t1; }, () => {});
      const t2 = Date.now(); await page.evaluate(() => { const T = App._lsn && App._lsn.teacher; if (T) T.pose('cheer'); });
      await page.waitForFunction(() => { const v = document.querySelector('video.tph-vid'); return v && v.closest('.mv') && v.currentSrc.includes('-correct-') && !v.paused; }, null, { timeout: 30000 }).then(() => { r.correctMs = Date.now() - t2; }, () => {});
      await page.waitForTimeout(3500); r.correctEnded = await page.evaluate(() => { const v = document.querySelector('video.tph-vid'); return !!(v && v.ended && v.closest('.mv')); });
      await page.waitForTimeout(500);
      Object.assign(r, await page.evaluate(() => ({ videos: document.querySelectorAll('video').length, prefetch: [...document.querySelectorAll('link[rel=prefetch]')].map(l => l.href.replace(/^.*cpack\/teacher\//, '')), eff: navigator.connection && navigator.connection.effectiveType })));
    }
    r.cpuBusyPct = Math.round((m1.TaskDuration - m0.TaskDuration) / ((m1.Timestamp - m0.Timestamp) || 1) * 1000) / 10; r.jsHeapMB = Math.round(m1.JSHeapUsedSize / 1e5) / 10;
    r.mp4 = mp4; r.mp4KB = Math.round(mp4.reduce((s, x) => s + x.b, 0) / 100) / 10;
    console.log('⏱', JSON.stringify(r));
  } catch (e) { r.error = String(e && e.message || e).slice(0, 200); console.error('✗ perf', nm, mode, r.error); }
  PERF.push(r); await ctx.close();
}
fs.writeFileSync(path.join(OUT, 'perf.json'), JSON.stringify(PERF, null, 1));
await browser.close(); if (chrome) await chrome.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
const md = ['# tphoto shots', '', '| name | ' + SHOTS.map(s => s[0]).join(' | ') + ' | lỗi |', '|---|' + SHOTS.map(() => '---').join('|') + '|---|'];
for (const r of index) md.push(`| ${r.name} | ${SHOTS.map(([k]) => { const v = r.pages[k]; return v ? `${v.photos} ảnh/${v.old2d} 2D${v.hOverflow ? ' · cuộn ngang' : ''}` : '–'; }).join(' | ')} | ${r.error || (r.jsErrors || []).join(';')} |`);
md.push('', '## Hiệu năng (m375, cache lạnh)', '', '| mạng | chế độ | LCP ms | CLS | giáo viên ms | clip phát ms | think ms | đúng ms | clip KB | phát | rớt/khung | CPU % | video | đoán trước | lỗi |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of PERF) md.push(`| ${r.net} | ${r.mode} | ${r.lcpMs ?? '–'} | ${r.cls ?? '–'} | ${r.teacherMs ?? '–'} | ${r.firstPlayMs ?? '–'} | ${r.thinkMs ?? '–'} | ${r.correctMs ?? '–'}${r.correctEnded ? ' (giữ khung cuối)' : ''} | ${r.mp4KB ?? '–'} | ${r.playing ? 'có' : 'không'} | ${r.dropped ?? '–'}/${r.frames ?? '–'} | ${r.cpuBusyPct ?? '–'} | ${r.videos ?? '–'} | ${(r.prefetch || []).join(' ') || '–'} ${r.eff || ''} | ${r.error || ''} |`);
fs.writeFileSync(path.join(OUT, 'index.md'), md.join('\n')); console.log(`${n} bộ ảnh`); if (!n) process.exit(1);
