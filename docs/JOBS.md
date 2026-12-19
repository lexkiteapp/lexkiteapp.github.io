# JOBS – sổ việc nền & điều phối (sinh từ infra/jobs.json — KHÔNG sửa tay)

> TL;DR: Sổ việc nền & điều phối, SINH TỰ ĐỘNG từ infra/jobs.json (không sửa tay): luật, tài nguyên, lịch UTC, đồ thị kho từ. Sinh lại: node scripts/jobs/gen.mjs --write; jobs-check chặn lệch.
> Đọc khi: thêm cron/CI nền.

Nguồn duy nhất: `infra/jobs.json`. Sinh lại: `node scripts/jobs/gen.mjs --write`. CI (`npm test` → `scripts/test/jobs-check.mjs`) chặn: lịch lệch workflow, trùng, việc dùng chung tài nguyên ĐỘC QUYỀN chồng giờ, việc nặng chung phút bắt đầu, việc có lease thiếu bước thuê.

## Luật
- **Ưu tiên**: user > publishing > render > archive > reports > bulk. Hạn mức D1 hôm nay còn lại quyết định việc nào được khởi động: trần dùng user 100% · publishing 70% · render 60% · archive 50% · reports 40% · bulk 30% (vượt → bỏ qua tới khung kế, ghi lý do).
- **Thuê (lease)**: việc nặng gọi `node scripts/jobs/lease.mjs acquire <id>` đầu job và `release` cuối job (`if: always()`). Máy chủ (`functions/api/jobs.js`, bảng `job_leases`/`job_runs` ở D1 nội bộ) cấp thuê toàn bộ tài nguyên độc quyền hoặc từ chối (đang có việc khác giữ → bỏ qua, không chạy song song). Thuê tự hết hạn (ttl = phút ước lượng × 1,5).
- **Ngân sách**: mỗi tài khoản D1 đo riêng (cầu dao `_d1guard.js`); việc nền dừng sạch khi vượt trần, không thử lại.
- **Xem**: Quản trị › Hạn mức › "Lịch việc nền" (dòng thời gian hôm nay: đã chạy / bỏ qua + lý do / dùng bao nhiêu).

## Tài nguyên
- `d1_main` — D1 chính (người dùng)
- `d1_main_read` — Đọc D1 chính
- `d1_internal` — D1 nội bộ (tài khoản 2) (độc quyền)
- `drive_pool` — Kho Drive (Google API) (độc quyền)
- `youtube_api` — YouTube API (độc quyền)
- `workers_ai` — Workers AI tài khoản CHÍNH (neuron) – dành cho AI người dùng; việc nền mặc định 0 neuron (reservations) (độc quyền)
- `gh_minutes` — Phút GitHub Actions
- `workers_ai_b` — Workers AI tài khoản 2 (neuron, 10.000/ngày miễn phí) – dành cho việc nền (độc quyền)
- `cf_pool` — Kho tài khoản Workers AI miễn phí (secret CF_POOL, 116 × 10.000 neuron/ngày, scripts/lib/cf-pool.mjs) – dùng chung ảnh vocab-img-scene + văn bản ai-pool cf2; 4006 → tài khoản kế
- `grabcast_ai` — GrabCast AI pool (ảnh + chữ – tuyến dự phòng của scripts/lib/ai-pool.mjs)
- `web_push` — Nhắc học: Web Push + FCM (cron Worker lexkite-push, D1 nội bộ tra theo khóa, ≤ 40 thiết bị/lượt)
- `grabcast_social` — GrabCast social API (đăng FB/IG qua autopilot – API chính thức: ≤ 480 lượt/ngày, dừng khi 401/403/409/422/429/503)

