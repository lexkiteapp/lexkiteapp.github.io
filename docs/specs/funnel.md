# Phễu kênh: UTM → trang đích → app → bài đầu → D1/D7+ (spec-lite, chủ 12/11)
> TL;DR: Mỗi link bài đăng mang `utm_source/medium/campaign` + `c=<mã bài>`; đo vào trang → quiz → bấm vào app → máy mới vào app → xong bài đầu → quay lại D1/D7+ theo từng nguồn/mã, trong Quản trị › Phân tích › "Kênh & mã bài". Không IP, không PII, loại bot/CI/quản trị.
> Đọc khi: sửa `functions/api/_funnel.js`, beacon `at`/`fl` trong `web/js/app.js`, `web/js/admin-channels.js`, hoặc đặt link cho bài đăng.

- Link chuẩn: `https://lexkite.com/go/<lang>/?utm_source=<tiktok|youtube|facebook|instagram|seo|…>&utm_campaign=<chiến dịch>&c=<mã bài>` (giá trị `[A-Za-z0-9._~-]{1,40}`; giá trị khác bị bỏ).
- Trang đích (`build-go.mjs`) gửi `go_view|go_start|go_done|go_cta` kèm `at` → `ext_events` `fun:<sự kiện>:<nguồn>|<chiến dịch>|<mã>` (trần 600 tổ hợp/ngày).
- App (`app.js`): đọc UTM lúc vào, nhớ `lk.at`; beacon phiên ĐẦU mang `at`; `fl:1` khi máy đó có bài/ôn đầu tiên (lần duy nhất). Máy chủ (`hit.js` → `attrStmts`): máy mới (ret=0) + UTM → `vid_attr` (lượt đầu thắng); máy cũ → đánh dấu D1 (đúng ngày kế) / D7+ (từ ngày 7). ≤ 40 lượt ghi/IP/giờ; dọn >400 ngày.
- Đọc: op `channels` (admin.js, đệm 10 phút, kỳ 7/30/90) → bảng theo nguồn/chiến dịch/mã + tóm tắt hôm qua so với hôm kia. D1/D7+ chỉ tính nhóm đủ tuổi.
- Thẻ chia sẻ (`web/js/share-card.js`, tải lười): QR + chữ chia sẻ trỏ `/go/<lang>/`; QR `?utm_source=qr&utm_campaign=<streak|result|goal|day>` (≤ 62 byte – giới hạn `lib/qr.js`), liên kết `utm_source=share&utm_medium=link&utm_campaign=<loại>[&c=<mã giới thiệu>]`. Test `share-link`. Thẻ đấu (duel) chưa có tính năng → chưa có thẻ.
- Còn lại: tóm tắt hằng ngày đẩy sang kênh báo (hiện hiển thị trong Quản trị). `/api/go/*` (bio, clip không có trang video) đã trỏ `/go/<lang>/` (03/12).

