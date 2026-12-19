# Native iOS/Android – bảng parity thật (19/12/2026)

> TL;DR: 22/31 mục parity đã xong (cả Swift + Kotlin có test); còn 9: P10 Thi, P11 Me, C06 nhắc, C07 widget, C12 AI trên máy, C13 quảng cáo, C14 cập nhật, C15 chia sẻ/đánh giá, C16 ngôn ngữ đích khác. Bản Capacitor (App Store 1.0, Play 1.0.1) vẫn là bản live tới khi 31/31 xong + TestFlight/Play internal chạy thật + owner ký. Phần "dữ liệu dùng chung" của C06 (vectors nhắc) đã có; việc còn lại phần lớn cần Mac/CI iOS/Android và quyết định owner.
> Đọc khi: chọn việc tiếp theo cho `native/`, hoặc báo tiến độ #17 ROADMAP-17-12. Nguồn máy đọc: `native/shared/parity.json`; spec: `docs/specs/native-apps.md`; gác: `scripts/test/native-parity.mjs` (đỏ khi route web chưa thuộc mục nào hoặc mục `done` thiếu `testParityP##`/`parity_P##`).

## Đếm
Bản "29 mục" trong roadmap là số cũ: `parity.json` nay có **31** (P01–P14 route web, C01–C17 năng lực xuyên suốt; 76 route web → 31 mục). Trạng thái đo bằng `node scripts/test/native-parity.mjs`: **xong 22/31**.

## Đã ngang web (22)
P01 khung 5 tab · P02 Today · P03 trình học bài · P04 ôn FSRS · P05 từ vựng/từ điển · P06 nghe/đọc · P07 nói/phát âm · P08 gọi Ama/Carlos · P09 viết/ngữ pháp · P12 video · P13 mediation · P14 phiên dịch · C01 đăng nhập · C02 offline+sync · C03 migration từ Capacitor · C04 âm thanh · C05 giáo viên 2D · C08 deep link · C09 haptics · C10 i18n 15 ngôn ngữ+RTL · C11 giao diện sáng/tối · C17 onboarding.

## Còn thiếu (9) – mức khó và việc dùng chung làm trước được
| Mục | Còn thiếu | Khó | Làm được không cần Mac/store? | Ghi chú |
|---|---|---|---|---|
| P10 Thi (readiness, mock, CBT, placement, TOEIC/TOEFL/IELTS/Cambridge, 11 route) | Cả mục | Cao (nhiều màn, đề dài) | Một phần: vectors/gói đề từ JS web (`gen-placement.mjs` đã có phần placement) | Mốc M5; lớn nhất |
| P11 Me (stats, streak+freeze, league, cài đặt, báo lỗi, liên hệ, lớp, handoff, welcome; 10 route) | Cả mục | Trung bình–cao | Một phần: vectors thống kê/streak từ `core.js`, league = gọi `/api/league` | Phụ thuộc C06/C13/C15 (màn cài đặt) |
| **C06 Nhắc học** | Lên lịch hệ thống (UNUserNotificationCenter/AlarmManager) + FCM/APNs + màn hỏi quyền | Trung bình | **Logic thuần xong cả hai nền tảng:** `LKCore/Remind.swift` + `core/remind/Remind.kt`, test vectors `remind.json` (`RemindVectorTests`, `RemindVectorsTest`; Swift đã chạy khớp 100 % ở UTC và New_York) | Còn: nối lịch hệ thống, bảng chữ `tplText` → strings 15 ngôn ngữ, FCM cần khóa của owner; chưa đánh dấu `done` |
| C07 Widget (WidgetKit, Glance) | Cả mục | Trung bình | Một phần: dữ liệu "từ trong ngày + chuỗi" từ gói nội dung | Cần target mới (XcodeGen) + Glance; ảnh duyệt |
| C12 AI trên máy (Apple Foundation Models/Translation; Gemini Nano; fallback `/api/ai`) | Cả mục | Cao (API thiết bị, phần cứng) | Không (cần thiết bị) | Giữ tầng fallback `/api/ai` trước |
| C13 Quảng cáo (AdMob, UMP đồng ý, thưởng) | Cả mục | Trung bình | Một phần: luật tần suất/trần từ `ads-reward` | Cần ID AdMob của owner; không in ID vào repo |
| C14 Nhắc cập nhật + nội dung từ xa | Thẻ "vui lòng cập nhật" (UI) + tải gói nội dung từ xa | Thấp–trung bình | **Một nửa đã có:** `flags.json` (`content_remote_enabled`, `content_max_schema`, phiên bản tối thiểu) → `Flags.swift/.kt`; **thẻ cập nhật đã viết** (`UpdatePolicy.needed(app,min)` + `UpdateCard` SwiftUI/Compose, chuỗi `ota.updateNow/Body` 15 ngôn ngữ, test Swift+Kotlin; chờ CI native); còn thiếu: gắn thẻ vào Today theo `min_supported_app` + nút mở cửa hàng, đường nạp nội dung ký | Thay OTA của web; UI cần ảnh duyệt |
| C15 Chia sẻ + hỏi đánh giá | Thẻ chia sẻ (hình thẻ 1:1/9:16, share sheet) | Thấp | **Đã xong:** hỏi đánh giá (`review-prompt.json` + `ReviewPrompt.swift/.kt`) và LIÊN KẾT/LOẠI THẺ + UTM chung web (`vectors/share.json`, `LKCore/ShareLink.swift`, `core/share/ShareLink.kt`, `native-share.mjs`); thiếu vẽ thẻ + share sheet (UI) | Khi web có kiểu mốc 7/30/100 (#4703) thì thêm vào vectors; ảnh thẻ coordinator duyệt từ báo cáo CI |
| C16 Ngôn ngữ đích khác (khóa Tây Ban Nha) | Màn học TBN native (UI) | Trung bình | **Dữ liệu xong:** `scripts/native/gen-es-pack.mjs` sinh từ `web/cpack/es`: `es-course.json` (2 597 bài tập A1–C2, 48 cuộc gọi, bảng âm, đề; 706 KB, gz 224 KB) + `es-ui-<lang>.json` ×15 (230 chủ điểm ngữ pháp, nhãn; ≤ 257 KB) lên CDN `lexkite.com/data/es/` lúc phát hành (`--out`), repo chỉ commit starter 27 KB (`content-pack/es-starter.json`); test `native-es-pack.mjs` | Chưa có: bước CI phát hành gói lên CDN, bộ đọc Swift/Kotlin + màn học (UI). Không cần Muse |

## Thứ tự đề xuất (an toàn → nặng)
1. **C06**: vectors + port logic Swift/Kotlin (xong) → nối lịch hệ thống + màn quyền (cần CI native).
2. C14, C15 (nhỏ, dữ liệu dùng chung) → C16 (nội dung).
3. P11 (vectors stats/streak) → C07 → C13.
4. P10 (lớn nhất, nhiều PR) và C12 (cần thiết bị) cuối.
5. Cuối: C03 kiểm lại migration trên bản Capacitor thật, TestFlight + Play internal, owner ký/submit (Apple LLC chưa xong). KHÔNG gửi bản build lên store từ phiên code.

## Việc chỉ owner làm
Ký + submit store · khóa FCM/APNs · ID AdMob · duyệt ảnh UI (thẻ chia sẻ, widget) · chuyển Apple cá nhân → LLC.
