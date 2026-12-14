// INP + CLS người dùng thật (web-vitals Apache-2.0 tự host): nạp lười, chỉ máy trong mẫu, đi chung beacon phiên /api/hit (0 request thêm),
// cùng dòng sessions (0 lượt ghi D1 thêm), không gửi bên thứ ba, không vào khung app; máy chủ chặn giá trị hỏng, không ghi đè số lớn hơn bằng NULL.
// Chạy: node scripts/test/web-vitals.mjs
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { appSrc } from './lib/app-src.mjs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const rd = p => fs.readFileSync(p, 'utf8');

// ---------- 1) Thư viện tự host ----------
const V = 'web/js/vendor/web-vitals.js', lib = rd(V);
ok(/^\/\*! web-vitals \d+\.\d+\.\d+ – Copyright Google LLC – Apache-2\.0/.test(lib), 'web-vitals giữ dòng bản quyền Apache-2.0');
ok(/var webVitals=function/.test(lib) && /onINP/.test(lib) && /onCLS/.test(lib), 'bản IIFE (window.webVitals) có onINP/onCLS');
ok(!/sendBeacon|XMLHttpRequest|fetch\(|importScripts|\.src\s*=/.test(lib), 'thư viện không tự gửi/tải gì (chỉ đo trong trình duyệt)');
ok(/web-vitals - Apache License 2\.0/.test(rd('NOTICE')), 'NOTICE ghi công web-vitals');
ok(rd('extension/app/js/vendor/web-vitals.js') === lib, 'add-on mang cùng bản (build-extension.sh)');

// ---------- 2) Máy khách: nạp lười, chỉ trong mẫu, đi chung beacon phiên ----------
const app = appSrc();
ok(/if \(inSample\) document\.readyState === 'complete' \? wv\(\) : addEventListener\('load', wv\)/.test(app), 'chỉ máy trong mẫu thống kê mới nạp, sau sự kiện load');
ok(/s\.src = 'js\/vendor\/web-vitals\.js'/.test(app) && !/https?:\/\/[^'"]*web-vitals/.test(app), 'nạp từ máy chủ mình (đường dẫn tương đối), không CDN ngoài');
ok(/w\.onINP\(m => \{ inp = Math\.round\(m\.value\); \}, o\)/.test(app) && /w\.onCLS\(m => \{ cls = Math\.round\(m\.value \* 1e3\); \}, o\)/.test(app), 'INP ms, CLS × 1000, reportAllChanges');
ok(/\{ t: 's', sid, vid,[^}]*pages, lcp, inp, cls, pv:/.test(app), 'inp/cls nằm trong beacon phiên sẵn có (t:s)');
const wvLine = app.split('\n').find(l => l.includes('const wv = ')) || '';
ok(wvLine && !/sendBeacon|fetch\(|\/api\//.test(wvLine), 'đoạn nạp web-vitals không có đường gửi riêng');
const sw = rd('web/sw.js'), html = rd('web/app/index.html');
ok(!/web-vitals/.test(sw) && !/web-vitals/.test(html), 'web-vitals không vào khung app (SHELL / index.html)');

// ---------- 3) Máy chủ: cùng dòng phiên, chặn giá trị hỏng ----------
const hitSrc = rd('functions/api/hit.js');
ok(+((hitSrc.match(/once\(db, 'hit', (\d+),/) || [])[1] || 0) >= 4 && /ADD COLUMN inp INTEGER/.test(hitSrc) && /ADD COLUMN cls INTEGER/.test(hitSrc), 'lược đồ hit ≥ v4 (v4 thêm cột inp/cls; v5 vid_attr fa/sh/ld/org) phải có inp/cls');
const store = new Map();
globalThis.caches = { default: { async match() { return undefined; }, async put() {} } };
const sql = new DatabaseSync(':memory:');
let stmts = 0;
const exec = (q, a) => /^\s*(SELECT|WITH)|RETURNING/i.test(q) ? { results: sql.prepare(q).all(...a) } : (sql.prepare(q).run(...a), { results: [] });
const DB = { prepare(q) { const st = { q, args: [], bind(...a) { return { ...st, args: a }; }, async run() { return exec(q, this.args); }, async all() { return exec(q, this.args); }, async first() { return sql.prepare(q).get(...this.args) || null; } }; return st; },
  async batch(list) { stmts += list.length; const out = []; sql.exec('BEGIN'); try { for (const x of list) out.push(await x.run()); sql.exec('COMMIT'); } catch (e) { sql.exec('ROLLBACK'); throw e; } return out; } };
const H = await import(new URL('../../functions/api/hit.js', import.meta.url));
const env = { DB };
const CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Mobile Safari/537.36';
let ipn = 0;
const hit = async body => {
  const r = new Request('https://lexkite.com/api/hit', { method: 'POST', body: JSON.stringify(body), headers: { 'User-Agent': CHROME, 'CF-Connecting-IP': '1.2.3.' + (ipn++ % 250) } });
  Object.defineProperty(r, 'cf', { value: { country: 'VN', asn: 45899 } });
  return (await H.onRequestPost({ request: r, env })).status;
};
const base = { t: 's', vid: 'vwvaaaaaaa', ret: 1, path: 'home', cur: 'home', ref: '', lang: 'vi', dev: 'mobile', plat: 'web', dur: 30, pages: 1, lcp: 1800 };
const row = sid => sql.prepare('SELECT inp, cls, lcp FROM sessions WHERE sid = ?').get(sid);
await hit({ ...base, sid: 'wvwarmupaaaa' }); // lược đồ + di chuyển chạy 1 lần
const rnd = Math.random; Math.random = () => 0.5; // tắt lượt dọn số liệu cũ ngẫu nhiên (~1/500, hit.js) trong lúc đếm lệnh – CI từng đỏ chập chờn 1 = 4
stmts = 0; await hit({ ...base, sid: 'wvplainaaaa1' }); const plain = stmts;
stmts = 0; await hit({ ...base, sid: 'wvsess1aaaaa', inp: 120, cls: 50 }); const withV = stmts;
Math.random = rnd;
ok(plain > 0 && withV === plain, `cùng số lệnh ghi D1 có/không INP-CLS (${plain} = ${withV})`);
ok(JSON.stringify(row('wvsess1aaaaa')) === JSON.stringify({ inp: 120, cls: 50, lcp: 1800 }), 'ghi inp/cls vào dòng phiên');
await hit({ ...base, sid: 'wvsess1aaaaa', dur: 60 }); // beacon sau không có số (chưa thao tác) → giữ nguyên
ok(JSON.stringify(row('wvsess1aaaaa')) === JSON.stringify({ inp: 120, cls: 50, lcp: 1800 }), 'beacon thiếu inp/cls không xoá số đã có');
await hit({ ...base, sid: 'wvsess1aaaaa', dur: 90, inp: 80, cls: 20 });
ok(JSON.stringify(row('wvsess1aaaaa')) === JSON.stringify({ inp: 120, cls: 50, lcp: 1800 }), 'số nhỏ hơn không hạ số đã có (INP/CLS là cực đại trong phiên)');
await hit({ ...base, sid: 'wvsess1aaaaa', dur: 120, inp: 340.6, cls: 180 });
ok(JSON.stringify(row('wvsess1aaaaa')) === JSON.stringify({ inp: 341, cls: 180, lcp: 1800 }), 'số lớn hơn được cập nhật (làm tròn)');
await hit({ ...base, sid: 'wvsess2aaaaa', inp: -5, cls: '30' });
ok(JSON.stringify(row('wvsess2aaaaa')) === JSON.stringify({ inp: null, cls: null, lcp: 1800 }), 'giá trị âm / chuỗi → NULL');
await hit({ ...base, sid: 'wvsess3aaaaa', inp: 60000, cls: 100000 });
ok(JSON.stringify(row('wvsess3aaaaa')) === JSON.stringify({ inp: null, cls: null, lcp: 1800 }), 'vượt trần (INP ≥ 60 s, CLS ≥ 100) → NULL');
await hit({ ...base, sid: 'wvsess4aaaaa', cls: 0 });
ok(row('wvsess4aaaaa').cls === 0 && row('wvsess4aaaaa').inp === null, 'CLS 0 là số hợp lệ, INP không có tương tác → NULL');
ok(H.vital(12.4, 100) === 12 && H.vital(null, 100) === null && H.vital(NaN, 100) === null && H.vital(100, 100) === null, 'vital(): số nguyên 0 ≤ v < max');

// ---------- 4) Quản trị + quyền riêng tư ----------
const adm = rd('web/js/admin.js');
ok(/Core Web Vitals người dùng thật · p75/.test(adm) && /vt\.dev\.map/.test(adm) && /vt\.path\.map/.test(adm) && /vt\.pd\.map/.test(adm), 'Quản trị › Phân tích có bảng p75 LCP/INP/CLS theo thiết bị, trang, trang × thiết bị');
ok(/vit: vitalsOf\(m\.wv\)/.test(rd('functions/api/admin.js')) && /vit: vitalsOf\(wv\)/.test(rd('functions/api/admin.js')), 'API analytics trả vit ở cả đường tổng hợp lẫn SQL cũ');
const langs = fs.readdirSync('web').filter(d => /^[a-z]{2}$/.test(d) && fs.existsSync(`web/${d}/privacy.html`));
ok(langs.length >= 15, `đủ trang privacy (${langs.length})`);
const EN = 'how quickly the page responds to taps and clicks';
for (const l of langs) { const p = rd(`web/${l}/privacy.html`); ok(/web-vitals \(Apache 2\.0/.test(p) || /web-vitals（Apache 2\.0/.test(p) || /web-vitals\(Apache 2\.0/.test(p), `privacy ${l}: ghi công web-vitals`); ok(l === 'en' ? p.includes(EN) : !p.includes(EN), `privacy ${l}: mô tả số đo phản hồi/xê dịch bố cục${l === 'en' ? '' : ' đã dịch (không lẫn tiếng Anh)'}`); }

console.log(fails ? `✗ web-vitals: ${fails}/${n} lỗi` : `✓ web-vitals: ${n} kiểm tra đạt (tự host, nạp lười, chung beacon, 0 ghi D1 thêm, privacy 15 ngôn ngữ)`);
process.exit(fails ? 1 : 0);
