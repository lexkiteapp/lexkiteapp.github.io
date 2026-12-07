// Test luyện theo định dạng TOPIK (korean-course.md W5): bộ đề đạt cổng, spec không đoán số, cổng bắt được đầu vào hỏng.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import jsdom from 'jsdom';
import { check, load, stale, D, L15 } from '../target/exam-ko.mjs';
import { appSrc } from './lib/app-src.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('✗', m); } else console.log('✓', m); };

const e = check(load(), { allLangs: true }); ok(!e.length, 'exam-ko --check --all-langs: 4 bộ' + (e.length ? ' – ' + e.slice(0, 3).join('; ') : ''));
const spec = JSON.parse(fs.readFileSync(D + 'spec.json', 'utf8'));
ok(spec.rule === null && Object.values(spec.topik).every(x => x.pass === null && x.listen.min === null && x.listen.items === null && x.read.items === null), 'spec TOPIK: số chưa xác minh = null');
ok(spec.label.vi === 'Luyện theo định dạng TOPIK' && spec.label.en === 'TOPIK format practice', 'nhãn luyện theo định dạng');

const broken = (m, f, re) => { const s = load(); f(s['topik1-1'], s['topik2-1']); ok(check(s).some(x => re.test(x)), 'bắt lỗi: ' + m); };
broken('thiếu câu', a => a.items.pop(), /15 câu/);
broken('id trùng', a => { a.items[1].id = a.items[0].id; }, /trùng/);
broken('câu trùng', a => { a.items[1] = { ...a.items[0], id: 'x' }; }, /câu hỏi trùng/);
broken('lựa chọn trùng', a => { a.items[0].options[1] = a.items[0].options[0]; }, /4 lựa chọn/);
broken('đáp án ngoài khoảng', a => { a.items[0].answer = 4; }, /answer/);
broken('evidence bịa', a => { a.items[0].evidence = '없는 문장'; }, /evidence/);
broken('vị trí lệch', a => a.items.forEach(i => { i.answer = 0; }), /vị trí đáp án/);
broken('đáp án dài nhất', a => a.items.forEach(i => { i.options[i.answer] += ' 그리고 아주 긴 설명입니다'; }), /dài nhất/);
broken('thiếu why vi', a => { delete a.items[0].why.vi; }, /why/);
broken('ngôn ngữ thứ ba chưa đủ 15', a => { delete a.items[0].why.tr; }, /15 ngôn ngữ/);
broken('thiếu câu viết', (a, b) => b.writing.pop(), /51,52,53,54/);
broken('regex hỏng', (a, b) => { b.writing[0].keyPoints = ['(']; }, /regex/);
{ const s = load(); for (const i of s['topik1-1'].items) for (const k of Object.keys(i.why)) if (k !== 'en' && k !== 'vi') delete i.why[k]; ok(check(s, { allLangs: true }).some(x => /15 ngôn ngữ/.test(x)), '--all-langs: đòi đủ 15 ngôn ngữ'); }
// đóng gói + giao diện (exam-ui.js TX.ko): gói khớp nguồn, nhãn 15 ngôn ngữ, route + lối vào cùng cờ khóa
ok(!stale().length, 'gói web/packs/tl/ko/drill khớp nguồn (exam-ko --write)');
const ui = JSON.parse(fs.readFileSync(D + 'ui.json', 'utf8')), keys = Object.keys(ui.en), ph = s => (s.match(/\{[a-z]\}/g) || []).sort().join();
ok(L15.every(l => keys.every(k => ui[l]?.[k] && ph(ui[l][k]) === ph(ui.en[k]))), 'ui.json: đủ 15 ngôn ngữ, giữ chỗ giữ');
ok(/kox: \{[^\n]*App\.esexam\([^\n]*'ko'\)/.test(fs.readFileSync('web/js/study.js', 'utf8')), 'study.js có MODES.kox');
ok(/Target\.enabled\('ko'\) && !Store\.isExtension \? \[\['kox'/.test(appSrc()), 'ô kox chỉ hiện khi bật khóa ko (không ở add-on)');
// jsdom với gói THẬT: danh sách → Đọc (đáp án + lời giải) → Viết (không chấm, bấm mới hiện bài mẫu); không có phần nghe
const WEB = 'web', html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const vc = new jsdom.VirtualConsole(), errors = []; vc.on('jsdomError', x => { if (!/Not implemented|Could not parse CSS/.test(x.message)) errors.push(x.message); });
const w = new jsdom.JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url: 'http://localhost/app/#/practice', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.CSS = { escape: x => x };
w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (x) { errors.push(f + ': ' + x.message); } }
createRequire(import.meta.url)('./lazyfix.js')(w, fs, path, WEB, errors);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 100 && !w.document.querySelector('#modeGrid'); k++) await tick(100);
const { App, UI } = w, $ = x => w.document.querySelector(x), $$ = x => [...w.document.querySelectorAll(x)], loaded = [];
App.loadScript = async src => { loaded.push(src); w.eval(fs.readFileSync(path.join(WEB, src), 'utf8')); };
const spoken = []; UI.tts = x => spoken.push(x); App.reward = async () => {};
await App.esexam(undefined, undefined, undefined, 'ko'); await tick(80);
ok($$('section.card').length === 2 && /TOPIK I\b/.test($('#x-TOPIK1 h3').textContent) && $$('a.btn[href*="/practice/kox?"]').length === 8 && $$('a.btn[href*="lv=TOPIK2&"][href*="p=dk"]').length === 2 && !$('a.btn[href*="p=ls"]') && !$('a.btn[href*="p=sp"]'), 'danh sách: TOPIK I (đọc) + TOPIK II (đọc, viết, 읽기 đoạn văn – ko-reading.mjs), không nghe/nói');
ok(!/null|undefined|NaN|Tatoeba/.test(App.view.textContent), 'không in null/undefined, không ghi công Tatoeba cho đề tự soạn');
ok(loaded.every(f => f.startsWith('packs/tl/ko/drill/')), 'chỉ tải gói web/packs/tl/ko/drill');
const first = w.KOX.x.TOPIK1.e[0].c[0];
await App.esexam('TOPIK1', 1, 'rd', 'ko'); await tick(60);
ok($$('#lsnBody button').length === 4 && $$('#lsnBody button').every(b => b.lang === 'ko'), 'đọc: 4 lựa chọn lang=ko');
$$('#lsnBody button').find(b => b.dataset.o === first[2][first[3]]).click(); $('#lsnCheck').click(); await tick(200);
ok($('#lsnFoot.ok') && Object.values(w.KOX.xl).some(l => $('#lsnFoot').textContent.includes(l.why[first[4]])) && !spoken.length, 'chấm đúng + hiện lời giải, không đọc giọng máy');
await App.esexam('TOPIK2', 1, 'wr', 'ko'); await tick(60);
const sec = $$('section[data-w]');
ok(sec.length === 4 && sec.every(x => x.querySelector('div[hidden]')), 'viết: câu 51–54, bài mẫu ẩn');
sec[0].querySelector('button').click(); ok(!sec[0].querySelector('div[hidden]') && !$('#exChk') && !w.localStorage.getItem('lk.ko.x')?.includes('"wr"'), 'viết: hiện bài mẫu khi bấm, không chấm/lưu điểm');
ok(!errors.length, 'không lỗi chạy' + (errors.length ? ': ' + errors.join(' | ') : ''));
if (fails) { console.error(`✗ ko-exam: ${fails} lỗi`); process.exit(1); } console.log('✓ ko-exam: đạt'); process.exit(0);
