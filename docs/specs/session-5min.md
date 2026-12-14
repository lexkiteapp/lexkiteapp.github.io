# Spec D1 – Phiên ngày 5 phút và vòng giữ chân (06/12/2026)

> TL;DR: App đang có ba hệ bài học chạy song song: thiết lập xong đưa người mới vào `#/day/go` (lộ trình theo ngày, dùng Học thông minh 3 chặng của `study.js`), còn nút chính ở Hôm nay mở `#/lesson/go` (`LessonEngine`, 10–14 bài tập trộn 7 dạng, ưu tiên thẻ FSRS đến hạn). Spec này chọn `LessonEngine` làm MỘT phiên ngày ≤15 bước cho cả hai lối vào, định nghĩa thành phần phiên, màn kết, luật chuỗi/XP/nhắc, sự kiện và công thức D1/D7. Brief: [beat-duolingo-plan](../plans/beat-duolingo-plan.md) D1, D2, D3, D0.

## 1. Hiện trạng (main 06/12)

| Lối vào | Đi tới | Hệ | Người mới gặp gì |
|---|---|---|---|
| Xong thiết lập (`routes.welcome`, `app.js` ~1390) | `#/day/go` | `path-day.js` → Học thông minh `study.js` (`STAGES = mcq-vi → type-listen → type-spell`, 8 từ) | 48+ bước, từ chức năng, không nói/viết (ui-audit 06/12). #3458 (U1) rút còn 13 bước cho Ngày 1 |
| Nút chính Hôm nay (ux1) | `#/lesson/go` | `lesson/engine.js` (`pickWords` → `build` → `adapt`) + `lesson/ui.js` | 5–7 từ, 10–14 bài, có nói theo, xếp câu, hàng "Lỗi cũ", kết quả → FSRS |
| Tab Ôn | `#/review` | thẻ lật FSRS | chỉ người đã có thẻ |

Hệ quả: "bài 1" của người mới và "bài hôm nay" của người cũ là hai sản phẩm khác nhau; tiến độ ngày (`pathDays`) và mục tiêu ngày (XP) được ghi ở hai nơi; 8 % người mới xong một bài.

## 2. Quyết định

1. **Một phiên ngày** dựng bằng `LessonEngine`, gọi là Phiên. Cả `#/day/go` và `#/lesson/go` mở Phiên. Không viết engine mới.
2. `path-day.js` giữ vai trò bản đồ Ngày 1, 2, 3… và danh sách hoạt động thêm của ngày (nghe, truyện, ngữ pháp nhanh, hội thoại…); chúng thành mục "Học thêm hôm nay", không còn là điều kiện để xong ngày.
3. Học thông minh của `study.js` giữ nguyên cho lối luyện tự chọn (`#/train`, bộ thẻ); không còn là bài lộ trình. Phần chọn 4 từ nội dung theo mục tiêu của #3458 được dùng lại làm nguồn từ mới cho Phiên đầu.
4. Xong Phiên = xong Ngày hiện tại của lộ trình + đạt mục tiêu ngày + giữ chuỗi.

## 3. Thành phần Phiên

Tổng ≤15 bước (không tính bản sao "Lỗi cũ", tối đa 2). Thứ tự cố định theo khối, trong khối xen kẽ, không cùng dạng 3 lần liền (luật `adapt` hiện có).

