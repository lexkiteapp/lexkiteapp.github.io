// Test giao diện luyện định dạng Celpe-Bras pt-BR (portuguese-course.md W5/W7; CÙNG engine es/fr: web/cpack/es-app/exam-ui.js bảng TX.pt, gói thật web/packs/tl/pt/drill):
// (a) App.ptX khớp gói trong thư mục (6 cấp + 15 ngôn ngữ nhãn, ngoài cpack); route #/practice/ptx + ô chế độ chỉ khi Target bật pt;
// (b) jsdom với gói THẬT: danh sách 6 cấp → Đọc → Nghe (pt-BR, thiếu dấu vẫn đúng + nhắc dấu) → Viết → Nói → tổng hợp chỉ % (quy tắc đạt chưa xác minh → không phán).
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
const require = createRequire(import.meta.url), WEB = 'web', DIR = 'packs/tl/pt/drill/';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], L15 = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];

// (a) bảng App.ptX + route + ô chế độ
const app = fs.readFileSync(path.join(WEB, 'js/app.js'), 'utf8'), ptX = (app.match(/^App\.ptX = (\{.*?\});/m) || [])[1];
ok(!!ptX, 'app.js có bảng App.ptX');
const X = new Function('return ' + ptX)();
ok(Object.keys(X.lv).join() === LV.join() && LV.every(l => X.lv[l] === `${DIR}x-${l}.js`), 'App.ptX.lv = 6 cấp A1–C2 trỏ web/packs/tl/pt/drill');
ok(Object.keys(X.ui).sort().join() === [...L15].sort().join() && L15.every(l => X.ui[l] === `${DIR}x-ui-${l}.js`), 'App.ptX.ui = 15 ngôn ngữ nhãn');
ok(Object.values({ ...X.lv, ...X.ui }).every(f => fs.existsSync(path.join(WEB, f))), 'mọi gói App.ptX có trong web/packs (không nằm trong web/js|web/cpack)');
ok(/ptx: \{[^\n]*App\.esexam\(q\.get\('lv'\), q\.get\('e'\), q\.get\('p'\), 'pt'\)/.test(fs.readFileSync(path.join(WEB, 'js/study.js'), 'utf8')), 'study.js có MODES.ptx → App.esexam(..., \'pt\')');
ok(/Target\.enabled\('pt'\) \? \[[^\n]*Object\.keys\(App\.ptX\.lv\)\.length \? \[\['ptx'/.test(app), 'ô chế độ ptx chỉ hiện khi Target bật pt và có gói');

// (b) jsdom
const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(), errors = []; vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) errors.push(e.message); });
const dom = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/practice', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: s => s };
w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
require('./lazyfix.js')(w, fs, path, WEB, errors);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 100 && !w.document.querySelector('#modeGrid'); k++) await tick(100);
ok(!errors.length, 'nạp mã + bundle không lỗi' + (errors.length ? ': ' + errors.join(' | ') : ''));
const { App, UI } = w, $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
const loaded = []; App.loadScript = async src => { loaded.push(src); w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); };
const spoken = [], rewards = []; UI.tts = (t, acc) => { spoken.push([t, acc]); }; App.reward = async d => { rewards.push(d); };
ok(App.ptX && Object.keys(App.ptX.lv).length === 6, 'App.ptX có trong app thật');

await App.esexam(undefined, undefined, undefined, 'pt'); await tick(80);
ok($$('section.card').length === 6 && LV.every(l => $('#x-' + l)) && $$('a.btn[href*="/practice/ptx?lv=C2&e=2&p=sp"]').length === 1, 'danh sách pt: 6 cấp × 2 đề × 4 phần, liên kết #/practice/ptx');
ok(/Celpe-Bras/.test(App.view.textContent) && /Tatoeba/.test($('#x-A1').textContent) && !/null|undefined|NaN/.test(App.view.textContent), 'nhãn Celpe-Bras + ghi công Tatoeba; số chưa xác minh (null) không in ra');
ok(loaded.every(f => f.startsWith(DIR)), 'chỉ tải gói từ web/packs/tl/pt/drill');

