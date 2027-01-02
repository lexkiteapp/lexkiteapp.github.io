# Đích ngang tiếng Anh: es/fr/ja/ko/pt so với phần học tiếng Anh

> TL;DR: Phần học ngôn ngữ đích mỏng hơn tiếng Anh rất nhiều. Mỗi ngôn ngữ chỉ có 2–3 dạng bài (tiếng Anh có 7), giải thích ngữ pháp chỉ 1 đoạn ~150–370 ký tự (tiếng Anh: bài 9 bước), từ mới chỉ là danh sách để đọc, và chưa có truyện, nghe, đọc hay xếp lớp. ja/ko vẫn hiện "Đang chuẩn bị". Kế hoạch: **dùng lại engine tiếng Anh** (không viết mới), $0, đủ 15 ngôn ngữ giao diện, chuẩn trong score chỉ nâng (trục mới "Đích ngang tiếng Anh").
> Đọc khi: làm bất kỳ việc gì cho khóa học ngôn ngữ đích. Lưu ý cũ: `docs/specs/target-gap-es-fr-pt.md` (03/12, một phần đã lỗi thời).

Ngày kiểm kê: 05/12/2026, trên main. Ảnh chụp site thật (mobile 375 px): `docs/img/target-parity/`.

## 1. Kiểm kê thật (số đếm từ repo)

| | EN | es | fr | ja | ko | pt |
|---|---|---|---|---|---|---|
| Trạng thái cho người học | đầy đủ | beta, mở | beta, mở | **"Đang chuẩn bị"** (`ready:false`) | **"Đang chuẩn bị"** | beta, mở |
| Lộ trình ngày | lesson map 398 ngày | 230 ngày · 8 từ/ngày | 233 | (đã dựng 302, chưa có route) | – | 170 |
| Từ (qua cổng) | 10.683 (9.490 có ảnh) | 3.068 | 3.063 | 3.649 | 2.855 | 4.569 |
| Điểm ngữ pháp | 300 (112 bài đầy đủ) | 230 | 233 | 302 | 170 | 170 |
| Giải thích / điểm | bài 9 bước (Hình dung · Ghép công thức · Cách dùng · Mẹo · Bắt lỗi · Xếp câu · Tự luận · Tự đặt câu · Luyện) | 1 đoạn, TB **143** ký tự | 262 | 246 | 371 | 259 |
| Bài tập / điểm | ~11 (3.258) | 3 điền từ (690) + chia động từ | 3 (699) + chia | 6 (1.812) | 3 (510, chưa phát hành) | 3 (510) |
| Dạng bài | 7: gap · build · say · pic · tr · type · match | 2: điền từ (4 lựa chọn), chia động từ (gõ) | 2 | 1 | – | 1 |
| Học từ mới | thẻ + quiz trong bài học | **danh sách để đọc + "Đánh dấu xong"** | như es | – | – | như es |
| Câu ví dụ có bản dịch | có | ✗ | ✗ | ✗ | ✗ | ✗ |
| Âm thanh câu dựng sẵn | có | có | có | giọng máy | giọng máy | giọng máy |
| Truyện / nghe / đọc / viết | 36 truyện · 80 bộ nghe · 728 bài đọc · 418 bài viết mẫu | 0 | 0 | 0 | 0 | 0 |
| Cuộc gọi AI | 60 + roleplay 60 + Play&Speak 40 | 29 | 51 | 24 | 25 (chưa phát hành) | 29 |
| Xếp lớp | `#/placement` | ✗ (`placement.json` 40 câu đã có nhưng **chưa màn nào dùng**) | ✗ | ✗ | ✗ | ✗ |
| Giáo viên Ama/Carlos, COMBO, "Vì sao?", ảnh | có | ✗ | ✗ | ✗ | ✗ | ✗ |
| Đề thi | ~7.000 câu | 192 (DELE/SIELE) | 192 | 320 (JLPT) | 68 (TOPIK) | 192 |

Màn hình: mọi route chỉ-tiếng-Anh (`lesson|grammar|listen|read|write|path|library|…`) bị `Target.routeFor` đẩy về trang chủ ngôn ngữ đích (`web/js/target.js`). Mỗi ngôn ngữ chỉ có 3 route riêng: vocab, skills, tests.

Ảnh (trước): `es-daily-path.jpg` (lộ trình ngày) · `es-day1-words.jpg` (từ mới: danh sách đọc) · `es-grammar-mcq.jpg` (ngữ pháp: vào thẳng trắc nghiệm, mẹo 1 dòng sau khi trả lời) · `es-pronunciation.jpg` · `ja-coming-soon.jpg`. Tiếng Anh để so: `en-grammar-hub.jpg`, `en-grammar-lesson.jpg`.

