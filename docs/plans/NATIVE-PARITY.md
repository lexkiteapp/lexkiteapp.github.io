# Parity web ↔ iOS ↔ Android – bảng đầy đủ + lát việc (21/12/2026)

> TL;DR: đo trên `main` 551f799: **22/31** mục `native/shared/parity.json` đã `done` (Swift + Kotlin đều có test parity); còn 9: P10 Thi, P11 Me, C06 nhắc học, C07 widget, C12 AI trên máy, C13 quảng cáo, C14 cập nhật, C15 chia sẻ/đánh giá, C16 ngôn ngữ đích. Việc còn lại chia **34 lát ≤ 1 ngày** (§3), xếp theo giá trị người học ÷ độ khó; lát "V" (vector thuần, không SDK) làm trước để hai nền tảng port song song không lệch. Ba lát V đã có PR kèm tài liệu này: C13-V quảng cáo, P11-V1 XP/cấp/nhiệm vụ/huy hiệu, C07-V nguồn từ widget. C06-V (nhắc học) nằm ở nhánh `claude/native-parity`, chưa vào main.
> Đọc khi: chọn việc tiếp theo cho `native/` (phiên native-android, engage-duo, iOS), hoặc báo tiến độ native. Nguồn máy đọc vẫn là `native/shared/parity.json` + gác `scripts/test/native-parity.mjs`; spec: [../specs/native-apps.md](../specs/native-apps.md). Tài liệu này chỉ thêm lớp "tính năng → lát việc", không lặp spec.

## 1. Cách đo (lặp lại được)
- Mục + trạng thái: `node scripts/test/native-parity.mjs` → `76 route web → 31 mục; xong 22/31`. `done` = có `testParity<ID>` (XCTest) **và** `parity_<ID>` (JUnit).
- Vector dùng chung: `ls native/shared/gen/vectors` (19 tệp trên main). Logic web chưa có vector = chưa port được an toàn (luật spec §3).
- Mã native: iOS `LexkiteKit` 201 tệp Swift nguồn, 56 tệp test; Android 169 tệp Kotlin nguồn ngoài `app` (`core` 81, `feature-vocab` 39, `feature-skills` 12, `feature-speak` 11…), 43 tệp test ở `app/src/test`. Android `feature-me` và `feature-today` mới 2 tệp mỗi module.
- PR mở: phiên này không gọi được GitHub API (sandbox chặn mạng) → cột "PR" chỉ ghi nhánh đã thấy trong `git for-each-ref refs/remotes`; coordinator đối chiếu số PR khi merge.

## 2. Bảng parity theo tính năng
Ký hiệu: ✅ xong cả hai nền tảng (test parity) · 🟡 có một phần · ⬜ chưa có · V = đã có vector dùng chung.

