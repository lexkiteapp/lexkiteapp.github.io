# Giải toả ngân sách byte người học (07/12/2026)

> TL;DR: `totalJs` 7.441.000 B còn ~100 B trống, mọi PR thêm JS sẽ đỏ. Không nới trần. Chuyển **dữ liệu thuần đã tải lười** từ `web/js/` sang `web/cpack/` (đúng luật có sẵn ở COORDINATION.md "Gói nội dung lớn") qua 4 PR tuần tự BY1–BY4, mỗi PR hạ trần cùng lúc. Sau BY1 mọi PR JS đang chờ chỉ cần rebase. Tổng: trần giảm ≥ 1,2 MB, luôn còn ~150 KB trống.

## 1. Số đo (main `dc8c3a689d`)

Thước (`scripts/lib/js-budget.mjs learnerBytes`): `web/js/**.js` trừ admin và nguồn dựng en, trừ Σ gói ngôn ngữ, cộng gói lớn nhất (hi 592 KB). `web/cpack` không tính vào `totalJs`; nó có trần riêng theo mốc bot (`cpack-floor.json` + 400 KB).

| Vùng trong nền (7,10 MB) | Byte | Tệp | Loại | Chuyển được |
|---|--:|--:|---|---|
| gốc `web/js/*.js` | 3.318.186 | 167 | mã màn + dữ liệu lẫn | từng tệp dữ liệu (BY3) |
| `i18n/en*` | 799.407 | 77 | chuỗi en | thuộc BE1–5, không làm ở đây |
| `readtest/` | 561.787 | 21 | đề đọc + giải thích | **BY1** |
| `st/` | 539.159 | 52 | khuôn Stitch | **BY4** (phần ngoài khung) |
| `usage/` | 322.977 | 7 | dữ liệu cách dùng | **BY2** |
| `listen/` | 288.608 | 9 | đề nghe (nguồn audio corpus) | để sau (kéo theo `audio.yml`) |
| `call/` | 283.139 | 15 | `cues.js` do CI sinh | để sau |
| `lib/` + `grammar/drills-*` + `write/` | ~390.000 | 9 | dữ liệu | **BY3** |

Ràng buộc của cổng `size-budget`: trần cách thực tế ≥ 200 KB là ĐỎ (trần chỉ đi xuống) → mỗi PR phải đặt `totalJs` = số đo mới + 150.000 trong cùng PR. PR thêm > 400 KB vào `web/cpack` phải kèm `scripts/test/cpack-notes/<nhánh>.md` (`cpack-extra: <byte>`).

## 2. Bốn brief (Sonnet, tuần tự, một người viết `budget.json` + `bundles.js`)

Chung cho cả bốn: chỉ **di chuyển tệp + sửa đường dẫn**, không đổi nội dung, không đổi hành vi. Việc phải làm: `git mv` sang `web/cpack/<thư mục>/`; sửa `web/js/bundles.js` (`js/…` → `cpack/…`); sửa mọi nơi đọc đường dẫn cũ (`git grep` trong `scripts/`, `.github/`, `web/`, `extension/`, `sw.js`); chạy script đồng bộ bản add-on; hạ `totalJs`. Cấm: sửa `cpack-floor.json`, `shellGz`, `routeGz`, `fileGz`, danh sách SHELL, nới bất kỳ ngưỡng nào, thêm workflow. Cổng phải xanh: `size-budget`, `js-budget`, `big-data`, `shell-lazy`, `build-cpack` (không gói mồ côi), `cpack-pr-clean`, test offline/SW, e2e của màn liên quan. Ảnh: không cần (không đổi UI); thay bằng bảng byte trước/sau trong mô tả PR và một lượt mở màn ngoại tuyến sau khi đã tải.

| Mã | Chuyển | Byte rời `web/js` | `totalJs` mới (ước) | Ghi chú |
|---|---|--:|--:|---|
| **BY1** | `readtest/*` (gói `mock`) → `cpack/readtest/` | ~562 KB | ≈ 7.029.000 | làm NGAY; cần `cpack-notes` (vượt 400 KB); 4 script + 1 tệp web tham chiếu |
| **BY2** | `usage/*` → `cpack/usage/` | ~323 KB | ≈ 6.706.000 | 12 script + 4 tệp web tham chiếu – rà kỹ cổng nội dung đọc `web/js/usage` |
| **BY3** | `lib/topics-more.js`, `lib/office.js`, `lib/paraphrase-data.js`, `grammar/drills-a.js`, `grammar/drills-b.js`, `write/task1-more2.js`, `write/gt-letters.js` | ~390 KB | ≈ 6.316.000 | `cpack/lib`, `cpack/grammar` đã có sẵn; `write/` 7 script tham chiếu |
| **BY4** | khuôn `st/**` không thuộc khung/`ux1` → `cpack/st2` qua tập `CPK` của `scripts/stitch-v2-convert.mjs` | đo trong PR (đích ≥ 200 KB) | – | làm trước ST1; từ đây khuôn Stitch mới mặc định ra `cpack/st2` |

Xong khi: sau BY3 `totalJs` ≤ 6.320.000 (giảm ≥ 1.120.000 B); sau BY4 giảm thêm ≥ 200.000 B; mỗi lúc trống 100–190 KB.

## 3. Chặn tái diễn (BY5, Sonnet, sau BY3)

Hạ `maxKB` của `scripts/test/big-data.mjs` từ 150 xuống 40 cho tệp MỚI trong `web/js` (danh sách cho phép chỉ được giảm, nạp các tệp hiện > 40 KB) → dữ liệu mới buộc vào `web/cpack` ngay từ đầu. Đây là siết cổng, không nới.

## 4. Thứ tự và va chạm

BY1 → BY2 → BY3 → BY5; BY4 chạy sau BY1, trước ST1. Trong lúc BY1 mở, không PR nào khác sửa `scripts/test/budget.json`; PR JS đang chờ rebase sau khi BY1 merge. BA0–6 (tách `app.js`) và BE1–5 (`en.js`) giảm khung gz, không giảm `totalJs` đáng kể – không thay được việc này. Gói ngôn ngữ lớn nhất (hi 592 KB) là đòn bẩy kế tiếp nếu còn thiếu: mỗi KB cắt ở gói lớn nhất là một KB trần.

Chưa kiểm: danh sách đầy đủ script đọc đường dẫn cũ (mới đếm số tệp), và tệp nào của `st/` thuộc khung – phiên con xác định trong PR.
