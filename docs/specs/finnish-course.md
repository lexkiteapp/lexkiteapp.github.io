# Spec: Khóa học tiếng Phần Lan (tl `fi`, định dạng YKI)

> TL;DR: Cùng engine và nền `Target`/`tl` như de: thêm dòng bảng + dữ liệu. Cờ `fi_course`/`fi_course_pct`/`fi_kill` mặc định TẮT, `ready: false`. Điểm không nêu = theo `german-course.md`.

## Riêng của fi
- Kirjakieli; không giống; danh từ bắt buộc số nhiều nominatif; biến cách trong câu → `exForm`. Kiểm: kaikki `Finnish`; LanguageTool KHÔNG hỗ trợ tiếng Phần Lan → không có cổng này (2 giám khảo + dịch ngược + Wiktionary giữ nguyên). Nguồn thứ hạng FrequencyWords `fi_50k` (CC BY-SA 4.0). Giọng: Piper `fi_FI-harri-medium` (CC0).
- Giọng chưa chốt: chờ lượt mẫu `word-audio-tl`; không đạt cổng → giữ giọng máy.

## Lô
W0 khung + seed 30 → W1 từ ≥ 3.000 → W2 ngữ pháp → W3 phát âm + kiểm tra cấp độ → W4 cuộc gọi + lộ trình → W5 đề → W7 mở cờ.
