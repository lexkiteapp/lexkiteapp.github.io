# Bản đồ màn mẫu Stitch cho vòng học (06/12/2026)

> TL;DR: Lexkite đã có MỘT design system (Lexkite Kit) và ref Stitch cho 9/11 màn chủ yêu cầu; 7 màn đã dựng vào app có cổng so ảnh. Không vẽ lại màn nào đã PASS. Hôm nay chỉ vẽ 4 màn còn thiếu: giới thiệu từ, cuối phiên, thư viện đề Cambridge, làm bài Cambridge. Tài liệu này là bảng tra: màn nào → id Stitch nào → đã dựng chưa → brief nào dùng. Nguồn trạng thái máy đọc vẫn là `docs/stitch-coverage.json`.

## 1. Design system

| Mục | Giá trị |
|---|---|
| Tên | Lexkite Kit (sáng: Bright Day; tối: Tactile Night) |
| Project chính (key1) | `7268539912208977707`, asset `assets/1b7a8a3d3d52404bb332d9ba3f783547` |
| Project phụ | key2 `10804635390057604965`, key3 `18075333702575270507` (cùng khối prompt hệ thống, `docs/DESIGN-SYSTEM.md` §5d) |
| Token nguồn | `brand/tokens.json` → `scripts/build-tokens.mjs` |
| Công cụ vẽ | `scripts/stitch/batch.mjs` (MCP `generate_screen_from_text` quá giờ, không dùng) |
| Cách dựng vào app | `docs/STITCH-V2-PORT.md` (bind + cổng `diff:<màn>`) |

Không tạo design system thứ hai. Khoá API nằm ngoài repo; không ghi vào tệp, log hay PR.

## 2. Mười một màn chủ yêu cầu

Id rút gọn 8 ký tự (sáng, tối); id đầy đủ ở `brand/stitch/v2/.index.txt`.

| # | Màn | Ref | Trạng thái trong app | Cổng | Việc còn lại |
|---|---|---|---|---|---|
| 1 | Bài đầu – câu hỏi | `lesson-question` e085ef84, ddf7a88a | đã dựng | `diff:lesson` | không |
| 1b | Bài đầu – giới thiệu từ | `word-intro` 2e778aee (**mới**, chỉ sáng) | chưa có ref trước hôm nay; bài đầu #3458 dùng khung cũ | chưa | §3, brief S1 |
| 1c | Bài đầu – xếp câu / gõ / sai | `lesson-v2` build 394a6c72, type 7f85a69a, wrong d227b283 (+ tối) | ref đã duyệt 06/12 | chưa | brief S2 |
| 2 | Hôm nay | `today` 161ef34e, 30b0c1ef; người mới `today-new` a4e2a4cd, fc5ac0e3 | đã dựng (cờ ux1) | `diff:home` | không |
| 3 | Lộ trình | `path` 8d1f597a, 9fa7728b; `vpath` 67867976, 9eafa7ce | path đã dựng; vpath mới là ref (lô A1) | `diff:home` | vpath: theo lô A1 hiện có |
| 4 | Thẻ từ | `dict` (khung v2.1), thẻ mục từ trong `word-intro` | đầu trang từ điển đã dựng; thẻ mục từ còn khung cũ | `diff:dict` | brief S1 dùng chung thẻ với 1b |
| 5 | Ôn SRS | `review` 8a4b46cf, d99cb2ce | đã dựng | `diff:review` | không |
| 6 | Thư viện từ | `library` 912dd5e3, 8a6bfda4; `vocab-hub` 66a8a4f8, 95826e15 | đã dựng | `diff:library`, `diff:vocab-hub` | không |
| 7 | Thư viện đề Cambridge | `cambridge-hub` d7ed8bf0 (**mới**, chỉ sáng) | chưa có màn riêng; hub thi thử chung `tests` 39a612e2 đã dựng | chưa | §3, brief S3 |
| 7b | Làm bài Cambridge | `cambridge-paper` 9ef89355 (**mới**, chỉ sáng) | chưa | chưa | §3, brief S3 |
| 8 | Hồ sơ | `me` 6bb9884c, 240decab | đã dựng | `diff:me` | không |
| 9 | Chuỗi ngày | `streak` dd88917b, 3f5c8fc5; popup `streak-modals` de7e0c9b, 68f5bb99 | trang đã dựng; popup mới là ref (lô A8) | `diff:streak` | popup: theo lô A8 |
| 10 | Cuối phiên | `session-end` 266b846e (**mới**, chỉ sáng); cũ `lesson-complete` 55d0558e, d63ad24f đã dựng | màn mới thay cho phiên 5 phút | chưa | §3, brief S4 |
| 11 | Add-on | 5 ref PASS có sẵn + 5 ref mới | chưa dựng | chưa | [addon-design](../specs/addon-design.md) |

Kết luận: phần thiếu không nằm ở Stitch mà ở khâu dựng. 33 bề mặt trong `stitch-coverage.json` có ref nhưng chưa dựng; ưu tiên theo vòng học là 1b, 1c, 10, rồi 7.

## 3. Bốn màn mới