### 2a. Route web (P01–P14, 76 route)
| Mục | Tính năng web (route) | iOS | Android | Vector | Còn thiếu |
|---|---|---|---|---|---|
| P01 | Khung 5 tab, top bar, Back/X (`#/home #/vocab #/skills #/skill #/tests #/me`) | ✅ | ✅ | `frame.json` | – |
| P02 | Today: bản đồ lộ trình, mục tiêu ngày, chuỗi, XP (`#/train #/path #/day #/tracks #/course #/courses`) | ✅ | ✅ | `lesson.json` (plans) | – |
| P03 | Trình học bài 9 dạng câu, truyện, màn kết (`#/lesson`) | ✅ | ✅ | `lesson`, `scoring`, `rewards` | – |
| P04 | Ôn FSRS-5, luyện tập, hàng lỗi, bộ thẻ (`#/review #/practice #/mistakes #/deck`) | ✅ | ✅ | `scoring`, `vocab` | – |
| P05 | Từ điển, thẻ từ, thư viện, động từ, cụm từ… (11 route) | ✅ | ✅ | `vocab`, `vimg` | – |
| P06 | Nghe/đọc: chính tả, nghe, thi nghe, đọc (6 route) | ✅ | ✅ | `skills` | – |
| P07 | Nói/phát âm: speak, speaking, pron, say, reflex, rtype, roleplay, handsfree | ✅ | ✅ | `speak` | – |
| P08 | Gọi Ama/Carlos (`#/call`) | ✅ | ✅ | `call`, `rig` | – |
| P09 | Viết/ngữ pháp (10 route) | ✅ | ✅ | `write`, `learn` | – |
| **P10** | **Thi**: readiness `#/goal`, `#/mock`, `#/cbt`, `#/placement`, TOEIC (`#/toeic #/toeic-r #/toeic-sw #/toeic-test`), TOEFL (`#/toefl #/toefl-p`), `#/cambridge` | 🟡 placement | 🟡 placement | chỉ `placement` | 10/11 route: readiness, mock, CBT, TOEIC ×4, TOEFL ×2, Cambridge |
| **P11** | **Me**: `#/stats`, `#/streak` (+freeze), `#/league`, `#/settings`, `#/report`, `#/contact`, `#/resources`, `#/class`, `#/handoff`, `#/welcome` | 🟡 cài đặt, tài khoản, welcome | 🟡 cài đặt (2 tệp) | `rewards` (+ `game` lát P11-V1) | stats, streak/freeze, league, report, contact, resources, class, handoff |
| P12 | Học từ video YouTube (`#/watch`) | ✅ | ✅ | `watch` | – |
| P13 | Mediation (`#/mediate`) | ✅ | ✅ | `mediate` | – |
| P14 | Phiên dịch hai người (`#/interpret`) | ✅ | ✅ | `interpret/phrases.json` | – |

### 2b. Năng lực xuyên suốt (C01–C17)
| Mục | Năng lực | iOS | Android | Vector | Còn thiếu |
|---|---|---|---|---|---|
| C01 | Đăng nhập Firebase Google/Apple, khách, xóa tài khoản | ✅ | ✅ | – | – |
| C02 | **Offline + đồng bộ** (SwiftData/Room, Drive appData chính, D1 dự phòng, merge 2 chiều) | ✅ | ✅ | `sync`, `contract.json` | – |
| C03 | Migration từ bản Capacitor | ✅ | ✅ | `migration` | Kiểm trên bản store thật trước khi thay (owner) |
| C04 | Âm thanh Kokoro CDN, gói offline, TTS máy | ✅ | ✅ | `audio` | – |
| C05 | Giáo viên 2D (port TeacherRig) | ✅ | ✅ | `rig`, `teach/` | – |
| **C06** | **Thông báo**: lịch nhắc cục bộ + FCM/APNs, hỏi quyền mềm, ≤ 1/ngày, giờ yên lặng | ⬜ | ⬜ | `remind` (nhánh `claude/native-parity`, chưa merge) | Port luật + lập lịch + FCM |
| **C07** | **Widget** từ mỗi giờ + chuỗi/mục tiêu (WidgetKit, Glance) | ⬜ | ⬜ | `widget` (lát C07-V) | Port nguồn từ + target widget + ảnh duyệt |
| C08 | Deep link `lexkite://`, universal/app links | ✅ | ✅ | `frame.json` | – |
| C09 | Haptics | ✅ | ✅ | – | – |
| C10 | **Đa ngôn ngữ** 15 thứ tiếng + RTL, chuỗi sinh | ✅ | ✅ | `gen/strings` | Chuỗi mới của P10/P11 đi qua pipeline web trước |
| C11 | Giao diện sáng/tối/theo hệ thống, tương phản ≥ 4,5:1 | ✅ | ✅ | tokens sinh | – |
| **C12** | AI trên máy (Foundation Models/Translation; Gemini Nano; fallback `/api/ai`) | ⬜ | ⬜ | – | Cần thiết bị; làm tầng fallback trước |
| **C13** | **Quảng cáo** AdMob banner/toàn màn hình/có thưởng, UMP, trần thân thiện | ⬜ | ⬜ | `ads` (lát C13-V) | Port luật + SDK + ID của owner |
| **C14** | Nhắc cập nhật app + nội dung từ xa | 🟡 nội dung ký (`SignedContent`, `compat`) | 🟡 | `compat`, `flags` | Lời nhắc cập nhật (minApp) |
| **C15** | Chia sẻ (thẻ từ, tiến độ) + hỏi đánh giá | 🟡 luật `review-prompt.json` | 🟡 | `review-prompt` | Share sheet + thẻ ảnh (cần ảnh duyệt) |
| **C16** | Ngôn ngữ đích khác (khóa Tây Ban Nha…) | ⬜ | ⬜ | – | Gói nội dung qua `content-schema` |
| C17 | Onboarding lần đầu | ✅ | ✅ | `starter-deck`, `placement` | – |

