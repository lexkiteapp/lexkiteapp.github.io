// Khung tĩnh #/me (Stitch v2, người dùng mới) và #/review (chưa có flashcard) – vẽ NGAY lần vẽ đầu như khung #/path, #/dict (scripts/lib/path-skel.mjs).
// Đo 3/12 (mobile-qa): review 6,4 s, me 5,9 s – nội dung thật chỉ vẽ sau ~600 KB JS khung, Lantern tính hết vào LCP.
// #/me: HTML dựng bằng CHÍNH mã của app (web/js/ux1-me.js Ux1Me.build + web/js/st/v2/runtime.js ST2.mount + me.js) chạy trong vm với trạng thái người mới
//   → cùng DOM/class/chuỗi dịch với trang thật; routes.me thay cả #view (nút mới → không tính dịch chuyển bố cục). CSS Stitch của màn nạp đồng bộ trong <head> (cùng tệp app dùng).
// #/review: đúng thẻ "Chưa có flashcard nào" của study.js (routes.review khi không có thẻ), giữ thanh thoát [data-lkph].
// Chỉ dùng khi chắc là người mới (localStorage không có game/stats và gợi ý số thẻ lk.nc chưa > 0, xem core.js) – người cũ: không khung, chạy như trước.
import fs from 'node:fs'; import vm from 'node:vm';
import { LANGS, rd, dictOf } from './path-skel.mjs';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tOf = D => (s, v) => { let r = D[s] || s; if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)); return r; };

