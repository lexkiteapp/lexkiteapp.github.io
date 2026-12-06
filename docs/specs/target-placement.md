# Spec: Xếp lớp + test-out + bài kiểm tra cuối unit cho khóa ngôn ngữ đích (TARGET-PARITY P3)

> TL;DR: Một màn `#/placement` dùng chung cho es/fr/pt (và ja khi mở) đọc `content/target/<tl>/placement.json` (40 câu, 10/cấp A1→B2, đã dựng), cho người học biết cấp, mở sẵn lộ trình từ cấp đó, và thêm **test-out mỗi cấp** (10 câu, qua ≥ 80 % = bỏ qua phần) cùng **bài kiểm tra cuối unit** (≥ 10 câu, qua ≥ 80 %). Dùng lại engine bài tập đang chạy, không viết engine mới.
> Đọc khi: làm bất kỳ phần nào của xếp lớp / test-out / kiểm tra cuối unit cho `tl` ≠ en. Soạn 06/12/2026, **chờ chủ duyệt spec + ảnh trước khi viết code** (CLAUDE.md #8).

## 1. Hiện trạng (đếm từ repo)
- `placement.json`: es, fr = 40 câu (`levels` A1–B2, `items[{id, level, q, o[4], a, en}]`); ja = 40 câu điền từ (N5→N2); ko, pt có file nhưng khuôn riêng. **Không màn nào đọc chúng.**
- `#/placement` hiện chỉ là bài thích ứng tiếng Anh (IELTS, 20 câu, `web/js/placement.js`). `Target.routeFor` chưa có tên `placement` trong `EN_ONLY` nên khi `tl ≠ en` người học vẫn vào bài tiếng Anh.
- Mỗi `tl` có `home` (lộ trình ngày `…d`), `skills` (`…p`), `tests` (`…x`) trong `web/js/target.js`.

## 2. Hành vi
1. **Xếp lớp** (`#/placement`, `tl ≠ en`): thêm `placement` vào `EN_ONLY`; `routes.placement = '#/practice/<tl>l'`. Thích ứng đơn giản dùng lại `posterior()` của `web/js/placement.js` (độ khó = cấp CEFR): bắt đầu A2, đúng → lên, sai → xuống; tối đa 20 trong 40 câu, dừng sớm khi khoảng tin cậy hẹp. Kết quả = cấp A1–B2 + khoảng; lưu `settings.placementTl[tl] = {level, at}` (đồng bộ). Nút "Bắt đầu từ cấp này" mở lộ trình ngày ở ngày đầu của cấp đó (bản đồ ngày↔cấp đã có ở `day-ui.js`).
2. **Test-out mỗi cấp**: ở đầu mỗi phần (A1…B2) của lộ trình thêm nút "Thi vượt cấp" → 10 câu của đúng cấp đó từ `placement.json`, **qua khi ≥ 8/10 (80 %)**; qua → đánh dấu phần đã học (cùng cờ "xong ngày" hiện có, không phát XP gian), trượt → mở lại lộ trình, báo điểm, cho thi lại sau khi ôn.
3. **Kiểm tra cuối unit**: cuối mỗi unit (nhóm ngày hiện có của `day-ui.js`) một bài ≥ 10 câu lấy từ bài tập `gx`/`dr` của chính unit đó (không lấy lại câu `placement.json`), **qua ≥ 80 %**; trượt → gợi ý ôn đúng điểm sai, thi lại được ngay.
4. Mọi chữ qua `t()`, đủ 15 ngôn ngữ (ưu tiên khóa đã dịch, `docs/I18N-PIPELINE.md`); đồng bộ, không có "tim/năng lượng" chặn học (`docs/TARGET-PARITY.md` §2).

## 3. Dữ liệu & nhóm
- Cần đủ câu mỗi cấp: es/fr đã đủ 10/cấp. pt cần dựng lại đúng khuôn `levels/items` (script `placement-build.mjs` thêm `pt`); ja đổi khoá `s/a/o` → `q/o/a` hoặc đọc qua bộ chuyển. Ko sau.
- Gói tải lười `web/cpack/<tl>/placement.js` do `scripts/target/placement-build.mjs` sinh (câu + đáp án; **không** ship đáp án cho trình duyệt nào khác ngoài chính app).
- Cổng mới `scripts/test/target-placement.mjs`: đủ 10 câu/cấp, đáp án 1/4 và vị trí xoay đều, `a` trong 0–3, không câu trùng, ngưỡng 80 % đúng như spec, trượt/qua ở biên 7/10 và 8/10.

## 4. Giao diện (cần chủ duyệt ảnh)
Khung Stitch "Lexkite Kit" + một khung app (`docs/DESIGN-SYSTEM.md` §5d); dùng lại các màn `brand/stitch/v3/app/placement-*.html` (câu hỏi, kết quả) đổi chữ + chip ngôn ngữ, không thiết kế mới trừ: (a) thẻ "Thi vượt cấp" ở đầu phần, (b) màn kết quả test-out/kiểm tra cuối unit (đạt/chưa đạt + điểm). Ảnh trước/sau mobile 375 + desktop gửi chủ trước khi merge UI.

## 5. Thứ tự PR (mỗi mục một PR)
1. Dữ liệu + cổng: dựng `pt`, chuẩn hoá khuôn ja, gói `placement.js`, test `target-placement.mjs` (không UI).
2. Màn `#/placement` cho `tl ≠ en` + lưu kết quả + nút bắt đầu từ cấp.
3. Test-out mỗi cấp trong lộ trình.
4. Kiểm tra cuối unit.

## 6. Câu hỏi cho chủ
- Ngưỡng qua test-out = 80 % (8/10) cho mọi cấp, đúng không? (đã lấy theo yêu cầu 6/12)
- Test-out có tính XP/streak không? Đề xuất: **không** (tránh cày điểm bằng cách thi vượt).
