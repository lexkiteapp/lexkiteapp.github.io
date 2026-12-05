# FREE-AT-SCALE – giữ chi phí $0 khi lên 10k / 60k / 300k / 1M người dùng

> TL;DR: Với kiến trúc hiện tại, gói Free vỡ ở khoảng 10–13k người dùng: nút thắt là lượt Functions/Worker và dòng ghi D1. R2 thì đã đầy ngay bây giờ, do nội dung chứ không do người dùng. Sau 5 việc giảm tải ở §4, gói Free chịu được khoảng 150k người dùng. 300k chỉ $0 được khi có thêm lấy mẫu số liệu. 1M không thể $0 nếu mỗi người dùng hoạt động còn gọi máy chủ mỗi ngày. Phương án dự phòng là Workers Paid, khoảng $8/tháng ở 1M sau giảm tải (hiện tại sẽ là khoảng $210).
> Đọc khi: lập kế hoạch tăng trưởng, thêm endpoint/Worker/việc nền, hoặc có issue `free-tier`. Theo dõi hằng ngày: [FREE-TIER.md](FREE-TIER.md). Chi phí D1 theo người dùng (đo Miniflare): [CAPACITY.md](CAPACITY.md) §0, §4.

## 1. Hạn mức chính thức (kiểm 05/12/2026)

