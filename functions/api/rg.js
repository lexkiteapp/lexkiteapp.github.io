/* GET /api/rg → { r: 'eea' | 'us' | 'row' } theo nước Cloudflare của người gọi (EEA + Anh + Thụy Sĩ = 'eea'). Dùng để chọn kiểu đồng ý đo quảng cáo Meta
 * (web/js/meta-pixel.js, docs/META-WEB.md). Không lưu gì, không cookie; đệm riêng tư ở trình duyệt 1 ngày. */
import { region } from './_ads.js';
export function onRequestGet({ request }) {
  const c = String((request.cf && request.cf.country) || 'XX').toUpperCase();
  return new Response(JSON.stringify({ r: c === 'XX' || c === 'T1' ? 'eea' : region(c) }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff' } }); // không biết nước → xử lý như EEA (an toàn hơn)
}
