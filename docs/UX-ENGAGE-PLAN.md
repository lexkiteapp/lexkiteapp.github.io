# UX-ENGAGE-PLAN – bớt "nhàm" (18/12/2026)

> TL;DR: Audit nhanh vì sao bài học thấy "nhàm" và danh sách PR nhỏ đã/sẽ làm (chỉ chữ, không đổi bố cục/ngưỡng). Đọc khi: chọn việc UX giữ chân, nhịp bài học.

Audit nhanh trên main 17/12 (lesson/ui.js, game.js, feel.js, streak-ui.js, retention.js, rare-actions.js, plan/path-day, remind.js) đối chiếu `docs/LEARN-UX-GAP.md`. Kết luận: phần lớn đã có (haptic, âm tăng cao độ theo combo, chuỗi + đóng băng + cứu chuỗi, mục tiêu ngày, liên đoàn, thẻ chia sẻ, mời bạn, bài 3 phút, thích ứng kỹ năng). "Nhàm" còn lại là **chi tiết cảm giác** và **thiếu số đo**.

## Đã làm (PR nhỏ, chỉ chữ, không đổi bố cục/ngưỡng)
- #4585 lời khen đổi theo nhịp (Đúng rồi!/Chuẩn rồi!/Tuyệt!; combo ≥ 5 → Quá đỉnh!).
- #4586 chip thanh tiến độ: "Nửa chặng rồi!" / "Câu cuối rồi!".

## Cập nhật 21/12
- #4799: mục 1 (lời khen v1 dùng `praise()`), 2 (sai ≥2 liền → "Chậm mà chắc nhé", `vb.noWrongCheer`), 8 (đo `lsn_praise|combo5|steady|pace`, ≤1 lượt/máy/ngày; chưa có nhóm bật/tắt nên chỉ đo người đã thấy).
- #4759: mục 4 (cứu chuỗi khi lỡ 2 ngày bằng bài 5 câu, `lk.cfg.v.repair2`, đo `rp_*`/`rp2_*`; ROADMAP #12).
- Mục 9 soát `remind.js`: ĐÃ ĐỦ – giờ yên (mặc định 22:00–08:00, dời mép), tối đa 1 lời nhắc/ngày, đủ mục tiêu thì không nhắc, giọng "goal" nhẹ, lùi dần khi bỏ qua. Tin thứ 2 ("tin 2", +150 phút) chỉ khi chưa học và chuỗi ≥2 – giữ nguyên theo spec; không đổi.
- Chờ owner duyệt ảnh (đổi hiển thị, luật 6 CLAUDE.md): mục 3 (thời lượng còn lại), 5 (vòng mục tiêu ngày XP/phút), 6 (nút "Khoe với bạn" ở mốc chuỗi), 7 (nhãn "Câu khó" + XP nhỉnh – còn đụng kinh tế XP). Mục 10 chờ số `fl60`.

## Điểm còn nhàm → việc kế (mỗi việc 1 PR, kill switch `vb.*`, i18n 15 ngôn ngữ qua `i18n-fixed.json`)
1. Lời khen **bản v1** (`feedback`, lesson/ui.js ~l.632) vẫn cố định "Tuyệt!" → dùng `praise()` chung.
2. Lời khen **khi sai** luôn "Chưa đúng": thêm giọng động viên theo loạt sai (2 sai liền → "Chậm mà chắc nhé", gợi mở "Vì sao?").
3. **Thời lượng còn lại** ("~1 phút nữa") cạnh `Câu a/b` – LEARN-UX-GAP §2 còn ghi thiếu.
4. **Sửa chuỗi nhẹ**: đứt chuỗi → khôi phục bằng 1 bài ngắn 3 phút (không phạt), nối `offerRescue` (rare-actions.js) với `?mini=1`.
5. **Mục tiêu ngày theo XP/phút** (hiện theo lượt ôn): vòng tiến độ trên Hôm nay + mừng khi đạt (hiện chỉ có dòng chữ ở màn kết bài).
6. **Mừng mốc chuỗi** 3/7/14/30/50/100 ngày bằng thẻ chia sẻ (share-card.js) – gắn nút "Khoe với bạn" ngay lúc mừng.
7. **Bài khó tăng dần có báo trước**: nhãn "Câu khó" + cộng XP nhỉnh (cảm giác thưởng).
8. **Đo**: sự kiện `praise_shown`, `pace_cheer`, so D1/D7 trước–sau (`funnel-digest`); chưa có số mới sau #4514 → làm trước khi thêm tính năng.
9. **Thông báo**: soát remind.js theo giờ yên (quiet hours) + giọng thân thiện, tối đa 1/ngày, không nhắc khi đã đủ mục tiêu.
10. **Onboarding 60 s**: chờ số `fl60` 50/50 (≥ 14 ngày) rồi giữ/gỡ – không đụng tới lúc đó.

## Luật
Mỗi PR một vùng file; `node --check`, `i18n-missing --strict`, `fmt-stable`; CI là chính; không chạy nặng trên Mac; không cắt tính năng/test/ngưỡng.
