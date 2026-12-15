/* Trang gốc quốc tế (docs/SEO-ARCH.md §10): "/" → 302 tới /<ngôn ngữ>/ theo cookie đã chọn → nước theo IP → Accept-Language → /en/.
 * Googlebot đi theo cùng luật; chỉ bot XEM TRƯỚC link (facebookexternalhit, Zalo, Twitterbot…, _rootlang.js PREVIEW_BOT) luôn nhận /en/. Chỉ chạy ở đúng "/" (web/_routes.json); URL có ngôn ngữ không bao giờ bị chuyển. */
import { rootTarget, isPreviewBot } from './api/_rootlang.js';

export function onRequest({ request }) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  let to = '/en/';
  // bot xem trước link: luôn /en/ (thẻ chia sẻ tiếng Anh – không theo IP người gửi/máy chủ); người dùng trình duyệt + Googlebot giữ luật cũ
  if (!isPreviewBot(request.headers.get('User-Agent'))) try { const h = request.headers; to = rootTarget(h.get('Cookie'), request.cf && request.cf.country, h.get('Accept-Language'), new URL(request.url).search); } catch (e) { /* lỗi lạ vẫn đưa về /en/ */ }
  return new Response(null, { status: 302, headers: { Location: to, Vary: 'Accept-Language, Cookie, User-Agent', 'Cache-Control': 'private, no-store', 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' } });
}
