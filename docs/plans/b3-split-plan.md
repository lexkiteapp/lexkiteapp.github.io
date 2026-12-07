# B3 – Kế hoạch tách app.js / sync.js / en.js (06/12/2026)

> TL;DR: Ba tệp có ba mức rủi ro khác nhau nên tách theo thứ tự en.js → app.js → sync.js. en.js là tệp sinh, đã có công cụ chuyển khoá (`shell-size.mjs --move`): làm trước, lợi nhất cho người dùng không phải tiếng Việt. app.js (195 KB, trong khung) tách từng route theo đúng khuôn `dictp` đã có; trở ngại chính là 82 tệp test đọc thẳng mã nguồn `web/js/app.js`, phải xử lý trước (PR 0). sync.js đã ở ngoài khung, lợi ít, rủi ro dữ liệu cao: làm cuối, chỉ tách phần giao diện. Mỗi PR là một lần chuyển nguyên văn, tự hoàn tác được, và hạ trần `shellGz` ngay để giữ phần đã giành.

## 1. Số đo trên main (ded894f, 06/12)

| Tệp | Byte thô | Nằm ở đâu | Ai nạp |
|---|---|---|---|
| `web/js/app.js` | 194.673 (1.668 dòng) | khung (`web/app/index.html`, `defer`) | mọi lượt mở |
| `web/js/sync.js` | 55.466 | gói lười `sync` (`bundles.js`) | sau lần vẽ đầu (đã đăng nhập) hoặc lúc rảnh (khách) |
| `web/js/i18n/en.js` | 123.031 | khung, sinh bởi `scripts/build-i18n.sh` từ 11 nhóm `i18n/en/*.js` | mọi ngôn ngữ giao diện trừ vi, cộng thêm `<lang>.js` (hi 124 KB, th 123 KB, ru 102 KB) |

Trần khung: `budget.json shellGz` = 345.088 (gzip chuẩn, `size-budget.mjs`, trong `npm test`).

Phần lớn nhất của app.js theo mục: nạp module + router + tiện ích 75 KB (gồm bảng `BUNDLES`/`ROUTE_*` ~15 KB, `App.nativeFill` 9,7 KB), khởi động 20 KB, Hôm nay 16 KB, Sổ từ 12 KB, Thư viện 11 KB, Dữ liệu 10 KB, Chào mừng 8 KB.

Nhóm của en.js: shell 22,7 · study 18,5 · topics 17,2 · hubs 16,6 · core 13,7 · writecheck 13,2 · xcore 8,0 · ext 6,0 · writing 5,1 · roleplay 0,8 · streak 0,6 (KB).

Ràng buộc đo được:
- 82 tệp trong `scripts/test/` và 21 script khác nhắc `web/js/app.js`; ít nhất 37 tệp `readFileSync` mã nguồn rồi so regex. Chuyển mã sang tệp khác làm các test này đỏ, hoặc tệ hơn là xanh rỗng.
- sync.js: 13 test + 6 script; en.js: 8 test + 10 script.
- `loadScript` nuốt lỗi mạng (ghi chú tại `App.reneed`): gói lười "xong" không có nghĩa là mã đã có.
- Add-on và app native dùng bản sao (`extension/app/**`, `build-extension.sh`, `EXT_NO`); tệp sinh có `--check` là nguồn đỏ lặp lại (xem [root-causes](root-causes.md) R2).

## 2. Nguyên tắc cho mọi PR của B3

1. **Chuyển nguyên văn.** Một PR chỉ di chuyển mã, không sửa logic, không đổi tên. Mô tả PR ghi tỉ lệ dòng thêm trùng nguyên văn với dòng xoá (PR 0 thêm `scripts/dev/moved-lines.mjs`; ngưỡng ≥ 97 %).
2. **Một mục, một PR, một tệp đích.** Không gộp hai mục; không chạm vùng tệp của PR đang mở khác (app.js thuộc vùng KHUNG, xếp sau U3).
3. **Stub không đệ quy.** Route chuyển ra ngoài để lại stub: `App.need(gói)` → nếu hàm thật chưa có thì vẽ thẻ lỗi có nút thử lại (`App.reneed`), không gọi lại chính nó. Kiểm `App.routeStale(tok)` trước khi vẽ.
4. **Ngoại tuyến.** Tệp mới có trong danh sách precache của `web/sw.js` hoặc trong gói mà SW đã lưu; test: mở route khi ngoại tuyến sau một lần ghé trang.
5. **Hạ trần ngay.** Cùng PR: `budget.json shellGz` = số đo mới + 1 %. Trần chỉ đi xuống.
6. **Tệp sinh.** Chạy đủ generator có `--check` (i18n, add-on, native, codemap) trong cùng PR.
7. **Hoàn tác.** Mỗi PR revert độc lập được; PR sau chỉ mở khi PR trước đã live và `ops/smoke` xanh. Không PR nào phụ thuộc PR chưa merge.
8. **Không đổi hành vi nhìn thấy.** Không cần duyệt ảnh; `stitch-diff` và `visual-qa` phải không đổi.

