# Vượt Duolingo về giữ chân người học – so khớp cơ chế, chỗ ta thắng được, 3 việc đáng làm nhất

> TL;DR: Đã đối chiếu 12 cơ chế giữ chân công khai của Duolingo với mã Lexkite: streak, đóng băng, giải đấu, nhiệm vụ ngày, huy hiệu, widget, nhắc học, thẻ chia sẻ ĐÃ CÓ; còn thiếu cứu chuỗi trả công đối xứng, nhiệm vụ/chuỗi bạn bè, thẻ chia sẻ mốc. Lợi thế thật của ta (miễn phí, add-on, giáo viên gọi, giải thích bằng tiếng mẹ đẻ, không tim/năng lượng) mới chạm một phần. Top 3 theo tác động D7 ÷ công sức: (1) "Từ đã gặp khi đọc web" vào lịch ôn, (2) Vé ôn 2 phút trên thẻ nhắc + màn hình chính, (3) Báo cáo nói-viết hàng tháng. Cả 3 dùng đồng bộ `game`/`stats` sẵn có, không thêm bảng D1, đo bằng cờ `ret:*` với nhóm đối chứng ≥ 14 ngày.
> Đọc khi: chọn việc giữ chân tiếp theo; trước khi mở spec/PR cho streak, nhắc học, add-on → SRS, báo cáo tiến bộ.

Nguồn đối thủ: chỉ kiến thức công khai (blog Duolingo, tính năng trong app). Không số liệu bịa; số đo của ta lấy từ thử nghiệm `ret:*` của chính mình. Lưu ý: `docs/research/beat-top-ux.md` chưa tồn tại ở nhánh này nên không dẫn; nền là `docs/RETENTION.md` và `docs/COMPETITOR-UPLIFT.md`.

## 1. Cơ chế Duolingo vs Lexkite

| Cơ chế Duolingo | Lexkite đã có (file) | Còn thiếu |
|---|---|---|
| Streak, mọi hoạt động giữ chuỗi | `app.js` activeDays/streak, `streak-ui.js` | Không thiếu |
| Đóng băng / sửa chuỗi | `app.js` applyFreeze (+1/7 ngày, tối đa 2), `offerRescue`, rã băng 3 chạm trong `retention.js` | Sửa chuỗi kiểu "làm bài bù để lấy lại" chưa có (RETENTION §9.2 còn chờ chủ quyết đường quảng cáo) |
| Giải đấu tuần | `league.js` + `functions/api/league.js` (30 người, 6 bậc) | Không thiếu |
| Nhiệm vụ ngày | `game.js` QUEST_POOL/questsFor/questsDone | Nhiệm vụ tháng, nhiệm vụ cùng bạn bè |
| Bạn bè, chuỗi bạn bè, nhiệm vụ đôi | Không có (grep `friend` trong game/league/hubs/retention/streak-ui/remind: chỉ `admin-social`, không phải tính năng người học); `functions/api/duel.js` là đấu "bóng ma" ẩn danh, cố ý không có tương tác | Toàn bộ; `RETENTION.md` §8 mới ghi "giai đoạn 2". Cần cân nhắc an toàn trẻ em trước khi làm |
| Tim / năng lượng | Cố ý KHÔNG có (grep `heart/energy` trong `app.js`/`game.js`: không có) | Không làm. Đây là lợi thế |
| Super / Max (trả phí) | Không bán gì; mỹ phẩm kiếm bằng học (`retention.js`, RETENTION §3) | Không làm |
| Widget màn hình khóa/chính | `widget-feed.js` (từ mỗi giờ), `LexkiteWidget.kt`, snapshot `tch {who,sd,ok,risk}` trong `retention.js` | Widget chuỗi 2×2 + 3 biểu cảm (RETENTION §8); iOS chưa có widget chuỗi |
| Nhắc đẩy | `remind.js`: 7 loại (`due/word/streak/conf/week/goal/path`), giờ yên 22:00–08:00, chuỗi lịch 0–14 ngày, chống lặp 7 ngày, lùi nhịp khi bỏ qua (`BACKOFF`) | Không có thẻ có hành động ôn ngay từ thông báo |
| Huy hiệu / thành tích | `game.js` BADGES (streak3/7/30...), mốc 3→365 + rương + bộ sưu tập (`retention.js`) | Huy hiệu theo kỹ năng nói/viết |
| Thẻ chia sẻ | `share-card.js` (kind streak/result/goal/day, vẽ canvas, Kit 2D) | Thẻ riêng cho mốc chuỗi (RETENTION §8) |
| Lịch tuần, ăn mừng mốc | `retention.js` lịch T2→CN, màn mốc Ama/Carlos | Không thiếu |
| Thử nghiệm A/B có đối chứng | `App.retArm/retTrack` (`app.js`), `hit.js` RET_EV → `ext_events` `ret:*`; vòng thói quen `hab:*` (HAB_EV) | Mới đo 2 chỉ số (seen, chạm chuỗi 7); chưa có D1/D30 theo nhóm |

