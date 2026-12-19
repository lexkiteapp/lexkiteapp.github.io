# STORAGE – dung lượng repo chính & kho media (24/10/2026)

> TL;DR: Dung lượng repo chính và kho media (24/10): số đo trước→sau, âm thanh ở kho media, không viết lại lịch sử git, cổng size-guard. Số đo ở infra/storage-forecast.json.
> Đọc khi: thêm file lớn/media.

Nguồn sự thật: `infra/media-repos.json` (kho media, round-robin theo hash), `infra/resources.json` (sổ tài nguyên), số đo `infra/storage-forecast.json`
(= `web/data/storage-forecast.json`, Quản trị › 💾 Lưu trữ). Đo lại: `node scripts/lexicon/expand/forecast.mjs --measure` (storage-watch hằng tuần, tự commit số đo).

## 1. Đo 24/10 (trước → sau)
| Repo | Cây đầu nhánh | Số tệp | API (cả lịch sử) |
|---|---|---|---|
| lexkiteapp.github.io (chính) | 711 MB → ~229 MB | 31.669 → ~4.180 | 945 MB → ~945 MB (lịch sử giữ nguyên, §3) |
| lexkite-media (m1) | ~583 MB | – | 583 MB · state `full` (ảnh blog/thư viện vẫn ghi qua pipeline riêng, KHÔNG nhận âm thanh) |
| lexkite-media-2 (m2, mới) | 0 → ~514 MB | 27.489 | ~0,5 GB |

Nặng nhất trong cây repo chính trước khi chuyển: `web/audio/l` 475,7 MB / 25.674 mp3 (câu bài nghe) · `brand/library/cine` 99,3 MB / 186 · `extension/app/js` 20,9 MB ·
`web/i18n/explain` 10,8 MB · `web/i18n/content` 8,1 MB · `web/js/i18n` 7,9 MB · `web/audio/w` 5,9 MB / 1.811 mp3 (giọng từ). Ảnh (`web/img`, `store`, `mobile/icons`) < 12 MB tổng.

## 2. Âm thanh ở kho media (đã làm)
- mp3 `audio/l/*` + `audio/w/*` ở **lexkite-media-2** (Pages legacy `main /`, `.nojekyll`, robots chặn). Repo chính chỉ giữ chỉ mục: `web/cpack/audio/audio-index.js`, `web/audio/w/index.txt`.
- Phục vụ: `https://audio.lexkite.com/audio/<l|w>/<khoá>.mp3` – Worker `lexkite-audio` (`workers/audio/index.js`) dò `ORIGINS` theo thứ tự (m2 → gốc cũ `lexkiteapp.github.io/audio`), trả bản 200 đầu, header `X-Origin`. Cache 1 năm.
- Dự phòng phía máy khách: `AUDIO_BASES`/`UI.audioUrl` (web/js/ui.js), `listening.js`, `site-layout.mjs` (trang SEO), `extension/newtab.js`, `web/sw.js`: CDN → `lexkiteapp.github.io/lexkite-media-2/audio/l/` → gốc cũ.
- Sinh mới (CI): `gen-audio.mjs` / `gen-word-audio.mjs` ghi `.media-out/` (gitignore) → `scripts/media/push.mjs` (clone nông+thưa+không blob, deploy key secret `MEDIA2_DEPLOY_KEY`) → **đẩy thành công** mới commit chỉ mục. `pages.yml` giờ chỉ KIỂM (`audio-cdn-check.mjs --media` + mẫu HTTP), không deploy.
- `WORD_AUDIO_EXPAND=1` bật trong `word-audio.yml` (từ mở rộng 20k) – mp3 vào m2, không vào repo chính.
- Giới hạn tệp: dist Cloudflare Pages vẫn ≤ 18.000 (build-web.sh, âm thanh không vào dist). Kho media: `soft_files` 60.000/kho (cảnh báo 70 %).

