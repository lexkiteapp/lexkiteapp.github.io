// Khung đề thi dùng chung (IELTS Mock › Listening; cùng .mk-bar với TOEIC/TOEFL Mock + cờ 🚩 qengine) trên Chromium thật – P0 ảnh iPhone owner 05/12:
// (1) thanh dính trên phải chừa safe-area: giả lập tai thỏ bằng --sat (= env(safe-area-inset-top) trong lazy-ui.css) → logo/tiêu đề/đồng hồ nằm DƯỚI vùng đồng hồ-pin,
//     thanh phủ kín vùng đó (không có chữ cuộn lộ dưới đồng hồ/pin), cả lúc chưa cuộn lẫn đang cuộn; điện thoại = MỘT hàng.
// (2) cờ "Xem lại sau" không đè chữ câu hỏi: câu dài, cỡ chữ lớn (125 %), 320/375/430 px, LTR + RTL; vùng chạm cờ ≥ 44×44.
// Chạy trên CI (exam-frame.yml): node scripts/test/exam-frame.mjs [web] [--shots=<thư mục>] (--shots chỉ chụp ảnh, không chấm – dùng cho ảnh "trước" của main)
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';
import { serve } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const args = process.argv.slice(2), ROOT = path.resolve(args.find(a => !a.startsWith('--')) || 'web');
const SHOTS = (args.find(a => a.startsWith('--shots=')) || '').slice(8), ONLY_SHOTS = !!SHOTS;
const OUT = SHOTS || 'exam-frame-report'; fs.mkdirSync(OUT, { recursive: true });
const SAT = 47; // iPhone 14/15 (Dynamic Island 59, tai thỏ 47) – giá trị nhỏ hơn vẫn bắt được lỗi; ảnh dùng 59
const LONG = 'According to the speaker, which of the following places would the group most like to include on the second day of the trip if there is enough time left after lunch to visit?';
let fails = 0, passes = 0;
const check = (c, msg) => { if (c) passes++; else { fails++; console.error('  ✗ ' + msg); } };
const browser = apiOffline(await chromium.launch());
const INIT = () => { try { localStorage.setItem('ielts.settings', JSON.stringify({ onboarded: true, exam: 'ielts' })); localStorage.setItem('lk.onb', '1'); } catch (e) { /* */ } };

async function openMock(w, opt = {}) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: w, height: 760 }, locale: 'vi-VN', serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: opt.dark ? 'dark' : 'light' });
  await serve(ctx, ROOT); await ctx.addInitScript(INIT);
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('https://lk.test/app/?sandbox=1&hl=vi#/mock', { waitUntil: 'load' });
  await page.tap('#mkGo', { timeout: 20000 }); await page.tap('#mkStart', { timeout: 20000 });
  await page.waitForSelector('.mk-bar #mkClock', { timeout: 20000 }); await page.waitForSelector('#lQs .lq-item', { timeout: 20000 });
  await page.evaluate(({ sat, rtl, big, long }) => {
    const h = document.documentElement; h.style.setProperty('--sat', sat + 'px'); if (big) h.style.fontSize = '125%'; if (rtl) h.dir = 'rtl';
    const st = document.createElement('style'); st.textContent = `html::before{content:'';position:fixed;inset:0 0 auto 0;height:${sat}px;background:rgba(255,0,0,.35);z-index:2147483647;pointer-events:none}`; document.head.appendChild(st); // vùng đồng hồ/pin giả (chỉ để nhìn ảnh)
    const q = document.querySelector('#lQs .lq-item:not(.lq-row) > div') || document.querySelector('#lQs .lq-item'); if (q && long) { const n = q.querySelector('.qn'); q.textContent = ''; if (n) q.append(n, ' '); q.append(long); }
    const sp = document.getElementById('lNow'); if (sp && !sp.textContent) sp.textContent = 'Speaker: Mrs Elizabeth Henderson-Smith';
  }, { sat: opt.sat ?? SAT, rtl: !!opt.rtl, big: !!opt.big, long: opt.long !== false ? LONG : '' });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  return { ctx, page, errs };
}

