# Chất lượng nội dung ngôn ngữ đích: rubric, mẫu kiểm và lỗi hệ thống (06/12/2026)

> TL;DR: [TARGET-PARITY](../TARGET-PARITY.md) đo số lượng; tài liệu này đo chất lượng. Chấm tay 225 mục (es 51, fr 52, pt 39, ja 41, ko 42) cộng thống kê máy trên toàn bộ 5.681 câu điền từ và 17.107 từ. Tiếng Nhật và Pháp sạch nhất; tiếng Bồ và Hàn có lỗi hệ thống: câu có hai đáp án đúng bị che bằng phương án nhiễu "làm hỏng", phương án nhiễu không phải từ thật, và câu "Can do" sinh theo khuôn sai nghĩa (pt 82/170, ko 154/190). Chín lỗi hệ thống, bảy brief sửa; cổng mở rộng ngay trong `scripts/target/drill-pack.mjs`, không thêm workflow.
> Đọc khi: viết, sửa hoặc duyệt nội dung `content/target/**`.

Nguồn: main `ded894f`. Mẫu lấy bằng hạt giống cố định theo ngôn ngữ (rải đều theo thứ tự điểm ngữ pháp A1→C2), script và kết quả thô ở thư mục ghi chú chung `target-quality-0612/`. Mẫu tay nhỏ: tỉ lệ dưới đây là ước lượng để xếp ưu tiên, không phải số đo chính thức; brief Q1 đo lại trên 200 mục mỗi ngôn ngữ.

## 1. Rubric

Chuẩn tham chiếu: nguyên tắc viết câu hỏi của các kỳ thi chuẩn hoá (một đáp án đúng, phương án nhiễu hợp lý, đo đúng cấu trúc) và cách bài học ngắn của các app lớn trình bày (câu tự nhiên, đủ ngữ cảnh, phản hồi giải thích được). Không chép đề hay danh mục của bên nào.

**Câu điền từ / trắc nghiệm** – mỗi tiêu chí 0–2 điểm.

| # | Tiêu chí | 2 điểm khi |
|---|---|---|
| R1 | Đáp án đúng | đáp án ghi trong tệp là đúng, chính tả chuẩn |
| R2 | Duy nhất | không phương án nào khác tạo thành câu đúng ngữ pháp và hợp nghĩa |
| R3 | Phương án nhiễu | là từ/dạng có thật, cùng loại với đáp án, mỗi cái ứng với một lỗi người học hay mắc |
| R4 | Tự nhiên | người bản xứ sẽ nói/viết như vậy; nhất quán biến thể (es-419, pt-BR…) |
| R5 | Đúng cấp | cấu trúc và từ vựng trong câu không vượt cấp của điểm ngữ pháp |
| R6 | Đo đúng điểm | chọn đúng đòi hỏi chính kiến thức của điểm đó, không phải mẹo loại trừ |
| R7 | Hỗ trợ | bản dịch đúng, không lộ đáp án; có lời giải thích vì sao |
| R8 | Kỹ thuật | một chỗ trống, phủ trọn một từ hoặc hình vị; 4 phương án; câu ≥ 5 từ từ A2 trở lên |

Đạt: R1 = 2 và R2 = 2 (bắt buộc) và tổng ≥ 13/16. Đích phát hành: ≥ 95 % mục đạt, 0 lỗi R1 trong mẫu 200.

**Từ vựng**: W1 từ gốc, từ loại, giống, số nhiều đúng · W2 phát âm (IPA/kana/romaja) đúng · W3 nghĩa đúng ở từng ngôn ngữ giao diện và khớp nghĩa của câu ví dụ · W4 ví dụ tự nhiên, đúng cấp · W5 phù hợp (không tên riêng, không từ nhạy cảm trong danh sách lõi) · W6 nhất quán (dạng trích dẫn, hệ chữ). Đạt: W1–W3 đủ, không vi phạm W5.

