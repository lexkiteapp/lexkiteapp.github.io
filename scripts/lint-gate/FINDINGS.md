# Cổng rà soát mã (`.github/workflows/code-gate.yml`)

ESLint (chỉ luật bắt lỗi) + jscpd + knip theo ratchet, và CodeQL. Công cụ ghim bản trong workflow, không vào bundle.

- Đỏ: có mục TĂNG so với `baseline.json` (đếm theo luật + file). Sửa lỗi, không nâng ngưỡng.
- Giảm được: tải artifact `lint-gate` của lượt CI và chép `baseline.json` đè vào đây.

## Còn lại ở baseline (lượt đầu, danh sách đầy đủ: artifact `lint-gate` › `report.json`)
- `no-unused-vars` ~450: biến/import thừa.
- `no-undef` còn lại: phần lớn là biến test gắn vào trang (`__res`, `rig`, `axe`, `chrome`) và global có kiểm `typeof`/`window.x` trước.
- `web/js/notices.js`: `if (window.modal)` không bao giờ đúng (chưa nơi nào gán) → popup thông báo quan trọng không hiện; cần quyết định bật.
- knip: ~89 export thừa, ~62 file không ai gọi trong `scripts/`, `functions/` – xác nhận từng file trước khi xoá.
