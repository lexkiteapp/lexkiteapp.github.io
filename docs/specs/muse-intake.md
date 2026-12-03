# Clip Meta Muse → đăng tự động (bán tự động)

> TL;DR: chủ tạo clip trong app Meta AI và thả `<lang>-<chủ đề>.mp4` + `.txt` vào `lexkite-shorts/inbox/`; `muse-intake.yml` chấm QC ≥95 (định dạng, trùng, metadata, chính sách, nhãn AI), đạt thì vào kho shorts và autopilot tự đăng, không đạt thì vào `inbox/_rejected/` kèm lý do.

Trạng thái: tự duyệt 03/12/2026 (phiên điều phối giao, chủ đã duyệt hướng). Code: `scripts/video/muse/intake.py`, `.github/workflows/muse-intake.yml`, test `scripts/test/muse-intake.py`.

## 1. Vì sao bán tự động
Meta AI (Muse Video) miễn phí nhưng **không có API**. Không tự động hoá app bằng Chrome/bot. Phần duy nhất là tay người: chủ tạo clip trong app và thả file. Từ lúc file vào hộp nhận, mọi bước còn lại tự động và dùng lại đường ống có sẵn.

## 2. Hướng dẫn 3 bước cho anh
1. **Tạo clip** trong app Meta AI (dọc 9:16, 3–90 giây), lưu video về máy. Giữ nguyên file, không xoá watermark/metadata.
2. **Thả vào** repo riêng `lexkiteapp/lexkite-shorts`, thư mục `inbox/` (GitHub app hoặc web → *Add file → Upload files*):
   - `vi-coffee-order.mp4`: tên = `<ngôn ngữ kênh>-<chủ đề>` (chữ thường, gạch nối).
   - `vi-coffee-order.txt`, cùng tên: dòng 1 = tiêu đề (8–60 ký tự, đúng ngôn ngữ kênh), dòng 2 = một câu giá trị cho caption, dòng 3 (tuỳ chọn) = chủ đề hashtag (`food`, `travel`, `work`…).
3. **Xong.** Trong ≤ 1 giờ clip đạt vào kho và tự lên lịch đăng. Clip không đạt nằm ở `inbox/_rejected/` kèm `<tên>.why.txt` nói lý do; sửa rồi thả lại.

Hộp nhận chọn `lexkite-shorts/inbox/` vì đã có sẵn: repo riêng tư, chủ upload được từ điện thoại, CI có khoá ghi (`SHORTS_DEPLOY_KEY`). Không ghi R2 (đang đóng băng).

## 3. Luồng CI
`muse-intake.yml` (cron mỗi giờ phút 17 + chạy tay; inbox rỗng → dừng sau sparse clone ~20 s)
→ `intake.py`: từng file, chấm điểm theo trọng số (tổng 100, cần **≥ 95**, thực tế mọi cổng phải đạt):

| Cổng | Trọng số | Luật |
|---|---|---|
| name | 10 | `<lang>-<topic>.mp4`, lang thuộc 15 ngôn ngữ |
| video | 10 | ffprobe đọc được luồng video |
| length | 10 | 3–90 s |
| vertical | 10 | dọc, tỉ lệ rộng/cao 0,5–0,6 (9:16) |
| resolution | 10 | cạnh ngắn ≥ 720 px |
| dup | 20 | không trùng sha256 và pHash 8 khung (≥ 6/8 khung Hamming ≤ 6, `series_dedupe`) với clip Muse đã nhận |
| publish | 20 | `publish_meta.validate`: tiêu đề, giá trị, 3–5 hashtag, bình luận đầu đúng ngôn ngữ có `{link}`, cổng chính sách YPP/Meta (không mồi tương tác, không giật tít) |
| ai_label | 10 | `ai_content` + `ai_label` + hashtag `#aigenerated` |

→ đạt: chuyển vào `shorts/muse/<topic>-<sha8>/` (meta.json, mp4, ảnh bìa khung 1 s), ghi `shorts/index.json` qua `shorts_index.entry/update` (id `muse-<topic>-<sha8>-<lang>`, `qa.status='pass'`, `ai=true`, `source='meta-ai'`), đẩy repo
→ `drive-shorts.yml` (thêm `muse-intake` vào `workflow_run`) tải lên Kho Drive + manifest quản trị
→ autopilot social (`autoQueue` → `dist_social`): Meta trực tiếp FB/IG theo ledger-gap 4 giờ + trần/ngày; YouTube theo chế độ hiện tại (`manual` tới khi API audit xong)
→ reconcile đánh dấu `published`, báo như mọi bài khác.

## 4. Điều khoản & nhãn AI (kiểm 03/12/2026)
- **Meta AI Terms** (facebook.com/policies/other-policies/ais-terms): không cấp cũng không cấm dùng thương mại đầu ra; người dùng tự chịu trách nhiệm cách dùng; cấm dùng để lừa dối, xâm phạm IP, né cơ chế an toàn. → Dùng được cho bài học; không xoá watermark/metadata (né cơ chế an toàn), không giả người thật.
- **FB/IG** (transparency.meta.com): video AI *giống thật* phải khai báo, không khai → mất đề xuất. Hoạt hình không bắt buộc. Meta tự gắn nhãn khi file còn C2PA/IPTC → **không re-encode**, giữ nguyên file gốc.
- **YouTube**: nội dung AI giống thật phải khai báo; `youtube.js` đã luôn gửi `status.containsSyntheticMedia: true`. Khai báo không ảnh hưởng kiếm tiền YPP.
- **TikTok**: nhãn AI bắt buộc với cảnh/người giống thật; `_social_mgr.js` đã gửi `is_aigc: true`.
- Mọi clip Muse luôn mang `#aigenerated` trong caption (trung tính ngôn ngữ) + cờ `ai`. Graph API Reels chưa có trường nhãn AI công khai: dựa vào metadata C2PA + hashtag.

## 5. Ngoài phạm vi / theo dõi
- Không chấm hook/phụ đề/branding bằng thị giác như `qc_gate.py` (clip ngoài không có timeline). Muse clip là clip *không lời thoại bắt buộc*; nếu sau này cần phụ đề, thêm bước burn-in riêng.
- Không tự dịch tiêu đề: chủ viết tiêu đề đúng ngôn ngữ kênh ở file `.txt`.
