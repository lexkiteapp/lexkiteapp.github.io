#!/usr/bin/env node
// Khung #/path vẽ ngay (scripts/lib/path-skel.mjs sinh từ nguồn; app-loader ghi vào dist/js/path-skel): (1) app-loader ghi đủ 15 tệp; (2) DOM khung dùng đúng class/thuộc tính của DayPath.map (path-day.js);
// (3) script nạp trong web/app/index.html: người dùng mặc định IELTS/chưa có cài đặt → nạp đúng ngôn ngữ, track khác → không nạp; (4) route() không đè khung bằng khung chờ.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import jsdom from 'jsdom'; import { buildSkeletons } from '../lib/path-skel.mjs'; import { buildRouteSkeletons } from '../lib/route-skel.mjs';
import { appSrc } from './lib/app-src.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), bad = [], LANGS = ['vi', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt', 'ru', 'th', 'tr', 'zh'];
const SK = { ...buildSkeletons(), ...await buildRouteSkeletons() }; // tệp khung KHÔNG commit: app-loader sinh vào dist/js/path-skel lúc dựng (ngoài ngân sách byte người học)
{ // app-loader ghi tệp khung cạnh js/ của bản dựng (không commit trong web/js)
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pskel-')); fs.mkdirSync(path.join(d, 'app')); fs.mkdirSync(path.join(d, 'js'));
  const idx = rd('web/app/index.html').replace(/(<\/body>)/, '<noscript><nav></nav></noscript>\n$1'); fs.writeFileSync(path.join(d, 'app/index.html'), idx);
  try { execFileSync('node', ['scripts/app-loader.mjs', path.join(d, 'app/index.html')], { stdio: 'pipe' }); const got = fs.readdirSync(path.join(d, 'js/path-skel')).sort().join(); if (got !== Object.keys(SK).sort().join()) bad.push('app-loader ghi thiếu/thừa tệp khung: ' + got); }
  catch (e) { bad.push('app-loader lỗi: ' + String(e.stderr || e.message).slice(0, 200)); } fs.rmSync(d, { recursive: true, force: true }); }