const A1 = w.PTX.x.A1.e[0];
await App.esexam('A1', 1, 'rd', 'pt'); await tick(60);
ok(!!$('#lsn.lsn-v2') && !!$('#lsnBub') && $('#lsnBub span[lang="pt"]'), 'rd pt: khung Stitch lesson-question, câu lang=pt');
for (let q = 0; q < A1.c.length; q++) {
  const it = A1.c[q], opts = $$('#lsnBody .lsn-opt'), wrong = q === 4;
  (wrong ? opts.find(o => o.dataset.o !== it[1]) : opts.find(o => o.dataset.o === it[1])).click(); $('#lsnCheck').click(); await tick();
  ok(!!$('#lsnFoot') && $('#lsnFoot').textContent.includes('Tatoeba #' + it[3]), `rd pt câu ${q + 1}: phản hồi + ghi công`); $('#lsnNext').click(); await tick();
}
let st = JSON.parse(w.localStorage.getItem('lk.pt.x')); ok(st.A1[1].rd === Math.round((A1.c.length - 1) / A1.c.length * 100) && !w.localStorage.getItem('lk.es.x') && !w.localStorage.getItem('lk.fr.x'), 'rd pt: điểm lưu ở khóa lk.pt.x (không đụng es/fr)');

spoken.length = 0; await App.esexam('A1', 1, 'ls', 'pt'); await tick(120);
ok(spoken.length > 0 && spoken.every(([, acc]) => acc === 'pt-BR'), 'ls pt: đọc bằng giọng pt-BR');
const deacc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.?!,]/g, '');
let noted = false;
for (let q = 0; q < A1.l.length; q++) {
  const inp = $('#lsnIn'); ok(!!inp && inp.lang === 'pt', `ls pt câu ${q + 1}: ô gõ lang=pt`);
  const s = A1.l[q][0], bare = q === 1 && deacc(s) !== s.replace(/[.?!,]/g, '');
  inp.value = q === 1 ? deacc(s) : s; inp.dispatchEvent(new w.Event('input')); $('#lsnCheck').click(); await tick();
  if (bare) noted = /ã, ç, é|acentos|accents/i.test($('#lsnFoot') ? $('#lsnFoot').textContent : '');
  $('#lsnNext').click(); await tick();
}
st = JSON.parse(w.localStorage.getItem('lk.pt.x')); ok(st.A1[1].ls === 100, `ls pt: thiếu dấu/dấu câu vẫn đúng (điểm ${st.A1[1].ls}%)`);
ok(noted || deacc(A1.l[1][0]) === A1.l[1][0].replace(/[.?!,]/g, ''), 'ls pt: gõ thiếu dấu → nhắc dấu (ã, ç, é…)');

await App.esexam('A1', 1, 'wr', 'pt'); await tick(60);
ok(!!$('#exTxt') && $('#exTxt').lang === 'pt', 'wr pt: tarefa + ô viết lang=pt');
$('#exTxt').value = 'Olá! Eu me chamo Linh e sou do Vietnã. Moro em Hanói, uma cidade grande, e gosto muito de ler porque é calmo. Também adoro cozinhar, mas prefiro caminhar e depois dormir.'; $('#exTxt').dispatchEvent(new w.Event('input')); $('#exChk').click(); await tick();
const hi = +/(\d+)%/.exec($('#exRes').textContent)[1]; ok(hi >= 70, `wr pt: bài đủ ý điểm cao (${hi}%)`);
ok(!/\/25|\(\)|\{b\}|undefined|null/.test($('#exRes').textContent), 'wr pt: chưa có thang xác minh → không in /25');
$('#exTxt').value = 'Sim'; $('#exTxt').dispatchEvent(new w.Event('input')); $('#exChk').click(); await tick();
ok(+/(\d+)%/.exec($('#exRes').textContent)[1] < 30, 'wr pt: bài ngắn điểm thấp');

UI.recognize = (t0, acc, cb) => { setTimeout(() => { cb.result({ heard: 'eu me chamo Linh e moro numa cidade grande', alts: [] }); cb.end(); }, 5); return { stop() {} }; };
await App.esexam('A1', 1, 'sp', 'pt'); await tick(60); $('#exMic').click(); await tick(40); ok(/chamo/.test($('#exTxt').value), 'sp pt: văn bản nghe được điền vào ô');
$('#exChk').click(); await tick(); ok(/%/.test($('#exRes').textContent), 'sp pt: có điểm');

w.localStorage.setItem('lk.pt.x', JSON.stringify({ A1: { 1: { rd: 80, ls: 70, wr: 60, sp: 50 } } }));
await App.esexam(undefined, undefined, undefined, 'pt'); await tick(60);
ok(/No verified pass rule/.test($('#x-A1').textContent) && /70%/.test($('#x-A1').textContent) && /50%/.test($('#x-A1').textContent) && !/meets/.test($('#x-A1').textContent), 'đủ 4 phần: 2 nhóm Celpe-Bras (viết/đọc/nghe tích hợp 70% · nói 50%), không phán đạt');
w.close(); process.exit(fails ? 1 : 0);
