// Test (jsdom): máy mới vào app từ trang đích /go (CTA gắn src=go – build-go.mjs) đi thẳng bước thiết lập, không lặp màn Welcome;
// đường khác giữ nguyên; hai cờ tắt (lk.goSkip '0' · config go_skip '0') đưa về luồng cũ; Back ở bước đầu vẫn về Welcome. Spec: docs/specs/welcome.md
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import jsdom from 'jsdom';
const require = createRequire(import.meta.url);
const { JSDOM } = jsdom, WEB = 'web';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const rd = f => fs.readFileSync(f, 'utf8');
const html = rd(path.join(WEB, 'app', 'index.html')), scripts = [...html.matchAll(/<script(?: defer)? src="([^"]+)"><\/script>/g)].map(m => m[1]);
const tick = (ms = 100) => new Promise(r => setTimeout(r, ms));

ok(/data-app'\)\.indexOf\('\?'\)<0\?'\?':'&'\)\+q/.test(rd('scripts/build-go.mjs')) && /var q='src=go&'/.test(rd('scripts/build-go.mjs')), 'trang đích gắn src=go vào mọi CTA [data-app]');
ok(/\/app\/\?hl=en&(amp;)?src=go|data-app="\/app\/\?hl=en"/.test(rd('web/go/en/index.html')), 'web/go/en có CTA vào app');

async function boot(url, pre) {
  const vc = new jsdom.VirtualConsole(), errors = [];
  const dom = new JSDOM(html.replace(/<!--hero-->[\s\S]*?<!--\/hero-->/, '').replace(/<script(?: defer)? src="[^"]+"><\/script>/g, '').replace(/<link[^>]+>/g, ''), { url, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.addEventListener('error', e => errors.push(e.message)); w.console.error = (...a) => errors.push(a.join(' '));
  w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
  w.CSS = { escape: s => s }; w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
  w.Audio = function () { return { play: async () => {}, pause() {}, addEventListener() {} }; };
  if (pre) pre(w.localStorage);
  for (const f of scripts) { try { w.eval(rd(path.join(WEB, f))); } catch (e) { errors.push(f + ': ' + e.message); } }
  require('./lazyfix.js')(w, fs, path, WEB, errors);
  const until = async (f, ms = 6000) => { for (let t = 0; t < ms && !f(); t += 50) await tick(50); return !!f(); };
  return { w, errors, until, $: s => w.document.querySelector(s), close: () => w.close() };
}
const U = 'http://localhost/app/?sandbox=1&hl=en';

{ // 1. từ /go → thẳng thiết lập
  const a = await boot(U + '&src=go&utm_source=tiktok&c=v12');
  ok(await a.until(() => /^#\/welcome\/setup\?s=/.test(a.w.location.hash) && a.$('#onbBack')), 'src=go, máy mới → bước thiết lập đầu: ' + a.w.location.hash);
  ok(!a.$('#wCard'), 'không vẽ màn Welcome');
  ok(a.w.location.search.includes('src=go') && a.w.location.search.includes('utm_source=tiktok'), 'giữ nguyên tham số nguồn');
  ok(a.w.document.body.classList.contains('bare'), 'thiết lập: giao diện trần');
  if (a.$('#onbBack')) a.$('#onbBack').dispatchEvent(new a.w.MouseEvent('click', { bubbles: true, cancelable: true }));
  ok(await a.until(() => a.w.location.hash === '#/welcome' && a.$('#wCard')), 'Back ở bước đầu → Welcome (không vòng lại thiết lập): ' + a.w.location.hash);
  ok(!a.errors.length, 'không lỗi: ' + a.errors.slice(0, 3).join(' | ')); a.close();
}
{ // 2. không từ /go → Welcome như cũ
  const a = await boot(U + '#/home');
  ok(await a.until(() => a.w.location.hash === '#/welcome' && a.$('#wCard')), 'không có src=go → Welcome: ' + a.w.location.hash); a.close();
}
{ // 3. cờ tắt cục bộ
  const a = await boot(U + '&src=go', L => L.setItem('lk.goSkip', '0'));
  ok(await a.until(() => a.w.location.hash === '#/welcome' && a.$('#wCard')), 'lk.goSkip=0 → Welcome: ' + a.w.location.hash); a.close();
}
{ // 4. cờ tắt từ config công khai
  const a = await boot(U + '&src=go', L => L.setItem('lk.cfg', JSON.stringify({ at: Date.now(), v: { go_skip: '0' } })));
  ok(await a.until(() => a.w.location.hash === '#/welcome' && a.$('#wCard')), 'config go_skip=0 → Welcome: ' + a.w.location.hash); a.close();
}
{ // 5. liên kết sâu từ /go không bị đổi
  const a = await boot(U + '&src=go#/tests');
  await tick(600); ok(a.w.location.hash === '#/tests', 'src=go + liên kết sâu giữ nguyên trang: ' + a.w.location.hash); a.close();
}
console.log(fails ? `go-skip-welcome: ${fails}/${n} lỗi` : `go-skip-welcome: ${n} kiểm, 0 lỗi`);
process.exit(fails ? 1 : 0);
