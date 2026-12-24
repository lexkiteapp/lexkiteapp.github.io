#!/usr/bin/env node
// PWA cài được (dự phòng khi người dùng không muốn app cửa hàng; docs/INSTALL-GROWTH.md): manifest đủ tiêu chí cài của Chrome/Edge/Safari,
// file ảnh có thật, scope/start_url khớp, service worker đúng scope, link app cửa hàng trong related_applications khớp ext-config. Dùng: node scripts/test/pwa-installable.mjs
import fs from 'node:fs';
import path from 'node:path';
let n = 0, fail = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.error('  ✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8'), W = 'web';
const m = JSON.parse(rd(`${W}/manifest.webmanifest`)), clean = u => u.split('?')[0];

ok(m.name && m.short_name && m.short_name.length <= 12, 'name + short_name ≤ 12 ký tự');
ok(m.display === 'standalone' && m.start_url && m.scope === '/app/' && m.start_url.startsWith('/app/'), 'standalone, start_url trong scope /app/');
ok(m.id === '/', 'id ổn định đúng "/" (đổi id = trình duyệt coi là app khác, mất bản đã cài)');
ok(/^#[0-9A-Fa-f]{6}$/.test(m.theme_color) && m.theme_color === '#0F3D3E', 'theme_color hex #0F3D3E');
ok(/^#[0-9A-Fa-f]{6}$/.test(m.background_color) && m.background_color === '#F4FBF8', 'background_color hex #F4FBF8 (màn splash khi mở app)');
const icons = m.icons || [], has = (sz, purpose) => icons.some(i => i.sizes === sz && (i.purpose || 'any') === purpose && /png/.test(i.type));
ok(has('192x192', 'any') && has('512x512', 'any') && has('512x512', 'maskable'), 'icon PNG 192 + 512 (any) và 512 maskable');
for (const i of icons) ok(fs.existsSync(path.join(W, 'app', clean(i.src))) || fs.existsSync(path.join(W, clean(i.src))), 'icon có thật: ' + i.src);
const shots = m.screenshots || [];
ok(shots.some(s => s.form_factor === 'narrow') && shots.some(s => s.form_factor === 'wide'), 'có ảnh chụp narrow + wide (giao diện cài giàu của Chrome)');
for (const s of shots) ok(fs.existsSync(path.join(W, clean(s.src))), 'ảnh chụp có thật: ' + s.src);
// Kích thước + loại khai báo phải khớp header file ảnh thật (PNG IHDR / JPEG SOF), không phụ thuộc thư viện
const dim = f => { const b = fs.readFileSync(f); if (b.readUInt32BE(0) === 0x89504e47) return { t: 'image/png', s: `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` };
  if (b[0] === 0xff && b[1] === 0xd8) { for (let o = 2; o + 9 < b.length;) { if (b[o] !== 0xff) { o++; continue; } const k = b[o + 1]; if (k >= 0xc0 && k <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(k)) return { t: 'image/jpeg', s: `${b.readUInt16BE(o + 7)}x${b.readUInt16BE(o + 5)}` }; o += 2 + b.readUInt16BE(o + 2); } }
  return { t: '?', s: '?' }; };
for (const s of shots) { const f = path.join(W, clean(s.src)); if (!fs.existsSync(f)) continue; const d = dim(f); ok(s.sizes === d.s && s.type === d.t, `ảnh chụp khai báo ${s.sizes} ${s.type} khớp file thật ${d.s} ${d.t}: ${s.src}`); }
ok(shots[0].sizes === '780x1688' && shots[0].type === 'image/jpeg' && shots.find(s => s.form_factor === 'wide').sizes === '1366x860', 'ảnh chụp: narrow 780x1688 jpeg, wide 1366x860');
for (const s of m.shortcuts || []) ok((s.icons || []).length > 0 && s.icons.every(i => fs.existsSync(path.join(W, 'app', clean(i.src))) || fs.existsSync(path.join(W, clean(i.src)))), 'icon của shortcut có thật: ' + s.url);
for (const s of m.shortcuts || []) ok(s.url.startsWith('/app/'), 'shortcut trong scope: ' + s.url);
// Link app cửa hàng chỉ có MỘT nguồn: ext-config.js
const cfg = rd(`${W}/js/ext-config.js`), play = (cfg.match(/play: '([^']+)'/) || [])[1], ios = (cfg.match(/ios: '([^']+)'/) || [])[1], ra = m.related_applications || [];
ok(m.prefer_related_applications === false, 'prefer_related_applications=false (PWA vẫn cài được, app cửa hàng chỉ là gợi ý)');
ok(ra.some(a => a.platform === 'play' && a.url === play && a.id === 'com.lexkite.app') && ra.some(a => a.platform === 'itunes' && a.url === ios), 'related_applications khớp ext-config (Play + App Store)');
// HTML + service worker
const html = rd(`${W}/app/index.html`);
ok(/<link rel="manifest" href="manifest\.webmanifest">/.test(html) && /apple-touch-icon/.test(html) && /name="apple-mobile-web-app-capable"|name="mobile-web-app-capable"/.test(html), '/app/ có link manifest + apple-touch-icon + meta web-app-capable');
const tm = html.match(/<link rel="apple-touch-icon" href="([^"]+)"/);
ok(tm && (fs.existsSync(path.join(W, 'app', clean(tm[1]))) || fs.existsSync(path.join(W, clean(tm[1])))), 'apple-touch-icon trỏ tới file có thật');
ok(/<meta name="apple-mobile-web-app-capable" content="yes">/.test(html), 'apple-mobile-web-app-capable = yes (iOS mở như app)');
const tc = [...html.matchAll(/<meta name="theme-color"[^>]*content="([^"]+)"/g)].map(x => x[1]);
ok(tc.length >= 1 && tc.every(c => /^#[0-9A-Fa-f]{6}$/.test(c)) && tc.includes('#FBF7F1') && tc.includes('#0E191C'), 'có meta theme-color sáng #FBF7F1 + tối #0E191C (hex)');
ok(fs.existsSync(`${W}/app/manifest.webmanifest`) || fs.existsSync(`${W}/manifest.webmanifest`), 'manifest nằm cạnh /app/');
ok(/serviceWorker'\)?\.register\('\/sw\.js', \{ scope: '\/app\/' \}|register\('\/sw\.js', \{ scope: '\/app\/' \}/.test(rd(`${W}/js/app.js`)) && fs.existsSync(`${W}/sw.js`), 'service worker /sw.js đăng ký scope /app/');
console.log(fail ? `✗ pwa-installable: ${fail}/${n} lỗi` : `✓ pwa-installable: ${n} kiểm đều đạt`);
process.exit(fail ? 1 : 0);
