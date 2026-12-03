# BACKUP – kiểm kê sao lưu theo loại dữ liệu, RPO/RTO, lỗ hổng & cách khôi phục

> TL;DR: Mỗi loại dữ liệu Lexkite: nguồn gốc, bản sao lưu (ở đâu, bao lâu một lần, đã diễn tập chưa), RPO/RTO và lỗ hổng còn lại. Tất cả $0, việc nặng chạy trên CI. Lệnh khôi phục chi tiết: docs/ROLLBACK.md.
> Đọc khi: thêm loại dữ liệu mới, kiểm tra "mất nguồn chính thì dựng lại được không", hoặc đang khôi phục.

Cập nhật 3/12/2026. Một nguồn mỗi chủ đề: **ROLLBACK.md** = quy trình sự cố + lệnh khôi phục từng hệ; **file này** = kiểm kê, mục tiêu RPO/RTO, lỗ hổng và
kế hoạch đóng. Nguyên tắc: miễn phí 100 % (GitHub Actions + Kho Drive của chủ + D1 Time Travel), R2 đang đóng băng ($0) nên **không** dùng làm bản sao,
dữ liệu người dùng luôn **mã hoá** trước khi rời Cloudflare và không bao giờ vào repo công khai.

RPO = tối đa bao nhiêu dữ liệu mới nhất có thể mất. RTO = thời gian dựng lại từ bản sao lưu.

## 1. Kiểm kê (một dòng mỗi loại)

