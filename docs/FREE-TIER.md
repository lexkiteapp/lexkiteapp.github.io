# FREE-TIER – giữ hệ thống ở 0 đồng khi traffic tăng (SEO hạng mục 6)

> TL;DR: `free-tier-guard.yml` đo số dùng thật mỗi ngày (đủ mục) + MỖI GIỜ (lượt Workers+Functions hôm nay, ngoại suy) so với trần gói miễn phí; ≥ 60 % cảnh báo, ≥ 80 % mở issue `free-tier`; Worker có chế độ "shed" khi lượt gần trần. Không bao giờ tự nâng gói.
> Đọc khi: thêm Worker/trang tự sinh/việc nền, hoặc khi có issue `free-tier`. Chi phí D1 theo người dùng: docs/CAPACITY.md.

## 1. Trần gói miễn phí đang theo dõi (`scripts/free-tier/limits.mjs`)

| Tài nguyên | Trần | Nguồn số liệu |
|---|---|---|
| Workers + Pages Functions (tài khoản chính, **chung 1 trần**) | 100.000 lượt/ngày | GraphQL `workersInvocationsAdaptive` + `pagesFunctionsInvocationsAdaptiveGroups` |
| Workers tài khoản 2 | 100.000 lượt/ngày | GraphQL (khoá tài khoản 2) |
| D1 `lexkite-sync` | 5 tr dòng đọc · 100k dòng ghi/ngày | `d1AnalyticsAdaptiveGroups` (lọc databaseId) |
| D1 `lexkite-internal` (tài khoản 2) | 5 tr đọc · 100k ghi/ngày | như trên |
| Pages build | 500/tháng (commit `[CF-Pages-Skip]` không tính) | Pages API deployments |
| Pages file/bản | 20.000 | chặn lúc build (`build-web.sh` cảnh báo > 15.000, chặn > 19.500) |
| R2 | 10 GB · Class A 1 tr · Class B 10 tr/tháng | `r2StorageAdaptiveGroups`, `r2OperationsAdaptiveGroups` |
| Repo GitHub web + kho media | 1 GB khuyến nghị | GitHub API `size` |
| Actions cache | 10 GB/repo (*mềm*: GitHub tự xoá cũ, tối đa ⚠️, không mở issue) | `actions/cache/usage` |
| Actions phút / artifact | không giới hạn (repo công khai) | – |

Đánh giá theo **ngày hôm qua (UTC)**, ghi chú kèm đỉnh 7 ngày + 3 script tốn nhất.

## 2. Workflow `free-tier-guard.yml` (01:35 UTC, `infra/jobs.json`)
- `node scripts/free-tier/guard.mjs` (`--dry`: không ghi file, không mở issue). ~4 truy vấn GraphQL + ≤ 45 trang Pages API + ~6 GitHub/ngày, không thử lại.
- ≥ 60 % → `::warning` + bảng Summary. ≥ 80 % → issue nhãn `free-tier` (cập nhật nội dung + 1 bình luận/ngày); hết nguy cơ → tự bình luận và đóng.
- Thiếu khoá → bỏ qua trung tính phần đó (xanh + ghi chú). Có khoá mà không lấy được số → đỏ.

- **Bản trong ngày (mỗi giờ :17, `scripts/free-tier/intraday.mjs`)** – sự cố 01/11: bản ngày chỉ nhìn hôm qua → 174k/100k trong ngày không ai thấy, /api chết 16:22–24:00Z. Nay: 1 truy vấn GraphQL (`workersInvocationsAdaptive` + `pagesFunctionsInvocationsAdaptiveGroups`, `datetime_geq` 00:00Z), ngoại suy tới 24:00 theo nhịp ≤ 3 giờ gần nhất; mức = max(thực tế, ngoại suy): ≥ 60 % dừng workflow nền gọi prod (`PAUSE`, chỉ cái đang active, ghi tên vào `paused`), ≥ 80 % shed + issue. Trong ngày chỉ lên mức; qua 00:00Z tự gỡ shed + mở lại đúng workflow đã dừng. Ghi file khi đổi; deploy Pages chỉ khi shed đổi. Bản ngày không còn tự bật/gỡ shed. Hồi quy: số thật theo giờ 01/11 (`scripts/test/fixtures/cf-hourly-2026-11-01.json`) phải bật shed trước 100k (lượt :17 đầu tiên có ≥ 1 giờ dữ liệu – 01:17Z, thực tế 7,9k, ngoại suy 148k – đã bật; < 1 giờ chỉ tính số thực tế).

