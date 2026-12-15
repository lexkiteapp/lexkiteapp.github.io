# LEARN-UX-GAP – học trên web vs chuẩn "hấp dẫn + thực tế" (27/11/2026)

> TL;DR: bảng điểm trải nghiệm học trên web so với chuẩn hấp dẫn + thực tế, kèm top 10 PR nhỏ; chọn PR kế theo điểm đo learn-walk.

Yêu cầu owner 27/11: "học trên web chưa hấp dẫn, chưa thực tế bằng Duolingo". Tài liệu này = bảng điểm + top 10 PR nhỏ. Kế thừa `docs/agents/DUO-GAP.md` (21/10, đã làm: combo, chấp nhận lỗi nhỏ, câu khó, tắt mic/âm, bảng phản hồi, màn cuối) – KHÔNG lặp lại các mục đó.

## 0. Ràng buộc & phương pháp
- KHÔNG cài/tự động hoá app Duolingo (ToS, APK ngoài store). Chỉ dùng nguồn công khai bên dưới. Không chép thương hiệu/nhân vật/giao diện: dùng Stitch design system + nhân vật 2D (Kit) của mình.
- Chấm điểm hiện tại = **đọc code luồng thật** (`app.js` welcome/setup, `path-day.js`, `path-reward.js`, `study.js`, `lesson-fx.js`, `streak-ui.js`, `call/calls.js`, SRS `core.js`) + `learn-flow.mjs`. **Chưa** có lượt Playwright thật ngày 1→ngày 2 → đó là PR #1 (CI, không chạy trên Mac); điểm dưới đây là ước lượng, sẽ chốt bằng lượt đó.