### Gỡ dự phòng (sau 1 bản phát hành, ≥ 31/10/2026)
Xoá gốc cuối `https://lexkiteapp.github.io` trong `workers/audio/index.js` (`wrangler deploy`), phần tử thứ 3 của `AUDIO_BASES` (ui.js), `site-layout.mjs`, `newtab.js`, phần tử thứ 2 của `alt` trong `sw.js`; có thể tắt Pages repo chính. Kiểm không còn `X-Origin: legacy` trước khi gỡ.

### Mở kho mới (m3) khi m2 ≥ 70 %
1. `POST /user/repos` `lexkite-media-3` (public, không issues/wiki) · đẩy `.nojekyll`, `index.html`/`404.html` chuyển về lexkite.com, `robots.txt` Disallow · `POST /repos/…/pages` `{build_type: legacy, source: {branch: main, path: /}}`.
2. Deploy key (ghi) → secret `MEDIA3_DEPLOY_KEY` (sealed-box với public key secrets) · workflow xuất `MEDIA_KEY_M3`.
3. `infra/media-repos.json`: m2 `state: full`, m3 `state: open` · `infra/resources.json` mục media-3 → "Miễn phí" · thêm m3 vào **đầu** `ORIGINS` Worker + `wrangler deploy`.
Tệp đã đặt không bao giờ dời; Worker dò mọi kho nên URL không đổi.

## 2b. Ảnh chuẩn snapshot native (kho ngoài, 01/12/2026)
- Cây repo chính chạm trần size-guard 600 MB (602,6 MB) → 1.095 PNG snapshot (iOS `__Snapshots__` 599 + Android `src/test/snapshots` 497, ~134 MB) dời sang `lexkiteapp/lexkite-native-snapshots` (public, bố cục `ios/…`, `android/…`). KHÔNG commit PNG này vào repo chính (gitignore).
- `native/snapshots.lock.json` ghim repo + commit + số ảnh + sha256 danh sách. `node scripts/native/pull-baselines.mjs` tải về đường dẫn cũ (bỏ qua nếu đã khớp; `--check` kiểm cục bộ; `--push` đẩy ảnh mới lên kho + cập nhật lock). native-ios/android/visual gọi nó đầu job.
- Lịch sử git không viết lại (§3): blob PNG cũ vẫn trong lịch sử.

## 2c0. Bộ kho ngoài theo khoá (01→13/12/2026, size-guard đỏ: cây 616,5 MB > 600)
- Cây tăng ~9 MB/ngày (516,9 MB 2/12 → 616,5 MB 13/12: extension/app/cpack, web/cinema/bg, content/target/ko…). Dời tệp KHÔNG chạy ở runtime sang `lexkiteapp/lexkite-native-snapshots` (`assets/<bộ>/`): `cinema-bg` (web/cinema/bg, 13,4 MB) · `stitch-v3` (brand/stitch/v3, 12,6 MB).
- Khoá `infra/offrepo.lock.json` (commit + số tệp + sha256 danh sách tệp). `node scripts/media/offrepo.mjs pull|check|push [bộ]`; thư mục gitignore. Gate `cinema-bg.mjs` và workflow stitch-quality-qc tải trước khi chấm – tải lỗi/lệch sha256 = ĐỎ (không bỏ qua). Kho ngoài là bản sao off-site (docs/BACKUP.md).
- Lô 3 – §2c1 (13/12): `extension/app` (3011 tệp, ~60 MB) là BẢN SINH của web/ (build-extension.sh) → gỡ khỏi git (`/extension/app/` gitignore). Bản dựng thử từ main 4199d630: 3011 tệp, 0 khác biệt so với bản đã commit. Dựng lúc dùng: `npm ci` (regen-generated, PR/GEN_REGEN), ext-e2e/cws-publish/cws-media/store-shots tự `bash scripts/build-extension.sh`; local: chạy lệnh đó. Bot gen-sync/audio/i18n/wordlists/vocab-img… thôi commit thư mục này. `ext-sync` (build-extension.sh --check): thư mục không có → chỉ kiểm dựng thử; có (đã dựng) → so từng sha với bản dựng mới. ext-e2e lọc theo nguồn web/js/*.

- Lô 2 (13/12): `stitch-v2-png` (brand/stitch/v2/**/*.png, 102 ảnh ~8,7 MB; bộ có `ext` chỉ dời đuôi đó, HTML/JSON giữ ở repo chính); workflow stitch-refs-qc tải trước khi chấm. Ảnh Stitch mới: nhập vào thư mục → `node scripts/media/offrepo.mjs push stitch-v2-png` → commit lock.
- Đo sau dời: xem số trong PR; nếu cây vẫn > 585 MB → lô kế (review-queue 4,4 MB, teacher nhân đôi ở extension/app ~7 MB, brand/stitch/v2 png 8,3 MB).