## 1b. Đo lại 06/12/2026 (số đã cũ, xem §1c) (es · fr · pt so với EN, chuẩn thi thật)

Nguồn số: `node scripts/content-score.mjs` (trục `parity:<tl>`) + đếm `content/target/<tl>/`, `content/exams/<tl>/`. Chuẩn thi chỉ để định dạng và độ khó; **không chép đề** (đề tự soạn từ Tatoeba CC-BY / viết mới, `content/exams/<tl>/CREDITS.md`).

| Mảng (chuẩn EN / chuẩn trục) | EN | es | fr | pt | Thiếu lớn nhất |
|---|---|---|---|---|---|
| Từ qua cổng (C1 = 5.000) | 10.683 | 3.068 | 3.063 | 4.569 | es, fr thiếu ~1.950 |
| Điểm ngữ pháp A1–C2 (230) | 300 | 230 | 233 | **170** | pt thiếu C1/C2 (60) |
| Bài tập ngữ pháp (10/điểm = 2.300) | 3.258 | **942** (4,1/điểm) | **699** (3,0) | **510** (3,0) | es −1.358, fr −1.601, pt −1.790 |
| Giải thích sâu ≥ 400 ký tự (230) | 112 bài 9 bước | 0 | 0 | 0 | cả ba 0/230 |
| Câu ví dụ dịch 15 ngôn ngữ (5.000) | có | 0 | 0 | 0 | cả ba 0/5.000 |
| Truyện có câu hỏi (30) | 36 | 0 | 0 | 0 | cả ba 0/30 |
| Cuộc gọi AI (48) | 60 | 29 | 51 | 29 | es, pt −19 (C2 chưa có) |
| Chủ đề phát âm (12) | – | 8 | 12 | 8 | es, pt −4 |
| Đề thi (DELE·SIELE / DELF·DALF / Celpe-Bras) | ~7.000 câu, 5 cấp Cambridge | 192 | 192 | 192 | 12 đề/ngôn ngữ; chuẩn thật ≥ 6 đề/cấp × 4 kỹ năng |
| Nghe · Đọc · Viết · Nói | 80 bộ nghe · 728 bài đọc · 418 bài viết · nói | chỉ điền từ + nghe 6 | như es | như es | chưa có bài đọc, bài viết có chấm, bài nói |
| Lộ trình ngày | 398 ngày | 230 | 233 | 170 (mở bằng cờ `pt_course`, tắt) | pt chưa live |
| Khung can-do `lo` mỗi điểm + LKF/inventory theo `tl` (lkf-check xanh) | có | chưa đủ | chưa đủ | chưa đủ | đo bằng lkf-check; chuẩn giáo trình mới 6/12 |
| Bài ngữ pháp đủ 6 phần (giải thích ≥400 ký tự · công thức · ≥2 lỗi hay gặp · ≥2 ví dụ · "vì sao sai" từng phương án nhiễu · ≥8 bài, 7 dạng) | 9 bước, 7 dạng | 1 đoạn, 2–3 dạng | như es | như es | 0/230 mỗi ngôn ngữ; thêm tiêu chí vào `learnability.mjs` trục `parity:<tl>` |
| Mở bài bằng mục tiêu can-do + bài sản sinh tự đánh giá + bài ôn cuối có ngưỡng đạt/chưa đạt ghi vào SRS | có | chưa | chưa | chưa | cần P5/P6 |
| Điểm trục `parity` | – | 41,9 | 46,4 | 40,0 | |

Thứ tự lấp (tác động ÷ công, mỗi lô một PR, nối liên tục): ⓪ chuẩn giáo trình mới (6/12): `lo` + LKF + inventory theo `tl`, rồi bài đủ 6 phần/≥8 dạng + tiêu chí `learnability.mjs` (làm cùng ③, nền cho mọi lô sau; không chép EVP/EGP/Goethe/DELE, không ship dữ liệu SA/NC) ① bài tập ngữ pháp 3→10/điểm (es A2→C2, rồi fr, pt; mỗi lô ~250–300 câu, 3 Sonnet viết + 2 Opus giải mù, LanguageTool CI) ② pt C1/C2 điểm ngữ pháp ③ giải thích sâu 230 điểm/ngôn ngữ ④ từ C1 (+1.950) ⑤ câu ví dụ dịch ⑥ truyện ⑦ đề thi 2→6 đề/cấp + bài đọc/viết/nói ⑧ cuộc gọi C2, phát âm. UI/UX đổi → ảnh trước/sau xin duyệt trước.

