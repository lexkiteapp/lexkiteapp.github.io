# Băng rôn "Tải app / Thêm vào Chrome" đầu trang – spec-lite (owner 15/12)
> TL;DR: một dải mỏng 32 px ở đầu trang app web, tự nhận thiết bị, mời cài app (App Store/Google Play) hoặc add-on (Chrome Web Store). Không làm nhảy bố cục, không che nội dung, đóng được.
> Đọc khi: sửa `web/js/getapp-bar.js`, lời mời cài app ở đầu trang. Một nguồn: docs/INSTALL-GROWTH.md (mọi lời mời cài), `infra/install-links.json` (link cửa hàng).

## Đích theo thiết bị (dùng lại `LKGetApp.kind()` của `web/js/get-app.js`, không phát hiện lại)
| Thiết bị | Đích | Link (gắn nguồn) | Nút |
|---|---|---|---|
| iPhone/iPad, cả iPadOS giả Mac (Mac + cảm ứng) | App Store | `…/id6824714708?ct=get_app_bar` | Tải app |
| Android | Google Play | `…?id=com.lexkite.app&referrer=utm_…bar` | Tải app |
| Chrome/Brave máy tính · Edge (chưa có listing Edge) | Chrome Web Store | `…?utm_source=lexkite.com&utm_medium=get_app&utm_campaign=bar` | Thêm vào Chrome · Edge/khác: Thêm vào trình duyệt |
| Firefox/Safari máy tính | – không hiện (chưa có listing; app điện thoại đã có QR ở install-sheet) | | |

## Hình thức
- Dải cao 32 px, là con đầu của `.main` (trên thanh trên, trong dòng chảy, cuộn đi cùng trang). Không `position:fixed` → không phủ nút/nội dung.
- **CLS 0**: chỉ chèn/gỡ ngay sau thao tác của người dùng (bấm/phím ≤ 400 ms trước khi đổi trang, hoặc bấm ✕). Lần mở đầu và đổi trang không do thao tác (nút Back) không chèn. Chrome không tính dịch bố cục có input gần đó.
- Phông Plus Jakarta Sans 600/800 nạp sẵn lúc gói tới (đúng chữ sẽ hiện); chưa sẵn lúc đổi trang (kể cả trang mới khai báo thêm mặt phông cùng họ → `fonts.check` tạm false) thì chờ `fonts.load`, chèn nếu còn ≤ 400 ms sau thao tác, quá thì lần sau → không đổi phông sau khi chèn (CLS điện thoại).
- Biểu tượng (điện thoại / mảnh ghép) · câu ngắn · nút gạch chân màu `--primary-text` (tương phản ≥ 4,5 trên `--surface-2`) · ✕.
- Vùng chạm: nút cài cao 44 px, ✕ 44×44 px, lề trên/dưới −6 px nên dải vẫn 32 px (tràn ra ngoài dải, `.gab` không `overflow:hidden`). Không `position`/`::after` (visual-qa coi phần tử định vị đè chữ anh em là btn-overlap). Duyệt: coordinator 15/12.
- "Chạy" = 3 câu đổi nhẹ mỗi 4,5 s (mờ dần 0,35 s, không marquee). Dừng khi rê chuột, focus, tab ẩn. `prefers-reduced-motion` → đứng yên câu đầu.
- ✕ → ẩn 14 ngày; đóng lần 2 trở đi → 60 ngày (`localStorage lk.gab`).

## Không hiện
Add-on, app gốc (Capacitor), PWA đã cài (standalone), add-on đã cài (`LKExt`), app Play đã cài (`navigator.getInstalledRelatedApps`), chưa xong onboarding, màn học/bài thi/thi thử/bài đầu (danh sách `HIDE` + `body.focus/.bare` + `html.lk-f`), đang có hộp thoại.

## Cờ, đo, an toàn
- 100 % bật · `vb.flag.getapp` ('0' tắt máy này, '1' ép bật) · kill switch `lk.cfg.v.getapp = '0'`.
- `/api/hit` t:'q' `ga_<v|c|x>_<ios|play|cws>` (xem ≤ 1/máy/ngày · bấm · đóng) → `ext_events` kind `cta:<ev>`; bấm cũng đếm `app_bar_<đích>` (get-app.js). d0: nhóm `getapp_on|off` (máy hợp lệ còn thấy / đã đóng-tắt) để so D1/D7.
- Gói lười `getapp` (`js/i18n/en/getapp.js` + `js/getapp-bar.js`), `idle-page.js` nạp lúc rảnh, chỉ khi máy có đích cửa hàng. Không thêm byte vào khung.
- Chính sách: không che nội dung, nhãn đúng sự thật ("Miễn phí trên <cửa hàng>"), không giả nút hệ thống → hợp AdSense/Play/App Store.
- Test: `scripts/test/getapp-bar.mjs` (jsdom: đích, link, ẩn, CLS-sau-thao-tác, ✕ 14/60, cờ, reduced-motion, sự kiện, i18n 15 ngôn ngữ).
