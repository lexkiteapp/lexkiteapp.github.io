# SEO-DICT-PAGES – trang từ điển tự sinh (programmatic SEO) + vòng dữ liệu Search Console (26/10/2026)

> TL;DR: Trang từ điển theo truy vấn bản địa (/vi/tu-dien/<từ>/ "X là gì", /en/dictionary/<từ>/ "X meaning"), nội dung độc nhất từ dữ liệu tự soạn của app, phục vụ bằng Worker lexkite-dict (asset tĩnh miễn phí + JSON trên R2), noindex mặc định, mở index dần TỰ ĐỘNG hằng tuần theo cổng chất lượng và số đo GSC (§5b, dict-stage.yml). Thí điểm 200 từ vi/en; bản xem thử lexkite-dict.vintagezulilyjewelry.workers.dev. §9 vòng GSC (PR #60). **Giai đoạn 2 (27/10): pool ~4.400 trang/ngôn ngữ (noindex ngoài N của bậc), WordNet, liên kết blog↔từ điển↔công cụ, R2 sẵn sàng – §10.**
> Đọc khi: sửa trang từ điển, mở index, mở thêm ngôn ngữ, làm vòng dữ liệu GSC.

Nguồn: `workers/dict/render.mjs` (dựng HTML, thuần – chạy cả trong Worker lẫn CI) · `workers/dict/index.mjs` (Worker) · `scripts/dict/build.mjs` (dữ liệu + tầng tĩnh) · `scripts/test/dict-pages.mjs` (cổng, trong `npm test`) · `.github/workflows/dict-pages.yml` (CI: cổng + Lighthouse + ảnh chụp).
Đọc kèm: `docs/SEO-ARCH.md` (trang tĩnh `/<lang>/words/` đang có), `docs/SEO-PLAN.md` §12, `docs/LEXICON.md`, `docs/I18N-PIPELINE.md`, `docs/QUOTAS.md`.

## 0. Thiết kế 10 dòng
1. **Mục tiêu đo được:** truy vấn tra từ ("make là gì", "advice meaning", "achieve 뜻") là nhu cầu lớn nhất, lặp hằng ngày của người học – blog không thể phủ. Đích: số trang "Đã index" + lượt hiển thị theo shard sitemap, rồi lượt bấm "Mở trong app".
2. **Tài nguyên:** 0 đồng. Pages: **+0 file** (không chạm trần 20.000). Worker: asset tĩnh không tính lượt; script chỉ chạy cho đuôi dài. D1/KV/AI: **0 lượt**. Khung app: +0 byte.
3. **Điểm hỏng & chặn:** trang mỏng, trùng tiêu đề, hreflang một chiều, JSON-LD sai, link hỏng, chữ Việt lọt trang en, trang > 16 KB gzip → `scripts/test/dict-pages.mjs` đỏ. Lighthouse dưới ngưỡng → CI đỏ.
4. **Ai giữ file nào:** generator/Worker/cổng = mảng SEO. Dữ liệu vẫn của chủ mảng (kho từ, "Cách dùng từ", ghi chú) – generator chỉ ĐỌC.
5. **Công tắc:** `DICT_INDEX=""` (mặc định) = noindex toàn bộ; gỡ route Worker = trang biến mất, site còn nguyên. Không có bước nào sửa Pages.

## 1. Vì sao trang từ điển, và quan hệ với `/<lang>/words/`
- Blog (522 bài) chỉ phủ chủ đề; tra từ là truy vấn đuôi dài khối lượng lớn nhất của ngành (mỗi từ × mỗi ngôn ngữ × "là gì/meaning/significado/뜻/意味"). Đối thủ trên các truy vấn này là từ điển lớn → muốn thắng phải có thứ họ không có: **lỗi người học theo tiếng mẹ đẻ, cặp từ dễ nhầm, bài tự kiểm tra, audio, đường vào app ôn lặp lại**.
- `/<lang>/words/<slug>` (SEO-ARCH, trang tĩnh trong Pages, ~8.000 file) đã có. Trang từ điển mới **thay thế dần** nó, không chạy song song khi index:
  - Thí điểm (noindex) không cạnh tranh với `/words/`.
  - Khi một từ được mở index ở `/vi/tu-dien/<từ>/` thì `/vi/words/<từ>` phải **301** sang URL mới trong cùng lần deploy (generator `build-seo-pages.mjs` đọc `manifest.json` + `DICT_INDEX` → bỏ trang đó khỏi `/words/` + sitemap-words, ghi dòng `_redirects`). Không bao giờ để 2 URL index được cho cùng 1 từ cùng ngôn ngữ.
  - Lợi ích phụ: mỗi từ chuyển đi trả lại 1 file cho Pages (trần 20.000) → blog có thêm chỗ.

## 2. Kiểu URL theo truy vấn bản địa
Một URL chuẩn: chữ thường, gạch chéo cuối, slug ASCII của từ tiếng Anh (`slugOf`, trùng quy tắc `/words/`). Biến thể (hoa, thiếu `/`) → 301 trong Worker. Thư mục con cùng tên miền (không subdomain) để hưởng uy tín lexkite.com.

| Ngôn ngữ | Đường dẫn | Truy vấn đích (tiêu đề bắt đầu bằng) | Trạng thái |
|---|---|---|---|
| vi | `/vi/tu-dien/<từ>/` | "{Từ} là gì? Nghĩa, phát âm và ví dụ" | thí điểm |
| en | `/en/dictionary/<từ>/` | "{Word} meaning, pronunciation and examples" | thí điểm |
| es | `/es/diccionario/<w>/` | "{w} significado" | kế hoạch |
| pt | `/pt/dicionario/<w>/` | "{w} significado / tradução" | kế hoạch |
| fr | `/fr/dictionnaire/<w>/` | "{w} signification / traduction" | kế hoạch |
| de | `/de/woerterbuch/<w>/` | "{w} Bedeutung / Übersetzung" | kế hoạch |
| id | `/id/kamus/<w>/` | "{w} artinya" | kế hoạch |
| tr | `/tr/sozluk/<w>/` | "{w} ne demek" | kế hoạch |
| ru | `/ru/slovar/<w>/` | "{w} перевод" | kế hoạch |
| ja | `/ja/jisho/<w>/` | "{w} 意味" | kế hoạch |
| ko | `/ko/sajeon/<w>/` | "{w} 뜻" | kế hoạch |
| zh | `/zh/cidian/<w>/` | "{w} 什么意思" | kế hoạch |
| th | `/th/photchananukrom/<w>/` | "{w} แปลว่า" | kế hoạch |
| hi | `/hi/shabdkosh/<w>/` | "{w} meaning in Hindi" | kế hoạch |
| ar | `/ar/qamus/<w>/` | "معنى {w}" (dir=rtl) | kế hoạch |

Nguồn duy nhất: `DICT_PATH`/`ENABLED` trong `render.mjs`. Mở một ngôn ngữ mới cần: nhãn giao diện `T[lang]` **dịch thật, người duyệt** (I18N-PIPELINE – không dịch máy hàng loạt), nghĩa bản địa cờ ≥ 1 trong `web/packs/<lang>.json`, mẫu tiêu đề viết theo cách người nước đó gõ (kiểm bằng GSC §9 trước khi chốt), rồi mới thêm vào `ENABLED`.

## 3. Nội dung độc nhất mỗi trang (chống thin content)
Mỗi phần chỉ hiện khi có dữ liệu thật; không phần nào là chữ lấp chỗ.
**Đầu trang = cửa sổ tra từ của ADD-ON** (chủ yêu cầu 26/10): ô emoji, từ, 🔊 UK/🔊 US/🐢, nghĩa, nhóm từ loại, 💡/⚠️, thanh nút – CSS trích thẳng từ `extension/content.js` (`addonCss()`, sáng/tối) → add-on đổi kiểu thì trang đổi theo. **Phần chi tiết bên dưới = thẻ tra từ của app**: cùng markup (`entry-head`, `pron`, `example-box`, `wc-chips`, khối 🧠 Hiểu sâu sinh bằng chính `web/js/wordcard.js`) và chính CSS của app (`appCss()` trích `web/css/style.css` + `wordcard.css`, đóng khung trong `.wd`, sáng/tối) → app đổi giao diện thì trang tự đổi theo ở lần dựng sau. CSS không dùng bị lọc tự động (`purgeCss`, giữ mọi class có trong mã dựng) → ≈ 12–13 KB gzip/trang.

| Phần | Nguồn (chỉ đọc) | Ghi chú |
|---|---|---|
| Nghĩa (vi) / định nghĩa (en) | kho từ `web/js/data.js` + `web/js/lib/*` (Lexkite tự soạn – CONTENT-RULES) | vi kèm định nghĩa tiếng Anh |
| IPA Anh–Anh + Anh–Mỹ, nút audio | kho từ (`ipa`, `ipaUS` từ CMUdict/viết tay) · `audio.lexkite.com/audio/…` qua `audioKey` | chỉ chọn từ CÓ audio đã qua ASR (WORD-AUDIO) |
| Ví dụ (1–4) | ví dụ kho từ + "Cách dùng từ" + cụm có chứa từ | câu tự viết, không chép từ điển khác |
| Collocation, cấu trúc đi kèm | `col` kho từ + `web/js/usage/*` (p: giới từ, v: mẫu động từ) + cụm nhiều chữ trong kho | |
| Từ dễ nhầm + mẹo | `web/js/usage/pair.js` (cặp c) | phần đối thủ hiếm có |
| Lỗi hay gặp (sai → đúng + vì sao) | `mis` trong "Cách dùng từ"; ghi chú vi `web/js/notes/*.json` | trang vi có lỗi riêng của người Việt |
| Kiểm tra nhanh (3 câu) | sinh tất định: nghĩa (4 lựa chọn) · điền chỗ trống · câu đúng | 0 JS: đáp án trong `<details>` |
| CTA deep-link | `/app/#/dict/<từ>` (vi) · `/app/?hl=en#/dict/<từ>` | đúng màn hình tra từ trong app |
| Bài blog liên quan (≤ 3) | `content/blog/<lang>/*.md` đã đăng (`status: ready`, `publishAt` ≤ lúc dựng) | khớp tiêu đề/từ khoá/thẻ/nhấn `*từ*`; không bao giờ link bài chưa đăng |
| Nghĩa khác, đồng nghĩa, trái nghĩa, họ từ, IPA Mỹ bù | `content/dict/wordnet.json` (Open English WordNet 2025, CC BY 4.0 – `scripts/dict/wordnet.mjs`) | khối riêng ghi công + link; chữ WordNet KHÔNG tính vào `words` của ngưỡng (§10) |
| Ví dụ thêm (tới 6) | kho câu tự soạn của app: ví dụ mọi mục kho từ + "Cách dùng từ" có chứa từ | câu Lexkite, 25–130 ký tự, ngắn nhất trước |
| Luyện tiếp (công cụ) | `scripts/lib/tools-links.mjs`: trang cấp CEFR của từ + bài test trình độ + TOEIC Part 5 | liên kết từ điển → công cụ |
| Từ liên quan (≤ 8) | cùng chủ đề trong tập, rồi lân cận | liên kết nội bộ, không trang mồ côi |
| FAQ | nghĩa · phát âm · khác nhau giữa cặp dễ nhầm | chữ FAQ = đúng chữ trên trang |

Thí điểm 26/10 (200 từ): vi điểm trung vị 73 · en 67; 54 từ có cặp dễ nhầm; 69 từ đủ 3 câu kiểm tra; 29 (vi)/20 (en) từ có bài blog liên quan. Trang ≈ 12–13 KB gzip, 0 JS ngoài nút audio/chọn ngôn ngữ dùng chung.

## 4. Structured data, hreflang, sitemap
- **JSON-LD** mỗi trang từ: `DefinedTerm` (name, description, inLanguage, url, termCode, `inDefinedTermSet` → hub `DefinedTermSet`) + `FAQPage` (câu hỏi/đáp án = chữ hiển thị – cổng kiểm) + `BreadcrumbList`. Hub: `DefinedTermSet` + `BreadcrumbList`. Google không còn hiện rich result FAQ cho site thường (từ 8/2023) – giữ vì hợp lệ, giúp máy hiểu trang, không đặt cược thứ hạng vào nó.
- **hreflang:** chỉ giữa các bản **đều index được** của cùng từ, có chính nó + `x-default` → bản en. Trang noindex không có hreflang và không nằm trong cụm của trang khác. Cổng kiểm hai chiều.
- **Sitemap shard:** `sitemap-dict-<lang>-<n>.xml`, ≤ 10.000 URL/file (nhỏ hơn trần 50.000 để GSC báo tỷ lệ index theo từng lô, đo được giai đoạn mở), mỗi `<url>` kèm `xhtml:link` như `<head>`, `lastmod` = ngày git của nguồn dữ liệu (không đổi vô cớ). Chỉ trang index được. Gom vào `/sitemap.xml` bằng 1 dòng trong `build-sitemap-index.mjs` khi mở index (Worker phục vụ file shard qua route `lexkite.com/sitemap-dict-*`). IndexNow: dùng lại `scripts/indexnow.mjs` với URL mới mở.

## 5. Ngưỡng chất lượng, mở index dần
**Điểm 0–100** (`quality()` trong `build.mjs`): lõi nghĩa+định nghĩa+ví dụ 20 · IPA 8 · IPA Mỹ 4 · audio 8 · ≥ 2 ví dụ 8 · collocation/cấu trúc ≥ 3 → 10 (≥ 1 → 5) · cặp dễ nhầm 10 · lỗi hay gặp/ghi chú 10 · 3 câu kiểm tra 8 (2 → 5) · blog 6 · từ gần nghĩa 4 · ≥ 4 từ liên quan 4.
**Ứng viên index** = điểm ≥ `QUALITY_MIN` 70 **và** ≥ `WORDS_MIN` 150 chữ nội dung riêng (không tính khung/menu). Ngưỡng chỉ được TĂNG. Thí điểm: vi 97/200 ứng viên, en 43/200 (en thiếu ghi chú riêng – xem bước làm giàu bên dưới).

**Giai đoạn (mỗi bước chủ duyệt, đo ≥ 28 ngày GSC – dữ liệu trễ 2–3 ngày):**

| Bước | DICT_INDEX | Mở | Sang bước sau khi | Lùi lại khi |
|---|---|---|---|---|
| S0 (nay) | `""` | 0 – noindex hết | chủ duyệt bản xem thử (ảnh CI + URL workers.dev) | – |
| S1 | `{"vi":50,"en":30}` | 50/30 ứng viên điểm cao nhất | shard đạt ≥ 60 % "Đã index" · CTR trung vị ≥ 1 % · LCP/INP/CLS "Tốt" · "Đã thu thập – chưa index" < 30 % | < 30 % index sau 6 tuần, hoặc hiển thị blog toàn site giảm > 20 % → về `""` |
| S2 | `all` | mọi ứng viên của 200 từ | như S1 trên toàn tập | như S1 |
| S3 | `all`, `DICT_N` 1.000 → 5.000 → 20.000 | nhân ×5 mỗi lần | như S1 cho shard mới | dừng nhân, làm giàu nội dung |
| S4 | thêm ngôn ngữ (§2) | 400 → 1.000 từ/ngôn ngữ | như S1 | như S1 |

## 5b. Tự động hoá giai đoạn (không cần ai nhớ)
- Trạng thái: `content/dict/stage.json` (chỉ bot sửa). Bậc + luật: `LADDER`/`RULES` trong `scripts/dict/stage.mjs` (test `scripts/test/dict-stage.mjs`, trong `npm test`).
- `.github/workflows/dict-stage.yml` – thứ Ba 09:00 VN (sau vòng GSC thứ Hai):
  1. Kiểm route `lexkite.com/vi/tu-dien/` đã do Worker phục vụ chưa (S0 → S1 tự xảy ra ngay tuần route chạy).
  2. `scripts/dict/metrics.mjs` (dùng lại `scripts/seo/gsc.mjs`): hiển thị/bấm theo thư mục từ điển + **URL Inspection mẫu 60 URL/ngôn ngữ** → tỷ lệ index thật (Sitemaps API không còn trả số "indexed") + biến động hiển thị toàn site → `reports/seo/dict-metrics.json`.
  3. `stage.mjs` quyết: **lên bậc** khi ≥ 28 ngày + mọi ngôn ngữ đạt ngưỡng; **giữ** khi thiếu số đo (không mở mù); **lùi** (về noindex/bậc trước) khi sau 6 tuần index < 30 % hoặc hiển thị toàn site giảm ≥ 20 %; **dừng chờ người** ở S4 (ngôn ngữ mới cần nhãn dịch thật) và khi bậc kế vượt 19.000 trang tĩnh mà chưa có R2 (biến repo `DICT_R2=1`).
  4. Đổi bậc → commit `stage.json` → dựng + cổng `dict-pages` → `wrangler deploy --var DICT_INDEX:…` (khi có secret `CLOUDFLARE_API_TOKEN`) → Pages build lại theo push: `/sitemap.xml` tự thêm shard `sitemap-dict-*` khi đã mở (`build-sitemap-index.mjs`), trang `/words/` của từ đã mở tự noindex + rời sitemap/hreflang (`build-seo-pages.mjs`), Worker trả 301 `/<lang>/words/<từ>` → trang từ điển (asset `dict-open.json`; từ chưa mở đi tiếp tới Pages).
  5. Mỗi lần chạy ghi 1 dòng vào issue `dict-stage` (lý do lên/giữ/lùi, thiếu gì).

Làm giàu trước khi nhân (không hạ ngưỡng): thêm cặp dễ nhầm/lỗi hay gặp cho từ dưới ngưỡng (danh sách `report.json → below`), ghi chú tiếng Anh cho trang en (lỗi theo L1 phổ biến), đồng nghĩa/trái nghĩa từ Open English WordNet (§7), thêm từ có truy vấn GSC thật (§9).

## 6. Kiến trúc phục vụ – trong giới hạn miễn phí
```
trình duyệt / Googlebot ──► lexkite.com/vi/tu-dien/<từ>/   (route Worker lexkite-dict; mọi đường dẫn khác vẫn là Pages)
   ├─ có trong Static Assets?  ─► trả HTML dựng sẵn (KHÔNG chạy script, KHÔNG tính lượt)          ← tầng 1: K trang nóng nhất/ngôn ngữ
   └─ không ─► script: Cache API (trúng → trả) ─► R2 lexkite-dict-data v1/<lang>/<slug>.json ─► render.mjs ─► cache 1 ngày  ← tầng 2: đuôi dài
```
- **Không thành file trong Pages** (trần 20.000 file/deploy giữ cho app + blog). Asset tĩnh của Worker là trần riêng: **20.000 file/phiên bản Worker (Free)**.
- **Một bộ dựng** (`render.mjs`) cho cả 2 tầng → HTML tầng 2 trùng từng byte tầng 1 (cổng kiểm). Đổi giao diện = deploy lại Worker + asset; R2 chỉ ghi khi JSON đổi (`manifest.json` băm từng file).
- **CPU:** dựng 1 trang ≈ 0,03 ms (đo 26/10) ≪ trần 10 ms/lượt gói Free. JSON ≈ 1,9 KB/từ.
- **Trần 100.000 lượt/ngày** là của **cả tài khoản** (audio, media, Pages Functions `/api/*`… dùng chung) và tính cả lượt trúng Cache API. Chỉ lượt vào **script** bị tính; lượt trúng asset tĩnh thì không. Phân bổ: trang từ điển ≤ 40.000 lượt script/ngày (đối chiếu `docs/QUOTAS.md` + Cloudflare Analytics trước khi gắn route).
- **Tính toán:** lượt xem từ điển theo phân phối Zipf – K trang đầu chiếm gần hết lượt. Ví dụ 1 triệu lượt xem/ngày (vi+en), K = 20.000/ngôn ngữ ở tầng tĩnh, đuôi dài 3–5 % → 30–50k lượt script. Vượt thì **không trả tiền** mà tăng K: tách Worker theo ngôn ngữ (`lexkite-dict-vi`, `lexkite-dict-en`…, mỗi Worker 20.000 asset, route riêng) → 15 × 20.000 = 300.000 trang tĩnh miễn phí; còn vượt nữa mới cân nhắc Workers Paid 5 USD/tháng (10 triệu lượt + 100.000 asset/Worker) – khi đó doanh thu quảng cáo đã dư.
- **Bot:** Googlebot ưu tiên URL trong sitemap = trang tầng 1 → crawl hầu như không tốn lượt script. `Cache-Control: max-age=3600, s-maxage=86400`, ETag theo phiên bản JSON.
- **R2:** 10 GB / 1 triệu ghi / 10 triệu đọc mỗi tháng miễn phí. Đọc R2 ≈ số trang khác nhau × số điểm biên mỗi ngày (Cache API), không phải số lượt xem. 100.000 từ × 15 ngôn ngữ × 1,9 KB ≈ 2,9 GB. Dựng lại toàn bộ 1,5 triệu JSON vượt 1 triệu ghi/tháng → luôn đẩy theo băm, mở ngôn ngữ theo đợt.
- **D1:** 0 lượt – không truy vấn, không full-scan, không poll (d1-quota-isolation). Không KV.
- **Khi hết lượt script:** route đặt *fail open* → yêu cầu rơi về Pages → trang đuôi dài 404 (noindex) tạm thời; tầng 1 không phụ thuộc lượt script (kiểm lại hành vi trên tài liệu Cloudflare "Static Assets – billing and limitations" ngay trước khi gắn route, ghi kết quả vào đây).

## 7. Nguồn dữ liệu và giấy phép
| Nguồn | Giấy phép | Dùng thế nào |
|---|---|---|
| Kho từ app (định nghĩa, ví dụ, nghĩa vi, ghi chú, "Cách dùng từ") | Lexkite tự soạn (CONTENT-RULES §1) | nguồn chính; 26/10 kiểm: 0/200 định nghĩa trùng nguyên văn NGSL defs |
| NGSL / NAWL / BSL (danh sách từ) | CC BY-SA 4.0 | chỉ danh sách + thứ tự tần suất (chọn từ), ghi công ở `/credits`; không chép định nghĩa |
| CMUdict | BSD-2-Clause | IPA Mỹ (qua build-lexicon) |
| Wiktionary | CC BY-SA 4.0 (+ GFDL) | chỉ dữ kiện (IPA, từ loại, dạng biến đổi). **Không** chép định nghĩa/ví dụ: share-alike sẽ buộc cả trang theo CC BY-SA. Nếu buộc phải dùng: khối riêng có ghi công + link bản gốc |
| **Open English WordNet 2025** (đang dùng, `content/dict/wordnet.json`) | CC BY 4.0 | IPA Mỹ (bù khi kho trống), đồng nghĩa, trái nghĩa, họ từ, ≤ 3 nghĩa + 1 ví dụ – chỉ đúng từ loại của mục kho; khối "Nghĩa khác" ghi nguồn + link trên từng trang; không tính vào số chữ nội dung riêng |
| Tatoeba (tuỳ chọn) | CC BY 2.0 FR | ví dụ bổ sung, ghi tác giả từng câu; ưu tiên câu tự viết |
| Âm thanh `audio.lexkite.com` | giọng TTS tự dựng (WORD-AUDIO, giấy phép thương mại đã kiểm) | chỉ từ đã qua ASR |
| **Cấm** | – | Oxford/Cambridge/Longman/Collins, kết quả Google Dịch, nội dung AI chưa duyệt |

## 7b. Cổng & CI
- `scripts/test/dict-pages.mjs` (trong `npm test`, ≈ 1 s): 2 chế độ (noindex mặc định · mở `all`) × vi/en × 200 từ + Worker với R2 giả: canonical, tiêu đề/mô tả duy nhất, h1, JSON-LD (trường bắt buộc, FAQ khớp chữ hiển thị), hreflang hai chiều + x-default, sitemap = đúng tập index được, link nội bộ/blog tồn tại, audio/IPA/ví dụ có thật, quiz 1 đáp án, chữ Việt không lọt trang en, ≤ 16 KB gzip, Worker 200/301/404/x-robots-tag.
- `.github/workflows/dict-pages.yml`: dựng → cổng → bản xem thử chế độ mở (không deploy) → Lighthouse điện thoại trên 4 trang (ngưỡng perf 90 · a11y 95 · best-practices 90 · SEO 95) → ảnh chụp (`shots/`) → `wrangler deploy --dry-run` (bundle được) → artifact `dict-pages` 14 ngày. Kết quả 0 trang → đỏ.

## 8. Việc chủ app cần làm (một lần – sau đó tự động)
Đã xong 26/10: bản xem thử noindex `https://lexkite-dict.vintagezulilyjewelry.workers.dev/vi/tu-dien/advice/` (tầng tĩnh, chưa R2, chưa route).
1. Duyệt giao diện/nội dung (bản xem thử + artifact CI `dict-pages`), merge PR #59 và #60.
2. GitHub → Secrets: `CLOUDFLARE_API_TOKEN` (token chỉ *Workers Scripts: Edit* + *Workers Routes: Edit* zone lexkite.com, thêm *R2: Edit* khi bật R2) và `GSC_SA_JSON` (§9). Dán thẳng vào ô secret trên GitHub, không qua chat/file.
3. Gắn route (bỏ `#` khối `routes` trong `workers/dict/wrangler.toml` hoặc Cloudflare → Workers → lexkite-dict → Domains & Routes, chế độ fail open). Tuần sau đó bot tự sang S1.
4. Chỉ khi bot báo cần (S3c, > 19.000 trang tĩnh): bật R2 (trang R2 đòi "Add R2 subscription" gắn thẻ đã có – 0 đồng trong hạn mức, nhưng vượt hạn mức sẽ tính tiền: đặt cảnh báo Billing), tạo bucket `lexkite-dict-data`, đặt biến repo `DICT_R2=1`.

## 9. Vòng dữ liệu Search Console (thiết kế – chưa làm)
**Mục tiêu:** xếp lại thứ tự viết blog và mở trang từ điển theo cầu thật: (a) truy vấn có hiển thị mà chưa có bài đúng ý, (b) trang đang ở hạng 8–30 ("striking distance") cần làm mới, (c) từ người ta tra mà tập từ điển chưa có.

**Xác thực (0 đồng, không khoá trong repo/chat):**
- Chủ tạo service account trong một dự án Google Cloud của tài khoản vintagezulilyjewelry@gmail.com (KHÔNG dùng khieudinhthong – bị khoá GCP), bật *Google Search Console API*, tải khoá JSON **về máy của chủ**, thêm email service account vào GSC thuộc tính `sc-domain:lexkite.com` quyền *Restricted* (chỉ đọc).
- Khoá vào secret GitHub `GSC_SA_JSON` qua giao diện GitHub (hoặc API libsodium đọc thẳng từ file – không in). Không bao giờ dán vào chat, issue, log, file.
- Script ký JWT RS256 bằng `node:crypto` (0 thư viện) → `oauth2.googleapis.com/token` (scope `webmasters.readonly`) → token 1 giờ trong bộ nhớ. Đăng ký `searchconsole.googleapis.com` + `oauth2.googleapis.com` vào `infra/resources.json` khi làm.

**Script `scripts/seo/gsc-pull.mjs` + workflow `gsc-weekly.yml` (thứ Hai, sau `lighthouse.yml`):**
1. `searchanalytics.query` 28 ngày gần nhất (kết thúc D-3), `dataState: final`, dimensions `[query, page]` rồi `[query, country]`, `rowLimit` 25.000, phân trang `startRow` tới khi hết; type `web`. Hạn mức API (1.200 truy vấn/phút/site, 30 triệu/ngày/dự án) – mỗi tuần dùng < 50 lượt.
2. Chỉ lưu tổng hợp, không dữ liệu cá nhân (GSC đã ẩn truy vấn hiếm): `reports/gsc/<yyyy-ww>.json` (gzip, ≤ 1 MB, giữ 26 tuần, cắt bớt tuần cũ) – theo dõi xu hướng.
3. **Cơ hội chủ đề (a):** chuẩn hoá truy vấn (bỏ dấu, gộp biến thể, tách ngôn ngữ theo `country` + chữ viết) → gom cụm theo token chính → cụm nào hiển thị ≥ 50/28 ngày mà trang nhận hiển thị KHÔNG phải bài blog đúng chủ đề (landing, `/words/`, trang khác) hoặc hạng > 30 → ứng viên. Điểm = hiển thị × (1 − CTR) × trọng số ý định (học/thi > tra cứu) × trọng số ngôn ngữ đang thiếu bài. Khớp với `content/blog/briefs.json` (brief chưa viết → đưa lên đầu; chưa có brief → đề xuất brief mới, gắn `cluster`).
4. **Striking distance (b):** cặp (trang, truy vấn) hạng trung bình 8–30, hiển thị ≥ 100 → danh sách làm mới: tiêu đề/mô tả theo đúng truy vấn, thêm mục trả lời, liên kết nội bộ từ trang từ điển + bài cùng cụm. Không đổi slug (slug vĩnh viễn).
5. **Từ điển (c):** truy vấn dạng "X là gì / X meaning / X 뜻…" với X ∉ tập → hàng đợi `DICT_N` lần nhân sau; theo dõi tỷ lệ index từng shard `sitemap-dict-*` qua *Sitemaps API* + mẫu 100 URL/tuần qua *URL Inspection API* (trần 2.000/ngày/thuộc tính) → số đo mở bước §5.
6. **Đầu ra:** `content/blog/gsc-priority.json` (danh sách brief đã xếp + lý do + số liệu) – lịch viết bài hằng tuần đọc file này trước `briefs.json`; issue `gsc-weekly` tóm tắt 10 cơ hội đầu + 10 trang striking distance. **Không tự sửa lịch đăng** – `blog-schedule.mjs --reflow` vẫn do người chạy, giữ luật ≤ 1 bài/ngôn ngữ/ngày và cách cụm ≥ 7 ngày.
7. **Tự đỏ:** 0 dòng trả về, token lỗi, hay thiếu secret → workflow đỏ kèm hướng dẫn (không im lặng xanh).
8. **Test:** `scripts/test/gsc-pull.mjs` với dữ liệu giả (fixture) – kiểm gom cụm, chấm điểm, khớp brief, không ghi khoá ra file.

## 10. Giai đoạn 2 (27/10/2026) – làm giàu + pool + liên kết + quy mô miễn phí
**Pool ≠ N.** `build({ n, pool })`: `n` = tập được phép index (bậc `stage.json`, không đổi nghĩa); `pool` = `POOL` 5.000 (biến `DICT_POOL`) = mọi từ đơn A1–B2 có nghĩa+ví dụ+IPA+audio, xếp theo NGSL/dữ liệu tự soạn (hiện 4.362 từ đủ điều kiện). Trang ngoài N: `quality.pool = true`, rank 1e9 → **luôn noindex,follow**, không vào sitemap/hreflang dù đạt ngưỡng (cổng kiểm). Bot `stage.mjs` nhân N theo GSC như cũ; ngưỡng 70/150 giữ nguyên.
**Không rơi trang đang index:** `content/dict/open-pin.json` (80 slug S1) xếp trước khi chọn top-N theo điểm → làm giàu đổi điểm không đẩy trang đã index ra (đã kiểm 50/50 vi, 30/30 en). Chỉ thêm, không bớt.
**Kết quả (N=200, cùng ngưỡng):** ứng viên vi 116 → 172, en 61 → 101; trong pool thêm 1.096 vi / 157 en đạt ngưỡng chờ bậc. Trang lớn nhất 15,0 KB gzip (≤ 16).
**Không tính WordNet vào `words`:** WordNet được hàng nghìn site chép lại → không phải "nội dung riêng"; chỉ đếm đồng nghĩa/trái nghĩa ở phần điểm `syn` (hiển thị thật). en còn thiếu chủ yếu "lỗi hay gặp" (10 điểm) – cần ghi chú tiếng Anh theo L1 do người soạn, KHÔNG sinh tự động.
**Trang A–Z:** `/<lang>/<path>/<chữ>/` (noindex,follow) liệt kê toàn pool; hub chính = N từ + nav A–Z. Slug 1 chữ không trùng từ (từ ≥ 3 chữ).
**Liên kết nội bộ:** từ điển → công cụ (trang cấp CEFR + test + TOEIC), → blog (≤ 3), cặp dễ nhầm/đồng nghĩa/trái nghĩa/họ từ → trang từ nếu có; blog → từ điển: `scripts/dict/links.mjs` `blogDictBox(p)` trong `build-blog.mjs` (từ nhấn `*từ*` + thẻ/từ khoá một chữ, ≤ 8, chỉ từ có trang) – 131/154 bài vi/en có hộp. Công cụ → từ điển: chưa (file của phiên tools – việc sau).
**13 ngôn ngữ còn lại:** `report.json → prep`: mọi ngôn ngữ có nghĩa bản địa cho 4.362/4.362 từ pool, 3.884–4.131 cờ ≥ 1 (đã duyệt). Còn thiếu đúng 2 việc người (§2): nhãn `T[lang]` dịch thật + mẫu tiêu đề kiểm GSC. Bot dừng ở S4.

**Lượt Worker / ngày (Free: 100.000/ngày cả tài khoản; trần asset 20.000 file/Worker; Static Assets KHÔNG gọi script, không tính lượt – tài liệu Cloudflare "Workers Static Assets – Billing").**
Script chỉ chạy khi: không có asset (đuôi dài R2), 301 chuẩn hoá (chữ hoa/thiếu `/`), 404, route `/words/*` (nếu gắn – MỌI lượt `/words/` qua script). Zipf s≈1, K = 9.500 trang tĩnh/ngôn ngữ (`DICT_STATIC_N`), phần lượt vào đuôi = (ln P − ln K)/(ln P + 0,58) với P trang/ngôn ngữ:

| Trang (2 ngôn ngữ) | Asset | Đuôi R2 | 100k lượt xem/ngày | 1 triệu/ngày |
|---|---|---|---|---|
| 5.000 × 2 (nay, 8.776 file) | ✓ hết | 0 % | ~0 lượt script (chỉ 301/404) | ~0 |
| 10.000 × 2 | 19.000 | 0,5 % | ~500 | ~5.000 |
| 25.000 × 2 (≈ 50k trang) | 19.000 | 9 % | ~9.000 | ~90.000 ⚠️ |
| 25.000 × 2, tách Worker/ngôn ngữ (`lexkite-dict-vi`, `-en`, 19.000 asset mỗi cái) | 38.000 | 2,6 % | ~2.600 | ~26.000 |

→ Tới ~20k trang: 1 Worker đủ. ≥ 50k trang hoặc ≥ 500k lượt xem/ngày: tách Worker theo ngôn ngữ (mỗi Worker trần asset riêng) trước khi nghĩ tới gói trả phí. Hạn mức dict ≤ 40.000 lượt script/ngày (§6); guard `free-tier-guard.yml` báo ≥ 60 %.
**R2 (owner bật khi bot báo, §8 bước 4):** bật R2 + tạo bucket `lexkite-dict-data` + thêm quyền *R2 Edit* vào `CLOUDFLARE_API_TOKEN` + biến repo `DICT_R2=1`. Từ đó `dict-stage.yml` chạy `scripts/dict/r2-sync.mjs` (REST API, chỉ PUT file đổi theo băm manifest, manifest ghi cuối, 12 luồng) rồi bỏ `#` khối `[[r2_buckets]]` trước `wrangler deploy`. Lần đầu ~8.700 PUT (< 1 % trần 1 triệu ghi/tháng); 50k trang × 1,9 KB ≈ 95 MB (< 1 % 10 GB). `dict-pages.yml` chạy `r2-sync --plan` mỗi PR.

## 11. Làm giàu có đo (13/11/2026) – trang đã có hiển thị bị noindex vì mỏng
**Số đo thật (GSC 28 ngày đến 06/11 + trang live):** `/words/` là phần lớn hiển thị; th/ar/en có nhiều trang hạng 8–11 (CTR 0) nhưng ~2/3 trong số đó đang `noindex` do ngưỡng độ dày 100 chữ riêng (10/11, `word-depth.mjs`): index được en 103/1.500, 13 ngôn ngữ còn lại 38–105/400–650 (vi 1.267). Nguyên nhân = thiếu nội dung riêng theo ngôn ngữ, KHÔNG hạ ngưỡng.
**Cách làm:** `content/dict/enrich/<lang>.json` = `{ từ: { n: ghi chú dùng từ bằng ngôn ngữ trang (45–110 chữ), x: [[câu EN mới, bản dịch], …] } }` → khối `data-d="tip"` (nhãn `S[lang].ux`, 15 ngôn ngữ) trong `bodyOf` (`scripts/lib/seo-words.mjs`) → tính vào `measure()` như mọi khối riêng; trang đủ ngưỡng tự index + vào sitemap/hreflang. Hàng đợi: `node scripts/dict/enrich-queue.mjs <lang> [n]` (từ có thể index, chưa đủ độ dày, xếp theo hiển thị GSC rồi điểm). Cổng: `scripts/test/dict-enrich.mjs` (npm test: độ dài, đúng chữ viết, ví dụ chứa từ, không trùng/khuôn). Nội dung do AI soạn theo brief cụ thể, chấm độc lập ≥ 90 trước khi gộp; lô sau: chạy lại queue theo GSC mới (không viết đại trà ngoài số đo).

## 12. 200/200 từ thí điểm đạt ngưỡng (15/11/2026)
Trước: en 148/200, vi 180/200 đạt ngưỡng (điểm ≥ 70 và ≥ 150 chữ riêng). Làm giàu 55 từ (chủ yếu trạng từ/tính từ tần suất cao: also, often, never, instead, deep…) bằng dữ liệu tự viết trong `content/dict/add/`: `words.json` (trung tính: collocation, đồng nghĩa, IPA Mỹ), `en.json` / `vi.json` (lỗi hay gặp sai→đúng+vì sao, ghi chú cách dùng). `loadSources()` đọc, `enrich()` gộp → dùng chung cho trang từ điển và `/<lang>/words/` (13 ngôn ngữ khác dùng bản en). Không đổi ngưỡng, không đổi tập 200 từ. Cổng: `scripts/test/dict-add.mjs` (trong suite) – mọi từ n=200 phải index được ở en + vi. Thêm từ mới: bổ sung 3 file cùng slug, ghi chú 35–110 chữ.

## 13. Mở rộng kho /<lang>/words/ theo lô 250 từ (15/11/2026)
**Vì sao:** kho cũ (en/vi 1.500, 13 ngôn ngữ 400–650) chủ yếu là trang noindex vì mỏng; thêm từ chỉ có ích khi từng từ mới đã đủ dữ liệu để index ngay (≥ 5 khối, ≥ 100 chữ riêng – ngưỡng không đổi).
**Cơ chế:** `content/dict/add/pool-ext.json` = danh sách từ mở rộng theo thứ tự lô, thêm CUỐI kho (`extRanked` trong `scripts/lib/seo-words.mjs`), không tính vào N_MAIN/N_PRIORITY/N_OTHER → URL hiện có không đổi. Mỗi từ có dữ liệu tự viết ở `content/dict/add/{words,en,vi}-b<lô><phần>.json` (gộp bởi `loadSources`, cùng định dạng §12). 13 ngôn ngữ: từ mở rộng chỉ vào ngôn ngữ đã ở R2 (hiện ko; thêm ngôn ngữ vào words-r2.json là tự có đủ các lô), dùng bản en + nghĩa bản địa từ `web/packs`; ghi chú bản ngữ qua `content/dict/enrich/<lang>.json` (§11).
**Chọn từ:** `node scripts/dict/ext-queue.mjs 250` – từ ngoài kho, điểm giá trị (CEFR + nhóm AWL/IELTS/TOEIC/NGSL + độ giàu), có nghĩa bản địa thật ở cả 13 ngôn ngữ. Cổng dữ liệu: `scripts/test/dict-add.mjs` (đủ words/en/vi cho mọi từ trong pool-ext).
**Ngân sách file:** en/vi nằm trong `dist` (+2 trang/từ); 13 ngôn ngữ chỉ ko ở R2 (words-r2.json) – bật thêm ngôn ngữ R2 theo §4 spec words-off-pages TRƯỚC khi nhân các lô sau; đo `dist` còn trần bao nhiêu trước mỗi lô.

## 14. Chiến lược: thắng chỗ từ điển lớn yếu (17/11/2026)
**Số đo (GSC 28 ngày 17/10–13/11, `reports/seo/gsc-2026-11-16.json`, top 500 trang):** toàn site 10.860 hiển thị / 74 bấm / hạng 33,8. Trang từ (`/words/`) = 5.496/6.249 hiển thị trong top-500 nhưng **2 bấm**. Theo ngôn ngữ (số trang · hiển thị · bấm · hạng): en 233 · 2.032 · 2 · **56,7**; ar 103 · 1.595 · 0 · **10,0**; th 54 · 1.326 · 0 · **10,3**; vi 11 · 150 · 1 · 9,4; còn lại ≤ 90 hiển thị/ngôn ngữ.
**Đọc số:** (1) en hạng 57 = đấu thẳng "X meaning" với Cambridge/Oxford/MW → thua, không đáng cứu bằng chữ thêm. (2) ar/th đứng hạng ~10 (cuối trang 1) với ~2.900 hiển thị mà 0 bấm = vấn đề **giao diện kết quả** (tiêu đề/mô tả/đoạn trích), không phải xếp hạng → câu trả lời ngắn ngay đầu trang + tiêu đề/mô tả do `seo-unblock` (hạng 8–20) lo. (3) Hàng đợi tra (`dictQueue`, 200 từ, 1.640 hiển thị, 2 bấm): từ bổ nghĩa = *meaning* 168 · *definition* 87 · *define* 64 · *แปลว่า* 46 · *معنى* 37 · *meaning in hindi/english/arabic* 34 · *là gì* 12 · *artinya* 12 · *significado* 10 · *뜻* 9. **Chưa truy vấn nào có pronunciation/synonym/vs/collocation/IELTS** – nhu cầu hiện là "nghĩa bằng tiếng mẹ đẻ", chưa phải đuôi dài học sâu (đo lại mỗi tuần, cột `modifiers` trong báo cáo – việc kế).
**So với Cambridge / Oxford Learner's / Merriam-Webster / Collins (đối chiếu tay, không cào):** họ có IPA Anh–Mỹ + audio, định nghĩa EN, ví dụ corpus, cấp CEFR (Cambridge, Oxford 3000), tần suất (Collins), từ nguyên + đồng nghĩa (MW). Họ **không có**: nghĩa/giải thích bằng tiếng mẹ đẻ của người học ngoài vài cặp song ngữ, lỗi hay gặp theo từng L1, cặp từ dễ nhầm có mẹo, quiz tại chỗ, đường vào ôn tập. Ta đã có phần lớn (§3). Còn thiếu cho "trả lời trước, đọc sau": **câu trả lời ~40 chữ** đầu trang, speakable, cặp âm dễ nhầm, trang "X vs Y", mini-quiz trên `/words/` (nay chỉ có ở trang từ điển).
**Thứ tự làm (mỗi PR nhỏ):** PR1 câu trả lời ngắn + `speakable` (xong, bên dưới) → PR2 mini-quiz 3 câu + nút ôn tập trên `/words/` → PR3 cặp âm dễ nhầm theo L1 + CEFR/tần suất → PR4 trang "X vs Y" từ `pair.js` → PR5 chuyển trang sang R2 nếu cần vượt 650/ngôn ngữ (§13, `docs/specs/words-off-pages.md`). Ưu tiên từ có hiển thị GSC + hàng đợi tra. Số nền để so sau 2–4 tuần: bảng trên (hiển thị/bấm/hạng theo ngôn ngữ) ghi vào issue #61.
**PR1 (câu trả lời ngắn):** `answerBox()` trong `scripts/lib/seo-words.mjs`: `<p class="ans" data-ans>` = từ (từ loại): nghĩa theo ngôn ngữ trang ≤ 14 chữ + định nghĩa EN ≤ 22 chữ + IPA Anh (en: định nghĩa ≤ 28 chữ). Chỉ dùng dữ liệu đã hiện trên trang, không phải `<section data-d>` nên không tính độ dày; JSON-LD thêm `WebPage.speakable` (`cssSelector .ans`; Google chỉ hiển thị speakable cho tin tức nên đây chỉ là tín hiệu hợp lệ cho máy). Không đổi ngưỡng/URL/title.
**Hotfix trần Workers (17/11):** `functions/[lang]/words` chạy cho MỌI request (kể cả trúng `caches.default`) → ~49 % lượt Workers (crawler). `scripts/cf-words-cache.mjs` + `words-edge-cache.yml`: Cache Rule zone (chạy trước Function) cache HTML 13 ngôn ngữ 1 ngày, bỏ query khỏi khoá → trúng = 0 lượt. Kiểm: `cf-cache-status: HIT` lần 2. Cache hết hạn sau ≤ 1 ngày khi deploy đổi trang.
**PR3 (mini-quiz 0 JS trên `/words/`):** `quizOf()` trong `scripts/lib/seo-words.mjs`, nhãn 15 ngôn ngữ viết tay ở `scripts/lib/seo-quiz-i18n.mjs`: câu 1 nghĩa (4 lựa chọn cùng từ loại, bỏ nghĩa dịch máy), câu 2 điền chỗ trống từ ví dụ có sẵn; đáp án trong `<details>`, tất định theo từ; không phải `<section data-d>` nên không tính độ dày. Cổng `seo-pages.mjs` kiểm 4 lựa chọn khác nhau + đáp án khớp. Nút "thêm vào ôn tập" = CTA mở app sẵn có (flashcard + ôn cách quãng). PR2 (#1546): x-default = en nếu index được, không thì ngôn ngữ phổ biến nhất trong cụm.

## 15. Lô b6 + hiện ghi chú cách dùng trên /words/ (2/12/2026)
**Số đo (dựng thật, real/main → nhánh):** trang từ có file 28.224 → 31.974 (+250 từ × 15 ngôn ngữ); URL words trong sitemap (index được) 6.002 → 7.220 (en 804 → 1.713, vi 1.248 → 1.557). **Nguyên nhân chính:** ghi chú cách dùng tự viết `add/{en,vi}-b*.json › u` (lô b1–b6 + 200 từ thí điểm) trước đây chỉ hiện ở trang từ điển `/vi/tu-dien/`, KHÔNG hiện ở `/words/` → nay `seo-words.mjs` hiện thành khối `tip` (en/vi, khi từ chưa có ghi chú enrich). Ngưỡng độ dày không đổi (5 khối/150 chữ riêng).
**Lô b6:** 250 từ (`ext-queue.mjs 250`) – `words/en/vi-b6[a-e].json`, mỗi từ 2 lỗi hay gặp + ghi chú 40–90 chữ + collocation/đồng nghĩa; soạn rồi rà lại từng từ (lỗi `mis` phải là lỗi thật, `why` vi khớp en). Cổng `dict-add`, `seo-pages` (cần `NODE_OPTIONS=--max-old-space-size=10000` khi chạy cả dist-words) xanh.

## 16. Lô b7–b9 (+750 từ, 2/12/2026)
`ext-queue.mjs 750` → `words/en/vi-b{7,8,9}[f-t].json` (mỗi từ 2 lỗi hay gặp + ghi chú + collocation/đồng nghĩa), soạn rồi RÀ LẠI từng từ bằng agent riêng (lần soạn đầu có syn ghép tạm, mis không phải lỗi thật, why vi lệch en – đã sửa ~40 % từ). **Số đo dựng thật:** trang từ có file 31.974 → 43.224; URL words index được 7.220 → 8.064 (en 1.713 → 2.108, vi 1.557 → 2.006); dist 14.193 file (trần cổng 18.000). Cổng dict-add, dict-pages, seo-topics, seo-sitemap, seo-pages (heap 12 GB khi chạy cả dist-words) xanh.

## 17. Lô b10–b12 (+750 từ, 2/12/2026)
`ext-queue.mjs 750` → `words/en/vi-b{10,11,12}[a-o].json` (15 phần × 50 từ), soạn rồi rà lại từng từ bằng agent riêng (đồng nghĩa thật, lỗi `mis` là lỗi người học thật, vi khớp en, IPA Mỹ; mỗi phần sửa 16–35/50 từ). **Số đo dựng thật:** URL words index được 8.064 → 8.737 (en 2.108 → 2.413, vi 2.006 → 2.374); pool-ext 3.000 từ; dist 15.758 file (trần cổng 18.000). Cổng dict-add, dict-pages, seo-topics, seo-sitemap, seo-pages xanh.

## 18. Lô b13–b15 (+750 từ, 2/12/2026)
`ext-queue.mjs 750` → `words/en/vi-b{13,14,15}[a-o].json`, mỗi phần 50 từ do một agent soạn rồi tự rà theo cùng tiêu chí §16 (đồng nghĩa thật, lỗi `mis` thật, IPA Mỹ, vi khớp en; mỗi phần sửa 3–25 từ). **Số đo dựng thật:** URL words index được 8.737 → 9.311 (en 2.413 → 2.666, vi 2.374 → 2.695); pool-ext 3.750 từ; dist 17.258 file (trần cổng 18.000) → lô kế tiếp phải chuyển en/vi sang R2 (§13) hoặc nâng trần có kiểm soát trước. Cổng dict-add, dict-pages, seo-topics, seo-sitemap, seo-pages xanh.

## 19. Lô b16–b18 (+750 từ, 3/12/2026)
`ext-queue.mjs 750` → `words/en/vi-b{16,17,18}[a-o].json`, 15 phần × 50 từ, mỗi phần một agent soạn + tự rà (cùng tiêu chí §16–§18), `check.py` OK 15/15. **Số đo (build-web.sh thật):** words index 9.311 → 9.631 (en 2.666 → 2.817, vi 2.695 → 2.864; lô thấp điểm hơn nên ít từ qua ngưỡng độ dày); dist 13.972 → 14.726 file (trần 18.000; vi đã ở R2, §13). Lô sau: chỉ en còn tăng dist (~+750/lô).

## 20. Lô b19–b21 (+750 từ, 3/12/2026)
`ext-queue.mjs 750` → `words/en/vi-b{19,20,21}[a-o].json` (15 phần × 50, agent soạn + tự rà, `check.py` OK 15/15). Đo lại trên main thật (build-web.sh, sau #2788): words index 9.631 (en 2.817, vi 2.864), dist 14.733 file. **Sau lô (build thật):** words index 9.631 → 10.098 (en 2.817 → 3.029, vi 2.864 → 3.119); dist 14.733 → 15.483 file (trần 18.000, còn 2.517). Test `dict-pages` sửa: chọn trang đầu KHÔNG thuộc pool (trang pool có rank 1e9, 'ability' vào pool làm test lệch).

## 21. Lô b22–b24 (+719 từ, 3/12/2026)
`ext-queue.mjs 750` chỉ còn 721 từ chưa dùng (bỏ make, see: đã có trang top-N, thêm đồng nghĩa làm trang vi vượt 16 KB gzip trên Node 22) (kho xếp hạng cạn) → `words/en/vi-b{22,23,24}[a-o].json` (15 phần: 14×50 + 21, agent soạn + tự rà, `check.py` OK 15/15). **Số đo (build-web.sh thật):** sitemap words en 3.029 → 3.370, vi 3.119 → 3.464; pool-ext 5.250 → 5.969 từ; dist 15.483 → 16.209 file (trần 18.000, còn 1.791). Kho từ đã hết: lô kế tiếp cần nguồn từ mới (mở rộng lexicon) trước khi soạn.

## 22. Lô b25–b27 (+750 từ, 3/12/2026)
Nguồn mới: cổng từ đồng gốc (docs/SEO-ARCH.md §4c, `content/dict/add/cognates.json`) mở hàng đợi ext 2 → 1.042 từ. `words/en/vi-b{25,26,27}[a-o].json` (15 × 50, agent soạn + tự rà, `check.py` OK 15/15). **Số đo (build-web.sh thật):** sitemap words en 3.370 → 3.790, vi 3.464 → 3.934; pool-ext 5.969 → 6.719; dist 16.209 → 16.988 file (trần 18.000, còn 1.012 → đây là lô cuối trước ngưỡng headroom 1.000; lô sau cần chuyển en sang R2 như vi, §13).

## 19. Gói MUSE CHỮ đợt 18 – làm giàu EN theo NGSL/AWL (19/12/2026)
`node scripts/muse/pack-enrich.mjs <ra> 300` → `MUSE-CHU_d18_enrich-en_300.zip` (6 phần × 50 từ từ `enrich-queue.mjs`, từ NGSL/AWL xếp trước, BRIEF.md tiếng Việt, mẫu). Muse trả `answers/part-NN.json`; nạp: `node scripts/muse/ingest-enrich.mjs <zip|thư-mục> --write` → `content/dict/enrich/en-b29NN.json` + chạy cổng `dict-enrich --lang en` (đỏ → tự gỡ lô). Test: `scripts/test/muse-enrich-pack.mjs` (ngưỡng brief = ngưỡng cổng). Bài đọc B1–C1 (60) và hội thoại A2–C1 (120) đã đủ từ đợt 16/17 → không soạn thêm.
