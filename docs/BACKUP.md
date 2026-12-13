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
| **Mã + nội dung repo** (bài học `content/lesson`, SEO/blog `content/{blog,seo,seo-en,dict,authority,explain}`, i18n `content/i18n`, `i18n/ui`, `web/i18n`) | GitHub `lexkiteapp/lexkiteapp.github.io` | ① `code-bundle.yml` CN 12:00: bundle **đầy đủ** mọi nhánh + tag → Drive 2 bản, giữ 2 tuần · ② **`code-mirror.yml` (mới)**: bundle **tăng dần** main sau mỗi lần đẩy (giãn cách 60′) + 09:41 hằng ngày → Drive 2 bản, giữ 6 · ③ gương git ngoài GitHub (tuỳ chọn, §3) | ① mỗi lượt: verify + fetch mọi ref + fsck + tải lại Drive · ② mỗi lượt: verify + list-heads + tải lại kiểm sha256 | main ≤ ~1 giờ trên Drive, **tức thời** trên GitLab private (trước: 7 ngày); nhánh PR/tag 7 ngày · RTO ~30′ (GitLab: clone ngay) | Đóng. Bản thứ ba: GitLab + Hugging Face (§3) |
| **D1 chính `lexkite-sync`** (users, docs = tiến độ/đồng bộ, league, class, notices, reports, config, quota, api_keys) | Cloudflare D1 | ① Time Travel (từng phút, 30 ngày – gói Paid từ 3/11) · ② `d1-backup.yml` **hằng ngày** 00:15: xuất mã hoá AES-256-GCM trong Worker → Drive 2 bản, giữ 14 ngày + 8 tuần, sổ `infra/backups/d1-main.json` (~1.300 dòng/lượt ≪ 1 % hạn mức đọc; lease `archive` bỏ qua khi D1 ≥ 50 %) | ② sau mỗi bản + hằng tháng (`backup-health`): tải lại, giải mã, nạp Miniflare, đối chiếu số dòng | Trong CF: 1′ · Ngoài CF: **24 giờ** (trước: 7 ngày) · RTO 5–30′ | Đóng (PR-2). Hằng giờ không chọn: Time Travel đã cho 1′ trong CF; 24 lần/ngày chồng lịch Kho Drive (`drive_pool` độc quyền) + 24 commit sổ/ngày |
| **D1 nội bộ `lexkite-internal`** (drive*, job_leases) | D1 tài khoản CF 2 | Time Travel; bảng Kho Drive dựng lại được từ chính Drive (`repair`/`verify`) | – | 1′ / 10′ | Chấp nhận (dữ liệu dựng lại được) |
| **Âm thanh** (`audio/l` 25,7k mp3, `audio/w`; ~1,3 GB / 68k file) | repo `lexkite-media-2` (GitHub Pages) qua Worker `lexkite-audio` (`audio.lexkite.com`); gốc cũ `lexkiteapp.github.io/audio` đóng băng làm dự phòng R2 `lexkite-audio-cdn` – đóng băng, không ghi · **`media-archive.yml` (T4 11:30)**: bundle đầy đủ kho m2 khi main đổi → Drive 2 bản; sổ `infra/backups/media.json` (head, tree, số file, sha256) | mỗi lượt: verify + fetch mọi ref + fsck + clone + tải lại Drive; hằng tháng: khôi phục → main/tree khớp sổ | ≤ 7 ngày / ~1 giờ (tải 2 GB + đẩy repo mới) | Đóng (PR-3) |
| **Ảnh** (vocab `lexkite-media-4` 64 MB/12,8k file; `lexkite-media` m1 797 MB; ảnh blog) | repo media m1/m4 (GitHub Pages); `content/lexicon/img.json` trong repo chính R2 `lexkite-media-cdn` – đóng băng · `media-archive.yml`: bundle m1 + m4 như âm thanh | như âm thanh | ≤ 7 ngày / ~1 giờ | Đóng (PR-3) |
| **Bản phát hành đã ký** (AAB, IPA, zip add-on) | artifact GitHub Actions (hết hạn 30–90 ngày) | `release-archive.yml` sau mỗi build + T7: 3 bản/loại → Drive 2 bản, sổ `infra/backups/releases.json` | kiểm sha256 khi tải | 0 / 15′ | Đủ |
| **GitHub Releases khác** (`wv-<id>` video web, `ota-*`, `vimg-masters`, model phát âm `pron-*`) | Releases repo chính | `media-archive.yml`: từng asset → Drive 2 bản + sha256 (`ota-*` 2 bản mới nhất + `ota-manifest`, `pron-model-*`, `vimg-masters`, `social-*`) | hằng tháng: tải 1 asset/tag, kiểm sha256 | ≤ 7 ngày / phút | Đóng (PR-3). Cố ý không sao lưu: `wv-*` (dựng lại từ công thức, VIDEO-STORAGE.md), `android-latest` (build lại), `pron-distill-*` (2,1 GB dữ liệu huấn luyện sinh lại bằng `scripts/pron/distill`) |
| **Footage giáo viên / thư viện cine** | repo `lexkite-footage`, Kho Drive | `footage-archive.yml` → Drive 2 bản, sổ `brand/library/cine/archive-manifest.json` | `footage-verify.yml` T2 hằng tuần | 1 ngày / giờ | Đủ |
| **Shorts** | công thức `lexkite-shorts` + master mp4 trên Drive | đã duyệt 2 bản, còn lại 1 bản (dựng lại từ công thức) | `shorts-rebuild.yml` | – | Đủ (theo VIDEO-STORAGE.md) |
| **Bản sao thứ ba (ngoài GitHub + Google)** | – | GitLab private (mã, mỗi lần đẩy) + Hugging Face dataset private (D1 mã hoá, mã, media, bản phát hành – hằng ngày) | hằng tháng tải lại từ HF kiểm sha256 | ≤ 1 ngày | Chờ chủ thêm 2 token (§3) |
| **Ghi âm người dùng** | **Không lưu** (MediaRecorder chỉ trong bộ nhớ trình duyệt – CONFIDENCE.md) | – | – | – | Không có dữ liệu để sao lưu |
| **Firebase Auth** (đăng nhập Google, project `lexkite-app`) | Firebase | **Không** | – | – | Mất project = uid mới → dữ liệu D1 (khoá theo uid) mồ côi. **Bước của chủ** §4 rồi PR xuất `auth:export` mã hoá |
| **Bí mật** (55 tên secret GitHub + secret Pages/Workers) | GitHub Secrets, Cloudflare dashboard | Danh sách TÊN: `docs/ACCOUNTS-LEDGER.md` (test `accounts.mjs` gác) | – | – | Giá trị chỉ chủ giữ (két mật khẩu) – **bắt buộc** có `DRIVE_ENC_KEY`, `KEYS_ENC_KEY` ngoài Cloudflare (§4) |
| **Cấu hình Cloudflare** | `wrangler.toml` + `workers/*/wrangler.toml` (trong git) · dashboard: DNS, biến môi trường Pages, Cache/Origin Rules | phần trong git theo bundle; dashboard **không** | – | – | **PR-5**: xuất hằng tuần DNS + tên biến Pages + rules (không giá trị) vào `infra/cloudflare/` |