| Loại | Nguồn gốc | Bản sao lưu hiện có | Diễn tập | RPO / RTO | Lỗ hổng → cách đóng |
|---|---|---|---|---|---|
| **Mã + nội dung repo** (bài học `content/lesson`, SEO/blog `content/{blog,seo,seo-en,dict,authority,explain}`, i18n `content/i18n`, `i18n/ui`, `web/i18n`) | GitHub `lexkiteapp/lexkiteapp.github.io` | ① `code-bundle.yml` CN 12:00: bundle **đầy đủ** mọi nhánh + tag → Drive 2 bản, giữ 2 tuần · ② **`code-mirror.yml` (mới)**: bundle **tăng dần** main sau mỗi lần đẩy (giãn cách 60′) + 09:41 hằng ngày → Drive 2 bản, giữ 6 · ③ gương git ngoài GitHub (tuỳ chọn, §3) | ① mỗi lượt: verify + fetch mọi ref + fsck + tải lại Drive · ② mỗi lượt: verify + list-heads + tải lại kiểm sha256 | main ≤ ~1 giờ (trước: 7 ngày); nhánh PR/tag 7 ngày · RTO ~30′ | Đóng ở PR này. Gương ngoài cần chủ tạo tài khoản (§3) |
| **D1 chính `lexkite-sync`** (users, docs = tiến độ/đồng bộ, league, class, notices, reports, config, quota, api_keys) | Cloudflare D1 | ① Time Travel (từng phút, 30 ngày – gói Paid từ 3/11) · ② `d1-backup.yml` T2 00:15: xuất mã hoá AES-256-GCM trong Worker → Drive 2 bản, giữ 8 tuần, sổ `infra/backups/d1-main.json` | ② sau mỗi bản: tải lại, giải mã, nạp Miniflare, đối chiếu số dòng | Trong CF: 1′ · Ngoài CF: **7 ngày** · RTO 5–30′ | Ngoài-CF chỉ hằng tuần → **PR-2**: hằng ngày (dưới ngưỡng đọc, lease `archive` ≤ 50 %) |
| **D1 nội bộ `lexkite-internal`** (drive*, job_leases) | D1 tài khoản CF 2 | Time Travel; bảng Kho Drive dựng lại được từ chính Drive (`repair`/`verify`) | – | 1′ / 10′ | Chấp nhận (dữ liệu dựng lại được) |
| **Âm thanh** (`audio/l` 25,7k mp3, `audio/w`; ~1,3 GB / 68k file) | repo `lexkite-media-2` (GitHub Pages) qua Worker `lexkite-audio` (`audio.lexkite.com`); gốc cũ `lexkiteapp.github.io/audio` đóng băng làm dự phòng | R2 `lexkite-audio-cdn` (`cdn-mirror.yml`) – **ĐÓNG BĂNG**, không ghi | – | **Không có bản thứ 2 ngoài GitHub** cho file mới sau khi R2 đóng băng | **PR-3**: sổ sha256 + bundle git của repo media → Drive (2 bản) + script khôi phục |
| **Ảnh** (vocab `lexkite-media-4` 64 MB/12,8k file; `lexkite-media` m1 797 MB; ảnh blog) | repo media m1/m4 (GitHub Pages); `content/lexicon/img.json` trong repo chính | R2 `lexkite-media-cdn` – đóng băng | – | Như âm thanh | **PR-3** (cùng cơ chế) |
| **Bản phát hành đã ký** (AAB, IPA, zip add-on) | artifact GitHub Actions (hết hạn 30–90 ngày) | `release-archive.yml` sau mỗi build + T7: 3 bản/loại → Drive 2 bản, sổ `infra/backups/releases.json` | kiểm sha256 khi tải | 0 / 15′ | Đủ |
| **GitHub Releases khác** (`wv-<id>` video web, `ota-*`, `vimg-masters`, model phát âm `pron-*`) | Releases repo chính | Không (bundle git không chứa asset Release) | – | – | **PR-3**: sổ sha256 định kỳ + bản sao Drive cho loại không dựng lại được (`ota-*`, `pron-*`, `vimg-masters`); `wv-*` dựng lại từ công thức (VIDEO-STORAGE.md) |
| **Footage giáo viên / thư viện cine** | repo `lexkite-footage`, Kho Drive | `footage-archive.yml` → Drive 2 bản, sổ `brand/library/cine/archive-manifest.json` | `footage-verify.yml` T2 hằng tuần | 1 ngày / giờ | Đủ |
| **Shorts** | công thức `lexkite-shorts` + master mp4 trên Drive | đã duyệt 2 bản, còn lại 1 bản (dựng lại từ công thức) | `shorts-rebuild.yml` | – | Đủ (theo VIDEO-STORAGE.md) |
| **Ghi âm người dùng** | **Không lưu** (MediaRecorder chỉ trong bộ nhớ trình duyệt – CONFIDENCE.md) | – | – | – | Không có dữ liệu để sao lưu |
| **Firebase Auth** (đăng nhập Google, project `lexkite-app`) | Firebase | **Không** | – | – | Mất project = uid mới → dữ liệu D1 (khoá theo uid) mồ côi. **Bước của chủ** §4 rồi PR xuất `auth:export` mã hoá |
| **Bí mật** (55 tên secret GitHub + secret Pages/Workers) | GitHub Secrets, Cloudflare dashboard | Danh sách TÊN: `docs/ACCOUNTS-LEDGER.md` (test `accounts.mjs` gác) | – | – | Giá trị chỉ chủ giữ (két mật khẩu) – **bắt buộc** có `DRIVE_ENC_KEY`, `KEYS_ENC_KEY` ngoài Cloudflare (§4) |
| **Cấu hình Cloudflare** | `wrangler.toml` + `workers/*/wrangler.toml` (trong git) · dashboard: DNS, biến môi trường Pages, Cache/Origin Rules | phần trong git theo bundle; dashboard **không** | – | – | **PR-5**: xuất hằng tuần DNS + tên biến Pages + rules (không giá trị) vào `infra/cloudflare/` |

## 2. Giám sát "bản sao lưu cũ" (stale)

Hiện có: mỗi workflow sao lưu đặt cờ Quản trị › Kho Drive (`backup_code`, `backup_d1`, `backup_rel`) khi lỗi; `health-board.yml` bắt workflow **không chạy đúng lịch**.
Chưa có: kiểm **tuổi sổ** `infra/backups/*.json` (lượt xanh nhưng không ghi bản mới vẫn lọt). → **PR-4**: `backup-drill.yml` hằng tháng diễn tập khôi phục
từng loại (bundle đầy đủ + tăng dần → repo trống; D1 → Miniflare; mẫu media → sha256) + kiểm tuổi sổ hằng ngày → cờ + issue khi quá hạn.