## 2. Chỗ có thể vượt hẳn (miễn phí 100 %)

| Lợi thế | Đã có trong mã | Còn thiếu |
|---|---|---|
| A. Ôn từ gặp khi đọc web (add-on) | `extension/background.js` case `save` → `Cards.add(entry, context)` (có câu ngữ cảnh làm sạch bằng `Core.Ctx.text`), đồng bộ nền `scheduleBgSync`; đếm `countUse('save')`; tô màu từ đã biết trên phụ đề YouTube (`content.js`) | Từ chỉ TRA (lookup) mà chưa lưu: không vào lịch; chưa có "vé ôn" cuối ngày gom từ đã gặp hôm nay kèm câu gốc; chưa có đo "từ từ web → được ôn" |
| B. Giáo viên gọi thời gian thực | `call.js` (kịch bản rẽ nhánh IELTS/TOEIC/đời sống, nhận dạng trên máy, ngắt lời, nhận xét + sửa lỗi cuối cuộc gọi) | Chưa có vòng "lên lịch cuộc gọi tuần" gắn nhắc học; kịch bản rẽ nhánh chứ chưa phải mô hình AI tự do (không nói quá) |
| C. Giải thích lỗi bằng tiếng mẹ đẻ | `explain-card.js` (dữ liệu `web/js/explain/<bộ>/<lang>.json` theo ngôn ngữ giao diện), `App.meanOf` nghĩa bản địa, `mistake-variant.js` (FSRS cho từng lỗi, biến thể khác câu) | Phủ không đều: chỉ bộ nội dung có `explain`; chưa có thống kê "lỗi lặp lại giảm" cho người học thấy |
| D. Mục tiêu nói-viết 3–6 tháng đo hàng tháng | `placement.js` (kiểm tra đầu vào IRT), `speaking.js`, `call.js` điểm, `game.js` `rtype`/`toeicBest` | Chưa có báo cáo định kỳ so sánh tháng này vs tháng trước (nói, viết, từ chủ động); chưa nhắc "đo lại" |
| E. Không tim/năng lượng/trả phí | Xác nhận bằng grep: không có | Chưa dùng làm thông điệp: nên nói rõ trên màn Welcome (cần i18n) |

## 3. TOP 3 theo (tác động D7 ÷ công sức)

Chung cho cả ba: tuân RETENTION §3 (không đếm ngược, không phạt, luôn có "Tiếp tục"); giao diện chỉ dùng thẻ/nút Stitch "Lexkite Kit" có sẵn (card nhắc, màn chúc mừng retention, share-card); nhân vật 2D Ama/Carlos có sẵn, KHÔNG đổi logo/icon; mọi chuỗi mới thêm vào `web/js/i18n/en/*.js` + 14 ngôn ngữ còn lại theo `docs/I18N-PIPELINE.md`; chạy sau cờ mới `ret2` (cùng cơ chế `retArm`); đo bằng `ext_events` kind `ret:*` (thêm tên vào `RET_EV` trong `functions/api/hit.js`), nhóm bật `lk.rb < pct`, đối chứng `50 ≤ lk.rb < 50+pct`, so sau ≥ 14 ngày rồi mới tăng pct.

