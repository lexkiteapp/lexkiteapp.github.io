# Welcome + thiết lập lần đầu – spec-lite (chủ 4/11)
> TL;DR: Người mới: Welcome → mục tiêu → trình độ → Bài 1 (≤ 5 chạm tới câu hỏi đầu), không hỏi lại điều đã biết; điểm mục tiêu + cường độ hỏi lại 1 lần ở Hôm nay sau bài đầu. Người đã có dữ liệu không bao giờ thấy lại màn giới thiệu. Port Stitch, tiếp nối #347.
> Đọc khi: sửa `web/js/welcome.js`, `web/js/onboard.js`, `scripts/gen-hero.mjs`, hoặc test `welcome-journey` đỏ.

## Ai thấy gì, đi đâu
"Có dữ liệu" = `settings.onboarded` hoặc có thẻ hoặc có XP (cùng phép `fresh` ở boot).

| Trạng thái | Vào `#/welcome`, `start`, `signup`, `setup` | Vào `#/welcome/setup` | Vào `#/welcome/login` |
|---|---|---|---|
| Người mới | Màn Welcome | Thiết lập từ bước đang dở | Welcome, nút Đăng nhập được làm nổi |
| Đã đăng nhập, có dữ liệu | Thay bằng `#/home` | Thay bằng `#/home` | Thay bằng `#/me` |
| Có tiến độ, chưa đăng nhập | Thay bằng `#/home` | Thay bằng `#/home` | Welcome, nút Đăng nhập nổi; đăng nhập xong gộp dữ liệu rồi về `#/home` |

Thay bằng `location.replace`, để nút Back không kẹt vòng lặp. Đổi kế hoạch sau này vẫn ở Cài đặt và Hôm nay, không dùng lại thiết lập.

- **Vào từ trang đích `/go` (21/12):** CTA của `/go/<lang>/` gắn `src=go`; máy mới mở `/app/?…src=go` (không hash hoặc `#/home`) được thay thẳng bằng `#/welcome/setup` – họ vừa xem giới thiệu, làm quiz và bấm CTA, không lặp màn Welcome (bớt 1 màn + 1 chạm). Back ở bước đầu vẫn về Welcome; Đăng nhập và đổi ngôn ngữ có ở bước đầu. Tắt: config `go_skip` `'0'` (áp khi máy đã có `lk.cfg` – trang tĩnh có quảng cáo nạp sẵn; máy chưa có thì hiệu lực từ lượt sau) hoặc `lk.goSkip` `'0'`. Test `go-skip-welcome`.
- **Deep link:** người mới mở `#/dict/x`, `#/tests`, `#/review`… thì thấy đúng trang đó. Chỉ `/`, `#/home`, `#/welcome` mới dẫn về Welcome (giữ phép boot ở `app.js`).
- **Đổi ngôn ngữ giữa chừng:** `I18N.set` tải lại trang. Lựa chọn và bước hiện tại nằm ở `sessionStorage` `lk.onbPick`, nên quay lại đúng bước với đủ lựa chọn. Thẻ thử nhanh về mặt trước. Xoá khoá khi xong thiết lập.
- **Đăng nhập giữa thiết lập:** sau khi gộp, nếu tài khoản có dữ liệu thì về `#/home`, không hỏi tiếp. Nếu tài khoản trống thì ở lại đúng bước, không đánh dấu `onboarded` (bản cũ bỏ qua cả thiết lập). Huỷ đăng nhập: giữ nguyên màn.
- **`Sync.can === false`:** không hiện nút Đăng nhập, như hiện tại.

## Luồng thiết lập
`goal → level → Bài 1 (vào thẳng bước đầu của Ngày 1, `#/day/go`) hoặc lời mời bài đầu vào → Bài 1` (+ `lang` ở đầu khi có ≥ 2 ngôn ngữ học)