## 2e. Lô kế: nén gzip nguồn lớn không chạy runtime (19/12/2026, size-guard đỏ PR 4558: cây 584,5 MB ≥ 585, đà ~9 MB/ngày)
- **Đo (size-guard, MB thập phân): 584,5 → 558,3 (−26,2 MB)**, 22 069 tệp. Không mất dữ liệu: mỗi tệp giải nén khớp từng byte (`scripts/lib/gz.mjs pack` tự kiểm), đầu ra build giống hệt (băm `ENR`/`add`/`web/js/notes`/`web/js/meo` trước = sau).
- Đã nén (tệp `.gz` cạnh tên cũ; đọc qua `scripts/lib/gz.mjs`: `readText/readJson/existsAny/listAny`, **bản thô thắng bản .gz** nên bot/tay ghi tệp thô mới vẫn đúng): `content/dict/add/{words,en,vi}*.json` (408 tệp) · `content/dict/enrich/*.json` (159) · `content/exams/{ja,ko}/reading/src/*.txt` (224, qua `reading-lib.mjs`) · `content/notes-src/{notes-*.js,meo-vi.json}` (≥100 KB, qua `build-notes.mjs`) · `content/dict/wordnet.json` · `content/i18n-backcheck-cache.json`. Không nén: `add/pool-ext.json`, `add/cognates.json` (nhỏ, có bộ ghi riêng).
- Ghi mới: để tệp thô rồi nén lại `node scripts/lib/gz.mjs pack --min=0 <tệp|thư mục>…` (mặc định chỉ tệp ≥ 100 KB). `scripts/dict/wordnet.mjs` và `scripts/i18n-backcheck.mjs` tự nén sau khi ghi; workflow `i18n.yml` đẩy cả `…cache.json.gz`.
- Không dời sang kho ngoài vì mọi bộ ứng viên của "lô kế" đều có nhiều bộ đọc trong test/CI: `review-queue` (đã .gz 4,0 MB; `lib/review-queue.mjs` + 5 gate), `content/video/teach2d/eps` (15 MB, ~30 script/test), `extension/app` (đã gỡ ở §2c1), `brand/stitch/v2` png (đã dời ở lô 2). Trùng lặp còn lại: `native/ios/LexkiteKit/**/Resources` ≈ 8 MB nhân đôi `native/shared/gen` (cả hai là bản sinh, `gen.mjs --check` khoá) – cần PR riêng cho nhóm native.

## 2d. Giải thích ngữ pháp gx nén gzip (17/12, size-guard đỏ: cây 602 MB > 600)
- `content/target/<tl>/gx/<ngôn ngữ>.json` (trừ `en.json`, nguồn viết tay/`ja-src-build`) → `.json.gz` (98 tệp, 36,8 MB → 9,4 MB, giải nén khớp từng byte). Không mất dữ liệu, không cần mạng/kho ngoài; gói phục vụ `web/packs/tl/*/drill/gx-*.js` không đổi (`drill-pack --check` khớp).
- Đọc: `readJSON` (`scripts/target/lib.mjs`) tự giải nén `<tệp>.gz` khi không có bản thô; `grammar-6part` + test cùng luật. Ghi bản dịch mới: để tệp thô `gx/<l>.json` (bản thô thắng bản .gz), rồi nén lại: `gzip -9nk gx/<l>.json && rm gx/<l>.json`.