const pd = rd('web/js/path-day.js'), real = pd.slice(pd.indexOf('<details class="dp-stage"'), pd.indexOf('<div class="dp-body">'));
for (const c of ['class="dp-stage"', 'data-st="${st.id}"', 'class="stage-banner" style="--sc:${st.color};cursor:pointer"', 'class="tiny stage-lv"', '<h2 style="margin:.1rem 0">', '<div class="small" style="opacity:.92">', 'class="small stage-cando">🎯 ']) if (!real.includes(c)) bad.push(`path-day.js đổi DOM banner (${c}) – cập nhật scripts/build-path-skel.mjs + khung`);
const run = l => { const w = new jsdom.JSDOM('<body><main id="view"></main></body>', { url: 'http://localhost/app/#/path', runScripts: 'outside-only', pretendToBeVisual: true }).window; w.eval(SK[`${l}.js`]); w.document.dispatchEvent(new w.Event('DOMContentLoaded')); return w.document; };
for (const l of LANGS) { const d = run(l), ds = d.querySelectorAll('#lkPath details.dp-stage'); if (ds.length !== 5 || !ds[0].open || ds[1].open) bad.push(`${l}: khung phải có 5 chặng, chặng 0 mở`); if (!d.querySelector('#lkPath h1')?.textContent.trim() || [...d.querySelectorAll('.stage-cando')].some(x => x.textContent.length < 8)) bad.push(`${l}: thiếu chữ`); if (l !== 'vi' && d.querySelector('h2').textContent.includes('Chặng')) bad.push(`${l}: chữ chưa dịch`); if (!d.getElementById('lkPathCss')) bad.push(`${l}: thiếu style`); }
for (const [store, want] of [[{}, true], [{ 'lk.ux1': '0' }, false], [{ 'lk.cfg': '{"v":{"lv2_kill":"1"}}' }, false]]) { // khung Stitch ẩn thanh trên sẵn (CLS)
  const w = new jsdom.JSDOM('<body><main id="view"></main></body>', { url: 'http://localhost/app/#/path', runScripts: 'outside-only', pretendToBeVisual: true }).window;
  for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v); w.eval(SK['en.js']); w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  if (!!w.document.querySelector('#lkPath[data-v2]') !== want) bad.push(`khung #/path data-v2 phải là ${want} với ${JSON.stringify(store)}`); }
{ const w = new jsdom.JSDOM('<body><main id="view"><p>x</p></main></body>', { url: 'http://localhost/app/#/path', runScripts: 'outside-only', pretendToBeVisual: true }).window; w.eval(SK['en.js']); w.document.dispatchEvent(new w.Event('DOMContentLoaded')); if (w.document.getElementById('lkPath')) bad.push('không được đè #view đã có nội dung'); }
{ const w = new jsdom.JSDOM('<body><main id="view"></main></body>', { url: 'http://localhost/app/#/home', runScripts: 'outside-only', pretendToBeVisual: true }).window; w.eval(SK['en.js']); w.document.dispatchEvent(new w.Event('DOMContentLoaded')); if (w.document.getElementById('lkPath')) bad.push('chỉ vẽ ở #/path'); }
// #/placement: màn giới thiệu – 15 ngôn ngữ, có chữ, nút Bắt đầu đặt cờ __lkPlGo; chuỗi/DOM khớp placement.js
{ const src = rd('web/js/placement.js');
  for (const c of ['<div class="study-wrap pl-wrap"><div class="card pl-result">', '<div class="pl-em" aria-hidden="true">🧭</div>', '<h2 class="pl-h">', '<p class="small muted">', '<div class="pl-cta"><button class="btn primary lg block" id="go" data-lk-primary>']) if (!src.includes(c)) bad.push(`placement.js đổi DOM màn giới thiệu (${c}) – cập nhật scripts/lib/path-skel.mjs`);
  for (const l of LANGS) { const w = new jsdom.JSDOM('<body><main id="view"></main></body>', { url: 'http://localhost/app/#/placement', runScripts: 'outside-only', pretendToBeVisual: true }).window;
    w.eval(SK[`pl-${l}.js`]); w.document.dispatchEvent(new w.Event('DOMContentLoaded')); const d = w.document, go = d.querySelector('#lkPath #go');
    if (!d.querySelector('#lkPath .pl-h')?.textContent.trim() || !go || !d.querySelector('#lkPath p b') || !d.getElementById('lkPlCss')) bad.push(`pl-${l}: thiếu tiêu đề/nút/đoạn mô tả/style`);
    if (l !== 'vi' && /Kiểm tra|Bắt đầu/.test(d.getElementById('view').textContent)) bad.push(`pl-${l}: chữ chưa dịch`);
    if (go) { go.click(); if (!w.__lkPlGo || !go.disabled) bad.push(`pl-${l}: bấm Bắt đầu phải đặt __lkPlGo + khoá nút`); } }
  { const w = new jsdom.JSDOM('<body><main id="view"><div class="study-top lk-exitbar" data-lkph>x</div></main></body>', { url: 'http://localhost/app/#/placement', runScripts: 'outside-only', pretendToBeVisual: true }).window; w.eval(SK['pl-en.js']); w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
    if (!w.document.getElementById('lkPath') || w.document.querySelector('[data-lkph]')) bad.push('placement: khung phải thay khung chờ thoát (data-lkph) của script đầu trang (#/placement là màn tập trung)'); }
  if (!/__lkPlGo\) \{ window\.__lkPlGo = 0; \$\('#go'\)\.click\(\)/.test(src)) bad.push('placement.js phải tự bấm Bắt đầu khi __lkPlGo'); }
