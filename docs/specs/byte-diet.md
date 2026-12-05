# Byte diet – gọt khung app và web/js mà không nâng trần

> TL;DR: Khung app đang 352,8/361 KB gz (đích cũ ≤ 300). Không có món gọt nhanh nào an toàn: icon sprite, exit-guard, cấu hình đều được gọi ngay lúc vẽ hoặc chạm. Muốn gọt thật thì làm 4 PR theo thứ tự lợi ích:
> 1. Dữ liệu từ IELTS (`data.js` 18,5 KB) ra gói tải lười.
> 2. CSS theo màn ra CSS gói (style.css 37,6 KB).
> 3. `sync.js` (17,7 KB) nạp lúc rảnh, kèm prefetch giữ offline.
> 4. Bỏ CSS chết và khoá i18n lười.
>
> Đích sau 4 PR là khoảng 300 KB gz. Trần chỉ hạ, không nâng.
> Đọc khi: PR đỏ size-budget, thêm module vào khung (`web/sw.js` SHELL / `web/app/index.html`).

## 1. Đo (05/12/2026, `node scripts/test/shell-size.mjs`, gzip chuẩn pako)

| Tệp khung | gz | Nạp lúc mở có cần? | Hướng |
|---|---:|---|---|
| `js/app.js` | 63,8 KB | có (route, khởi động) | tách phần thống kê/quảng cáo/ít dùng ra gói ở PR sau |
| `js/i18n/en.js` | 42,0 KB | phần lớn có. Gồm topics 6,5 · writecheck 5,3 (KEEP) · 5 khoá chỉ màn lười (0,3 KB) | `shell-size --move` |
| `css/style.css` | 37,6 KB | một phần. 51 class không thấy tham chiếu tĩnh; trong đó khoảng 2,8 KB thô là quy tắc chết thật (bỏ `gm-*`, `v2s-*` vì được ghép động) | **PR 2 + 4** |
| `js/ui.js` | 26,5 KB | có (icon, RTL, vẽ) | – |
| `js/study.js` | 25,0 KB | màn học | gói theo route (đo ở PR sau) |
| `app/index.html` | 20,7 KB | có. Sprite 89 icon chiếm 20,6 KB thô; icon ghép tên động (`icon(n)`, `EMI`) nên không lọc tĩnh được | để nguyên |
| `js/data.js` | 18,5 KB | **không**: 144 từ IELTS theo chủ đề, ≥ 20 module đọc `IELTS_DATA` đồng bộ | **PR 1** |
| `js/dictionary.js` | 17,9 KB | tra từ | theo PR 1 |
| `js/sync.js` | 17,7 KB | **không** cần ở lần vẽ đầu | **PR 3** |
| `js/exit-guard.js` | 8,4 KB | có: `route()` gọi `ExitGuard.focusFor` ngay lúc chạm | để nguyên |
| còn lại (core, hubs, audio, game, plan…) | ≈ 75 KB | | |

- **web/js người học:** 7.440/7.480,5 KB thô. Phần lớn là gói ngôn ngữ (hi.js 124 KB + hi/lazyui 122 KB); trang quản trị không tính.
- **web/cpack:** 18,8/19,2 MB. Lớn nhất: speak 3,3 MB · lib 2,2 · toeic 1,9 · cambridge 1,7 · fr 1,6.
- **Đã thử và loại:**
  - Lọc sprite: icon ghép tên động.
  - Tải lười exit-guard: được gọi đồng bộ trong `route()`.
  - Tĩnh hoá `/api/config`: đã đệm 1 giờ ở máy.

## 2. Thứ tự PR (mỗi PR 1 việc, đo trước/sau bằng `shell-size` + Lighthouse CI)

1. **`data.js` ra gói tải lười.**
   - `IELTS_DATA` thành vỏ nhẹ có `ready()`. Dữ liệu nằm ở `web/cpack/ielts/data.js` (tên băm, immutable).
   - Module đọc đồng bộ thì `await IELTS_DATA.ready()` trong `render` của route (mẫu `App.lazy`).
   - SW prefetch lúc rảnh (`requestIdleCallback`) vào cache runtime, nên vẫn offline sau lần mở đầu.
   - Lợi: khoảng −18 KB gz khung.
   - Test: các test chạm `IELTS_DATA` + offline-e2e.
2. **CSS theo màn ra CSS gói.** Quy tắc chỉ dùng ở một gói (study/lesson/game…) chuyển vào CSS gói (`BCSS` trong app.js, `web/js/bundles.js`). Lợi: khoảng −8 đến −12 KB gz. Test: frame-consistency, ảnh QC.
3. **`sync.js` nạp lúc rảnh.**
   - Bỏ khỏi `index.html`/SHELL, nạp sau lần vẽ đầu hoặc khi đăng nhập.
   - Hàng đợi ghi cục bộ giữ nguyên; prefetch vào cache để chạy offline.
   - Lợi: khoảng −17 KB gz. Test: sync-pack, capacity.
4. **Dọn dẹp:**
   - Quy tắc CSS chết (danh sách trong PR, rà từng class: không có trong js/html/cpack/add-on, không ghép động).
   - `shell-size --move`.
   - Lợi: khoảng −1,5 KB gz.

**Sau mỗi PR:** hạ `budget.shellGz` xuống mức đo + 2 KB (trần chỉ đi xuống, `size-budget.mjs` 1c).

**Xong khi:**
- Khung ≤ 300 KB gz.
- LCP/INP mobile không xấu đi (mobile-qa).
- offline-e2e xanh.
- Không bỏ tính năng hay test nào.

## 3. Ngoài phạm vi
- Chỉ mục giọng đọc (phiên lang-es-fr-pt sau #3216/#3226).
- Gói ngôn ngữ: đã có cơ chế `CPACK_I18N` (scripts/lib/i18n-pack.mjs).
- Đổi thước đo sang bản đã minify: sẽ làm nới trần, cần chủ duyệt.
