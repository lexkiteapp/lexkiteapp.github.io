# Spec: 読解 – đọc hiểu theo định dạng JLPT N5→N1 (tl `ja`, trọng tâm N2–N1)

> TL;DR: Lấp dòng 読解 đang "dự kiến" ở `japanese-exam-w5.md` §3. Dữ liệu = schema bộ đề TOPIK (`content/exams/ko/sets/topik*.json`: id, passage, q, 4 options, answer, evidence, why×15) gom theo đoạn văn; cổng `scripts/target/exam-ja-reading.mjs --check` + test `scripts/test/ja-reading.mjs` trong `npm test`; gói lười `web/packs/tl/ja/drill/x-<cấp>-dk.js` (ngoài cpack, `web/js` +0 byte); hiện trong `#/practice/jax` qua `exam-ui.js` như phần mới `dk`. Đoạn văn KHÔNG do AI viết: chỉ văn bản thật giấy phép mở (Aozora Bunko công cộng, Wikipedia/Wikisource ja CC BY-SA), ghi nguồn từng đoạn; AI chỉ soạn câu hỏi/đáp án/why. Lô ~10 đoạn/PR: N2 trước, rồi N1, N3, N4, N5. Đã duyệt (#3361).

## 1. Dữ liệu
- Tệp: `content/exams/ja/reading/<cấp>-<lô>.json` (vd `N2-1.json`); ghi công sinh máy vào `content/exams/ja/reading/CREDITS.md` (tách khỏi `CREDITS.md` Tatoeba của `exam-ja.mjs` để không đụng cổng cũ).
- Đầu tệp: `{ v: 1, exam: 'JLPT', lv: 'N2', batch: 1, status: 'draft'|'reviewed', review: { ids: [...], by, date }, passages: [...] }`.
- Đoạn: `{ pid, type, text, notes?, src, items: [...] }` – `type` ∈ `short` (短文) · `medium` (中文) · `long` (長文) · `info` (情報検索: thông báo/bảng) · `compare` (統合理解 A/B, N2–N1, `text` = "A\n…\nB\n…").
- Câu: giữ ĐÚNG khoá TOPIK cho câu đọc: `{ id, section: 'read', type, q, options[4], answer 0–3, evidence, why{15} }`; không lặp `passage` trong từng câu (lấy từ đoạn cha → đỡ byte). `id` = `ja-<cấp>-<lô>-<pid>-<n>`.
- Số câu/đoạn: short 1, medium 2–3, long 3–4, info 2, compare 2 (mô tả dạng bài, không chép đề thật).
- **Furigana**: KHÔNG ruby trong `text` (đúng kiểu đọc thật, N3–N1). Từ/kanji vượt cấp chỉ được giữ khi khai trong `notes: [{ w, r, gl? }]` (kiểu 注, ≤ 3/đoạn, `r` = kana); N5–N4 ưu tiên viết kana thay vì kanji vượt cấp. UI hiện `notes` dưới đoạn văn, không bật/tắt furigana (ngoài phạm vi). Mỗi `w` là MỘT từ trọn (cổng `noteWhole`: hai đầu đúng ranh giới từ của Intl.Segmenter, không kết thúc bằng trợ từ が/を/は/も/や/の, không "trợ từ + kana" nối tiếp như `距離がお`); `gl` (tiếng Nhật, ≤ 1 câu) dùng cho chú giải văn hoá/từ lỗi thời, ví dụ 気違い. Đoạn trích kết thúc giữa câu tự hiện "（文の途中までの抜粋）" ở dòng ghi công.
- **why**: 15 ngôn ngữ (`en vi es pt fr de id th zh ja ko hi ar ru tr`), ≤ 300 ký tự, mở đầu bằng nhãn đáp án đúng đúng như UI hiện (`1`–`4`, như đề JLPT đánh số; vd "(3) …"), không nhắc nhãn lựa chọn khác như là đáp án; có trích căn cứ (chuỗi tiếng Nhật trong `evidence`) như mẫu TOPIK.
- `src` (bắt buộc mỗi đoạn): `{ kind: 'aozora'|'wikipedia'|'wikisource', work, author?, died?, url, license, date, rev?, edit }` – `work` = tác phẩm/tên bài, `url` = thẻ Aozora hoặc trang wiki (kèm `rev` = oldid), `license` ∈ {`public-domain`, `CC BY-SA 4.0`, `CC BY-SA 3.0`}, `date` = ngày lấy (ISO), `edit` = mô tả rút gọn/chia đoạn (vd "trích đoạn 2–4, bỏ câu 3") (§4).

## 2. Đóng gói + UI (tệp phải sửa)
- Mới `scripts/target/exam-ja-reading.mjs` (mẫu `exam-ko.mjs`): `load/check/pack/stale`, `--check [--all-langs]`, `--write`. Chỉ lô `status: 'reviewed'` được đóng gói.
- Gói: `web/packs/tl/ja/drill/x-<cấp>-dk.js` → `JAX.dk[<cấp>] = { e: [[pid, type, text, notes, [[q, options, answer, id], …]], …] }`; lời giải gộp vào nhãn sẵn có `x-ui-<ngôn ngữ>.js` dưới khoá `dkwhy` (như `why` của `KOX.xl`) – sinh qua `buildExam('ja')` ở `scripts/target/exam-es-lib.mjs` (thêm hook `EXT.ja.extra` gọi `exam-ja-reading.mjs#pack`, không nhánh `if (tl === 'ja')`).
- `web/cpack/es-app/exam-ui.js`: `TX.ja` thêm `dk: true`; phần `dk` (読解) hiện khi gói cấp có dữ liệu; tái dùng đường trắc nghiệm `C.mc` hiện có (dòng `if (cl && C.mc)`) nhưng bật theo phần (`S.p === 'dk'`) thay vì cả tl; đường dẫn gói suy từ `App.jaX.lv[lv]` (`x-N2.js` → `x-N2-dk.js`) ngay trong cpack → **`web/js/app.js` không đổi, `web/js` +0 byte**; ước `exam-ui.js` +≤ 1 KB.
- Nhãn mới (`dk`, "Đọc hiểu", "Chú thích") vào `content/exams/ja/ui.json` đủ 15 ngôn ngữ (`docs/I18N-PIPELINE.md`), cổng `ja-exam.mjs` hiện có bắt thiếu.
- Byte: dữ liệu ở `web/packs` (không tính trần cpack), nhưng vẫn tự giới hạn mỗi PR ≤ 400.000 B dữ liệu thêm (= phần cho phép trần cpack: mốc bot + 400.000 B, `scripts/lib/cpack-floor.mjs`) → lô ~10 đoạn (ước 40–80 KB kể cả why×15). Không tạo `cpack-notes`.

## 3. Cổng chất lượng (CI, không nới ngưỡng)
`exam-ja-reading.mjs --check --all-langs` và test `scripts/test/ja-reading.mjs` (tự vào shard `npm test` qua `run-suite.mjs`/`suite-shards.mjs`; trọng số `suite-weights.json`). Lỗi nào cũng đỏ:
1. Đầu tệp đúng (`v/exam/lv/batch` khớp tên tệp); `pid`/`id` duy nhất toàn kho.
2. `options` đúng 4, chuỗi khác nhau (NFKC); `answer` ∈ 0–3 → đúng MỘT đáp án; vị trí đáp án mỗi cấp cân (mỗi vị trí 15–35 % khi ≥ 12 câu); đáp án dài nhất ≤ 40 % (như `exam-ko`).
3. `evidence` là chuỗi con của `text` của đoạn cha (NFC, không chuẩn hoá lỏng hơn).
4. `why[l]` đủ 15 ngôn ngữ (`--all-langs`), chứa nhãn `(answer+1)` của đáp án đúng, không rỗng, ≤ 300 ký tự.
5. Cấp chữ/từ: mọi kanji trong `text` có cấp ≤ `lv` theo bảng kanji `ja-kanji.mjs` (KANJIDIC2 JLPT) hoặc thuộc một mục `notes`; từ khớp dài nhất trên kho `content/target/ja` (`reviewed`, trường `jlpt`) – tỉ lệ token vượt cấp ≤ 5 % (in số đo).
6. Độ dài `text` (ký tự, bỏ khoảng trắng) theo cấp × dạng – dải luyện tập tự đặt, KHÔNG phải số chính thức: short N5 60–150 · N4 80–200 · N3 150–250 · N2 180–300 · N1 200–350; medium N3 300–450 · N2 400–600 · N1 450–700; long N3 550–800 · N2 800–1100 · N1 900–1400; info N4–N1 250–900; compare N2–N1 2×(200–400).
7. Không trùng: `text` chuẩn hoá trùng / Jaccard 5-gram ký tự ≥ 0,6 với đoạn khác; `q`+đoạn trùng; đoạn chứa câu nguồn Tatoeba của `exam-ja` (tránh lộ đáp án chéo).
8. Lint `TL_RULES.ja` + danh sách cấm `BAN` của `exam-ja.mjs` (dùng lại, không chép); mọi đoạn có đủ `src.kind/work/url/license/date/edit`, `kind` + `license` thuộc danh sách cho phép (§4: aozora↔`public-domain` và `died` ≤ năm hiện tại − 71; wikipedia/wikisource↔`CC BY-SA`), `url` đúng miền (`aozora.gr.jp`, `ja.wikipedia.org`, `ja.wikisource.org`) – thiếu/lạ = đỏ; mỗi câu (của đoạn trích) phải là chuỗi con của văn bản nguồn đã lưu ở `content/exams/ja/reading/src/<pid>.txt` (chỉ được cắt, không viết lại); lô `reviewed` có `review.ids` ≥ 10 % số đoạn (làm tròn lên, tối thiểu 1); `CREDITS.md` khớp bản sinh; gói đã ghi khớp nguồn (`stale`).
9. Test bắt-lỗi (như `ko-exam.mjs` "broken"): mỗi luật 1–8 có ca hỏng phải đỏ. Không hồi quy `ja-exam`, `ko-exam`, `es-exam`, `fr-exam`.

## 4. Nguồn đoạn văn (không rủi ro bản quyền)
- **Aozora Bunko** (`aozora`): chỉ tác phẩm Aozora ghi 著作権消滅, tác giả mất > 70 năm; dùng bản 新字新仮名, trích nguyên văn (cắt đoạn được, ghi `edit`); ghi tác giả, năm mất, tên tác phẩm, URL thẻ; chủ yếu cho long N2–N1.
- **Wikipedia / Wikisource tiếng Nhật** (`wikipedia`/`wikisource`, CC BY-SA): trích nguyên văn bản sửa đổi cố định (`rev`), ghi tên bài + URL + giấy phép + ngày; gói và `CREDITS.md` ghi "CC BY-SA, sửa đổi: rút gọn" và giữ giấy phép cho phần trích (share-alike chỉ áp vào văn bản trích, không vào code).
- **NHK NEWS WEB EASY: loại** – điều khoản NHK không cho tái sử dụng tự do; không chắc giấy phép = không dùng. Tatoeba không dùng cho 読解 (câu rời, không phải đoạn văn).
- **Không AI viết đoạn văn**, không viết lại/phỏng; chỉ được rút gọn (bỏ câu) và chia đoạn. AI (Claude) chỉ soạn câu hỏi, lựa chọn, `evidence`, `why` gắn vào đoạn thật; ≥ 10 % câu hỏi mỗi lô được soát (ghi `review`).
- **CẤM**: chép/phỏng đề JLPT cũ hay đề mẫu chính thức (Japan Foundation/JEES), sách luyện thi, giáo trình, báo/web có bản quyền. Nhãn "Luyện theo định dạng JLPT", không logo, không "đề thật".

## 5. Chấm điểm
- Chấm máy tức thì: đúng/sai từng câu + `why` theo ngôn ngữ giao diện; % phần `dk` lưu chung `lk.ja.x` như phần khác.
- Ngưỡng đạt: `content/exams/ja/spec.json` còn `pass: null` → UI chỉ báo % ("ước lượng luyện tập"), `TX.ja.score/pass` giữ `null`; khi spec có số đã đối chiếu thì dùng đúng khối 読解 của spec (N5–N4 gộp 言語知識+読解), không đoán.
- Content score: thêm vào vùng `exam` của `scripts/content-score.mjs` dòng "JLPT 読解" đếm số đoạn `reviewed` so với chuẩn cố định (đề xuất 30 đoạn/cấp × 5 = 150) – chỉ cộng, không đổi trọng số dòng khác; vùng `quality` tự hưởng số đo vị trí/độ dài đáp án nếu nạp được.

## 6. Triển khai
| Lô | Nội dung | PR |
|---|---|---|
| 0 | Cổng + test + gói + phần `dk` trong UI + 10 đoạn N2 (short/medium/long/info) | 1 |
| 1–2 | +10 đoạn N2 mỗi lô (có compare) → 30 | 2 |
| 3–5 | N1 ×30 (long/compare nhiều hơn) | 3 |
| 6+ | N3 → N4 → N5, ~20 đoạn/cấp | 3–5 |

**Chấp nhận**: cổng xanh `--all-langs`; `#/practice/jax?lv=N2&p=dk` làm hết 1 đề → chấm → lời giải đúng ngôn ngữ (test jsdom trong `ja-reading.mjs`); `web/js` +0 byte, `size-budget` xanh; ảnh màn mới được chủ OK trước khi gộp (CLAUDE.md #6); không hồi quy.
**Rủi ro**: văn bản thật khó hơn cấp (nhất là N5–N3) → chọn bài/đoạn dễ + `notes` + đo cấp, thiếu nguồn thì lô cấp thấp đi chậm, không hạ luật cấp; câu hỏi AI soạn sai → soát ≥ 10 %; đáp án mơ hồ → luật một đáp án + căn cứ trích nguyên văn; Aozora văn cổ khó hơn cấp → chỉ 新字新仮名 + `notes`; không có tách từ trên node → khớp dài nhất kho từ (không chặn bằng fugashi); dải độ dài tự đặt có thể lệch đề thật → ghi rõ là luyện tập.
**Ngoài phạm vi**: 聴解/audio, viết/nói, chấm AI, bật/tắt furigana, ngưỡng đạt chính thức, add-on, app native (SwiftUI/Compose), đề thi thử đủ giờ.

## 7. Đã duyệt (#3361)
1. `why` đánh nhãn đáp án `1–4` (kiểu JLPT); 2. chuẩn content-score 30 đoạn/cấp; 3. lô 0 = cổng kiểm + UI + 10 đoạn N2 trong một PR; 4. đoạn văn chỉ từ nguồn mở §4, không AI viết.
