# Muse – lưu trữ & phát âm thanh giáo viên (46.451 bản thu)

> TL;DR: Bản thu Muse nén mp3 40 kbps/24 kHz mono (~1 GB), chia kho media GitHub Pages $0: F+T0+T1 → m2, T2 → m3, T3 → m5. Tên tệp = khóa `lineKey` (băm nội dung câu), không ghi đè; chỉ mục `-s3` là công tắc; rollback = một commit chỉ mục.
> Đọc khi: thêm giọng/lô Muse, mở kho media mới, khôi phục hoặc rollback âm thanh Muse.

## Cấu trúc
- Nguồn: Drive owner giữ bản gốc 4,55 GB + SHA256 (không đổi). Zip `LexKite_thu_am_46451_phanNN_*.zip`, tệp `emma_james/{emma,james}/<khóa>.mp3`.
- Nén (CI): `ffmpeg` mono 24 kHz 40 kbps, −16 LUFS; gate người (`docs/MUSE.md`: WER ≤ 10 %, ồn, độ dài, clipping). Không dùng R2 (9,98/10 GB), không Opus (Safari/iOS cũ).
- Kho theo tầng (độc lập, ≤ 0,9 GB/kho; Pages mềm 100 GB băng thông/tháng mỗi kho): `m2` = F + T0 + T1 · `m3` = T2 · `m5` = T3 (m4 đã là kho ảnh). Mở kho: `GH_TOKEN=… bash scripts/media/open-repo.sh <N>` rồi `infra/media-repos.json` state=open, `infra/resources.json`, ORIGINS Worker (xem dưới).
- Đường tới người dùng: `audio.lexkite.com/audio/l/<khóa>-s3.mp3` (Worker `lexkite-audio` dò `ORIGINS` theo thứ tự **m2 → m3 → m5 → gốc cũ**, cache 1 năm, Range 206) → app `UI.tts`/`KVoice.teacherLine` (chỉ phát khi khóa có trong chỉ mục `-s3`). Thiếu/hỏng → lùi Kokoro; cầu dao `lk.cfg.v.teacher_lines=0` / `lk.tl=0`.

## Bất biến & rollback
1. Tên tệp theo băm nội dung câu, KHÔNG ghi đè; đổi giọng = thêm tệp mới (khóa/giọng khác) + đổi chỉ mục. Tệp cũ còn nguyên.
2. Chỉ mục `web/cpack/audio/s3-index*.js` (theo tầng M) quyết app có dùng tệp không; rollback = `git revert` commit chỉ mục (một commit, không đụng tệp). Run `audio-v3` có bước `rollback_tier`.
3. Cách ly lỗi: mỗi tầng một kho; một kho chết → Worker thử kho kế, hết → các dòng tầng đó rơi Kokoro, app vẫn chạy. Client chỉ giữ base CDN + m2 + gốc cũ (đồng bộ native `VoiceCore`/`AudioLogic`, vector golden) – kho m3/m5 chỉ qua CDN.
4. Băng thông: ước 1 người dùng/ngày ≈ 1–3 MB Muse; CDN cache 1 năm nên Pages chỉ nhận lượt miss. Đo ở `storage-watch` (+ cảnh báo ≥ 70 %).

## Giám sát & sao lưu
- Hằng đêm `muse-watch.yml` → `scripts/muse/watch.mjs`: ~200 khóa -s3 rải đều chỉ mục phải 200 audio/mpeg > 1 KB ở Pages kho (không chạm Worker prod). Lỗi → job đỏ → ci-triage mở issue `ci-failure`.
- Sao lưu (luật backup HARD): Drive owner = bản gốc; bản nén lưu thêm làm Release asset (≤ 1,9 GB/tệp) ở repo PRIVATE `lexkite-media-backup` + checksum + script dựng lại m2/m3/m5; diễn tập khôi phục 1 lần bằng CI, ghi kết quả vào `docs/muse/`. Kho media vẫn nằm trong `infra/backups/media.json` (bundle Drive).

## Nạp hàng loạt (runbook, đã dựng ở PR2)
1. Giải nén 10 zip vào `$MUSE_ROOT` (mỗi phần `phanNN/emma_james/{emma,james}/*.mp3`); kiểm SHA256 trước.
2. Mỗi tầng-nhóm một đợt, vào MỘT kho: `MUSE_ROOT=… bash scripts/muse/shard.sh 'F-loigiaovien,T0,T1' 4 --dispatch m3` (chia lô CSV đều thành 4 nhánh `muse-in/*` của repo PRIVATE `lexkite-muse-staging` – KHÔNG phải repo chính, vì object git ở lại đến gc; tạo repo + khoá chỉ đọc một lần: owner chạy `scripts/muse/open-staging.sh`, mỗi nhánh ≤ ~4k tệp; đợt T2+T3 vào m5 với ~8 shard). Chỉ git push + 1 lệnh dispatch, không xử lý âm thanh trên máy.
3. `audio-v3.yml` (inputs `muse_branches`, `muse_repo`, `muse_asr1`): mỗi shard một job song song (≤ 8, chừa ≥ 16 runner), ASR lượt 1 `small.en` (bench 15/12 trên 200 tệp F-001: base.en nhanh hơn 1,7× nhưng BỎ LỌT 1 tệp "Imme-gration" mà small bắt được → không dùng base), trượt → `medium.en` (ngưỡng WER ≤ 10 %, nhiễu, −16 LUFS, độ dài, clipping KHÔNG đổi), nén mp3 40 kbps (`AV3_BR`). Publish gộp: đo độ to → đẩy vào kho đích (`push.mjs --repo`) → chỉ mục `-s3` → sổ `infra/muse-thieu.tsv` (tệp phải thu lại / lỗi; gỡ khi nạp đạt).
4. Xong: xoá nhánh `muse-in/*`; dọn `$MUSE_ROOT`.

## Việc còn mở
1. Mở m3, m5 (`open-repo.sh`) → `infra/media-repos.json` state=open, thêm vào ORIGINS Worker `workers/audio/index.js` (thứ tự m2 → m3 → m5 → gốc cũ) + `wrangler deploy`; `origin.mjs/py` sắp audio theo id tăng (khớp Worker). Trước đó đợt thử chạy được với `muse_repo=m2`.
2. PR3: sao lưu (Release asset private) + diễn tập khôi phục; manifest băm nội dung cho `watch.mjs`.
