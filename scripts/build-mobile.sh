#!/usr/bin/env bash
# Build app Android/iOS từ chính bản web (1 bộ mã): web → dist → mobile/www → cap sync (android/, ios/)
set -euo pipefail
cd "$(dirname "$0")/.."
[[ "${1:-}" == "--skip-web" ]] || NO_HASH=1 ./scripts/build-web.sh  # app gốc: tài nguyên nằm sẵn trong gói → không cần bản /h/ (tránh gấp đôi dung lượng app)
mkdir -p mobile/www
# Trong app gốc không dùng service worker (tài nguyên đã nằm sẵn trong app) → bỏ sw.js
# Mã chỉ trang quản trị (admin.js, admin-*.js, lib/dist-rules.js, vendor/jsvectormap) không vào app – khóa bởi scripts/test/js-budget.mjs (adminOnlyDeps)
# js/i18n/en/ PHẢI có trong app: nhóm dịch tải lười (usage, report, anki, share, export, account…) – thiếu → trang Cách dùng từ trắng, các hộp thoại hiện tiếng Việt
# Trang SEO tiếng Việt ở gốc (samples, tu-vung, ngu-phap, viet-thu, phat-am, og, screenshots ≈ 8 MB nén) cũng KHÔNG vào app: hubs.js trỏ URL tuyệt đối tới lexkite.com, khối <!--base--> (có href /tu-vung/) bị bỏ khỏi www/index.html – aab 86 MB > trần 85 (24/11)
# Trang tĩnh SEO theo ngôn ngữ (dist/<mã>/words|vocabulary|samples|blog|… ~190 MB của .aab 225 MB) KHÔNG vào app: app gốc mở lexkite.com cho blog/từ điển/trang giới thiệu
# (hubs.js sameSite=false → URL tuyệt đối; seo-twin tắt trong app). Giữ file HTML ngay dưới /<mã>/ (privacy, terms…). Chỉ loại 15 mã ngôn ngữ – KHÔNG dùng /[a-z][a-z]/ vì trùng js/, ar…
# 9/12: aab 101 MB > trần 85 (#3644). /cinema/ (cảnh nền video 13 MB nén) không trang nào của app nạp; cpack/teacher/motion (clip giáo viên, ~4 MB mp4 không nén thêm) tải từ lexkite.com khi app gốc (photo.js CDN()) – thiếu mạng thì clip tự bỏ, giữ ảnh tĩnh
# 17/12: aab 86 MB > trần 85. Lời giải đề thi dịch (i18n/explain, 14 ngôn ngữ, 22 MB thô ≈ 11,7 MB nén trong .aab) tải lười từ lexkite.com khi app gốc (qengine.js: Capacitor.isNativePlatform) – thiếu mạng thì giữ lời giải gốc
LANG_EX=(); for l in ar de en es fr hi id ja ko pt ru th tr vi zh; do LANG_EX+=(--exclude "/$l/*/"); done
rsync -a --delete --exclude 'sw.js' --exclude 'audio/' --exclude '_headers' --exclude 'admin.html' --exclude 'packs/' --exclude '/samples/' --exclude '/tu-vung/' --exclude '/ngu-phap/' --exclude '/viet-thu/' --exclude '/phat-am/' --exclude '/og/' --exclude '/screenshots/' --exclude 'data/lex/[a-z][a-z]/' --exclude 'js/admin.js' --exclude 'js/admin-*.js' --exclude 'js/lib/dist-rules.js' --exclude 'css/admin.css' --exclude 'js/vendor/jsvectormap/' --exclude 'css/vendor/jsvectormap.min.css' --exclude '/app/' --exclude '/cinema/' --exclude '/cpack/teacher/motion/' --exclude '/i18n/explain/' "${LANG_EX[@]}" dist/ mobile/www/
# Đo cài/kích hoạt quảng cáo Meta (docs/META-ADS.md): mã chỉ-app, KHÔNG nằm trong web/js (web/add-on không tải) – native.js nạp khi có Install Referrer của Meta
cp mobile/meta-attr.js mobile/www/js/meta-attr.js
# App web ở web/app/index.html (bản gốc <script defer> – dist/app/index.html đã đổi sang nạp JS sau lần vẽ đầu chỉ cho web, scripts/app-loader.mjs; dist/index.html là trang giới thiệu tĩnh) → app gốc mở thẳng app học ở www/index.html; bỏ khối <!--base--> (gốc của app là www/)
cp web/app/index.html mobile/www/index.html && perl -0pi -e 's#<!--base-->.*?<!--/base-->##s; s#<!--lkpre-->.*?<!--/lkpre-->##s' mobile/www/index.html
# Đăng nhập gốc (Google/Apple): bật theo file cấu hình Firebase có mặt (GoogleService-Info.plist / google-services.json)
node scripts/mobile-auth-config.mjs
# Quảng cáo AdMob (docs/ADS.md §5): chỉ khi ADS_NATIVE=1 – mặc định app KHÔNG có SDK quảng cáo
node scripts/mobile-ads.mjs
# OTA_ONLY=1: chỉ dựng mobile/www (gói OTA – scripts/ota/release.mjs), không cap sync
[[ "${OTA_ONLY:-}" == 1 ]] && { echo "✓ mobile/www sẵn sàng (OTA_ONLY)"; exit 0; }
cd mobile && npx cap sync >/dev/null && echo "✓ Đã đồng bộ app mobile (android/, ios/) từ bản web mới nhất"
