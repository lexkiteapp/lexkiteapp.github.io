// Cổng "máy chủ ngoài" của add-on (CWS Featured – quyền riêng tư): mọi tên miền https mà mã add-on có thể gọi phải nằm trong
// store/chrome/permissions.lock.json › remote_hosts_fetched (đã khai với cửa hàng); thêm máy chủ mới ⇒ sửa lock + PRIVACY-PRACTICES.md cùng PR.
// Quét: các tệp extension/*.js (không phải app/) + mã web/js mà popup/tab mới nạp (extension/app = bản sinh của web/). Chạy: node scripts/test/ext-hosts.mjs
import fs from 'node:fs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const rd = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const lock = JSON.parse(rd('store/chrome/permissions.lock.json'));
const declared = new Set(lock.remote_hosts_fetched);
// Liên kết điều hướng / không gọi dữ liệu (mở tab, cầu nối trang của Lexkite, namespace SVG): không cần khai như máy chủ nhận dữ liệu
const LINKS = /^(www\.)?lexkite\.com$|^audio\.lexkite\.com$|^lexkite\.pages\.dev$|^lexkiteapp\.github\.io$|^chromewebstore\.google\.com$|^microsoftedge\.microsoft\.com$|^www\.w3\.org$|^www\.google\.com$/;
const files = fs.readdirSync(new URL('../../extension/', import.meta.url)).filter(f => /\.js$/.test(f)).map(f => 'extension/' + f);
for (const h of ['popup.html', 'newtab.html']) for (const m of rd('extension/' + h).matchAll(/src="app\/js\/([\w.-]+\.js)"/g)) { const p = 'web/js/' + m[1]; if (fs.existsSync(new URL('../../' + p, import.meta.url))) files.push(p); }
const seen = new Map();
// Dòng có nhãn `web-only` (chỉ chạy ngoài add-on, vd. !EXT) không tính
for (const f of [...new Set(files)]) for (const line of rd(f).split('\n')) { if (/web-only/.test(line)) continue; for (const m of line.matchAll(/https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) { const h = m[1].toLowerCase(); if (!seen.has(h)) seen.set(h, f); } }
for (const [h, f] of seen) ok(declared.has(h) || [...declared].some(d => h.endsWith('.' + d)) || LINKS.test(h), `${f}: máy chủ ${h} chưa khai trong permissions.lock.json › remote_hosts_fetched`);
for (const d of declared) ok(/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d), `remote_hosts_fetched: "${d}" không phải tên miền`);
console.log(`${fails ? '✗' : '✓'} ext-hosts: ${n - fails}/${n} (${seen.size} tên miền trong mã)`);
process.exit(fails ? 1 : 0);
