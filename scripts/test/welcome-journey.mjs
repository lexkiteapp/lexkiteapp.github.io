// 🌟 Hành trình Welcome + thiết lập lần đầu trên trình duyệt thật (Playwright, CI: journey-e2e.yml job web, không chạy trên Mac): từng dòng của docs/specs/welcome.md.
// Hermetic: serve() chặn mọi host ngoài, ?sandbox=1 / tài khoản giả, không tài khoản thật. Phần logic chạy nhanh trong npm test: welcome-flow.mjs.
// Chạy: node scripts/test/welcome-journey.mjs [--root dist]
import { chromium } from 'playwright';
import { serve } from './stitch-screens.mjs';

const A = process.argv.slice(2), ROOT = A.includes('--root') ? A[A.indexOf('--root') + 1] : 'web', O = 'https://lk.test', Q = '/app/?sandbox=1&hl=vi';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
const browser = await chromium.launch();
const open = async (hash, { q = Q, seed = {}, init, vp = { width: 390, height: 844 } } = {}) => {
  const ctx = await browser.newContext({ viewport: vp, ignoreHTTPSErrors: true, serviceWorkers: 'block' });
  await serve(ctx, ROOT);
  await ctx.addInitScript(s => { try { if (!sessionStorage.getItem('__wj')) { sessionStorage.setItem('__wj', '1'); for (const k in s) localStorage.setItem(k, s[k]); } } catch (e) { /* bỏ qua */ } }, seed);
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
  await page.goto(O + q + hash, { waitUntil: 'load' });
  return { ctx, page, errs, hash: () => page.evaluate(() => location.hash), ready: () => page.waitForFunction(() => window.App && App.routeToken && App.routeToken() > 0 && App.drawn().tok > 0, null, { timeout: 30000 }) };
};
const ONB = { 'sbx.settings': JSON.stringify({ onboarded: true }) };
const see = (page, s, timeout = 15000) => page.waitForSelector(s, { state: 'visible', timeout }).then(() => true).catch(() => false);
const hashIs = (page, re, timeout = 8000) => page.waitForFunction(r => new RegExp(r).test(location.hash), re.source, { timeout }).then(() => true).catch(() => false);
const steps = async page => { for (let i = 0; i < 8 && !(await page.$('#go')); i++) { await page.click('#obNext'); await sleep(200); } };
const answerPlacement = async page => { await page.click('#go'); await page.waitForSelector('.pl-wrap .option', { timeout: 30000 }); /* #1942: Bắt đầu chờ gói words+grammar; màn giới thiệu cũng có class .pl-result */ for (let i = 0; i < 30 && !(await page.$('.pl-result .pl-rings')); i++) { const o = page.locator('.pl-wrap .option[data-k]:not([data-k="-1"])'); if (await o.count()) await o.nth(i % 2).click().catch(() => {}); await sleep(450); } };