## W1-1 – Phễu theo nguồn cho mọi máy mới (06/12)
- Beacon phiên (`app.js` `ax`): `ld` = ngày địa phương (`Core.todayKey`) chỉ ở phiên đầu mỗi ngày (`lk.ld`) + `at` nếu có; cờ 1 lần/máy: `fl` câu được chấm đầu (**nghĩa cũ**: có ôn/XP đầu – `refCount` thưởng giới thiệu dùng) · `l1` xong bài 1 (`lk.fw` là ngày – `remind.js` firstWin; `OFF` chỉ là demo/sandbox/webdriver) · `sh` chia sẻ đầu (`lk.shr` – `share-card.js` gửi/tải/mời). Khung app không tăng.
- `attrStmts`: máy mới không UTM nhưng có `ld` → `vid_attr` dòng `org = 1`, nguồn = `orgSrc(referrer)`: `direct` · `store` (app native) · `site` · tên miền. Một thiết bị = một dòng (PK vid, `INSERT OR IGNORE`); cờ chỉ ghi lần đầu; `l1` kéo theo `fl`.
- **Ngân sách ghi**: điều kiện D1/D7+/cờ nằm trong `WHERE` → chỉ ghi khi đổi. Cả vòng đời ≤ 6 lượt ghi/máy (1 INSERT + d1 + d7 + fl + l1 + sh); máy lỡ D1 không bị ghi lại mỗi phiên. 10k máy mới/ngày ≈ ≤ 30k dòng ghi/ngày trường hợp xấu nhất (thường ~2–3/máy).
- D1/D7+ theo **ngày địa phương** (`ld`, nhận khi lệch ngày VN ≤ 1): máy UTC−5 qua nửa đêm giờ VN không bị tính D1 nhầm. Bản cũ (không `ld`) → ngày VN như trước.
- Bảng kênh (`channelData`, `refCount`) chỉ đọc `org IS NULL` – số kênh và thưởng giới thiệu không đổi.
- Lưu giữ: dòng `org` xoá sau 120 ngày (phễu theo nguồn cần 8 ngày; bảng kênh tối đa 90); dòng UTM giữ 400 ngày như cũ. ~150 B/dòng → 10k máy/ngày ≈ 180 MB ổn định.
- `funnel-digest` (08:05 VN): bảng theo nguồn – máy mới hôm qua → câu đầu → xong bài 1 → D1 (nhóm hôm kia) → D7+ (≥ ngày 7, nhóm 8 ngày trước) → chia sẻ; top 8 nguồn + other; trừ máy tự động. Endpoint gọi `guardBackground` (D1 ≥ 50 % → 429, CI bỏ lượt). Test: `scripts/test/funnel-source.mjs` (trùng thiết bị, múi giờ, chỉ ghi khi đổi, top-N, chỉ mục).
- Giới hạn: chỉ máy trong mẫu beacon (`hit_rate`); nhóm hôm kia có thể chưa đủ D1 với máy múi giờ Mỹ lúc 08:05 VN.

## D0 – Đo theo nhóm cờ (06/12, docs/plans/beat-duolingo-plan.md D0)
- Máy khách `web/js/d0.js` (gói lười `d0`, nạp cùng `sync`; khung app không tăng): chỉ máy trong mẫu `hit_rate`; bọc `App.reward` (mọi câu/bài được chấm). Beacon `t:'d0'`: `r` máy mới (1 lần, ngày nhóm = ngày địa phương đầu tiên) · `a` câu được chấm đầu tiên của ngày · `s` cuối phiên với số giây học. Máy có ngày học trước D0 → nhóm `old` (chỉ phút/phiên). Không vid, không nội dung trả lời.
- Máy chủ (`_funnel.js d0Rows`, gọi từ `hit.js`): số đếm gộp `ext_events` `d0:<r0|a0|a1|a7|u|s|m>:<all|p:|l:|w:|f:>`; r0/a*n* ghi ở **ngày nhóm**, u/s/m ở ngày học. ≤ 16 dòng/beacon, 40 beacon/giờ/IP.
- Công thức (`_retention.js d0Shape`): D*n* = Σ a*n* ÷ Σ r0 trên ngày nhóm đã đủ *n* ngày tuổi (28 ngày nhóm). Phút/ngày = Σ giây học (khoảng giữa hai câu > 90 s bị bỏ) ÷ Σ máy·ngày học (7 ngày, trung bình). Phiên/ngày = Σ phiên có trả lời ÷ Σ máy·ngày học.
- `funnel-digest`: bảng D0 theo tuần nhóm · nền tảng · ngôn ngữ (top 6) · cờ bật/đối chứng (`App.retArm`, `App.ux1Arm`; cờ mới = thêm 1 dòng trong `d0.js flags`). Test `scripts/test/d0.mjs` (múi giờ −12…+14, nhóm chưa đủ tuổi, nghỉ > 90 s, mẫu, không vid).
- Lệch brief: đơn vị là **máy** (đa số người học không đăng nhập), đo theo tài khoản cần M6; phút/ngày là trung bình (trung vị cần tổng theo ngày từng máy – để sau).