### #1 Từ đã gặp khi đọc web vào lịch ôn ("Vé ôn hôm nay")
- **Vấn đề**: người dùng add-on tra rất nhiều từ khi đọc nhưng chỉ từ bấm Lưu mới vào SRS; phần còn lại rơi mất. Duolingo không có nguồn này (không đọc web của người dùng) nên đây là lợi thế độc nhất.
- **Luồng (≤ 5 chạm)**: (1) tra từ trên web như cũ, tự ghi "đã gặp" cục bộ; (2) tối/sáng hôm sau trang chủ hiện thẻ "N từ bạn gặp hôm qua" kèm câu gốc; (3) chạm thẻ; (4) làm 3–8 câu nhớ-lại nhanh; (5) xong: từ đạt vào lịch FSRS thường, từ khó thành thẻ.
- **Dữ liệu**: danh sách gặp `game.met = { w: ts }` (≤ 200 mục, tự xóa sau 14 ngày) gộp bằng cùng kiểu `maxMerge`/hợp tập trong `sync.js` `mergeGame0` (cạnh `readDone`); không bảng D1 mới; từ qua kiểm thành thẻ qua `Cards.add` sẵn có. Câu ngữ cảnh dùng `Core.Ctx.text` (đã làm sạch PII).
- **Đo**: `ret:met_seen`, `ret:met_start`, `ret:met_done` (1 lượt/máy/ngày như `hab:*`); chỉ số chính D7 = máy có chuỗi 7 / máy `seen` so với đối chứng ≥ 14 ngày.
- **Nhắc, không phiền**: không thêm kênh; dùng loại `word`/`due` của `remind.js`, tối đa 1 thông báo/ngày, trong khung yên 22:00–08:00 thì không gửi, bỏ qua 3 lần thì lùi nhịp (`BACKOFF` sẵn có).
- **Miễn phí / nhẹ**: gói lười `met` ≤ 8 KB thô, khung app +≤ 0,3 KB (cờ); add-on chỉ ghi `storage` cục bộ, 0 request mới. Ngân sách khung 374 KB gz giữ nguyên.
- **i18n**: ~8 chuỗi × 15 ngôn ngữ (`i18n-qa`).
- **Test**: thuần Node `scripts/test/` (gộp giao hoán `game.met`, hết hạn 14 ngày, ranh giới giờ yên); không chạy trình duyệt nặng ở máy anh, CI chạy.
- **Công sức**: 4–5 ngày (add-on ghi nhận 1, web 2, đồng bộ+test 1,5). **Rủi ro**: quyền riêng tư khi ghi lịch sử đọc (chỉ từ + câu đã làm sạch, có công tắc tắt, không đồng bộ lên D1 ngoài `game`); add-on cần qua duyệt cửa hàng (`permissions.lock`: không thêm quyền mới, chỉ dùng `storage` đã có).

