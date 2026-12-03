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
if (errs.length) { console.error('✗ headers:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log(`✓ headers: ${rules.size} khối, /* đủ ${Object.keys(need).length + 1} header bảo mật`);