// ---- 0. App iOS/Android (Capacitor) mở lần đầu: Welcome, không bao giờ vào/hiện blog (chủ 5/11) ----
{
  const nav = []; const P = await open('', { init: () => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; } });
  P.page.on('framenavigated', f => nav.push(f.url())); P.page.on('request', r => { if (/\/blog\//.test(r.url()) && r.isNavigationRequest()) nav.push(r.url()); });
  ok(await see(P.page, '#wCard'), 'app (Capacitor) mở lần đầu → Welcome');
  ok(await P.hash() === '#/welcome', 'app: hash = #/welcome');
  await sleep(1500);
  ok(!nav.some(u => /\/blog\//.test(u)), 'app: không điều hướng vào blog lúc mở đầu');
  ok(await P.page.evaluate(() => { const a = document.querySelector('.w-nav a[data-blog]'); return !a || a.hidden || !a.getClientRects().length; }), 'app: Welcome không hiện lối vào blog');
  await P.ctx.close();
}

// ---- 1. Người mới: / → Welcome → đủ các bước → Hôm nay ----
{
  const P = await open('', {});
  ok(await see(P.page, '#wCard'), 'người mới mở /app/ → Welcome');
  ok(await P.hash() === '#/welcome', 'hash = #/welcome');
  await P.page.click('.w-cta a[href="#/welcome/setup"]');
  ok(await see(P.page, '#obNext'), 'Bắt đầu → thiết lập');
  ok(/s=goal/.test(await P.hash()), 'bước 1 có hash riêng');
  await P.page.click('[data-track]'); await sleep(300);
  await P.page.click('#obNext'); await see(P.page, '[data-lv]');
  ok(/Day 1|Ngày 1/.test(await P.page.evaluate(() => (document.querySelector('#go') || {}).innerText || '')), 'bước trình độ: chưa chạm gì, nút chính là Bắt đầu Ngày 1 (mặc định từ cơ bản)');
  await P.page.click('[data-lv]:not([data-lv="test"])');
  await steps(P.page); await P.page.click('#go');
  ok(await hashIs(P.page, /^#\/practice\/[a-z]+\?src=topic%3A/, 15000), 'xong thiết lập → vào THẲNG bài 1 (bước đầu của Ngày 1), không dừng ở trang tổng: ' + await P.hash());
  ok(await P.page.evaluate(() => !!localStorage.getItem('vb.daySess')), 'giữ phiên buổi học (thanh Ngày 1 trên bài)');
  ok(await P.page.evaluate(() => sessionStorage.getItem('lk.onbPick') === null), 'xóa lk.onbPick');
  // Back hệ thống ngay sau thiết lập: một lần là ra khỏi luồng, không đi qua hash các bước, không kẹt Welcome (docs/specs/welcome.md)
  await P.page.goBack({ waitUntil: 'load' }).catch(() => {}); await sleep(700);
  ok(!/welcome/.test(await P.page.evaluate(() => location.href)), 'Back từ Ngày 1: không về thiết lập/Welcome');
  await P.page.goForward({ waitUntil: 'load' }).catch(() => {}); await sleep(800);
  await P.page.evaluate(() => { location.hash = '#/home'; }); await sleep(800);
  await P.page.locator('#view h1, #view .card, #view [data-blk]').first().waitFor({ timeout: 8000 }).catch(() => {}); // runner chậm: đợi view vẽ (trước: ngủ cố định 800 ms → đỏ lẻ 15/12, rerun xanh)
  ok(await P.page.locator('#view h1, #view .card, #view [data-blk]').count() > 0 && !/welcome/.test(await P.hash()), 'Hôm nay vẽ được');
  ok(!P.errs.length, 'không lỗi JS: ' + P.errs.join(' | '));
  await P.ctx.close();
}
// ---- 2. Đã đăng nhập, có dữ liệu ----
for (const [h, to] of [['#/welcome', /^#\/home/], ['#/start', /^#\/home/], ['#/signup', /^#\/home/], ['#/setup', /^#\/home/], ['#/welcome/setup', /^#\/home/]]) {
  const P = await open(h, { seed: ONB });
  ok(await hashIs(P.page, to), `có dữ liệu: ${h} → #/home`);
  ok(await P.page.evaluate(() => history.length) <= 2, `${h}: thay bằng replace, không chồng lịch sử`);
  await P.ctx.close();
}
{
  const P = await open('#/home', { seed: ONB }); await P.ready();
  await P.page.evaluate(() => { App.state.user = { uid: 'fake' }; location.hash = '#/welcome/login'; }); // tài khoản giả chỉ trong bộ nhớ
  ok(await hashIs(P.page, /^#\/me/), 'đã đăng nhập + có dữ liệu: /login → #/me');
  await P.ctx.close();
}
// ---- 3. Có tiến độ, chưa đăng nhập ----
{
  const P = await open('#/welcome/login', { seed: ONB });
  ok(await see(P.page, '#wCard') && /welcome\/login/.test(await P.hash()), 'có tiến độ, chưa đăng nhập: /login → Welcome');
  ok(await P.page.locator('#loginH.hl, #loginW.hl').count() === 1 && await P.page.evaluate(() => document.activeElement && /^login/.test(document.activeElement.id)), 'nút Đăng nhập nổi + có focus');
  await P.ctx.close();
}
// ---- 4. Deep link người mới ----
for (const h of ['#/tests', '#/dict/hello']) {
  const P = await open(h);
  await sleep(1500);
  ok(await P.hash() === h, 'deep link giữ nguyên ' + h);
  await P.ctx.close();
}
// ---- 5. Đổi ngôn ngữ giữa chừng + Back/Esc ----
{
  const P = await open('#/welcome/setup');
  await see(P.page, '#obNext');
  await P.page.click('[data-track=toeic]'); await sleep(300);
  await P.page.click('#obNext'); await see(P.page, '[data-lv]');
  // P1-11: luồng đầu chỉ goal + level (level là bước cuối, nút #go) → đổi ngôn ngữ ở level
  await P.page.click('[data-lv]:not([data-lv="test"])'); await sleep(150);
  ok(await see(P.page, '#go') && !(await P.page.$('#obNext')), 'level là bước cuối: nút Bắt đầu (#go)');
  const before = await P.page.evaluate(() => JSON.parse(sessionStorage.getItem('lk.onbPick')));
  await Promise.all([P.page.waitForNavigation({ waitUntil: 'load' }), P.page.evaluate(() => I18N.set('en'))]);
  await see(P.page, '[data-lv]');
  const after = await P.page.evaluate(() => JSON.parse(sessionStorage.getItem('lk.onbPick')));
  ok(/s=level/.test(await P.hash()) && await P.page.evaluate(() => I18N.lang()) === 'en', 'đổi ngôn ngữ: về đúng bước, đúng tiếng');
  ok(after.track === 'toeic' && after.lv === before.lv && after.lv, 'giữ đủ lựa chọn sau tải lại');
  // Back hệ thống / Esc / nút lùi: mỗi lần đúng 1 bước. Tải lại làm history.state còn nguyên nên Back vẫn về bước trước
  await P.page.goBack(); ok(await hashIs(P.page, /s=goal/) && await see(P.page, '[data-track=toeic]'), 'Back hệ thống lùi 1 bước');
  await P.page.click('#obNext'); await see(P.page, '[data-lv]');
  await P.page.keyboard.press('Escape'); ok(await hashIs(P.page, /s=goal/) && await see(P.page, '[data-track=toeic]'), 'Esc lùi 1 bước');
  await P.page.click('#onbBack'); ok(await hashIs(P.page, /^#\/welcome\/?(\?|$)/) && await see(P.page, '#wCard'), 'Back ở bước đầu → Welcome');
  await P.ctx.close();
}
// ---- 6. Bài đầu vào từ Welcome → thiết lập, trình độ ghi sẵn ----
{
  const P = await open('#/welcome');
  await see(P.page, 'a[href="#/placement"]');
  await P.page.click('a[href="#/placement"]:visible'); await see(P.page, '#go');
  await P.page.click('#go'); await see(P.page, '.pl-wrap .option');
  await P.page.click('#plX'); ok(await hashIs(P.page, /^#\/welcome/), 'thoát bài đầu vào (chưa trả lời) → về Welcome');
  await P.page.click('a[href="#/placement"]:visible'); await see(P.page, '#go');
  await answerPlacement(P.page);
  ok(await see(P.page, '.pl-result a[href="#/welcome/setup"]', 30000), 'kết quả: nút cuối đi #/welcome/setup');
  ok(await P.page.evaluate(() => !App.state.game.xp && App.state.settings.plXpDue === 1), 'chưa thiết lập: XP hoãn (chưa thành "có dữ liệu")');
  await P.page.click('.pl-result a[href="#/welcome/setup"]');
  ok(await see(P.page, '#obNext') && /welcome\/setup/.test(await P.hash()), 'vào thiết lập, không bị đẩy về Home');
  await P.page.click('[data-track=ielts]').catch(() => {}); await sleep(250);
  await P.page.click('#obNext'); await see(P.page, '[data-lv]');
  const stage = await P.page.evaluate(() => App.state.settings.placement.stage);
  ok(await P.page.locator(`[data-lv=${stage}][aria-checked=true]`).count() === 1, 'trình độ ghi sẵn từ kết quả: ' + stage);
  ok(await see(P.page, '#go') && !(await P.page.$('#obNext')), 'không hỏi thêm: trình độ đã chọn sẵn, nút Bắt đầu đi thẳng bài 1');
  await steps(P.page); await P.page.click('#go');
  ok(await hashIs(P.page, /^#\/practice\/[a-z]+\?src=topic%3A/, 15000), 'xong thiết lập → vào THẲNG bài 1 (bước đầu của Ngày 1), không dừng ở trang tổng: ' + await P.hash());
  ok(await P.page.evaluate(() => !!localStorage.getItem('vb.daySess')), 'giữ phiên buổi học (thanh Ngày 1 trên bài)');
  await sleep(500);
  ok(await P.page.evaluate(() => App.state.game.xp >= 20 && !App.state.settings.plXpDue), 'XP bài đầu vào cộng sau khi thiết lập');
  await P.ctx.close();
}
// ---- 6b. Lời mời bài đầu vào trong thiết lập (chưa chọn trình độ): Bỏ qua → vào thẳng bài 1 / làm xong → nút chính "Bắt đầu học" vào bài 1, Hôm nay vẫn có ----
for (const done of [false, true]) {
  const P = await open('#/welcome/setup');
  await see(P.page, '#obNext'); await P.page.click('[data-track]'); await sleep(250);
  await steps(P.page); await P.page.click('[data-lv="test"]'); await sleep(250); await P.page.click('#go');
  ok(await hashIs(P.page, /^#\/placement/, 15000) && await see(P.page, '#plSkip') && await see(P.page, '.pl-inv .tslot'), 'chọn "Làm bài kiểm tra đầu vào" → lời mời 5 phút có Ama + Bỏ qua');
  if (done) {
    await answerPlacement(P.page);
    ok(await see(P.page, '.pl-result a[href="#/home"]', 30000), 'làm xong: kết quả có nút về Hôm nay');
    ok(await P.page.evaluate(() => { const a = document.querySelector('.pl-cta .btn.primary'); return !!a && a.id === 'plStart' && a.getAttribute('href') === '#/day/go' && document.activeElement === a; }), 'làm xong: nút chính "Bắt đầu học" vào thẳng bài 1, được focus');
    ok(await P.page.evaluate(() => { const s = App.state.settings, T = window.Tracks; return !!(s.placement && T && T.start(T.TR[s.tracks.cur])); }), 'kết quả gán chặng của gói');
    await P.page.click('.pl-result a[href="#/home"]');
    ok(await hashIs(P.page, /^#\/home$/, 8000) && await P.page.locator('#view h1, #view .card, #view [data-blk]').count() > 0, 'làm xong → Hôm nay vẽ được');
  } else {
    await P.page.click('#plSkip');
    ok(await hashIs(P.page, /^#\/practice\/[a-z]+\?src=topic%3A/, 8000), 'Bỏ qua → vào thẳng bài 1 của chặng đầu: ' + await P.hash());
  }
  ok(await P.page.evaluate(() => Object.keys(App.state.cards).length > 0 && !sessionStorage.getItem('lk.plInv')), 'có bộ thẻ, lời mời đã xóa');
  ok(!P.errs.length, 'không lỗi JS: ' + P.errs.join(' | '));
  await P.ctx.close();
}
// ---- 7. #/style: Back về Welcome ----
{
  const P = await open('#/welcome');
  await see(P.page, 'a[href="#/style"]');
  await P.page.click('a[href="#/style"]:visible'); ok(await hashIs(P.page, /^#\/style/), 'mở #/style');
  await P.page.goBack(); ok(await hashIs(P.page, /^#\/welcome/) && await see(P.page, '#wCard'), '#/style: Back về Welcome');
  await P.ctx.close();
}
// ---- 8. Thẻ thử nhanh ----
{
  const P = await open('#/welcome');
  await see(P.page, '#wFront');
  await P.page.click('#wFront:visible'); ok(await see(P.page, '#wBack'), 'lật thẻ');
  await P.page.click('[data-wg=good]:visible'); ok(await see(P.page, '#wDone'), 'chấm → #wDone');
  await P.page.click('#wDone a[href="#/welcome/setup"]:visible'); ok(await see(P.page, '#obNext'), '#wDone → thiết lập');
  await P.ctx.close();
}
// ---- 9. Canh khởi động: indexedDB.open không bao giờ trả lời (không sandbox: dữ liệu thật đi qua IndexedDB) ----
{
  const P = await open('', { q: '/app/?hl=vi', init: () => { IDBFactory.prototype.open = () => ({}); } });
  ok(await see(P.page, '#view .err-state [data-retry]', 12000), '8 s chưa vẽ → thẻ lỗi có Thử lại');
  ok(await P.page.locator('#view .err-state a[href="#/home"]').count() === 0, 'không có lối về vô dụng khi app chưa khởi động');
  await Promise.all([P.page.waitForNavigation({ waitUntil: 'load', timeout: 15000 }).catch(() => {}), P.page.click('[data-retry]')]);
  ok(await P.page.evaluate(() => performance.getEntriesByType('navigation')[0].type === 'reload'), 'Thử lại = tải lại trang');
  await P.ctx.close();
}
// ---- 10. P1-11 (04/12): từ "Bắt đầu" ở Welcome tới câu hỏi đầu của Bài 1 ≤ 5 chạm – điện thoại + máy tính, đủ 15 ngôn ngữ; phễu onb_s_* vẫn đo ----
for (const [li, hl] of ['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'].entries()) for (const dev of ['phone', 'desk']) {
  const P = await open('', { q: `/app/?sandbox=1&hl=${hl}`, vp: dev === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 800 } }), pg = P.page, tag = `${hl}/${dev}`;
  let taps = 0; const tap = async s => { await pg.locator(s).first().click(); taps++; await sleep(250); };
  const vis = s => pg.locator(s).first().isVisible().catch(() => false);
  if (!(await see(pg, 'a[href="#/welcome/setup"]:visible', 20000))) { ok(false, `${tag}: Welcome không có nút Bắt đầu`); await P.ctx.close(); continue; }
  await P.ready(); await pg.evaluate(() => { const h0 = App.habTrack; window.__ev = []; App.habTrack = (e, ...a) => { window.__ev.push(e); return h0 ? h0(e, ...a) : undefined; }; });
  await tap('a[href="#/welcome/setup"]:visible');
  for (let i = 0; i < 10 && !/^#\/practice\//.test(await P.hash()); i++) { // đi đường ngắn nhất: giữ lựa chọn sẵn, Tiếp tục / nút chính / Bỏ qua lời mời kiểm tra
    await sleep(300);
    if (await vis('#obNext')) await tap('#obNext'); else if (await vis('#plSkip')) await tap('#plSkip'); else if (await vis('#go')) await tap('#go'); else await sleep(500);
  }
  const atQ = await hashIs(pg, /^#\/practice\//, 15000) && await see(pg, '.study-wrap', 15000);
  ok(atQ && taps <= 5, `${tag}: Welcome → câu đầu Bài 1 trong ${taps} chạm (≤ 5): ${await P.hash()}`);
  if (!li) { const ev = await pg.evaluate(() => window.__ev); ok(['onb_s_goal', 'onb_s_level', 'onb_done'].every(e => ev.includes(e)), `${tag}: phễu vẫn đo onb_s_goal/onb_s_level/onb_done: ${ev.join(',')}`); }
  ok(!P.errs.length, `${tag}: không lỗi JS: ${P.errs.join(' | ')}`);
  await P.ctx.close();
}
// ---- 11. fl60 (15/12, thử nghiệm đảo P1-11 có đo – docs/specs/welcome.md §Thử nghiệm fl60): chạy CẢ HAI nhánh cờ; chờ phần tử có timeout, không ngủ cố định ----
// bật: Bắt đầu → bài 60 giây (chưa hỏi mục tiêu) → thiết lập → Bài 1 giống đối chứng (từ nội dung, không mở bằng mạo từ) · tắt (kill switch vb.flag.fl60=0): luồng P1-11 ≤ 5 chạm, không thấy bài 60 giây
{ const SH = A.includes('--shots') ? A[A.indexOf('--shots') + 1] : '', fs = await import('node:fs'); if (SH) fs.mkdirSync(SH, { recursive: true });
  for (const fl of ['1', '0']) for (const dev of ['phone', 'desk']) {
    const P = await open('', { seed: { 'vb.flag.fl60': fl }, vp: dev === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 800 } }), pg = P.page, tag = `fl60=${fl}/${dev}`;
    const shot = async k => { if (SH) await pg.screenshot({ path: `${SH}/fl60-${fl}-${dev === 'phone' ? 390 : 1280}-${k}.png` }).catch(() => {}); };
    let taps = 0; const tap = async s => { await pg.locator(s).first().click({ timeout: 10000 }); taps++; };
    const vis = s => pg.locator(s).first().isVisible().catch(() => false);
    if (!(await see(pg, 'a[href="#/welcome/setup"]:visible', 20000))) { ok(false, `${tag}: Welcome không có nút Bắt đầu`); await P.ctx.close(); continue; }
    await P.ready(); await tap('a[href="#/welcome/setup"]:visible');
    const first = await Promise.race([see(pg, '#flCh', 15000).then(v => v && 'fl'), see(pg, '#obNext', 15000).then(v => v && 'onb')]);
    if (fl === '1') {
      ok(first === 'fl' && !(await vis('#obNext')), `${tag}: Bắt đầu → bài 60 giây TRƯỚC khi hỏi mục tiêu/trình độ (${first})`);
      await shot('1-lesson');
      for (let q = 0; q < 5 && !(await vis('#flGo')); q++) { // mỗi câu: chạm lần lượt tới khi đúng (sai thì nút khoá, không phạt), chờ câu kế/màn kết
        const at = await pg.evaluate(() => +((document.querySelector('.fl [role=progressbar]') || {}).getAttribute ? document.querySelector('.fl [role=progressbar]').getAttribute('aria-valuenow') : -1));
        for (let k = 0; k < 3 && !(await pg.locator('#flCh button.right').count()); k++) { const b = pg.locator(`#flCh button[data-k="${k}"]:not([disabled])`); if (await b.count()) await b.click({ timeout: 5000 }).catch(() => {}); }
        await pg.waitForFunction(n => !!document.querySelector('#flGo') || +((document.querySelector('.fl [role=progressbar]') || { getAttribute: () => -1 }).getAttribute('aria-valuenow')) > n, at, { timeout: 8000 }).catch(() => {});
      }
      ok(await see(pg, '#flGo', 8000), `${tag}: xong 5 câu → màn chúc mừng`); await shot('2-done');
      await tap('#flGo');
      ok(await see(pg, '#obNext', 15000) && /s=goal/.test(await P.hash()), `${tag}: sau bài 60 giây → thiết lập từ bước mục tiêu: ${await P.hash()}`); await shot('3-setup');
      ok(await pg.evaluate(() => localStorage.getItem('vb.firstLessonDone') === '1'), `${tag}: đánh dấu đã làm bài 60 giây (không hiện lại)`);
    } else ok(first === 'onb' && !(await vis('#flCh')), `${tag}: cờ tắt → thẳng thiết lập, không bài 60 giây (${first})`);
    for (let i = 0; i < 10 && !/^#\/practice\//.test(await P.hash()); i++) { // đường ngắn nhất tới Bài 1 như mục 10; chờ nút kế xuất hiện thay vì ngủ cố định
      await pg.waitForSelector('#obNext:visible, #plSkip:visible, #go:visible', { timeout: 8000 }).catch(() => {});
      if (/^#\/practice\//.test(await P.hash())) break;
      if (await vis('#obNext')) await tap('#obNext'); else if (await vis('#plSkip')) await tap('#plSkip'); else if (await vis('#go')) await tap('#go');
      await pg.waitForFunction(h => location.hash !== h || !document.querySelector('#obNext, #plSkip, #go'), await P.hash(), { timeout: 5000 }).catch(() => {});
    }
    const atQ = await hashIs(pg, /^#\/practice\//, 15000) && await see(pg, '.study-wrap', 15000);
    await shot('4-lesson1');
    if (atQ && await see(pg, '.study-wrap .wi-word', 8000)) { const w1 = (await pg.locator('.study-wrap .wi-word').first().textContent().catch(() => '')).trim().toLowerCase(); ok(w1 && !/^(a|an|the|and|to|of|in|is|it|be)$/.test(w1), `${tag}: Bài 1 mở bằng từ nội dung, không phải từ chức năng: "${w1}"`); }
    if (fl === '0') ok(atQ && taps <= 5, `${tag}: đối chứng giữ P1-11 – Welcome → câu đầu Bài 1 trong ${taps} chạm (≤ 5): ${await P.hash()}`);
    else {
      ok(atQ, `${tag}: sau thiết lập vào thẳng Bài 1: ${await P.hash()}`);
    }
    ok(!P.errs.length, `${tag}: không lỗi JS: ${P.errs.join(' | ')}`);
    await P.ctx.close();
  } }
await browser.close();
console.log(fails ? `✗ welcome-journey: ${fails}/${n} đỏ` : `✓ welcome-journey: ${n} kiểm`);
process.exit(fails ? 1 : 0);
