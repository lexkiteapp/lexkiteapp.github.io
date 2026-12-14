# Spec E1 – Nền thiết kế add-on (06/12/2026)

> TL;DR: Add-on đã có 5 màn Stitch PASS trong `brand/stitch/v2/addon` nhưng bản phát hành chưa từng được dựng theo chúng. Spec này khoá: (1) đích thị giác của từng bề mặt = màn Stitch nào, (2) gói nền `extension/ui/` (token, font, biểu tượng) đóng trong gói, (3) cổng chặn lệch. 5 màn mới chỉ vẽ cho bề mặt chưa có ref. Brief gốc: [addon-ux-plan](../plans/addon-ux-plan.md) E1.

## 1. Vì sao add-on trông khác app

- `brand/stitch/v2/addon/.index.txt` có popup, newtab, newtab-off, word-popup, select-fab ở trạng thái PASS (sáng + tối) từ tháng 11. Không PR nào chuyển chúng vào `extension/`; không có cổng so ảnh cho add-on (`stitch-diff.yml` chỉ kích hoạt theo `web/**` và `brand/stitch/**`).
- `popup.html` nạp `app/css/style.css` rồi đè bằng `popup.css` có màu viết cứng (`#4f46e5`, `#f1f2f8`, `#16a34a`, `#eab308`). `newtab.css` và CSS trong `content.js` tự khai màu, không có font của hệ thống thiết kế, dùng emoji làm biểu tượng.
- `token-drift` và `brand-check` chưa quét `extension/*.css` và CSS nhúng trong `content.js`/`writecheck.js`.

Kết luận: việc cần làm là **dựng theo ref đã duyệt + thêm cổng**, không phải thiết kế lại.

## 2. Đích thị giác theo bề mặt

Project Stitch `7268539912208977707`, design system Lexkite Kit `assets/1b7a8a3d3d52404bb332d9ba3f783547`. Luật `docs/DESIGN-SYSTEM.md`: màn đã PASS không vẽ lại.

| Bề mặt | Ref | Trạng thái | Brief dùng | Ghi chú dựng |
|---|---|---|---|---|
| Popup | `popup` | PASS, có sẵn | E5 | Ref cao ~1050 px. Popup v2 chỉ lấy 2 thẻ trên (đến hạn + ô tra) và danh sách 3 từ; khối công tắc của ref dựng nguyên thành trang tuỳ chọn. Không vẽ lại. |
| Thẻ tra từ | `word-popup` | PASS, có sẵn | E3 | Bài báo nền là ngữ cảnh, không dựng. |
| Nút nổi khi bôi chữ | `select-fab` | PASS, có sẵn | E3 | Gồm nút, chú giải, toast. |
| Tab mới | `newtab`, `newtab-off` | PASS, có sẵn | E6 | Thay nền gradient xanh→cam hiện tại bằng nền kem của ref. |
| Kiểm câu | `writecheck` | QC đỏ từ 15/11 | ngoài phạm vi | Giữ nguyên; sửa trong vòng QC riêng, không thuộc E1. |
| Thẻ dịch câu | `sentence-card` | **mới** | E4 | §3 |
| Bảng cạnh – Trang này | `sidepanel-page` | **mới** | E7 | §3; trạng thái rỗng theo [addon-sidepanel](addon-sidepanel.md) §4 |
| Bảng cạnh – Ôn | `sidepanel-review` | **mới** | E7 | §3 |
| Trang chào | `welcome` | **mới** | E9 | §3 |
| Ôn ngay trên trang | `inpage-review` | **mới** | E8 | §3 |

## 3. Năm màn mới

Sinh bằng `scripts/stitch/batch.mjs`, một màn mỗi prompt, bản sáng (Bright Day). Prompt nguyên văn: `addon-stitch-e1/queue.json` trong thư mục ghi chú chung; ảnh cùng thư mục.