## 1c. Bảng khoảng cách 14/12/2026 (es · fr · pt so với EN; thay số của §1b)

Nguồn số: `node scripts/content-score.mjs` (trục `parity:<tl>`; đã sửa lỗi đếm truyện: trước đây đọc `.stories` nên fr/pt luôn 0) + đếm `content/target/<tl>/`, `content/exams/<tl>/`. Điểm trục: es 51,8 · fr 83,4 · pt 82,3.

| Mảng (chuẩn PSTD) | EN | es | fr | pt |
|---|---|---|---|---|
| Từ qua cổng (5.000) | 10.683 | 3.068 (còn 27/62 tệp core chưa duyệt) | 3.063 | 4.569 |
| Từ theo cấp A1·A2·B1·B2·C1·C2 | – | 302·398·656·848·797·37 | 299·414·720·784·694·122 | 236·205·404·991·1.579·1.124 (A1–A2 mỏng) |
| Điểm ngữ pháp (230) | 300 | 230 | 233 | 230 |
| Bài tập/cloze (2.300) | 3.258 | 2.300 | 2.330 | 2.300 |
| Giải thích sâu ≥ 400 ký tự (230) | 112 bài 9 bước | **0** | 233 | 230 |
| Câu ví dụ dịch 15 ngôn ngữ (5.000) | có | **0** | 419 | **0** |
| Truyện có câu hỏi (30) | 36 | **0** (chưa có đường ống) | 30 | 16 |
| Cuộc gọi AI (48) | 60 | 29 | 51 | 48 |
| Chủ đề phát âm (12) | – | 8 | 12 | 12 |
| Can-do (230) | – | 230 | 233 | 230 |
| Đề thi (6 cấp × 3 bộ tự soạn) | ~7.000 câu | 18 bộ | 18 | 18 |
| Ảnh từ vựng | 9.490 | 0 | 0 | 0 |
| Nghe · Đọc · Viết có chấm · Nói | 80 · 728 · 418 · có | 0 | 0 | 0 |
| Bài ngữ pháp đủ 6 phần (230) | 9 bước | 0 | 0 | 0 |

Xếp hạng theo điểm mất (trọng số × tỉ lệ thiếu): **câu ví dụ dịch** (cả ba, −9…−10) > **es: giải thích sâu −12 · truyện −10 · từ −5,8 · cuộc gọi −4** > fr/pt: từ (fr −5,8 · pt −1,3) > pt truyện −4,7. Việc không tốn hạn mức truyện: exTr (≤ 2 lô/ngày), es giải thích sâu 230 điểm, es từ (duyệt 27 tệp core + mở rộng), es gọi +19, es phát âm +4, pt từ A1–B1; bài 6 phần và nghe/đọc/viết/ảnh cần spec riêng.

## 2. Học ý tưởng từ Duolingo (nguồn công khai, không chép nội dung, hình hay thương hiệu)

Ý tưởng lấy từ: blog.duolingo.com (cách ôn bài, ngữ pháp, Tips/Guidebook, Practice Hub, Birdbrain, cập nhật khóa tiếng Hàn và chữ Nhật) và thư cổ đông 2025–2026.
- **Lộ trình theo phần, gắn CEFR**: đầu mỗi phần ghi rõ cấp và nội dung sẽ học. Có thể học vượt phần (test-out) và ôn lại bằng một vòng khó hơn.
- **Đổi dạng bài liên tục**: chạm thẻ dịch, nghe rồi chạm, nghe rồi gõ, chọn ảnh, ghép cặp, điền chỗ trống, nói. Đi từ nhận biết đến tự viết ra.
- **Mẹo trước bài, giải thích sau lỗi**: Guidebook/Tips cho mỗi unit, mẹo bật ra khi sai. Nay ai cũng được "giải thích đáp án".
- **Ôn cách quãng**: buổi luyện cá nhân hóa, hàng lỗi sai, danh sách từ có thanh độ nhớ.
- **Chữ viết riêng cho ja/ko**: tab bảng kana/hangul, ghép âm–chữ, tô nét, bài chữ xen trong lộ trình, bật/tắt phiên âm Latinh.
- **Truyện + podcast + tình huống nói**: tạo ngữ cảnh.
- **Thói quen**: chuỗi ngày, đóng băng chuỗi, XP, giải đấu, nhiệm vụ ngày. **Không** học hệ năng lượng/tim chặn học (người dùng phản đối mạnh). Lexkite giữ miễn phí, không giới hạn.

## 3. Bảng thiếu, xếp theo tác động (mỗi mục = 1 PR, dùng lại engine tiếng Anh)

