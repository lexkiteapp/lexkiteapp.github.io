# 🏙️ LexKite City – truyện tranh học tiếng Anh

> TL;DR: mỗi seri 12 tập truyện tranh A1→B1 đọc từng khung trong `#/stories/city`; dùng lại lõi/quiz/thẻ từ của Stories, ảnh ở kho media, cờ `city` (mặc định BẬT 100% từ 11/12/2026, `DEFAULTS` ở functions/api/config.js).

| Seri | Tên | Trạng thái |
|---|---|---|
| S01 | The Last Envelope | **bật 100%** (owner duyệt 11/12/2026); tắt: `city='0'` hoặc `city_kill='1'` |
| S02 | First Week at Work | 9/12 tập – tập 2, 4, 6 chờ ảnh đúng (`WAIT` trong `stories-city.mjs`, các tập đó chưa có trong app); **bật 100%** theo duyệt của owner 14/12/2026 (`PARTIAL` trong `stories-city.mjs`); tắt riêng: `city_s02='0'` |
| S03 | Room 407 | đủ 12 tập, **bật 100%** (coordinator tự duyệt 14/12/2026, memory self-approve-all-1112); tắt riêng: `city_s03='0'` |
| S04 | The Midnight Café | **bật 100%** (coordinator duyệt ảnh chụp 11/12/2026); tắt riêng: `city_s04='0'` |
| S05 | Lost in London | đủ 12 tập, **bật 100%** (coordinator tự duyệt 14/12/2026, memory self-approve-all-1112); tắt riêng: `city_s05='0'` |
| S10 | Year 2090 | đủ 12 tập, **bật 100%** (coordinator duyệt 14/12/2026); Kit tạm giọng carlos (backlog nâng giọng); tắt riêng: `city_s10='0'` |
| S06 | The Neighbour’s Dog | đủ 12 tập, **bật 100%** (coordinator tự duyệt 13/12/2026, memory self-approve-all-1112); tắt riêng: `city_s06='0'` |
| S07 | Case Files: Maple Street | đủ 12 tập, **bật 100%** (coordinator tự duyệt 13/12/2026, memory self-approve-all-1112); tắt riêng: `city_s07='0'` |
| S08 | The Job Interview | đủ 12 tập, **bật 100%** (coordinator tự duyệt 13/12/2026, memory self-approve-all-1112); tắt riêng: `city_s08='0'` |
| S09 | Island of Seven Words | đủ 12 tập, **bật 100%** (coordinator tự duyệt 13/12/2026, memory self-approve-all-1112); tắt riêng: `city_s09='0'` |

Mỗi seri 12 tập A1→B1, mỗi tập 4 chương × 12 khung + 1 bìa. Thêm seri: nội dung `city-sNN-*` → một dòng trong `CITY` (`stories/ui.js`, có `key` tới khi owner duyệt) → một gói trong `bundles.js` → khoá trong `config.js` + `admin.js` → một dòng `PACK` ở test.

## Người học thấy gì
1. `#/stories` → thẻ **LexKite City** (chỉ khi cờ bật) → `#/stories/city[/sNN]`: nút chọn seri (khi có ≥ 2 seri đang bật), lưới 12 tập, nút Đọc tiếp. Mở lại thì về seri vừa đọc.
2. `#/stories/city-sNN-eNN/<chương>/<khung>`: mỗi lần một khung. Chữ HTML nằm trên dải giấy phía trên ảnh; chạm từ → thẻ nghĩa / Đã biết / Học (dùng lại của Stories). Lật bằng nút, vuốt, phím ←→.
3. **Nghe**: đọc khung hiện tại rồi tự lật tới hết chương. Có mp3 + mốc câu thì dùng (stories-audio.yml dựng sau khi vào main), chưa có thì `UI.tts` từng câu. Nhân vật nữ = giọng Ama, nam = giọng Carlos.
4. Hết 12 khung: câu nói mẫu → quiz 3 câu có lời giải → tổng kết, chương/tập tiếp.

