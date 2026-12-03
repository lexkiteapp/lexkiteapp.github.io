/* 🔒 Header bảo mật cho phản hồi Pages Functions (PROJECT_STATUS P2, 04/12): web/_headers KHÔNG áp cho phản hồi Functions (chỉ tài sản tĩnh)
 * → /api/* (functions/api/_middleware.js) và /c/* (bọc onRequestGet) từng thiếu HSTS/nosniff/XFO. /<lang>/words/* tự đặt SECURITY_HEADERS; "/" đặt nội tuyến
 * (functions/index.js chỉ được import _rootlang). Không có _middleware ở gốc (scripts/test/static-routes.mjs).
 * Chỉ ĐẶT khi hàm chưa tự đặt (hàm nào cần giá trị riêng – vd. CSP/XFO của trang nhúng – vẫn giữ nguyên). Không đụng WebSocket (101).
 * Phản hồi có header bất biến (vd. trả thẳng fetch()) → sao lại rồi mới đặt. Test: scripts/test/functions-headers.mjs */
export const SEC_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export function withSecurityHeaders(res) {
  if (!res || res.status === 101 || res.webSocket) return res;
  const miss = Object.keys(SEC_HEADERS).filter(k => !res.headers.has(k));
  if (!miss.length) return res;
  let out = res;
  try { for (const k of miss) out.headers.set(k, SEC_HEADERS[k]); }
  catch (e) { // headers bất biến (Response từ fetch / Response.redirect)
    out = new Response(res.body, res);
    for (const k of miss) out.headers.set(k, SEC_HEADERS[k]);
  }
  return out;
}
