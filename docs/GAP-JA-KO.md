# GAP-JA-KO – bảng khoảng cách ja/ko so với tiếng Anh (đo trên main f569b0fb6, 06/12/2026)

> TL;DR: Số đo thật (lệnh/tệp ghi từng bảng) của khóa tiếng Nhật (ja) và tiếng Hàn (ko) so với tiếng Anh (en) làm chuẩn. Khoảng trống lớn nhất: đọc hiểu (ja 0, ko 60 câu trong đề), nghe có hiểu (ja chỉ chép chính tả, ko chưa có audio), lộ trình/UI ko (chưa có gói `web/packs/tl/ko`, `kod`/`kop`), giải thích ngữ pháp sâu. Cuối file: 8 lô PR xếp thứ tự. Chỉ là bản đo + kế hoạch, không viết nội dung/mã. Đọc khi chọn việc kế tiếp cho ja/ko.

Điểm ưu tiên P (0–10) = 2 × tác động (1–5, tới mức "ngang Cambridge/Duolingo") ÷ công sức (1–5). Gap = en − tl (hoặc "—" nếu không so được). Tên mục khác trục: ja N5..N1 ≙ A1..C1; ko TOPIK 1..6 ≙ A1..C2 (`topik` 1–2 = TOPIK I, 3–6 = TOPIK II).
Đo bằng: S = `reports/content-stats.json` (en, do `scripts/test/content-check.mjs --json`), SC = `content/pipeline/SCORE.md` (`npm run content:score`), nút lệnh node nhẹ đọc `content/target/{ja,ko}/*` (ghi ở từng bảng).

## 0. Cập nhật 14/12/2026 – số đo mới (main sau #4198; thay các số cũ ở §1–§5 khi mâu thuẫn)
Đo bằng node/python đọc thẳng tệp (lệnh ở cuối bảng). en = `reports/content-stats.json` (SC). Khoảng cách = en − tl; "tiến" = so với bảng 06/12.
| # | Vùng | en | ja | ko | Ghi chú / tiến | Cần ChatGPT? |
|---|---|---|---|---|---|---|
| 1 | Đọc hiểu đoạn (đề) | 2.700 câu | 163 đoạn · 248 câu (N3 lô 5, N2 lô 7, N1 lô 5; 0 → 248) | 50 đoạn · 103 câu (TOPIK II ×5 lô) | ja: kho Aozora đã dùng hết đoạn N1 vừa/dài, cần tác giả mới; ko: soạn gốc (không vướng bản quyền) | Không |
| 2 | Nghe (đề) | 2.270 | 120 câu chép chính tả (24/cấp); chưa nghe-hiểu | 60 câu soạn, CHƯA đóng gói, chưa audio (giọng Supertonic F1/M1 đã chốt) | không đổi | Không (audio = CI) |
| 3 | Từ vựng (mục) | 9.634 | 3.619 (gap 6.015) | 2.878 (gap 6.756; A1 526 · A2 1.406 · B1 588 · B2 298 · C1 49 · C2 11) | không đổi từ 06/12; ko B2/C1 mỏng nhất | Nên (ChatGPT duyệt nghĩa ×15) |
| 4 | Ngữ pháp: điểm · cloze | 300 điểm; 2.072 trắc nghiệm | 302 · 1.812 | 260 · 1.560 (180 → 260 điểm; cloze 540 → 1.560) | ko tăng 80 điểm từ 06/12 (6 cloze/điểm, ngang ja); ko còn thiếu 42 điểm so với ja, C1 chỉ 25 (ja 39) | Duyệt cloze |
| 5 | Giải thích sâu ≥400 ký tự · "vì sao sai" (ow) | 230/230 | 40/302 · ow 10/302 | 260/260 · ow 260/260 | ja CÒN 262 điểm chưa sâu, chưa ow ×15 ngôn ngữ = khoảng cách lớn nhất về chất lượng giải thích | Không (Opus/Sonnet) |
| 6 | Gói app (word json, `gx-*.js`, `px-*.js`, ngày `dy`) | đủ | word 15/15 · gx 16/16 · px 16/16 · dy 16/16 | word 0 · gx 0 · px 0 · dy 16/16 | `ready:false` cả ja và ko (`web/js/target.js`) | Không (kỹ thuật) |
| 7 | Bảng chữ (kana / Hangul) | – | kana + kanji N5–N1 | chưa có màn Hangul (chỉ `pron.json`, `ko-hangul.mjs`) | – | Không |
| 8 | Cuộc gọi AI / roleplay | 60 | 24 | 25 | 40 tình huống Play & Speak dùng chung en | Không |
| 9 | Truyện có câu hỏi | 36 | 0 | 0 | cần truyện gốc ngắn theo cấp | Không |
| 10 | Viết · Nói (đề) | ≈ 480 · 300 | 20 · 20 | 8 · 0 | chấm máy chưa có cho ko | Không |
| 11 | UI (path-ui, hiện đề) | đủ | có | có (`path-ui.json`) | – | – |
Lệnh đo: node/python đọc `content/target/<tl>/core-*.json` (`jlpt`/`topik`), `grammar-inventory.json`, `drills.json`, `gx/en.json` (`x` ≥400; `ow`), `content/exams/{ja,ko}/…`, `web/packs/tl/<tl>/`.

