# Merge queue – spec-lite (chủ 10/11: "không để PR xung đột")
> ⚠️ 6/12: KHÔNG áp dụng được – merge queue không có cho repo thuộc tài khoản cá nhân. Cách đang dùng: `docs/METHODS.md` §2b.
> TL;DR: PR xanh → bấm "Merge when ready" → GitHub xếp hàng, chạy `npm test` trên bản đã gộp với main (+ PR xếp trước), xanh thì gộp tuần tự. Hết cảnh update-branch hàng loạt và "xanh riêng, đỏ khi gộp". Chủ bấm 1 lần trong ruleset.
> Đọc khi: sửa `.github/workflows/merge-queue.yml`, `required-gate`, cách tự gộp của merge-captain, hoặc PR kẹt trong hàng.

## Kiểm lại 19/12 (ROADMAP-17-12 #5c) – vẫn CHẶN bởi nền tảng
- API thật: chủ repo `lexkiteapp` là `User` (không phải Organization); GraphQL `repository.mergeQueue(branch:"main")` = `null`; ruleset `main – required-gate` (26316463) chỉ có `deletion, non_fast_forward, required_status_checks` (không có `merge_queue`); `merge-queue.yml` 0 lượt chạy. GitHub chỉ cho merge queue ở repo thuộc tổ chức → không có "thử trên một nhóm tệp" (merge queue theo nhánh, không theo tệp).
- Không dựng giả lập bằng cách nới `merge-recheck`/`required-gate` cho nhóm tệp "an toàn" (đó là nới cổng – cấm). Phần đã làm thay thế: `merge-recheck` bỏ qua commit chỉ-bot (#5a), bot bớt ghi main (#5b) → PR ít phải gộp lại.
- **Cờ lật khi repo chuyển sang tổ chức** (Apple/LLC đã có kế hoạch, `apple-org-migration`): (1) chuyển repo; (2) Rulesets → thêm "Require merge queue" đúng thông số bên dưới; (3) `ci-policy` luật 20 đã gác `merge-queue.yml`; (4) thử 1 tuần với PR nhãn `queue-trial` (autopilot dùng `gh pr merge --auto --squash` cho PR có nhãn, PR khác merge như cũ); (5) đo `node scripts/ci/flow-report.mjs` trước/sau (% gộp main lại, p90). Rollback: tắt rule merge queue trong ruleset (một cú bấm), autopilot về `PUT /pulls/N/merge`.

## Vấn đề
- Ruleset main chỉ yêu cầu status `required-gate` trên **head PR**. PR A và B cùng xanh, gộp A xong thì B chưa từng được kiểm trên main mới → main đỏ, hoặc phải update-branch rồi chạy lại cả CI cho mọi PR (#934, #971, #983 ngày 10/11).
- Merge queue không gỡ được xung đột nội dung (PR dirty vẫn không vào hàng) – phần đó do định dạng ổn định + bot `pr-unconflict` (`docs/METHODS.md` › Chống xung đột).

## Cách chạy
1. PR có `required-gate` xanh trên head → được xếp hàng (`gh pr merge --auto --squash` / nút "Merge when ready" / GraphQL `enqueuePullRequest`).
2. GitHub dựng `gh-readonly-queue/main/pr-N-…` và phát sự kiện `merge_group`.
3. `merge-queue.yml` gọi đúng `npm-test.yml` (một định nghĩa bộ test) trên sha hàng đợi, rồi tự ghi status `required-gate` = success/failure cho sha đó.
4. Xanh → GitHub squash vào main theo thứ tự. Đỏ → PR bị rút khỏi hàng, các PR sau được dựng lại không có nó.
- Chi phí: 1 lượt `npm test` (~10–15 phút, 1 runner) cho mỗi PR vào hàng; việc nặng (E2E, Stitch, native) đã chạy trên head PR, không chạy lại. `merge_group` không có `paths` nên chỉ một workflow nghe sự kiện này.
- Bộ canh `required-gate.yml` giữ nguyên (đánh giá head PR); không workflow nào khác cần `merge_group`.

## Chủ cần bấm (một lần, ~1 phút)
Settings → Rules → Rulesets → ruleset của `main` (id 26316463) → bật **Require merge queue**:
- Merge method: **Squash**; Build concurrency: **5**; Minimum group size **1**, Maximum **5**; Wait time **1 phút**.
- "Only merge non-failing pull requests": **bật**; Status check timeout: **45 phút** (bằng timeout `npm test`).
- Giữ nguyên "Require status checks: required-gate" và quyền bypass của khoá deploy bot (bot vẫn đẩy thẳng `[skip ci]`).
Trước khi chủ bấm: workflow đã có sẵn, không ảnh hưởng gì (chưa có sự kiện `merge_group`).

## Sau khi bật
- merge-captain / phiên tự gộp: thay `PUT /pulls/N/merge` bằng `gh pr merge N --squash --auto` (hoặc GraphQL `enqueuePullRequest`); API gộp thẳng sẽ bị ruleset từ chối.
- `pr-unconflict` vẫn chạy cho PR dirty (hàng đợi chỉ nhận PR gộp sạch).
- Đo: số lần PR thành dirty / update-branch trong 24 giờ (báo cáo chống xung đột 11/11), số lượt main đỏ sau gộp.

## Sau khi bật – lệnh và stack (26/11)
- Xếp hàng: `gh pr merge N --squash --auto`, hoặc GraphQL `mutation { enqueuePullRequest(input: { pullRequestId: "<node_id>" }) { mergeQueueEntry { position } } }` (node_id: `gh api repos/lexkiteapp/lexkiteapp.github.io/pulls/N --jq .node_id`; `jump: true` = chen đầu hàng, chỉ main-red-fix). `PUT /pulls/N/merge` bị ruleset từ chối → sửa `early-merge.py`/`prwatch.mjs` gọi enqueue.
- Gác: ci-policy luật 20 – phải có đúng 1 workflow `merge_group` ghi từng status của ruleset (`REQUIRED_CONTEXTS` trong `scripts/test/ci-policy.mjs`), gom lượt theo `merge_group.head_sha`; workflow khác nghe `merge_group` phải ghi lý do.
- Stacked PR (GitHub GA 06/10/2026, github.blog changelog 2026-10-06): PR phụ thuộc nhau tạo thành stack (extension `gh stack`, xem `gh stack --help`) thay cho PATCH base tay. Main đi tiếp → **Rebase stack** (giữ approvals, commit ký lại, tác giả giữ nguyên); gộp PR dưới cùng thì stack tự retarget; cả stack vào hàng như MỘT merge group (squash: một commit/PR). Auto-merge cho stack đang triển khai dần – thử một stack nhỏ trước khi dựa vào. Bypass (khoá deploy bot) áp dụng cho PR thấp nhất chưa gộp.

## Tệp sinh đang commit – cách gỡ khi PR dirty (`scripts/pr-unconflict.mjs`)
| Tệp | Sinh bởi | Gỡ |
|---|---|---|
| `docs/CODEMAP.md`, `docs/codemap.json` | bot codemap trên main | lấy main |
| `content/pipeline/SCORE.md`, `LEARN.md`, `WORLD.md`, `reports/content-score.json`, `reports/learnability.json` | content:score đêm, world-scorecard | lấy main (bot sinh lại sau gộp; PR không có cổng khớp) |
| `docs/QA-BACKLOG.md` | qa-backlog | lấy main |
| `docs/JOBS.md`, `infra/jobs.json`, `infra/lexicon-consumers.json` | `jobs/gen.mjs --write` | lấy main + sinh lại (cổng jobs-check) |
| `docs/DESIGN-SYSTEM.md` | `build-tokens.mjs` | lấy main + sinh lại |
| `web/js/i18n/<lang≠en>`, `web/cpack/lesson/pn-*` | `i18n-pack.mjs` | lấy main + sinh lại |
| `extension/app/**` | `build-extension.sh` | lấy main + sinh lại |
| `web/css/st-*.css` | `build-stitch-css.mjs` | lấy main + sinh lại |
| `web/<lang>/{privacy,terms,schools,credits}.html` | `build-legal.mjs` | lấy main + sinh lại |
| `scripts/i18n-fixed.json` | người/bot dịch | gộp 3 bên theo khóa rồi theo ngôn ngữ (`merge3Fixed`); cùng ô khác giá trị → người gỡ |
| `scripts/test/suite.txt`, `docs/INDEX.md` | người, chỉ thêm dòng | union + khử trùng |
| `i18n/ui/**` | người/bot dịch | gộp 3 bên theo khóa (`merge3`); cùng sửa một khóa → người gỡ |
| registry (`REGISTRIES`) | người | giữ dòng mục cả hai phía; trùng khóa → người gỡ |

Chưa tự gỡ (xung đột hiếm, cần người): `content/pipeline/score.budget.json`, `targets.json` (sàn chỉ tăng). Tệp sinh mới → thêm vào `TAKE_MAIN`/`REGEN`/`GENERATED` cùng PR. Người/phiên pr-fixer dùng `scripts/ci/regen-conflicts.mjs` (cùng luật, chạy cục bộ).

## Rủi ro
- Hàng đợi dừng nếu `npm test` chập chờn → lỗi chập chờn phải sửa gốc (ci-triage), không tắt queue.
- Status `required-gate` trên sha hàng đợi do `GITHUB_TOKEN` của workflow ghi: ruleset không giới hạn nguồn status (đúng như hiện nay), nên được chấp nhận.

## Công cụ gỡ cục bộ: `scripts/ci/regen-conflicts.mjs` (15/11)
- `node scripts/ci/regen-conflicts.mjs [--base=real/main] [--dry]`: gộp base vào nhánh hiện tại (hoặc tiếp cuộc gộp dở), gỡ theo bảng trên bằng `plan/applySteps/regen` của `pr-unconflict.mjs` (một bộ luật cho bot và người), commit. Không push → sau đó `npm run prepush`, đẩy, `prwatch.py N@<sha>`. Thoát 2 = còn tệp người viết (in danh sách, cuộc gộp để dở); cần `npm ci` nếu có `st-*.css`.
- `--measure N…` (PR đã fetch `refs/remotes/pr/N`): thống kê tệp xung đột nhiều nhất, không đụng cây làm việc.
- `scripts/i18n-fixed.json`: khóa sắp, MỖI KHÓA MỘT DÒNG (`scripts/lib/fixed-json.mjs`, gác bởi `fmt-stable.mjs`). Gốc cũ: khóa mới nối cuối tệp → 7/16 PR dirty cùng một chỗ (đo 15/11; phần còn lại chủ yếu `extension/app` + `web/js/i18n` – tệp sinh, bot/công cụ gỡ).

## Bản sinh không commit trong PR (15/11) – gốc của xung đột `extension/app` + `web/js/i18n`
- Tập: `scripts/lib/generated.mjs` (gói dịch `web/js/i18n/<lang≠en>`, `web/cpack/lesson/pn-*`, `extension/app`). PR chỉ giữ NGUỒN → không còn tệp nào để xung đột.
- CI dựng lại: `npm ci` → postinstall `scripts/ci/regen-generated.mjs --if-ci` (khi `pull_request` hoặc `GEN_REGEN=1`; npm-test.yml đặt `GEN_REGEN` nên cả lượt Prod release gọi lại cũng dựng). Mọi workflow PR có `npm ci` đều thấy bản sinh khớp nguồn PR; workflow PR không `npm ci` mà phục vụ `web/` thì tự chạy `node scripts/ci/regen-generated.mjs`.
- Sau gộp: `gen-sync.yml` (push main) → `commit-regen.sh` commit bản sinh `[skip ci]`, rồi cổng khớp nguồn (`ext-sync`, `i18n-pack`) kiểm bản ĐÃ commit. Giữa lúc gộp và lúc bot commit: site đúng vì `build-web.sh` tự chạy `i18n-pack`; add-on/app di động/cửa hàng dựng từ main (`build-extension.sh` tự chạy `i18n-pack`).
- Cổng PR: `scripts/test/gen-pr-clean.mjs` (PR đụng tệp sinh → đỏ). Gỡ: `node scripts/ci/regen-conflicts.mjs --strip` hoặc cứ để bot `pr-unconflict`/`regen-conflicts` gộp main (chúng tự đưa tệp sinh về bản main).
- `prepush` không còn dựng/kiểm `extension/app`: không commit chúng.
