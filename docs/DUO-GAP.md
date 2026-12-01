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
| Tốc độ / mượt | `reports/lighthouse.json` (30/11): `/en/` perf 99, LCP 1,8 s, CLS 0,014; mục "home" LCP 2,6 s là do `/` → 302 → `/en/` (Lighthouse trừ 760 ms "multiple redirects", `functions/index.js`) – không phải lỗi trang. Khung app 362,6/374 KB gz | CÓ (số "home" đang lẫn chuyển hướng) | C | $ | `UX-BENCHMARK.md`, `UX-PUBLIC.md` §LCP |

## Nâng cấp đã làm từ bảng này
- Ngọn lửa chuỗi xám + đứng yên tới khi học hôm nay (1 dòng `app.js` + 1 dòng CSS lười; không thêm chuỗi i18n; test `scripts/test/streak-ui.mjs`).

## Nâng cấp kế (rẻ → đắt, chỉ làm sau khi CI learn-walk có số)
1. Sửa chuỗi bằng 1 bài ngắn (thay vì chỉ khiên/video).
2. Mục tiêu ngày theo XP/phút (chọn 5/10/15 phút).
3. Bạn bè/streak bạn bè – cần spec + D1; không làm trước khi D1 đo được lý do quay lại.
