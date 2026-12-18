// 🎧 Bài nghe dài giọng người thật (docs/specs/long-audio-ingest.md): kế hoạch nạp lớp 'long' (plan.mjs), dữ liệu khớp CSV, chỉ mục keys.js,
// màn #/longaudio (jsdom): chỉ hiện bài có mp3, thẻ nghe + lời thoại, kill switch audio_v3=0, bundle + route đăng ký. Chạy trong npm test.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import vm from 'node:vm'; import { execFileSync } from 'node:child_process'; import { JSDOM } from 'jsdom'; import { appSrc } from './lib/app-src.mjs';
const errs = []; let n = 0; const ok = (c, m) => { n++; if (!c) errs.push(m); }, rd = f => fs.readFileSync(f, 'utf8');
// 1) plan.mjs: 160 tệp, khóa = id, long:true, không đụng lineKey
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'longplan-')); for (const f of fs.readdirSync('docs/muse').filter(f => /^long-.*\.csv$/.test(f))) fs.copyFileSync(`docs/muse/${f}`, `${tmp}/${f}`);
execFileSync('node', ['scripts/muse/plan.mjs', '--scan', tmp, '--out', `${tmp}/plan.json`], { stdio: 'pipe' }); const plan = JSON.parse(rd(`${tmp}/plan.json`));
ok(plan.length === 160 && plan.every(p => p.long && p.keys.length === 1 && /^(ls|dA|dB)\d{3}$/.test(p.keys[0]) && /\.mp3$/.test(p.file) && p.text.length > 20), 'plan: 160 bài lớp long, khóa = id');
ok(new Set(plan.map(p => p.keys[0])).size === 160 && plan.filter(p => p.keys[0].startsWith('ls')).length === 40 && plan.filter(p => p.keys[0].startsWith('dA')).length === 60 && plan.filter(p => p.keys[0].startsWith('dB')).length === 60, 'plan: 40 nghe thi + 60 + 60 hội thoại, không trùng');
// 2) dữ liệu khớp CSV
let chk = ''; try { execFileSync('node', ['scripts/muse/long-data.mjs', '--check'], { stdio: 'pipe' }); } catch (e) { chk = String(e.stderr || e); } ok(!chk, 'data.js khớp docs/muse/long-*.csv: ' + chk.slice(0, 120));
const G = {}; new Function('self', rd('web/cpack/longaudio/data.js'))(G); const D = G.LONG_AUDIO;
ok(D.ls.length === 40 && D.d.length === 120 && [...D.ls, ...D.d].every(x => x.l.length >= 2 || x.w.length === 1) && [...D.ls, ...D.d].every(x => x.l.every(([w, t]) => /^[FM]-(UK|US|AU)$/.test(w) && t.length > 3)), 'data: 40 + 120 bài, mỗi dòng có người nói hợp lệ');
// 3) keys.js: chỉ id có trong data
const K = {}; new Function('self', rd('web/cpack/longaudio/keys.js'))(K); const ids = new Set([...D.ls, ...D.d].map(x => x.id)); ok([...K.LONG_AUDIO_OK].every(k => ids.has(k)), 'keys.js: mọi id đều có trong data');
// 4) màn #/longaudio (jsdom)
function mount(okIds, cfg) {
  const dom = new JSDOM('<div id="view"></div>', { runScripts: 'outside-only', url: 'https://x.test/' }), w = dom.window; w.self = w; if (cfg) w.localStorage.setItem('lk.cfg', cfg);
  const played = []; w.Audio = function () { const a = { src: '', pause() {}, play() { played.push(a.src); return Promise.resolve(); } }; return a; }; w.t = k => k; w.UI = { esc: s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';') };
  w.App = { routes: {}, guard: f => f }; w.AUDIO_BASES = ['https://cdn.test/audio/l/', 'https://alt.test/audio/l/'];
  w.eval(rd('web/cpack/longaudio/data.js')); w.LONG_AUDIO_OK = new Set(okIds); w.eval(rd('web/cpack/longaudio/app.js')); return { w, played };
}
const ls1 = D.ls.find(x => x.g === 'cambridge'), dA = D.d.find(x => x.g === 'A2');
let m = mount([ls1.id, dA.id]); m.w.App.routes.longaudio('listen'); const v = m.w.document.querySelector('#view');
ok(v.querySelectorAll('article.it').length === 1 && v.querySelector('h3').textContent === ls1.t, 'listen: chỉ hiện 1 bài có mp3 (cambridge)');
ok(!v.querySelector('.tx').hidden === false && v.querySelector('.tx li'), 'lời thoại ẩn lúc đầu');
v.querySelector('[data-tx]').click(); ok(!v.querySelector('.tx').hidden && v.querySelector('[data-tx]').getAttribute('aria-expanded') === 'true', 'bấm → hiện lời thoại');
v.querySelector('[data-id]').click(); ok(m.played[0] === `https://cdn.test/audio/l/${ls1.id}-s3.mp3`, 'phát đúng URL <id>-s3.mp3 ở CDN');
v.querySelector('[data-id]').click(); ok(v.querySelector('[data-id]').getAttribute('aria-pressed') === 'false', 'bấm lần nữa → dừng');
m.w.App.routes.longaudio('dialog'); ok(v.querySelectorAll('article.it').length === 1 && v.querySelector('h3').textContent === dA.t, 'dialog: bài hội thoại có mp3');
m = mount([]); m.w.App.routes.longaudio('listen'); ok(/Chưa có bài nào/.test(m.w.document.querySelector('#view').textContent) && !m.w.document.querySelector('article'), 'chưa có mp3 → thông báo, không thẻ');
m = mount([ls1.id], '{"audio_v3":0}'); m.w.App.routes.longaudio('listen'); ok(/tạm tắt/.test(m.w.document.querySelector('#view').textContent) && !m.w.document.querySelector('article'), 'kill switch audio_v3=0 → không phát');
// 5) đăng ký bundle + route + i18n
const bun = rd('web/js/bundles.js'), app = appSrc(); ok(/longaudio: \['js\/i18n\/en\/longaudio\.js', 'cpack\/longaudio\/data\.js', 'cpack\/longaudio\/keys\.js', 'cpack\/longaudio\/app\.js'\]/.test(bun) && /longaudio: 'longaudio'/.test(app), 'bundle + route longaudio đã đăng ký');
const en = rd('web/js/i18n/en/longaudio.js') + rd('web/js/i18n/en/lazyui.js'), src = rd('web/cpack/longaudio/app.js') + rd('web/js/listen-hub.js') + rd('web/js/roleplay-hub.js');
const keys = [...src.matchAll(/\bT?\bt?\(\s*'((?:[^'\\]|\\.)*)'/g)].map(x => x[1]).filter(k => /Bài nghe thi giọng|Hội thoại hằng ngày giọng|Giọng người thật|Chưa có bài nào|Nghe bài này|Dừng nghe|lời thoại|giọng người thật/.test(k)); ok(keys.length >= 8 && keys.every(k => en.includes(JSON.stringify(k))), 'mọi chuỗi mới có bản tiếng Anh: ' + keys.filter(k => !en.includes(JSON.stringify(k))).join(' | '));
// 6) merge.mjs: tầng G → chỉ mục riêng, không vào s3-index
const mg = rd('scripts/audio-v3/merge.mjs'); ok(/\(m && m\[1\] === 'G' \? long : done\)\.add\(k\)/.test(mg) && /m\[3\] !== 'G'/.test(mg), 'merge: tầng G vào chỉ mục long, không tính cổng TB-lô');
fs.rmSync(tmp, { recursive: true, force: true });
if (errs.length) { console.error(errs.map(e => '✗ ' + e).join('\n')); process.exit(1); } console.log(`✓ long-audio: ${n} kiểm tra – plan 160 bài, dữ liệu khớp CSV, màn #/longaudio, kill switch, bundle/route/i18n`);
