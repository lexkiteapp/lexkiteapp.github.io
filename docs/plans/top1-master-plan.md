# Kế hoạch tổng top 1 – UI/UX, phương pháp học, SEO (06/12/2026)

> TL;DR: Ba gốc chặn bứt phá, đều có số: bài đầu quá dài và sai nội dung (8 % xong 1 bài lộ trình, 128/210 người chỉ học 1 ngày), không có móc quay lại (D1 21 %, D7 16 %, D30 4 %), và Google ngừng thu thập kho ~20k trang khuôn trên tên miền 7 tuần tuổi (1.060 index / 22.700 không index, 78 liên kết ngoài). Kế hoạch: 4 đợt, 27 brief tự đủ, mỗi vùng tệp một chủ, ≤2 PR mở mỗi vùng.
> Đọc khi: điều phối chọn việc kế tiếp; phiên nhận một brief (đọc §2 luật chung + đúng brief của mình ở §6, không cần đọc phần khác).

Nguồn số đo (không lặp lại ở đây): [reports/learner-analytics-2026-12-03.md](../reports/learner-analytics-2026-12-03.md), [reports/seo-traffic-2026-12-05.md](../reports/seo-traffic-2026-12-05.md), `reports/seo/gsc-2026-12-03.md`, `content/pipeline/WORLD.md`, artifact `ui-audit-shots` của main (06/12), issue #1462. Kế hoạch này nối vào [specs/top1-upgrade-plan.md](../specs/top1-upgrade-plan.md), [GROWTH-1M.md](../GROWTH-1M.md), [SEO-GROWTH-PLAN.md](../SEO-GROWTH-PLAN.md); trùng thì các tài liệu đó giữ chi tiết, file này giữ thứ tự và brief.

## 1. Mục tiêu có số

Mốc 60k/300k/1M của GROWTH-1M giữ nguyên làm đích, nhưng **không có đường $0 đáng tin để đạt đúng hạn**: hiện ~10 người/ngày từ tìm kiếm, 3–7 máy mới/ngày từ kênh. Bảng dưới là chỉ số dẫn đường phải đạt trước; đạt chúng thì người dùng mới tăng theo.