### Thứ tự lấp (khoảng cách lớn nhất trước, ưu tiên việc KHÔNG cần ChatGPT)
1. **ja giải thích sâu + ow** (262 điểm): quy trình ko lô 21–27 (EN → Opus giải mù cloze → dịch ×14), lô 30 điểm/PR.
2. **Đọc hiểu**: ja N2/N1 với tác giả mới (Aozora; 岡本綺堂, 幸田露伴, 国木田独歩 …); ko TOPIK II soạn gốc 10 đoạn/lô.
3. **ko ngữ pháp** tiếp (C1 25 → ≥39 như ja; lô 28+).
4. **Gói ko** (word/gx/px json) để bật cờ — việc kỹ thuật CI, không tốn token nội dung.
5. **Nghe ko**: đóng gói 60 câu + audio Supertonic (CI).
6. **Từ vựng ko B2/C1** (298/49) và ja N1/N2: cần ChatGPT duyệt nghĩa ×15.
7. Truyện gốc ja/ko; roleplay ja/ko lên 60.
Gói ChatGPT đã chuẩn bị: `LexKite_KO_cloze_fix.zip` (cloze ko lô 21–26: 312 câu, 3 phần × 104 dòng; trả JSON "chỉ mục đổi").

## 1. Từ vựng (số mục/cấp)
Lệnh ja/ko: node đếm `words[]` mọi `content/target/<tl>/core-NN.json` theo `jlpt`/`topik` (cả hai 100 % `reviewed`). en: S "Từ vựng (mục)".
| Cấp | en | ja | ko | gap ja | gap ko | P |
|---|---|---|---|---|---|---|
| A1 (N5 / TOPIK1) | 827 | 530 | 526 | 297 | 301 | 3 |
| A2 (N4 / TOPIK2) | 1.103 | 374 | 1.406 | 729 | −303 | 3 |
| B1 (N3 / 3) | 2.052 | 1.304 | 588 | 748 | 1.464 | 5 |
| B2 (N2 / 4) | 2.980 | 977 | 298 | 2.003 | 2.682 | 6 |
| C1 (N1 / 5) | 2.473 | 434 | 49 | 2.039 | 2.424 | 5 |
| C2 (— / 6) | 199 | – | 11 | – | 188 | 1 |
| Tổng | 9.634 (8.193 từ khác nhau) | 3.619 | 2.878 | 6.015 | 6.756 | 6 |
SC: Đích ja 3.649/3.000 (100), Đích ko 2.908/3.000 (97 %; lệch với đếm tệp ≈ 30 mục do cổng tính thêm). Tham chiếu ngoài (ước lệ phổ biến, không đo ở repo): TOPIK II ≈ 6.000 từ, JLPT N1 ≈ 10.000.

