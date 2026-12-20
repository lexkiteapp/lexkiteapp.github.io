#!/usr/bin/env bash
# Build bản web tối ưu vào dist/: rút gọn (minify) JS/CSS bằng esbuild, giữ nguyên cấu trúc file (script cổ điển, không bundle)
bash "$(dirname "$0")/build-i18n.sh"
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=${LK_NODE_HEAP_MB:-5120}"  # macos-15 (7 GB): mặc định V8 ~2 GB → build-seo-pages… hết heap (iOS E2E đỏ từ 2/12, store-build-ios cùng đường)
node scripts/i18n-pack.mjs >/dev/null  # gói dịch sinh từ nguồn i18n/ui NGAY lúc build: site đúng dù bot gen-sync chưa kịp commit sau khi gộp (PR không commit bản sinh)
node scripts/build-notes.mjs
node scripts/build-cando.mjs  # đề Can-do hằng tháng content/cando/monthly → web/cpack/cando (#/cando, docs/specs/cando-monthly.md): site đúng dù quên chạy sau khi thêm đề
[ -d node_modules/terser ] || npm ci --no-audit --no-fund --ignore-scripts >/dev/null  # build-landing cần terser (devDep gốc, bản khóa 938821c2e) – workflow mobile/iOS chỉ cài mobile/ → android.yml đỏ từ 27/10
node scripts/build-landing.mjs  # trang giới thiệu tĩnh / + /<lang>/ (app học ở /app/)
rm -rf dist && cp -R web dist
node scripts/app-loader.mjs dist/app/index.html  # bản web: JS khung app nạp SAU lần vẽ đầu (LCP mobile) – web/app/index.html giữ <script defer> cho add-on/app di động/test
node scripts/lexicon/shards.mjs --out dist  # mảnh kho từ + mục lục (docs/LEXICON.md §Mảnh) – sinh lúc build, không commit
rm -rf dist/audio  # âm thanh phục vụ từ CDN riêng lexkiteapp.github.io (workflow pages.yml) → gói Cloudflare nhẹ, trả chỗ cho blog
# Dùng cache npm riêng (tránh lỗi quyền của ~/.npm)
export npm_config_cache="${TMPDIR:-/tmp}/lexkite-npm-cache"
FILES=$(cd web && find js css cpack sw.js -type f \( -name '*.js' -o -name '*.css' \) | sort)
before=$(cd web && cat $FILES | wc -c)
(cd web && npx -y esbuild@0.24.0 $FILES --minify --charset=utf8 --log-level=warning --outdir=../dist --outbase=. --allow-overwrite)
# Phiên bản bộ nhớ đệm (service worker) theo NỘI DUNG: ai đẩy code (phiên chính, phiên phụ, bot dịch) cũng tự làm mới cache người dùng
after=$(cd dist && cat $FILES | wc -c)
gz=$(cd dist && cat $FILES | gzip -9 | wc -c)
echo "✓ dist/: JS+CSS $((before/1024))KB → $((after/1024))KB (gzip ~$((gz/1024))KB tổng; trang đầu chỉ tải phần lõi)"
# Tương thích bản native ĐÃ CÀI (iOS 1.0 / Android 1.0.x tải js/usage/*.js theo đường dẫn cũ, không qua manifest): giữ bản sao không băm ở dist/js/usage (chỉ dist; web/js đã gọn). Bỏ khi bản native tối thiểu đã đọc cpack/manifest.json.
mkdir -p dist/js/usage && cp web/cpack/usage/*.js dist/js/usage/
# BY3 (cùng lý do): kho từ + dữ liệu viết bản native cũ tải theo js/lib, js/write
mkdir -p dist/js/lib dist/js/write && cp web/cpack/lib/topics-more.js web/cpack/lib/office.js web/cpack/lib/paraphrase-data.js dist/js/lib/ && cp web/cpack/write/gt-letters.js web/cpack/write/task1-more2.js dist/js/write/
node scripts/build-cpack.mjs dist  # gói nội dung /cpack: đặt tên theo mã băm + sửa tham chiếu trong js (sau minify, TRƯỚC mã băm khung app)
node scripts/build-hash.mjs dist  # JS/CSS: bản sao /h/<tên>.<băm>.<đuôi> (immutable 1 năm, web/_headers) + trỏ tham chiếu; file gốc giữ nguyên – docs/PERF-SCROLL.md › Tải trang
H=$(node scripts/lib/sw-version.mjs web --stamp dist/sw.js)  # hash nội dung khung app (nguồn duy nhất, các bộ canh deploy dùng chung); web/sw.js giữ CACHE cố định – không bump tay
grep -q "lexkite-[0-9]*-$H" dist/sw.js && echo "✓ sw cache: …-$H" || { echo "✗ không gắn được phiên bản cache vào dist/sw.js"; exit 1; }

node scripts/build-seo.mjs && node scripts/build-samples.mjs && node scripts/build-samples-en.mjs && node scripts/build-ads.mjs && node scripts/build-blog.mjs && node scripts/build-video-pages.mjs && node scripts/build-seo-pages.mjs && node scripts/build-tools.mjs && node scripts/build-seo-verbs.mjs && node scripts/build-authority.mjs && node scripts/build-sitemap-index.mjs || { echo "✗ bước sinh trang tĩnh lỗi"; exit 1; }
node scripts/test/theme-switch.mjs dist  # mọi trang tĩnh đã dựng: chống nháy + luật tối/sáng data-theme + nút giao diện (không có → không deploy)
node scripts/build-csp.mjs dist  # /app/: CSP script-src không 'unsafe-inline' – băm script nội tuyến của dist/app/index.html CUỐI (sau app-loader/build-hash), ghi dist/_headers (P1-5)
# Giới hạn Cloudflare Pages miễn phí: 20.000 file/lần deploy → cảnh báo sớm (xem docs/SEO-PLAN.md §12)
n=$(find dist -type f | wc -l | tr -d ' ')
if [ "$n" -gt 18000 ]; then echo "✗ dist có $n file (> 18.000 – cổng an toàn docs/SEO-ARCH.md, sát giới hạn 20.000 của Cloudflare Pages) – chuyển blog sang shard riêng theo §12" >&2; echo "  nhiều file nhất (2 cấp thư mục):" >&2; (cd dist && find . -type f | awk -F/ '{print $2 "/" (NF>2 ? $3 : "")}' | sort | uniq -c | sort -rn | sed -n 1,12p) >&2; exit 1; fi
[ "$n" -gt 15000 ] && echo "⚠ dist có $n file – đã quá 75% giới hạn 20.000 file của Cloudflare Pages, lên kế hoạch tách shard (§12)" || echo "✓ dist: $n file (giới hạn Pages 20.000)"
