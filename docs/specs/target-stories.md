# Truyện ngắn cho ngôn ngữ đích (fr/pt, sau đó es) – spec 1 trang

> TL;DR: trục `parity:<tl>` đòi `stories: 30` (TARGET-PARITY §3 P7). Hiện `content/target/<tl>/stories.json` chưa có ở ngôn ngữ nào và **không có mã nào đọc nó** (truyện hiện chỉ có tiếng Anh: `content/lesson/stories.json` → `build-stories.mjs` → `web/cpack/lesson/stories.js`, mọi dòng là `en`). Cần quyết định trước khi viết 30 truyện × 2 ngôn ngữ.

## Đề xuất (rẻ nhất, không viết engine mới)
- **Nguồn**: `content/target/<tl>/stories.json` = `{v:1, tl, items:[…]}`, mỗi truyện **cùng lược đồ** `content/lesson/stories.json` (id `<tl>-…`, `kind:"story"`, `cefr` A1–B2, `em`, `title`, `lines:[{who:ama|carlos, <tl>:"…", en:"…"}]`, `checks` q/tap/match) nhưng câu chính ở khoá `<tl>`; mỗi dòng còn có `tr:{vi,es,…}` 15 ngôn ngữ (nhãn bấm-xem-nghĩa, dùng chung cơ chế `exTr`).
- **Cổng**: `scripts/target/stories-check.mjs --tl <tl>` – đúng lược đồ trên, đủ 15 ngôn ngữ, đáp án hợp lệ, `tap` ≤ 10 từ, LanguageTool 0 lỗi trên câu `<tl>` (CI), mỗi cấp A1/A2/B1/B2 ≥ 6 truyện (30 = 8+8+8+6), mỗi truyện 8–14 dòng + ≥ 3 câu hỏi, tên người kể/tác giả khớp câu hỏi (lỗi hay gặp khi ChatGPT soát ja).
- **App**: gói `web/packs/tl/<tl>/st.js` (như `cl.js` cuộc gọi) nạp vào cùng `story-stage` – cần đúng **một** thay đổi ở `build-stories.mjs`/story-stage để nhận `tl` (nhãn giọng đọc Kokoro theo `tl`). Sửa UI → cần ảnh trước/sau cho chủ dự án (CLAUDE.md §6).
- **Điểm**: `content-score.mjs` đã đếm `stories.json` (không đổi); `PSTD.stories = 30` giữ nguyên.

## Quyết định cần duyệt
1. Duyệt lược đồ trên (hay giữ truyện 1 ngôn ngữ, không dịch 15 ngôn ngữ từng dòng?).
2. Duyệt sửa nhỏ `build-stories.mjs` + story-stage để nhận `tl` (UI đổi → ảnh duyệt).
3. Thứ tự: viết **8 truyện A1 fr** làm mẫu → cổng + gói → ảnh duyệt → mới viết 22 còn lại, rồi pt.

Chi phí ước: 30 truyện × 2 ngôn ngữ ≈ 60 agent viết + 30 agent dịch dòng; làm sau khi duyệt, ≤ 2 lô/ngày.

## Gói Muse chữ cho ja/ko (19/12/2026, ROADMAP-17-12 #16)
`node scripts/muse/pack-stories.mjs <ja|ko> <ra> 30` → `MUSE-CHU_lang-<tl>-30.zip` (BRIEF.md tiếng Việt, `kiem-tra.py` tự kiểm không phụ thuộc, `MAU-es.json`, `answers/`). Muse trả `answers/stories.json`; nạp: `node scripts/muse/ingest-stories.mjs <zip|thư-mục> <tl> --write` → `content/target/<tl>/stories.json` + `stories-check --min 30` (đỏ → khôi phục) + `stories-pack`. Hiệu quả: "truyện ngắn có câu hỏi" 0/30 → +10 điểm Ngang EN mỗi ngôn ngữ. Test: `scripts/test/muse-stories-pack.mjs`.