**Điểm ngữ pháp**: P1 tên đúng · P2 câu "Can do" cụ thể và đúng với điểm đó · P3 ví dụ đúng · P4 có công thức, lỗi hay gặp, ≥ 3 ví dụ.

## 2. Thống kê máy (toàn bộ dữ liệu)

| | es | fr | pt | ja | ko |
|---|---|---|---|---|---|
| Câu điền từ | 2.090 | 699 | 510 | 1.812 | 570 |
| Câu / điểm | 3–10 | 3 | 3 | 6 | 3 |
| Đáp án ở vị trí đầu | **40 %** | **47 %** (cuối: 7 %) | 25 % | 26 % | 29 % |
| Phương án nhiễu lệch số từ so với đáp án | 15 % | 15 % | **26 %** | 0 % | 2 % |
| Chỉ có 3 phương án | 219 | 6 | 5 | 1 | 0 |
| Câu ≤ 3 từ | 15 | 10 | **56** | – | – |
| Trường `en` là lời giải thích (lộ đáp án) thay cho bản dịch | **97** | 0 | 0 | 37 | 4 |
| "Can do" sinh theo khuôn | 0/230 | 0/233 | **82/170** | 0/302 | **154/190** |
| Điểm có công thức + lỗi hay gặp | không | không | không | có | có |
| Từ lõi | 3.038 | 3.033 | 4.539 | 3.619 | 2.878 |
| Nghĩa tiếng Đức của danh từ viết thường | 21 | 6 | 39 | **250** | **235** |
| Nghĩa tiếng Trung có chữ phồn thể | 0 | 0 | 0 | 21 | 6 |
| Từ không có cấp CEFR | tất cả | tất cả | tất cả | (có JLPT) | (có TOPIK) |

Chưa xác minh: phương án có được xáo lúc chạy hay không. Nếu có, dòng "vị trí đầu" vô hại; nếu không, người học đoán được.

## 3. Kết quả chấm tay

| | es | fr | pt | ja | ko |
|---|---|---|---|---|---|
| Câu điền từ đã chấm | 29 | 30 | 29 | 31 | 32 |
| Có đáp án đúng thứ hai (R2) | 1 | 0 | **4** | 0–1 | 2 |
| Phương án nhiễu không phải từ thật / bị làm hỏng (R3) | 1 | 1 | **5** | 1 | **≥ 8** |
| Lệch cấp (R5) | 0 | 1 | 0 | 1 | 0 |
| Lộ đáp án qua `en` (R7) | 1 | 0 | 0 | 0 | 1 |
| Chỗ trống cắt giữa hình vị (R8) | 0 | 0 | 0 | 0 | 1 |
| Ước lượng đạt rubric | ~86 % | ~93 % | ~70 % | ~94 % | ~72 % |
| Từ đã chấm / có lỗi | 14 / 3 | 14 / 3 | 5 / 1 | 5 / 1 | 5 / 2 |
| Điểm ngữ pháp đã chấm / "Can do" sai | 8 / 0 | 8 / 0 | 5 / 2 | 5 / 0 | 5 / 2 |

Ví dụ tiêu biểu (id điểm → vấn đề):