### 2c. Lớp chất lượng (không phải mục parity riêng, kiểm ở mọi lát)
| Lớp | Web | Native hiện có | Việc khi làm lát mới |
|---|---|---|---|
| Luật học (FSRS, chấm đáp án, XP, dựng bài) | `core.js`, `lesson/engine.js`, `game.js` | Port khớp vector tuyệt đối | Thêm hàm = thêm vector trước |
| **Trợ năng** | axe + Back/X ≥ 44 | iOS: 153 nhãn `accessibilityLabel/Hint` ở `LKFeatures`; Android: `contentDescription` qua primitive `design` | Mỗi màn mới: nhãn, thứ tự đọc, cỡ chữ động +40 %, Reduce Motion |
| Offline | SW + IndexedDB | Kho cục bộ là nguồn thật; gói khởi động | Màn mới phải chạy không mạng (đề thi: tải gói rồi làm offline) |
| Đồng bộ | `sync.js` | `sync.json` 37 ca merge + 6 kịch bản | Trường settings mới → thêm ca merge trước |
| Đa ngôn ngữ | 15 ngôn ngữ | Chuỗi sinh, gate `native-strings-locked` | Không viết chữ tay; ghi yêu cầu ở `STRINGS-REQUEST.md` |

## 3. Lát việc ≤ 1 ngày (ưu tiên từ trên xuống)
Điểm = giá trị người học (1–5) ÷ độ khó (1–5). Loại: **V** vector thuần (Node, không SDK, chạy trong `npm test`) · **L** port logic Swift+Kotlin khớp vector (test đơn vị, không UI) · **U** màn hình (Stitch trước, snapshot CI) · **S** cần SDK/khóa của owner. Một lát = một PR; lát L/U tách iOS và Android thành hai PR song song (hai thư mục riêng, không đụng nhau). "Phụ thuộc" phải vào main trước.

