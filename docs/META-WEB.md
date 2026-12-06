# META-WEB – Meta Pixel + Conversions API cho website

> TL;DR: Đo quảng cáo Facebook/Instagram dẫn về lexkite.com (xem trang, đăng ký, bài đầu tiên) bằng Pixel + CAPI, **chỉ sau khi người dùng bật** “Đo quảng cáo Facebook (Meta)” (Cài đặt › Dữ liệu; mặc định TẮT mọi nơi, kể cả EEA/UK/Mỹ). Mặc định mã Pixel trống = không nạp gì. Đọc khi: đụng `web/js/meta-pixel.js`, `functions/api/_meta_web.js`, CSP Meta, khai báo riêng tư. App gốc dùng đường khác: docs/META-ADS.md.

## Luồng
| Bước | Chỗ | Ghi chú |
|---|---|---|
| Cờ | config `meta_pixel` = mã Pixel (8–20 số; công khai; xoá = tắt khẩn) | Quản trị › Cấu hình (ADS_KEYS), đọc qua `/api/config` |
| Đồng ý | `lk.metaAds = '1'` (cùng công tắc với app Android) | chưa chọn/tắt → 0 script, 0 cookie `_fbp`, 0 mạng |
| Chặn | `lk.u13`, `lk.edu`, `lk.noTrack`, DNT, Global Privacy Control, `?sandbox/?demo`, webdriver, `ads_kill`, app gốc, tiện ích | |
| Pixel | `meta-pixel.js` nạp lười (rảnh, 4 s sau `load`, không đụng LCP) → `fbq('init', id)` (không so khớp nâng cao) → `fbq('track', ev, {}, {eventID})` | |
| CAPI | cùng lúc `POST /api/hit {t:'mw', ev, eid, c:'y', fbp, fbc, url}` → `_meta_web.js` → `graph.facebook.com/v21.0/<pixel>/events` | cần secret `META_CAPI_TOKEN` (dùng chung CAPI app); chống trùng: Meta gộp theo `event_name + event_id` |
| Sự kiện | `PageView` (mỗi lần tải) · `CompleteRegistration` (`lexkite:signup` = đăng nhập lần đầu, sync.js) · `Lead` (`lexkite:first-win` = bài học đầu tiên) | `Subscribe`/`StartTrial` có trong allowlist, chưa phát vì chưa có gói trả phí |

Dữ liệu gửi Meta: tên sự kiện, URL không query/fragment (chỉ lexkite.com), IP + user-agent của chính yêu cầu, `_fbp/_fbc` nếu có. Không email/tên/mã tài khoản/nội dung học; không lưu D1.

## Chủ cần làm (ngoài mã)
1. Events Manager › tạo/lấy **Pixel (Dataset) ID** của web; tạo **token Conversions API** cho dataset đó → `wrangler pages secret put META_CAPI_TOKEN` (nếu đã có token app, dùng token quyền trên cả hai dataset) – hoặc báo coordinator làm.
2. Đặt config `meta_pixel = <ID>` (Quản trị). Xem **Test events** (env `META_TEST_CODE` tạm) → thấy `PageView`, trùng được loại bỏ (Pixel + Server cùng event_id).
3. Chưa có biểu ngữ hỏi đồng ý trên trang đích → tỉ lệ bật thấp; thêm biểu ngữ là PR giao diện riêng (cần duyệt ảnh).

## Máy gác
`node scripts/test/meta-web.mjs` (trong `npm test`): không đồng ý/DNT/GPC/bé/lớp/cờ trống = 0 mạng; dedup event_id; không PII; URL sạch; CSP; chính sách nêu Meta Pixel + `_fbp`.