**Bộ kho ngoài (13/12)**: `web/cinema/bg` + `brand/stitch/v3` + `brand/stitch/v2/**/*.png` chỉ còn ở `lexkiteapp/lexkite-native-snapshots` (`assets/cinema-bg`, `assets/stitch-v3`), ghim commit + sha256 ở `infra/offrepo.lock.json`; kho ngoài VỪA là nguồn VỪA là bản sao off-site (đã rời cây repo chính, vẫn còn trong lịch sử git repo chính). Khôi phục: `node scripts/media/offrepo.mjs pull`. Diễn tập: gate cinema-bg + stitch-quality-qc tải & kiểm sha256 mỗi lượt CI.

## 2. Giám sát "bản sao lưu cũ" + diễn tập khôi phục hằng tháng

`backup-health.yml` (`scripts/ops/backup-health.mjs`):
- **Hằng ngày 07:50 UTC – tuổi sổ**: mục mới nhất của MỌI sổ `infra/backups/*.json` so với hạn (code-bundle 8 ngày, code-mirror 2, d1-main 2, releases 8,
  media 8; test bắt buộc sổ mới phải được thêm vào danh sách gác). Quá hạn → cờ Quản trị › Kho Drive (`backup_code|backup_d1|backup_rel`) + workflow đỏ →
  `ci-triage` mở issue `ci-failure`. Bắt được cả lượt "xanh nhưng không ghi bản mới" mà `health-board` (chỉ xem workflow chạy đúng lịch) bỏ lọt.
- **Ngày 1 hằng tháng 09:20 UTC – diễn tập khôi phục từng loại** (chỉ TẢI từ Drive, không ghi): mã nguồn (bản đầy đủ + tăng dần → repo trống → main = sổ),
  D1 (giải mã → Miniflare → đối chiếu số dòng), kho media (bundle → main + tree = sổ), bản phát hành + asset Release (sha256). Lỗi → cờ + đỏ như trên.
