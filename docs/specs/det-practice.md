# Spec: Luyện Duolingo English Test (#/det)

> TL;DR: Route mới `#/det`, cờ tắt (`lk.det` / `cfg.v.det`), 6 loại câu thích ứng tự soạn; bước 1 = khung + Read and Select + Listen and Type. ROADMAP-17-12 #8.

Trạng thái: ĐỀ XUẤT; cả 6 loại đã có (PR1–3), cờ vẫn tắt tới khi duyệt ảnh Muse + QC (coordinator giao 19/12, theo ROADMAP-17-12 #8). Chủ: exam-bank. Liên quan: `web/js/det.js`, `web/cpack/det/`, `docs/CONTENT-WORLD-PLAN.md` (dòng "Thích ứng").

## Vấn đề
DET đang phổ biến; Duolingo chỉ thi, không có luyện miễn phí kiểu này. Lexkite chưa có route/nội dung DET.

## Phạm vi
- **6 loại**: Read and Select · Listen and Type (PR 1) · Read Aloud · Write About the Photo (PR 2) · Speak About the Photo · Interactive Reading/Listening (PR 3, ảnh/nghe phụ thuộc gói Muse).
- **Thích ứng**: mỗi phiên giữ năng lực `th` (1–5); mỗi vòng chọn mục có độ khó gần `th` nhất; đúng ≥70% → lên, ngược lại xuống (`next`). Điểm = `estimate(th)` thang 10–160, **luôn gắn nhãn "ước tính, không phải điểm chính thức"**.
- **Nội dung tự soạn** (`web/cpack/det/*.js`), không chép đề thật. Từ giả cho Read and Select phải không có trong từ điển tiếng Anh (test kiểm với danh sách từ của kho).
- **Sổ lỗi sai/SRS**: từ phân loại sai và câu nghe-gõ sai vào `App.logMistake` (dùng lại, không SRS mới).
- **Lưu**: `state.game.det[loại] = { best, last, n, at }`.
- **Cờ**: `lk.det` ('1'/'0', đặt bằng `#/det?det=1`) hoặc config từ xa `det`; tắt → trang "đang thử nghiệm". Không có lối vào trong menu tới khi bật 100%.
- **Dùng lại**: `UI.tts` (giọng đã có), `Game.mutate`, `App.reward`; chấm Write/Speak (PR 2–3) qua `rubric.js`/AI cục bộ như Cambridge.

## Không làm
Không điểm "chính thức", không thương hiệu/đề của Duolingo, không máy chủ mới.

## Ràng buộc
Gói lười `det` (ngoài khung); i18n 15 ngôn ngữ (nhóm `det`); thiết kế dùng token màu/font hiện có; UI mới cần ảnh QC (CI Visual QA); `content/qa/sources.json` có mục `det`.

## Ảnh cần Muse (Write/Speak About the Photo)
Repo chưa có ảnh CC0 phù hợp → `web/cpack/det/wp.js` có trường `img` để trống (màn hình mô tả cảnh bằng chữ). Cần 8 ảnh thật/ảnh minh họa 4:3, không chữ, WebP ≤40 KB, đặt tên `det-<id>.webp`, mô tả = trường `alt` của từng mục: wp1 cô gái đọc sách trên ghế đá công viên · wp2 người đàn ông nấu ăn mỉm cười trong bếp · wp3 hai em nhỏ xây lâu đài cát bên biển · wp4 chợ phố nhộn nhịp rau quả · wp5 người đạp xe ven sông lúc bình minh, thành phố phía xa · wp6 giáo viên chỉ bảng, học sinh ghi chép · wp7 nhóm tình nguyện trồng cây trên sườn đồi sau mưa · wp8 thợ già sửa đồng hồ gỗ trong xưởng bừa bộn dưới một ngọn đèn.

## PR
1. Khung `#/det` + Read and Select + Listen and Type + test + đăng ký QA (PR này).
2. Read Aloud + Write About the Photo (chấm tự diễn đạt).
3. Speak About the Photo + Interactive; bật cờ khi đủ ≥8 bộ luyện.