| # | Lát | Loại | Điểm | Phụ thuộc | Ghi chú / điều kiện xong |
|--:|---|---|--:|---|---|
| 1 | **C06-V** vector nhắc học (`remind.json`) | V | 5,0 | – | Có ở nhánh `claude/native-parity` → cần merge (kèm bỏ `docs/NATIVE-PARITY.md` của nhánh đó, trỏ về tài liệu này) |
| 2 | **P11-V1** vector XP/cấp/nhiệm vụ/huy hiệu/tuần (`game.json`) | V | 5,0 | – | **PR kèm** (`gen-game.mjs`, `native-game.mjs`) |
| 3 | **C13-V** vector luật quảng cáo (`ads.json`) | V | 4,0 | – | **PR kèm** (`gen-ads.mjs`, `native-ads.mjs`) |
| 4 | **C07-V** vector nguồn từ widget (`widget.json`) | V | 4,0 | – | **PR kèm** (`gen-widget.mjs`, `native-widget.mjs`) |
| 5 | C06-L port `Remind` (plan, pickTime, clampQuiet, askDue, permStep) | L | 4,0 | 1 | `LKCore.Remind` / `:core` Remind; mọi ca `remind.json` khớp |
| 6 | P11-L1 port `GameRules` (levelOf, questsFor, badges, weekDots, runOf, track) | L | 4,0 | 2 | Khớp `game.json`; tài liệu `game` ghi qua kho hiện có |
| 7 | P11-V2 vector chuỗi + đóng băng + mục tiêu ngày (`retention.js`, `Core.activeDays`) | V | 4,0 | – | Gồm cứu chuỗi bằng video có thưởng (lý do `streak`) |
| 8 | P11-U1 màn Thống kê `#/stats` (tuần, 14 ngày, cấp, huy hiệu) | U | 3,3 | 6 | Stitch → snapshot sáng/tối × en/vi/ar/de |
| 9 | P11-L2 + U2 Chuỗi `#/streak` (lịch tuần, freeze, mốc) | L+U | 3,3 | 7 | Android `feature-me` hiện 2 tệp → nền cho các lát Me |
| 10 | C06-S lập lịch cục bộ (`UNUserNotificationCenter` / WorkManager) + hỏi quyền mềm sau bài đầu | S | 3,0 | 5 | Không cần khóa; FCM tách lát 11 |
| 11 | C06-S2 FCM/APNs token + mở đúng route từ thông báo | S | 2,5 | 10 | Cần khóa Firebase (owner-pending) |
| 12 | P10-V1 vector readiness `#/goal` (điểm sẵn sàng, kỹ năng yếu, band) | V | 3,0 | – | `goal.js` lẫn DOM → tách phần thuần qua `web-ref.pick` |
| 13 | P10-V2 vector chấm mock/CBT (thang điểm, thời gian, lưu lịch sử `mocks`) | V | 3,0 | – | Thêm ca merge `settings.mocks` vào `sync.json` nếu thiếu |
| 14 | P10-V3 vector TOEIC (quy đổi điểm L/R, SW) + TOEFL | V | 2,5 | – | Đề = gói nội dung qua `content-schema`, không nhúng app |
| 15 | P10-L1 port readiness + U màn `#/goal` | L+U | 3,0 | 12 | Thẻ readiness ở Today đã có trên iOS → Android trước |
| 16 | P10-L2 + U trình làm bài thi dùng chung (đồng hồ, điều hướng câu, nộp, xem lại) | L+U | 2,5 | 13 | Một trình cho mock/CBT/TOEIC/TOEFL/Cambridge; vùng HARD không quảng cáo (`ads.json`) |
| 17 | P10-U2 Mock IELTS `#/mock` + `#/cbt` | U | 2,5 | 16 | Offline sau khi tải gói |
| 18 | P10-U3 TOEIC ×4 route | U | 2,0 | 14, 16 | |
| 19 | P10-U4 TOEFL ×2 + Cambridge | U | 2,0 | 14, 16 | `#/cambridge` chưa có ở cả hai nền tảng |
| 20 | C13-L port `AdsPolicy` | L | 3,0 | 3 | Mặc định CHẶN; port không quyết được → false |
| 21 | C13-S AdMob + UMP (banner Today, toàn màn hình ở điểm nghỉ, có thưởng) | S | 2,0 | 20 | Cần ID AdMob của owner; không in ID vào repo |
| 22 | C07-L port `WidgetFeed` (pickWords, toItem, conf) | L | 3,0 | 4 | Khớp `widget.json` (xorshift32, cắt chữ theo UTF-16) |
| 23 | C07-U widget WidgetKit (màn chính + khóa) / Glance | U | 2,5 | 22 | Target mới qua XcodeGen; ảnh cần owner duyệt |
| 24 | P11-U3 League `#/league` (gọi `/api/league`, bảng tuần, thăng/giáng) | U | 2,5 | 6 | Nhánh `ci-q23-league` đang sửa `league.js` → chờ vào main rồi mới sinh vector |
| 25 | P11-U4 Báo lỗi + Liên hệ + Tài nguyên (`#/report #/contact #/resources`) | U | 2,5 | – | Ba màn tĩnh/biểu mẫu, một PR mỗi nền tảng |
| 26 | P11-U5 Lớp học `#/class` + handoff add-on `#/handoff` | U | 2,0 | – | Lớp học = vùng không quảng cáo (đã có trong `ads.json`) |
| 27 | C15-S Share sheet + thẻ ảnh tiến độ; hỏi đánh giá theo `review-prompt.json` | S | 2,5 | – | Luật đánh giá đã có vector; ảnh thẻ cần duyệt |
| 28 | C14-L nhắc cập nhật theo `minApp` (cờ `flags.json`) | L+U | 2,5 | – | Nội dung ký từ xa đã chạy; chỉ thiếu lời nhắc |
| 29 | C16-V gói nội dung ngôn ngữ đích (es trước, theo `lang-parity`) qua `content-schema` | V | 2,5 | – | Vector `compat` thêm loại `course` |
| 30 | C16-U chọn ngôn ngữ đích + dựng bài từ gói | U | 2,0 | 29 | |
| 31 | C12-L tầng fallback `/api/ai` (giao diện `AIProvider`, hạn mức, lỗi) | L | 2,0 | – | Không cần thiết bị |
| 32 | C12-S Foundation Models / Gemini Nano sau cờ | S | 1,5 | 31 | Cần máy thật để đo |
| 33 | P11 + P10 đóng mục: `testParityP10/P11`, `parity_P10/P11`, `status: done` | L | – | 8–9, 15–19, 24–26 | Gate `native-parity` bắt thiếu test |
| 34 | Thay bản Capacitor: kiểm C03 trên bản store, TestFlight + Play internal, submit 2.0.0 | S | – | tất cả | Owner ký/bấm; Apple LLC chưa xong |

