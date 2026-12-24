# Bảng thuật ngữ tiếng Việt chuẩn (LexKite)

> TL;DR: một cách gọi cho mỗi khái niệm (quá khứ phân từ, động từ nguyên mẫu, cụm động từ, kỹ năng, lý do…); máy gác `node scripts/vi-lint.mjs` + `scripts/lib/vi-terms.json`, trần chỉ giảm.

Nguồn chuẩn duy nhất cho thuật ngữ tiếng Việt trong nội dung học và giao diện. Máy gác: `scripts/vi-lint.mjs` đọc `scripts/lib/vi-terms.json` – mỗi biến thể lệch có trần `max` **chỉ được giảm** (0 = cấm). Xem số hiện tại: `node scripts/vi-lint.mjs --terms`.

Chuỗi tiếng Việt thường là **khoá i18n** (`content/i18n/strings.json`, `web/i18n/content/<lang>.json`): khi đổi thuật ngữ phải thay đồng loạt ở mọi tệp chứa chuỗi đó (nguồn `.gz`, tệp sinh, tệp dịch), không sửa lẻ một nơi.

## 1. Ngữ pháp

| Dùng | Không dùng | Ghi chú |
|---|---|---|
| quá khứ phân từ (V3) | phân từ quá khứ, phân từ II | |
| hiện tại phân từ (V-ing) | phân từ hiện tại | |
| động từ nguyên mẫu; nguyên mẫu có *to* / không *to* | động từ nguyên thể, dạng nguyên thể | |
| danh động từ (V-ing) | động danh từ | lời giải ngắn được viết "động từ thêm -ing" |
| động từ khuyết thiếu | động từ khiếm khuyết, động từ tình thái | |
| cụm động từ (phrasal verb) | động từ cụm, ngữ động từ | |
| trạng từ | phó từ | |
| mạo từ | quán từ | |
| tân ngữ | túc từ | "bổ ngữ" chỉ dùng cho complement |
| mệnh đề quan hệ | mệnh đề tính từ | |
| so sánh hơn / so sánh nhất | so sánh bậc nhất, so sánh hơn nhất | |
| câu bị động (cả câu); dạng/thể bị động (dạng động từ) | | |
| câu tường thuật | | mục lục ngữ pháp: "Lời nói gián tiếp" (giữ) |
| tiền tố / hậu tố | tiếp đầu ngữ / tiếp vĩ ngữ | |
| liên từ (từ loại); từ nối (linking words trong bài viết) | | hai khái niệm khác nhau |
| danh từ đếm được / không đếm được; số ít / số nhiều | | |
| từ đi kèm, kết hợp từ (collocation) | | lần đầu trong bài kèm "(collocation)" |

## 2. Phát âm

| Dùng | Không dùng | Ghi chú |
|---|---|---|
| trọng âm (danh từ); nhấn âm / nhấn (động từ) | dấu nhấn | |
| ngữ điệu (intonation) | giọng điệu (chỉ dùng cho tone của bài viết) | |
| nguyên âm đôi | nhị trùng âm | |
| âm vô thanh / âm hữu thanh; âm câm | | |
| người bản ngữ | người bản xứ (đang giảm dần), người bản địa (chỉ khi nghĩa "native/local people") | |
| tiếng Anh-Anh / tiếng Anh-Mỹ | | |

## 3. Chính tả & kiểu viết

- i/y: **kỹ** năng, **kỹ** thuật, **lý** do, **lý** thuyết, **quy** tắc, đăng **ký**, **Mỹ** (không kĩ, lí, qui, kí, Mĩ).
- Dấu thanh kiểu mới: hóa, thủy, tùy (không hoá, thuỷ, tuỳ) – `vi-lint` đã gác trong vùng quét.
- email (không e-mail, thư điện tử trong UI); Wi-Fi; website / trang web (không "web site").
- Tên kỳ thi & thuật ngữ thi giữ nguyên: IELTS, TOEIC, TOEFL, Band, Part 1, Task 2.

## 4. Giọng điệu

- Xưng hô: gọi người học là **bạn**; không "các bạn", "em", "quý khách".
- Thân thiện, trung tính; không tiếng lóng, không hành chính ("vui lòng tiến hành…").
- Lời giải đáp án: 1–2 câu, ≤ 45 từ; nêu quy tắc trước, ví dụ sau; không viết "đề chọn/đề dùng".
- Nghĩa từ (gloss): chữ thường, các nghĩa cách nhau bằng dấu phẩy, nghĩa khác hẳn bằng dấu chấm phẩy; **nghĩa đầu tiên phải khớp câu ví dụ và định nghĩa tiếng Anh**, đúng từ loại (trạng từ: "một cách…", không dùng nghĩa tính từ).

## 5. Sản phẩm (UI)

| Khái niệm | Dùng |
|---|---|
| review | ôn tập (danh mục); "ôn lại" khi là hành động với một mục |
| flashcard | thẻ từ / flashcard (giữ "flashcard" trong tên tính năng) |
| streak | chuỗi ngày |
| sign in / sign up | đăng nhập / đăng ký |
| spaced repetition | (lặp lại / ôn) ngắt quãng – không "cách quãng" |
| file | tệp (không "file" trong chuỗi người học thấy) |
| test / exam | bài kiểm tra (trong app) / bài thi (kỳ thi thật) |

