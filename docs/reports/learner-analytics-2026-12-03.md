# Phân tích người học – 2026-12-03 (D1 lexkite-sync, ẩn danh)
> TL;DR: 270 tài khoản. D1 21 % · D7 16 % · D30 4 %. 78 % học ≥ 1 ngày nhưng chỉ 8 % xong 1 bài lộ trình. Chuỗi ngày gần như luôn gãy (91 % chuỗi hiện tại = 0, freeze chỉ 1,9 % có). Màn ôn thẻ là màn lỗi JS nhiều nhất.
> Nguồn: chỉ ĐỌC bảng `users`, `docs` (tài liệu `meta` trong gói `pack`), `reports`, `errors`, `vid_attr`; tổng hợp trong bộ nhớ, không xuất email/id/tên. Ngày học = khóa `game.days` (ngày địa phương máy người học).

## 1. Người dùng
| Nền tảng | Tài khoản |
|---|---|
| web (PWA + add-on, **không tách được**) | 191 |
| ios | 41 |
| android | 38 |

Quốc gia (top): VN 50 · FR 44 · US 13 · SA 12 · JP 10 · SG 9 · ID 6 · DE/TW 5 · không rõ 54.
**Ngôn ngữ giao diện không được lưu theo tài khoản** (chỉ khách ẩn danh `vid_attr` từ 1/11: en 69 · ko 12 · zh 9 · vi 5 · khác 4).

## 2. Retention (theo tuần đăng ký, dựa trên ngày học)
D1 = học đúng ngày sau đăng ký · D7/D30 = có học từ ngày thứ 7/30 trở đi. Chỉ tính nhóm đã đủ tuổi.
| Tuần | n | D1 | D7 | D30 |
|---|---|---|---|---|
| 10-12 | 3 | 0/3 | 3/3 | 1/3 |
| 10-19 | 23 | 3/23 | 2/23 | 1/23 |
| 10-26 | 37 | 9/37 | 6/37 | 1/37 |
| 11-02 | 31 | 11/31 | 5/31 | 0/7 |
| 11-09 | 31 | 4/31 | 11/31 | – |
| 11-16 | 49 | 9/49 | 3/49 | – |
| 11-23 | 45 | 7/45 | 1/23 | – |
| 11-30 | 29 | 8/20 | – | – |
| **Tổng** | 248 | **51/239 = 21 %** | **31/197 = 16 %** | **3/70 = 4 %** |

## 3. Chuỗi ngày (210 người đã học ≥ 1 ngày)
| Số ngày học | Người | Chuỗi hiện tại trung vị | Chuỗi ≥ 2 |
|---|---|---|---|
| 1 | 128 | 0 | 0 |
| 2–3 | 51 | 0 | 4 |
| 4–7 | 18 | 0 | 2 |
| 8–14 | 10 | 0 | 2 |
| 15+ | 3 | 1 | 1 |
Chuỗi hiện tại = 0: **91,4 %**. Trong người học ≥ 2 ngày, **86,6 % đã gãy chuỗi**. Có ngày nghỉ giữa: 25,7 %. **Đang có freeze 1,9 %; từng dùng freeze 4,8 %.**
`stats.days` lệch `game.days` ở **66 %** người → trang quản trị (tính studyDays/streak từ `stats.days`, theo ngày UTC) hiển thị sai.

## 4. Mức dùng tính năng (248 người có dữ liệu)
| Tính năng | % người dùng | Trung vị (người có dùng) | Tổng |
|---|---|---|---|
| Bài luyện (quizzes) | 76,2 | 7 | 3054 |
| Từ mới | 47,2 | 10 | 3131 |
| Ghép cặp | 40,7 | 1 | 490 |
| Ôn thẻ (reviews) | 33,5 | 36 | 5448 |
| Nói (từ đã nói) | 26,2 | 11 | 2392 |
| Ngữ pháp (bài) | 21,8 | 1 | 116 |
| Thi/kiểm tra | 16,1 | 1 | 44 |
| Tra từ | 12,9 | 2 | 164 |
| Đọc – bộ đếm `total.readings` | 10,1 | 1 | 50 |
| Nghe (bài, `listenDone`) | 9,7 | 1 | 34 |
| Bài lộ trình (unit) | 8,5 | 2 | 92 |
| Phát âm (bài) | 6,5 | 3 | 80 |
| Dạng câu hỏi (rtype) | 4,8 | 1 | 14 |
| Đọc – bài xong `readDone` | 2,4 | 1 | 9 |
Hai bộ đếm đọc lệch nhau (10,1 % so với 2,4 %); nghe chỉ có tập bài xong, **không có phút nghe**.

## 5. Phễu onboarding
Tài khoản 270 → xong onboarding 209 (77 %) → kiểm tra trình độ 114 (42 %) → học ≥ 1 ngày 210 (78 %) → **xong 1 bài lộ trình 21 (8 %)** → học ≥ 2 ngày 82 (30 %) → ≥ 7 ngày 15 (6 %).

