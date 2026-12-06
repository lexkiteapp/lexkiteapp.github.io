# Spec E7 – Bảng cạnh (side panel) của add-on (06/12/2026)

> TL;DR: Thêm bảng cạnh trang với ba tab: Trang này (từ đã tra trong tab hiện tại), Đã lưu, Ôn 5 thẻ. Cần quyền `sidePanel` (chủ đã duyệt 06/12). Chỉ mở khi người dùng bấm; không đọc nội dung trang; không gửi dữ liệu mới ra ngoài máy. Brief gốc: [addon-ux-plan](../plans/addon-ux-plan.md) E7; nền giao diện: [addon-design](addon-design.md).

## 1. Vì sao cần

Vòng tra → lưu → ôn hiện bị cắt: thẻ tra đóng là mất, muốn ôn phải mở popup (đóng khi bấm ra ngoài) hoặc sang app. Bảng cạnh ở lại khi người dùng đọc tiếp, nên là nơi duy nhất trong add-on ôn được mà không rời trang. Đích đo (E0): ≥20 % người dùng add-on bắt đầu ôn mỗi tuần sau đợt 2, ≥35 % sau đợt 3; sự kiện `sidepanel_open`, `sidepanel_review_done`.

## 2. Quyền và cửa hàng

| Mục | Quyết định |
|---|---|
| Quyền | thêm `"sidePanel"` vào `permissions` của `extension/manifest.json`; `"side_panel": { "default_path": "sidepanel.html" }` |
| Lý do ghi ở `store/chrome/PRIVACY-PRACTICES.md` | "Hiện danh sách từ người dùng đã tra và phiên ôn thẻ trong bảng cạnh của trình duyệt, để ôn mà không rời trang đang đọc." |
| Cùng PR | `store/chrome/permissions.lock.json` (thêm `sidePanel`, giữ thứ tự chữ cái), `PRIVACY-PRACTICES.md`; chính sách `content/legal/*/privacy.html` **không đổi** vì không có dữ liệu mới rời máy (§5) |
| Cảnh báo cài đặt | `sidePanel` không nằm trong danh sách quyền gây cảnh báo của Chrome. Người làm phải xác nhận trước khi phát hành: nạp bản 2.7.0 đã đóng gói, cập nhật lên bản mới, add-on không bị tắt chờ đồng ý lại. Nếu bị tắt: dừng, báo coordinator |
| Trình duyệt | Chrome/Edge ≥116 (`chrome.sidePanel.open`). Bản thấp hơn hoặc không có API: nút mở bảng cạnh ẩn, mọi thứ khác chạy như cũ |
| Phát hành | đi cùng lần gửi duyệt của đợt 3 (một bản chờ duyệt mỗi lúc); sửa lý do quyền trên dashboard trước khi gửi |

Không thêm `tabs`, `activeTab` hay quyền nào khác.

## 3. Cách mở

Chỉ theo thao tác của người dùng, không bao giờ tự mở:
1. Nút `panel-right` trên thẻ tra và thẻ dịch câu → `content.js` gửi `{type:'openPanel'}` → `background.js` gọi `chrome.sidePanel.open({ tabId: sender.tab.id })` ngay trong trình xử lý (không `await` trước lời gọi, để giữ cử chỉ người dùng).
2. Lệnh bàn phím mới `open-side-panel` trong `commands` (gợi ý `Alt+Shift+L`; `Alt+L` giữ cho popup).
3. Mục trong menu chuột phải hiện có và nút trong popup.
4. Thông báo nhắc học (E10) mở tab Ôn.

`setPanelBehavior({ openPanelOnActionClick: false })`: bấm biểu tượng add-on vẫn mở popup.

Nếu cách 1 bị Chrome từ chối vì mất cử chỉ (kiểm trong `ext-e2e`), giữ cách 2–4 và đổi nút trên thẻ thành chú giải phím tắt; không dùng mẹo để vượt.

## 4. Ba tab

Rộng theo trình duyệt (tối thiểu 320 px); bố cục một cột. Đích thị giác: ref `sidepanel-page`, `sidepanel-review` (addon-design §3). Tab mở mặc định: Ôn nếu có thẻ đến hạn và người dùng mở từ thông báo, còn lại Trang này.

**Trang này**
- Danh sách từ đã tra trong tab đang xem, mới nhất ở trên, tối đa 50. Mỗi hàng: từ, nghĩa ngắn, nút nghe, nút lưu/bỏ lưu.
- Nút dưới cùng "Ôn N từ này" (hiện khi N ≥ 3): chạy phiên ôn với đúng các từ đó, từ chưa lưu được lưu trước.
- Rỗng: biểu tượng diều + một dòng "Bấm đúp một từ bất kỳ trên trang". Không có nút nào khác.
- Đổi tab trình duyệt: danh sách đổi theo tab đang xem.

**Đã lưu**
- 30 từ lưu gần nhất, ô lọc, nút nghe, bỏ lưu (có hoàn tác 5 giây). Liên kết "Xem tất cả trong Lexkite" mở app.
- Rỗng: "Chưa lưu từ nào" + gợi ý bấm nút lưu trên thẻ tra.