- Chạy tay: Actions › backup-health › Run workflow (`drill` = có diễn tập). Cục bộ: `node scripts/ops/backup-health.mjs --stale`.
- Cờ chỉ được GỠ bởi lượt sao lưu xanh kế tiếp của chính loại đó (không tự gỡ khi chỉ hết quá hạn).

## 3. Mã nguồn – bundle tăng dần & gương git ngoài GitHub

**Khôi phục main tới lần đẩy gần nhất** (GitHub mất/xoá repo):
```bash
node scripts/ops/fetch-backup.mjs code --out out/restore          # bản đầy đủ mới nhất (mọi nhánh + tag)
node scripts/ops/fetch-backup.mjs code-inc --out out/restore      # bản tăng dần mới nhất (luỹ kế từ bản đầy đủ đó)
git clone out/restore/lexkite-repo-*.bundle restored && cd restored
git fetch ../out/restore/lexkite-main-*.inc.bundle +refs/heads/main:refs/heads/main   # cần --update-head-ok nếu đang đứng ở main
git log -1 main                                                   # = trường "main" của mục đầu infra/backups/code-mirror.json (sổ ở nhánh bot-state, xem dưới)
```
**Sổ `code-mirror.json` nằm ở nhánh `bot-state`, không phải main** (06/12, A2: commit bot làm `merge-recheck` của PR hết hạn). `code-mirror.yml` nạp sổ từ nhánh, ghi lại bằng `ledger-push.mjs --branch bot-state` (nhánh mồ côi chỉ có sổ; xung đột → gộp). Đọc tay: `git fetch origin bot-state && git show origin/bot-state:infra/backups/code-mirror.json`; `fetch-backup.mjs`/`backup-health.mjs` tự đọc `origin/bot-state` (thiếu → bản trong main).
Bản tăng dần ghi trường `baseName` = bản đầy đủ nó dựa vào; tải đúng cặp đó (`fetch-backup.mjs code --index N`). Pages hỏng → tải tay theo tên file trong sổ từ
thư mục `backups/code` và `backups/code-inc` trên Drive. Đẩy lại lên kho mới: xem ROLLBACK.md §2.

**Ngoài GitHub + ngoài Google (tài khoản chủ đã có sẵn, $0):**
- **GitLab private** `<user>/lexkite-mirror`: `code-mirror.yml` → `scripts/ops/gitlab-mirror.mjs` đẩy main sau **mỗi lần main đổi** (lấy nông 3 ngày, GitLab thiếu gốc
  thì đẩy đủ lịch sử; project tự tạo PRIVATE khi push lần đầu), kiểm `ls-remote` khớp, ghi `infra/backups/code-mirror.json › gitlab`. Khôi phục: `git clone https://gitlab.com/<user>/lexkite-mirror.git`.
- **Hugging Face dataset private** `<user>/lexkite-backup`: `offsite-sync.yml` (01:05 hằng ngày) → `scripts/ops/offsite-hf.mjs` chép bản MỚI NHẤT đã kiểm sha256 trên Drive:
  `d1/` (bản MÃ HOÁ), `code/full.bundle` + `code/main-inc.bundle`, `media/<m1|m2|m4>.bundle` (âm thanh, ảnh), `releases/…` (AAB/IPA/zip, asset Release). Đường dẫn cố định,
  `originals/<tag>/` (ảnh gốc ở release nháp `ORIGINALS`, tải thẳng từ GitHub, kiểm sha256 + diễn tập tải lại 1 tệp; không bao giờ xoá),
  gộp lịch sử sau mỗi lần đổi → dung lượng ≈ 1 ảnh chụp (~6 GB, trong hạn mức miễn phí). Sổ `infra/backups/offsite.json`.
  Khôi phục: `HF_TOKEN=… python3 scripts/ops/hf_put.py get <user>/lexkite-backup media/m2.bundle out/` rồi như §6.
- **Gác**: `backup-health` – GitLab trễ > 1 ngày, HF > 2 ngày → cờ + đỏ (ân hạn tới 17/12 để chủ thêm token); diễn tập tháng tải lại D1 + mã tăng dần + media m4 từ HF, kiểm sha256.