| # | Hạng mục | Dùng lại | Dữ liệu cần | Tác động |
|---|---|---|---|---|
| **P1** | **Bài ngữ pháp có thẻ ghi nhớ trước bài + dạng "nghe rồi xếp câu"** (es/fr/pt) | khung Stitch `lesson-question`, `ST.lsnBuild`, `word-arrange.js` (bài học EN) | dữ liệu có sẵn (`gx` 15 ngôn ngữ + câu `dr` có bản dịch) | cao nhất: chạm vào mọi ngày học, $0, chuỗi đã dịch sẵn → **PR này** |
| P2 | Từ mới thành bài luyện (không chỉ đọc): ghép cặp, nghe chọn, gõ | `web/js/lesson/engine.js` + `ui.js` (`match`, `gap`, `type`) | `gl`, `ex` có sẵn | cao |
| P3 | Xếp lớp + test-out mỗi cấp | màn `#/placement` | `placement.json` (40 câu, đã dựng) | cao, rẻ |
| P4 | ja/ko mở cho người học: tab chữ (kana đã có `#/practice/jak`; hangul `hangul.json` chưa có màn) + route lộ trình `jad` | `tl-pick.js`, `day-ui.js` | đã dựng 302 ngày ja; gói ko | cao (đang 0 người học) |
| P5 | Giải thích ngữ pháp sâu (công thức · bảng · ≥ 2 lỗi hay gặp · ≥ 2 ví dụ) + "Vì sao sai" cho từng lựa chọn nhiễu | renderer `web/cpack/grammar/*`, `explain-card.js` | viết nội dung (Sonnet, theo lô, qua cổng QA) | cao, tốn công nội dung |
| P6 | Ôn cách quãng riêng ngôn ngữ đích: hàng lỗi sai + danh sách từ có độ nhớ | `Cards.dueList`, Practice | có sẵn (thẻ có `tl`) | trung bình |
| P7 | Truyện ngắn A1–B2 có câu hỏi | `story-stage.js`, `build-stories.mjs` | `content/target/<tl>/stories.json` | trung bình |
| P8 | Câu ví dụ có bản dịch 15 ngôn ngữ + âm thanh ja/pt/ko | pipeline dịch + `sentence-audio` (`TL_AUDIO`) | `exTr` | trung bình |
| P9 | Giáo viên, COMBO, "Lỗi cũ" quay lại trong bài đích | `lesson/teacher.js`, engine | – | thấp–trung bình |

Luật cho mọi PR: không viết engine mới, mọi chữ giao diện qua `t()` có đủ 15 ngôn ngữ (ưu tiên khóa đã dịch), UI đổi → ảnh trước/sau cho coordinator, không bỏ gì đang có.

## 4. Chuẩn mới trong score (chỉ nâng)

`scripts/content-score.mjs` thêm trục **"Ngang EN <tl>"** (`parity:<tl>`, trung bình `parity`) với chuẩn `PSTD` cao hơn chuẩn cũ `TSTD`. Trục cũ "Đích <tl>" và sàn cũ giữ nguyên. Sàn trục mới do `--bump` ghi, sau đó chỉ tăng.

| Thành phần | Chuẩn cũ (TSTD) | Chuẩn ngang EN (PSTD) |
|---|---|---|
| từ qua cổng | 3.000 | 5.000 (C1) |
| điểm ngữ pháp | 165 (A1–B2) | 230 (A1–C2) |
| bài tập ngữ pháp | 495 (3/điểm) | 2.300 (10/điểm) |
| giải thích sâu ≥ 400 ký tự | – | 230 điểm |
| câu ví dụ dịch 15 ngôn ngữ | – | 5.000 |
| truyện có câu hỏi | – | 30 |
| cuộc gọi AI | 24 | 48 |
| chủ đề phát âm | 8 | 12 |
| Can-do | 150 | 230 |

Thành phần chưa làm (giải thích sâu, câu dịch, truyện) được đánh dấu "chưa làm" nên không làm đỏ CI khi đang bằng 0. Mỗi PR P2–P8 nâng số đếm của trục này.

