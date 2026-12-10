# Hàng giao việc: brief tự đủ cho mục ROADMAP chưa giao (07/12/2026)

> TL;DR: 31 brief xếp theo tác động tới người học (vòng đầu 5 phút → giữ chân D1/D7 → phần còn lại), mỗi vùng tệp một người viết. Giao được NGAY, song song: **U3, D4, D2, BE1, Q1-pt**. Mỗi brief đủ để mở một phiên con: model, tệp được đụng/cấm, cổng, xong khi. Nguồn chi tiết: [beat-duolingo](beat-duolingo-plan.md), [b3](b3-split-plan.md), [target-quality](../research/target-quality-0612.md), [session-5min](../specs/session-5min.md), [byte-relief](byte-relief.md).

## 0. Luật chung (dán vào đầu mọi brief)

1. Một brief = một PR; không chạm tệp ngoài "Được đụng". Thấy lỗi ngoài phạm vi → ghi follow-up, không sửa.
2. **Byte**: `totalJs` sát trần. Mã/dữ liệu mới đặt ở `web/cpack/**` (gói lười trong `bundles.js`) trừ khi brief ghi khác; không tăng `shellGz`; không nới ngưỡng nào trong `budget.json`. Chỉ mở PR JS sau khi BY1 (#3499) merge.
3. Tính năng mới sau cờ có nhóm đối chứng (`App.<cờ>Arm`, thêm 1 dòng vào `d0.js flags`) + công tắc tắt; chữ mới qua `t()` đủ 15 ngôn ngữ.
4. Đổi giao diện: ảnh trước/sau sáng + tối ở 390 và 1280 px trong PR; chỉ dùng token Lexkite Kit; màn có ref Stitch phải qua cổng `diff:<màn>`.
5. Mã nạp lười: sau `App.need` phải kiểm `App.routeStale(tok)` và xử lý trường hợp module không nạp được (không màn trắng, không đệ quy).
6. Tên cổng: phần lớn là test trong `scripts/test/suite.txt`; một số là workflow (so ảnh Stitch, hiệu năng bài học/cuộn, journey WebKit) hoặc lấy từ kế hoạch nguồn và chưa đối chiếu. Phiên con `grep` tên thật trước khi làm; cổng nào không tìm thấy thì báo lại, không tự bỏ.
7. Xong = merged + live + cổng nêu trong brief xanh; báo một dòng kèm số PR.

## 1. Thứ tự giao theo vùng

| Vùng (một người viết) | Hàng đợi |
|---|---|
| KHUNG (`app.js`, `bundles.js`, `sw.js`, `ux1*.js`, `style.css`) | BY1 → #3430 → **U3** → BA0 → BA1…BA6 → D12 → D13 |
| BÀI HỌC (`study.js`, `lesson/**`, `wordcard.js`) | #3437 → #3458 → **D6** → D7 |
| GIỮ CHÂN (`retention.js`, `remind.js`, `streak-ui.js`, `game.js`) | **D2** → D3 → D10 |
| ÔN + LỖI (`study-games.js`, `reflex.js`, `rtype.js`, `plan.js` sổ lỗi) | **D4** → D5 → D8 (cùng `plan.js`) |
| XÃ HỘI (`league.js`, `friends.js`) | D9 (sau khi D0 #3478 có số 14 ngày) |
| I18N (`i18n/en/*`, `build-i18n.sh`) | **BE1** → BE2 → BE3 → BE4 → BE5 |
| ĐÍCH (`content/target/<tl>/**`) | #3479 → **Q1-pt** → Q1-ko → Q1-es → Q1-fr → Q1-ja; Q3, Q4, Q5 mỗi ngôn ngữ sau Q1 của nó; Q7 cuối |
| ĐỒNG BỘ (`sync.js`) | #3469 → sửa `mergeGame` → #3450 → BS1 → BS2 |

## 2. Nhóm 1 – vòng đầu 5 phút

**U3 · Một thanh trên** (Sonnet) — giao ngay sau khi #3430 merge hoặc báo #3430 rebase.
Mục tiêu: mọi route dùng một thanh trên ≤ 56 px kiểu chip; dải "Day 1 · 1/6" nhập vào thanh. Được đụng: `web/js/app.js` chỉ hàm chrome/`updateChrome`, `web/js/st/common.js`, `web/js/ux1*.js`, `web/css/style.css`, `web/css/st-*.css`. Cấm: `routes.welcome`, nội dung từng màn, danh sách SHELL của `sw.js`, `budget.json`. Cổng: `frame-consistency`, `stitch-diff`, `shell-responsive`, `topbar-lang`, `exit-guard`, `size-budget` (gọt CSS chết để bù byte; chú thích dài chuyển sang `docs/CSS-NOTES.md`, không cắt giữa câu). Xong khi: ui-audit không còn 2 kiểu thanh, cao ≤ 56 px ở 375 px. Ảnh: home, deck, skills, tests, me, lesson.

**D6 · Thẻ từ âm–hình–câu** (Sonnet) — sau #3458 và ST1 (ref `word-intro`).
Mục tiêu: từ mới luôn có ảnh đúng nghĩa, âm tự phát một lần, IPA, nghĩa tiếng người học, một câu ví dụ có âm; bước cuối người học ghép một câu của mình, lưu vào thẻ. Được đụng: `web/js/wordcard.js`, `web/js/lesson/ui.js` chỉ bước intro, `web/js/vocab-img.js`. Cấm: ảnh sai nghĩa (thiếu ảnh → biểu tượng lớp từ, ẩn khối), chữ trong ảnh, tự phát âm khi người học tắt tiếng. Cổng: `lesson-content`, `audio-coverage`, `vimg` đúng `word#pos`, `diff:word-intro`. Xong khi: cờ bật 50/50, bảng D0 có dòng cờ; tỉ lệ đúng lần ôn đầu sau 1 ngày đo được. Ảnh: thẻ có ảnh, thẻ thiếu ảnh.

**D7 · Nói và viết có phản hồi trong phiên** (Sonnet; spec ngắn đã ở session-5min) — sau D6.
Mục tiêu: bước nói: nghe mẫu → nói → từ đúng/sai theo từ + nghe lại mình ↔ mẫu; bước viết: gõ một câu → câu đã sửa + "vì sao" một dòng. Bỏ qua được, không trừ điểm; micro bị từ chối → đổi sang xếp câu. Được đụng: `web/js/speech-session.js`, `web/js/speak/**`, `web/js/fixer.js`, `web/js/ai-local.js` (chỉ gọi), `web/js/lesson/ui.js` (hai bước mới). Cấm: gửi âm thanh lên máy chủ; tải mô hình trong phiên đầu. Cổng: `speech-session`, `mic-denied`, `ai-canary`, journey WebKit. Xong khi: % phiên có ≥ 1 lượt nói hiện trong bảng D0.

## 3. Nhóm 2 – giữ chân D1/D7

**D2 · Kết phiên có lý do quay lại** (Sonnet) — giao ngay.
Mục tiêu: màn kết liệt kê 3 việc đã xong, rồi "Ngày mai": tên tình huống + 3 từ sẽ gặp; xin quyền nhắc đúng lúc này (một lần; từ chối → 7 ngày sau mới hỏi lại). Được đụng: `web/js/st/v2/lesson-complete.js`, `web/js/retention.js` chỉ khối tóm tắt ngày, `web/js/remind.js` chỉ điểm xin quyền. Cấm: nhắc > 1/ngày, chữ gây tội lỗi, đổi lịch nhắc của người đã bật, đụng `study.js`. Cổng: `reminders`, `notify-ux`, `lesson-complete`. Xong khi: cờ 50/50 có đối chứng; tỉ lệ đồng ý nhắc và D1 theo cờ hiện trong digest. Đích: đồng ý ≥ 40 %, D1 +5 điểm. Ảnh: màn kết, hộp xin quyền. Ghi chú: màn `session-end` mới (ST4) dựng sau, trong PR 2 của phiên ngày.

**D4 · Ôn bằng trò chơi** (Sonnet) — giao ngay.
Mục tiêu: reflex, rtype, ghép cặp, ô chữ lấy đúng thẻ đến hạn và trả kết quả về FSRS; Hôm nay có lối "Ôn 3 phút bằng trò chơi" khi còn ≥ 6 thẻ đến hạn; một ván = một nhiệm vụ ngày. Được đụng: `web/js/study-games.js`, `reflex.js`, `rtype.js`, `web/js/lesson/engine.js` chỉ hàm ghi kết quả, `web/js/st/v2/today*.js` (một thẻ). Cấm: chấm "Good" cho câu trả lời < 400 ms hoặc sau gợi ý (→ "Hard"); thêm trò mới; đổi công thức SRS. Cổng: `logic-invariants`, `srs-property`, `lesson-perf`. Xong khi: cờ 50/50; phút/ngày và % người ôn ≥ 1 thẻ/ngày theo cờ trong digest. Ảnh: thẻ trên Hôm nay, một ván.

**D3 · Chuỗi thân thiện** (Sonnet) — sau D2.
Mục tiêu: (a) bật lớp `ret` 100 % sau 14 ngày đo; (b) mục tiêu tuần 5/7: đủ 5 ngày thì chuỗi tuần tăng, nghỉ 2 ngày không mất; (c) mất chuỗi: màn chào lại không hiện số đã mất, khôi phục bằng 2 phiên trong 48 giờ. Được đụng: `web/js/retention.js`, `web/js/streak-ui.js`, `web/js/game.js` phần chuỗi, `functions/api/_streak.js`. Cấm: bán/đổi quảng cáo lấy chuỗi; đổi `Core.Streak.active`; popup ngoài ref `streak-modals`. Cổng: `streak-tz`, `streak-ui`, `logic-invariants`, `sync-algebra` cho trường mới. Xong khi: "chuỗi hiện tại > 0" và D7 theo cờ có trong digest. Đích: 8,6 → 25 %; D7 16 → 22 %.

**D5 · Lỗi sai quay lại đúng lúc** (Sonnet) — sau D4.
Mục tiêu: câu sai vào sổ lỗi kèm loại lỗi; phiên kế có ≤ 2 biến thể với "vì sao" một dòng bằng tiếng người học; đúng 2 lần cách ≥ 1 ngày thì đóng. Được đụng: `web/js/plan.js` chỉ sổ lỗi, `mistake-variant.js`, `mistake-page.js`, `explain-card.js`, `web/js/explain/**`. Cấm: gọi `/api/ai` khi AI trên máy có sẵn; > 2 lỗi cũ mỗi phiên. Cổng: `mistakes`, `why-l1` (độ phủ chỉ tăng). Xong khi: tỉ lệ lỗi đóng trong 7 ngày đo được.

**D10 · Nhân vật có trí nhớ** (Sonnet nội dung, Haiku dịch) — sau D3.
Mục tiêu: Ama/Carlos nói một câu ngắn theo ngữ cảnh thật (quay lại sau 3 ngày, sai cùng lỗi lần hai, đạt mốc), tối đa 1 câu/màn; 60 câu gốc × 15 ngôn ngữ, âm Kokoro đúng giọng. Được đụng: `web/js/teacher-mood.js`, `teacher-bubble.js`, `web/cpack/teach/lines/**` (mới). Cấm: câu trách móc; che nội dung bài; tự phát âm khi tắt tiếng. Cổng: `teacher-pose-map`, `audio-coverage`, i18n, `lesson-perf`. Xong khi: 60 × 15 câu qua cổng âm D11a, phút/ngày theo cờ đo được.

**D8 · Lộ trình theo mục tiêu và đề thi** (Sonnet) — sau D5 (cùng `plan.js`) và ST3.
Mục tiêu: chọn đích + ngày thi → Hôm nay hiện "còn N tuần, tuần này 3 việc"; mỗi 2 tuần một bài kiểm 10 phút đúng dạng đề, kết quả đổi 3 việc tuần sau. Được đụng: `web/js/goal.js`, `web/js/plan.js` chỉ kế hoạch tuần, `web/js/cambridge.js`, `web/js/tests-hub.js`, màn kết quả của `mock.js` + `placement.js`. Cấm: hứa điểm thi; khoá bài theo lịch; dùng logo tổ chức thi. Cổng: `exam-format-check`, `cambridge`, `plan`. Xong khi: % người có đích đặt ngày đo được. Đích D30 4 → 10 %.

**D9 · Bạn bè nhẹ** (Sonnet) — chỉ sau khi D0 có 14 ngày số.
Mục tiêu: kết bạn bằng link mời có sẵn; thấy "bạn đã học hôm nay"; chuỗi đôi; giải đấu chỉ hiện khi nhóm ≥ 30 người thật, ngược lại là "kỷ lục tuần của bạn". Được đụng: `functions/api/league.js`, `challenge.js`, một bảng D1 `friend_edge`, `web/js/league.js`, tệp mới `web/cpack/friends/friends.js`. Cấm: chat, người chơi giả, thông báo ngoài 1 nhắc/ngày, vượt `_d1guard`; ghi D1 mỗi phiên (chỉ ghi khi trạng thái đổi). Cổng: `league`, `d1-cap`, `d1-scan`, `sync-cross-client`. Xong khi: % người có ≥ 1 bạn đo được; ước lượng dòng ghi D1/ngày ghi trong `infra/resources.json`.

## 4. Nhóm 3 – nhẹ, mượt, ngoại tuyến

**BE1–BE5 · en.js ≤ 85 KB** (Sonnet; mỗi mục một PR, tuần tự) — BE1 giao ngay, không chạm KHUNG.
BE1: chạy `shell-size.mjs --keys`, chuyển khoá "chỉ module lười dùng" sang `lazyui` bằng `--move`; thêm cổng vào `scripts/test/i18n-missing.mjs`: chuỗi `t('…')` trong script của khung phải ở nhóm khung. BE2: nhóm `writecheck` (13 KB) nạp cùng module soát lỗi viết, add-on vẫn đóng gói. BE3: nhóm `ext` (6 KB) chỉ vào bản add-on nếu web không dùng. BE4: tách `topics-core` ở lại, phần còn lại nạp cùng Thư viện (−10…14 KB; rủi ro: tên chủ đề hiện ở nhiều nơi → e2e Hôm nay + lộ trình ở 3 ngôn ngữ). BE5: nhóm `writing` (5 KB) nạp cùng gói viết. Được đụng: `web/js/i18n/en/*`, `scripts/build-i18n.sh`, `web/js/bundles.js` (một dòng), `scripts/test/i18n-missing.mjs`. Cấm: đổi chuỗi; `app.js`. Cổng: `i18n-missing`, `js-budget`, `shell-lazy`, `size-budget`, journey 3 ngôn ngữ không thấy khoá thô. Mỗi PR hạ `shellGz` = đo mới + 1 %. Xong khi `en.js` ≤ 85 KB.

**BA0 · Test đọc app.js qua một hàm** (Haiku) — sau U3.
Không đổi runtime. `scripts/test/lib/app-src.mjs appSrc()` trả mã ghép của `app.js` + tệp tách (danh sách `app-parts.json`); đổi mọi test đang `readFileSync('web/js/app.js')`; thêm `scripts/dev/moved-lines.mjs`. Được đụng: `scripts/test/**`, `scripts/dev/**`. Cấm: `web/**`. Xong khi: `grep "readFileSync('web/js/app.js'" scripts/test` = 0, bộ test xanh.

**BA1–BA6 · app.js ≤ 140 KB** (Sonnet; một mục một PR, PR sau chỉ mở khi PR trước live) — sau BA0.
BA1 sổ từ `#/deck` → `js/deck-page.js` (−12 KB). BA2 thư viện `#/library`, `#/topic` → `js/library-page.js` (−11 KB; nhánh `topicx`). BA3 chào mừng & thiết lập → `js/welcome-page.js` (−8 KB; bắt buộc e2e onboarding). BA4 cài PWA + trạng thái mạng + tìm kiếm toàn cục → nạp lúc rảnh (−7 KB). BA5 `nativeFill`/`nativeGloss` → gói nạp cùng `study` (−10 KB; stub an toàn khi chưa nạp). BA6 bảng `ROUTE_*`, `BCSS`, alias → `bundles.js` (−8…12 KB; thứ tự nạp lúc khởi động). Luật: chuyển nguyên văn (`moved-lines` ≥ 97 %), stub không đệ quy + `routeStale`, tệp mới vào precache hoặc gói SW đã lưu, hạ `shellGz` cùng PR, không đổi hành vi nhìn thấy (`stitch-diff`, `visual-qa` không đổi). Cấm: sửa logic, đổi tên, gộp hai mục. Xong khi `app.js` ≤ 140 KB và 7 ngày không sự cố route trắng.
**Kết quả BA (8/12/2026):** BA1–BA4 đã live (app.js 193,6 → 158,5 KB raw; 64,6 → 54,2 KB gz). **BA5 không làm**: chỉ `nativeFill` chuyển được an toàn (−0,5 KB raw/−155 B gz); `glossEntry`/`nativeGloss`/`meanOf`/`App.packs` được danh sách, `lex.js`, `lesson/ui.js` gọi đồng bộ, chuyển đi thì nghĩa tiếng mẹ đẻ mất khỏi danh sách ở 13 ngôn ngữ → ở lại app.js (commit tham khảo `1cdfab44e0`, nhánh local). **BA6 không đẩy**: bảng ROUTE_*/BCSS chỉ ~6,4 KB raw, −1,7 KB gz khung (<3 KB), lại buộc route() chờ bundles.js (offline cache lạnh → errState cho route không cần gói) → dừng chuỗi BA; muốn xuống ≤140 KB cần tách khối khác (xem b3-split-plan).

**BA7–BA10 · app.js 158,4 → ≤ 140 KB** (Sonnet; một mục một PR, sau U3; đo 10/12 trên main 895b768, thước acorn theo câu lệnh cấp đầu). Giữ lại vì cần khi mở app (không thêm await): `route` 10,0 · `routes.home` + `modeTiles` + `ringsHtml` ~14 (route mặc định, PAINT_FIRST) · `contentTranslate` 6,7 (người học ≠ vi cần ngay, chậm = lộ tiếng Việt) · `App.ready`/`boot` 5,7 · `ROUTE_BUNDLE`/`BCSS` 4,8 (lý do BA6) · `nativeFill`/gloss (lý do BA5) · `reward` 2,1 (gọi mỗi câu trả lời).
| Mục | Việc | Giảm app.js | Rủi ro |
|---|---|---|---|
| BA7 | 97 chú thích > 120 ký tự → `docs/APP-NOTES.md` (khuôn CSS-NOTES; cổng `css-notes.mjs` chặn chú thích dài mới). Mã sau terser giống hệt từng byte | −10,6 KB (khung −4,5 KB gz) | không (đã sẵn, commit local) |
| BA8 | `routes.contact` → `js/contact-page.js`, gói lười `contp` (khuôn `deckp`), stub + `routeStale` | −4,5 KB | thấp |
| BA9 | Mảnh chỉ trang lười dùng: `importData` + `ankiAll` → tệp chung gói Cài đặt/Sổ từ; `offerRescue` → nạp trong `setTimeout` 1,5 s sẵn có; `LK_GETAPP_T` → `get-app.js` | ~−5 KB | thấp: kiểm `settings.js`, `deck-page.js`, `get-app-guide.js` |
| BA10 | Thống kê + báo lỗi (IIFE cuối) → `js/hit.js` nạp `defer` ngay sau app.js (báo lỗi khởi động phải sớm → KHÔNG nạp lười) | −10,7 KB | thấp; khung ≈ trung tính (+≤ 0,3 KB gz, trong biên 1 %) – chỉ làm nếu BA7–BA9 chưa đủ |
**Kết quả 10/12:** BA7–BA9 live, app.js 139,7 KB. **BA10 không đẩy**: đo thật khung +1,0 KB gz (bản rút gọn +0,6 KB gz) + 1 request, ngược D12 (commit tham khảo nhánh local `perf/ba10`).
BA7 + BA8 + BA9 ≈ −20 KB → app.js ≈ 138 KB (đích ≤ 140). Lưu ý: bản phát hành đã rút gọn bằng esbuild nên BA7 không giảm byte người dùng tải; giảm thật cho người dùng là BA8, BA9.

**D12 · Nhẹ và mượt có ngân sách** (Sonnet) — sau BA6. **D12-1 (10/12):** `lexis.js` rời khung → đầu 5 gói dùng Lexis; App.need chạy `words` trước → khung −3,2 KB gz, đồng thời sửa lỗi ngầm AWL rỗng trên web (Lexis dựng trước gói words → tô AWL/điểm từ học thuật = 0, lệch vectors native). **D12-2 (10/12):** `js/i18n/en.js` (28 KB gz, chỉ giao diện ≠ vi tải) rời SHELL của sw.js; i18n.js nạp lại file ngôn ngữ khi SW vừa nắm trang, sw.js ghim `js/i18n/<ngôn ngữ>.js` khỏi LRU → giao diện ≠ vi (cả fr/ja…, trước chỉ en) mở offline được; khung 302,4 → 275,2 KB gz (đích 300 đạt), shellGz 284573. Cổng: sw-storage.
Ngân sách: khung ≤ 345 KB gz, LCP màn sâu ≤ 2,5 s p75 di động, INP ≤ 200 ms, bước bài học phản hồi ≤ 100 ms, không tác vụ dài > 200 ms khi chuyển bước. Việc: tải trước gói của bước kế lúc người học đang trả lời (`App.lazy`, hàng đợi rảnh); mô hình WASM/WebGPU chỉ tải khi rảnh sau phiên 1, một host, có kiểm băm. Được đụng: `web/js/bundles.js`, `web/js/app.js` chỉ `App.lazy`/`App.need`, `web/js/klocal.js`, `ai-local.js`. Cấm: tải trước khi bật tiết kiệm dữ liệu. Cổng: `size-budget`, `lesson-perf`, `scroll-perf`, Mobile QA. Xong khi: INP p75 và tỉ lệ rời bài giữa chừng có số trước/sau.

**D13 · Chạy không cần mạng** (Sonnet) — sau D12. **D13-1 (10/12):** phiên hôm nay + ngày mai (JS/CSS màn ôn/luyện, audio từ đến hạn + từ mới kế tiếp, ảnh; ≤ 6 MB, cache `lk-sess` thay mới mỗi ngày) tự cất 1 lần/ngày khi không dùng mạng di động/tiết kiệm dữ liệu/2g và còn ≥ 50 MB chỗ lưu (`audio.js` → `audio-offline.js` session → `sw.js` sessRun; tắt: `lk.sess=0` / config `sess_pre=false`); `sync.js` ngoại tuyến không gọi mạng (giữ hàng đợi, 'online' kéo + gộp + đẩy); đo `off_pre`/`off_done` (hab, gửi bù khi có mạng) → % phiên xong ngoại tuyến = off_done/plan_done. Cổng: `sw-session`, `sw-storage`, `sync-cross-client`. Còn: journey WebKit ngoại tuyến (cần trình duyệt CI).
Mục tiêu: phiên hôm nay + ngày mai (dữ liệu, âm, ảnh ≤ 6 MB) tự tải khi có Wi-Fi; học ngoại tuyến đủ một phiên, đồng bộ khi có mạng. Được đụng: `web/sw.js`, `web/js/audio-offline.js`, `web/js/sync.js` chỉ hàng đợi gửi lại. Cấm: tải trước trên dữ liệu di động có bật tiết kiệm; vượt hạn mức bộ nhớ. Cổng: `sw-storage`, `sync-cross-client`, journey WebKit ngoại tuyến. Xong khi: % phiên xong khi ngoại tuyến đo được, lỗi đồng bộ = 0.

## 5. Nhóm 4 – ngôn ngữ đích

**Q1 · Soát toàn bộ câu điền từ** (Sonnet; một PR mỗi ngôn ngữ; pt → ko → es → fr → ja) — pt giao ngay sau #3479.
Với từng câu: thử từng phương án nhiễu vào chỗ trống; nếu ra câu đúng → viết lại câu cho đủ ngữ cảnh loại trừ (không làm hỏng phương án). Thay phương án không phải từ thật bằng dạng có thật ứng với lỗi người học. Ghi `why` (một câu, ≤ 120 ký tự). Được đụng: `content/target/<tl>/drills.json` của đúng một ngôn ngữ, tệp baseline chất lượng (chỉ hạ). Cấm: giảm số câu; sửa ngôn ngữ khác; nới baseline. Cổng: `drill-pack --quality` (Q2), `target-lang`. Xong khi: số lỗi R1/R2/R3 của ngôn ngữ đó = 0 trong baseline.

**Q3 · Viết lại "Can do"** (Sonnet; pt 82 + ko 154, một PR mỗi ngôn ngữ) — sau Q1 của ngôn ngữ đó. Mỗi câu nói đúng việc người học làm được. Được đụng: `content/target/<tl>/grammar*.json`, `scripts/content-qa/grammar-map-check.mjs` (thêm cổng: không đuôi "Can do" nào lặp ≥ 3 lần). Xong khi cổng mới xanh.

**Q4 · Kiểm ngược nghĩa** (Sonnet + script) — ưu tiên ja, ko. Sửa máy trước: danh từ tiếng Đức viết hoa (551), phồn → giản (27), động từ về dạng trích dẫn; rồi soát tay mục kiểm ngược lệch (dùng lại `content/i18n-backcheck-cache.json`). Được đụng: `content/target/<tl>/vocab*.json`, script kiểm ngược. Xong khi: số mục lệch mỗi ngôn ngữ ghi trong PR và về 0 với ja, ko.

**Q5 · Dữ liệu từ** (Sonnet). Chỉ sinh số nhiều cho danh từ đếm được; loại tên riêng và từ nhạy cảm khỏi danh sách lõi; đối chiếu IPA tiếng Bồ với bộ quy tắc, liệt kê mục lệch; thêm cấp CEFR cho es/fr/pt từ `rank`. Được đụng: `scripts/target/**`, `content/target/<tl>/vocab*.json`. Xong khi: cổng mới (số nhiều, tên riêng) xanh.

**Q6**: đã giải ở #3479 (màn luyện xáo lúc chạy). **Q2**: #3479.

**Q7 · Thêm ngữ cảnh và số câu** (Sonnet) — sau Q1 của ngôn ngữ đó. fr/pt/ko lên ≥ 6 câu mỗi điểm; câu mới qua rubric và cổng Q2 ngay từ đầu. Xong khi: mỗi điểm ngữ pháp ≥ 6 câu, baseline lỗi không tăng.

## 6. Giao ngay hôm nay

| Ô | Brief | Model | Điều kiện |
|---|---|---|---|
| 1 | U3 | Sonnet | #3499 merge; #3430 merge trước hoặc rebase sau |
| 2 | D2 | Sonnet | không |
| 3 | D4 | Sonnet | không (cổng `srs-property` đã ở main) |
| 4 | BE1 | Sonnet | không |
| 5 | Q1-pt | Sonnet | #3479 merge |

Kế tiếp khi ô trống: D3 (sau D2) → D6 (sau #3458 + ST1) → BA0 (sau U3) → BE2 → Q1-ko → D5 (sau D4).