- **≤ 5 chạm (P1-11, 4/12 – dữ liệu: D1 21 %, 8 % xong 1 bài lộ trình):** từ "Bắt đầu" ở Welcome tới câu hỏi đầu của Bài 1 tối đa 5 chạm trên điện thoại và máy tính, mọi ngôn ngữ (test `welcome-journey` mục 10). Nút chính của bước `level` là `#go`: mặc định chặng đầu (cơ bản) được chọn sẵn → "Bắt đầu Ngày 1" (6/12: người mới không bị bắt chọn; ảnh CI cho thấy hàng đầu sáng sẵn nhưng nút vẫn là kiểm tra); "Làm bài kiểm tra đầu vào" chỉ khi người dùng chọn hàng kiểm tra. Không còn bài thử 60 giây trước thiết lập (không chồng 2 bài thử; `firstlesson.js` giữ cho cứu chuỗi) – trừ nhóm bật của thử nghiệm fl60 (dưới). Không cần tài khoản.
- **Thử nghiệm fl60 (15/12) – ĐẢO P1-11 CÓ ĐO, không đoán:** lý do: Duolingo cho người mới vào bài thật trước khi hỏi mục tiêu/tài khoản; P1-11 chọn ngược lại (≤ 5 chạm tới Bài 1). Chia 50/50 theo nhóm máy (`App.fl60Arm`, `lk.flb`; gắn vào nhóm cờ D0 `d0.js`). **Bật:** Bắt đầu → bài 60 giây (`firstlesson.js`, 5 câu chọn hình) → `goal → level` → Bài 1; Bài 1 giống hệt nhóm đối chứng (không đặt `settings.flDone`: 15/12 ảnh CI cho thấy đặt cờ này làm Bài 1 mở bằng mạo từ "a" không hình) → A/B chỉ khác đúng bài 60 giây. **Đối chứng / tắt:** luồng P1-11 nguyên vẹn. Kill switch: `vb.flag.fl60=0` (máy này) hoặc config `fl60='0'` (mọi máy) = về luồng cũ; `fl60='1'` bật hết; `fl60_pct` (≤ 50, mặc định 50). Đo: D1/D7 theo nhóm (`d0_day`, `f:fl60_on|off`), `fl60_<nhóm>_seen` / `fl60_<nhóm>_fw` (first_win), `onb_fl_start|done|skip`. **Quy tắc quyết định:** sau ≥ 14 ngày VÀ đủ mẫu để D1 ổn định (mẫu nhỏ → kéo dài, không kết luận sớm): GIỮ nếu D1 và first_win của nhóm bật ≥ đối chứng (không giảm); ngược lại tắt cờ và gỡ code. Test: `welcome-flow` (cổng cờ, kill switch), `welcome-journey` mục 11 (cả hai nhánh, 390 + 1280, ảnh `je-out/vi-fl60`).
- **Chỉnh kế hoạch `target → pace → ready`:** bỏ khỏi luồng đầu, mặc định theo mục tiêu (`DEF_T`: IELTS 7.0, TOEIC 650, General B1… · 10 phút/ngày). Onboard gắn `settings.planAsk`; sau bài đầu (có XP), lần mở Hôm nay kế tiếp hiện hộp hỏi lại ĐÚNG 1 lần (Để sau / Chỉnh ngay → `#/welcome/setup?s=target`). Người đã thiết lập vào được 3 bước này (thanh tiến độ 1/3…3/3), nút cuối "Lưu" chỉ đổi điểm mục tiêu + cường độ rồi về Hôm nay; bước đầu lùi về Hôm nay. Người mới mở thẳng `?s=target` vẫn đi tiếp tới `ready` như cũ.