## 3. Giảm tải chủ động (không cắt tính năng)
- **Trình duyệt trước**: lượt trong `max-age` không tới Worker. Ảnh/âm thanh tên theo mã băm: `max-age=1 năm, immutable`. `media.lexkite.com/library/*`: `max-age=1 ngày, stale-while-revalidate=7 ngày`.
- **Cache biên trong Worker** (`workers/lib/edge.mjs` → `edgeCached`): Cache API + SWR tự làm (bản lưu 30 ngày, quá `fresh` → trả bản cũ + làm mới nền). Trúng cache = 0 lượt đọc R2 (Class B), 0 lượt gốc. **Không** giảm lượt Worker (mỗi yêu cầu tới route Worker vẫn tính 1 lượt) – vì vậy §4 có Cache Rule/fail-open.
- **Chế độ shed**: guard ghi `web/free-tier-state.json` `{"mode":"shed"}` khi Workers+Functions ≥ 80 % (chỉ commit khi đổi → 1 build). Worker đọc file tĩnh này (`mode()`, Pages tĩnh không tính lượt Functions, cache 5 phút). Shed: trả bản cache, không làm mới nền; trang thí điểm chưa ổn định → `X-Robots-Tag: noindex, follow` (`shedRobots`) để bot không kéo thêm trang mới. Lỗi đọc trạng thái → `normal` (không bao giờ chặn người dùng).
- **Worker từ điển** (`workers/dict`): tầng 1 Workers Static Assets (0 lượt script); tầng 2 (R2) bọc `edgeCached(…, { fresh: 86400, shed })`, header `max-age=600, s-maxage=86400, stale-while-revalidate=604800`. Shed còn chặn `scripts/dict/stage.mjs` lên bậc mở index (trang thí điểm mới giữ noindex; lùi bậc vẫn chạy). `shedRobots` dành cho trang tự sinh mới khác. Test: `scripts/test/free-tier.mjs`.
- **Proxy từ điển/dịch máy** (`functions/api/dictlookup.js`, web + app di động): mỗi lượt tra = 1 lượt Functions dù trúng đệm biên → giảm bằng `Cache-Control` trình duyệt (từ điển 1 ngày, dịch 1 giờ; `sw.js` không ép no-cache cho đường này), bộ nhớ đệm trong máy khách (`Dict`, `vb.cx.*`) và add-on gọi thẳng nguồn (host_permissions, 0 lượt). Theo dõi trong guard; tới ngưỡng bảng dưới thì xử lý theo bảng.
- **Cache Rules miễn phí cho tĩnh**: có ích khi gốc **không** phải Worker (vd. CNAME proxied tới GitHub Pages + Cache Rule "Eligible for cache, Edge TTL 1 năm") → lượt lặp = 0 lượt Worker. Với route đã có Worker thì Worker chạy trước cache, Cache Rule không cứu được lượt.

## R2 – media/audio tĩnh và chốt $0 (02/11/2026)
- **Hiện tại** (lượt chép đầu 02/11 10:00Z): **2,28 GB / 101.305 tệp** = media 932 MB / 32.792 tệp (blog, library, vimg m4+m1, video wv-*) + audio 1.344 MB / 68.513 tệp. Free: 10 GB · 1 triệu Class A · 10 triệu Class B / tháng.
- **Tăng ước tính**: audio/l tăng 24.490 tệp ≈ 0,6 GB trong 9 ngày (24/10→02/11, chủ yếu backfill giọng câu) → **≈ 2 GB/tháng khi còn backfill** (chạm 80 % ≈ 3 tháng); ổn định ≈ 0,3 GB/tháng (vimg tới ~240 MB, video web ~50 MB/tháng, giọng từ mở rộng). Class A: lượt chép đầu ~100k PUT (10 %), sau đó vài nghìn/tháng. Class B: lượt trúng cache biên (Cache Rule immutable 1 năm) = 0; chỉ lượt trượt cache tính.
- **Chốt $0** (free-tier guard mỗi giờ, `scripts/free-tier/intraday.mjs` `r2Gate`): % = lớn nhất của dung lượng / Class A / Class B (từ đầu tháng). **Class B ≥ 50 %** → `::warning` (nhiều lượt trượt cache biên; GET phải ra `cf-cache-status: HIT`, HEAD luôn `DYNAMIC` – không phải lỗi). **≥ 80 %** → issue `free-tier`. **≥ 90 %** → `cutover.mjs rollbackAll` (media + audio về Worker, nguồn GitHub) + `web/free-tier-state.json` `r2: "frozen"` → `cdn-mirror` không ghi, `media-store` lùi về repo GitHub. Không tự gỡ; gỡ tay (đầu tháng mới hoặc sau khi dọn): xoá trường `r2` rồi `cdn-mirror.yml` action `switch`. Test: `scripts/test/free-tier.mjs` (2,3 / 8,2 / 9,1 GB, Class A 80 %, Class B 9,5 triệu).

