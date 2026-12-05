# Spec: Khóa học tiếng Trung (tl `zh`, định dạng HSK)

> TL;DR: Cùng engine và nền `Target`/`tl` như de: thêm dòng bảng + dữ liệu. Cờ `zh_course`/`zh_course_pct`/`zh_kill` mặc định TẮT, `ready: false`. Điểm không nêu = theo `german-course.md`.

## Riêng của zh
- Phổ thông thoại, GIẢN THỂ; không giống/số nhiều; pinyin có dấu thanh bắt buộc; IPA kèm chữ thanh điệu. Kiểm: LanguageTool `zh-CN`, kaikki `Chinese`. Nguồn thứ hạng FrequencyWords `zh_cn_50k` (CC BY-SA 4.0); cấp HSK ở W1 lấy từ `drkameleon/complete-hsk-vocabulary` (MIT). Giọng: Piper `zh_CN-chaowen-medium` (CC0); loại `huayan` (giấy phép không rõ), `xiao_ya` (phi thương mại). Việc W1 còn: tách từ/chữ phồn thể trong danh sách tần suất, kiểm pinyin bằng nguồn mở.
- Giọng chưa chốt: chờ lượt mẫu `word-audio-tl`; không đạt cổng → giữ giọng máy.

## Lô
W0 khung + seed 30 → W1 từ ≥ 3.000 → W2 ngữ pháp → W3 phát âm + kiểm tra cấp độ → W4 cuộc gọi + lộ trình → W5 đề → W7 mở cờ.
