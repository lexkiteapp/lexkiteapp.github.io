# Nghe nền (bgaudio) – LKBg

> TL;DR: Một trình phát `<audio>` dùng chung (LKBg) để nghe Hội thoại/Truyện/Nghe khi khóa màn hình hoặc ở nền: hàng đợi, Media Session, hẹn giờ, nhớ vị trí, kill switch `bgaudio`.
> Đọc khi: sửa trình phát nền, Media Session hoặc thêm màn nghe liên tục.
Mục tiêu: nghe Hội thoại / Truyện / Nghe khi thu app xuống nền, khóa màn hình, máy sleep mà không dừng; nhẹ pin.
- Web: `web/cpack/bg/bgplayer.js (gói lười bgaudio)` (`LKBg`): MỘT `<audio>`, hàng đợi URL, `ended`→câu kế (không setTimeout), nạp trước 1 tệp, Media Session (play/pause/prev/next/seekto/±10 s), tốc độ 0.75–1.25, hẹn giờ 15/30/60 (so mốc thời gian ở sự kiện audio), nhớ vị trí `lk.bg:<id>`. Không Wake Lock/Web Audio/polling. Nền → `body.lk-bg` (CSS tạm dừng hoạt ảnh).
- Cờ: mặc định bật; tắt `lk.cfg {"bgaudio":0}` (hoặc `lk.bgaudio=0`) → `LKBg.enabled()` false, nơi gọi giữ hành vi cũ.
- Nơi dùng: Nghe (listening.js, nút "Nghe liên tục"); Hội thoại/Truyện theo PR kế (cùng API).
- iOS: Info.plist đã có `UIBackgroundModes audio`. Android: PR2 foreground service mediaPlayback (docs/ANDROID-FGS.md).
- Đo: số wakeup/s + main-thread khi nền (Chrome tracing) ghi trong PR.
