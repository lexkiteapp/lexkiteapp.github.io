# Spec: tầng index cho sitemap (S1, top1-master-plan)

> TL;DR: Google đang không muốn bò site, nên sitemap chỉ đưa ra một tập nhỏ rõ là tốt. Tầng A gồm ≤ 1.500 URL: 900 trang ưu tiên và 600 trang từ dày nhất. Tầng B, C là phần còn lại; các trang này **vẫn sống, vẫn link được, không đổi URL, không thêm noindex**, chỉ chưa có trong sitemap index. Mở tầng kế khi tầng trước được index ≥ 60 %. Sau 28 ngày mà số trang index của tầng A không tăng thì mở lại toàn bộ. Chủ đã duyệt 06/12 (điều phối giao).

## Vì sao (số đo)
- URL Inspection 03/12 (`reports/seo/index-2026-12-03.json`), mẫu 344/13.362 URL:
  - 0 trang được index;
  - 226 trang Google chưa biết;
  - 108 trang đã bò nhưng không index;
  - 0 trang lệch canonical.
- 111 URL đã từng được bò: 101 URL bò tuần 19/10 rồi không quay lại.
- Search Console 06/12: crawl ≈ 0 từ đầu tháng 11; phản hồi 177 ms; không có lỗi; không có manual action.
- Kết luận: không có lỗi kỹ thuật. Google không muốn bò cho domain mới có 13k trang dựng hàng loạt. Đây là **sắp thứ tự**, không cắt trang nào.

## Cách làm
- **Nơi xếp tầng:** `scripts/build-sitemap-index.mjs` (chạy cuối build). Sitemap theo họ trang (`sitemap-words-en.xml`, `sitemap-blog-vi.xml`…) vẫn sinh đủ cho test và IndexNow, nhưng index chỉ liệt kê `sitemap-tier-a|b|c.xml` của các tầng đang mở.
- **Thứ tự trang không phải trang từ** (`content/seo/tiers.json` › `order`, regex trên `<họ sitemap><đường dẫn>`):
  1. Trang có hiển thị trong báo cáo GSC mới nhất.
  2. Trang chủ 15 ngôn ngữ.
  3. `/go/<lang>/`.
  4. Mục lục words/blog/conversations.
  5. Công cụ.
  6. Authority.
  7. Ngữ pháp, phát âm, IELTS writing, irregular verbs.
  8. Blog en/vi.
  9. Blog các ngôn ngữ khác.
  10. Trang còn lại.
  11. Bài giao tiếp.
- Trong cùng một lớp, các ngôn ngữ xen kẽ nhau để cả 15 ngôn ngữ đều có mặt.
- **Trang từ:** xếp theo `measure().words` của `scripts/lib/word-depth.mjs` (cùng thước đo với cổng độ dày), đọc từ `dist/` hoặc `dist-words/` (`WORDS_DIR`, các ngôn ngữ ở R2). Bằng độ dày thì xen kẽ ngôn ngữ. Trên 5 % trang từ không đo được → build đỏ, không để tầng A thành bảng chữ cái.
- **Chia tầng:** A = `cap − words` trang + `words` trang từ. B = `cap` URL kế tiếp. C = phần còn lại.
- **Tệp xuất:** `dist/data/seo-tiers.json` ghi đường dẫn của từng tầng theo họ sitemap.
- **Đo:** `scripts/seo/index-coverage.mjs` đọc `/data/seo-tiers.json`.
  - Nhóm theo họ trang trên **mọi** tầng, nên số ước tính không tụt giả khi sitemap thu nhỏ.
  - Thêm 150 lượt kiểm cho tầng mới mở nhất (A, rồi B khi đã mở B), đánh dấu `extra` và không tính vào tỉ lệ nhóm. Nhờ đó tầng mới có đủ ≥ 30 mẫu để quyết mở tầng kế.
  - Ghi `reports/seo/index-status.json` gồm `{date, open, tiers: {A: {urls, sampled, indexed, rate, est}…}, base}`. `base` là số index ước tính của tầng A ở lần đo đầu từ ngày `since`.
- **Mở tầng** (`tierOpen`, mỗi lần build):
  - Mở thêm tầng B khi tầng A có ≥ `minSample` (30) mẫu và tỉ lệ ≥ `minRate` (0,6). Tầng C theo cùng điều kiện với tầng B.
  - **Chốt một chiều:** không bao giờ thấp hơn `open` của lần đo trước (`index-status.json`), nên index không nhấp nháy theo nhiễu mẫu. `open` trong `tiers.json` là mức sàn.
- **Mở lại toàn bộ:** khi ngày build ≥ `base.date` + 28 ngày (tính từ lần đo đầu sau `since`) và `tiers.A.est ≤ base.A`. Mở hết (tầng 3) thì index liệt kê lại sitemap họ trang (mỗi tệp ≤ 50.000 URL), không dồn tầng C vào một tệp. Chỉ A, B có tệp tầng.
- **Cổng không bị thu hẹp:** `seo-sitemap.mjs` thấy tệp tầng thì kiểm mọi sitemap họ trang (đủ A+B+C). `live-audit.mjs` thêm các họ trang theo `/data/seo-tiers.json`.

## Rủi ro
- **Sitemap họ trang cũ:** Google có thể còn nhớ các sitemap này qua index cũ. Chúng vẫn hợp lệ (URL sống, không noindex) nên không gây lỗi; Google sẽ dần bỏ khi index không liệt kê nữa.
- **Phát hiện trang B/C:** trang B/C vẫn được phát hiện qua link nội bộ và IndexNow (Bing). Tầng chỉ đổi tín hiệu ưu tiên.
- **Nếu 28 ngày không tăng:** tự mở lại toàn bộ, tức là quay về như trước S1.

## Cổng
- `scripts/test/seo-tiers.mjs` chạy trên dist giả, kiểm:
  - tầng A đúng cap, có trang ưu tiên và trang từ dày nhất;
  - index chỉ liệt kê tầng mở;
  - sitemap họ trang vẫn đủ;
  - mở tầng ở ngưỡng 60 %, chốt một chiều, mở lại sau 28 ngày bằng sitemap họ trang;
  - seo-sitemap kiểm đủ A+B+C; build đỏ khi không đo được độ dày trang từ.
- `scripts/test/index-coverage.mjs`: tierMaps, tierSummary, indexStatus.
- seo-pages, seo-sitemap (đi theo index → kiểm URL của tầng), sitemap-lastmod, sitemap-indexnow giữ nguyên.

## Xong khi
- Sitemap live chỉ liệt kê `sitemap-tier-a.xml` (1.500 URL).
- Lượt `seo-gsc` kế tiếp ghi `reports/seo/index-status.json` có tỉ lệ index theo tầng.
