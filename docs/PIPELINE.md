# PIPELINE – quy trình chuẩn tự động cho mọi agent

> TL;DR: Một đường đi duy nhất cho mọi phiên (Claude, Antigravity, agent khác): khởi động → nhận vùng → nhánh từ main → 1 việc = 1 PR → prepush → CI → merge khi xanh → deploy → kiểm live → báo ngắn. Chi tiết nằm ở file sở hữu được link, không chép lại.
> Đọc khi: đầu phiên (sau METHODS), trước khi nhận việc, khi PR đỏ/treo hoặc CI nhàn rỗi.

Luật gốc vẫn ở `CLAUDE.md` + `docs/METHODS.md`; file này chỉ nối các bước thành một quy trình. Mâu thuẫn → METHODS thắng, sửa file này.

## 1. Khởi động phiên (thứ tự đọc)
1. `AGENTS.md` (agent chung) / `CLAUDE.md` (Claude) / `GEMINI.md` (Antigravity) – luật nhanh.
2. `docs/CODEMAP.md` (+ `docs/codemap.json`) – chỉ mở file bản đồ trỏ tới.
3. `docs/METHODS.md` (luật lõi, §0 hướng hiện tại) + `docs/TOKEN-RULES.md`.
4. File này.
5. `docs/HANDOFF.md` (việc đang chạy) + đầu `docs/agents/BOARD.md` (thẻ, HỎI CLAUDE) + PR đang mở trên GitHub.

## 2. Vòng đời một việc
1. **Nhận vùng**: một chủ một vùng file. Bảng vùng + mục *Đang làm*: `docs/COORDINATION.md` (cuối file); thẻ: `docs/agents/BOARD.md`. Vùng có PR mở của người khác → không sửa, chọn việc khác.
2. **Nhánh**: clone riêng dưới `$TMPDIR` (hoặc worktree riêng), nhánh từ `main` mới nhất của remote thật `lexkiteapp/lexkiteapp.github.io` (`origin` cục bộ cũ – METHODS §2). Không làm trong checkout chính của chủ.
3. **1 việc = 1 PR**, chỉ `git add <file>` của việc mình (không `-A`). Tính năng lớn → spec 1 trang ở `docs/specs/` trước (CLAUDE.md mục 8).
4. **`npm run prepush`** trước MỖI push; commit file nó dựng lại. Không commit tệp sinh (`extension/app`, `web/js/i18n/<lang>`, JOBS…) – METHODS §2, §2b.
5. **Push + mở PR** (API qua `scripts/ci/gh-api.sh`; `gh` lỗi TLS). Không push thẳng `main` (ruleset 26316463).
6. **CI gates**: làn `npm test fast` → `npm test` 8 shard; kiểm theo ngôn ngữ (ma trận `lang`), Stitch diff/QC, frame-consistency, tương phản, byte budgets; tổng hợp = commit status **`required-gate`** (`docs/CI-RUNNERS.md` › required-gate, luật 17–18).
7. **Merge khi xanh**: watcher chuẩn `node scripts/ci/prwatch.mjs <PR>@<sha>` hoặc hàng đợi merge (`docs/specs/merge-queue.md` §Sau khi bật). Không tự viết watcher, không gộp khi đỏ. Agent không chờ CI trong ngữ cảnh (TOKEN-RULES §9).
8. **Deploy**: Pages tự chạy sau push main (`pages-deploy.yml` debounce, `prod-release.yml` gắn tag + smoke). Không tự rollback – `docs/ROLLBACK.md` mục 0, cần chủ OK.
9. **Kiểm live** (lexkite.com, API, màn vừa đổi) → **báo ngắn** 2–4 dòng tiếng Việt, chỉ khi xong mốc.

