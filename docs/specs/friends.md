# Bạn bè + streak đôi (spec-lite, 1/12/2026) – CHỈ SPEC, chưa code

> TL;DR: Thêm "Bạn bè" nhẹ, $0: kết bạn hai chiều bằng đúng link mời đã có (`c=<mã>`), thấy nick + chuỗi + "đã học hôm nay" + XP tuần của bạn; "streak đôi" (cả hai học trong ngày) thưởng 1 lượt đóng băng mỗi 7 ngày. Không chat, không đẩy thông báo mới, ≤ 50 bạn, tắt được bằng cờ; làm sau khi D1 đo xong lý do quay lại.
> Đọc khi: định làm bạn bè/xã hội; trước khi đụng `functions/api/league.js`, `ref.js`, `share-card.js`. Khoảng trống nằm ở `docs/DUO-GAP.md`.

## Vì sao (và vì sao chưa gấp)
Duolingo giữ chân mạnh nhờ áp lực xã hội nhẹ (bạn thấy chuỗi của nhau). Lexkite có league ẩn danh 30 người và vòng mời (`specs/referral.md`) nhưng không có "người cụ thể mình muốn học cùng". D1 hiện ≈ 16 % bất kể phiên đầu (`specs/retention-1211.md`) → bạn bè là ứng viên "lý do quay lại ngày mai". **Điều kiện làm:** có A/B (cờ 50 %) và số đo D7 nhóm có ≥ 1 bạn so với nhóm không (nhớ nhiễu chọn lọc: so cờ bật/tắt, không so người dùng).

## Phạm vi MVP (một PR máy chủ + một PR giao diện)
1. **Kết bạn:** link mời đã có thêm `&f=1`; bạn mới học xong bài đầu → hai bên thành bạn tự động (đã đồng ý bằng việc bấm link + hiện nút "Thêm bạn" 1 chạm, không ép). Không tìm theo tên/email (không PII, không spam). Gỡ bạn / chặn: 1 chạm, hai chiều.
2. **Dữ liệu (D1 `lexkite-sync`, đăng ký `infra/resources.json`):** `friend_edge(a, b, since)` (a < b, hai chiều ngầm định, PK (a,b)); trạng thái bạn đọc từ bảng đã có: `league_member.nick` + hàng tuần `league_week.xp`; thêm 2 cột `streak`, `done_day` vào `league_member` (ghi kèm lượt đẩy XP league sẵn có → 0 lượt ghi thêm).
3. **Trần:** ≤ 50 bạn/người; đọc danh sách = 1 truy vấn gộp (IN ≤ 50), cache máy 5 phút, ≤ 60 lượt/IP/giờ; D1 ≥ 85 % → trả cache cũ + nhãn "chưa cập nhật". Không quét bảng (EXPLAIN gate).
4. **Hiển thị (một màn Stitch trong tab Tôi):** hàng bạn = ảnh/nick, 🔥 chuỗi, ✓ đã học hôm nay / chưa, XP tuần. Nút "Nhắc bạn" = tin trong app lần sau bạn mở app (không đẩy). Màn mới cần ref Stitch Kit + chủ OK ảnh (design lock).
5. **Streak đôi:** ngày cả hai cùng `done_day` = hôm nay → đếm chung; 7 ngày liền → +1 lượt đóng băng mỗi bên (tối đa 2 như cũ), mốc không phạt khi đứt (không "streak creep").
6. **Nhắc:** dùng `remind.js` loại sẵn có, thêm tối đa 1 loại `friend` (≤ 1/ngày, tôn trọng giờ yên lặng, mặc định tắt).

## Riêng tư & an toàn
Chỉ chia sẻ nick (đã qua lọc league), chuỗi, cờ học hôm nay, XP tuần; không email, không vị trí. Mặc định **không hiện** cho ai trừ bạn đã kết. Tắt hẳn ở Cài đặt (rời mọi bạn). Trẻ vị thành niên: không DM/chat nên không thêm kiểm tuổi. Dọn: xoá tài khoản xoá `friend_edge` (`account-delete.js`).

## Đo & tắt
Sự kiện ẩn danh: `fr_add`, `fr_open`, `fr_nudge`, `fr_pair_day`. Chỉ số: D1/D7 cờ bật vs tắt, % người có ≥ 1 bạn, số bạn trung vị. Kill switch: cờ máy chủ `friends` + `localStorage vb.noFriends`.

## Ngân sách & i18n
Gói lười `friends` (≤ 6 KB gz, 0 byte khung ngoài một chấm vào route Tôi); chuỗi ≈ 12 khóa × 15 ngôn ngữ (`en/friends.js` + `i18n-fixed.json` cho nhãn ngắn). Test: SQLite thật như `referral.mjs` (trần 50, hai chiều, gỡ bạn, xoá tài khoản, EXPLAIN không quét bảng) + journey-e2e `h.shot()` màn Bạn bè.

## Việc cần chủ
Xác nhận làm (xã hội = rủi ro nội dung/an toàn), duyệt ảnh Stitch màn Bạn bè, duyệt thưởng đóng băng.