- Mỗi bước có hash riêng `#/welcome/setup?s=<bước>`, nên Back hệ thống và vuốt iOS đi đúng một bước, tải lại vẫn đúng màn.
- Back hoặc X trên top-bar ≥ 44 px ở mọi bước, Esc cũng lùi. Bước đầu lùi về Welcome.
- **Lời mời bài đầu vào (Đợt 1 #7):** chọn "kiểm tra" ở `level` → nút chính → lời mời 5 phút ở `#/placement` (Ama qua `Chars.slot`, Bắt đầu + **Bỏ qua**). Bỏ qua → vào thẳng Bài 1 của chặng đầu. Làm xong → chặng theo kết quả (`Tracks.start`), thêm ≤10 từ đúng CEFR từ vựng vào bộ thẻ; nút chính "Bắt đầu học" (tự focus) vào thẳng Bài 1, nút phụ về Hôm nay. Đã chọn trình độ tay → vào thẳng Bài 1, không mời.
- **Vào thẳng bài (3/12, dữ liệu: 78 % học ≥ 1 ngày nhưng 8 % xong 1 bài lộ trình):** `#/day/go` (path-day.js `go`) thay trang bằng bước đầu chưa xong của Ngày hiện tại (bài đầu tiên bỏ bước ôn bộ thẻ khởi đầu), giữ phiên `vb.daySess`. Màn kết mỗi bước luôn có nút chính: bước kế trong ngày, hoặc "Bài tiếp theo" → `#/day/go`. Trang Ngày/Hôm nay vẫn nguyên, chỉ không còn là điểm dừng sau thiết lập. Cờ phiên `lk.plInv` (onboard.js ghi, placement.js xóa).
- **Không hỏi lại:** có `settings.placement` (làm bài đầu vào từ Welcome) thì bước `level` ghi sẵn kết quả, được đổi nếu muốn. `settings.exam` và `examTarget` hợp thang thì chọn sẵn.
- **Bài đầu vào từ Welcome khi chưa thiết lập:** nút cuối của kết quả đi `#/welcome/setup`, không đi `#/home` (bản cũ về Home chưa có mục tiêu, tải lại thì quay về Welcome). Đã thiết lập thì vẫn `#/home`.
- **`#/style` từ Welcome:** không đổi logic; Back về Welcome, không chặn thiết lập.

## Khớp với phần còn lại
- **Tên gọi:** Hôm nay · Từ vựng · Kỹ năng · Thi · Tôi (#584). Câu chữ và tuyên bố lấy từ landing (`content/landing/*.json`): "miễn phí", "không cần tài khoản để bắt đầu". Không có số liệu bịa; con số nào cũng phải đúng với dữ liệu thật.
- **Điểm mục tiêu:** lưu `examTarget` đúng thang #582 (`App.targetFits`): IELTS 0–9, TOEIC 10–990, TOEFL 1–6, General A1–C2. Nhãn "8.0+", "900+", "5.5+" chỉ để hiển thị, lưu số không có dấu `+`.
- **Cường độ:** nhãn phút và số từ mới phải đúng `dailyGoal`/`dailyNew` đang lưu, Hôm nay đọc cùng hai ô đó.
- **Nhân vật:** Ama/Carlos 2D từ `Chars.*`, chạm nền sạch, không thân mờ dần (METHODS §0). Câu "mình là Kit" đổi thành lời của Ama.

## Không ngõ cụt
- **App kẹt lúc khởi động:** thấy trên live 4/11, `indexedDB.open('lexkite')` treo thì `App.ready` không bao giờ xong và `#view` trắng vĩnh viễn. Sau 8 giây chưa vẽ gì → thẻ "Không tải được" kèm nút Thử lại (tải lại trang). Không đọc dữ liệu giả, để không ghi đè dữ liệu thật.
- Gói `onb` hoặc `welcome` tải lỗi: thẻ lỗi có Thử lại và lối về, không phải dòng chữ trơn.

## Giữ nguyên chức năng
Thẻ thử nhanh (lật, nghe, 4 mức chấm, `#wDone`), Đăng nhập (`#loginW`, `#loginH`), chọn ngôn ngữ, link kiểm tra trình độ và phong cách, 9 tính năng + 2 điểm nhấn, menu đầu trang, toàn bộ link và dòng pháp lý ở chân trang. Muốn gộp thì chuyển chỗ, không bỏ.

## Thiết kế & hiệu năng
- **Stitch (Lexkite Kit, sáng + tối):** màn mới `welcome` 390 px và `welcome-desk`. Dùng lại ref `onb-goal`, `onb-level`, `onb-pace`, `onb-ready` (#347) và `onb-band` (bước target). Desktop của thiết lập = cùng cột giữa (§5d), không cần ref riêng.
- **Code:** `web/js/welcome.js` tải lười, `routes.welcome` trong `app.js` chỉ còn phần gọi và logic chuyển hướng. Khung hình đầu vẫn do `gen-hero` vẽ (LCP, CLS ≈ 0), khớp bố cục mới. Shell ≤ 374 KB gz chuẩn, không nới trần.

## Xong khi
Test `welcome-journey` xanh cho từng dòng ở trên, stitch-diff và frame-consistency có khoá mới, i18n-qa strict đủ 15 ngôn ngữ, có ảnh trước/sau sáng + tối.
