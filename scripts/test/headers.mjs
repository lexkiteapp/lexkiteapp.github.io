// 🔒 Kiểm web/_headers (Cloudflare Pages): mỗi đường dẫn chỉ khai 1 lần (khai trùng → Pages chỉ giữ khối cuối, header bảo mật mất âm thầm – lỗi live trước 17/10/2026)
// và khối /* có đủ header bảo mật bắt buộc. Chạy: node scripts/test/headers.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../../web/_headers', import.meta.url), 'utf8');
const rules = new Map(); let cur = null; const errs = [];
for (const raw of src.split('\n')) {
  const line = raw.replace(/\s+$/, '');
  if (!line || line.trimStart().startsWith('#')) continue;
  if (!/^\s/.test(line)) { if (rules.has(line)) errs.push(`đường dẫn khai trùng: ${line}`); cur = []; rules.set(line, cur); continue; }
  if (!cur) { errs.push(`header ngoài khối: ${line.trim()}`); continue; }
  const t = line.trim();
  if (t.startsWith('! ')) { cur.push(['!', t.slice(2).toLowerCase()]); continue; }
  const i = t.indexOf(':'); if (i < 1) { errs.push(`dòng sai cú pháp: ${t}`); continue; }
  cur.push([t.slice(0, i).toLowerCase(), t.slice(i + 1).trim()]);
  if (t.length > 2000) errs.push(`header quá dài (> 2000 ký tự): ${t.slice(0, 40)}…`);
}
const all = rules.get('/*') || [];
const get = n => (all.find(([k]) => k === n) || [])[1];
const need = {
  'x-frame-options': v => /^(SAMEORIGIN|DENY)$/.test(v),
  'x-content-type-options': v => v === 'nosniff',
  'referrer-policy': v => /strict-origin-when-cross-origin|no-referrer/.test(v),
  'strict-transport-security': v => /max-age=(\d+)/.test(v) && +v.match(/max-age=(\d+)/)[1] >= 15552000,
  'permissions-policy': v => /camera=\(\)/.test(v) && /geolocation=\(\)/.test(v),
  'cross-origin-opener-policy': v => /same-origin-allow-popups/.test(v), // cần cho cửa sổ đăng nhập Google (Firebase signInWithPopup)
};
for (const [h, ok] of Object.entries(need)) { const v = get(h); if (!v) errs.push(`/* thiếu ${h}`); else if (!ok(v)) errs.push(`/* ${h} sai giá trị: ${v}`); }
const csp = get('content-security-policy');
if (!csp) errs.push('/* thiếu Content-Security-Policy (đã chặn thật, không để Report-Only)');
else for (const d of ["object-src 'none'", "base-uri 'self'", 'frame-ancestors']) if (!csp.includes(d)) errs.push(`CSP thiếu ${d}`);
// Trong cùng 1 khối không lặp header (Pages nối bằng dấu phẩy → giá trị hỏng)
for (const [p, hs] of rules) { const seen = new Set(); for (const [k] of hs) { if (k === '!') continue; if (seen.has(k)) errs.push(`${p}: header ${k} lặp`); seen.add(k); } }
// CSP chặn thật ở /*: khối nào tự đặt CSP riêng (/admin*, /embed/*, /human*) phải gỡ bản chung trước (! Content-Security-Policy), không thì trình duyệt áp CẢ HAI (giao nhau) và làm hỏng trang
for (const [p, hs] of rules) if (p !== '/*' && hs.some(([k]) => k === 'content-security-policy') && !hs.some(([k, v]) => k === '!' && v === 'content-security-policy')) errs.push(`${p}: tự đặt CSP nhưng chưa gỡ bản chung (! Content-Security-Policy)`);
// /admin*: header chặt hơn phải gỡ bản chung trước (! Header) để không ra 2 giá trị
const adm = rules.get('/admin*') || [];
for (const k of ['referrer-policy', 'permissions-policy', 'x-frame-options']) if (adm.some(([n]) => n === k) && !adm.some(([n, v]) => n === '!' && v === k)) errs.push(`/admin* đặt ${k} nhưng chưa gỡ bản chung (! ${k})`);
if (!adm.some(([k, v]) => k === 'x-robots-tag' && /noindex/.test(v))) errs.push('/admin* thiếu X-Robots-Tag noindex');
// P1-4 (04/12): CSP admin có script-src chặt – chỉ 'self' + Firebase SDK ghim phiên bản + gapi (signInWithPopup), không 'unsafe-inline'/'unsafe-eval'/host trống;
// mọi <script src="https://…"> trong web/admin.html mang integrity (SRI) + crossorigin.
{
  const ac = (adm.find(([k]) => k === 'content-security-policy') || [])[1] || '';
  const ss = (ac.split(';').map(x => x.trim()).find(x => x.startsWith('script-src ')) || '').split(/\s+/).slice(1);
  if (!ss.length) errs.push('/admin* CSP thiếu script-src');
  const okSrc = s => s === "'self'" || /^https:\/\/www\.gstatic\.com\/firebasejs\/\d+\.\d+\.\d+\/$/.test(s) || s === 'https://apis.google.com/js/';
  for (const s of ss) if (!okSrc(s)) errs.push(`/admin* script-src có nguồn ngoài danh sách: ${s}`);
  for (const d of ["object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'"]) if (!ac.includes(d)) errs.push(`/admin* CSP thiếu ${d}`);
  const ah = fs.readFileSync(new URL('../../web/admin.html', import.meta.url), 'utf8');
  for (const m of ah.matchAll(/<script\b[^>]*\bsrc="(https:[^"]+)"[^>]*>/g)) {
    if (!/\bintegrity="sha(256|384|512)-[A-Za-z0-9+/=]+"/.test(m[0]) || !/\bcrossorigin="anonymous"/.test(m[0])) errs.push(`admin.html: ${m[1]} thiếu integrity/crossorigin (SRI)`);
    const ver = (m[1].match(/firebasejs\/(\d+\.\d+\.\d+)\//) || [])[1];
    if (ver && !ss.includes(`https://www.gstatic.com/firebasejs/${ver}/`)) errs.push(`admin.html nạp Firebase ${ver} nhưng CSP admin ghim phiên bản khác`);
  }
  if (/<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(ah) || /\son[a-z]+=["']/.test(ah)) errs.push('admin.html có script/handler nội tuyến – CSP admin không cho phép');
}
// Tốc độ: ảnh/clip/font/âm thanh tĩnh phải được trình duyệt giữ lại (mặc định Pages max-age=0 → hỏi lại máy chủ từng file mỗi lượt xem; lỗi live tới 31/10)
for (const p of ['/audio/*', '/icons/*', '/teach/*', '/fonts/*', '/img/*', '/sfx/*']) { const cc = ((rules.get(p) || []).find(([k]) => k === 'cache-control') || [])[1] || ''; const m = cc.match(/max-age=(\d+)/); if (!m || +m[1] < 3600 || /no-(cache|store)/.test(cc)) errs.push(`${p}: Cache-Control cần max-age ≥ 3600 (đang: ${cc || 'không khai'})`); }
// Kiểm đột biến 21/12: các lần nới CSP dưới đây từng lọt mọi cổng (chỉ kiểm "có directive", không kiểm giá trị) → ghim giá trị, chỉ siết.
{
  const dir = (c, n) => ((c || '').split(';').map(x => x.trim()).find(x => x.startsWith(n + ' ')) || '').split(/\s+/).slice(1);
  const LOOSE = s => s === '*' || /^(https?|data|blob|filesystem|wss?):$/.test(s) || /^https?:\/\/\*$/.test(s);
  if (csp) {
    for (const [d, want] of [['default-src', "'self'"], ['base-uri', "'self'"], ['form-action', "'self'"], ['frame-ancestors', "'self'"], ['object-src', "'none'"]]) { const v = dir(csp, d).join(' '); if (v !== want) errs.push(`/* CSP ${d} phải đúng ${want} (đang: ${v || 'không khai'})`); }
    const ss = dir(csp, 'script-src');
    for (const s of ss) if (LOOSE(s) || s === "'unsafe-eval'" || s === "'strict-dynamic'" || s === "'unsafe-hashes'") errs.push(`/* script-src có nguồn nới lỏng: ${s}`);
    // Thêm host script = mở thêm đường chạy mã trên mọi trang → phải sửa danh sách này có chủ đích (bớt thì cứ bớt)
    const HOSTS = ['https://connect.facebook.net', 'https://www.youtube.com', 'https://www.gstatic.com', 'https://apis.google.com', 'https://challenges.cloudflare.com', 'https://cdn.jsdelivr.net', 'https://pagead2.googlesyndication.com', 'https://*.googlesyndication.com', 'https://googleads.g.doubleclick.net', 'https://partner.googleadservices.com', 'https://www.googletagservices.com', 'https://adservice.google.com', 'https://static.cloudflareinsights.com'];
    for (const s of ss) if (/^https?:/.test(s) && !HOSTS.includes(s)) errs.push(`/* script-src có host mới ngoài danh sách đã duyệt: ${s}`);
    for (const d of ['connect-src', 'frame-src', 'worker-src', 'style-src', 'font-src', 'media-src', 'manifest-src']) for (const s of dir(csp, d)) if (LOOSE(s) && !(d === 'worker-src' && s === 'blob:') && !(d === 'font-src' && s === 'data:') && !(d === 'media-src' && /^(data|blob):$/.test(s))) errs.push(`/* ${d} có nguồn nới lỏng: ${s}`);
  }
  // Khung nhúng chéo nguồn (Turnstile /human*, Kokoro add-on /kl*): chỉ các trang mẹ đã biết được nhúng; vé Turnstile/âm thanh chỉ gửi về origin trong danh sách
  for (const p of ['/human*', '/kl*']) {
    const c = ((rules.get(p) || []).find(([k]) => k === 'content-security-policy') || [])[1] || '';
    if (dir(c, 'default-src').join(' ') !== "'none'" || dir(c, 'base-uri').join(' ') !== "'none'") errs.push(`${p}: CSP cần default-src 'none' + base-uri 'none'`);
    const fa = dir(c, 'frame-ancestors');
    if (!fa.length) errs.push(`${p}: CSP thiếu frame-ancestors`);
    for (const s of fa) if (!(s === "'self'" || /^https:\/\/(www\.)?lexkite\.com$/.test(s) || s === 'https://*.lexkite.pages.dev' || /^https?:\/\/localhost(:\*)?$/.test(s) || s === 'capacitor://localhost' || s === 'chrome-extension:' || s === 'moz-extension:')) errs.push(`${p}: frame-ancestors có trang mẹ lạ: ${s}`);
  }
  const YES = ['https://lexkite.com', 'https://www.lexkite.com', 'https://pr-12.lexkite.pages.dev', 'http://localhost:8788', 'chrome-extension://' + 'abcdefghijklmnop'.repeat(2), 'moz-extension://0f8fad5b-d9cb-469f-a165-70867728950e'];
  const NO = ['', '*', 'null', 'https://evil.example', 'https://lexkite.com.evil.example', 'https://evillexkite.com', 'https://lexkitexcom', 'https://wwwxlexkite.com', 'https://pr-1.lexkitexpagesxdev', 'https://lexkite.com@evil.example', 'http://lexkite.com', 'https://lexkite.com/x', 'https://evil.example/?https://lexkite.com', 'https://x.lexkite.pages.dev.evil.example', 'https://a.b.lexkite.pages.dev', 'chrome-extension://short', 'javascript:alert(1)', 'data:text/html,x', 'https://localhost.evil.example', 'https://lexkite.com\nhttps://evil.example'];
  for (const f of ['human.html', 'kl.html']) {
    const h = fs.readFileSync(new URL('../../web/' + f, import.meta.url), 'utf8'), m = h.match(/var OK = (\/.+\/);\n/);
    if (!m) { errs.push(`${f}: không thấy danh sách origin (var OK = /…/)`); continue; }
    const OK = new RegExp(m[1].slice(1, -1));
    for (const o of YES) if (!OK.test(o)) errs.push(`${f}: origin hợp lệ bị từ chối: ${o}`);
    for (const o of NO) if (OK.test(o)) errs.push(`${f}: nhận origin lạ ${JSON.stringify(o)} → trang đó nhúng khung và nhận dữ liệu`);
    if (!/if \(!OK\.test\(o\) \|\| window\.parent === window/.test(h)) errs.push(`${f}: phải dừng khi origin ngoài danh sách hoặc không được nhúng`);
    const posts = [...h.matchAll(/parent\.postMessage\(([^;]*)\);/g)].map(x => x[1]);
    if (!posts.length || posts.some(a => !/,\s*o(,|$)/.test(a))) errs.push(`${f}: mọi parent.postMessage phải gửi đúng origin o (không '*')`);
  }
  if (!/e\.source !== window\.parent \|\| e\.origin !== o/.test(fs.readFileSync(new URL('../../web/kl.html', import.meta.url), 'utf8'))) errs.push('kl.html: tin nhắn vào phải kiểm e.source + e.origin');
  const hj = fs.readFileSync(new URL('../../web/js/human.js', import.meta.url), 'utf8');
  if (!/e\.source !== f\.contentWindow \|\| e\.origin !== new URL\(FRAME\)\.origin/.test(hj)) errs.push('human.js: vé Turnstile chỉ nhận từ đúng khung (e.source) và đúng origin của FRAME');
  if (!/const FRAME = [^;]*'https:\/\/lexkite\.com\/human\.html'|FRAME = [^;]*\/human\.html/.test(hj)) errs.push('human.js: FRAME phải trỏ /human.html');
}
if (errs.length) { console.error('✗ headers:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log(`✓ headers: ${rules.size} khối, /* đủ ${Object.keys(need).length + 1} header bảo mật`);