## 2c2. Cổng cảnh báo tốc độ tăng (13/12)
`storage-watch` (hằng tuần) chạy `scripts/ci/tree-growth.mjs`: đo tổng blob HEAD, so mốc ≥ 6 ngày trước trong `infra/tree-size-history.json` (seed 2/12→13/12: 516,9 → 616,5 MB ≈ 9 MB/ngày); > 3 MB/ngày → issue `tree-growth` (tự cập nhật/đóng), KHÔNG đỏ main. Test `scripts/test/tree-growth.mjs`. Trần cứng vẫn do size-guard (585 cảnh báo / 600 đỏ).

## 2c. Báo cáo lô nội dung nén gzip (05/12, #3122)
- Cây chạm 599 MB: `content/target/<tl>/core-NN.report.json` (65 MB, 214 tệp) → `.report.json.gz` (17 MB, sha256 giải nén khớp bản gốc). Đọc/ghi qua `readReport`/`writeReport` (`scripts/target/lib.mjs`); xem tay: `gzip -dc <tệp> | less`. Script mới KHÔNG ghi báo cáo thô vào repo.

## 3. Lịch sử git repo chính – KHÔNG viết lại
- Lịch sử bắt đầu 15/10/2026 (gốc gộp), ~1.920 commit. API size 945 MB ≈ cây đầu nhánh cũ (~711 MB, mp3 không nén được) + các bản sửa JSON/JS lớn (`web/i18n/*` ~1.357 phiên bản blob, `extension/app` ~2.922, `content/blog` ~1.402). Nhị phân đã xoá trong lịch sử chỉ ~60 ảnh nhỏ (store/brand).
- Xoá mp3 khỏi cây KHÔNG làm giảm API size (blob còn trong lịch sử) – nhưng dừng tăng: mp3 mới không vào repo chính (+~143 MB âm thanh từ 20k đi m2).
- Viết lại lịch sử (filter-repo) bị loại: phá mọi clone/worktree/agent, tag `prod-*`, PR mở; GitHub vẫn giữ object cũ tới khi support GC. Nếu buộc phải < 1 GB: repo mới từ ảnh chụp cây (không lịch sử) – quyết định của chủ.

### Giữ CI nhanh (đề xuất, áp dần)
- `actions/checkout@v4` mặc định `fetch-depth: 1` → không tải lịch sử; sau khi chuyển mỗi checkout ~229 MB thay vì ~711 MB.
- Việc chỉ đọc vài tệp: `sparse-checkout` (như `size-guard.yml`) hoặc `filter: blob:none`.
- Việc cần dải commit (size-guard, ci-triage): `fetch-depth: 0` + `filter: blob:none` (chỉ commit + cây) – blob nhị phân tải lười khi đo.
- Clone cục bộ/agent: `git clone --filter=blob:none` (hoặc `--depth 1` cho bản deploy) – không cần ~1 GB lịch sử.

## 4. Cổng chặn tăng (size-guard)
**Cảnh báo sớm (26/11):** PR in "cây sau merge" + mức tăng; cây ≥ 585 MB → cảnh báo vàng, PR làm cây tăng > 1 MB bị đỏ kèm hướng dẫn kho ngoài; main ≥ 585 MB tự mở issue `tree-size` (đóng khi < 585). Test `size-guard-warn.mjs`.
`scripts/test/size-guard.mjs` + `.github/workflows/size-guard.yml` (mọi push main + PR): đỏ khi cây HEAD > 600 MB hoặc một commit thêm/sửa > 20 MB tệp nhị phân
(không phải văn bản). Ngoại lệ có chủ đích: dòng `Size-Guard: allow` trong thông điệp commit (ghi lý do). Chạy tay: `node scripts/test/size-guard.mjs --range origin/main..HEAD`.

