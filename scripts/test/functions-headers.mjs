// 🔒 Phản hồi Pages Functions có HSTS + nosniff + XFO + Referrer-Policy (P2, 04/12): /api/* (functions/api/_middleware.js), /c/* (bọc onRequestGet), "/" (functions/index.js);
// không ghi đè header hàm tự đặt, chịu được header bất biến (Response từ fetch/redirect), bỏ qua WebSocket 101.
import { withSecurityHeaders, SEC_HEADERS } from '../../functions/api/_sechdr.js';
import { onRequest } from '../../functions/api/_middleware.js';
import { onRequestGet as cardGet } from '../../functions/c/[[path]].js';
import { onRequest as root } from '../../functions/index.js';

const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
const has = r => Object.entries(SEC_HEADERS).every(([k, v]) => r.headers.get(k) === v);

ok(/max-age=(\d+)/.test(SEC_HEADERS['Strict-Transport-Security']) && +SEC_HEADERS['Strict-Transport-Security'].match(/max-age=(\d+)/)[1] >= 15552000, 'HSTS max-age < 180 ngày');
ok(has(await onRequest({ next: async () => new Response('{}', { headers: { 'Content-Type': 'application/json' } }) })), 'phản hồi thường thiếu header bảo mật');
const own = await onRequest({ next: async () => new Response('x', { headers: { 'X-Frame-Options': 'DENY' } }) });
ok(own.headers.get('X-Frame-Options') === 'DENY' && own.headers.get('X-Content-Type-Options') === 'nosniff', 'ghi đè header hàm tự đặt / thiếu phần còn lại');
const red = withSecurityHeaders(Response.redirect('https://lexkite.com/app/', 302)); // headers bất biến
ok(has(red) && red.status === 302 && red.headers.get('Location') === 'https://lexkite.com/app/', 'Response.redirect (header bất biến): mất header hoặc mất Location');
const body = await withSecurityHeaders(new Response('abc', { status: 201 })).text();
ok(body === 'abc', 'thân phản hồi bị đổi');
const ws = { status: 101, headers: new Headers(), webSocket: {} };
ok(withSecurityHeaders(ws) === ws, 'WebSocket 101 không được giữ nguyên');

const c = await cardGet({ request: new Request('https://lexkite.com/c/zzzz'), env: {}, params: { path: ['zzzz'] } });
ok(c.status === 302 && has(c), '/c/<id>: thiếu header bảo mật');
const r = root({ request: new Request('https://lexkite.com/', { headers: { 'Accept-Language': 'vi' } }) });
ok(r.status === 302 && has(r), '"/": thiếu header bảo mật');
if (errs.length) { console.error('✗ functions-headers:\n  - ' + errs.join('\n  - ')); process.exit(1); }
console.log(`✓ functions-headers: ${Object.keys(SEC_HEADERS).length} header bảo mật trên mọi phản hồi Functions`);