## Dữ liệu
- Nguồn: `content/stories/city-sNN-eNN.json`, `kind: "comic"` – đi qua cùng cổng với Stories (cấp từ, ngữ pháp, quiz, giọng ≤ 150 wpm). Thêm `sentences[].img/h`, `clue`, `say`.
- `build-lib.mjs` tách mỗi seri một gói lười (`city1` = `city.js`, `city2` = `city-s02.js`, `city3` = `city-s03.js`, `city4` = `city-s04.js`, `city5` = `city-s05.js`, `city10` = `city-s10.js`, `city6` = `city-s06.js`, `city7` = `city-s07.js`, `city8` = `city-s08.js`, `city9` = `city-s09.js`); mã đọc chung ở gói `city`. Người không mở không tải byte nào; mở seri nào chỉ tải dữ liệu seri đó.
- Tiến độ chương: `game.story` (đồng bộ như Stories). Khung đang đọc: `lk.st.cp` (trên máy).

## Ảnh
- Mỗi khung hai cỡ WebP: `<tên>-720.webp` (q72, ~50 KB, điện thoại) và `<tên>.webp` (≤ 1280, q76, ~116 KB, màn lớn), chọn bằng `srcset`; bìa một cỡ 640. Mỗi seri ≤ 100 MB. Tên băm, ở kho **lexkite-media-4** `city/sNN/eNN/`; không có tệp ảnh nào trong repo này.
- Chỉ ~1/3 khung gốc có dải kem đầy đủ → cắt dải có sẵn, dựng dải bằng HTML cho **mọi** khung để đồng nhất và không che mặt nhân vật.
- Phục vụ từ GitHub Pages của m4, lỗi thì raw.githubusercontent.com (jsDelivr từ chối kho > 50 MB), vẫn lỗi thì giữ chỗ + nút Thử lại, có mạng thì tự nạp lại (chữ vẫn đọc được). Không đẩy lên R2: guard $0 đang đóng băng R2. Khi R2 mở lại, thêm nhánh `city/` vào `scripts/cdn/hosts.mjs` và đổi `HOSTS` trong `comic.js`.
- Chỉ nạp khung hiện tại + 2 khung kế (bật tiết kiệm dữ liệu: không đón trước). Service worker không precache, không lưu ảnh.
- Cổng: `scripts/stories/check-media.mjs` (workflow `city-media.yml`) – thiếu ảnh, sai tỉ lệ hoặc CDN không trả 200/206 là đỏ.

## Cờ (`/api/config`, đặt ở Quản trị)
| Khoá | Nghĩa |
|---|---|
| `city` | `1` bật cho mọi người, `0` tắt |
| `city_pct` | % thiết bị khi `city` trống |
| `city_kill` | `1` tắt khẩn mọi seri, thắng mọi cờ và cả ghim máy |
| `city_s02` | trống hoặc `1` = mở seri 02 (mặc định, 9/12 tập); `0` = ẩn. Thử một máy: `?city_s02=0` |
| `city_s03` | trống hoặc `1` = mở seri 03 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s03=0` |
| `city_s04` | trống hoặc `1` = mở seri 04 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s04=0` |
| `city_s05` | trống hoặc `1` = mở seri 05 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s05=0` |
| `city_s10` | trống hoặc `1` = mở seri 10 (mặc định); `0` = ẩn. Thử một máy: `?city_s10=0` |
| `city_s06` | trống hoặc `1` = mở seri 06 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s06=0` |
| `city_s07` | trống hoặc `1` = mở seri 07 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s07=0` |
| `city_s08` | trống hoặc `1` = mở seri 08 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s08=0` |
| `city_s09` | trống hoặc `1` = mở seri 09 (mặc định); `0` = ẩn (không nút chọn, link sâu không mở). Thử một máy: `?city_s09=0` |

Thử trên một máy: `?city=1` (bỏ ghim: `?city=0`).

## Xong khi
Cổng nội dung + i18n 15 ngôn ngữ + ngân sách xanh; test `scripts/test/stories-city.mjs`; owner duyệt ảnh mobile/desktop sáng/tối.
