// Cổng chống tái phát (kiểm toán 18/11, lesson-perf): `:has()` gắn vào html/body/:root với ĐUÔI HẬU DUỆ bị đánh giá lại ở MỖI lần DOM đổi
// → hơn 1700 lượt tính lại style/bài học (≈ 25 % thời gian luồng chính ở CPU 4×). Dùng cờ data-has-* (js/ui.js watchFlags) hoặc `:has(> con trực tiếp)`.
// Cũng chặn `void el.offsetWidth` (ép layout đồng bộ trong lượt chạm) ở lesson/ui.js: khởi động lại animation bằng requestAnimationFrame.
import fs from 'node:fs';
import { appSrc } from './lib/app-src.mjs';
let bad = 0; const fail = m => { console.error('✗ no-root-has: ' + m); bad++; };
for (const f of fs.readdirSync('web/css').filter(x => x.endsWith('.css') && !/^(adm|admin)\.css$/.test(x))) {
  const s = fs.readFileSync('web/css/' + f, 'utf8');
  for (const m of s.matchAll(/(?:^|[},\s])((?:html|body|:root)(?:[.#\[][^{},\s:]*)*)\s*:has\(\s*(?!>)([^)]*)\)/g)) fail(`web/css/${f}: «${m[1]}:has(${m[2].slice(0, 40)})» – dùng cờ data-has-* hoặc :has(> …)`);
}
const ui = fs.readFileSync('web/js/lesson/ui.js', 'utf8');
if (/void\s+\w+\.offsetWidth/.test(ui)) fail('web/js/lesson/ui.js: `void x.offsetWidth` ép layout trong lượt chạm – dùng requestAnimationFrame');
if (/void\s+view\.offsetWidth/.test(appSrc())) fail('web/js/app.js: route() ép layout bằng `void view.offsetWidth` – khởi động lại hiệu ứng bằng requestAnimationFrame');
if (!/watchFlags/.test(fs.readFileSync('web/js/ui.js', 'utf8'))) fail('web/js/ui.js: thiếu watchFlags (cờ data-has-*)');
// 21/11 (Scroll perf main đỏ): ngọn lửa SVG (.st-fl, transform-box:fill-box, vô hạn) tính lại layout MỖI khung khi cuộn (~400 lần, 117–294 ms; --variant noanim → 2 lần). Các tuyến ux1 KHÔNG nạp lazy-ui.css (app.js LZCSS) nên luật tạm dừng ở đó không tới → runtime.js phải tự mang luật tạm dừng khi cuộn.
const rt = fs.readFileSync('web/js/st/v2/runtime.js', 'utf8');
if (!/\.st-fl \.fl-mid\.lk-pz[^{]*\{[^}]*animation-play-state:\s*paused/.test(rt)) fail('web/js/st/v2/runtime.js: ngọn lửa .st-fl chạy vô hạn mà thiếu `.st-fl .fl-mid.lk-pz … {animation-play-state:paused}` (lazy-ui.css không nạp ở ux1) → layout mỗi khung khi cuộn');
// 18/12: tạm dừng khi cuộn = .lk-pz trên CHÍNH phần tử (app.js PAUSE); đổi class ở <html>/<body> khi cuộn = tính lại style cả trang (reading 34k px: 80–90 ms/lần)
{ const a = appSrc(), m = /const PAUSE = '([^']+)'/.exec(a);
  if (!m || !['.st-fl .fl-mid', '.st-fl .fl-core', '.flame-icon', '.shimmer-fx'].every(x => m[1].includes(x))) fail('web/js/app.js: PAUSE (hiệu ứng tạm dừng khi cuộn) thiếu .st-fl .fl-mid/.fl-core/.flame-icon/.shimmer-fx');
  if (/addEventListener\('scroll'[^\n]*\b(de|document\.documentElement|document\.body)\.classList\.(add|remove|toggle)/.test(a)) fail('web/js/app.js: bộ lắng nghe cuộn đổi class ở <html>/<body> → tính lại style cả trang mỗi đợt cuộn'); }
for (const f of ['web/css/style.css', 'web/css/lazy-ui.css']) if (/\.lk-scrolling\b/.test(fs.readFileSync(f, 'utf8'))) fail(f + ': còn bộ chọn .lk-scrolling (class gốc khi cuộn đã bỏ – dùng .lk-pz)');
if (bad) process.exit(1);
console.log('✓ no-root-has: không còn :has() hậu duệ ở html/body, lesson/ui.js không ép layout bằng offsetWidth');
