/* Đo chuyển đổi WEB cho quảng cáo Facebook (Meta Pixel + Conversions API) – docs/META-WEB.md. TẮT mặc định.
 * Máy khách (web/js/meta-pixel.js) chạy theo vùng: EEA/UK/CH chỉ khi người dùng bấm Cho phép (c:'y'); nơi khác mặc định bật, tôn trọng GPC/DNT + nút từ chối (c:'d'). Gửi cùng một sự kiện qua 2 đường:
 *   (a) Pixel trình duyệt fbq('track', ev, {}, { eventID }) · (b) POST /api/hit { t:'mw', ev, eid, c:'y', fbp?, fbc?, url } → máy chủ → Conversions API.
 * Meta gộp trùng nhờ cùng event_name + event_id. Máy chủ chỉ chuyển khi: cờ config `meta_pixel` = mã Pixel (số 8–20 chữ số; xoá = tắt khẩn) + bí mật META_CAPI_TOKEN + c ∈ {y, d} (d bị chặn ở EEA).
 * Không gửi email/tên/nội dung học; user_data chỉ có IP + user-agent của chính yêu cầu, và fbp/fbc (cookie Meta) nếu có. Không lưu gì trong D1. */
import { region } from './_ads.js';
export const WEB_EVENTS = ['PageView', 'CompleteRegistration', 'Lead', 'StartTrial', 'Subscribe'];
export const GRAPH = 'https://graph.facebook.com/v21.0/';
const PIXEL = /^\d{8,20}$/, EID = /^[\w:.-]{8,64}$/, FBP = /^fb\.[0-2]\.\d{10,13}\.\d{4,20}$/, FBC = /^fb\.[0-2]\.\d{10,13}\.[\w-]{8,300}$/;

/** Chỉ cho URL của chính lexkite.com (không query/hash – tránh rò mã/token trong URL). */
export const cleanUrl = u => { try { const x = new URL(String(u)); return x.hostname === 'lexkite.com' ? x.origin + x.pathname : ''; } catch (e) { return ''; } };

/** Thân JSON gửi Graph API /<pixel>/events – hàm thuần để kiểm thử. */
export function webBody(b, hdr, env, now = Date.now()) {
  const ud = { client_user_agent: String(hdr.ua || '').slice(0, 300) };
  if (hdr.ip) ud.client_ip_address = String(hdr.ip);
  if (FBP.test(b.fbp || '')) ud.fbp = b.fbp;
  if (FBC.test(b.fbc || '')) ud.fbc = b.fbc;
  const body = { data: [{ event_name: b.ev, event_time: Math.floor(now / 1000), event_id: b.eid, action_source: 'website', event_source_url: cleanUrl(b.url), user_data: ud }], access_token: env.META_CAPI_TOKEN };
  if (env.META_TEST_CODE) body.test_event_code = String(env.META_TEST_CODE).slice(0, 40);
  return body;
}

/** Xử lý beacon t:'mw'. deps = { env, db, hdr: { ip, ua }, limited (async () => bool), fetcher, now }. Không bao giờ ném. → 'sent'|'fail'|lý do bỏ qua. */
export async function handleMw(b, d) {
  try {
    const { env, db } = d;
    if (!b || !WEB_EVENTS.includes(b.ev) || !EID.test(String(b.eid || '')) || !['y', 'd'].includes(b.c) || !env.META_CAPI_TOKEN) return 'skip';
    // c='y' = người dùng đã bật · c='d' = mặc định bật ngoài EEA/UK/CH (opt-out): máy chủ tự kiểm vùng, không tin máy khách
    if (b.c === 'd' && (!d.country || region(String(d.country).toUpperCase()) === 'eea')) return 'noconsent';
    const flag = await db.prepare("SELECT v FROM config WHERE k = 'meta_pixel'").first().catch(() => null);
    const pixel = flag && String(flag.v);
    if (!pixel || !PIXEL.test(pixel)) return 'off';
    if (await d.limited()) return 'limited';
    const r = await (d.fetcher || fetch)(GRAPH + pixel + '/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(webBody(b, d.hdr || {}, env, d.now || Date.now())) });
    return r && r.ok ? 'sent' : 'fail';
  } catch (e) { return 'fail'; }
}
