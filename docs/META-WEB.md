# META-WEB – Meta Pixel + Conversions API cho website

> TL;DR: Đo quảng cáo Facebook/Instagram dẫn về lexkite.com (xem trang, đăng ký, bài đầu tiên) bằng Pixel + CAPI, **theo vùng (`/api/rg`, Cloudflare): **EEA/UK/CH = opt-in rõ ràng qua banner**; **Mỹ = mặc định bật + thông báo có nút Không đồng ý**; nơi khác = mặc định bật, tắt ở Cài đặt › Dữ liệu. Luôn tắt: <13, lớp học, add-on, DNT/GPC. Mã Pixel trống = không nạp gì. Đọc khi: đụng `web/js/meta-pixel.js`, `functions/api/_meta_web.js`, CSP Meta, khai báo riêng tư. App gốc dùng đường khác: docs/META-ADS.md.

## Luồng
| Bước | Chỗ | Ghi chú |
|---|---|---|
| Cờ | config `meta_pixel` = mã Pixel (8–20 số; công khai; xoá = tắt khẩn) | Quản trị › Cấu hình (ADS_KEYS), đọc qua `/api/config` |
| Đồng ý | `lk.metaAds` '1'/'0' (cùng công tắc app Android) + vùng `lk.rg` từ `/api/rg` (không rõ nước = EEA) | EEA chưa bấm Cho phép / đã tắt → 0 script, 0 cookie `_fbp`, 0 mạng. Beacon `c:'y'` (đã bật) · `c:'d'` (mặc định bật; máy chủ tự chặn ở EEA/UK/CH) |
| Nạp | app: `<script defer>`; trang tĩnh: `site-ui.js` (META_JS) nạp sau load chỉ khi cấu hình chưa biết hoặc có mã Pixel | banner `position:fixed` (0 CLS), 15 ngôn ngữ trong `packs/meta/pixel.js` |
| Chặn | `lk.u13`, `lk.edu`, `lk.noTrack`, DNT, Global Privacy Control, `?sandbox/?demo`, webdriver, `ads_kill`, app gốc, tiện ích | |
| Pixel | `packs/meta/pixel.js` nạp lười (rảnh, 4 s sau `load`, không đụng LCP) → `fbq('init', id)` (không so khớp nâng cao) → `fbq('track', ev, {}, {eventID})` | |
| CAPI | cùng lúc `POST /api/hit {t:'mw', ev, eid, c:'y', fbp, fbc, url}` → `_meta_web.js` → `graph.facebook.com/v21.0/<pixel>/events` | cần secret `META_CAPI_TOKEN` (dùng chung CAPI app); chống trùng: Meta gộp theo `event_name + event_id` |
| Sự kiện | `PageView` (mỗi lần tải) · `CompleteRegistration` (`lexkite:signup` = đăng nhập lần đầu, sync.js) · `Lead` (`lexkite:first-win` = bài học đầu tiên) | `Subscribe`/`StartTrial` có trong allowlist, chưa phát vì chưa có gói trả phí |

Dữ liệu gửi Meta: tên sự kiện, URL không query/fragment (chỉ lexkite.com), IP + user-agent của chính yêu cầu, `_fbp/_fbc` nếu có. Không email/tên/mã tài khoản/nội dung học; không lưu D1.

## Chủ cần làm (ngoài mã)
1. Events Manager › tạo/lấy **Pixel (Dataset) ID** của web; tạo **token Conversions API** cho dataset đó → `wrangler pages secret put META_CAPI_TOKEN` (nếu đã có token app, dùng token quyền trên cả hai dataset) – hoặc báo coordinator làm.
2. Đặt config `meta_pixel = <ID>` (Quản trị). Xem **Test events** (env `META_TEST_CODE` tạm) → thấy `PageView`, trùng được loại bỏ (Pixel + Server cùng event_id).
3. Banner đồng ý EEA/Mỹ là giao diện mới: coordinator duyệt ảnh trước/sau (workflow ui-audit-shots).

## Máy gác
`node scripts/test/meta-web.mjs` (trong `npm test`): không đồng ý/DNT/GPC/bé/lớp/cờ trống = 0 mạng; dedup event_id; không PII; URL sạch; CSP; chính sách nêu Meta Pixel + `_fbp`.

- Chữ banner 15 ngôn ngữ nằm ở `web/packs/meta/mp/<lang>.json` (chỉ tải đúng một ngôn ngữ, giữ ngân sách byte người học; add-on loại cả thư mục).
- Công tắc web ở Cài đặt do `packs/meta/pixel.js` tự chèn sau dòng "Nhắc học qua email" (MutationObserver, `LexPixel.mount`; chữ ở mp/<lang>.json mục 7–8) → settings.js không đổi, không tốn byte nền; android giữ công tắc cài app trong settings.js.