- **Đo 4–5/12 (#3076, 23 giờ, zone `httpRequestsAdaptiveGroups`)**: `/api/*` 30,8k – dictlookup 13,1k · notices 5,5k · push 4,7k · hit 2,4k · drive 1,9k. 13,6k (44 %) là UA HeadlessChrome: trang localhost trong CI gọi `https://lexkite.com/api`. Sửa: script trình duyệt chạy trên PR bọc `apiOffline()` (`scripts/test/lib/api-offline.mjs`, cổng `no-prod-hosts.mjs`); không chặn DNS apex vì trang còn tải `packs/`, `i18n/content/` từ đó. Pages Functions báo 90,7k cùng kỳ: phần chênh ≈ 58k không tách được theo đường dẫn (dataset không có path; đo bằng `wrangler pages deployment tail <id>`).

- **R2 đo 5/12** (9,96 GB; chỉ XOÁ khi chủ duyệt): words 4,66 (đang phục vụ, giữ) · audio-cdn 2,42 · media-cdn 1,89 · kl-print-files 0,50 (dự án khác, là bucket duy nhất còn tăng: 0,01 → 0,50 GB từ 30/11) · report-shots 0,49. Không có PUT vào các bucket LexKite sau 2/12. Ứng viên: `audio/l` + `audio/w` trong audio-cdn 2,15 GB (bản chép của kho GitHub, hiện không gắn tên miền) · media-cdn tới 1,89 GB (cần đối chiếu từng thư mục với nguồn GitHub trước, `blog/p` có thể chỉ ở R2) · report-shots `ci-shots/pr*` tới 0,49 GB (đóng băng nên cũng ngừng tự dọn). **KHÔNG xoá** `audio-cdn/kokoro/` (258 MB, chỉ có ở R2); hiện `audio.lexkite.com/kokoro/…` trả 404 vì tên miền đã về Worker (Worker chỉ phục vụ `/audio/*.mp3`).

## 4. Ngưỡng nâng gói & việc của chủ (guard KHÔNG tự nâng)
| Khi | Việc |
|---|---|
| Workers+Functions ≥ 80 % (80k/ngày) **3 ngày liền**, hoặc đỉnh 7 ngày ≥ 90k | Chủ bật **Workers Paid 5 USD/tháng** (10 tr lượt/tháng, D1 25 tỉ đọc/50 tr ghi/tháng kèm theo). Trước đó: shed tự bật. |
| Worker ảnh/âm thanh chiếm phần lớn lượt (bảng script trong issue) | Đổi `media`/`audio` sang gốc không-Worker: CNAME proxied → GitHub Pages + Cache Rule + Origin Rule đổi Host (docs/CAPACITY.md §5). Hoặc route Worker với **Request limit failure mode = Fail open** để quá trần thì đi thẳng gốc. |
| Pages build ≥ 80 %/tháng | Xem §7 (cổng `pages-deploy.yml`, chế độ `hook`/`direct`). |
| D1 tài khoản 2 ghi ≥ 80 % | Gộp ghi theo lô ở việc nền (drive*, job_runs). |

## 8. Đường Paid → Free (đo 19/12/2026, #3076) – mọi bước xoá/hạ gói là việc của chủ
Chỉ báo cáo, **không** xoá R2, **không** hạ gói. Trạng thái: `mode=shed`, `r2=frozen`.

| Trần Free | Hiện tại | Cần để về Free |
|---|---|---|
| Workers + Functions 100k/ngày | 116,3 % ngoại suy (59.092 sau 12,3 h): pages-functions 36.906 · lexkite-media 12.024 · lexkite-audio 9.902 · kl-studio 153 | ≤ 80k/ngày. Dời media + audio khỏi Worker (§4 dòng 2: CNAME → GitHub Pages + Cache Rule) bớt ≈ 37 % (≈ 116k → ≈ 73k). |
| R2 10 GB | 9,68 GB (96,8 %); Class A 476.818/1 tr; Class B 868.776/10 tr; ghi đã đóng băng | < 8 GB (80 %). Ứng viên `audio/l` + `audio/w` ≈ 2,15 GB (không phục vụ); `report-shots` 0,49; `kl-print-files` 0,50 (dự án khác). |
| D1 dung lượng | guard đã đo từ #25 (PR D1 storage) | 5 GB tổng · 500 MB/DB |

**Thứ tự an toàn**: (1) chủ duyệt xoá ứng viên R2 → < 8 GB; (2) chuyển media/audio khỏi Worker, đo 3 ngày liền < 80k; (3) mới hạ Workers Paid → Free. Đảo thứ tự = site chạm trần và Worker trả lỗi.

**Việc chỉ chủ làm**: duyệt xoá R2 (`audio/l`, `audio/w`, `report-shots`; hỏi dự án kl-print về `kl-print-files`) · đổi CNAME/Cache Rule/Origin Rule media+audio (Cloudflare dashboard) · hạ gói Workers · thêm quyền "D1: Read" cho `CF_ANALYTICS_TOKEN`(_2) để guard đo dung lượng D1.

## 5. Khoá cần thêm (GitHub › Settings › Secrets › Actions)
1. `CF_ANALYTICS_TOKEN` – tài khoản Cloudflare chính, Custom Token: **Account › Account Analytics › Read** + **Account › Cloudflare Pages › Read**, chỉ tài khoản `e34e14b7…`. (Có thể dùng cùng khoá `lexkite-analytics-read` ở docs/CAPACITY.md §5 nếu thêm quyền Pages Read.)
2. `CF_ANALYTICS_TOKEN_2` – tài khoản 2, **Account Analytics › Read**.
ID tài khoản chính ghi thẳng trong workflow (công khai). Tài khoản 2 cần thêm secret `CF_ACCOUNT_2` (ID tài khoản 2) cùng `CF_ANALYTICS_TOKEN_2`. Không dùng khoá đa năng `cf-token`. Trạng thái 26/10: `CF_ANALYTICS_TOKEN` đã thêm.

## 6. Số đo đầu tiên (26/10/2026, chạy tay `--dry`)
Workers+Functions hôm qua 13,4k (13 %; đỉnh 7 ngày 32,8k = 33 %) · D1 sync ghi 33k (33 %; đỉnh 57,6k) · **D1 tài khoản 2 ghi 120k (120 %)** · **Pages build tháng 10: 941 (188 %)** – build vẫn chạy nhưng vượt trần công bố · repo web 916 MB (89 %) · lexkite-media 677 MB (66 %) · Actions cache 9,85 GB (mềm) · R2 chưa có số liệu (bucket blog chưa dùng).

## 7. Pages build: nguồn, cổng gom, mục tiêu ≤ 300/tháng (26/10/2026)
**Đo tháng 10** (Pages API, `scripts/free-tier/guard.mjs`): 1.975 bản ghi = 1.592 production + 383 preview (preview đã tắt 26/10); 1.846 do push, 129 do deploy hook. 7 ngày 20–26/10: 1.034 build production ≈ 148/ngày:
push của người/phiên agent ≈ 640 (62 %), commit máy `lexkite-bot`/`Lexkite CI` không skip ≈ 283 (27 %), deploy hook (blog-publish, video-web, blog-images) ≈ 75 (7 %).
video-web vừa push không skip vừa gọi hook → 2 build/lượt. blog-publish mỗi giờ có bài = 1 build (tháng 11 có 151 giờ đăng khác nhau).

**Vượt 500 thì sao** (quan sát thật, không phải tài liệu): build thứ 500 lúc 17/10 09:29 UTC; sau đó vẫn 1.064 deploy thành công, tỉ lệ lỗi không tăng (≈ 10 % so với ≈ 18 % trước) → Cloudflare
**chưa chặn, chưa xếp hàng thêm**. Tài liệu (developers.cloudflare.com/pages/platform/limits) chỉ ghi "500 builds/month" + "1 build at a time", không nói hậu quả → có thể bị áp bất cứ lúc nào: coi 500 là trần cứng.
Hàng đợi chỉ do 1 build đồng thời: build mới chờ build cũ (226 bản `queued/idle` bị bản mới hơn thay thế).

**Cổng `pages-deploy.yml`** (`scripts/pages/deploy.mjs`, test `scripts/test/pages-skip.mjs` trong `npm test`):
- Mọi commit máy (workflow + script) có `[CF-Pages-Skip]`; chỉ `pages-deploy.yml` được dùng `CF_PAGES_DEPLOY_HOOK`/`wrangler pages deploy`. Workflow cần lên site gọi `gh workflow run pages-deploy.yml -f urgent=… -f quiet=… -f reason=…` (cần `permissions: actions: write`).
- Gom: concurrency theo job `cancel-in-progress` + chờ yên `quiet` phút (push 5 từ 13/12, trước đó 15; dispatch mặc định 10) → chuỗi yêu cầu liền nhau còn 1; nhóm `urgent` tách riêng để yêu cầu thường không huỷ bài blog đến giờ.
- **Luôn deploy bản mới nhất (13/12)**: checkout chạy SAU debounce + hàng đợi và với `push` lấy `main` hiện tại (không phải sha của lượt push); `--commit-hash` = HEAD thật. Trước đó lượt push checkout đúng sha của mình nên sau ~35' chờ vẫn plan/deploy sha cũ, PR gộp trong lúc chờ phải đợi lượt kế. Hệ quả: một lượt live chứa mọi PR đã gộp; smoke/prod-release (kiểm sha của lượt push) thấy bản deploy là hậu duệ chứa sha đó. Đo 13/12 (24 lượt push): debounce 15' + hàng đợi runner 0–19' (trung vị ~2') + checkout 0,5' → live trễ ≈ 17–35' sau push; debounce 15→5' giảm ≈ 10' vì chế độ `hook` đã có giãn cách 180' (`PAGES_MIN_GAP_MIN`) giữ trần build, debounce chỉ còn gom lượt sát nhau. Lượt `cancelled` của pages-deploy/prod-release là lượt CHỜ bị thay bằng lượt mới nhất (concurrency `cancel-in-progress: false`), không phải lượt đang chạy.
- Bỏ khi HEAD đã deploy/đang build, hoặc không đổi tệp site (`NON_SITE`: docs, reports, brand, mobile, store, workers, infra, .github, scripts video/cine/footage/test, *.md ngoài content/web).
- Giãn cách `PAGES_MIN_GAP_MIN` (mặc định 180 phút) giữa 2 build trừ `urgent` (blog-publish, video-web có URL mới, free-tier-guard đổi chế độ shed). Cron `23 */3` bù commit máy đã skip.
- blog-publish chạy `7 */3` (`--since 190`): mọi bài trong khung 3 giờ = 1 build, trùng khung cron → tối đa 8 build/ngày từ blog + bù.