### #2 Vé ôn 2 phút từ thông báo và màn hình chính
- **Vấn đề**: thông báo hiện tại chỉ mở app; người bận bỏ qua vì phải qua nhiều bước. Chỉ số D7 phụ thuộc có học được trong ngày 1–7 hay không.
- **Luồng (≤ 4 chạm)**: (1) nhận nhắc `due`; (2) chạm mở thẳng `#/review?quick=1` (không qua trang chủ); (3) 5 thẻ đến hạn, ~2 phút; (4) màn kết "đã giữ chuỗi" + "Tiếp tục" (nút phụ).
- **Dữ liệu**: không có trường mới; tái dùng `stats.days` (chuỗi) và FSRS; chỉ thêm tham số route `quick` (số thẻ giới hạn 5) ở `ROUTE.due` của `remind.js`. Đồng bộ nguyên vẹn qua `mergeStats`.
- **Đo**: `ret:quick_open`, `ret:quick_done`; D7 theo nhóm như trên.
- **Nhắc**: tăng KHÔNG thêm số lượng; vẫn ≤ 1/ngày, giờ yên, chống lặp 7 ngày; từ 18:00 loại `streak` giữ nguyên logic cũ.
- **Miễn phí / nhẹ**: dùng màn ôn sẵn có, 0 KB khung app, chỉ ~1 KB trong gói review.
- **i18n**: ~3 chuỗi mới. **Test**: `scripts/test/reminders.mjs` thêm trường hợp URL `quick`; kiểm số thẻ ≤ 5 và thẻ kết thúc đúng.
- **Công sức**: 1,5–2 ngày. **Rủi ro**: người học thấy "ôn ít = làm cho có" nên không tăng mục tiêu ngày; mitigate bằng dòng gợi ý "thêm 5 thẻ" không ép. Hiệu ứng A/B có thể nhỏ nhưng chi phí thấp nhất.

### #3 Báo cáo nói-viết hàng tháng (mục tiêu 3–6 tháng)
- **Vấn đề**: người học không thấy tiến bộ nói/viết nên bỏ giữa chừng sau tuần 2–4; Duolingo chỉ cho XP/chuỗi, không đo năng lực đầu ra.
- **Luồng (≤ 5 chạm)**: (1) thẻ "Tháng này của bạn" trên trang chủ, ngày 1 hàng tháng; (2) chạm; (3) xem 3 chỉ số: số phút nói với Ama/Carlos, số câu viết có sửa, từ dùng chủ động; (4) "Đo lại 5 phút" (một cuộc gọi ngắn `call.js` + 1 bài `speaking.js`); (5) chia sẻ thẻ `share-card.js` (tùy chọn, mặc định tắt).
- **Dữ liệu**: `game.monthly = { 'YYYY-MM': { sp, wr, act, band } }` (≤ 12 mục), gộp bằng ghi nhận lớn nhất mỗi khóa như `maxMerge`; dữ liệu nguồn là `game.total.spoken`, `rtype` đã có. Không bảng D1.
- **Đo**: `ret:month_seen`, `ret:month_retest`; D7 là chỉ số an toàn, chỉ số thật là D30; đo cả hai ≥ 14 ngày/30 ngày trước khi kết luận.
- **Nhắc**: tối đa 1 thông báo/tháng loại mới `month`, trong giờ yên không gửi, tắt được trong `remTypes`.
- **Miễn phí / nhẹ**: gói lười `month` ≤ 10 KB; không gọi mạng; điểm chấm trên máy.
- **i18n**: ~12 chuỗi. **Test**: tính thuần (tháng chuyển năm, gộp giao hoán, hai máy cùng tháng).
- **Công sức**: 5–6 ngày. **Rủi ro**: điểm chấm trên máy có thể dao động (cần ghi "ước tính", dùng cùng thang như `call.js`), không hứa quá mức; không so người với người.

## 4. Không làm (và lý do)
- Tim/năng lượng/gói trả phí: trái cam kết 100 % miễn phí và RETENTION §3.
- Nhiệm vụ bạn bè: cần chính sách an toàn dưới 13 tuổi và kiểm duyệt; hoãn tới khi anh quyết (RETENTION §8).
- Cược chuỗi, đếm ngược, thông báo dồn: COMPETITOR-UPLIFT đã loại.

## 5. Thứ tự đề xuất
#2 (rẻ nhất, mở đầu để dựng cờ `ret2` và hạ tầng đo) → #1 (lợi thế riêng) → #3 (đo D30). Mỗi mục 1 PR, chạy CI, bật 10 % rồi so ≥ 14 ngày; chờ anh duyệt ảnh nếu có giao diện mới.