- pt `yes-no-questions`: "___ mora em São Paulo?" đáp án *Você*; *Quem* cũng đúng.
- pt `too-also`: "Eles ___ telefonaram." đáp án *nem*; *também* cũng đúng.
- pt `cleft-e-que`: "Foi ele ___ me avisou." đáp án *que*; *quem* cũng đúng nên phương án bị đổi thành "quem de".
- pt `double-participles`: "Elas foram ___ pela chuva." đáp án *pegas*; *pegadas* được chấp nhận rộng rãi nên bị đổi thành "pegadas pelo". Cùng kiểu: "delas dele", "nega de", "convidou a".
- es `impersonal-third-plural`: "___ que van a subir el precio del gas." đáp án *Dicen*; *Dices* cũng tạo câu đúng.
- es `place-prepositions`: phương án "dentro en / dentro la / dentro".
- es `ser-estar-meaning-change`: `en` = "Estar verde means to be unripe" (nói luôn đáp án).
- fr `pronoms-demonstratifs-litteraires` (C2): "…meilleurs que ___ de l'an dernier" là kiến thức B1.
- fr `style-direct-libre`: phương án "on-il".
- ko `found-out-eossdeoni`: "운동을 했___ 기분이 좋아요." đáp án *더니*; *으니까* cũng đúng.
- ko: phương án không tồn tại trong tiếng Hàn ("좋다요", "버렸다요", "열렸다요", "중이다요", "마실는데요", "때문에서") → chọn bằng loại trừ.
- ko `direction-ro`: "오른쪽___로" cắt đôi trợ từ 으로.
- pt, ko "Can do": "Can use estar + particípio to say what is done to things and make others do things" (sai: không phải thể sai khiến); "Can use em vez de… to express contrast and 'even though'" (sai nghĩa).
- Từ: fr *espacer* → ja "間隔する", tr "aralıklı", de "abstand halten" (sai dạng/từ loại); ja 信用 → en "confidence, dependence" và lỗi "dependence" lan sang es/pt/fr/de; pt *agricultura* IPA sai; ko 강북 (địa danh) nằm trong từ lõi; es/fr sinh số nhiều cho từ không đếm được và tên tháng ("febreros", "virilités").

## 4. Chín lỗi hệ thống (xếp theo hại cho người học)

| # | Lỗi | Nặng nhất ở | Gốc |
|---|---|---|---|
| S1 | Câu có hai đáp án đúng; phương án đúng thứ hai bị "làm hỏng" thay vì viết lại câu | pt, ko, es | câu quá ngắn, thiếu ngữ cảnh loại trừ |
| S2 | Phương án nhiễu không phải từ thật hoặc lệch dạng với đáp án | ko, pt | sinh nhiễu bằng biến đổi chuỗi |
| S3 | "Can do" theo khuôn của nhóm, sai với điểm cụ thể | ko, pt | sinh từ `area` |
| S4 | Nghĩa ở ngôn ngữ giao diện dịch bắc cầu qua tiếng Anh: sai nghĩa lan ra nhiều ngôn ngữ, sai từ loại, sai quy ước (danh từ Đức viết thường, phồn thể lẫn giản thể, động từ lúc có "to" lúc không) | ja, ko | một lượt dịch máy, không kiểm ngược |
| S5 | Đáp án dồn ở vị trí đầu | fr, es | nguồn không xáo |
| S6 | Trường `en` dùng lẫn: bản dịch và lời giải thích | es, ja | thiếu trường riêng cho ghi chú |
| S7 | Ngữ cảnh mỏng: câu ≤ 3 từ, 3 câu mỗi điểm | pt, fr, ko | – |
| S8 | Dữ liệu từ sinh máy: số nhiều của từ không đếm được, IPA sai, tên riêng và từ nhạy cảm trong danh sách lõi | es, fr, pt, ko | – |
| S9 | Câu dễ hơn cấp của điểm | fr | – |

Thiếu chung, đã nêu ở TARGET-PARITY: es/fr/pt chưa có công thức + lỗi hay gặp cho từng điểm; không câu nào có lời giải thích vì sao (R7).

## 5. Brief sửa

Vùng tệp: `content/target/<tl>/**` (một người viết mỗi ngôn ngữ) và `scripts/target/drill-pack.mjs`. Q2 làm trước; ngưỡng ban đầu của cổng mới = số hiện tại, chỉ được giảm, để main không đỏ.

