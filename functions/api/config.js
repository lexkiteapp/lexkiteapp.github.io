/* Cấu hình công khai do quản trị đặt (thông báo đầu trang…) – GET /api/config.
 * Đệm biên 5 phút (Cache API: mỗi trung tâm dữ liệu đọc D1 ≤ 1 lần/5 phút thay vì mỗi lượt gọi) + ETag/If-None-Match → 304 (docs/CAPACITY.md).
 * Quản trị đổi banner/hit_rate → hiệu lực ≤ 5 phút ở biên (máy khách còn tự đệm 1 giờ – web/js/app.js). */
// ads_*: cờ quảng cáo theo nền tảng + công tắc khẩn cấp + tần suất + hệ số cổng giữ chân (docs/ADS.md) – mặc định trống = TẮT
export const ADS_PUBLIC = ['ads_kill', 'ads_web', 'ads_android', 'ads_ios', 'ads_inter', 'ads_rew', 'ads_cap_sessions', 'ads_cap_gap', 'ads_cap_firstday', 'ads_cap_newbie', 'ads_cap_daymax', 'ads_guard'];
// vocab_img: '1' bật tất cả / '0' tắt khẩn · vocab_img_pct: % thiết bị được bật dần (mặc định 10 ở máy khách – web/js/vocab-img.js), quản trị/người thử luôn bật
export const PUBLIC_KEYS = ['banner', 'banner_url', 'banner_level', 'hit_rate', 'vocab_img', 'vocab_img_pct', 'ret', 'ret_pct', 'ux1', 'ux1_pct', 'kl', 'kl_pct', 'kl_ios', 'offline_pack', 'pt_pilot', 'pt_course', 'pt_course_pct', 'pt_kill', 'es_course', 'es_course_pct', 'es_kill', 'fr_course', 'fr_course_pct', 'fr_kill', 'ja_course', 'ja_course_pct', 'ja_kill', 'ko_course', 'ko_course_pct', 'ko_kill', 'de_course', 'de_course_pct', 'de_kill', 'zh_course', 'zh_course_pct', 'zh_kill', 'fi_course', 'fi_course_pct', 'fi_kill', 'importdeck', 'rem_lsn', 'ret_tmr', ...ADS_PUBLIC]; // offline_pack: nút Gói nghe offline trong Cài đặt (web/js/audio.js, anh duyệt 31/10) · ret_tmr: '0' = tắt khẩn dòng "Ngày mai" ở màn kết bài học (web/js/lesson/ui.js) · rem_lsn: '0' = tắt khẩn sự kiện lexkite:lesson-done của bài học (nhắc mềm, mời cài app, mốc chuỗi – web/js/lesson/ui.js) · ret/ret_pct: lớp giữ thói quen (docs/RETENTION.md §5) · ux1/ux1_pct: giao diện 5 tab (docs/LEARNING-PATH.md) · pt_pilot: học tiếng Bồ Đào Nha thử, mặc định tắt (web/js/target.js, docs/specs/target-language.md) · es_course: khóa tiếng Tây Ban Nha, mặc định tắt (docs/specs/spanish-course.md)
// vd_kill: '1' = tắt khẩn Nhật ký giọng nói (web/cpack/diary-app/diary.js – ẩn lối vào, bản ghi trên máy giữ nguyên; docs/specs/voice-diary.md). Cờ mới nối ở đây (dòng riêng) để không đụng dòng PUBLIC_KEYS mà nhiều PR cùng sửa.
PUBLIC_KEYS.push('vd_kill');
PUBLIC_KEYS.push('city', 'city_pct', 'city_kill', 'city_s02', 'city_s03', 'city_s04', 'city_s05', 'city_s10', 'city_s06', 'city_s07', 'city_s08', 'city_s09'); // 🏙️ truyện tranh LexKite City (docs/specs/lexkite-city.md): bật/phần trăm/công tắc khẩn – trống = TẮT
PUBLIC_KEYS.push('tphoto', 'tphoto_pct', 'tmotion'); // 👩‍🏫 giáo viên ảnh (web/cpack/teacher/photo.js): tphoto 0 = tắt khẩn · 1 = mọi người; tmotion 0 = tắt clip
PUBLIC_KEYS.push('ses', 'ses_pct', 'ses_kill'); // 🕔 Phiên 5 phút (docs/specs/session-5min.md): bật/phần trăm/công tắc khẩn
PUBLIC_KEYS.push('lv2_kill'); // 🧩 '1' = công tắc khẩn màn học Stitch lô A2 (#/usage · #/letters · #/path · #/tracks → bản cũ; window.LK_LV2 ở web/js/bundles.js)
PUBLIC_KEYS.push('sw_kill', 'wi_kill'); // '1' = công tắc khẩn Nói/viết câu (web/cpack/speakwrite/sw.js) · Giới thiệu từ (web/cpack/wordintro/wi.js). Gác mọi *_kill: scripts/test/kill-keys.mjs
PUBLIC_KEYS.push('meta_pixel'); // mã Meta Pixel web (công khai vốn có trong mã trang); trống = không nạp pixel, không gửi CAPI (docs/META-WEB.md)
// Mặc định khi Quản trị CHƯA đặt (owner duyệt bật 100% 11/12/2026): truyện LexKite City + giáo viên ảnh. Đặt '0' ở Quản trị (hoặc city_kill='1') là tắt.
export const DEFAULTS = {
  city: '1',
  city_s02: '1',
  city_s03: '1',
  city_s04: '1',
  city_s05: '1',
  city_s06: '1',
  city_s07: '1',
  city_s08: '1',
  city_s09: '1',
  city_s10: '1',
  es_course_pct: '100',
  fr_course_pct: '100',
  // Khóa pt/es/fr đạt chuẩn mở (content-score "Đích" 100, đủ lộ trình ngày · xếp lớp · phát âm · cuộc gọi AI · đề, i18n 15 ngôn ngữ): mở 100% khi Quản trị CHƯA đặt (16/12/2026). Tắt khẩn: *_kill='1' · hạ dần: *_course_pct. ja/ko/de/zh/fi giữ ready:false ở web/js/target.js
  pt_course_pct: '100',
  tphoto: '1',
  ux1: '1', // 5 tab "Một app duy nhất": mở 100% khi Quản trị CHƯA đặt (16/12/2026, owner duyệt phát hành 22h) – khớp UX1_SHIPPED ở web/js/app.js; tắt khẩn: ux1='0'
};
// ja/ko: lộ trình ngày + khung bài (day-ui shell), ready:true ở web/js/target.js (16/12/2026) → mở 100% khi Quản trị chưa đặt; tắt khẩn ja_kill/ko_kill='1' hoặc ja_shell/ko_shell='0'
Object.assign(DEFAULTS, { ja_course_pct: '100', ko_course_pct: '100' });
export const TTL = 300;
const KEY = 'https://cache.lexkite.internal/config/v1';
const etagOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return '"c' + (h >>> 0).toString(36) + s.length.toString(36) + '"'; };
export async function purgeConfig() { try { await /** @type {any} */ (caches).default.delete(new Request(KEY)); } catch (e) { /* bỏ qua */ } }
export async function onRequestGet({ request, env }) {
  let body = null;
  try { const hit = await /** @type {any} */ (caches).default.match(new Request(KEY)); if (hit) body = await hit.text(); } catch (e) { body = null; }
  if (body == null) {
    const out = { ...DEFAULTS };
    try {
      const { results } = await env.DB.prepare(`SELECT k, v FROM config WHERE k IN (${PUBLIC_KEYS.map(() => '?').join(',')})`).bind(...PUBLIC_KEYS).all();
      for (const r of results || []) out[r.k] = r.v;
    } catch (e) { /* chưa có bảng config */ }
    body = JSON.stringify(out);
    try { await /** @type {any} */ (caches).default.put(new Request(KEY), new Response(body, { headers: { 'Cache-Control': `max-age=${TTL}` } })); } catch (e) { /* bỏ qua */ }
  }
  const etag = etagOf(body), headers = { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${TTL}`, 'Access-Control-Allow-Origin': '*', ETag: etag };
  if ((request && request.headers.get('If-None-Match')) === etag) return new Response(null, { status: 304, headers });
  return new Response(body, { headers });
}