## 6. Sức khỏe đồng bộ
22/270 tài khoản (8 %) **không có tài liệu đồng bộ nào**; 4 trong số đó đã đồng bộ ≥ 2 lần (lỗi ghi thật). Mọi tài khoản có dữ liệu đều dùng gói `pack` (shard 0).

## 7. Báo lỗi & lỗi JS (30 ngày)
Báo lỗi (14, không spam): `lesson/go` 11 · path 1 · listening 1 · home 1; loại: nội dung 6 · lỗi 5 · âm thanh 3.
Lỗi JS (số lần): review `Cannot set properties of null (textContent)` 96 + `currentTarget … "Đã lưu"` 15 · `Re is not a function` practice 61 + lesson 20 · settings `INTERNAL ASSERTION FAILED: Pending promise was never set` 33 · dictation `speechSynthesis is not defined` 13 + `M_ID` 10 · welcome IndexedDB `without an in-progress transaction` 11 · regex `invalid group specifier` 7 · library `#tCount` null 7 · practice `.sp` 6 · lesson `log[h].sent` 5.

**Theo dõi lỗi #/review (P1-11 review-errors, đọc D1 `errors` 04/12 ~23:00 UTC, chỉ đọc):** sau bản sửa #2882 (deploy 03/12 09:16 UTC) còn 2 dòng: `Cannot set properties of null (textContent)` tại `study.js:335` (n = 47, lần cuối 03/12 11:05 UTC) và Safari `a.currentTarget.textContent="✓ "+t("Đã lưu")` (n = 12, lần cuối 03/12 16:30 UTC). Cả hai đều là mã TRƯỚC bản sửa (dòng 335 và mẫu `currentTarget.textContent` không còn trong `study.js` hiện tại) → bản cũ còn chạy trong bộ nhớ đệm / app di động. Từ 04/12 00:00 UTC: **0 lỗi route review**. Cột `ver` trống nên chưa tách được bản cũ: từ PR này lỗi JS gửi `ver` = nền tảng + mã băm `app.js`. Mốc đóng: 0 lỗi review tới 10/12 (7 ngày sau deploy).

## 8. Bộ đếm bất thường
Không bộ đếm nào toàn 0, nhưng: `readDone` gần 0 so với `readings`; không có phút nghe; không có ngôn ngữ UI và nền tảng add-on theo tài khoản; `stats.days` không khớp `game.days`.

## Top 10 (người bị ảnh hưởng × mức nặng)
| # | Vấn đề | Ảnh hưởng | Hướng sửa |
|---|---|---|---|
| 1 | Học xong buổi đầu nhưng không vào lộ trình: 8 % xong 1 bài, 128 người chỉ học 1 ngày | ~190 người · rất nặng | Sau onboarding mở thẳng Bài 1 (kiểm tra trình độ tùy chọn sau); màn kết luôn có "Bài tiếp" |
| 2 | Chuỗi gãy gần như 100 %, freeze 1,9 % | ~190 · nặng | Tặng 1 freeze tuần đầu, tự áp khi lỡ ngày, nối lại chuỗi ≤ 48 h, nhắc theo giờ địa phương |
| 3 | Retention D1 21 % / D7 16 % / D30 4 % | toàn bộ · nặng | Nhắc học (push/email) giờ địa phương + màn "Chào mừng quay lại" 5 phút; đo D1/D7 trong admin |
| 4 | Lỗi JS màn Ôn thẻ (111 lần) | ~83 người dùng ôn · nặng | Chặn null ở nút Lưu/đếm sau khi rời màn (đã unmount) + test |
| 5 | `Re is not a function` luyện/bài học (81 lần) | ~190 · nặng | Lỗi tải lười thứ tự module; bọc chờ module + test |
| 6 | Admin hiển thị studyDays/streak sai (66 % lệch, ngày UTC) | quản trị · vừa | Tính từ `game.days` theo ngày địa phương (PR streak) |
| 7 | Không ghi ngôn ngữ UI + nền tảng add-on theo tài khoản | phân tích · vừa | Gửi `lang`, `plat=ext` khi đồng bộ → cột `users.lang` |
| 8 | Bộ đếm đọc lệch, thiếu phút nghe | ~25 · vừa | Thống nhất đếm đọc; thêm phút/bài nghe (PR bộ đếm) |
| 9 | 8 % tài khoản không có dữ liệu đồng bộ | 22 · vừa | Lần theo luồng đẩy lần đầu (PR synced docs) |
| 10 | Lỗi settings (đăng nhập 33), welcome IndexedDB (11), dictation `M_ID` (10) | ~30 · vừa | Bắt lỗi popup đăng nhập, mở giao dịch IDB đúng, guard dữ liệu dictation (âm thanh: phiên Kokoro) |