## Lịch (UTC, theo giờ trong ngày)
| Giờ UTC | Việc | Lịch cron | Ưu tiên | Tài nguyên | Phút | Ước lượng | Thuê |
|---|---|---|---|---|---|---|---|
| 00:00 | `ci-triage` | `*/10 * * * *`<br>`12 * * * *`<br>`41 1 * * *` | reports | gh_minutes | 1 | d1_internal_reads≈10 | — |
| 00:00 | `health` | `0 0 * * *` | reports | gh_minutes | 45 | d1_main_reads≈20000 | — |
| 00:00 | `seo-gsc` | `0 0 * * 1` | reports | gh_minutes | 2 | — | — |
| 00:00 | `push` | `*/10 * * * *` | publishing | web_push | 1 | d1_internal_reads≈17000, d1_internal_writes≈2000 | — |
| 00:00 | `cron-kick` | `*/30 * * * *` | reports |  | 1 | — | — |
| 00:03 | `cf-pool-probe` | `3 0 * * *`<br>`33 */3 * * *` | reports | gh_minutes | 1 | neurons≈121 | — |
| 00:04 | `ci-filler` | `4-59/10 * * * *` | reports | gh_minutes | 3 | — | — |
| 00:07 | `blog-publish` | `7 */3 * * *` | publishing | gh_minutes | 10 | — | — |
| 00:07 | `d1-usage-watch` | `7,27,47 * * * *` | reports | d1_main, gh_minutes | 1 | d1_main_reads≈10, d1_main_writes≈2 | — |
| 00:07 | `zombie-sweep` | `7,22,37,52 * * * *` | reports | gh_minutes | 1 | — | — |
| 00:07 | `ci-autopilot` | `7-57/10 * * * *` | reports | gh_minutes | 3 | — | — |
| 00:07 | `youtube-manual` | `7,37 * * * *` | publishing | youtube_api, d1_main_read | 5 | d1_main_reads≈300 | — |
| 00:12 | `gh-quota-watch` | `12 * * * *` | reports |  | 10 | — | — |
| 00:13 | `main-red-retry` | `13,43 * * * *` | reports | gh_minutes | 1 | — | — |
| 00:15 | `d1-backup` | `15 0 * * *` | archive | d1_main_read, drive_pool, gh_minutes | 30 | d1_main_reads≈60000, drive_calls≈80 | ✓ |
| 00:17 | `free-tier-guard` | `35 1 * * *`<br>`17 * * * *` | reports | gh_minutes | 2 | — | — |
| 00:17 | `required-gate` | `17,47 * * * *` | reports | gh_minutes | 1 | — | — |
| 00:17 | `muse-intake` | `17 * * * *` | publishing |  | 2 | — | — |
| 00:17 | `lexicon-expand` | `17 */3 * * *` | render | cf_pool, gh_minutes | 120 | cf_pool_neurons≈600000 | ✓ |
| 00:17 | `social-reconcile` | `17 * * * *` | publishing | grabcast_social, d1_main | 2 | grabcast_social_calls≈10, d1_main_reads≈200, d1_main_writes≈20 | — |
| 00:20 | `word-audio` | `20 */4 * * *` | render | gh_minutes | 150 | — | — |
| 00:23 | `blog-listen` | `23 */6 * * *` | render | gh_minutes | 5 | — | — |
| 00:23 | `pages-deploy` | `23 */3 * * *` | publishing | gh_minutes | 2 | — | — |
| 00:23 | `pr-unconflict` | `23,53 * * * *` | reports | gh_minutes | 2 | — | — |
| 00:23 | `ai-canary` | `23 */3 * * *` | reports | gh_minutes | 2 | — | — |
| 00:41 | `audio-v3` | `41 */4 * * *` | render | gh_minutes | 200 | — | — |
| 00:41 | `main-red-sweep` | `41 * * * *` | reports | gh_minutes | 1 | — | — |
| 00:41 | `ads-revenue-hourly` | `41 * * * *` | reports | gh_minutes, d1_main | 1 | d1_main_reads≈1100, d1_main_writes≈500 | — |
| 00:47 | `cdn-mirror` | `47 * * * *` | reports | gh_minutes | 3 | — | — |
| 00:50 | `script-bank` | `50 0 * * *` | render | workers_ai_b, grabcast_ai, gh_minutes | 60 | workers_ai_b_neurons≈2000, grabcast_text≈60 | ✓ |
| 00:50 | `seo-indexnow` | `50 */3 * * *` | publishing | gh_minutes | 4 | — | — |
| 00:52 | `social-auto` | `52 */2 * * *` | publishing | grabcast_social, d1_main | 3 | grabcast_social_calls≈60, d1_main_reads≈600, d1_main_writes≈120 | — |
| 00:53 | `preview-site` | `53 */3 * * *` | publishing | gh_minutes | 8 | — | — |
| 00:53 | `report-autofix` | `53 */3 * * *` | reports | gh_minutes | 1 | d1_main_reads≈200 | — |
| 01:00 | `lighthouse` | `0 1 * * 1` | reports | gh_minutes | 15 | — | — |
| 01:00 | `mail-digest` | `0 1 * * *` | reports | d1_main_read | 2 | d1_main_reads≈3000 | — |
| 01:05 | `offsite-sync` | `5 1 * * *` | archive | gh_minutes | 40 | drive_calls≈20 | — |
| 01:05 | `funnel-digest` | `5 1 * * *` | reports | gh_minutes | 1 | — | — |
| 01:15 | `youtube-upload` | `15 1,8,14,20 * * *` | publishing | youtube_api, drive_pool, d1_internal | 20 | d1_internal_reads≈200, d1_main_reads≈100, drive_calls≈60 | ✓ |
| 01:20 | `store-reviews` | `20 1 * * 1` | reports | gh_minutes | 1 | — | — |
| 01:23 | `health-board` | `23 1 * * *` | reports | gh_minutes | 5 | — | — |
| 01:25 | `capacity-watch` | `25 1 * * *` | reports | d1_main, gh_minutes | 2 | d1_main_reads≈40 | — |
| 01:30 | `pr-check` | `30 1 * * *` | publishing | gh_minutes | 10 | — | — |
| 01:30 | `screens` | `30 1 * * *` | render | gh_minutes | 25 | — | — |
| 01:43 | `sentence-audio-asr` | `43 1-23/4 * * *` | render | gh_minutes | 170 | — | — |
| 01:45 | `footage-archive` | `45 1,2,6,14,15,16,17,18,20,21,22 * * *` | archive | drive_pool, d1_internal, gh_minutes | 50 | d1_internal_reads≈3000, drive_calls≈700 | ✓ |
| 01:50 | `contrast` | `50 1 * * *` | reports | gh_minutes | 15 | — | — |
| 02:00 | `dict-stage` | `0 2 * * 2` | reports | gh_minutes | 5 | — | — |
| 02:00 | `upgrade-audit` | `0 2 * * 1` | reports | gh_minutes | 2 | — | — |
| 02:10 | `nav-render` | `10 2 * * *` | render | gh_minutes | 20 | — | — |
| 02:17 | `content-protect` | `17 2 * * 0` | reports | gh_minutes | 10 | — | — |
| 02:17 | `perf-flake-report` | `17 2 * * 1` | reports | gh_minutes | 1 | — | — |
| 02:20 | `font-audit` | `20 2 * * 1` | reports | gh_minutes | 10 | — | — |
| 02:30 | `i18n` | `30 2 * * *` | render | gh_minutes | 90 | — | — |
| 02:30 | `world-scorecard` | `30 2 * * 1` | reports | gh_minutes | 15 | — | — |
| 02:40 | `vocab-img-scene` | `40 2,4,7,10,13,16,19,22 * * *` | bulk | cf_pool, grabcast_ai, gh_minutes | 120 | grabcast_images≈0, grabcast_text≈300, shards_max≈10, per_shard_images≈max_gc / shards, judge≈local CPU (0 token), grabcast_vision≈6000 | ✓ |
| 02:50 | `social-metrics` | `50 2 * * *` | reports | youtube_api, d1_main | 2 | d1_main_reads≈200, d1_main_writes≈150 | — |
| 03:17 | `ota-ios-e2e` | `17 3 * * *` | reports | gh_minutes | 45 | — | — |
| 03:20 | `visual-qa` | `20 3 * * 1` | reports | gh_minutes | 30 | — | — |
| 03:23 | `store-rollout` | `23 3 * * *` | publishing | gh_minutes | 2 | — | — |
| 03:40 | `mobile-qa` | `40 3 * * 1` | reports | gh_minutes | 30 | — | — |
| 03:40 | `native-qa-nightly` | `40 3 * * *` | reports | gh_minutes | 8 | — | — |
| 03:41 | `content-evidence` | `41 3 * * *`<br>`23 4 1 * *` | reports | gh_minutes | 30 | — | — |
| 03:41 | `storage-watch` | `41 3 * * 1` | reports | gh_minutes | 5 | d1_internal_reads≈10 | ✓ |
| 03:41 | `social-coverage` | `41 3 * * *` | publishing | d1_main | 1 | d1_main_reads≈700 | — |
| 03:47 | `drive-repair` | `47 3 * * *` | archive | drive_pool | 30 | drive_calls≈100 | — |
| 03:53 | `video-auto` | `17 23 * * *`<br>`53 3,6 * * *` | render | gh_minutes | 90 | — | — |
| 04:17 | `ads-demo` | `17 4 * * 1` | reports | gh_minutes | 30 | — | — |
| 04:23 | `drive-shorts` | `23 4 * * *` | archive | drive_pool, d1_internal | 20 | d1_internal_reads≈20000, drive_calls≈1500 | ✓ |
| 04:35 | `words-r2-sync` | `35 4 * * *` | reports | gh_minutes | 8 | — | — |
| 04:40 | `capacity-sim` | `40 4 * * 1` | reports | gh_minutes | 10 | — | — |
| 04:40 | `vocab-img-free` | `40 4 * * 1` | bulk | gh_minutes | 6 | images≈0 | — |
| 04:41 | `report-shots` | `41 4 * * 1` | archive | gh_minutes | 2 | — | — |
| 04:47 | `video-web` | `47 4 * * *` | render | gh_minutes, drive_pool, d1_internal | 40 | d1_internal_reads≈300, drive_calls≈100 | ✓ |
| 04:50 | `words-r2-present` | `50 4 * * *` | reports | gh_minutes | 2 | — | — |
| 05:23 | `web-merge-daily` | `23 5 * * *` | reports | gh_minutes | 2 | — | — |
| 05:23 | `codemap` | `23 5 * * *` | reports |  | 5 | — | — |
| 05:30 | `d1b-migrate` | `30 5 * * *` | archive | d1_internal, d1_main_read, drive_pool | 45 | d1_main_reads≈40000, d1_internal_reads≈2000 | ✓ |
| 05:37 | `video-junk` | `37 5 * * 0` | reports | gh_minutes | 15 | — | — |
| 06:03 | `ads-revenue` | `3 6 * * *` | reports | gh_minutes, d1_main | 2 | d1_main_reads≈1500, d1_main_writes≈300 | — |
| 06:20 | `footage-verify` | `20 6 * * 1` | reports | drive_pool, d1_internal | 20 | d1_internal_reads≈8000, drive_calls≈300 | ✓ |
| 06:41 | `ai-golden` | `41 6 * * *` | reports | cf_pool, gh_minutes | 15 | — | — |
| 07:20 | `ci-queue-report` | `20 7 * * *` | reports | gh_minutes | 3 | — | — |
| 07:30 | `explain` | `30 7 * * *` | render | grabcast_ai, gh_minutes | 40 | grabcast_text≈200 | — |
| 07:43 | `drive-tidy` | `43 7,19 * * *` | archive | drive_pool, d1_internal | 5 | d1_internal_reads≈4000, drive_calls≈300 | ✓ |
| 07:50 | `backup-health` | `50 7 * * *`<br>`20 9 1 * *` | reports | gh_minutes | 90 | drive_calls≈30 | — |
| 08:53 | `news-auto` | `53 8 * * *` | render | gh_minutes, workers_ai_b, drive_pool | 150 | clips≈6, drive_calls≈60, workers_ai_b_neurons≈3000 | ✓ |
| 09:41 | `code-mirror` | `41 9 * * *` | archive | gh_minutes | 10 | drive_calls≈6 | — |
| 11:30 | `release-archive` | `30 11 * * 6` | archive | drive_pool, gh_minutes | 30 | drive_calls≈40 | ✓ |
| 11:30 | `media-archive` | `30 11 * * 3` | archive | drive_pool, gh_minutes | 90 | drive_calls≈60 | ✓ |
| 12:00 | `code-bundle` | `0 12 * * 0` | archive | drive_pool, gh_minutes | 60 | drive_calls≈20 | ✓ |
| 13:05 | `video-tpl1b` | `5 13 * * *` | render (tạm dừng) | cf_pool, gh_minutes, grabcast_ai, drive_pool | 45 | clips≈12, grabcast_calls≈6, drive_calls≈40 | ✓ |
| 13:10 | `vocab-img` | `10 13 * * *` | bulk | grabcast_ai, gh_minutes | 85 | grabcast_images≈400, grabcast_text≈220, senses≈220, images≈130 | ✓ |
| 13:11 | `say-native` | `11 13 * * *` | render | cf_pool, gh_minutes | 40 | — | — |
| 17:50 | `content-factory` | `50 17 * * *` | render | cf_pool, grabcast_ai, gh_minutes | 90 | grabcast_text≈300 | — |
| 18:30 | `voice-misses` | `30 18 * * *` | render | d1_main, gh_minutes | 15 | d1_main_reads≈20000 | — |
| 19:00 | `audio` | `0 19 * * *` | render | gh_minutes | 60 | — | — |
| 19:17 | `security-scan` | `17 19 * * *`<br>`47 19 * * 0` | reports | gh_minutes | 35 | — | — |
| 19:17 | `audit-all` | `17 19 * * 1,4` | reports | gh_minutes | 300 | — | — |
| 19:17 | `learn-e2e` | `17 19 * * *` | reports | gh_minutes | 25 | — | — |
| 20:23 | `npm-test-nightly` | `23 20 * * *` | reports | gh_minutes | 30 | — | — |
| 20:30 | `word-packs` | `30 20 * * *` | render | gh_minutes | 45 | — | — |
| 21:00 | `wordlists` | `0 21 * * *` | render | gh_minutes | 20 | — | — |
| 21:17 | `teacher-motion` | `17 21 * * *` | reports | gh_minutes | 25 | — | — |
| 21:20 | `native-ios-nightly` | `20 21 * * *` | reports | gh_minutes | 45 | — | — |
| 21:30 | `lexicon-i18n` | `30 21 * * *` | render | gh_minutes | 60 | — | — |
| 21:50 | `sent-packs` | `50 21 * * *` | render | gh_minutes | 60 | — | — |
| 22:00 | `i18n-leak` | `0 22 * * *` | reports | gh_minutes | 20 | — | — |
| 22:20 | `tr-packs` | `20 22 * * *` | render | gh_minutes | 90 | — | — |
| 22:40 | `quality-sweep` | `40 22 * * *` | reports | gh_minutes | 45 | — | ✓ |
| 23:10 | `content-qa` | `10 23 * * *` | reports | gh_minutes | 5 | — | — |
| 23:30 | `blog-daily` | `30 23 * * *` | publishing | gh_minutes | 30 | — | — |

