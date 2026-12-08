# Cinema upgrade – đối chiếu kế hoạch ngoài với repo (08/12/2026)

> TL;DR: Kế hoạch "Codex Master Plan" viết khi chưa thấy repo. Khoảng hai phần ba đã có (trình phát 9:16, phụ đề, cổng xuất bản, roleplay, hạn mức AI, rig giáo viên, FSRS, cờ 50/50). Giữ 7 việc nâng chất lượng học thành 9 PR nhỏ CU1–CU9. Loại route `/cinema`, nhập 970 tập, dàn nhân vật Emma/James và mọi thứ cần media/credit chưa duyệt.
> Đọc khi: giao việc video-học, roleplay, AI tutor; trước khi ai đó đề xuất "Cinema" hay nhân vật mới.

Nguồn: `LexKite_Codex_Upgrade_Plan_2026.md` + prompt kickoff (ngoài repo, chủ giao 08/12). Đối chiếu trên `main` `de18211323`.

## 1. Đối chiếu từng mục

| Mục kế hoạch ngoài | Trạng thái | Bằng chứng trong repo |
|---|---|---|
| Trình phát 9:16 + quiz sau video + gợi ý video kế | **Đã có** | `web/js/lesson-video.js` (gói lười `lvideo`), khe `lv-slot` ở `grammar.js`, `wordcard.js`, `path-day.js`, `lesson/ui.js`; xếp hạng `web/js/lib/video-rank.js` |
| Catalog công khai | **Đã có** | `scripts/build-video-pages.mjs` → `/video/<slug>/` 15 ngôn ngữ, VTT + transcript + sitemap video |
| Route `/cinema`, trang duyệt phim riêng | **Trùng → loại** | Lối vào hội thoại đã có `#/roleplay`, `#/speak/<id>`, `#/call`, `#/watch`; video đi vào bài qua `lv-slot` và Phiên ngày (D1) |
| Nội dung video trong app | **Thiếu nội dung** | `web/data/videos.json` chỉ có 3 mục `test:true` + 1 embed; kho đã dựng: 3.637 tập `content/video/teach2d/eps/` |
| Phụ đề theo câu (WebVTT) | **Đã có** | `lesson-video.js` đọc cue VTT, tô cue hiện tại theo `timeupdate` |
| Karaoke theo từ trong app | **Thiếu** | Timing từ đã sinh ở CI (`scripts/video/align.py`, `scripts/cine/whisper_det.py`) nhưng `enCues` (`scripts/lib/video-web.mjs`) gộp thành câu; karaoke chỉ nung trong bản render |
| QA đồng bộ phụ đề | **Đã có, chặt hơn** | `scripts/cine/qa_news.py` (≤ 60/80 ms), `teach2d/lipsync_gate.py` (±33 ms), `teach2d/qc.py` cổng `caption_sync`. Ngưỡng 100/250 ms của kế hoạch ngoài chỉ dùng cho tạo phẩm MỚI (tệp timing từ của bản web), không thay ngưỡng cũ |
| Manifest tập + validator | **Đã có** | `validateManifest`, `eligible()`, `MIN_SCORE=90` trong `scripts/lib/video-web.mjs`; sổ duyệt `content/video/web/approved.json` |
| Cổng xuất bản, trạng thái | **Đã có** | `scripts/video/approved_templates.py`, `teach2d/autopub_gate.py`, `functions/api/_clip_logic.js` (pending/approved/live/fail/archive) |
| Import dry-run một lệnh, gỡ xuất bản một bước | **Thiếu** | Có `web-rendition.mjs plan/build/publish/verify` (chỉ CI) nhưng không có lệnh soát một lô manifest trước khi vào `videos.json`, không có lệnh gỡ |
| Admin video | **Đã có** | `admin-video.js`, `admin-clips.js` (duyệt/tạm dừng/từ chối hàng loạt), `admin-studio.js`, `admin-dist.js` |
| Roleplay không cần AI/mic | **Đã có** | 60 kịch bản (`web/js/roleplay/data-*.js` 16, `web/cpack/roleplay/` 44); thứ tự trả lời: AI trên máy → `/api/ai` → nhánh `br` cố định; luôn gõ được |
| Kiểm đồ thị roleplay | **Thiếu** | Chỉ có `scripts/test/roleplay-level.mjs`. Bộ kiểm đồ thị có sẵn cho cuộc gọi: `scripts/test/call-engine.mjs` (nút đầu, đích treo, DFS, kết thúc ≤ 40 bước) |
| AI tutor: hạn mức, cầu dao | **Đã có** | `functions/api/_quota.js`, `_aichain.js` (Gemini → Groq → bận), `_aimix.js` |
| AI trả JSON có cấu trúc | **Một phần** | `responseMimeType: application/json` + `parseJSON` + thử lại; chưa có bộ kiểm lược đồ theo tác vụ |
| Chấm phát âm có bằng chứng | **Đã có** | `web/js/speak/score.js` (khớp ASR, trôi chảy, âm vị khi có `Gop`), âm thanh không rời máy; server không chấm phát âm |
| Cuộc gọi video với giáo viên | **Đã có** | `#/call` – `web/js/call.js` + `call/*`: kịch bản đồ thị, rig 2D nhép môi, ASR trên máy |
| Registry nhân vật, máy trạng thái, ảnh tĩnh dự phòng | **Đã có (Ama, Carlos)** | `web/teach/characters.json`, `web/js/characters.js`, `teacher-rig.js`, `call/lipsync.js`; bản "lite" khi reduced-motion/Save-Data; cổng `characters-gate.mjs` |
| Emma, James + 6 nhân vật phụ | **Trái luật → loại** | `docs/CHARACTERS.md`: chỉ Ama + Carlos cho mọi bề mặt |
| 44 âm, cặp tối thiểu, shadowing | **Đã có** | `web/cpack/pron/sounds.js`, `web/js/pron.js`, `pron/sayit.js`, `pron/shadow.js` |
| 44 video khẩu hình | **Thiếu, cần media** | Không làm trong đợt này (mục 3) |
| Nhật ký lỗi + ôn biến thể | **Đã có** | `App.logMistake` (`plan.js`), `mistake-variant.js` (hỏi lại ở câu khác, lịch FSRS) |
| FSRS | **Đã có** | `web/js/core.js` (FSRS-5) – không viết bộ lịch thứ hai |
| Quiz chuyển giao sau 1/7 ngày | **Thiếu** | Gần nhất: `mistake-variant.js`, nhật ký giọng 7/14/30 ngày |
| Đo video completion | **Đã có** | `functions/api/hit.js` `VID_EV = view, done, quiz_ok, quiz_no, yt_fallback` |
| Đo speaking activation, delayed recall | **Thiếu** | Chưa có sự kiện "nói sau video" và "nhớ lại 1/7 ngày" |
| Cờ 50/50 + kill switch | **Đã có** | `functions/api/config.js` `PUBLIC_KEYS`, `admin.js` `CONFIG_KEYS`; mẫu `ses`, `ses_pct`, `ses_kill` |
| Gói lười + ngân sách byte | **Đã có** | `web/js/bundles.js`, `web/cpack/`, `scripts/test/size-budget.mjs` |
| World 2D | **Thiếu** | `scripts/world*` là bảng điểm so Duolingo, không phải tính năng người học |
| Phụ đề dịch tuỳ chọn | **Trái quyết định chủ 22/10 → loại** | Video dạy chỉ tiếng Anh |