## 5. Tiến độ
- [x] P1: thẻ ghi nhớ + xếp câu trong `web/js/espr.js`, dùng `word-arrange.js` (PR này)
- [x] P2 (phần 1): nút "Luyện tập" ở bước từ mới của ngày es/fr/pt → bài trắc nghiệm trong khung bài học (`espr.js` wordItems: chọn nghĩa + điền từ vào câu ví dụ), xong → đánh dấu bước + vào Ôn tập. Còn: ghép cặp, nghe rồi gõ
- [x] 16/12/2026: ja/ko `ready:true` + lộ trình ngày `jad`/`kod` (day-ui shell, mặc định bật; tắt khẩn `ja_shell`/`ko_shell`='0' hoặc `*_kill`='1'), mở 100% mặc định (`config.js` DEFAULTS `ja/ko_course_pct`). 9 nhãn khung bài ja = bản ko đổi "해요체" → "です・ます" (AI-assisted, chưa có người bản xứ kiểm; §6c). Chưa có: phát âm ja/ko (px), xếp lớp, truyện.
- [ ] P3 … P9

## 6. de / zh / fi so với EN và với es/fr (06/12/2026, theo yêu cầu chủ dự án: ngang EN, chuẩn Cambridge-like, sánh Duolingo)

Cờ khoá `de_*`/`zh_*`/`fi_*` TẮT (`ready:false`); chỉ bật khi đạt chuẩn ở bảng này (Spec: `german-course.md`, `chinese-course.md`, `finnish-course.md`). Chuẩn ghi trong `content-score.mjs` (TSTD cổng mở, PSTD ngang EN). Số đếm từ repo, trên main.

| | EN | es (mốc so) | de | zh | fi |
|---|---|---|---|---|---|
| Từ qua cổng (đích 3.000 → 5.000) | 10.683 | 3.068 | 333 (30 + 303; đang chạy lô, ~66–86/lô) | 30 | 30 |
| Điểm ngữ pháp A1–C2 (đích 230) | 300 | 230 | 0 | 0 | 0 |
| Giải thích sâu · bài tập (10/điểm) | 9 bước · ~11 | 143 ký tự · 3 | 0 · 0 | 0 · 0 | 0 · 0 |
| Câu ví dụ dịch 15 ngôn ngữ | có | ✗ | ✗ | ✗ | ✗ |
| Can-do · pron · xếp lớp | đủ | đủ (xếp lớp chưa có màn) | 0 · 0 · 0 | 0 · 0 · 0 | 0 · 0 · 0 |
| Cuộc gọi AI (đích 48) | 60 + 60 + 40 | 29 | 0 | 0 | 0 |
| Lộ trình ngày / `path-ui` | 398 ngày | 230 ngày | ✗ | ✗ | ✗ |
| Truyện · nghe · đọc · viết | 36 · 80 · 728 · 418 | 0 | 0 | 0 | 0 |
| Đề (đúng khung kỳ thi, tự soạn, không chép đề thật) | ~7.000 câu | 192 (DELE) | 0 (Goethe A1–B2: Lesen/Hören/Schreiben/Sprechen) | 0 (HSK 1–4/5) | 0 (YKI: luetun/kuullun/kirjoittaminen/puhuminen) |
| Giọng đọc | Kokoro | Kokoro | Piper thorsten, đạt 20/20 | Piper chaowen (CC0), chưa thử | Piper harri (CC0), chưa thử |
| Riêng ngôn ngữ | – | – | danh từ viết hoa, giống, cách | chữ Hán + pinyin + thanh, bộ đếm | 15 cách, biến cách, hài hoà nguyên âm (không giống) |

**Mở khóa 16/12/2026.** pt/es/fr mở 100% mặc định (`functions/api/config.js` DEFAULTS `*_course_pct='100'`; tắt khẩn `*_kill='1'`, hạ dần `*_course_pct`, Quản trị đặt rõ thì thắng mặc định). Chưa mở: ja/ko (`ready:false`: thiếu lộ trình ngày + trang chủ riêng W4/W7, bản Stitch có ảnh duyệt), de (từ 333/3.000, chưa có lộ trình ngày · xếp lớp · phát âm · cuộc gọi AI), zh/fi (từ 30/3.000, chưa có cuộc gọi AI · phát âm · xếp lớp · lộ trình).