| Khối | Bước | Nguồn | Dạng (`engine.js`) | Ghi chú |
|---|---|---|---|---|
| A. Ôn | 0–3 | thẻ đến hạn sớm nhất (`pickWords` nhánh `isDue`), rồi từ tra bằng add-on | `gap`, `type`, `mean` (mỗi từ 1 bài, dạng phải tự nhớ) | 0 thẻ đến hạn ⇒ bỏ khối. >3 thẻ đến hạn ⇒ phần còn lại vào lời mời "Ôn thêm" ở màn kết |
| B. Mới | 4 thẻ giới thiệu + 1 `match` + 4 bài | 4 từ mới: Ngày của lộ trình (theo mục tiêu + trình độ, i+1); Phiên đầu dùng bộ 4 từ nội dung của #3458 | thẻ giới thiệu (ref Stitch `word-intro`: ảnh, âm tự phát 1 lần, IPA, nghĩa tiếng người học, 1 câu) → `match` cả 4 từ → mỗi từ 1 bài `gap` hoặc `type` | Không từ chức năng (a, the, of…) trong 30 ngày đầu. Từ thiếu câu ví dụ ⇒ không dùng dạng câu (luật `build` hiện có) |
| C. Dùng | 1 | 1 câu chứa từ mới | `build` (nghe xếp câu) | đề = bản dịch CÂU ([LESSON-UX-V2](../LESSON-UX-V2.md)) |
| D. Nói | 1 | cùng câu hoặc 1 từ mới | `say`; tắt nói/micro bị từ chối ⇒ `mean` | bỏ qua được, không trừ điểm, không chặn |
| E. Viết | 1 | 1 từ mới | bước mới `write`: gõ một câu ngắn có từ đó | chấm: có từ đích + ≥3 từ + AI trên máy sửa nếu có; không có AI ⇒ hiện câu mẫu để so. Bỏ qua được |

Số bước: người mới 12 (không có khối A); người có thẻ đến hạn 13–15. Đích thời gian: trung vị ≤5 phút, p90 ≤8 phút.

Thích nghi (dùng `nextKind`/`calm` hiện có, thêm 2 luật):
- Sai ≥3 trong 6 bước đầu ⇒ khối B giảm còn 3 từ mới trong phiên này.
- Đúng 100 % khối A và B ⇒ bước E đổi thành câu dài hơn (2 từ mới).

Ngày thứ 2 trở đi: 4 từ mới của hôm qua tự là thẻ đến hạn (FSRS) nên khối A luôn có nội dung; đây là lý do quay lại có thật.

## 4. Màn kết và móc ngày mai (D2)

Ref Stitch `session-end`. Thay nội dung `st/v2/lesson-complete.js` khi kết một Phiên (kết bài luyện lẻ giữ màn cũ):
1. "Hôm nay bạn đã học": đúng 3 dòng đếm thật (từ mới, câu đã xếp/nói/viết, thẻ đã ôn). Không dòng nào bằng 0 được hiện.
2. Ba chip: chuỗi (ngày), XP phiên, mục tiêu ngày %.
3. Thẻ "Ngày mai": tên Ngày kế trong lộ trình + thời lượng ước tính; công tắc "Nhắc tôi lúc HH:MM" (giờ = giờ bắt đầu phiên hôm nay làm tròn 30 phút). Bật công tắc mới gọi hộp xin quyền của hệ thống; từ chối ⇒ ẩn công tắc 7 ngày.
4. Nút chính "Xong"; liên kết phụ "Học tiếp" mở danh sách "Học thêm hôm nay" + "Ôn thêm N thẻ" nếu còn thẻ đến hạn.
5. Thẻ từ mới tự vào bộ thẻ, không hỏi (U2).

Không có: bảng xếp hạng, quảng cáo, lời mời cài app trong 3 phiên đầu.

## 5. Chuỗi, XP, mục tiêu ngày (D3)

- **Ngày tính chuỗi**: giữ nguyên luật hiện có (`Core.Streak.active`: ngày địa phương có ôn thẻ hoặc có XP; ngày đóng băng vẫn tính). Phiên xong luôn có XP nên luôn tính ngày; không đổi dữ liệu cũ.
- **XP**: theo một luật thưởng hiện có ([game-system](game-system.md)); Phiên xong cộng thưởng hoàn thành cố định; bước bỏ qua (nói/viết) không cộng, không trừ.
- **Mục tiêu ngày** mặc định = 1 Phiên. Người học đổi được 1/2/3 Phiên ở Cài đặt; hiển thị bằng số Phiên, không bằng XP.
- **Mục tiêu tuần 5/7** (cờ `wk5`): tuần có ≥5 ngày tính chuỗi ⇒ "tuần đạt"; đếm số tuần đạt liên tiếp cạnh chuỗi ngày. Nghỉ ≤2 ngày/tuần không mất tuần đạt.
- **Đóng băng**: giữ cơ chế hiện có (cộng mỗi 7 ngày, tự dùng). Không bán, không đổi quảng cáo.
- **Mất chuỗi**: dùng luồng giải cứu hiện có (`offerRescue`, `streakLost` trong `app.js`, lời an ủi `TeacherMood`). Đổi hai điểm: màn "Chào lại" có nút chính vào Phiên và không nhấn vào số ngày đã mất; điều kiện giải cứu = xong 2 Phiên trong 48 giờ, một lần mỗi 30 ngày.
- Lớp `ret` (lịch tuần, mốc 3/7/14/30…, rã băng): đo 14 ngày ở 50 % rồi lên 100 % nếu D7 không giảm.