// (1) thanh dính: hộp thanh từ y≤0, nội dung (logo/tiêu đề/đồng hồ/Thoát) ở y ≥ sat, một hàng, không tràn ngang
const barState = (page, sat) => page.evaluate(sat => {
  const b = document.querySelector('.view .mk-bar'), r = b.getBoundingClientRect();
  const kids = [...b.querySelectorAll('img, b, .chip, .mk-clock, #mkQuit')].filter(e => e.offsetParent && e.getBoundingClientRect().width > 0).map(e => { const k = e.getBoundingClientRect(); return { s: e.id || e.className || e.tagName, top: k.top, bottom: k.bottom }; });
  const bg = getComputedStyle(b).backgroundColor, a = (bg.match(/[\d.]+/g) || [])[3];
  // chữ nội dung (ngoài thanh) đang hiện trong vùng đồng hồ/pin mà KHÔNG bị thanh che
  const leak = [...document.querySelectorAll('#lQs .lq-item, .lplayer, .mk-steps span')].filter(e => { const k = e.getBoundingClientRect(); return k.bottom > 0 && k.top < sat && k.width > 0 && (r.top > 0 || r.bottom < Math.min(k.bottom, sat)); }).length;
  const sp = document.getElementById('lNow'), spInBar = !!(sp && b.contains(sp)), spCut = sp ? sp.scrollWidth - sp.clientWidth : 0;
  const ltrQ = [...document.querySelectorAll('#lQs .lq-group')].every(g => getComputedStyle(g).direction === 'ltr');
  const chip = b.querySelector('.chip'), chipCut = chip ? chip.scrollWidth - chip.clientWidth : 0;
  const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; // cỡ chữ người dùng (125 % → 1.25): nút/đồng hồ cao theo rem
  return { top: r.top, bottom: r.bottom, h: r.height, kids, opaque: a == null || +a >= 0.95, overflow: b.scrollWidth - b.clientWidth, leak, sat, fs, chipCut, w: innerWidth, spInBar, spCut, ltrQ };
}, sat);
function checkBar(s, tag) {
  check(s.top <= 0.5, `${tag}: thanh dính chạm mép trên (top ${s.top.toFixed(1)}) – phủ vùng đồng hồ/pin`);
  for (const k of s.kids) check(k.top >= s.sat - 0.5, `${tag}: "${k.s}" nằm dưới vùng safe-area (top ${k.top.toFixed(1)} < ${s.sat})`);
  check(s.opaque, `${tag}: nền thanh đặc (chữ cuộn không lộ dưới đồng hồ/pin)`);
  check(s.leak === 0, `${tag}: không có chữ nội dung lộ trong vùng đồng hồ/pin (${s.leak})`);
  check(s.overflow <= 1, `${tag}: thanh không tràn ngang (${s.overflow}px)`);
  const oneRow = s.kids.length > 0 && Math.max(...s.kids.map(k => k.top)) < Math.min(...s.kids.map(k => k.bottom)); // mọi phần tử chồng nhau theo chiều dọc = cùng một hàng
  check(!s.spInBar, `${tag}: tên người nói ở thẻ trình phát, không dồn lên thanh dính`);
  check(s.spCut <= 1, `${tag}: tên người nói hiện đủ (bị cắt ${s.spCut}px)`);
  check(s.ltrQ, `${tag}: khối đề tiếng Anh luôn LTR (RTL không đảo dấu câu)`);
  if (s.w > 360) check(s.chipCut <= 1, `${tag}: nhãn phần thi đủ chữ (bị cắt ${s.chipCut}px) – người nói co trước`);
  check(oneRow, `${tag}: thanh MỘT hàng (logo/phần thi/người nói/đồng hồ/Thoát cùng hàng: ${s.kids.map(k => k.s + '@' + Math.round(k.top)).join(' ')})`);
  check(s.h <= s.sat + 60 * s.fs, `${tag}: thanh gọn (cao ${s.h.toFixed(0)} px ≤ safe-area + 60 px × cỡ chữ ${s.fs})`);
}

