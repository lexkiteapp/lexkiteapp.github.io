// D10 (nhân vật có trí nhớ): ảnh câu giáo viên theo ngữ cảnh, cờ tmem bật (?tmem=1) vs tắt (?tmem=0), 390/1280 sáng+tối.
// Bốn tình huống giả lập bằng trạng thái trước khi nạp js/teacher-mood.js: lost (lỡ chuỗi 2 ngày), back3 (nghỉ 4 ngày), ms (chuỗi 7 ngày = mốc), twoWrong (2 câu sai liền → TeacherMood.emit('answer')).
// Kiểm: ≤1 câu/màn (.tm-say hiện), câu không tràn khung/không đè nhân vật (.tslot/.tch), tắt thì không có câu. Chạy trên CI (workflow d10-shots.yml), KHÔNG chạy trên Mac.
// Chạy: node scripts/test/d10-shots.mjs <web> [out]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
import { serve, SEED } from './stitch-screens.mjs';
import { apiOffline } from './lib/api-offline.mjs';
const ROOT = path.resolve(process.argv[2] || 'web'), OUT = process.argv[3] || 'out/d10-shots';
fs.mkdirSync(OUT, { recursive: true });
// Trạng thái học: days = các ngày đã học tính từ hôm nay lùi (0 = hôm nay). Ghi thẳng stats.days (nguồn App.activeDays) và xoá cờ đã-xem của D10.
const STATE = async days => { const k = d => { const x = new Date(); x.setDate(x.getDate() - d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  App.state.stats.days = {}; for (const d of days) App.state.stats.days[k(d)] = 5; App.state.game.days = {}; App.state.game.frozen = {};
  for (const x of ['lk.d10', 'lk.d10ms', 'lk.d10gap']) localStorage.removeItem(x); return Object.keys(App.state.stats.days).length; };
const SCEN = { lost: { days: [2, 3, 4, 5], act: null }, back3: { days: [4, 5, 6, 7], act: null }, ms: { days: [0, 1, 2, 3, 4, 5, 6], act: null }, twoWrong: { days: [0, 1], act: 'wrong2' } };
const INFO = () => { const e = document.querySelector('.tm-say'), vis = e && !e.hidden, r = vis ? e.getBoundingClientRect() : null, ch = [...document.querySelectorAll('#view .tslot, #view .tch')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
  const over = r ? ch.some(c => !(r.right <= c.left || r.left >= c.right || r.bottom <= c.top || r.top >= c.bottom)) : false;
  return { shown: !!vis, count: document.querySelectorAll('.tm-say:not([hidden])').length, text: vis ? e.innerText.replace(/\s+/g, ' ').trim() : '', rect: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null,
    inView: r ? r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight : null, topClear: r ? r.top > 120 : null, // bong bóng ở dưới, không che tiêu đề/thanh trên
    overCta: r ? [...document.querySelectorAll('#view a.btn, #view button, #view .btn')].filter(x => x.offsetParent && x.getBoundingClientRect().height > 30 && /primary|cta|st-btn/.test(x.className + ' ' + (x.parentElement || {}).className)).some(c => { const q = c.getBoundingClientRect(); return !(r.right <= q.left || r.left >= q.right || r.bottom <= q.top || r.top >= q.bottom); }) : null,
    btns: vis ? [...e.querySelectorAll('button')].map(b => { const q = b.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height)]; }) : [], pe: vis ? getComputedStyle(e).pointerEvents : '', overChar: over, chars: ch.length, hOverflow: document.documentElement.scrollWidth > innerWidth + 1, hash: location.hash }; };
const VPS = { m390: { width: 390, height: 844 }, d1280: { width: 1280, height: 800 } };
const browser = apiOffline(await chromium.launch()); const index = []; let n = 0;
for (const sc of Object.keys(SCEN)) for (const arm of ['on', 'off']) for (const vp of Object.keys(VPS)) for (const scheme of ['light', 'dark']) {
  const name = `${sc}-${arm}-${vp}-${scheme}`, rec = { name, sc, arm, vp, scheme };
  const ctx = await browser.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block' });
  try {
    await serve(ctx, ROOT);
    await ctx.addInitScript(a => { try { Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true }); } catch (e) { /* không có */ } localStorage.setItem('lk.tmem', a === 'on' ? '1' : '0'); }, arm);
    const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    const url = h => `https://lk.test/app/?hl=en#/${h}`;
    const dbg = async tag => { fs.writeFileSync(path.join(OUT, `${name}-${tag}.html`), (await page.content()).slice(0, 200000)); await page.screenshot({ path: path.join(OUT, `${name}-${tag}.png`) }).catch(() => {}); rec[tag] = await page.evaluate(() => ({ hash: location.hash, mood: typeof window.TeacherMood, lines: typeof window.TeachLines, d10: localStorage.getItem('lk.d10'), d10gap: localStorage.getItem('lk.d10gap'), tmem: localStorage.getItem('lk.tmem'), ctx: window.TeacherMood && TeacherMood.context ? TeacherMood.context() : null, busy: window.TeacherMood && TeacherMood.busy ? TeacherMood.busy() : null, modal: (document.querySelector('#modal:not([hidden]), dialog[open]') || {}).outerHTML || '', streak: App.streak(), lost: App.streakLost && App.streakLost(), days: Object.keys(App.state.stats.days || {}).sort() })).catch(e => String(e)); };
    await page.goto(url('home'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.saveSettings && window.Core, null, { timeout: 30000 }); await page.evaluate(SEED);
    await page.goto(url('deck'), { waitUntil: 'load' }); await page.waitForFunction(() => window.App && App.state && App.activeDays, null, { timeout: 30000 }); await page.waitForTimeout(800);
    rec.days = await page.evaluate(STATE, SCEN[sc].days);
    await page.evaluate(() => App.loadScript('js/teacher-mood.js')); // nạp sau khi gieo trạng thái → tự xét ngữ cảnh ở trang hiện tại (không phải trang chủ/bài học)
    if (SCEN[sc].act === 'wrong2') await page.evaluate(() => { TeacherMood.emit('answer', { ok: false }); TeacherMood.emit('answer', { ok: false }); });
    // Câu cố ý IM khi có hộp thoại (busy): ca lost trùng điều kiện cứu chuỗi → hộp "Kit" offerRescue mở → không có câu là ĐÚNG. Chụp lúc còn hộp (kỳ vọng: không câu), rồi đóng hộp và gọi say('lost') để kiểm bố cục.
    if (arm === 'on') await page.waitForSelector('.tm-say:not([hidden])', { timeout: sc === 'lost' ? 4000 : 8000 }).catch(() => {}); else await page.waitForTimeout(3500); // đối chứng: chờ đủ lâu để chắc chắn không có câu
    rec.withModal = await page.evaluate(() => { const m = [...document.querySelectorAll('#modal:not([hidden]), dialog[open]')]; return { modals: m.length, shown: !!document.querySelector('.tm-say:not([hidden])') }; });
    rec.modal = rec.withModal.modals;
    if (rec.modal) { await page.screenshot({ path: path.join(OUT, `${name}-with-modal.png`) }); await page.evaluate(c => { document.querySelectorAll('#modal:not([hidden]), dialog[open]').forEach(x => { x.hidden = true; x.removeAttribute('open'); }); if (window.TeacherMood && TeacherMood.say) TeacherMood.say(c, { n: 7 }); }, sc); }
    if (arm === 'on') await page.waitForSelector('.tm-say:not([hidden])', { timeout: 5000 }).catch(async () => { await dbg('debug'); });
    await page.waitForTimeout(400);
    Object.assign(rec, await page.evaluate(INFO), { jsErrors: errs.slice(0, 3) });
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    n++; console.log('✓', name, 'shown', rec.shown, 'count', rec.count, 'over', rec.overChar, JSON.stringify(rec.text));
  } catch (e) { rec.error = String(e && e.message || e).slice(0, 300); console.error('✗', name, rec.error); }
  index.push(rec); await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
const bad = index.filter(r => !r.error && ((r.withModal && r.withModal.modals && r.withModal.shown) || (r.arm === 'on' ? !r.shown || r.count > 1 || r.overChar || r.inView === false || r.topClear === false || r.overCta || r.hOverflow || (r.btns || []).some(b => b[0] < 44 || b[1] < 44) || r.pe !== 'none' : r.shown)));
const md = ['# D10 shots', '', '| name | hiện | số câu | đè nhân vật | che CTA | trong khung | cách thanh trên | nút | modal | cuộn ngang | lỗi |', '|---|---|---|---|---|---|---|---|---|---|---|']; for (const r of index) md.push(`| ${r.name} | ${r.shown} | ${r.count} | ${r.overChar} | ${r.overCta} | ${r.inView} | ${r.topClear} | ${JSON.stringify(r.btns)} | ${r.modal} | ${r.hOverflow} | ${r.error || (r.jsErrors || []).join(';')} |`);
md.push('', '## Câu (390 sáng, cờ bật)', ''); for (const r of index.filter(x => x.vp === 'm390' && x.scheme === 'light' && x.arm === 'on')) md.push(`- ${r.sc}: ${r.text}`);
if (bad.length) md.push('', '## Vi phạm', '', ...bad.map(r => `- ${r.name}: shown=${r.shown} count=${r.count} over=${r.overChar} inView=${r.inView} topClear=${r.topClear} overCta=${r.overCta} btns=${JSON.stringify(r.btns)} hOverflow=${r.hOverflow}`));
fs.writeFileSync(path.join(OUT, 'index.md'), md.join('\n')); console.log(`${n} bộ ảnh, ${bad.length} vi phạm`); if (!n) process.exit(1);