## 2. Giữ lại – 9 PR theo thứ tự

Luật chung cho mọi PR: không nới cổng, không paywall, $0; cờ mới theo mẫu `ses` (`<cờ>`, `<cờ>_pct` ≤ 50, `<cờ>_kill`, thêm bằng dòng `push` riêng ở `config.js` + `admin.js`, thêm vào `flags()` của `web/js/d0.js`); chuỗi UI đủ 15 ngôn ngữ; việc nặng (whisper, encode) chỉ chạy CI; không thêm workflow – nối bước vào workflow có sẵn; mỗi test mới = một dòng trong `scripts/test/suite.txt` (tên cổng dưới đây đã kiểm, phiên con vẫn `grep` lại trước khi dùng); `npm run prepush` xanh trước khi push.

| # | Việc | Model | UI? | Sau |
|---|---|---|---|---|
| CU1 | Tệp timing từ cho bản web + cổng QA đồng bộ | Sonnet | không | – |
| CU2 | Lệnh soát lô manifest + gỡ xuất bản | Sonnet | không | – |
| CU3 | Kiểm đồ thị 60 roleplay | Sonnet | không | – |
| CU4 | Lược đồ JSON cho AI roleplay | Sonnet, Opus soát | không | – |
| CU5 | Karaoke theo từ trong trình phát | Sonnet | **có ảnh** | CU1, M8 |
| CU6 | 10 tập pilot vào `videos.json` | Haiku | không | CU1, CU2 |
| CU7 | Quiz chuyển giao 1/7 ngày + sự kiện đo | Sonnet | **có ảnh** | CU6, D0+M6 |
| CU8 | Bảng KPI học được trong admin | Sonnet | **có ảnh** | CU7 |
| CU9 | World 2D 3 địa điểm | Sonnet | **Stitch trước** | CU8 có số |