// ---- #/me
const LBL = { vi: 'Tiếng Việt' };
const langName = l => { const g = {}; vm.runInNewContext(rd('web/js/i18n.js').replace(/^/, ''), sandboxFor(g, l, {}), { timeout: 2000 }); return g.I18N && g.I18N.LANGS && g.I18N.LANGS[l] ? g.I18N.LANGS[l][1] : LBL[l] || l; };
function sandboxFor(g, l, D) {
  const store = {}, ls = { getItem: k => (k === 'vb.uiLang' ? l : store[k] ?? null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
  const document = { documentElement: el(), body: el(), head: { appendChild: s => { (g.__css || (g.__css = [])).push(s.textContent || ''); } }, createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, readyState: 'complete', cookie: '' };
  Object.assign(g, { self: g, window: g, globalThis: g, document, localStorage: ls, sessionStorage: ls, navigator: { language: l, languages: [l] }, location: { hash: '#/me', search: '', hostname: 'lexkite.com', pathname: '/app/' }, console, setTimeout: () => 0, clearTimeout() {}, Promise, URLSearchParams, Intl, Date, Math, JSON });
  g.t = tOf(D); return g;
}
export function meHtml(l) {
  const D = dictOf(l), g = sandboxFor({}, l, D), t = g.t;
  const state = { cards: {}, settings: { theme: 'auto', dailyGoal: 20, reminderOn: true, sfx: true }, stats: { days: {} }, game: {}, user: null };
  g.I18N = { lang: () => l, LANGS: { [l]: [l, langName(l)] } };
  g.Core = { todayKey: () => '2026-01-01', Stats: { freezeInfo: () => ({ left: 0, max: 2 }) }, Cards: { dueCount: () => ({ due: 0 }) }, Store: { get: async (k, f) => f } };
  vm.runInNewContext(rd('web/js/game.js'), g, { timeout: 2000 });
  const view = { innerHTML: '', get firstElementChild() { return { firstElementChild: { querySelectorAll: () => [], addEventListener() {} }, querySelector: () => null }; }, querySelector: () => null, querySelectorAll: () => [] };
  g.ST = { esc };
  g.UI = { esc, modal() {} };
  g.Sync = { nice: s => s, renderBox() {}, can: true };
  g.App = { state, routes: { me() {} }, guard: f => f, W: p => p, EXAMS: { ielts: { short: 'IELTS', name: 'IELTS' } }, exam: () => 'ielts', streak: () => 0, forgetting: () => [],
    isAdmin: () => Promise.resolve(false), blogLive: () => Promise.resolve(false), blogHref: () => '/' + l + '/blog/', aboutUrl: () => '/' + l + '/?home=1', adminUrl: () => '', goalLabel: x => String(x.target),
    ux1On: () => true, onCleanup() {}, need: () => Promise.resolve() };
  for (const f of ['web/js/st/v2/runtime.js', 'web/js/st/v2/shell.js', 'web/js/st/v2/me.js', 'web/js/ux1-me.js']) vm.runInNewContext(rd(f), g, { timeout: 2000, filename: f });
  if (!g.Ux1Me || !g.ST2 || !g.ST2.mount) throw new Error('route-skel: thiếu Ux1Me.build/ST2.mount – ux1-me.js/runtime.js đổi giao diện xuất');
  return g.Ux1Me.build().then(d => { g.ST2.mount(view, 'me', d, 'me'); return { html: view.innerHTML, css: (g.__css || []).join('') }; });
}

// ---- #/review: thẻ "chưa có flashcard" của study.js (routes.review, nhánh không có thẻ)
const REV_EMPTY = '<div class="study-wrap"><div class="card empty"><div class="em" data-kit="empty-flashcards">🃏</div><h1>${t(\'Chưa có flashcard nào\')}</h1><p>${t(\'Thêm từ từ thư viện hoặc tra từ điển để bắt đầu.\')}</p><div class="row center"><a class="btn primary" href="#/library">${t(\'Mở thư viện\')}</a><a class="btn" href="#/dict">${t(\'Tra từ\')}</a></div></div></div>';
const st = rd('web/js/study.js');
if (!st.includes('view.innerHTML = `' + REV_EMPTY + '`')) { console.error('✗ route-skel: study.js đổi thẻ "Chưa có flashcard nào" – cập nhật REV_EMPTY trong scripts/lib/route-skel.mjs'); process.exit(1); }
export const reviewHtml = l => { const t = tOf(dictOf(l)); return REV_EMPTY.replace(/\$\{t\('((?:[^'\\]|\\.)*)'\)\}/g, (m, k) => esc(t(k))).replace('<div class="study-wrap">', '<div class="study-wrap" id="lkRv">'); };

// Người mới (cổng chung, chạy trong trang): không có game/stats, gợi ý số thẻ (lk: <tiền tố>nc, core.js Store) chưa > 0
const NEW = 'var s=localStorage,P=/[?&]sandbox=1/.test(location.search)?"sbx.":"ielts.";if(s.getItem(P+"game")||s.getItem(P+"stats")||+s.getItem(P+"nc")>0)return off();';
const RUN = 'function off(){window.__lkSk=0;document.documentElement.classList.remove("lk-sk")}function done(){var v=document.getElementById("view");if(v){v.style.animation="none";addEventListener("hashchange",function(){v.style.animation=""},{once:true})}document.documentElement.classList.remove("lk-sk");requestAnimationFrame(function(){requestAnimationFrame(function(){window.__lkSkd=1;window.dispatchEvent(new Event("lk:skel"))})})}'
  + 'function at(f){if(document.getElementById("view"))f();else{var mo=new MutationObserver(function(){if(document.getElementById("view")){mo.disconnect();f()}});mo.observe(document,{childList:true,subtree:true});document.addEventListener("DOMContentLoaded",f)}}';
const rfile = l => `/* SINH TỰ ĐỘNG bởi scripts/lib/route-skel.mjs – KHÔNG sửa tay. Khung #/review (${l}) người mới: thẻ "chưa có flashcard" vẽ ngay; routes.review thay cả #view. */\n`
  + `(function(){${RUN}function go(){var v=document.getElementById("view");if(!v||go.d)return;if(document.documentElement.classList.contains("lk-fo")&&!v.firstChild&&document.readyState==="loading"){var o=new MutationObserver(function(){if(v.firstChild){o.disconnect();go()}});o.observe(v,{childList:true});document.addEventListener("DOMContentLoaded",go);return}go.d=1;${NEW}var f=document.fonts,ok=function(){var p=v.querySelector(".lk-ph"),h=${JSON.stringify(reviewHtml(l))};if(p)p.outerHTML=h;else if(!v.firstChild)v.innerHTML=h;else return off();done()};if(f&&f.load)Promise.race([Promise.all([f.load('400 15px "Be Vietnam Pro"'),f.load('800 15px "Be Vietnam Pro"')]),new Promise(function(r){setTimeout(r,1200)})]).then(ok,ok);else ok()}at(go)})();\n`;

// CSS của màn Tôi: cùng tệp app nạp (BCSS ux1 trong app.js + ST2 css('me')); 'me.css' tách chữ để build-hash KHÔNG đổi sang /h/ (runtime.js ghép động → app nạp tên gốc, dùng lại bộ đệm)
const ME_CSS = ['css/st-v2-ux1-pre.css', 'css/st-home.css'];
const app = rd('web/js/app.js');
if (!app.includes("ux1: ['css/st-v2-ux1-pre.css', 'css/st-home.css']")) { console.error('✗ route-skel: BCSS ux1 (app.js) đổi – cập nhật ME_CSS'); process.exit(1); }
const mfile = (l, r) => `/* SINH TỰ ĐỘNG bởi scripts/lib/route-skel.mjs – KHÔNG sửa tay. Khung #/me (${l}) người mới, Stitch v2: HTML dựng bằng Ux1Me.build + ST2.mount (vm); routes.me thay cả #view. */\n`
  + `(function(){${RUN}${NEW}var L=location;if(!(/[?&]ux1=1\\b/.test(L.search+L.hash)||sessionStorage.getItem('lk.ux1.pv')==='1'||s.getItem('lk.ux1')==='1'||s.getItem('lk.ux1c')==='1'||(s.getItem('lk.cfg')==null&&s.getItem('lk.ux1')!=='0')))return off();document.write(${JSON.stringify(ME_CSS.map(h => `<link rel="stylesheet" href="${h}">`).join(''))}+'<link rel="stylesheet" href="css/st-v2-'+'me.css">');`
  + `function paint(){var v=document.getElementById("view");if(!v||v.firstChild)return off();var c=document.createElement("style");c.textContent=${JSON.stringify(r.css)};document.head.appendChild(c);`
  + `document.documentElement.classList.add("ic-wait-o","ic-wait-r");document.body.classList.add("st","v2on");v.innerHTML=${JSON.stringify(r.html.replace('<div class="v2s-me">', '<div class="v2s-me" id="lkMe">'))};done()}`
  + `function go(){if(go.d)return;go.d=1;var f=document.fonts;if(f&&f.load)Promise.race([f.load('600 16px "Plus Jakarta Sans"'),new Promise(function(r){setTimeout(r,1200)})]).then(paint,paint);else paint()}at(go)})();\n`;

export const buildRouteSkeletons = async () => {
  const out = {};
  for (const l of LANGS) { out[`r-${l}.js`] = rfile(l); out[`m-${l}.js`] = mfile(l, await meHtml(l)); }
  return out;
};
