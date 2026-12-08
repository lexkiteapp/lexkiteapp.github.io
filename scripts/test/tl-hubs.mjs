// Test (node) hub ngôn ngữ đích trong khung app (docs/specs/tl-hubs.md, PR 1 Từ vựng): Target.hub/tabOf, nối route (study/app/exit-guard/ux1),
// cpack/es-app/hubs-ui.js với ST2.mount giả: khung vocab-hub, nút chính → bài hiện có (?go=1), chỉ đếm thẻ của ngôn ngữ đích, không emoji, cờ tắt → trang cũ.
import fs from 'node:fs';
import { appSrc } from './lib/app-src.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const store = {}; const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const g = { localStorage: ls, Math };
new Function('self', 'localStorage', fs.readFileSync('web/js/target.js', 'utf8'))(g, ls);
const T = g.Target;
ok(T.tabOf('es') === 'vocab' && T.tabOf('frx') === 'tests' && T.tabOf('ptp') === 'skills' && T.tabOf('esd') === '' && T.tabOf('learn') === '', 'tabOf: route ngôn ngữ đích → tab');
for (const tl of ['es', 'fr', 'pt']) ok(T.hub(tl, '') === 'vocab', `hub ${tl}: #/practice/${tl} = hub Từ vựng`);
ok(T.hub('es', new URLSearchParams('go=1')) === '' && T.hub('es', 'lv=A2') === '' && T.hub('fr', 'lv=A1&p=x') === '' && T.hub('pt', 'src=deck&go=1') === '', 'có go/lv/p → bài luyện như cũ');
ok(T.hub('es', 'src=deck') === 'vocab', 'tham số khác (src) vẫn là hub');
ok(T.hub('esx', '') === '' && T.hub('esp', '') === '' && T.hub('esd', '') === '' && T.hub('learn', '') === '', 'Thi/Kỹ năng/lộ trình/chế độ EN: chưa đổi (PR sau)');
store['lk.cfg'] = JSON.stringify({ v: { tl_hubs: 0 } }); ok(T.hub('es', '') === '', 'kill switch tl_hubs=0 → trang cũ'); delete store['lk.cfg'];

// nối route: một luật cho mọi nơi
const src = f => fs.readFileSync(f, 'utf8');
ok(/Target\.hub\(mode, query\)\) return App\.need\('tlhub'\)\.then\(\(\) => App\.tlhub \? App\.tlhub\(mode\) : location\.replace\('#\/practice\/' \+ mode \+ '\?go=1'\)\)/.test(src('web/js/study.js')), 'study.js: hub trước MODES; gói hub nạp lỗi → vào bài ?go=1 (không màn trắng)');
ok(/!\(window\.Target && Target\.hub\(arg, query\)\)/.test(appSrc()), 'app.js: hub không bật body.focus');
ok(/Target\.hub\(arg, q\)\)\)\) return false/.test(src('web/js/exit-guard.js')), 'exit-guard.js: hub không phải màn học (không nút X)');
ok(/Target\.tabOf\(arg\); if \(tt === 'vocab' \|\| tt === 'tests' \|\| tt === 'skills'\) return tt/.test(src('web/js/ux1.js')), 'ux1 tabOf: tô đúng tab');
ok(/tlhub: \['cpack\/es-app\/hubs-ui\.js'\]/.test(src('web/js/bundles.js')), 'bundles.js: gói lười tlhub');
ok(/if \(tl && tl !== 'en'\) \{[^\n]*lv = \/\^\[ABC\]\[12\]\$\/\.test\(lv\) \? lv : 'A1'; \}[^\n]*\n\s*return \{ exam: lv \|\| X\.short,/.test(src('web/js/st/v2/runtime.js')), 'chip đầu trang: ngôn ngữ đích hiện cấp (A1…), không IELTS');
ok(/\(tlc && !\(tlD && self\.ST2 && ST2\['today-rail'\]\)\)\) \{ r\.innerHTML = ''; return; \}/.test(src('web/js/ux1.js')) && /tlD && \(tlD\[0\] === location\.hash \|\| tlc\)/.test(src('web/js/ux1.js')), 'cột phải desktop: ngôn ngữ đích dùng dữ liệu Hôm nay của nó, chưa có thì trống (không mục tiêu IELTS)');

