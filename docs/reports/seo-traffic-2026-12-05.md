# Vì sao chưa có người từ Google – chẩn đoán 05/12/2026

> TL;DR: Tên miền 7 tuần tuổi, gần như chưa có uy tín, Google đã dừng quay lại kho ~20k trang khuôn. Kỹ thuật không chặn gì. 1 triệu người/ngày trong 1 tháng là không khả thi; mốc thực tế ở §3.
> Đọc khi: chọn việc SEO trong tháng 12 hoặc báo tiến độ cho chủ. Mục tiêu và đòn bẩy gốc: docs/SEO-GROWTH-PLAN.md.

## 1. Số thật
| Chỉ số | Giá trị | Nguồn |
|---|---|---|
| Khách từ tìm kiếm vào trang tĩnh | ~10/ngày (Google ~5) | reports/seo/gsc-2026-12-03.md (D1) |
| Google 28 ngày | 82 bấm, 220 hiển thị, hạng TB 4,9 (kỳ trước 46 / 10.768 / 34,1) | cùng báo cáo |
| Index (URL Inspection, mẫu 344/13.362) | 0 trong mẫu · 226 Google chưa biết · 108 đã thu thập nhưng không index · 7 mới phát hiện · 3 noindex | reports/seo/index-2026-12-03.md |
| Tên miền | đăng ký 15/10/2026 | RDAP Verisign, đo 05/12 |
| Backlink tự đặt | 10 live, 4 chờ, 2 nháp, 2 bị gỡ | content/pr/placements.json |
| Mở app từ link kênh | 3–7/ngày, 0 xong bài đầu; `/go` 0 lượt xem | issue #1462 |
| Trang chủ tiếng Anh | Lighthouse 98, LCP 2,0 s | reports/lighthouse.json (02/12) |

"0 index trong mẫu" không có nghĩa cả site mất index: một số trang vẫn có hiển thị. Nó nghĩa là tỉ lệ index rất thấp.

## 2. Nguyên nhân, xếp theo tác động
1. **Tên miền quá mới, chưa có uy tín.** 7 tuần tuổi; tìm `"lexkite.com"` ngày 05/12 không thấy trang ngoài nào nhắc tới. Đây là nút thắt lớn nhất và không sửa được bằng code.
2. **Google đã đánh giá lô ~20k trang khuôn rồi ngừng quay lại (giả định mạnh, không có xác nhận từ Google).** 108/111 trang đã thu thập có lần cuối > 21 ngày; 101 trong tuần 19/10. Tải đều thành công.
3. **Ít tín hiệu bên ngoài.** Backlink chủ yếu là bài tự đăng và bộ dữ liệu. Video/social chưa đưa người về (`/go` 0 lượt).
4. **Tiếng Anh đấu với từ điển lớn** (đo 22/11: EN hạng TB 57). Cơ hội nằm ở truy vấn tiếng mẹ đẻ và luyện thi.
5. **Liên kết nội bộ hổng:** hộp từ trong blog en/vi trỏ sang `/vi/tu-dien/`, `/en/dictionary/` (phần lớn noindex), không trỏ `/words/`. Sửa ở PR #3197 (đếm cục bộ: en 467, vi 288 liên kết).
6. **AdSense** từng từ chối "chất lượng nội dung" (25/11): thêm trang mỏng sẽ làm xấu cả doanh thu lẫn SEO.

### Đã kiểm, KHÔNG phải nguyên nhân (đo live 05/12)
- robots.txt cho phép bot tìm kiếm; trang mẫu trả 200, canonical tự trỏ, có hreflang.
- Chế độ `shed` (#3076): hôm nay Worker ở `normal`; shed chỉ noindex trang thí điểm.
- Bản sao: `lexkiteapp.github.io` trang con trả 404, gốc canonical về lexkite.com; `lexkite.pages.dev` 301.
- Trùng lặp chữ: 8 trang từ mỗi nhóm en/de, phần cụm 4 từ trùng 13–18 % (mẫu nhỏ). Trang 330–430 chữ: không trống, nhưng khuôn giống nhau.
- `noindex` ở trang mỏng là cổng chủ ý (≥ 5 khối, ≥ 150 chữ riêng). Không hạ.
- Chưa xem được: Thống kê thu thập dữ liệu, Thao tác thủ công, báo cáo Liên kết trong giao diện Search Console (xem §6).

## 3. 1 triệu người/ngày trong 1 tháng?
**Không.** Hiện ~10 người/ngày từ tìm kiếm; cần gấp khoảng 100.000 lần. Không có cách $0, đúng chính sách nào làm được; mua traffic, link hay sinh trang hàng loạt sẽ mất index và AdSense.

Mốc ước lượng (phán đoán, không phải cam kết; điều kiện: làm đủ §4 và việc chủ ở §6):
| Mốc | Người từ tìm kiếm/ngày | Dấu hiệu phải thấy |
|---|---|---|
| 30 ngày (04/01) | 15–50 | Google thu thập lại; index mẫu ≥ 3 % |
| 90 ngày (05/03) | 50–500 | index ≥ 15 %; ≥ 15 nơi trỏ link thật |
| 180 ngày (03/06) | 300–3.000 | cụm bài tiếng mẹ đẻ lên trang 1 |

Tăng nhanh hơn chỉ có thể đến từ video lan truyền (docs/GROWTH-1M.md §0: 30 ngày tốt 15k–50k người mới cộng dồn).

## 4. Việc kỹ thuật và nội dung
- [x] #3197 liên kết blog en/vi → `/words/`.
- [ ] Viết theo lô nhỏ (chấm độc lập ≥ 90), một bài một truy vấn đuôi dài tiếng mẹ đẻ (vi, th, ar, id) và cụm IELTS/TOEIC; mỗi bài liên kết tới các trang `/words/` đang index được.
- [ ] Làm giàu đúng những từ có cầu (hàng đợi `scripts/dict/enrich-queue.mjs`), không mở thêm trang mới cho tới khi index mẫu ≥ 3 %.
- [ ] Hub `/en/words/` 8.279 liên kết, ~1 MB (gzip ~200 KB): cân nhắc tách theo chữ cái, đo trước.

## 5. Đo lại
Mỗi thứ Hai: `seo-gsc.yml` → bảng §3. Hai tuần liền không có lần thu thập mới thì xem lại giả định §2.2.

## 6. Chờ owner
1. Search Console → Cài đặt → Thống kê thu thập dữ liệu: ghi số yêu cầu/ngày từ 20/10, trạng thái máy chủ.
2. Bảo mật & Thao tác thủ công: xác nhận không có vấn đề.
3. Sơ đồ trang web → gửi lại `sitemap.xml`.
4. Kiểm tra URL → Yêu cầu lập chỉ mục ~10 URL/ngày: `/en/`, `/vi/`, `/en/irregular-verbs/`, rồi bài blog có hiển thị.
5. Báo cáo Liên kết: chụp danh sách trang trỏ tới.
6. Đăng hồ sơ ở nơi cần tài khoản (docs/BACKLINKS.md §1, docs/PR-PLATFORMS.md): MERLOT, Tes, ISLCollective, All Language Resources, Product Hunt, AlternativeTo. Không mua, không đổi link.
