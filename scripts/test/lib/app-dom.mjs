// Chạy APP THẬT (web/app/index.html) trong jsdom cho test giao diện: nạp đủ script khung + gói lười, qua màn thiết lập đầu, trả các hàm thao tác.
// Gỡ <script>/<link> qua DOM (không cắt chuỗi HTML bằng regex). runScripts 'outside-only' → trang không tự chạy gì trước khi ta nạp.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import jsdom from 'jsdom';
const require = createRequire(import.meta.url), WEB = 'web';
/** css: chuỗi style thêm vào head · ls: localStorage đặt trước · fetch(url) → nội dung JSON hoặc null (404) · said: mảng ghi lời đọc */
export async function bootApp({ css = '', ls = {}, fetch = () => null, said = [] } = {}) {
  const html = fs.readFileSync(path.join(WEB, 'app', 'index.html'), 'utf8'), h0 = html.indexOf('<!--hero-->'), h1 = html.indexOf('<!--/hero-->');
  const vc = new jsdom.VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) console.error(e.message); });
  const w = new jsdom.JSDOM(h0 < 0 ? html : html.slice(0, h0) + html.slice(h1), { url: 'http://localhost/app/#/home', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }).window;
  const doc = w.document, errors = [], tags = [...doc.querySelectorAll('script[src]')].filter(s => s.getAttributeNames().every(a => a === 'src' || a === 'defer'));
  const scripts = tags.map(s => s.getAttribute('src'));
  for (const el of [...tags, ...doc.querySelectorAll('link')]) el.remove();
  if (css) doc.head.append(Object.assign(doc.createElement('style'), { textContent: css }));
  for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
  w.addEventListener('error', e => errors.push(e.message));
  w.console.error = (...a) => errors.push(a.join(' '));
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.CSS = { escape: s => s };
  w.fetch = async url => { const j = fetch(String(url)); return { ok: !!j, status: j ? 200 : 404, json: async () => j || {}, text: async () => (j ? JSON.stringify(j) : '') }; };
  for (const f of scripts) { try { w.eval(fs.readFileSync(path.join(WEB, f), 'utf8')); } catch (e) { errors.push(f + ': ' + e.message); } }
  require('../lazyfix.js')(w, fs, path, WEB, errors);
  const tick = (ms = 40) => new Promise(r => setTimeout(r, ms));
  const $ = (s, r = doc) => r.querySelector(s), $$ = (s, r = doc) => [...r.querySelectorAll(s)];
  const go = async (h, ms = 150) => { w.location.hash = h; await tick(ms); };
  const until = async (f, ms = 3000) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await tick(30); return f(); };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  w.UI.speak = s => { said.push(s); }; // app.js giữ tham chiếu speak lúc nạp → chặn cả ở tầng TTS
  w.speechSynthesis = { speak: u => { said.push(u.text); }, cancel() {}, getVoices: () => [], pause() {}, resume() {} };
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.Audio = function () { return { play: async () => { said.push('audio'); }, pause() {}, addEventListener() {} }; };
  await tick(300); await go('#/welcome/setup'); // thiết lập từng bước (onboard.js): Tiếp tục tới màn cuối rồi Bắt đầu
  for (let i = 0; i < 60 && !$('#go'); i++) { if ($('#obNext')) $('#obNext').click(); await tick(100); }
  if ($('#go')) $('#go').click(); await tick(1500);
  return { w, errors, scripts, tick, $, $$, go, until, click };
}
