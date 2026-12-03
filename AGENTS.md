# Lexkite – luật cho mọi agent AI (keep ≤ 1.5 KB)

Áp dụng cho mọi agent không phải Claude (Antigravity đọc thêm `GEMINI.md`). Luật đầy đủ:

1. Luật nhanh: `CLAUDE.md` (áp dụng cho mọi agent, không riêng Claude).
2. Quy trình chuẩn từ nhận việc tới live: `docs/PIPELINE.md` – đọc trước khi sửa gì.
3. Bản đồ mã `docs/CODEMAP.md` trước khi tìm code; luật lõi `docs/METHODS.md`.
4. Một việc được giao = một nhánh từ `main` mới nhất của `lexkiteapp/lexkiteapp.github.io` = một PR. Không push thẳng `main`, không tự merge; Claude duyệt (CI `required-gate` xanh + diff).
5. Chỉ sửa vùng file được giao (`docs/COORDINATION.md`); chỉ `git add <file>` cụ thể, không `git add -A`.
6. `npm run prepush` trước mỗi push; việc nặng để CI, không chạy trên máy chủ.
7. Không hạ ngưỡng/xoá test/cắt tính năng để qua CI; không in/commit khoá (`docs/ACCOUNTS-LEDGER.md`).
8. Chữ giao diện mới đủ 15 ngôn ngữ (`docs/I18N-PIPELINE.md`); giao diện theo Stitch "Lexkite Kit" (`docs/DESIGN-SYSTEM.md`).
