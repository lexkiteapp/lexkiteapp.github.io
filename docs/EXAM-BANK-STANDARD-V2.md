# ĐỀ XUẤT: chuẩn kho đề thi v2 (chưa áp dụng — chờ điều phối duyệt)

> TL;DR: Đề xuất (chưa áp dụng) nâng chuẩn kho đề thi từ "đủ số mục" lên "đủ bộ đề thi thật, giải thích tốt, phân bố level, giám khảo LLM"; chưa đổi ngưỡng nào, chờ điều phối duyệt.

Trạng thái: **đề xuất 17/12/2026**. KHÔNG đổi `EXAM_STD`, sàn hay trọng số nào trong `scripts/content-score.mjs`. Dòng "Đề thi" hiện 100 % vì chuẩn v1 là *số mục* (800/800…), đạt từ lâu; mục tiêu v2 là đo thứ người học thật sự nhận được: **đủ bộ đề thi thật, giải thích tốt, phân bố level, giám khảo LLM**. Số liệu lấy từ `reports/content-stats.json`, `reports/bank-audit.json`, `content/pipeline/bank-judge.json` (17/12).

## 1. Chuẩn mới A — "bộ đề đủ phần" (đo = số đề thi đủ phần dựng được, tất định)
Số đề đủ phần = min theo phần của (mục có / mục mỗi đề). Cấu trúc mỗi đề theo `content/exams/spec/*.json`.

| Kỳ thi | Mục mỗi đề | Hiện có | Đề đủ phần hiện tại | Đề xuất chuẩn v2 |
|---|---|---|---|---|
| IELTS Listening | 4 phần (1 bài/phần) | 200/200/200/200 | 200 | giữ 200 (đã dư; không nâng) |
| IELTS Reading AC | 3 passage | 260/260/280 | 260 | giữ |
| IELTS Reading GT | 3 section | 135/131/134 | 131 | **160** |
| IELTS Writing T1/T2 | 1 đề mỗi task | 80 / 200 | 80 | T1 **120** |
| TOEIC L&R (200 câu: P1 6, P2 25, P3 39, P4 30, P5 30, P6 16, P7 54) | — | 60/250/390/300/300/160/540 | **10** (thắt ở P1, P2, P3, P4…) | **20 đề** (nâng mọi phần ×2 → thêm ≈ 1.000 câu) |
| TOEIC S&W | 11 câu nói + 8 viết | 190 | chưa đo (cần số mục/đề từ spec) | **20** |
| TOEFL (2026): Reading 3 phần, Listening 4 loại, Writing 3 loại, Speaking 2 loại | — | xem content-stats | chưa đo; điểm hẹp nhất là Writing email/discussion 36 mục | **50 đề** (email/discussion lên 50) |
| Cambridge A2–C2 | 1 đề đủ phần | 6 mỗi level | 6 | **10** mỗi level (+20 đề) |
| JLPT 読解 / TOPIK II 읽기 | — | 163 / 60 | — | cho **trọng số > 0** (hiện 0) sau khi đạt, vì đã vượt chuẩn |

Cách chấm: dòng mới `đề đủ phần: <kỳ thi>` = min(đề dựng được)/chuẩn v2, trọng số chia đều với dòng v1 hiện có (v1 giữ nguyên như sàn lùi, không bỏ).
Ước lượng việc: TOEIC +10 đề ≈ 1.000 câu mới; Cambridge +20 đề; TOEFL Writing email/discussion +14 mỗi loại.

## 2. Chuẩn mới B — chất lượng giải thích (đo từ `bank-audit`)
Hiện sàn chỉ có "lời giải rập khuôn ≤ 2 %" (gộp trung bình toàn kho, che điểm yếu theo nhóm). Đề xuất kiểm **từng nhóm**, không trung bình:

| Chỉ số (mỗi nhóm) | Hiện tệ nhất | Chuẩn v2 |
|---|---|---|
| rập khuôn (`templatedExplainPct`) | TOEIC Listening **12,8 %**, TOEIC Reading 4 %, TOEFL Reading 4 % | ≤ 2 % *mọi* nhóm |
| lời giải có nêu lý do loại đáp án nhiễu | chưa đo | ≥ 80 % câu (đo bằng giám khảo, xem C) |
| nhiễu trùng (`dupOptionPct`) | GRAMMAR 2 % | 0 % |
| lệch vị trí đáp án (`posSkew`) | TOEIC L 1,2 · TOEFL L 1,3 | ≤ 1,0 mọi nhóm |
| đáp án đúng là lựa chọn dài nhất | TOEFL L 9,8 % | ≤ 8 % mọi nhóm |
| lời giải không nhắc đáp án (`explainNotMentionAnsPct`) | TOEFL L 95,1 · READTESTS 96,4 | **chỉ theo dõi** (nghe/đọc hiểu dài hợp lệ không nhắc nguyên văn); không đưa vào cổng |

## 3. Chuẩn mới C — giám khảo LLM
Hiện 94,4 % qua (1.455/1.542), trọng số 35 trong "Chất lượng đề" nhưng chạy mẫu. Đề xuất: chuẩn **≥ 97 %**, mẫu ≥ **3.000** câu (phủ mọi nhóm ≥ 100 câu), các câu `low` bị sửa/thay (danh sách ở `bank-judge.json.low`), không hạ ngưỡng chấm.

## 4. Chuẩn mới D — phân bố level
- Ngữ pháp trắc nghiệm: A1 237 · C2 206 so với B1 841 → đáy ô ≥ **300** (A1, C2 mỗi +100) để cân với bậc Can-do.
- Vocab C2 chỉ 199 mục (A1 827, B2 2.980): ô đáy ≥ **600**.
- Mỗi câu đề thi có thẻ `lo` (Can-do) hợp lệ — đã 100 % ở 12.750 mục; giữ.
- Bài đọc ngắn: A2–C1 mỗi level 75–87 so với A1 128 / C2 165 → đáy ≥ **100** mỗi level (A2/B1/B2/C1 +13…25).

## 5. Thứ tự đề xuất & điểm đo được
1. B (rập khuôn TOEIC Listening) + C (sửa câu `low`): sửa nội dung có sẵn, không tăng quy mô.
2. A-TOEIC (+10 đề) và A-Cambridge (+20 đề): đòn bẩy lớn nhất, đo được ngay bằng dòng "đề đủ phần".
3. D (ngữ pháp A1/C2, vocab C2, đọc ngắn).
4. A-TOEFL, JLPT/TOPIK có trọng số.

Mọi dòng mới đi vào `content-score` với trọng số do điều phối đặt, kèm `floors` ở mức hiện có (không hạ). Chưa làm gì ngoài tài liệu này.