## 5. Quản trị › 💾 Lưu trữ
`web/js/admin-storage.js` đọc `/data/storage-forecast.json`: từng repo (MB cây đầu nhánh, MB cả lịch sử, số tệp, %, dự báo khi đủ 20k từ), cảnh báo ≥ 70 %,
dự báo kho 20k (âm thanh/ảnh từ mới, tệp Pages kho từ so với cổng 18.000).

## 6. Soát 26/10/2026 (issue #69: GitHub API size 920 MB / 1 GB)
- Đo cục bộ cả lịch sử `main`: 45.561 blob, **655 MB nén trên đĩa** (GitHub đếm 920 MB, gồm cả ref PR/nhánh cũ). Theo đuôi: mp3 443 MB (đã rời cây 24/10, còn trong lịch sử) · **npz 94 MB** · json 50 · js 20 · png 18 · jpg 11.
- **Lọt vào git**: 16 `brand/library/cine/cafe/meta/*/*/crops.npz` = 89 MB (lớn nhất 13,8 MB) – vào cùng commit blog 20/10 (trước khi có size-guard). Cả 16 có bản gốc ở Kho Drive (`archive-manifest.json`, 2 bản). Đã gỡ khỏi cây (`git rm --cached`) + `.gitignore brand/library/**/*.npz` → cây HEAD 235 → 142 MB; lịch sử giữ nguyên. Còn 45 wav (5 MB) + 48 npy (0,2 MB) nhỏ, chưa có bản Drive – giữ. Không có thư mục footage nào khác trong git (footage ở repo riêng `lexkite-footage`).
- Máy khác có bản npz đang dùng: sau khi kéo commit gỡ, git XOÁ tệp khỏi thư mục làm việc → lấy lại: `git show <commit trước>:<đường dẫn> > <đường dẫn>` hoặc từ Kho Drive.
- Chặn tái phát: `size-guard.yml` (commit thêm > 20 MB nhị phân → đỏ) + `.gitignore` brand/library (ảnh, mp4, npz); tệp nặng mới → kho media theo `infra/media-repos.json`.

### Phương án dọn lịch sử – CHỜ CHỦ DUYỆT, chưa làm
`git filter-repo --path-glob 'web/audio/**/*.mp3' --path-glob '*.npz' --invert-paths` trên bản clone mới → push `--force` mọi nhánh + tag. Ước giảm ≈ 537 MB (mp3 + npz) → còn ~120 MB nén.
Rủi ro: (1) đổi SHA mọi commit → mọi clone/worktree/phiên agent phải clone lại, PR mở hỏng diff, tag `prod-*` và `release-archive` phải ghi lại; (2) Cloudflare Pages/Workers ghi commit hash cũ – rollback `scripts/ops/pages-rollback.mjs` theo hash mất tác dụng; (3) GitHub vẫn giữ object cũ qua ref `refs/pull/*` tới khi Support GC → số `size` có thể không giảm ngay (phải mở ticket); (4) sổ bằng chứng tác quyền (`content/protection`) tham chiếu commit → mất dấu thời gian git (OTS/Wayback vẫn còn).
Thay thế ít rủi ro hơn: repo mới từ ảnh chụp cây (không lịch sử) cho Pages, repo cũ lưu trữ chỉ đọc. Trần 1 GB là **khuyến nghị** (cảnh báo, không chặn push < 100 MB/tệp), nên chưa gấp: tăng hiện tại ≈ 0 sau 24/10.