## 2. Ngữ pháp (điểm × cloze × giải thích)
Lệnh: node đọc `content/target/<tl>/grammar-inventory.json` (`points[].level`) và `drills.json` (`cloze{}` gắn id điểm), `gx/en.json`. en: S "Ngữ pháp – trắc nghiệm/tự luận", SC "Ngữ pháp" (300 điểm; bài 112).
| Cấp | en trắc nghiệm / tự luận | ja điểm · cloze | ko điểm · cloze | P |
|---|---|---|---|---|
| A1 | 185 / 261 | 52 · 312 | 44 · 132 | 2 |
| A2 | 316 / 280 | 58 · 348 | 44 · 132 | 2 |
| B1 | 650 / 598 | 77 · 462 | 44 · 132 | 4 |
| B2 | 511 / 553 | 76 · 456 | 38 · 114 | 5 |
| C1 | 290 / 240 | 39 · 234 | 10 · 30 | 6 |
| C2 | 120 / 143 | 0 | 0 | 2 |
| Tổng | 2.072 / 2.075 (+300 điểm) | 302 · 1.812 | 180 · 540 (190 sau #3360, chưa trên main) | – |
- Chỉ có MỘT dạng bài (cloze 4 lựa chọn, 3/điểm) cho ja/ko; en có thêm tự luận. Bài giảng gắn điểm: en 221/300 (SC); ja 0/302, ko 0/180 (trường `lessons` rỗng, đếm bằng node).
- Giải thích sâu ≥ 400 ký tự (SC "Ngang EN"): ja 30/230 (13 %), ko 22/230 (10 %); en chuẩn 230/230. Bài tập 10/điểm: ja 1.812/2.300 (79 %), ko 540/2.300 (23 %). P: ko cloze 6, giải thích sâu 5.

## 3. Bài học / đơn vị lộ trình
| Mục | en | ja | ko | P |
|---|---|---|---|---|
| Đơn vị lộ trình có bài | 11 đơn vị `content/lesson/path-nodes.json`; 112 bài ngữ pháp (SC) | gói ngày `web/packs/tl/ja/drill/dy.js`: 302 ngày ngữ pháp + 24 cuộc gọi + 8 phát âm | không có `dy.js` | 8 |
| Bài tương tác bảng chữ | – | `web/packs/tl/ja/kana.js`, `kana-ui.js`, `kanji-N1..N5.js` | chỉ `scripts/target/ko-hangul.mjs` (thư viện), chưa dữ liệu nét/màn Hangul (W1a, `docs/specs/korean-course.md` §9) | 6 |

## 4. Đề thi (số câu, 4 kỹ năng)
Lệnh: node đọc gói `web/packs/tl/ja/drill/x-N*.js` (4 đề/cấp) + `content/exams/ja/tasks.json`; `content/exams/ko/sets/*.json` (4 bộ). en: S/SC "Đề thi".
| Kỹ năng | en (IELTS+TOEIC+TOEFL) | ja JLPT N5–N1 (5 cấp) | ko TOPIK I–II | gap | P |
|---|---|---|---|---|---|
| Đọc hiểu đoạn | 2.700 câu (IELTS AC 800, GT 400, TOEIC 1.000, TOEFL 500) | 0 (chỉ 200 câu điền từ/ngữ pháp = 40/cấp; spec `japanese-reading.md` chưa code) | 60 câu đọc (4 bộ × 15) | ja −2.700; ko −2.640 | 9 |
| Nghe | 2.270 (IELTS 800, TOEIC 1.000, TOEFL 470) | 120 câu chép chính tả (24/cấp), chưa có nghe-hiểu | 60 câu nghe (4×15) đã soạn nhưng KHÔNG đóng gói: chưa audio | ja −2.150; ko −2.270 | 8 |
| Viết | ≈ 482 (IELTS 280, TOEFL 212; +TOEIC S&W 190) | 20 đề (4/cấp, chấm regex tại máy) | 8 đề (51–54 × 2 bộ TOPIK II, không chấm máy) | ≈ −460 | 4 |
| Nói | TOEFL 300 (+TOEIC S&W) | 20 đề (4/cấp) | 0 | ko −300 | 4 |
| Đề đủ bài thử | Cambridge 30 (6/cấp, 5 cấp) | 20 bộ cloze+nghe (4/cấp) | 4 bộ (2 TOPIK I, 2 TOPIK II) | – | 6 |
Ngưỡng đạt: cả `content/exams/ja/spec.json` và `ko/spec.json` để `pass: null` (UI chỉ báo %), nên "đạt/trượt" chưa có (cố ý, không đoán số).

## 5. Bài đọc, truyện, nghe/audio
| Mục | en | ja | ko | P |
|---|---|---|---|---|
| Bài đọc (SC "Đọc: bài") | 728/600 | 0 | 0 | 9 |
| Đọc ngắn A1–C2 (SC) | 619 (128/80/75/87/84/165) | 0 | 0 | 7 |
| Truyện ngắn có câu hỏi (SC "Ngang EN") | `content/stories` 36 tệp | 0/30 | 0/30 | 5 |
| Cuộc gọi AI (SC) | 60 | 24 | 25 | 3 |
| Tình huống Play & Speak | 40 (`content/situations`) | dùng chung en | dùng chung en | 2 |
| Audio Kokoro dựng sẵn | 100 % mọi nhóm (`web/audio/coverage.json`) | giọng `jf_alpha`/`jm_kumo` đã khai (`scripts/word-audio/tl-voices.json`); độ phủ tl CHƯA đo (`coverage.mjs` chỉ đo nhóm en) | `voices: []` – chưa chọn nguồn TTS ko (Kokoro không có giọng ko) | 8 |

## 6. Lộ trình / UI (có cho en hoặc es/fr/pt, thiếu cho ja/ko)
| Màn / tệp | en | ja | ko | P |
|---|---|---|---|---|
| Đường ngày `#/practice/<tl>d` (`web/cpack/es-app/day-ui.js` bảng TX chỉ có es/fr/pt) | có (home) | gói `dy` có, KHÔNG có dòng trong day-ui | không gói, không dòng | 8 |
| Phát âm `<tl>p` (`web/cpack/es-app/pron-ui.js`: es/fr/pt) | có | gói `px-*.js` có, chưa nối UI | chưa | 6 |
| Thi `#/practice/jax`, `#/practice/kox` (`exam-ui.js` `TX.ja`/`TX.ko`) | có | có (cloze+nghe+viết/nói) | có (chỉ đọc + viết 51–54; không nghe) | – |
| Ô học từ/lộ trình: `path-ui.json` | có (es/fr/pt) | `content/target/ja/path-ui.json` (copy fr) | KHÔNG có `content/target/ko/path-ui.json` | 7 |
| Gói tl: `cl.js`, `dr.js`, `gx-*`, `px-*`, từ | – | đủ ở `web/packs/tl/ja/` | chỉ `drill/x-*` + `x-ui-*` | 8 |
| Bật cho người dùng (`web/js/target.js`) | – | `ready:false` dòng 13 (cờ `ja_course`) | `ready:false` dòng 24 (cờ `ko_course`) | 4 |
| Onboarding / chọn ngôn ngữ (`web/cpack/tl-app/tl-pick.js`, bước `lang` ở onboard.js) | có | dùng chung | dùng chung | – |
Ngân sách hiện có (`node scripts/test/size-budget.mjs`): web/js còn 34 KB, khung gz còn 1 KB (⇒ lô nào cũng không đụng `web/js`), web/cpack còn 391 KB (trần PR = mốc bot 20.627.516 B + 400.000 B, `scripts/lib/cpack-floor.mjs`); dữ liệu ngoài cpack ở `web/packs/tl/*` (lazy) không tính trần cpack nhưng vẫn tự giới hạn ≤ 400 KB/PR.

## 7. Điểm nội dung (SC, 06/12/2026)
| Vùng | en | ja | ko | gap | P |
|---|---|---|---|---|---|
| Tổng | 92 | – | – | – | – |
| Đích (A1–B2, cổng 15 ngôn ngữ) | – (chuẩn 100) | 100 | 99 | 0 / 1 | 1 |
| Ngang EN (C1/C2 như en) | 100 | 49,7 | 35,7 | 50,3 / 64,3 | 8 |
| ↳ từ qua cổng (C1) | 5.000 | 3.649 | 2.908 | 1.351 / 2.092 | 6 |
| ↳ điểm ngữ pháp A1–C2 | 230 | 302 | 180 | 0 / 50 | 3 |
| ↳ bài tập ngữ pháp (10/điểm) | 2.300 | 1.812 | 540 | 488 / 1.760 | 6 |
| ↳ giải thích sâu (≥ 400 ký tự) | 230 | 30 | 22 | 200 / 208 | 5 |
| ↳ câu ví dụ dịch 15 ngôn ngữ | 5.000 | 0 | 0 | 5.000 | 3 |
| ↳ truyện ngắn có câu hỏi | 30 | 0 | 0 | 30 | 5 |
| ↳ cuộc gọi AI | 48 | 24 | 25 | 24 / 23 | 3 |
| ↳ chủ đề phát âm | 12 | 8 | 8 | 4 | 2 |
| ↳ Can-do A1–C2 | 230 | 187 | 180 | 43 / 50 | 3 |
Ngang EN ja/ko KHÔNG có dòng "đọc hiểu / nghe / thi" nên điểm này không phản ánh khoảng trống ở §4–§5: nên thêm dòng đo (xem lô 1, spec `japanese-reading.md` §5: "JLPT 読解" 150 đoạn).

## 8. Chuẩn giáo trình ja/ko (rà soát 6/12)
Lệnh/tệp: `node scripts/content-qa/lkf-check.mjs` (en: 585 mục tiêu, `lo` 12.421/12.421); node đọc `content/target/{ja,ko}/grammar-inventory.json`, `gx/en.json`, `drills.json`; `reports/learnability.json` (`node scripts/content-qa/learnability.mjs`); `scripts/content-score.mjs` (`parity:<tl>`, `PSTD`). Regex "nhắc lỗi/công thức" chỉ là cận trên thô, không thay thước có cấu trúc.
| Chuẩn | en | ja | ko | gap / P |
|---|---|---|---|---|
| (1) LKF + `lo` theo `tl`: điểm có `lo` trỏ `content/framework/lkf.json` | grammar 112/112 bài có `lo` (lo-map); inventory 295/300 có `lessons` | ✅ 302/302 (`content/target/ja/lo-map.json`; can-do 15 ngôn ngữ 302/302) | ✅ 190/190 (`content/target/ko/lo-map.json`; can-do 15 ngôn ngữ 190/190) | xong cho ja + ko: `lkf-check --tl <tl>` (nhóm theo `tl`, test `scripts/test/lkf.mjs`, vào `suite.txt` + `sources.json`); P 8 |
| (2a) giải thích ≥ 400 ký tự | 112 bài đủ 9 bước (TARGET-PARITY §1) | 40/302 (lô 0 +10; trung vị 226 ký tự) | 42/190 (32 trước lô 0, +10) | 262 / 148 điểm; lô 10 điểm/tl ([spec](specs/grammar-6part-tl.md)); P 6 |
| (2b) công thức riêng · ≥ 2 lỗi hay gặp · ≥ 2 ví dụ | bước "Ghép công thức/Bắt lỗi/Cách dùng" | trường có cấu trúc (`formula`, `mistakes`, `examples` ở inventory; `mw` ở gx 15 ngôn ngữ): 10/302 | 10/190 | `grammar-6part.mjs --tl` (chưa chuyển = đếm); P 7 |
| (2c) "vì sao sai" từng nhiễu | `learnability` g = 92,5 % (grammar) | `ow` từng phương án nhiễu × 15 ngôn ngữ: 10/302 điểm (60 cloze) | 10/190 (30 cloze) | P 7 |
| (2d) ≥ 8 dạng bài | 7 dạng lesson + chính tả, sửa lỗi, nghe… (TARGET-PARITY §1) | 1 (cloze) | 1 (cloze) + đọc TOPIK | 7 dạng so với 1; luật ≥ 8 bài + 7 dạng CHỈ BÁO CÁO tới khi có engine bài tập tl (lô 4); P 8 |
| `parity:<tl>` / learnability áp cho tl | grammar 97,3 · tổng 94,5 (112 bài) | CHƯA có: 0 bài được chấm (`learnability.mjs` chỉ đọc kho en); `parity:ja` deep 40/230 + dòng "6 phần" 10/230 (trọng số 0) | deep 42/230 + "6 phần" 10/230 | thêm tiêu chí vào `parity:<tl>`, chỉ cộng, đo đạt/230 điểm (en chuẩn PSTD 230); P 8 |
| (3a) can-do đầu bài | `can_do_en` + `lo` mỗi bài | dữ liệu có (302), bài/UI chưa hiện (chưa có route lesson ja) | dữ liệu có (180), chưa UI | P 6 |
| (3b) bài sản sinh tự đánh giá | grammar j = 100 % (112/112) | 0 bài | 0 bài | P 6 |
| (3c) bài ôn cuối có ngưỡng → SRS | b (lặp giãn cách) 100 % grammar; vocab 83,8 | chỉ nhãn "Thêm {n} từ vào Ôn tập" ở gói ngày `dy` (từ, không ngưỡng); 0 bài | 0 | P 6 |
Thước phủ ngữ pháp ja (chỉ đo, không sao chép): đối chiếu 302 điểm (N5 52 · N4 58 · N3 77 · N2 76 · N1 39, tính từ `jlpt`) với danh mục OpenJLPT (người giao ghi CC BY-SA; kiểm lại giấy phép ở CI trước khi dùng) bằng một script chỉ chạy trên CI, ra số điểm thiếu/dư theo cấp; KHÔNG chép lời giải thích hay câu ví dụ vào repo, không đưa vào bản phát hành. Chưa đo hôm nay (cần tải danh mục trên CI). 読解 giữ đúng spec #3361 (lô 0–2 như bảng dưới).

## 9. Thứ tự lấp (8 lô, mỗi lô = 1 PR nhỏ; cập nhật 6/12 sau rà soát chuẩn giáo trình)
Mọi lô: dữ liệu tối đa ~400 KB, `web/js` +0, nguồn văn bản chỉ từ giấy phép mở hoặc viết gốc bởi người (AI chỉ soạn câu hỏi/đáp án/giải thích); KHÔNG chép đề thi/sách có bản quyền. Ước byte: từ ≈ 950 B/mục (ja core-05: 195.529 B/207 từ), cloze ≈ 235 B (ja `drills.json` 425.967 B/1.812), giải thích ≈ 6 KB/điểm × 15 ngôn ngữ (gói gx ja 2,1 MB/302), đề TOPIK ≈ 98 KB/bộ.
| # | Lô | Tệp chính | Ước byte | Nguồn | P |
|---|---|---|---|---|---|
| 1 | ja 読解 lô 0: cổng + phần `dk` + 10 đoạn N2 (≈ 25 câu), đúng spec #3361 | `scripts/target/exam-ja-reading.mjs` (mới), `scripts/test/ja-reading.mjs`, hook `EXT.ja.extra` ở `exam-es-lib.mjs`, `web/cpack/es-app/exam-ui.js` (+≤ 1 KB), `content/exams/ja/ui.json`, `content/exams/ja/reading/N2-1.json` + `CREDITS.md` + `src/*.txt`, `web/packs/tl/ja/drill/x-N2-dk.js` | 100–150 KB (cpack +≤ 1 KB) | Aozora (công cộng), ja.wikipedia/Wikisource (CC BY-SA) | 9 |
| 2 | LKF + `lo` theo `tl` cho ja (302) + ko (180); lkf-check chạy theo `tl` | `scripts/content-qa/lkf-check.mjs`, `content/framework/lo-map.json` (hoặc `content/target/<tl>/lo-map.json`), `content/target/{ja,ko}/grammar-inventory.json` (thêm `lo`), `scripts/test/lkf.mjs` | 40–90 KB | gắn `lo` vào mục tiêu LKF tự soạn; không chép khung ngoài | 8 |
| 3 | Chuẩn bài ngữ pháp 6 phần: trường có cấu trúc (công thức, ≥ 2 lỗi, ≥ 2 ví dụ, `why` từng nhiễu) + tiêu chí vào `parity:<tl>`/learnability + 10 điểm mẫu mỗi ngôn ngữ (mở rộng dần, mỗi PR ≤ 400 KB) | `scripts/content-qa/learnability.mjs`, `scripts/content-score.mjs` (chỉ cộng), `content/target/{ja,ko}/gx/*.json`, `drills.json`, `scripts/target/drill-pack.mjs` | 150–300 KB | viết gốc (lô mẫu 10 điểm × 2 tl × 15 ngôn ngữ ≈ 120–200 KB) | 8 |
| 4 | ko nối UI + khung bài: `path-ui.json`, gói `cl/dr/dy/px`, dòng `ko`/`ja` ở day-ui/pron-ui, bài có can-do đầu bài + tự đánh giá + ôn cuối ngưỡng vào SRS (dùng lại engine en) | `scripts/target/ja-pathui-build.mjs` (mẫu), `content/target/ko/path-ui.json`, `scripts/target/tl-pack.mjs`, `web/packs/tl/ko/*`, `day-ui.js`, `pron-ui.js` (cpack +≈ 3–10 KB) | 150–300 KB (gx ko ≈ 1 MB nên tách thêm 2 PR theo cấp) | dữ liệu sẵn có của repo | 8 |
| 5 | ja 読解 lô 1: +20 đoạn N2 → 30 (đúng spec; gộp lô 1–2 vào một tệp, 38 câu) | `reading/N2-2.json`, `src/*.txt`, `x-N2-dk.js`, `CREDITS.md` | ≈ 166 KB gói | như lô 1 | 8 |
| 6 | ko 읽기 (TOPIK II): spec ngắn + dùng lại cổng lô 1 + 10 đoạn | `docs/specs/korean-reading.md` (mới), `scripts/target/exam-ko-reading.mjs` hoặc tổng quát hóa lô 1, `content/exams/ko/reading/*.json`, `web/packs/tl/ko/drill/x-TOPIK2-dk.js`, `exam-ui.js` `TX.ko` | 80–140 KB (cpack +≤ 1 KB) | ko.wikipedia (CC BY-SA), Wikisource ko (công cộng); phụ thuộc lô 1 | 8 |
| 7 | ja 聴解 nghe-hiểu +40 câu (N4–N2, kịch bản viết gốc) | `content/exams/ja/listen/*.json`, `scripts/target/exam-ja.mjs`, `x-N*.js`, audio Kokoro `jf_alpha`/`jm_kumo` dựng trên CI | 100–160 KB (+audio ngoài repo) | viết gốc, Kokoro | 7 |
| 8 | ko 듣기: chọn TTS ko cho phép (ghi `tl-voices.json`) + đóng gói nghe 60 câu | `scripts/word-audio/tl-voices.json`, `scripts/target/exam-ko.mjs`, `x-TOPIK1/2.js` | ≤ 100 KB (+audio) | nguồn TTS phải rà giấy phép trước; chưa chọn | 7 |
Còn lại sau top 8: ko ngữ pháp C1–C2 (+15 điểm + 45 cloze, mẫu #3354; ≈ 90–130 KB), giải thích sâu 40 điểm (gộp dần vào lô 3); thước đối chiếu OpenJLPT trên CI; ko từ ≥ 3.000 (+~120 từ ≈ 115 KB) và TOPIK II sâu; ja từ N1/N2 (+200 ≈ 190 KB); ko cloze thêm; bộ đề TOPIK 3–4; ja 読解 N1/N3–N5; câu ví dụ dịch 15 ngôn ngữ; bài giảng gắn điểm (`lessons`); dòng đo "đọc hiểu/nghe" vào `scripts/content-score.mjs` (chỉ cộng, không đổi trọng số).
Phụ thuộc: lô 1 là điều kiện của lô 5, 6 (cổng + UI `dk`); lô 2 trước lô 3 (`lo` cho tiêu chí mới); lô 3 trước lô 4 (khung bài dùng trường mới); lô 8 chặn nghe ko (ô nghe ẩn tới khi có audio); lô 4 xong trước khi bật `ko_course`. Xem `docs/specs/japanese-reading.md` (đang ở nhánh `claude/ja-reading-spec`, chưa trên main; bản ở đó đã duyệt #3361).
