# Spec: trang /words noindex của ngôn ngữ R2 dựng động từ shard trên Pages (3/12/2026)

> TL;DR: Giữ nguyên mọi URL + link nội bộ. Trang **noindex** của 14 ngôn ngữ R2 không còn là file html trên R2: build ghi phần `<main>` của chúng vào shard NDJSON tĩnh trên Pages (theo chữ cái đầu), Function ghép với khung trang của ngôn ngữ. R2 chỉ giữ trang index được → giảm ~3 GB khi guard cho phép xoá. Không ghi R2, không thêm lượt Functions.

## Vì sao
R2 90,4 % (9,04/10 GB, guard đóng băng 2/12). Bucket `lexkite-words` ≈ 100k html (~55 KB/trang), ~60 % là trang noindex (vi: 4.760/8.219) nhưng chúng được link dày (hub /vi/words/ trỏ 4.759 trang; 13,5 % link trong trang index) → không được xoá (No cuts) mà cũng không nên chiếm R2.

## Thiết kế
1. **Build** (`build-seo-pages.mjs`, ngôn ngữ R2): trang index → `dist-words/` như cũ. Trang noindex → dòng NDJSON `{"s":slug,"t":title,"d":desc,"m":<main html>,"h":hreflang}` vào `dist/<lang>/words/_n/<0..7>.ndjson` (8 shard/ngôn ngữ theo FNV-1a(slug) mod 8; dòng 0 = khung chung head/CSS/header/footer với chỗ trống U+E000, dòng sau = `{"s":slug,"v":[giá trị]}`; build kiểm khứ hồi từng trang, không tách được → dòng nguyên trang `{"s","f"}`, > 1 % → build đỏ). Không tạo file html.
2. **Function** (`functions/[lang]/words/[[path]].js`): R2 không có khoá (hoặc R2 trả null) → `env.ASSETS.fetch` shard theo băm slug (asset tĩnh: không tính lượt, không tốn R2) → dò dòng theo byte (nhảy `\n` bằng `indexOf` gốc, chỉ giải mã dòng khớp + khung: CPU ≪ 10 ms) → parse 1 dòng → ghép khung → 200 + `X-Robots-Tag: noindex` + meta noindex, cache như cũ. Không thấy → `context.next()` (404 như cũ). Vẫn 1 lượt Function/lượt xem như hiện nay (ngôn ngữ R2 đã đi qua Function).
3. **Sync** (`words-r2-sync.mjs`): chỉ đẩy trang index được; sổ `words-r2-present` (§4d) giữ đúng tập trên R2.
4. **Dọn R2**: xoá html noindex cũ chỉ khi guard cho phép (không gỡ đóng băng, dùng đường xoá riêng có cổng `r2Frozen`), sau khi đo live 200 cho mẫu trang noindex.

## Tài nguyên
dist +14 × 8 = **112 file** (khung nằm trong dòng 0 mỗi shard, không file riêng; `_routes.json` exclude `/<lang>/words/_n/*` để truy cập thẳng shard không tốn lượt Function). Dung lượng shard ≈ 4.700 × ~12 KB ≈ 55 MB/ngôn ngữ (gzip trên đường truyền; mỗi shard ≤ 20 MiB, build đỏ nếu vượt). R2: −~3 GB sau dọn. Functions: +0 lượt. Ghi R2: 0.

## Cổng / test
- `scripts/test/words-noindex-dyn.mjs`: Function với ASSETS giả → 200 + noindex + ≤ 16 KB gz + canonical/hreflang đúng; slug lạ → next(); shard thiếu → next(); không 5xx.
- Build: mọi trang noindex ngôn ngữ R2 có đúng 1 dòng shard; mọi link nội bộ `/<lang>/words/<slug>` trỏ tới trang index (R2) hoặc dòng shard.
- Đo live sau deploy: mẫu 40 URL noindex → 200.

## Rủi ro
Functions ~97k/100k lượt/ngày (2/12) – không đổi vì không thêm lượt, nhưng sát trần là rủi ro riêng (cầu dao `WORDS_R2=0`). Shard lớn tải chậm lần đầu → cache biên `s-maxage=3600`.

## Không làm
Không đổi URL, không xoá trang, không ghi R2 khi đóng băng, không hạ ngưỡng index.