**Chế độ** (biến repo `PAGES_DEPLOY`, GitHub › Settings › Variables):
| Chế độ | Ai build | Build/tháng dự kiến | Chủ cần làm |
|---|---|---|---|
| `git` (mặc định, hiện tại) | Cloudflare build mọi push không skip | ≈ 2.700 (push người/agent ≈ 91/ngày; máy + hook về ≈ 0) – **vẫn vượt** | – |
| `hook` | chỉ cổng gọi deploy hook | ≤ 8 khung × 30 + ≤ 30 gấp video ≈ **≤ 270** (thường ~150–200) | Pages › Settings › Builds › Branch control: tắt **automatic production deployments**; đặt `PAGES_DEPLOY=hook` |
| `direct` (khuyến nghị) | GitHub Actions dựng `dist` + `wrangler pages deploy` | **0** (Direct Upload không qua hệ build Cloudflare; deploy thì không giới hạn số lượt) | như `hook` + thêm quyền **Cloudflare Pages: Edit** cho secret `CLOUDFLARE_API_TOKEN`; đặt `PAGES_DEPLOY=direct` |
Git-integrated project vẫn nhận Direct Upload sau khi tắt automatic deployments (developers.cloudflare.com/pages/configuration/git-integration). Biến môi trường/secret của Functions là cấu hình dự án → giữ nguyên.
Quay lại: bật lại automatic production deployments + xoá biến `PAGES_DEPLOY`.

**Đo**: guard hằng ngày đếm build = deployment tháng này trừ `[CF-Pages-Skip]` và trừ Direct Upload (`ad_hoc`), tối đa 100 trang API. Mục tiêu ≤ 300 (60 %); ≥ 400 (80 %) mở issue `free-tier`.
Log mỗi lượt cổng ghi `chế độ · sự kiện → act: lý do` (Actions › Pages deploy).