const html = rd('web/app/index.html'), m = html.match(/<script>\/\* #\/path \(và #\/placement\) mở thẳng[\s\S]*?<\/script>/);
if (!m) bad.push('index.html thiếu script nạp khung #/path'); else {
  const loads = (url, store, lang = 'en-US') => { const dom = new jsdom.JSDOM('<head></head><body><main id="view"></main></body>', { url, runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window; Object.defineProperty(w.navigator, 'languages', { value: [lang] });
    for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v); const wr = []; w.document.write = x => wr.push(x); w.eval(m[0].replace(/^<script>/, '').replace(/<\/script>$/, '')); return wr.map(x => (x.match(/src=([^>\s]+)/) || [])[1]).filter(Boolean); };
  const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${msg}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
  eq(loads('http://localhost/app/#/path', {}), ['js/path-skel/en.js'], 'người mới → en');
  eq(loads('http://localhost/app/#/path', {}, 'de-DE'), ['js/path-skel/de.js'], 'trình duyệt de');
  eq(loads('http://localhost/app/?hl=ja#/path', { 'vb.uiLang': 'fr' }), ['js/path-skel/ja.js'], '?hl thắng vb.uiLang');
  eq(loads('http://localhost/app/#/path', { 'vb.uiLang': 'vi' }), ['js/path-skel/vi.js'], 'vb.uiLang');
  eq(loads('http://localhost/app/#/path', { 'ielts.settings': JSON.stringify({ exam: 'toeic' }) }), [], 'exam toeic → không nạp');
  eq(loads('http://localhost/app/#/path', { 'ielts.settings': JSON.stringify({ tracks: { cur: 'comm' } }) }), [], 'track comm → không nạp');
  eq(loads('http://localhost/app/#/path', { 'ielts.settings': JSON.stringify({ tracks: { cur: 'ielts' } }) }), ['js/path-skel/en.js'], 'track ielts → nạp');
  eq(loads('http://localhost/app/?sandbox=1#/path', { 'sbx.settings': JSON.stringify({ exam: 'general' }) }), [], 'sandbox đọc sbx.settings');
  eq(loads('http://localhost/app/#/placement', {}), ['js/path-skel/pl-en.js'], 'placement → pl-en');
  eq(loads('http://localhost/app/#/placement', {}, 'vi-VN'), ['js/path-skel/pl-vi.js'], 'placement vi');
  eq(loads('http://localhost/app/#/placement', { 'ielts.settings': '{"exam":"toeic"}' }), ['js/path-skel/pl-en.js'], 'placement: mọi người dùng');
  eq(loads('http://localhost/app/#/home', {}), [], 'chỉ #/path');
  eq(loads('http://localhost/app/#/path?x=1', {}), ['js/path-skel/en.js'], '#/path?query');
}
if (!html.includes('window.__lkSk=1;') || !/__lkSk\)\{try\{new P\(function\(q,o2\)/.test(rd('scripts/app-loader.mjs'))) bad.push('JS khung #/path phải chờ LCP rơi vào #lkPath – app-loader + script nạp + khung');
if (!/!document\.querySelector\('#lkHero,#lkPath,#lkDict,#lkMe,#lkRv'\)\) skel/.test(appSrc())) bad.push('route() phải không thay khung #lkPath bằng khung chờ');
{ // khung #/dict: đoạn mô tả đầu trang đúng chuỗi dịch của dict-page.js, 15 ngôn ngữ; chỉ vẽ ở #/dict; script nạp khớp ngôn ngữ; JS khung chờ LCP trong #lkDict
  const SUBK = 'Định nghĩa Oxford Languages · phiên âm UK/US · câu song ngữ · collocation · từ liên quan', seen = new Set();
  const runD = (l, hash = '#/dict/hello') => { const w = new jsdom.JSDOM('<body><main id="view"></main></body>', { url: 'http://localhost/app/' + hash, runScripts: 'outside-only', pretendToBeVisual: true }).window; w.eval(SK[`d-${l}.js`]); w.document.dispatchEvent(new w.Event('DOMContentLoaded')); return w.document; };
  for (const l of LANGS) { const p = runD(l).querySelector('#lkDict p'); if (!p || !p.textContent.trim()) { bad.push(`dict ${l}: thiếu đoạn mô tả`); continue; } seen.add(p.textContent); if (l !== 'vi' && p.textContent === SUBK) bad.push(`dict ${l}: chưa dịch`); }
  if (seen.size < 15) bad.push('dict: 15 ngôn ngữ phải có 15 bản khác nhau, có ' + seen.size);
  if (runD('en', '#/dict').querySelector('#lkDict') === null || runD('en', '#/dictionary-x').querySelector('#lkDict') || runD('en', '#/home').querySelector('#lkDict')) bad.push('dict: chỉ vẽ ở #/dict và #/dict/<từ>');
  const dm = html.match(/<script>\/\* #\/dict\[\/từ\] mở thẳng[\s\S]*?<\/script>/);
  if (!dm) bad.push('index.html thiếu script nạp khung #/dict'); else { const ld = (url, lang = 'en-US') => { const w = new jsdom.JSDOM('<head></head><body><main id="view"></main></body>', { url, runScripts: 'outside-only' }).window; Object.defineProperty(w.navigator, 'languages', { value: [lang] }); const wr = []; w.document.write = x => wr.push(x); w.eval(dm[0].replace(/^<script>/, '').replace(/<\/script>$/, '')); return wr.map(x => (x.match(/src=([^>\s]+)/) || [])[1]).filter(Boolean); };
    const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`dict ${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
    eq(ld('http://localhost/app/#/dict/hello'), ['js/path-skel/d-en.js'], 'en'); eq(ld('http://localhost/app/#/dict', 'vi-VN'), ['js/path-skel/d-vi.js'], 'vi'); eq(ld('http://localhost/app/?hl=ja#/dict?x=1'), ['js/path-skel/d-ja.js'], '?hl'); eq(ld('http://localhost/app/#/path'), [], 'path không nạp khung dict'); eq(ld('http://localhost/app/#/dictx'), [], '#/dictx'); }
  if (!/__lkSk&&\["#\/review","#\/dict","#\/me"\]/.test(rd('scripts/app-loader.mjs')) || !rd('scripts/app-loader.mjs').includes("closest('#lkPath,#lkDict,#lkMe,#lkRv')")) bad.push('app-loader: có khung tĩnh thì #/dict không nạp JS ngay – chờ LCP rơi vào #lkDict');
}
{ // #/me, #/review (scripts/lib/route-skel.mjs): chỉ người mới; me = DOM Stitch thật (Ux1Me.build + ST2.mount), review = thẻ "chưa có flashcard" của study.js; giữ thanh thoát [data-lkph]
  const page = (file, hash, store = {}, body = '<main id="view"></main>') => { const dom = new jsdom.JSDOM(`<head></head><body class="ux1">${body}</body>`, { url: 'http://localhost/app/' + hash, runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window;
    for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v); w.document.write = () => {}; w.document.documentElement.classList.add('lk-sk'); w.__lkSk = 1; w.eval(SK[file]); w.document.dispatchEvent(new w.Event('DOMContentLoaded')); return w; };
  const wait = () => new Promise(r => setTimeout(r, 30));
  for (const l of LANGS) { const w = page(`m-${l}.js`, '#/me'); await wait(); const d = w.document, me = d.querySelector('#view > #lkMe.v2s-me');
    if (!me || !me.querySelector('header.hb') || !me.querySelector('nav') || !me.querySelector('main')) bad.push(`me ${l}: khung phải là trang Tôi Stitch (thanh hub + main + thanh tab)`);
    if (d.documentElement.classList.contains('lk-sk') || !w.__lkSk) bad.push(`me ${l}: vẽ xong phải gỡ lk-sk, giữ __lkSk`);
    if (l !== 'vi' && /Chế độ màu|Ngôn ngữ|Tùy chọn/.test(d.getElementById('view').textContent)) bad.push(`me ${l}: chữ chưa dịch`);
    const r = page(`r-${l}.js`, '#/review').document; if (!r.querySelector('#lkRv .card.empty h1')?.textContent.trim() || !r.querySelectorAll('#lkRv a.btn').length) bad.push(`review ${l}: thiếu thẻ chưa có flashcard`);
    if (l !== 'vi' && /Chưa có flashcard/.test(r.getElementById('view').textContent)) bad.push(`review ${l}: chữ chưa dịch`); }
  for (const [f, h] of [['m-en.js', '#/me'], ['r-en.js', '#/review']]) for (const st of [{ 'ielts.game': '{"xp":5}' }, { 'ielts.stats': '{}' }, { 'ielts.nc': '3' }]) { const w = page(f, h, st); await wait();
    if (w.document.querySelector('#lkMe,#lkRv') || w.__lkSk || w.document.documentElement.classList.contains('lk-sk')) bad.push(`${f}: người cũ ${Object.keys(st)[0]} → không khung, __lkSk=0, gỡ lk-sk`); }
  { const w = page('m-en.js', '#/me', { 'lk.ux1': '0', 'lk.cfg': '{}' }); await wait(); if (w.document.querySelector('#lkMe') || w.__lkSk) bad.push('me: ux1 tắt → không khung'); }
  { const w = page('r-en.js', '#/review', {}, '<main id="view"><div class="study-top lk-exitbar" data-lkph>x</div><div class="skel-page lk-ph"></div></main>'), d = w.document;
    if (!d.querySelector('[data-lkph]') || d.querySelector('.lk-ph') || !d.querySelector('#lkRv')) bad.push('review: giữ thanh thoát data-lkph, thay khung chờ .lk-ph bằng thẻ'); }
  { const st = rd('web/js/core.js'); if (!st.includes("if (key === 'cards') try { localStorage.setItem(PREFIX + 'nc', '' +")) bad.push('core.js Store.set phải ghi gợi ý số thẻ <tiền tố>nc'); }
  const dm = html.match(/<script>\/\* #\/dict\[\/từ\] mở thẳng[\s\S]*?<\/script>/);
  if (dm) { const ld = url => { const w = new jsdom.JSDOM('<head></head><body><main id="view"></main></body>', { url, runScripts: 'outside-only' }).window; const wr = []; w.document.write = x => wr.push(x); w.eval(dm[0].replace(/^<script>/, '').replace(/<\/script>$/, '')); return wr.map(x => (x.match(/src=([^>\s]+)/) || [])[1]).filter(Boolean); };
    const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`route-skel nạp ${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
    eq(ld('http://localhost/app/?hl=en#/me'), ['js/path-skel/m-en.js'], 'me'); eq(ld('http://localhost/app/?hl=de#/review'), ['js/path-skel/r-de.js'], 'review'); eq(ld('http://localhost/app/?hl=en#/review?hub=1'), [], 'review hub'); eq(ld('http://localhost/app/?hl=en#/meet'), [], '#/meet'); }
}
if (bad.length) { console.error('✗ path-skel:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`✓ path-skel: ${LANGS.length} ngôn ngữ · DOM khớp path-day.js · script nạp đúng điều kiện`);
