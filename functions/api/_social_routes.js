/* Bộ chọn đường đăng nhiều nhánh (thuần, test được): mỗi nền tảng có danh sách đường theo thứ tự ưu tiên; chọn đường ĐẦU TIÊN đã cấu hình và đang khỏe,
 * tự chuyển khi một đường hỏng, quay về khi hồi phục; health-check THẬT theo từng đường (1 endpoint đọc rẻ: GrabCast accounts · Meta debug/me · TikTok creator_info · YouTube channels);
 * đường đỏ liên tục > RED_ALERT_MS (30 phút) → cảnh báo (≤ 1 lần/24 giờ/đường). Trạng thái lưu trong auto_state.routes: { [route]: { ok, since, at, code } }. */
export const ROUTES = ['grabcast', 'meta', 'tiktok', 'youtube'];
export const RED_ALERT_MS = 30 * 60e3, ALERT_GAP_MS = 24 * 36e5, STALE_MS = 6 * 36e5;
/** Thứ tự ưu tiên theo nền tảng (chủ 18/11: GrabCast là đường chính cho FB/IG/TikTok khi phù hợp; YouTube trực tiếp; mỗi đường là dự phòng của đường kia). */
export const ORDER = { facebook_page: ['grabcast', 'meta'], instagram: ['grabcast', 'meta'], tiktok: ['grabcast', 'tiktok'], youtube: ['youtube', 'grabcast'] };
/** Ghi kết quả health-check 1 đường → trạng thái mới (giữ `since` = lúc bắt đầu đỏ liên tục). */
export function record(routes, route, res, now = Date.now()) {
  const r = { ...(routes || {}) }, prev = r[route] || {};
  r[route] = res.ok ? { ok: true, since: 0, at: now, code: '' } : { ok: false, since: prev.ok === false && prev.since ? prev.since : now, at: now, code: String(res.code || 'error').slice(0, 40), alerted: prev.ok === false ? prev.alerted || 0 : 0 };
  return r;
}
/** Đường dùng được: đã cấu hình (configured[route] = true) và không đỏ. Chưa có kết quả health (hoặc quá cũ) ⇒ coi là khỏe (lần gọi thật sẽ báo lỗi và ghi lại). */
export const usable = (routes, configured, route, now = Date.now()) => !!configured[route] && !((routes || {})[route] && routes[route].ok === false && now - (routes[route].at || 0) < STALE_MS);
/** → { route, why, order } – mode: 'auto' | tên đường (ép tay; không cấu hình/đỏ thì vẫn trả đường đó để lỗi rõ ràng). */
export function pickRoute(platform, routes, configured, { mode = 'auto', now = Date.now() } = {}) {
  const order = ORDER[platform] || []; if (!order.length) return { route: null, why: 'unknown-platform', order };
  if (mode !== 'auto' && order.includes(mode)) return { route: mode, why: 'manual', order };
  for (let i = 0; i < order.length; i++) if (usable(routes, configured, order[i], now)) return { route: order[i], why: i ? 'failover:' + order.slice(0, i).map(o => o + (configured[o] ? ':red' : ':off')).join(',') : '', order };
  return { route: null, why: 'all-down', order };
}
/** Đường đỏ liên tục > 30 phút và chưa cảnh báo trong 24 giờ → danh sách cảnh báo (và đánh dấu `alerted`). Trả { alerts, routes }. */
export function dueAlerts(routes, now = Date.now()) {
  const out = { ...(routes || {}) }, alerts = [];
  for (const [k, v] of Object.entries(out)) if (v && v.ok === false && v.since && now - v.since > RED_ALERT_MS && now - (v.alerted || 0) > ALERT_GAP_MS) {
    alerts.push({ route: k, minutes: Math.round((now - v.since) / 6e4), code: v.code }); out[k] = { ...v, alerted: now };
  }
  return { alerts, routes: out };
}
