# Bài đầu 3 phút – spec-lite (W1-3, 6/12)
> TL;DR: Bài 1 của người mới ≤ 15 bước, ≤ 3 phút, 4 từ NỘI DUNG theo mục tiêu (có hình, nghĩa tiếng mẹ đẻ); từ chức năng (a/the/to/of…) học ngầm trong câu; Welcome mở bằng 1 câu thử; mục tiêu/trình độ hỏi SAU bài 1.
> Đọc khi: sửa `web/js/welcome.js`, `onboard.js`, `path-day.js` (`#/day/go`), `study.js` (`runLearn`), `lesson/engine.js`, hoặc test `welcome-journey`. Nối tiếp `docs/specs/welcome.md`.

## Hiện trạng (đo bằng `ui-audit-shots` 6/12, 390px)
- Ngày 1 = "Core words 1–19", mở đầu bằng từ chức năng a/and/be/the/to/of, hỏi bằng trắc nghiệm định nghĩa tiếng Anh.
- `study.js:684` `STAGES = mcq-vi → type-listen → type-spell` ⇒ 3 giai đoạn/từ ⇒ **48+ bước**, 9 chạm tới câu đúng đầu tiên, 55 chạm tới màn thưởng.
- Modal "Chỉnh mục tiêu và cường độ học?" (`app.js:1429 planAsk`) bật khi XP > 0 – đã đúng "sau bài đầu", nhưng bài đầu quá dài nên người bỏ trước khi tới.

## Thiết kế
1. **Bài 1 ≤ 15 bước** (cấu hình riêng cho Ngày 1–3, `pickFirstLesson()` trong `lesson/engine.js`):
   - 4 từ nội dung theo mục tiêu đã chọn (IELTS → chủ đề A2–B1 có hình; mặc định chung → đồ vật/hành động hằng ngày), nghĩa bằng ngôn ngữ giao diện.
   - Mỗi từ: giới thiệu (hình+âm+nghĩa) → 1 trắc nghiệm hình-nghĩa = 8 bước.
   - Rồi: 1 xếp câu (dùng cả 4 từ + từ chức năng ⇒ ôn ngầm) · 1 nghe-chọn · 1 nói (bỏ qua được, `off.speak`) · 1 gõ từ · màn thưởng ≈ 14–15.
2. **Từ chức năng** (a/and/be/the/to/of…) bỏ khỏi bài hỏi-định-nghĩa; xuất hiện trong câu ví dụ/xếp câu và vào hàng đợi SRS như thẻ ôn ngầm (không mất từ nào khỏi dữ liệu).
3. **Welcome**: ngay sau "Bắt đầu miễn phí" là 1 câu thử (hình + 3 đáp án, không cần tài khoản) → đúng/sai đều dẫn tiếp vào mục tiêu → trình độ (mặc định cơ bản, #3418) → `#/day/go`.
4. **Hỏi sau**: `settings.planAsk` giữ nguyên; modal chỉ bật khi bài 1 hoàn tất (XP > 0 *và* `lesson1.done`), không bao giờ trước màn thưởng đầu.
5. **Không cắt**: engine giữ nguyên 3 giai đoạn cho mọi bài khác; chỉ đổi cấu hình Ngày 1–3. Người dùng cũ (đã có thẻ/XP) không đổi lộ trình, tiến độ giữ nguyên.

## Phạm vi file
`welcome.js`, `onboard.js` (chỉ phần dẫn vào bài), `path-day.js`, `lesson/engine.js`, `study.js` (chỉ nhánh bài 1), `app.js planAsk` (điều kiện), test + i18n. **Không** đụng topbar/chrome. Shell ≤ 374 KB gz: logic mới ≤ 1.5 KB gz, chuỗi UI mới đi qua `i18n/en/*.js` + `i18n-fixed.json` (15 ngôn ngữ), tăng byte shell ≈ 0 (dùng lại chuỗi có sẵn khi được).

## Kiểm thử / Xong khi
- `scripts/world/probe.mjs`: **≤ 3 chạm** tới câu hỏi đầu (hiện 9).
- `first-lesson.txt` của `ui-audit-shots`: **≤ 15 bước** (hiện 48+), thời gian ≤ 3 phút ở tốc độ người thật.
- Test mới: `first-lesson` (số bước, 4 từ nội dung, không có a/the làm đích hỏi, `off.speak` bỏ qua được, planAsk không bật trước hoàn tất bài 1); cập nhật `welcome-flow`/`welcome-journey`.
- `journey-e2e` xanh ở 15 ngôn ngữ; UI đổi → PR draft + `frozen`, ảnh trước/sau từ CI, chờ coordinator duyệt.

## Chia PR (≤ 2 mở cùng lúc)
A. Cấu hình bài 1 (engine + study + test) → B. Welcome câu thử + planAsk (welcome/onboard/app + test + i18n).

## Rủi ro
Thiếu hình cho chủ đề A2–B1 → fallback từ có hình trong kho `vocab-images`; mục tiêu chưa chọn lúc câu thử → bộ chung. Cần owner/coordinator chốt: danh sách 4 từ mặc định cho mỗi mục tiêu (em đề xuất tự sinh từ `tracks.js`, chỉ lấy từ có hình, CEFR ≤ B1).