## 6. Nhắc học

Dùng bộ lập lịch `Remind.plan` hiện có ([REMINDERS](../REMINDERS.md)): ≤1/ngày, giờ yên lặng, giãn sau 3 lần bỏ qua. Thay đổi duy nhất: (a) điểm xin quyền chuyển về màn kết Phiên đầu (mục 4.3); (b) nội dung nhắc lấy từ thẻ "Ngày mai" ("Order a drink · 3 phút" + số thẻ đến hạn), không dùng câu chung chung; (c) ngày đã xong Phiên thì không nhắc.

## 7. Sự kiện và công thức đo (D0)

Sự kiện ẩn danh qua đường `habTrack` hiện có, mỗi sự kiện kèm `flags` (chuỗi cờ đang bật) và `d` (số ngày từ lúc đăng ký):

| Sự kiện | Khi | Trường |
|---|---|---|
| `ses_start` | bước 1 hiện | `first` (0/1), `due`, `new` |
| `ses_step` | mỗi bước được chấm | `i`, `kind`, `ok`, `ms` |
| `ses_skip` | bỏ qua nói/viết | `kind` |
| `ses_done` | màn kết hiện | `steps`, `acc`, `sec` |
| `ses_quit` | thoát giữa chừng | `i`, `kind` |
| `tmr_remind_on` / `tmr_remind_deny` | công tắc nhắc | – |
| `more_tap` | "Học tiếp" | `what` |

Công thức (tính ở `functions/api/_retention.js`, theo ngày địa phương của người học):
- **Xong phiên ngày đầu** = tài khoản có `ses_done` với `d = 0` ÷ tài khoản đăng ký ngày đó.
- **D*n*** = tài khoản có ≥1 `ses_step` (hoặc câu trả lời được chấm ở màn khác) vào ngày `d = n` ÷ tài khoản đăng ký cùng ngày đã đủ *n* ngày tuổi. Báo D1, D7, D30 theo tuần đăng ký.
- **Phút/ngày** = Σ `sec` của `ses_done` + thời gian các phiên chưa xong (từ bước đầu tới bước cuối, bỏ khoảng nghỉ >90 giây), trung vị trên người hoạt động trong ngày.
- **Điểm rơi** = phân bố `ses_quit.i` và `kind` (bước nào làm người học rời).
- Mỗi chỉ số báo theo: nền tảng, ngôn ngữ giao diện, ngôn ngữ đích, và từng cờ (bật so với đối chứng 10 %).

Đích sau 30 ngày kể từ khi lên 100 %: xong phiên ngày đầu ≥40 % (nay 8 % xong 1 bài), D1 ≥30 % (21), D7 ≥22 % (16), trung vị Phiên ≤5 phút.

## 8. Cờ và phát hành

Cờ máy chủ `ses` (kill switch `ses=0`): 10 % → 50 % → 100 %, mỗi nấc ≥3 ngày và không nấc nào làm giảm "xong phiên ngày đầu". Tắt cờ ⇒ hai lối vào quay về hành vi hôm nay, không mất tiến độ (Phiên ghi `pathDays` và FSRS cùng định dạng cũ). Cờ `wk5` riêng.

## 9. Tệp và chia PR