## 7. Cảnh báo kho media (rà 11/12/2026) – chưa dời
- GitHub khuyến nghị ≤ 1 GB/kho Pages: **lexkite-media ≈ 1,8 GB, lexkite-media-2 ≈ 2,3 GB** đã vượt (media-4 ≈ 0,2 GB). Chỉ là khuyến nghị; đừng thêm tệp lớn vào m1/m2, mở kho mới trước khi dời.
- Rà cây tệp m1/m2/m4: không thấy khoá/bí mật; mỗi khoá deploy ghi chỉ thuộc một kho. Nhánh `main` **chưa** chặn force-push/xoá (miễn phí cho repo public, chờ chủ cho phép).
- Ảnh gốc (release nháp `city-s01-originals`, `city-s02-originals`, `city-s03-originals`, `city-s04-originals`, `city-s05-originals`, `city-s10-originals`, `city-s06-originals`, `city-s07-originals`, `city-s08-originals`, `city-s09-originals`, `vimg-muse-originals`, `vimg-chatgpt-originals`) chép sang Hugging Face private `originals/<tag>/` (`offsite-sync`, không bao giờ xoá; hạn mức private miễn phí 100 GB).

## 2c. Hình khẩu hình 44 âm IPA (13/12/2026)
- Gốc 1024 px (PNG, ~40 MB) + prompt: `lexkiteapp/lexkite-native-snapshots/pron-mouth/` (ipa-01…44.png; đánh số theo prompt: aʊ=16, əʊ=17, h=35, tʃ=36, dʒ=37 – khác thứ tự `cpack/pron/sounds.js`, tra theo id ở `MOUTH_NN` trong `web/js/pron.js`).
- Bản nhẹ WebP 480 px (q70, ≤ 17 KB, tổng 674 KB): `lexkite-media-4/pron/mouth/NN.webp` → app tải thẳng Pages `https://lexkiteapp.github.io/lexkite-media-4/pron/mouth/NN.webp` (R2 đang frozen nên media.lexkite.com/m4 chưa có; đẩy bằng `scripts/media/push.mjs --kind img`). KHÔNG vào repo chính.
- App: `pron.js` tải lười ảnh ở màn bài âm; lỗi/chưa có (CDN chưa chép) → tự về hình SVG vẽ bằng mã (`mouthSvg`).

## 8. Âm thanh -s3 (giọng tự nhiên, LX-1016 – 13/12/2026; nguồn: docs/TTS-BENCH.md)
- 71.345 câu × mp3 mono 24 kHz 64 kbps (8 KB/giây): trung bình 2,6–4 giây/câu ≈ 21–32 KB → **ước ≈ 1,5–2,3 GB** (tầng 0 ví dụ 19.540 câu ≈ 0,4–0,6 GB · tầng 1–2 23.605 câu ≈ 0,5–0,75 GB · tầng 3 28.200 câu ≈ 0,6–0,9 GB). Đo lại sau tầng 0 bằng dung lượng thật.
- Chỗ lưu: kho media `m2` (kind audio, đang `open`, ≈ 2,3 GB – ĐÃ quá khuyến nghị 1 GB/kho Pages nhưng chưa chạm giới hạn cứng 100 MB/tệp, repo ≤ ~5 GB). Còn chỗ cho tầng 0–2 (≈ 3,3 GB); **tầng 3 cần mở `m3`** (đã `planned` – cần repo + khoá deploy `MEDIA3_DEPLOY_KEY` + ORIGINS Worker: việc của chủ, phiên này không tạo khoá/tài khoản). R2 đóng băng, không dùng. Không commit mp3 vào repo chính (chỉ mục `s3-index*.js` ≈ 0,2 MB).
- Sau khi 100 % qua cổng và ổn ≥ 7 ngày: bản cũ trùng khóa vẫn giữ làm đường lùi (kill switch); chỉ xoá khi chủ duyệt, để trả chỗ cho m2.
- Sao lưu (rule backup HARD): kho m2 nằm trong `media/m2.bundle` của sao lưu hằng ngày (Drive + HF private, docs/BACKUP.md) → `-s3` được sao lưu tự động; chỉ mục + sổ trượt (`web/audio/l/v3-fail.tsv`) nằm trong repo chính (đã có GitLab + HF). Diễn tập khôi phục: dùng `HF_TOKEN=… python3 scripts/ops/hf_put.py get <user>/lexkite-backup media/m2.bundle out/`, giải bundle, kiểm ≥ 20 file `*-s3.mp3` có sha256 khớp và `ffprobe` đọc được (ghi kết quả ở docs/BACKUP.md).

