# Muse thu âm – giọng giáo viên Emma/James cho phần CỐ ĐỊNH

> TL;DR: phần cố định ngắn, giá trị cao (chào/onboarding, khen/sửa lỗi, phát âm, ăn mừng, nhắc nhở, mở đầu roleplay) do người thu bằng Muse; 71 k câu corpus vẫn do chatterbox/Kokoro trên CI (miễn phí, docs/TTS-BENCH.md). Bản thu nạp thành `<khóa>-s3.mp3` → dùng lại nguyên cơ chế -s3 (lười, lùi về giọng cũ, kill switch, hoàn tác tầng).
> Đọc khi: gửi lô mới cho người thu, nạp zip trả về, nối thêm câu vào app.

## Quy trình
1. **Kịch bản**: `docs/muse/lo-NN.csv` (id | nhóm | EN | vi | cảm xúc | tốc độ | nguồn | giọng | tên tệp đích `emma|james/<id>.mp3`); mỗi lô ≤ 50 câu × 2 giọng. Nguồn "ĐỀ XUẤT" = chưa có trong app, owner duyệt trước khi thu. Lô 01 = gói thử 36 tệp; lô 02–03 = lô kế.
2. **Thu**: người thu trả zip đúng tên tệp (mono/stereo, mp3 ≥ 128 kbps; ≤ 6 s/câu; không nhạc nền).
3. **Nạp**: đẩy `emma/` + `james/` lên nhánh trung chuyển (vd. `muse-in/lo-01`), rồi dispatch `audio-v3.yml` với `muse_branch=<nhánh>` `muse_csv=docs/muse/lo-NN.csv`. Job `muse`: `scripts/muse/plan.mjs` (CSV → khóa app = `KVoice.lineKey(giọng, câu)`; Emma→af_heart, James→am_michael) → `scripts/muse/ingest.py` (cắt lặng mép → −16 LUFS ±0,6 bằng `av3lib.encode` → mp3 mono 24 kHz 64 kbps → cổng UTMOS/WER/lặng/độ to). Job `publish` có sẵn: cổng độ to → kho media m2 (không R2) → chỉ mục `-s3` (+ cổng lô TB WER ≤ 0,03 / UTMOS ≥ 4,0). Xong xoá nhánh trung chuyển.
4. **App**: không đổi mã. Khóa có trong chỉ mục -s3 → phát bản Muse; thiếu/lỗi tải → bản cũ; tắt: `lk.cfg.v.audio_v3=0`; hoàn tác theo tầng: `rollback_tier=1`. Câu `inApp=false` (đề xuất) đã nạp sẵn, dùng khi app nói đúng câu đó.
5. **Lô thử 36 tệp (14/12)**: mẫu 44,1 kHz mono 128 kbps, độ to −16,2…−17,2 LUFS (James lệch tới −17,2, đỉnh −0,7…−4,5 dBFS), lặng đầu ≈ 0,05 s, dài 0,6–4,8 s → dùng được; yêu cầu lần sau: đỉnh ≤ −1,5 dBFS, đuôi lặng ≤ 0,3 s.