### Thứ tự lấp (tác động lớn nhất trước, mỗi lô 1 PR, nối liên tục)
1. **Kho từ de ≥ 3.000** (đang chạy `target-content` tl=de) rồi **zh/fi** cùng đường (HSK 1–5 từ `complete-hsk-vocabulary` MIT; fi từ thứ hạng tần suất). Mọi thứ khác dựa vào kho từ.
2. **Khung + giáo trình (trước khi viết bài)**: LKF + `grammar-inventory` theo `tl` ở `content/target/<tl>/`, mỗi điểm có `lo` (mục tiêu học), `lkf-check` xanh. Không chép Goethe Wortliste/Profile Deutsch (bản quyền); không ship dữ liệu SA/NC. zh: thêm cột HSK 3.0 từ `complete-hsk-vocabulary` (MIT) để gác cấp.
3. **Ngữ pháp W2**: bài đủ 6 phần: giải thích ≥ 400 ký tự, công thức, ≥ 2 lỗi hay gặp, ≥ 2 ví dụ, "vì sao sai" cho từng lựa chọn nhiễu, ≥ 8 bài đa dạng/điểm; thêm tiêu chí `parity:<tl>` vào `learnability.mjs`. Mục tiêu can-do đầu bài, bài sản sinh tự đánh giá, bài ôn cuối có ngưỡng ghi vào SRS. Bài tập 10/điểm, `gx` 15 ngôn ngữ (Sonnet viết, một phiên khác soát độc lập, cổng QA).
4. **Can-do + phát âm + xếp lớp (W3)**: dùng lại `#/placement` và `espr.js` (P1–P3 cho de/zh/fi), chữ Hán/pinyin cho zh theo mẫu tab chữ ja/ko.
5. **Cuộc gọi + lộ trình ngày (W4)**: ≥ 48 cuộc gọi, `path-ui` theo cấp CEFR/HSK/YKI.
6. **Đề kiểu Goethe/HSK/YKI đủ 4 kỹ năng (W5)**, tự soạn theo khung công khai; truyện, bài đọc/nghe, câu ví dụ có dịch (P7, P8).
7. Mở cờ (W7) chỉ khi: từ ≥ 3.000 qua cổng, ngữ pháp ≥ 165 điểm A1–B2, drills, Can-do, ≥ 24 cuộc gọi, giọng đạt, `parity:<tl>` không thấp hơn sàn, chủ duyệt ảnh UI.

Luật: nguồn mở/giấy phép đúng; không chép đề bản quyền; không nới cổng; UI đổi → ảnh trước/sau gửi chủ duyệt.

## 6b. Bảng khoảng cách zh · de · es so với EN (đo 14/12/2026, đếm từ `content/target/<tl>/`, `scripts/content-score.mjs`)

| Mảng (chuẩn ngang EN, PSTD) | EN | zh | de | es |
|---|---|---|---|---|
| Từ qua cổng (5.000) | 10.683 | **30** (231 nháp chờ duyệt) | **30** (465 nháp chờ duyệt) | 3.068 (thiếu ~1.930) |
| Điểm ngữ pháp A1–B2 / C1–C2 (230) | 300 | 168 / 0 | 176 / 0 | 230 (C1 35, C2 30) |
| Bài tập điền từ (2.300) | 3.258 | 1.680 (73 %) | **528 (23 %)** | 2.300 |
| Giải thích gx: số ngôn ngữ · sâu ≥ 400 ký tự | 9 bước | 15 ngôn ngữ · 168/168 | **1/15 ngôn ngữ (chỉ en)** · 175/176 | 15 ngôn ngữ · **0/230** (1 đoạn ~143) |
| Can-do 15 ngôn ngữ | đủ | 168 mục × 15 | 176 mục × **1** | 230 × 15 |
| Câu ví dụ dịch 15 ngôn ngữ (5.000) | có | 0 | 0 | 0 |
| Truyện ngắn có câu hỏi (30) | 36 | 16 (A1+A2) | **0** | **0** |
| Cuộc gọi AI (48) | 160 | **0** | **0** | 29 |
| Chủ đề phát âm (12) · xếp lớp · lộ trình ngày (`path-ui`) | đủ · có · 398 ngày | 0 · ✗ · ✗ | 0 · ✗ · ✗ | 2 · 40 câu chưa có màn · 230 ngày |
| Đề kiểu kỳ thi (HSK / Goethe / DELE) | ~7.000 câu | **0** | **0** | 192 (DELE/SIELE) |
| Nghe · đọc · viết | 80 · 728 · 418 | 0 | 0 | 0 |
| Lớp giao diện/dịch cho người dùng nói tiếng đó học tiếng Anh | đủ | (zh có UI + explain + content) | **de có**: UI 7.026 chuỗi, explain 7.011, content 5.821; bản ngữ đang rà (zip ChatGPT) | có |

Thứ tự lấp (khoảng cách lớn nhất trước): (1) kho từ zh/de qua tuyến Claude (§7); (2) de: gx 14 ngôn ngữ còn lại + Can-do 14 ngôn ngữ + bài tập 528→2.300 + truyện; (3) zh/de: cuộc gọi, phát âm, xếp lớp, lộ trình, đề; (4) es: giải thích sâu 230 điểm, truyện, đề, cuộc gọi 29→48, phát âm 2→12; (5) câu ví dụ 15 ngôn ngữ cả ba. Truyện zh còn 14 (B1/B2), de 30.

