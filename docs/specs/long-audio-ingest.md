# Bài nghe dài giọng người thật (nghe thi + hội thoại) – nạp Muse lớp `long` (spec-lite, 18/12)
> TL;DR: 160 bản thu Muse DOT6 (nghe thi `ls001–040`, hội thoại `dA001–060` / `dB001–060`, 10–60 s, nhiều giọng) không vào được đường `-s3` (khóa băm từng câu, trần 15 s). Thêm **lớp `long`**: khóa = id bài, trần **90 s**, cùng mọi ngưỡng khác; mp3 `<id>-s3.mp3` đi chung kho media + Worker; chỉ mục riêng `cpack/longaudio/keys.js`; màn lười `#/longaudio/listen|dialog`.
> Đọc khi: sửa `scripts/muse/{plan.mjs,ingest.py,long-data.mjs}`, `scripts/audio-v3/{merge.mjs,long.mjs}`, `web/cpack/longaudio/*`, `docs/muse/long-*.csv`.

## Vì sao
`plan.mjs` chỉ tạo khóa `KVoice.lineKey(giọng, câu)` và `ingest.py` chặn clip ngoài 0,2–15 s. Đoạn nghe thi/hội thoại là **bài mới** (chưa có trong app), nhiều người nói trong MỘT tệp, nên không có "câu" để khớp. Muse đã thu xong → cần đường nạp riêng, không nới ngưỡng nào khác.

## Dữ liệu và khóa
- Nguồn kịch bản: `docs/muse/long-{nghe-thi_40,hoi-thoai-A_60,hoi-thoai-B_60}.csv` (cột `id, nhom, muc_tieu, chu_can_doc, kich_ban, giong, ten_tep`). `kich_ban` = từng dòng `F-UK: lời`.
- Khóa = `id` (`ls###`, `dA###`, `dB###`; regex `^(ls|dA|dB)\d{3}$`). Không đụng khóa băm câu. mp3 = `<id>-s3.mp3`.
- `node scripts/muse/long-data.mjs` sinh `web/cpack/longaudio/data.js` (≈31 KB gz, tải lười) – `--check` đỏ nếu lệch CSV.

## Nạp (CI)
1. Staging: nhánh `muse-in/…` chứa `nghe/*.mp3` hoặc `hoithoai/*.mp3` + `csv/<gói>.csv` (như các đợt trước). `plan.mjs --scan` thấy cột `kich_ban` → mục `{file, keys:[id], text, long:true}`.
2. `ingest.py`, nhánh `long`: SNR ≥ 25 dB · cắt lặng + nén nhẹ + −16 LUFS ±0,6 (cùng `av3lib.encode`) · không clip · **độ dài ≤ 90 s** (thay 15 s) · WER ≤ 10 % (small.en → medium.en, `hear/hear2`, ngưỡng `WER_MAX` y nguyên). Đạt → `<id>-s3.mp3` + `res[id] = ok|5.00|wer|G`; trượt → `fail:<lý do>` + `rerecord` trong `muse-report.json` (danh sách gửi Muse làm lại).
3. Đích kho: `muse_repo=m5` (T3, còn chỗ; ≈ 25 MB cho 160 bài ở 40 kbps), CDN `audio.lexkite.com/audio/l/<id>-s3.mp3` (Worker dò m2→m3→m5). Không R2. Free-tier: tải một lần/bài, cache 1 năm.
4. `merge.mjs`: tầng `G` KHÔNG vào `s3-index*.js` và không tính cổng TB-lô TTS; ghi `infra/long-keys.txt` + sinh `web/cpack/longaudio/keys.js` (`LONG_AUDIO_OK`). `audio-v3.yml` commit thêm hai tệp này. Hoàn tác = `git revert` commit chỉ mục (tệp mp3 giữ nguyên).

## Màn nghe
- Route `#/longaudio/listen[/cambridge|ielts|toeic]` (bài nghe thi) và `#/longaudio/dialog[/A2|B1]` (hội thoại); gói lười `longaudio` (`bundles.js`), không vào khung app (trần gz).
- Chỉ hiện bài có id trong `LONG_AUDIO_OK`. Mỗi thẻ: tiêu đề tiếng Anh, cờ giọng, nút **Nghe bài này / Dừng** (một trình phát chung, lùi base CDN kế khi lỗi), **Xem lời thoại** (script từng người).
- Lối vào: một nút phụ cuối `#/listening` ("Nghe đề thi giọng người thật") và cuối danh sách `#/roleplay` ("Nghe hội thoại giọng người thật"). Không sửa khung Stitch; không đổi luồng thi/roleplay có sẵn.
- Kill switch dùng chung `lk.cfg.audio_v3 = 0` → màn báo tạm tắt. i18n: 8 chuỗi `longaudio` + 2 chuỗi lối vào trong `lazyui` (en viết tay, 13 ngôn ngữ còn lại do CI dịch).

## Không làm (cố ý)
Không gắn bài mới vào đề IELTS/Cambridge/TOEIC có câu hỏi (chưa có câu hỏi cho 160 bài này); không nghe từng câu (`-ls.mp3`) / không mốc thời gian; không đụng ngưỡng WER/SNR/LUFS hay GRACE. Việc sau: ghép câu hỏi + chấm cho `ls###`, đẩy `dA/dB` vào luồng ngày (ROADMAP #13).

## Nghiệm thu
`node scripts/test/long-audio.mjs` (plan 160 bài, dữ liệu khớp CSV, màn jsdom, kill switch, bundle/route/i18n, tầng G trong merge) xanh · `muse-check-long`/`audio-v3` ra danh sách id trượt → gửi Muse · id đạt mới vào `keys.js`.

## Bổ sung: gói Cambridge nghe có clip dài (`MUSE-GIONG_cambridge-nghe-*`)
Khác lớp `long` ở trên: đây là **khóa -s3 thường** (`KVoice.lineKey(giọng, chữ)`) nên tệp vào `s3-index` và audio-coverage nâng đúng câu; chỉ **trần độ dài** được nới riêng.
- `node scripts/muse/camb-csv.mjs <DE-BAI/clips.json> --out docs/muse/<gói>.csv`: id clip `<cấp>t<đề>-p<phần>u<bài>l<dòng>` → dòng kịch bản trong `web/cpack/cambridge` (đối chiếu chữ; id/chữ lệch hoặc đề chưa gộp = lỗi) → giọng app (`KVoice.voices`, người dẫn `bm_george`) + khóa. Chạy SAU khi đề t7/t8… đã gộp vào repo.
- Cột `tran_giay` (16–90): clip >28 từ ghi 90 → `plan.mjs` `maxsec` → `ingest.py` → `av3lib.gate(maxsec=…)`. Mặc định 15 s không đổi; SNR ≥ 25 dB, −16 LUFS, WER ≤ 10 % (small→medium), clipping, lặng mép giữ nguyên.
- Gói trả `.wav`; CSV đặt `ten_tep_dich=<id>.wav` (ingest đọc mọi định dạng qua ffmpeg). Test: `scripts/test/camb-long.mjs`.
