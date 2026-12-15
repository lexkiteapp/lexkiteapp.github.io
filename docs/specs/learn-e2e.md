# E2E học thật (web + mobile-web) – spec-lite (owner 14/12)
> TL;DR: KHÔNG dựng bộ mới song song. Đã có journey-e2e (7 hành trình), journey-matrix, e2e.mjs (live hằng ngày), stories/call/review/listen/grammar-lazy-e2e. Việc này = (1) bảng phủ luồng↔test để thấy lỗ hổng, (2) một runner `learn-e2e` chỉ cho các lỗ hổng, (3) sweep lỗi theo mức nặng, mỗi lỗi sửa gốc + test hồi quy.
> Đọc khi: sửa `scripts/test/learn-e2e*`, hoặc test học đỏ. Một nguồn: docs/QUALITY-SWEEP.md (journey-e2e), docs/CI-RUNNERS.md.

## Luồng owner yêu cầu ↔ phủ hiện có (điền chính xác ở bước 1, đo bằng grep + chạy thử, không đoán)
| Luồng | Đã có (nghi) | Dự kiến thêm |
|---|---|---|
| onboarding → Today → Bài 1 | journey-e2e #1, welcome-journey | giữ |
| học từ: thẻ, nghe, ôn lặp lại | #3, review-modes-e2e | **reload giữa phiên** không mất tiến độ; SRS lưu đúng sau reload |
| ngữ pháp / cloze | #2, grammar-lazy-e2e | cloze: đáp án sai/đúng, tiếp tục sau reload |
| nghe / nói / phát âm | call-e2e, listen-range-e2e | **lùi giọng**: gốc âm thanh 404 → giọng máy → thông báo + Thử lại, không im lặng |
| đề thi / mock | (chưa rõ) | hẹn giờ chạy, nộp bài, chấm, kết quả, **reload giữa bài** |
| truyện seri | stories-e2e | mở tập, phát âm thanh, quiz |
| từ điển | #4 | giữ |
| đổi ngôn ngữ đích en/es/pt/fr/de/zh/ko/ja | e2e.mjs (15 ngôn ngữ, chỉ duyệt trang) | **luồng học thật** mỗi ngôn ngữ: vào bài, đáp, lưu |
| offline / mất mạng / reload | #1–#7 chạy tiếp khi mất mạng | giữa bài học + mock, quay lại mạng tiếp tục |

## Kiểm mỗi bước (dùng lại `journey-e2e/checks.js`)
0 lỗi console/pageerror · màn không rỗng · mọi nút bấm được (không kẹt/treo >3 s) · âm thanh có sự kiện phát hoặc lùi giọng · trạng thái còn sau reload · 0 mất tiến độ (đếm XP/thẻ trước/sau).
Hermetic như journey-e2e: `dist` cục bộ, `/api/*` giả, host ngoài rỗng, `?sandbox=1` → 0 chạm prod. Viewport 390×844 (mobile) + 1280×800 (desktop), Chromium; WebKit chỉ cho luồng âm thanh.

## Phạm vi & CI
- Một runner `scripts/test/learn-e2e.mjs` + kịch bản trong `scripts/test/learn-e2e/*.mjs`; dùng lại serve/hermetic của journey-e2e, không viết lại.
- Workflow `learn-e2e.yml`: PR đụng `web/js/{study,review,test,mock,stories,call,listen,grammar}*`, `web/cpack/**` học · lịch hằng đêm (chung job với quality-sweep, không thêm runner) · nhãn `ready-heavy` + gate npm test (luật 11/14/18). Shard 2 (mobile/desktop) ≤ 5 phút mỗi shard; ngân sách thời gian trong script, quá ngân sách = đỏ (không im lặng).
- Chạy thêm 1 lần trên bản live `?sandbox=1` (e2e.mjs có sẵn) để so với bản preview.

## Sweep lỗi & sửa
Lượt 1 chạy → danh sách lỗi theo mức: **S1** mất tiến độ/kẹt không thoát/màn rỗng · **S2** lỗi console, âm thanh im · **S3** lệch UI. Lỗi lớn nhất báo trước. Mỗi lỗi: sửa gốc, thêm ca hồi quy vào đúng kịch bản, không nới gate, không bỏ ca. Mỗi lượt một PR (≤2 PR mở cùng lúc).

## Không làm
Không dịch/đổi nội dung học; không đụng web/cpack/teacher, welcome/first-lesson files, zizmor baseline; không chạy nặng trên Mac (mọi chạy trên CI).

## Cần duyệt
1) Hướng "bảng phủ → runner cho lỗ hổng" thay vì bộ mới song song. 2) Lịch: chung quality-sweep đêm + PR đụng file học. 3) Viewport/trình duyệt như trên.
