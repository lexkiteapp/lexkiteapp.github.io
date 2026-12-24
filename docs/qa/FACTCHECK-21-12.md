# Kiểm chứng sự thật & độ đúng nội dung – 21/12/2026

> TL;DR: Soát ≈3.800 câu hỏi, ≈1.000 khối giải thích ngữ pháp và 166 bài đọc/passage: 24 lỗi chắc chắn đã sửa (1 khoá sai, 5 câu "Phần nào sai?" lệch phương án, 7 câu 2 đáp án đúng…), 39 mục cần kiểm ở §4; không có sai sự kiện hay nội dung nhạy cảm trong bài đọc. Vòng 2 (§7): 32/39 mục cần kiểm đã sửa; soát thêm ≈4.050 mục (vocab, nghe, Cambridge B1/B2, TOEFL) → 33 chỗ sửa ở 3 PR, vocab chỉ ghi nhận. Vòng 3 (§8): TOEIC 20 đề + Cambridge A2/B1 – 2.635 câu, 192 chỗ sửa ở 3 PR (1 khoá sai, 1 câu không có đáp án đúng). Vòng 4 (§9): IELTS Reading rt11–20 + GT, Cambridge B2/C1, TOEFL data8–11 – 2.644 câu, 200 chỗ sửa ở 3 PR. Vòng 5 (§10): nghe IELTS 11–20, Cambridge C2, TOEFL data4–6, TOEIC S&W, hội thoại – ≈3.600 mục, 72 chỗ sửa ở 5 PR. Vòng 6 (§11): các gói ngữ pháp chưa rà – ≈3.430 câu, 63 chỗ sửa ở 2 PR; 50 mục cần kiểm của §10 → 26 sửa (PR #5039), 12 giữ, 12 chờ thu lại audio.

Gốc soát: `main` @ 551f799279. Nhật ký trước: `docs/audits/grammar-2026-10.md`, `docs/audits/exams-2026-11.md`.

## 1. Phạm vi mẫu (≈ 3.800 câu hỏi · ≈ 1.000 khối giải thích · 166 bài đọc/passage)

| Nhóm | File | Bài | Câu hỏi | Khối giải thích / đoạn |
|---|---|---|---|---|
| Ngữ pháp A1 | `web/cpack/grammar/starter.js`, `starter2.js` | 15 | 423 | 157 |
| Ngữ pháp A2–B2 (học nhiều nhất) | `tenses.js`, `verbs.js`, `foundation.js`, `sentences.js` | 46 | 558 | 459 |
| Tự luận | `drills-a.js` | 23 | 230 | – |
| Ngữ pháp lô 3–4 (chưa từng soát) | `lessons-g3.js`, `lessons-g4.js` | 36 | 924 | 303 |
| C2 + TOEIC Part 5 | `mastery.js`, `toeic-mc.js`, `toeic-mc2.js` | 31 | 397 | 100 |
| Bài đọc A2–C2 | `web/cpack/readings/more.js`, `more2.js`, `more3.js` | 136 | 865 | 136 bài |
| IELTS Reading | `web/cpack/readtest/test1…test10.js` | 30 passage | 400 | 206 đoạn |
| Quét máy toàn bộ trắc nghiệm ngữ pháp | 21 file `web/cpack/grammar/*.js` | 154 | 2.062 | – |

Cách làm: mỗi file một người soát đọc toàn bộ, tự giải từng câu trước khi so khoá, thử từng phương án nhiễu; coordinator kiểm lại từng phát hiện trên nguồn trước khi xếp loại. Quét máy: phương án trùng, lời giải "→ X" trỏ phương án khác khoá, dạng "Phần nào sai?" có phương án không nằm trong câu. Các câu có năm/số liệu/tên riêng trong bài đọc được trích riêng và đối chiếu.

Giới hạn: bài đọc và đề IELTS mới qua **một lượt đọc** (chưa soát chéo lần hai); `xbank-g1/g2.js`, `drills-b/c/own.js`, `academic.js`, `chapters.js`, `book2.js`, `c1plus*.js`, TOEIC/TOEFL/Cambridge, hội thoại, từ điển **chưa** nằm trong mẫu này ngoài lượt quét máy.

## 2. Kết quả

| Loại | Đã sửa (chắc chắn) | Cần kiểm |
|---|---|---|
| (1) Sai sự kiện trong bài đọc / ví dụ | 1 | 1 |
| (2) Giải thích ngữ pháp sai / gây hiểu nhầm | 4 | 15 |
| (3) Khoá sai · 2 đáp án đúng · phương án/lời giải lệch đề | 18 | 21 |
| (4) Tiếng Việt sai / lỗi hiển thị | 1 | 2 |
| (5) Nội dung nhạy cảm | 0 | 0 |
| **Tổng** | **24** | **39** |

Không tìm thấy sai sự kiện nào trong 136 bài đọc và 30 passage IELTS: các mốc đã đối chiếu đều đúng (Goodhart 1975, Pauly 1995, Jacobs 1961, Hardin 1968, Fleming 1928, Ford 1926 tuần 5 ngày/40 giờ, Ordinance of Labourers 1349, Peasants' Revolt 1381, dịch hạch 1347–1351, Ideal X 1956 với 58 container, Public Libraries Act 1850, Mercator 1569, Benin 1897, ~7.000 ngôn ngữ, ~800 triệu người sống trong 100 km quanh núi lửa, nông nghiệp ~70 % nước ngọt khai thác). Không có nội dung nhạy cảm đáng báo.

Mẫu lỗi đáng chú ý: **5 câu "Phần nào sai?" bị thay phương án bằng chữ không có trong câu** (tenses ×3, sentences ×1, mastery ×1) – giống hệ quả của một lượt viết lại phương án tự động; đã quét toàn bộ 219 câu dạng này, không còn câu nào khác.

## 3. Đã sửa (PR sửa lỗi riêng; giữ nguyên id/khoá bài, vị trí đáp án)

| # | File:dòng · khoá | Loại | Sai gì | Đúng là | Nguồn |
|---|---|---|---|---|---|
| 1 | `sentences.js:605` · inversion-cleft quiz#3 | 3 | Khoá `answer: 2` = **where** cho "It was the teachers ___ organized…"; lời giải nhắc what/whom không có trong phương án | `answer: 1` (**that**); lời giải viết lại theo đúng 4 phương án | Swan PEU, cleft sentences |
| 2 | `sentences.js:108` · countable-uncountable quiz#9 | 3 | Phương án `(A) many / (C) regarding / (D) after` không có trong câu | `(A) more / (C) about the course / (D) before` | đối chiếu đề |
| 3 | `tenses.js:228` · past-simple quiz#10 | 3 | Phương án `(B) had visited / (C) have stayed / (D) have lived` không có trong câu | `(B) and / (C) stayed / (D) in` | đối chiếu đề + lời giải |
| 4 | `tenses.js:435` · future-continuous-perfect quiz#9 | 3 | `(A) this decade's timeline`, `(C) for the virus research` không khớp câu | `(A) this decade`, `(C) for the virus`; lời giải theo đó | đối chiếu đề |
| 5 | `tenses.js:524` · stative-dynamic quiz#9 | 3 | `(A) am considering / (B) relocating / (D) to depart` không khớp câu | `(A) am thinking about / (B) moving abroad / (D) to leave` | đối chiếu đề |
| 6 | `tenses.js:186` · present-perfect-continuous quiz#12 | 3 | Lời giải bàn về studied / "am study" / had studied – không có trong phương án | Lời giải bàn đúng had been studying / will be studying / have studied today | đối chiếu phương án |
| 7 | `tenses.js:567` · tenses-ielts quiz#3 | 3 | "By 2050, the number … ___": **will double** cũng đúng → 2 đáp án; lời giải nhắc phương án không tồn tại | Nhiễu đổi thành has doubled / had doubled; lời giải ghi rõ will double đúng ngữ pháp | Swan PEU (by + future); Cambridge Dictionary "by" |
| 8 | `tenses.js:575` · tenses-ielts quiz#11 | 3 | Như #7 (will double, would double) | Nhiễu has doubled / had doubled | như #7 |
| 9 | `tenses.js:421` · future-continuous-perfect mistake#1 | 2 | Gắn nhãn "By next June, I will graduate" là sai hẳn | `why` nói rõ: không sai ngữ pháp, will have graduated nhấn mạnh đã hoàn tất | như #7 |
| 10 | `verbs.js:102` · modals-obligation-advice quiz#10 | 3 | `(B) in public transport` chồng lên (C) | `(B) in` | đối chiếu đề |
| 11 | `mastery.js:53` · inversion-range-c2 quiz#12 | 3 | Phương án arrived / noticed / laughed không có trong câu | `Rarely / did / she / complained` | đối chiếu đề |
| 12 | `mastery.js:256` · conditionals-nuance-c2 drill | 3 | Gợi ý "(Should / If)" – If cũng đúng nhưng bị chấm sai | Gợi ý "(Should / Would)" | điều kiện loại 1 |
| 13 | `mastery.js:633` · modal-aspect-c2 quiz#4 | 3 | "He ___ talk for hours if you let him": **can** cũng đúng | Nhiễu can → must | Swan PEU (can: đặc điểm điển hình) |
| 14 | `mastery.js:648` · modal-aspect-c2 drill | 3 | Chỉ nhận would; **used to** cũng đúng | `a: ["would", "used to"]` | Swan PEU (used to / would) |
| 15 | `mastery.js:507` · nominal-style-c2 quiz#8 | 3 | Lời giải chép cả câu hỏi tiếng Việt vào "câu đúng" | Chỉ còn câu tiếng Anh đúng | lỗi sinh tự động |
| 16 | `mastery.js:112` · information-packaging-c2 quiz#6 | 3 | Lời giải nhắc whose (không có), bỏ sót where | "where và which không phù hợp" | đối chiếu phương án |
| 17 | `mastery.js:245` · conditionals-nuance-c2 quiz#6 | 3 | Lời giải nhắc "are having" (không có) | "would be having sai cấu trúc" | đối chiếu phương án |
| 18 | `toeic-mc.js:91` · participle-clauses | 2 | "Found là động từ khác nghĩa (tìm thấy)" – found chính là nguyên mẫu của founded | Giải thích found – founded – founded | Cambridge Dictionary "found" (v) |
| 19 | `toeic-mc2.js:97` · verb-types | 3 | "The new manager **is seemingly** very friendly" cũng đúng | Nhiễu → seeming | Cambridge Dictionary "seemingly" |
| 20 | `starter2.js:685` · the-some-any-a1 quiz#7 | 3 | "Would you like **a** coffee?" cũng đúng | Nhiễu a → many | Cambridge Dictionary "coffee" [C] |
| 21 | `foundation.js:221` · determiners tip | 2 | "phải thêm of: all of the students" – mâu thuẫn quiz#9 cùng bài (All the students) | each/neither/either/none bắt buộc of; all/both tuỳ chọn | Swan PEU (all, both) |
| 22 | `foundation.js:49` · parts-of-speech-patterns quiz#5 | 2 | "the greatest không hợp với danh từ số nhiều threats" (sai quy tắc) | Lý do đúng: lệch số với plastic waste | Swan PEU (superlatives) |
| 23 | `lessons-g4.js:565` · articles-generic-names-c2 drill | 1 | "Whales are the largest animals on the planet" (chỉ đúng với cá voi xanh) | "Blue whales… / The blue whale is the largest animal…" | bách khoa phổ thông |
| 24 | `readings/more3.js:1163` · three-reviews-one-restaurant summaryVi | 4 | "người đọcđánh giá" (dính chữ) | "người đọc đánh giá" | – |

Kèm theo: đổi khoá dịch tương ứng trong `content/i18n/strings.json`, `content/i18n/en-src/grammar-*.json`, `content/seo-en/grammar.json` (15 chuỗi, có bản tiếng Anh mới); các ngôn ngữ khác do bot dịch đêm bù. Thẻ lời giải AI (`content/explain/grammar.json`) của các câu đổi phương án sẽ được job explain sinh lại vì `sig` đổi.

## 4. Cần kiểm (chưa sửa – cần người quyết hoặc soát chéo)

### 4.1 Câu có thể có 2 đáp án đúng
| File:dòng · khoá | Vấn đề | Đề xuất |
|---|---|---|
| `tenses.js:259` · past-continuous quiz#2 | "While she studied, her brother was playing…" bị coi sai nhưng đúng ngữ pháp | Đổi nhiễu thành lỗi rõ |
| `tenses.js:263` · past-continuous quiz#6 | "At this time last year, Minh worked…" cũng tự nhiên | Thêm ngữ cảnh buộc tiếp diễn |
| `tenses.js:388` · future-forms quiz#2 | "He will fall off his bike" đúng ngữ pháp | Nhiễu will → would |
| `tenses.js:390` · future-forms quiz#4 | have / will have dinner at 7 tonight đều được | Nhiễu have → having |
| `tenses.js:427` · future-continuous-perfect quiz#1 | "At 9 a.m. tomorrow, I will take my speaking test" cũng đúng | Thêm ", so please don't call me" hoặc bỏ will take |
| `tenses.js:430` · future-continuous-perfect quiz#4 | she will have / has lunch đều đúng | Đổi nhiễu |
| `sentences.js:50` · articles quiz#2 | "A pie chart illustrates…" cũng đúng khi không có ngữ cảnh | Thêm "below" |
| `sentences.js:277` · prepositions quiz#4; `foundation.js:561` mistake | "harmful for" bị coi sai; thực tế dùng phổ biến | Nhiễu for → of; lời giải "chuẩn nhất: harmful to" |
| `verbs.js:365` · conditionals-2-3 quiz#4 | "If the doctors acted faster, the patient might have survived" (hỗn hợp) cũng hợp lệ | Dùng động từ có V2 ≠ V3 (taken) |
| `foundation.js:240` · determiners quiz#12 | "Either of the two candidates are" – chấp nhận trong văn nói | Ghi "văn trang trọng" |
| `foundation.js:464` · imperatives-suggestions quiz#8 | "recommend you to book" – OALD có ghi nhận (Anh–Anh) | Nhiễu → "recommend you booking" |
| `foundation.js:355` · questions quiz#12 | Lỗi thiếu *do*: phần "sai" không xác định duy nhất | Đổi sang lỗi chọn được ("works") |
| `foundation.js` · question-tags-short-answers quiz#10 | Hai phương án "This" và "this" chỉ khác hoa/thường | Viết rõ "This (đầu câu)" / "this (cuối câu)" |
| `lessons-g3.js:327` · must-have-to-a2 quiz#1 | "He has work at night" (work danh từ) cũng đúng | Nhiễu has → having to |
| `lessons-g3.js:300` · linking-events-a2 drill | *when* cũng đúng, chỉ nhận *before* | Thêm when hoặc sửa câu |
| `mastery.js:113` · information-packaging-c2 quiz#7 | Phương án A (heavy-NP shift) cũng đúng end-weight | Đổi A thành câu đặt cụm nặng ở giữa |
| `mastery.js:192` · subjunctive-formal-c2 drill | Thiếu "should submit" | Thêm biến thể |
| `mastery.js:387` · hedging-distance-c2 drill | admitted / claimed đều hợp | Thêm ngữ cảnh |
| `mastery.js:60` · inversion-range-c2 drill | is / was đều đúng (không có mốc thời gian) | Thêm was |
| `toeic-mc2.js:82` · tenses-ielts | "Sales grew steadily over the past three years" được chấp nhận trong Anh–Mỹ | Nhiễu grew → is growing |
| `readings/more.js:1072` · a-day-at-the-beach q4 | Khoá "A sand house" và nhiễu "A sandcastle" gần đồng nghĩa | Đổi nhiễu |
| `readings/more.js:1460` · invention-of-progress q6 | Phương án 0 (khoá) và 1 diễn đạt gần cùng ý | Đổi phương án 1 |

### 4.2 Quy tắc bị tuyệt đối hoá / gây hiểu nhầm
| File:dòng · khoá | Vấn đề | Đề xuất |
|---|---|---|
| `tenses.js:420` · future-continuous-perfect tip | "Thấy by + mốc tương lai là nghĩ ngay tới will have + V3" | Thêm "(will + V cũng dùng được khi chỉ nói hạn chót)" |
| `sentences.js:266` · prepositions tip | "Sau giới từ, động từ **luôn** ở dạng V-ing" (ngoại lệ but/except + V) | luôn → thường |
| `foundation.js:38` · parts-of-speech-patterns tip | "Câu tiếng Anh luôn cần chủ ngữ" (câu mệnh lệnh) | "Câu trần thuật…" |
| `starter2.js:228` · this-that-possessive-a1 mistake | "the phone of Tom" gắn nhãn sai; thực ra chỉ kém tự nhiên | Sửa `why` |
| `lessons-g3.js:191` · compound-possessive-a2 mistake | "at the film's end" gắn nhãn sai nhưng đúng | Đổi ví dụ ("the page's top") |
| `lessons-g3.js:143` · comparing-a2 tip | "So sánh nhất luôn nhớ the" (my best friend) | luôn → thường, thêm ngoại lệ |
| `lessons-g3.js:55` · adjective-order-adverbs-b1 tip | "Người Việt hay đặt trạng từ sau động từ như 'tôi đi luôn luôn'" – tiếng Việt không nói vậy | Bỏ lý do chuyển di tiếng Việt |
| `lessons-g4.js:126`, `:154` · deduction-present-b1; `mastery.js:624`, `:630`, `:641`, `:655` · modal-aspect-c2 | "mustn't/must not" suy đoán phủ định bị coi sai tuyệt đối; Anh–Mỹ dùng *must not have* | Ghi chú Anh–Anh/Anh–Mỹ |
| `lessons-g4.js:98`, `:83` · past-perfect-continuous-b1 | "…since 2018 when it closed" mơ hồ (đóng cửa năm 2018?) | Đưa mệnh đề when lên đầu câu |
| `lessons-g4.js:407` · quantity-adjective-comparison-c1 quiz#11 | "a handful of **luôn** đi với danh từ đếm được" (a handful of rice) | Giới hạn theo nghĩa "một ít người/vật" |
| `lessons-g4.js:605` · literary-relative-comparison-c2 drill | Câu gốc "would prefer to cook than eat out" thiếu *rather* | Thêm rather than |
| `lessons-g4.js:507` · narrative-voice-c2 mistake | "Was this really the end, she wondered." – quy ước chuẩn giữ dấu hỏi | Dấu hỏi trước she wondered |
| `mastery.js:34` · inversion-range-c2 tip | "Chỉ đảo với chủ ngữ là danh từ" (chỉ đúng với đảo nơi chốn) | Nêu rõ phạm vi |
| `mastery.js:333` · ellipsis-substitution-c2 drill | "chỉ giữ to sau want / like / love" | Mở rộng (need to, have to…) |

### 4.3 Khác
| File:dòng · khoá | Vấn đề |
|---|---|
| `readings/more3.js:433` · how-cities-forget-their-floods tfng#4 | Lời giải NOT GIVEN tự mâu thuẫn ("bài lập luận ngược lại" → nghe như FALSE) |
| `readings/more.js` · c2-medieval-plague | "contemporary estimates suggest…" – nên là "modern estimates" (ước tính hiện nay) |
| `foundation.js` (10 câu), `mastery.js:250–251`, `lessons-g3.js` (3 câu) dạng "Phần nào sai?" | Nhãn (A)–(D) trong câu không cùng thứ tự với phương án (do xoay vị trí đáp án). App không in chữ cái trên nút nên chưa gây chấm sai; nên bỏ nhãn trong câu hoặc xếp lại |

## 5. Phát hiện đã loại (không phải lỗi)
- `drills-a.js` – 10 báo "thiếu dạng viết tắt (doesn't, didn't, can't…)": bộ chấm `dnorm` trong `web/js/grammar.js` đã chuẩn hoá n't → not, can't → cannot, nên các đáp án này được chấm đúng.
- Tên người hư cấu lặp giữa các đề IELTS (rt7/rt8): khác đề, không mâu thuẫn nội bộ.

## 6. Cổng đã chạy trên bản sửa
`content-check` ✓ (0 lỗi) · `content-qa/gate` ✓ · `level-fit` ✓ · `content-qa/bank-audit` ✓ · `vi-in-en` ✓ (0 chuỗi thiếu en) · `size-budget` ✓. `content-score` chưa chạy được đầy đủ ở máy soát (checkout thưa) – để CI xác nhận.

## 7. Vòng 2 (21/12, sau khi coordinator ghi nhận #4908/#4909)

### 7.1 Xử lý 39 mục "cần kiểm" của §4 – PR #4939
Đối chiếu Swan *Practical English Usage*, Cambridge Dictionary/Grammar, Oxford Learner's: **32 mục đã sửa** (42 chỗ sửa + 21 khoá en), **7 mục giữ "cần kiểm"**:

| Mục còn mở | Lý do chưa sửa |
|---|---|
| `lessons-g4.js:126/154`, `mastery.js:624/630/641/655` – "must not" suy đoán | AmE chấp nhận "must not have" suy đoán, BrE dùng "can't have"; cần owner chốt chuẩn BrE hay AmE |
| `foundation.js` questions quiz#12 | Hai cách đọc đều có căn cứ; cần viết lại câu, không chỉ sửa khoá |
| Phương án trùng "This/this" | Đổi phương án làm lệch `sig` thẻ AI; để lượt viết lại bank |
| `lessons-g4.js:83` ví dụ công thức, `:507` dấu câu | Vấn đề trình bày, không sai nghĩa |
| Nhãn (A)–(D) lệch thứ tự phương án (16 câu) | App không in chữ cái trên nút nên chưa chấm sai; sửa cần đổi cách xoay đáp án |

### 7.2 Mẫu mở rộng ≈ 4.050 mục

| Cụm | Đã soát | Chắc chắn | Cần kiểm | Xử lý |
|---|---|---|---|---|
| Vocab ví dụ `web/cpack/lib/ngsl.js`, `awl.js` | 2.818 mục từ (ví dụ + nghĩa + VI + IPA) | 4 | 14 | Chỉ ghi nhận (xem dưới) |
| Bài nghe IELTS test 1–10 | 400 câu, 428 đoạn | 11 | 12 | PR #4942 (14 chỗ sửa) |
| Cambridge B1 t1–t3 | 177 câu, 340 đoạn | 5 | 5 | PR #4945 (9 chỗ sửa) |
| Cambridge B2 t1–t2 | 164 câu, 63 đoạn | 4 | 9 | Chuyển phiên cam-b2c1 (file thuộc phiên đó) |
| TOEFL data1–7 | 489 mục, ≈355 đoạn | 3 | 10 | PR #4944 (10 chỗ sửa) |

**Vocab – không sửa trong đợt này.** Câu ví dụ là nguồn của `web/packs/sent/<lang>`, `content/lexicon/vimg-scenes.json` (ảnh từ vựng), gói extension và gói nói; đổi một câu phải dịch lại 14 ngôn ngữ và có thể lệch ảnh. Cần một lượt riêng:

| Dòng `ngsl.js`/`awl.js` | Vấn đề | Đề xuất · nguồn |
|---|---|---|
| ngsl:922 encourage | IPA /ɪnˈkʊrɪdʒ/ sai nguyên âm | /ɪnˈkʌrɪdʒ/ (Cambridge Dictionary) – sửa ở `content/lexicon/ipa-review.json` |
| ngsl:1082 straight *adj* | Ví dụ "Go straight on" là trạng từ | "We drew a straight line across the page." |
| ngsl:1100 alternative *n* | Ví dụ "an alternative route" là tính từ | "Is there an alternative to this medicine?" |
| ngsl:1385 opposite *adj* | Ví dụ "opposite the post office" là giới từ | "…on the opposite side of the street." |
| ngsl:92 most, :257 less, :406 further, :1171 south, :1810 online | Từ loại ghi không khớp cách dùng trong ví dụ | Cần kiểm từng mục |
| ngsl:625 store, :815 shall, :1079 collect, :1991 premise | VI chưa sát nghĩa của ví dụ | Cần kiểm |
| ngsl:2199 album, :2248 substance ("Water is the most common substance…") | Ví dụ khẳng định quá mức | Cần kiểm |
| awl:436 "Few small businesses survive…", awl:422 "Rail is the most energy-efficient mode…" | Số liệu/so sánh tuyệt đối không nguồn | Nên giảm mức khẳng định |
| awl:317 whereas ("Men tend to overestimate…") | Khái quát theo giới – nhạy cảm | Nên đổi ví dụ trung tính |

**Bài nghe – còn "cần kiểm" (không sửa vì transcript đã có audio):** thứ tự thông tin so với thứ tự câu hỏi ở t2 P3, t3 P3, t4 P3; t1 P1 ngày 13th/15th; t3 P4 "Since the 1950s" (kính nổi – Pilkington công bố 1959, đúng nhưng mơ hồ); t9 P4 hải đăng Pharos "tallest"; đề ghi "ONE WORD ONLY" nhưng đáp án là số (t1 q35, t2 q36/q38, t5 q35); t1 q21 "main", t3 q13 "your own", t2 q23 lời giải ghi "bài viết".

**Cambridge B1 – còn "cần kiểm":** t3 L P1 q6 (đáp án "classroom" suy từ "Room Nine", transcript có audio).

**TOEFL – còn "cần kiểm":** data1 bài ong mật (kích thước cửa tổ, "roughly half"), data7 q35 cách diễn đạt, "were for all persons", IPA paths /pɑːðz/, thuật ngữ "mệnh đề quan hệ rút gọn".

### 7.3 Cổng vòng 2
Mỗi PR: `content-check` 0 lỗi · `syntax-check` · `vi-lint` · `size-budget`; #4939 thêm `vi-in-en` 0 thiếu, `level-fit`, `bank-audit`; #4945 thêm `cambridge.mjs`. `explain-check` 93% (cảnh báo có sẵn, bot dịch đêm bù). `content-score` do CI xác nhận.

## 8. Vòng 3 (21/12, tối) – TOEIC 20 đề, Cambridge A2, B1 t4–t7

Mẫu: **2.635 câu hỏi + ≈1.900 lời giải/văn bản/transcript** (10 reviewer độc lập; mỗi sửa được kiểm "khớp đúng 1 lần + file còn parse được" trước khi áp).

| Cụm | Đã soát | Chắc chắn | Cần kiểm | Xử lý |
|---|---|---|---|---|
| TOEIC Reading đề 1–10 (`web/cpack/toeic/reading*.js`) | 1.000 câu, ≈190 văn bản | 71 | 44 | PR #4967 – 123 chỗ sửa |
| TOEIC Listening đề 1–10 (`listening*.js`) | 1.000 câu, ≈230 transcript | 25 | 13 | PR #4968 – 38 chỗ sửa |
| Cambridge A2 Key (7 đề) | 399 câu, 245 đoạn | 9 | 11 | PR #4966 – 19 chỗ sửa |
| Cambridge B1 t4–t7 | 236 câu, ≈200 đoạn | 6 | 8 | PR #4966 – 12 chỗ sửa |

**Kiểu lỗi chính**
- *Khoá sai (1):* `listening9.js` Part 2 q23 – khoá chỉ "We budgeted for five.", đáp án đúng (và lời giải) là "She approved it with one small change." → `a: 0`.
- *Không có đáp án đúng (1):* `reading9.js` Q112 – cả 4 đại từ quan hệ đều sai; thay 'whom' bằng 'whose' tại vị trí khoá.
- *Hai đáp án đúng (≈20):* đại từ quan hệ that/who cùng đúng (tr3, tr5–tr8), insure/ensure, promptly/speedily, "make … into" (B1 t6 q22), nhiễu Part 7 cũng đúng theo văn bản (tr1 q183, tr3 q155, tl2 q81…) → thay phương án nhiễu, khoá giữ nguyên vị trí.
- *Lời giải bác bỏ phương án không có trong đề (≈110, chiếm đa số):* lời giải sinh máy mô tả bộ nhiễu khác với mảng `options` thật; viết lại theo đúng phương án và văn bản.
- *Open cloze thiếu đáp án đúng hiển nhiên (15):* A2 t1/t3/t5/t6, B1 t4–t7 (vd. "haven't written **in** a long time", "What time does **the** train arrive").
- *Mâu thuẫn nội bộ:* B1 t7 thư của Nina ký "Ama"; A2 t6 "popular book of all" (đáp án "the most" cần danh từ số nhiều).

**Còn "cần kiểm" (không sửa – cần viết lại bài hoặc thu lại audio)**

| File · khoá | Vấn đề |
|---|---|
| `reading5.js` biên lai thuê xe (q165–166) | Nhận 8:30 thứ Hai, trả 18:15 thứ Năm nhưng tính "3 days" → nhiễu "trả xe trễ hạn" có vẻ có lý |
| `reading6.js` q178 | 3 nhiễu là tên gói không có trong bảng giá → câu ghép hai văn bản mất tác dụng |
| `listening2.js` Part 2 q17 | "I'm going there myself." là kiểu đáp gián tiếp hợp lý → nhiễu yếu (đáp án đọc trong audio) |
| `listening3.js` Part 4 q98–100 | Transcript: "Portugal itself is fine" với hộ chiếu còn ~2 tháng; Schengen yêu cầu 3 tháng sau ngày rời (Schengen Borders Code điều 6) |
| A2 `t1.js` L P1 q1/q3, `t10.js` L P1 q5 | Emoji tranh không khớp phương án (🕗 cho 8.15, 👕 cho coat, ⛏️ cho spade) |
| A2 `t5.js` L P1 q2; `t10.js` L P1 q4, P4 q17 | Transcript/câu hỏi đọc trong audio thiếu "first"/"in the end" → 2 phương án đều nghe hợp lý |
| A2 `t4.js` RW q6, `t10.js` RW q30; B1 `t4.js` q28 ("trip from last week"), `t6.js` ("Street art, also known as graffiti"), `t7.js` L P1 q6 ("Let us meet") | Cần sửa văn bản/đáp án đúng hoặc transcript |

**Đã loại:** lời giải TOEIC gọi phương án bằng chữ (A)–(D) – gói TOEIC không xoay phương án lúc tải nên không lệch. Nhóm "mustn't suy đoán" của §7.1 (6 chỗ): Swan *PEU* – dạng rút gọn *mustn't* không dùng để suy đoán ở cả BrE lẫn AmE (AmE chỉ dùng *must not* không rút gọn) → nội dung đúng, đóng.

**Lưu ý vận hành:** ~170 lời giải viết lại ở vòng 3 làm `explain-check` giảm tạm (ước ~90% nếu merge hết trước khi bot dịch đêm chạy; ngưỡng chặn 90%). Nên merge #4967 sau một lượt bot dịch, hoặc chạy bot dịch ngay sau khi merge.

## 9. Vòng 4 (22/12) – IELTS Reading rt11–20 + GT, Cambridge B2/C1, TOEFL data8–11

Mẫu: **2.644 câu hỏi + ≈1.900 đoạn văn/lời giải/transcript**; 67 lỗi chắc chắn, 78 mục cần kiểm; 200 chỗ sửa ở 3 PR.

| Cụm | Đã soát | Chắc chắn | Cần kiểm | Xử lý |
|---|---|---|---|---|
| IELTS Academic Reading rt11–rt20 | 400 câu, 206 đoạn | 4 | 6 | PR #4982 |
| IELTS General Training GT1–GT10 | 400 câu, 202 đoạn | 2 | 1 | PR #4982 (59 chỗ, gồm 52 lỗi dấu thanh rt11) |
| Cambridge B2 t3–t6, t15, t16 (+3 lỗi t1–t2 của §7.2) | 528 câu | 32 | 20 | PR #4978 |
| Cambridge C1 t1–t8 | 824 câu | 25 | 40 | PR #4978 (130 chỗ cả B2 + C1) |
| TOEFL data8–data11 | 492 câu, 102 bài | 4 | 11 | PR #4974 (11 chỗ) |

**Kiểu lỗi chính**
- *IELTS Reading:* cả 800 khoá đúng. Lỗi nằm ở lời giải (dấu thanh sai hệ thống ở rt11; 4 lời giải lệch phương án) và 1 sự kiện (Braille: bản 1829 đã có ký âm nhạc).
- *Cambridge B2 Part 1 (t4):* 5/8 câu có hai đáp án đúng. *Part 3 (t6):* 2 câu có đáp án là chính từ gợi ý không biến đổi; khoá nhận từ không cùng gốc ("hygiene" cho HEALTHY, "inevitable" cho AVOID ở C1 t3).
- *Key word transformation (B2/C1):* khoá nhận đáp án sai ngữ pháp hoặc sai số từ ("is believed to be written", "was only until", "is said that it will be", "at the end"), đồng thời thiếu biến thể đúng chuẩn.
- *C1 bài đọc:* t8 "The oldest board game yet discovered" (Senet cổ hơn) → "One of the oldest"; t6 Harrison "được trao giải" kinh độ (Board of Longitude không trao giải chính thức; Nghị viện trả tiền 1773); t4 P8 mâu thuẫn "the second night".
- *TOEFL:* 3 nhiễu chép nhầm từ bài khác (data8), nhiễu cũng đúng (data11), 3 mẹo trọng âm sai.

**Còn "cần kiểm" (không sửa)**

| File · khoá | Vấn đề |
|---|---|
| `readtest/rt11.js` | Tên "Anselm Droux" thay cho Hilaire de Chardonnet (tơ nhân tạo); Galton "khoảng 600 người" (thực tế 787 phiếu, *Nature* 1907); "inner crowd" lợi ích 1/10 (Vul & Pashler 2008 ≈ 1/3) |
| `readtest/rt12.js` đoạn A/E; `rt20.js` P1 đoạn A | Mâu thuẫn nhẹ về khoảng nhiệt của nấm; "carries water to the Pont du Gard" (cầu đã ngừng dẫn nước) |
| `toefl/data11.js` tf10-lt3 (transcript) | Beauvais "collapsed in the thirteen hundreds" – vòm sập năm 1284 |
| `toefl/data10.js` tf9-ap1 đoạn 2 | Chữ rời Đông Á bỏ qua chữ kim loại Triều Tiên (Jikji 1377) |
| `toefl/data8.js` tf7-iv1 | "rest room" (AmE = nhà vệ sinh) trong bài mẫu Speaking |
| C1 `t2.js` P7 | Lập luận sinh học về gốc ghép sai; cần viết lại đoạn |
| C1 `t3.js` P7 q43; `t1.js` L P3 q15; `t7.js` L P4 Speaker 5; `t4.js` L P2 | Hai cách xếp đoạn; nhiễu vô lý; transcript lệch chủ đề/tự mâu thuẫn (có audio) |
| C1 `t8.js` P1 | Royal Game of Ur dùng xúc xắc tứ diện, bài viết "knucklebones"; nhiễu "robust" còn bàn cãi |
| B2 `t6.js` P2 q13, L q2; `t4.js` q36; B2 `t1.js` Speaking P2 (hai bài mẫu chọn ngược nhau); `t5.js` open cloze "when/where" | Khoá 2 từ cho đề 1 từ; nhiễu có căn cứ trong bài nghe; bài mẫu có audio |
| B2 `t6.js` bài mẫu Review | Tựa sách hư cấu "The Boy Who Built a Windmill" rất giống sách thật của W. Kamkwamba |

**Lưu ý vận hành:** vòng 4 viết lại ≈110 lời giải nữa (52 chỗ chỉ sửa dấu thanh ở rt11 cũng làm đổi băm lời giải) → cần bot dịch đêm bù trước khi `explain-check` chạm ngưỡng 90%.

## 10. Vòng 5 (22/12) – nghe IELTS 11–20, Cambridge C2, TOEFL data4–6, TOEIC S&W, hội thoại

| Cụm | File | Đã soát | Sửa | Cần kiểm | PR |
|---|---|---|---|---|---|
| IELTS Listening 11–20 | `web/cpack/listen/test11.js` | 40 phần · 400 câu · ≈1.150 lượt thoại | 11 | 9 | #5010 |
| Cambridge C2 | `cambridge/c2/t1…t6.js` | 6 đề · ≈608 câu | 31 | 10 | #5014 |
| TOEFL | `toefl/data4.js`, `data5.js`, `data6.js` | 103 bài · 408 câu | 16 | 4 | #5011 |
| TOEIC S&W + howto | `toeic/sw1…sw6.js`, `practice.js`, `howto*.js` | 190 đề · 531 câu/nhiệm vụ | 6 | 8 | #5017 |
| Hội thoại | `web/js/call/calls*.js`, `web/js/roleplay/data-*.js`, `phrases.js` | 45 kịch bản · ≈300 lượt · 606 câu mẫu | 8 | 10 | #5007 |
| Bài đọc + Speaking | `web/js/readings.js`, `web/js/speak/*.js` | 10 bài · 50 câu · 144 đề nói | 0 | 1 | – |

Tổng ≈2.140 câu hỏi + ≈1.450 lượt thoại; 72 chỗ sửa, 42 mục cần kiểm. Không có sai sự kiện chắc chắn hay nội dung nhạy cảm.

### 10.1 Loại lỗi đã sửa

- **Đáp án điền từ / open cloze thiếu hoặc thừa** (14): C2 t5 q14 chỉ nhận "therefore…" trong khi văn cảnh cần "however"; t2 q9 thiếu nhóm chỉ lý do; nghe t20p4 q37 thiếu "ignorant"; t15p1 q6 có biến thể vượt giới hạn 2 từ; 5 đáp án C2 được chấp nhận nhưng sai ngữ pháp.
- **Lời giải sai giới tính người nói** (8) ở C2 Listening Part 4.
- **Lời giải bác bỏ phương án không có trong đề / lệch transcript** (12): nghe t11–t14, C2 t1, TOEFL tf6-lt2.
- **Phương án nhiễu hỏng** (12, TOEFL data4/5): dính lời bình người soạn ("…, the passage does not state."), câu vô nghĩa, chép nhầm từ bài khác.
- **Đề sai**: C2 t6 Part 1 "no two performances differed" (nghĩa ngược); t4 q35 trỏ sai đoạn.
- **Tiếng Anh sai trong hội thoại TTS** (8): "Any plan", "any worry", "The money will return", "one whole bread"…
- **Mẹo sai** (6, TOEIC S&W): trọng âm "orientation", gọi nhầm thì, đếm sai số mục.

### 10.2 Cần kiểm (chưa sửa)

- **Transcript có audio – cần thu lại nếu sửa**: nghe t16p2 (mốc "last year"/"two years ago" mâu thuẫn), t17p1 ("we take a discount"), t17p4 (đi về trong "a single season" trái với hai mùa gió; "đường biển ≈20% chi phí đường bộ" cao hơn ước tính phổ biến), t11–t13 vài lượt lệch mạch; C2 t6 Nghe P4 (ca đêm nhưng "trước bình minh/sau hoàng hôn"; "a father" giọng nữ), t6 Nghe P2 ("bluestem" là cỏ), t2 Nghe P2 (chì "extraordinarily expensive" ở Britain La Mã – đáng ngờ); TOEFL tf1-lc3; TOEIC tsw-in5 ("Yes, there is." cho câu hỏi số nhiều).
- **Regex nhánh hội thoại** (lỗi code, không phải nội dung): `roleplay/data-a.js:148` viết `\d` trong chuỗi nháy đơn → khớp mọi câu có chữ "d"; `data-everyday.js:74` nhánh `s|m|l` khớp gần hết, nhánh "not sure" không bao giờ tới.
- **Có thể 2 đáp án**: C2 t5 P7 q47 (Ingrid cũng hợp), t1 P1 q5 ("lapsed into disrepair" cũng dùng được); TOEIC `practice.js` 3 câu (lùi thì trong tường thuật; "rose" với "over the past decade").
- **Dịch VI lệch nhẹ**: "first floor" = "tầng 1", "neighbourhood watch", "sonar", "media literacy", "Lúa mì và gạo".
- **Khác**: TOEFL data4 nhiều phương án nhiễu bị độn chữ làm lộ đáp án (nên viết lại hàng loạt); tiêu đề lệch đề ở tsw-op14, tsw-rq23; số từ trong midNote sw6/sw1 lệch 10–20 từ; `phrases.js` "bear bore born" (phân từ chuẩn "borne"); C2 t6 P1 q8 lời giải nói "counter" không đi với "to".

### 10.3 Cổng vòng 5

Cục bộ trên từng nhánh: syntax-check, vi-lint, content-check xanh; cambridge xanh (#5014); explain-check ≥93% (≈19 lời giải đổi chữ, đều ngắn). content-score/level-fit chạy trên CI.

## 11. Vòng 6 (22/12) – ngữ pháp chưa rà + xử lý mục cần kiểm §10

| Cụm | File | Đã soát | Sửa | Cần kiểm | PR |
|---|---|---|---|---|---|
| Ngân hàng bài tập | `grammar/xbank-g1.js`, `xbank-g2.js` | 75 bài · ≈1.780 câu | 16 | 8 | #5037 |
| Bài học + drills | `academic.js`, `book2.js`, `chapters.js`, `check.js`, `c1plus*.js`, `drills-b/c/d/own.js` | ≈1.650 câu · ≈390 khối giải thích | 47 | 30 | #5038 |
| Mục cần kiểm §10 | 14 file (C2, nghe, TOEFL, TOEIC, hội thoại) | 50 mục | 22 | – | #5039 |

IELTS Listening trên `main` chỉ có test 1–20 (đã soát hết ở §7, §10); phần Reading của TOEFL nằm trong `data1…11.js` (đã soát ở §7, §9, §10).

### 11.1 Loại lỗi đã sửa (ngữ pháp)

- **Câu có 2–3 đáp án đúng** (13) → thay phương án nhiễu, giữ khoá: "The shop ___ open yesterday" (wasn't/didn't), "to an extent", "of which the cost" (đúng theo Swan), "outside a hospital", "quantity of cars", "detail" không đếm được…
- **Drill sửa lỗi cho ra câu vẫn sai** (4): "suggested that I to reduce", "she was switched off", "Not having not studied"; câu tìm lỗi chấm "benefited by" là sai (chuẩn theo OALD).
- **Key word transformation nhận đáp án không dùng từ cho sẵn** (3, `drills-d.js`) và **thiếu đáp án đúng hiển nhiên** (12).
- **Lời giải nhắc phương án không có trong đề / gọi theo vị trí trong khi phương án bị xoay / sai lý do** (≈22).
- Khác: nhãn "Be + that + it may" thiếu "as"; "works at university"; "→ D number of problems".

### 11.2 Kết quả xử lý 50 mục cần kiểm của §10

- **Sửa 26** (22 ở #5039, 4 đã nằm trong PR vòng 5): C2 t5 q1 ("harbour anything" cũng đúng), t6 q8 ("Counter to popular belief" cũng đúng), t1 q5; 2 regex nhánh roleplay (xác nhận qua `roleplay.js:80`); 7 chỗ dịch VI; 3 phương án nhiễu TOEFL; số từ/tiêu đề TOEIC S&W.
- **Giữ 12** (không phải lỗi): C2 t5 q47 (khoá C đứng được), `practice.js` 3 câu (TOEIC chuẩn chọn lùi thì / hiện tại hoàn thành), đáp án lặp vô hại, vài câu thoại vụng nhưng đúng. `phrases.js` "born/borne" để mở vì đổi bảng làm đổi lemma `born`.
- **Chờ thu lại audio 12**: danh sách ở §10.2 (transcript nghe t11–t13, t16p2, t17p1, t17p4; C2 t2/t6 Nghe; TOEFL tf1-lc3; TOEIC tsw-in5; "Food Band" cần đối chiếu ảnh).

### 11.3 Cần kiểm mới (ngữ pháp, chưa sửa)

- **Quy tắc bị tuyệt đối hoá** (`book2.js`): "very chỉ đi với tính từ nguyên mẫu" (the very best), "tính từ a- chỉ đứng sau động từ", "elder chỉ dùng cho anh chị em", "as if he is" gắn nhãn sai; `c1plus2.js`: "hence không đi với V-ing", "may not không dùng cho điều bị cấm", nhãn lỗi "Having not".
- **Biến thể Anh–Mỹ / gây tranh cãi**: "I'd rather you not…", "recommend sb to do" (OALD có), "since two days ago", "two times higher than", "a three days' journey", "said she will be waiting".
- **Có thể thêm đáp án**: "as if nothing happened", "Visitors are asked to…", "If it had not been" (bài "alternatives to if"), "Neither do I"; bài điền một từ ở `drills-d.js` nhận cụm nhiều từ ("in spite of", "as long as").
- **Câu mẫu**: `drills-own.js` "forgotten his phone at home" (nên "left"), "good enough to watch films".

### 11.4 Cổng vòng 6

Cục bộ trên từng nhánh: syntax-check, vi-lint, content-check xanh; cambridge xanh (#5039); explain-check ≥93% (≈30 lời giải đổi chữ). content-score/level-fit chạy trên CI.
