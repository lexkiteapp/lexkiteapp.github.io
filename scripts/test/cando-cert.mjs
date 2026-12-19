// #14 ROADMAP-17-12: chứng nhận Can-do chia sẻ được (js/share-card.js openCert + nút ở cpack/outcomes-app/outcomes.js): công tắc tắt khẩn, vẽ canvas thật (stub), đủ bản dịch, đo share_*_cert.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const mem = {}, loc = { search: '', hash: '' }, calls = [];
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? s => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k in t ? t[k] : (...a) => { calls.push([k, a[0]]); } ), set: (t, k, v) => { t[k] = v; return true; } });
const cv = { getContext: () => ctx, width: 0, height: 0 };
const win = { console, JSON, Math, Date, Promise, location: loc, localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } },
  document: { body: {}, head: { appendChild() {} }, documentElement: { dir: 'ltr' }, fonts: { ready: Promise.resolve() }, getElementById: () => null, createElement: () => ({}) },
  t: (k, p) => { let s = String(k); if (p) for (const [a, b] of Object.entries(p)) s = s.replaceAll('{' + a + '}', b); return s; }, I18N: { lang: () => 'en', has: () => true }, getComputedStyle: () => ({ fontFamily: 'sans-serif' }), navigator: {} };
win.self = win.window = win; vm.createContext(win);
const rd = f => fs.readFileSync(f, 'utf8');
vm.runInContext(rd('web/js/share-card.js'), win);
const SC = win.ShareCard;
const set = (cfg, f, url = '') => { for (const k of Object.keys(mem)) delete mem[k]; mem['lk.cfg'] = JSON.stringify({ v: cfg }); if (f != null) mem['lk.cert'] = f; loc.search = url; return SC.certOn(); };
assert.equal(set({}), true, 'mặc định bật'); assert.equal(set({ cert: '0' }), false, 'cfg cert=0 tắt khẩn');
assert.equal(set({}, '0'), false, 'lk.cert=0'); assert.equal(set({ cert: '0' }, '1'), true, 'lk.cert=1 ép bật'); assert.equal(set({}, null, '#/outcome?cert=0'), false, '?cert=0 ép tắt');
// vẽ thật vào canvas giả qua openCert: CEFR lớn, 5 ô kỹ năng, chú thích "không phải chứng chỉ chính thức"
const btn = {}; const box = { setAttribute() {}, querySelector: sel => (sel === '#scCv' ? cv : btn) };
win.UI = { modal: () => box, toast() {}, download() {} };
await SC.openCert({ cefr: 'B1', dims: [['Fluency', 'B1'], ['Vocab', 'B2'], ['Accuracy', 'A2'], ['Pron', 'B1'], ['Writing', 'B1']], at: Date.UTC(2026, 11, 19) });
await new Promise(r => setTimeout(r, 20));
assert.equal(cv.width, 1080); assert.equal(cv.height, 1080, 'ảnh vuông 1080');
const texts = calls.filter(c => c[0] === 'fillText').map(c => c[1]);
for (const x of ['B1', 'B2', 'A2', 'Fluency', 'Ước tính CEFR B1', 'lexkite.com']) assert.ok(texts.includes(x), 'vẽ chữ ' + x);
assert.ok(texts.some(x => /không phải chứng chỉ chính thức/.test(x)), 'vẽ chú thích ước tính');
assert.equal(typeof btn.onclick, 'function', 'gắn nút chia sẻ/tải');
assert.equal(typeof SC.openCert, 'function');
const src = rd('web/js/share-card.js');
assert.match(src, /T\('Ước tính theo rubric CEFR của Lexkite, không phải chứng chỉ chính thức\.'\)/, 'thẻ ghi rõ ước tính');
assert.match(src, /ev\('open', 'cert'\)/); assert.match(src, /ev\('send', 'cert'\)/); assert.match(src, /ev\('dl', 'cert'\)/);
const hit = rd('functions/api/hit.js'); assert.match(hit, /\['streak', 'result', 'goal', 'day', 'cert'\]/, 'SHARE_EV có kind cert');
const oc = rd('web/cpack/outcomes-app/outcomes.js');
assert.equal((oc.match(/bindCert\(view,/g) || []).length, 2, 'nút ở trang kết quả và trang tiến bộ'); assert.match(oc, /ShareCard\.certOn\(\)/, 'nút tôn trọng cờ tắt');
assert.match(oc, /e && e\.all \?/, 'chỉ hiện khi có điểm CEFR');
const keys = { share: ['Chứng nhận Can-do', 'Ước tính CEFR {cefr}', 'Ước tính theo rubric CEFR của Lexkite, không phải chứng chỉ chính thức.', 'Mình vừa đo tiếng Anh ở mức ước tính {cefr} cùng Lexkite 🎯 Thử miễn phí tại {url}'], outcomes: ['Chia sẻ chứng nhận'] };
for (const [g, ks] of Object.entries(keys)) for (const l of ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) { const s = rd(`i18n/ui/${l}/${g}.js`); for (const k of ks) assert.ok(s.includes(JSON.stringify(k) + ':"') || s.includes('"' + k + '":"'), `${l}/${g} thiếu ${k}`); }
for (const l of ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) assert.ok(rd(`i18n/ui/${l}/share.js`).includes('{cefr}') && rd(`i18n/ui/${l}/share.js`).includes('{url}'), l + ' giữ biến');
console.log('✓ cando-cert');
