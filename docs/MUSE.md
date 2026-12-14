# Muse thu âm – giọng giáo viên Emma/James cho phần CỐ ĐỊNH

> TL;DR: (kế hoạch 14/12, Muse thu nhanh và hay) Muse thu TRƯỚC theo tầng ưu tiên (lời giáo viên cố định → ví dụ từ điển → bài/phát âm → hội thoại → còn lại), mỗi lô ~200 câu/CSV (`scripts/muse/batches.mjs`, mục lục + số câu từng tầng bên dưới); phần chưa thu chạy trên CI bằng chatterbox-clone (miễn phí, docs/TTS-BENCH.md) dùng CHÍNH mp3 Emma/James của Muse làm mẫu giọng → một giọng nhất quán. Bản thu nạp thành `<khóa>-s3.mp3` → dùng lại nguyên cơ chế -s3 (lười, lùi về giọng cũ, kill switch, hoàn tác tầng).
> Đọc khi: gửi lô mới cho người thu, nạp zip trả về, nối thêm câu vào app.

## Quy trình
1. **Kịch bản**: `docs/muse/lo-NN.csv` (id | nhóm | EN | vi | cảm xúc | tốc độ | nguồn | giọng | tên tệp đích `emma|james/<id>.mp3`); mỗi lô ≤ 50 câu × 2 giọng. Nguồn "ĐỀ XUẤT" = chưa có trong app, owner duyệt trước khi thu. Lô 01 = gói thử 36 tệp; lô 02–03 = lô kế.
2. **Thu**: người thu trả zip đúng tên tệp (mono/stereo, mp3 ≥ 128 kbps; ≤ 6 s/câu; không nhạc nền).
3. **Nạp**: đẩy `emma/` + `james/` lên nhánh trung chuyển (vd. `muse-in/lo-01`), rồi dispatch `audio-v3.yml` với `muse_branch=<nhánh>` `muse_csv=docs/muse/lo-NN.csv`. Job `muse`: `scripts/muse/plan.mjs` (CSV → khóa app = `KVoice.lineKey(giọng, câu)`; Emma→af_heart, James→am_michael) → `scripts/muse/ingest.py` (cắt lặng mép → −16 LUFS ±0,6 bằng `av3lib.encode` → mp3 mono 24 kHz 64 kbps → cổng UTMOS/WER/lặng/độ to). Job `publish` có sẵn: cổng độ to → kho media m2 (không R2) → chỉ mục `-s3` (+ cổng lô TB WER ≤ 0,03 / UTMOS ≥ 4,0). Xong xoá nhánh trung chuyển.
4. **App**: không đổi mã. Khóa có trong chỉ mục -s3 → phát bản Muse; thiếu/lỗi tải → bản cũ; tắt: `lk.cfg.v.audio_v3=0`; hoàn tác theo tầng: `rollback_tier=1`. Câu `inApp=false` (đề xuất) đã nạp sẵn, dùng khi app nói đúng câu đó.
5. **Lô thử 36 tệp (14/12)**: mẫu 44,1 kHz mono 128 kbps, độ to −16,2…−17,2 LUFS (James lệch tới −17,2, đỉnh −0,7…−4,5 dBFS), lặng đầu ≈ 0,05 s, dài 0,6–4,8 s → dùng được; yêu cầu lần sau: đỉnh ≤ −1,5 dBFS, đuôi lặng ≤ 0,3 s.

