# ADSENSE-READY – Danh sách sẵn sàng duyệt AdSense / AdMob

> TL;DR: Kiểm như người duyệt Google (Googlebot, không JS, 12/11): site đã có nội dung tĩnh đầy đủ, About/Privacy/Terms/Contact, ads.txt đúng, CMP của Google đã nối trong mã, không PDF bản quyền trong nguồn deploy. Đã sửa 3 lỗi còn lại; chủ làm 3 cú bấm ở cuối. Máy gác: `scripts/test/adsense-hygiene.mjs`.

## 1. Bằng chứng (tải bằng Googlebot UA, không chạy JS)

| Hạng mục | Kết quả 12/11 | Việc đã làm |
|---|---|---|
| Nội dung dựng sẵn (không JS) | `/en/` 200 · `/en/blog/` 200 (12+ bài EN, ~25/ngôn ngữ ×15) · bài mẫu 2 400+ từ, có tác giả, JSON-LD BlogPosting/Organization · `/en/dictionary/<từ>/` ≈ 530 từ · `/en/words/<từ>/` ≈ 280 từ · mẫu 140 URL từ mọi sitemap: tất cả 200, trang hiển thị > 250 từ trừ trang chính sách (130–200 từ, chủ đích) | Giữ nguyên, không cắt |
| Nhãn lạc ngôn ngữ | `/en/words/launch` hiện chip chủ đề tiếng Việt ("Khám phá vũ trụ") lẫn trong trang EN – tín hiệu "dịch máy/trang kém chất lượng" | `scripts/lib/seo-words.mjs`: chip chủ đề chỉ ở trang `vi` (tên chủ đề chưa có bản dịch) |
| Bản quyền | 2 PDF giáo trình ngữ pháp chỉ nằm ở thư mục gốc **máy cục bộ**, `.gitignore` chặn `*.pdf`, `git ls-files` không có PDF/EPUB nào, `web/` (nguồn `dist/`) không có → không bao giờ được deploy hay liên kết | Thêm máy gác: test đỏ nếu git hoặc `web/` có PDF/sách. Lịch sử git không đụng |
| Trang bắt buộc | `/en/about/` (200, có mục Liên hệ: LLC, địa chỉ, support@) · `/en/privacy/` (AdSense, partner-sites, adssettings, CMP) · `/en/terms/` · chính sách biên tập, đính chính, nguồn · menu + chân trang trên mọi trang tĩnh. `/contact` và `/about` từng **404** | `web/_redirects`: `/about`, `/contact` → `/en/about/` (302) |
| ads.txt | `https://lexkite.com/ads.txt` = 1 dòng `google.com, pub-…, DIRECT, f08c47fec0942fa0` (đúng); `app-ads.txt` cùng dạng | Test kiểm dạng IAB |
| Quảng cáo không đặt bừa | Mặc định `enabled:false` → 0 byte quảng cáo; luật `policy.js`: không trong `/app/`, quiz/học, admin, lỗi 404 (noindex), trang trống; ô cách nút ≥ 2,5rem (docs/ADS.md §1c) | – |
| CMP | Mã đã chờ `__tcfapi` (TCF v2.2) trước mọi yêu cầu quảng cáo; từ chối → 0 yêu cầu; DNT/GPC → không cá nhân hóa | **Chủ bật thông điệp trong AdSense (miễn phí), xem §3** |
| Nội dung AI/quy mô | Blog có tác giả (Đội biên tập), trang chính sách biên tập/nguồn/đính chính, bài mới ≥ 1 200 từ; robots chặn bot huấn luyện AI | Theo dõi: bài yếu đã `noindex` bởi bộ dựng blog |

## 2. Rủi ro còn lại (nói thật)
- **30/11 (AdSense từ chối lại 25/11, email chung "content quality") – đã làm:** đo bằng Googlebot UA, không JS: `/<lang>/words/<từ>` ngoài en/vi 216–440 chữ hiển thị, ~1.300 URL/ngôn ngữ trong sitemap (de 1.348, en 1.617), phần lớn chỉ nghĩa dịch + dữ liệu chung. Sửa gốc (`scripts/lib/seo-words.mjs`, `scripts/lib/word-depth.mjs`): (1) ngoài en/vi chỉ index trang CÓ ghi chú dùng từ + ví dụ riêng của ngôn ngữ đó (`content/dict/enrich/<lang>*.json`): còn 264–576 trang/ngôn ngữ (trước ~1.300), phần còn lại `noindex,follow` + rời sitemap/hreflang, vẫn mở được cho người dùng; (2) `DEPTH_MIN.words` 100 → 150 chữ nội dung riêng (không tính khung/menu/CTA/WordNet/FAQ), en 759, vi 1.141 trang đạt, ngoài en/vi 340–540/ngôn ngữ; (3) trang dict (`/en/dictionary`) vẫn chỉ mở 30 en/50 vi (stage S1). Kiểm 30/11 (Googlebot UA, không JS): `/en/` 893 chữ · `/en/blog/` bài mẫu 1.928–2.078 chữ · trang chính sách `/en/about/{editorial-policy,sources,editorial-team}` 139–260 chữ (chủ đích, trang chính sách) · chip chủ đề lạc ngôn ngữ đã chặn từ 12/11. Mở rộng index trở lại = thêm ghi chú riêng cho ngôn ngữ (docs/SEO-DICT-PAGES.md §11), không hạ ngưỡng.
- Lưu lượng chưa lớn; AdSense duyệt theo nội dung, không theo lượng truy cập.
- Gốc `/` chuyển 302 theo nước/ngôn ngữ (người duyệt Mỹ thấy `/en/`).

## 3. Chủ làm đúng 3 cú bấm (sau khi PR này lên live)
1. AdSense › **Privacy & messaging** › tạo thông điệp **GDPR** (EEA/UK/CH) + **luật bang Mỹ**, bấm **Publish** (CMP miễn phí do Google chứng nhận).
2. AdSense › trạng thái tài khoản: tick **"I confirm that I have fixed the issues"** → **Resubmit** (site: `lexkite.com`).
3. Sau khi AdSense duyệt: AdMob › **Apps › Add app** (đã công bố) dán link store → gửi lại duyệt; `app-ads.txt` đã sẵn ở gốc.