| Ref | Id màn (sáng) | Project | Thiết bị | Brief | Ghi chú dựng |
|---|---|---|---|---|---|
| `sentence-card` | `5f0aaede89b24136adfe3509df55fff8` | `7268539912208977707` (key1) | DESKTOP | E4 | Chỉ dựng thẻ; bài báo nền là ngữ cảnh. Nút "Save sentence" dựng bằng nút cam đặc như nút Save của `welcome` (gradient đỏ-cam của Stitch nằm ngoài bảng màu, không dùng). |
| `sidepanel-page` | `d1262bda46204c71987f6c127cb96be2` | `7268539912208977707` (key1) | MOBILE | E7 | Danh sách từ đã tra + nút ôn dính đáy. Thanh tab dựng theo kiểu liền khối của `sidepanel-review` (một kiểu cho cả bảng); logo = diều thật. |
| `sidepanel-review` | `0a27b28749b34eeb88a4f68416e6ba2a` | `10804635390057604965` (key2) | MOBILE | E7 | Thẻ lật + 4 nút chấm; khoảng trống trên thẻ thu lại khi dựng; logo = diều thật. |
| `welcome` | `bab9c6cf7ffe4582a8ce98244ffaeb14` | `10804635390057604965` (key2) | DESKTOP | E9 | Logo thay bằng diều thật (`extension/icons`); thẻ tra neo dưới từ, không che chữ đoạn văn. |
| `inpage-review` | `a45a32b39e964b9c8c7c9e711ad3a40e` | `18075333702575270507` (key3) | DESKTOP | E8 | Chỉ dựng thẻ rê chuột + viên mời ôn; thẻ neo ngay dưới từ gạch chân. |

Bản tối chưa sinh. Ref cũ `brand/stitch/v3/ext/*` (popup, newtab, word, writecheck) đều ở trạng thái QC, không dùng làm đích.

Việc còn lại sau khi coordinator duyệt ảnh (thuộc brief code E1, mô hình S):
1. Chép `html` + `png` vào `brand/stitch/v2/addon/<tên>-light.*`, thêm dòng vào `.index.txt` và prompt vào `prompts.txt`.
2. Bản tối: `node scripts/stitch/dark-from-light.mjs` cho 5 màn, rồi `qc-pick.mjs`; chỉ ghi PASS khi `stitch-refs-qc` xanh.
3. `stitch-theme-lint` và `stitch-sync-palette --check` xanh.

Coordinator đã duyệt 5 màn thay owner (06/12). Không merge bề mặt nào vào `extension/` trước khi ref của nó có bản tối.

Điểm khác ref được phép khi dựng: chữ thật theo `_locales` (15 ngôn ngữ, dài hơn 40 %), số liệu thật, bỏ mọi phần Stitch tự thêm ngoài mô tả (thanh điều hướng, chân trang, thẻ phụ).

## 4. Gói nền `extension/ui/`

Một thư mục, dựng bởi `scripts/build-extension.sh`, không sửa tay. Mọi bề mặt add-on (popup, tuỳ chọn, tab mới, bảng cạnh, trang chào, CSS trong Shadow DOM của `content.js`) lấy màu, chữ, biểu tượng từ đây.

| Tệp | Nguồn | Nội dung | Trần |
|---|---|---|---|
| `ui/tokens.css` | `brand/tokens.json` qua `scripts/build-tokens.mjs` (thêm một đích) | `:root` sáng + khối tối theo `prefers-color-scheme` và lớp `.dark`: `--bg --surface --surface-2 --surface-3 --chip --text --heading --muted --faint --line --line-2 --ledge`, nhóm CTA (`cta-1 cta-2 cta-ink cta-lip`), `--sun`, bậc `--sp-1..6`, `--r-xs..xl`, `--r-pill`, `--fs-xs..2xl` | 6 KB |
| `ui/base.css` | viết tay một lần | 6 thành phần dùng chung: nút tactile (chính, phụ, lặng), thẻ có gờ, chip, ô nhập, hàng danh sách, tab. Chỉ dùng biến của `tokens.css` | 8 KB |
| `ui/icons.svg` | `scripts/build-icons.mjs` (thêm danh sách `EXT`) | sprite Lucide, chỉ biểu tượng add-on dùng (§5) | 12 KB |
| `ui/fonts/pjs-{latin,latin-ext,vietnamese}.woff2` | chép từ `web/fonts/` | Plus Jakarta Sans biến thiên 400–800 | 58 KB (hiện 57,3 KB) |
| `ui/font.css` | viết tay | 3 `@font-face` trỏ `chrome.runtime.getURL`-tương đối; `font-display: swap` | 1 KB |