## Kế hoạch phủ toàn bộ (14/12)
- **Số câu thu** (dedupe theo giáo viên + chữ; một bản thu phục vụ nhiều khóa Anh/Mỹ): lời giáo viên cố định 2.532 · T0 ví dụ từ điển 9.749 · T1 bài luyện/phát âm 4.194 · T2 hội thoại/nói 7.424 · T3 còn lại 22.552 → **46.451 câu = 46.451 tệp, 234 lô ≤ 200 câu**, phủ 71.373 khóa app. Giọng nữ (af/bf) → Emma, nam (am/bm) → James (nữ chiếm đa số: T0 100 % Emma).
- **Chọn đi tới đâu**: Muse làm tầng nào thì CI KHÔNG chạy tầng đó (`audio-v3.yml` input `tier`); CI lấp phần còn lại. Quy tắc ưu tiên "Muse > CI": nạp Muse TRƯỚC khi CI chạm khóa đó (todo.mjs bỏ khóa đã có -s3). Khóa đã có -s3 của CI thì KHÔNG ghi đè được (CDN đệm 1 năm theo tên tệp) – muốn nâng cấp cần hậu tố riêng (-s4, đổi mã app) – chưa làm.
- **Anh/Mỹ**: câu giống chữ ở cả giọng Anh (bf_*) và Mỹ (af_*) dùng một bản thu Muse (giọng Mỹ) – quyết định của chủ nếu muốn thu riêng bản Anh (thêm ~9.700 câu T0).
- **CI dùng giọng Muse làm tham chiếu clone** (chatterbox-clone): mẫu `scripts/audio-v3/ref/{emma,james}.mp3` (≈ 11 s mỗi giọng, ghép từ ob01+ob02+ph04 của gói thử, 24 kHz −16 LUFS) – bật bằng biến môi trường `LX_MUSE_REF=1` (chỉ giọng Mỹ af/am; giọng Anh vẫn mẫu Kokoro bf_*). Khả thi kỹ thuật: Chatterbox nhân bản zero-shot từ ~10 s, giấy phép Chatterbox MIT không ràng buộc mẫu tham chiếu. **Giấy phép dùng đầu ra Muse làm mẫu clone: CHƯA xác minh điều khoản Muse – chủ (người trả phí, sở hữu đầu ra theo điều khoản gói) xác nhận trước khi bật `LX_MUSE_REF` cho cả kho.** Đã dựng bench A/B (`tts-bench.yml` engine `chatterbox-muse`: 11 câu Muse thật × Emma/James để nghe so với bản thu thật).

## Nạp lô Muse trả về (một lệnh)
`bash scripts/muse/send.sh ~/Downloads/F-loigiaovien-001.zip [~/Downloads/T0-001.zip …]` → giải nén, đẩy nhánh trung chuyển `muse-in/<giờ>`, dispatch `audio-v3.yml` (`muse_branch`, `muse_csv` trống = quét mọi `csv/*.csv` của nhánh). Nhiều zip = MỘT lần publish. ≤ ~1000 tệp/lần (cổng ASR+UTMOS CPU ≈ 2 s/tệp). Xong thì xoá nhánh `muse-in/*`. Muse làm tầng nào thì không chạy `tier` đó trên CI.

## Hồ sơ cổng cho bản thu NGƯỜI (14/12, coordinator duyệt)
Cổng TTS (UTMOS ≥ 3,5; TB-lô tầng WER ≤ 0,03 / UTMOS ≥ 4,0) **giữ nguyên cho TTS**. Bản Muse đi hồ sơ riêng (`av3lib.gate(human=True)`, `ingest.py`), vì UTMOS là thước TTS và vô nghĩa với clip < 1 s (lô F-001: 20 cảm thán "Great!" MOS 1,8–3,4 dù thu tốt):
- **Bỏ**: UTMOS và cổng TB-lô (kết quả đánh dấu tầng `M`, `merge.mjs` không tính). **Thay bằng kiểm khách quan từng clip**: độ to **chuẩn hoá về −16 LUFS ±0,6 (nén nhẹ + limiter đỉnh) rồi mới đo** — chỉ loại khi sau chuẩn hoá vẫn lệch; clipping; nhiễu nền (chỉ đo ở chỗ nghỉ thật ≥ 20 dB dưới mức lời: SNR lời/nền ≥ 25 dB; clip nói liền không có chỗ nghỉ → không kết luận, bỏ qua); độ dài 0,2–15 s; lặng mép ≤ 0,35 s; nghỉ giữa câu ≤ 0,8 s; tốc độ chữ/giây; **WER ≤ 10 % giữ hard**.
- **WER trượt**: nếu toàn chữ cái rời → đánh vần → thu lại. Còn lại chạy ASR thứ hai (Whisper medium.en) + so dạng nói (số, ký hiệu, viết tắt như LA-10C): khớp → qua, ghi lý do trong `muse-report.json` mục `asr2`; không khớp → mục `rerecord` (id + câu chữ + nghe được) để owner thu lại (Muse thu nhanh, rẻ hơn hạ chuẩn).
- Clip trượt không vào chỉ mục (app giữ giọng cũ). Báo cáo `rerecord` in cuối log `publish` (dòng `THU LẠI`).

- Chữ ghi theo âm tiết trong corpus (`BI-cy-cle`, `ad-ver-TISE-ment`): người thu đọc TỪ, nên WER so với từ ghép lại (`bicycle`) — lô F-001 lần 1 trượt oan 20+ clip vì so với dạng gạch nối.
