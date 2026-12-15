# Spec: trang /en/words noindex dựng từ shard ở trình duyệt – đưa dist xuống < 14.000 file (15/12/2026)

> TL;DR: `dist` đã 18.066 file (cổng 18.000 đỏ → journey-e2e, Learn E2E, #4282 chặn; Pages cứng 20.000). `en/words` = 8.220 file (~45 %), trong đó ≥ 2.940 trang noindex (đo `idxW.en` 5.279/8.219 trước lọc độ dày; thực tế ~4,7k như vi). Làm như vi/ar…: bỏ file html noindex của **en**, ghi vào 256 shard NDJSON nhỏ; URL, link nội bộ, trang index, sitemap, canonical giữ nguyên. Khác R2: KHÔNG Function (Functions đã ~97k/100k lượt/ngày; thêm `/en/words/*` vào `_routes.json` làm mọi lượt đọc trang index cũng tính) – trang `404.html` của thư mục `/en/words/` (Pages phục vụ 404.html gần nhất cho URL không có file) + loader JS nhỏ ghép khung + giá trị ngay trên trình duyệt. Đã thử `_redirects` 200: đo preview 15/12 cho thấy rewrite đè cả file tĩnh (trang index cũng bị thay) → bỏ. Dist −~4,5k, +256 file. Cầu dao build `SEO_WORDS_EN_DYN=0`.

## Vì sao
Cổng 18.000 file (docs/SEO-ARCH.md) giữ đệm dưới trần Cloudflare Pages 20.000; nội dung lớn dần (es/ko/…, blog) ~+60 file/lô. Không nới cổng (No cuts). en là ngôn ngữ duy nhất không ở R2 nên trang noindex vẫn là file. Link dày vào trang noindex (hub, `noindex,follow`) → không xoá trang.

## Thiết kế
1. **Build** (`build-seo-pages.mjs`): ngôn ngữ trong `SHARD_LANGS` = R2 ∪ {en} (khi `SEO_WORDS_EN_DYN≠0`). Trang noindex của en → dòng NDJSON như hiện có (`{s,v}` / `{s,f}`) vào `dist/en/words/_n/<0..255>.ndjson` (`shardOf(slug, 256)`; dòng 0 = khung). Khứ hồi `fillShell(khung, v) === html` từng trang như cũ (> 1 % không tách → build đỏ). Trang index: file tĩnh như cũ. Hub `/en/words/` và `/en/words/topic/**` giữ tĩnh.
2. **Khung 404** (`dist/en/words/404.html`): Pages chỉ phục vụ nó khi KHÔNG có file → trang index luôn là file tĩnh, không lẫn. Status **404** (noindex, đã không nằm trong sitemap; hub link `nofollow`); khung có `noindex` + `<noscript>`.
3. **Loader** (`web/js/words-nd.js`, ~1 KB): slug từ `location.pathname` → FNV-1a(slug) mod 256 → fetch shard (~30 KB gz) → tìm dòng → `fillShell` → `document.open/write/close`. Không có dòng → hiện "không tìm thấy" + link `/en/words/` (noindex; trước đây 404).
4. **Function** `functions/[lang]/words/[[path]].js` giữ nguyên cho 14 ngôn ngữ R2; `shardOf` nhận `n` (mặc định 8).

## Không đổi
URL, link nội bộ, sitemap (đối chiếu số URL `sitemap-words-en.xml` trước/sau bằng test), canonical/hreflang trang index, trang noindex vẫn `noindex,follow`, `_routes.json`, tải trang index.

## Tài nguyên / Cổng
dist −(~4.700 − 257) file → mục tiêu < 14.000. `scripts/test/words-noindex-dyn.mjs` mở rộng: en ↔ shard, khứ hồi, loader (jsdom) dựng đúng HTML, mọi link `/en/words/<slug>` trỏ tới file index hoặc dòng shard, sitemap không đổi. `seo-pages.mjs` (đếm file, canonical) chạy trên dist mới.

## Rủi ro
(a) Trang noindex trả HTTP 404 (có nội dung, người dùng thấy bình thường): Search Console có thể báo 404 cho URL noindex đã `nofollow` – chấp nhận vì không index; cần đo preview rằng index vẫn 200 + nguyên vẹn; tắt bằng `SEO_WORDS_EN_DYN=0` (trang quay lại file). (b) Người dùng/bot không JS thấy khung rỗng + noscript (trang noindex; Googlebot chạy JS). (c) slug lạ vẫn 404 thật (không còn lý do soft-404).

## Không làm
Không nâng cổng, không xoá trang, không đổi trang index, không thêm lượt Function.