CU1–CU4 không chung tệp, chạy song song ngay.

### CU1 – timing từ + cổng QA (a)
- **Việc:** `scripts/video/web-rendition.mjs` ghi thêm `content/video/web/captions/<id>.words.json` (`[{w,s,e}]` ms, khớp token với transcript đã soát) và URL `words_en` (tuỳ chọn) trong manifest; `validateManifest` kiểm: đơn điệu, không chồng, trong thời lượng, số token = transcript.
- **Cổng mới** `scripts/video/caption_words_qa.py` (CI, trong `video-web.yml`): đo lệch đầu từ so với `whisper_det.py` + `snap_onsets` trên âm thanh của CHÍNH bản web đã encode; median ≤ 100 ms, p95 ≤ 250 ms; không đạt → mục không qua `eligible()`. Cổng render cũ (60/80/33 ms) giữ nguyên.
- **Được đụng:** `scripts/video/web-rendition.mjs`, `scripts/lib/video-web.mjs`, `scripts/video/caption_words_qa.py` (mới), `.github/workflows/video-web.yml` (thêm bước), `scripts/test/video-web.mjs`. **Cấm:** `web/js/**`, ngưỡng trong `qa_news.py`/`qc.py`/`lipsync_gate.py`.
- **Xong khi:** 3 mục test có `words.json` đạt cổng; một tệp lệch cố ý 300 ms làm cổng đỏ; `video-web.mjs`, `video.mjs` xanh.

### CU2 – soát lô + gỡ xuất bản (b)
- **Việc:** `scripts/video/web-manifest.mjs`: `check <tệp>` (chỉ đọc: `validateManifest`, trùng id/slug với `videos.json`, đếm theo CEFR/template, in diff sẽ ghi, thoát 1 khi có lỗi); `apply <tệp>` (chỉ chạy trong `$CI`, từ chối lô > 10 mục khi `videos.json` có < 10 mục thật và > 50 sau đó); `unpublish <id>` (bỏ mục khỏi `videos.json`, ghi `content/video/web/retired.json` kèm lý do, không xoá media); `restore <id>` đưa lại từ `retired.json`.
- **Được đụng:** tệp mới trên, `scripts/lib/video-web.mjs` (xuất hàm dùng chung), `scripts/test/video-manifest.mjs` (mới), `docs/VIDEO.md` (3 dòng cách dùng). **Cấm:** `functions/api/**`, admin.
- **Xong khi:** test chứng minh `check` bắt id trùng, URL ngoài `media.lexkite.com`, `score < 90`, lô quá trần; `unpublish` rồi `restore` trả `videos.json` về đúng byte cũ.