Sau khi #3458 (U1) và U2 merge. Ba PR nối tiếp, cùng vùng BÀI HỌC rồi GIỮ CHÂN.

| PR | Mô hình | Được đụng | Cấm |
|---|---|---|---|
| 1. Phiên | S | `web/js/lesson/engine.js` (hàm mới `session(cards, opts)` gọi `pickWords`/`build`; thuần, có test), `web/js/lesson/ui.js` (thẻ giới thiệu, bước `write`, chạy theo khối), `web/cpack/lesson/**` nếu cần dữ liệu, `web/js/path-day.js` + `web/js/ux1.js` (hai lối vào gọi Phiên khi cờ `ses`), `scripts/test/lesson*.mjs` | `study.js` ngoài việc xuất hàm chọn 4 từ của #3458; xoá hoạt động nào của `path-day`; `app.js` ngoài đọc cờ |
| 2. Màn kết + nhắc | S | `web/js/st/v2/lesson-complete.js`, `brand/stitch/v2/bind/lesson-complete.json`, `web/js/retention.js` (tóm tắt ngày), `web/js/remind.js` (điểm xin quyền + nội dung), i18n | đổi lịch của người đã bật nhắc; nhắc >1/ngày |
| 3. Chuỗi + đo | S | `web/js/game.js` (mục tiêu ngày), `web/js/streak-ui.js`, `web/js/app.js` chỉ `offerRescue`/`streakLost`, `web/js/retention.js`, `functions/api/_retention.js`, `_funnel.js`, `funnel-digest.js` | đổi `Core.Streak.active`; PII; lưu nội dung trả lời |

Byte: mã mới vào gói lười `lesson`/`ret`; khung app không tăng. Chuỗi mới qua đường dịch chuẩn, 15 ngôn ngữ.

## 10. Kiểm thử và cổng

- `scripts/test/lesson.mjs`: `session()` với 0/2/10 thẻ đến hạn cho đúng số bước của bảng mục 3; không từ chức năng trong 30 ngày đầu; hạt giống cố định cho cùng kết quả; micro từ chối ⇒ không có `say`.
- `logic-invariants`: Phiên không làm mất thẻ, hạn FSRS không lùi; xong Phiên ghi `pathDays` đúng ngày.
- `journey-e2e` 15 ngôn ngữ: thiết lập → Phiên đầu ≤15 bước → màn kết → mở lại ngày hôm sau (đồng hồ giả) thấy khối A có 4 thẻ hôm qua.
- `streak-tz`: ngày tính chuỗi đúng ở UTC−12…+14; khôi phục 2 Phiên/48 giờ; tuần 5/7.
- `reminders`, `notify-ux`: xin quyền chỉ sau thao tác bật công tắc; ngày đã học không nhắc.
- `lesson-perf`: chuyển bước ≤100 ms; `size-budget` không đổi trần.
- Ảnh trước/sau (ui-audit): thẻ giới thiệu, bước viết, màn kết, màn chào lại; sáng/tối; 390 và 1280; coordinator duyệt.

## 11. Ca biên

- Người cũ đang giữa một Ngày của `path-day`: các hoạt động đã xong vẫn tính; Ngày đó xong khi họ xong một Phiên hoặc theo luật cũ, tuỳ cái nào đến trước.
- Ngôn ngữ đích khác tiếng Anh: Phiên dùng cùng cấu trúc với dữ liệu của `target.js`; dạng nào thiếu dữ liệu thì bỏ (không lấp bằng tiếng Anh). Bước viết chỉ bật khi ngôn ngữ đó có bộ sửa.
- Không có âm cho một từ: không dùng dạng nghe cho từ đó; thẻ giới thiệu vẫn hiện, nút nghe dùng giọng máy đúng giới tính nhân vật.
- Ngoại tuyến: Phiên chạy bằng dữ liệu đã đệm; bước viết rơi về so câu mẫu.
- Hết từ mới của lộ trình: khối B lấy từ đến hạn xa nhất hoặc từ tra bằng add-on; Phiên không bao giờ rỗng.
