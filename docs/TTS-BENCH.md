# Bench giọng đọc tự nhiên (LX-1016 "Âm thanh dở quá")

> TL;DR: 12 câu cố định × engine MIỄN PHÍ, chấm UTMOS + WER Whisper + ngữ điệu f0 trên CI (`tts-bench.yml`). **Quyết định 14/12 (chủ nghe, chọn): `chatterbox-clone`** – Chatterbox nhân bản từ clip tham chiếu do chính Kokoro đọc (giữ Ama/Carlos + giọng Anh nhất quán), ngữ điệu/câu hỏi tự nhiên hơn hẳn Kokoro (lên giọng +4,5…+6,3 nửa cung so với +0,9). Chạy hàng loạt trên CI theo tầng (`audio-v3.yml`, ~10 runner, 3–5 ngày); Kokoro cũ giữ làm dự phòng + kill switch theo tầng.
> Đọc khi: chọn/đổi engine giọng đọc, chạy lại bench, đổi cách xử lý trước/sau TTS.

## Chạy
`workflow_dispatch` `tts-bench.yml` (input `engines`: kokoro, piper, kitten, styletts2, chatterbox, melo, pocket, chatterbox-clone; ≤ 6 job song song → chừa ≥ 16 runner). Mã: `scripts/tts-bench/` (`sentences.json` 12 câu, `prosody.py` xử lý, `gen.py` sinh, `old.mjs` bản đang sản xuất, `score.py` chấm). Không đẩy kho media, không commit audio.

## Kết quả (12 câu, mp3 64 kbps mono như sản xuất)
| cấu hình | MOS | WER | dải f0 (nửa cung) | lên giọng cuối câu hỏi | LUFS |
|---|---|---|---|---|---|
| old-prod (kokoro-js q8 + squeeze; file đo thực tế, chuẩn hoá lúc xuất bản nên độ to không đều) | 4,33–4,35 | 2,0–2,2 % | 9,1–13,4 | +0,9 | −23,5 (đo bench; bản phát hành khác) |
| kokoro (đọc nguyên câu, loudnorm) | 4,39 | 1,7 % | 13,9 | – | −17,5 |
| kokoro + tách cụm ý mọi câu | 4,37 | 2,2 % | 9,3 | 0,0 | −18,2 |
| kokoro trộn af_heart+af_bella | 4,44 | 3,2 % | 11,2 | −3,1 | −17,7 |
| kokoro + nâng f0 cuối câu hỏi (WORLD +4…+10 st) | 4,24 | 2,2 % | 9,2 | +0,1…+1,9 | −18,3 |
| piper high (lessac/ryan) | 4,34 | 3,2 % | 13,8 | −0,6 | −17,0 |
| chatterbox (CPU) | 4,38 | 2,7 % | 18,4 | +9,9 | −17,1 |
| kitten mini | 4,04–4,15 | 3,7–6,2 % | 11–13 | −0,6 | −17,3 |
| melo EN | 3,66–3,72 | 7–7,4 % | 9,2 | +2,0 | −16,4 |
| **chatterbox-clone** (plain / prosody; RTF 6,0 / 7,0 trên runner CI) | 4,43 / 4,41 | 2,0 % | 11,8 / 10,4 | **+4,5 / +6,3** | −23,1 (trước loudnorm của đường ống) |
| pocket-tts (Kyutai, giọng dựng sẵn; RTF 0,4–0,5) | 3,65 / 3,56 | 2–3 % | 15,0 / 13,8 | +1,0 / +2,9 | – |
| kokoro v3 (đường ống audio-v3, `new-v3`) | 4,36 | 2,0 % | 9,3 | +1,1 | −16 |
| styletts2 | lỗi cài/chạy trên CI, chưa đo | | | | |

## Kết luận
- UTMOS bão hoà quanh 4,35–4,45: không phân biệt được "tự nhiên" giữa các engine tốt → đọc thêm dải f0 và lên giọng câu hỏi.
- **Chatterbox** là engine ngữ điệu giống người nhất (dải f0 18, câu hỏi +10 nửa cung ở giọng mặc định). Điểm yếu cũ: RTF ≈ 11 và một giọng. **Cách khắc phục (14/12):** nhân bản giọng từ clip tham chiếu Kokoro (`chatterbox-clone`, RTF 6–7 trên runner CI, UTMOS 4,41–4,43, WER 2 %, lên giọng câu hỏi +4,5…+6,3) → giữ Ama/Carlos; còn watermark Perth (không nghe được). 71 k câu ≈ 500 giờ runner ≈ 2–3 ngày với 10 runner song song → **được chọn**, chạy theo tầng ưu tiên (`docs/STORAGE.md` §8).
- **pocket-tts** (Kyutai ~100M, MIT mã / CC-BY-4.0 trọng số): nhanh (RTF ≈ 0,4) nhưng UTMOS ≈ 3,6 → không dùng; bản nhân bản chưa chạy được trên CI.
- **F5-TTS** (trọng số CC-BY-NC), **XTTS** (CPML phi thương mại): loại vì giấy phép. **Orpheus 3B**: quá nặng cho CPU CI.
- Tách cụm ý MỌI câu làm HẸP ngữ điệu (13,9 → 9,3) → chỉ tách câu dài (> 22 chữ). Nâng f0 bằng WORLD làm giảm MOS (4,24, min 3,3) mà lên giọng chỉ +1,9 → bỏ.
- Lỗi đo được của bản cũ, sửa bằng xử lý (giọng không đổi): độ to −23,5 → −16 LUFS; số/tiền/giờ/viết tắt đọc thành chữ; cắt lặng mép đoạn; bỏ ép mọi quãng nghỉ ≤ 0,3 s; nghỉ theo dấu câu ở câu dài.
- Giới hạn còn lại của Kokoro: hạ giọng cuối câu hỏi (−3…+1 nửa cung) → lý do chuyển sang chatterbox-clone.
- Cổng đường ống audio-v3 (không nới): mỗi câu UTMOS ≥ 3,5, WER ≤ 10 %, lặng mép ≤ 0,35 s, nghỉ ≤ 0,8 s, không clip, tốc độ 0,9–5 chữ/s (không cắt/nuốt từ); thêm cổng THEO LÔ-TẦNG khi vào chỉ mục: TB WER ≤ 3 % và TB UTMOS ≥ 4,0. Hoàn tác từng tầng: `audio-v3.yml` input `rollback_tier`; chạy nền tự động qua cron khi biến repo `AUDIO_V3_AUTO=1`.

## Giấy phép
Chatterbox MIT (chủ chọn), Kokoro Apache-2.0 (clip tham chiếu + dự phòng), Piper MIT (giọng theo từng bộ dữ liệu), Kitten Apache-2.0, Chatterbox MIT, MeloTTS MIT, UTMOS (SpeechMOS) MIT.
