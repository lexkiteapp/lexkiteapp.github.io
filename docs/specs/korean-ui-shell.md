# Spec: Nối UI tiếng Hàn + khung bài học (tl `ko`; kèm dòng `ja` còn thiếu) – GAP-JA-KO thứ tự lấp 4

> TL;DR: Đưa ko lên ngang ja/es ở phần lộ trình: `content/target/ko/path-ui.json`, gói `web/packs/tl/ko/{cl,drill/dr,drill/dy*,drill/gx-*,px*}` + `web/packs/ko/{wd*,cd-*}`, dòng `ko` (và `ja`, đang thiếu) ở `day-ui.js`/`pron-ui.js`, route `#/practice/ko·kod·kop`; thêm khung bài GAP §8 (3a can-do đầu bài, 3b sản sinh tự đánh giá, 3c ôn cuối có ngưỡng → SRS) vào CHÍNH engine ngày `day-ui.js`, bật theo cờ bảng `shell` (ko, ja trước; es/fr/pt giữ nguyên từng byte). Dữ liệu sẵn có trong repo, không nội dung mới. Chia ~12 PR nhỏ (mỗi PR ≤ +400.000 B ở `web/packs`), khung `web/js` net ≤ 0 B (gọt bù). **Đã duyệt bởi coordinator 6/12** (quyết định ở §8).

## 1. Đo trên main (6/12; lệnh: `ls -l`, `node scripts/target/tl-pack.mjs ko` chạy thử rồi xoá, `node scripts/test/size-budget.mjs`)
| Phần | ja (có) | ko | Nguồn dữ liệu ko |
|---|---|---|---|
| `content/target/<tl>/path-ui.json` | 31,6 KB (53 khoá × 15, `ja-pathui-build.mjs` chép fr) | KHÔNG | sinh như ja |
| `web/packs/tl/<tl>/cl.js` (cuộc gọi) | 68,7 KB / 24 cuộc | KHÔNG | `content/target/ko/calls` (25) → ước 70 KB |
| `drill/dr.js` (cloze) | 312 KB / 1.812 | KHÔNG | `drills.json` 120 KB / 540 → ước 88 KB |
| `drill/dy.js` + `dy-<15>.js` | 36,6 KB | KHÔNG | 190 điểm → ước 30 KB |
| `drill/gx-<15>.js` (giải thích) | 2,11 MB | KHÔNG | `gx/*.json` 1,97 MB → ước 1,77 MB (100–170 KB/tệp) |
| `px.js` + `px-<15>.js` (phát âm) | 47 KB | KHÔNG | `pron.json` 8 chủ đề có; giải thích `px/<lang>.json` CHƯA có (nội dung, ngoài spec) |
| `web/packs/<tl>/wd*.json` + `cd-<15>.json` (từ lộ trình + can-do) | 1,05 MB + 311 KB | KHÔNG | ước 840 KB + 196 KB (`cando.json` 190 × 15) |
| `web/packs/tl/<tl>/<L>.json` (kho từ, `tl-pack.mjs`) | 9,06 MB | KHÔNG | đo thật: 2.908 mục, 15 tệp 347.872–395.477 B (tổng 5.427.559 B) |
| `day-ui.js` bảng `TLD` / `pron-ui.js` bảng `TLX` | không dòng ja | không dòng ko | – |
| `web/js/study.js` MODES · `espr.js` TLC · `app.js` · `bundles.js` · `call.js` | `ja`,`jak`,`jax` · TLC.ja · `App.jaGx/jaX` · – · `callja` | chỉ `kox` | – |
| Khung bài §8: 3a / 3b / 3c | dòng 🎯 can-do ở ngày (cần `cd-*`) / 0 / chỉ "Đã thêm {n} từ" | 0 / 0 / 0 | – |
Ngân sách hôm nay (khác số GAP §6): `web/js` còn **10 KB**, khung gz còn **0 KB** (`app.js`, `study.js`, `target.js` nằm trong khung), `web/cpack` còn 391 KB.

