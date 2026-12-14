// Cổng vùng an toàn app iPhone/Android: giả lập tai thỏ + thanh home thật (CDP Emulation.setSafeAreaInsetsOverride → env(safe-area-inset-*))
// và lớp html.native của app. Đỏ khi: chữ/nút nằm trong vùng thanh trạng thái (đầu trang và sau khi cuộn), nút cố định nằm trong vùng home, tràn ngang.
// Cảnh báo (không đỏ): nút bị cắt ngang mép, khoảng trống lớn phía trên nút thoát. Chạy trên CI (safe-area.yml). Dùng: node scripts/test/safe-area.mjs <base> <out>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { noProd } from './lib/no-prod.mjs';
// playwright ghim bằng lockfile riêng (scripts/ci/safe-area) – cần bản ≥ 1.55 cho giả lập safe-area
const { chromium } = createRequire(new URL('../ci/safe-area/package.json', import.meta.url))('playwright');

const BASE = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, ''), OUT = process.argv[3] || 'safearea-out';
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const INSETS = { ios: { top: 59, bottom: 34 }, android: { top: 32, bottom: 24 } };
const VPS = [{ w: 390, h: 844, os: 'ios', schemes: ['light', 'dark'] }, { w: 375, h: 812, os: 'ios', schemes: ['dark'] }, { w: 430, h: 932, os: 'ios', schemes: ['light'] }, { w: 390, h: 844, os: 'android', schemes: ['light'] }];
const inv = JSON.parse(fs.readFileSync('docs/ui-inventory.json', 'utf8')).routes.map(r => r.hash.replace(/^#\//, '')).filter(h => h !== 'handoff');
// Màn có bước bấm thêm (đúng màn chủ app chụp 11/12)
const PLAY = { 'practice/rhythm': '#rhGo', 'practice/blitz': '#blGo, #view .btn.primary', 'practice/match': null, 'practice/esx': null };
const ROUTES = [...new Set([...inv, ...Object.keys(PLAY), 'speaking/1', 'practice/learn'])];
const OWNER = new Set(['home', 'speak', 'speaking', 'speaking/1', 'practice/esx', 'practice/rhythm', 'practice/blitz', 'practice/match', 'quick', 'day/1']);
const only = process.env.SA_ROUTES ? process.env.SA_ROUTES.split(',') : null;

// Đo trong trang: chỉ tính phần tử THẬT SỰ hiện ra (elementFromPoint trúng chính nó) → nội dung trượt dưới dải che thanh trạng thái không bị tính.
const measure = ([sat, sab]) => {
  const W = innerWidth, H = innerHeight, bad = [], warn = [];
  const name = e => (e.tagName + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')).toLowerCase() + ' "' + (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 24) + '"';
  const content = e => /^(BUTTON|A|INPUT|SELECT|TEXTAREA|IMG|svg)$/.test(e.tagName) || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const shown = (e, x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
  const fixed = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  const sideScroll = e => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) if (/(auto|scroll)/.test(getComputedStyle(n).overflowX) && n.scrollWidth > n.clientWidth + 1) return true; return false; };
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('#saSim') || !content(e)) continue;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= H || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const x = Math.min(W - 1, Math.max(0, r.left + r.width / 2));
    // phần chữ/biểu tượng (không tính đệm): hộp nội dung của chính phần tử
    const pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0, top = r.top + pt, bot = r.bottom - pb;
    if (top < sat - 1 && bot > 1 && shown(e, x, Math.max(1, Math.min(sat - 1, (Math.max(top, 0) + Math.min(bot, sat)) / 2)))) bad.push({ rule: 'top', el: name(e), y: Math.round(top) });
    if (bot > H - sab + 1 && fixed(e) && shown(e, x, Math.min(H - 1, H - sab + 2))) bad.push({ rule: 'bottom', el: name(e), y: Math.round(bot) });
    if (/^(BUTTON|A|INPUT|SELECT)$/.test(e.tagName) && (r.right > W + 1 && r.left < W - 4) && cs.position !== 'absolute') warn.push({ rule: sideScroll(e) ? 'clip-scroll' : 'clip', el: name(e), x: Math.round(r.right) });
  }
  const dw = document.documentElement.scrollWidth;
  if (dw > W + 1) bad.push({ rule: 'hscroll', el: 'document', x: dw });
  if (scrollY === 0) {
    const x = document.querySelector('.lk-exitbar [data-exit], #view [data-exit], .mk-bar [data-exit]');
    if (x) { const t = x.getBoundingClientRect().top; if (t > sat + 70) warn.push({ rule: 'top-gap', el: name(x), y: Math.round(t) }); }
  }
  return { bad: bad.slice(0, 8), warn: warn.slice(0, 6) };
};

