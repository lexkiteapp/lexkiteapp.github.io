# Spec W5: Luyện theo định dạng JLPT N5→N1 (tl `ja`)

> TL;DR: dùng ĐÚNG engine `exam-es-lib.mjs` (bảng `EXT`) + khung `exam-ui.js` đã chạy cho es/fr; thêm dòng `ja` + 4 phần JLPT. Câu người viết từ Tatoeba `jpn` (CC BY 2.0 FR, ghi công); bẫy/chấm bằng máy. Nhãn "Luyện theo định dạng JLPT", không logo, không "đề thật", không liên kết Japan Foundation/JEES. Cần duyệt trước khi code (CLAUDE.md #8). Nối `japanese-course.md` §4 W5, mẫu `spanish-exam-w5.md`.

## 1. Định dạng (chỉ mô tả; số chưa xác minh = `null`, cấm đoán số)
4 phần như bài thi công khai: 文字・語彙 (chữ–từ vựng), 文法 (ngữ pháp), 読解 (đọc), 聴解 (nghe); N5–N4 gộp 言語知識 (chữ–từ–ngữ pháp) + 読解 thành một khối, N3–N1 tách ba khối. Điểm theo từng khối + tổng, "đạt/chưa" CHỈ khi ngưỡng đã xác minh từ trang chính thức; ngưỡng chưa xác minh = chỉ báo % ("ước lượng luyện tập"). Spec máy đọc: `content/exams/ja/spec.json` (`jlpt.N5…N1`, mỗi khối `min/tareas/items` = `null` tới khi đối chiếu).

## 2. Nguồn nội dung
- Câu tiếng Nhật: Tatoeba `jpn` (CC BY 2.0 FR) lọc bằng máy: lint `TL_RULES.ja`, 8–60 ký tự, không URL/tên riêng/từ cấm; xếp cấp N5→N1 theo `jlpt` của kho từ `reviewed` (3.649 mục) + tỉ lệ kanji; lưu `content/exams/ja/src/tatoeba-N<k>.json` kèm id + tác giả; `CREDITS.md` sinh bằng máy.
- Không AI sinh câu. Đoạn đọc dài (N2–N1): ghép câu cùng tác giả/chủ đề hoặc văn bản miền công cộng (Aozora Bunko, tác giả mất > 70 năm), soát tay mẫu ≥ 5 %.
- Consigna viết/nói + rubric tự viết tay (không chép tiêu chí JLPT).

## 3. Phần luyện & chấm (máy, tức thì)
| Khối | Dạng | Chấm |
|---|---|---|
| 文字・語彙 | cách đọc kanji (chọn kana), viết kanji từ kana, từ cùng nghĩa, cách dùng từ | khớp đáp án; bẫy = kana/kanji cùng cấp, không trùng đáp án |
| 文法 | điền trợ từ/dạng chia (cloze 4 lựa chọn), sắp xếp câu (★) | bẫy chia động từ lấy từ `conj-ja.mjs` (dạng sai chắc chắn), trợ từ cùng nhóm |
| 読解 | đoạn ngắn/giữa/dài + MCQ, tìm thông tin | khớp đáp án + căn cứ (câu trích nằm trong bài) |
| 聴解 | câu/đoạn đọc bằng Kokoro `jf_alpha`/`jm_kumo` (Ama/Carlos); chọn đáp án, chép chính tả kana | `QE.gradeGap` chuẩn hoá NFKC + katakana→hiragana |
Viết/nói (N3–N1, tùy chọn): rubric đếm ký tự/liên kết/thể lịch sự + regex, chạy trên máy; chấm AI chỉ tùy chọn qua ai-pool.

## 4. Kiến trúc & ngân sách
- Không route mới: mode của `#/practice/<tl>x` + `web/cpack/es-app/exam-ui.js` dùng chung; dữ liệu `web/packs/tl/ja/x-N<k>-<khối>.js` (ngoài cpack, lười theo cấp × khối), nhãn 15 ngôn ngữ `x-ui-<ngôn ngữ>.js` (dịch đủ 15, giữ `{n}`).
- ≥ 2 đề/cấp N5–N1 (10 đề); chia 2 đợt PR: N5–N3 (đợt 1), N2–N1 (đợt 2). Mục tiêu ≤ 300 KB tổng, đo `size-budget` trước khi đẩy; chỉ tải khi vào đúng cấp/khối.
- Audio: câu nghe vào `corpus-tl.mjs`, dispatch audio.yml trên main sau khi gộp.

## 5. Cổng QC (CI, không nới)
`exam-es-check.mjs --tl ja`: lint ja mọi câu; nguồn có id + tác giả; mỗi câu hỏi có đáp án + căn cứ; bẫy ≠ đáp án và sai chắc chắn; 15 ngôn ngữ nhãn đủ `{n}`; spec JLPT khớp §1 (chưa xác minh = `null`); credits có mặt. Test jsdom `ja-exam.mjs` (làm 1 khối → chấm → kết quả). Không hồi quy en/es/fr (`target-lang`, `fr-exam`, `es-exam`).

## 6. Rủi ro
Tatoeba `jpn` có câu thô/phương ngữ → lint + xếp cấp + soát mẫu; tách từ ja không có khoảng trắng → dùng fugashi trên CI để chọn từ khuyết (không cần trên máy người học: gói đã sinh sẵn); trần cpack → dữ liệu ra `web/packs/tl/ja`; nhãn hiệu chỉ mô tả.

## 7. Cần duyệt
1. Nguồn câu Tatoeba `jpn` + Aozora; 2. chia 2 đợt PR; 3. chấm Viết/Nói trên máy là mặc định.