## 1. Nguồn công khai (tóm tắt, đã tìm 27/11)
- Birdbrain: mô hình kiểu IRT/logistic ước năng lực người học + độ khó từng bài tập, chọn bài tập kế tiếp theo năng lực – [IEEE Spectrum](https://spectrum.ieee.org/duolingo), [blog Duolingo](https://blog.duolingo.com/how-we-learn-how-you-learn).
- Half-life regression: ước "nửa đời" trí nhớ từng từ để lên lịch ôn – [Settles & Meeder 2016](https://preview.aclanthology.org/fix_video/P16-1174.pdf). Mình đã có SRS retention-target (`core.js`); khác biệt: HLR học từ log người dùng.
- Streak: chuỗi 7 ngày → 2,4× khả năng quay lại hôm sau; **tách mục tiêu ngày khỏi streak: +3,3% D14, +1% DAU** (A/B) – [improving the streak](https://blog.duolingo.com/improving-the-streak), [how streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit). Cảnh báo: "streak creep" / áp lực khi đứt chuỗi – [Decision Lab](https://thedecisionlab.com/es-ES/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification).
- Thời lượng/độ hiệu quả: [time spent learning well](https://blog.duolingo.com/time-spent-learning-well). Phần số liệu leaderboard/D1 thứ cấp chưa kiểm được → không dựa vào.

## 1b. Luồng Duolingo quan sát được (từ nguồn công khai ĐỌC được)
Giới hạn trung thực: em đọc teardown/blog/báo chí, **không xem video frame-by-frame, không tải APK, không scrape**. Thời lượng và số tương tác từng màn = **chưa đo** (ghi "?"); cần người xem video công khai/ảnh store để điền. Nguồn onboarding thứ cấp, các bản khác nhau theo thời gian và A/B → chỉ lấy mẫu chung.

| Màn | Quan sát (nguồn) | Thời lượng / tương tác | Phản hồi / âm / animation | Giữ chân | Map sang LexKite |
|---|---|---|---|---|---|
| Mở đầu + chọn ngôn ngữ | Linh vật + splash → chọn ngôn ngữ (cờ) → câu hỏi nguồn biết app ([ScreensDesign](https://screensdesign.com/explore/apps/duolingo/onboarding/), [UX review](https://uxdesign.cc/the-duolingo-diaries-an-honest-ux-review-part-1-onboarding-ed0165d44c58)) | ? / 2–3 chạm | linh vật vui | cá nhân hoá sớm | PR #2: nếm bài trước, hỏi sau |
| Mục tiêu ngày | Chọn 5/10/15 phút + nút "cam kết"; streak cần có mục tiêu ([Appcues](https://goodux.appcues.com/blog/duolingo-user-onboarding)) | ? / 1–2 chạm | nút cam kết | sở hữu mục tiêu | PR #3 (mình đã có 3 cường độ ở setup) |
| Xếp trình độ | Người mới vào thẳng mức đầu; người biết rồi làm placement thích ứng bằng bài thật ([Reteno](https://gallery.reteno.com/flows/web-screens-duolingo)) | ? | bài thật thay bảng hỏi | không bắt khai báo | mình có `placement.js`; đặt thành lựa chọn, không chặn bài đầu |
| Bài đầu | Vào bài ngay trong onboarding, trước tạo tài khoản (nhiều teardown) | ~vài phút / nhiều chạm | đúng/sai tức thì | cam kết sau khi đã "thắng" | PR #2 |
| Phản hồi sai | Bảng đúng/sai tức thì, sửa trong cùng lượt (blog [time spent learning well](https://blog.duolingo.com/time-spent-learning-well)) | ? | âm + màu | câu sai quay lại | PR #6, #9 |
| Ôn/thích ứng | Birdbrain chọn bài kế theo năng lực ([IEEE](https://spectrum.ieee.org/duolingo)) | – | – | độ khó vừa sức | PR #7 |
| Streak | Streak + mục tiêu tách riêng +3,3% D14 ([blog](https://blog.duolingo.com/improving-the-streak)) | – | lửa, mốc | thói quen | PR #3 |
| Hội thoại / Video Call | Gọi 1-1 với nhân vật AI, không phạt lỗi, nhờ lặp/nói chậm, **phản hồi sau cuộc gọi**, độ khó theo trình ([blog](https://blog.duolingo.com/video-call), [heise](https://heise.de/-9951940)); gói trả phí, ít ngôn ngữ | ? | nhân vật nói, không chấm giữa chừng | nói thật, ít áp lực | PR #5: mình đã có `call/` → đưa vào luồng ngày, phản hồi cuối cuộc, nút "chậm/lặp lại" |
| Âm thanh/animation cuối bài | **Chưa tìm được nguồn chữ đáng tin** (không dựa trí nhớ) | ? | ? | ? | cần xem video công khai thủ công trước PR #10 |

Việc cần người: xem 3 video công khai (onboarding, bài 1, Video Call) và điền cột "?" – hoặc giao job tải ảnh store công khai bằng tay.

## 2. Bảng điểm (0–10; hiện tại ước lượng → mục tiêu) – cập nhật 15/12 theo code trên main (chưa chạy lại learn-walk)
| Nguyên tắc | Hiện có (bằng chứng code) | Điểm | Mục tiêu | Khoảng trống chính |
|---|---|---|---|---|
| Bài 3–5 phút | Ngày = 5–10 phút (`path-day.js`), nhiều dạng; **15/12: ⏱ 3 phút trên Hôm nay (`plan.js`, `study.js ?mini=1`, đo `mini_*`)** | 8 | 9 | Chưa báo thời lượng còn lại trong bài |
| Phản hồi tức thì + giải thích | `.sheet` đúng/sai, 💡 Hiểu sâu (ẩn nếu thiếu ghi chú), ngữ pháp có lời giải | 6 | 9 | Giải thích vắng với từ không có note; chưa "vì sao sai" theo loại lỗi |
| Độ khó thích ứng | Combo 8 đúng → câu gõ; placement đầu vào; **15/12: giữa các ngày theo kỹ năng (`skill-acc.js` → `path-day.js`, đo `acc_*`)** | 7 | 8 | Chưa kết hợp HLR từ log; chưa đo hiệu quả theo nhóm |
| Nói/nghe thật, tình huống đời thực | roleplay, `call/`, pron mic, nghe&chép | 6 | 9 | Hội thoại nằm ngoài luồng ngày (chỉ là "phần thưởng cuối"); thiếu nghe-hiểu hội thoại ngắn có câu hỏi |
| Ôn ngắt quãng | SRS retention 0.9, "từ sắp quên", thẻ đến hạn; ôn nhanh đầu ngày | 7 | 9 | "Ôn nhanh" từng mở màn rỗng (đã fix 5cbf0c7b48); chưa có "ôn sửa lỗi" cuối bài từ câu vừa sai |
| Path rõ | Chặng CEFR → bài → ngày, hộp mục tiêu can-do | 7 | 9 | Hub nhiều lối vào cạnh tranh (Practice/Courses/Path/Plan); ngày 2 không gợi bước tiếp rõ |
| Streak/XP/mục tiêu ngày không áp lực | streak tách khỏi mục tiêu, 3 cường độ, freeze tự động (đã có trên main) | 7 | 9 | Mục tiêu tính theo lượt ôn, chưa theo phút/XP; chưa "sửa chuỗi" bằng bài ngắn |
| Cảm giác tiến bộ | Màn cuối: XP, vòng %, từ cần ôn; **15/12: "Tuần này bạn đã nhớ {n} từ mới" (`lesson/ui.js` `lsn-wkw`)** | 7 | 9 | Chưa "từ mới biết nói được câu gì" |
| Âm thanh/animation nhẹ | Sfx correct/wrong/win, lesson-fx; **15/12: haptic (`game.js` HAPTIC, tắt `vb.haptics`), reduced-motion ở lesson-fx/firstlesson** | 8 | 8 | Chưa kiểm reduced-motion bằng E2E |
| Onboarding → bài đầu | welcome → setup → Bài 1 ≤ 5 chạm (P1-11); **15/12: thử nghiệm fl60 50/50 – bài 60 giây trước setup (docs/specs/welcome.md §Thử nghiệm fl60)** | 7 | 9 | Chờ số D1/first_win theo nhóm (≥ 14 ngày) để giữ/gỡ |

## 3. Top 10 PR nhỏ (xếp theo tác động D1/D7 + đầu ra nói/viết)
Mỗi mục: 1 PR, ship 100% + kill switch (cờ `vb.flag.*`), i18n 15 ngôn ngữ, lazy chunk, đo bằng retention events (xem §4).

| # | PR | Tác động | Đo |
|---|---|---|---|
| 1 | **CI walkthrough** `learn-walk` (Playwright, người mới: welcome→bài đầu→ôn→ngày 2, ảnh + chấm theo bảng §2, 390/1280px) | Chốt điểm thật, chặn thoái lui | job xanh + báo cáo artifact |
| 2 | **Bài đầu 60 giây** trước setup: 5 thẻ nhận diện + 1 câu nói, rồi mới hỏi mục tiêu/trình độ | D1 | `ob_first_lesson_done`, D1 |
| 3 | ~~Mục tiêu ngày tách khỏi streak + cường độ~~ → **ĐÃ CÓ trên main (kiểm 27/11 trên code):** chuỗi = có XP/ôn thẻ trong ngày (`Core.Stats.streak`, `retention.js` helpHtml) KHÔNG phụ thuộc `dailyGoal`; 3 cường độ nhẹ/đều/tăng tốc ở `onboard.js` + `GOALS` ở `retention.js`; đóng băng tự động; lời nhắc không dọa. **Còn lại (gộp vào #8):** mục tiêu đo bằng *lượt ôn* chứ chưa theo *phút/XP*; chưa có "sửa chuỗi bằng 1 bài ngắn" | – | – |
| 4 | **Bài mini 3 phút** ("Ôn nhanh 3 phút"/"1 tình huống") ngay trên Hôm nay | D1–D7 người bận | `mini_start/done` |
| 5 | ~~Hội thoại vào luồng ngày~~ → **ĐÃ CÓ:** `tracks.js` đặt "Hội thoại ngắn"/"Cuộc gọi luyện nói" vào Ngày N, màn nhận xét độ trôi chảy sau cuộc gọi, nút loa nghe lại. **Đã làm thêm (#2285):** chạm loa lần 2 = nói chậm. Còn: nghe-hiểu hội thoại ngắn có câu hỏi | – | – |
| 6 | ~~Ôn sửa lỗi cuối bài~~ → **ĐÃ CÓ:** `lesson/engine.js` xếp lại câu sai (maxRetry 2), gắn nhãn "↺ Lỗi cũ", câu sai ghi vào SRS | – | – |
| 7 | **Thích ứng giữa các ngày**: ước năng lực theo kỹ năng (nghe/đọc/nói/viết) từ log câu → chọn độ khó/dạng ngày kế (Birdbrain-lite, logistic nhẹ client-side) | D7, đầu ra | `acc_by_skill`, drop-off bài |
| 8 | ~~Màn tiến bộ cụ thể~~ → **phần lớn ĐÃ CÓ:** màn kết bài (`espr.js`/`lesson/ui.js`) có lịch tuần (`lsn-week`), danh sách từ vừa học (`lsn-learned`), "Ngày mai ôn N từ" (`lsn-tmr`), XP/chuỗi. Còn nhỏ: dòng "tuần này nhớ N từ (độ nhớ ≥ mục tiêu)" | – | – |
| 9 | ~~Giải thích mọi câu sai~~ → **ĐÃ CÓ:** nút "Vì sao?" (`lesson/ui.js` explain) + 💡 Hiểu sâu. Còn: kiểm độ phủ theo loại lỗi (chính tả/nghĩa/từ loại/nghe) bằng walkthrough | – | – |
| 10 | ~~Haptic + âm + reduced-motion~~ → **ĐÃ CÓ:** `game.js` HAPTIC/buzz (chỉ chạm, tôn trọng tắt tiếng), 115 chỗ prefers-reduced-motion. Còn: kiểm bằng walkthrough | – | – |

Ghi chú: "sửa chuỗi nhẹ" (đứt chuỗi → khôi phục bằng 1 bài ngắn, không phạt) đưa vào PR #3 nếu còn dư ngân sách; theo Decision Lab, tránh gây áp lực.

## 4. Đo lường
Sự kiện retention tối thiểu (ẩn danh, đã có `core` tracking cần kiểm tên): `ob_first_lesson_done`, `session_start/finish` (+ thời lượng), `goal_set`, `mini_*`, `dialog_done`, `explain_open`. Báo hàng tuần: D1/D7 theo nhóm cờ bật/tắt (kill switch cho phép A/B). Chưa kiểm: tên sự kiện đang có trong code → PR #1 liệt kê.

## 5. Luật mọi PR
Không cắt tính năng/test/ngưỡng; i18n 15 ngôn ngữ; ngân sách khung ≤ 380 KB gz (lazy); visual-qa + learn-flow xanh; nhân vật 2D + Stitch DS của mình; không chép tài sản Duolingo.

## 6. Cập nhật 27/11 – đối chiếu với main
Top 10 viết khi chưa soát main; sau soát: #3, #5, #6, #9, #10 đã có (chỉ còn phần nhỏ ghi trên). **Việc thật còn lại:** #1 learn-walk (đo), #2 bài đầu 60 giây (#2281), #4 bài 3 phút (#2284), #5-nhỏ nói chậm (#2285), **#7 thích ứng giữa các ngày** (chưa có ước năng lực theo kỹ năng: `git grep` không thấy), **#8 màn tiến bộ cụ thể** (chỉ có lịch tuần; thiếu "nhớ N từ tuần này"), mục tiêu ngày theo phút/XP. Bài học: luôn `git grep` main trước khi viết PR.

### Kết luận rà soát 2 (27/11, sau #8)
Sau khi `git grep` main: **chỉ #7 (thích ứng giữa các ngày) là khoảng trống lớn thật**; #8 còn 1 dòng nhỏ. Dữ liệu retention (`docs/specs/retention-1211.md`): D1 ≈ 16 % dù phiên đầu dài hay ngắn → điểm rơi là *lý do quay lại ngày mai*, không phải thiếu tính năng. Vì vậy KHÔNG thêm PR đoán mò để đủ 10: chờ #2278 merge → dispatch `Learn walk` → chọn PR kế theo điểm đo (ứng viên: #7, dòng "tuần này nhớ N từ", nghe-hiểu hội thoại có câu hỏi, mục tiêu theo phút/XP, nhắc giờ học riêng sau bài đầu).

### Đo 15/12
#2 bài 60 giây đã gỡ có chủ đích (P1-11, docs/specs/welcome.md: Welcome → Bài 1 thật ≤ 5 chạm); #4 bài 3 phút và #7 thích ứng (`skill-acc.js`) đã có nhưng **chưa đo** → thêm `mini_start/mini_done` (study.js, chỉ `?mini=1`) và `acc_ease/acc_ok/acc_push` (path-day.js) vào `hab:` (hit.js HAB_EV, 1 lượt/máy/ngày, chỉ số đếm). Kiểm: `scripts/test/skill-acc.mjs`.

### Đo 15/12 (2) – bỏ ngang
Rà main theo giao việc mới: D1/D7 theo nhóm cờ đã có (`web/js/d0.js` → `d0_day`), bài đầu (`first_win`, `fw_d1/fw_d7`, `onb_*`), #4/#7 đã đo (trên). Thiếu duy nhất: **bỏ ngang bài học** → `lsn_start/lsn_done/lsn_quit` (`lesson/ui.js`, quit = rời route hoặc đóng trang khi chưa xong; 1 lượt/máy/ngày; tắt `vb.flag.lsnHab=0`). Tỷ lệ bỏ ngang ≈ quit/start. Kiểm: `scripts/test/skill-acc.mjs`.