## 3. Thứ tự

### Giai đoạn E – en.js (bắt đầu được ngay, không chạm KHUNG)

Cơ chế đã có: danh sách `LAZY` trong `build-i18n.sh`, gói `i18nx`/`i18nl`, `split-i18n.mjs` áp cùng cách chia cho 13 ngôn ngữ còn lại, `shell-size.mjs --keys|--move`.

| PR | Việc | Ước tính giảm en.js | Rủi ro |
|---|---|---|---|
| E1 | Chạy `shell-size.mjs --keys`; chuyển mọi khoá "chỉ module lười dùng" sang `lazyui` bằng `--move`. Thêm cổng vào `scripts/test/i18n-missing.mjs`: mọi chuỗi `t('…')` viết thẳng trong script của khung phải có trong nhóm khung | theo báo cáo `--keys` | thấp |
| E2 | Nhóm `writecheck` (13,2 KB) ra khỏi khung: nạp cùng module soát lỗi viết; bản add-on vẫn đóng gói | −13 KB | thấp |
| E3 | Nhóm `ext` (6,0 KB): chỉ đóng vào bản add-on nếu web không dùng (xác nhận bằng cổng E1) | −6 KB | thấp |
| E4 | Nhóm `topics` (17,2 KB): tách `topics-core` (tên bài mà Hôm nay/lộ trình hiện) ở lại, phần còn lại nạp cùng Thư viện | −10 đến −14 KB | trung bình: tên chủ đề hiện ở nhiều nơi |
| E5 | Nhóm `writing` (5,1 KB) nạp cùng gói viết | −5 KB | thấp |

Lỗi điển hình: khoá bị chuyển nhưng khung vẫn dùng → người dùng thấy chuỗi nguồn tiếng Việt, không có lỗi nào được ghi. Cổng E1 chặn đúng lỗi này; không làm E2–E5 trước khi cổng có trên main.

Đích: en.js ≤ 85 KB; mỗi `<lang>.js` giảm cùng tỉ lệ (không cần PR riêng, `i18n-pack.mjs` sinh lại).

Ngoài phạm vi B3, ghi lại để quyết sau: người dùng 13 ngôn ngữ đang nạp cả en.js lẫn `<lang>.js`. Bỏ en.js khi gói ngôn ngữ đủ 100 % khoá khung tiết kiệm thêm ~120 KB thô mỗi người, nhưng en.js còn giữ vai trò dự phòng và thống nhất thuật ngữ. Cần spec riêng + cờ.

### Giai đoạn A – app.js (sau U3)

| PR | Việc | Giảm app.js | Rủi ro |
|---|---|---|---|
| A0 | Không đổi runtime. `scripts/test/lib/app-src.mjs`: `appSrc()` trả mã ghép của app.js và các tệp tách từ nó (danh sách trong `scripts/test/lib/app-parts.json`). Đổi mọi test đang `readFileSync('web/js/app.js')` sang `appSrc()`. Thêm `scripts/dev/moved-lines.mjs` | 0 | thấp, cơ học (Haiku) |
| A1 | Sổ từ `#/deck` (L1230–1347) → `js/deck-page.js`, gói `deckp`, theo khuôn `dict-page.js` | −12 KB | thấp |
| A2 | Thư viện `#/library`, `#/topic` (L1032–1153) → `js/library-page.js`, gói `libp` | −11 KB | trung bình: `routes.topic` có nhánh `topicx` |
| A3 | Chào mừng & thiết lập (L1366–1453) → `js/welcome-page.js` | −8 KB | trung bình: đường của người mới, phải có e2e onboarding |
| A4 | Cài app PWA + trạng thái mạng (L1472–1513) và Tìm kiếm toàn cục (L846–888) → nạp lúc rảnh / lần chạm đầu | −7 KB | thấp |
| A5 | `App.nativeFill` + `nativeGloss` (L767–800) → gói nạp cùng `study`/thẻ từ; người dùng vi/en không bao giờ cần | −10 KB | trung bình: gọi từ nhiều module, cần stub trả về an toàn khi chưa nạp |
| A6 | Bảng `ROUTE_*`, `BCSS`, alias (dữ liệu thuần) → `js/bundles.js` (đã ở ngoài khung, nạp lười lần đầu cần) | −8 đến −12 KB | trung bình: thứ tự nạp lúc khởi động |