**Ôn**
- Tối đa 5 thẻ mỗi phiên, lấy thẻ đến hạn sớm nhất (cùng điều kiện với ôn nhanh ở popup: `srs.due <= now`). Mặt trước: từ, IPA, nghe. Chạm để lật: nghĩa + một ví dụ. Bốn nút chấm Again/Hard/Good/Easy.
- Chấm điểm dùng đúng `Core.SRS.review` và `Stats.logReview` của `app/js/core.js` như popup; không viết bộ lập lịch thứ hai.
- Xong: "Xong 5 thẻ", XP, nút "Đọc tiếp" (đóng bảng) và "Ôn thêm 5" nếu còn thẻ đến hạn.
- Rỗng: "Hôm nay không còn thẻ đến hạn" + số thẻ đến hạn ngày mai.
- Phím: 1–4 chấm điểm, Space lật, Esc đóng.

Trạng thái chung: chưa chọn tiếng mẹ đẻ → một dòng mời chọn, mở trang tuỳ chọn. Ngoại tuyến: cả ba tab vẫn chạy (dữ liệu trong máy); chỉ nút nghe giọng mạng bị mờ.

## 5. Dữ liệu

| Dữ liệu | Nơi lưu | Rời máy? |
|---|---|---|
| Từ đã tra theo tab: `{ tabId: [{ w, m, t }] }` (từ, nghĩa ngắn, thời điểm) | `chrome.storage.session`, khoá `lk.tabWords`; ghi trong nhánh `lookup` của `background.js`; xoá khi tab đóng (`tabs.onRemoved` không cần quyền `tabs`) | Không. Bộ nhớ phiên, mất khi đóng trình duyệt |
| Thẻ, lịch ôn, thống kê | kho hiện có (`Cards`, `Stats`) | Như hiện tại (đồng bộ tài khoản đã khai) |
| Đếm ẩn danh `sidepanel_open`, `sidepanel_review_done` | đường `usage` hiện có | Như các bộ đếm khác: chỉ tên sự kiện |

Cấm: lưu URL, tiêu đề, hay văn bản của trang; đọc DOM trang từ bảng cạnh; gửi danh sách từ theo tab ra máy chủ; ghi `lk.tabWords` vào `storage.local`/`sync`.

Bảng cạnh cập nhật qua `chrome.storage.onChanged` (không giữ cổng kết nối dài tới service worker).

## 6. Tệp và ranh giới

Được đụng: `extension/sidepanel.{html,js,css}` (mới; nạp `ui/tokens.css`, `ui/base.css`, `ui/font.css`, `ui/icons.svg`, `app/js/core.js`), `extension/manifest.json`, `extension/background.js` (nhánh `openPanel`, ghi `lk.tabWords`, lệnh bàn phím, xoá khi tab đóng), `extension/src/content/panel.js` + `sentence.js` (chỉ thêm một nút), `extension/_locales/<15>/messages.json` (thêm khoá ở cuối), `store/chrome/permissions.lock.json`, `store/chrome/PRIVACY-PRACTICES.md`, test e2e.

Cấm: `extension/app/**`, `web/js/**`, đổi hành vi popup, thêm phụ thuộc, mã từ xa.

Trần: `sidepanel.js` ≤25 KB, `sidepanel.css` ≤6 KB (phần chung nằm ở `ui/base.css`); vẽ lần đầu ≤200 ms; 0 emoji; 0 màu viết cứng.

## 7. Cổng và kiểm thử

- `cws-check`: quyền khớp lock; không URL từ xa trong tệp mới.
- `ext-e2e` (15 ngôn ngữ): mở bằng lệnh bàn phím → tab Trang này rỗng → tra 3 từ → danh sách có 3 hàng → "Ôn 3 từ này" → chấm 3 thẻ → màn xong; đổi tab trình duyệt thì danh sách đổi; đóng tab thì khoá của tab đó bị xoá.
- `ext-sync`: thẻ chấm ở bảng cạnh xuất hiện đúng trong app sau đồng bộ.
- `chrome-fit`: rộng 320, 400, 560 px; chữ dài hơn 40 % không tràn; RTL (ar).
- `token-drift`, `brand-check`, `ext-emoji`: tệp mới = 0.
- `ui-audit-shots` chế độ ext: thêm 6 ô (3 tab × rỗng/có dữ liệu), sáng/tối; cao 0, trung 0.

## 8. Thứ tự

Sau E1 (PR A: `extension/ui/`), E2 (tách `content.js`) và E3 (thẻ tra v2, nơi đặt nút mở). Một PR code (S). Ảnh: 3 tab, rỗng và có dữ liệu, sáng/tối, coordinator duyệt.

Xong khi: ôn 5 thẻ không rời trang; `sidepanel_review_done` có trong `funnel-digest`; kiểm tra cập nhật từ 2.7.0 không làm add-on bị tắt.
