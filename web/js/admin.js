/* Trang quản trị Lexkite – gọi /api/admin (máy chủ tự kiểm tra email quản trị trong ADMIN_EMAILS).
 * Khung: thanh bên theo nhóm (ngăn kéo trên điện thoại) · đầu trang (tiêu đề, mô tả, nút) · bảng lệnh Ctrl/⌘+K · toast · hộp thoại xác nhận.
 * Đường dẫn #tab giữ nguyên (kể cả #drive/<mục>?…, #keys?…) để mở lại/chia sẻ. Các tab nặng tải lười (js/admin-*.js). */
(() => {
  const $ = s => document.querySelector(s), main = $('#main');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // ---------- Ngôn ngữ trang quản trị: chỉ Tiếng Việt / English (riêng cho admin, không dùng hệ I18N của app) ----------
  // Khóa = chuỗi tiếng Việt nguyên văn; {tên} = chỗ điền; "…@@ngữ cảnh" = cùng chữ Việt nhưng nghĩa Anh khác; [một, nhiều] = số ít/nhiều theo {n}
  let LANG = (() => { try { const v = localStorage.getItem('lk.admLang'); if (v === 'vi' || v === 'en') return v; } catch (e) { /* bỏ qua */ } return /^vi/i.test(navigator.language || '') ? 'vi' : 'en'; })();
  const EN = {
    // Khung, thanh bên, đăng nhập
    'Bỏ qua tới nội dung': 'Skip to content', 'Mở menu': 'Open menu', 'Đóng menu': 'Close menu', 'Đi tới…': 'Go to…', 'Điều hướng quản trị': 'Admin navigation',
    'Tổng quan': 'Overview', 'Phân tích': 'Analytics', 'Quảng cáo': 'Ads', 'Cờ theo nền tảng, công tắc khẩn cấp, doanh thu ước tính, tần suất, cổng giữ chân và đồng ý theo vùng.': 'Per-platform flags, kill switch, estimated revenue, frequency caps, retention guard and consent by region.', 'Người dùng': 'Users', 'Hộp thư': 'Inbox', 'Thông báo': 'Notices', 'Cảnh báo': 'Alerts', 'Báo lỗi': 'Reports', 'Chất lượng': 'Quality', 'Nội dung & Video': 'Content & Video',
    'Video & Social': 'Video & Social', 'Kênh & phân phối': 'Channels & distribution', 'Kênh nhúng cho bài học, kênh mạng xã hội, luật định tuyến và lịch đăng theo kênh.': 'Lesson embed channels, social channels, routing rules and per-channel calendar.', 'Video Studio': 'Video Studio', 'Hệ thống': 'System', 'Phân phối': 'Distribution', 'Hạn mức': 'Quotas', 'Kho Drive': 'Drive storage', 'Khóa API': 'API keys', 'Sổ tài khoản & khóa': 'Accounts & keys', 'Mỗi dịch vụ/khóa thuộc email nào, tài khoản nào, giữ ở đâu (tên biến), hạn và nhắc gia hạn.': 'Which email/account owns each service and key, where it is stored (names only), expiry and renewal reminders.', 'Dịch vụ & API': 'Services & API', 'Cài đặt': 'Settings',
    'Sức khỏe hệ thống, người thật và tác vụ tự động trên một màn hình.': 'System health, real people and automated jobs on one screen.',
    'Lưu lượng trực tiếp, nguồn truy cập, thói quen sử dụng và tăng trưởng.': 'Live traffic, sources, usage habits and growth.',
    'Tài khoản đã đồng bộ: tìm, lọc, xem chi tiết, xuất CSV, xóa dữ liệu theo yêu cầu.': 'Synced accounts: search, filter, inspect, export CSV, delete data on request.',
    'Tin nhắn từ form Liên hệ – trả lời và đánh dấu đã xử lý.': 'Messages from the Contact form – reply and mark as handled.',
    'Gửi thông báo tới chuông 🔔 của người học: soạn, hẹn giờ, chọn đối tượng, thu hồi, xem lượt đọc.': 'Send notices to learners\' 🔔 bell: compose, schedule, target, revoke, view reads.',
    'Tác vụ tự động, lỗi JavaScript từ người dùng và nhật ký quản trị.': 'Automated jobs, JavaScript errors from users and the admin audit log.',
    'Báo lỗi từ người dùng: phân loại, giao việc, phản hồi.': 'User bug reports: triage, assign, reply.',
    'Điểm rà soát tự động hằng ngày và kiểm nghĩa bản dịch.': 'Daily automated review score and translation meaning checks.',
    'Soạn bài, lịch đăng và kênh mạng xã hội (GrabCast).': 'Compose posts, schedule and manage social channels (GrabCast).',
    'Dây chuyền sản xuất video tự động từ kịch bản tới lên lịch.': 'Automated video production pipeline from script to schedule.',
    'Trung tâm video': 'Video hub', 'Đăng & hiệu quả': 'Publishing & results', 'Studio': 'Studio', 'Bước 1 – sản xuất: kịch bản, dựng, QC dựng và kho tài sản.': 'Step 1 – production: scripts, rendering, render QC and the asset library.', 'Bước 2 – duyệt, thư viện, lưu trữ; mỗi clip thấy Drive, bài học nhúng và kênh đã đăng.': 'Step 2 – review, library and archive; every clip shows its Drive copy, lesson embeds and posted channels.', 'Bước 3 – kênh nhúng cho bài học, kênh mạng xã hội, luật định tuyến và lịch theo kênh.': 'Step 3 – lesson embed channels, social channels, routing rules and per-channel calendar.', 'Bước 4 – soạn, duyệt, lịch đăng, bài đã đăng và số liệu mạng xã hội (GrabCast).': 'Step 4 – compose, approve, schedule, published posts and social analytics (GrabCast).', 'Việc cần làm, duyệt, thư viện, sản xuất & QC, kịch bản và kênh đăng cho mọi video ngắn.': 'To-dos, review, library, production & QC, scripts and posting channels for every short video.',
    'Thư viện video': 'Video library', 'Xem mọi short đã dựng (kho riêng lexkite-shorts), lọc, phát thử, chép nội dung đăng và thống kê độ phủ, QA, credit.': 'Browse every rendered short (private lexkite-shorts store): filter, play, copy post text, and coverage, QA and credit statistics.',
    'Backlink, PR & Thương hiệu': 'Backlinks, PR & Brand', 'Bài PR, hồ sơ trỏ về lexkite.com, tên miền na ná, tài khoản mạng xã hội, bản sao chép – tự kiểm hằng ngày.': 'PR posts and profiles linking to lexkite.com, lookalike domains, social accounts, content copies – checked daily.',
    'Hạn mức theo tính năng, cầu dao nhà cung cấp, khóa và danh sách không giới hạn.': 'Per-feature quotas, provider breakers, blocks and the unlimited list.',
    'Kho Google Drive riêng: dung lượng, bản sao, duyệt file, sổ kho.': 'Private Google Drive pool: capacity, replicas, file browser, ledger.',
    'Lưu trữ': 'Storage', 'Dung lượng repo chính và kho media (MB, số tệp), dự báo kho 20k từ, cảnh báo ở 70 %.': 'Main repo and media repo size (MB, files), 20k-word forecast, alerts at 70%.',
    'Kho khóa nhà cung cấp AI & thư – mã hóa, xoay vòng, kiểm tra.': 'AI & mail provider key vault – encrypted, rotated, health-checked.',
    'Dịch vụ đang dùng, tài khoản, gói miễn phí và dung lượng.': 'Services in use, accounts, free tiers and capacity.',
    'Thông báo đầu trang, giới hạn AI, giám sát và lấy mẫu thống kê.': 'Site banner, AI limits, monitoring and analytics sampling.',
    'Trang quản trị Lexkite': 'Lexkite Admin', 'Chỉ tài khoản quản trị được cấp quyền.': 'Authorized admin accounts only.', 'Đăng nhập bằng Google': 'Sign in with Google',
    'Về app': 'Back to app', 'Về trang chủ Lexkite': 'Back to the Lexkite home page', 'Tự động (theo máy)': 'Auto (system)', 'Sáng': 'Light', 'Tối': 'Dark', 'Giao diện: {m} – bấm để đổi': 'Theme: {m} – click to change', 'Đổi giao diện sáng/tối': 'Switch light/dark theme',
    'Đổi ngôn ngữ': 'Change language', 'Ngôn ngữ: Tiếng Việt – bấm để chuyển sang English': 'Language: English – click to switch to Vietnamese', 'Thoát': 'Sign out', 'Thêm': 'More', 'Lọc': 'Filter', 'Lọc · {n} đang bật': ['Filter · {n} active', 'Filter · {n} active'], 'Bộ lọc': 'Filters', 'Xong': 'Done', 'dd/mm/yyyy': 'mm/dd/yyyy',
    'Không có quyền': 'Access denied', 'Không tải được dữ liệu': 'Could not load data', 'Thử lại': 'Retry', 'Tài khoản này không có quyền quản trị': 'This account does not have admin access', 'Đăng nhập bằng tài khoản khác': 'Sign in with a different account', '{e} chưa được cấp quyền quản trị.': '{e} does not have admin access.', 'Đổi tài khoản': 'Switch account',
    'Phiên đăng nhập quản trị đã hết. Đăng nhập lại ngay?': 'Your admin session has expired. Sign in again now?', 'Phiên đăng nhập đã hết – đăng nhập lại rồi thử lại': 'Session expired – sign in again and retry',
    'Cần đăng nhập lại để xác nhận thao tác quan trọng. Đăng nhập lại ngay?': 'Please sign in again to confirm this sensitive action. Sign in now?',
    // Bảng lệnh, toast, hộp thoại, bảng
    'Bảng lệnh': 'Command palette', 'Tìm trang hoặc lệnh…': 'Search pages or commands…', 'Kết quả': 'Results', 'chọn': 'select', 'mở': 'open', 'đóng': 'close', 'Không tìm thấy': 'No matches', 'Trang': 'Pages', 'Lệnh': 'Commands',
    'Kho Drive · Duyệt file': 'Drive storage · Browse files', 'Kho Drive · Sổ kho': 'Drive storage · Ledger', 'Kho Drive · Nhật ký': 'Drive storage · Audit log', 'Tải lại trang này': 'Reload this page',
    'Đổi sang tiếng Anh': 'Switch to English', 'Đổi sang tiếng Việt': 'Switch to Vietnamese',
    'Hủy': 'Cancel', 'Xác nhận': 'Confirm', 'Gõ {t} để xác nhận': 'Type {t} to confirm', 'Sao chép': 'Copy', 'Sao chép {v}': 'Copy {v}', 'Đã sao chép': 'Copied', 'Không sao chép được': 'Could not copy',
    'Không tải được dữ liệu': 'Could not load data', 'Thử lại': 'Retry', 'Tìm trong bảng': 'Search this table', '🔎 Lọc…': '🔎 Filter…', 'Sắp xếp theo {c}': 'Sort by {c}', '{a}–{b} / {n}': '{a}–{b} of {n}',
    'Bỏ thay đổi chưa lưu?': 'Discard unsaved changes?', 'Bạn có thay đổi chưa lưu. Rời trang sẽ mất các thay đổi này.': 'You have unsaved changes. Leaving this page will lose them.', 'Bỏ thay đổi': 'Discard changes', 'Ở lại': 'Stay',
    // Drive (banner toàn cục)
    'Xem Cảnh báo': 'Open alerts', 'Xem Lưu trữ': 'Open storage',
    'Toàn Kho Drive đã dùng {p}% – nối thêm Drive': 'Whole Drive pool is {p}% used – connect another Drive', 'Repo git {r} đã {g} GB (> 2 GB)': 'Git repo {r} is {g} GB (> 2 GB)', 'D1 đã đọc {n} M dòng hôm nay ({p}%) – việc nền tạm dừng': 'D1 has read {n} M rows today ({p}%) – background jobs paused', 'Kho footage: {n} file lỗi/thiếu bản sao (footage-verify)': 'Footage bank: {n} file(s) broken or under-replicated (footage-verify)', 'CI: {n} workflow đỏ trên main trong 24 h – xem issue nhãn ci-failure (bản tin ci-triage)': 'CI: {n} workflows failed on main in 24 h – see issues labelled ci-failure (ci-triage digest)', 'Bản deploy production KHÔNG qua smoke – xem issue ci-failure, khôi phục: docs/ROLLBACK.md': 'Production deploy FAILED smoke – see ci-failure issue, rollback: docs/ROLLBACK.md', 'Sao lưu D1 lỗi hoặc diễn tập khôi phục thất bại – xem docs/ROLLBACK.md': 'D1 backup or restore drill failed – see docs/ROLLBACK.md', 'Sao lưu mã nguồn (git bundle) lỗi – xem docs/ROLLBACK.md': 'Source backup (git bundle) failed – see docs/ROLLBACK.md', 'Lưu bản phát hành (AAB/IPA/zip add-on) lỗi – xem docs/ROLLBACK.md': 'Release archive (AAB/IPA/add-on zip) failed – see docs/ROLLBACK.md', 'CI: {n} workflow tốn runner bất thường – xem issue ‘CI tốn runner bất thường’ (docs/CI-RUNNERS.md)': 'CI: {n} workflow(s) using runners abnormally – see issue ‘CI tốn runner bất thường’ (docs/CI-RUNNERS.md)', 'Cảnh báo hệ thống: {k}': 'System alert: {k}',
    'Tự dọn: Drive {e} đã chuyển {n} file ({g} GB) vào thùng rác': 'Auto-clean: Drive {e} moved {n} files ({g} GB) to trash', 'Tự dọn dừng ở Drive {e} – cần xem lại': 'Auto-clean stopped on Drive {e} – needs review',
    'Drive {e} mất kết nối – bấm Kết nối lại': 'Drive {e} disconnected – click Reconnect', 'Drive {e}: Google không phản hồi {n} lần liên tiếp': 'Drive {e}: Google failed {n} times in a row', 'Drive {e}: tải lên lỗi {n} lần liên tiếp': 'Drive {e}: {n} uploads failed in a row',
    'Drive {e} đã dùng {p}%': 'Drive {e} is {p}% full', 'Toàn kho chỉ còn {g} GB trống': 'Whole pool has only {g} GB free', 'D1: nguồn đọc {r} = {p}% hạn mức Free ngày {d} (ngân sách 10%)': 'D1: read source {r} = {p}% of the Free limit on {d} (budget 10%)', 'Nâng gói Cloudflare 5 USD trước ngày {d}': 'Upgrade Cloudflare to the $5 plan before {d}', 'Xem Hạn mức': 'View quotas', '{n} file chỉ còn 1 bản sao': '{n} file(s) have only 1 copy', '(+{n} cảnh báo khác)': '(+{n} more)', 'Xem Kho Drive': 'Open Drive storage',
    // Đơn vị & thời gian
    '{s} giây': '{s}s', '{m} phút {s} giây': '{m}m {s}s', '{m}p {s}s': '{m}m {s}s', 'vừa xong': 'just now', '{n} phút trước': '{n} min ago', '{n} giờ trước': '{n}h ago', '{n} ngày trước': ['{n} day ago', '{n} days ago'],
    'CN': 'Sun', 'T2': 'Mon', 'T3': 'Tue', 'T4': 'Wed', 'T5': 'Thu', 'T6': 'Fri', 'T7': 'Sat',
    '<15 giây': '<15s', '15–60 giây': '15–60s', '1–3 phút': '1–3 min', '3–10 phút': '3–10 min', '10–30 phút': '10–30 min', '30+ phút': '30+ min', '(trực tiếp)': '(direct)',
    'Chưa có dữ liệu': 'No data yet', 'chưa có dữ liệu': 'no data yet', 'Đang tải…': 'Loading…', 'Đóng': 'Close', 'Tất cả': 'All', 'Hôm nay': 'Today', 'hôm nay': 'today', '{n} ngày': ['{n} day', '{n} days'], '30 ngày': '30 days',
    // Khóa Gemini
    '✨ Khóa Gemini API': '✨ Gemini API keys', '{n} khóa': ['{n} key', '{n} keys'],
    'Nhiều khóa = <b>xoay vòng</b>: khóa hết lượt tự nghỉ 1 giờ và chuyển khóa kế tiếp; hết khóa → tự dùng Cloudflare AI. Thêm khóa từ nhiều tài khoản Google để tăng hạn mức miễn phí.': 'Multiple keys = <b>rotation</b>: a key that hits its quota rests for 1 hour and the next one takes over; when all keys are out, Cloudflare AI is used automatically. Add keys from several Google accounts to raise the free quota.',
    'tạm nghỉ (hết lượt)': 'resting (quota hit)', 'sẵn sàng': 'ready', 'Gỡ khóa': 'Remove key', 'Gỡ khóa …{k}': 'Remove key …{k}', 'Chưa có khóa – AI đang dùng Cloudflare Workers AI.': 'No keys yet – AI is running on Cloudflare Workers AI.',
    'Cách lấy khóa miễn phí': 'How to get a free key', 'Mở {link} (đăng nhập Google)': 'Open {link} (sign in with Google)', 'Bấm <b>Create API key</b> → sao chép': 'Click <b>Create API key</b> → copy it', 'Dán vào ô dưới → <b>{b}</b>': 'Paste it below → <b>{b}</b>',
    'Dán khóa AIza… hoặc AQ.…': 'Paste an AIza… or AQ.… key', 'Hiện/ẩn khóa': 'Show/hide key', 'Thêm khóa': 'Add key', 'Khóa API Gemini': 'Gemini API key',
    '🔒 {n} khóa sẵn sàng. Khóa chỉ máy chủ dùng (chấm bài, duyệt bản dịch), chỉ hiện 4 ký tự cuối. Gỡ khóa cần đăng nhập trong 15 phút gần nhất.': '🔒 {n} ready. Keys are used only by the server (grading, translation review) and only the last 4 characters are shown. Removing a key requires a sign-in within the last 15 minutes.',
    'Hãy dán khóa trước.': 'Paste a key first.', '⏳ Đang kiểm tra với Google…': '⏳ Checking with Google…', '✓ Đã thêm khóa …{k} (tổng {n} khóa)': '✓ Added key …{k} ({n} total)', 'Không lưu được': 'Could not save', 'Gỡ khóa …{k}?': 'Remove key …{k}?', '✓ Đã gỡ khóa': '✓ Key removed',
    'AI sẽ không dùng khóa này nữa.': 'AI will stop using this key.',
    // Biểu đồ
    '{h}h: {n} phiên': '{h}:00 – {n} sessions', '{d}: {f} mới · {b} quay lại': '{d}: {f} new · {b} returning', 'Khách mới': 'New visitors', 'Quay lại': 'Returning',
    'PWA (web đã cài)': 'PWA (installed web)', 'Add-on Chrome': 'Chrome add-on', 'App (cũ)': 'App (legacy)',
    'Lượt xem và khách 14 ngày qua': 'Views and visitors, last 14 days', '{d}: {v} lượt xem · {u} khách': '{d}: {v} views · {u} visitors', 'Lượt xem': 'Views', 'Khách': 'Visitors', 'Lượt xem (trục trái)': 'Views (left axis)', 'Khách (trục phải)': 'Visitors (right axis)', 'Hôm nay (đến giờ)': 'Today (so far)', 'Phiên theo ngày: {r}': 'Sessions per day: {r}',
    // Tổng quan
    'Cập nhật {t}': 'Updated {t}', 'Làm mới': 'Refresh', 'Tải lại số liệu': 'Reload data', 'Người thật': 'Real people', 'Học viên': 'Learners', 'Vận hành': 'Operations',
    'Người thật hôm nay': 'Humans today', 'Người thật 7 ngày': 'Humans · 7 days', 'Người thật 30 ngày': 'Humans · 30 days', 'thiết bị khác nhau': 'unique devices', 'hôm qua': 'yesterday', '7 ngày trước đó': 'previous 7 days', '30 ngày trước đó': 'previous 30 days',
    'so với {v}: {n}': 'vs {v}: {n}', 'Đang online': 'Active now', 'tín hiệu trong 5 phút qua': 'signal in the last 5 minutes', 'Đăng nhập hôm nay': 'Signed-in today', '7 ngày: {a} · 30 ngày: {b}': '7 days: {a} · 30 days: {b}',
    'Học viên đăng ký': 'Registered learners', '+{n} / 7 ngày': '+{n} / 7 days', 'Gắn kết (DAU / MAU)': 'Stickiness (DAU / MAU)', 'Chuẩn EdTech ≥ 25%': 'EdTech benchmark ≥ 25%',
    'Thẻ đã ôn': 'Cards reviewed', 'Chưa đo – cần sự kiện ôn thẻ trong thống kê': 'Not tracked yet – needs a review event in analytics',
    'Giọng đọc 7 ngày: {s} % giọng máy ({n} lượt) – file Kokoro {f} · Kokoro trên máy {k} · giọng máy {sys}': 'Voice 7 days: {s}% device voice ({n} plays) – Kokoro files {f} · on-device Kokoro {k} · device voice {sys}', 'lý do giọng máy': 'device-voice reasons', 'Lỗi JS (24 giờ)': 'JS errors (24h)', '{n} loại': ['{n} type', '{n} types'], 'Không có lỗi': 'No errors', 'Phiên tự động đã loại': 'Bot sessions excluded', 'bot, CI, quản trị – hôm nay': 'bots, CI, admins – today',
    'Tin nhắn chưa xử lý': 'Open messages', 'Sạch hòm thư': 'Inbox zero', 'Chờ trả lời': 'Awaiting reply', 'Điểm chất lượng': 'Quality score', 'Đạt chuẩn': 'Meets standard', 'Dưới chuẩn': 'Below standard', 'chưa chạy': 'not run yet',
    'Khóa Gemini API': 'Gemini API keys', '{n} sẵn sàng': '{n} ready', 'Chưa thiết lập': 'Not set up', 'D1: {p}% dung lượng': 'D1: {p}% storage used',
    'Tác vụ cần chú ý': 'Jobs needing attention', 'Tác vụ tự động (GitHub Actions)': 'Automated jobs (GitHub Actions)', 'Toàn bộ cảnh báo & nhật ký →': 'All alerts & logs →',
    'Đang chạy…': 'Running…', 'Bỏ qua': 'Skipped', 'Đang chờ': 'Queued', 'Thành công': 'Success', 'Cảnh báo@@status': 'Warning', 'Cần chú ý': 'Needs attention', 'Chưa có tác vụ': 'No jobs yet',
    // Trực tiếp
    '⏸ Tạm dừng tự cập nhật (không thao tác 10 phút) – di chuột để tiếp tục': '⏸ Auto-refresh paused (no activity for 10 min) – move the mouse to resume',
    'Hạn mức đọc hôm nay sắp cạn – mục này tạm nghỉ tới 07:00 (giờ VN).': "Today's read quota is nearly used – this section pauses until 00:00 UTC.",
    'Đang hiện số liệu đệm để giữ hạn mức đọc D1 cho người học – tự trở lại bình thường sau 07:00 (giờ VN).': 'Showing cached numbers to keep D1 read quota for learners – back to normal after 00:00 UTC.',
    'Lưu lượng trực tiếp': 'Live traffic', 'Live · tự cập nhật 30s · {t}': 'Live · auto-refresh 30s · {t}', 'Lấy mẫu {p}% – số thực ≈ × {x}': 'Sampling {p}% – actual ≈ × {x}',
    'Đang online <small>(5 phút)</small>': 'Online now <small>(5 min)</small>', 'khách có tín hiệu gần đây': 'visitors with recent activity', 'Lượt xem hôm nay': 'Views today', '{n} phiên': ['{n} session', '{n} sessions'],
    'Khách hôm nay': 'Visitors today', 'Trang/khách': 'Pages/visitor', 'Thời gian TB': 'Avg. time', 'mỗi phiên hôm nay': 'per session today', 'Tổng lượt xem': 'Total views', '{n} khách từ trước đến nay': '{n} visitors all-time', '14 ngày qua': 'Last 14 days',
    'Quốc gia hôm nay': 'Countries today', 'Đang xem': 'Viewing now', 'Không ai online trong 5 phút qua': 'Nobody online in the last 5 minutes', 'Trang xem nhiều hôm nay': 'Top pages today',
    'Theo trang vào đầu tiên (chưa có số lượt xem từng trang).': 'Based on landing pages (per-page views not available yet).', 'Nguồn giới thiệu hôm nay': 'Referrers today', 'Chủ yếu truy cập trực tiếp': 'Mostly direct traffic',
    'Trang xem nhiều · 7 ngày': 'Top pages · 7 days', 'Nền tảng': 'Platforms', 'Nền tảng': 'Platform', 'Nền tảng@@h': 'Platforms', 'Web (trình duyệt)': 'Web (browser)', 'App iOS': 'iOS app', 'App Android': 'Android app', 'Tỉ lệ': 'Share', 'Tổng thiết bị': 'All devices', 'Bản dev/preview': 'Dev/preview builds', 'Tổng': 'Total',
    'Thiết bị theo nền tảng: hôm nay, 30 ngày và % trong tổng thiết bị 30 ngày': 'Devices by platform: today, 30 days and % of all devices in 30 days',
    'PWA = web đã cài lên máy · Add-on = tiện ích Chrome': 'PWA = installed web app · Add-on = Chrome extension',
    'Đếm thiết bị khác nhau (mã ẩn danh của trình duyệt/app) có ít nhất 1 phiên người thật; đã loại bot và tài khoản quản trị. Hôm nay = từ 00:00 giờ Việt Nam (UTC+7). 30 ngày = 30 ngày gần nhất tính cả hôm nay, cập nhật 10 phút/lần. % = phần trong tổng thiết bị 30 ngày.': 'Counts distinct devices (anonymous browser/app ID) with at least one human session; bots and admin accounts are excluded. Today = since 00:00 Vietnam time (UTC+7). 30 days = the last 30 days including today, refreshed every 10 min. % = share of all devices in 30 days.',
    '{n} thiết bị dùng từ 2 nền tảng trở lên: có mặt ở mỗi dòng đó nhưng chỉ tính 1 lần ở Tổng, nên cộng các dòng sẽ lớn hơn Tổng.': ['{n} device used 2+ platforms: it appears in each of those rows but counts once in the total, so the rows add up to more than the total.', '{n} devices used 2+ platforms: they appear in each of those rows but count once in the total, so the rows add up to more than the total.'],
    'Tổng tạm = cộng các dòng (máy chủ chưa gửi số thiết bị khác nhau).': 'Total is the sum of rows for now (the server has not sent the distinct-device count yet).',
    '{c} quốc gia · {n} khách': '{c} countries · {n} visitors', ' · {n} không rõ': ' · {n} unknown', 'Ít': 'Few', 'Nhiều khách': 'Many visitors', '{c} – {n} khách hôm nay': '{c} – {n} visitors today', 'Không tải được bản đồ – danh sách quốc gia:': 'Map failed to load – country list:',
    // Phân tích
    'Khoảng thời gian (phần Chi tiết)': 'Date range (Details section)', 'Đang lấy mẫu {p}% người dùng – số phiên/người thực tế ≈ số dưới đây × {x}; tỉ lệ % và trung bình giữ nguyên.': 'Sampling {p}% of users – actual sessions/users ≈ figures below × {x}; percentages and averages are unaffected.',
    'Trực tiếp · hôm nay': 'Live · today', 'Khách theo quốc gia · hôm nay': 'Visitors by country · today', 'Bản đồ khách theo quốc gia hôm nay': 'Map of visitors by country today', 'Không tải được số liệu trực tiếp.': 'Could not load live data.', 'Chi tiết · {r}': 'Details · {r}',
    'Phiên truy cập': 'Sessions', 'Khách (thiết bị)': 'Visitors (devices)', '{n} phiên/khách': '{n} sessions/visitor', 'Thời gian TB/phiên': 'Avg. time/session', 'Trang/phiên': 'Pages/session', 'Khách quay lại': 'Returning visitors',
    'Core Web Vitals người dùng thật · p75': 'Real-user Core Web Vitals · p75', 'Nhóm': 'Group', 'Phiên': 'Sessions', 'Theo trang vào đầu tiên': 'By landing page', 'Trang × thiết bị': 'Page × device',
    'Mốc “Tốt”: LCP ≤ 2,5 s · INP ≤ 200 ms · CLS ≤ 0,1 (màu theo p75; % = phiên đạt “Tốt” · số mẫu). Đo bằng web-vitals tự host, đi chung beacon phiên, tính từ ngày triển khai.': '“Good”: LCP ≤ 2.5 s · INP ≤ 200 ms · CLS ≤ 0.1 (colour by p75; % = sessions rated “Good” · samples). Measured with self-hosted web-vitals on the existing session beacon, counted from rollout day.',
    'Thoát ngay (&lt;15 giây, 1 trang)': 'Bounce (&lt;15s, 1 page)', 'LCP thật (tốc độ hiện nội dung)': 'Real-user LCP (content load speed)', 'p75 · {p} phiên đạt “Tốt” (≤ 2,5 s)': 'p75 · {p} of sessions “Good” (≤ 2.5 s)',
    'Nhóm CPM cao': 'High-CPM group', 'Việt Nam': 'Vietnam', 'Nhóm CPM cao (giả định)': 'High-CPM group (assumed)', 'Nước khác': 'Other countries', 'Khách thật trong khoảng đã chọn, đã loại bot và tài khoản quản trị. Danh sách nước: functions/api/_cpm.js.': 'Real visitors in the selected range, excluding bots and admin accounts. Country list: functions/api/_cpm.js.', 'Khách từ ngoài vào trang tĩnh': 'Outside visitors to static pages', 'Nước của khách từ ngoài': 'Their countries', 'Loại trang họ vào': 'Page type they landed on', 'Chưa có lượt nào.': 'No visits yet.',
    'Phiên theo ngày': 'Sessions per day', 'Nguồn truy cập': 'Traffic sources', 'Quốc gia': 'Countries', 'Trang vào đầu tiên': 'Landing pages', 'Tần suất (số phiên mỗi khách)': 'Frequency (sessions per visitor)', '{k} lần': '{k}×',
    'Thiết bị': 'Devices', 'Ngôn ngữ giao diện': 'UI language', 'Thói quen sử dụng': 'Usage habits', 'Giờ cao điểm (giờ Việt Nam)': 'Peak hours (Vietnam time)', 'Ngày trong tuần': 'Day of week', 'Thời lượng phiên': 'Session length',
    'Tăng trưởng': 'Growth', 'Khách mới & khách quay lại theo ngày': 'New vs. returning visitors per day', 'Tài khoản đăng ký mới': 'New sign-ups', 'Chưa có đăng ký mới trong khoảng này': 'No new sign-ups in this range',
    'Thống kê ẩn danh tự xây: không cookie, không lưu IP; quốc gia do Cloudflare xác định. Chỉ tính người thật: loại bot, máy chủ đám mây (CI GitHub, máy ảo Android/iOS), header CI, chế độ sandbox và tài khoản quản trị. "Hôm nay" theo giờ Việt Nam (UTC+7).': 'Self-hosted anonymous analytics: no cookies, no stored IPs; country comes from Cloudflare. Humans only: bots, cloud servers (GitHub CI, Android/iOS emulators), the CI header, sandbox mode and admin accounts are excluded. "Today" is Vietnam time (UTC+7).',
    'Đã loại trong khoảng này: {n} phiên.': 'Excluded in this period: {n} sessions.', 'Tự động/bot & quản trị hôm nay: {n} phiên (đã loại)': 'Automation/bots & admin today: {n} sessions (excluded)', 'Ngày theo giờ Việt Nam (UTC+7)': 'Days in Vietnam time (UTC+7)',
    '{n} phiên gửi bù: máy khách giữ lại lúc /api gián đoạn rồi gửi lại (đã cộng vào ngày gốc)': ['{n} late session: held by the browser while /api was down, then re-sent (counted on its original day)', '{n} late sessions: held by browsers while /api was down, then re-sent (counted on their original day)'],
    'CI của mình': 'Our CI', 'App trên máy ảo CI': 'App on CI emulator', 'Bot/công cụ (UA)': 'Bot/tool (UA)', 'Bot đã xác minh': 'Verified bot', 'Máy chủ đám mây': 'Cloud server', 'Không rõ': 'Unknown',
    // Người dùng
    'Xóa vĩnh viễn dữ liệu đồng bộ?': 'Permanently delete synced data?', 'Xóa toàn bộ dữ liệu đồng bộ của {e}. Tài khoản Google không bị ảnh hưởng. Không thể hoàn tác.': 'This deletes all synced data of {e}. The Google account is not affected. This cannot be undone.',
    'Xóa vĩnh viễn': 'Delete permanently', 'Đã xóa dữ liệu của {e}': 'Deleted data of {e}', 'Không xóa được: {e}': 'Could not delete: {e}', '(không tên)': '(no name)', '👑 Quản trị': '👑 Admin', 'Người học': 'Learner', 'Quản trị': 'Admin',
    'Ngày tạo': 'Created', 'Hoạt động gần nhất': 'Last active', 'Số lần vào (đồng bộ)': 'Visits (sync)', 'Dữ liệu đồng bộ': 'Synced data', '{b} · {n} phần': ['{b} · {n} part', '{b} · {n} parts'],
    '📚 Học tập': '📚 Learning', 'Chuỗi ngày': 'Streak', 'Ngày đã học': 'Study days', 'Lượt ôn': 'Reviews', 'Từ mới': 'New words', 'Bài luyện': 'Quizzes', 'Bài đọc': 'Readings', 'Phần nghe': 'Listening parts', 'Từ đã nói': 'Words spoken', 'Huy hiệu': 'Badges',
    'Ngày học gần nhất: {d}': 'Last study day: {d}', '🗂️ Tài liệu đồng bộ': '🗂️ Synced documents', 'Phần': 'Part', 'Dung lượng': 'Size', 'Cập nhật': 'Updated', '({n} gói thẻ)': ['({n} card pack)', '({n} card packs)'], 'Không có dữ liệu đồng bộ': 'No synced data',
    '🗑 Xóa dữ liệu': '🗑 Delete data', '✉️ Gửi email': '✉️ Email', 'Chi tiết người dùng': 'User details',
    'Bị khóa đồng bộ': 'Sync blocked', 'Bị khóa': 'Blocked', 'Nhãn & Ghi chú nội bộ': 'Tags & Internal notes', 'Nhập nhãn mới…': 'New tag…', '+ Thêm nhãn': '+ Add tag', 'Xóa nhãn': 'Remove tag', 'Gợi ý:': 'Suggestions:',
    'Bản sao lưu tiến độ (30 ngày)': 'Progress backups (30 days)', '{n} bản lưu': ['{n} backup', '{n} backups'], 'Thời gian': 'Time', 'Người sao lưu': 'Created by', '↩️ Khôi phục': '↩️ Restore', 'Xuất JSON (GDPR)': 'Export JSON (GDPR)',
    'Khóa đồng bộ': 'Block sync', 'Mở khóa đồng bộ': 'Unblock sync', 'Đặt lại tiến độ': 'Reset progress', 'Khóa tài khoản': 'Block account', 'Mở khóa': 'Unblock', 'Khôi phục': 'Restore',
    'Tài khoản này đang bị khóa đồng bộ. /api/sync sẽ trả 403 khi kéo/đẩy dữ liệu.': 'This account is blocked from syncing. /api/sync will return 403 when pulling/pushing data.',
    '(chưa gắn nhãn)': '(no tags yet)', 'hỗ trợ': 'support', 'giáo viên': 'teacher',
    'Ghi chú riêng của admin về người dùng này (chỉ admin thấy)…': 'Private admin notes about this user (visible to admins only)…',
    'Chưa có bản sao lưu nào. Hệ thống tự động sao lưu dữ liệu trước khi Đặt lại tiến độ.': 'No backups yet. The system automatically creates a backup before resetting progress.',
    'Gửi thông báo': 'Send notice', 'Gửi': 'Send',
    '✅ Mở khóa đồng bộ': '✅ Unblock sync', '⛔ Khóa đồng bộ': '⛔ Block sync', '🗑 Xóa vĩnh viễn': '🗑 Delete permanently',
    'Đã lưu nhãn và ghi chú nội bộ': 'Saved tags and internal notes', 'Lỗi lưu nhãn: {e}': 'Failed to save tags: {e}',
    'Đã xuất toàn bộ dữ liệu GDPR': 'Exported all GDPR data', 'Lỗi xuất dữ liệu: {e}': 'Export error: {e}',
    'Khóa đồng bộ tài khoản?': 'Block sync for this account?', 'Mở khóa đồng bộ tài khoản?': 'Unblock sync for this account?',
    'Khi bị khóa, tài khoản {e} sẽ không thể đồng bộ dữ liệu học tập lên máy chủ.': 'When blocked, {e} cannot sync learning data to the server.',
    'Mở khóa cho phép tài khoản {e} tiếp tục đồng bộ bình thường.': 'Unblocking allows {e} to resume normal syncing.',
    'Đã khóa đồng bộ {e}': 'Blocked sync for {e}', 'Đã mở khóa đồng bộ {e}': 'Unblocked sync for {e}', 'Lỗi: {e}': 'Error: {e}',
    'Đặt lại tiến độ học tập?': 'Reset learning progress?',
    'Toàn bộ thẻ ôn tập, XP, chuỗi ngày của {e} sẽ bị xóa về 0. Hệ thống sẽ tự động lưu 1 bản sao lưu trong 30 ngày.': 'All study cards, XP, and streak of {e} will be reset to 0. The system will automatically save a backup for 30 days.',
    'Đã đặt lại tiến độ và tạo bản sao lưu ({n} tài liệu)': 'Reset progress and created a backup ({n} documents)',
    'Lỗi đặt lại: {e}': 'Reset error: {e}', 'Khôi phục tiến độ học tập?': 'Restore learning progress?',
    'Khôi phục toàn bộ dữ liệu của {e} từ bản sao lưu lúc {t}. Dữ liệu hiện tại sẽ bị ghi đè.': 'Restore all data of {e} from the backup at {t}. Current data will be overwritten.',
    'Đã khôi phục thành công {n} tài liệu': 'Successfully restored {n} documents', 'Lỗi khôi phục: {e}': 'Restore error: {e}',
    '🔎 Tìm email, tên hoặc UID': '🔎 Search email, name or UID', 'Tìm người dùng': 'Search users', 'Vai trò': 'Role', 'Trạng thái': 'Status', 'Hoạt động 7 ngày': 'Active (7 days)', 'Ngủ đông >30 ngày': 'Dormant >30 days', 'Mới 7 ngày': 'New (7 days)',
    'Sắp xếp': 'Sort', 'Mới nhất': 'Newest', 'Tải CSV theo bộ lọc hiện tại (tối đa 5.000 dòng)': 'Download CSV for the current filter (max 5,000 rows)',
    'Quốc gia': 'Country', 'Chưa rõ': 'Unknown', 'Chưa rõ quốc gia': 'Unknown country', 'Tham gia từ': 'Joined from', 'đến ngày': 'to', 'Tham gia sớm nhất': 'Earliest joined', 'Vào nhiều nhất': 'Most visits', 'Bỏ lọc': 'Clear filters',
    '🌍 Người dùng theo quốc gia': '🌍 Users by country', 'Lần đồng bộ gần nhất · bấm để lọc': 'Latest sync · click to filter', '{n} quốc gia': ['{n} country', '{n} countries'], 'xem tất cả trong ô lọc Quốc gia': 'see all in the Country filter',
    '"Chưa rõ" = tài khoản chưa đồng bộ lại từ khi có thống kê quốc gia': '"Unknown" = accounts that have not synced since country stats were added',
    'Tổng người dùng': 'Total users', 'tài khoản đã đồng bộ': 'synced accounts', 'Hoạt động hôm nay': 'Active today', '24 giờ qua': 'last 24 hours', 'Hoạt động 7 / 30 ngày': 'Active 7 / 30 days', '{p}% còn hoạt động trong tháng': '{p}% active this month',
    'tài khoản đăng ký mới': 'new sign-ups', 'Theo nền tảng': 'By platform', 'Lần vào': 'Visits', 'Chi tiết': 'Details', 'Xóa dữ liệu': 'Delete data', 'Không có người dùng khớp bộ lọc': 'No users match the filter', 'Thử bỏ bớt bộ lọc hoặc từ khóa.': 'Try removing some filters or search terms.',
    ' (lọc từ {n})': ' (filtered from {n})', '← Trước': '← Prev', 'Sau →': 'Next →', '⏳ Đang xuất…': '⏳ Exporting…', 'Đã xuất {n} dòng': ['Exported {n} row', 'Exported {n} rows'], 'Lỗi xuất CSV': 'CSV export failed',
    // Hộp thư
    'Chưa xử lý': 'Open', 'Bản sao được chuyển vào support@lexkite.com': 'Copies are forwarded to support@lexkite.com', 'chưa chuyển vào Gmail': 'not forwarded to Gmail', 'Lọc tin nhắn': 'Filter messages',
    'Trả lời bằng Gmail': 'Reply in Gmail', 'Ứng dụng email': 'Email app', 'Mở lại': 'Reopen', '✓ Đã xử lý': '✓ Mark handled', 'Không có tin nhắn': 'No messages', 'Hộp thư trống – mọi tin đã được xử lý.': 'Inbox zero – every message has been handled.',
    'Đã đánh dấu xử lý': 'Marked as handled', 'Đã mở lại tin nhắn': 'Message reopened', 'Mã tin': 'Message ID',
    // Cảnh báo & nhật ký
    'Trạng thái tự động': 'Automated status', 'Xem': 'View', 'Tác vụ': 'Job', 'Kết quả@@run': 'Result', 'Lúc': 'Time',
    'Workflow GitHub (dịch, build Android, âm thanh, blog, đo tốc độ…) · lỗi JS · hộp thư · dung lượng. Email tóm tắt tự động gửi về support khi có mục đỏ.': 'GitHub workflows (translation, Android build, audio, blog, speed tests…) · JS errors · inbox · capacity. A summary email goes to support automatically when anything turns red.',
    'Lỗi JavaScript từ người dùng': 'JavaScript errors from users', 'Xóa tất cả': 'Clear all', 'Lỗi': 'Error', 'Vị trí': 'Source', 'Trang@@path': 'Page', 'Số lần': 'Count', 'Gần nhất': 'Last seen', 'Đã sửa': 'Fixed', 'Không có lỗi 🎉': 'No errors 🎉',
    'Nhật ký quản trị (100 thao tác gần nhất)': 'Admin audit log (last 100 actions)', 'Mọi thao tác ghi/xóa và mọi lần tài khoản lạ cố vào trang quản trị (dòng đỏ). IP được băm, không lưu IP gốc.': 'Every write/delete action and every attempt by an unknown account to open admin (red rows). IPs are hashed; raw IPs are never stored.',
    'Thao tác': 'Action', 'IP (băm)': 'IP (hashed)', 'Nước': 'Country', '⛔ bị từ chối': '⛔ denied', 'Chưa có thao tác': 'No actions yet', 'Xóa toàn bộ nhật ký lỗi?': 'Clear the entire error log?', 'Mọi lỗi JS đã ghi sẽ bị xóa khỏi D1.': 'All recorded JS errors will be removed from D1.',
    'Đã xóa nhật ký lỗi': 'Error log cleared', 'Đã đánh dấu đã sửa': 'Marked as fixed',
    // Chất lượng
    'Điểm chất lượng (lượt rà soát gần nhất)': 'Quality score (latest run)', 'Chuẩn: {s}% · {t}': 'Standard: {s}% · {t}', '14 lượt gần nhất': 'Last 14 runs', '{a}/{b} lượt đạt': '{a}/{b} runs passed',
    '✅ Đạt chuẩn': '✅ Meets standard', '⚠️ Dưới chuẩn – cần xử lý': '⚠️ Below standard – action needed', 'Hạng mục': 'Check', 'Đạt': 'Pass', 'Không đạt': 'Fail', 'Xem chi tiết lượt rà soát →': 'View run details →',
    'Rà soát tự động mỗi ngày 7h sáng: kiểm thử đầy đủ (chính tả, đa ngôn ngữ 14 thứ tiếng, thuật toán FSRS & đồng bộ, giao diện, trợ năng WCAG, lời giải đề thi, liên kết), kiểm tra kiểu, cú pháp workflow, bản live (trang, API, dữ liệu, âm thanh, phiên bản). Không đạt → email cảnh báo 8h sáng.': 'Automated review daily at 7 AM: full test suite (spelling, 14-language i18n, FSRS & sync algorithms, UI, WCAG accessibility, exam answer keys, links), type checks, workflow syntax, and the live site (pages, API, data, audio, version). Any failure → alert email at 8 AM.',
    '🌐 Kiểm nghĩa bản dịch (dịch ngược + AI)': '🌐 Translation meaning check (back-translation + AI)',
    'Cập nhật {t} · "khớp nghĩa" = tỉ lệ câu dịch ngược về tiếng Anh vẫn đúng ý. <b>Duyệt bằng AI</b>: Gemini (xoay vòng các khóa) → hết lượt tự chuyển Cloudflare AI; mỗi lần ≤ 60 câu, bấm tiếp để duyệt phần còn lại.': 'Updated {t} · "meaning match" = share of strings whose back-translation to English keeps the meaning. <b>AI review</b>: Gemini (rotating keys) → falls back to Cloudflare AI when quota runs out; up to 60 strings per run, click again to review the rest.',
    'Ngôn ngữ': 'Language', 'Số câu': 'Strings', 'Khớp nghĩa': 'Meaning match', 'Nghi sai': 'Suspect', '✨ Duyệt bằng AI': '✨ Review with AI', '⏳ Đang duyệt…': '⏳ Reviewing…',
    'đã duyệt {a}/{b} câu nghi sai': 'reviewed {a}/{b} suspect strings', ' · còn {n} (bấm lại để duyệt tiếp)': ' · {n} left (click again to continue)', ' · ✅ xong': ' · ✅ done', '{n} câu sai nghĩa': ['{n} mistranslation', '{n} mistranslations'],
    'Áp dụng tất cả': 'Apply all', 'Tiếng Anh': 'English', 'Bản dịch hiện tại': 'Current translation', 'AI đề xuất': 'AI suggestion', 'Lý do': 'Reason', 'Áp dụng': 'Apply', '✅ Không có câu sai': '✅ No mistranslations',
    'Bản sửa đã áp dụng sẽ tự cập nhật vào app ở lượt dịch đêm.': 'Applied fixes reach the app in the nightly translation run.', '✓ Đã duyệt': '✓ Approved', '✓ Đã duyệt tất cả': '✓ All approved',
    // Dịch vụ
    '☁️ Hạ tầng & dữ liệu': '☁️ Infrastructure & data', '🤖 AI & dịch': '🤖 AI & translation', '📈 Phát hành & tăng trưởng': '📈 Publishing & growth', '🧩 Khác': '🧩 Other', 'Đang dùng': 'In use', 'Chưa dùng': 'Unused',
    'Dịch vụ': 'Services', 'trong hệ thống': 'in the system', 'hoạt động bình thường': 'running normally', 'cần đăng ký / thêm khóa': 'need sign-up or a key', 'Hạn mức sắp đầy': 'Quotas near limit', '≥ 70% gói miễn phí': '≥ 70% of free tier',
    '📊 Dung lượng & hạn mức miễn phí': '📊 Storage & free-tier quotas', '· vàng ≥ 70%, đỏ ≥ 90%': '· yellow ≥ 70%, red ≥ 90%', '🔎 Tìm dịch vụ, tài khoản…': '🔎 Search services, accounts…', 'Tìm dịch vụ': 'Search services', '+ Thêm dịch vụ': '+ Add service', 'Lọc dịch vụ': 'Filter services',
    '🔑 {n} khóa': ['🔑 {n} key', '🔑 {n} keys'], '🔑 chưa có khóa': '🔑 no keys', 'Sửa': 'Edit', 'Sửa {n}': 'Edit {n}', 'Quản lý khóa': 'Manage keys', 'Mở trang quản lý ↗': 'Open console ↗', 'Nâng gói': 'Upgrade',
    'Sửa dịch vụ': 'Edit service', 'Thêm dịch vụ': 'Add service', 'Tên dịch vụ *': 'Service name *', 'Dùng cho': 'Used for', 'Tài khoản / email': 'Account / email', 'Link trang quản lý': 'Console link', 'Link nâng gói': 'Upgrade link',
    'Gói miễn phí / giới hạn': 'Free tier / limits', 'Tên biến khóa (không ghi giá trị)': 'Secret variable name (never the value)', 'Ghi chú': 'Notes', 'Xóa dịch vụ': 'Delete service', 'Lưu': 'Save',
    'Không lưu giá trị khóa ở đây – chỉ ghi tên biến.': 'Don\'t store key values here – only the variable name.', 'Xóa dịch vụ này khỏi danh sách?': 'Remove this service from the list?', 'Chỉ xóa khỏi danh sách quản trị, không ảnh hưởng dịch vụ thật.': 'This only removes it from the admin list; the real service is not affected.',
    'Hãy nhập tên dịch vụ.': 'Enter a service name.', 'Đã lưu dịch vụ': 'Service saved', 'Đã xóa dịch vụ': 'Service deleted', 'Không có dịch vụ khớp bộ lọc': 'No services match the filter',
    // Cài đặt
    'Thông báo đầu trang': 'Site banner', 'Dải thông báo hiện trên đầu web/app cho mọi người dùng.': 'A strip shown at the top of the web app for everyone.',
    'Nội dung thông báo': 'Banner text', 'Để trống = tắt thông báo.': 'Leave empty to turn the banner off.', 'Liên kết kèm theo': 'Banner link', 'Không bắt buộc – phải bắt đầu bằng https://': 'Optional – must start with https://',
    'Kiểu thông báo': 'Banner style', 'Thông tin': 'Info', 'Cảnh báo@@lvl': 'Warning', 'Thành công': 'Success', 'Xem trước': 'Preview', 'Thông báo đang tắt': 'Banner is off',
    'Hiện trên web/app sau tối đa 1 giờ (bộ đệm cấu hình).': 'Appears on web/app within 1 hour (config cache).',
    'Giới hạn AI': 'AI limits', 'Số lượt chấm bài viết/nói bằng AI mỗi ngày.': 'Daily AI grading for writing/speaking.',
    'Người dùng đã đăng nhập': 'Signed-in users', 'Khách (chưa đăng nhập)': 'Guests (not signed in)', 'Trần toàn hệ thống': 'System-wide cap', 'lượt/người/ngày': 'per user/day', 'lượt/khách/ngày': 'per guest/day', 'lượt/ngày': 'per day',
    'Nếu tab Hạn mức đã đặt hạn mức cho tính năng "ai", giá trị ở đó được ưu tiên.': 'If the Quotas page sets a quota for the "ai" feature, that value takes precedence.',
    'Khóa cũ – trần chung hiện do cầu dao nhà cung cấp ở tab Hạn mức quản lý.': 'Legacy key – the global cap is now managed by the provider breaker on the Quotas page.',
    'Giám sát': 'Monitoring', 'Khi nào gửi cảnh báo tự động.': 'When automatic alerts fire.', 'Ngưỡng cảnh báo lỗi JS': 'JS error alert threshold', 'lỗi/24 giờ': 'errors / 24h',
    'Vượt ngưỡng → mục đỏ trong Cảnh báo và email tóm tắt về support.': 'Above the threshold → a red item in Alerts and a summary email to support.',
    'Lấy mẫu thống kê': 'Analytics sampling', 'Tỉ lệ người dùng gửi thống kê phiên.': 'Share of users that send session analytics.', 'Tỉ lệ lấy mẫu': 'Sampling rate',
    '≈ {p}% khách gửi thống kê; số đếm trong Phân tích cần nhân × {x}.': '≈ {p}% of visitors send analytics; counts in Analytics should be multiplied by × {x}.', '100% khách gửi thống kê – số liệu đầy đủ.': '100% of visitors send analytics – complete data.',
    'Trên ~30.000 người/ngày nên đặt 0,1 để D1 ở gói miễn phí.': 'Above ~30,000 users/day, set 0.1 to keep D1 on the free tier.',
    'Ghi chú nội bộ': 'Internal notes', 'Chỉ quản trị thấy. Không ghi khóa hay mật khẩu.': 'Visible to admins only. Never write keys or passwords here.', 'Ghi chú cho quản trị': 'Notes for admins',
    'Khác@@set': 'Other', 'Mặc định: {v}': 'Default: {v}', 'Đang dùng mặc định': 'Using default', 'Đã đặt riêng': 'Custom', 'Đặt lại mặc định': 'Reset to default', 'Sửa {t} bởi {b}': 'Edited {t} by {b}', 'trống': 'empty',
    'Phải là số nguyên từ {a} đến {b}.': 'Must be a whole number from {a} to {b}.', 'Phải là số từ {a} đến {b}.': 'Must be a number from {a} to {b}.', 'Liên kết phải bắt đầu bằng https://': 'The link must start with https://', 'Tối đa {n} ký tự.': 'At most {n} characters.',
    'Có vẻ là khóa/bí mật – không lưu ở đây.': 'Looks like a key/secret – don\'t store it here.',
    'Không có thay đổi': 'No changes', '{n} thay đổi chưa lưu': ['{n} unsaved change', '{n} unsaved changes'], 'Hoàn tác': 'Discard', 'Lưu thay đổi': 'Save changes', 'Đang lưu…': 'Saving…',
    'Đã lưu {n} thay đổi': ['Saved {n} change', 'Saved {n} changes'], 'Sửa lỗi trước khi lưu': 'Fix the errors before saving', 'Đã lưu': 'Saved',
    '{a} khóa xoay vòng · {b} sẵn sàng': '{a} rotating keys · {b} ready', 'Chưa có khóa – AI đang dùng Cloudflare Workers AI': 'No keys yet – AI is running on Cloudflare Workers AI', 'Dùng cho chấm bài viết/nói & duyệt bản dịch.': 'Used for writing/speaking grading & translation review.',
    'Đã tự động đăng xuất do không thao tác trong {n} phút.': 'Automatically logged out due to inactivity for {n} minutes.',
    'Đăng ký tài khoản': 'Signed up', 'Đồng bộ gần nhất': 'Last sync', 'Ngày học gần nhất': 'Last study day', 'Sao lưu tiến độ': 'Progress backup', 'Gửi báo lỗi': 'Sent a report', 'Đọc thông báo': 'Read a notice', 'Chuyển vào Thùng rác': 'Moved to Trash',
    'Đang ở Thùng rác từ {t} – sẽ bị xóa vĩnh viễn sau 30 ngày. Khôi phục ở tab Người dùng › Thùng rác.': 'In Trash since {t} – will be erased after 30 days. Restore it under Users › Trash.',
    '✨ Quyền & gói': '✨ Access & plan', 'Quyền AI không giới hạn': 'Unlimited AI', 'cấp {t} bởi {b}': 'granted {t} by {b}', 'Không – hạn mức miễn phí thường': 'No – normal free limits', 'Thanh toán': 'Payments',
    'Chưa có giao dịch – Lexkite chưa bán gói trả phí': 'No transactions – Lexkite has no paid plan yet', 'Báo lỗi đã gửi': 'Reports sent', 'Chưa gửi báo lỗi nào.': 'No reports sent.', '🕒 Dòng thời gian': '🕒 Timeline', 'đã bấm': 'clicked', '{n} người': ['{n} user', '{n} users'],
    // IA mới (docs/specs/admin-audit.md): Hôm nay, Trung tâm cảnh báo, Sức khỏe hệ thống, Tài khoản & khóa
    'Việc cần anh xử lý hôm nay, xếp theo mức độ – mỗi dòng dẫn thẳng tới nơi xử lý; bên dưới là số liệu chính.': 'What needs you today, by severity – each row links straight to where it is fixed; key metrics below.', 'Doanh thu': 'Revenue', 'Gửi tới người học': 'Send to learners', 'Gửi thông báo tới chuông 🔔 của người học: soạn, hẹn giờ, chọn đối tượng, thu hồi, xem lượt đọc; nhắc học.': 'Send notices to learners\' 🔔 bell: compose, schedule, target, recall, read counts; study reminders.', 'Trung tâm cảnh báo': 'Alert center', 'Mọi tín hiệu hệ thống một nơi, lọc theo mức độ: tác vụ CI, lỗi JavaScript, hạn mức, Kho Drive, chất lượng, nhật ký quản trị.': 'Every system signal in one place, filtered by severity: CI jobs, JavaScript errors, quotas, Drive vault, quality, admin log.', 'Sức khỏe hệ thống': 'System health', 'Hạn mức, dung lượng, chất lượng, Kho Drive và tác vụ CI trên một màn – mỗi số có ngưỡng màu và link xử lý.': 'Quotas, storage, quality, Drive vault and CI on one screen – every number has colour thresholds and a fix link.', 'Tài khoản & khóa': 'Accounts & keys', 'Sổ tài khoản, khóa API và dịch vụ đang dùng.': 'Account ledger, API keys and services in use.', 'Sổ tài khoản': 'Account ledger', 'Nghiêm trọng': 'Critical', 'Cần xử lý': 'Needs action', 'Theo dõi': 'Watch', 'Ổn': 'OK', 'CI & tác vụ': 'CI & jobs', 'Lỗi JavaScript': 'JavaScript errors', 'Backlink & PR': 'Backlinks & PR', 'Thương hiệu': 'Brand', 'Bản sao chép': 'Copies', 'Tin nhắn chờ trả lời': 'Messages awaiting reply', '{n} tin': ["{n} message","{n} messages"], 'Báo lỗi mới chưa phân loại': 'New untriaged bug reports', '{n} báo lỗi': ["{n} report","{n} reports"], 'Rà soát hằng ngày': 'Daily review', 'không đọc được': 'unreadable', '{s}% · chuẩn {t}%': '{s}% · standard {t}%', 'Mở lượt chạy ↗': 'Open run ↗', 'Xử lý →': 'Fix →', 'Lọc theo mức độ': 'Filter by severity', 'Cần xem': 'To review', 'Lọc theo nguồn': 'Filter by source', 'Mọi nguồn': 'All sources', 'Nguồn': 'Source', 'Nội dung': 'Content', 'Mức': 'Level', 'Không có gì cần xem': 'Nothing to review', 'Mọi hệ thống đang ổn.': 'All systems are healthy.', 'Không có mục ở mức này': 'No items at this level', 'Cần anh xử lý hôm nay': 'Needs you today', 'Trung tâm cảnh báo →': 'Alert center →', 'Không có việc nào cần anh làm': 'Nothing needs you', 'Mọi hệ thống đang ổn – số liệu bên dưới để theo dõi.': 'All systems healthy – metrics below for monitoring.', '+{n} mục khác': '+{n} more', 'Mọi tín hiệu hệ thống': 'All system signals', 'Chi tiết theo nguồn': 'Details by source', 'Tác vụ CI hỏng': 'Failing CI jobs', '{n}/{t} workflow': '{n}/{t} workflows', 'Tất cả xanh': 'All green', 'chưa có số liệu': 'no data yet', 'Dưới ngưỡng': 'Below threshold', 'Vượt ngưỡng': 'Over threshold', 'Hạn mức cao nhất': 'Highest quota', 'chuẩn {t}%': 'standard {t}%', 'cảnh báo': 'alerts', 'Khóa AI sẵn sàng': 'AI keys ready', 'Dung lượng & hạn mức miễn phí': 'Storage & free-tier quotas', 'Chi tiết hạn mức →': 'Quota details →', 'Chưa có số liệu hạn mức': 'No quota data yet', 'Tín hiệu hệ thống': 'System signals',
  };
  const L = (vi, vars) => {
    let s = LANG === 'en' && Object.prototype.hasOwnProperty.call(EN, vi) ? EN[vi] : vi.split('@@')[0];
    if (Array.isArray(s)) s = s[vars && +vars.n === 1 ? 0 : 1];
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m)) : s;
  };
  // Icon Material (Apache-2.0, viền 24 px) nội tuyến – admin không có sprite; thay emoji ở trang Phân tích (test admin-analytics-mobile chặn emoji quay lại)
  const ICO = {"trending_up":"M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z","visibility":"M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z","person":"M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z","description":"M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z","schedule":"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z","functions":"M18 4H6v2l6.5 6L6 18v2h12v-3h-7l5-5-5-5h7z","public":"M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z","link":"M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z","fire":"M19.48 12.35c-1.57-4.08-7.16-4.3-5.81-10.23.1-.44-.37-.78-.75-.55C9.29 3.71 6.68 8 8.87 13.62c.18.46-.36.89-.75.59-1.81-1.37-2-3.34-1.84-4.75.06-.52-.62-.77-.91-.34C4.69 10.16 4 11.84 4 14.37c.38 5.6 5.11 7.32 6.81 7.54 2.43.31 5.06-.14 6.95-1.87 2.08-1.93 2.84-5.01 1.72-7.69zm-9.28 5.03c1.44-.35 2.18-1.39 2.38-2.31.33-1.43-.96-2.83-.09-5.09.33 1.87 3.27 3.04 3.27 5.08.08 2.53-2.66 4.7-5.56 2.32z","map":"M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z","info":"M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z","volume":"M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z","memory":"M15 9H9v6h6V9zm-2 4h-2v-2h2v2zm8-2V9h-2V7c0-1.1-.9-2-2-2h-2V3h-2v2h-2V3H9v2H7c-1.1 0-2 .9-2 2v2H3v2h2v2H3v2h2v2c0 1.1.9 2 2 2h2v2h2v-2h2v2h2v-2h2c1.1 0 2-.9 2-2v-2h2v-2h-2v-2h2zm-4 6H7V7h10v10z","devices":"M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z","extension":"M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7 1.49 0 2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z","phone_iphone":"M15.5 1h-8C6.12 1 5 2.12 5 3.5v17C5 21.88 6.12 23 7.5 23h8c1.38 0 2.5-1.12 2.5-2.5v-17C18 2.12 16.88 1 15.5 1zm-4 21c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4.5-4H7V4h9v14z","phone_android":"M16 1H8C6.34 1 5 2.34 5 4v16c0 1.66 1.34 3 3 3h8c1.66 0 3-1.34 3-3V4c0-1.66-1.34-3-3-3zm-2 20h-4v-1h4v1zm3.25-3H6.75V4h10.5v14z","help":"M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z","search":"M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"};
  // Icon thanh bên/hub/bảng lệnh = Material Icons Outlined (Apache-2.0, 24 px) như mẫu Stitch adm-* (thay emoji, đồng màu chữ, sáng/tối tự đúng)
  Object.assign(ICO, {"bug_report":"M20 8h-2.81a5.985 5.985 0 0 0-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-4 4v3c0 .22-.03.47-.07.7l-.1.65-.37.65c-.72 1.24-2.04 2-3.46 2s-2.74-.77-3.46-2l-.37-.64-.1-.65A4.27 4.27 0 0 1 8 15v-4c0-.23.03-.48.07-.7l.1-.65.37-.65c.3-.52.72-.97 1.21-1.31l.57-.39.74-.18a3.787 3.787 0 0 1 1.89 0l.68.16.61.42c.5.34.91.78 1.21 1.31l.38.65.1.65c.04.22.07.47.07.69v1zm-6 2h4v2h-4zm0-4h4v2h-4z","campaign":"M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm5.03 1.71L11 9.53v4.94l-1.97-1.18-.48-.29H4v-2h4.55l.48-.29zM15.5 12c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z","cloud_queue":"M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h.71C7.37 7.69 9.48 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3s-1.34 3-3 3z","dns":"M19 15v4H5v-4h14m1-2H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zM7 18.5c-.82 0-1.5-.67-1.5-1.5s.68-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM19 5v4H5V5h14m1-2H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1zM7 8.5c-.82 0-1.5-.67-1.5-1.5S6.18 5.5 7 5.5s1.5.68 1.5 1.5S7.83 8.5 7 8.5z","group":"M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z","hub":"M21 6.5a2.996 2.996 0 0 0-2.99 3.21l-2.03.68a4.468 4.468 0 0 0-3.22-2.32V5.91A3.018 3.018 0 0 0 15 3c0-1.66-1.34-3-3-3S9 1.34 9 3c0 1.4.96 2.57 2.25 2.91v2.16c-1.4.23-2.58 1.11-3.22 2.32l-2.04-.68C6 9.64 6 9.57 6 9.5c0-1.66-1.34-3-3-3s-3 1.34-3 3 1.34 3 3 3c1.06 0 1.98-.55 2.52-1.37l2.03.68c-.2 1.29.17 2.66 1.09 3.69l-1.41 1.77C6.85 17.09 6.44 17 6 17c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3c0-.68-.22-1.3-.6-1.8l1.41-1.77c1.36.76 3.02.75 4.37 0l1.41 1.77c-.37.5-.59 1.12-.59 1.8 0 1.66 1.34 3 3 3s3-1.34 3-3-1.34-3-3-3c-.44 0-.85.09-1.23.26l-1.41-1.77a4.49 4.49 0 0 0 1.09-3.69l2.03-.68c.53.82 1.46 1.37 2.52 1.37 1.66 0 3-1.34 3-3S22.66 6.5 21 6.5zm-18 4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zM6 21c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm5-18c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1zm1 12a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5zm6 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm3-8.5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z","inbox":"M19 3H5c-1.1 0-2 .9-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5v-3h3.56c.69 1.19 1.97 2 3.45 2s2.75-.81 3.45-2H19v3zm0-5h-4.99c0 1.1-.9 2-2 2s-2-.9-2-2H5V5h14v9z","insights":"M21 8c-1.45 0-2.26 1.44-1.93 2.51l-3.55 3.56c-.3-.09-.74-.09-1.04 0l-2.55-2.55C12.27 10.45 11.46 9 10 9c-1.45 0-2.27 1.44-1.93 2.52l-4.56 4.55C2.44 15.74 1 16.55 1 18c0 1.1.9 2 2 2 1.45 0 2.26-1.44 1.93-2.51l4.55-4.56c.3.09.74.09 1.04 0l2.55 2.55C12.73 16.55 13.54 18 15 18c1.45 0 2.27-1.44 1.93-2.52l3.56-3.55c1.07.33 2.51-.48 2.51-1.93 0-1.1-.9-2-2-2zm15 9 .94-2.07L18 6l-2.06-.93L15 3l-.92 2.07L12 6l2.08.93zM3.5 11 4 9l2-.5L4 8l-.5-2L3 8l-2 .5L3 9z","key":"M21 10h-8.35A5.99 5.99 0 0 0 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6a5.99 5.99 0 0 0 5.65-4H13l2 2 2-2 2 2 4-4.04L21 10zM7 15c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3z","link":"M17 7h-4v2h4c1.65 0 3 1.35 3 3s-1.35 3-3 3h-4v2h4c2.76 0 5-2.24 5-5s-2.24-5-5-5zm-6 8H7c-1.65 0-3-1.35-3-3s1.35-3 3-3h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-2zm-3-4h8v2H8z","monitor_heart":"M20 4H4c-1.1 0-2 .9-2 2v3h2V6h16v3h2V6c0-1.1-.9-2-2-2zm0 14H4v-3H2v3c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-3h-2v3zM14.89 7.55c-.34-.68-1.45-.68-1.79 0L10 13.76l-1.11-2.21A.988.988 0 0 0 8 11H2v2h5.38l1.72 3.45c.18.34.52.55.9.55s.72-.21.89-.55L14 10.24l1.11 2.21c.17.34.51.55.89.55h6v-2h-5.38l-1.73-3.45z","movie_creation":"M5.76 10H20v8H4V6.47M22 4h-4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4z","notifications_active":"M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6zM7.58 4.08 6.15 2.65C3.75 4.48 2.17 7.3 2.03 10.5h2a8.445 8.445 0 0 1 3.55-6.42zm12.39 6.42h2c-.15-3.2-1.73-6.02-4.12-7.85l-1.42 1.43a8.495 8.495 0 0 1 3.54 6.42z","payments":"M19 14V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zm-2 0H3V6h14v8zm-7-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm13 0v11c0 1.1-.9 2-2 2H4v-2h17V7h2z","settings":"M19.43 12.98c.04-.32.07-.64.07-.98 0-.34-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65A.488.488 0 0 0 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1a.566.566 0 0 0-.18-.03c-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98 0 .33.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46a.5.5 0 0 0 .61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zm-1.98-1.71c.04.31.05.52.05.73 0 .21-.02.43-.05.73l-.14 1.13.89.7 1.08.84-.7 1.21-1.27-.51-1.04-.42-.9.68c-.43.32-.84.56-1.25.73l-1.06.43-.16 1.13-.2 1.35h-1.4l-.19-1.35-.16-1.13-1.06-.43c-.43-.18-.83-.41-1.23-.71l-.91-.7-1.06.43-1.27.51-.7-1.21 1.08-.84.89-.7-.14-1.13c-.03-.31-.05-.54-.05-.74s.02-.43.05-.73l.14-1.13-.89-.7-1.08-.84.7-1.21 1.27.51 1.04.42.9-.68c.43-.32.84-.56 1.25-.73l1.06-.43.16-1.13.2-1.35h1.39l.19 1.35.16 1.13 1.06.43c.43.18.83.41 1.23.71l.91.7 1.06-.43 1.27-.51.7 1.21-1.07.85-.89.7.14 1.13zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z","share":"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92c0-1.61-1.31-2.92-2.92-2.92zM18 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM6 13c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm12 7.02c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z","speed":"m20.38 8.57-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zM10.59 15.41a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z","storage":"M2 20h20v-4H2v4zm2-3h2v2H4v-2zM2 4v4h20V4H2zm4 3H4V5h2v2zm-4 7h20v-4H2v4zm2-3h2v2H4v-2z","task_alt":"M22 5.18 10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zm-2.21 5.04c.13.57.21 1.17.21 1.78 0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44A9.9 9.9 0 0 0 12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61z","verified":"M23 11.99 20.56 9.2l.34-3.69-3.61-.82L15.4 1.5 12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 11.99l2.44 2.79-.34 3.7 3.61.82 1.89 3.2 3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69 2.44-2.8zm-3.95 1.48-.56.65.08.85.18 1.95-1.9.43-.84.19-.44.74-.99 1.68-1.78-.77-.8-.34-.79.34-1.78.77-.99-1.67-.44-.74-.84-.19-1.9-.43.18-1.96.08-.85-.56-.65L3.67 12l1.29-1.48.56-.65-.09-.86-.18-1.94 1.9-.43.84-.19.44-.74.99-1.68 1.78.77.8.34.79-.34 1.78-.77.99 1.68.44.74.84.19 1.9.43-.18 1.95-.08.85.56.65 1.29 1.47-1.28 1.48zm10.09 13.75-2.32-2.33-1.48 1.49 3.8 3.81 7.34-7.36-1.48-1.49z","video_library":"M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12zM12 5.5v9l6-4.5z","vpn_key":"M22 19h-6v-4h-2.68c-1.14 2.42-3.6 4-6.32 4-3.86 0-7-3.14-7-7s3.14-7 7-7c2.72 0 5.17 1.58 6.32 4H24v6h-2v4zm-4-2h2v-4h2v-2H11.94l-.23-.67C11.01 8.34 9.11 7 7 7c-2.76 0-5 2.24-5 5s2.24 5 5 5c2.11 0 4.01-1.34 4.71-3.33l.23-.67H18v4zM7 15c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3zm0-4c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z","folder_special":"M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V6h5.17l2 2H20v10zm-6.92-3.96L12.39 17 15 15.47 17.61 17l-.69-2.96 2.3-1.99-3.03-.26L15 9l-1.19 2.79-3.03.26z","folder_open":"M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z","menu_book":"M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5zM17.5 10.5c.88 0 1.73.09 2.5.26V9.24c-.79-.15-1.64-.24-2.5-.24-1.7 0-3.24.29-4.5.83v1.66c1.13-.64 2.7-.99 4.5-.99zM13 12.49v1.66c1.13-.64 2.7-.99 4.5-.99.88 0 1.73.09 2.5.26V11.9c-.79-.15-1.64-.24-2.5-.24-1.7 0-3.24.3-4.5.83zm4.5 1.84c-1.7 0-3.24.29-4.5.83v1.66c1.13-.64 2.7-.99 4.5-.99.88 0 1.73.09 2.5.26v-1.52c-.79-.16-1.64-.24-2.5-.24z","receipt_long":"M19.5 3.5 18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM15 20H6c-.55 0-1-.45-1-1v-1h10v2zm4-1c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14zM9 7h6v2H9zm7 0h2v2h-2zm-7 3h6v2H9zm7 0h2v2h-2z","refresh":"M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z","contrast":"M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10zm1-17.93c3.94.49 7 3.85 7 7.93s-3.05 7.44-7 7.93V4.07z","language":"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 0 1 5.08 16zm2.95-8H5.08a7.987 7.987 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z","home":"m12 5.69 5 4.5V18h-2v-6H9v6H7v-7.81l5-4.5M12 3 2 12h3v8h6v-6h2v6h6v-8h3L12 3z","logout":"m17 8-1.41 1.41L17.17 11H9v2h8.17l-1.58 1.58L17 16l4-4-4-4zM5 5h7V3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h7v-2H5V5z","light_mode":"M12 9c1.65 0 3 1.35 3 3s-1.35 3-3 3-3-1.35-3-3 1.35-3 3-3m0-2c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z","dark_mode":"M9.37 5.51A7.35 7.35 0 0 0 9.1 7.5c0 4.08 3.32 7.4 7.4 7.4.68 0 1.35-.09 1.99-.27A7.014 7.014 0 0 1 12 19c-3.86 0-7-3.14-7-7 0-2.93 1.81-5.45 4.37-6.49zM12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z","tune":"M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"});
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICO[n] || ICO.help}"/></svg>`;
  const navIc = n => (ICO[n] && /^[a-z_]+$/.test(n) ? ic(n) : esc(n)); // tên Material → SVG; ký tự khác (module tự thêm) giữ nguyên
  const LOC = () => (LANG === 'en' ? 'en-US' : 'vi-VN');
  const num = n => (+n || 0).toLocaleString(LOC());
  const dur = s => { s = Math.round(+s || 0); return s < 60 ? L('{s} giây', { s }) : L('{m} phút {s} giây', { m: Math.floor(s / 60), s: s % 60 }); };
  const when = t => t ? new Date(t).toLocaleString(LOC(), { dateStyle: 'short', timeStyle: 'short' }) : '–';
  const clock = t => new Date(t).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const bytes = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : b > 1024 ? (b / 1024).toFixed(1) + ' KB' : (b || 0) + ' B';
  const ago = t => { if (!t) return '–'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? L('vừa xong') : m < 60 ? L('{n} phút trước', { n: m }) : m < 1440 ? L('{n} giờ trước', { n: Math.round(m / 60) }) : L('{n} ngày trước', { n: Math.round(m / 1440) }); };
  // Thời gian tương đối + tooltip tuyệt đối (giữ chỗ cố định, không nhảy bố cục)
  const rel = t => { if (!t || !isFinite(new Date(t))) return '–'; return `<time datetime="${new Date(t).toISOString()}" title="${esc(when(t))}">${esc(ago(t))}</time>`; };
  const copyBtn = (v, label) => `<button type="button" class="copy" data-copy="${esc(v)}" aria-label="${esc(L('Sao chép {v}', { v }))}" title="${esc(L('Sao chép'))}">${esc(label == null ? v : label)}</button>`;
  // Mã quốc gia Cloudflare: XX = không rõ, T1 = mạng Tor (không phải quốc gia) – không vẽ cờ giả
  const realCC = c => /^[A-Z]{2}$/.test(c || '') && c !== 'XX' && c !== 'T1';
  const CL = r => ({ html: `<span class="cc">${FLAG(r.k)}</span> ${esc(cname(r.k))}`, t: FLAG(r.k) + ' · ' + cname(r.k) }); // cờ + mã (cột cố định) + tên nước đủ
  const FLAG = c => realCC(c) ? String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0))) + ' ' + c : c === 'T1' ? '🧅 Tor' : '🌐 ?';

  // ---------- Điều hướng: nhóm → mục [khóa, biểu tượng, nhãn, mô tả, id huy hiệu] ----------
  const NAV = [
    ['', [['overview', 'task_alt', 'Hôm nay', 'Việc cần anh xử lý hôm nay, xếp theo mức độ – mỗi dòng dẫn thẳng tới nơi xử lý; bên dưới là số liệu chính.', 'todayN']]],
    ['Người học', [['analytics', 'insights', 'Phân tích', 'Lưu lượng trực tiếp, nguồn truy cập, thói quen sử dụng và tăng trưởng.'], ['users', 'group', 'Người dùng', 'Tài khoản đã đồng bộ: tìm, lọc, xem chi tiết, xuất CSV, xóa dữ liệu theo yêu cầu.'], ['inbox', 'inbox', 'Hộp thư', 'Tin nhắn từ form Liên hệ – trả lời và đánh dấu đã xử lý.', 'inboxN'], ['reports', 'bug_report', 'Báo lỗi', 'Báo lỗi từ người dùng: phân loại, giao việc, phản hồi.', 'repN'], ['notices', 'campaign', 'Gửi tới người học', 'Gửi thông báo tới chuông 🔔 của người học: soạn, hẹn giờ, chọn đối tượng, thu hồi, xem lượt đọc; nhắc học.', 'notN']]],
    ['Nội dung & Video', [['studio', 'movie_creation', 'Video Studio', 'Dây chuyền sản xuất video tự động từ kịch bản tới lên lịch.'], ['video', 'video_library', 'Trung tâm video', 'Việc cần làm, duyệt, thư viện, sản xuất & QC, kịch bản và kênh đăng cho mọi video ngắn.']]],
    ['Phân phối', [['dist', 'hub', 'Kênh & phân phối', 'Kênh nhúng cho bài học, kênh mạng xã hội, luật định tuyến và lịch đăng theo kênh.'], ['social', 'share', 'Video & Social', 'Soạn bài, lịch đăng và kênh mạng xã hội (GrabCast).'], ['backlinks', 'link', 'Backlink, PR & Thương hiệu', 'Bài PR, hồ sơ trỏ về lexkite.com, tên miền na ná, tài khoản mạng xã hội, bản sao chép – tự kiểm hằng ngày.']]],
    ['Doanh thu', [['ads', 'payments', 'Quảng cáo', 'Cờ theo nền tảng, công tắc khẩn cấp, doanh thu ước tính, tần suất, cổng giữ chân và đồng ý theo vùng.']]],
    ['Hệ thống', [['alerts', 'notifications_active', 'Trung tâm cảnh báo', 'Mọi tín hiệu hệ thống một nơi, lọc theo mức độ: tác vụ CI, lỗi JavaScript, hạn mức, Kho Drive, chất lượng, nhật ký quản trị.', 'alertN'], ['health', 'monitor_heart', 'Sức khỏe hệ thống', 'Hạn mức, dung lượng, chất lượng, Kho Drive và tác vụ CI trên một màn – mỗi số có ngưỡng màu và link xử lý.', 'drvN'], ['vault', 'key', 'Tài khoản & khóa', 'Sổ tài khoản, khóa API và dịch vụ đang dùng.']]],
    ['', [['settings', 'settings', 'Cài đặt', 'Thông báo đầu trang, giới hạn AI, giám sát và lấy mẫu thống kê.']]],
  ];
  // Mục con của hub (không nằm trên thanh bên – hiện thành thanh tab con dưới tiêu đề; hash cũ #quota, #drive/…, #keys?… giữ nguyên, docs/specs/admin-audit.md §2)
  const SUB = [['Sức khỏe hệ thống', [['quota', 'speed', 'Hạn mức', 'Hạn mức theo tính năng, cầu dao nhà cung cấp, khóa và danh sách không giới hạn.'], ['storage', 'storage', 'Lưu trữ', 'Dung lượng repo chính và kho media (MB, số tệp), dự báo kho 20k từ, cảnh báo ở 70 %.'], ['quality', 'verified', 'Chất lượng', 'Điểm rà soát tự động hằng ngày và kiểm nghĩa bản dịch.'], ['drive', 'cloud_queue', 'Kho Drive', 'Kho Google Drive riêng: dung lượng, bản sao, duyệt file, sổ kho.', '-']]], ['Tài khoản & khóa', [['accounts', 'folder_special', 'Sổ tài khoản & khóa', 'Mỗi dịch vụ/khóa thuộc email nào, tài khoản nào, giữ ở đâu (tên biến), hạn và nhắc gia hạn.'], ['keys', 'vpn_key', 'Khóa API', 'Kho khóa nhà cung cấp AI & thư – mã hóa, xoay vòng, kiểm tra.'], ['services', 'dns', 'Dịch vụ & API', 'Dịch vụ đang dùng, tài khoản, gói miễn phí và dung lượng.']]]];
  const HUBS = { health: ['health', 'quota', 'storage', 'quality', 'drive'], vault: ['accounts', 'keys', 'services'] }, HUB_OF = {};
  Object.entries(HUBS).forEach(([h, ks]) => ks.forEach(k => { HUB_OF[k] = h; }));
  // Bí danh hash: tên mới/tên gọi quen → trang thật (giữ phần đuôi /…?…). Test: scripts/test/admin-tabs.mjs
  const ALIAS = { today: 'overview', growth: 'analytics', vault: 'accounts', system: 'health', notifications: 'alerts' };
  const ITEM = {}; [...NAV, ...SUB].forEach(([g, items]) => items.forEach(([k, icon, label, desc, badge]) => { ITEM[k] = { k, icon, label, desc, badge, group: g }; }));
  const baseOf = h => String(h || '').replace(/^#/, '').split(/[/?]/)[0];
  // Hash → hash chuẩn (bí danh → trang thật, giữ đuôi); hub không có view riêng → trang đầu của hub
  const canon = h => { let x = String(h || '').replace(/^#/, ''); const b = baseOf(x); if (ALIAS[b]) x = ALIAS[b] + x.slice(b.length); return x; };

  // Chữ tĩnh trong admin.html (data-l = chuỗi Việt gốc) + nút VI | EN
  const paintStatic = () => {
    document.documentElement.lang = LANG;
    document.querySelectorAll('[data-l]').forEach(el => { el.textContent = L(el.dataset.l); });
    const br = document.querySelector('.adm-top .brand'); if (br) br.title = L('Về trang chủ Lexkite');
    const k = $('#cmdkKey'); if (k) k.textContent = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘K' : 'Ctrl K';
    $('#tabs').setAttribute('aria-label', L('Điều hướng quản trị'));
    const g = document.getElementById('lng'); if (!g) return;
    g.innerHTML = LANG === 'vi' ? '<b>VI</b> | EN' : 'VI | <b>EN</b>'; g.title = L('Đổi ngôn ngữ'); g.setAttribute('aria-label', L('Ngôn ngữ: Tiếng Việt – bấm để chuyển sang English'));
  };
  paintStatic();
  // Giao diện sáng/tối: Tự động (theo máy) → Sáng → Tối, ghi nhớ trên trình duyệt
  const THEME = { auto: ['contrast', 'Tự động (theo máy)'], light: ['light_mode', 'Sáng'], dark: ['dark_mode', 'Tối'] };
  const themeNow = () => { try { return localStorage.getItem('lk.admTheme') || 'auto'; } catch (e) { return 'auto'; } };
  const setTheme = m => { try { localStorage.setItem('lk.admTheme', m); } catch (e) { /* bỏ qua */ } if (m === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', m); paintTheme(); redrawMap(); };
  const cycleTheme = () => { const order = ['auto', 'light', 'dark']; setTheme(order[(order.indexOf(themeNow()) + 1) % 3]); };
  const paintTheme = () => { const b = document.getElementById('thm'); if (!b) return; const m = THEME[themeNow()] ? themeNow() : 'auto'; b.innerHTML = `${navIc(THEME[m][0])}<span class="lbl">${esc(L(THEME[m][1]))}</span>`; b.setAttribute('aria-label', L('Giao diện: {m} – bấm để đổi', { m: L(THEME[m][1]) })); };
  try { const m = localStorage.getItem('lk.admTheme'); if (m === 'light' || m === 'dark') document.documentElement.setAttribute('data-theme', m); } catch (e) { /* bỏ qua */ }
  let user = null, tab = 'overview', denied = false, guard = null, seq = 0;
  // Khung chờ (body.adm-boot, admin.css): Firebase/whoami quá 6 s → vẫn hiện nội dung (thẻ Đăng nhập / lỗi), không để trang trống
  setTimeout(() => document.body.classList.remove('adm-boot'), 6000);

  firebase.initializeApp(FIREBASE_CONFIG);
  const auth = firebase.auth();

  // ---------- Thành phần dùng chung: toast, hộp thoại, xác nhận, bảng dữ liệu, ô số liệu ----------
  function toast(msg, kind = 'ok', ms = 3500) {
    const box = $('#toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'a-toast ' + kind;
    t.innerHTML = `<span>${kind === 'bad' ? '✕' : '✓'}</span><span class="tm"></span><button type="button" aria-label="${esc(L('Đóng'))}">✕</button>`;
    t.querySelector('.tm').textContent = msg; t.querySelector('button').onclick = () => t.remove();
    box.appendChild(t); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => t.remove(), ms);
  }
  // Hộp thoại: showModal khi trình duyệt hỗ trợ (bẫy focus, Esc), không thì mở thường + Esc tự xử lý
  function modal(html, cls = '', label = '') {
    const d = document.createElement('dialog'); d.className = 'key-dlg ' + cls; d.innerHTML = html; if (label) d.setAttribute('aria-label', label);
    const back = document.activeElement; document.body.appendChild(d);
    if (typeof d.showModal === 'function') { d.setAttribute('data-modal', ''); d.showModal(); } else d.setAttribute('open', '');
    d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeDlg(d); } });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) closeDlg(d); });
    d.addEventListener('close', () => { d.remove(); if (back && back.focus && back.isConnected) back.focus(); });
    return d;
  }
  function closeDlg(d) { if (!d.isConnected) return; if (typeof d.close === 'function' && d.hasAttribute('data-modal')) d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); } }
  // Xác nhận thao tác (thay confirm/prompt): danger = nút đỏ; typed = phải gõ đúng chuỗi mới bật nút
  function confirmDlg(o) {
    return new Promise(res => {
      let done = false;
      const d = modal(`<div class="key-box"><h3 id="cfT">${esc(o.title)}</h3>${o.body ? `<p class="dlg-body">${esc(o.body)}</p>` : ''}
        ${o.typed ? `<label class="dlg-typed">${esc(L('Gõ {t} để xác nhận', { t: o.typed }))}<input id="cfIn" autocomplete="off" spellcheck="false"></label>` : ''}
        <div class="dlg-act"><button type="button" class="btn ghost" data-no>${esc(o.cancel || L('Hủy'))}</button><button type="button" class="btn ${o.danger ? 'danger-fill' : 'primary'}" data-yes ${o.typed ? 'disabled' : ''}>${esc(o.ok || L('Xác nhận'))}</button></div></div>`, 'cf-dlg');
      d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-labelledby', 'cfT');
      const fin = v => { if (done) return; done = true; closeDlg(d); res(v); };
      const yes = d.querySelector('[data-yes]'), inp = d.querySelector('#cfIn');
      d.querySelector('[data-no]').onclick = () => fin(false); yes.onclick = () => fin(true);
      d.addEventListener('close', () => fin(false));
      if (inp) { inp.oninput = () => { yes.disabled = inp.value.trim() !== o.typed; }; inp.onkeydown = e => { if (e.key === 'Enter' && !yes.disabled) fin(true); }; inp.focus(); }
      else (o.danger ? d.querySelector('[data-no]') : yes).focus();
    });
  }
  const skel = (n = 4) => `<div class="sk-tiles" aria-busy="true" aria-label="${esc(L('Đang tải…'))}">${'<span class="sk sk-tile"></span>'.repeat(n)}</div><span class="sk sk-block"></span>`;
  window.AdminSk = skel; // khung xương dùng chung cho module tải lười (admin-*.js)
  const emptyState = (title, text = '', icon = '∅') => `<div class="empty"><span class="em-i" aria-hidden="true">${icon}</span><b>${esc(title)}</b>${text ? esc(text) : ''}</div>`;
  const errBox = e => `<div class="err-box" role="alert"><span>⚠️ ${esc(L('Không tải được dữ liệu'))}: ${esc(e && e.message || e)}</span><button type="button" class="btn sm" data-retry>${esc(L('Thử lại'))}</button></div>`;
  // Đường mini 14 điểm (SVG thuần, không thư viện)
  const spark = vals => {
    if (!vals || vals.length < 2) return '';
    const w = 84, h = 30, max = Math.max(1, ...vals), step = w / (vals.length - 1), y = v => (h - 2 - (v / max) * (h - 6)).toFixed(1);
    const d = vals.map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)},${y(v)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="area" d="${d} L${w},${h} L0,${h} Z"/><path d="${d}"/></svg>`;
  };
  // Xu hướng so với kỳ trước (▲/▼ %), tooltip = số kỳ trước
  const delta = (cur, prev, vs) => {
    if (cur == null || prev == null || (!+prev && !+cur)) return '';
    if (!+prev) return '';
    const p = Math.round((cur - prev) / prev * 100), c = p > 0 ? 'up' : p < 0 ? 'down' : 'flat';
    return `<span class="delta ${c}" title="${esc(L('so với {v}: {n}', { v: vs, n: num(prev) }))}">${p > 0 ? '▲' : p < 0 ? '▼' : '='} ${Math.abs(p)}%</span>`;
  };
  // Ô số liệu: l (nhãn, HTML tin cậy), v (giá trị), s (dòng phụ), d (xu hướng), sp (đường mini), go (tab đích)
  const tile = o => { const tag = o.go ? 'a' : 'div'; return `<${tag} class="kstat ${o.cls || ''}"${o.go ? ` href="#${o.go}" data-go="${o.go}"` : ''}><span class="tile-l">${o.l}</span><span class="tile-row"><span class="tile-v">${o.v}</span>${o.sp || ''}</span>${o.s || o.d ? `<span class="tile-s">${o.d || ''}${o.s ? `<span>${o.s}</span>` : ''}</span>` : ''}</${tag}>`; };
  /* Bảng dữ liệu: tiêu đề dính, sắp xếp (bấm tiêu đề), lọc chữ, phân trang, trạng thái rỗng.
   * cols: [{ k, label, num, sort: r => giá trị, html: r => HTML (đã esc), cls }] · rows · opts: { pageSize, filter: r => chuỗi, empty: [tiêu đề, mô tả], rowCls: r => lớp, sort: [k, 'asc'|'desc'] } */
  function dataTable(host, cols, rows, opts = {}) {
    const st = { q: '', k: (opts.sort || [])[0] || '', dir: (opts.sort || [])[1] || 'desc', page: 0 }, size = opts.pageSize || 25;
    host.innerHTML = `${opts.filter ? `<div class="dt-tools"><input type="search" class="dt-q" placeholder="${esc(L('🔎 Lọc…'))}" aria-label="${esc(L('Tìm trong bảng'))}"></div>` : ''}<div class="tbl-wrap scroll"><table class="tbl"><thead><tr>${cols.map(c => `<th scope="col" class="${c.num ? 'num' : ''}"${c.sort ? ` data-k="${c.k}" aria-sort="none"` : ''}>${c.sort ? `<button type="button" class="th-sort" aria-label="${esc(L('Sắp xếp theo {c}', { c: c.label }))}">${esc(c.label)} <span class="ar" aria-hidden="true">↕</span></button>` : esc(c.label)}</th>`).join('')}</tr></thead><tbody></tbody></table></div><div class="dt-foot"></div>`;
    const body = host.querySelector('tbody'), foot = host.querySelector('.dt-foot');
    const draw = () => {
      const q = st.q.toLowerCase(); let list = q ? rows.filter(r => String(opts.filter(r)).toLowerCase().includes(q)) : rows.slice();
      const c = cols.find(x => x.k === st.k);
      if (c && c.sort) list.sort((a, b) => { const x = c.sort(a), y = c.sort(b); const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), LOC()); return st.dir === 'asc' ? r : -r; });
      const pages = Math.max(1, Math.ceil(list.length / size)); st.page = Math.min(st.page, pages - 1);
      const view = list.slice(st.page * size, st.page * size + size);
      body.innerHTML = view.map(r => `<tr${opts.rowCls ? ` class="${opts.rowCls(r) || ''}"` : ''}>${cols.map(c => `<td class="${c.num ? 'num ' : ''}${c.cls || ''}">${c.html(r)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}">${emptyState(...(opts.empty || [L('Chưa có dữ liệu')]))}</td></tr>`;
      host.querySelectorAll('th[data-k]').forEach(th => th.setAttribute('aria-sort', th.dataset.k === st.k ? (st.dir === 'asc' ? 'ascending' : 'descending') : 'none'));
      foot.innerHTML = list.length > size ? `<span>${esc(L('{a}–{b} / {n}', { a: num(st.page * size + 1), b: num(st.page * size + view.length), n: num(list.length) }))}</span><span><button type="button" class="btn sm" data-pg="-1" ${st.page ? '' : 'disabled'}>${esc(L('← Trước'))}</button> <button type="button" class="btn sm" data-pg="1" ${st.page < pages - 1 ? '' : 'disabled'}>${esc(L('Sau →'))}</button></span>` : '';
      foot.querySelectorAll('[data-pg]').forEach(b => { b.onclick = () => { st.page += +b.dataset.pg; draw(); }; });
    };
    host.querySelectorAll('th[data-k] .th-sort').forEach(b => { b.onclick = () => { const k = b.closest('th').dataset.k; if (st.k === k) st.dir = st.dir === 'asc' ? 'desc' : 'asc'; else { st.k = k; st.dir = 'desc'; } draw(); }; });
    const qi = host.querySelector('.dt-q'); if (qi) qi.oninput = () => { st.q = qi.value.trim(); st.page = 0; draw(); };
    draw(); return { draw, host };
  }
  // Sao chép mã (UID, mã tin…) – ủy quyền sự kiện cho mọi nút .copy
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-copy]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    try { await navigator.clipboard.writeText(b.dataset.copy); b.classList.add('done'); setTimeout(() => b.classList.remove('done'), 1200); toast(L('Đã sao chép')); } catch (x) { toast(L('Không sao chép được'), 'bad'); }
  }, true);

  // ---------- Gọi API (giữ nguyên cổng quản trị, đăng nhập lại khi cần) ----------
  const ask = async m => confirmDlg({ title: m, ok: L('Đăng nhập bằng Google') });
  // Hộp thoại quản lý khóa API (Gemini): dán → kiểm tra với Google → lưu; ẩn/hiện khóa
  function keyDialog(st, done) {
    const keys = st.keys || [], live = keys.filter(k => !k.cooling).length;
    const d = modal(`<div class="key-box"><div class="row between"><h3 style="margin:0">${L('✨ Khóa Gemini API')} <span class="chip ${keys.length ? 'ok' : 'warn'}">${L('{n} khóa', { n: keys.length })}</span></h3><button type="button" class="icon-x" data-close aria-label="${L('Đóng')}">✕</button></div>
      <p class="small muted" style="margin:.5rem 0 0">${L('Nhiều khóa = <b>xoay vòng</b>: khóa hết lượt tự nghỉ 1 giờ và chuyển khóa kế tiếp; hết khóa → tự dùng Cloudflare AI. Thêm khóa từ nhiều tài khoản Google để tăng hạn mức miễn phí.')}</p>
      <ul class="key-list">${keys.map(k => `<li><span class="dot ${k.cooling ? 'warn' : 'ok'}"></span><code>…${esc(k.last4)}</code><span class="small muted">${k.cooling ? L('tạm nghỉ (hết lượt)') : L('sẵn sàng')} · ${rel(k.at)}${k.by ? ' · ' + esc(k.by.split('@')[0]) : ''}</span><button type="button" class="icon-btn-s" data-rm="${esc(k.last4)}" title="${L('Gỡ khóa')}" aria-label="${L('Gỡ khóa …{k}', { k: esc(k.last4) })}">🗑</button></li>`).join('') || `<li class="muted small">${L('Chưa có khóa – AI đang dùng Cloudflare Workers AI.')}</li>`}</ul>
      <details ${keys.length ? '' : 'open'} class="key-help"><summary class="small"><b>${L('Cách lấy khóa miễn phí')}</b></summary><ol class="key-steps"><li>${L('Mở {link} (đăng nhập Google)', { link: '<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>' })}</li><li>${L('Bấm <b>Create API key</b> → sao chép')}</li><li>${L('Dán vào ô dưới → <b>{b}</b>', { b: L('Thêm khóa') })}</li></ol></details>
      <div class="key-field"><input type="password" id="kv" placeholder="${L('Dán khóa AIza… hoặc AQ.…')}" aria-label="${L('Khóa API Gemini')}" autocomplete="off" spellcheck="false"><button type="button" class="btn ghost sm" id="kshow" aria-label="${L('Hiện/ẩn khóa')}">👁</button><button type="button" class="btn primary" id="ksave">${L('Thêm khóa')}</button></div>
      <div class="small" id="kmsg" role="status" aria-live="polite" style="min-height:1.2em;margin-top:.4rem"></div>
      <p class="tiny muted" style="margin:.6rem 0 0">${L('🔒 {n} khóa sẵn sàng. Khóa chỉ máy chủ dùng (chấm bài, duyệt bản dịch), chỉ hiện 4 ký tự cuối. Gỡ khóa cần đăng nhập trong 15 phút gần nhất.', { n: live })}</p></div>`, '', L('✨ Khóa Gemini API'));
    d.querySelector('#kv').focus();
    let changed = false;
    d.addEventListener('close', () => { if (changed) done(); });
    const msg = (t, ok) => { const m = d.querySelector('#kmsg'); m.textContent = t; m.className = 'small ' + (ok === true ? 'ok-t' : ok === false ? 'bad-t' : 'muted'); };
    d.querySelector('#kshow').onclick = () => { const i = d.querySelector('#kv'); i.type = i.type === 'password' ? 'text' : 'password'; };
    const add = async () => {
      const key = d.querySelector('#kv').value.trim(); if (!key) return msg(L('Hãy dán khóa trước.'), false);
      const b = d.querySelector('#ksave'); b.disabled = true; msg(L('⏳ Đang kiểm tra với Google…'));
      try { const r = await api('geminiSet', { key }); if (r.ok) { changed = true; msg(L('✓ Đã thêm khóa …{k} (tổng {n} khóa)', { k: r.last4, n: r.count }), true); d.querySelector('#kv').value = ''; setTimeout(() => closeDlg(d), 900); } else msg('✗ ' + (r.error || L('Không lưu được')), false); } catch (e) { msg('✗ ' + e.message, false); }
      b.disabled = false;
    };
    d.querySelector('#ksave').onclick = add; d.querySelector('#kv').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    d.querySelectorAll('[data-rm]').forEach(b => { b.onclick = async () => { if (!(await confirmDlg({ title: L('Gỡ khóa …{k}?', { k: b.dataset.rm }), body: L('AI sẽ không dùng khóa này nữa.'), ok: L('Gỡ khóa'), danger: true }))) return; try { await api('geminiRemove', { last4: b.dataset.rm }); changed = true; b.closest('li').remove(); msg(L('✓ Đã gỡ khóa'), true); } catch (e) { msg('✗ ' + e.message, false); } }; });
  }
  const token = async () => { const u = auth.currentUser || user; if (!u) { if (await ask(L('Phiên đăng nhập quản trị đã hết. Đăng nhập lại ngay?'))) await signIn(); throw new Error(L('Phiên đăng nhập đã hết – đăng nhập lại rồi thử lại')); } return u.getIdToken(); };
  const reauth = async () => { if (await ask(L('Cần đăng nhập lại để xác nhận thao tác quan trọng. Đăng nhập lại ngay?'))) { await auth.signOut(); await signIn(); } throw new Error('reauth'); };
  // Đệm 30 s cho op đọc dùng chung giữa huy hiệu, Hôm nay, Trung tâm cảnh báo, Sức khỏe (R5: tải đầu từng gọi overview/alerts/usage 2 lần). Op khác (ghi) → xóa đệm.
  const ACACHE = new Map(), CACHEABLE = new Set(['overview', 'alerts', 'quality', 'usage', 'noticeStats', 'geminiStatus', 'errors']);
  const fresh = () => ACACHE.clear();
  function api(op, body = {}) {
    if (!CACHEABLE.has(op) || Object.keys(body).length) { if (!CACHEABLE.has(op)) fresh(); return apiNet(op, body); }
    const c = ACACHE.get(op); if (c && Date.now() - c.at < 30e3) return c.p;
    const p = apiNet(op, body); ACACHE.set(op, { at: Date.now(), p }); p.catch(() => { if (ACACHE.get(op) && ACACHE.get(op).p === p) ACACHE.delete(op); }); return p;
  }
  async function apiNet(op, body = {}) {
    // ui = ngôn ngữ giao diện quản trị (máy chủ chọn vi/en cho vài câu hiển thị); không dùng "lang" vì op review/judge đã dùng cho ngôn ngữ bản dịch
    const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ui: LANG, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 403) throw new Error('forbidden');
    if (r.status === 401 && j.error === 'reauth') { if (j.message) { if (await ask(j.message)) { await auth.signOut(); await signIn(); } throw new Error('reauth'); } return reauth(); }
    // Ngân sách đọc D1 (sự cố 03/11, functions/api/_readbudget.js): số liệu đệm / 429 quota-shed → báo nhẹ 1 lần mỗi phiên, không lặp
    if (r.status === 429 && j.error === 'quota-shed') { budgetNote(); throw Object.assign(new Error(L('Hạn mức đọc hôm nay sắp cạn – mục này tạm nghỉ tới 07:00 (giờ VN).')), { code: 'quota-shed' }); }
    if (!r.ok) throw new Error(j.error || r.status);
    if (j && (j._budget || j._stale)) budgetNote();
    return j;
  }
  let budgetShown = false;
  function budgetNote() { if (budgetShown) return; budgetShown = true; toast(L('Đang hiện số liệu đệm để giữ hạn mức đọc D1 cho người học – tự trở lại bình thường sau 07:00 (giờ VN).'), 'ok', 8000); }
  // GrabCast qua proxy /api/social (khóa chỉ ở máy chủ) – tab Video & Social. Lỗi → err.code = mã lỗi máy chủ
  async function sapi(method, path, body, opt = {}) {
    const r = await fetch('/api/social', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ method, path, query: opt.query, body: body || undefined, idem: opt.idem }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const m = j.message || j.detail || (j.error && j.error !== 'upstream' ? j.error : '') || 'HTTP ' + r.status, e = new Error(typeof m === 'string' ? m : JSON.stringify(m)); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  // Video Studio qua /api/studio – tab Video Studio. Lỗi → err.code + err.data
  async function stapi(op, body = {}) {
    const r = await fetch('/api/studio', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  // Thư viện video qua /api/admin-shorts – tab 🎬 Thư viện video (functions/api/admin-shorts.js)
  async function vapi(op, body = {}) {
    const r = await fetch('/api/admin-shorts', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; throw e; }
    return j;
  }
  // YouTube (functions/api/youtube.js) – Thư viện video: Kết nối YouTube, Duyệt & lên YouTube. credentials: cookie phiên OAuth (lk_yt)
  async function capi(op, body = {}) { // thư viện clip quy mô lớn → /api/admin-clips (functions/api/admin-clips.js)
    const r = await fetch('/api/admin-clips', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  // Kênh & phân phối qua /api/distribution (functions/api/distribution.js) – tab 🛰️ + làn nhúng/social ở tab Video (tên riêng: trước đây trùng tên dapi của Kho Drive → bị ghi đè)
  async function distapi(op, body = {}) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 30000); // never leave the tab on "Loading…" forever
    const r = await fetch('/api/distribution', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) }).catch(() => { throw Object.assign(new Error('timeout'), { code: 'timeout' }); }).finally(() => clearTimeout(to));
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  async function yapi(op, body = {}) {
    const r = await fetch('/api/youtube', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  // Backlink, PR & Thương hiệu qua /api/backlinks – tab Backlink, PR & Thương hiệu. Lỗi → err.code + err.data
  async function bapi(op, body = {}) {
    const r = await fetch('/api/backlinks', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  // Kho Drive riêng qua /api/drive – tab Kho Drive. Lỗi → err.code + err.data
  // 27/10: không hạn chờ → máy chủ chậm/treo = tab Kho Drive "Đang tải…" mãi. Đọc nhanh ≤ 45 s; op dài (kiểm sức khỏe, sửa bản sao, chép lại) ≤ 120 s → lỗi 'timeout' + nút Thử lại
  const DAPI_LONG = new Set(['health', 'repair', 'rebalance', 'refresh_quota', 'verify_files', 'backup_export', 'refs_sync']);
  async function dapi(op, body = {}) {
    const ms = DAPI_LONG.has(op) ? 120e3 : 45e3, ctl = typeof AbortController === 'function' ? new AbortController() : null, tm = ctl && setTimeout(() => ctl.abort(), ms);
    let r; try { r = await fetch('/api/drive', { method: 'POST', credentials: 'same-origin', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) }); }
    catch (x) { const e = new Error(x && x.name === 'AbortError' ? 'timeout' : 'network'); e.code = e.message; throw e; } finally { clearTimeout(tm); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && j.error === 'reauth') return reauth();
    if (!r.ok) { const e = new Error(j.message || j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; e.data = j; throw e; }
    return j;
  }
  // Cài đặt tài khoản quản trị qua /api/admin-prefs (functions/api/admin-prefs.js)
  async function prefApi(op, body = {}) {
    const r = await fetch('/api/admin-prefs', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 403) throw new Error('forbidden');
    if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; throw e; }
    return j;
  }
  let idleTimer = null, idleMin = 0, lastAct = Date.now();
  const LIVE_IDLE = 10 * 60e3;
  function setupIdleTimer(minutes) {
    idleMin = Number(minutes) || 0;
    if (idleTimer) { clearInterval(idleTimer); idleTimer = null; }
    if (idleMin <= 0) return;
    lastAct = Date.now();
    idleTimer = setInterval(async () => {
      if (idleMin > 0 && Date.now() - lastAct >= idleMin * 60000) {
        clearInterval(idleTimer); idleTimer = null;
        try { await auth.signOut(); } catch (e) { /* bỏ qua */ }
        LXDialog.alert(L('Đã tự động đăng xuất do không thao tác trong {n} phút.', { n: idleMin }));
        location.reload();
      }
    }, 15000);
  }
  const onAct = () => { lastAct = Date.now(); };
  ['mousedown', 'keydown', 'touchstart', 'scroll'].forEach(ev => {
    try { addEventListener(ev, onAct, { passive: true }); } catch (e) { /* bỏ qua */ }
  });
  const gprov = () => { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; }; // luôn cho chọn tài khoản Google
  const signIn = () => auth.signInWithPopup(gprov()).catch(e => { const m = $('#loginMsg'); if (m) m.textContent = e.message; });
  $('#signin').onclick = signIn;

  // ---------- Thanh trên, thanh bên, đầu trang ----------
  let meDoc = 0;
  const renderMe = u => {
    // owner 3/11 (iPhone 390 px): 5 nút + email chen chúc, logo bị cắt → ≤640 px gom vào menu ⋯ (cùng nút, cùng trình xử lý; máy tính vẫn xếp hàng ngang)
    $('#me').innerHTML = `<button type="button" class="adm-ibtn adm-more" id="meMore" aria-haspopup="true" aria-expanded="false" aria-controls="meMenu"><span aria-hidden="true">⋯</span><span class="sr-only">${esc(L('Thêm'))}</span></button><div class="adm-me-items" id="meMenu"><a class="btn ghost sm" href="/app/#/home" id="home" aria-label="${esc(L('Về app'))}">${ic('home')}<span class="lbl">${esc(L('Về app'))}</span></a><button type="button" class="btn ghost sm theme-btn" id="thm" title="${esc(L('Đổi giao diện sáng/tối'))}"></button><button type="button" class="btn ghost sm lang-btn" id="lng"></button><span class="adm-email" title="${esc(u.email)}">${esc(u.email)}</span><button type="button" class="btn ghost sm" id="out">${ic('logout')}<span>${esc(L('Thoát'))}</span></button></div>`;
    const mm = $('#meMore'), menu = $('#meMenu'), mClose = () => { menu.classList.remove('open'); mm.setAttribute('aria-expanded', 'false'); };
    mm.onclick = e => { e.stopPropagation(); const o = !menu.classList.contains('open'); menu.classList.toggle('open', o); mm.setAttribute('aria-expanded', String(o)); if (o) { const f = menu.querySelector('button, a'); if (f) f.focus(); } };
    menu.addEventListener('click', e => { if (e.target.closest('#thm, #lng')) return; mClose(); }); // đổi sáng/tối, ngôn ngữ: giữ menu mở để thấy kết quả
    if (!meDoc) { meDoc = 1; // gắn 1 lần (renderMe chạy lại khi đổi ngôn ngữ) – tra lại phần tử mỗi lần
      const cl = () => { const m = $('#meMenu'), b = $('#meMore'); if (m && m.classList.contains('open')) { m.classList.remove('open'); if (b) b.setAttribute('aria-expanded', 'false'); return b; } };
      document.addEventListener('click', e => { if (!e.target.closest('#me')) cl(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = cl(); if (b) b.focus(); } });
    }
    paintTheme(); paintStatic();
    $('#thm').onclick = cycleTheme;
    $('#lng').onclick = () => setLang(LANG === 'vi' ? 'en' : 'vi');
    $('#out').onclick = () => auth.signOut().then(() => location.reload());
  };
  const BADGE = {};
  const setBadge = (id, text, cls = '') => { BADGE[id] = [text, cls]; const b = document.getElementById(id); if (b) { b.textContent = text; b.className = 'side-b' + (cls ? ' ' + cls : ''); } };
  const renderNav = () => {
    document.querySelectorAll('#tabs .side-b').forEach(b => { if (!BADGE[b.id] && b.textContent) BADGE[b.id] = [b.textContent, b.className.replace('side-b', '').trim()]; }); // huy hiệu do module tự đặt (repN)
    $('#tabs').innerHTML = NAV.map(([g, items]) => `<div class="side-g">${g ? `<h2 class="side-h">${esc(L(g))}</h2>` : ''}${items.map(([k, icon, label, , b]) => `<a class="side-a" href="#${k}" data-tab="${k}"${k === tab ? ' aria-current="page"' : ''}><span class="side-i" aria-hidden="true">${navIc(icon)}</span><span class="nav-l">${esc(L(label))}</span>${b ? `<b class="side-b" id="${b}"></b>` : ''}</a>`).join('')}</div>`).join('');
    Object.entries(BADGE).forEach(([id, [t, c]]) => setBadge(id, t, c));
  };
  const ACT_H = {}; // tab → chiều cao hàng nút hành động lần vẽ trước (điện thoại: hàng nút xuống dòng riêng)
  const pageHead = t => {
    const it = ITEM[t]; if (!it) return;
    $('#pgHead').innerHTML = `<div class="pg-tx">${it.group ? `<div class="pg-crumb">${esc(L(it.group))}</div>` : ''}<h1 class="pg-t">${esc(L(it.label))}</h1><p class="pg-d">${esc(L(it.desc))}</p></div><div class="pg-act" id="pgAct"${ACT_H[t] ? ` style="min-height:${ACT_H[t]}px"` : ''}></div>`; // giữ chỗ nút hành động (vẽ sau khi có dữ liệu) theo lần mở trước → không đẩy nội dung
    document.title = L(it.label) + ' · Lexkite Admin';
    // tab con hub = nút Kit (btn; đang chọn = btn primary) trong .seg-f, ngay dưới tiêu đề (trên mô tả) – kiểu .hub-tabs ở admin.css (giao diện cuối = port Stitch, PR2)
    const hub = HUB_OF[t]; if (hub) { const nav = document.createElement('nav'); nav.className = 'hub-tabs seg-f'; nav.setAttribute('aria-label', L(ITEM[hub] ? ITEM[hub].label : '')); nav.innerHTML = HUBS[hub].map(k => `<a class="btn${k === t ? ' primary' : ''}" href="#${k}" data-go="${k}"${k === t ? ' aria-current="page"' : ''}>${navIc(ITEM[k].icon)}<span>${esc(L(ITEM[k].label))}</span></a>`).join(''); $('#pgHead .pg-tx').insertBefore(nav, $('#pgHead .pg-d')); } // tab con ngay dưới tiêu đề: mô tả dài/ngắn khác nhau không làm hàng tab nhảy lên xuống
  };
  // Dải luồng Studio → Thư viện → Phân phối → Đăng (+ Kho Drive) – js/admin-flow.js, tải lười chỉ ở 5 mục đó; lỗi tải không chặn mục
  const FLOW_TABS = new Set(['studio', 'video', 'dist', 'social']); // KHÔNG hiện ở Kho Drive (thuộc Hệ thống) – số liệu Drive chỉ một nguồn: tab Kho Drive
  const flowStrip = t => {
    const el = $('#flowStrip'); if (!el) return;
    if (!FLOW_TABS.has(t)) { el.hidden = true; el.innerHTML = ''; return; }
    lazy('AdminFlow', 'js/admin-flow.js').then(() => AdminFlow.paint(el, t, { capi, go, L, esc, ic: navIc, lang: () => LANG })).catch(() => { el.hidden = true; });
  };
  const setActions = html => { const a = $('#pgAct'); if (a) a.innerHTML = html; return a; };
  // Ngăn kéo thanh bên (điện thoại)
  const side = $('#side'), scrim = $('#scrim'), navBtn = $('#navBtn');
  const drawer = open => { side.classList.toggle('open', open); scrim.hidden = !open; navBtn.setAttribute('aria-expanded', String(open)); navBtn.querySelector('.sr-only').textContent = L(open ? 'Đóng menu' : 'Mở menu'); if (open) { const a = side.querySelector('[aria-current]') || side.querySelector('a'); if (a) a.focus(); } };
  navBtn.onclick = () => drawer(!side.classList.contains('open'));
  scrim.onclick = () => drawer(false);
  side.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('open')) { drawer(false); navBtn.focus(); } });
  $('.adm-skip').onclick = e => { e.preventDefault(); main.focus(); };
  const noAccess = u => { document.body.classList.remove('adm-boot'); $('#pgHead').innerHTML = ''; main.innerHTML = `<div class="card center adm-login"><h1 class="adm-login-t">${L('Không có quyền')}</h1><p class="muted">${L('{e} chưa được cấp quyền quản trị.', { e: esc(u.email) })}</p><button type="button" class="btn" id="swAcc">${L('Đổi tài khoản')}</button></div>`; $('#swAcc').onclick = () => auth.signOut().then(() => location.reload()); };
  // Cổng cửa: tài khoản không phải quản trị chỉ thấy màn từ chối (không vẽ thanh trên/thanh bên/nội dung quản trị)
  const deny = () => {
    document.body.classList.remove('adm-in', 'adm-boot'); side.hidden = true; $('#me').innerHTML = ''; $('#pgHead').innerHTML = ''; $('#tabs').innerHTML = '';
    main.innerHTML = `<div class="card center adm-login" id="denied"><h1 class="adm-login-t">${L('Tài khoản này không có quyền quản trị')}</h1><button type="button" class="btn primary" id="swAcc">${L('Đăng nhập bằng tài khoản khác')}</button></div>`;
    $('#swAcc').onclick = signIn;
  };
  // Hỏi máy chủ (adminGate) ngay sau đăng nhập: 403 = không phải quản trị; lỗi mạng khác → để luồng cũ xử lý (API vẫn chặn)
  const isAdmin = async () => { try { await api('whoami'); return true; } catch (e) { return !(e && e.message === 'forbidden'); } }; // máy chủ chỉ trả 403 'forbidden' khi chắc chắn không phải admin (lỗi tạm = 503 auth-retry)
  // Đổi VI ⇄ EN: lưu lựa chọn, vẽ lại thanh trên + thanh bên + tab đang mở (không tải lại trang)
  async function setLang(l) {
    if (guard && guard() && !(await leaveOk())) return;
    LANG = l; try { localStorage.setItem('lk.admLang', l); } catch (e) { /* bỏ qua */ }
    regionNames = mkRegion(); paintStatic();
    if (user) renderMe(user);
    if (user && denied) noAccess(user); else if (user && document.body.classList.contains('adm-in')) { renderNav(); show(tab, { force: true }); }
  }

  auth.onAuthStateChanged(async u => {
    user = u;
    if (!u) { document.body.classList.remove('adm-boot'); return; } // chưa đăng nhập → mới hiện thẻ Đăng nhập (đã đăng nhập sẵn: không nháy thẻ trong lúc chờ whoami)
    if (!(await isAdmin())) { user = null; denied = true; deny(); try { await auth.signOut(); } catch (e) { /* bỏ qua */ } return; }
    // Chống nhảy (owner 7/11 "lỗi nhảy giật"): khung (thanh bên + banner Kho Drive) dựng xong TRƯỚC khi vẽ tab đầu → nội dung không bị đẩy ngang
    // (thanh bên hiện muộn) hay đẩy xuống (banner chèn muộn). Cảnh báo Drive gọi SAU whoami (cổng: chưa qua cổng chỉ được gọi whoami – admin-gate.mjs), chờ tối đa 1,2 s.
    await Promise.race([driveAlerts(), new Promise(r => setTimeout(r, 1200))]);
    renderMe(u);
    try {
      let cachedPref = null;
      try { cachedPref = JSON.parse(sessionStorage.getItem('adm.pref') || 'null'); } catch (e) { /* bỏ qua */ }
      if (cachedPref && cachedPref.autoLogoutMin) setupIdleTimer(cachedPref.autoLogoutMin);
      prefApi('get').then(r => {
        if (r && r.pref) {
          try { sessionStorage.setItem('adm.pref', JSON.stringify(r.pref)); } catch (e) { /* bỏ qua */ }
          if (r.pref.autoLogoutMin) setupIdleTimer(r.pref.autoLogoutMin);
        }
      }).catch(() => {});
      const defTab = (cachedPref && cachedPref.tab && VIEWS[cachedPref.tab]) ? cachedPref.tab : 'overview';
      try { if (canon(location.hash) !== location.hash.slice(1)) history.replaceState(null, '', '#' + canon(location.hash)); } catch (e) { /* bỏ qua */ }
      const h = baseOf(location.hash), first = VIEWS[h] ? h : defTab; tab = first;
      document.body.classList.add('adm-in'); side.hidden = false; denied = false; renderNav(); // khung trước, nội dung sau (chống nhảy ngang)
      await show(first, { force: true, first: true });
      badges(true);
      try { localStorage.setItem('lk.noTrack', '1'); } catch (e) { /* bỏ qua */ } // máy của quản trị: app không gửi thống kê (js/app.js)
    } catch (e) {
      if (e && e.message === 'forbidden') { denied = true; document.body.classList.remove('adm-in'); side.hidden = true; $('#tabs').innerHTML = ''; noAccess(u); return; }
      // lỗi tải dữ liệu (D1 hết hạn mức, mạng…) ≠ không có quyền → vẫn vào quản trị, báo lỗi + nút thử lại thay vì 'Access denied'
      document.body.classList.add('adm-in'); side.hidden = false; denied = false; renderNav(); badges(true);
      main.innerHTML = `<div class="card center"><h2>${L('Không tải được dữ liệu')}</h2><p class="muted">${esc(String(e && e.message || e).slice(0, 300))}</p><button type="button" class="btn primary" id="admRetry">${L('Thử lại')}</button></div>`;
      $('#admRetry').onclick = () => location.reload();
    }
  });

  // ---------- Điều hướng: liên kết thanh bên, #hash, bảng lệnh; chặn rời trang khi còn thay đổi chưa lưu ----------
  const leaveOk = () => confirmDlg({ title: L('Bỏ thay đổi chưa lưu?'), body: L('Bạn có thay đổi chưa lưu. Rời trang sẽ mất các thay đổi này.'), ok: L('Bỏ thay đổi'), cancel: L('Ở lại'), danger: true });
  async function go(hash) {
    hash = canon(hash); const t = baseOf(hash); if (!VIEWS[t] || !user || denied) return;
    if (guard && guard() && !(await leaveOk())) return;
    guard = null; drawer(false);
    if ('#' + String(hash).replace(/^#/, '') !== location.hash) { try { history.pushState(null, '', '#' + String(hash).replace(/^#/, '')); } catch (e) { location.hash = hash; return; } }
    show(t, { force: true });
  }
  $('#tabs').addEventListener('click', e => {
    const a = e.target.closest('a[data-tab]'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); go(a.dataset.tab === tab ? a.dataset.tab : a.getAttribute('href'));
  });
  // ---------- Bảng không bao giờ tràn thẻ (owner 3/11: bảng Nền tảng lòi khỏi thẻ ở ~300 px) ----------
  // Mọi tab (kể cả js/admin-*.js) vẽ vào #main: bảng nào chưa nằm trong khung cuộn thì tự bọc .tbl-x (cuộn ngang TRONG thẻ);
  // mọi khung cuộn ngang được gắn gợi ý mờ mép (.sx-l/.sx-r) khi còn nội dung bên trái/phải. Quét gộp 1 lần/khung hình.
  const SCROLLX = '.tbl-x, .tbl-wrap, .g-wrap, .drv-tw, .ds-tw, [data-sx]';
  const sxHint = el => { const m = el.scrollWidth - el.clientWidth; el.classList.toggle('sx-l', m > 1 && el.scrollLeft > 1); el.classList.toggle('sx-r', m > 1 && el.scrollLeft < m - 1); };
  const sxRO = window.ResizeObserver ? new ResizeObserver(es => es.forEach(x => sxHint(x.target))) : null;
  const fitTables = () => {
    cardTables(); fsheets();
    for (const t of main.querySelectorAll('table')) {
      if (t.closest(SCROLLX)) continue;
      let p = t.parentElement; while (p && p !== main && !/auto|scroll/.test(getComputedStyle(p).overflowX)) p = p.parentElement;
      if (p && p !== main) { p.dataset.sx = ''; continue; } // khung cuộn tự viết (style="overflow-x:auto") → chỉ gắn gợi ý
      const w = document.createElement('div'); w.className = 'tbl-x'; t.replaceWith(w); w.appendChild(t);
    }
    for (const el of main.querySelectorAll(SCROLLX)) {
      if (el.dataset.sxOn) { sxHint(el); continue; }
      el.dataset.sxOn = 1; el.addEventListener('scroll', () => sxHint(el), { passive: true }); if (sxRO) sxRO.observe(el); sxHint(el);
      if (!el.hasAttribute('tabindex') && el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0; // cuộn được bằng bàn phím
    }
  };
  // ---------- Điện thoại ≤640 px (owner 3/11, iPhone 390 px): bảng → danh sách thẻ, bộ lọc → sheet "Lọc", ô ngày có chữ gợi ý ----------
  // Một cơ chế cho MỌI tab: bảng nào trên điện thoại rộng hơn khung (hoặc gắn data-cards) chuyển thành thẻ – mỗi ô kèm nhãn cột (data-label lấy từ <th>);
  // khối gắn data-fsheet = bộ lọc → nút "Lọc · n" + sheet trượt từ đáy (giữ nguyên ô, trình xử lý). data-keep-table = giữ dạng bảng (lưới số nhỏ).
  const MOB = matchMedia('(max-width: 640px)');
  const headTxt = th => { if (!th) return ''; const c = th.cloneNode(true); c.querySelectorAll('.sr-only, input, [aria-hidden="true"]').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const cardTables = () => {
    for (const t of main.querySelectorAll('table')) {
      if (t.matches('[data-keep-table]')) continue;
      const hr = t.tHead && t.tHead.rows[t.tHead.rows.length - 1];
      if (hr) { // nhãn cột cho từng ô chưa có nhãn (thân bảng vẽ lại vẫn được gắn)
        const hs = []; for (const th of hr.cells) for (let k = 0; k < (th.colSpan || 1); k++) hs.push(headTxt(th));
        for (const r of t.tBodies[0] ? t.tBodies[0].rows : []) { let k = 0; for (const td of r.cells) { const h = hs[k]; if (h && !td.hasAttribute('data-label') && (td.colSpan || 1) === 1) td.dataset.label = h; k += td.colSpan || 1; } }
      }
      if (!MOB.matches) { t.classList.remove('tbl-cards'); continue; }
      if (t.matches('[data-cards]')) { t.classList.add('tbl-cards'); continue; }
      t.classList.remove('tbl-cards'); const box = t.closest(SCROLLX) || t.parentElement;
      if (Math.max(t.scrollWidth, t.getBoundingClientRect().width) > box.clientWidth + 1) t.classList.add('tbl-cards');
    }
  };
  const fsCount = el => [...el.querySelectorAll('select, input')].filter(x => !x.matches('[data-fs-nc], [type=search], [type=hidden]') && (x.tagName === 'SELECT' ? x.selectedIndex > 0 && x.value !== (x.options[0] || {}).value : x.type === 'checkbox' ? x.checked : x.value !== '')).length;
  const fsPaint = el => { const b = el.previousElementSibling; if (!b || !b.classList.contains('fs-btn')) return; const n = fsCount(el); b.querySelector('.fs-n').textContent = n ? String(n) : ''; b.setAttribute('aria-label', n ? L('Lọc · {n} đang bật', { n }) : L('Lọc')); };
  let fsScrim = null;
  const fsOpen = (el, o) => {
    if (!fsScrim) { fsScrim = document.createElement('div'); fsScrim.className = 'fs-scrim'; fsScrim.hidden = true; document.body.appendChild(fsScrim); fsScrim.onclick = () => main.querySelectorAll('.fsheet.open').forEach(x => fsOpen(x, false)); }
    el.classList.toggle('open', o); fsScrim.hidden = !o; document.body.classList.toggle('fs-on', o);
    const b = el.previousElementSibling; if (b && b.classList.contains('fs-btn')) b.setAttribute('aria-expanded', String(o));
    if (o) { const f = el.querySelector('select, input:not([type=hidden]), button:not(.fs-x)'); if (f) f.focus({ preventScroll: true }); } else if (b && el.contains(document.activeElement)) b.focus();
  };
  const fsPref = () => { try { return localStorage.getItem('lk.admFs') === '1'; } catch (e) { return false; } };
  const fsIn = (el, o, init) => { el.classList.toggle('fs-in', o); const b = el.previousElementSibling; if (b && b.classList.contains('fs-btn') && !MOB.matches) b.setAttribute('aria-expanded', String(o)); if (!init) { try { localStorage.setItem('lk.admFs', o ? '1' : '0'); } catch (e) { /* bỏ qua */ } if (o) { const f = el.querySelector('select, input:not([type=hidden])'); if (f) f.focus({ preventScroll: true }); } } };
  const fsheets = () => {
    for (const el of main.querySelectorAll('[data-fsheet]')) {
      if (!el.dataset.fsOn) {
        el.dataset.fsOn = 1; el.classList.add('fsheet'); if (!el.id) el.id = 'fs' + Math.random().toString(36).slice(2, 8);
        el.setAttribute('role', 'group'); el.setAttribute('aria-label', L('Bộ lọc'));
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm fs-btn'; b.setAttribute('aria-controls', el.id); b.setAttribute('aria-expanded', 'false');
        b.innerHTML = `${ic('tune')}<span>${esc(L('Lọc'))}</span><span class="fs-n" aria-hidden="true"></span>`; el.before(b);
        const body = document.createElement('div'); body.className = 'fs-body'; while (el.firstChild) body.appendChild(el.firstChild); el.appendChild(body); // đầu/thân cuộn/chân tách riêng → chân không đè nút
        el.insertAdjacentHTML('afterbegin', `<div class="fs-head"><b>${esc(L('Lọc'))}</b><button type="button" class="adm-ibtn fs-x" aria-label="${esc(L('Đóng'))}">✕</button></div>`);
        el.insertAdjacentHTML('beforeend', `<div class="fs-foot"><button type="button" class="btn primary fs-done">${esc(L('Xong'))}</button></div>`);
        b.onclick = () => (MOB.matches ? fsOpen(el, true) : fsIn(el, !el.classList.contains('fs-in')));
        fsIn(el, fsPref() || fsCount(el) > 0, true); // máy tính: bộ lọc thu gọn sau nút "Lọc · n" (kiểu Linear/Stripe), mở sẵn khi đang có lọc hoặc lần trước để mở
        el.addEventListener('click', e => { if (e.target.closest('.fs-x, .fs-done')) fsOpen(el, false); });
        el.addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('open')) { e.stopPropagation(); fsOpen(el, false); } });
        el.addEventListener('change', () => fsPaint(el)); el.addEventListener('input', () => fsPaint(el));
      }
      fsPaint(el); if (!MOB.matches && el.classList.contains('open')) fsOpen(el, false);
    }
    for (const d of main.querySelectorAll('input[type=date]:not([data-ph-on])')) { // iOS: ô ngày trống không có placeholder → gợi ý phủ lên, ẩn khi đã chọn
      d.dataset.phOn = 1; const w = document.createElement('span'); w.className = 'date-w'; d.replaceWith(w); w.appendChild(d);
      w.insertAdjacentHTML('beforeend', `<span class="date-ph" aria-hidden="true">${esc(d.getAttribute('placeholder') || L('dd/mm/yyyy'))}</span>`);
      if (!d.getAttribute('aria-describedby') && !d.getAttribute('placeholder')) d.setAttribute('placeholder', L('dd/mm/yyyy'));
      const p = () => w.classList.toggle('has-v', !!d.value); d.addEventListener('input', p); d.addEventListener('change', p); p();
    }
    for (const d of main.querySelectorAll('.date-w')) d.classList.toggle('has-v', !!(d.querySelector('input') || {}).value); // giá trị đặt bằng mã (chế độ xem đã lưu, Bỏ lọc)
  };
  MOB.addEventListener ? MOB.addEventListener('change', () => fitTables()) : MOB.addListener(() => fitTables());
  let fitQ = 0; new MutationObserver(() => { if (!fitQ) fitQ = requestAnimationFrame(() => { fitQ = 0; fitTables(); }); }).observe(main, { childList: true, subtree: true });
  main.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g && !(e.metaKey || e.ctrlKey)) { e.preventDefault(); go(g.dataset.go); return; }
    if (e.target.closest('[data-retry]')) { fresh(); show(tab, { force: true }); }
  });
  $('#pgHead').addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g && !(e.metaKey || e.ctrlKey)) { e.preventDefault(); go(g.dataset.go); } });
  addEventListener('hashchange', async () => { // gõ/đổi #tab trên thanh địa chỉ, Quay lại/Tiến
    if (canon(location.hash) !== location.hash.slice(1)) { try { history.replaceState(null, '', '#' + canon(location.hash)); } catch (e) { /* bỏ qua */ } }
    const h = baseOf(canon(location.hash)); if (!VIEWS[h] || !user || denied) return;
    if (guard && guard()) { if (!(await leaveOk())) { try { history.replaceState(null, '', '#' + tab); } catch (e) { /* bỏ qua */ } return; } guard = null; }
    show(h, { force: true });
  });
  addEventListener('beforeunload', e => { if (guard && guard()) { e.preventDefault(); e.returnValue = ''; } });
  async function show(t, o = {}) {
    if (!VIEWS[t]) t = 'overview';
    stopLive(); guard = null; tab = t; const my = ++seq;
    try { const cur = location.hash.slice(1); history.replaceState(null, '', '#' + t + (baseOf(cur) === t ? cur.slice(t.length) : '')); } catch (e) { /* bỏ qua */ }
    document.querySelectorAll('#tabs a[data-tab]').forEach(a => { if (a.dataset.tab === (HUB_OF[t] || t)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    pageHead(t); flowStrip(t);
    // Mỗi lần vẽ 1 khung riêng: view đang chờ mạng của tab trước chỉ ghi vào khung cũ (đã tách khỏi trang) → không bao giờ đè tab mới (R1)
    // Chống nhảy khi chuyển tab: giữ chiều cao cũ của #main tới khi tab mới vẽ xong (khung xương/"Đang tải…" thấp hơn → trang co rồi giãn = giật)
    const keepH = !o.first && main.offsetHeight; if (keepH) main.style.minHeight = keepH + 'px';
    if (!o.first && main.getBoundingClientRect().top < 0) window.scrollTo(0, 0); // tab mới mở từ đầu trang
    const host = document.createElement('div'); host.className = 'view-host'; host.style.display = 'contents'; host.dataset.view = t; host.innerHTML = skel(); main.replaceChildren(host);
    try { await VIEWS[t](host); }
    catch (e) { if (o.first || e.message === 'forbidden') throw e; if (my === seq && e.message !== 'reauth') host.innerHTML = errBox(e); }
    finally { if (keepH && my === seq) settleH(my); if (my === seq) setTimeout(() => { const a = $('#pgAct'); if (my === seq && a) ACT_H[t] = a.childElementCount ? a.offsetHeight : 0; }, 1500); }
  }
  // Nhả min-height khi tab mới đã ổn định (module tải lười còn vẽ tiếp sau khi VIEWS[t] trả về): 350 ms không đổi DOM, tối đa 4 s
  function settleH(my) {
    let tm = 0; const done = () => { mo.disconnect(); clearTimeout(tm); clearTimeout(cap); if (my === seq) main.style.minHeight = ''; };
    const mo = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(done, 350); }); mo.observe(main, { childList: true, subtree: true });
    tm = setTimeout(done, 350); const cap = setTimeout(done, 4000);
  }
  async function badges(drvLoaded) {
    if (!drvLoaded) driveAlerts(); // lần đầu: cảnh báo Drive đã tải cùng whoami (onAuthStateChanged) – không gọi trùng
    try {
      const [o, a, nst] = await Promise.all([api('overview'), api('alerts'), api('noticeStats').catch(() => ({}))]);
      setBadge('notN', nst && nst.active ? num(nst.active) : '');
      setBadge('inboxN', o.inbox && o.inbox.open ? num(o.inbox.open) : '', 'hot');
      const n = (a.rows || []).filter(r => !r.ok).length; setBadge('alertN', n ? num(n) : '', 'hot');
    } catch (e) { /* huy hiệu không bắt buộc */ }
    try { const c = await repCounts(); setBadge('repN', c && c.new ? num(c.new) : ''); } catch (e) { /* bỏ qua */ }
    try { const sg = (await signals()).filter(x => x.lv === 'crit' || x.lv === 'warn'); setBadge('todayN', sg.length ? num(sg.length) : '', sg.some(x => x.lv === 'crit') ? 'hot' : ''); } catch (e) { /* bỏ qua */ }
  }
  // Cảnh báo chủ động Kho Drive (functions/api/drive.js op alerts): banner đỏ/vàng trên mọi tab + huy hiệu Kho Drive
  const DRV_T = { tidy: 'Tự dọn: Drive {e} đã chuyển {n} file ({g} GB) vào thùng rác', tidy_stop: 'Tự dọn dừng ở Drive {e} – cần xem lại', capacity: 'Nâng gói Cloudflare 5 USD trước ngày {d}', 'capacity-src': 'D1: nguồn đọc {r} = {p}% hạn mức Free ngày {d} (ngân sách 10%)', conn: 'Drive {e} mất kết nối – bấm Kết nối lại', net: 'Drive {e}: Google không phản hồi {n} lần liên tiếp', upload: 'Drive {e}: tải lên lỗi {n} lần liên tiếp', quota: 'Drive {e} đã dùng {p}%', pool: 'Toàn kho chỉ còn {g} GB trống', replica: '{n} file chỉ còn 1 bản sao', poolpct: 'Toàn Kho Drive đã dùng {p}% – nối thêm Drive', gitsize: 'Repo git {r} đã {g} GB (> 2 GB)', d1: 'D1 đã đọc {n} M dòng hôm nay ({p}%) – việc nền tạm dừng', footage: 'Kho footage: {n} file lỗi/thiếu bản sao (footage-verify)', ci: 'CI: {n} workflow đỏ trên main trong 24 h – xem issue nhãn ci-failure (bản tin ci-triage)', deploy: 'Bản deploy production KHÔNG qua smoke – xem issue ci-failure, khôi phục: docs/ROLLBACK.md', backup_d1: 'Sao lưu D1 lỗi hoặc diễn tập khôi phục thất bại – xem docs/ROLLBACK.md', backup_code: 'Sao lưu mã nguồn (git bundle) lỗi – xem docs/ROLLBACK.md', backup_rel: 'Lưu bản phát hành (AAB/IPA/zip add-on) lỗi – xem docs/ROLLBACK.md', ci_hog: 'CI: {n} workflow tốn runner bất thường – xem issue ‘CI tốn runner bất thường’ (docs/CI-RUNNERS.md)' }; // giữ khớp alertTxt trong admin-drive.js
  let drvAl = null;
  // Cảnh báo chung một nguồn (drive_alerts) nhưng không phải loại nào cũng thuộc Kho Drive → nhãn + trang đích theo loại; huy hiệu Kho Drive chỉ đếm cảnh báo Drive
  // (27/10: cảnh báo CI hiện dưới nhãn "Kho Drive" + ⛔ ở mục Kho Drive → tưởng Drive hỏng).
  const ALERT_DST = { capacity: ['Hạn mức', 'quota', 'Xem Hạn mức'], 'capacity-src': ['Hạn mức', 'quota', 'Xem Hạn mức'], d1: ['Hạn mức', 'quota', 'Xem Hạn mức'], gitsize: ['Lưu trữ', 'storage', 'Xem Lưu trữ'],
    ci: ['Hệ thống', 'alerts', 'Xem Cảnh báo'], deploy: ['Hệ thống', 'alerts', 'Xem Cảnh báo'], backup_d1: ['Hệ thống', 'alerts', 'Xem Cảnh báo'], backup_code: ['Hệ thống', 'alerts', 'Xem Cảnh báo'], backup_rel: ['Hệ thống', 'alerts', 'Xem Cảnh báo'] };
  const DRV_DST = ['Kho Drive', 'drive', 'Xem Kho Drive'], dstOf = a => ALERT_DST[a.t] || DRV_DST;
  const drvText = a => { const p = a.p || {}; return DRV_T[a.t] ? L(DRV_T[a.t], { e: p.email || '', n: p.n ?? '', p: p.pct ?? '', g: p.gb ?? '', d: p.by || '', r: p.repo || '' }) : L('Cảnh báo hệ thống: {k}', { k: a.kind || a.t || '?' }); };
  const paintDrv = () => {
    const al = drvAl || [], crit = al.filter(a => a.level === 'crit'), dal = al.filter(a => dstOf(a) === DRV_DST), dcrit = dal.some(a => a.level === 'crit');
    setBadge('drvN', dal.length ? (dcrit ? '⛔' : '⚠') + dal.length : '', dcrit ? 'drv-crit' : '');
    let el = $('#drvBanner');
    if (!al.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'drvBanner'; el.setAttribute('role', 'alert'); $('#pgHead').parentNode.insertBefore(el, $('#pgHead')); }
    const top = crit[0] || al[0], p = top.p || {}, dst = dstOf(top);
    el.className = 'drv-banner ' + (crit.length ? 'crit' : 'warn');
    el.innerHTML = `<b>${crit.length ? '⛔' : '⚠️'} ${esc(L(dst[0]))}:</b> <span>${esc(drvText(top))}${al.length > 1 ? ' ' + esc(L('(+{n} cảnh báo khác)', { n: al.length - 1 })) : ''}</span> <a href="#${dst[1]}" data-go="${dst[1]}">${esc(L(dst[2]))} →</a>`;
    el.querySelector('a').onclick = e => { e.preventDefault(); go(dst[1]); };
  };
  async function driveAlerts() { try { const r = await dapi('alerts'); drvAl = r.alerts || []; } catch (e) { return; } paintDrv(); }
  // Tab quản trị để mở lâu (vd cả buổi sáng): quay lại tab → tải lại cảnh báo, không giữ cảnh báo cũ đã hết (≥ 60 s giữa 2 lần, tiết kiệm lượt đọc D1)
  let drvAt = 0;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.classList.contains('adm-in') && Date.now() - drvAt > 60e3) { drvAt = Date.now(); driveAlerts(); } });

  // ---------- Tín hiệu: MỘT nguồn số + mức + link cho Hôm nay, Trung tâm cảnh báo, Sức khỏe hệ thống, huy hiệu (R3, docs/specs/admin-audit.md) ----------
  // Mức: crit = ảnh hưởng người học/dữ liệu (deploy/sao lưu hỏng, lỗi JS vượt ngưỡng, hạn mức ≥ 90 %, Drive ⛔) · warn = cần anh xử lý · info = biết để theo dõi · ok.
  const LV = { crit: [0, 'bad', 'Nghiêm trọng'], warn: [1, 'warn', 'Cần xử lý'], info: [2, 'info', 'Theo dõi'], ok: [3, 'ok', 'Ổn'] };
  const SIG_SRC = { workflow: ['CI & tác vụ', 'alerts'], errors: ['Lỗi JavaScript', 'alerts'], inbox: ['Hộp thư', 'inbox'], mail: ['Hộp thư', 'inbox'], backlink: ['Backlink & PR', 'backlinks'], brand: ['Thương hiệu', 'backlinks'], copy: ['Bản sao chép', 'backlinks'], capacity: ['Hạn mức', 'quota'], drive: ['Kho Drive', 'drive'], quality: ['Chất lượng', 'quality'], reports: ['Báo lỗi', 'reports'], notices: ['Gửi tới người học', 'notices'] };
  const CRIT_WF = /deploy|pages|prod|release|backup|sao lưu|health|rà soát/i;
  // METRICS:start – R3: MỘT bảng số liệu. Mỗi số có đúng MỘT hàm trả mức (crit/warn/info/ok, null = chưa có/không đọc được);
  // màu chip = LV[mức][1] qua lvc(). Mọi tab (Hôm nay, Tổng quan, Trung tâm cảnh báo, Sức khỏe, Dịch vụ, Lưu trữ, huy hiệu) gọi ở đây.
  // Cổng scripts/test/admin-metrics.mjs: cấm tự so ngưỡng ngoài khối này. Ngưỡng hạn mức khớp alerts máy chủ (functions/api/admin.js QUOTA_*).
  const QUOTA_WARN = 70, QUOTA_CRIT = 90, STICK_STD = 25, REPORTS_WARN = 10;
  const METRICS = {
    quota: pct => pct == null || pct === '' || isNaN(+pct) ? null : +pct >= QUOTA_CRIT ? 'crit' : +pct >= QUOTA_WARN ? 'warn' : 'ok',
    errors: row => !row ? null : !row.ok ? 'crit' : +row.n ? 'info' : 'ok', // ngưỡng lỗi/24 h = config alert_errors (máy chủ đặt row.ok)
    quality: q => !q || q._err || q.score == null ? null : +q.score >= (+q.standard || 100) ? 'ok' : 'warn',
    inbox: (row, open) => row && !row.ok ? 'warn' : +open ? 'info' : 'ok', // máy chủ: cần xử lý khi tin cũ nhất > 2 ngày
    workflow: r => r.ok ? (r.warn ? 'warn' : 'ok') : !r.unreadable && CRIT_WF.test(r.name || '') ? 'crit' : 'warn',
    ci: rows => { const wf = rows.filter(r => r.kind === 'workflow'), unread = wf.some(r => r.unreadable), bad = wf.filter(r => !r.ok && !r.unreadable);
      return { total: wf.length, bad: unread ? null : bad.length, lv: unread ? null : bad.reduce((w, r) => METRICS.workflow(r) === 'crit' ? 'crit' : w, bad.length ? 'warn' : 'ok') }; },
    row: r => r.kind === 'workflow' ? METRICS.workflow(r) : r.kind === 'errors' ? METRICS.errors(r) || 'info' : r.kind === 'capacity' ? METRICS.quota(r.pct) || (r.ok ? (r.warn ? 'warn' : 'ok') : 'crit')
      : r.kind === 'copy' ? (r.ok ? 'ok' : 'info') : /^(inbox|mail|brand|backlink)$/.test(r.kind) ? (r.ok && !r.warn ? 'ok' : 'warn') : r.ok ? (r.warn ? 'warn' : 'ok') : 'crit',
    reports: n => +n >= REPORTS_WARN ? 'warn' : +n ? 'info' : null,
    stick: p => +p >= STICK_STD ? 'ok' : 'warn',
    keys: gk => !gk || !gk.set ? 'warn' : (gk.keys || []).some(k => !k.cooling) ? 'ok' : 'crit',
    drive: list => list.some(d => d.level === 'crit') ? 'crit' : list.length ? 'warn' : 'ok',
  };
  const lvc = lv => lv ? LV[lv][1] : ''; // mức → class chip/meter
  // METRICS:end
  let repC = null;
  async function repCounts() {
    if (repC && Date.now() - repC.at < 30e3) return repC.p;
    const p = (async () => { const r = await fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify({ op: 'list', status: 'new' }) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status); return j.counts || {}; })();
    repC = { at: Date.now(), p }; p.catch(() => { repC = null; }); return p;
  }
  async function signals() {
    const [a, o, q, rc] = await Promise.all([api('alerts'), api('overview').catch(() => ({})), api('quality').catch(e => ({ _err: String(e && e.message || e) })), repCounts().catch(() => null)]);
    const out = [], add = (lv, kind, title, detail, go, at) => out.push({ lv, kind, src: L((SIG_SRC[kind] || [kind])[0]), title, detail: detail || '', go: go || (SIG_SRC[kind] || [])[1] || 'alerts', at: at || 0 });
    for (const r of a.rows || []) {
      add(METRICS.row(r), r.kind || 'workflow', r.name, r.conclusion || r.status || '', r.kind === 'workflow' && r.url ? '' : null, r.at); if (r.url && r.kind === 'workflow') out[out.length - 1].url = r.url;
    }
    const open = +((o.inbox || {}).open) || 0; if (open && !(a.rows || []).some(r => r.kind === 'inbox' && !r.ok)) add('info', 'inbox', L('Tin nhắn chờ trả lời'), L('{n} tin', { n: num(open) }));
    if (rc && METRICS.reports(rc.new)) add(METRICS.reports(rc.new), 'reports', L('Báo lỗi mới chưa phân loại'), L('{n} báo lỗi', { n: num(rc.new) }));
    if (q._err) add('info', 'quality', L('Rà soát hằng ngày'), L('không đọc được') + ' · ' + q._err.slice(0, 60));
    else if (q.score == null) add('info', 'quality', L('Rà soát hằng ngày'), L('chưa chạy'));
    else add(METRICS.quality(q), 'quality', L('Rà soát hằng ngày'), L('{s}% · chuẩn {t}%', { s: q.score, t: q.standard || 100 }), 'quality', q.at);
    for (const d of drvAl || []) { const dst = dstOf(d); add(d.level === 'crit' ? 'crit' : 'warn', dst === DRV_DST ? 'drive' : 'capacity', L(dst[0]), drvText(d), dst[1]); }
    return out.sort((x, y) => LV[x.lv][0] - LV[y.lv][0] || (y.at || 0) - (x.at || 0));
  }
  const lvChip = lv => `<span class="chip ${LV[lv][1]}">${esc(L(LV[lv][2]))}</span>`;
  const sigAct = x => x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L('Mở lượt chạy ↗'))}</a>` : `<a href="#${esc(x.go)}" data-go="${esc(x.go)}">${esc(L('Xử lý →'))}</a>`;
  // Bảng tín hiệu có lọc mức + nguồn (dùng ở Trung tâm cảnh báo; Hôm nay dùng bản rút gọn chỉ crit/warn)
  function sigTable(host, list, o = {}) {
    const st = { lv: o.lv || 'all', src: '' }, srcs = [...new Set(list.map(x => x.src))].sort();
    const cnt = k => k === 'all' ? list.filter(x => x.lv !== 'ok').length : list.filter(x => x.lv === k).length;
    host.innerHTML = `<div class="card-h sig-tools"><div class="seg-f" role="group" aria-label="${esc(L('Lọc theo mức độ'))}">${['all', 'crit', 'warn', 'info', 'ok'].map(k => `<button type="button" class="chip-f sig-f" data-lv="${k}" aria-pressed="${st.lv === k}">${esc(k === 'all' ? L('Cần xem') : L(LV[k][2]))} <b>${num(cnt(k))}</b></button>`).join('')}</div>
      <select class="sig-src" aria-label="${esc(L('Lọc theo nguồn'))}"><option value="">${esc(L('Mọi nguồn'))}</option>${srcs.map(x => `<option>${esc(x)}</option>`).join('')}</select></div><div class="sig-t"></div>`;
    const draw = () => {
      host.querySelectorAll('.sig-f').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lv === st.lv)));
      const rows = list.filter(x => (st.lv === 'all' ? x.lv !== 'ok' : x.lv === st.lv) && (!st.src || x.src === st.src));
      dataTable(host.querySelector('.sig-t'), [
        { k: 'lv', label: L('Mức'), sort: r => LV[r.lv][0], html: r => lvChip(r.lv) },
        { k: 'src', label: L('Nguồn'), sort: r => r.src, cls: 'small nowrap', html: r => esc(r.src) },
        { k: 't', label: L('Nội dung'), sort: r => r.title, cls: 'msg', html: r => `<b>${esc(r.title)}</b>${r.detail ? `<br><span class="small muted">${esc(r.detail)}</span>` : ''}` },
        { k: 'at', label: L('Lúc'), sort: r => r.at || 0, cls: 'small nowrap', html: r => r.at ? rel(r.at) : '' },
        { k: 'go', label: '', html: sigAct },
      ], rows, { sort: ['lv', 'asc'], pageSize: 50, empty: st.lv === 'all' ? [L('Không có gì cần xem'), L('Mọi hệ thống đang ổn.'), '✓'] : [L('Không có mục ở mức này')] });
    };
    host.querySelectorAll('.sig-f').forEach(b => { b.onclick = () => { st.lv = b.dataset.lv; draw(); }; });
    host.querySelector('.sig-src').onchange = e => { st.src = e.target.value; draw(); };
    draw();
  }

  // ---------- Bảng lệnh Ctrl/⌘+K: nhảy tới mọi mục + vài lệnh nhanh ----------
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const raw = s => s.split('@@')[0];
  const cmdItems = () => {
    const pages = [];
    [...NAV, ...SUB].forEach(([g, items]) => items.forEach(([k, icon, label]) => k !== 'vault' && pages.push({ g: 'Trang', icon, t: L(label), hint: g ? L(g) : '', kw: [k, raw(label), EN[label] || '', g], run: () => go(k) })));
    [['drive/browse', 'folder_open', 'Kho Drive · Duyệt file'], ['drive/ledger', 'menu_book', 'Kho Drive · Sổ kho'], ['drive/audit', 'receipt_long', 'Kho Drive · Nhật ký']].forEach(([h, icon, label]) => pages.push({ g: 'Trang', icon, t: L(label), hint: '#' + h, kw: [h, raw(label), EN[label]], run: () => go(h) }));
    const cmds = [
      { g: 'Lệnh', icon: 'refresh', t: L('Tải lại trang này'), kw: ['reload', 'refresh', 'tai lai'], run: () => show(tab, { force: true }) },
      { g: 'Lệnh', icon: 'contrast', t: L('Đổi giao diện sáng/tối'), kw: ['theme', 'dark', 'light', 'giao dien', 'toi', 'sang'], run: cycleTheme },
      { g: 'Lệnh', icon: 'language', t: LANG === 'vi' ? L('Đổi sang tiếng Anh') : L('Đổi sang tiếng Việt'), kw: ['language', 'english', 'vietnamese', 'ngon ngu'], run: () => setLang(LANG === 'vi' ? 'en' : 'vi') },
      { g: 'Lệnh', icon: 'home', t: L('Về app'), kw: ['app', 'home'], run: () => { location.href = '/app/#/home'; } },
      { g: 'Lệnh', icon: 'logout', t: L('Thoát'), kw: ['sign out', 'logout', 'thoat'], run: () => auth.signOut().then(() => location.reload()) },
    ];
    return [...pages, ...cmds];
  };
  function palette() {
    if (!user || denied || $('#cmdkDlg')) return;
    const items = cmdItems();
    const d = modal(`<div class="cmdk-in">${ic('search')}<input id="cmdkQ" type="text" role="combobox" aria-expanded="true" aria-controls="cmdkL" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${esc(L('Tìm trang hoặc lệnh…'))}" aria-label="${esc(L('Tìm trang hoặc lệnh…'))}"></div><ul class="cmdk-l" id="cmdkL" role="listbox" aria-label="${esc(L('Kết quả'))}"></ul><div class="cmdk-foot" aria-hidden="true"><span><kbd>↑</kbd> <kbd>↓</kbd> ${esc(L('chọn'))}</span><span><kbd>↵</kbd> ${esc(L('mở'))}</span><span><kbd>Esc</kbd> ${esc(L('đóng'))}</span></div>`, 'cmdk-dlg', L('Bảng lệnh'));
    d.id = 'cmdkDlg';
    const q = d.querySelector('#cmdkQ'), ul = d.querySelector('#cmdkL'); let list = [], sel = 0;
    const draw = () => {
      const words = fold(q.value).split(/\s+/).filter(Boolean);
      list = items.filter(it => { const hay = fold([it.t, it.hint || '', ...(it.kw || [])].join(' ')); return words.every(w => hay.includes(w)); });
      sel = Math.min(sel, Math.max(0, list.length - 1));
      let g = '', i = 0; ul.innerHTML = list.map(it => { const head = it.g !== g ? `<li class="cmdk-g" role="presentation">${esc(L(g = it.g))}</li>` : ''; const id = i; i++; return `${head}<li class="cmdk-o" role="option" id="cmdk-o-${id}" data-i="${id}" aria-selected="${id === sel}"><span class="cmdk-i" aria-hidden="true">${navIc(it.icon)}</span><span>${esc(it.t)}</span>${it.hint ? `<span class="hint">${esc(it.hint)}</span>` : ''}</li>`; }).join('') || `<li class="cmdk-g" role="presentation">${esc(L('Không tìm thấy'))}</li>`;
      if (list.length) { q.setAttribute('aria-activedescendant', 'cmdk-o-' + sel); const el = ul.querySelector(`[data-i="${sel}"]`); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); } else q.removeAttribute('aria-activedescendant');
    };
    const run = i => { const it = list[i]; if (!it) return; closeDlg(d); it.run(); };
    q.oninput = () => { sel = 0; draw(); };
    q.onkeydown = e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, list.length); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + list.length) % Math.max(1, list.length); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    };
    ul.onclick = e => { const o = e.target.closest('[data-i]'); if (o) run(+o.dataset.i); };
    ul.onmousemove = e => { const o = e.target.closest('[data-i]'); if (o && +o.dataset.i !== sel) { sel = +o.dataset.i; draw(); } };
    draw(); q.focus();
  }
  $('#cmdk').onclick = palette;
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if ($('#cmdkDlg')) closeDlg($('#cmdkDlg')); else palette(); }
  });

  // "Ngày" thống kê = giờ Việt Nam (khớp functions/api/hit.js dayOf)
  const vday = t => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
  const NODATA = () => emptyState(L('Chưa có dữ liệu'));
  // Biểu đồ 24 cột giờ trong ngày
  const hourChart = rows => { const v = Array.from({ length: 24 }, (_, h) => ((rows || []).find(r => r.k === h) || {}).n || 0), m = Math.max(1, ...v); return `<div class="hchart">${v.map((n, h) => `<div title="${L('{h}h: {n} phiên', { h, n })}"><i style="height:${Math.max(2, n / m * 100)}%"></i><small>${h % 3 ? '' : h + 'h'}</small></div>`).join('')}</div>`; };
  // Cột chồng khách mới / quay lại theo ngày
  const stack = rows => { if (!rows.length) return NODATA(); const m = Math.max(1, ...rows.map(r => (r.fresh || 0) + (r.back || 0))); return `<div class="hchart stack">${rows.slice(-30).map(r => `<div title="${L('{d}: {f} mới · {b} quay lại', { d: esc(r.day), f: r.fresh || 0, b: r.back || 0 })}"><i class="b" style="height:${(r.back || 0) / m * 100}%"></i><i style="height:${(r.fresh || 0) / m * 100}%"></i><small>${esc(String(r.day).slice(8))}</small></div>`).join('')}</div><p class="small muted"><span class="lg new"></span> ${L('Khách mới')} <span class="lg back"></span> ${L('Quay lại')}</p>`; };
  // total: mẫu số cho % khi rows chỉ là top N (vd. 12 quốc gia đầu) – thiếu thì lấy tổng các dòng đang hiện
  // Thanh dùng chung (mọi thẻ danh sách): thang = % trên tổng (total hoặc cộng các dòng) – cùng kiểu thẻ Nền tảng (js/admin-plat.js):
  // dòng 0 không vẽ thanh, dòng > 0 thanh tối thiểu 4 px, "<1%". Nhãn: chữ thường hoặc { html, t } (vd. cờ + mã nước thẳng cột + tên đủ).
  const bars = (rows, label = r => r.k, val = r => r.n, extra = r => '', total = 0) => {
    if (!rows || !rows.length) return NODATA();
    const tot = Math.max(+total || 0, rows.reduce((t, r) => t + (+val(r) || 0), 0)) || 1;
    const lab = r => { const x = label(r); return x && x.html != null ? [x.html, x.t] : [esc(x) || '–', x]; };
    return `<div class="hbars">${rows.map(r => { const v = +val(r) || 0, sh = v / tot * 100, [h, t] = lab(r); return `<div class="row2"><span class="k" title="${esc(t)}">${h}</span><span class="track" aria-hidden="true"><i class="${v ? '' : 'z'}" style="width:${v ? Math.min(100, sh).toFixed(2) : 0}%"></i></span><span class="v">${num(v)}<small> · ${AdminPlat.pctText(sh)}${extra(r)}</small></span></div>`; }).join('')}</div>`;
  };
  // Đủ mọi ngày trong khoảng chọn (ngày không có phiên = 0) – tránh vài cột khổng lồ khi dữ liệu thưa
  const padDays = (rows, days) => { const by = Object.fromEntries((rows || []).map(r => [r.day, r])), out = []; for (let i = Math.min(days, 90) - 1; i >= 0; i--) { const d = vday(Date.now() - i * 864e5); out.push(by[d] || { day: d, s: 0, v: 0 }); } return out; };
  const chart = (rows, key, label) => AdminChart.bars(rows, { key, fmt: num, x: r => String(r.day).slice(5), aria: label, empty: L('Chưa có dữ liệu') }); // js/admin-chart.js – chữ cố định px, lưới, nhãn ngày tự giãn

  // ---------- Phân tích trực tiếp: thẻ KPI, biểu đồ vùng 14 ngày, bản đồ thế giới (jsvectormap tải lười) ----------
  let liveTimer = null, worldMap = null, mapKey = '', mapData = null, mapLib = null, mapRO = null;
  const stopLive = () => { if (liveTimer) { clearInterval(liveTimer); liveTimer = null; } if (mapRO) { mapRO.disconnect(); mapRO = null; } if (worldMap) { try { worldMap.destroy(); } catch (e) { /* bỏ qua */ } worldMap = null; } mapKey = ''; mapData = null; };
  const PLAT = { web: ['public', 'Web'], pwa: ['devices', 'PWA (web đã cài)'], ext: ['extension', 'Add-on Chrome'], ios: ['phone_iphone', 'iOS'], android: ['phone_android', 'Android'], app: ['devices', 'App (cũ)'] };
  const platName = k => PLAT[k] ? L(PLAT[k][1]) : k || '–', platIcon = k => ic((PLAT[k] || ['help'])[0]);
  // Thẻ Nền tảng: nhãn ngắn 1 dòng + tên đầy đủ (title + trình đọc màn hình)
  const PSHORT = { web: ['Web', 'Web (trình duyệt)'], pwa: ['PWA', 'PWA (web đã cài)'], ext: ['Add-on', 'Add-on Chrome'], ios: ['iOS', 'App iOS'], android: ['Android', 'App Android'], app: ['App (cũ)', 'App (cũ)'] };
  const platCard = l => {
    const { rows, total, multi, approx } = AdminPlat.platRows(l);
    const lab = k => { const [sh, full] = PSHORT[k] ? PSHORT[k].map(x => L(x)) : [k || '–', k || '–']; return `<th scope="row" title="${esc(full)}"><span class="pi" aria-hidden="true">${platIcon(k)}</span><span class="pn" aria-hidden="true">${esc(sh)}</span><span class="sr-only">${esc(full)}</span></th>`; };
    const share = r => `<td class="ps"><span class="pbar" aria-hidden="true"><i class="${r.w ? '' : 'z'}" style="width:${r.w.toFixed(2)}%"></i></span><span class="pp num">${r.pct}</span></td>`;
    const tr = r => `<tr class="${r.d30 ? '' : 'zero'}">${lab(r.k)}<td class="num">${num(r.today)}</td><td class="num">${num(r.d30)}</td>${share(r)}</tr>`;
    return `<div class="card plat-card"><h3>${ic('devices')}${L('Nền tảng')}</h3>
      <table class="plat-tbl" aria-label="${esc(L('Thiết bị theo nền tảng: hôm nay, 30 ngày và % trong tổng thiết bị 30 ngày'))}"><colgroup><col><col class="c-n"><col class="c-n"><col class="c-s"></colgroup>
        <thead><tr><th scope="col">${L('Nền tảng')}</th><th scope="col" class="num">${L('Hôm nay')}</th><th scope="col" class="num">${L('30 ngày')}</th><th scope="col" class="num">${L('Tỉ lệ')}</th></tr></thead>
        <tbody>${rows.map(tr).join('')}</tbody>
        <tfoot><tr><th scope="row" title="${esc(L('Tổng thiết bị'))}"><span class="pi" aria-hidden="true">${ic('functions')}</span><span class="pn" aria-hidden="true">${L('Tổng')}</span><span class="sr-only">${L('Tổng thiết bị')}</span></th><td class="num">${num(total.today)}</td><td class="num">${num(total.d30)}</td><td class="ps"><span class="pp num">${total.d30 ? '100%' : '0%'}</span></td></tr></tfoot>
      </table>
      <p class="plat-note">${L('Đếm thiết bị khác nhau (mã ẩn danh của trình duyệt/app) có ít nhất 1 phiên người thật; đã loại bot và tài khoản quản trị. Hôm nay = từ 00:00 giờ Việt Nam (UTC+7). 30 ngày = 30 ngày gần nhất tính cả hôm nay, cập nhật 10 phút/lần. % = phần trong tổng thiết bị 30 ngày.')}</p>
      ${multi ? `<p class="plat-note">${L('{n} thiết bị dùng từ 2 nền tảng trở lên: có mặt ở mỗi dòng đó nhưng chỉ tính 1 lần ở Tổng, nên cộng các dòng sẽ lớn hơn Tổng.', { n: num(multi) })}</p>` : ''}
      ${approx ? `<p class="plat-note">${L('Tổng tạm = cộng các dòng (máy chủ chưa gửi số thiết bị khác nhau).')}</p>` : ''}
      <p class="plat-note">${L('PWA = web đã cài lên máy · Add-on = tiện ích Chrome')}</p></div>`;
  };
  const mkRegion = () => { try { return new Intl.DisplayNames([LANG], { type: 'region' }); } catch (e) { return null; } }; // trình duyệt cũ → null
  let regionNames = mkRegion();
  const cname = c => { if (c === 'T1') return 'Tor'; if (!realCC(c)) return L('Không rõ'); try { return regionNames ? regionNames.of(c) : c; } catch (e) { return c; } };
  const durS = s => { s = Math.round(+s || 0); return s < 60 ? L('{s} giây', { s }) : L('{m}p {s}s', { m: Math.floor(s / 60), s: String(s % 60).padStart(2, '0') }); };
  const nf1 = x => (+x || 0).toLocaleString(LOC(), { maximumFractionDigits: 1 });
  // Biểu đồ vùng mượt 2 chuỗi (lượt xem + khách) – di chuột vào cột để xem số (title)
  const areaChart = l => {
    const { rows, maxV, maxU } = AdminSeries.seriesRows(l); // js/admin-series.js – thang riêng cho lượt xem (trái) và khách (phải)
    if (!rows.length) return NODATA();
    const W = Math.round(Math.min(1200, Math.max(320, main.clientWidth - 70))), H = 200, PL = 36, PR = 32, T = 12, B = 22, iw = W - PL - PR, ih = H - T - B, n = rows.length;
    const X = i => PL + (n === 1 ? iw / 2 : i * iw / (n - 1)), Y = (v, m) => T + ih - (+v || 0) / m * ih;
    const smooth = pts => pts.map((p, i) => { if (!i) return `M${p[0].toFixed(1)},${p[1].toFixed(1)}`; const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], c = p, d = pts[i + 1] || p, k = 6; return `C${(b[0] + (c[0] - a[0]) / k).toFixed(1)},${Math.min(T + ih, b[1] + (c[1] - a[1]) / k).toFixed(1)} ${(c[0] - (d[0] - b[0]) / k).toFixed(1)},${Math.min(T + ih, c[1] - (d[1] - b[1]) / k).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`; }).join(' ');
    const pv = rows.map((r, i) => [X(i), Y(r.views, maxV)]), pu = rows.map((r, i) => [X(i), Y(r.visitors, maxU)]), lv = smooth(pv);
    const grid = [0, .5, 1].map(f => { const y = (T + ih - f * ih).toFixed(1), ty = (T + ih - f * ih + 3).toFixed(1); return `<line x1="${PL}" x2="${W - PR}" y1="${y}" y2="${y}" class="ac-grid"/><text x="${PL - 6}" y="${ty}" text-anchor="end">${num(Math.round(maxV * f))}</text><text x="${W - PR + 6}" y="${ty}" text-anchor="start" class="ac-ax-u">${num(Math.round(maxU * f))}</text>`; }).join('');
    const dd = d => LANG === 'en' ? d.slice(5, 7) + '/' + d.slice(8) : d.slice(8) + '/' + d.slice(5, 7), cw = n > 1 ? iw / (n - 1) : iw;
    return `<svg class="area-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('Lượt xem và khách 14 ngày qua')}"><defs><linearGradient id="acFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--primary)" stop-opacity=".3"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>
      ${grid}<path d="${lv} L${X(n - 1).toFixed(1)},${T + ih} L${X(0).toFixed(1)},${T + ih} Z" fill="url(#acFill)"/><path d="${lv}" class="ac-v"/><path d="${smooth(pu)}" class="ac-u"/>
      ${rows.map((r, i) => `<g class="ac-col"><rect x="${(X(i) - cw / 2).toFixed(1)}" y="${T}" width="${cw.toFixed(1)}" height="${ih}" fill="transparent"/><line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${T}" y2="${T + ih}" class="ac-hl"/><circle cx="${pv[i][0].toFixed(1)}" cy="${pv[i][1].toFixed(1)}" r="3.5" class="ac-dv"/><circle cx="${pu[i][0].toFixed(1)}" cy="${pu[i][1].toFixed(1)}" r="3" class="ac-du"/>${i % 2 === (n - 1) % 2 ? `<text x="${X(i).toFixed(1)}" y="${H - 6}" text-anchor="middle">${r.today ? L('Hôm nay') : dd(r.day)}</text>` : ''}<title>${L('{d}: {v} lượt xem · {u} khách', { d: r.today ? L('Hôm nay (đến giờ)') : dd(r.day), v: num(r.views), u: num(r.visitors) })}</title></g>`).join('')}</svg>
      <p class="small muted ac-legend"><span class="lg new"></span> ${L('Lượt xem (trục trái)')} <span class="lg vis"></span> ${L('Khách (trục phải)')}</p>`;
  };
  // Dòng "đã loại": máy tự động & quản trị hôm nay không cộng vào số người thật (để thấy bộ lọc đang chạy)
  const EXCL = { ci: 'CI của mình', 'ci-app': 'App trên máy ảo CI', ua: 'Bot/công cụ (UA)', bot: 'Bot đã xác minh', dc: 'Máy chủ đám mây', dev: 'Bản dev/preview', admin: 'Quản trị' };
  const exclLine = l => {
    const x = l.excluded; if (!x) return '';
    const parts = (x.kinds || []).map(r => `${esc(L(EXCL[r.k] || r.k))} ${num(r.s)}`).join(' · ');
    const v = l.voice || {}, vn = (v.f || 0) + (v.k || 0) + (v.s || 0), why = Object.entries(v).filter(([k]) => /^s_/.test(k)).map(([k, n]) => `${esc(k.slice(2))} ${num(n)}`).join(' · ');
    const voice = vn ? `<p class="excl">${ic('volume')} ${L('Giọng đọc 7 ngày: {s} % giọng máy ({n} lượt) – file Kokoro {f} · Kokoro trên máy {k} · giọng máy {sys}', { s: (100 * (v.s || 0) / vn).toFixed(1), n: num(vn), f: num(v.f || 0), k: num(v.k || 0), sys: num(v.s || 0) })}${why ? ` (${L('lý do giọng máy')}: ${why})` : ''}</p>` : '';
    return voice + `<p class="excl">${ic('memory')} ${L('Tự động/bot & quản trị hôm nay: {n} phiên (đã loại)', { n: num(x.s) })}${parts ? ' – ' + parts : ''} · ${L('Ngày theo giờ Việt Nam (UTC+7)')}</p>${l.late ? `<p class="excl">↻ ${L('{n} phiên gửi bù: máy khách giữ lại lúc /api gián đoạn rồi gửi lại (đã cộng vào ngày gốc)', { n: num(l.late) })}</p>` : ''}`;
  };
  const liveCard = l => {
    const t = l.today || {}, tot = l.total || {};
    const lt = (icon, label, val, sub = '', cls = '') => `<div class="lt ${cls}"><div class="lt-l">${icon} ${label}</div><div class="lt-v">${val}</div>${sub ? `<div class="lt-s">${sub}</div>` : ''}</div>`;
    return `<div class="card-h live-head"><h2 class="h3">${ic('trending_up')}${L('Lưu lượng trực tiếp')}</h2><span class="telemetry-pill"><span class="pulse-dot"></span>${L('Live · tự cập nhật 30s · {t}', { t: clock(l.at || Date.now()) })}</span></div>
      ${l.rate < 1 ? `<p class="excl">${L('Lấy mẫu {p}% – số thực ≈ × {x}', { p: Math.round(l.rate * 100), x: Math.round(1 / l.rate) })}</p>` : ''}
      ${exclLine(l)}
      <div class="lt-grid">
        ${lt('<span class="pulse-dot"></span>', L('Đang online <small>(5 phút)</small>'), num(l.online), L('khách có tín hiệu gần đây'), 'on')}
        ${lt(ic('visibility'), L('Lượt xem hôm nay'), num(t.views), L('{n} phiên', { n: num(t.s) }))}
        ${lt(ic('person'), L('Khách hôm nay'), num(t.visitors), L('thiết bị khác nhau'))}
        ${lt(ic('description'), L('Trang/khách'), nf1(t.perVisitor), L('hôm nay'))}
        ${lt(ic('schedule'), L('Thời gian TB'), t.s ? durS(t.dur) : '–', L('mỗi phiên hôm nay'))}
        ${lt(ic('functions'), L('Tổng lượt xem'), num(tot.views), L('{n} khách từ trước đến nay', { n: num(tot.visitors) }))}
      </div>
      <div class="ac-wrap"><div class="small muted ac-title">${L('14 ngày qua')}</div>${areaChart(l)}</div>`;
  };
  const route = k => '#/' + (k || 'home');
  const liveGrid = l => {
    return `
      <div class="card"><h3>${ic('public')}${L('Quốc gia hôm nay')}</h3>${bars((l.countries || []).slice(0, 12), CL, r => r.n, () => '', (l.today || {}).visitors)}</div>
      <div class="card"><h3>${ic('visibility')}${L('Đang xem')} <span class="small muted">· ${num(l.online)} online</span></h3>${(l.viewing || []).length ? bars(l.viewing, r => route(r.k), r => r.n, () => '', l.online) : emptyState(L('Không ai online trong 5 phút qua'))}</div>
      <div class="card"><h3>${ic('description')}${L('Trang xem nhiều hôm nay')}</h3>${bars(l.pagesToday, r => route(r.k))}${l.pagesFallback ? `<p class="tiny muted">${L('Theo trang vào đầu tiên (chưa có số lượt xem từng trang).')}</p>` : ''}</div>
      <div class="card"><h3>${ic('link')}${L('Nguồn giới thiệu hôm nay')}</h3>${(l.refs || []).length ? bars(l.refs) : emptyState(L('Chủ yếu truy cập trực tiếp'))}</div>
      <div class="card"><h3>${ic('fire')}${L('Trang xem nhiều · 7 ngày')}</h3>${bars(l.pages7, r => route(r.k))}</div>
      ${platCard(l)}`;
  };
  // Nạp jsvectormap (MIT, lưu sẵn trong web/js/vendor) chỉ khi mở tab Phân tích
  const loadMap = () => mapLib || (mapLib = new Promise((ok, fail) => {
    if (!document.querySelector('link[data-jvm]')) { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'css/vendor/jsvectormap.min.css'; c.dataset.jvm = 1; document.head.appendChild(c); }
    const js = src => new Promise((y, n) => { const s = document.createElement('script'); s.src = src; s.onload = y; s.onerror = n; document.head.appendChild(s); });
    js('js/vendor/jsvectormap/jsvectormap.min.js').then(() => js('js/vendor/jsvectormap/world.js')).then(() => window.jsVectorMap ? ok(window.jsVectorMap) : fail(new Error('jsvectormap'))).catch(e => { mapLib = null; fail(e); });
  }));
  const BUCKETS = [['1', 1], ['2–5', 2], ['6–20', 6], ['21–100', 21], ['100+', 101]]; // màu: --map-1…5, nước 0 khách: --map-0 (admin.css, riêng sáng/tối)
  const bucket = n => [...BUCKETS].reverse().find(b => n >= b[1]);
  async function drawMap(countries) {
    const box = $('#worldMap'); if (!box) return;
    const rows = (countries || []).filter(r => realCC(r.k)), vals = Object.fromEntries(rows.map(r => [r.k, r.n])), known = rows.reduce((a, r) => a + r.n, 0), unk = (countries || []).filter(r => !realCC(r.k)).reduce((a, r) => a + r.n, 0);
    mapKey = JSON.stringify(countries || []); mapData = countries;
    if ($('#mapSum')) $('#mapSum').textContent = L('{c} quốc gia · {n} khách', { c: rows.length, n: num(known) }) + (unk ? L(' · {n} không rõ', { n: num(unk) }) : '');
    if ($('#mapLegend')) $('#mapLegend').innerHTML = `<span class="ml-end">${L('Ít')}</span><span class="ml-strip"><span class="ml-seg"><i style="background:var(--map-0)"></i><small>0</small></span>${BUCKETS.map((b, i) => `<span class="ml-seg"><i style="background:var(--map-${i + 1})"></i><small>${b[0]}</small></span>`).join('')}</span><span class="ml-end">${L('Nhiều khách')}</span>`;
    try {
      const JVM = await loadMap(); if (!$('#worldMap') || tab !== 'analytics') return;
      if (worldMap) { try { worldMap.destroy(); } catch (e) { /* bỏ qua */ } worldMap = null; }
      box.innerHTML = '';
      const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
      const values = Object.fromEntries(Object.entries(vals).map(([k, n]) => [k, bucket(n)[0]]));
      worldMap = new JVM({
        selector: '#worldMap', map: 'world', backgroundColor: 'transparent', zoomButtons: true, zoomOnScroll: false, zoomMax: 8,
        regionStyle: { initial: { fill: css('--map-0'), stroke: css('--surface'), strokeWidth: .4 }, hover: { fillOpacity: .8, cursor: 'pointer' } },
        series: { regions: [{ attribute: 'fill', scale: Object.fromEntries(BUCKETS.map((b, i) => [b[0], css(`--map-${i + 1}`)])), values }] },
        onRegionTooltipShow(e, tip, code) { tip.text(L('{c} – {n} khách hôm nay', { c: cname(code), n: num(vals[code] || 0) })); },
      });
      // Bản đồ tự co giãn theo khung (đổi cỡ cửa sổ / xoay máy)
      if (window.ResizeObserver && !mapRO) { let w = 0; mapRO = new ResizeObserver(() => { const k = box.clientWidth + 'x' + box.clientHeight; if (worldMap && k !== w) { w = k; try { worldMap.updateSize(); } catch (e) { /* bỏ qua */ } } }); mapRO.observe(box); }
    } catch (e) {
      box.classList.add('fallback');
      box.innerHTML = `<p class="small muted">${L('Không tải được bản đồ – danh sách quốc gia:')}</p>${bars(rows, CL)}`;
    }
  }
  // Màu đọc lúc vẽ nên đổi sáng/tối phải vẽ lại (owner 4/11: vẽ lúc sáng rồi sang tối → nước trống vẫn kem như có khách). Cả nút giao diện lẫn hệ điều hành đổi ở chế độ Tự động.
  function redrawMap() { if (mapData && tab === 'analytics' && $('#worldMap')) drawMap(mapData); }
  const darkMQ = matchMedia('(prefers-color-scheme: dark)'), onSysTheme = () => { if (themeNow() === 'auto') redrawMap(); };
  if (darkMQ.addEventListener) darkMQ.addEventListener('change', onSysTheme); else darkMQ.addListener(onSysTheme);
  // ---------- Người dùng: hộp thoại chi tiết & xóa dữ liệu (gõ lại UID để xác nhận) ----------
  async function userDel(uid, email, done) {
    const ok = await confirmDlg({ title: L('Xóa vĩnh viễn dữ liệu đồng bộ?'), body: L('Xóa toàn bộ dữ liệu đồng bộ của {e}. Tài khoản Google không bị ảnh hưởng. Không thể hoàn tác.', { e: email || uid }), typed: uid, ok: L('Xóa vĩnh viễn'), danger: true });
    if (!ok) return;
    try { await api('userDelete', { uid, confirm: uid }); toast(L('Đã xóa dữ liệu của {e}', { e: email || uid })); done && done(); } catch (e) { if (e.message !== 'reauth') toast(L('Không xóa được: {e}', { e: e.message }), 'bad'); }
  }
  const rolePill = adm => adm ? `<span class="chip warn">${L('👑 Quản trị')}</span>` : `<span class="chip">${L('Người học')}</span>`;
  // Ngăn chi tiết người dùng: quyền AI, thanh toán, báo lỗi, dòng thời gian (dữ liệu từ op 'user')
  function uExtra(r, u) {
    const TL = { signup: ['🌱', 'Đăng ký tài khoản'], seen: ['🔄', 'Đồng bộ gần nhất'], study: ['📚', 'Ngày học gần nhất'], backup: ['📦', 'Sao lưu tiến độ'], report: ['🐞', 'Gửi báo lỗi'], notice: ['📣', 'Đọc thông báo'], deleted: ['🗑', 'Chuyển vào Thùng rác'] };
    const rep = r.reports || [], tl = r.timeline || [];
    return `${u.deleted ? `<div class="u-blocked-banner"><span>🗑</span><span>${esc(L('Đang ở Thùng rác từ {t} – sẽ bị xóa vĩnh viễn sau 30 ngày. Khôi phục ở tab Người dùng › Thùng rác.', { t: when(u.deleted) }))}</span></div>` : ''}
      <div class="u-section"><h4 class="u-h" style="margin-top:0">${L('✨ Quyền & gói')}</h4>
        <dl class="u-facts"><div><dt>${L('Quyền AI không giới hạn')}</dt><dd>${u.ai ? `<span class="chip info">AI ∞</span> <span class="small muted">${esc(L('cấp {t} bởi {b}', { t: when(u.ai.at), b: u.ai.by || '–' }))}</span>` : `<span class="muted">${L('Không – hạn mức miễn phí thường')}</span>`}</dd></div>
        <div><dt>${L('Thanh toán')}</dt><dd><span class="muted">${L('Chưa có giao dịch – Lexkite chưa bán gói trả phí')}</span></dd></div></dl></div>
      <div class="u-section"><h4 class="u-h" style="margin-top:0"><span>🐞 ${L('Báo lỗi đã gửi')}</span> <span class="tiny muted">${num(rep.length)}</span></h4>
        ${rep.length ? `<ul class="u-list">${rep.map(x => `<li><a href="#reports" data-close><b>${esc(x.tok)}</b></a> <span class="chip sm">${esc(x.status)}</span> <span class="small">${esc(x.msg || '')}</span> <span class="tiny muted">${rel(x.at)}</span></li>`).join('')}</ul>` : `<p class="small muted">${L('Chưa gửi báo lỗi nào.')}</p>`}</div>
      <div class="u-section"><h4 class="u-h" style="margin-top:0">${L('🕒 Dòng thời gian')}</h4>
        <ol class="u-tl">${tl.map(x => { const [ic, lb] = TL[x.k] || ['•', x.k]; const sub = x.k === 'seen' ? `${platIcon(x.plat)} ${esc(platName(x.plat))}${x.cc ? ' · ' + esc(FLAG(x.cc)) : ''}` : x.k === 'report' ? esc(x.id + ' · ' + x.status) : x.k === 'notice' ? esc(x.title) + (x.clicked ? ' · ' + esc(L('đã bấm')) : '') : x.k === 'backup' ? esc((x.by || '') + ' · ' + (x.why || '')) : ''; return `<li><span class="u-tl-i" aria-hidden="true">${ic}</span><span><b>${esc(L(lb))}</b>${sub ? ` <span class="small muted">${sub}</span>` : ''}<br><span class="tiny muted">${rel(x.at)}</span></span></li>`; }).join('') || `<li class="muted">–</li>`}</ol></div>`;
  }
  async function userDialog(uid, done) {
    const d = modal(`<div class="key-box"><p class="muted">${L('Đang tải…')}</p></div>`, 'u-dlg u-drawer', L('Chi tiết người dùng'));
    let r; try { r = await api('user', { uid }); } catch (e) { d.querySelector('.key-box').innerHTML = `<p class="bad-t">✗ ${esc(e.message)}</p><div class="dlg-act"><button type="button" class="btn" data-close>${L('Đóng')}</button></div>`; return; }
    const u = r.user || {}, docs = r.docs || [], backups = r.backups || [];
    let LR = r.learn, tags = Array.isArray(u.tags) ? [...u.tags] : [];
    const fact = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;

    const render = () => {
      const total = docs.reduce((a, x) => a + (x.bytes || 0), 0);
      const cards = docs.filter(x => /^cards_/.test(x.k)), other = docs.filter(x => !/^cards_/.test(x.k));
      d.querySelector('.key-box').innerHTML = `
        <div class="row between">
          <div class="u-who">
            <span class="u-av big" aria-hidden="true">${esc((u.name || u.email || '?').trim().charAt(0).toUpperCase())}</span>
            <span>
              <h3 style="margin:0">${esc(u.name || L('(không tên)'))} ${rolePill(u.isAdmin)} ${u.blocked ? `<span class="chip bad">⛔ ${L('Bị khóa đồng bộ')}</span>` : ''}</h3>
              <span class="small muted">${esc(u.email || '')}</span>
            </span>
          </div>
          <button type="button" class="icon-x" data-close aria-label="${L('Đóng')}">✕</button>
        </div>

        ${u.blocked ? `<div class="u-blocked-banner"><span>⛔</span><span>${L('Tài khoản này đang bị khóa đồng bộ. /api/sync sẽ trả 403 khi kéo/đẩy dữ liệu.')}</span></div>` : ''}

        <dl class="u-facts">
          ${fact('UID', copyBtn(u.uid || uid))}
          ${fact(L('Nền tảng'), `${platIcon(u.plat)} ${esc(platName(u.plat))}`)}
          ${fact(L('Quốc gia'), u.cc ? `${esc(FLAG(u.cc))} · ${esc(cname(u.cc))}` : `<span class="muted">${L('Chưa rõ')}</span>`)}
          ${fact(L('Ngôn ngữ'), u.lang ? `${esc((() => { try { return new Intl.DisplayNames([LANG], { type: 'language' }).of(u.lang) || u.lang; } catch (e) { return u.lang; } })())} <span class="small muted">${esc(u.lang)}</span>` : `<span class="muted">${L('Chưa rõ')}</span>`)}
          ${fact(L('Ngày tạo'), rel(u.created))}
          ${fact(L('Hoạt động gần nhất'), rel(u.seen))}
          ${fact(L('Số lần vào (đồng bộ)'), num(u.n))}
          ${fact(L('Dữ liệu đồng bộ'), L('{b} · {n} phần', { b: bytes(total), n: docs.length }))}
        </dl>

        <div class="u-section">
          <div class="u-h"><span>🏷️ ${L('Nhãn & Ghi chú nội bộ')}</span> <button type="button" class="btn sm primary" id="uSaveTags">${L('Lưu')}</button></div>
          <div class="u-tag-chips" id="uTagList">
            ${tags.map((t, i) => `<span class="u-tag-chip"><span>${esc(t)}</span><button type="button" data-rmtag="${i}" aria-label="${L('Xóa nhãn')}">✕</button></span>`).join('') || `<span class="small muted">${L('(chưa gắn nhãn)')}</span>`}
          </div>
          <div class="row" style="gap:.4rem;align-items:center;margin:.4rem 0">
            <input type="text" id="uNewTag" placeholder="${L('Nhập nhãn mới…')}" style="max-width:180px;font-size:.8rem;padding:.25rem .5rem" maxlength="30">
            <button type="button" class="btn sm" id="uAddTag">${L('+ Thêm nhãn')}</button>
          </div>
          <div class="u-tag-quick">
            <span class="tiny muted" style="align-self:center">${L('Gợi ý:')}</span>
            ${['VIP', 'tester', 'support', 'teacher'].map(t => `<button type="button" class="btn ghost sm" data-qtag="${esc(t)}">+ ${esc(t)}</button>`).join('')}
          </div>
          <textarea class="u-notes-txt" id="uNotes" placeholder="${L('Ghi chú riêng của admin về người dùng này (chỉ admin thấy)…')}" maxlength="2000">${esc(u.notes || '')}</textarea>
        </div>

        ${LR ? `<div class="u-section"><h4 class="u-h" style="margin-top:0">${L('📚 Học tập')}</h4><div class="u-stats">${[['⭐', 'XP', num(LR.xp)], ['🔥', L('Chuỗi ngày'), num(LR.streak)], ['📅', L('Ngày đã học'), num(LR.studyDays)], ['🃏', L('Lượt ôn'), num(LR.reviews)], ['🌱', L('Từ mới'), num(LR.newWords)], ['🎯', L('Bài luyện'), num(LR.quizzes)], ['📖', L('Bài đọc'), num(LR.readings)], ['🎧', L('Phần nghe'), num(LR.listens)], ['🎙️', L('Từ đã nói'), num(LR.spoken)], ['🏅', L('Huy hiệu'), num(LR.badges)]].map(([i, k, v]) => `<div><span>${i} ${k}</span><b>${v}</b></div>`).join('')}</div>${LR.lastStudy ? `<p class="tiny muted" style="margin-top:.4rem">${L('Ngày học gần nhất: {d}', { d: esc(LR.lastStudy) })}</p>` : ''}</div>` : ''}

        <div class="u-section">
          <h4 class="u-h" style="margin-top:0">${L('🗂️ Tài liệu đồng bộ')}</h4>
          <div class="tbl-wrap u-docs"><table class="tbl sticky"><thead><tr><th scope="col">${L('Phần')}</th><th scope="col" class="num">${L('Dung lượng')}</th><th scope="col">${L('Cập nhật')}</th></tr></thead><tbody>${other.map(x => `<tr><td><code>${esc(x.k)}</code></td><td class="num">${bytes(x.bytes)}</td><td class="small">${rel(x.updated)}</td></tr>`).join('')}${cards.length ? `<tr><td><code>cards_*</code> <span class="small muted">${L('({n} gói thẻ)', { n: cards.length })}</span></td><td class="num">${bytes(cards.reduce((a, x) => a + x.bytes, 0))}</td><td class="small">${rel(Math.max(...cards.map(x => x.updated)))}</td></tr>` : ''}${docs.length ? '' : `<tr><td colspan="3">${emptyState(L('Không có dữ liệu đồng bộ'))}</td></tr>`}</tbody></table></div>
        </div>

        <div class="u-section">
          <h4 class="u-h" style="margin-top:0"><span>📦 ${L('Bản sao lưu tiến độ (30 ngày)')}</span> <span class="tiny muted">${L('{n} bản lưu', { n: backups.length })}</span></h4>
          ${backups.length ? `<div class="tbl-wrap u-backups"><table class="tbl sticky"><thead><tr><th scope="col">${L('Thời gian')}</th><th scope="col">${L('Người sao lưu')}</th><th scope="col" class="num">${L('Dung lượng')}</th><th scope="col"><span class="sr-only">${L('Khôi phục')}</span></th></tr></thead><tbody>${backups.map(bk => `<tr><td class="small">${rel(bk.at)}<br><span class="tiny muted">${when(bk.at)}</span></td><td class="small">${esc(bk.by || 'admin')}</td><td class="num small">${bytes(bk.bytes || 0)}</td><td class="nowrap"><button type="button" class="btn ghost sm" data-restore="${bk.id}" data-at="${bk.at}">${L('↩️ Khôi phục')}</button></td></tr>`).join('')}</tbody></table></div>` : `<p class="tiny muted">${L('Chưa có bản sao lưu nào. Hệ thống tự động sao lưu dữ liệu trước khi Đặt lại tiến độ.')}</p>`}
        </div>

        ${uExtra(r, u)}

        <div class="u-act-bar">
          <div class="u-act-group">
            <button type="button" class="btn sm" id="uNotif">📣 ${L('Gửi thông báo')}</button>
            <button type="button" class="btn sm" id="uExport">⬇ ${L('Xuất JSON (GDPR)')}</button>
            ${u.email ? `<a class="btn sm" href="mailto:${esc(u.email)}">${L('✉️ Gửi email')}</a>` : ''}
          </div>
          <div class="u-act-group">
            <button type="button" class="btn sm ${u.blocked ? 'primary' : 'ghost danger'}" id="uBlock">${u.blocked ? L('✅ Mở khóa đồng bộ') : L('⛔ Khóa đồng bộ')}</button>
            <button type="button" class="btn ghost sm danger" id="uReset">🔄 ${L('Đặt lại tiến độ')}</button>
            ${docs.length || u.uid ? `<button type="button" class="btn ghost sm danger" id="udel">${L('🗑 Xóa vĩnh viễn')}</button>` : ''}
          </div>
        </div>`;

      // Xóa nhãn
      d.querySelectorAll('[data-rmtag]').forEach(b => {
        b.onclick = () => { tags.splice(+b.dataset.rmtag, 1); render(); };
      });
      // Gợi ý nhãn
      d.querySelectorAll('[data-qtag]').forEach(b => {
        b.onclick = () => {
          const t = b.dataset.qtag;
          if (t && !tags.includes(t) && tags.length < 10) { tags.push(t); render(); }
        };
      });
      // Thêm nhãn mới
      const addTag = () => {
        const inp = d.querySelector('#uNewTag');
        const v = inp ? inp.value.trim().slice(0, 30) : '';
        if (v && !tags.includes(v) && tags.length < 10) { tags.push(v); render(); }
      };
      const addBtn = d.querySelector('#uAddTag'); if (addBtn) addBtn.onclick = addTag;
      const tagInp = d.querySelector('#uNewTag'); if (tagInp) tagInp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } };

      // Lưu nhãn & ghi chú
      const saveBtn = d.querySelector('#uSaveTags');
      if (saveBtn) saveBtn.onclick = async () => {
        saveBtn.disabled = true;
        const notes = (d.querySelector('#uNotes') || {}).value || '';
        try {
          await api('userTag', { uid: u.uid, tags, notes });
          u.tags = tags; u.notes = notes;
          toast(L('Đã lưu nhãn và ghi chú nội bộ'));
          done && done();
        } catch (e) {
          toast(L('Lỗi lưu nhãn: {e}', { e: e.message }), 'bad');
        }
        saveBtn.disabled = false;
      };

      // Gửi thông báo
      const notifBtn = d.querySelector('#uNotif');
      if (notifBtn) notifBtn.onclick = () => {
        try { sessionStorage.setItem('adm.targetUser', JSON.stringify({ uid: u.uid, email: u.email || u.name || '' })); } catch (e) { /* bỏ qua */ }
        closeDlg(d);
        show('notices');
      };

      // Xuất JSON GDPR
      const expBtn = d.querySelector('#uExport');
      if (expBtn) expBtn.onclick = async () => {
        expBtn.disabled = true; expBtn.textContent = L('⏳ Đang xuất…');
        try {
          const data = await api('userExportData', { uid: u.uid });
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a'); a.href = url;
          a.download = `lexkite-user-${u.uid.slice(0, 12)}-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          toast(L('Đã xuất toàn bộ dữ liệu GDPR'));
        } catch (e) {
          toast(L('Lỗi xuất dữ liệu: {e}', { e: e.message }), 'bad');
        }
        expBtn.disabled = false; expBtn.textContent = `⬇ ${L('Xuất JSON (GDPR)')}`;
      };

      // Khóa / Mở khóa
      const blockBtn = d.querySelector('#uBlock');
      if (blockBtn) blockBtn.onclick = async () => {
        const blk = !u.blocked;
        const ok = await confirmDlg({
          title: blk ? L('Khóa đồng bộ tài khoản?') : L('Mở khóa đồng bộ tài khoản?'),
          body: blk ? L('Khi bị khóa, tài khoản {e} sẽ không thể đồng bộ dữ liệu học tập lên máy chủ.', { e: u.email || u.uid }) : L('Mở khóa cho phép tài khoản {e} tiếp tục đồng bộ bình thường.', { e: u.email || u.uid }),
          typed: u.email || u.uid,
          ok: blk ? L('Khóa tài khoản') : L('Mở khóa'),
          danger: blk
        });
        if (!ok) return;
        try {
          await api('userBlock', { uid: u.uid, blocked: blk ? 1 : 0, confirm: u.email || u.uid });
          u.blocked = blk ? 1 : 0;
          toast(blk ? L('Đã khóa đồng bộ {e}', { e: u.email || u.uid }) : L('Đã mở khóa đồng bộ {e}', { e: u.email || u.uid }));
          render();
          done && done();
        } catch (e) {
          if (e.message !== 'reauth') toast(L('Lỗi: {e}', { e: e.message }), 'bad');
        }
      };

      // Đặt lại tiến độ học
      const rstBtn = d.querySelector('#uReset');
      if (rstBtn) rstBtn.onclick = async () => {
        const ok = await confirmDlg({
          title: L('Đặt lại tiến độ học tập?'),
          body: L('Toàn bộ thẻ ôn tập, XP, chuỗi ngày của {e} sẽ bị xóa về 0. Hệ thống sẽ tự động lưu 1 bản sao lưu trong 30 ngày.', { e: u.email || u.uid }),
          typed: u.email || u.uid,
          ok: L('Đặt lại tiến độ'),
          danger: true
        });
        if (!ok) return;
        try {
          const res = await api('userReset', { uid: u.uid, confirm: u.email || u.uid });
          toast(L('Đã đặt lại tiến độ và tạo bản sao lưu ({n} tài liệu)', { n: res.backedUp || 0 }));
          const fresh = await api('user', { uid: u.uid });
          docs.length = 0; docs.push(...(fresh.docs || []));
          backups.length = 0; backups.push(...(fresh.backups || []));
          LR = fresh.learn;
          render();
          done && done();
        } catch (e) {
          if (e.message !== 'reauth') toast(L('Lỗi đặt lại: {e}', { e: e.message }), 'bad');
        }
      };

      // Khôi phục bản sao lưu
      d.querySelectorAll('[data-restore]').forEach(btn => {
        btn.onclick = async () => {
          const bId = +btn.dataset.restore, atStr = when(+btn.dataset.at);
          const ok = await confirmDlg({
            title: L('Khôi phục tiến độ học tập?'),
            body: L('Khôi phục toàn bộ dữ liệu của {e} từ bản sao lưu lúc {t}. Dữ liệu hiện tại sẽ bị ghi đè.', { e: u.email || u.uid, t: atStr }),
            typed: u.email || u.uid,
            ok: L('Khôi phục'),
            danger: true
          });
          if (!ok) return;
          try {
            const res = await api('userRestore', { uid: u.uid, backupId: bId, confirm: u.email || u.uid });
            toast(L('Đã khôi phục thành công {n} tài liệu', { n: res.restored || 0 }));
            const fresh = await api('user', { uid: u.uid });
            docs.length = 0; docs.push(...(fresh.docs || []));
            backups.length = 0; backups.push(...(fresh.backups || []));
            LR = fresh.learn;
            render();
            done && done();
          } catch (e) {
            if (e.message !== 'reauth') toast(L('Lỗi khôi phục: {e}', { e: e.message }), 'bad');
          }
        };
      });

      // Xóa vĩnh viễn
      const del = d.querySelector('#udel');
      if (del) del.onclick = () => userDel(u.uid, u.email, () => { closeDlg(d); done && done(); });
    };

    render();
  }

  // ---------- Cài đặt: định nghĩa trường (mặc định, kiểu, giới hạn) – khóa khớp CONFIG_KEYS của functions/api/admin.js ----------
  const SECRET = /\b(sk-|AIza|AQ\.|ghp_|xox|-----BEGIN)/;
  const SETTINGS = [
    { id: 'banner', title: 'Thông báo đầu trang', desc: 'Dải thông báo hiện trên đầu web/app cho mọi người dùng.', preview: true, foot: 'Hiện trên web/app sau tối đa 1 giờ (bộ đệm cấu hình).', fields: [
      { k: 'banner', type: 'text', label: 'Nội dung thông báo', help: 'Để trống = tắt thông báo.', def: '', max: 300 },
      { k: 'banner_url', type: 'url', label: 'Liên kết kèm theo', help: 'Không bắt buộc – phải bắt đầu bằng https://', def: '' },
      { k: 'banner_level', type: 'seg', label: 'Kiểu thông báo', def: 'info', opts: [['info', 'ℹ️', 'Thông tin'], ['warn', '⚠️', 'Cảnh báo@@lvl'], ['ok', '✅', 'Thành công']] },
    ] },
    { id: 'ai', title: 'Giới hạn AI', desc: 'Số lượt chấm bài viết/nói bằng AI mỗi ngày.', foot: 'Nếu tab Hạn mức đã đặt hạn mức cho tính năng "ai", giá trị ở đó được ưu tiên.', fields: [
      { k: 'ai_user', type: 'int', label: 'Người dùng đã đăng nhập', unit: 'lượt/người/ngày', def: 5, min: 0, max: 1000 },
      { k: 'ai_anon', type: 'int', label: 'Khách (chưa đăng nhập)', unit: 'lượt/khách/ngày', def: 3, min: 0, max: 1000 },
      { k: 'ai_global', type: 'int', label: 'Trần toàn hệ thống', unit: 'lượt/ngày', def: 400, min: 0, max: 100000, help: 'Khóa cũ – trần chung hiện do cầu dao nhà cung cấp ở tab Hạn mức quản lý.' },
    ] },
    { id: 'mon', title: 'Giám sát', desc: 'Khi nào gửi cảnh báo tự động.', fields: [
      { k: 'alert_errors', type: 'int', label: 'Ngưỡng cảnh báo lỗi JS', unit: 'lỗi/24 giờ', def: 50, min: 1, max: 100000, help: 'Vượt ngưỡng → mục đỏ trong Cảnh báo và email tóm tắt về support.' },
    ] },
    { id: 'an', title: 'Lấy mẫu thống kê', desc: 'Tỉ lệ người dùng gửi thống kê phiên.', fields: [
      { k: 'hit_rate', type: 'rate', label: 'Tỉ lệ lấy mẫu', def: 1, min: 0.01, max: 1, help: 'Trên ~30.000 người/ngày nên đặt 0,1 để D1 ở gói miễn phí.' },
    ] },
    { id: 'note', title: 'Ghi chú nội bộ', desc: 'Chỉ quản trị thấy. Không ghi khóa hay mật khẩu.', fields: [
      { k: 'note', type: 'area', label: 'Ghi chú cho quản trị', def: '', max: 2000 },
    ] },
  ];
  const validate = (f, v) => {
    if (v === '') return '';
    if (f.type === 'int') return /^\d+$/.test(v) && +v >= f.min && +v <= f.max ? '' : L('Phải là số nguyên từ {a} đến {b}.', { a: num(f.min), b: num(f.max) });
    if (f.type === 'rate') { const x = +String(v).replace(',', '.'); return isFinite(x) && x >= f.min && x <= f.max && /^[\d.,]+$/.test(v) ? '' : L('Phải là số từ {a} đến {b}.', { a: f.min, b: f.max }); }
    if (f.type === 'url') return /^https:\/\/[^\s]+$/.test(v) ? '' : L('Liên kết phải bắt đầu bằng https://');
    if (f.max && v.length > f.max) return L('Tối đa {n} ký tự.', { n: num(f.max) });
    if ((f.type === 'area' || f.type === 'text') && SECRET.test(v)) return L('Có vẻ là khóa/bí mật – không lưu ở đây.');
    return '';
  };

  const repMod = () => window.AdminReports ? Promise.resolve() : new Promise((y, n) => { const sc = document.createElement('script'); sc.src = 'js/admin-reports.js'; sc.onload = y; sc.onerror = n; document.head.appendChild(sc); }); // Báo lỗi (tải lười)
  const lazy = (name, src) => window[name] ? Promise.resolve() : new Promise((y, n) => { const sc = document.createElement('script'); sc.src = src; sc.onload = y; sc.onerror = () => n(new Error(src)); document.head.appendChild(sc); });
  const VIEWS = {
    async overview(main) {
      const [o, a, q, gk, u, sg] = await Promise.all([api('overview'), api('alerts'), api('quality').catch(() => ({})), api('geminiStatus').catch(() => ({})), api('usage').catch(() => ({})), signals().catch(e => ({ _err: e }))]);
      const H = o.humans || {}, U = o.users || {}, E = o.errors24 || {}, I = o.inbox || {}, rows = a.rows || [], bad = rows.filter(r => !r.ok);
      const mau = +U.act30 || 0, dau = +U.act1 || 0, stick = mau > 0 ? Math.round(dau / mau * 100) : (dau > 0 ? 100 : 0);
      const qScore = q.score != null ? q.score : null, errRow = rows.find(r => r.kind === 'errors'), inRow = rows.find(r => r.kind === 'inbox'), liveKeys = (gk.keys || []).filter(k => !k.cooling).length;
      const d1 = (u.meters || []).find(m => /d1/i.test(m.name));
      const statusMeta = r => {
        const st = String(r.status || '').toLowerCase(), cn = String(r.conclusion || '').toLowerCase();
        if (st === 'in_progress' || st === 'running') return ['pulse', 'info', L('Đang chạy…')];
        if (st === 'queued' || st === 'pending' || cn === 'skipped') return ['wait', 'muted', cn === 'skipped' ? L('Bỏ qua') : L('Đang chờ')];
        if (cn === 'success' || (r.ok && !r.warn)) return ['ok', 'ok', L('Thành công')];
        if (r.warn) return ['warn', 'warn', L('Cảnh báo@@status')];
        return ['bad', 'bad', L('Cần chú ý')];
      };
      setActions(`<span class="telemetry-pill"><span class="pulse-dot"></span>${esc(L('Cập nhật {t}', { t: clock(Date.now()) }))}</span><button type="button" class="btn sm" id="admReload" title="${esc(L('Tải lại số liệu'))}">↻ ${esc(L('Làm mới'))}</button>`);
      $('#admReload').onclick = () => { fresh(); show('overview', { force: true }); };
      const v = x => x == null ? '–' : num(x);
      const pipe = (bad.length ? bad : rows.slice(0, 8)).map(r => { const [dot, chip, text] = statusMeta(r); return `<div class="pipe-i"><span class="pipe-n" title="${esc(r.name)}"><span class="dot ${dot}"></span>${esc(r.name)}</span><span class="chip ${chip}">${esc(r.conclusion || text)}</span></div>`; }).join('');
      const todo = Array.isArray(sg) ? sg.filter(x => x.lv === 'crit' || x.lv === 'warn') : null;
      const todoHtml = `<section class="card today-q" aria-labelledby="todayT"><div class="card-h"><h2 class="h3" id="todayT">${esc(L('Cần anh xử lý hôm nay'))}</h2><a href="#alerts" data-go="alerts" class="small">${esc(L('Trung tâm cảnh báo →'))}</a></div>${
        !todo ? errBox(sg._err) : !todo.length ? emptyState(L('Không có việc nào cần anh làm'), L('Mọi hệ thống đang ổn – số liệu bên dưới để theo dõi.'), '✓')
        : `<ul class="today-l" aria-label="${esc(L('Cần anh xử lý hôm nay'))}">${todo.slice(0, 8).map(x => `<li class="today-i"><span class="today-lv">${lvChip(x.lv)}</span><span class="msg"><b>${esc(x.title)}</b><span class="small muted">${esc(x.src)}${x.detail ? ' · ' + esc(x.detail) : ''}</span></span><span class="today-a">${sigAct(x)}</span></li>`).join('')}</ul>${todo.length > 8 ? `<p class="small"><a href="#alerts" data-go="alerts">${esc(L('+{n} mục khác', { n: todo.length - 8 }))}</a></p>` : ''}`}</section>`;
      main.innerHTML = todoHtml + `
        <h2 class="sec-t">${L('Người thật')}</h2>
        <div class="tiles">
          ${tile({ l: L('Người thật hôm nay'), v: v(H.d1), d: delta(H.d1, H.p1, L('hôm qua')), s: L('thiết bị khác nhau'), sp: spark((o.series || []).map(r => r.v)), go: 'analytics' })}
          ${tile({ l: L('Người thật 7 ngày'), v: v(H.d7), d: delta(H.d7, H.p7, L('7 ngày trước đó')), s: L('thiết bị khác nhau'), go: 'analytics' })}
          ${tile({ l: L('Người thật 30 ngày'), v: v(H.d30), d: delta(H.d30, H.p30, L('30 ngày trước đó')), s: L('thiết bị khác nhau'), go: 'analytics' })}
          ${tile({ l: `<span class="pulse-dot"></span> ${L('Đang online')}`, v: v(o.online), s: L('tín hiệu trong 5 phút qua'), cls: 'live', go: 'analytics' })}
        </div>
        <h2 class="sec-t">${L('Học viên')}</h2>
        <div class="tiles">
          ${tile({ l: L('Đăng nhập hôm nay'), v: v(U.act1), s: esc(L('7 ngày: {a} · 30 ngày: {b}', { a: num(U.act7), b: num(U.act30) })), go: 'users' })}
          ${tile({ l: L('Học viên đăng ký'), v: v(U.total), d: +U.new7 ? `<span class="delta up">${esc(L('+{n} / 7 ngày', { n: num(U.new7) }))}</span>` : '', go: 'users' })}
          ${tile({ l: L('Gắn kết (DAU / MAU)'), v: stick + '%', d: `<span class="chip ${lvc(METRICS.stick(stick))}">${L('Chuẩn EdTech ≥ 25%')}</span>` })}
          ${tile({ l: L('Thẻ đã ôn'), v: '–', s: L('Chưa đo – cần sự kiện ôn thẻ trong thống kê') })}
        </div>
        <h2 class="sec-t">${L('Vận hành')}</h2>
        <div class="tiles">
          ${tile({ l: L('Lỗi JS (24 giờ)'), v: v(E.hits), d: `<span class="chip ${lvc(METRICS.errors(errRow ? { ...errRow, n: errRow.n ?? E.hits } : null) || METRICS.errors({ ok: true, n: E.hits }))}">${+E.hits ? esc(L('{n} loại', { n: num(E.kinds) })) : L('Không có lỗi')}</span>`, go: 'alerts' })}
          ${tile({ l: L('Phiên tự động đã loại'), v: v(o.excluded), s: L('bot, CI, quản trị – hôm nay'), go: 'analytics' })}
          ${tile({ l: L('Tin nhắn chưa xử lý'), v: v(I.open), d: `<span class="chip ${lvc(METRICS.inbox(inRow, I.open))}">${+I.open ? L('Chờ trả lời') : L('Sạch hòm thư')}</span>`, go: 'inbox' })}
          ${tile({ l: L('Điểm chất lượng'), v: qScore == null ? '–' : qScore + '%', d: qScore == null ? `<span class="chip">${L('chưa chạy')}</span>` : `<span class="chip ${lvc(METRICS.quality(q))}">${METRICS.quality(q) === 'ok' ? L('Đạt chuẩn') : L('Dưới chuẩn')}</span>`, go: 'quality' })}
          ${tile({ l: L('Khóa Gemini API'), v: gk.set ? `${liveKeys}<small>/${(gk.keys || []).length}</small>` : 'CF AI', d: `<span class="chip ${lvc(METRICS.keys(gk))}">${gk.set ? esc(L('{n} sẵn sàng', { n: liveKeys })) : L('Chưa thiết lập')}</span>`, s: d1 ? esc(L('D1: {p}% dung lượng', { p: d1.pct })) : '', go: 'services' })}
        </div>
        <section class="card mt"><div class="card-h"><h2 class="h3">${bad.length ? L('Tác vụ cần chú ý') : L('Tác vụ tự động (GitHub Actions)')}</h2><a href="#alerts" data-go="alerts" class="small">${L('Toàn bộ cảnh báo & nhật ký →')}</a></div>
          ${pipe ? `<div class="pipe-grid">${pipe}</div>` : emptyState(L('Chưa có tác vụ'))}</section>`;
    },
    async analytics(main) {
      const days = +(sessionStorage.getItem('adm.days') || 30);
      const [a, l] = await Promise.all([api('analytics', { days }), api('live', { days }).catch(() => null)]), s = a.sum || {};
      const pct = (x, y) => y ? Math.round(x / y * 100) + '%' : '–';
      const span = days === 1 ? L('hôm nay') : L('{n} ngày', { n: days });
      // Kỳ chọn chỉ áp cho khu "Chi tiết" → công tắc nằm ngay hàng tiêu đề khu đó (không còn ở đầu trang gây hiểu nhầm là cả trang đổi theo kỳ); khu "Trực tiếp" luôn là hôm nay
      setActions('');
      const tabs = `<div class="range-tabs" role="group" aria-label="${esc(L('Khoảng thời gian (phần Chi tiết)'))}">${[1, 7, 30, 90, 365].map(d => `<button type="button" data-d="${d}" aria-pressed="${d === days}">${d === 1 ? L('Hôm nay') : L('{n} ngày', { n: d })}</button>`).join('')}</div>`;
      const T = (l2, val, sub = '') => tile({ l: l2, v: val, s: sub });
      // Core Web Vitals người dùng thật (p75 theo thiết bị / trang vào đầu tiên – functions/api/_rollup.js vitalsOf); màu theo mốc Google tốt / cần cải thiện / kém
      const VQ = { lcp: [2500, 4000, v => (v / 1000).toFixed(2) + ' s'], inp: [200, 500, v => v + ' ms'], cls: [100, 250, v => (v / 1000).toFixed(2)] };
      const vc = (x, f) => { if (!x) return '<td class="muted">–</td>'; const [g, p, fm] = VQ[f]; return `<td><span class="chip ${x.p75 <= g ? 'ok' : x.p75 <= p ? 'warn' : 'bad'}">${fm(x.p75)}</span> <span class="tiny muted">${pct(x.good, x.n)} · ${num(x.n)}</span></td>`; };
      const vrow = (name, r) => `<tr><th scope="row">${esc(name)}</th><td>${num(r.n)}</td>${vc(r.lcp, 'lcp')}${vc(r.inp, 'inp')}${vc(r.cls, 'cls')}</tr>`;
      const vtbl = rows => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">${L('Nhóm')}</th><th scope="col">${L('Phiên')}</th><th scope="col">LCP</th><th scope="col">INP</th><th scope="col">CLS</th></tr></thead><tbody>${rows}</tbody></table></div>`;
      const vt = a.vit, vitCard = vt && vt.all ? `<div class="card mt" id="vitCard"><h3>${L('Core Web Vitals người dùng thật · p75')}</h3>${vtbl(vrow(L('Tất cả'), vt.all) + vt.dev.map(r => vrow(r.k || '–', r)).join(''))}
        <h3 class="mt">${L('Theo trang vào đầu tiên')}</h3>${vtbl(vt.path.map(r => vrow('#/' + (r.k || '–'), r)).join(''))}
        <details class="mt"><summary>${L('Trang × thiết bị')}</summary>${vtbl(vt.pd.map(r => vrow('#/' + (r.k[0] || '–') + ' · ' + (r.k[1] || '–'), r)).join(''))}</details>
        <p class="tiny muted">${L('Mốc “Tốt”: LCP ≤ 2,5 s · INP ≤ 200 ms · CLS ≤ 0,1 (màu theo p75; % = phiên đạt “Tốt” · số mẫu). Đo bằng web-vitals tự host, đi chung beacon phiên, tính từ ngày triển khai.')}</p></div>` : '';
      main.innerHTML = `
        ${a.rate < 1 ? `<div class="card" role="note">${ic('info')}${L('Đang lấy mẫu {p}% người dùng – số phiên/người thực tế ≈ số dưới đây × {x}; tỉ lệ % và trung bình giữ nguyên.', { p: Math.round(a.rate * 100), x: Math.round(1 / a.rate) })}</div>` : ''}
        ${l ? `<h2 class="sec-t">${L('Trực tiếp · hôm nay')}</h2><section class="card live-card" id="liveCard">${liveCard(l)}</section>
        <section class="card map-card"><div class="card-h"><h2 class="h3">${ic('map')}${L('Khách theo quốc gia · hôm nay')}</h2><span class="small muted" id="mapSum"></span></div><div class="world-map" id="worldMap" role="img" aria-label="${L('Bản đồ khách theo quốc gia hôm nay')}"></div><div id="mapLegend" class="map-legend"></div></section>
        <div class="adm-grid live-grid" id="liveGrid">${liveGrid(l)}</div>` : `<div class="err-box" role="alert">${L('Không tải được số liệu trực tiếp.')}</div>`}
        <div class="sec-row"><h2 class="sec-t">${L('Chi tiết · {r}', { r: span })}</h2>${tabs}</div>
        <div class="tiles">
          ${T(L('Phiên truy cập'), num(s.s))}
          ${T(L('Khách (thiết bị)'), num(s.v), L('{n} phiên/khách', { n: s.v ? nf1(s.s / s.v) : 0 }))}
          ${T(L('Thời gian TB/phiên'), dur(s.dur))}
          ${T(L('Trang/phiên'), nf1(s.pages))}
          ${T(L('Khách quay lại'), pct(s.ret, s.s))}
          ${T(L('Thoát ngay (&lt;15 giây, 1 trang)'), pct(s.bounce, s.s))}
          ${T(L('LCP thật (tốc độ hiện nội dung)'), s.lcp ? (s.lcp / 1000).toFixed(2) + ' s' : '–', s.lcpN ? L('p75 · {p} phiên đạt “Tốt” (≤ 2,5 s)', { p: pct(s.lcpGood, s.lcpN) }) : L('chưa có dữ liệu'))}
        </div>
        ${vitCard}
        <div class="card mt"><h3>${L('Phiên theo ngày')}</h3>${chart(padDays(a.daily, a.days), 's', L('Phiên theo ngày: {r}', { r: span }))}</div>
        <div class="adm-grid">
          <div class="card"><h3>${L('Nguồn truy cập')}</h3>${bars(a.refs, r => L(r.k), r => r.n, r => ` · ${dur(r.dur)}`)}</div>
          <div class="card"><h3>${L('Quốc gia')}</h3>${bars(a.countries, CL, r => r.n, () => '', s.s)}</div>
          ${a.cpm ? `<div class="card"><h3>${L('Nhóm CPM cao')}${a.cpm.highPct == null ? '' : ` · ${a.cpm.highPct} %`}</h3>${bars([{ k: 'high', n: a.cpm.high }, { k: 'vn', n: a.cpm.vn }, { k: 'other', n: a.cpm.other }], r => L({ high: 'Nhóm CPM cao (giả định)', vn: 'Việt Nam', other: 'Nước khác' }[r.k]), r => r.n, () => '', a.cpm.total)}<p class="small muted">${L('Khách thật trong khoảng đã chọn, đã loại bot và tài khoản quản trị. Danh sách nước: functions/api/_cpm.js.')}</p></div>` : ''}
          ${a.land ? `<div class="card"><h3>${L('Khách từ ngoài vào trang tĩnh')} · ${num(a.land.total)}</h3>${a.land.total ? `${bars(a.land.src)}<h3 class="mt">${L('Nước của khách từ ngoài')}</h3>${bars(a.land.countries.slice(0, 10), r => FLAG(r.k) + ' · ' + cname(r.k), r => r.n, () => '', a.land.total)}<h3 class="mt">${L('Loại trang họ vào')}</h3>${bars(a.land.kinds)}` : `<p class="small muted">${L('Chưa có lượt nào.')}</p>`}</div>` : ''}
          <div class="card"><h3>${L('Trang vào đầu tiên')}</h3>${bars(a.paths, r => '#/' + r.k)}</div>
          <div class="card"><h3>${L('Tần suất (số phiên mỗi khách)')}</h3>${bars(['1', '2–3', '4–7', '8–15', '16+'].map(k => (a.freq || []).find(f => f.k === k) || { k, n: 0 }), r => L('{k} lần', { k: r.k }))}</div>
          <div class="card"><h3>${L('Thiết bị')}</h3>${bars(a.devs)}<h3 class="mt">${L('Nền tảng@@h')}</h3>${bars(a.plats, r => platName(r.k))}</div>
          <div class="card"><h3>${L('Ngôn ngữ giao diện')}</h3>${bars(a.langs)}</div>
        </div>
        <h2 class="sec-t">${L('Thói quen sử dụng')}</h2>
        <div class="adm-grid">
          <div class="card span2"><h3>${L('Giờ cao điểm (giờ Việt Nam)')}</h3>${hourChart(a.hours)}</div>
          <div class="card"><h3>${L('Ngày trong tuần')}</h3>${bars(['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((k, i) => ({ k: L(k), n: ((a.wdays || []).find(w => w.k === i) || {}).n || 0 })))}</div>
          <div class="card"><h3>${L('Thời lượng phiên')}</h3>${bars(a.durs || [], r => L(r.k))}</div>
        </div>
        <h2 class="sec-t">${L('Tăng trưởng')}</h2>
        <div class="adm-grid">
          <div class="card span2"><h3>${L('Khách mới & khách quay lại theo ngày')}</h3>${stack(a.nr || [])}</div>
          <div class="card"><h3>${L('Tài khoản đăng ký mới')}</h3>${(a.signups || []).length ? bars(a.signups.slice(-14).reverse(), r => r.day) : emptyState(L('Chưa có đăng ký mới trong khoảng này'))}</div>
        </div>
        <p class="small muted mt">${L('Thống kê ẩn danh tự xây: không cookie, không lưu IP; quốc gia do Cloudflare xác định. Chỉ tính người thật: loại bot, máy chủ đám mây (CI GitHub, máy ảo Android/iOS), header CI, chế độ sandbox và tài khoản quản trị. "Hôm nay" theo giờ Việt Nam (UTC+7).')}${a.excluded && a.excluded.s ? ' ' + L('Đã loại trong khoảng này: {n} phiên.', { n: num(a.excluded.s) }) : ''}</p>`;
      main.querySelectorAll('.range-tabs [data-d]').forEach(b => { b.onclick = () => { sessionStorage.setItem('adm.days', b.dataset.d); show('analytics', { force: true }); }; });
      if (window.AdminGrowth) { const g = document.createElement('section'); main.appendChild(g); AdminGrowth.render(g, api, L, { esc, num, lang: () => LANG }); } // js/admin-growth.js
      if (window.AdminChannels) { const g = document.createElement('section'); main.appendChild(g); AdminChannels.render(g, api, L, { esc, num, lang: () => LANG }); } // js/admin-channels.js (phễu kênh/mã bài)
      if (!l) return;
      drawMap(l.countries);
      // Tự cập nhật thẻ trực tiếp 30 giây/lần – chỉ khi đang mở tab Phân tích và trang đang hiển thị
      liveTimer = setInterval(async () => {
        if (tab !== 'analytics') { stopLive(); return; }
        if (document.hidden) return;
        // Tab bỏ quên (không thao tác ≥ 10 phút) → không tự gọi nữa; di chuột/bấm phím là chạy lại (03/11: 1 tab Trực tiếp mở cả ngày ≈ 120 lượt/giờ)
        if (Date.now() - lastAct >= LIVE_IDLE) { const c = $('#liveCard'); if (c && !c.dataset.idle) { c.dataset.idle = '1'; c.insertAdjacentHTML('afterbegin', `<p class="tiny muted" data-live-idle>${L('⏸ Tạm dừng tự cập nhật (không thao tác 10 phút) – di chuột để tiếp tục')}</p>`); } return; }
        try {
          const n = await api('live', { days }); if (tab !== 'analytics' || !$('#liveCard')) return;
          $('#liveCard').innerHTML = liveCard(n); delete $('#liveCard').dataset.idle; $('#liveGrid').innerHTML = liveGrid(n);
          if (JSON.stringify(n.countries) !== mapKey) drawMap(n.countries);
        } catch (e) { /* lỗi mạng tạm thời – thử lại lượt sau */ }
      }, 30000);
    },
    // Người dùng: bảng chuyên sâu (chọn hàng loạt, thanh thao tác nổi, bộ lọc, chế độ xem, biểu đồ, phím tắt) – js/admin-users.js (tải lười)
    async users(main) {
      await lazy('AdminUsers', 'js/admin-users.js');
      await AdminUsers.render(main, { api, L, esc, num, rel, when, tile, spark, confirmDlg, modal, closeDlg, toast, emptyState, errBox, setActions, userDialog, userDel, show, platIcon, platName, rolePill, cname, realCC, LOC, NODATA, $, lang: () => LANG, tab: () => tab });
    },
    async inbox(main) {
      const f = sessionStorage.getItem('adm.inbox') || 'open', r = await api('inbox', { filter: f });
      const gmail = m => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(m.email) + '&su=' + encodeURIComponent('Re: Lexkite – ' + (m.msg || '').slice(0, 50)) + '&body=' + encodeURIComponent(`\n\n---\n${m.name || ''} <${m.email}> (${when(m.at)}):\n${m.msg}`);
      setActions(`<div class="range-tabs" role="group" aria-label="${esc(L('Lọc tin nhắn'))}"><button type="button" data-f="open" aria-pressed="${f === 'open'}">${L('Chưa xử lý')}</button><button type="button" data-f="all" aria-pressed="${f === 'all'}">${L('Tất cả')}</button></div>`)
        .querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { sessionStorage.setItem('adm.inbox', b.dataset.f); show('inbox', { force: true }); }; });
      main.innerHTML = `<p class="small muted">${L('Bản sao được chuyển vào support@lexkite.com')}</p>
        ${(r.rows || []).map(m => `<article class="card ib-item${m.handled ? ' done' : ''}"><div class="card-h"><b>${esc(m.name || L('(không tên)'))} &lt;${esc(m.email)}&gt;</b><span class="ib-meta">${rel(m.at)} · ${esc(m.lang)} · ${copyBtn(m.id, '#' + m.id)}${m.sent ? '' : ` · <span class="chip warn">${L('chưa chuyển vào Gmail')}</span>`}</span></div>
          <p class="msg">${esc(m.msg)}</p><div class="tools" style="margin:0"><a class="btn primary sm" target="_blank" rel="noopener" href="${esc(gmail(m))}">${L('Trả lời bằng Gmail')}</a><a class="btn sm" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re: Lexkite')}">${L('Ứng dụng email')}</a><button type="button" class="btn ghost sm" data-id="${esc(m.id)}" data-h="${m.handled ? 0 : 1}">${m.handled ? L('Mở lại') : L('✓ Đã xử lý')}</button></div></article>`).join('') || `<div class="card">${emptyState(L('Không có tin nhắn'), L('Hộp thư trống – mọi tin đã được xử lý.'), '📭')}</div>`}`;
      main.querySelectorAll('[data-id][data-h]').forEach(b => { b.onclick = async () => { b.disabled = true; try { await api('inboxMark', { id: +b.dataset.id, handled: +b.dataset.h }); toast(+b.dataset.h ? L('Đã đánh dấu xử lý') : L('Đã mở lại tin nhắn')); badges(); show('inbox', { force: true }); } catch (e) { b.disabled = false; toast(e.message, 'bad'); } }; });
    },
    async alerts(main) {
      const [a, e, lg, sg] = await Promise.all([api('alerts'), api('errors'), api('auditLog').catch(() => ({ rows: [] })), signals().catch(x => ({ _err: x }))]);
      main.innerHTML = `<section class="card" id="sigAll"><div class="card-h"><h2 class="h3">${L('Mọi tín hiệu hệ thống')}</h2></div><div id="tSig"></div></section>
        <h2 class="sec-t" id="ci">${L('Chi tiết theo nguồn')}</h2>
        <section class="card"><div class="card-h"><h2 class="h3">${L('Trạng thái tự động')}</h2></div><div id="tAuto"></div><p class="small muted">${L('Workflow GitHub (dịch, build Android, âm thanh, blog, đo tốc độ…) · lỗi JS · hộp thư · dung lượng. Email tóm tắt tự động gửi về support khi có mục đỏ.')}</p></section>
        <section class="card mt"><div class="card-h"><h2 class="h3">${L('Lỗi JavaScript từ người dùng')}</h2>${(e.rows || []).length ? `<button type="button" class="btn ghost sm danger" id="eclr">${L('Xóa tất cả')}</button>` : ''}</div><div id="tErr"></div></section>
        <section class="card mt"><div class="card-h"><h2 class="h3">${L('Nhật ký quản trị (100 thao tác gần nhất)')}</h2></div><p class="small muted">${L('Mọi thao tác ghi/xóa và mọi lần tài khoản lạ cố vào trang quản trị (dòng đỏ). IP được băm, không lưu IP gốc.')}</p><div id="tLog"></div></section>`;
      if (Array.isArray(sg)) sigTable(main.querySelector('#tSig'), sg, { lv: /[?&]lv=(crit|warn|info|ok)/.exec(location.hash) ? RegExp.$1 : 'all' }); else main.querySelector('#tSig').innerHTML = errBox(sg._err);
      const stDot = r => r.ok ? (r.warn ? 'warn' : 'ok') : 'bad';
      dataTable($('#tAuto'), [
        { k: 'name', label: L('Tác vụ'), sort: r => r.name, html: r => `<span class="dot ${stDot(r)}"></span>${esc(r.name)}` },
        { k: 'res', label: L('Kết quả@@run'), sort: r => (r.ok ? (r.warn ? 1 : 2) : 0), html: r => `<span class="chip ${stDot(r)}">${esc(r.conclusion || r.status || '')}</span>` },
        { k: 'at', label: L('Lúc'), sort: r => r.at || 0, html: r => r.at ? rel(r.at) : '' },
        { k: 'url', label: '', html: r => r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${L('Xem')}</a>` : '' },
      ], a.rows || [], { sort: ['res', 'asc'], pageSize: 50, empty: [L('Chưa có tác vụ')] });
      dataTable($('#tErr'), [
        { k: 'msg', label: L('Lỗi'), sort: r => r.msg, cls: 'msg', html: r => esc(r.msg) },
        { k: 'src', label: L('Vị trí'), cls: 'small', html: r => esc(r.src) },
        { k: 'path', label: L('Trang@@path'), sort: r => r.path || '', html: r => esc(r.path) },
        { k: 'n', label: L('Số lần'), num: true, sort: r => +r.n || 0, html: r => num(r.n) },
        { k: 'last', label: L('Gần nhất'), sort: r => r.last || 0, cls: 'small nowrap', html: r => rel(r.last) },
        { k: 'h', label: '', html: r => `<button type="button" class="btn ghost sm" data-h="${esc(r.h)}">${L('Đã sửa')}</button>` },
      ], e.rows || [], { filter: r => [r.msg, r.src, r.path].join(' '), sort: ['last', 'desc'], empty: [L('Không có lỗi 🎉')] });
      dataTable($('#tLog'), [
        { k: 'at', label: L('Lúc'), sort: r => r.at || 0, cls: 'small nowrap', html: r => rel(r.at) },
        { k: 'email', label: 'Email', sort: r => r.email || '', cls: 'small', html: r => esc(r.email) },
        { k: 'op', label: L('Thao tác'), sort: r => r.op || '', html: r => r.ok ? esc(r.op) : L('⛔ bị từ chối') },
        { k: 'ip', label: L('IP (băm)'), cls: 'small muted', html: r => esc(r.ip) },
        { k: 'country', label: L('Nước'), sort: r => r.country || '', html: r => esc(r.country) },
      ], lg.rows || [], { filter: r => [r.email, r.op, r.country, r.ip].join(' '), sort: ['at', 'desc'], rowCls: r => r.ok ? '' : 'bad-row', empty: [L('Chưa có thao tác')] });
      if ($('#eclr')) $('#eclr').onclick = async () => { if (await confirmDlg({ title: L('Xóa toàn bộ nhật ký lỗi?'), body: L('Mọi lỗi JS đã ghi sẽ bị xóa khỏi D1.'), ok: L('Xóa tất cả'), danger: true })) { await api('errorsClear'); toast(L('Đã xóa nhật ký lỗi')); show('alerts', { force: true }); } };
      $('#tErr').addEventListener('click', async ev => { const b = ev.target.closest('[data-h]'); if (!b) return; b.disabled = true; try { await api('errorsClear', { h: b.dataset.h }); toast(L('Đã đánh dấu đã sửa')); show('alerts', { force: true }); } catch (x) { b.disabled = false; toast(x.message, 'bad'); } });
    },
    async reports(main) { await repMod(); main.innerHTML = ''; AdminReports.render(main, L, { esc, num, when, lang: () => LANG }); }, // Báo lỗi – js/admin-reports.js (tải lười, tự gọi /api/report)
    async quality(main) {
      const q = await api('quality'), hist = q.history || [], ok = q.score != null && q.score >= q.standard;
      main.innerHTML = `
        <div class="tiles">
          ${tile({ l: L('Điểm chất lượng (lượt rà soát gần nhất)'), v: q.score == null ? '–' : q.score + '%', d: q.score == null ? '' : `<span class="chip ${ok ? 'ok' : 'bad'}">${ok ? L('Đạt chuẩn') : L('Dưới chuẩn')}</span>`, s: L('Chuẩn: {s}% · {t}', { s: q.standard, t: q.at ? rel(q.at) : L('chưa chạy') }) })}
          <div class="kstat"><span class="tile-l">${L('14 lượt gần nhất')}</span><div class="q-hist">${hist.map(h => `<a href="${esc(h.url)}" target="_blank" rel="noopener" class="${h.ok ? '' : 'bad'}" title="${esc(when(h.at))} · ${h.ok ? L('Đạt') : L('Không đạt')}" aria-label="${esc(when(h.at))} · ${h.ok ? L('Đạt') : L('Không đạt')}"></a>`).join('') || '–'}</div><span class="tile-s">${L('{a}/{b} lượt đạt', { a: hist.filter(h => h.ok).length, b: hist.length })}</span></div>
        </div>
        <section class="card mt"><div class="card-h"><h2 class="h3">${ok ? L('✅ Đạt chuẩn') : L('⚠️ Dưới chuẩn – cần xử lý')}</h2>${q.url ? `<a class="small" href="${esc(q.url)}" target="_blank" rel="noopener">${L('Xem chi tiết lượt rà soát →')}</a>` : ''}</div><div id="qChecks"></div>
          <p class="small muted">${L('Rà soát tự động mỗi ngày 7h sáng: kiểm thử đầy đủ (chính tả, đa ngôn ngữ 14 thứ tiếng, thuật toán FSRS & đồng bộ, giao diện, trợ năng WCAG, lời giải đề thi, liên kết), kiểm tra kiểu, cú pháp workflow, bản live (trang, API, dữ liệu, âm thanh, phiên bản). Không đạt → email cảnh báo 8h sáng.')}</p></section>
        <section class="card mt" id="bcBox"><span class="sk sk-block" style="margin:0;height:120px"></span></section>`;
      dataTable($('#qChecks'), [
        { k: 'name', label: L('Hạng mục'), sort: r => r.name, html: r => `<span class="dot ${r.ok ? 'ok' : 'bad'}"></span>${esc(r.name)}` },
        { k: 'ok', label: L('Kết quả@@run'), sort: r => r.ok ? 1 : 0, html: r => `<span class="chip ${r.ok ? 'ok' : 'bad'}">${r.ok ? L('Đạt') : L('Không đạt')}</span>` },
      ], q.checks || [], { sort: ['ok', 'asc'], pageSize: 50 });
      { const rb = document.createElement('section'); rb.className = 'mt'; main.appendChild(rb); repMod().then(() => AdminReports.card(rb, L, { esc, num, lang: () => LANG })).catch(() => {}); } // thẻ chất lượng: báo lỗi người dùng
      // Kiểm nghĩa bản dịch: dịch ngược (tự động sau mỗi lượt dịch) → câu nghi sai → AI xác nhận (bấm nút, gói AI miễn phí)
      const bc = await fetch('/i18n/backcheck.json?x=' + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null);
      const box = $('#bcBox'); if (!box) return;
      if (!bc || !bc.langs) { box.remove(); return; }
      box.innerHTML = `<div class="card-h"><h2 class="h3">${L('🌐 Kiểm nghĩa bản dịch (dịch ngược + AI)')}</h2></div><p class="small muted">${L('Cập nhật {t} · "khớp nghĩa" = tỉ lệ câu dịch ngược về tiếng Anh vẫn đúng ý. <b>Duyệt bằng AI</b>: Gemini (xoay vòng các khóa) → hết lượt tự chuyển Cloudflare AI; mỗi lần ≤ 60 câu, bấm tiếp để duyệt phần còn lại.', { t: rel(bc.at) })}</p><div id="bcT"></div><div id="bcRes"></div>`;
      dataTable($('#bcT'), [
        { k: 'l', label: L('Ngôn ngữ'), sort: r => r.l, html: r => `<b>${esc(r.l)}</b>` },
        { k: 'n', label: L('Số câu'), num: true, sort: r => +r.checked || 0, html: r => num(r.checked) },
        { k: 'ok', label: L('Khớp nghĩa'), num: true, sort: r => +r.ok || 0, html: r => `${esc(r.ok)}%` },
        { k: 'f', label: L('Nghi sai'), num: true, sort: r => (r.flagged || []).length, html: r => num((r.flagged || []).length) },
        { k: 'x', label: '', html: r => `<button type="button" class="btn sm primary" data-rev="${esc(r.l)}">${L('✨ Duyệt bằng AI')}</button>` },
      ], Object.entries(bc.langs).map(([l, x]) => ({ l, ...x })), { sort: ['f', 'desc'], pageSize: 50 });
      box.addEventListener('click', async ev => {
        const b = ev.target.closest('[data-rev]'); if (!b) return;
        b.disabled = true; const old = b.textContent; b.textContent = L('⏳ Đang duyệt…');
        let r; try { r = await api('review', { lang: b.dataset.rev }); } catch (e) { r = { error: e.message }; }
        b.disabled = false; b.textContent = old;
        if (r.error) { $('#bcRes').innerHTML = `<p class="small bad-t">✗ ${esc(r.error)}</p>`; return; }
        $('#bcRes').innerHTML = `<div class="rev-head"><b>${esc(r.lang)}</b> · ${L('đã duyệt {a}/{b} câu nghi sai', { a: r.reviewed, b: r.total })}${r.pending ? L(' · còn {n} (bấm lại để duyệt tiếp)', { n: r.pending }) : L(' · ✅ xong')} · <b class="${r.wrong.length ? 'bad-t' : 'ok-t'}">${L('{n} câu sai nghĩa', { n: r.wrong.length })}</b>${(r.models || []).length ? ` <span class="chip">${esc(r.models.join(' + '))}</span>` : ''} ${r.wrong.some(w => w.fix) ? `<button type="button" class="btn sm primary" id="gAll">${L('Áp dụng tất cả')}</button>` : ''}</div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">${L('Tiếng Anh')}</th><th scope="col">${L('Bản dịch hiện tại')}</th><th scope="col">${L('AI đề xuất')}</th><th scope="col">${L('Lý do')}</th><th scope="col"><span class="sr-only">${L('Thao tác')}</span></th></tr></thead><tbody>${r.wrong.map((w, i) => `<tr><td class="small">${esc(w.en)}</td><td class="small">${esc(w.tr)}</td><td class="small"><b>${esc(w.fix || '')}</b></td><td class="small">${esc(w.why || '')}</td><td>${w.fix ? `<button type="button" class="btn sm" data-ap="${i}">${L('Áp dụng')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5">${L('✅ Không có câu sai')}</td></tr>`}</tbody></table></div>
          <p class="small muted">${L('Bản sửa đã áp dụng sẽ tự cập nhật vào app ở lượt dịch đêm.')}</p>`;
        const ap = async i => { const w = r.wrong[i]; if (!w.fix) return; await api('i18nFixApprove', { lang: r.lang, key: w.key, val: w.fix }); const bt = main.querySelector(`[data-ap="${i}"]`); if (bt) { bt.disabled = true; bt.textContent = L('✓ Đã duyệt'); } };
        main.querySelectorAll('[data-ap]').forEach(x => { x.onclick = () => ap(+x.dataset.ap); });
        if ($('#gAll')) $('#gAll').onclick = async () => { $('#gAll').disabled = true; for (let i = 0; i < r.wrong.length; i++) await ap(i); $('#gAll').textContent = L('✓ Đã duyệt tất cả'); };
      });
    },
    async services(main) {
      const T = (r, k) => { if (LANG !== 'en') return r[k] || ''; try { const e = JSON.parse(r.i18n || '{}'); return e[k] || r[k] || ''; } catch (x) { return r[k] || ''; } }; // dữ liệu dịch vụ theo ngôn ngữ quản trị (cột i18n JSON)
      const [u, s, gk] = await Promise.all([api('usage'), api('services'), api('geminiStatus').catch(() => ({}))]);
      // Nhóm & trạng thái để quản lý trực quan: thẻ theo nhóm, lọc nhanh, tìm kiếm (regex khớp dữ liệu dịch vụ – không phải chữ giao diện)
      const GROUPS = [['infra', '☁️ Hạ tầng & dữ liệu', /cloudflare (pages|d1|email)|tên miền|github|firebase/i], ['ai', '🤖 AI & dịch', /workers ai|gemini|translate|claude/i], ['grow', '📈 Phát hành & tăng trưởng', /search console|admob|apple|play|chrome web store/i]];
      const groupOf = r => (GROUPS.find(g => g[2].test(r.name)) || ['other', '🧩 Khác'])[0];
      const state = r => (/gemini/i.test(r.name) ? (gk.set ? 'on' : 'todo') : /chưa đăng ký|chưa tạo/i.test(r.status + r.account) ? 'todo' : /chưa dùng/i.test(r.status) ? 'idle' : 'on'); // dịch vụ có khóa: trạng thái theo khóa thực tế
      const PILL = { on: ['ok', 'Đang dùng'], idle: ['muted', 'Chưa dùng'], todo: ['warn', 'Chưa thiết lập'] };
      const keyed = r => /gemini/i.test(r.name), rows = s.rows || [], meters = u.meters || [];
      const warnMeters = meters.filter(m => /warn|crit/.test(METRICS.quota(m.pct) || '')).length, cnt = k => rows.filter(r => state(r) === k).length;
      setActions(`<button type="button" class="btn primary sm" id="sadd">${L('+ Thêm dịch vụ')}</button>`);
      main.innerHTML = `
        <div class="tiles">
          ${tile({ l: L('Dịch vụ'), v: num(rows.length), s: L('trong hệ thống') })}
          ${tile({ l: L('Đang dùng'), v: num(cnt('on')), s: L('hoạt động bình thường') })}
          ${tile({ l: L('Chưa thiết lập'), v: num(cnt('todo') + cnt('idle')), s: L('cần đăng ký / thêm khóa'), d: cnt('todo') + cnt('idle') ? '<span class="chip warn">!</span>' : '' })}
          ${tile({ l: L('Hạn mức sắp đầy'), v: num(warnMeters), s: L('≥ 70% gói miễn phí'), d: warnMeters ? `<span class="chip ${lvc(meters.some(m => METRICS.quota(m.pct) === 'crit') ? 'crit' : 'warn')}">!</span>` : '' })}
        </div>
        <details class="card svc-usage mt" ${warnMeters ? 'open' : ''}><summary><b>${L('📊 Dung lượng & hạn mức miễn phí')}</b> <span class="small muted">${L('· vàng ≥ 70%, đỏ ≥ 90%')}</span></summary>${meters.map(m => `<div class="meter ${/warn|crit/.test(METRICS.quota(m.pct) || '') ? METRICS.quota(m.pct) : ''}"><div class="row between small"><b>${esc(m.name)}</b><span>${m.unit === 'bytes' ? (m.used / 1048576).toFixed(1) + ' / ' + (m.cap / 1048576).toFixed(0) + ' MB' : num(m.used) + ' / ' + num(m.cap)} · <b>${esc(m.pct)}%</b></span></div><div class="bar"><i style="width:${Math.min(100, +m.pct || 0)}%"></i></div>${m.hint ? `<div class="tiny muted">${esc(m.hint)}</div>` : ''}</div>`).join('')}</details>
        <div class="svc-tools"><input type="search" id="sq" placeholder="${L('🔎 Tìm dịch vụ, tài khoản…')}" aria-label="${L('Tìm dịch vụ')}"><div class="svc-chips" role="group" aria-label="${L('Lọc dịch vụ')}">${[['all', 'Tất cả'], ['on', 'Đang dùng'], ['todo', 'Chưa thiết lập']].map(([k, l], i) => `<button type="button" class="chip-f" aria-pressed="${!i}" data-f="${k}">${L(l)}</button>`).join('')}</div></div>
        <div id="svcList"></div><div id="svcNone" hidden class="card">${emptyState(L('Không có dịch vụ khớp bộ lọc'))}</div>`;
      const card = r => { const st = state(r), [pc, pl] = PILL[st]; return `<article class="svc-card" data-st="${st}" data-q="${esc((r.name + ' ' + r.account + ' ' + r.purpose).toLowerCase())}">
          <header><div class="svc-name"><b>${esc(T(r, 'name'))}</b><span class="chip ${pc}">${L(pl)}</span>${keyed(r) ? (gk.set ? `<span class="chip ok">${L('🔑 {n} khóa', { n: (gk.keys || []).length })}</span>` : `<span class="chip warn">${L('🔑 chưa có khóa')}</span>`) : ''}</div>
            <button type="button" class="icon-btn-s" data-sid="${esc(r.id)}" title="${L('Sửa')}" aria-label="${L('Sửa {n}', { n: esc(T(r, 'name')) })}">✎</button></header>
          ${r.purpose ? `<p class="svc-purpose">${esc(T(r, 'purpose'))}</p>` : ''}
          <dl class="svc-meta">${r.account ? `<div><dt>👤</dt><dd>${esc(T(r, 'account'))}</dd></div>` : ''}${r.free ? `<div><dt>🎁</dt><dd>${esc(T(r, 'free'))}</dd></div>` : ''}${r.secret && !keyed(r) ? `<div><dt>🔐</dt><dd><code>${esc(T(r, 'secret'))}</code></dd></div>` : ''}</dl>
          ${r.note ? `<p class="svc-note">${esc(T(r, 'note'))}</p>` : ''}
          <footer>${keyed(r) ? `<button type="button" class="btn sm ${gk.set ? '' : 'primary'}" data-key="gemini">🔑 ${gk.set ? L('Quản lý khóa') : L('Thêm khóa')}</button>` : ''}${r.console ? `<a class="btn sm ${keyed(r) && !gk.set ? '' : 'primary'}" target="_blank" rel="noopener" href="${esc(r.console)}">${L('Mở trang quản lý ↗')}</a>` : ''}${r.billing ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${esc(r.billing)}">${L('Nâng gói')}</a>` : ''}</footer></article>`; };
      $('#svcList').innerHTML = [...GROUPS, ['other', '🧩 Khác']].map(([g, title]) => { const rs = rows.filter(r => groupOf(r) === g); return rs.length ? `<section class="svc-group"><h2 class="h3">${L(title)} <span class="muted small">${rs.length}</span></h2><div class="svc-grid">${rs.map(card).join('')}</div></section>` : ''; }).join('');
      let f = 'all';
      const apply = () => { const q = $('#sq').value.trim().toLowerCase(); main.querySelectorAll('.svc-card').forEach(c => { c.hidden = !((f === 'all' || (f === 'todo' ? c.dataset.st !== 'on' : c.dataset.st === f)) && (!q || c.dataset.q.includes(q))); }); main.querySelectorAll('.svc-group').forEach(gp => { gp.hidden = ![...gp.querySelectorAll('.svc-card')].some(c => !c.hidden); }); $('#svcNone').hidden = !!main.querySelector('.svc-card:not([hidden])'); };
      $('#sq').oninput = apply;
      main.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { f = b.dataset.f; main.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); apply(); }; });
      // Sửa/thêm dịch vụ trong hộp thoại
      const form = (r = {}) => {
        const d = modal(`<div class="key-box"><div class="row between"><h3 style="margin:0">${r.id ? L('Sửa dịch vụ') : L('Thêm dịch vụ')}</h3><button type="button" class="icon-x" data-close aria-label="${L('Đóng')}">✕</button></div>
          <div class="svc-form">${[['name', 'Tên dịch vụ *'], ['purpose', 'Dùng cho'], ['account', 'Tài khoản / email'], ['status', 'Trạng thái'], ['console', 'Link trang quản lý'], ['billing', 'Link nâng gói'], ['free', 'Gói miễn phí / giới hạn'], ['secret', 'Tên biến khóa (không ghi giá trị)'], ['note', 'Ghi chú']].map(([k, l]) => `<label class="${/note|purpose|free/.test(k) ? 'wide' : ''}">${L(l)}<input name="${k}" value="${esc(r[k] || '')}" ${k === 'name' ? 'required' : ''}></label>`).join('')}</div>
          <p class="fld-err" id="sErr" role="alert"></p>
          <div class="row between" style="margin-top:1rem">${r.id ? `<button type="button" class="btn ghost sm danger" id="sdel">${L('Xóa dịch vụ')}</button>` : '<span></span>'}<span class="row" style="gap:.5rem"><button type="button" class="btn ghost" data-close>${L('Hủy')}</button><button type="button" class="btn primary" id="ssave">${L('Lưu')}</button></span></div></div>`, '', r.id ? L('Sửa dịch vụ') : L('Thêm dịch vụ'));
        d.querySelector('[name=name]').focus();
        d.querySelector('#ssave').onclick = async () => {
          const row = { id: r.id }; d.querySelectorAll('input[name]').forEach(i => { row[i.name] = i.value.trim(); });
          if (!row.name) { d.querySelector('#sErr').textContent = L('Hãy nhập tên dịch vụ.'); return d.querySelector('[name=name]').focus(); }
          if (SECRET.test(row.secret + row.note)) { d.querySelector('#sErr').textContent = L('Không lưu giá trị khóa ở đây – chỉ ghi tên biến.'); return; }
          try { await api('serviceSet', { row }); closeDlg(d); toast(L('Đã lưu dịch vụ')); show('services', { force: true }); } catch (e) { d.querySelector('#sErr').textContent = e.message; }
        };
        const del = d.querySelector('#sdel'); if (del) del.onclick = async () => { if (await confirmDlg({ title: L('Xóa dịch vụ này khỏi danh sách?'), body: L('Chỉ xóa khỏi danh sách quản trị, không ảnh hưởng dịch vụ thật.'), ok: L('Xóa dịch vụ'), danger: true })) { await api('serviceDelete', { id: r.id }); closeDlg(d); toast(L('Đã xóa dịch vụ')); show('services', { force: true }); } };
      };
      $('#sadd').onclick = () => form();
      main.querySelectorAll('[data-sid]').forEach(b => { b.onclick = () => form(rows.find(x => String(x.id) === b.dataset.sid)); });
      main.querySelectorAll('[data-key]').forEach(b => { b.onclick = () => keyDialog(gk, () => show('services', { force: true })); });
    },
    async social(main) {
      await lazy('AdminSocial', 'js/admin-social.js'); main.innerHTML = ''; // tải lười – chỉ khi mở tab
      AdminSocial.render(main, sapi, L, { esc, num, when, lang: () => LANG, yapi }); // yapi: nút YouTube API dự phòng ở bảng Kênh // js/admin-social.js
    },
    async dist(main) { // Kênh & phân phối – js/admin-dist.js + js/lib/dist-rules.js (tải lười)
      await lazy('AdminDist', 'js/admin-dist.js'); main.innerHTML = '';
      AdminDist.render(main, distapi, L, { esc, lang: () => LANG, toast, yapi, sapi, rules: lazy('DistRules', 'js/lib/dist-rules.js') }); // mô-đun luật tải song song với dữ liệu
    },
    async studio(main) {
      await lazy('AdminStudio', 'js/admin-studio.js'); main.innerHTML = '';
      AdminStudio.render(main, stapi, sapi, L, { esc, lang: () => LANG }); // js/admin-studio.js
    },
    async video(main) { // Thư viện video – js/admin-video.js (tải lười) → /api/admin-shorts
      await lazy('AdminVideo', 'js/admin-video.js'); main.innerHTML = '';
      try { await lazy('AdminClips', 'js/admin-clips.js'); } catch (e) { /* lưới cũ làm dự phòng */ }
      AdminVideo.render(main, vapi, L, { esc, lang: () => LANG, toast, yapi, distapi, capi: window.AdminClips && AdminClips.mount ? capi : null });
    },
    async backlinks(main) { // Backlink, PR & Thương hiệu – js/admin-backlinks.js (tải lười) → /api/backlinks (functions/api/backlinks.js)
      await lazy('AdminBacklinks', 'js/admin-backlinks.js'); main.innerHTML = '';
      AdminBacklinks.render(main, bapi, L, { esc, when, lang: () => LANG, toast });
    },
    async drive(main) { // Kho Drive riêng (sao lưu nguồn 2 của kho dựng video) – js/admin-drive.js (tải lười)
      await lazy('AdminDrive', 'js/admin-drive.js'); main.innerHTML = '';
      AdminDrive.render(main, dapi, L, { esc, when, lang: () => LANG });
    },
    async keys(main) { // Khóa API (kho khóa nhà cung cấp, mã hóa, xoay vòng) – js/admin-keys.js (tải lười) → /api/keys (functions/api/keys.js)
      const kapi = async (op, body = {}) => {
        const u = auth.currentUser || user; if (!u) throw new Error(L('Phiên đăng nhập đã hết – đăng nhập lại rồi thử lại'));
        const r = await fetch('/api/keys', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await u.getIdToken() }, body: JSON.stringify({ op, ...body }) });
        const j = await r.json().catch(() => ({}));
        if (r.status === 401 && j.error === 'reauth') return reauth();
        if (!r.ok) { const e = new Error(j.error || 'HTTP ' + r.status); e.code = j.error; e.status = r.status; throw e; }
        return j;
      };
      await lazy('AdminKeys', 'js/admin-keys.js'); main.innerHTML = '';
      AdminKeys.render(main, kapi, L, { esc, num, when, lang: () => LANG });
    },
    async accounts(main) { // 🗂️ Sổ tài khoản & khóa – js/admin-accounts.js (tải lười) → /api/admin-accounts (docs/ACCOUNTS-LEDGER.md)
      await lazy('AdminAccounts', 'js/admin-accounts.js'); main.innerHTML = '';
      AdminAccounts.render(main, L, { esc, when, lang: () => LANG });
    },
    async ads(main) { // 💰 Quảng cáo – js/admin-ads.js (tải lười) → op adsStats + config/configSet (docs/ADS.md)
      await lazy('AdminAds', 'js/admin-ads.js'); main.innerHTML = '';
      AdminAds.render(main, api, L, { esc, lang: () => LANG, toast, confirm: confirmDlg });
    },
    async storage(main) { // 💾 Lưu trữ – js/admin-storage.js (tải lười) đọc /data/storage-forecast.json (docs/STORAGE.md)
      await lazy('AdminStorage', 'js/admin-storage.js'); main.innerHTML = '';
      AdminStorage.render(main, L, { esc, num, lang: () => LANG, quotaLv: METRICS.quota });
    },
    async quota(main) { // Hạn mức & chống lạm dụng – js/admin-quota.js (tải lười, tự gọi /api/quota)
      await lazy('AdminQuota', 'js/admin-quota.js'); main.innerHTML = '';
      AdminQuota.render(main, L, { esc, num, when, lang: () => LANG });
    },
    async notices(main) { // Thông báo người dùng – js/admin-notices.js (tải lười)
      main.innerHTML = '';
      if (!window.AdminNotices) await new Promise((y, n) => { const sc = document.createElement('script'); sc.src = 'js/admin-notices.js'; sc.onload = y; sc.onerror = n; document.head.appendChild(sc); });
      AdminNotices.render(main, api, L, { esc, num, when, lang: () => LANG, user });
      lazy('AdminPush', 'js/admin-push.js').then(() => AdminPush.render(main, L, { esc, num, lang: () => LANG })).catch(() => {}); // ⏰ thẻ Nhắc học (docs/REMINDERS.md)
    },
    async health(main) { // 🩺 Sức khỏe hệ thống – hub: tóm tắt + tab con Hạn mức / Lưu trữ / Chất lượng / Kho Drive (view cũ giữ nguyên). Ngưỡng: METRICS (một nguồn)
      const [a, q, gk, u, sg] = await Promise.all([api('alerts'), api('quality').catch(e => ({ _err: e })), api('geminiStatus').catch(() => ({})), api('usage').catch(e => ({ _err: e })), signals().catch(e => ({ _err: e }))]);
      setActions(`<button type="button" class="btn sm" id="hlReload">↻ ${esc(L('Làm mới'))}</button>`); $('#hlReload').onclick = () => { fresh(); show('health', { force: true }); };
      const rows = a.rows || [], ci = METRICS.ci(rows), er = rows.find(r => r.kind === 'errors');
      const meters = u.meters || [], top = meters.slice().sort((x, y) => (+y.pct || 0) - (+x.pct || 0))[0];
      const pc = p => lvc(METRICS.quota(p)), live = (gk.keys || []).filter(k => !k.cooling).length, dl = (drvAl || []).filter(d => dstOf(d) === DRV_DST);
      const chip = (c, t) => `<span class="chip ${c}">${esc(t)}</span>`;
      main.innerHTML = `<div class="tiles">
        ${tile({ l: L('Tác vụ CI hỏng'), v: ci.bad == null ? '–' : num(ci.bad), d: ci.bad == null ? chip('', L('không đọc được')) : chip(lvc(ci.lv), ci.bad ? L('{n}/{t} workflow', { n: ci.bad, t: ci.total }) : L('Tất cả xanh')), go: 'alerts' })}
        ${tile({ l: L('Lỗi JS (24 giờ)'), v: er ? num(+er.n || 0) : '–', d: chip(lvc(METRICS.errors(er)), !er ? L('chưa có số liệu') : er.ok ? L('Dưới ngưỡng') : L('Vượt ngưỡng')), go: 'alerts' })}
        ${tile({ l: L('Hạn mức cao nhất'), v: top ? (+top.pct || 0) + '%' : '–', d: u._err ? chip('', L('không đọc được')) : top ? chip(pc(+top.pct || 0), top.name) : chip('', L('chưa có số liệu')), go: 'quota' })}
        ${tile({ l: L('Rà soát hằng ngày'), v: q._err || q.score == null ? '–' : q.score + '%', d: q._err ? chip('', L('không đọc được')) : q.score == null ? chip('', L('chưa chạy')) : chip(lvc(METRICS.quality(q)), L('chuẩn {t}%', { t: +q.standard || 100 })), go: 'quality' })}
        ${tile({ l: L('Kho Drive'), v: num(dl.length), d: chip(lvc(METRICS.drive(dl)), dl.length ? L('cảnh báo') : L('Ổn')), go: 'drive' })}
        ${tile({ l: L('Khóa AI sẵn sàng'), v: gk.set ? `${live}<small>/${(gk.keys || []).length}</small>` : 'CF AI', d: chip(lvc(METRICS.keys(gk)), gk.set ? L('{n} sẵn sàng', { n: live }) : L('Chưa thiết lập')), go: 'keys' })}
      </div>
      <section class="card mt"><div class="card-h"><h2 class="h3">${L('Dung lượng & hạn mức miễn phí')}</h2><a href="#quota" data-go="quota" class="small">${esc(L('Chi tiết hạn mức →'))}</a></div>${u._err ? errBox(u._err) : meters.length ? `<div class="pipe-grid">${meters.map(m => `<div class="pipe-i"><span class="pipe-n">${esc(m.name)}</span><span class="chip ${pc(+m.pct || 0)}">${num(+m.pct || 0)}%</span></div>`).join('')}</div>` : emptyState(L('Chưa có số liệu hạn mức'))}</section>
      <section class="card mt"><div class="card-h"><h2 class="h3">${L('Tín hiệu hệ thống')}</h2><a href="#alerts" data-go="alerts" class="small">${esc(L('Trung tâm cảnh báo →'))}</a></div><div id="hlSig"></div></section>`;
      const SYS = new Set(['workflow', 'errors', 'capacity', 'drive', 'quality', 'mail']);
      if (Array.isArray(sg)) sigTable(main.querySelector('#hlSig'), sg.filter(x => SYS.has(x.kind))); else main.querySelector('#hlSig').innerHTML = errBox(sg._err);
    },
    async settings(main) {
      const [c, g] = await Promise.all([api('config'), api('geminiStatus').catch(() => null)]);
      const keys = (c.keys || []).filter(k => !/^ads_/.test(k)), vals = c.values || {}, known = new Set(SETTINGS.flatMap(s => s.fields.map(f => f.k)));
      const groups = [...SETTINGS, ...(keys.some(k => !known.has(k)) ? [{ id: 'other', title: 'Khác@@set', desc: '', fields: keys.filter(k => !known.has(k)).map(k => ({ k, type: 'text', label: k, def: '' })) }] : [])]
        .map(s => ({ ...s, fields: s.fields.filter(f => keys.includes(f.k)) })).filter(s => s.fields.length);
      const F = {}; groups.forEach(s => s.fields.forEach(f => { const cur = String((vals[f.k] || {}).v ?? ''); F[f.k] = { f, cur, val: cur }; }));
      const disp = x => x.val === '' ? String(x.f.def) : x.val; // giá trị hiện trong ô (trống = mặc định)
      const fid = k => 'set-' + k;
      const control = x => {
        const f = x.f, v = esc(disp(x)), id = fid(f.k), aria = `aria-describedby="${id}-h ${id}-e"`;
        if (f.type === 'seg') return `<div class="seg" role="radiogroup" aria-labelledby="${id}-l">${f.opts.map(([o, icon, t]) => `<label><input type="radio" name="${id}" value="${o}" ${disp(x) === o ? 'checked' : ''}><span><span aria-hidden="true">${icon}</span>${esc(L(t))}</span></label>`).join('')}</div>`;
        if (f.type === 'area') return `<textarea id="${id}" rows="4" ${aria} maxlength="${f.max}">${v}</textarea>`;
        if (f.type === 'text') return `<textarea id="${id}" rows="2" ${aria}>${v}</textarea>`;
        if (f.type === 'url') return `<input id="${id}" type="url" inputmode="url" placeholder="https://…" value="${v}" ${aria}>`;
        if (f.type === 'rate') return `<div class="range-row"><input type="range" id="${id}-r" min="${f.min}" max="${f.max}" step="0.01" value="${v}" aria-label="${esc(L(f.label))}"><input id="${id}" type="number" min="${f.min}" max="${f.max}" step="0.01" value="${v}" ${aria}></div>`;
        return `<div class="fld-in"><input id="${id}" type="number" inputmode="numeric" min="${f.min}" max="${f.max}" step="1" value="${v}" ${aria}>${f.unit ? `<span class="fld-unit">${esc(L(f.unit))}</span>` : ''}</div>`;
      };
      const meta = x => {
        const f = x.f, saved = vals[f.k], parts = [];
        if (f.def !== '' && f.def != null) parts.push(x.val === '' ? `<span class="chip info">${esc(L('Đang dùng mặc định'))}</span>` : `<span class="chip">${esc(L('Mặc định: {v}', { v: f.type === 'seg' ? L((f.opts.find(o => o[0] === f.def) || [])[2] || f.def) : f.def }))}</span>`);
        if (x.val !== '' && f.def !== '' && f.def != null) parts.push(`<button type="button" class="reset" data-reset="${f.k}">${esc(L('Đặt lại mặc định'))}</button>`);
        if (saved && saved.at) parts.push(`<span class="tiny muted">${L('Sửa {t} bởi {b}', { t: rel(saved.at), b: esc(String(saved.by || '').split('@')[0]) })}</span>`);
        return parts.join('');
      };
      const field = x => { const f = x.f, id = fid(f.k); return `<div class="fld" data-k="${f.k}"><div class="fld-top">${f.type === 'seg' ? `<span class="fld-lbl" id="${id}-l">${esc(L(f.label))}</span>` : `<label for="${id}" id="${id}-l">${esc(L(f.label))}</label>`}<span class="fld-meta">${meta(x)}</span></div>${control(x)}<p class="fld-help" id="${id}-h">${f.help ? esc(L(f.help)) : ''}${f.type === 'rate' ? `<span class="rate-x"></span>` : ''}</p><p class="fld-err" id="${id}-e" role="alert"></p></div>`; };
      const gemCard = g ? `<section class="card set-card"><div class="card-h"><div><h2 class="h3">✨ Gemini API</h2><p>${esc(g.set ? L('{a} khóa xoay vòng · {b} sẵn sàng', { a: (g.keys || []).length, b: (g.keys || []).filter(k => !k.cooling).length }) : L('Chưa có khóa – AI đang dùng Cloudflare Workers AI'))} · ${esc(L('Dùng cho chấm bài viết/nói & duyệt bản dịch.'))}</p></div><button type="button" class="btn sm ${g.set ? '' : 'primary'}" id="gman">🔑 ${g.set ? L('Quản lý khóa') : L('Thêm khóa')}</button></div></section>` : '';
      main.innerHTML = `<form id="setForm" novalidate><div class="set-grid">${groups.map(s => `<section class="card set-card" data-card="${s.id}"><div class="card-h"><div><h2 class="h3">${esc(L(s.title))}</h2>${s.desc ? `<p>${esc(L(s.desc))}</p>` : ''}</div></div>
          ${s.fields.map(f => field(F[f.k])).join('')}
          ${s.preview ? `<div class="fld"><span class="fld-lbl">${esc(L('Xem trước'))}</span><div class="bn-prev" id="bnPrev" aria-live="polite"></div></div>` : ''}
          ${s.foot ? `<p class="fld-help">${esc(L(s.foot))}</p>` : ''}</section>`).join('')}${gemCard}</div>
        <div class="savebar" id="saveBar"><span class="st" id="saveSt" role="status" aria-live="polite"></span><span class="sp"></span><button type="button" class="btn ghost sm" id="sdisc">${esc(L('Hoàn tác'))}</button><button type="submit" class="btn primary sm" id="csave">${esc(L('Lưu thay đổi'))}</button></div></form>`;
      const errs = () => Object.values(F).filter(x => validate(x.f, x.val)).length;
      const dirty = () => Object.values(F).filter(x => x.val !== x.cur);
      const paintPreview = () => {
        const p = $('#bnPrev'); if (!p) return;
        const t = F.banner ? disp(F.banner) : '', url = F.banner_url ? disp(F.banner_url) : '', lvl = F.banner_level ? disp(F.banner_level) : 'info';
        p.innerHTML = t ? `<div class="lk-banner ${['info', 'warn', 'ok'].includes(lvl) ? lvl : 'info'}" role="presentation"><span>${esc(t)}</span>${/^https:\/\//.test(url) ? ' <a href="' + esc(url) + '" target="_blank" rel="noopener" tabindex="-1">→</a>' : ''}<button type="button" tabindex="-1" aria-hidden="true">×</button></div>` : `<div class="bn-off">${esc(L('Thông báo đang tắt'))}</div>`;
      };
      const paintRate = () => { const x = F.hit_rate; if (!x) return; const r = +disp(x).replace(',', '.'), el = main.querySelector('[data-k="hit_rate"] .rate-x'); if (!el || !(r > 0)) return; el.textContent = ' ' + (r >= 1 ? L('100% khách gửi thống kê – số liệu đầy đủ.') : L('≈ {p}% khách gửi thống kê; số đếm trong Phân tích cần nhân × {x}.', { p: nf1(r * 100), x: nf1(1 / r) })); };
      const paintField = k => {
        const x = F[k], el = main.querySelector(`.fld[data-k="${k}"]`); if (!el) return;
        const e = validate(x.f, x.val); el.classList.toggle('invalid', !!e); el.classList.toggle('dirty', x.val !== x.cur);
        el.querySelector('.fld-err').textContent = e; el.querySelector('.fld-meta').innerHTML = meta(x);
        const inp = el.querySelector('#' + fid(k)); if (inp) inp.setAttribute('aria-invalid', String(!!e));
      };
      const paintBar = () => {
        const n = dirty().length, bad = errs();
        $('#saveBar').classList.toggle('dirty', !!n);
        $('#saveSt').innerHTML = bad ? `<span class="dot bad"></span>${esc(L('Sửa lỗi trước khi lưu'))}` : n ? `<span class="dot warn"></span>${esc(L('{n} thay đổi chưa lưu', { n }))}` : `<span class="dot ok"></span>${esc(L('Không có thay đổi'))}`;
        $('#csave').disabled = !n || !!bad; $('#sdisc').disabled = !n;
      };
      const setVal = (k, raw) => {
        const x = F[k]; let v = String(raw).trim();
        if (x.f.type === 'rate') v = v.replace(',', '.');
        if (x.cur === '' && v === String(x.f.def)) v = ''; // gõ đúng mặc định khi đang dùng mặc định → vẫn là mặc định
        x.val = v; paintField(k); paintBar();
        if (/^banner/.test(k)) paintPreview(); if (k === 'hit_rate') paintRate();
      };
      const sync = k => { // đưa ô nhập về giá trị hiện tại (sau đặt lại / hoàn tác / lưu)
        const x = F[k], id = fid(k), v = disp(x);
        if (x.f.type === 'seg') main.querySelectorAll(`input[name="${id}"]`).forEach(r => { r.checked = r.value === v; });
        else { const i = $('#' + id); if (i) i.value = v; const r = $('#' + id + '-r'); if (r) r.value = v; }
      };
      main.querySelectorAll('.fld[data-k]').forEach(el => {
        const k = el.dataset.k, x = F[k]; if (!x) return;
        if (x.f.type === 'seg') el.querySelectorAll('input[type=radio]').forEach(r => { r.onchange = () => setVal(k, r.value); });
        else {
          const i = $('#' + fid(k)), rr = $('#' + fid(k) + '-r');
          i.oninput = () => { if (rr && i.value !== '') rr.value = i.value; setVal(k, i.value); };
          if (rr) rr.oninput = () => { i.value = rr.value; setVal(k, rr.value); };
        }
      });
      $('#setForm').addEventListener('click', e => { const b = e.target.closest('[data-reset]'); if (!b) return; const k = b.dataset.reset; F[k].val = ''; sync(k); setVal(k, ''); const i = $('#' + fid(k)) || main.querySelector(`input[name="${fid(k)}"]`); if (i) i.focus(); });
      $('#sdisc').onclick = () => { Object.keys(F).forEach(k => { F[k].val = F[k].cur; sync(k); paintField(k); }); paintBar(); paintPreview(); paintRate(); };
      const save = async () => {
        const ch = dirty(); if (!ch.length || errs()) { if (errs()) { const el = main.querySelector('.fld.invalid input, .fld.invalid textarea'); if (el) el.focus(); toast(L('Sửa lỗi trước khi lưu'), 'bad'); } return; }
        const values = Object.fromEntries(ch.map(x => [x.f.k, x.val]));
        const b = $('#csave'); b.disabled = true; b.textContent = L('Đang lưu…');
        try {
          await api('configSet', { values });
          const at = Date.now(); ch.forEach(x => { x.cur = x.val; vals[x.f.k] = { v: x.val, at, by: user && user.email || '' }; paintField(x.f.k); });
          toast(L('Đã lưu {n} thay đổi', { n: ch.length }));
        } catch (e) { if (e.message !== 'reauth') toast(L('Không lưu được') + ': ' + e.message, 'bad'); }
        b.textContent = L('Lưu thay đổi'); paintBar();
      };
      $('#setForm').onsubmit = e => { e.preventDefault(); save(); };
      $('#setForm').addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); save(); } });
      if ($('#gman')) $('#gman').onclick = () => keyDialog(g, () => show('settings', { force: true }));
      Object.keys(F).forEach(paintField); paintBar(); paintPreview(); paintRate();
      guard = () => tab === 'settings' && dirty().length > 0;
      try {
        await lazy('AdminPrefs', 'js/admin-prefs.js');
        if (window.AdminPrefs && window.AdminPrefs.render) {
          const pwrap = document.createElement('div');
          pwrap.id = 'admPrefWrap';
          const targetGrid = main.querySelector('#setForm .set-grid') || main;
          targetGrid.appendChild(pwrap);
          await window.AdminPrefs.render(pwrap, {
            api: prefApi,
            user,
            L,
            esc,
            num,
            rel,
            when,
            toast,
            dataTable,
            emptyState,
            lang: () => LANG,
            setLang,
            onPrefSaved: p => {
              try { sessionStorage.setItem('adm.pref', JSON.stringify(p)); } catch (e) { /* bỏ qua */ }
              if (p.autoLogoutMin !== undefined) setupIdleTimer(p.autoLogoutMin);
              if (p.theme && typeof setTheme === 'function') setTheme(p.theme);
            }
          });
        }
      } catch (e) { /* module lười không làm hỏng tab cài đặt */ }
    },
  };
  // Cho module tải lười dùng chung thành phần (tùy chọn – module cũ vẫn chạy độc lập)
  window.AdminUI = { toast, confirm: confirmDlg, modal, close: closeDlg, rel, copyBtn, dataTable, emptyState };
})();