### Phân công gợi ý (không chồng tệp)
- **native-android**: 5→6→9 (Android), 15, 20, 22 – tất cả ở `native/android/**`. Android `feature-me`/`feature-today` mỏng nhất nên lát Me của Android đi trước iOS.
- **engage-duo** (giữ chân): 7 (vector chuỗi/freeze), 12, rồi 24 khi `league.js` yên.
- **Phiên iOS**: 5→6→8→9 (iOS) ở `native/ios/**`.
- **Phiên vector (Node thuần)**: 13, 14, 29 – chỉ đụng `scripts/native/gen-*.mjs`, `native/shared/gen/vectors/`, `scripts/test/`.
- Một writer mỗi vùng: `native/shared/parity.json`, `scripts/native/gen.mjs` và `native/shared/strings.json` chỉ sửa trong lát đóng mục (33) hoặc lát chuỗi riêng.

## 4. Ba lát V kèm tài liệu này – hợp đồng cho người port
| Tệp vector | Nguồn web (chạy thật trong `node:vm`, TZ=UTC) | Số ca | Bất biến test Node gác |
|---|---|--:|---|
| `vectors/ads.json` | `web/js/ads/policy.js` – zone, cohort, flags, blocked, slot, interstitial, rewarded, rewReady, rewLeft, npa | 556 | Không quảng cáo cho trẻ < 13, lớp học, Pro, add-on, khi ghi âm/gọi, vùng HARD; toàn màn hình chỉ app gốc ở tab chính, không trong 24 giờ đầu; tần suất từ xa không dày hơn mặc định; không ID quảng cáo trong tệp |
| `vectors/game.json` | `web/js/game.js` – levelOf, questsFor, BADGES.test, weekDots, runOf, totalOf, track | 151 | Cấp theo công thức đóng; 3 nhiệm vụ/ngày tất định; nhiệm vụ/huy hiệu trả một lần; chống cày 20,20,10,10,2,2; ≤ 400 ngày |
| `vectors/widget.json` | `web/js/widget-feed.js` – conf, cefrIndex, pickWords, toItem, payload | 64 | Thẻ người học trước từ mới; không lặp; cùng ngày cùng bộ; chữ ≤ 80/120, sạch HTML |

Ghi chú port: (1) `ads.interstitial` so ngày bằng ngày lịch **địa phương**; (2) `cohort` = FNV-1a 32 bit của `"ads|" + vid` chia 2³²; (3) `questsFor` dùng số nguyên không dấu 32 bit (`h·31 + mã ký tự`, rồi LCG 1103515245/12345); (4) `pickWords` xáo bằng xorshift32 (13, 17, 5), hạt giống = số ngày của ngày lịch địa phương; (5) cắt chữ đếm theo đơn vị UTF-16 như JS (Swift: `utf16`, Kotlin: `String.length`).

## 5. Việc chỉ owner làm
Ký + submit store · khóa FCM/APNs · ID AdMob · duyệt ảnh (widget, thẻ chia sẻ) · chuyển Apple cá nhân → LLC.