### CU3 – đồ thị roleplay (d)
- **Việc:** `scripts/test/roleplay-graph.mjs` cho cả 60 kịch bản: mỗi lượt có đủ `a`/`h` 3 mức và ≥ 2 nhánh `br`; mọi regex `br` biên dịch được và không rỗng; đi hết bằng câu gợi ý `h` (không AI, không mic) tới `end` trong đúng số lượt; câu không khớp nhánh nào vẫn có câu đáp mặc định (không ngõ cụt); `end` và mục tiêu `ai.goal` không rỗng; `h` của lượt n khớp ít nhất một `br` lượt n (đích tới được).
- **Được đụng:** test mới + một dòng `suite.txt`; sửa dữ liệu ở `web/js/roleplay/data-*.js`, `web/cpack/roleplay/*.js` CHỈ ở kịch bản test báo lỗi (ghi `cpack-notes` nếu đổi cpack). **Cấm:** `web/js/roleplay.js`.
- **Xong khi:** test xanh trên 60/60, PR liệt kê số lỗi dữ liệu đã sửa; một kịch bản giả thiếu `br` làm test đỏ.

### CU4 – lược đồ JSON AI (e)
- **Việc:** `functions/api/_aischema.js`: bộ kiểm theo tác vụ cho `rp` và `rpcoach` – `reply` (chuỗi, trần ký tự theo CEFR), `correction` tuỳ chọn `{span, fixed, why}`, `goal_status` ∈ `not_yet/partial/met`, `next_action` ∈ `continue/hint/retry/finish`, `confidence` ∈ `low/medium/high`; bỏ mọi khoá lạ; **xoá mọi trường điểm phát âm/âm vị** (server không có âm thanh nên không được chấm). Sai lược đồ → thử lại 1 lần (đường `JSON_FAIL` sẵn có) → trả "bận" để client rơi về nhánh `br`.
- **Được đụng:** `functions/api/_aischema.js` (mới), `_aichain.js` hoặc `ai.js` (một điểm gọi), `_aitask.js` (mô tả lược đồ trong prompt hệ thống), `scripts/ai-golden/roleplay.json` (thêm ca JSON hỏng, ca chèn lệnh trong lời người học, ca đòi chấm phát âm), test mới `scripts/test/ai-schema.mjs`. **Cấm:** `_quota.js` (chỉ thêm test khẳng định `rp` đi qua hạn mức), `web/js/**`.
- **Xong khi:** test chứng minh 3 ca xấu đều bị chặn và client nhận đúng tín hiệu rơi về kịch bản; hạn mức không đổi.

### CU5 – karaoke trong trình phát (a)
- **Việc:** `lesson-video.js` nạp `words_en` khi có: tô từ đang nói bằng đổi kiểu chữ (không đổi kích thước → không xô dòng), đồng hồ từ `video.currentTime` qua `requestVideoFrameCallback`, dự phòng `timeupdate`; tua/pause/đổi tốc độ đồng bộ; reduced-motion → tô theo cue như hiện tại; không có `words_en` → giữ nguyên hành vi cũ. Chạm từ → mở thẻ từ sẵn có (`wordcard.js`), không tự pause.
- **Được đụng:** `web/js/lesson-video.js`, CSS của nó, `scripts/test/video-web.mjs` hoặc test mới. **Cấm:** `app.js`, `sw.js`, `bundles.js`. Vùng một người viết: sau M8.
- **Ảnh:** trước/sau 360 và 390 px, sáng/tối, có và không có `words_en`; coordinator duyệt rồi mới merge.
- **Xong khi:** `size-budget.mjs`, `js-budget.mjs` xanh không đổi trần; test tìm cue ở biên tua xanh.

### CU6 – 10 tập pilot
- **Việc:** chọn 10 tập A1–A2 đã render, QC ≥ 90, template `approved`, giáo viên Ama/Carlos từ kho teach2d; chạy `web-rendition` trên CI; `web-manifest check` rồi `apply`. Vẫn `test:true` cho tới khi coordinator duyệt theo luật video tự duyệt.
- **Được đụng:** `web/data/videos.json`, `content/video/web/**`. **Xong khi:** 10 mục qua `eligible()` và cổng CU1.

