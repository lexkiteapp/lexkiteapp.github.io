# es · fr · pt-BR – ma trận còn thiếu (đo 03/12/2026)

> TL;DR: nền A1→B2 đã đủ (content-score `target:es/fr/pt` = 100). Thiếu: C1/C2, kho đề còn mỏng, pt chưa mở cho người học. Số đo lại bằng `node scripts/content-score.mjs` và đếm trong `content/target/<tl>/`.
> Đọc khi: làm tiếp khóa es/fr/pt.

## Hiện có

| Mảng | es | fr | pt-BR |
|---|---|---|---|
| Từ qua cổng (chuẩn 3000) | 3038 | 3033 | 4539 |
| Điểm ngữ pháp A1–B2 / C1 / C2 | 165 / 35 / 30 | 168 / 34 / 31 | 170 / 0 / 0 |
| Câu điền từ + giải thích 15 ngôn ngữ + Can-do | A1–B2 | A1–B2 | A1–B2 |
| Cuộc gọi AI A1/A2/B1/B2/C1/C2 | 4/5/6/5/4/0 | 7/9/9/8/4/0 | 6/6/6/5/6/0 |
| Chủ đề phát âm | 8 | 12 | 8 |
| Xếp lớp (câu) | 40 | 40 | 40 |
| Lộ trình ngày | A1–B2 | A1–B2 | chưa có |
| Đề luyện (6 cấp × 2 đề × 10 điền từ + 6 nghe) | 12 | 12 | 12 |
| Mở cho người học (`web/js/target.js`) | có | có | chưa (`ready:false`) |

## Còn thiếu → lô (làm theo thứ tự)

1. **pt mở khóa**: lộ trình ngày (`drill-lib` TLP.pt `path`, gói dy, `day-ui` TLD.pt, route), add-on nhận câu pt (W6), `ready:true` + cờ `pt_course`/`pt_kill`. Bật cờ live = việc riêng có xác nhận.
2. **Ngữ pháp C1/C2**: es 65 điểm, fr 65 điểm (cloze 3/điểm, giải thích + Can-do 15 ngôn ngữ); pt soạn thêm kho điểm C1/C2 (~60) rồi cùng khuôn.
3. **Kho đề**: tăng số đề mỗi cấp (2 → ≥ 6) cho DELE/SIELE, DELF/DALF, Celpe-Bras; đề tự soạn từ nguồn Tatoeba (`exam-es-build.yml`), không chép đề thật.
4. **Cuộc gọi C2** (cả ba); cần thêm C2 vào `lvRank` (path-lib) và `LV` (calls-check).
5. **Lộ trình ngày C1/C2** (sau lô 2).
6. **Từ vựng C1+** (vượt 3000; lô `target-content.yml`).

## Cổng (không đổi)
Không hạ sàn, không nâng trần byte/tệp (gói lớn đặt ở `web/packs`); 15 ngôn ngữ; soát độc lập ≥ 10 % mỗi lô; LanguageTool trên CI; content-score chỉ tăng.
