/* Đối soát lịch hẹn ↔ bài đã đăng (chỉ đọc D1, 0 lượt GrabCast/Meta). Chạy mỗi giờ (social-reconcile.yml, op reconcile).
 *   lag  = slot đã qua > LATE_MS (30 phút) mà dist_social còn planned|pushed|failed (chưa lên kênh) – kèm mã lỗi cụ thể (err) để báo.
 *   noid = state 'published' nhưng KHÔNG có post_id (không chứng minh được đã đăng) – 'posted' chỉ hợp lệ khi API trả ID bài.
 * Lag > 0 → CI chạy 1 lượt autopilot (tự thử lại / chuyển Meta), không đăng tay. Cửa sổ: slot trong 36 giờ qua (xa hơn = quá hạn cứu, _social_auto MAX_LATE_MS). */
export const LATE_MS = 30 * 60e3, WINDOW_MS = 36 * 36e5, NOID_DAYS = 7;
const q = (db, sql, ...a) => db.prepare(sql).bind(...a).all().then(r => r.results || []);
/** Thuần: gom lag theo mã lỗi → { n, by_code, items (≤ 20) }. */
export function summarize(rows, now = Date.now()) {
  const by = {}; for (const r of rows) { const c = String(r.err || (r.state === 'planned' ? 'not-pushed' : r.state === 'pushed' ? 'pending-at-provider' : 'failed')).slice(0, 40); by[c] = (by[c] || 0) + 1; }
  return { n: rows.length, by_code: by, items: rows.slice(0, 20).map(r => ({ clip: r.clip, ch: r.channel_id, platform: r.platform, state: r.state, late_min: Math.round((now - r.slot_ms) / 6e4), code: r.err || '' })) };
}
export async function reconcile(db, now = Date.now()) {
  const lag = await q(db, "SELECT clip, channel_id, platform, slot_ms, state, err FROM dist_social WHERE slot_ms BETWEEN ? AND ? AND state IN ('planned', 'pushed', 'failed') ORDER BY slot_ms LIMIT 200", now - WINDOW_MS, now - LATE_MS);
  const noid = await q(db, "SELECT clip, channel_id, platform, slot_ms, state, err FROM dist_social WHERE slot_ms BETWEEN ? AND ? AND state = 'published' AND (post_id IS NULL OR post_id = '') ORDER BY slot_ms LIMIT 50", now - NOID_DAYS * 864e5, now);
  return { at: now, lag: summarize(lag, now), noid: summarize(noid, now) };
}
