# DUO-GAP – Lexkite vs Duolingo theo vòng giữ chân (1/12/2026)

> TL;DR: Bảng một trang: mỗi mắt xích giữ chân → có/yếu/thiếu (đọc code thật 1/12) + tác động + chi phí token. Gần như mọi cơ chế đã có; khoảng trống thật còn lại: bạn bè/xã hội, lý do quay lại ngày mai (D1 ≈ 16 %), mục tiêu theo phút/XP. Chi tiết từng mục nằm ở file sở hữu (cột "Nơi chi tiết"), file này không chép lại.
> Đọc khi: chọn việc giữ chân/UX kế tiếp; trước khi viết PR "học từ Duolingo" (git grep trước).

Tác động giữ chân: C cao · V vừa · T thấp. Token: $ nhỏ (≤ 1 PR nhỏ) · $$ vừa · $$$ lớn (backend/spec).

| Mắt xích | Hiện trạng (code) | Trạng thái | Tác động | Token để nâng | Nơi chi tiết |
|---|---|---|---|---|---|
| Streak + đóng băng | `app.js` activeDays/applyFreeze/offerRescue, `streak-ui.js`, `retention.js` (mốc, rã băng, lịch tuần); ngọn lửa xám tới khi học hôm nay (PR này) | CÓ | C | – | `RETENTION.md` |
| Sửa chuỗi | Khiên 1 lần/tháng hoặc video thưởng, chỉ hỏi khi lỡ ≥ 1 ngày sau chuỗi ≥ 2 | CÓ (yếu: không có "bài ngắn để sửa") | V | $ | `LEARN-UX-GAP.md` §3 |
| XP / giải đấu | `game.js` XP + cấp, `league.js` 30 người, 6 bậc | CÓ; không có bạn bè | V | $$$ | `COMPETITOR-UPLIFT.md` |
| Nhiệm vụ ngày | `game.js` questsFor/questsDone | CÓ | V | – | `GAME-FEEL.md` |
| Mục tiêu ngày | 3 cường độ, tách khỏi chuỗi (`onboard.js`, `retention.js`); đo bằng lượt ôn, chưa theo phút/XP | YẾU | V | $$ | `LEARN-UX-GAP.md` §6 |
| Nhắc học | `remind.js`: 8 loại tin, giờ theo thói quen (`habitMin`), giờ yên lặng, Web Push/local | CÓ | C | – | `REMINDERS.md` |
| Onboarding → bài đầu | `firstlesson.js` bài đầu 60 giây trước thiết lập (#2281), phễu `onb_fl_*` | CÓ | C | – | `LEARN-UX-GAP.md` §6 |
| Phản hồi vi mô / âm / hoạt ảnh | `lesson-fx.js` (combo, hoàn hảo), Sfx, haptic `game.js`, reduced-motion | CÓ | V | – | `GAME-FEEL.md` |
| Thích ứng độ khó | `skill-acc.js` (EWMA 4 nhóm) → `path-day.js`; placement | CÓ | V | – | `LEARN-UX-GAP.md` |
| Màn cuối bài | XP, lịch tuần, từ vừa học, "tuần này nhớ N từ", "ngày mai ôn N từ" (`lesson/ui.js`) | CÓ | V | – | `LESSON-UX-V2.md` |
| Chia sẻ / mời bạn | `share-card.js` navigator.share + vòng giới thiệu (link `?c=`, cả hai nhận XP + 1 băng) | CÓ | V | – | `specs/referral.md` |
| Bạn bè / xã hội (follow, streak bạn bè) | Không có | THIẾU | V–C | $$$ (D1 + spec) | – (spec trước, `METHODS` "tính năng lớn") |
| Offline | `sw.js` cache khung + `audio-offline.js`, `lk-audio`, học offline | CÓ | V | – | `UX-PUBLIC.md` |
| Tốc độ / mượt | Số đo: trang chủ di động LCP 2,6 s · CLS 0,014 · TBT 0; khung app 362,5/374 KB gz | YẾU (LCP 2,6 > 2,5; còn 3 %) | C | $ mỗi sửa | `UX-BENCHMARK.md` (bảng tự sinh), `UX-PUBLIC.md` §LCP |

## Rà 05/12: Duolingo · Busuu · Memrise · Babbel · ELSA (máy thật 375 px + nguồn công khai)
Ảnh: thư mục ghi chú chung `duo-uplift-shots/`. Chỉ lấy ý tưởng. Đã có (không làm lại): sửa chuỗi bằng bài 5 câu (`firstlesson.js` repairBtn), chấm phát âm theo âm (`pron/shadow.js` phones), "Vì sao?", "↺ Lỗi cũ", dòng "tuần này nhớ N từ".

| Khoảng cách (thấy trên máy thật) | Đối thủ | Tác động | Việc |
|---|---|---|---|
| Xong bài học vẫn "Mục tiêu hôm nay: 0/20 lượt ôn"; vòng ở Hôm nay 0/20 (chỉ thẻ ôn và trò chơi được tính) | Duolingo/Busuu: mục tiêu ngày tăng theo mọi bài | C | **PR 1**: mỗi từ chấm trong bài = 1 lượt ôn (`lesson/ui.js` finish → `Stats.logReview`) |
| Sổ lỗi chưa có nhóm "từ khó" theo độ nhớ + đánh dấu tay; phiên ôn không giới hạn cỡ | Memrise Difficult Words (≤ 20/phiên), Busuu Weak/Medium/Strong | V–C | PR 2: nhóm Yếu từ FSRS lapses/độ nhớ, phiên 10–20 |
| Mục tiêu đo bằng "lượt ôn", người mới khó hình dung | Busuu 5–30 phút/ngày + ngày dự kiến xong cấp | V | PR 3: hiện thêm phút đã học bên cạnh lượt (không đổi cài đặt cũ) |
| Bạn bè / streak bạn bè | Duolingo Friend Streak (+22 % xong bài, quan sát) | V–C | cần spec + D1 (giữ như trên) |

## Nâng cấp đã làm từ bảng này
- 05/12: bài học EN + bài ngữ pháp/phát âm đích (`espr.js`) tính vào mục tiêu ngày (PR 1; test `lesson.mjs`, `es-practice.mjs`).
- Ngọn lửa chuỗi xám + đứng yên tới khi học hôm nay (1 dòng `app.js` + 1 dòng CSS lười; không thêm chuỗi i18n; test `scripts/test/streak-ui.mjs`).

## Nâng cấp kế (rẻ → đắt, chỉ làm sau khi CI learn-walk có số)
1. Sửa chuỗi bằng 1 bài ngắn (thay vì chỉ khiên/video).
2. Mục tiêu ngày theo XP/phút (chọn 5/10/15 phút).
3. Bạn bè/streak bạn bè – cần spec + D1; không làm trước khi D1 đo được lý do quay lại.