Sau mốc reset 00:00 UTC (hạn mức D1 miễn phí làm mới), thứ tự: việc nền "đăng bài" trước, rồi dựng, lưu trữ (footage-archive 01:45 → drive-shorts → d1b-migrate 05:30), báo cáo.

## Đồ thị kho từ (sinh từ infra/lexicon-consumers.json – test scripts/test/lexicon-expand.mjs chặn việc hạ nguồn bỏ sót)
`lexicon-expand` 15:40 UTC → `content/lexicon/expand/pending` → soát mẫu ≥ 5 % (`promote.mjs`) → `content/lexicon/expand/<lô>.json` (nguồn duy nhất, 0 byte web/js) → mỗi push: npm test (dict-consistency, content-qa, lexicon-expand) → build-web (mảnh Lex, /words/ + sitemap + IndexNow) → các việc đêm đọc cùng nguồn:

| Việc hạ nguồn | Đọc qua | Việc/lịch |
|---|---|---|
| `scripts/lexicon/syn-fill.mjs` – content/lexicon/syn.json – đồng nghĩa WordNet theo đúng nghĩa (dòng kho gốc + mục mở rộng theo synset đã khoá) | `loadExpand` | chạy tay/CI khi cần tính lại (WN_DIR = WordNet 3.0 từ nltk_data) |
| `scripts/lexicon/syn-tier-apply.mjs` – content/lexicon/overrides.json – ghi cột syn (đồng nghĩa phân cấp same|easier|harder) từ content/lexicon/syn-tier.json cho từ#loại chưa có syn (dòng kho gốc + mục mở rộng) | `loadAllPlus` | chạy tay một lần sau khi PR nghĩa/syn gộp (npm run lexicon:syn-tier-apply [--write]) |
| `scripts/content-score.mjs` – content/pipeline/SCORE.md – điểm mảng Kho từ (đếm từ#loại kể cả mở rộng 20k, độ phủ trường, ảnh) | `loadAllPlus` | content-qa.yml (score) |
| `scripts/content-qa/learnability.mjs` – reports/learnability.json + content/pipeline/LEARN.md – thước đo 'Dễ học – dễ nhớ' (12 tiêu chí; dùng cấp CEFR kho từ cho i+1, kể cả mục mở rộng 20k) | `loadAllPlus` | content-qa.yml (score) + npm test |
| `scripts/content-qa/level-fit.mjs` – content/pipeline/LEVEL-FIT.md + level-fit.baseline.json – cổng đúng cấp cho bài đọc/nghe (≥ 95 % từ trong cấp; cấp CEFR kho từ kể cả mục mở rộng 20k) | `loadAllPlus` | npm test |
| `scripts/content-qa/lkf-check.mjs` – reports/lkf-coverage.json – độ phủ lo của từ#loại (luật vocab theo cấp CEFR, kể cả mục mở rộng 20k) cho khung Can-do | `loadAllPlus` | npm test + content-qa.yml (score) |
| `scripts/gen-word-packs.mjs` – web/i18n/words/<lang>: gói nghĩa từ 13 ngôn ngữ (nguồn từ gồm cả mục mở rộng 20k) | `loadAllPlus` | word-packs.yml (hằng đêm) |
| `scripts/lexicon/shards.mjs` – mảnh tra từ (web, mobile, add-on qua Lex) + mảnh nghĩa 13 ngôn ngữ | `loadExpand` | build-web (mỗi lần deploy) |
| `scripts/lexicon/surfaces.mjs` – dict-consistency: mảnh = INDEX | `loadBrowserIndex` | npm test |
| `scripts/build-lexicon.mjs` – dist/lexicon.json (vimg, video-web, i18n) + cổng ảnh | `loadExpand` | build / npm test |
| `scripts/lib/seo-words.mjs` – /<lang>/words/ (build-seo-pages: trang + sitemap-words + IndexNow .seo-urls.txt) + hộp từ blog 13 ngôn ngữ (build-blog qua lib/blog-words.mjs) | `loadBrowserIndex` | build-web → indexnow |
| `scripts/gen-word-audio.mjs` – hàng âm thanh Kokoro Anh/Mỹ (kho từ qua scripts/word-audio/lib.mjs) | `loadAllPlus` | word-audio mỗi 4 giờ |
| `scripts/word-audio/lib.mjs` – kho từ cần giọng đọc từ đơn s3 (gen-word-audio.mjs, merge.mjs) | `loadAllPlus` | word-audio mỗi 4 giờ |
| `scripts/scriptbank/lib.mjs` – điểm học kịch bản video (từ#loại tra kho) | `expandRows` | script-bank 00:50 UTC |
| `scripts/vocab-img/imageability.py` – hàng ảnh theo nghĩa (chấm vẽ được) | `dist/lexicon.json` | vocab-img (tạm dừng) |
| `scripts/vocab-img/gen.mjs` – vẽ ảnh nghĩa | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/icons.mjs` – icon Noto theo nghĩa | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/judge.mjs` – giám khảo ảnh | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/qc.py` – QC ảnh | `dist/lexicon.json` | vocab-img |
| `scripts/video/web-rendition.mjs` – thẻ từ trong video web | `dist/lexicon.json` | video-web |
| `scripts/lib/video-web.mjs` – thẻ clip | `dist/lexicon.json` | video-web |
| `scripts/gen-newtab.mjs` – tab mới add-on | `loadBrowserIndex` | build-extension (bản phát hành) |
| `scripts/content-qa/gate.mjs` – cổng QA nội dung (kiểm lại mục mở rộng đã xuất) | `loadExpand` | npm test / content-qa |
| `scripts/lexicon/expand/existing.mjs` – đầu vào chọn từ (không trùng) | `loadExpand` | lexicon-expand |
| `scripts/lexicon/expand/lib.mjs` – nguồn | `loadExpand` | — |
| `scripts/lexicon/lib.mjs` – nạp kho | `loadAllPlus` | — |
| `scripts/lexicon/ipa-audit.mjs` –  | bỏ qua: kiểm IPA bộ viết tay (overrides.json); mục mở rộng có cổng IPA riêng khi nhập (expand/cmu.mjs ipa-pos + espeak-calib) | — |
| `scripts/lexicon/i18n-job.mjs` –  | bỏ qua: mục mở rộng đã có nghĩa 13 ngôn ngữ qua 2 giám khảo trong nguồn (x: 1 bị lọc) | — |
| `scripts/lexicon/expand/espeak-calib.mjs` –  | bỏ qua: chỉ lấy mẫu từ kho viết tay để hiệu chuẩn IPA Anh espeak ↔ Wiktionary; không ghi/xuất | — |
| `scripts/lexicon/cefr-check.mjs` –  | bỏ qua: chỉ gắn cờ CEFR bộ viết tay; mục mở rộng có cổng CEFR riêng (gateEntry) | — |
| `scripts/lesson/build-path-nodes.mjs` –  | bỏ qua: nội dung nút Lộ trình chọn tay từ bộ viết tay (đúng 12 từ IELTS_DATA.TOPICS mỗi chặng) và kiểm từ#loại + CEFR + ví dụ nguyên văn trong kho đó; mục mở rộng 20k không đi vào bài chốt sẵn | — |
| `scripts/scriptbank/gold.mjs` –  | bỏ qua: bộ mẫu vàng cố định từ bộ viết tay | — |
| `scripts/stories/render-audio.mjs` –  | bỏ qua: loadAll ở đây đọc content/stories/*.json (truyện/podcast), KHÔNG đọc kho từ; chỉ trùng tên hàm với loadAll của kho | — |
| `scripts/vocab-img/cards.mjs` – thẻ nghĩa vimg | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/publish.mjs` – đăng ảnh vimg | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/spot.mjs` – kiểm mẫu ảnh | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/coverage.mjs` – đo độ phủ ảnh theo nghĩa (chỉ đọc, 0 credit) | `loadAllPlus` | vocab-img |
| `scripts/vocab-img/concept-publish.mjs` – đăng ô khái niệm hư từ (SVG tất định, 0 credit) | `loadAllPlus` | vocab-img |
| `scripts/vocab-img/scene.mjs` – vẽ ảnh nghĩa | `dist/lexicon.json` | vocab-img-scene |
| `scripts/vocab-img/muse.mjs` – nạp ảnh Muse theo nghĩa | `dist/lexicon.json` | vocab-img-scene |
| `scripts/vocab-img/scene-gen.mjs` – vẽ ảnh nghĩa | `dist/lexicon.json` | vocab-img-scene |
| `scripts/vocab-img/local_judge.py` – vẽ ảnh nghĩa | `dist/lexicon.json` | vocab-img-scene |
| `scripts/vocab-img/calibrate.py` – vẽ ảnh nghĩa | `dist/lexicon.json` | vocab-img-scene |
| `scripts/vocab-img/icons-lex.mjs` – icon theo nghĩa (tầng icon) | `dist/lexicon.json` | vocab-img |
| `scripts/vocab-img/wiki.mjs` – ảnh Wikimedia theo nghĩa | `dist/lexicon.json` | vocab-img |
| `scripts/lexicon/expand/job.mjs` – tập vi của kho hiện có = danh sách kiểm vi do AI lấp (cùng Viet74K) | bỏ qua: chỉ đọc nghĩa vi để kiểm chính tả/từ có thật; không ghi/xuất kho | — |
| `scripts/dict/build.mjs` – trang từ điển tĩnh /dict (docs/SEO-DICT-PAGES.md) | `loadBrowserIndex` | dict-pages.yml (CI) |
| `scripts/dict/wordnet.mjs` – trích Open English WordNet → content/dict/wordnet.json, chỉ giữ từ đơn có trong kho (docs/SEO-DICT-PAGES.md) | `loadBrowserIndex` | tay (chạy lại khi kho từ lớn thêm) → build.mjs đọc file đã commit |
| `scripts/sentence-audio/render.mjs` – phiên âm từ điển (Anh/Mỹ) cho phương án render lại cụm ≤ 3 chữ trượt cổng ASR câu | `loadAllPlus` | sentence-audio-asr mỗi 4 giờ |
| `scripts/tts-ab/coverage.mjs` – docs/TTS-AB.md §Độ phủ – % chuỗi app phát có giọng Kokoro dựng sẵn (từ đơn audio/w + câu ví dụ audio/l của mọi từ trong chỉ mục tra từ) | `loadBrowserIndex` | tts-ab (độ phủ) |
| `scripts/lexicon/core.mjs` –  | bỏ qua: danh sách từ lõi cho lô nghĩa gold P0.2 chỉ chọn từ kho viết tay (loadAll) – mục mở rộng 20k chưa vào lô gold | — |
| `scripts/content-qa/sense-check.mjs` –  | bỏ qua: cổng nghĩa v2 kiểm mục trong content/lexicon/senses*.json đối chiếu kho viết tay (từ lõi, scripts/lexicon/core.mjs); mục mở rộng chưa có nghĩa gold – khi lô gold nhận mục mở rộng phải đổi sang loadAllPlus | — |
| `scripts/native/web-ref.mjs` –  | bỏ qua: chạy JS web thật trong node:vm để sinh vector native (lib chỉ gồm từ mà vector dùng); không ghi/xuất kho | — |
| `scripts/native/gen-vocab.mjs` –  | bỏ qua: chỉ lấy vài từ của các chủ đề cốt lõi làm mẫu thử cho vector test (vocab.json); dữ liệu từ thật thì app native tải lúc chạy như web, nên mục mở rộng 20k không đi qua script này | — |
| `scripts/native/gen-skills.mjs` –  | bỏ qua: chỉ dựng bảng tách từ của Lexis (AWL/từ nối/cụm) và vector cho màn nghe/đọc từ IELTS_DATA nạp bằng data.js; không ghi/xuất kho, từ thật thì app native tải lúc chạy như web | — |
| `scripts/native/gen-write.mjs` –  | bỏ qua: chỉ lấy khóa IELTS_DATA.INDEX (tập từ mà Lexis.analyze tra) và chủ đề của đề viết để dựng vector/gói viết; không ghi/xuất kho, từ thật thì app native tải lúc chạy như web | — |
| `scripts/native/gen-learn.mjs` –  | bỏ qua: chạy JS web thật (soát lỗi, ngữ pháp, phương pháp, giao tiếp tự tin) để sinh vector/gói; nếu nạp kho từ thì chỉ để dựng DOM giả, không ghi/xuất kho | — |
| `scripts/native/gen-sync.mjs` –  | bỏ qua: chỉ tra các từ mà vector sync/migration dùng (map lib) để native dựng lại thẻ L:1; không ghi/xuất kho | — |
| `scripts/lexicon/expand/left.mjs` – số việc còn cho ci-filler (20k − mục sống + retry), không ghi gì | `doneWords` | ci-filler.yml (probe infra/ci-backlog.json) |
| `scripts/lexicon/expand/pace.mjs` –  | bỏ qua: chỉ ĐẾM từ#loại (dist/lexicon.json + lô đã xuất) để tính tốc độ/ETA tới 20k cho health-board; không ghi/xuất kho | — |
| `scripts/video/teach2d/native-qa.mjs` –  | bỏ qua: đọc nghĩa/ví dụ từ web/packs để dịch ngược kiểm clip L1; không ghi kho, không cần mục mở rộng | — |
| `scripts/build-topic-depth.mjs` –  | bỏ qua: chỉ đọc kho từ để kiểm từ trong content/topic-depth có thật và lấy nghĩa/ví dụ; ghi ra web/cpack/topic/*.js riêng, không ghi/xuất kho, mục mở rộng 20k không cần | — |
| `scripts/content-qa/lesson-sample.mjs` – lấy mẫu phân tầng nội dung người học để chấm mù (docs/research/lesson-qa-1511.md); chỉ đọc, không ghi kho | bỏ qua: chỉ lấy mẫu từ kho viết tay để đo lỗi; mục mở rộng 20k có cổng QA riêng khi nhập | — |
| `scripts/lexicon/vocab-stats.mjs` – đo nhẹ chỉ đọc: số nghĩa/từ gốc, cấp, loại, độ phủ ví dụ/IPA/ảnh (docs/research/vocab-top1-2311.md) | `loadAllPlus` | chạy tay / content-qa |
| `scripts/vocab-img/muse-pack.mjs` – gói ảnh nghĩa từ gửi Muse (hàng đợi theo nghĩa thiếu/yếu ảnh, kể cả mục mở rộng) | `loadAllPlus` | chạy tay khi gửi lô Muse (docs/METHODS.md vocab-img) |
| `scripts/vocab-img/upgrade-pack.mjs` – hàng đợi NÂNG ảnh nghĩa từ cho Muse (nghĩa cụ thể A1–B1 điểm ảnh thấp, kể cả mục mở rộng) | `loadAllPlus` | chạy tay khi gửi lô Muse |
| **CÒN THIẾU** srs-topics | bộ chủ đề SRS/Từ vựng trong app (IELTS_DATA.TOPICS) chưa có bộ xw-*: từ mở rộng tra được (mảnh) nhưng chưa vào danh sách bộ học – cần bộ tải lười JSON từ mảnh (không thêm vào web/js, ngân sách 19 MB) | — |