// hubs-ui.js với môi trường giả
const MODES = new Set([...src('web/js/study.js').matchAll(/\b([a-z]{2,4}): \{ em:/g)].map(m => m[1]));
let mounted = null; const cls = new Set(['focus', 'st', 'v2on']); let removed = 0;
const root = { querySelector: s => (s === '[data-vh=search]' ? { remove: () => { removed++; } } : null), querySelectorAll: () => [] };
const card = (tl, interval, due) => ({ tl, srs: { interval, due } });
let seq = 0; const App = { state: { cards: { hola: card('es', 30), gato: card('es', 1), perro: card('es', 2), chat: card('fr', 1), cat: card(undefined, 1) }, settings: {}, stats: {} }, view: {}, need: async () => {}, routeToken: () => seq, routeStale: k => k !== seq };
const env = {
  window: null, App, Target: T, ST2: { mount: (v, frame, d) => { mounted = { frame, d }; return root; } },
  Core: { Cards: { dueCount: map => ({ total: Object.keys(map).length - 1 }) } }, I18N: { lang: () => 'en' }, t: (s, o) => (o ? s.replace(/\{(\w+)\}/g, (_, k) => o[k]) : s),
  Chars: { slot: () => '<img alt="">' }, localStorage: ls, document: { body: { classList: { remove: (...a) => a.forEach(x => cls.delete(x)) } } },
};
env.window = env;
new Function(...Object.keys(env), src('web/cpack/es-app/hubs-ui.js'))(...Object.values(env));
await App.tlhub('es');
const d = mounted && mounted.d;
ok(mounted && mounted.frame === 'vocab-hub', 'khung Stitch vocab-hub (như #/vocab)');
ok(d.href === '#/practice/es?go=1' && T.hub('es', 'go=1') === '', 'nút chính → bài luyện hiện có (?go=1, không vòng lại hub)');
ok(d.stats === '3 từ · 1 từ đã thuộc' && d.count === '2', 'chỉ đếm thẻ của ngôn ngữ đích (không lẫn fr/en)');
ok(d.r.length === 4 && d.r.every(r => r.href.startsWith('#/practice/es') && MODES.has(r.href.slice(11))), 'các dòng dẫn tới route ngôn ngữ đích có thật (MODES)');
ok(d.p.length === 3 && d.p.every(p => /^#\/practice\/es\?lv=(A1|A2|B1|B2|C1|C2)$/.test(p.href)), 'chip cấp CEFR → bài theo cấp');
store['lk.pt.lv'] = 'B2'; await App.tlhub('pt'); ok(mounted.d.p.map(p => p.t).join() === 'A2,B1,B2', 'pt: 3 cấp quanh cấp đang học, không vượt B2');
for (const tl of T.LANGS.filter(x => x !== 'en' && T.TABLE[x].routes)) { await App.tlhub(tl); const R = T.TABLE[tl].routes, want = [T.TABLE[tl].home, R.placement, R.skills, R.tests].filter(Boolean);
  ok(mounted.d.r.map(r => r.href).join() === want.join() && mounted.d.r.every(r => MODES.has(r.href.slice(11))), `${tl}: mọi dòng của hub lấy từ Target.TABLE và khớp một MODES`); }
{ const R0 = T.TABLE.es.routes, x = R0.placement; delete R0.placement; await App.tlhub('es'); ok(mounted.d.r.length === 3 && !mounted.d.r.some(r => /esl$/.test(r.href)), 'route thiếu trong TABLE → ẩn dòng, không link chết'); R0.placement = x; }
{ mounted = null; App.need = async () => { seq++; }; await App.tlhub('es'); ok(mounted === null, 'đổi tab trong lúc tải gói → không vẽ đè (routeStale)'); App.need = async () => {}; }
const strs = JSON.stringify(d).replace(d.teacher, '');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(strs), 'không emoji');
ok(!cls.has('focus') && !cls.has('st') && removed >= 1, 'gỡ body.focus/st; bỏ ô tra từ điển tiếng Anh');
console.log(fails ? `✗ ${fails}/${n}` : `✓ tl-hubs ${n} kiểm tra`); process.exit(fails ? 1 : 0);
