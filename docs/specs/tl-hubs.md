# Spec: hub Từ vựng · Thi · Kỹ năng cho ngôn ngữ đích (tl-hubs)

> TL;DR: 3 tab Từ vựng/Thi/Kỹ năng của es/fr/pt (và ja/ko/de/zh/fi khi mở) đang là trang cũ ở chế độ tập trung. Spec này đưa cả 3 vào khung app như bản tiếng Anh, dùng lại 3 khung Stitch có sẵn (`vocab-hub`, `tests`, `skills`). Không có engine, template hay CSS mới; giữ nguyên các bài đang có. Nguồn: audit UI/UX 06/12 (`~/.config/lexkite/handoffs/tl-ux-audit/`, nhóm #1).

## Hiện trạng (lexkite.com, 06/12)
| Tab | Tiếng Anh | Ngôn ngữ đích |
|---|---|---|
| Từ vựng | `#/vocab`: hub (giáo viên, số thẻ cần ôn + "Ôn ngay", Lộ trình / Thư viện / Sổ từ, ô tra từ) | `#/practice/<tl>`: vào thẳng câu hỏi, chế độ tập trung (nút X, không có thanh tab) |
| Thi | `#/tests`: điểm dự đoán, chỉ số sẵn sàng, 4 kỹ năng, đề thi thử | `#/practice/<tl>x`: trang cũ, nút cam to, đường dẫn ghi sai "Từ vựng", đoạn ghi công Tatoeba dài giữa màn |
| Kỹ năng | `#/skills`: một gợi ý luyện tiếp + danh sách phẳng | `#/practice/<tl>p`: trang chữ dài, nút kiểu cũ, đường dẫn sai "Từ vựng" |

## Đích
Bấm tab ở bản đích phải ra màn **cùng khung, cùng cảm giác** như bản tiếng Anh:
- có đầu trang và thanh tab;
- tab đang mở được tô sáng;
- có một việc chính rõ ràng;
- giáo viên Ama, Material Symbols, đúng font và màu của design lock;
- không còn chế độ tập trung trên trang hub.

1. **Từ vựng `#/practice/<tl>`** → khung `vocab-hub`:
   - **Số đếm:** số thẻ ngôn ngữ đích đến hạn (`Cards` có `tl`) kèm "{n} từ · {m} từ đã thuộc".
   - **Nút chính:** "Ôn ngay" nếu có thẻ đến hạn; nếu không thì "Luyện từ của hôm nay". Cả hai mở bài quiz đang chạy ở `#/practice/<tl>` hiện nay; bài này chuyển sang `#/practice/<tl>?go=1`, vẫn ở chế độ tập trung.
   - **Các dòng:** Lộ trình ngày (`#/practice/<tl>d`), Từ của các ngày đã học (danh sách hiện có), Luyện theo cấp A1…C2 (`?lv=`).
   - **Ô tra từ:** dùng ô tra có sẵn.
2. **Thi `#/practice/<tl>x`** → khung `tests`:
   - **Đầu trang:** tên kỳ thi theo ngôn ngữ (DELE/SIELE · DELF/DALF · CELPE-Bras · JLPT · TOPIK · Goethe · HSK · YKI).
   - **Thẻ "Sẵn sàng":** % câu đúng ở các đề đã làm. Chưa làm đề nào thì để trống và có lời mời làm đề 1; không hiện số giả.
   - **Danh sách đề:** mỗi đề một dòng, có chip phần thi (Đọc & dùng ngôn ngữ · Nghe · Viết · Nói).
   - **Ghi công Tatoeba:** chuyển xuống chân trang, thu gọn trong `<details>`.
3. **Kỹ năng `#/practice/<tl>p`** → khung `skills`:
   - **Thẻ gợi ý:** chủ đề phát âm kế tiếp chưa luyện.
   - **Danh sách:** các chủ đề còn lại, mỗi chủ đề một dòng.
   - **Mở chủ đề:** vào trang luyện hiện có (`pron-ui.js`) ở chế độ tập trung, như bài tập EN.

## Cách làm
- **Mã:** đặt ở `web/cpack/es-app/hubs-ui.js`, gói lười dùng chung cho mọi ngôn ngữ đích.
  - Route `practice` với arg `<tl>`, `<tl>x`, `<tl>p` (không có `go`/`lv`/chủ đề) sẽ gọi hub.
  - `app.js` thêm 3 arg này vào danh sách không bật chế độ tập trung (như `<tl>d`); `ux1 tabOf` tô đúng tab vocab, tests, skills.
- **Khung:** `ST2.mount(view, 'vocab-hub' | 'tests' | 'skills', d)` với dữ liệu ngôn ngữ đích.
  - Khối nào chưa có dữ liệu thì gỡ bằng `data-show="0"` (đã có `prune`), không vẽ số giả.
- **Chữ giao diện:** dùng lại khoá đã dịch của 3 hub EN. Khoá mới (dự kiến ≤ 15) dịch đủ 15 ngôn ngữ theo `docs/I18N-PIPELINE.md`.
- **Byte:** khung app và lõi ux1 không tăng; gói `hubs-ui` dự kiến ≤ 6 KB nén, có trần riêng trong `ux1-route-bundles`/`size-budget`.
- **Bật/tắt:** cờ `tl_hubs`, bật 100 % kèm kill switch. Khi tắt thì quay về trang cũ như hiện nay.

## Kiểm
- **Test `scripts/test/tl-hubs.mjs` (jsdom), cho mỗi ngôn ngữ đích đang bật:**
  - hub nằm trong khung (thanh tab ≥ 5, không có `body.focus`);
  - đúng tab sáng;
  - không có emoji;
  - không còn đường dẫn "Từ vựng" ở Thi và Kỹ năng;
  - nút chính dẫn tới bài hiện có;
  - cờ tắt thì về trang cũ.
- **Ảnh:** `tlpath-shots` chụp thêm 3 route này ở 390 sáng/tối và 1280, trước/sau. Gác thêm: tràn ngang ở 390, axe ≤ 0 lỗi.
- **Thứ tự PR:**
  1. Từ vựng (tác động lớn nhất);
  2. Thi;
  3. Kỹ năng.

  Mỗi PR để draft + nhãn frozen, gửi ảnh cho phiên điều phối duyệt.

## Ngoài phạm vi
Nội dung mới (truyện, dạng bài mới – xem `docs/TARGET-PARITY.md` P2–P9). Mở ja/ko/de/zh/fi cho người học (P4).