## 3. Đỏ / treo
- **Đọc log job đỏ** trước khi đoán; sửa gốc. Flaky → chạy lại MỘT lần; đỏ lại = lỗi thật.
- **Main đỏ ẩn** (npm test chỉ chạy trên PR, nên nhiều PR cùng đỏ một test không đổi): một chủ sửa trên main (PR nhỏ riêng), PR khác chỉ update-branch sau khi main xanh. Máy gác main-red-*: `docs/CI-RUNNERS.md` › Máy gác main đỏ.
- **Xung đột tệp sinh**: không sửa tay – sinh lại (`node scripts/ci/regen-conflicts.mjs`) hoặc bot `pr-unconflict` (`docs/specs/merge-queue.md`).
- **Không hạ ngưỡng, không lách bộ lọc**: bộ lọc/cổng bắt sai → sửa gốc + thêm test. Không sửa test/ngưỡng của việc khác để xanh.
- PR mồ côi/lỗi thời → đóng kèm lý do, không để treo.

## 4. Điều phối CI
- Đo runner trước khi đẩy lô: số job `in_progress`/`queued` (40 runner GitHub Pro, chừa chỗ cho PR – `docs/CI-RUNNERS.md` › Giám sát runner).
- CI rảnh = thiếu PR → giao việc kế (backlog `docs/BACKLOG.md`, BOARD). Kiểm workflow `ci-filler` không bị disabled (lấp runner rảnh từ `infra/ci-backlog.json`).
- Huỷ lượt push `main` cũ (sha ≠ HEAD) để nhả runner, TRỪ: `required-gate`, Stitch diff, Pages deploy, Prod release, `main-red-*`, `pr-unconflict`.
- ~19 lượt `queued` zombie cuối tháng 10 không xoá được (API trả 409) – bỏ qua, không tốn lượt gọi.
- Mỗi push ≈ 100 job: gộp thay đổi, không commit rỗng, không push liên tục.

## 5. Trần & hạn mức (không nâng trần – tách/lazy-load)
| Trần | Giá trị | File sở hữu |
|---|---|---|
| File `dist` Pages | ≤ 18.000 (Cloudflare 20.000) | `docs/SEO-ARCH.md` §0, §4 · `docs/STORAGE.md` |
| Trang `/words` | ≤ 16 KB gzip | `docs/SEO-DICT-PAGES.md` |
| Khung app / byte budgets | shell ≤ 374 KB gz; gói lớn → `web/cpack/` | METHODS §0, §3 · `docs/CI-RUNNERS.md` › Trần web/cpack |
| R2 | ≥ 90 % Free → `web/free-tier-state.json` `r2: "frozen"`; chỉ chủ gỡ | `docs/FREE-TIER.md` §R2, §3 |
| AI | cấm Workers AI / AI trả phí trên tài khoản Cloudflare chính | METHODS § Cổng QA nội dung |
| Credit trả phí (Kling…) | cần chủ OK | `docs/CREDIT-RULES.md` |

## 6. Phiên dài & máy
- ≈ 150k token hoặc xong mốc → bàn giao ≤ 15 dòng (`docs/HANDOFF.md` hoặc ghi chú phiên) → phiên mới/clear. Không /compact (TOKEN-RULES §9).
- Việc nặng (test đầy đủ, build, render, audio, tách nền) chỉ trên CI; máy chủ chỉ sửa code + prepush (METHODS §4).

## 7. Ai làm gì
- **Claude**: điều phối, mọi vùng code/nội dung, duyệt PR của agent khác (diff, CI, chạy thật – không tin tự báo cáo).
- **Antigravity** (từ 30/11 = trợ lý chỉ UI): chỉ việc giao diện qua PR từ nhánh riêng trên `main` mới nhất; Claude duyệt theo cổng CI + Stitch trước khi gộp. Không nội dung/blog/SEO, không push thẳng `main`, không sửa vùng cấm (`COORDINATION.md` quy tắc 7).
- **Agent khác** (đọc `AGENTS.md`): như Antigravity – một việc được giao, một PR, Claude duyệt.

## 8. Tài khoản & khoá
Chỉ tra `docs/ACCOUNTS-LEDGER.md` (tài khoản nào, giữ ở đâu) và `docs/API-KEYS.md`. Không in, không ghi, không commit khoá; secret do chủ nạp.