### CU7 – quiz chuyển giao + đo (c)
- **Việc:** mục manifest thêm `transfer[]` (2 câu hỏi dùng cùng cụm đích trong tình huống KHÁC câu thoại; `validateManifest` chặn câu trùng quiz gốc). Xem xong + làm quiz → ghi 2 mốc dò +1 ngày, +7 ngày vào `Store` (`vtransfer`, ≤ 100 mục); đến hạn thì hiện trong hàng ôn sẵn có của kế hoạch ngày. Kết quả dò chỉ là số đo: KHÔNG ghi điểm thẻ FSRS (thẻ đi lịch riêng qua `App.addWord`). Sự kiện mới trong `VID_EV`: `speak` (người học tự bấm nói lại sau video), `tr1_ok`, `tr1_no`, `tr7_ok`, `tr7_no`. Cờ `vtr`, `vtr_pct`, `vtr_kill`.
- **Được đụng:** `lesson-video.js`, `plan.js` (một móc vào danh sách đến hạn – sau D5 nếu D5 đang mở), `functions/api/hit.js`, `config.js`, `admin.js`, `d0.js`, `scripts/lib/video-web.mjs`, test mới. **Ảnh:** thẻ dò 360/390 sáng/tối.
- **Xong khi:** test: dò đúng hạn theo đồng hồ giả, không ghi đôi khi tải lại, tắt cờ không mất tiến độ; `analytics.mjs`, `d0.mjs`, `ux1-rollout.mjs` xanh.

### CU8 – KPI học được trong admin
- **Việc:** thêm vào tab Tổng quan của `admin-video.js` một bảng theo nhánh cờ: hoàn thành video (`done/view`), kích hoạt nói (`speak/view`), nhớ lại 1 ngày và 7 ngày (`tr*_ok / tr*`), kèm cỡ mẫu; dưới 30 mẫu ghi "chưa đủ".
- **Được đụng:** `admin-video.js`, endpoint đọc sẵn có của nó, test ảnh admin. **Xong khi:** số trên bảng khớp truy vấn tay trên dữ liệu fixture.

### CU9 – World 2D (g) – làm sau cùng
- Chỉ mở khi CU8 cho thấy nhánh bật không kém nhánh tắt về nhớ lại 7 ngày. Ba địa điểm: quán cà phê, sân bay, khách sạn – ghép nội dung SẴN CÓ theo thẻ `situation` (video, `content/situations`, roleplay), không viết nội dung mới. Route `#/world`, gói lười `world`, cờ `world*`. Màn hình dựng trên Stitch trước (một màn một lần), coordinator duyệt ảnh rồi mới viết brief code; không game engine, không đếm ngược, không khoá bài sau cày cấp.

## 3. Loại và lý do

- **Route `/cinema`, catalog riêng:** trùng lối vào sẵn có; video phải nằm trong bài và Phiên ngày.
- **Nhập 970 prompt EP001–970:** là kịch bản cho dàn nhân vật bị cấm, chưa có media; kho đã có 3.637 tập đúng luật. Pilot 10 → 50 lấy từ kho này.
- **Emma/James, 6 nhân vật phụ, 170 clip motion, 44 video khẩu hình, nền động:** cần credit dựng hình và trái `docs/CHARACTERS.md`.
- **Phụ đề dịch, STT/TTS phía server, lưu âm thanh người học:** trái quyết định 22/10 và luật âm thanh không rời máy.
- **Bảng DB mới (Series, Episode, TutorSession…):** repo dùng tệp JSON + D1 có sẵn; không thêm lược đồ song song.
- **Mục (f):** không có PR – registry, máy trạng thái, ảnh tĩnh dự phòng đã có cho Ama/Carlos.

## 4. Cần chủ quyết

1. Có đổi/ thêm dàn nhân vật Emma–James không (đảo `docs/CHARACTERS.md`, kéo theo credit Kling và giọng mới có giấy phép).
2. Có cho phụ đề dịch trong app không (đảo quyết định 22/10).
3. Bỏ `test:true` cho 10 tập pilot – coordinator duyệt theo luật video tự duyệt; chủ chỉ cần biết danh sách.
4. Mọi chi phí dựng mới (Kling, giọng) – ngoài phạm vi kế hoạch này.