Không tách trong B3: khởi động (`boot`), router, `App.need`, Hôm nay. Hôm nay bản cũ chỉ tách sau khi `ux1` là mặc định không cầu dao; ghi thành việc theo sau.

Đích: app.js ≤ 140 KB sau A1–A5; `shellGz` hạ tương ứng (số gzip đo ở từng PR, không ước lượng trước).

Mỗi PR A1–A6 phải có: test mở route qua stub (đã nạp / chưa nạp / nạp hỏng → thẻ thử lại), test ngoại tuyến, `frame-consistency` xanh, `lesson-perf` và `mobile-qa` không tệ hơn ngân sách, bản add-on mở đúng route.

### Giai đoạn S – sync.js (cuối cùng)

sync.js không nằm trong khung; tách chỉ giảm JS phân tích sau lần vẽ đầu. Dữ liệu người dùng đi qua đây, nên chỉ tách phần không chạm dữ liệu.

| PR | Việc | Giảm | Rủi ro |
|---|---|---|---|
| S1 | Giao diện trong Cài đặt (L618–660) + khối `GSVG`/`nudgeLogin` (L528–617) → `js/sync-ui.js`, nạp khi mở Cài đặt hoặc bảng tài khoản | ~12 KB | thấp |
| S2 | Cầu nối add-on (L156–231) → `js/sync-ext.js`, nạp khi phát hiện add-on | ~5 KB | trung bình: phải qua `ext-sync` |

Giữ nguyên trong sync.js: gộp dữ liệu, nén, đẩy/kéo, Drive. Không tách hàm gộp khỏi hàm đẩy: hai nửa lệch phiên bản trong bộ đệm là lỗi mất dữ liệu.

Cổng bắt buộc: `ext-sync`, toàn bộ test gộp dữ liệu, một lượt đồng bộ hai thiết bị trên bản preview trước khi merge.

## 4. Bảng rủi ro chung

| Rủi ro | Dấu hiệu | Chặn bằng |
|---|---|---|
| Test regex xanh rỗng sau khi mã chuyển đi | test không còn khớp gì | A0 (`appSrc()`); mỗi test regex phải khẳng định "có ít nhất một khớp" |
| Lệch phiên bản giữa app.js cũ trong bộ đệm và tệp mới | route trắng sau deploy | stub có thẻ thử lại; tên tệp có băm theo `bundles.js`; `heal.js` |
| Chuỗi tiếng Việt lộ ra ở giao diện khác | không có lỗi ghi lại | cổng E1 |
| Khung phình lại | `shellGz` tăng | hạ trần ở mỗi PR |
| Tệp sinh lệch | `--check` đỏ trên main | generator trong cùng PR (nguyên tắc 6) |
| Add-on thiếu tệp mới | route trắng trong add-on | `build-extension.sh` + `ext-e2e` mở route |

## 5. Giao việc

- Sonnet: E1–E5, A1–A6, S1–S2 (mỗi mục một brief = một dòng bảng + §2).
- Haiku: A0 (đổi đường đọc trong test, cơ học).
- Coordinator: xếp A* sau U3; không cho hai PR A* mở cùng lúc; kiểm tỉ lệ `moved-lines` và số `shellGz` mới trong mô tả PR.

Xong B3 khi: en.js ≤ 85 KB, app.js ≤ 140 KB, `shellGz` đã hạ theo số đo, không test nào còn đọc thẳng `web/js/app.js`, không sự cố route trắng trong 7 ngày sau PR cuối.