## 2. Khung bài (3a–3c) trong `day-ui.js` – một engine, cờ `shell: true` trên dòng TLD
- **3a Can-do đầu bài**: thẻ đầu màn ngày hiện mục tiêu (đã có `goalOf`, dữ liệu `cd-<ngôn ngữ>.json`), nút "Bắt đầu"; ko dùng `cando.json` 15 ngôn ngữ (đã có).
- **3b Sản sinh tự đánh giá** (bước mới `o`): đề "Viết 1–2 câu của bạn dùng {điểm}"; ô gõ (IME ko) BẮT BUỘC; nút nói chỉ hiện khi đã có module nói cho tl (dùng lại, không viết mới), tuỳ chọn, không chấm; sau khi gửi hiện câu mẫu (ví dụ có cấu trúc `examples` của gx nếu có – lô 3 GAP; không có thì câu đáp án cloze của điểm) + 3 ô tự kiểm (đúng công thức · đúng tiểu từ/đuôi · đúng thể 해요체) → tự chấm 0–3, lưu `lk.<tl>.day`. 0 token, không AI.
- **3c Ôn cuối có ngưỡng** (bước mới `f`): 5 câu trộn (từ mới của ngày + cloze của điểm, lấy từ `dr.js`/`wd`); **≥ 80 %** (4/5, cùng ngưỡng test-out `target-placement.md`) → ngày xong + từ vào Ôn tập (đường `sv` sẵn có); < 80 % → làm lại, câu sai vào SRS hạn hôm nay. Tự chấm 3b ≤ 1 cũng đưa điểm ngữ pháp vào ôn.
- Nhãn mới (≈ 9 khoá: `cdq own ownh ck1 ck2 ck3 fq fok fno`) chỉ ghi vào path-ui của tl có `shell` (ko, ja) → `path-lib` nối khoá theo `T.shell`, gói `dy-*` es/fr/pt không đổi byte (test). Đủ 15 ngôn ngữ (`docs/I18N-PIPELINE.md`). Không CSS/khung mới (lớp card/chip/btn sẵn có, màn Stitch hiện hành).

## 3. Kế hoạch PR (mỗi PR in số byte; vượt 400.000 B → tách tiếp)
| PR | Nội dung | Tệp chính | Byte (ước) |
|---|---|---|---|
| A0 | Mã + tệp nhỏ (giữ nhỏ): dòng `TLD.ko` + bước 3a–3c (`shell`) ở `day-ui.js` (+3–5 KB cpack); `TLX.ko` ở `pron-ui.js` (ẩn khi chưa có px); `study.js` MODES `ko kod kop`; `espr.js` TLC.ko; `bundles.js` `koday`; `call.js` `ko: 'callko'` + `TLD.ko`; `app.js` `App.koGx/koPx` theo vòng lặp kiểu `App.ptGx`; `drill-lib.mjs` TLP.ko, `px-lib.mjs` TLX.ko, `path-lib.mjs` (khoá theo `shell`); `scripts/target/tl-pathui-build.mjs` (tổng quát `ja-pathui-build.mjs`, giữ lệnh cũ) → `content/target/ko/path-ui.json`; gói `dy.js` + `dy-<15>.js` ko + `dr.js` ko; test | ≈ 160–200 KB packs; `web/js` net ≤ 0 |
| A0j | NGAY SAU A0: dòng ja – `TLD.ja`/`TLX.ja`, MODES `jad jap`, `bundles.js` `jaday`, `shell` cho ja (dữ liệu ja có sẵn: `dy*`, `px*`, `cd-*`) | `day-ui.js`, `pron-ui.js`, `study.js`, `bundles.js`, `call.js` | 0 KB packs; `web/js` net ≤ 0 |
| A1 | `web/packs/ko/wd.json` + `cd-<15>.json` | `web/packs/ko/` | ≈ 380 KB |
| A2–A3 | `cl.js` ko + `wd-<15>.json` (7 + 8 tệp) | `web/packs/tl/ko/cl.js`, `web/packs/ko/wd-*.json` | ≈ 370 + 345 KB |
| A4–A9 | `drill/gx-<L>.js` ko, 2–3 ngôn ngữ/PR (en vi trước) | `web/packs/tl/ko/drill/gx-*.js` | ≤ 400 KB mỗi PR |
| A10+ | Kho từ `<L>.json` (1 tệp/PR, 15 PR, đủ cả `ko.json`), chỉ qua loader lười hiện có (app fetch `/packs/tl/<tl>/<L>.json` như `App.loadPack`; main chưa có đường `mp/<lang>.json` – nếu dùng tên đó thì đổi đường trong PR đầu của dãy, không thêm loader thứ hai); không nới `size-budget`, thiếu chỗ thì bù bằng bỏ dữ liệu trùng | `web/packs/tl/ko/<L>.json` | 348–395 KB |
| sau | `px*.js` ko khi có giải thích 15 ngôn ngữ (PR nội dung riêng) | `web/packs/tl/ko/px*.js` | ước 45 KB |
**web/js (khung gz còn 0 KB)**: A0 thêm ≈ +1,2 KB thô (`study.js` 3 dòng MODES ≈ 0,55 KB, `app.js` ≈ 0,15 KB, `espr.js`/`bundles.js`/`call.js` ≈ 0,2 KB) phải gọt bằng nhau trong CÙNG PR A0 (A0j cũng tự bù phần của mình): `App.jaGx`/`App.jaX.ui` từ object 15 đường dẫn → vòng lặp kiểu `App.ptGx` (đường `packs/tl/*` không băm tên, chỉ `cpack/*` mới phải để nguyên văn), MODES `ja/jak/jax/kox/pt*` → một hàm sinh theo bảng. Đích: `size-budget` xanh, `budget.shellGz` không nâng.

