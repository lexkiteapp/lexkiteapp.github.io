# Bench giọng đọc tự nhiên (LX-1016 "Âm thanh dở quá")

> TL;DR: 12 câu cố định × engine MIỄN PHÍ, chấm UTMOS + WER Whisper + ngữ điệu f0 trên CI (`tts-bench.yml`). Kết quả 13/12: không engine nào hơn Kokoro đủ để đổi giọng (nhất quán Ama/Carlos); lỗi đo được của bản cũ là độ to −23,5 LUFS, số/viết tắt, quãng nghỉ; giữ Kokoro, sửa phần xử lý.
> Đọc khi: chọn/đổi engine giọng đọc, chạy lại bench, đổi cách xử lý trước/sau TTS.

## Chạy
`workflow_dispatch` `tts-bench.yml` (input `engines`, mặc định 6 engine, ≤ 6 job song song → chừa ≥ 16 runner). Mã: `scripts/tts-bench/` (`sentences.json` 12 câu, `prosody.py` xử lý, `gen.py` sinh, `old.mjs` bản đang sản xuất, `score.py` chấm). Không đẩy kho media, không commit audio.

## Kết quả (12 câu, mp3 64 kbps mono như sản xuất)
| cấu hình | MOS | WER | dải f0 (nửa cung) | lên giọng cuối câu hỏi | LUFS |
|---|---|---|---|---|---|
| old-prod (kokoro-js q8 + squeeze) | 4,35 | 2,2 % | 13,4 | +0,9 | −23,5 |
| kokoro (đọc nguyên câu, loudnorm) | 4,39 | 1,7 % | 13,9 | – | −17,5 |
| kokoro + tách cụm ý mọi câu | 4,37 | 2,2 % | 9,3 | 0,0 | −18,2 |
| kokoro trộn af_heart+af_bella | 4,44 | 3,2 % | 11,2 | −3,1 | −17,7 |
| kokoro + nâng f0 cuối câu hỏi (WORLD +4…+10 st) | 4,24 | 2,2 % | 9,2 | +0,1…+1,9 | −18,3 |
| piper high (lessac/ryan) | 4,34 | 3,2 % | 13,8 | −0,6 | −17,0 |
| chatterbox (CPU) | 4,38 | 2,7 % | 18,4 | +9,9 | −17,1 |
| kitten mini | 4,04–4,15 | 3,7–6,2 % | 11–13 | −0,6 | −17,3 |
| melo EN | 3,66–3,72 | 7–7,4 % | 9,2 | +2,0 | −16,4 |
| styletts2 | lỗi cài/chạy trên CI, chưa đo | | | | |

## Kết luận
- UTMOS bão hoà quanh 4,35–4,45: không phân biệt được "tự nhiên" giữa các engine tốt → đọc thêm dải f0 và lên giọng câu hỏi.
- **Chatterbox** là engine duy nhất ngữ điệu thật sự giống người (dải f0 18, câu hỏi +10 nửa cung) nhưng RTF ≈ 11 trên CPU (71 k câu ≈ hàng chục giờ toàn bộ runner), chỉ một giọng mặc định (nhân bản giọng cần mẫu tham chiếu → khó giữ Ama/Carlos), có watermark Perth. Không dùng đại trà; ứng viên lại khi có runner GPU miễn phí.
- **F5-TTS** (trọng số CC-BY-NC), **XTTS** (CPML phi thương mại): loại vì giấy phép. **Orpheus 3B**: quá nặng cho CPU CI.
- Tách cụm ý MỌI câu làm HẸP ngữ điệu (13,9 → 9,3) → chỉ tách câu dài (> 22 chữ). Nâng f0 bằng WORLD làm giảm MOS (4,24, min 3,3) mà lên giọng chỉ +1,9 → bỏ.
- Lỗi đo được của bản cũ, sửa bằng xử lý (giọng không đổi): độ to −23,5 → −16 LUFS; số/tiền/giờ/viết tắt đọc thành chữ; cắt lặng mép đoạn; bỏ ép mọi quãng nghỉ ≤ 0,3 s; nghỉ theo dấu câu ở câu dài.
- Giới hạn còn lại: Kokoro hạ giọng cuối câu hỏi (−3…0 nửa cung); không có cách miễn phí nhẹ để sửa.

## Giấy phép
Kokoro Apache-2.0, Piper MIT (giọng theo từng bộ dữ liệu), Kitten Apache-2.0, Chatterbox MIT, MeloTTS MIT, UTMOS (SpeechMOS) MIT.