| Dịch vụ | Free | Paid (đã gồm trong $5/tháng) · giá vượt | Nguồn |
|---|---|---|---|
| Workers + Pages Functions (chung một trần, "Pages Functions are billed as Workers") | 100.000 lượt/ngày · CPU 10 ms/lượt | 10 tr lượt/tháng, +$0,30/tr · 30 tr CPU-ms, +$0,02/tr | [pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Tệp tĩnh (Pages / Workers Static Assets) | **miễn phí, không giới hạn lượt**; 20.000 tệp/bản, 25 MiB/tệp | 100.000 tệp/bản Worker. Lưu ý: bật *Workers Caching* thì lượt trúng cache cũng bị tính | như trên · [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Pages build | 500/tháng, mỗi lần 1 build | – | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| D1 | 5 tr dòng đọc/ngày · 100k dòng ghi/ngày · 500 MB/DB · 5 GB tổng · 10 DB | 25 tỉ đọc, 50 tr ghi/tháng · +$0,001/tr đọc, +$1/tr ghi · 10 GB/DB (cứng) · +$0,75/GB-tháng sau 5 GB | [pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [limits](https://developers.cloudflare.com/d1/platform/limits/) |
| KV (chưa dùng) | 100k đọc · 1k ghi/ngày · 1 GB | 10 tr đọc (+$0,50/tr) · 1 tr ghi (+$5/tr) | [pricing](https://developers.cloudflare.com/kv/platform/pricing/) |
| R2 | 10 GB-tháng · Class A 1 tr · Class B 10 tr/tháng · **egress miễn phí** | +$0,015/GB-tháng · +$4,50/tr A · +$0,36/tr B | [pricing](https://developers.cloudflare.com/r2/pricing/) |
| GitHub Actions | repo **công khai**: phút chạy miễn phí. Chạy song song 20 job (Free) / 40 (Pro); job ≤ 6 giờ | repo riêng tư: trừ vào $12 (Free) / $18 (Pro) mỗi tháng, ≈ 2.000 / 3.000 phút Linux | [billing](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions) · [limits](https://docs.github.com/en/actions/reference/limits) |
| GitHub repo / Pages | repo nên < 1 GB (rất nên < 5 GB), tệp ≤ 100 MiB · Pages: site ≤ 1 GB, băng thông mềm 100 GB/tháng | – | [large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) · [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) |

**Điều khoản CDN** ([Service-Specific Terms](https://www.cloudflare.com/service-specific-terms-application-services/), bản 28/09/2026):
- Muốn phát video và tệp lớn qua CDN thì phải dùng dịch vụ trả phí chuyên dụng (Developer Platform, Images, Stream). Nếu không, Cloudflare có thể giới hạn khi ảnh, âm thanh hay tệp lớn chiếm tỉ lệ "disproportionate".
- Hệ quả cho mình:
  - Media và âm thanh chỉ đi qua R2/Workers (thuộc Developer Platform).
  - Không phát media lớn bằng cách cho CDN cache từ một gốc bên ngoài (GitHub) với khối lượng lớn.
  - Video giữ ở YouTube/nền tảng.
  - Trang điều khoản không nêu đích danh R2. Khi lên quy mô lớn, nếu cần chắc chắn thì chủ hỏi Cloudflare.

## 2. Hiện trạng (05/12/2026)
- **Gói và tải tổng:**
  - Tài khoản đang ở **Workers Paid** ($5/tháng), tức là hiện chưa $0.
  - Khoảng 398k lượt/kỳ (≈ 13k/ngày) với khoảng 270 tài khoản. Phần lớn là tải nền: crawler, việc nền, CI gọi prod. #3193 đang cắt phần CI.
  - Mẫu trong ngày 05/12 (free-tier-guard): Pages Functions 57 %, Worker `lexkite-audio` 22 %, `lexkite-media` 20 %. Hai Worker media chiếm khoảng 42 % vì R2 đang đóng băng, nên cutover lùi về Worker kéo từ GitHub.
- **R2:**
  - **9,98 / 10 GB**, gồm words 4,67 · audio 2,42 · media 1,9 · print 0,6 · report-shots 0,49.
  - Ghi đã bị đóng băng (issue #3076). Mức này tăng theo **nội dung**, không theo người dùng.
  - Class A 48 % · Class B 3 % trong tháng.
- **Chi phí trên mỗi người dùng hoạt động/ngày (DAU)** theo [CAPACITY.md](CAPACITY.md) §0:
  - ≈ 41 lượt, gồm 29 Functions và 12 Worker âm thanh.
  - 41 dòng ghi · 147 dòng đọc D1.
  - ≈ 23 KB dữ liệu D1 cho mỗi người đã đăng ký.

## 3. Lộ trình theo mốc
Giả định: DAU = 15 % tổng người dùng; tải nền 13k lượt/ngày (sau #3193 khoảng 5k). Số trong bảng tính theo kiến trúc **hiện tại**; ô in đậm là vượt trần Free.

| Mốc người dùng (DAU) | Lượt Functions+Worker/ngày | D1 ghi/ngày | D1 đọc/ngày | D1 dung lượng | R2 Class B/tháng¹ | Nếu Paid (hiện tại) |
|---|---:|---:|---:|---:|---:|---:|
| 10k (1,5k) | 75k (75 %) | 62k (62 %) | 0,2 tr (4 %) | 0,23 GB (46 %/DB) | 27k | $5 |
| 60k (9k) | **382k (382 %)** | **369k** | 1,3 tr (26 %) | **1,4 GB** (> 500 MB/DB) | 0,16 tr | ≈ $6 |
| 300k (45k) | **1,9 tr** | **1,85 tr** | **6,6 tr** | **6,9 GB** (> 5 GB tổng) | 0,8 tr | ≈ $25 |
| 1M (150k) | **6,2 tr** | **6,2 tr** | **22 tr** | **23 GB** | 2,7 tr | ≈ $210 |

¹ Âm thanh có tên theo mã băm và `immutable` nên lượt trúng cache biên không tính; giả định trượt 5 %. Băng thông Cloudflare miễn phí ở mọi mốc. Số tệp Pages, phút CI và build không tăng theo người dùng, xem §5.

**Thứ tự vỡ trần (kiến trúc hiện tại):**
1. R2 dung lượng: đã vỡ.
2. Lượt Functions+Worker: khoảng 2k DAU, tức khoảng 13k người dùng.
3. D1 ghi: khoảng 2,4k DAU.
4. D1 500 MB/DB: khoảng 22k người đăng ký.
5. D1 đọc: khoảng 34k DAU.
6. D1 5 GB tổng: khoảng 217k người đăng ký.

## 4. Việc giảm tải (theo tác động, không cắt tính năng)
| # | Việc | Giảm | Rủi ro | Trạng thái |
|---|---|---|---|---|
| 1 | **Gộp beacon** `/api/hit` (CTA, phễu, nguồn giọng, phiên): xếp hàng trong máy, gửi 1 lần khi ẩn trang (`sendBeacon`) | Functions/DAU: phần hit, 33 chỗ gọi | thấp | làm sau PR này |
| 2 | **Tĩnh hoá** `/api/config`, `/api/notices`: dựng JSON tĩnh lúc build (tĩnh = 0 lượt) + SW cache | 2–3 lượt/phiên | thấp | kế tiếp |
| 3 | **Âm thanh/media không qua Worker**: R2 custom domain + Cache Rule `immutable` (`scripts/cdn/cutover.mjs` đã có); hoặc Worker *Fail open* | ≈ 12/DAU (≈ 42 % lượt hôm nay) | trung bình, cần R2 có chỗ | chờ #3076 (phiên conflicts) |
| 4 | **R2 dung lượng**: nén br trước khi đẩy trang `words` (nếu chưa); chuyển bản có thể dựng lại (`print`, `report-shots` cũ) sang kho lưu GitHub (release asset). **Không xoá** | 1–2 GB | thấp | sau #3076 |
| 5 | **Đồng bộ gộp**: một gói/ngày + đẩy khi có đổi (debounce), xử lý trên máy (offline-first, [CAPACITY.md](CAPACITY.md) §2F) | ghi 41 → ≈ 4/DAU | trung bình | spec trước |
| 6 | **Chia mảnh D1** theo hash người dùng khi DB > 400 MB (Free cho 10 DB × 500 MB) | trần dung lượng ×10 | trung bình | khi > 400 MB |
| 7 | Bot/crawler: `_routes.json` chỉ gồm đường cần Function; trang từ điển ra Workers Static Assets (tầng 1 đã làm, FREE-TIER §3) | tải nền | thấp | rà định kỳ |

**Sau #1–#6** (mục tiêu ≈ 4 lượt + 4 ghi/DAU; D1 chỉ chứa người đăng nhập ≈ 30 %, gói nén ≈ 10 KB):

| Mốc | Lượt/ngày | Ghi/ngày | D1 | $0? |
|---|---:|---:|---:|---|
| 10k | 11k | 6k | 30 MB | ✅ |
| 60k | 41k | 36k | 0,2 GB | ✅ |
| 300k | **185k** | **180k** | 0,9 GB (2 mảnh) | ❌ trừ khi lấy mẫu số liệu (≈ 2 lượt/DAU → 95k) và đồng bộ chậm hơn. Cần chủ duyệt vì đổi hành vi |
| 1M | **605k** | **600k** | 3 GB (7 mảnh) | ❌ không thể $0: 150k DAU × 1 lượt vẫn > 100k/ngày. Paid ≈ **$8/tháng** (18 tr lượt) |

## 5. Phần không tăng theo người dùng
- **Pages build:** chế độ `direct` (Direct Upload, [FREE-TIER.md](FREE-TIER.md) §7) cho 0 build tính trần.
- **Số tệp Pages:** 20k/bản. Trang tự sinh mới đi Worker + R2; build chặn ở 19,5k.
- **Phút CI:** repo công khai nên miễn phí. 40 job song song cần GitHub Pro ($4/tháng), gói Free là 20. Nội dung chuyển sang repo riêng tư thì trừ vào khoảng 3.000 phút/tháng, nên giữ CI nặng ở repo công khai.
- **Repo/kho media GitHub:** chia kho (`infra/media-repos.json`), mỗi kho ≤ 1 GB.
- **KV:** không dùng, vì Free chỉ cho 1k ghi/ngày.

## 6. Nói thật và phương án dự phòng
- **Bây giờ:** đang $5/tháng. Quay lại Free được khi lượt < 60k/ngày ổn định 14 ngày (sau #3193 + #1–#3) và R2 < 8 GB. Chủ là người quyết hạ gói.
- **R2 > 10 GB:** nội dung (20k từ, âm thanh câu) sẽ vượt trước người dùng. Khoảng $0 thật là dời bản dựng lại được ra GitHub (#4). Nếu không thì 20 GB chỉ tốn khoảng **$0,15/tháng**: rẻ hơn mọi cách lách và đúng điều khoản.
- **Không làm:**
  - Nhân tài khoản để cộng hạn mức. Đây là rủi ro điều khoản; tài khoản 2 hiện chỉ dùng cho việc nội bộ.
  - Phát media lớn qua CDN từ gốc ngoài.
  - Tự nâng gói, nới guard, xoá dữ liệu.
- **Dự phòng khi vượt:**
  - Shed tự bật ([FREE-TIER.md](FREE-TIER.md) §3): phục vụ bản cache, người dùng không bị chặn.
  - Hàng đợi offline trên máy giữ tiến độ, đồng bộ lại sau.
  - Sau đó chủ bật Paid; theo bảng §4 thì đó là vài USD/tháng.