**zh/fi Muse đợt 1 (17/12/2026), nhập dữ liệu thô:** xếp lớp 40 câu (A1–B2 × 10) + cuộc gọi AI 12 (A1/A2/B1 × 4) mỗi ngôn ngữ vào `content/target/<tl>/{placement.json,calls/}`; cổng `placement-pack` (TLS có zh/fi, chưa dựng gói web) và `calls-check --tl zh|fi` (cấu trúc; chỉ còn lỗi "cần ≥ 24 cuộc, thiếu B2/C1" – chưa nối CI tới khi đủ). Chưa có màn/giọng/bản dịch 13 ngôn ngữ. AI-assisted, chưa có giáo viên bản ngữ xác minh độc lập.

**zh/fi Muse đợt 1 – từ + truyện (20/12/2026):** +150 từ/ngôn ngữ vào `muse-pending/<tl>-tu-vung.json` (zh/fi 750 từ chờ CI điền gl 15 ngôn ngữ) và 8 truyện B1/B2/ngôn ngữ vào `muse-pending/<tl>-truyen.json` (chờ dịch tr 13 ngôn ngữ rồi nạp stories.json qua stories-check). Dữ liệu chờ, app/test chưa nạp. AI-assisted, chưa có người bản ngữ kiểm độc lập.

### 6c. Lời giải đề thi dịch sang tiếng Đức (`web/i18n/explain/de.json`, 15/12/2026)
ChatGPT rà 7011/7011 mục (checkpoint `language_review_complete_source_limitations`, 5973 mục đổi), lô theo zip 1–7. Áp vào repo sau kiểm cơ học (`{x}`, số, trích dẫn EN, ô [đáp án]) và Opus giải mù từng mục đối chiếu nguồn; mục làm mất nghĩa/số/`{x}` giữ bản cũ (id ghi trong từng PR). Giới hạn nguồn: 463 mục thiếu bản ghi nguồn (zip 6: 52, zip 7: 411) và ~150 mục ChatGPT gắn cờ "cần đối chiếu câu hỏi gốc" – KHÔNG áp, giữ bản cũ. **Rà bằng AI (ChatGPT + Opus), chưa có giáo viên bản ngữ xác minh độc lập.**

**DE nội dung (`web/i18n/content/de.json`, zip 1: 1050 mục, 663 sửa):** áp 577 sau kiểm cơ học + Opus. Nguồn có vấn đề ChatGPT nêu (cần biên tập viên xem, KHÔNG áp, giữ bản cũ): id 36, 42, 114–128, 159, 163, 200, 234, 235, 259, 260, 263, 270, 295, 296, 311, 317, 437, 456, 508, 527, 529, 532, 535, 611, 642, 655, 669, 729, 730, 750, 799, 815, 893, 913, 928, 962, 975, 998, 1024, 1036 (id = chỉ số trong `LexKite_de_content_ids.json`). Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập.

**DE nội dung zip 2:** áp 463 mục; không áp (nguồn có vấn đề, ChatGPT cờ): 1630, 1656, 1665, 1673, 1680, 1707, 1731, 1732, 1793, 1812, 1813, 1843, 1882, 1935, 2009, 2017, 2067, 2078, 2087, 2099. Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập.

**DE nội dung zip 3:** áp 169 mục; không áp (nguồn có vấn đề, ChatGPT cờ): 2197, 2277, 2282, 2514, 2587, 2729, 2912, 3139. Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập.

**DE nội dung zip 4:** áp 182 mục; không áp (nguồn có vấn đề, ChatGPT cờ): 3179, 3197, 3217, 3284, 3309, 3324, 3377, 3492, 3621, 3679, 3770, 4035, 4043, 4065, 4069, 4083, 4085. Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập.

**DE nội dung zip 5:** áp 416 mục; không áp (nguồn có vấn đề, ChatGPT cờ): 4904, 4913, 4920, 4924, 4939, 4953, 5082, 5089, 5090, 5099, 5111, 5120, 5139, 5147, 5153, 5214, 5247. Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập.

**DE giao diện (UI) master zip 1–7, phần 1+2/2 (tổng 1.728 mục áp: 950 + 778):** gói ChatGPT 2.143 mục đổi (Opus giải mù từng mục; kiểm cơ học token/độ dài); không áp: Opus bác 329 + hoàn lại 4 (tiếng Anh mẫu/trùng EN) + cơ học 82 tổng hai phần. Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập; chưa kiểm hiển thị 390px (chrome-fit chạy trên CI).
**DE nội dung zip 6:** áp 388 mục; không áp (nguồn có vấn đề, ChatGPT cờ): 5273, 5351, 5398, 5411, 5445, 5502, 5519, 5633, 5644, 5650, 5655, 5656, 5700, 5742, 5758. Rà bằng AI, chưa có giáo viên bản ngữ xác minh độc lập.