## Ảnh hero blog (blog/p) khi m1 đầy
Tệp mới `blog/p/<h16>-<480|960|1440>.avif|webp` nằm ở kho img **m4** (cùng đường dẫn; đẩy bằng `.github/workflows/blog-media-push.yml` từ release nháp, `push.mjs --kind img --repo m4`). Worker `media.lexkite.com` thử R2 (nếu có) → m4 (`blogM4`) → m1; URL không đổi. Tệp cũ ở m1 không dời.

## 9. Kiểm kê tổng + kế hoạch $0 + rủi ro an ninh (17/12/2026)
> Một bảng nhìn nhanh; chi tiết sao lưu ở `docs/BACKUP.md`, hạn mức ở `docs/FREE-TIER.md`, khôi phục ở `docs/ROLLBACK.md`. Số đo lấy từ `infra/storage-forecast.json` (đo lại: `forecast.mjs --measure`) – cột "đo" ghi ngày.

| Kho | Dung lượng (đo) | Hạn mức free | Bản sao ngoài nguồn chính | Việc còn lại |
|---|---|---|---|---|
| Repo chính (cây HEAD) | 573,4 MB (17/12, cổng size-guard 600) | GitHub khuyến nghị ≤ 1 GB | Drive 2 bản + GitLab + HF (BACKUP §1,§3) | Lịch sử git ~1 GB (API) – dọn lịch sử CHỜ CHỦ (§3) |
| `lexkite-media` m1 (ảnh/library/cine) | ~0,8 GB (state `full`) | khuyến nghị 1 GB | `media/m1.bundle` Drive + HF | không thêm tệp |
| `lexkite-media-2` m2 (âm thanh) | ~1,3 GB tree / 68k tệp (133 % mức mềm) | 1 GB khuyến nghị, 5 GB cứng | `media/m2.bundle` | `-s3` thêm ~1,5–2,3 GB → **mở m3 (cần chủ tạo repo + deploy key)** |
| `lexkite-media-4` m4 (ảnh vocab/blog) | 64 MB (6 %) | – | `media/m4.bundle` | – |
| `lexkite-footage`, native-snapshots | xem VIDEO-STORAGE.md | – | Drive + `infra/offrepo.lock.json` (sha256) | – |
| Cloudflare R2 | ~9,96 GB / 10 GB (5/12), `r2: frozen` | 10 GB | bản gốc đều có ở kho GitHub **trừ `audio-cdn/kokoro/` 258 MB** | xoá = CHỜ CHỦ (FREE-TIER §R2) |
| D1 `lexkite-sync` / `lexkite-internal` | nhỏ (quota theo CAPACITY.md) | Workers Paid hiện tại | Time Travel + `d1-backup.yml` mã hoá hằng ngày | – |
| Firebase Auth | – | free | **chưa có** (BACKUP §4: cần SA `FIREBASE_AUTH_SA`) | chủ tạo SA |
| Secrets / DNS Cloudflare | – | – | chỉ tên (ACCOUNTS-LEDGER); DNS export = PR-5 | chủ thêm quyền DNS Read |

