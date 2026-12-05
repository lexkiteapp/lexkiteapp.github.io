# Spec: Khóa học tiếng Đức (tl `de`, A1→B2, định dạng Goethe-Zertifikat)

> TL;DR: Cùng engine và nền `Target`/`tl` như es/fr/ja/ko: thêm dòng bảng + dữ liệu, không nhánh code mới. Cờ `de_course`/`de_course_pct`/`de_kill` mặc định TẮT, `ready: false` tới khi qua cổng. Điểm không nêu = theo `spanish-course.md`.

## Riêng của de
- Chuẩn Hochdeutsch (Đức). Danh từ viết hoa, giống m/f/n (der/die/das), số nhiều bắt buộc (không đếm được: chính từ đó). Lint chặn dạng chỉ dùng ở Áo/Thụy Sĩ.
- Kiểm: LanguageTool `de-DE`, kaikki `German` (wikt-check cần giữ chữ hoa – làm ở W1).
- Nguồn: thứ hạng FrequencyWords `de_50k` (CC BY-SA 4.0, chỉ dùng thứ hạng); Wiktionary/kaikki (CC BY-SA, chỉ kiểm chéo CI); ví dụ tự soạn.
- Giọng: Kokoro không có tiếng Đức → Piper `de_DE-thorsten-medium` (dữ liệu CC0), thử thêm kerstin/ramona. Chốt sau lượt mẫu `word-audio-tl` tl=de; không đạt cổng → giữ giọng máy, báo chủ dự án.
- Thi: nhãn "Luyện theo định dạng Goethe-Zertifikat", không đề thật.

## Lô
W0 khung + seed 30 (xong) → W1 từ ≥ 3.000 (`target-content` tl=de, lô 300) → W2 ngữ pháp A1–B2 (≥ 165 điểm) + câu điền từ + giải thích 15 ngôn ngữ + Can-do → W3 phát âm + kiểm tra cấp độ → W4 cuộc gọi ≥ 24 + lộ trình → W5 đề → W7 mở cờ.
