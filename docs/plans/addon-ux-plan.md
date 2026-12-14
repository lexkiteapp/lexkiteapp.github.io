# Kế hoạch nâng UI/UX add-on (06/12/2026)

> TL;DR: Sau #3434/#3439 add-on sạch lỗi theo luật máy (UI audit 18 cao/188 trung → 0/0, popup 35–47 ms) nhưng vẫn chưa đẹp và chưa hút vì bốn gốc: không có nền thiết kế chung với app (font hệ thống, biểu tượng emoji, màu ngoài bảng), mỗi bề mặt ôm quá nhiều việc, không có chỗ ôn từ ngay trên trang, và không đo được ai đang dùng. Kế hoạch: 3 đợt, 13 brief tự đủ (E0–E12), mỗi vùng tệp một chủ.
> Đọc khi: điều phối chọn việc add-on; phiên nhận một brief E* (đọc §2 + brief của mình).

Bằng chứng: ảnh thật `addon-ui/{before,after}` và `addon-ui-lo2/{before,after}` (ui-audit-shots chế độ ext, 06/12), `extension/` trên main, `docs/CWS-RULES.md`. Luật chung và cách ghi brief theo [top1-master-plan.md](top1-master-plan.md) §2; file này chỉ thêm phần riêng của add-on. Nhận xét về Grammarly, Google Dictionary, Mate Translate, Language Reactor, Duolingo dựa trên hành vi công khai, là ước lượng.

## 1. Hiện trạng