## 3. Mã nguồn – bundle tăng dần & gương git ngoài GitHub

**Khôi phục main tới lần đẩy gần nhất** (GitHub mất/xoá repo):
```bash
node scripts/ops/fetch-backup.mjs code --out out/restore          # bản đầy đủ mới nhất (mọi nhánh + tag)
node scripts/ops/fetch-backup.mjs code-inc --out out/restore      # bản tăng dần mới nhất (luỹ kế từ bản đầy đủ đó)
git clone out/restore/lexkite-repo-*.bundle restored && cd restored
git fetch ../out/restore/lexkite-main-*.inc.bundle +refs/heads/main:refs/heads/main   # cần --update-head-ok nếu đang đứng ở main
git log -1 main                                                   # = trường "main" của mục đầu infra/backups/code-mirror.json
```
Bản tăng dần ghi trường `baseName` = bản đầy đủ nó dựa vào; tải đúng cặp đó (`fetch-backup.mjs code --index N`). Pages hỏng → tải tay theo tên file trong sổ từ
thư mục `backups/code` và `backups/code-inc` trên Drive. Đẩy lại lên kho mới: xem ROLLBACK.md §2.

**Gương git ngoài GitHub (tuỳ chọn, $0) – bước của chủ, ~5 phút:**
1. Tạo tài khoản GitLab miễn phí (hoặc Codeberg) → **New project › Create blank** `lexkite-mirror`, Visibility **Private**, bỏ README.
2. Project › Settings › Access tokens → tên `ci-mirror`, role **Maintainer**, scope **write_repository**, hạn 1 năm → sao token.
3. GitHub `lexkiteapp/lexkiteapp.github.io` › Settings › Secrets › Actions › **New secret** `MIRROR_GIT_URL` =
   `https://oauth2:<token>@gitlab.com/<tên-tài-khoản>/lexkite-mirror.git` (Codeberg: `https://<user>:<token>@codeberg.org/<user>/lexkite-mirror.git`).
4. Actions › code-mirror › Run workflow. Từ đó mỗi ngày CI đẩy `main` sang đó (log che URL). Không có secret → bước tự bỏ qua.

## 4. Việc chỉ chủ làm được

- **Giữ khoá ngoài Cloudflare**: `DRIVE_ENC_KEY` (giải mã sao lưu D1 + token Drive) và `KEYS_ENC_KEY` trong két mật khẩu + `~/.config/lexkite/`. Mất khoá = mất sao lưu.
- **Firebase Auth export**: Google Cloud console › IAM (project `lexkite-app`) › tạo service account `auth-backup` role **Firebase Authentication Viewer** → khoá JSON → secret
  GitHub `FIREBASE_AUTH_SA`. Có secret là PR xuất `auth:export` mã hoá (cùng khoá với D1) → Drive được bật.
- **Quyền token Cloudflare cho PR-5**: thêm **Zone › DNS › Read** vào token `CLOUDFLARE_API_TOKEN` (nếu chưa có) để xuất DNS.

## 5. Kế hoạch đóng lỗ hổng (một PR một lúc)

| PR | Nội dung | Trạng thái |
|---|---|---|
| PR-1 | `code-mirror.yml` bundle tăng dần + gương ngoài tuỳ chọn + file này | PR này |
| PR-2 | D1 ngoài-CF hằng ngày (từ tuần), cùng ngân sách đọc/lease | kế tiếp |
| PR-3 | Repo media m1/m2/m4 + Releases không dựng lại được → sổ sha256 + Drive 2 bản + `media-restore` | kế tiếp |
| PR-4 | `backup-drill.yml` diễn tập hằng tháng mọi loại + kiểm tuổi sổ hằng ngày → cờ/issue | kế tiếp |
| PR-5 | Xuất cấu hình Cloudflare (DNS, tên biến Pages, rules) hằng tuần | chờ quyền token |