**Q2 – Mở rộng cổng trong `drill-pack.mjs` (S, một PR).** Thêm vào bộ kiểm đã có (đáp án nằm trong phương án, phương án duy nhất, 3–4 mục): (a) số từ của mỗi phương án = số từ của đáp án; (b) vị trí đáp án mỗi ngôn ngữ: không vị trí nào > 30 %; (c) `en` không chứa mẫu giải thích (means, is used, dấu ngoặc kép) – lời giải thích chuyển sang trường mới `why`; (d) câu sau khi điền ≥ 5 từ với es/fr/pt từ A2; (e) không câu trùng. Ratchet ghi trong `content/target/quality-baseline.json`. Test đặt cùng chỗ với test hiện có của drill-pack (không tạo bộ test thứ hai).

**Q6 – Xáo phương án (S, cùng PR với Q2 hoặc ngay sau).** Kiểm màn luyện có xáo lúc chạy không; nếu không, xáo lúc dựng gói bằng hạt giống theo id câu. Xong khi (b) của Q2 xanh với ngưỡng 30 %.

**Q1 – Soát R1/R2/R3 toàn bộ câu điền từ (Sonnet, mỗi ngôn ngữ một PR; thứ tự pt → ko → es → fr → ja).** Với từng câu: thử từng phương án nhiễu vào chỗ trống; nếu tạo câu đúng → viết lại câu cho đủ ngữ cảnh loại trừ (không sửa bằng cách làm hỏng phương án). Thay mọi phương án không phải từ thật bằng dạng có thật ứng với lỗi người học. Ghi `why` (một câu, ≤ 120 ký tự, tiếng Anh; pipeline dịch 15 ngôn ngữ như hiện có). Xong khi: mẫu mù 200 câu do phiên khác chấm đạt ≥ 95 %, 0 lỗi R1.

**Q3 – Viết lại "Can do" (Sonnet, pt 82 + ko 154, một PR mỗi ngôn ngữ).** Mỗi câu nói đúng việc người học làm được với điểm đó. Cổng trong `grammar-map-check.mjs`: không phần đuôi "Can do" nào lặp ≥ 3 lần trong một ngôn ngữ.

**Q4 – Kiểm ngược nghĩa (Sonnet + script).** Dùng lại cơ chế kiểm ngược đã có cho i18n (`content/i18n-backcheck-cache.json`): với mỗi từ, nghĩa ở từng ngôn ngữ phải khớp nghĩa của câu ví dụ. Sửa máy trước: danh từ tiếng Đức viết hoa (551), chữ phồn thể → giản thể (27), động từ thống nhất dạng trích dẫn. Rồi soát tay các mục kiểm ngược lệch. Ưu tiên ja, ko.

**Q5 – Dữ liệu từ (S).** Chỉ sinh số nhiều cho danh từ đếm được (bỏ tháng, danh từ trừu tượng không đếm được); loại tên riêng và từ nhạy cảm khỏi danh sách lõi (dùng lại danh sách chặn an toàn quảng cáo nếu repo đã có; chưa có thì thêm một tệp dữ liệu, không thêm công cụ); đối chiếu IPA tiếng Bồ với bộ quy tắc phát âm, liệt kê mục lệch để soát. Thêm cấp CEFR cho từ es/fr/pt (từ hạng tần suất `rank`).

**Q7 – Thêm ngữ cảnh và số câu (thuộc lộ trình TARGET-PARITY).** fr/pt/ko lên ≥ 6 câu mỗi điểm; câu mới phải qua rubric §1 và cổng Q2 ngay từ đầu. Không làm trước Q1 của ngôn ngữ đó.

Thứ tự: Q2 + Q6 → Q1(pt) ∥ Q3(ko) → Q1(ko) ∥ Q3(pt) → Q4 → Q1(es, fr, ja) → Q5 → Q7. Mỗi ngôn ngữ một phiên viết; không hai PR cùng sửa `content/target/<tl>/drills.json`.

Đo lại: sau mỗi Q1, chạy lại script lấy mẫu với hạt giống mới và ghi bảng §3 vào `docs/TARGET-PARITY.md` (một dòng mỗi ngôn ngữ).