const guard = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('treo > ' + ms / 1000 + 's')), ms))]);
const DEADLINE = Date.now() + 22 * 60e3; // CI cho 30 phút: quá 22 phút thì ghi báo cáo phần đã đo, không để job bị huỷ mất ảnh
const LOG = []; // lỗi console của trang hiện tại (in khi sập để biết nguyên nhân)
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }), rows = []; let shots = 0; // micro/camera giả như máy thật đã cấp quyền (màn gọi, nói)
for (const vp of VPS) for (const scheme of vp.schemes) {
  const ins = INSETS[vp.os], tag = `${vp.os}${vp.w}-${scheme}`;
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, permissions: ['microphone', 'camera'], isMobile: true, hasTouch: true, colorScheme: scheme, locale: 'vi', reducedMotion: 'reduce' });
  await noProd(ctx);
  await ctx.addInitScript(os => {
    try { localStorage.setItem('lk.es', '1'); } catch (e) { /* riêng tư */ }
    // Chromium headless sập renderer khi SpeechRecognition.available({processLocally}) hỏi dịch vụ nhận dạng trên máy (màn #/call) – iPhone thật không có đường này
    try { if (window.SpeechRecognition && SpeechRecognition.available) SpeechRecognition.available = async () => 'unavailable'; } catch (e) { /* bỏ qua */ }
    if (/[?&]sanative=0/.test(location.search)) return; // lần thử chẩn đoán: bỏ lớp native
    const on = () => document.documentElement.classList.add('native', 'native-' + os);
    if (document.documentElement) on(); document.addEventListener('DOMContentLoaded', on);
  }, vp.os);
  let page;
  const open = async (sim = true, nat = true) => {
  page = await ctx.newPage(); LOG.length = 0;
  page.on('console', m => { if (m.type() === 'error') LOG.push(m.text().slice(0, 140)); }); page.on('pageerror', e => LOG.push('pageerror ' + String(e.message).slice(0, 140))); page.on('crash', () => LOG.push('renderer-crash'));
  const ev = page.evaluate.bind(page); page.evaluate = (...a) => guard(ev(...a), 25e3); const cdp = await ctx.newCDPSession(page);
  if (sim) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: ins.top, bottom: ins.bottom, left: 0, right: 0 } });
  await page.goto(`${BASE}/app/?sandbox=1&hl=vi${nat ? '' : '&sanative=0'}#/welcome/setup`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForSelector('#obNext, #go', { timeout: 8000 }).catch(() => {});
  for (let i = 0; i < 8 && !(await page.$('#go')) && (await page.$('#obNext')); i++) { await page.click('#obNext').catch(() => {}); await page.waitForTimeout(200); }
  await page.click('#go', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1500);
  // Mở một Ngày + bước đầu → thanh "Ngày n" đang chạy chuỗi (đúng trạng thái trong ảnh chủ app)
  await page.evaluate(() => { location.hash = '#/day/1'; }); await page.waitForSelector('#view a[href^="#/practice/"]', { timeout: 8000 }).catch(() => {});
  await page.click('#view a[href^="#/practice/"]', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200);
  };
  await open();
  for (const route of ROUTES) {
    if (only && !only.includes(route)) continue;
    if (Date.now() > DEADLINE) { rows.push({ tag, route, bad: [{ rule: 'budget', el: 'hết 22 phút – route chưa đo' }], warn: [] }); continue; }
    try {
    await page.evaluate(h => { document.getElementById('saSim')?.remove(); location.hash = '#/' + h; scrollTo(0, 0); }, route);
    await page.waitForTimeout(900);
    if (PLAY[route]) { await page.click(PLAY[route], { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(900); }
    await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}#toast{display:none!important}' }).catch(() => {});
    const m = await page.evaluate(measure, [ins.top, ins.bottom]).catch(e => { if (/crash/i.test(e.message)) throw e; return { bad: [], warn: [{ rule: 'measure', el: String(e.message).slice(0, 60) }] }; });
    const h = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight).catch(() => 0);
    if (h > 80) {
      await page.evaluate(y => scrollTo(0, y), Math.min(h, 320)); await page.waitForTimeout(150);
      const s = await page.evaluate(measure, [ins.top, ins.bottom]).catch(() => ({ bad: [] }));
      for (const b of s.bad) if (!m.bad.some(a => a.rule === b.rule && a.el === b.el)) m.bad.push({ ...b, scrolled: true });
      await page.evaluate(() => scrollTo(0, 0));
    }
    rows.push({ tag, route, ...m });
    if ((OWNER.has(route) && vp.w === 390 && vp.os === 'ios') || (m.bad.length && shots < 90)) {
      await page.evaluate(([t, b]) => { const d = document.createElement('div'); d.id = 'saSim'; d.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
        d.innerHTML = `<div style="position:absolute;inset:0 0 auto;height:${t}px;background:rgba(255,0,0,.18);font:700 16px sans-serif;color:#f33;padding:${Math.max(4, t / 2 - 8)}px 24px">9:41 <span style="float:right">▮▮▮ 80%</span></div><div style="position:absolute;inset:auto 0 0;height:${b}px;background:rgba(255,0,0,.18)"></div>`;
        document.body.appendChild(d); }, [ins.top, ins.bottom]).catch(() => {});
      await page.screenshot({ path: `${OUT}/shots/${tag}-${route.replace(/[^a-z0-9]+/gi, '_')}.jpg`, type: 'jpeg', quality: 60 }).catch(() => {}); shots++;
    }
    } catch (e) { // trang sập/treo: thử lại route đó KHÔNG giả lập inset – còn sập = lỗi app (đỏ), chạy được = giới hạn của bộ giả lập Chromium (cảnh báo)
      const why = LOG.slice(0, 4).join(' ‖ '); if (why) console.log('log trước khi sập:', tag, route, why);
      const probe = async (sim, nat) => { await guard(page.close(), 5e3).catch(() => {}); await open(sim, nat);
        return page.evaluate(h => { location.hash = '#/' + h; return new Promise(r => setTimeout(() => r(!!document.getElementById('view').innerText.trim()), 2500)); }, route).catch(() => false); };
      const alive = await probe(false, true), aliveNoNative = alive ? null : await probe(false, false);
      const hit = { rule: alive ? 'crash-sim' : 'crash', el: String(e.message).split('\n')[0].slice(0, 60) + (why ? ' · log: ' + why.slice(0, 160) : '') + (alive ? '' : ` · không-native: ${aliveNoNative ? 'chạy được' : 'cũng sập'}`) };
      rows.push({ tag, route, bad: alive ? [] : [hit], warn: alive ? [hit] : [] }); console.log(hit.rule, tag, route, hit.el);
      await page.close().catch(() => {}); await open();
    }
  }
  await ctx.close();
}
await browser.close();
const red = rows.filter(r => r.bad.length);
const count = rule => rows.reduce((n, r) => n + [...r.bad, ...r.warn].filter(x => x.rule === rule).length, 0);
const sum = `safe-area: ${rows.length} màn, đỏ ${red.length} · top ${count('top')} · bottom ${count('bottom')} · hscroll ${count('hscroll')} · cảnh báo clip ${count('clip')} / clip-scroll ${count('clip-scroll')} / top-gap ${count('top-gap')}`;
const line = r => `- ${r.tag} #/${r.route}: ${[...r.bad, ...r.warn].map(x => `${x.rule}${x.scrolled ? '(cuộn)' : ''} ${x.el} @${x.y ?? x.x ?? ''}`).join(' | ')}`;
fs.writeFileSync(`${OUT}/report.md`, `# ${sum}\n\n## Đỏ\n${red.map(line).join('\n')}\n\n## Cảnh báo\n${rows.filter(r => !r.bad.length && r.warn.length).map(line).join('\n')}\n`);
fs.writeFileSync(`${OUT}/summary.txt`, sum + '\n');
console.log(sum); for (const r of red.slice(0, 60)) console.log(line(r));
process.exit(red.length || !rows.length ? 1 : 0);
