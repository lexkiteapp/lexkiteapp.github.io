// 📲 Băng rôn mỏng "Tải app / Thêm vào Chrome" đầu trang (web/js/getapp-bar.js, docs/specs/getapp-bar.md):
// nhận thiết bị đúng đích (dùng LKGetApp của get-app.js), link có nguồn đếm, ẩn đúng chỗ, chỉ chèn sau thao tác (CLS 0), ✕ nhớ 14 rồi 60 ngày,
// cờ/kill switch, sự kiện khớp /api/hit, gói lười + i18n 15 ngôn ngữ. Chạy bằng jsdom. Dùng: node scripts/test/getapp-bar.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { readBundles } from '../lib/bundles.mjs';
import { firstLoadFiles } from '../lib/gz-canon.mjs';

let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.error('  ✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');
const cfgSrc = rd('web/js/ext-config.js'), gaSrc = rd('web/js/get-app.js'), barSrc = rd('web/js/getapp-bar.js');
const UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  macSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0',
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 Edg/130.0',
};
const tick = (ms = 5) => new Promise(r => setTimeout(r, ms));

// opts: touch (iPad giả Mac), standalone, ext {eligible, installed}, onboarded, ls (localStorage ban đầu), reduce (prefers-reduced-motion), hash
function boot(ua, { touch = 0, standalone = false, ext = null, onboarded = true, ls = {}, reduce = false, hash = '#/start', fonts = null } = {}) {
  const dom = new JSDOM('<!doctype html><html><head></head><body><div class="main"><header class="topbar">top</header><main id="view">view</main></div><div id="modal" hidden></div></body></html>',
    { url: 'https://lexkite.com/app/' + hash, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w.navigator, 'userAgent', { value: ua });
  Object.defineProperty(w.navigator, 'maxTouchPoints', { value: touch });
  const beacons = []; w.navigator.sendBeacon = (u, b) => { beacons.push(JSON.parse(b).ev); return true; };
  w.matchMedia = q => ({ matches: standalone && /standalone/.test(q) || reduce && /reduced-motion/.test(q) });
  for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
  let intervals = 0; const si = w.setInterval.bind(w); w.setInterval = (f, ms) => { intervals++; return si(f, ms); };
  if (fonts) Object.defineProperty(w.document, 'fonts', { value: { check: () => fonts.ready, load: f => { fonts.loads.push(f); return new Promise(res => setTimeout(() => { if (fonts.onLoad) fonts.ready = true; res([]); }, fonts.delay || 0)); } } });
  w.eval(cfgSrc);
  if (ext) w.LKExt = { eligible: () => ext.eligible, installed: () => ext.installed };
  w.eval(gaSrc);
  w.App = { state: { settings: { onboarded } } };
  w.eval(barSrc);
  const go = async (h, input = true) => { if (input) w.document.dispatchEvent(new w.Event('pointerdown')); w.location.hash = h; await tick(20); };
  const bar = () => w.document.getElementById('gab');
  return { w, beacons, go, bar, intervals: () => intervals };
}
const cfg = rd('web/js/ext-config.js');
const play = (cfg.match(/play: '([^']+)'/) || [])[1], ios = (cfg.match(/ios: '([^']+)'/) || [])[1], store = (cfg.match(/store: '([^']+)'/) || [])[1];
ok(play && ios && store, 'ext-config.js có link Play/App Store/CWS (nguồn infra/install-links.json)');

// 1) Android: chỉ chèn sau thao tác; đứng đầu .main; Google Play + referrer utm; 3 câu; đếm xem 1 lần/ngày
{ const r = boot(UA.android);
  await r.go('#/dict', false);
  ok(!r.bar(), 'đổi trang KHÔNG do thao tác (lần mở đầu/nút Back) → không chèn (CLS 0)');
  await r.go('#/home');
  const b = r.bar(), a = b && b.querySelector('a.gab-go');
  ok(b && b.parentNode.firstElementChild === b && b.parentNode.className === 'main', 'Android: dải nằm đầu .main (trên thanh trên, trong dòng chảy – không phủ nội dung)');
  ok(a && !a.hidden && a.href.startsWith(play + '&referrer=') && /get_app/.test(decodeURIComponent(a.href)) && /bar/.test(a.href) && a.target === '_blank', 'Android: nút → Google Play + referrer utm nơi "bar" (' + (a && a.href) + ')');
  ok(a && a.textContent === 'Tải app', 'Android: nút "Tải app"');
  ok(r.w.App.getappBar.msgs('play').length === 3 && b.querySelector('.gab-m').textContent === r.w.App.getappBar.msgs('play')[0], 'chữ chạy: 3 câu ngắn, hiện câu đầu');
  ok(b.querySelector('.gab-x') && b.querySelector('.gab-x').getAttribute('aria-label') === 'Đóng', 'có nút ✕ (aria-label Đóng)');
  ok(r.intervals() === 1, 'chữ đổi câu bằng một bộ hẹn giờ (không marquee)');
  await r.go('#/stats');
  ok(r.beacons.filter(e => e === 'ga_v_play').length === 1, 'xem: ga_v_play chỉ 1 lần/ngày (' + r.beacons + ')');
  a.dispatchEvent(new r.w.MouseEvent('click', { bubbles: true, cancelable: true }));
  ok(r.beacons.includes('ga_c_play') && r.beacons.includes('app_bar_play'), 'bấm: ga_c_play + app_bar_play (get-app.js) (' + r.beacons + ')');
  ok(r.w.App.getappArm() === 'on', 'nhóm d0: getapp_on khi máy thấy băng rôn');
  // vào màn học → gỡ; ra lại (có thao tác) → hiện lại
  for (const h of ['#/lesson/go', '#/review', '#/welcome/setup', '#/mock', '#/test/ielts', '#/placement', '#/quick']) { await r.go(h); ok(!r.bar(), 'ẩn trong màn học/thi/onboarding ' + h); }
  await r.go('#/home'); ok(!!r.bar(), 'rời màn học (có thao tác) → hiện lại');
  // ✕ lần 1 → 14 ngày; lần 2 → 60 ngày
  r.bar().querySelector('.gab-x').click();
  const s1 = JSON.parse(r.w.localStorage.getItem('lk.gab') || '{}'), d1 = (s1.u - Date.now()) / 864e5;
  ok(!r.bar() && s1.n === 1 && d1 > 13.9 && d1 <= 14, '✕ lần 1: gỡ + ẩn 14 ngày (' + d1.toFixed(2) + ')');
  ok(r.beacons.includes('ga_x_play'), '✕: đếm ga_x_play');
  ok(r.w.App.getappArm() === 'off', 'nhóm d0: getapp_off sau khi đóng');
  await r.go('#/dict'); ok(!r.bar(), 'trong 14 ngày: không hiện lại');
  r.w.localStorage.setItem('lk.gab', JSON.stringify({ n: 1, u: Date.now() - 1 }));
  await r.go('#/home'); ok(!!r.bar(), 'hết 14 ngày: hiện lại');
  r.bar().querySelector('.gab-x').click();
  const s2 = JSON.parse(r.w.localStorage.getItem('lk.gab')), d2 = (s2.u - Date.now()) / 864e5;
  ok(s2.n === 2 && d2 > 59.9 && d2 <= 60, '✕ lần 2: ẩn 60 ngày (' + d2.toFixed(2) + ')');
}
// 2) iPhone + iPadOS giả Mac → App Store ct=
for (const [nm, ua, touch] of [['iPhone', UA.iphone, 5], ['iPad (giả Mac)', UA.ipad, 5]]) {
  const r = boot(ua, { touch }); await r.go('#/home');
  const a = r.bar() && r.bar().querySelector('a.gab-go');
  ok(a && a.href === ios + '?ct=get_app_bar', nm + ': → App Store ct=get_app_bar (' + (a && a.href) + ')');
}
// 3) Chrome/Edge máy tính → Chrome Web Store (utm); nhãn theo trình duyệt; add-on đã cài → không hiện
{ const r = boot(UA.chrome, { ext: { eligible: true, installed: false } }); await r.go('#/dict'); ok(!r.bar(), 'Chrome: chưa biết add-on đã cài chưa (< 1 s) → chưa chèn'); await tick(1100); await r.go('#/home');
  const a = r.bar() && r.bar().querySelector('a.gab-go');
  ok(a && a.href.startsWith(store + '?utm_source=lexkite.com') && /utm_campaign=bar/.test(a.href), 'Chrome máy tính → Chrome Web Store + utm (' + (a && a.href) + ')');
  ok(a && a.textContent === 'Thêm vào Chrome', 'Chrome: nhãn "Thêm vào Chrome"');
  ok(r.bar().querySelector('use').getAttribute('href') === '#i-puzzle', 'add-on: biểu tượng mảnh ghép');
  ok(r.w.App.getappBar.msgs('cws').length === 3, 'add-on: 3 câu');
}
{ const r = boot(UA.edge, { ext: { eligible: true, installed: false } }); await tick(1100); await r.go('#/home');
  const a = r.bar() && r.bar().querySelector('a.gab-go');
  ok(a && a.href.startsWith(store) && a.textContent === 'Thêm vào trình duyệt', 'Edge → Chrome Web Store, nhãn "Thêm vào trình duyệt" (không ghi Chrome)'); }
{ const r = boot(UA.chrome, { ext: { eligible: true, installed: true } }); await tick(1100); await r.go('#/home'); ok(!r.bar(), 'add-on đã cài → không hiện'); ok(r.w.App.getappArm() === '', 'máy không hợp lệ: không gắn nhóm d0'); }
// 4) Firefox / Safari máy tính, PWA/app, chưa onboarding → không hiện
for (const [nm, ua, o] of [['Firefox máy tính', UA.firefox, {}], ['Safari Mac', UA.macSafari, {}], ['PWA đã cài (standalone)', UA.android, { standalone: true }], ['chưa xong onboarding', UA.android, { onboarded: false }]]) {
  const r = boot(ua, o); await r.go('#/home'); ok(!r.bar(), nm + ' → không hiện');
}
// 5) Cờ + kill switch
{ const r = boot(UA.android, { ls: { 'vb.flag.getapp': '0' } }); await r.go('#/home'); ok(!r.bar(), 'vb.flag.getapp=0 → tắt'); }
{ const r = boot(UA.android, { ls: { 'lk.cfg': JSON.stringify({ v: { getapp: '0' } }) } }); await r.go('#/home'); ok(!r.bar(), 'kill switch lk.cfg.v.getapp=0 → tắt mọi máy'); }
{ const r = boot(UA.android, { ls: { 'lk.cfg': JSON.stringify({ v: { getapp: '0' } }), 'vb.flag.getapp': '1' } }); await r.go('#/home'); ok(!!r.bar(), 'vb.flag.getapp=1 ép bật (kiểm thử)'); }
// 5b) phông Plus Jakarta Sans: không nạp lúc rảnh, nạp ở thao tác đầu; chưa sẵn → không chèn (tránh đổi phông sau khi chèn = CLS); phông sẵn → chèn
{ const fonts = { ready: false, loads: [] }; const r = boot(UA.android, { fonts }); await tick(50); ok(!fonts.loads.length, 'gói tới (rảnh) KHÔNG nạp phông (phông về giữa lúc cuộn → tính lại bố cục)');
  await r.go('#/home'); ok(fonts.loads.length >= 2 && fonts.loads.every(f => /"Plus Jakarta Sans"/.test(f)), 'thao tác đầu tiên → nạp phông 600/800 cho đúng chữ sẽ hiện'); ok(!r.bar(), 'phông chưa sẵn → lần đổi trang này không chèn'); fonts.ready = true; await r.go('#/dict'); ok(!!r.bar(), 'phông sẵn → lần đổi trang sau chèn'); }
// trang mới khai báo thêm mặt phông cùng họ → check() tạm false lúc đổi trang dù phông đã có: chờ load() rồi chèn nếu còn trong cửa sổ thao tác 400 ms
{ const fonts = { ready: false, loads: [], onLoad: true, delay: 30 }; const r = boot(UA.android, { fonts }); await tick(50);
  await r.go('#/home'); await tick(80); ok(!!r.bar(), 'phông nạp xong trong 400 ms sau thao tác → chèn ngay lượt đổi trang này'); }
{ const fonts = { ready: false, loads: [], onLoad: true, delay: 600 }; const r = boot(UA.android, { fonts }); await tick(50);
  await r.go('#/home'); await tick(700); ok(!r.bar(), 'phông về muộn (> 400 ms sau thao tác) → KHÔNG chèn (dịch bố cục sẽ bị tính CLS)'); }
// 6) reduced-motion → đứng yên, không hẹn giờ đổi câu
{ const r = boot(UA.android, { reduce: true }); await r.go('#/home'); ok(!!r.bar() && r.intervals() === 0, 'prefers-reduced-motion: không đổi câu'); }
// 7) hộp thoại đang mở → không chèn
{ const r = boot(UA.android); r.w.document.getElementById('modal').hidden = false; await r.go('#/home'); ok(!r.bar(), 'đang có hộp thoại → không chèn'); }

// 8) Tĩnh: gói lười, nơi nạp, sự kiện máy chủ, d0, CSS, i18n
const B = readBundles();
ok(JSON.stringify(B.getapp) === JSON.stringify(['js/i18n/en/getapp.js', 'js/getapp-bar.js']), 'gói lười getapp = [en/getapp.js, getapp-bar.js]');
ok(!firstLoadFiles().some(f => /getapp/.test(f)), 'getapp-bar.js + chữ KHÔNG nằm trong khung tải đầu');
const idle = rd('web/js/idle-page.js');
ok(/!Store\.isExtension && !isStandalone\(\) && localStorage\.getItem\('vb\.flag\.getapp'\) !== '0'\) App\.getApp\(\)\.then\(g => \{ if \(g && \/\^\(ios\|play\|cws\)\$\/\.test\(g\.kind\(\)\)\) return App\.need\('getapp'\)/.test(idle), 'idle-page.js nạp gói getapp chỉ khi có đích cửa hàng, ngoài add-on/PWA, tôn trọng cờ');
const hit = rd('functions/api/hit.js'), ctx = {};
vm.runInNewContext((hit.match(/^const GA_EV = [^;]*;/m) || [''])[0].replace('const GA_EV', 'this.GA'), ctx);
ok(ctx.GA && ['v', 'c', 'x'].every(a => ['ios', 'play', 'cws'].every(k => ctx.GA.includes(`ga_${a}_${k}`))), 'hit.js GA_EV có đủ ga_<v|c|x>_<ios|play|cws>');
ok(/INST_EV\.includes\(b\.ev\) \|\| GA_EV\.includes\(b\.ev\) \|\| SC_EV/.test(hit) && /\|\| GA_EV\.includes\(b\.ev\) \|\| SC_EV\.includes\(b\.ev\)\) \? 'cta:'/.test(hit), 'hit.js nhận GA_EV, ghi kind cta:<ev>');
ok(/\['head', 'foot', 'menu', 'me', 'top', 'rail', 'inst', 'get', 'bar'\]\.flatMap\(p => \['cws', 'play', 'ios',[^\n]*`app_\$\{p\}_\$\{k\}`/.test(hit), 'hit.js nhận app_bar_<đích> (bấm qua get-app.js)');
ok(/\['getapp', \(\) => App\.getappArm && App\.getappArm\(\)\]/.test(rd('web/js/d0.js')), 'd0.js gắn nhóm getapp_on|off');
ok(/height:32px/.test(barSrc) && !/<marquee|@keyframes|animation:/.test(barSrc) && /prefers-reduced-motion:reduce/.test(barSrc), 'CSS: cao 32 px, không marquee/keyframes, có reduced-motion');
ok(/\.gab-go\{[^}]*height:44px;margin-block:-6px[^}]*color:var\(--primary-text\)/.test(barSrc) && /\.gab-x\{[^}]*width:44px;height:44px;margin-block:-6px/.test(barSrc) && !/::after|position:(relative|absolute)/.test(barSrc) && !/\.gab\{[^}]*overflow:hidden/.test(barSrc), 'chạm: nút cài cao 44 + ✕ 44×44 (lề âm, dải vẫn 32), chữ --primary-text (≥ 4,5), tĩnh (không position/::after), .gab không cắt');
ok(!/#[0-9a-fA-F]{3,6}\b(?![^<]*<\/use)/.test(barSrc.replace(/href="#i-|#\/me|#modal|#\/|#gab/g, '')), 'CSS dùng token màu (không mã màu viết cứng)');
ok(/(^|\s)getapp(\s|")/.test((rd('scripts/build-i18n.sh').match(/^LAZY="([^"]*)"/m) || [])[1] || ''), 'i18n: getapp là nhóm tải lười (LAZY)');
const keys = [...new Set([...barSrc.matchAll(/\bt\('([^']+)'/g)].map(m => m[1]))];
const en = rd('web/js/i18n/en/getapp.js') + rd('web/js/i18n/en.js');
ok(keys.length >= 8 && keys.every(k => en.includes(`"${k}"`) || en.includes(`'${k}'`)), 'i18n: mọi chữ có bản tiếng Anh');
const langs = rd('scripts/i18n-langs.txt').split('\n').filter(l => /^[a-z]{2}$/.test(l.trim()));
const own = keys.filter(k => rd('web/js/i18n/en/getapp.js').includes(`"${k}"`));
ok(own.length === 6, 'nhóm getapp có 6 chữ mới (' + own.length + ')');
for (const l of langs) { const f = `i18n/ui/${l}/getapp.js`; ok(fs.existsSync(f) && own.every(k => rd(f).includes(`"${k}":`)), `i18n ${l}: đủ 6 chữ của băng rôn`); }
ok(langs.length === 13, '13 ngôn ngữ dịch + vi + en = 15');

console.log(fail ? `✗ getapp-bar: ${fail}/${n} kiểm lỗi` : `✓ getapp-bar: ${n} kiểm đều đạt`);
process.exit(fail ? 1 : 0);
