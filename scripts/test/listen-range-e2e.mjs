// 🎧 Luyện nghe (#/listen/t20p1): CDN chính không hỗ trợ Range (200 nguyên tệp – WebKit không phát) → phải tự chuyển gốc kế và CÓ TIẾNG;
// không gốc nào phát được (404 + giọng máy câm) → hiện thông báo + nút "Thử lại", không "Tạm dừng" im lặng. Gốc lỗi 6/12 (Test 20, iPhone).
// Playwright WebKit 'iPhone 13' + Chromium 'Pixel 7', hermetic (web/ qua https://lk.test, mọi host ngoài bị chặn). Chạy: node scripts/test/listen-range-e2e.mjs [web] [webkit,chromium]
import path from 'node:path';
import { chromium, webkit } from 'playwright';
import { devices } from 'playwright';
import { serve } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const ROOT = path.resolve(process.argv[2] || 'web'), which = (process.argv[3] || 'webkit,chromium').split(',');
const PROJECTS = { webkit: [webkit, 'iPhone 13'], chromium: [chromium, 'Pixel 7'] };
function wav(sec) {
  const sr = 8000, n = Math.round(sr * sec), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 2000), 44 + i * 2);
  return b;
}
const WAV = wav(2);
const INIT = ({ mute }) => {
  try { localStorage.setItem('ielts.settings', JSON.stringify({ onboarded: true, exam: 'ielts' })); localStorage.setItem('lk.onb', '1'); } catch (e) { /* */ }
  window.__ev = {};
  const rec = e => { const a = e.target, s = a.currentSrc || a.src; if (!s || s.startsWith('data:')) return; const o = window.__ev[s] || (window.__ev[s] = { playing: 0, t: 0 }); if (e.type === 'playing') o.playing = 1; else o.t = Math.max(o.t, a.currentTime); };
  const P = HTMLMediaElement.prototype, play0 = P.play;
  P.play = function () { if (!this.__w) { this.__w = 1; this.addEventListener('playing', rec); this.addEventListener('timeupdate', rec); } return play0.apply(this, arguments); };
  if (mute) try { window.speechSynthesis.speak = function () { /* giọng máy câm: không onstart/onend */ }; } catch (e) { /* */ }
};
let fails = 0;
const check = (c, msg) => { if (c) console.log('  ✓ ' + msg); else { fails++; console.error('  ✗ ' + msg); } };

async function run(browser, opts, mode) {
  const ctx = await browser.newContext({ bypassCSP: true, ...opts, locale: 'vi-VN', serviceWorkers: 'block', reducedMotion: 'reduce' });
  await serve(ctx, ROOT);
  const seen = [];
  await ctx.route(/\.(mp3|wav)(\?|$)/, r => {
    const u = new URL(r.request().url()); seen.push(u.host);
    if (mode === 'allfail') return r.fulfill({ status: 404, body: 'no' });
    if (u.host === 'audio.lexkite.com') return r.fulfill({ status: 200, contentType: 'audio/wav', body: WAV, headers: { 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' } }); // bỏ qua Range như R2 hiện tại
    const m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || '');
    if (m) { const a = +m[1], b = m[2] === '' ? WAV.length - 1 : Math.min(+m[2], WAV.length - 1); return r.fulfill({ status: 206, contentType: 'audio/wav', body: WAV.subarray(a, b + 1), headers: { 'content-range': `bytes ${a}-${b}/${WAV.length}`, 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' } }); }
    r.fulfill({ status: 200, contentType: 'audio/wav', body: WAV, headers: { 'accept-ranges': 'bytes', 'access-control-allow-origin': '*' } });
  });
  await ctx.addInitScript(INIT, { mute: mode === 'allfail' });
  const page = await ctx.newPage();
  await page.goto('https://lk.test/app/?sandbox=1&hl=vi#/listen/t20p1', { waitUntil: 'load' });
  await page.waitForSelector('#lPlay', { timeout: 45000 });
  await page.tap('#lPlay');
  if (mode === 'norange') {
    const ok = await page.waitForFunction(() => Object.values(window.__ev).some(o => o.playing && o.t > 0), null, { timeout: 30000 }).then(() => true, () => false);
    check(ok, 'CDN chính không hỗ trợ Range → vẫn có tiếng (gốc kế hoặc phát được nguyên tệp)');
    check(!(await page.$('#lRetry')), 'không hiện lỗi khi đã có tiếng');
  } else {
    const ok = await page.waitForSelector('#lRetry', { timeout: 40000 }).then(() => true, () => false);
    check(ok, 'không phát được gì → hiện thông báo + nút Thử lại');
    check(/⏸/.test(await page.textContent('#lPlay')) === false, 'nút chính không còn ghi "Tạm dừng" khi im lặng');
  }
  await ctx.close();
}
for (const w of which) {
  const [bt, dev] = PROJECTS[w], browser = apiOffline(await bt.launch());
  for (const mode of ['norange', 'allfail']) { console.log(`${w} · ${mode}`); await run(browser, devices[dev], mode); }
  await browser.close();
}
if (fails) { console.error(fails + ' lỗi'); process.exit(1); }
console.log('✓ listen-range-e2e');
