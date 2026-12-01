# Spec: TOEIC "học cách làm trước, luyện sau" (bài giảng Part 1–7 + ngữ pháp trọng tâm + nghe chép)

> TL;DR: Mỗi Part TOEIC có 1 bài giảng ngắn "cách làm" đặt trước bài luyện; ngữ pháp TOEIC trọng tâm có bài + bài tập giải thích từng phương án; Part 2–4 có bài nghe chép chỉnh được tốc độ. Tự biên soạn 100%, tái dùng engine có sẵn, lô nhỏ mỗi PR.

Trạng thái: CHỜ CHỦ DUYỆT (giao ngày 1/12 qua coordinator). Chủ: exam-bank. Liên quan: `web/js/qtips.js` (mẹo theo dạng), `web/js/courses.js` (`toeic-core`, `itemDict`), `web/js/grammar.js`, `web/js/listening.js`, `docs/CONTENT-RULES.md`, `docs/CONTENT-PIPELINE.md`.

## Vấn đề
TOEIC hiện vào thẳng đề luyện; mẹo mỗi Part chỉ 1–2 câu trong `qtips.js`. Người học chưa biết "dạng câu hỏi – bẫy – cách loại" trước khi làm; ngữ pháp Part 5/6 có 12 chủ điểm nhưng chưa phủ đủ; nghe chép (`#/dictation/<id>`) mới gắn với bài nghe IELTS/đề sẵn, chưa có bộ câu TOEIC Part 2–4 với tốc độ chỉnh.

## Phạm vi (3 phần độc lập, mỗi phần nhiều PR nhỏ)
1. **Bài giảng "Cách làm" Part 1–7** (dữ liệu `web/cpack/toeic/howto.js`, lazy, 1 bộ/Part): mỗi Part ≥ 4 mục: dạng câu hỏi (chip trùng nhãn dạng của `qtips`), bẫy thường gặp, mẹo nhớ, ví dụ sai→đúng + vì sao, 2–3 câu mẫu tự soạn có lời giải vi + en. Hiển thị: thẻ "📖 Cách làm" đầu trang luyện Part (dùng lại khung `qtips`/`courses`, **không màn mới**), mở/thu gọn, nhớ đã xem.
2. **Ngữ pháp TOEIC trọng tâm** (`web/cpack/grammar/toeic*.js`, đúng định dạng bài ngữ pháp sẵn có → engine `grammar.js` + lo-map, **không UI mới**): từ loại, thì, bị động, mệnh đề quan hệ, giới từ, liên từ, so sánh, đại từ, phân từ, điều kiện… mỗi chủ đề ≥ 12 câu trắc nghiệm, giải thích từng phương án vi + en; nối vào lộ trình `toeic-core`.
3. **Nghe chép Part 2–4** (`web/cpack/toeic/dict.js` + audio Kokoro qua `audio.yml`): câu/đoạn ngắn tự soạn, dạng điền từ và chép câu; tốc độ 0,7–1,2× dùng `settings.listenRate` + `playbackRate` có sẵn của `listening.js`; vào `itemDict` của unit TOEIC.

## Không làm (cố ý)
Không chép/nhái nội dung của bên thứ ba (chỉ tham khảo cách tổ chức); không màn mới; không đổi engine chấm; không nâng trần dung lượng.

## Ràng buộc
- `docs/CONTENT-RULES.md` §1–6: nguồn tự soạn, trắc nghiệm đúng 1 đáp án, lời giải vi + en, ≥1 ví dụ; i18n 13 ngôn ngữ còn lại do pipeline (`gen-explain`/`gen-i18n`); UI string mới qua `t()` + `en.json`.
- Ngân sách: dữ liệu ở `web/cpack` lazy qua `BUNDLES` (không đụng khung app); mỗi tệp ≤ 159 KB gz; mỗi PR kèm `scripts/test/cpack-notes/<nhánh>.md` nếu vượt trần cpack; audio-coverage 100% cho câu nghe chép (dispatch `audio.yml` trên nhánh).
- Native parity: chỉ khi đổi hợp đồng dữ liệu bài ngữ pháp (không dự kiến).
- Thứ tự theo `content:queue` (chỗ mỏng nhất trước): ngữ pháp TOEIC → bài giảng Part 5/6/7 → Part 1–4 → nghe chép.

## Chia PR (mỗi PR ≤ ~30 mục, báo số trước/sau)
(a) howto Part 5–6 + chip + thẻ hiển thị · (b) howto Part 1–4 · (c) howto Part 7 · (d–f) ngữ pháp TOEIC theo cụm chủ đề · (g–i) nghe chép Part 2 / 3 / 4.

## Xong khi
Vào Part bất kỳ thấy "Cách làm" trước bài luyện, chip khớp dạng câu; mỗi chủ điểm ngữ pháp TOEIC có bài + bài tập; Part 2–4 có nghe chép chỉnh tốc độ phát đúng giọng; mọi gate xanh (content:gate, lkf, learnability, audio-coverage), không hạ ngưỡng.
