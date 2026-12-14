# Spec: lời giáo viên cố định do Muse thu (teacher-lines)

> TL;DR: lời chào/khen/sửa/phát âm/ăn mừng/nhắc nhở/mở roleplay (lo-01..03, 126 câu × Emma/James) thu bằng Muse, nạp thành `-s3`, app dùng khi bản thu đã có; chưa có → lời cũ. Một cờ + kill switch, không đổi màn.
> Đọc khi: nối thêm sự kiện/màn nói lời giáo viên, hoặc sửa kill switch `teacher_lines`.

**Mục tiêu:** giọng người thật cho lời giáo viên lặp lại nhiều nhất, không rủi ro: không bản thu = hành vi cũ nguyên vẹn.

## Thiết kế
- **Nguồn lời**: `KVoice.TEACHER_LINES` (`web/js/listen/kvoice.js`), 7 sự kiện: `greet · praise · fix · pron · streak · remind · roleplay`, sinh từ `docs/muse/lo-0[123].csv`. `{N}` = tên giáo viên Muse (Emma/James).
- **Chọn lời**: `KVoice.teacherLine(ev, who, n)` → `{text, voice}` hoặc `null`. Chỉ trả câu mà khóa `lineKey(voice, text)` **đã có trong chỉ mục `-s3`** (bản Muse đã nạp, qua cổng hồ sơ người – `docs/MUSE.md`); xoay vòng theo `n`. Giọng: ama→`af_heart` (Emma), carlos→`am_michael` (James).
- **Phát**: không đổi đường phát. `UI.tts` nhận `hq(k) = LISTEN_AUDIO.has(k) || LISTEN_AUDIO_S3.has(k)` → khóa chỉ có `-s3` (lời Muse không có bản Kokoro cũ) vẫn phát HQ; lỗi tải → về giọng máy như mọi câu.
- **Nối vào màn**: lô này = màn bài học (`lesson/ui.js react()`: praise/fix thay `OK_LINES/NO_LINES` khi có bản Muse). Các sự kiện còn lại (`greet` onboarding/Hôm nay, `streak` path-reward, `remind`, `roleplay` mở đầu, `pron`) có sẵn API `KVoice.teacherLine(ev, who, n)`; từng màn nối theo PR riêng (một màn = một PR, cùng mẫu 3 dòng).
- **Cờ/kill switch**: `lk.cfg.v.teacher_lines=0` hoặc `localStorage lk.tl=0` → luôn lời cũ. Bật mặc định (rollout 100 %: không có bản thu thì không đổi gì).
- **CI/CDN**: bản thu nạp bằng `scripts/muse/send.sh` → `<khóa>-s3.mp3` (m2, CDN đệm 1 năm theo tên). CI TTS không sinh các khóa này (không có trong corpus) nên không ghi đè bản Muse.

## Chưa làm / rủi ro
- Chưa có mp3 lo-02/lo-03 (owner chưa thu); lo-01 (36 tệp) đã nạp → praise/fix `Nice! Great! Perfect! Well done! Good work…` phát bản Muse ngay khi bản này lên live.
- Các màn ngoài bài học chưa nối (xem trên).
