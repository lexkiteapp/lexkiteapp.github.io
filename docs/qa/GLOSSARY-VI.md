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
| test / exam | bài kiểm tra (trong app) / bài thi (kỳ thi thật) |

## 6. Kiểm toán 21/12/2026 (mẫu 3.433 mục + heuristic 125.318 chuỗi)

- Chính tả: sạch trong vùng quét; ngoài vùng quét còn 12 chỗ "thuỷ" ở `content/lexicon/expand`, `content/target` (việc nối tiếp).
- Nghĩa từ NGSL (2.809): 26 nghĩa không khớp câu ví dụ/từ loại → đã sửa.
- Lời giải/ghi chú/mẹo (624): tốt; sửa 5 mục sai/khó hiểu; thuật ngữ lệch thiểu số đã chuẩn hoá về 0.
