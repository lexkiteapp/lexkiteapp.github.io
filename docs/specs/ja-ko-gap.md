# Ma trận thiếu: tiếng Nhật (ja) và Hàn (ko) – 03/12/2026

> TL;DR: ja đạt 100 điểm "Đích ja" nhưng còn thiếu độ sâu (câu điền từ, bài đọc, đề, UI #2840). ko 87,4: thiếu giải thích ngữ pháp (0/170 × 15), từ, đề TOPIK, UI.
> Đọc khi: làm nội dung ja/ko. Spec gốc: `japanese-course.md`, `korean-course.md`.

## Ma trận (đo trên main)
| Mảng | Tiếng Anh (mốc) | ja | ko |
|---|---|---|---|
| Từ qua cổng | ~20.000 | 3.649 (đích đủ N5–N1 ~10.000) | 1.887 (sàn điểm 3.000; TOPIK II ~6.000) |
| Điểm ngữ pháp | ~300 A1–C2 | 302 | 170 (A1–B2; spec ~240, thiếu C) |
| Giải thích 15 ngôn ngữ | đủ | 302/302 | **0/170** |
| Câu điền từ | 3.000 | 906 | 510 |
| Cuộc gọi AI | 60 | 24 | 25 |
| Phát âm / Can-do / placement | có | 8 / 187 / 40 | 8 / 170 / 40 |
| Bài lộ trình + UI | có | UI ở #2840; đọc N2–N1 thiếu | chưa có (`ready: false`) |
| Đề thi | nhiều loại | JLPT N5–N1: 2 đề/cấp | **TOPIK I–II: chưa có** |
| Điểm "Đích" | – | 100 | 87,4 |

## Thứ tự lô (tối đa 2 PR mở)
1. ko: giải thích ngữ pháp 170 × 15 + cổng `gx-check`.
2. ko: từ → ≥ 3.000 (artifact run 47045600211, rồi `target-content` tl=ko).
3. ko: đề TOPIK I–II tự soạn (W5).
4. ko: ngữ pháp TOPIK 5–6 (~70 điểm) + câu điền từ.
5. ja: bài đọc N2–N1 + đề JLPT thêm + câu điền từ (sau khi #2840 gộp).
6. ja/ko: mở rộng kho từ; ko UI/lộ trình (W4, W7).
