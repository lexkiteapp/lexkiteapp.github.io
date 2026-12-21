// ♿ Giảm chuyển động (prefers-reduced-motion: reduce): cuộn "mượt" do JS gọi phải thành nhảy thẳng (WCAG 2.3.3; người rối loạn tiền đình).
// Lỗi thật: 31 lời gọi scrollIntoView/scrollTo({ behavior: 'smooth' }) ở 19 file màn học (đề đọc/nghe, ngữ pháp, phát âm, viết…) không xét cài đặt này –
// luật CSS toàn cục (style.css: animation/transition none) không chặn được behavior truyền từ JS. Nay UI.calmScroll (ui.js) chặn ở một chỗ.
// (1) hành vi của UI.calmScroll trên cửa sổ giả, cài đặt + lời gọi ngẫu nhiên có hạt giống; (2) app thật đã gắn; (3) cổng tĩnh: không tự gọi cuộn mượt bằng đường khác.
// Chạy: node scripts/test/calm-scroll.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { bootApp } from './lib/app-dom.mjs';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad <= 8) console.log('✗', m); } };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261222), pick = a => a[Math.floor(R() * a.length)];
const { w, errors } = await bootApp({ ls: { 'lk.ux1': '0' } }), UI = w.UI;
ok(typeof UI.calmScroll === 'function', 'UI.calmScroll có trong ui.js');
// (1) cửa sổ giả: ghi lại đối số tới hàm gốc
const mk = () => { const calls = [], spy = k => function (...a) { calls.push({ k, a, self: this }); return k; }; const mq = { matches: false };
  const fw = { matchMedia: () => mq, Element: { prototype: { scrollIntoView: spy('siv'), scrollTo: spy('est'), scrollBy: spy('esb') } }, scrollTo: spy('wst'), scrollBy: spy('wsb') }; return { fw, mq, calls }; };
if (typeof UI.calmScroll === 'function') {
  const { fw, mq, calls } = mk(); ok(UI.calmScroll(fw) === true, 'calmScroll(w) gắn được');
  const before = [fw.Element.prototype.scrollIntoView, fw.scrollTo]; UI.calmScroll(fw);
  ok(before[0] === fw.Element.prototype.scrollIntoView && before[1] === fw.scrollTo, 'gọi lại không bọc chồng lần hai');
  const ARGS = [() => ({ behavior: 'smooth', block: 'center' }), () => ({ behavior: 'smooth', top: 0 }), () => ({ behavior: 'auto', top: 5 }), () => ({ block: 'nearest' }), () => true, () => undefined, () => 0, () => null, () => ({ behavior: 'instant' })];
  for (let i = 0; i < 600; i++) {
    mq.matches = R() < 0.5; const k = pick(['siv', 'est', 'esb', 'wst', 'wsb']), arg = pick(ARGS)(), extra = pick([[], [12]]), el = { id: i };
    const fn = k === 'siv' ? fw.Element.prototype.scrollIntoView : k === 'est' ? fw.Element.prototype.scrollTo : k === 'esb' ? fw.Element.prototype.scrollBy : fw[k === 'wst' ? 'scrollTo' : 'scrollBy'];
    const keep = arg && typeof arg === 'object' ? JSON.stringify(arg) : arg; calls.length = 0; const ret = fn.call(el, arg, ...extra), c = calls[0], got = c && c.a[0];
    ok(calls.length === 1 && c.k === k && c.self === el && ret === k, `#${i} ${k}: gọi đúng hàm gốc 1 lần, giữ this và giá trị trả về`);
    ok(c && c.a.length === 1 + extra.length && (!extra.length || c.a[1] === 12), `#${i} ${k}: giữ nguyên các đối số sau`);
    const smooth = arg && typeof arg === 'object' && arg.behavior === 'smooth';
    if (smooth && mq.matches) ok(got.behavior === 'auto' && Object.keys(arg).every(x => x === 'behavior' || got[x] === arg[x]), `#${i} ${k}: giảm chuyển động → behavior 'auto', giữ các tùy chọn khác (${JSON.stringify(got)})`);
    else ok(got === arg, `#${i} ${k}: không giảm chuyển động / không phải cuộn mượt → đối số giữ nguyên`);
    ok(!(arg && typeof arg === 'object') || JSON.stringify(arg) === keep, `#${i} ${k}: không sửa đối tượng của nơi gọi`);
  }
  ok(UI.calmScroll({ matchMedia() { throw new Error('x'); } }) === false, 'môi trường không có matchMedia → bỏ qua, không ném lỗi');
}
// (2) app thật: hàm cuộn của cửa sổ đã được bọc lúc nạp ui.js
// (jsdom không có Element.prototype.scrollIntoView – phần phần tử đã kiểm ở (1))
ok(w.scrollTo && w.scrollTo.lkCalm === true, 'app: window.scrollTo đã bọc');
// (3) cổng tĩnh: không đặt scroll-behavior: smooth bằng style/CSS (đường mà calmScroll không chặn được) ngoài khối no-preference
const ROOT = fileURLToPath(new URL('../../web/', import.meta.url));
const walk = (d, re) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/^(vendor|i18n|blog)$/.test(e.name) ? [] : walk(path.join(d, e.name), re)) : re.test(e.name) ? [path.join(d, e.name)] : []);
let sites = 0;
for (const f of [...walk(ROOT + 'js', /\.js$/), ...walk(ROOT + 'css', /\.css$/)]) {
  const s = fs.readFileSync(f, 'utf8'); sites += (s.match(/behavior:\s*['"]smooth['"]/g) || []).length;
  for (const m of s.matchAll(/scroll-behavior\s*:\s*smooth|scrollBehavior\s*=\s*['"]smooth/g)) ok(/prefers-reduced-motion:\s*no-preference/.test(s.slice(Math.max(0, m.index - 400), m.index)), `${path.relative(ROOT, f)}: scroll-behavior: smooth phải nằm trong @media (prefers-reduced-motion: no-preference)`);
}
ok(sites >= 20, `tiền đề: app có lời gọi cuộn mượt cần chặn (${sites})`);
ok(!errors.length, 'không lỗi console: ' + errors.slice(0, 2).join(' | '));
console.log(bad ? `✗ calm-scroll: ${bad}/${n} lỗi` : `✓ calm-scroll: ${n} kiểm tra – ${sites} lời gọi cuộn mượt đều nhảy thẳng khi người dùng bật giảm chuyển động`);
process.exit(bad ? 1 : 0);
