// Cổng "khung offline ngày 1" (ROADMAP-17-12 #24, tĩnh, < 1 s): sw.js cài khung bằng `c.add(url).catch(() => {})` – URL gõ sai/tệp bị đổi tên/xoá thì LẶNG LẼ không vào cache,
// máy cài lần đầu mất mạng ở ngày 2 mở app thành trang trắng mà không test nào đỏ (size-budget còn bỏ qua tệp không tồn tại: `if (fs.existsSync)`).
//  1) mọi URL trong SHELL có tệp thật dưới web/ ('/x/' → web/x/index.html), không trùng, có '/app/', không query/ký tự lạ;
//  2) script/CSS nội bộ nạp thẳng trong web/app/index.html phải nằm trong SHELL (trừ LAZY_OK – tải lười có chủ đích, chỉ đi xuống).
import fs from 'node:fs';
const LAZY_OK = ['/js/bundles.js'];   // đăng ký gói tải lười: cache theo lượt dùng đầu (runtime), không ép vào khung
const shellOf = sw => { const m = /const SHELL = \[([\s\S]*?)\];/.exec(sw); return m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]) : null; };
const fileOf = u => 'web' + (u.split('?')[0].endsWith('/') ? u.split('?')[0] + 'index.html' : u.split('?')[0]);
const assetsOf = html => [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)=["']([^"']+)["']/g)].map(x => x[1]).filter(u => u.startsWith('/') && /\.(js|css)(\?|$)/.test(u)).map(u => u.split('?')[0]);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗ ' + m); } };
ok(shellOf("const SHELL = ['/a/', '/b.js'];\n").join() === '/a/,/b.js' && shellOf('x') === null && fileOf('/a/') === 'web/a/index.html' && fileOf('/b.js?v=1') === 'web/b.js', 'bộ đọc SHELL');
ok(assetsOf('<script src="/js/a.js?v=2"></script><link rel="stylesheet" href="/css/b.css"><script src="https://x/y.js"></script><link href="/i.png">').join() === '/js/a.js,/css/b.css', 'bộ đọc tài nguyên index.html (chỉ JS/CSS cùng nguồn)');
const shell = shellOf(fs.readFileSync('web/sw.js', 'utf8'));
ok(shell && shell.length > 10, 'đọc được SHELL từ web/sw.js');
if (shell) {
  const missing = shell.filter(u => !fs.existsSync(fileOf(u))), seen = new Set(), dup = shell.filter(u => seen.has(u) || !seen.add(u));
  ok(!missing.length, `SHELL trỏ tới tệp không tồn tại (cài khung offline lặng lẽ thiếu): ${missing.join(', ')}`);
  ok(!dup.length, `SHELL có URL trùng: ${dup.join(', ')}`);
  ok(shell.includes('/app/'), 'SHELL phải có /app/ (trang app học)');
  const inShell = new Set(shell.map(u => u.split('?')[0])), lazy = assetsOf(fs.readFileSync('web/app/index.html', 'utf8')).filter(u => !inShell.has(u));
  ok(lazy.every(u => LAZY_OK.includes(u)), `web/app/index.html nạp thẳng mà SHELL không cache (offline ngày 2 thiếu): ${lazy.filter(u => !LAZY_OK.includes(u)).join(', ')} – thêm vào SHELL (và size-budget tự tính vào khung)`);
  ok(LAZY_OK.every(u => lazy.includes(u)), `đã vào SHELL hoặc không còn trong index.html → bỏ khỏi LAZY_OK: ${LAZY_OK.filter(u => !lazy.includes(u)).join(', ')}`);
}
console.log(bad ? `✗ sw-shell-exists: ${bad} lỗi` : `✓ sw-shell-exists: ${shell.length} URL SHELL đều có tệp, không trùng, index.html được cache đủ`);
process.exit(bad ? 1 : 0);
