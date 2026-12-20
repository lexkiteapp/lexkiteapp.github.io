# Báo cáo tiến độ cụ thể + bài Can-do hằng tháng có chứng nhận (spec, 20/12/2026 – ROADMAP-17-12 #14)

> TL;DR: Tiến độ tuần có đầu ra (từ đã nói, 30 ngày, Can-do tháng) + bài Can-do 10 câu mỗi tháng `#/cando` (6 đề/cấp, Can-do đạt 15 ngôn ngữ) + chứng nhận PNG dùng thẻ có sẵn khi ≥ 8/10; 3 PR, mỗi PR một kill switch.
> Đọc khi: sửa `#/stats` (khối "Tuần này"), làm `#/cando`, thẻ chia sẻ loại `cando`. Không lặp: bài đo nói/viết 4 tuần → `outcomes-3-6m.md`; khung Can-do → `content/framework/lkf.json`; thẻ chia sẻ → `web/js/share-card.js`.

## 0. Đo (main 73175e51)
| Có sẵn | Ở đâu | Thiếu |
|---|---|---|
| Khối "Tuần này của bạn" (từ mới · lượt ôn · bài luyện · ngày học, so tuần trước) | `stats-page.js` `weekSummary` | không có **đầu ra** (từ đã nói), không có 30 ngày, không nối Can-do |
| Bài đo nói + viết 4 tuần/lần, rubric CEFR, biểu đồ, nghe lại | `#/outcome` (`cpack/outcomes-app/`) | không có danh sách "điều bạn đã làm được", không có chứng nhận |
| 585 Can-do (R/L/S/W/I/M × A1–C2) | `lkf.json` (chỉ `can_do_en`) | chưa dịch, chưa có đề kiểm tra theo Can-do |
| Thẻ PNG 9:16 / 1:1, QR, chia sẻ/tải, đếm ẩn danh | `share-card.js` | chưa có loại thẻ chứng nhận |

## 1. Làm gì (3 PR nhỏ, mỗi PR một cờ, kill switch `lk.cfg.v.<cờ>` = '0', rollout 100%)
1. **PR-A báo cáo tuần** (`stats-page.js`): thêm ô "Từ đã nói" (`days[].spoken`) vào lưới tuần; dòng "30 ngày: N ngày học · M từ mới · K từ đã nói"; nếu đã có lượt Can-do tháng này → dòng "Can-do tháng này: x/10 · cấp B1" (link `#/cando`). Không thêm byte vào khung (chỉ trong trang Tiến độ, nạp lười sẵn có).
2. **PR-B bài Can-do tháng** `#/cando` (gói lười `cando`, cờ `vb.flag.cando`): 10 câu ≈ 6 phút ở cấp hiện tại (ước tính `#/outcome` gần nhất → `settings.placement` → A2). Mỗi câu gắn 1 Can-do (đọc/nghe-đọc lời thoại/tương tác chọn câu đáp/viết sắp xếp câu). Mỗi tháng (30 ngày) 1 đề **khác** (6 đề/cấp xoay vòng). Kết quả: x/10, danh sách Can-do đạt (dịch đủ 15 ngôn ngữ), lời nhận xét theo dải điểm, câu sai → sổ lỗi (`App.logMistake` sẵn có, ôn lại ở `#/mistakes`). Lưu `settings.cando[]` {at, lv, form, ok[], score} – đồng bộ sẵn có, gộp theo `at`.
3. **PR-C chứng nhận** (`share-card.js`, loại `cando`): khi ≥ 8/10 → "Chứng nhận Can-do tháng 12/2026 · B1 · 9/10" + 3 Can-do tiêu biểu; dùng bố cục/Kit/QR **sẵn có** (không ảnh mới). Ghi rõ "Lexkite – tự đánh giá, không phải chứng chỉ". Đếm `share_*_cando`. Ảnh thẻ mới (nếu cần sau) → coordinator duyệt ảnh.
Không đụng thanh trên/khung app (exam-plan-3 đang làm). Không thông báo đẩy mới (nhắc đến hạn chỉ trên `#/stats`/`#/outcome`).

## 2. Nội dung → gói Muse chữ `MUSE-CHU_cando-thang-300`
5 cấp (A1 A2 B1 B2 C1) × 6 đề × 10 câu = 300 câu tiếng Anh, mỗi câu trỏ `cando` id có thật trong `lkf.json` đúng cấp; bản dịch Can-do + hướng dẫn 15 ngôn ngữ; 5 cấp × 4 dải điểm × 2 biến thể = 40 lời nhận xét × 15 ngôn ngữ. Có `kiem-tra.py`; nạp vào `content/cando/monthly/<lv>.json` → build ra `web/cpack/cando/<lv>.js`.

## 3. Xong khi
`#/cando` chạy đủ 5 cấp × 6 đề trên CI (test jsdom `scripts/test/cando-monthly.mjs`: chọn cấp, xoay đề theo tháng, chấm, lưu/gộp, thẻ ôn, kill switch, 15 ngôn ngữ đủ khoá); Visual QA + i18n gate xanh; đo: lượt mở `#/stats` ≥ 30 % người active tuần, chứng nhận chia sẻ ≥ 2 % người hoàn thành (`/api/hit`).