| Chỉ số | Hôm nay | 20/12 | 17/01 | 06/03 | Đo ở đâu |
|---|---|---|---|---|---|
| Chạm tới câu đúng đầu | 9 | ≤3 | ≤3 | ≤3 | `scripts/world/probe.mjs` |
| Số bước bài 1 | 48+ | ≤15 | ≤15 | ≤15 | ui-audit `first-lesson.txt` |
| Xong ≥1 bài lộ trình / tài khoản | 8 % | 25 % | 40 % | 50 % | funnel-digest (#3453) |
| D1 / D7 / D30 | 21 / 16 / 4 % | có số theo nguồn | 30 / 20 / 8 % | 35 / 25 / 12 % | funnel-digest |
| Chuỗi hiện tại > 0 | 8,6 % | 15 % | 25 % | 35 % | learner-analytics |
| UI audit cao / trung | 8 / 27 | 0 / ≤10 | 0 / ≤5 | 0 / 0 | ui-audit-shots |
| Trang Google index (giao diện GSC) | 1.060 | thu thập lại > 0/ngày | ≥1.500 | ≥4.000 | GSC + index-coverage |
| Tỉ lệ index của tầng A (xem S1) | chưa có | có số | ≥40 % | ≥70 % | `reports/seo/index-status.json` |
| Tên miền trỏ link thật | ~10 | 12 | 25 | 50 | `content/pr/placements.json` + GSC |
| Người từ tìm kiếm / ngày | ~10 | 15 | 50–150 | 150–500 | D1 `hit` |
| `go_view` → `lesson1_done` | 0 → 0 | >0 → >0 | ≥20 % | ≥30 % | funnel-digest |
| p90 mở→merge | 4,1 h | ≤3 h | ≤2 h | ≤2 h | GitHub API |

## 2. Luật chung cho MỌI brief (đọc một lần, brief không nhắc lại)

1. Base = `main` mới nhất; clone riêng trong `$TMPDIR`; 1 nhánh + 1 PR; `npm run prepush` trước khi push. Việc nặng chạy trên CI.
2. Không cắt tính năng/nội dung/test, không nới ngưỡng. Byte: PR thêm mã phải bù bằng nhau; không sửa trần trong `scripts/test/budget.json` trừ khi brief ghi rõ "hạ".
3. Chuỗi UI mới: đủ 15 ngôn ngữ (`docs/I18N-PIPELINE.md`). Khoá chỉ module tải lười dùng → `web/js/i18n/en/lazyui.js`.
4. Đổi giao diện: gắn ảnh trước/sau 375 và 1440, sáng và tối (dispatch `ui-audit-shots.yml` với `ref` = nhánh) vào PR, chờ chủ duyệt ảnh rồi mới merge. Chỉ dùng Lexkite Kit (`docs/DESIGN-SYSTEM.md` §5d); không tự chọn font/màu.
5. **Tệp nóng** (nhiều vùng cùng sửa → xung đột): `web/js/i18n/*.js`, `web/js/i18n/en/lazyui.js`, `scripts/test/budget.json`, `scripts/test/suite.txt`, `docs/INDEX.md`. Chỉ THÊM dòng ở cuối khối liên quan, không sắp xếp lại; gộp main ngay trước khi xin merge.
6. Không sửa tay tệp sinh: `extension/app/**`, `docs/CODEMAP.md`, `docs/codemap.json`, `web/js/i18n/<lang>.js` ngoài đường `gen-i18n`.
7. Không viết chuỗi bỏ qua CI trong commit. Trailer đồng tác giả theo mô hình đang chạy.
8. Brief ghi "spec trước": viết 1 trang `docs/specs/<tên>.md`, PR docs, chờ duyệt, rồi mới code.
9. Kẹt thật (thiếu quyền, cần chủ bấm): ghi 1 dòng vào PR và dừng; không đoán.

Mô hình: **H** = Haiku (việc máy móc: chuyển khoá, lịch, đổi đường dẫn), **S** = Sonnet (code, nội dung), **O** = Opus/Fable (spec, thiết kế bài, lỗi khó). Mặc định S.

## 3. Mảng 1 – UI/UX

**Mạnh (đo được):** Lighthouse trang chủ 100, LCP 1,7 s (Duolingo 37); a11y 99; offline đủ; 15 ngôn ngữ giao diện 0 lỗi strict; không tim/năng lượng; add-on tra từ; nhân vật Ama/Carlos nhất quán.

**Yếu:**
- Màn đầu: Welcome → mục tiêu → trình độ → bài; 9 chạm tới câu đúng đầu (đích ≤3). Hàng A1–B1 sáng sẵn nhưng nút chính vẫn là "Placement test"; hàng "Level test" lặp.
- Bài đầu: 6 từ `a, and, be, the, to, of`, nghĩa là định nghĩa tiếng Anh, 3 chặng/từ (`web/js/study.js:684`), 24 đáp án, 30–35 chạm với người làm đúng. Màn thưởng: nút chính là "Add 6 words to flashcards", nhãn "+20 XP" đè chữ nút.
- Khung: hai kiểu thanh trên + dải "Day 1 · 1/6" thành 2–3 hàng (~120 px/812). Home người mới: 6 icon + 4 ô số 0 trước thẻ bắt đầu; modal "Adjust your goal" che Home ngay lần đầu.
- UI audit 06/12: 8 cao (chữ bị che ở deck/stats/mistakes), 27 trung (20 là nút chính dưới màn đầu), 21/36 tờ đỏ. Stitch 29/71 màn.
- Lối vào trùng: `courses` = `course`, `listening` = `dictation` cùng màn; 76 route trên 5 tab.
- Lỗi JS 30 ngày: ôn thẻ 111 lần, `Re is not a function` 81 lần (tải lười sai thứ tự), settings 33.
- Khung app 352,8/361 KB gz; màn sâu LCP 5–6,7 s (đo 18/11).

**Gốc:** sản phẩm lớn lên theo tính năng (mỗi phiên thêm một màn), không theo một hành trình. Không có chủ cho "5 phút đầu" và cho khung chung, nên mỗi màn tự mang thanh trên và CTA riêng. Babbel/Busuu/Duolingo đều có đúng một việc trên màn đầu và bài đầu ≤15 bước.

**Việc:** U1–U8 (§6).

## 4. Mảng 2 – Phương pháp học và giữ chân

**Mạnh:** FSRS theo người; người đã ôn thẻ thì ôn nhiều (trung vị 36 lượt); 26 % đã dùng nói; chuỗi + đóng băng + nhắc ≤1/ngày có sẵn; #3103 đã thêm quà đóng băng và tự giữ chuỗi; nội dung SCORE 92; 4 kỳ thi.

**Yếu:**
- Phễu: 270 tài khoản → 78 % học ≥1 ngày → **8 % xong 1 bài lộ trình** → 30 % học ≥2 ngày → 6 % ≥7 ngày. 128/210 chỉ học đúng 1 ngày.
- D1 21 %, D7 16 %, D30 4 %. Chuỗi hiện tại = 0 ở 91,4 %; freeze 1,9 % (số trước #3103, chưa đo lại).
- Bài lõi chỉ dùng 3 kiểu (trắc nghiệm nghĩa, nghe-gõ, gõ chính tả). Nói, viết, roleplay, call nằm ở tab khác: 76 % làm bài luyện nhưng chỉ 6,5 % vào phát âm, 9,7 % nghe, 2,4 % đọc xong bài.
- Giải đấu: 270 tài khoản không đủ để một nhóm có người thật.
- Ngôn ngữ đích: không đo được vì **không lưu ngôn ngữ giao diện/đích và nền tảng add-on theo tài khoản**. Nội dung "ngang EN" 44,4 %; de/zh/fi 0,3.
- Video → app: 3–7 máy/ngày, 0 xong bài đầu, `/go` 0 lượt xem. Video không trỏ tới đúng bài vừa xem.

**Gốc:** phiên đầu không kết thúc bằng một việc đã xong và một lý do quay lại. Bài lộ trình dài hơn kiên nhẫn của người mới, nên họ rời trước khi có chuỗi, XP hay thói quen; mọi cơ chế giữ chân phía sau không bao giờ được kích hoạt. Cam kết "nói viết tự tin" chưa nằm trong vòng lặp ngày.

**Việc:** M1–M9 (§6).

## 5. Mảng 3 – SEO

**Mạnh:** kỹ thuật sạch (robots, canonical, hreflang 2 chiều có cổng, JSON-LD, sitemap index, IndexNow, lastmod băm); bot tìm kiếm AI được phép, bot huấn luyện bị chặn; 135 công cụ, 105 trang authority, 815 bài blog đã xếp lịch tới 04–07/2027; hạng TB 4,9 ở số ít truy vấn có hiển thị; VN và FR đã có bấm.

**Yếu:**
- Search Console 05/12: **1.060 index · 16.159 Discovered – not indexed · 6.035 Crawled – not indexed**. Thu thập 14,4k yêu cầu, đỉnh 19–26/10 rồi gần 0.
- 28 ngày: 82 bấm / 220 hiển thị (kỳ trước 10.768 hiển thị, hạng 34).
- Tên miền đăng ký 15/10/2026; 78 liên kết ngoài, phần lớn từ store; ~10 backlink tự đặt.
- Sitemap 13.362 URL, trong đó ~11.400 là trang từ khuôn. ~60 % trang từ ở 14 ngôn ngữ là noindex nhưng được hub trỏ dày (hub `/vi/words/` trỏ 4.759 trang noindex; 13,5 % link trong trang index trỏ tới noindex).
- Tiếng Anh đấu trực tiếp từ điển lớn (hạng TB 57, đo 22/11). AdSense từng từ chối vì chất lượng nội dung (25/11).

**Gốc (giả định mạnh, không có xác nhận từ Google):** tên miền mới đưa ra cùng lúc ~20k trang cùng khuôn; Google lấy mẫu, xếp phần lớn vào "chưa đáng index", rồi hạ nhu cầu thu thập cho cả site. Không có công tắc kỹ thuật nào đảo lại. Cách ra: **cho Google một tập nhỏ, rõ ràng là tốt, có người trỏ tới, rồi mở rộng theo tỉ lệ index** thay vì thêm trang.

**Đường tới 60k → 300k → 1M (phép tính, không phải cam kết):**
- Tìm kiếm: 150–500/ngày ở 06/03, 300–3.000/ngày ở 06/06 nếu S1–S9 xong và có ≥50 tên miền trỏ link. Cộng dồn 6 tháng ≈ 50k–300k lượt.
- Video: ở tỉ lệ bấm 0,3 % cần ~330 triệu view/tháng cho 1M; hiện ~25k/tháng. M8 nâng tỉ lệ bấm và tỉ lệ xong bài, không nâng view.
- Store + add-on (ASO, S10): chưa có số nền; chủ gửi số cài mỗi thứ Hai.
- Kết luận: 60k khả thi trong 3–6 tháng nếu có 2–5 clip ≥200k view cộng SEO phục hồi; 300k và 1M phụ thuộc lan truyền, không lập lịch được.

**Việc:** S1–S10 (§6).

## 6. Brief

Mỗi brief: **Mục tiêu · Được đụng · Cấm · Mô hình · Cổng CI · Xong khi · Ảnh**. Vùng tệp ở §7.

### Đợt 0 – đang chạy, KHÔNG mở trùng
#3449 recheck chỉ đếm commit có nghĩa · #3452 sổ code-mirror sang `bot-state` · #3453 phễu theo nguồn · #3451 spec bài đầu 3 phút · #3447 tuyến Claude cho kho từ · #3448 IndexNow mọi URL · #3437 ôn thẻ · #3434/#3439 add-on UI · #3430 hub từ vựng ngôn ngữ đích.

### Đợt 1 – tới 20/12 (sửa chỗ gãy)

**U1 · Bài đầu 3 phút (code)** — sau khi #3451 được duyệt
- Mục tiêu: bài 1 ≤15 bước, 4 từ nội dung theo mục tiêu đã chọn, nghĩa bằng tiếng mẹ đẻ, có 1 bước ghép câu + 1 bước nói (bỏ qua được) + 1 bước gõ; ≤3 chạm tới câu đầu.
- Được đụng: `web/js/study.js` (khối Smart Learn, STAGES), `web/js/lesson/engine.js`, `web/js/path.js`, `web/js/welcome.js`, `web/js/onboard.js`, `web/js/st/v2/welcome*.js`, test tương ứng trong `scripts/test/`.
- Cấm: `web/js/app.js` ngoài `routes.welcome`/`welcomeGate` (dòng ~1375–1440); xoá chặng khỏi engine; đổi bài của người đã có tiến độ.
- Mô hình: S (O duyệt thiết kế bài trong spec).
- Cổng: journey-e2e 15 ngôn ngữ, welcome-flow, learn-flow, world-scorecard `firstRun`, size-budget.
- Xong khi: probe báo ≤3 chạm; `first-lesson.txt` ≤15 bước; modal "Adjust your goal" chỉ hiện sau bài 1.
- Ảnh: Welcome, câu đầu, bước nói, bước ghép câu.

**U2 · Màn thưởng dẫn tới bài kế** — sau U1 (cùng vùng)
- Mục tiêu: nút chính = "Bài tiếp" (hoặc "Xong hôm nay" khi đủ mục tiêu ngày); "Thêm vào thẻ" tự làm, không hỏi; nhãn XP không đè nút; còn đúng 1 nút chính + 1 phụ.
- Được đụng: `web/js/st/v2/lesson-complete.js`, `web/js/study.js` (summary ~dòng 76), `web/js/next-step.js`.
- Cấm: `retention.js` (thuộc M2).
- Cổng: lesson-complete, ux1-guard, frame-consistency.
- Xong khi: ui-audit không còn "covered" ở màn thưởng; sự kiện `next_lesson_tap` có trong funnel-digest.
- Ảnh: màn thưởng bài 1, bài 2, đủ mục tiêu ngày.

**U3 · Một thanh trên**
- Mục tiêu: mọi route dùng một thanh trên ≤56 px kiểu chip của Lexkite Kit; dải "Day 1 · 1/6" nhập vào thanh, không thêm hàng.
- Được đụng: `web/js/app.js` (hàm chrome/`updateChrome`), `web/js/st/common.js`, `web/js/ux1*.js`, `web/css/style.css`, `web/css/st-*.css`.
- Cấm: `routes.welcome`; nội dung từng màn; `web/sw.js` SHELL.
- Mô hình: S.
- Cổng: frame-consistency, stitch-diff, shell-responsive, topbar-lang, exit-guard, size-budget (gọt CSS chết bù byte).
- Xong khi: ui-audit trên nhánh không còn 2 kiểu thanh; chiều cao khung trên ≤56 px ở 375.
- Ảnh: home, deck, skills, tests, me, lesson.

**U4 · Sửa 8 lỗi cao + nút chính lên màn đầu** — sau #3437 merge
- Mục tiêu: UI audit cao = 0, trung ≤10.
- Được đụng: `web/js/vocab-hub.js`, `web/js/stats-page.js`, `web/js/plan.js` (màn mistakes), `web/js/dict-page.js`, `web/js/write.js`, `web/js/league.js`, `web/js/grammar.js`, CSS riêng của các màn đó.
- Cấm: thanh trên (U3), `study.js` (U1/U2).
- Việc cụ thể: `select#filtertopic.absolute` và icon đè "Day 1"/"1/6"; tương phản `check_circle` 1.15:1 và "Coming soon" 2.17:1; vùng chạm 28×28 ở deck; nút chính nằm dưới màn đầu ở dict, write, league, grammar lesson, contact.
- Cổng: ui-audit-shots, contrast, a11y trong npm test.
- Xong khi: `report.md` của nhánh: cao 0.
- Ảnh: các màn đã sửa.

**U5 · Lỗi tải lười `Re is not a function`**
- Mục tiêu: 0 lần trong D1 `errors` 7 ngày sau deploy (nay 81 lần/30 ngày ở practice + lesson).
- Được đụng: `web/js/bundles.js`, `web/js/app.js` (`App.need`, ROUTE_BUNDLE), test mới `scripts/test/lazy-order.mjs`.
- Cấm: mọi thứ khác trong `app.js`. Phối hợp: nếu U3 đang mở, làm sau U3.
- Mô hình: O chẩn đoán (đọc `errors` qua báo cáo, không đọc PII), S sửa.
- Cổng: learn-flow, grammar-lazy-e2e, journey-e2e.
- Xong khi: test tái hiện thứ tự nạp sai đỏ trước, xanh sau.

**M1 · Phiên 5 phút chuẩn** — sau U2 (cùng vùng bài học)
- Mục tiêu: "Tiếp tục" trên Home luôn mở một phiên ≤15 bước = ôn đến hạn (≤8) + mới (≤4) + 1 câu nói + 1 câu viết; xong phiên = xong 1 bài lộ trình.
- Được đụng: `web/js/lesson/engine.js`, `web/js/path.js`, `web/js/plan.js`, `web/js/next-step.js`, `web/js/st/lesson.js`.
- Cấm: bỏ 6 hoạt động của ngày (vẫn vào được từ màn Ngày); chấm nói/viết bằng `/api/ai` khi AI trên máy có sẵn.
- Spec trước: `docs/specs/session-5min.md`.
- Cổng: learn-flow, lesson-perf, logic-invariants (FSRS, chuỗi), journey-e2e.
- Xong khi: tỉ lệ "xong ≥1 bài lộ trình" đo được trong funnel-digest; bước/phiên trung vị ≤15 trong ui-audit.
- Ảnh: Home, phiên, màn kết.

**M6 · Đo cái đang mù**
- Mục tiêu: mỗi tài khoản có `lang` (giao diện), `tl` (ngôn ngữ đích), `plat` (web/ext/ios/android); thêm phút nghe; thống nhất bộ đếm đọc; admin tính ngày học từ `game.days` theo ngày địa phương.
- Được đụng: `functions/api/sync.js`, `web/js/sync.js` (chỉ phần gửi meta), `functions/api/admin*.js` (phần studyDays), `web/js/listening.js` + `reading.js` (chỉ bộ đếm), `infra/schema.lock`.
- Cấm: đổi định dạng gói `pack`; ghi PII mới.
- Cổng: sync-pack, sync-cross-client, d1-cap, `_d1guard`.
- Xong khi: `learner-analytics` lượt sau có bảng theo `lang`/`tl`/`plat`.

**S1 · Tầng index (spec trước, cần chủ duyệt)**
- Mục tiêu: Google thấy trước một tập nhỏ rõ ràng là tốt. Tầng A ≤1.500 URL (trang chủ 15 ngôn ngữ, công cụ, authority, blog đã đăng, bài ngữ pháp/phát âm/IELTS writing, và 600 trang từ có điểm độ sâu cao nhất). Tầng B, C = phần còn lại, **vẫn sống, vẫn link được**, nhưng chỉ vào sitemap khi tỉ lệ index của tầng trước ≥60 %.
- Được đụng: `scripts/build-sitemap-index.mjs`, `scripts/seo/index-coverage.mjs`, tệp mới `content/seo/tiers.json`, `docs/specs/seo-index-tiers.md`.
- Cấm: xoá trang; đổi URL; hạ cổng độ sâu; thêm `noindex` cho trang đang index.
- Mô hình: O viết spec, S code.
- Cổng: seo-pages, sitemap test, workflow-yaml.
- Xong khi: sitemap live có đúng tầng A; `reports/seo/index-status.json` in tỉ lệ index theo tầng.
- Rủi ro phải ghi trong spec: đây là sắp thứ tự, không phải cắt; nếu sau 28 ngày thu thập không tăng thì mở lại toàn bộ sitemap.

**S3 · Gửi sitemap + xoay vòng URL Inspection** — sau S1 (cùng vùng)
- Mục tiêu: sau mỗi deploy gọi `sitemaps.submit`; mỗi ngày kiểm ≤1.500 URL tầng A → `reports/seo/index-status.json`.
- Được đụng: `scripts/seo/gsc-submit.mjs` (mới), `scripts/seo/gsc.mjs`, `.github/workflows/seo-gsc.yml`.
- Cần chủ: service account có quyền Full trên property + scope `webmasters`. Chưa có → dừng ở PR, ghi 1 dòng.
- Cấm: Indexing API (chính sách Google chỉ cho việc làm/livestream).
- Xong khi: lượt cron đầu ghi được tệp trạng thái có `lastCrawl` từng URL.

**S6 · Tài sản đáng được trỏ link (lô 1)**
- Mục tiêu: 12 tên miền trỏ link thật vào 20/12. Ba tài sản: (a) tiện ích nhúng "IELTS band calculator" có dòng ghi nguồn (đã có `embed-publish.yml`); (b) bộ dữ liệu mở danh sách từ + CEFR giấy phép CC BY trên Zenodo/Kaggle/Hugging Face/GitHub; (c) 5 phiếu bài tập PDF cho giáo viên.
- Được đụng: `content/pr/**`, `docs/BACKLINKS.md`, `docs/PR-PLATFORMS.md`, `scripts/build-tools.mjs` (chỉ trang nhúng).
- Cấm: mua link, trao đổi link, bình luận spam, mạng blog riêng; dữ liệu có nguồn không cho phép phát hành lại.
- Mô hình: S soạn gói; **chủ bấm đăng** (Product Hunt, AlternativeTo, MERLOT, Tes).
- Xong khi: `placements.json` có ≥12 mục `live` đã kiểm 200 + có link.

**M8 · Video trỏ đúng bài vừa xem**
- Mục tiêu: mỗi video kết bằng link `/go/<lang>/?l=<bài>&utm_source=<kênh>`; trang `/go` mở đúng bài đó trong ≤1 chạm, không cần đăng nhập.
- Được đụng: `scripts/build-go.mjs`, `web/go/**`, `scripts/video/` (chỉ phần mô tả/thẻ kết), `scripts/social/` (mẫu mô tả).
- Cấm: `web/js/app.js`; đăng lại video cũ hàng loạt.
- Cổng: go-landing test, video-publish-meta, journey-e2e.
- Xong khi: `go_view` > 0 và có `lesson1_done` gắn `utm_source` trong funnel-digest.
- Ảnh: `/go` 375 sáng/tối.

### Đợt 2 – tới 17/01 (vòng lặp và uy tín)

**M2 · Móc ngày mai**
- Mục tiêu: màn kết hiện "ngày mai: <3 từ + 1 tình huống>", xin quyền nhắc ngay lúc đó; nhắc theo giờ địa phương lúc người đó thường học; email nhắc cho tài khoản đã xác minh (≤1/ngày, giờ yên lặng, huỷ 1 chạm).
- Được đụng: `web/js/retention.js`, `web/js/remind.js`, `workers/mail/**`, `functions/api/push.js`.
- Cấm: nhắc >1/ngày; nội dung gây tội lỗi; `lesson-complete.js` (chỉ gọi hook U2 để lại).
- Cổng: reminders, notify-ux, streak-tz.
- Xong khi: D1 theo nhóm "đã bật nhắc" có số riêng trong funnel-digest.
- Ảnh: khối "ngày mai", hộp xin quyền, email mẫu.

**M3 · Chuỗi có lý do** — sau M2 (cùng vùng)
- Mục tiêu: đo lại tác động #3103; thêm cược chuỗi 7 ngày và ngày nghỉ cuối tuần theo `docs/COMPETITOR-UPLIFT.md` #1.
- Được đụng: `web/js/retention.js`, `web/js/game.js` (phần chuỗi).
- Cổng: streak-tz, streak-ui, logic-invariants.
- Xong khi: "chuỗi hiện tại > 0" ≥25 % ở nhóm đăng ký sau deploy.

**M4 · Thi đua trung thực**
- Mục tiêu: giải đấu chỉ hiện khi nhóm có ≥30 người thật hoạt động tuần đó; ngược lại hiện "kỷ lục cá nhân" + mục tiêu tuần. Không người chơi giả.
- Được đụng: `web/js/league.js`, `functions/api/league.js`.
- Cấm: `retention.js` khi M2/M3 đang mở.
- Xong khi: test cho cả hai nhánh hiển thị; ảnh được duyệt.

**M5 · Kết quả thi → kế hoạch tuần**
- Mục tiêu: sau placement/mock/Cambridge, sinh "3 việc tuần này" và đẩy vào kế hoạch ngày.
- Được đụng: `web/js/mock.js`, `web/js/cambridge.js`, `web/js/placement.js` (chỉ màn kết quả), `web/js/plan.js` — sau M1.
- Xong khi: màn kết quả có 3 việc bấm được; `plan_from_result` trong funnel-digest.

**M9 · "Vì sao" theo tiếng mẹ đẻ (cũng là tài sản SEO)**
- Mục tiêu: World `whyL1` 25 → 70; ≥10/15 ngôn ngữ có ≥100 mục lỗi L1.
- Được đụng: `content/explain/**`, `web/i18n/explain/**`, `scripts/gen-explain.mjs`.
- Cấm: dịch máy trần; chép giải thích từ sách/trang khác.
- Mô hình: S soạn theo lô 100 mục, H kiểm mù (không thấy đáp án), cổng giám khảo khác họ giữ nguyên.
- Xong khi: `content/pipeline/WORLD.md` ghi ≥70.

**M7 · Ngôn ngữ đích giữ chân** — sau M6 và #3430
- Mục tiêu: bài 1 của mỗi ngôn ngữ đích dùng cùng khuôn 3 phút của U1; có phễu riêng theo `tl`.
- Được đụng: `web/cpack/es-app/**`, `web/js/target.js`, `scripts/target/**`, `content/target/**`.
- Cấm: `study.js`, `lesson/engine.js` (dùng API đã có; thiếu thì ghi yêu cầu cho chủ vùng bài học).
- Xong khi: funnel-digest có hàng theo `tl`; bài 1 es/fr/ja/ko/pt ≤15 bước.

**U6 · Thẻ từ**
- Mục tiêu: một thẻ = từ, IPA, 1 nút nghe, nghĩa tiếng mẹ đẻ, ảnh đúng nghĩa, 1 ví dụ; phần còn lại (collocation, đồng nghĩa, ghi chú) sau một chạm.
- Được đụng: `web/js/wordcard.js`, `web/js/vocab-img.js`, CSS thẻ.
- Cấm: `study.js`; đổi dữ liệu kho từ.
- Xong khi: ảnh duyệt; vùng chạm ≥44 px; wordcard test xanh.

**U7 · Gom lối vào** — sau U3
- Mục tiêu: mỗi tab có 1 việc chính + danh sách; route trùng (`courses`/`course`, `listening`/`dictation`) trỏ về một màn, URL cũ vẫn chạy.
- Được đụng: `web/js/hubs.js`, `web/js/courses.js`, `ROUTE_ALIAS` trong `app.js`.
- Cấm: xoá route hay màn.
- Xong khi: exit-guard + nav-render xanh; số nút trên mỗi hub ≤7 ở màn đầu.

**U8 · Add-on dẫn về app** — sau #3434/#3439
- Mục tiêu: lưu từ trong add-on → tab mới gợi ý "ôn 5 từ vừa lưu" mở thẳng phiên ôn trong app; đo `plat=ext`.
- Được đụng: `extension/{newtab,popup,content,background}.js`, `extension/_locales/**`.
- Cấm: `extension/app/**`; quảng cáo trong add-on; quyền mới trong manifest.
- Cổng: ext-e2e 15 ngôn ngữ, cws-check.
- Xong khi: sự kiện `ext_review_start` có trong funnel-digest.

**S2 · Liên kết nội bộ ưu tiên trang index** — sau S3
- Mục tiêu: trang index không còn trỏ đa số link tới trang noindex: hub liệt kê trang tầng A trước; trang noindex nằm sau trang "xem thêm" phân trang.
- Được đụng: `scripts/build-seo-pages.mjs`, `scripts/dict/links.mjs`, `functions/[lang]/words/[[path]].js`.
- Cấm: ẩn link với người dùng nhưng hiện với bot (cloaking); `nofollow` hàng loạt.
- Xong khi: `scripts/seo/dist-measure.mjs` báo tỉ lệ link index→noindex ≤5 % (nay 13,5 %).

**S4 · Làm sâu 600 trang từ tầng A** — sau S2
- Mục tiêu: mỗi trang có ≥3 khối riêng lấy từ dữ liệu đã có: lỗi theo tiếng mẹ đẻ (M9), cặp dễ nhầm, collocation, ảnh, âm thanh, câu đề thi dùng từ đó.
- Được đụng: `scripts/dict/build.mjs`, `scripts/dict/enrich-queue.mjs`, `workers/dict/render.mjs`.
- Cấm: hạ ngưỡng `QUALITY_MIN`; chữ sinh hàng loạt không qua cổng.
- Xong khi: 600/600 trang qua cổng độ sâu với ≥3 khối riêng; cụm 4 từ trùng giữa các trang ≤10 %.

**S5 · Lịch blog theo cụm thắng được**
- Mục tiêu: không viết thêm hàng loạt (815 bài đã chờ). Xếp lại lịch: 4 cụm đi trước (IELTS/TOEIC/Cambridge/DET bằng vi, th, id, ar, es), mỗi cụm 1 bài trụ + 6–10 bài nhánh, mọi bài link tới công cụ + trang tầng A.
- Được đụng: `content/blog/plan/**`, lịch qua `scripts/blog-schedule.mjs`.
- Cấm: bài mới ngoài `gsc-priority.json` khi tỉ lệ index <3 %; số liệu không có nguồn chính thức.
- Mô hình: H xếp lịch, S viết bài trụ còn thiếu.
- Xong khi: 4 bài trụ live, mỗi bài ≥6 link nội bộ vào/ra.

**S7 · Uy tín (E-E-A-T)**
- Mục tiêu: trang Giới thiệu, Chính sách biên tập, Phương pháp, Tác giả (người thật, do chủ cung cấp), nguồn và giấy phép dữ liệu; schema `Organization`/`Person`; mỗi bài blog có tác giả + ngày cập nhật + nguồn.
- Được đụng: `scripts/build-legal.mjs`, `scripts/build-landing.mjs` (chỉ khối chân trang/giới thiệu), `scripts/build-blog.mjs` (chỉ khối tác giả), `content/brand/**`.
- Cấm: tác giả giả, bằng cấp không có thật, đánh giá giả.
- Cần chủ: tên, ảnh, tiểu sử thật.
- Xong khi: Rich Results Test sạch trên 3 trang mẫu; ảnh duyệt.

**S8 · Tìm kiếm AI (GEO)**
- Mục tiêu: được trích dẫn trong câu trả lời AI. Việc: `web/llms.txt` trỏ tới trang trụ + công cụ; mỗi trang trụ mở đầu bằng khối trả lời ≤60 chữ + bảng; đăng 1 trang số liệu gốc/tháng từ dữ liệu ẩn danh của mình (ví dụ lỗi hay gặp theo tiếng mẹ đẻ); Bing Webmaster Tools (chủ xác minh).
- Được đụng: `web/llms.txt`, `scripts/build-authority.mjs`, `content/authority/**`.
- Cấm: mở bot huấn luyện trong `robots.txt` (quyết định của chủ, giữ nguyên); số liệu chưa ẩn danh.
- Xong khi: `llms.txt` live; 5 trang trụ có khối trả lời; có 1 trang số liệu gốc.

**Hạ tầng đi kèm đợt 2:** A3 (tệp sinh ra khỏi PR), A4 (merge queue, chủ thêm rule), B1–B3 (byte), C2–C5 (de/zh/fi) theo `fable-3-nghen-0612.md`; U3 xong thì mở tiếp Stitch 29 → 45/71.

### Đợt 3 – tới 06/03
- **S9 · Chương trình trang lập trình có cổng:** cặp dễ nhầm "X vs Y" (từ kho GOLD usage), collocation, danh sách CEFR, cue card IELTS. Mỗi chương trình ra 50 trang/lô, chỉ ra lô kế khi lô trước index ≥60 %. Vùng SEO, sau S4.
- **S10 · ASO + Chrome Web Store:** từ khoá, ảnh, mô tả 15 ngôn ngữ; vùng `store/**`; chủ gửi số cài hằng tuần.
- **Luyện thi:** Cambridge 1 → 10 đề, DET luyện tập; đề tự soạn.
- **Phát âm theo L1:** màn "từ sai → âm sai → mẹo → thử lại"; vùng `web/js/pron/**`.
- **Kiểm tra Can-do hằng tháng + thẻ tiến bộ chia sẻ được** (`docs/specs/outcomes-3-6m.md`).
- **Native ngang web** (`docs/specs/native-apps.md`).

### Đợt 4 – tới 06/06
Mở tầng B, C của sitemap theo tỉ lệ index; nhân cụm blog thắng sang 10 ngôn ngữ còn lại; bạn bè + referral khi đủ người thật; ngang EN ≥60 %.

## 7. Bản đồ vùng tệp và phụ thuộc

Mỗi vùng một chủ tại một thời điểm, ≤2 PR mở. Brief cùng vùng chạy **tuần tự** theo thứ tự ghi.

| Vùng | Tệp | Thứ tự brief |
|---|---|---|
| BÀI HỌC | `web/js/study.js`, `web/js/lesson/**`, `web/js/st/lesson.js`, `web/js/st/v2/lesson-*.js`, `path.js`, `plan.js`, `next-step.js`, `welcome.js`, `onboard.js`, `st/v2/welcome*.js` | #3437 → U1 → U2 → M1 → M5 |
| KHUNG | `web/js/app.js`, `web/js/st/common.js`, `ux1*.js`, `web/css/style.css`, `web/app/index.html`, `web/sw.js`, `bundles.js`, `hubs.js` | U3 → U5 → U7 (B3 xen sau U3) |
| MÀN LẺ | `vocab-hub.js`, `stats-page.js`, `dict-page.js`, `write.js`, `grammar.js`, `wordcard.js` | U4 → U6 |
| GIỮ CHÂN | `retention.js`, `remind.js`, `game.js`, `league.js`, `workers/mail/**`, `functions/api/push.js` | M2 → M3; M4 song song (chỉ `league.js`) |
| ĐỒNG BỘ/ĐO | `functions/api/sync.js`, `web/js/sync.js`, `functions/api/hit*`, `functions/api/admin*.js` | #3453 → M6 |
| NGÔN NGỮ ĐÍCH | `web/cpack/es-app/**`, `target.js`, `scripts/target/**`, `content/target/**` | #3430, #3447 → C2–C5 → M7 |
| GIẢI THÍCH | `content/explain/**`, `web/i18n/explain/**`, `scripts/gen-explain.mjs` | M9 |
| ADD-ON | `extension/**` trừ `extension/app` | #3434, #3439 → U8 |
| SEO DỰNG | `scripts/build-seo*.mjs`, `build-sitemap-index.mjs`, `scripts/seo/**`, `scripts/dict/**`, `workers/dict/**`, `functions/[lang]/words/**` | #3448 → S1 → S3 → S2 → S4 → S9 |
| BLOG | `content/blog/**`, `scripts/blog-*` | lô blog đang chạy → S5 |
| UY TÍN/PR | `content/pr/**`, `content/authority/**`, `build-authority.mjs`, `build-legal.mjs`, `web/llms.txt` | S6 ∥ S7 → S8 |
| VIDEO/GO | `scripts/video/**`, `scripts/social/**`, `build-go.mjs`, `web/go/**` | M8 |
| CI | `scripts/ci/**`, `.github/workflows/**` | #3449 → #3452 → A3 → A4 |
| BYTE | `web/js/{notes,readtest,irv,vimg,col,usage}`, `web/cpack/**`, `budget.json` | B1 (từng thư mục) → B2 |

Phụ thuộc chéo vùng: U1 cần #3451 duyệt · M1 cần U2 · M7 cần M6 + U1 · S4 dùng dữ liệu M9 · M8 cần #3453 để đo · S2 cần S1 · A4 cần A3 · B3 chạm KHUNG nên xếp sau U3.

Song song an toàn ngay (khác vùng): U1 · U3 · U4 · M6 · S1 · S6 · M8.

## 8. Chỉ số hằng tuần (thứ Hai, một bảng trong funnel-digest + GROWTH-1M §7)

1. Máy mới theo nguồn (tìm kiếm, video, store, add-on, trực tiếp).
2. Câu đầu / máy mới; xong bài 1 / máy mới; xong ≥1 bài lộ trình / tài khoản.
3. D1, D7, D30 theo tuần đăng ký; tách theo `lang`, `tl`, `plat` sau M6.
4. Chuỗi hiện tại > 0; tỉ lệ bật nhắc; tỉ lệ dùng freeze.
5. Bước/phiên trung vị; tỉ lệ phiên có nói; có viết.
6. Lỗi JS theo màn (top 5); UI audit cao/trung; Stitch x/71.
7. GSC: bấm, hiển thị, hạng; trang index (giao diện); yêu cầu thu thập/ngày; tỉ lệ index theo tầng.
8. Tên miền trỏ link (GSC) và `placements.json` live.
9. `go_view`, `go_start`, `lesson1_done` theo `utm_source`; view 7 ngày theo kênh.
10. CI: p90 mở→merge; % PR phải gộp main lại; hàng đợi runner.
11. Byte: khung gz; dư `totalJs`; World và Top-1 score.

## 9. Rủi ro

1. **Tầng index (S1) bị hiểu là cắt.** Không xoá trang nào; có điều kiện mở lại sau 28 ngày. Cần chủ duyệt spec trước.
2. **Sửa bài đầu mà không đo.** U1/U2/M1 chỉ có nghĩa khi #3453 đã cho số nền; không merge U1 trước khi funnel-digest chạy được 3 ngày.
3. **Uy tín không mua được.** S6/S7 phụ thuộc việc chủ bấm (đăng tài sản, tên tác giả thật). Thiếu chúng, S1–S5 chỉ phục hồi một phần.
4. **Vùng KHUNG và BÀI HỌC là cổ chai.** Mỗi vùng 5 brief tuần tự; điều phối không được mở brief thứ ba khi hai PR còn mở.
5. **Free-tier.** M2 (email), S3 (GSC quota 2.000/ngày), M6 (D1) đều có trần; mỗi brief phải đọc `infra/resources.json` trước khi thêm lượt gọi.
