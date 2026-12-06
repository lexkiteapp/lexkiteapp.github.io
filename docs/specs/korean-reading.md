# Spec: 읽기 – đọc hiểu đoạn văn theo định dạng TOPIK II (tl `ko`, mức 3–4)

> TL;DR: Mang 読解 của `japanese-reading.md` sang tiếng Hàn (GAP-JA-KO thứ tự lấp 6, "ko 읽기 TOPIK II"). CÙNG schema, cùng luật 1–8, cùng hook gói `dk`: engine chung `scripts/target/reading-lib.mjs` (ja và ko chỉ là cấu hình: `exam-ja-reading.mjs`, `exam-ko-reading.mjs`), test `scripts/test/ko-reading.mjs`, gói `web/packs/tl/ko/drill/x-TOPIK2-dk.js`, phần `dk` trong `#/practice/kox` (`TX.ko.dk`, `web/js` +0 byte). Đoạn văn KHÔNG do AI viết: chỉ ko.wikipedia (CC BY-SA, oldid cố định) hoặc Wikisource ko (công cộng: tác giả mất > 70 năm; hoặc CC BY-SA). AI chỉ soạn câu hỏi/4 lựa chọn/đáp án/evidence/why×15 (nhãn `1`–`4`). Đã duyệt bởi coordinator 6/12 theo thứ tự lấp GAP-JA-KO (cùng luật chủ đã đặt cho ja, #3361).

## 1. Dữ liệu (như ja §1, khác ở đây)
- Tệp `content/exams/ko/reading/TOPIK2-<lô>.json`: `{ v: 1, exam: 'TOPIK II', lv: 'TOPIK2', batch, status, review, passages }`; nguồn đã lưu `src/<pid>.txt`; ghi công sinh máy `CREDITS.md`.
- Đoạn `{ pid, type, text, src, items }`; `type` ∈ `short` (짧은 글: 내용 일치/중심 생각, 1 câu) · `medium` (2–3 câu) · `long` (3–4 câu). Không `info`/`compare` (chưa có thông báo/bảng giấy phép mở; lô sau mới bàn). Không `notes` (chữ Hàn không cần chú âm; từ khó để nguyên, đo cấp ở luật 5).
- Câu `{ id: ko-TOPIK2-<lô>-<pid>-<n>, section: 'read', type, q, options[4], answer 0–3, evidence, why{15} }`; `q` theo dạng câu hỏi TOPIK II (내용과 같은 것 / 중심 생각 / 이유 / 알 수 있는 것 / 아닌 것) – mô tả dạng, không chép đề thật.
- `why`: mở đầu `(answer+1)` (nhãn `1`–`4` như ①–④ của TOPIK), trích `evidence` (chuỗi con của đoạn), ≤ 300 ký tự, đủ 15 ngôn ngữ.
- `src`: `{ kind: 'wikipedia'|'wikisource', work, url (có oldid=rev), rev, license, date, edit, author?, died? }`; `public-domain` (chỉ Wikisource) bắt buộc `author` + `died` ≤ năm hiện tại − 71.

## 2. Cổng (CI, không nới ngưỡng) – luật 1–8 của ja §3, ở `reading-lib.mjs`
1–4 y nguyên ja (đầu tệp, id/pid duy nhất, 4 lựa chọn NFKC khác nhau, vị trí đáp án 15–35 %, đáp án dài nhất ≤ 40 %, evidence, why). Khác:
5. Cấp từ: khớp dài nhất đầu mỗi 어절 trên kho `content/target/ko` (seed + core reviewed, `topik` 1–6); từ cấp 5–6 = vượt cấp, ≤ 5 % token (in số đo). Không có luật chữ Hán (lint đã cấm Hán tự).
6. Độ dài (âm tiết, bỏ khoảng trắng; dải luyện tập tự đặt): short 120–300 · medium 300–600 · long 550–1000.
7. Không trùng: Jaccard 5-gram ≥ 0,6 / `q` trùng; đoạn không chứa câu đọc của bộ đề tự soạn `content/exams/ko/sets` (lộ đáp án chéo).
8. Lint `TL_RULES.ko` (cấm chữ Latin, Hán tự, jamo rời – chọn câu không có ngoặc Hán/Latin, không sửa câu); `src` đủ trường, miền `ko.wikipedia.org`/`ko.wikisource.org`, giấy phép khớp loại; mỗi câu là chuỗi con của `src/<pid>.txt`; `review.ids` ≥ 10 %; CREDITS + gói khớp nguồn (`stale`).
Test `ko-reading.mjs`: ca hỏng cho từng luật (gồm namu.wiki/báo = đỏ, Wikisource tác giả mất < 70 năm = đỏ) + jsdom `#/practice/kox?lv=TOPIK2&p=dk`. Không hồi quy `ja-reading`, `ko-exam`.

## 3. Gói + UI (nhỏ như ja)
- `exam-ko.mjs#pack` gộp `exam-ko-reading.mjs#pack` (cùng dạng hook `EXT.ja.extra`): `x-TOPIK2-dk.js` → `KOX.dk.TOPIK2 = { e: [[pid, type, text, [], [[q, options, answer, id]…]]…], cr }`, cờ `dk: 1` trong `x-TOPIK2.js`, `dkwhy` trong `x-ui-<ngôn ngữ>.js`.
- `exam-ui.js`: chỉ thêm `dk: true` vào `TX.ko` (đường `dk` dùng chung với ja). Nhãn `dk`, `dkq` vào `content/exams/ko/ui.json` đủ 15 ngôn ngữ. Ghi công dưới đoạn bằng tiếng Hàn ("출처: 위키백과 한국어판 「…」 (CC BY-SA 4.0, 일부 생략)").
- **Thay đổi nhìn thấy**: danh sách đề TOPIK II có thêm nút 읽기 cho đề 1/2 + màn đoạn văn → PR nháp + nhãn `frozen`, cần ảnh trước/sau được chủ OK (CLAUDE.md #6).
- Byte: dữ liệu ở `web/packs` (ngoài cpack), tự giới hạn ≤ 400.000 B/PR; lô 0 ≈ 100 KB.

## 4. Nguồn (không rủi ro bản quyền)
- **ko.wikipedia** (CC BY-SA 4.0): bài giải thích, câu rõ ở mức TOPIK II 3–4 (ẩm thực, phong tục, tự nhiên, khoa học phổ thông); trích nguyên văn bản sửa đổi cố định, chỉ cắt câu/chia đoạn, giữ thứ tự gốc.
- **Wikisource ko**: tác phẩm công cộng (tác giả mất > 70 năm, xác minh năm mất; vd văn xuôi đầu thế kỷ 20 chính tả hiện đại) hoặc văn bản CC BY-SA.
- **CẤM**: đề TOPIK cũ/đề mẫu (NIIED), sách luyện thi, giáo trình, báo/trang tin, namu.wiki, văn bản không rõ giấy phép; AI viết hay viết lại đoạn văn. Nhãn "Luyện theo định dạng TOPIK", không "đề thật".

## 5. Chấm + content-score
Chấm máy từng câu, % phần `dk` lưu `lk.ko.x`; không ngưỡng đạt (spec TOPIK còn `null`). Content-score vùng `exam`: dòng "TOPIK II 읽기" = đoạn reviewed / 60, trọng số 0 (chỉ cộng dòng).

## 6. Lô
| Lô | Nội dung | PR |
|---|---|---|
| 0 | engine chung + cổng + test + `dk` cho ko + 10 đoạn ko.wikipedia (2 short, 6 medium, 2 long; 22 câu) | 1 |
| 1–2 | +10 đoạn mỗi lô (thêm long, Wikisource công cộng) → 30 | 2 |
| 3–5 | → 60, cân dạng câu hỏi | 3 |

Ngoài phạm vi: 듣기/audio, chấm viết, TOPIK I đoạn văn, `info`/`compare`, app native.