## 4. Thay đổi nhìn thấy (PR nháp + nhãn `frozen`, ảnh trước/sau chủ OK – CLAUDE.md #6)
1. Hub luyện tập khi tl = ko: ô 📅 Lộ trình ngày (`kod`), Luyện tiếng Hàn (`ko`), Phát âm (`kop`, khi có px). 2. Hub ngày `#/practice/kod` (lưới tuần). 3. Màn ngày `#/practice/kod?d=1`: thẻ can-do, bước 3b, bài ôn cuối + màn đạt/chưa đạt. 4. `#/practice/ko` (ngữ pháp + giải thích gx). 5. Danh sách cuộc gọi có 25 cuộc ko. 6. ja (PR A0j): `#/practice/jad`, `#/practice/jap` và khung 3a–3c cho ja. 7. es/fr/pt: KHÔNG đổi (ảnh trước = sau).
Ảnh: `tlpath-shots.yml` tự chạy khi PR đổi `day-ui.js`/`path-ui.json` (hub, mọi tl có `home`); `ui-audit-shots.yml`: thêm ca `practice/kod`, `practice/kod?d=1`, `practice/ko`, `practice/kop`, `practice/jad` vào `ROUTES` + trạng thái `['practice/kod','tlko']` (đặt tl = ko + cờ quản trị) ở `scripts/test/ui-audit-shots.mjs` (ca `practice/jad` ở PR A0j) – PR đổi script tự chạy workflow; chạy tay `before` = base để có ảnh trước.

## 5. Chấp nhận
- Cổng hiện có xanh: `tl-pack.mjs --check`, `drill-pack`/`px-pack` stale, `target-lang` (không `if (tl === 'ko')`), `i18n` 15 ngôn ngữ cho khoá mới, `size-budget` (shell gz không nâng, `web/js` net ≤ 0), `docs-budget`.
- Test jsdom mới `scripts/test/tl-shell.mjs` (vào `suite.txt`): `#/practice/kod?d=1` chạy can-do → các bước → 3b (ô gõ rỗng không qua được) tự kiểm lưu điểm → ôn cuối 4/5 đánh dấu ngày + gọi đường SRS; 3/5 không đánh dấu, câu sai vào ôn; tl không `shell` (es) không thấy bước `o`/`f`; gói `dy-*` es/fr/pt khớp byte trước PR.
- Mỗi PR ≤ +400.000 B dữ liệu ở `web/packs`, in số đo; giữ đủ `ko.json`, `cd-ko`, `dy-ko` (no-cuts; chỉ gộp khi chứng minh trùng 100 %); không gói nào ở `web/cpack` trừ mã `day-ui.js`/`pron-ui.js`.
- Ảnh trước/sau các màn §4 được chủ OK trước khi gộp. `ko_course` vẫn tắt, `ready: false` (bật là việc W7, ngoài spec).

## 6. Rủi ro
Khung gz 0 KB → không gọt đủ thì A0 đỏ: gọt trong cùng PR, không nâng trần · kho từ 15 PR kéo dài, `size-budget` (byte người học) có thể chạm trần → bù bằng bỏ trùng, không nới · giải thích sâu ko chỉ 42/190 (gx ngắn) và can-do ko dạng mẫu lặp ("After this lesson you can use …") → khung chạy nhưng nội dung mỏng (lô 3 GAP sửa) · px ko thiếu giải thích → bước p ẩn (hasPx), không liên kết hỏng · ô gõ IME ko trên add-on/iOS chưa kiểm · `drills.json` ko chỉ 3 cloze/điểm → ôn cuối 5 câu phải trộn thêm từ.

## 7. Ngoài phạm vi
Nội dung mới (giải thích px ko, cloze thêm, gx sâu), bài Hangul W1a, audio ko (xem `jp-ko-listening.md`), bật `ko_course`, app native, add-on, chấm AI cho 3b, đổi engine en.

## 8. Đã duyệt bởi coordinator 6/12 – quyết định
1. Dòng ja (jad/jap + khung 3a–3c cho ja) = PR riêng A0j NGAY SAU A0; A0 giữ nhỏ và tự bù ~1,2 KB `web/js` trong cùng PR (`App.jaGx`/`App.jaX.ui` và MODES → vòng lặp).
2. Kho từ ko: 15 PR một tệp được duyệt, chỉ qua loader lười (không loader mới), không nới `size-budget`; thiếu chỗ thì bù bằng bỏ trùng.
3. Ôn cuối 5 câu, ngưỡng 80 % (4/5).
4. 3b: gõ bắt buộc; nói tuỳ chọn, chỉ khi đã có module nói.
5. KHÔNG xoá `ko.json`/`cd-ko`/`dy-ko` (no-cuts); chỉ gộp khi chứng minh trùng 100 %.
