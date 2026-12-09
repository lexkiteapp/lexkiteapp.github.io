# APP-NOTES – chú thích dài của web/js/app.js

> TL;DR: chú thích dài (> 120 ký tự) chuyển từ app.js sang đây để khung app (trần shellGz, đích app.js ≤ 140 KB) nhẹ hơn mà không mất kiến thức; trong app.js còn đầu chú thích + `APP-NOTES §n`. Neo = dòng mã đi cùng chú thích (cùng dòng, hoặc dòng mã ngay sau).
> Đọc khi: sửa một chỗ trong app.js có dấu `APP-NOTES §n`. Cổng: `scripts/test/css-notes.mjs` (dấu ↔ mục khớp; chú thích mới > 120 ký tự trong app.js phải vào đây).

## §1 – `let topIx = null;`

Tra bộ từ theo id bằng Map (bản đồ lộ trình gọi hàng nghìn lần/lần vẽ – TOPICS.find tuyến tính từng là tác vụ dài #/path); TOPICS chỉ được push thêm → dựng lại khi đổi độ dài, bản đầu tiên thắng như find()

## §2 – `let freezeChecked = '';`

🧊 Đóng băng chuỗi: lỡ 1–2 ngày liền mà còn đủ lượt → tự dùng (1 lượt/ngày); 7 ngày liên tiếp +1 lượt, bài đầu tiên +1 lượt (một lần đời) – trần 2.

## §3 – `let freezeChecked = '';`

Chạy lúc mở app, khi quay lại app (PWA để nền qua đêm không nạp lại), sau mỗi lần gộp đồng bộ (máy này có thể còn dữ liệu cũ lúc mở)

## §4 – `async function offerRescue() {`

App (có quảng cáo): xem quảng cáo có thưởng; web: khiên miễn phí 1 lần/tháng. Chuỗi 0–1 ngày không hỏi – trừ tuần đầu học (chuỗi 1 ngày vẫn hỏi, P1-11).

## §5 – `const fmtInt = n => (Number.isInteger(n) && n >= 0 && n < 1000 && I18N`

Số < 1000 không có dấu phân nhóm → khỏi khởi tạo Intl/ICU (lần đầu ~70 ms ở CPU mobile, tác vụ dài lúc khởi động – TBT). 'ar' dùng chữ số Ả Rập-Ấn → luôn qua Intl.

## §6 – `const fadeTheme = () => { const r = document.documentElement; if (!fad`

Một lựa chọn chung app ↔ trang ngoài (landing, blog, pháp lý…): localStorage 'lk.theme' (+ mốc 'lk.themeAt'), cùng mã chống nháy

## §7 – `const fadeTheme = () => { const r = document.documentElement; if (!fad`

trong <head> (scripts/lib/site-layout.mjs THEME_HEAD → lkT()); đổi ở tab khác → sự kiện storage. Thanh trình duyệt (meta theme-color) theo --bg.

## §8 – `App.accountMenu = () => {`

Menu tài khoản MỘT bản (đầu trang Stitch điện thoại + avatar thanh trên): đủ mục mà thanh trên hẹp phải ẩn (sáng/tối, kỳ thi, XP) – không mất chức năng ở bất kỳ độ rộng/zoom nào

## §9 – `document.addEventListener('click', e => { const a = e.target.closest &`

Avatar thanh trên: khi nút sáng/tối bị ẩn vì thiếu chỗ (≤ 900 px, 1024–1279 px, zoom lớn) → mở menu tài khoản thay vì sang #/me

## §10 – `document.addEventListener('click', e => { const a = e.target.closest &`

Ủy quyền trên document (pha bắt): sync.js vẽ lại #avatarBtn bằng outerHTML (nút đăng nhập / ảnh tài khoản) → bộ nghe gắn thẳng vào nút sẽ mất

## §11 – `const retCfg = () => { try { return JSON.parse(localStorage.getItem('l`

🔥 Cờ lớp giữ thói quen (docs/RETENTION.md §5): ?ret=1/0 (thử máy này) > config ret '0' tắt khẩn / '1' bật hết > ret_pct: nhóm lk.rb (0–99, ngẫu nhiên, cố định theo máy) < ret_pct

## §12 – `const retCfg = () => { try { return JSON.parse(localStorage.getItem('l`

Đo D7: App.retArm() = 'on' (nhóm bật) | 'off' (đối chứng cùng cỡ: lk.rb ∈ [50, 50+pct)) | '' → retTrack gửi 1 lần/máy 'seen' và 1 lần khi chuỗi chạm 7 (functions/api/hit.js RET_EV)

## §13 – `const EXT_NO = ['callja', 'japr', 'jakana', 'koday', 'kopr', 'callko']`

add-on không có web/packs/tl/ja|ko (pt có: build-extension.sh chép web/packs/tl/pt) (áp ở manifest() khi nạp js/bundles.js)  gói mà build-extension.sh loại khỏi add-on (CWS cấm mã tải từ xa; klocal đã chạy được qua khung lexkite.com/kl.html) → không nạp, khỏi 404 + nạp lại. Test: ext-bundles

## §14 – `App.cpackI18n = { criteria: { es: 'cpack/i18n/criteria-es.js', pt: 'cp`

bản dịch nhóm criteria/confidence nằm ở web/cpack (scripts/lib/i18n-pack.mjs CPACK_I18N); build-cpack chỉ băm đường dẫn viết đủ chữ

## §15 – `App.cpackI18n.qtips = { es: 'cpack/i18n/qtips-es.js', pt: 'cpack/i18n/`

mẹo làm bài thi (cpack/i18n/qtips-<lang>.js, tải cùng gói màn thi/nghe/đọc; dời khỏi web/js để nhường chỗ ngân sách người học)

## §16 – `App.cpackI18n.lcardui = { es: 'cpack/i18n/lcardui-es.js', pt: 'cpack/i`

mẹo làm bài thi (cpack/i18n/lcardui-<lang>.js, tải cùng gói màn thi/nghe/đọc; dời khỏi web/js để nhường chỗ ngân sách người học)

## §17 – `App.frX = { lv: { A1: 'cpack/fr/x-A1.js', A2: 'cpack/fr/x-A2.js', B1: `

luyện định dạng DELF/DALF W5 (cpack/es-app/exam-ui.js TX.fr): đề theo cấp (nguồn Tatoeba dựng trên CI, exam-es-build tl=fr) + nhãn theo ngôn ngữ người học, tải lười

## §18 – `App.ptX = { lv: { A1: 'packs/tl/pt/drill/x-A1.js', A2: 'packs/tl/pt/dr`

đề luyện định dạng Celpe-Bras pt-BR (portuguese-course.md W5/W7): gói ở web/packs/tl/pt/drill (ngoài cpack, ngân sách byte), exam-ui.js TX.pt

## §19 – `App.frPx = { en: 'cpack/fr/px-en.js', vi: 'cpack/fr/px-vi.js', es: 'cp`

gói phát âm tiếng Pháp W3 theo ngôn ngữ người học (cpack/es-app/pron-ui.js, bảng TLX): nhãn giao diện + giải thích 8 chủ đề

## §20 – `const UX1_ALL = ['u1home', 'u1rev', 'u1prac', 'u1lg', 'u1ex', 'u1me'],`

Màn Stitch (gói u1*) theo trang: ST2.<màn> được dò ở đúng trang đó; trang không có trong bảng (lesson, study, league, goal…) nạp đủ UX1_ALL như trước

## §21 – `let inflight = 0; // số gói đang tải – tải sẵn (prefetchAll) chờ về 0 `

i18nx: chuỗi giao diện của các trang tải lười (TOEFL, Giải đấu, Call Ama & Carlos, Chuyển dữ liệu, Cấu trúc câu) – ra khỏi en.js (khung app),

## §22 – `const UX1X = () => { if (n0x) return []; n0x = 1; const home = /^#?\/?`

gói ux1: Hôm nay mở đầu → chỉ CSS Lộ trình + Hôm nay (size-budget routeGz.ux1); trang đầu là tab khác / máy tính / người mới → nạp luôn CSS màn đó

## §23 – `{ const real = m => (...a) => App.need('ai').then(() => { if (window.A`

17/11 (mục 4 ngân sách khung, chừa chỗ ≥ 3 %): ai.js KHÔNG còn trong khung. window.AI là shim: hàm bất đồng bộ tải gói 'ai' rồi gọi bản thật (ai.js tự ghi đè window.AI);

## §24 – `{ const real = m => (...a) => App.need('ai').then(() => { if (window.A`

hàm đồng bộ trả giá trị an toàn khi chưa tải (chỉ gọi sau một lần gọi AI nên bản thật đã có). `window.AI &&` ở mọi nơi vẫn đúng như trước. Test: scripts/test/ai-shim.mjs

## §25 – `const later = cb => App.painted.then(() => setTimeout(() => idle(cb), `

Việc phụ tải mạng (nhắc học, mời cài, chọn khóa, kho từ của phiên ôn): chờ lần vẽ đầu + 2,5 s rồi mới rảnh-chạy → không giành băng thông với nội dung trang sâu (mobile-qa LCP #/review 6,8 → 4,9 s, 21/11)

## §26 – `App.prefetchAll = () => { if (!Store.isExtension && lean()) return; co`

Chỉ bắt đầu khi trang đã tải xong (load) và không còn gói nào đang tải; xếp hàng 3 file một lúc (200+ file cùng lúc làm 4G chậm nghẽn gói của trang kế tiếp – mobile-qa LCP)

## §27 – `let scope = { id: 0, ac: new AbortController() };`

Token điều hướng: mỗi lần route() tăng 1 NGAY khi vào hàm (trước mọi await). Mọi bước bất đồng bộ (nạp gói lười, fetch, vẽ muộn)

## §28 – `let scope = { id: 0, ac: new AbortController() };`

so token của mình với App.routeToken(); cũ hơn = đã có lượt điều hướng mới → bỏ, không vẽ đè trang mới / phiên học đang chạy.

## §29 – `let held = false;`

Trang đang có phiên làm dở (vd. 🧭 kiểm tra đầu vào đã bấm Bắt đầu) gọi App.holdRoute() → lần vẽ lại lúc khởi động xong (boot) không xóa tiến độ.

## §30 – `App.live = p => { const tok = routeSeq, pending = new Promise(() => {}`

Bọc một tác vụ bất đồng bộ của trang: kết quả về muộn (trang đã đổi) → bỏ. const tok = App.routeToken(); … if (App.routeStale(tok)) return;

## §31 – `App.guard = fn => function (...a) {`

App.guard(fn): bọc MỘT LẦN cho trang bất đồng bộ. Trong fn: const w = App.W (đọc ngay đầu hàm, trước await đầu tiên); await w(lời_hứa) → trang đã đổi thì lời hứa không bao giờ

## §32 – `const speakFlag = () => { try { const f = localStorage.getItem('lk.spe`

#/speak khi cờ tắt chuyển sang #/skills (màn v2 tràn khung): giữ v2pre ngay từ lúc chạm, không thì thanh trên hiện rồi ẩn (CLS 0,158 bản ar, quality-sweep #53). Cùng luật App.speakOn (speak/app.js) – chưa nạp gói nên không gọi được

## §33 – `const HB_ROUTES = new Set(['vocab', 'library', 'tests', 'topic', 'deck`

trang gắn thanh hub Stitch (ST2.hubbar/hubPage) lúc dựng xong: thanh trên cũ phải ẩn NGAY lúc chạm (class hbpre), không thì #view nhảy lên 56 px khi trang dựng (CLS 0,066 #/vocab #/tests #/library)

## §34 – `const late = PAINT_FIRST.has(name) ? b.filter(x => PAINT_LATE.has(x) &`

Vẽ trước, kho từ sau: Hôm nay/Ôn vẽ bằng dữ liệu cơ bản (data.js + thẻ của người học); gói 'words' (~311 KB nén) nạp sau lần vẽ đầu – LCP khách cũ 5,4 → docs/PERF-SCROLL.md › Tải trang

## §35 – `if (ux1) {`

🧭 cờ ux1: 5 tab + bản đồ – lõi nạp trước mọi trang (lần sau tức thì); màn Stitch chỉ nạp cùng trang cần nó, phần còn lại sau lần vẽ đầu

## §36 – `document.body.classList.toggle('focus', !reviewHub && (name === 'revie`

#/practice/<tl>d (lộ trình ngày) + hub Target.hub = trang có khung app, không phải màn học (exit-guard.js cùng luật). Màn học mở thẳng: gỡ lớp ẩn khung (data-lkf) khi đã đặt focus

## §37 – `const preNow = ux1 && (reviewHub || V2_ROUTES.has(name) || (name === '`

v2pre = #view không đệm (màn Stitch tràn khung). Đang hiện màn v2 mà đi sang trang thường: GIỮ v2pre tới khi nội dung mới thay vào, không thì màn cũ dịch ~26 px lúc đệm quay lại (CLS sweep #/speak)

## §38 – `view.style.animation = 'none';`

khởi động lại hiệu ứng mờ-trồi KHÔNG ép layout đồng bộ (void offsetWidth = tính lại bố cục cả trang cũ ở mỗi lần đổi route): bỏ animation, vẽ, trả animation ở khung kế

## §39 – `let titleBase = '', routedOnce = false;`

Đổi trang (SPA) cho trình đọc màn hình: tiêu đề tab theo h1 của trang + đưa focus về vùng nội dung khi bấm từ thanh điều hướng

## §40 – `let titleBase = '', routedOnce = false;`

(không cướp focus của hộp thoại/ô nhập; lần mở đầu tiên giữ nguyên). Kiểu Babbel/Duolingo web: Tab tiếp theo vào thẳng nội dung trang.

## §41 – `const focusView = () => { const a = document.activeElement, modalOpen `

focus() buộc tính style+bố cục NGAY trong tác vụ vẽ trang (hồ sơ CPU quality-sweep #53: focus 77–82 ms, RunTask 102–108 ms) → dời sang khung hình kế: trình duyệt tính bố cục một lần trong bước vẽ, tác vụ JS ngắn lại

## §42 – `const rtlArrows = root => {`

RTL (ar): mũi tên chỉ hướng ở ĐẦU/CUỐI nút & liên kết ("Bắt đầu →", "← Quay lại") lật theo hướng đọc; mũi tên giữa câu (en → vi) giữ nguyên

## §43 – `const ROUTE_ALIAS = { wellcom: 'welcome', welcom: 'welcome', wellcome:`

Bí danh/gõ nhầm hay gặp → chuyển thẳng (không hiện trang lỗi). Tên khác lạ → trang "Không tìm thấy" kèm gợi ý gần đúng nhất.

## §44 – `function errState(reload, dead) {`

Trang không tải được (mất mạng / gói lỗi / hàm vẽ lỗi): thông báo thân thiện + nút chính "Thử lại" + lối về Hôm nay, thay cho màn trống hoặc khung chờ treo

## §45 – `function errState(reload, dead) {`

reload: Thử lại = tải lại trang (file gói thiếu không tải lại được bằng route; bộ định tuyến chưa chạy) · dead: app chưa khởi động xong → không có lối về

## §46 – `const ux1Cfg = () => { try { return JSON.parse(localStorage.getItem('l`

🧩 Bài học trộn (cờ lesson_mix: config công khai true/false; thử: localStorage lk.lesson=1; demo #/lesson?demo=1 luôn mở – docs/LESSON-ENGINE.md)

## §47 – `const ux1Cfg = () => { try { return JSON.parse(localStorage.getItem('l`

🧭 UX1 "Một app duy nhất" (cờ ux1, mặc định TẮT – docs/LEARNING-PATH.md): 5 tab, trang chủ = bản đồ, Luyện gom mọi tính năng. Thử: localStorage lk.ux1=1 · xem trước 1 phiên: #/home?ux1=1

## §48 – `const ux1Cfg = () => { try { return JSON.parse(localStorage.getItem('l`

Bật dần (như ret, docs/LEARNING-PATH.md §Phát hành): ux1 "0" tắt / "1" bật hết / nhóm lk.ub < ux1_pct; chốt 1 lần/lượt tải

## §49 – `const ux1Cfg = () => { try { return JSON.parse(localStorage.getItem('l`

Đo D1/D7: App.ux1Arm() 'on' | 'off' (đối chứng cùng cỡ: lk.ub ∈ [50, 50+pct)) | '' → ux1Track gửi 1 lần/máy seen, d1 (chuỗi ≥ 2), d7 (chuỗi ≥ 7) → ext_events 'ux1:ux1_<arm>_<ev>' (functions/api/hit.js UX1_EV)

## §50 – `const UX1_SHIPPED = true, ux1Never = () => { try { return localStorage`

Máy CHƯA từng tải config (lần mở đầu, lk.cfg trống) → theo trạng thái phát hành UX1_SHIPPED (ux1 đang bật 100 %): trước đây = tắt → phiên đầu của mọi máy mới (và mọi E2E/Simulator) là v1 + thanh trên cũ, lần sau mới v2 (chủ 21/11 "mỗi màn một kiểu").

## §51 – `const vimgOn = () => { try { const f = localStorage.getItem('lk.vimg')`

🖼️ Ảnh minh họa theo nghĩa (cờ vocab_img: true/false ghi đè, chưa đặt = TỰ ĐỘNG bật khi chỉ mục có ≥ 150 ảnh đã chấm; thử: localStorage lk.vimg=1 – docs/LEXICON.md § Ảnh minh họa). Tắt → không tải gì, không hộp.

## §52 – `const vimgOn = () => { try { const f = localStorage.getItem('lk.vimg')`

Bật → tải trước module + chỉ mục lúc mở app; App.vimg() đồng bộ chỉ trả hộp cố định khi chỉ mục đã về và nghĩa có ảnh (CLS 0).

## §53 – `const vimgOn = () => { try { const f = localStorage.getItem('lk.vimg')`

bật dần: nhóm lk.vb < vocab_img_pct (mặc định 10 %) – module tự quyết lần đầu (tạo lk.vb)   // chưa đặt = tự động: module + chỉ mục nhỏ tự quyết (on ≥ 150 ảnh)

## §54 – `/^#?\/?(welcome|home)?\/?(\?|$)/.test(location.hash) ? later(() => App`

Màn đầu (chào/trang chủ, lần tải lạnh): hoãn nạp module+chỉ mục ảnh tới SAU lần vẽ đầu + 2,5 s rảnh (later; idle thôi vẫn rơi vào cửa sổ TBT của Lighthouse ~98 ms) – chạy lúc khởi động nó chặn luồng chính ~100 ms (TBT mobile). Màn khác (học/ôn/tra từ): nạp ngay như cũ để thẻ đầu đã có ảnh.

## §55 – `App.imgKey = c => (c.tl ? String(c.img || '').split('#') : [c.word, c.`

thẻ ngôn ngữ đích khác: chỉ ảnh có khóa tiếng Anh từ#loại khớp ĐÚNG nghĩa (trường img, content/target/<tl>/) – không có → không ảnh

## §56 – `const notesMem = new Map(), notesP = {};`

Khối "Hiểu sâu": HTML đã dựng nhớ theo từ → lần vẽ lại (từ điển: bản nhanh → bản đủ) vẽ luôn trong cùng lần, không chèn muộn đẩy nội dung bên dưới (CLS 0,66 #/dict @360)

## §57 – `(function contentTranslate() {`

Dịch theo lô (Google Translate miễn phí), lưu bộ nhớ đệm trên máy → lần sau hiện ngay. Không dịch nghĩa từ (.vi) và dữ liệu người học nhập.

## §58 – `const SKIP = '.vi, .svi, .ctxvi, .gap-vi, [data-keep-vi], input, texta`

Không dịch vùng học & làm bài (phương án trắc nghiệm, thẻ, câu hỏi) – tránh lộ đáp án; tên ngôn ngữ giữ nguyên tiếng gốc (translate="no")

## §59 – `let pre = null; const preP = fetch((/(^|\.)lexkite\.(com|pages\.dev)$/`

Bản dịch SẴN do CI tạo (scripts/gen-content-i18n.mjs, CDN) → hiện ngay đúng ngôn ngữ; chỉ câu chưa có mới dịch máy lúc chạy

## §60 – `unwait(view);`

Ghi chú học từ (soạn tiếng Việt): chỉ hiện khi đã dịch hết sang ngôn ngữ người học – không lộ tiếng Việt khi dịch chậm/lỗi

## §61 – `new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(`

Gom thay đổi DOM ≤ 120 ms rồi dịch – hẹn giờ KHÔNG dời lại theo mỗi thay đổi: trang vẽ dần/đổi liên tục (khối điền muộn, hoạt ảnh)

## §62 – `const idlep = () => App.need('idlep');`

---------- Tìm kiếm toàn cục + gợi ý: mã ở js/idle-page.js (gói lười 'idlep', nạp lúc rảnh hoặc ngay khi chạm ô #gq) ----------

## §63 – `function ringsData() {`

================= HÔM NAY: 4 khối – chào + mục tiêu · kế hoạch hôm nay (1 nút chính) · từ của ngày · quảng cáo =================

## §64 – `el.innerHTML = '<div class="row between nowrap"><div class="grow"><div`

Kiểu Duolingo/Busuu: 1 thẻ "Học tiếp" duy nhất nổi bật – 1 nút chính; danh sách việc + bài đang học dở gọn bên dưới (không cạnh tranh nút chính)

## §65 – `App.legalUrl = name => (/(^|\.)lexkite\.(com|pages\.dev)$/.test(locati`

================= THƯ VIỆN + CHỦ ĐỀ: trang #/library, #/topic ở js/library-page.js (gói lười 'libp', tách khỏi khung app) =================

## §66 – `App.legalUrl = name => (/(^|\.)lexkite\.(com|pages\.dev)$/.test(locati`

================= TỪ ĐIỂN: trang #/dict ở js/dict-page.js (gói lười 'dictp', tách khỏi khung app 01/11) =================

## §67 – `App.legalUrl = name => (/(^|\.)lexkite\.(com|pages\.dev)$/.test(locati`

Trang pháp lý đúng ngôn ngữ giao diện (web/<lang>/privacy.html sinh bởi scripts/build-legal.mjs); trong add-on/app trỏ về lexkite.com

## §68 – `const noTs = !!(window.VBNative && VBNative.is);`

app gốc (capacitor://localhost): Turnstile báo lỗi 400020 & hiện khung lỗi → bỏ widget; gửi bằng vé người thật (js/human.js)

## §69 – `let extP = null;`

Lời mời cài add-on (chỉ Chromium máy tính, chưa cài – web/js/ext-cta.js quyết định), nạp lười; URL cửa hàng: js/ext-config.js

## §70 – `let gaP = null;`

Nút "Tải app" (menu bên + trang Tôi + nút cài trên Android): js/get-app.js chọn CWS / Google Play / hướng dẫn cài theo nền tảng, nạp lười sau add-on

## §71 – `App.adminUrl = (tab = '') => (/^https?:/.test(location.protocol) ? '/a`

================= TIẾN ĐỘ: trang #/stats ở js/stats-page.js (gói lười 'statsp', tách khỏi khung app 06/11) =================

## §72 – `App.adminUrl = (tab = '') => (/^https?:/.test(location.protocol) ? '/a`

Quyền quản trị: máy chủ xác nhận email nằm trong ADMIN_EMAILS (/api/admin ping) – đệm theo phiên, người khác không bao giờ thấy mục quản trị

## §73 – `App.langPicker = () => I18N.SUPPORTED.length <= 3`

================= CHÀO MỪNG & THIẾT LẬP BAN ĐẦU: route #/welcome, setup, finishOnboarding ở js/welcome-page.js (gói lười 'welcp') =================

## §74 – `App.setupTo = ''; // finishOnboarding (welcome-page.js) đang lùi về đầ`

Người có dữ liệu không thấy lại màn chào; replace để Back không kẹt vòng lặp. #/welcome/login: đã đăng nhập → #/me (lk.acct = gợi ý lúc Firebase chưa trả lời), chưa thì ở lại trang giới thiệu để đăng nhập gộp dữ liệu

## §75 – `const isStandalone = () => matchMedia('(display-mode: standalone)').ma`

---------- Cài app (PWA) & trạng thái mạng: nút/gợi ý cài ở js/idle-page.js (gói 'idlep'); ở đây chỉ giữ phần phải đồng bộ ----------

## §76 – `const showInstallBtn = () => { if (App.installEvt || isIOS() || window`

Stub không đệ quy: nút cài chỉ có việc khi có sự kiện cài / iOS / có LKGetApp (bản Play) → mới nạp gói; không thì như cũ: không làm gì

## §77 – `const edgeFade = () => $$('#view .tabs, #view .steps, #view .set-nav')`

Thanh cuộn ngang còn mục bị khuất → mờ mép tương ứng (.fade-start/.fade-end); theo dõi #view vì nội dung vẽ lười/đổi theo bước

## §78 – `const bootDog = setTimeout(() => { if (state.game && routeSeq) return;`

🐕 Canh khởi động (thấy trên live 4/11: indexedDB.open treo → App.ready không xong, #view trắng vĩnh viễn): 8 s chưa vẽ → thẻ lỗi, Thử lại = tải lại trang. KHÔNG đọc dữ liệu giả (sẽ ghi đè dữ liệu thật).

## §79 – `const bootDog = setTimeout(() => { if (state.game && routeSeq) return;`

Dữ liệu treo thì khung chào #lkHero cũng là trang chết (bấm không đi đâu) → thay luôn; dữ liệu đã về mà còn chờ bản dịch thì giữ khung chào.

## §80 – `if (Store.sandbox) setTimeout(() => toast('🧪 Sandbox'), 800);`

ngắn: thông báo dài (~14 000 px²) lớn hơn đoạn mô tả đầu trang từ điển nên chiếm LCP đo ở CI (?sandbox=1) = 7,5 s dù người dùng thật không bao giờ thấy nó; bản ngắn nhỏ hơn mọi khối nội dung → LCP = nội dung thật

## §81 – `if (!Store.isExtension && !(window.VBNative && VBNative.is) && 'servic`

app ở /app/ (trang / là trang giới thiệu tĩnh) – sw.js gốc tự chuyển bản cài cũ (phạm vi /) sang chế độ chuyển tiếp, xem web/sw.js. Đăng ký lúc này = sau lần vẽ đầu (JS khung nạp sau khung hình đầu – scripts/app-loader.mjs) nên không làm chậm màn đầu

## §82 – `later(() => manifest().then(() => Promise.all(BUNDLES.voice.map(f => f`

giọng Kokoro cho phát âm từ ở mọi trang: SAU lần vẽ đầu (+2,5 s, rảnh) – trước đây hẹn 4 s từ lúc mở app nên trang sâu (#/path, #/dict) còn đang vẽ thì tải + chạy audio-index (~100 ms chặn luồng, LCP 8,3 s > 7,5 s, 22/11)

## §83 – `if (window.visualViewport) { const vv = window.visualViewport, root = `

Bàn phím ảo "resizes-visual" (iOS WKWebView, Chrome Android): --kb = cao bàn phím → html thêm đệm đáy (style.css), ô #ans không bị che

## §84 – `if (!Store.sandbox) try { fresh ? localStorage.removeItem('lk.onb') : `

sandbox: dữ liệu thử tách riêng → không ghi gợi ý (lk.onb sai làm trang giới thiệu chuyển vào app, bỏ khung chào → nhảy bố cục CLS 0,7 trên máy tính) // khung dựng sẵn trong index.html chỉ hiện cho người mới

## §85 – `(() => {`

Thống kê ẩn danh + báo lỗi tự động (functions/api/hit.js) và thông báo đầu trang do quản trị đặt (functions/api/config.js).
Không cookie, không lưu IP: vid là mã ngẫu nhiên trên máy; 1 bản ghi mỗi phiên. Tắt khi ?sandbox / ?demo / trình duyệt tự động.

## §86 – `if (plat === 'ext' && window.chrome && chrome.storage) try { chrome.st`

Add-on: dùng chung mã khách với service worker (chrome.storage 'lk.vid') để thống kê add-on & phễu khớp nhau (áp dụng từ phiên sau)

## §87 – `let rate = 1; try { rate = Math.min(1, Math.max(0.01, +localStorage.ge`

Quy mô lớn: chỉ một tỉ lệ người dùng gửi thống kê phiên (hit_rate do quản trị đặt, ổn định theo vid) – giữ D1/Functions trong gói miễn phí

## §88 – `let noTrack = false; try { noTrack = localStorage.getItem('lk.noTrack'`

lk.noTrack = máy của quản trị (admin.js tự đặt khi mở trang Quản trị) → không gửi phiên (vẫn báo lỗi JS & nhận thông báo)

## §89 – `let inp, cls; const wv = () => setTimeout(() => { const s = document.c`

INP + CLS thật: web-vitals (Apache-2.0) tự host, chỉ máy trong mẫu nạp sau khi trang tải xong; số đi chung beacon phiên (0 request, 0 lượt ghi D1 thêm)

## §90 – `const Q = 'lk.hitq', qGet = () => { try { return JSON.parse(localStora`

Gửi bù: /api chết (01/11 hạn mức Workers cạn → 7,9 giờ không ghi được phiên nào) → web cùng nguồn đọc được mã lỗi: 429/5xx/mất mạng

## §91 – `const Q = 'lk.hitq', qGet = () => { try { return JSON.parse(localStora`

→ giữ phiên (theo sid, cộng dồn pv) trong lk.hitq; lần gửi thành công sau đó gửi lại với late:1 + t0 (máy chủ ghi vào ngày gốc, ≤ 36 giờ).

## §92 – `const park = d => { const q = qGet(), o = !d.late && q[d.sid], p = { .`

hb không xóa pv trong bộ nhớ (lần gửi sau mang lại) → không cộng; bản gửi bù hỏng lần nữa → thay, không cộng lại chính nó

## §93 – `const ref = (() => { try { const r = document.referrer, u = r && new U`

Nguồn thật (referrer của /app/ là chính mình): nguồn ngoài trực tiếp → lk.src ≤ 30 phút (site-layout SRC_JS) → site:<đường dẫn> (_cpm.js normRef)

## §94 – `let act = Date.now(); for (const e of ['pointerdown', 'keydown', 'whee`

"Đang online": 15 giây rồi nhịp 3 phút khi tab hiển thị VÀ có thao tác 3 phút qua (tab để đó → không gửi; dur vẫn đủ lúc rời – docs/FREE-AT-SCALE.md §4)

## §95 – `let ver = ''; const verOf = () => { const u = [...document.scripts].ma`

Bỏ nhiễu ngoài tầm sửa: add-on trình duyệt (chrome-extension://…), lỗi nội bộ Firebase Auth (popup 'Pending promise', IndexedDB getAll của bộ lưu phiên trên Safari)

## §96 – `let ver = ''; const verOf = () => { const u = [...document.scripts].ma`

ver = nền tảng + mã băm bản dựng của app.js (/h/js/app.<băm>.js – build-hash.mjs; app gốc/add-on không băm → 'src'): bảng errors tách được lỗi của BẢN CŨ còn chạy

## §97 – `let ver = ''; const verOf = () => { const u = [...document.scripts].ma`

(bộ nhớ đệm, app di động chưa cập nhật) với bản đang live – 04/12: lỗi #/review sau bản sửa #2882 đều từ mã cũ nhưng cột ver trống nên không chứng minh được