### Lộ trình $0 (chỉ lập kế hoạch – KHÔNG tự làm; mọi bước xoá/hạ gói cần chủ OK)
1. **Điều kiện hạ Cloudflare Paid → Free** (FREE-TIER §4): Workers+Functions < 70k/ngày ổn định (hiện đỉnh 7 ngày ~33k ≈ 33 %), D1 sync ghi < 100k/ngày (đỉnh 57,6k), D1 tài khoản 2 đã tách, R2 ở `frozen`. Hai điều kiện còn thiếu: (a) D1 đọc/ghi tháng cần đo lại sau 3/11 bằng GraphQL, (b) mọi cron D1 phải qua `_d1guard`. Khi (a)(b) xanh 14 ngày liên tục → chủ hạ gói; free-tier-guard giữ trần Free nên không cần đổi mã.
2. **R2 → 0 GB**: bước 1 đối chiếu từng thư mục R2 với kho GitHub (`rclone check`/sha256), bước 2 sao `audio-cdn/kokoro/` lên HF private + ghi sổ, bước 3 chủ duyệt rồi xoá. Không xoá khi chưa có bản sao đã diễn tập khôi phục (luật backup HARD).
3. **Nén asset**: ảnh mới WebP/AVIF (đã dùng cho blog/pron), âm thanh `-s3` giữ mp3 64 kbps mono; thử Opus (~40 % nhỏ hơn) chỉ sau khi `<audio>` Safari cũ được đo – không đổi định dạng hàng loạt trước đó. Tải lười đã có (`pron.js`, cinema).
4. **Dọn trùng**: ứng viên = `web/audio/**` đã chuyển sang m2 còn trong lịch sử git, wav/npy nhỏ trong `brand/library`; chỉ dọn lịch sử sau khi chủ duyệt phương án §3.

### Rủi ro an ninh theo mức (rà 17/12 từ `web/_headers`, `security-scan.yml`, `ADMIN-SECURITY.md`)
| Mức | Phát hiện | Đề xuất (không nới cổng) |
|---|---|---|
| Cao | Nhánh `main` chưa chặn force-push/xoá (§7); GitHub secret scanning + push protection + Dependabot security alerts chưa xác minh bật (API bị chặn khi rà) | Chủ bật 1 lần ở Settings › Code security (free cho repo public) và bảo vệ nhánh `main` |
| Cao | Cloudflare Access cho `/admin` chưa bật (ADMIN-SECURITY.md) – hiện chỉ dựa `adminGate` (Origin + rate-limit + Firebase token + ADMIN_EMAILS) | Chủ bật Zero Trust Free, rồi tạo app+policy qua API |
| Cao | Firebase Auth không có bản sao; mất project = mồ côi dữ liệu D1 | Tạo SA `FIREBASE_AUTH_SA` → PR xuất `auth:export` mã hoá |
| Vừa | CSP đang CHẶN thật (không còn Report-Only); `script-src` còn `'unsafe-inline'` + nhiều nguồn ngoài → XSS chống chưa tối đa | Lộ trình nonce/hash: gom script inline → tệp, đo bằng `csp-probe`; giữ `--strict` làm cổng, chỉ siết không nới |
| Vừa | Thiếu `Cross-Origin-Resource-Policy`, HSTS chưa `preload`; COOP `same-origin-allow-popups` (cần cho đăng nhập popup – giữ) | Thêm `CORP: same-site` cho `/audio`,`/img` chỉ sau khi kiểm hotlink từ extension/đối tác; HSTS preload chờ chủ OK (khó gỡ) |
| Vừa | Token CF/GitHub/Drive quyền rộng chưa kiểm kê theo quyền tối thiểu | Lập bảng token → scope thật → xoay (ACCOUNTS-LEDGER), không in giá trị |
| Thấp | `security.txt` hết hạn 2027-11-01 (đặt nhắc); SRI cho script CDN ngoài (`cdn.jsdelivr.net`, gstatic) | Tự chủ nguồn hoặc thêm `integrity` khi phiên bản ghim |
| Đã có | HSTS 1 năm, nosniff, Referrer-Policy, Permissions-Policy, XFO, `frame-ancestors`, gitleaks+osv-scanner+lychee hằng đêm (ghim sha256), `adminGate` + `admin_log`, D1 mã hoá AES-256-GCM trước khi rời CF, backup-health + diễn tập tháng | – |

Ghi chú rà: phiên này không có mạng tới github.com/api.github.com (sandbox) nên số API sống, trạng thái bật secret scanning/Dependabot và dung lượng R2 hiện tại **chưa đo lại**; dùng số đo ở trên (ngày ghi kèm) và chạy `storage-watch` để cập nhật.