**DE cloze B1/B2:** +563 câu cho 90 điểm (Sonnet viết 7/điểm, kiểm cơ học: một ___, đáp án trong 4 phương án, why chứa đáp án; Opus giải mù từng câu: nhận 567/584, bỏ 17; bỏ thêm 4 theo drill-quality c/e). Xáo vị trí đáp án đều 25%. AI-assisted, chưa có giáo viên bản ngữ xác minh độc lập.

### 6d. Đo khoảng cách Đích de/zh/fi → 95 (19/12/2026, `node scripts/target/gap.mjs`; ROADMAP #15)
Nguồn số: `content/pipeline/SCORE.md` (một nguồn) + đếm tệp chờ. Điểm mất = trọng số × thiếu; **kho từ qua cổng (30/3.000) mất 33,8 điểm ở cả ba**, mọi thứ còn lại nhỏ hơn.

| | de (40,1) | zh (54,9) | fi (54,9) |
|---|---|---|---|
| Từ qua cổng | −33,8 | −33,8 | −33,8 |
| Cuộc gọi AI (0 · 12 · 12 / 24) | −11,4 | −5,7 | −5,7 |
| Xếp lớp (0 · 40 · 40 / 40) | −9,1 | 0 | 0 |
| Chủ đề phát âm (0 / 8) | −5,7 | −5,7 | −5,7 |
| Ngữ pháp · điền từ · Can-do | đủ | đủ | đủ |
| Lõi `core-*` chờ duyệt (không tính vì `status≠reviewed`; đủ 15 nghĩa·IPA·ví dụ) | 465 từ | 231 | 266 |
| Muse chờ dịch (`muse-pending/`) | 941 | 600 | 600 |

Đường lên 95: (1) **duyệt lõi** + dịch `muse-pending` qua CI (de ≈ 1.400, zh ≈ 830, fi ≈ 870 từ); (2) gói Muse chữ từ mới `MUSE-CHU_lang-<tl>-1` (600 từ/ngôn ngữ, nạp bằng `scripts/muse/ingest-lang-words.mjs`, test `muse-lang-words`) → khoảng 2.000+ từ mỗi ngôn ngữ; (3) còn thiếu tới 3.000: lô sau cùng khuôn; (4) de: cuộc gọi 24 + xếp lớp 40 (`placement-build`) + phát âm 8; zh/fi: cuộc gọi B2/C1 12 + phát âm 8. Chưa bật `ready:true`: chờ điểm ≥ 95 và cờ 50→100 %.

## 7. Tuyến Claude cho kho từ (06/12, khi hạn mức Gemini/Groq nghẽn: 24 từ/100 phút)
`gen.mjs --ext-out f` dựng lô ứng viên (lemma qua kaikki, chống trùng, kèm lời nhắc soạn/chấm/dịch ngược của bảng `tl-gen.mjs`), không gọi AI. Phiên Claude: Sonnet soạn mục (lô 50–100), hai phiên chấm mù tách biệt (khác phiên, ưu tiên khác mô hình) + một phiên dịch ngược, ghi vào `content/target/<tl>/ext/in-NN.json` (`drafts`, `auditA`, `auditB`, `bt`, `models`). Dispatch `target-content` với `ext=<đường tệp>` chạy `gen.mjs --ext-in`: ĐÚNG cổng cũ (LanguageTool 0 lỗi → ngưỡng giám khảo ≥ 4 cả hai → dịch ngược đủ 13 ngôn ngữ → `validate` → trùng lemma → IPA espeak → Wiktionary), không vòng sửa, không nới ngưỡng. `qa.judges` ghi tên mô hình thật. Tệp thiếu `auditA/auditB/bt` → ai-pool chấm (giám khảo khác họ người soạn: cf2/gemini; chế độ "chỉ có bản soạn"). Giám khảo cùng họ với người soạn là điểm yếu so với đường ai-pool → bù bằng LanguageTool + Wiktionary tự kiểm (de) và mẫu soát ≥ 5 %. Tệp `ext/` chỉ nằm ở nhánh dispatch, không vào PR dữ liệu.
Chạy cục bộ chỉ dựng ứng viên: `NODE_USE_ENV_PROXY=1 node scripts/target/gen.mjs --tl de --n 60 --ext-out <tệp>`.