Vẽ 06/12 bằng `batch.mjs`, MOBILE 390 px, bản sáng. Prompt nguyên văn, `html` và `png`: thư mục ghi chú chung `app-stitch-a/` (`queue-app.json`).

| Màn | Id | Project | Nội dung | Sửa khi dựng |
|---|---|---|---|---|
| `word-intro` | `2e778aeead97429db446b0683ba074b1` | key2 | ảnh nghĩa, từ, IPA, nghe, nghĩa, một ví dụ, nút Tiếp | không |
| `session-end` | `266b846efa5c48b19fcaae1fa5701661` | key2 | số từ đã học, XP, chuỗi, tuần 5/7, nút chính + nút phụ | không |
| `cambridge-hub` | `d7ed8bf0c6ed4c62aa4243bcf9db5be0` | key1 | chip A2 Key–C2 Proficiency, tiến độ, thẻ Test 1–4 với trạng thái từng paper | bỏ khung nét đứt rỗng dưới thanh tiến độ; nút "Continue" dùng CTA cam đặc theo token (ref ra gradient đỏ–cam) |
| `cambridge-paper` | `9ef8935599724299a344a4d952f2de57` | key1 | đầu trang Part/đồng hồ, đoạn văn có chỗ trống, 4 lựa chọn, thanh số câu | nút Check dùng CTA cam đặc theo token |

**Duyệt 06/12 (coordinator thay chủ):** 4 màn trên và `lesson-v2` build/type/wrong được duyệt. Ghi chú bắt buộc khi dựng:
- Nút Done/Continue/Check: CTA cam đặc theo token, bỏ gradient.
- Bỏ khung nét đứt rỗng.
- Ô vuông nét đứt cho ảnh/nhân vật trong ref là chỗ giữ cho ảnh từ và nhân vật thật; không dựng khung rỗng. Dùng ảnh từ có sẵn; từ thiếu ảnh thì ẩn cả khối.

Luật dựng: chữ thật qua `t()` cho 15 ngôn ngữ; số liệu thật; bỏ mọi phần Stitch tự thêm ngoài mô tả; "Cambridge English" chỉ dùng làm tên kỳ thi, không dùng logo hay nhận diện của tổ chức đó.

## 4. Brief giao việc

Mỗi brief một PR, mô hình S (Sonnet), vùng tệp không chồng nhau. Ảnh sáng/tối trong PR; coordinator duyệt.

**S0 – Nhập ref (làm trước, một PR nhỏ).** Chép `html` + `png` của 4 màn từ `app-stitch-a/` vào `brand/stitch/v2/app/session/` (`word-intro`, `session-end`) và `brand/stitch/v2/app/cambridge/` (`hub`, `paper`); thêm dòng `.index.txt` kèm id và project; áp các sửa ở §3 vào `html` bằng `stitch-render`; sinh bản tối bằng `scripts/stitch/dark-from-light.mjs` rồi `qc-pick.mjs`; thêm 3 mục `status: "ref"` vào `docs/stitch-coverage.json` (`word-intro`, `session-end`, `cambridge`). Xong khi `stitch-refs-qc`, `stitch-theme-lint`, `stitch-sync-palette --check` xanh. Không sửa `web/**`.

**S1 – Thẻ giới thiệu từ.** Dựng `word-intro` thành một khuôn dùng cho bước giới thiệu từ của `study.js runLearn` và thẻ mục từ ở `#/dict`. Tệp: `brand/stitch/v2/bind/word-intro.json`, `web/js/study.js` (chỉ khối vẽ thẻ giới thiệu), cổng `diff:word-intro`. Chờ #3458 merge (cùng `study.js`). Xong khi cổng so ảnh xanh ở sáng/tối, 390 và 1280 px.

**S2 – Bài học v2.** Đã duyệt 06/12 (build, type, wrong); S0 ghi quyết định vào `brand/stitch/v2/app/lesson-v2/.index.txt`. Dựng `build`, `type`, `wrong` vào khung bài học; tên nút lộ trình trong ref `home` là bịa, ánh xạ về `pathPlan` thật; dòng "Answers auto-saved" chỉ hiện khi đúng. Sau S1.

**S3 – Cambridge.** Dựng `cambridge-hub` làm trang `#/tests` nhánh Cambridge (chip cấp độ, thẻ đề, trạng thái paper lấy từ dữ liệu làm bài thật) và `cambridge-paper` cho khung làm bài Use of English. Tệp mới `web/js/cambridge-hub.js`, bind tương ứng, cổng `diff:cambridge-hub`, `diff:cambridge-paper`. Không đổi nội dung đề. Độc lập với S1/S2.

**S4 – Cuối phiên.** Thuộc PR 2 của [session-5min](../specs/session-5min.md) §9: dựng `session-end` thay màn hoàn thành khi cờ `ses` bật; cổng `diff:session-end`. Màn `lesson-complete` cũ giữ cho đường không có cờ.

Thứ tự: S0 → (S1 ∥ S3) → S2 → S4. Trần: mỗi PR không tăng byte của lô khởi động; mã mới nạp lười theo route.