**Bước của chủ (~3 phút, chỉ chủ làm vì là tạo khoá truy cập):**
1. GitLab (đang đăng nhập) › Avatar › Edit profile › **Access tokens** › Add new token: tên `lexkite-ci-mirror`, hạn 1 năm, scope **write_repository** + **read_user** → Create → sao token.
2. Hugging Face (đang đăng nhập) › Settings › **Access Tokens** › Create new token › **Fine-grained**: tên `lexkite-ci-backup`, quyền *Repositories: Write access to contents/settings of all repos under your personal namespace* (+ *Create repos*) → sao token.
3. GitHub `lexkiteapp/lexkiteapp.github.io` › Settings › Secrets and variables › Actions › New repository secret: `GITLAB_TOKEN` = token GitLab; `HF_TOKEN` = token HF.
4. Báo Claude "đã thêm token" → Claude chạy tay `code-mirror` + `offsite-sync` + `backup-health` (drill) và ghi tên khoá/tài khoản vào `ACCOUNTS.local.md`.

## 4. Việc chỉ chủ làm được

- **Sổ tài khoản riêng tư `ACCOUNTS.local.md`** (email chủ từng dịch vụ + TÊN khoá, không giá trị; git-ignored; bảng D1 `acct_ledger`/`services` = Quản trị › Tài khoản/Dịch vụ): sau mỗi lần sửa chạy `NODE_USE_ENV_PROXY=1 node scripts/ops/private-backup.mjs ACCOUNTS.local.md` → bản MÃ HOÁ (AES-256-GCM, khoá từ DRIVE_ENC_KEY) lên Kho Drive `backups/private` 2 bản; sổ bản mã ở `~/.config/lexkite/private-backups.json` (không vào repo). Giải mã: `node scripts/ops/private-backup.mjs --decrypt <file.enc.json>`.
- **Giữ khoá ngoài Cloudflare**: `DRIVE_ENC_KEY` (giải mã sao lưu D1 + token Drive) và `KEYS_ENC_KEY` trong két mật khẩu + `~/.config/lexkite/`. Mất khoá = mất sao lưu.
- **Firebase Auth export**: Google Cloud console › IAM (project `lexkite-app`) › tạo service account `auth-backup` role **Firebase Authentication Viewer** → khoá JSON → secret
  GitHub `FIREBASE_AUTH_SA`. Có secret là PR xuất `auth:export` mã hoá (cùng khoá với D1) → Drive được bật.
- **Quyền token Cloudflare cho PR-5**: thêm **Zone › DNS › Read** vào token `CLOUDFLARE_API_TOKEN` (nếu chưa có) để xuất DNS.

## 5. Kế hoạch đóng lỗ hổng (một PR một lúc)

| PR | Nội dung | Trạng thái |
|---|---|---|
| PR-1 | `code-mirror.yml` bundle tăng dần + gương ngoài tuỳ chọn + file này | xong |
| PR-2 | D1 ngoài-CF hằng ngày (từ tuần), giữ 14 ngày + 8 tuần | xong |
| PR-3 | `media-archive.yml`: kho media m1/m2/m4 + Releases không dựng lại được → Drive 2 bản + sổ sha256 | xong |
| PR-4 | `backup-health.yml`: tuổi sổ hằng ngày + diễn tập khôi phục hằng tháng mọi loại → cờ/issue | xong |
| PR-5 | Xuất cấu hình Cloudflare (DNS, tên biến Pages, rules) hằng tuần | chờ quyền token |

## 6. Khôi phục kho media & asset Release

```bash
node scripts/ops/fetch-backup.mjs --list                                  # mọi bản: d1, code, code-inc, media-<id>, gh-<tag>, bản phát hành
node scripts/ops/fetch-backup.mjs media-m2 --out out/restore              # bundle kho âm thanh mới nhất (kiểm sha256)
git clone out/restore/lexkite-media-2-*.bundle lexkite-media-2 && cd lexkite-media-2
git rev-parse HEAD^{tree}                                                 # = "tree" của mục đầu media.json › repos.m2
git push --mirror https://x-access-token:$(gh auth token --user lexkiteapp)@github.com/lexkiteapp/lexkite-media-2.git   # CHỈ khi repo đích trống/đã mất; rồi bật GitHub Pages
node scripts/ops/fetch-backup.mjs gh-ota-manifest --out out/restore       # asset Release (mỗi asset 1 mục; --index N chọn asset khác)
```
Asset Release khôi phục: tạo lại release cùng tag trong repo chính rồi tải file lên (Releases › Draft new release). Worker `lexkite-audio`/`media` không cần đổi
khi repo media được dựng lại đúng tên (URL Pages giữ nguyên).