## 5b. Quy tắc biên soạn rút ra từ kiểm toán

- **Nghĩa từ phải giống hệt nhau ở mọi kho có cùng từ#loại.** `build-lexicon` gộp các nghĩa lệch bằng "; " → sinh nghĩa lặp ("giá vé (phương tiện); giá vé (xe, tàu)"). Khi sửa nghĩa: sửa mọi dòng cùng từ#loại (`web/cpack/lib/*.js`, `web/js/data.js`), thêm vào `content/wordlists/{nawl,bsl}.fix.json` nếu từ thuộc hai kho sinh tự động, rồi chạy `node scripts/build-lexicon.mjs --write` và `node scripts/gen-newtab.mjs`.
- **Ghi chú lỗi (`e`)**: nhãn "Sai:" chỉ dành cho câu tiếng Anh thật sự sai. Câu vẫn dùng được viết "Dùng được: … nhưng phổ biến hơn: …"; không viết "Sai: … (được)" hay "Sai: … ✓".
- **Lời giải**: không viết "đề chọn…", "mẫu của đề…"; nói thẳng quy tắc ("mẫu chuẩn ở đây là…").
- **Mẹo nhớ**: phải khớp nghĩa `gl` của mục; không bịa cụm tiếng Anh sai nghĩa (vd. "capital idea" ≠ ý chính).
- **Nguồn nén `.gz`** (`content/notes-src`, `content/target/<tl>/gx/vi.json.gz`): sửa ở nguồn rồi chạy bộ dựng (`build-notes`, `target/drill-pack --tl <tl>`), không sửa riêng tệp sinh.

## 6. Kiểm toán 21/12/2026 (mẫu 3.433 mục + heuristic 125.318 chuỗi)

- Chính tả: sạch trong vùng quét; ngoài vùng quét còn 12 chỗ "thuỷ" ở `content/lexicon/expand`, `content/target` (việc nối tiếp).
- Nghĩa từ NGSL (2.809): 26 nghĩa không khớp câu ví dụ/từ loại → đã sửa.
- Kho AWL/TSL/exam-vocab/NAWL/BSL/chuyên ngành (6.655 dòng): 82 nghĩa lặp/lệch + 138 nghĩa NAWL/BSL lệch câu ví dụ, sai từ loại → đã sửa.
- Ghi chú từ: 35 mục gắn nhãn "Sai:" cho câu vẫn đúng → sửa theo loại. Chuỗi UI tiếng Việt (7.084): sạch, đổi 2 khoá.
- Lời giải/ghi chú/mẹo (624): tốt; sửa 5 mục sai/khó hiểu; thuật ngữ lệch thiểu số đã chuẩn hoá về 0.

### Cụm 7 (21/12)
- 153 chỗ dấu thanh đặt nhầm lên *o* trong vần *oa* + phụ âm cuối (đọan → đoạn 78, hòan → hoàn 28, họach, khỏang, tóan, sóat, thóat…) ở 18 tệp bài đọc/viết/nói. `vi-lint` nay bắt lớp lỗi này (luật MISTONE, `--fix` tự sửa).
- Thêm cổng thuật ngữ: mệnh đề liên hệ, hợp lí, cuối kì, kì thi (max 0).
- Rà máy 3.295 lời giải: không còn lời giải nhắc phương án không tồn tại.

### Cụm 9 (21/12)
Đọc 2.000 mục (giải thích đáp án ngữ pháp, giải thích cách dùng, mẹo nhớ, khoá es/fr/ja/ko/de/pt): 11 lỗi chắc chắn. «phân từ» trần khi nói quá khứ phân từ → ghi đủ «quá khứ phân từ»; «tính từ nguyên mẫu» → «tính từ ở dạng gốc» («nguyên mẫu» chỉ dùng cho động từ); «trợ từ» vẫn đúng cho tiểu từ tiếng Nhật/Hàn.

### Cụm 10 (21/12)
Đọc 2.700 mục (giải thích bài đọc/nghe, giải thích TOEIC, ghi chú lỗi theo từ): 6 lỗi mới (lặp «nên nên», «than phí cao», «tính cách khác» → «tìm cách khác», ghi chú Dear Sir or Madam tự mâu thuẫn). Tỉ lệ lỗi còn ~0,2% – các nhóm hay gặp đã bão hoà.

### Cụm 11 (22/12)
Đọc 3.000 mục (mẹo nhớ từ, giải thích ngữ pháp, cách dùng/nhận xét bài viết-nói, giải thích đọc/nghe/TOEFL): 5 lỗi mới (~0,17%) – «seasonality là seasonality của season», «inter- là bên trong» (đúng: intern-), «a bad news sai vì không có a», «cuối kì» → «cuối kỳ». Lỗi dấu thanh kiểu «hòan/đọan» đã hết từ cụm 7.
