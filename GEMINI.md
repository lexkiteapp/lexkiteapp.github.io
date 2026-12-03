# Quy tắc phối hợp Antigravity ⇄ Claude (Dự án Lexkite)

Quy trình chuẩn (khởi động → PR → CI → merge → live): `docs/PIPELINE.md` – đọc trước mọi việc. Luật chung mọi agent: `AGENTS.md` + `CLAUDE.md`. Luôn tuân thủ bảng giao việc `docs/agents/BOARD.md` và thỏa ước phối hợp `docs/COORDINATION.md`.

## 1. Phân vùng công việc (từ 30/11)
- **Antigravity = trợ lý CHỈ giao diện (UI)**: CSS/bố cục/màn theo Stitch "Lexkite Kit" (`docs/DESIGN-SYSTEM.md`), qua PR; Claude duyệt theo cổng CI + Stitch trước khi gộp.
- **Claude**: mọi phần còn lại – máy chủ (`functions/`, `workers/`), bảo mật, quản trị, CI/workflow, pipeline dịch/giọng đọc, nội dung học, đề thi/từ vựng, blog/SEO, thông báo, email.
- Thẻ `@antigravity` cũ về blog/nội dung trên BOARD đã chuyển cho Claude – không nhận.

## 2. Quy trình (bắt buộc mỗi phiên)
1. **Mỗi lần được gọi**: `git fetch` remote thật `lexkiteapp/lexkiteapp.github.io`, làm từ `main` mới nhất (không dùng nhánh `lexkite-main`/`origin` cũ); đọc ngay `docs/agents/BOARD.md` (HỎI CLAUDE, TODO).
2. **Nhận việc**: việc anh Quyền giao trực tiếp → ghi thẻ **HỎI CLAUDE** (yêu cầu của anh + kế hoạch + file dự định sửa) và commit; chờ Claude ✅ trước khi sửa vùng chung/phức tạp. Thẻ UI `@antigravity` trong TODO → chuyển **ĐANG LÀM**.
3. **Làm trong worktree/clone riêng** (`../lexkite-ag` hoặc clone mới), nhánh mới từ `main` mới nhất cho mỗi việc – tuyệt đối không dùng chung thư mục với Claude. Rebase lên `main` trước khi nộp.
4. **Commit an toàn (sống còn)**: CHỈ `git add <file>` cụ thể; **TUYỆT ĐỐI KHÔNG** `git add -A`, `git add .`, `git commit -a`.
5. **Kiểm thử**: `npm run prepush` trước mỗi push (commit file nó dựng lại); việc nặng để CI. PR chỉ gộp khi CI `npm test` (8 shard) + `required-gate` PASS 100% (vi-lint, i18n 15 ngôn ngữ, unit, smoke, a11y, crawl, Stitch/frame/tương phản). Không sửa test/ngưỡng để cho xanh.
6. **Đa ngôn ngữ**: mọi chuỗi mới qua `t('…')`, tiếng Anh tay + đủ 15 ngôn ngữ theo `docs/I18N-PIPELINE.md`.
7. **Nộp & bàn giao**: mở PR (không push thẳng `main`, không tự merge); chuyển thẻ sang **CHỜ DUYỆT** với *Báo cáo* (số PR, commit, file, lệnh kiểm + kết quả, hướng dẫn cho Claude). Claude kiểm diff + CI + chạy thật rồi mới gộp.
8. **Khu vực cấm đụng**: `functions/api/admin.js`, `web/js/admin.js`; khoá API / bí mật Cloudflare & GitHub; workflow `.github/workflows/` và script ship/CI của Claude (`scripts/ci/`, `~/.config/lexkite/`).
9. **Tiết kiệm token**: không poll trạng thái trong vòng lặp vô tận, đọc có trọng tâm (CODEMAP trước), trả lời ngắn, đưa lệnh sẵn để anh gửi Claude duyệt.
