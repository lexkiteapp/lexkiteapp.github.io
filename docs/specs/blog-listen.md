# 🎧 Nghe bài viết (blog)

> TL;DR: nút "Listen · ~N min" trên bài blog phát MỘT tệp .m4a liền mạch (Kokoro-82M, Apache-2.0, một giọng/bài) dựng trên CI,
> lưu ở GitHub Release `listen-<lang>` (0 byte trong site), mốc câu nhỏ đi cùng trang và chỉ tải khi bấm. Thử nghiệm 3/12/2026: 3 bài tiếng Anh.
> Mã: `scripts/blog-listen/` · `web/js/blog-listen.js` · `.github/workflows/blog-listen.yml` · test `scripts/test/blog-listen*.mjs`.

## Luồng
1. `blog-listen.yml` (push main đổi `scripts/blog-listen/**` / `content/blog/en/*.md`, cron 6 giờ, chạy tay) → job `plan` (`plan.mjs`): bài đã đăng
   chưa có tiếng hoặc đổi chữ → ≤8 shard, chừa ≥16 runner cho PR, tối đa 24 bài/shard; còn dư → tự gọi lượt kế.
   Shard `render.mjs`: đọc trang ĐÃ build theo bộ chọn `SEL` (con trực tiếp của `article.post`: h1–h3, p, blockquote, li) → Kokoro `af_heart`
   từng câu (câu ≤ 280 ký tự) → gọt lặng (−45 dB), fade 8/12 ms, nghỉ 0,22 s giữa câu, 0,45 s giữa khối → một WAV → `loudnorm` −16 LUFS một lượt
   → AAC 32 kbps mono 24 kHz, `+faststart`. Nhịp ngoài 7–25 ký tự/s → loại bài đó. Kokoro lỗi → thử lại 2/5/15 s; một bài lỗi không chặn bài khác.
2. Băm (`RENDER_VER` + giọng + chữ từng khối) trùng JSON cũ → bỏ qua. Đổi cách dựng → tăng `RENDER_VER`.
3. Tệp → Release `listen-<lang>` ngay sau mỗi bài (`--clobber`, thử lại 4 lần; ≥900 tệp → `listen-<lang>-2`…). Job `publish` gộp mốc → `content/blog/listen/<lang>/<slug>.json` → main (`push-main.sh`).
   JSON: `{v,h,lang,voice,codec,dur,src,b:[[khóa khối,[[a,b,t0,t1],…]],…]}` – a/b = vị trí ký tự trong chữ đã chuẩn hoá của khối, t = 1/100 s.
4. `build-blog.mjs`: bài có JSON → nút + CSS + loader nhỏ, chép JSON thành `/<lang>/blog/<slug>/listen.json`. Bài chưa có → nút tắt "Sắp có" (chỉ CSS nút, không script).
5. Bấm nút: loader tạo `<audio>` và `play()` NGAY trong cú chạm (iOS), rồi nạp `/js/blog-listen.js`: thanh cố định dưới màn hình (lùi/tới theo câu, phát/dừng, tua, "còn m:ss", tốc độ giữ cao độ, nút "Nghe lại từ đầu" ⟲ (nghe hết rồi bấm phát cũng từ đầu), tên "Giọng AI …" – mỗi ngôn ngữ một giọng nên không có danh sách chọn, nút đóng),
   tô câu bằng CSS Custom Highlight (trình duyệt cũ: tô cả khối), nhớ vị trí (`localStorage lk.listen:<path>`).
   Tệp lỗi → chỉ giọng tự nhiên của máy (tên Natural/Neural/Premium/Enhanced), không có → "Audio coming soon". Không dùng giọng máy mặc định.
6. Job `e2e`: WebKit desktop, iPhone 13, Pixel 7 (Chrome thật) phát tệp thật: có tiếng, tua 60 %, lần phát đầu < 1,5 s, tô sáng, 0 lỗi console.

## Ngôn ngữ và giấy phép
- en: Kokoro-82M `af_heart` (Apache-2.0). vi: VieNeu-TTS **v3 Turbo** `Hải Đăng` (Apache-2.0; model card cho phép dùng thương mại giọng preset).
  KHÔNG dùng VieNeu-TTS bản cũ/GGUF 0.3B (dữ liệu CC-BY-NC).
- Hàng đợi: mỗi lượt một ngôn ngữ (≤8 shard cho cả hệ thống), xong thì tự gọi ngôn ngữ kế. Ngôn ngữ chưa có giọng: nút "Sắp có".

- Ứng viên (chưa bật): es pt fr de id ja ko hi ar ru tr – **Supertonic 3** `F1` (`supertonic==1.3.1`, mã MIT, mô hình OpenRAIL-M: dùng thương mại được, phải ghi rõ do máy tạo → nhãn "Giọng AI"). Thử: chạy tay `lang=de trial=true`, tải artifact `blog-listen-trial-de`, nghe đạt thì chuyển sang `VOICE`.
- zh, th: giữ "Sắp có" (zh: Kokoro bản Python cần misaki, chưa làm; th: chưa tìm được giọng được phép).
- Loại vì giấy phép (Piper): ru ruslan, tr dfki (CC BY-NC-SA); ru irina (không rõ); id news_tts, ar kareem (chỉ ghi "See URL").

## QC và lưu trữ (đo 4/12/2026)
- QC mỗi tệp trước khi tải lên (`qc.mjs`): thời lượng khớp bản ghép ±1 s, −18…−14 LUFS, đỉnh thật ≤ +2 dBTP, không lặng > 4 s, mốc câu đủ/tăng dần, nhịp 7–25 ký tự/s. Trượt → không phát hành.
- Tệp: AAC-LC mono 24 kHz 32 kbps ≈ 2,8 MB/bài (49 bài en = 135 MB). Ước tính: ~690 bài đã đăng ≈ 1,9 GB; cả ~1.520 bài (gồm hẹn giờ) ≈ 4,2 GB. Release không giới hạn tổng dung lượng (mỗi tệp < 2 GB).
- Số tệp: tối đa ~161/ngôn ngữ hiện nay, giới hạn 1000/Release; ≥900 → `listen-<lang>-2`. Git chỉ giữ JSON mốc (~5 KB/bài, ~8 MB cho tất cả).
- Không phình: cùng tên → ghi đè; `prune.mjs` (job plan) xoá tệp của bài đã gỡ và bản thừa ở Release cũ.

## Lựa chọn khác brief (đã đo)
- **Mốc câu không qua jsDelivr**: repo chính 1,6 GB, jsDelivr trả 403 "Package size exceeded the configured limit of 50 MB" → mốc đi cùng trang (cùng gốc, tải lười).
- **AAC-LC thay HE-AAC**: ffmpeg tĩnh của CI (BtbN, GPL) không có `libfdk_aac` (nonfree); `render.mjs` tự dùng HE-AAC nếu bộ mã hoá có.
- **CSP**: `media-src` thêm `https://github.com` + `https://release-assets.githubusercontent.com` (Release chuyển hướng 302 sang đó); `connect-src` đã có `cdn.jsdelivr.net`.

## Việc tiếp
Xem `~/.config/lexkite/handoffs/listen.md` (vi bằng VieNeu, 13 ngôn ngữ khác, phân tầng hàng nghìn bài, giới hạn 1000 tệp/Release).