// (2) cờ vs chữ: mọi dòng chữ của câu (trừ chính nút cờ) không cắt hộp nút cờ
const flagState = page => page.evaluate(() => {
  const out = [];
  for (const it of document.querySelectorAll('#lQs .lq-item')) {
    const f = it.querySelector(':scope > .qe-flag'); if (!f) { out.push({ n: it.dataset.item, noflag: 1 }); continue; }
    const fr = f.getBoundingClientRect(), hits = [];
    const tw = document.createTreeWalker(it, NodeFilter.SHOW_TEXT, { acceptNode: n => (f.contains(n) || !n.textContent.trim() || n.parentElement.closest('select,option,.lq-fb,[hidden]')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n; (n = tw.nextNode());) { const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width > 0 && r.right > fr.left + 1 && r.left < fr.right - 1 && r.bottom > fr.top + 1 && r.top < fr.bottom - 1) hits.push(n.textContent.trim().slice(-20)); }
    for (const c of it.querySelectorAll('input:not([type=radio]):not([type=checkbox]), select, label')) { if (c.contains(f)) continue; const r = c.getBoundingClientRect(); if (r.width > 0 && r.right > fr.left + 1 && r.left < fr.right - 1 && r.bottom > fr.top + 1 && r.top < fr.bottom - 1) hits.push('<' + c.tagName.toLowerCase() + '>'); }
    out.push({ n: it.dataset.item, w: fr.width, h: fr.height, hits });
  }
  return out;
});

if (ONLY_SHOTS) {
  const { ctx, page } = await openMock(390, { sat: 59 });
  await page.screenshot({ path: `${OUT}/mock-listen-390-top.png` });
  await page.evaluate(() => window.scrollTo(0, 520)); await page.waitForTimeout(200); await page.screenshot({ path: `${OUT}/mock-listen-390-scrolled.png` });
  await ctx.close(); await browser.close(); console.log('exam-frame: đã chụp ảnh vào ' + OUT); process.exit(0);
}

for (const w of [320, 375, 390, 430]) for (const rtl of [false, true]) for (const big of [false, true]) {
  const tag = `${w}px${rtl ? '·rtl' : ''}${big ? '·125%' : ''}`;
  const { ctx, page, errs } = await openMock(w, { rtl, big });
  checkBar(await barState(page, SAT), tag + ' chưa cuộn');
  await page.evaluate(() => window.scrollTo(0, 600)); await page.waitForTimeout(150);
  checkBar(await barState(page, SAT), tag + ' đang cuộn');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(100);
  const fl = await flagState(page);
  check(fl.length > 0, `${tag}: có câu hỏi để kiểm cờ`);
  for (const q of fl) {
    if (q.noflag) { check(false, `${tag}: câu ${q.n} thiếu nút cờ`); continue; }
    check(q.w >= 44 && q.h >= 44, `${tag}: câu ${q.n}: vùng chạm cờ ${q.w}×${q.h} ≥ 44×44`);
    check(!q.hits.length, `${tag}: câu ${q.n}: cờ đè chữ/ô (${q.hits.slice(0, 3).join(' | ')})`);
  }
  check(!errs.length, `${tag}: không lỗi JS (${errs.slice(0, 2).join(' | ')})`);
  if (w === 390 && !big) { await page.screenshot({ path: `${OUT}/mock-listen-${w}${rtl ? '-rtl' : ''}-top.png` }); await page.evaluate(() => window.scrollTo(0, 520)); await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}/mock-listen-${w}${rtl ? '-rtl' : ''}-scrolled.png` }); }
  await ctx.close();
}
{ // tối + tai thỏ 59 (ảnh như máy owner)
  const { ctx, page } = await openMock(390, { dark: true, sat: 59 });
  checkBar(await barState(page, 59), '390px·tối·59');
  await page.screenshot({ path: `${OUT}/mock-listen-390-dark-top.png` }); await page.evaluate(() => window.scrollTo(0, 520)); await page.waitForTimeout(150);
  checkBar(await barState(page, 59), '390px·tối·59 đang cuộn');
  await page.screenshot({ path: `${OUT}/mock-listen-390-dark-scrolled.png` }); await ctx.close();
}
await browser.close();
console.log(`${fails ? '✗' : '✓'} exam-frame: ${passes} kiểm tra đạt, ${fails} lỗi – safe-area thanh thi + cờ không đè chữ (320–430 px, RTL, 125 %)`);
process.exit(fails ? 1 : 0);