**Mạnh (đo được)**
- Nhẹ trên trang: content script khai báo chỉ có `boot.js` 5,5 KB; `content.js` chỉ chèn khi bấm đúp/bôi đen/menu chuột phải (CWS-RULES 5b). Giao diện trong Shadow DOM.
- Popup: nội dung đủ sau 35–47 ms (trung vị 3 lần, sau #3439).
- UI audit ext: 74 ô, 18 cao/188 trung → 0 cao/0 trung sau lô 2.
- Thẻ tra có ngữ cảnh câu đang đọc, âm UK/US, phân tích cấu trúc câu; tab mới có chế độ đố; 15 ngôn ngữ; nhắc học hằng ngày; phím tắt YouTube.

**Yếu (nhìn từ ảnh sau lô 2)**
1. **Không cùng một thương hiệu với app.** `popup.css`/`newtab.css`/`content.js` dùng `system-ui` (CI hiện DejaVu), app dùng font Lexkite Kit. Biểu tượng là emoji (`🔊` 10 chỗ, `🐢` 6 chỗ trong `content.js`; `📌 📘 ⚙️ ☁️ ⚠️ 🔥` ở popup) nên mỗi hệ điều hành vẽ khác nhau. Màu ngoài bảng: nút đồng bộ tím-xanh, nút "Save flashcard" đỏ (đọc như cảnh báo), khối ngữ cảnh vàng, viên âm thanh hồng.
2. **Popup ôm 6 việc:** số thẻ, cảnh báo chưa đồng bộ, ô tra, ôn nhanh, vừa lưu, cài đặt (15 công tắc trong một khối gập). Cao 640–762 px ở 8/8 ngôn ngữ, Chrome cắt ở 600 px nên phải cuộn. Cảnh báo đồng bộ chiếm vị trí thứ hai trên màn.
3. **Thẻ tra chưa "một chạm":** lần mở đầu có tới 9 nút âm thanh, ba nút ngang hàng (Save, Details, Usage) cộng nút đóng; nghĩa tiếng mẹ đẻ không phải dòng đầu; từ lạ chỉ hiện khung xương, không có lối thoát. Thẻ dịch câu xếp bản dịch sau bốn khối khác.
4. **Tab mới:** thẻ ~560 px giữa nền gradient xanh→cam 1440×900, chữ ví dụ và liên kết 14 px; gradient không thuộc Lexkite Kit (app nền kem). Phần lớn màn hình trống mà thẻ lại chật.
5. **Không có side panel** (`manifest.json` chưa có quyền `sidePanel`): không có chỗ cố định để xem từ đã tra trên trang này và ôn mà không rời trang. Đây là thứ Language Reactor làm tốt nhất.
6. **Ôn từ không nằm trên trang:** từ đã lưu được đánh dấu (`vb-mark`) nhưng ôn chỉ có trong popup (1/3 thẻ lật) và tab mới.
7. **Cài xong mở app** (`background.js:209` → `openApp('#/home')`): người mới chưa được thử bấm đúp một từ, chưa được chỉ cách ghim add-on.
8. **Không đo được:** tài khoản không ghi `plat=ext`; repo không có số cài, số người dùng tuần, số lượt tra/lưu, điểm và số đánh giá cửa hàng.
9. **`content.js` là một tệp 117 KB:** #3434 và #3439 cùng sửa nó; mọi việc UI trên trang đều phải xếp hàng sau nhau.

**Gốc**
- Add-on được dựng trước và ngoài design system; lô 1–2 sửa theo luật máy (tương phản, vùng chạm, tràn) nên hết lỗi đo được nhưng không đổi cảm nhận. Đã có 5 màn Stitch PASS cho add-on (`brand/stitch/v2/addon`: popup, newtab, newtab-off, word-popup, select-fab) nhưng bản phát hành chưa từng được dựng theo chúng và không có cổng so ảnh cho add-on.
- Thiếu thứ bậc: mỗi bề mặt bày mọi khả năng thay vì một việc chính. Google Dictionary thắng bằng một thẻ nhỏ đúng một nghĩa; Grammarly bằng một gạch chân + một thẻ; Mate bằng bản dịch ngay dòng đầu.
- Vòng lặp tra → lưu → ôn bị cắt giữa trang web và app; không có phản hồi ngay tại chỗ rằng "từ này mình đã gặp 3 lần".

## 2. Luật riêng của add-on (thêm vào top1-master-plan §2)

1. **Không mã từ xa:** font, biểu tượng, CSS, JS đều nằm trong gói. Chỉ tải dữ liệu.
2. **Không làm gì trên trang trước khi người dùng thao tác** (CWS-RULES 5b). `boot.js` không vượt 6 KB.
3. Đổi quyền, host, trang ghi đè ⇒ cùng PR sửa `store/chrome/permissions.lock.json` + `store/chrome/PRIVACY-PRACTICES.md`; dữ liệu mới rời máy ⇒ sửa chính sách trước khi phát hành.
4. Không sửa tay `extension/app/**`. Chuỗi mới: `extension/_locales/<15>/messages.json`, chỉ thêm khoá ở cuối.
5. Cổng phải xanh với mọi brief: `ext-sync`, `ext-e2e` (15 ngôn ngữ), `ext-selection`, `ext-popup`, `ext-newtab-quiz`, `ext-orphan`, `ext-version`, `cws-check`, `chrome-fit`, `brand-check`, `token-drift`, `ui-audit-shots` chế độ ext (cao 0, trung 0).
6. Ảnh trước/sau: dispatch `ui-audit-shots.yml` chế độ ext trên nhánh; gắn tờ popup, panel, newtab sáng/tối; chủ duyệt rồi mới merge.
7. Mô hình: **H** việc máy móc (thêm khoá dịch, đổi tên lớp, cập nhật listing), **S** code/UI (mặc định), **O** chỉ spec E1/E7 và lỗi khó.
8. Một bản chờ duyệt trên cửa hàng mỗi lúc: gom các brief đã merge vào một lần phát hành mỗi đợt.

## 3. Mục tiêu đo được

| Chỉ số | Hôm nay | Sau đợt 1 | Sau đợt 2 | Sau đợt 3 |
|---|---|---|---|---|
| Họ font trong add-on | hệ thống (≥5 chuỗi dự phòng) | 1 họ Lexkite Kit + dự phòng theo chữ viết | giữ | giữ |
| Emoji làm biểu tượng | ≥25 chỗ | 0 ở popup/newtab | 0 toàn bộ | 0 |
| Màu ngoài `brand/tokens.json` | có (tím, đỏ, vàng, hồng) | 0 (token-drift gác `extension/`) | 0 | 0 |
| Popup cao | 640–762 px | ≤600 px ở 15 ngôn ngữ | giữ | giữ |
| Nút trên thẻ tra lúc mở | tới 13 | – | ≤4 | ≤4 |
| Thẻ tra hiện nội dung (từ có trong gói) | chưa đo | có số | ≤150 ms p50 | giữ |
| Tỉ lệ lưu / lượt tra | chưa đo | có số | ≥25 % | ≥30 % |
| Người dùng add-on bắt đầu ôn / tuần | chưa đo | có số | ≥20 % | ≥35 % |
| Người mới xong bước "tra thử 1 từ" | 0 (chưa có bước) | ≥70 % | giữ | giữ |
| Điểm cửa hàng · số đánh giá | chưa có số trong repo | chủ gửi số nền | – | ≥4,6 · ≥30 |

## 4. Brief

### Đợt 0 – đang chạy, không mở trùng
#3434 (`ext-ui-audit`) và #3439 (`ext-ui-2`) cùng sửa `content.js`, `popup.*`, `newtab.css`, `ui-audit-shots`. **Mọi brief dưới đây bắt đầu sau khi cả hai đã merge.** U8 của top1-master-plan được thay bằng E12 ở đây; không chạy U8 riêng.

### Đợt 1 – tới 20/12 (nền và đo)

**E0 · Đo add-on**
- Mục tiêu: có số hằng tuần cho lượt tra, lượt lưu, mở popup, xem tab mới, bắt đầu ôn, thời gian tới nội dung của thẻ tra; tài khoản ghi `plat=ext`.
- Được đụng: `extension/background.js` (hàm `remEv` và nơi gọi), `store/chrome/PRIVACY-PRACTICES.md`, trang chính sách nếu thêm trường.
- Cấm: gửi từ đang tra, URL trang, hay nội dung trang; `functions/api/**` (trường phía máy chủ do M6 của master plan làm, ghi yêu cầu vào PR M6).
- Mô hình: S.
- Cổng: `ext-sync`, `cws-check`, `ext-e2e`.
- Xong khi: `funnel-digest` có hàng `plat=ext` với 5 bộ đếm; chính sách khớp dữ liệu gửi.
- Ảnh: không.

**E1 · Nền thiết kế add-on (spec trước)**
- Mục tiêu: add-on dùng cùng token, font, biểu tượng với app, có cổng chặn lệch.
- Spec [addon-design](../specs/addon-design.md) (O): dựng theo 5 ref đã PASS (không vẽ lại), vẽ mới 5 màn còn thiếu (thẻ dịch câu, bảng cạnh ×2, trang chào, ôn trên trang), bảng biểu tượng Lucide, font Plus Jakarta Sans; coordinator duyệt ảnh Stitch.
- Code (S), được đụng: `extension/ui/**` (mới: `tokens.css` sinh từ `brand/tokens.json`, `icons.svg`, font woff2 tách tập con đóng trong gói), `scripts/build-extension.sh`, `scripts/build-tokens.mjs` (chỉ thêm đích add-on), `scripts/test/token-drift.mjs` + `brand-check.mjs` (mở rộng sang `extension/`, trừ `extension/app`).
- Cấm: sửa `popup.*`, `newtab.*`, `content.js` (các brief sau mới áp nền); tải font từ mạng; tự chọn màu/font.
- Cổng: `token-drift`, `brand-check`, `cws-check`, `ext-version`; gói zip tăng ≤150 KB.
- Xong khi: spec + ảnh Stitch được duyệt; `extension/ui/` có trong gói; cổng đỏ nếu thêm màu ngoài token vào `extension/`.
- Ảnh: 5 màn Stitch mới (5 màn cũ đã PASS).

**E2 · Tách `content.js` thành mô-đun (không đổi hành vi)**
- Mục tiêu: mỗi phần UI trên trang một tệp, để các brief sau không giẫm nhau.
- Được đụng: `extension/src/content/{panel,sentence,marks,youtube,bridge,audio,core}.js` (mới), `scripts/build-extension.sh` (ghép theo thứ tự cố định thành `extension/content.js`), `scripts/test/ext-orphan.mjs`, `scripts/cws-check.mjs` (nhận nguồn mới).
- Cấm: đổi hành vi, chuỗi, CSS; thêm bundler hay phụ thuộc; `import()` động.
- Mô hình: S (không giao H: sai thứ tự ghép là hỏng cả thẻ tra).
- Cổng: `ext-e2e`, `ext-selection`, `ext-tl-guess`, `ext-sync`, `cws-check`; ảnh ui-audit ext trước/sau giống hệt.
- Xong khi: `content.js` dựng ra khác bản cũ chỉ ở khoảng trắng/thứ tự khai báo; tài liệu 10 dòng trong `docs/CWS-RULES.md` chỉ cách sửa nguồn.

**E9 · Trang chào sau khi cài**
- Mục tiêu: người mới tra thử được một từ trong 30 giây.
- Được đụng: `extension/welcome.html`, `welcome.js`, `welcome.css` (mới, dùng `extension/ui/`), `extension/background.js` (chỉ nhánh `reason === 'install'`), `_locales`.
- Nội dung: đoạn văn mẫu để bấm đúp → thẻ tra hiện → lưu → chọn tiếng mẹ đẻ → chỉ cách ghim add-on và phím Alt+L → nút "Mở Lexkite".
- Cấm: xin quyền mới; mở app trước khi xong bước tra thử; quảng cáo.
- Cổng: `ext-e2e`, `cws-check`, `chrome-fit`.
- Xong khi: sự kiện `welcome_lookup` có trong E0; test e2e đi hết 4 bước ở 15 ngôn ngữ.
- Ảnh: 4 bước, sáng/tối, 1280.

### Đợt 2 – tới 10/01 (ba bề mặt chính)

**E3 · Thẻ tra v2 (một chạm)**
- Mục tiêu: mở ra chỉ có: từ, IPA, 1 nút nghe (giọng theo cài đặt), nghĩa tiếng mẹ đẻ, 1 ví dụ, nút Lưu (màu chính, đổi thành "Đã lưu ✓"), "Thêm". Ngữ cảnh, collocation, Usage, giọng thứ hai nằm sau "Thêm". Từ lạ: hiện "Chưa có mục từ" + nút dịch, không để khung xương treo.
- Được đụng: `extension/src/content/panel.js`, `audio.js`, `_locales`.
- Cấm: `sentence.js`, `marks.js`; chặn phím của trang ngoài Esc/P đã có; đổi cách chèn (5b).
- Cổng: `ext-selection`, `ext-e2e`, `ext-dict-i18n`, ui-audit ext (luật `touch`, `panel`).
- Xong khi: ≤4 nút lúc mở; cao lần đầu ≤280 px; nội dung ≤150 ms p50 với từ trong gói (đo bằng E0).
- Ảnh: 6 ô panel (word, word2, unknown, long, edge) sáng/tối, 1280 và 390.

**E4 · Thẻ dịch câu v2** — sau E3
- Mục tiêu: bản dịch là dòng đầu; "Cấu trúc trong câu", "Tra từng từ", "Giải thích sâu" gập lại, mỗi khối mở bằng 1 chạm.
- Được đụng: `extension/src/content/sentence.js`, `_locales`.
- Cổng: như E3; luật `panel` (bảng không ẩn sau thao tác).
- Xong khi: ảnh duyệt; cao lần đầu ≤320 px.

**E5 · Popup v2 (một việc)**
- Mục tiêu: popup = hôm nay. Trên: số thẻ đến hạn + nút Ôn. Giữa: ô tra. Dưới: 3 từ vừa lưu. Đồng bộ thành một chấm trạng thái ở góc, bấm mới mở. Cài đặt chuyển sang trang tuỳ chọn riêng.
- Được đụng: `extension/popup.{html,js,css}`, `extension/options.{html,js,css}` (mới), `extension/manifest.json` (chỉ thêm `options_ui`), `_locales`.
- Cấm: bỏ công tắc nào (chuyển nguyên sang trang tuỳ chọn); `background.js`.
- Cổng: `ext-popup`, `chrome-fit`, `ext-e2e`; luật `popup-h` nâng từ thấp lên trung trong `ui-audit-shots`.
- Xong khi: cao ≤600 px ở 15 ngôn ngữ; nội dung ≤150 ms; 0 emoji.
- Ảnh: popup trống và có dữ liệu ở en, vi, de, ru, ja, ar; trang tuỳ chọn.

**E6 · Tab mới v2**
- Mục tiêu: một từ mỗi lần mở, đọc được từ xa: thẻ rộng ≥640 px trên màn ≥1280, chữ ví dụ ≥18 px, nền và nhân vật theo Lexkite Kit (bỏ gradient xanh→cam), hai nút "Đã biết" / "Học từ này", ô tìm web giữ nguyên, nút tắt thẻ giữ nguyên.
- Được đụng: `extension/newtab.{html,js,css}`, `extension/nt-quiz.js`, `_locales`.
- Cấm: đổi công cụ tìm kiếm mặc định của người dùng; ảnh nền tải từ mạng; quảng cáo.
- Cổng: `ext-newtab-quiz`, `chrome-fit`, ui-audit ext (luật `tap`).
- Xong khi: ảnh duyệt; vẽ xong ≤200 ms; liên kết chân trang ≥24 px.
- Ảnh: newtab trống/có dữ liệu/đố, 1440 và 390, sáng/tối.

### Đợt 3 – tới 31/01 (vòng lặp và cửa hàng)

**E7 · Side panel (spec trước, cần chủ duyệt quyền mới)**
- Mục tiêu: bảng cạnh trang gồm ba tab: "Trang này" (từ đã tra ở tab hiện tại), "Đã lưu", "Ôn 5 thẻ". Mở bằng nút trên thẻ tra hoặc phím tắt.
- Spec [addon-sidepanel](../specs/addon-sidepanel.md) (O, quyền `sidePanel` chủ đã duyệt 06/12): lý do quyền `sidePanel`, dữ liệu dùng (không gửi nội dung trang), trạng thái rỗng.
- Được đụng: `extension/sidepanel.{html,js,css}` (mới), `extension/manifest.json`, `store/chrome/permissions.lock.json`, `store/chrome/PRIVACY-PRACTICES.md`, `extension/background.js` (chỉ đăng ký mở panel), `_locales`.
- Cấm: tự mở panel khi người dùng chưa bấm; đọc nội dung trang ngoài từ đã tra.
- Cổng: `cws-check`, `ext-e2e`, `chrome-fit`, `ext-sync`.
- Xong khi: ôn 5 thẻ xong mà không rời trang; `sidepanel_review_done` có trong E0.
- Ảnh: 3 tab, rỗng và có dữ liệu, sáng/tối.

**E8 · Ôn ngay trên trang** — sau E4
- Mục tiêu: rê lên từ đã lưu (`vb-mark`) hiện thẻ nhỏ có nghĩa + "gặp lần thứ N"; sau khi tra ≥3 từ trong một tab, hiện một lời mời nhỏ "Ôn 3 từ vừa tra" (≤1 lần/trang, tắt được, theo giờ yên lặng).
- Được đụng: `extension/src/content/marks.js`, `_locales`.
- Cấm: hiện gì khi người dùng chưa tra từ nào trong tab đó; đè nội dung trang; âm thanh tự phát.
- Cổng: `ext-selection`, `ext-e2e`, `cws-check`.
- Xong khi: `inpage_review_start` có trong E0; ảnh duyệt.

**E10 · Nhắc học có nội dung** — sau E7
- Mục tiêu: thông báo ghi đúng số thẻ và 1–2 từ đến hạn; bấm mở side panel tab "Ôn" (hoặc popup nếu chưa có quyền). Tối đa 1/ngày, giờ yên lặng, tắt ở trang tuỳ chọn.
- Được đụng: `extension/background.js` (khối `daily-reminder`, `golden`), `_locales`.
- Cổng: `ext-e2e`, test nhắc học hiện có.
- Xong khi: tỉ lệ bấm thông báo có trong E0.

**E11 · Cửa hàng**
- Mục tiêu: 5 ảnh 1280×800 chụp từ giao diện v2 (thẻ tra, dịch câu, tab mới, side panel, popup), 2 ảnh quảng bá, video 30 giây; mô tả 15 ngôn ngữ mở đầu bằng "bấm đúp một từ".
- Được đụng: `store/chrome/**`, `store/edge/**`, `scripts/cws-media.mjs`, `scripts/store-shots.mjs`.
- Cấm: "best/#1/official", số người dùng, tên đối thủ, ảnh dựng không phải giao diện thật (CWS-RULES 9).
- Mô hình: S chụp + viết en/vi; H điền 13 ngôn ngữ còn lại qua đường dịch chuẩn.
- Cổng: `listing-check`, `cws-check`.
- Xong khi: chủ tải lên dashboard; chủ gửi số cài, số gỡ, điểm, số đánh giá mỗi thứ Hai vào GROWTH-1M §7.

**E12 · Nối về app (thay U8)** — sau E6
- Mục tiêu: sau khi lưu từ thứ 5 trong ngày, tab mới và popup mời "Ôn 5 từ vừa lưu" mở thẳng phiên ôn của app với đúng các từ đó; app nhận biết đã cài add-on (`data-lexkite-ext`) để không mời cài lại.
- Được đụng: `extension/newtab.js`, `extension/popup.js`, `extension/src/content/bridge.js`.
- Cấm: `web/js/**` (thiếu deep link thì ghi yêu cầu cho chủ vùng BÀI HỌC); cầu nối tới tên miền không sở hữu (CWS-RULES 6).
- Cổng: `ext-sync`, `ext-e2e`.
- Xong khi: `ext_review_start` có trong `funnel-digest`.

## 5. Bản đồ vùng tệp và thứ tự

Không brief nào ở đây đụng `web/js/**`, nên không chồng với U1–U7, M1–M9. ≤2 PR mở mỗi vùng; cùng vùng chạy tuần tự.

| Vùng | Tệp | Thứ tự |
|---|---|---|
| EXT-TRANG | `extension/content.js` → `extension/src/content/**`, `boot.js`, `writecheck.js` | #3434 → #3439 → E2 → E3 → E4 → E8 |
| EXT-POPUP | `extension/popup.*`, `options.*` | #3439 → E5 → E12 (phần popup) |
| EXT-TAB MỚI | `extension/newtab.*`, `nt-quiz.js` | #3439 → E6 → E12 (phần tab mới) |
| EXT-NỀN | `extension/background.js`, `manifest.json`, `store/chrome/permissions.lock.json` | E0 → E9 → E7 → E10 |
| EXT-UI GỐC | `extension/ui/**`, `scripts/build-extension.sh`, `token-drift`, `brand-check` | E1 → E2 (chỉ phần ghép tệp trong `build-extension.sh`) |
| EXT-BẢNG CẠNH | `extension/sidepanel.*` | E7 |
| CỬA HÀNG | `store/**`, `scripts/cws-media.mjs`, `scripts/store-shots.mjs` | E11 |
| Tệp nóng | `extension/_locales/**`, `extension/manifest.json` | chỉ thêm ở cuối; gộp main trước khi xin merge |

Phụ thuộc: E3–E6, E9 cần E1 (token, font, biểu tượng) · E3, E4, E8 cần E2 · E10 cần E7 · E11 cần E3, E5, E6, E7 đã merge · E12 cần E6 và deep link ôn của app · các chỉ số ở §3 cần E0.

Song song an toàn sau khi #3434/#3439 merge: E0 · E1 (spec) · E2. Sau E1 + E2: E3 · E5 · E6 cùng lúc (ba vùng khác nhau).

## 6. Rủi ro

1. **Làm đẹp mà không có đích.** Nếu bỏ qua E1 (màn Stitch được duyệt + cổng token), E3–E6 sẽ lại là sửa theo cảm tính và chủ lại không hài lòng.
2. **E2 hỏng thẻ tra.** Tách tệp 117 KB dễ sai thứ tự; chỉ merge khi ảnh ui-audit ext trước/sau giống hệt và `ext-e2e` xanh 15 ngôn ngữ.
3. **Quyền mới bị cửa hàng soi.** `sidePanel` (E7) kéo dài thời gian duyệt; phát hành E7 thành bản riêng, sau bản chứa E3–E6.
4. **Gói phình.** Font đóng gói + biểu tượng: giữ tăng ≤150 KB; chỉ nhúng tập con Latin + IPA, các chữ viết khác dùng font hệ thống.
5. **Không có số nền.** Trước E0 không biết add-on có bao nhiêu người dùng; mục tiêu tỉ lệ ở §3 là giả định, chỉnh lại sau tuần đo đầu tiên.