Luật:
- **Font.** Plus Jakarta Sans cho chữ Latin và tiếng Việt. Chữ viết khác (ja, ko, zh, ar, hi, th, ru): dùng chuỗi dự phòng hệ thống theo chữ viết, khai một lần trong `ui/font.css`; không đóng thêm font vào gói. Trong Shadow DOM trên trang ngoài, `@font-face` phải khai trong shadow root và tệp font phải có trong `web_accessible_resources` (thêm `ui/fonts/*` vào mục đã có `icons/*`).
- **Màu.** Không mã màu viết cứng trong `extension/*.css`, `extension/ui/base.css`, và chuỗi CSS trong `content.js`/`writecheck.js`. Biến `--d-*` hiện có trong `content.js` được thay bằng cùng tên biến với app, khai trên `:host`.
- **Biểu tượng.** Một họ: Lucide, nét 2, 20 px (24 px ở tab mới). 0 emoji làm biểu tượng. Logo diều giữ nguyên tệp trong `extension/icons/` (đổi logo cần chủ duyệt).
- **Không mã từ xa.** Mọi tệp trên nằm trong gói; không `@import` URL, không CDN.
- **Cỡ gói.** Zip tăng ≤150 KB so với 2.7.0 (ước tính: 57 KB font + ~27 KB CSS/biểu tượng).
- **Vùng chạm** ≥44 px ở popup/bảng cạnh/trang chào, ≥32 px ở thẻ trên trang (đã là luật `touch` của `ui-audit-shots`).

## 5. Bảng biểu tượng

| Chỗ dùng | Lucide |
|---|---|
| Nghe | `volume-2` |
| Nghe chậm | `gauge` |
| Lưu / đã lưu | `bookmark` / `bookmark-check` |
| Đóng | `x` |
| Thêm | `chevron-down` |
| Dịch câu | `languages` |
| Cấu trúc | `blocks` |
| Tra từng từ | `search` |
| Giải thích | `lightbulb` |
| Chuỗi ngày | `flame` |
| Đến hạn ôn | `alarm-clock` |
| Đồng bộ | `cloud` / `cloud-off` |
| Cài đặt | `settings` |
| Mở app | `external-link` |
| Bảng cạnh | `panel-right` |
| Ghim | `pin` |
| Đã biết / học từ này | `check` / `plus` |
| Báo lỗi | `flag` |

Số nền trong `content.js` trên main: 🔊 12, 🌐 9, 📌 7, 🐢 7, 🧩 3, 💡 2, 📖 1; `popup.js` còn 🔁 ✨ ⚡ trong chuỗi.

Biểu tượng khác: chọn trong Lucide, thêm vào `EXT`; không trộn họ thứ hai.

## 6. Cổng

| Cổng | Thay đổi | Đỏ khi |
|---|---|---|
| `token-drift` | thêm `extension/*.css`, `extension/ui/base.css` vào phạm vi; ngưỡng ban đầu = số hiện tại, chỉ được giảm; tệp mới = 0 | thêm màu/khoảng cách/cỡ chữ viết cứng |
| `brand-check` | quét chuỗi CSS trong `extension/content.js`, `writecheck.js`, `src/content/**` | mã màu ngoài `brand/tokens.json` |
| `build-tokens --check` | `ui/tokens.css` là đích sinh | tệp sinh lệch nguồn |
| `cws-check` | thêm kiểm: không URL `http(s)` trong `extension/ui/**`; `ui/fonts/*` có trong `web_accessible_resources` | font/CSS từ mạng |
| `ext-emoji` (mới, trong `ui-audit-shots` chế độ ext) | đếm emoji trong văn bản hiển thị của popup, newtab, bảng cạnh, trang chào, thẻ trên trang | số tăng so với ngưỡng (ratchet, đích 0) |
| `ext-ref-diff` (mới) | so ảnh `ui-audit-shots` ext với ref ở §2 bằng cùng thước đo của `stitch-diff` | bật ở chế độ báo cáo trong E1; thành cổng chặn khi từng brief E3–E9 merge bề mặt của mình |

Không cổng nào được nới ngưỡng để PR qua.

## 7. Thứ tự và phạm vi PR của E1 (code)

1. PR A (S): `extension/ui/**`, đích mới trong `build-tokens.mjs`, danh sách `EXT` trong `build-icons.mjs`, `build-extension.sh`, `manifest.json` (chỉ `web_accessible_resources`), mở rộng `token-drift` + `brand-check` + `cws-check`. Không sửa `popup.*`, `newtab.*`, `content.js`.
2. PR B (S): nhập 5 ref mới vào `brand/stitch/v2/addon` (§3), `ext-ref-diff` chế độ báo cáo, `ext-emoji`.

Chờ: #3434 và #3439 merge trước (cùng vùng `ui-audit-shots`). E3–E9 chỉ bắt đầu sau PR A.

Xong khi: `extension/ui/` có trong zip; ba cổng mở rộng xanh trên main; 5 ref mới có trong `.index.txt` (sáng PASS, tối PASS hoặc ghi rõ QC); báo cáo `ext-ref-diff` có số nền cho 5 bề mặt đã có ref.
