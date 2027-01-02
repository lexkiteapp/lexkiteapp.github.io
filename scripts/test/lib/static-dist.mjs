// Máy chủ tĩnh cục bộ cho test trình duyệt thật (localhost = ngữ cảnh an toàn → service worker chạy thật). Dùng: pwa-offline.mjs, rtl-layout.mjs.
// serveDist(root) → { origin, close(), bump(s), csp(v) }: csp(v) gắn header Content-Security-Policy=v lên mọi phản hồi (ép CSP thật khi thử); bump('-x') phục vụ sw.js với tên CACHE nối thêm '-x' (mô phỏng bản phát hành mới); bump('') bỏ.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2', ico: 'image/x-icon' };
export const defaultRoot = () => path.resolve(fs.existsSync('dist/app/index.html') ? 'dist' : 'web');
export async function serveDist(root) {
  root = path.resolve(root);
  if (!fs.existsSync(path.join(root, 'sw.js')) || !fs.existsSync(path.join(root, 'app/index.html'))) throw new Error(`${root} thiếu sw.js hoặc app/index.html`);
  let swBump = '', cspVal = '';
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
    let body = fs.readFileSync(f);
    if (p === '/sw.js' && swBump) body = Buffer.from(String(body).replace(/lexkite-\d+(?:-[0-9a-f]+)?(?=['\"])/, m => m + swBump));
    res.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store', ...(cspVal ? { 'content-security-policy': cspVal } : {}) }); res.end(body);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { origin: 'http://localhost:' + server.address().port, close: () => server.close(), bump: s => { swBump = s; }, csp: v => { cspVal = v; } };
}
