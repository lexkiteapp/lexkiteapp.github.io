# Sự cố lặp lại: gốc và cách triệt (06/12/2026)

> TL;DR: Hai tuần 22/11–06/12 có 300 issue `ci-failure` và 215 PR merge (trung vị 1 h, p90 12 h, 53 % phải gộp main lại ≥1 lần). Phần lớn sự cố không nằm ở mã sản phẩm mà ở bốn chỗ: tệp sinh nằm trong git, bot ghi vào main, script tự động gọi GitHub API bằng nhiều client khác nhau, cổng đo hiệu năng lấy một mẫu. Tám brief R1–R8 dưới đây sửa bằng script/cổng có sẵn, không thêm workflow, không nới ngưỡng.

Nguồn số: GitHub API (issue nhãn `ci-failure` tạo từ 22/11, 300 mục; 218 PR đóng), log `merge-recheck`/`pr-unconflict`, ghi chú `fable-3-nghen-0612.md`, `main-red-0312.md`, `ci-failure-triage-0612.md`. Mục nào chưa có số được ghi rõ.

## 1. Bảng nguyên nhân

| # | Nguyên nhân gốc | Bằng chứng (2 tuần) | Biểu hiện owner thấy | Brief |
|---|---|---|---|---|
| 1 | Tệp sinh nằm trong git và trong PR: `docs/CODEMAP.md`, `docs/codemap.json`, `web/js/i18n/en/lazyui.js`, `extension/app/**`, hash landing, `docs/INDEX.md`, bản native (`skills.json`, `vocab.json`), `scripts/test/suite.txt` | 21/40 PR phải gộp main ≥1 lần, 11/40 ≥2 lần; Prod release đỏ 21 lần, trong đó ≥9 lần là `native/gen.mjs --check` hoặc `native-m*-vectors` lệch bản commit; INDEX.md 44.497/45.000 B | PR xung đột dù không đụng nhau; main đỏ sau merge | R1 |
| 2 | Bot commit trạng thái lên main (`code-mirror` 43, `codemap` 27 trên 150 commit) trong khi `merge-recheck` đếm mọi commit (`TOLERANCE = 5`) | 70/150 commit main là bot | "chờ merge-recheck" lặp lại, PR phải đo lại | R2 |
| 3 | Script tự động gọi GitHub API bằng ≥3 client: `gh-api.mjs` (biết hạn mức, 14 tệp dùng), `lib/retry5xx.mjs` (`ghFetch`, chỉ thử lại 5xx), `fetch` trần. Kết quả lỗi bị coi là mảng | `pr-unconflict` đỏ 20 lần (19 lần `GitHub /pulls → HTTP 403`); `main-red-retry` đỏ 9 lần (8 lần `(…json \|\| []).filter is not a function`); `merge-recheck` đỏ 13 lần (`ERR_MODULE_NOT_FOUND` `_temp/…/cheap.mjs`) | Máy gỡ xung đột và máy chạy lại chính là thứ hỏng, nên PR kẹt không ai gỡ | R3 |
| 4 | Cổng hiệu năng đo một mẫu trên runner dùng chung | QA bot 17, Mobile QA 14, Scroll perf 8, Frame consistency 8, post-deploy-check 9; flake-tracker ghi 632 lượt xanh-sau-chạy-lại chưa phân loại | Đỏ rồi tự xanh, tốn lượt chạy lại, che lỗi thật | R4 |
| 5 | `required-gate` chờ đủ 17–79 check mỗi head; check bị huỷ hoặc không sinh ra thì cổng đứng im, không nêu tên | Chưa có số đếm riêng (không có issue loại này); thấy ở 16 PR mở lúc đo 06/12 | "required-gate treo" | R5 |
| 6 | Job dài không có nhịp log và không ghi tóm tắt khi bị huỷ | Bộ canh 259–292 phút là thiết kế; teach-video 9, drive-repair 2 lần đỏ vì hết giờ; 22 issue có chữ timeout | Job >60 phút không đọc được vì sao | R6 |
| 7 | Dữ liệu nằm trong `web/js` nên bị tính vào trần mã; `terser` khai `^5.36.0` (không ghim) | `web/js` 17,55 MB trên trần 17,5 MB; chưa có issue nào ghi tên terser trong 2 tuần | PR đỏ trần byte dù không thêm mã; số byte lệch giữa máy và CI | R7 |
| 8 | Hàng việc nằm trong tin nhắn giữa các phiên, không nằm ở nơi máy đọc được | Không có số (không có log máy); ghi nhận trong handoff và memory: phiên con xong không nối việc, tin xếp hàng không ai đọc, giới hạn 2 PR tính theo phiên cũ | Phiên rảnh trong khi còn việc; việc chờ owner bị quên | R8 |

Lỗi sản phẩm thật lặp lại (ghi để không lẫn với trên): Web sweep 12 lần, trong đó 4 lần `joinPath … /zh/blog/<slug>` có đoạn rỗng; exit-sweep `dictation @1440`; Stitch diff tương phản. Mỗi cái đã có issue riêng, không thuộc tài liệu này.

## 2. Brief

Luật chung: không thêm tệp `.github/workflows/*.yml` mới; không đổi ngưỡng; mỗi brief một PR trừ khi ghi khác; ≤2 PR mở trong vùng CI. Vùng tệp: `scripts/ci/**`, `scripts/lib/**`, `scripts/test/**`, các workflow đã có. Không brief nào đụng `web/js/**` trừ R7.

**R1 · Tệp sinh rời khỏi PR** (S, 3 PR nối tiếp)
- a) Thêm một check rẻ vào `scripts/ci/cheap.mjs` (chạy sẵn trong `merge-recheck`/`required-gate`): đỏ khi PR có diff ở `docs/CODEMAP.md`, `docs/codemap.json`, `extension/app/**`, tệp hash landing, bản native sinh. `gen-sync.yml` đã sinh lại trên main sau merge; thêm `node scripts/native/gen.mjs` (ghi, không `--check`) vào lệnh `commit-regen.sh` ở đó để main tự khớp thay vì đỏ.
- b) `docs/INDEX.md` và `lazyui.js` thành "mỗi PR một mảnh": `docs/index.d/<tên>.md`, `web/js/i18n/en/lazyui.d/<tên>.js`; bước ghép chạy trong `gen-sync.yml`; `docs-budget.mjs` đọc cả thư mục mảnh. Mẫu đã chạy: `scripts/test/cpack-notes/`.
- c) `scripts/test/suite.txt`: kiểm GitHub có áp `merge=union` khi merge phía máy chủ không (thử trên 1 PR nháp); nếu không, chuyển sang mảnh như (b).
- Cấm: tắt `ext-sync`, `i18n-pack`, `native --check` trên PR (giữ ở chế độ "PR không được mang tệp sinh").
- Xong khi: 20 PR liên tiếp không có xung đột ở các đường dẫn trên; Prod release không đỏ vì `native/gen` trong 7 ngày.

**R2 · Recheck chỉ đếm commit có nghĩa, sổ bot rời main** (S, 2 PR)
- a) `scripts/ci/required-gate.mjs` › `recheck` và `scripts/ci/cheap.mjs`: thay `ahead_by` bằng số commit có đụng tệp ngoài danh sách bot (`infra/backups/**`, `docs/CODEMAP.md`, `docs/codemap.json`, `reports/**`, `scripts/test/cpack-floor.json`). Test trong `scripts/test/required-gate.mjs`. `TOLERANCE` giữ 5.
- b) `code-mirror.yml`: ghi `infra/backups/code-mirror.json` sang nhánh `bot-state`, đọc lại từ đó.
- Xong khi: tỉ lệ commit bot trên main <15 % trong 150 commit; số PR phải đo lại vì "main lệch" giảm ≥50 % (đếm status `merge-recheck` chuyển pending lần 2 trở đi).

**R3 · Một client GitHub API cho mọi script tự động** (S; phần `merge-recheck` nếu không tái hiện được sau 1 giờ thì chuyển O)
- `scripts/ci/gh-api.mjs` là client duy nhất. Thêm hàm `ghList(path)` luôn trả mảng hoặc ném lỗi có mã HTTP. Chuyển sang dùng: `pr-unconflict` (script nó gọi), `main-red-retry.mjs`, `cheap.mjs`, `cheap-revert.mjs`, `guards.mjs`, `gate-retest.mjs`, `gate-impact.mjs`, `budget-comment.mjs`, `filler.mjs`, `autopilot.mjs`, `ai-canary.mjs`. `lib/retry5xx.mjs` giữ lại làm lớp mỏng gọi `gh-api.mjs`.
- `merge-recheck.yml`: bước chép `scripts/{ci,lib}` từ main vào `$RUNNER_TEMP/gate` phải chép cả cây (mọi tệp `cheap.mjs` import, tính bằng một lệnh `git archive "$MAIN" scripts/ci scripts/lib | tar -x`), không liệt kê tay; thêm kiểm `node --check` + `import()` thử trước khi đo.
- Cổng mới trong `npm test` (`scripts/test/gh-client.mjs`): đỏ khi tệp dưới `scripts/ci/` chứa `api.github.com` mà không import `gh-api.mjs`.
- `ci-triage`: lỗi 403/429 hạn mức của chính máy tự động xếp loại `infra`, tự chạy lại một lần sau thời điểm reset; không mở issue `real`.
- Xong khi: 14 ngày không có issue `pr-unconflict`, `main-red-retry`, `merge-recheck` với ba chữ ký ở bảng.

**R4 · Cổng hiệu năng đo trung vị** (S)
- `scripts/ci/perf-flake.mjs` + các bộ đo của QA bot, Mobile QA, Scroll perf, Frame consistency: mỗi chỉ số lấy 3 mẫu trong cùng job, so **trung vị** với **ngưỡng hiện tại** (không đổi số). Ghi cả 3 mẫu vào tóm tắt job.
- `flake-tracker.mjs`: phân loại nốt 632 lượt xanh-sau-chạy-lại (huỷ/hạ tầng/test) bằng `gh-api.mjs` có hạn mức; cặp (workflow, test) chập chờn ≥3 lần/tuần tự mở một issue `flake` duy nhất có tên test.
- Cấm: nâng ngưỡng, thêm `continue-on-error`, bỏ test.
- Xong khi: số issue của 4 workflow trên giảm từ 47 xuống ≤10 trong 14 ngày, và mọi lần đỏ còn lại đỏ cả 3 mẫu.
- Đây là thay cách đo, không thay ngưỡng; coordinator xác nhận trước khi merge.

**R5 · `required-gate` nêu tên check còn thiếu và tự xử lý check không sinh ra** (S)
- `scripts/ci/required-gate.mjs`: tập check mong đợi tính từ `gate-relevance.mjs` theo tệp đổi (đã có); check mong đợi mà sau 20 phút chưa có lượt nào ⇒ tự dispatch lại một lần qua `dispatch-once.mjs`, sau đó ghi status `failure` kèm tên check (không đứng ở pending). Check bị `cancelled` ⇒ chạy lại một lần.
- Mô tả status luôn có dạng `Chờ x/N: <tên 3 check chậm nhất>`.
- Xong khi: không PR nào ở `pending` quá 90 phút mà không có tên check trong mô tả (đo bằng `queue-report.mjs`, thêm cột này).

**R6 · Job dài có nhịp và có tóm tắt khi chết** (H cho phần cơ học, S duyệt)
- Thêm vào `scripts/ci/` một `heartbeat.sh` (in 1 dòng trạng thái mỗi 5 phút, `trap` ghi 40 dòng cuối + bước đang chạy vào `$GITHUB_STEP_SUMMARY` khi nhận TERM). Bọc các bước >30 phút của teach-video, drive-repair, cine-render, content-factory, quality-sweep.
- Mỗi bước dài có `timeout-minutes` riêng nhỏ hơn timeout của job.
- Xong khi: mọi issue `ci-failure` do hết giờ có tên bước và 40 dòng cuối trong thân issue (`ci-triage` đọc từ step summary).

**R7 · Trần byte và terser** (S, theo `fable-3-nghen-0612.md` B1)
- Chuyển dữ liệu thuần `web/js/{notes,readtest,irv,vimg,col,usage}` sang `web/cpack/` từng thư mục một PR (≈5 MB); trần `web/js` hạ theo đúng số byte chuyển đi.
- `package.json`: ghim `terser` bản chính xác đang ở lockfile; mọi nơi gọi terser dùng `node_modules/.bin/terser` sau `npm ci`; `scripts/test/size-budget.mjs` in phiên bản terser và đỏ nếu khác bản ghim.
- Xong khi: `web/js` cách trần ≥1 MB mà không nâng trần; cùng commit cho cùng số byte ở máy và CI.

**R8 · Hàng việc máy đọc được** (S; không cần owner)
- Hàng việc = issue GitHub nhãn `queue` + nhãn vùng (`zone:ext-ui`, `zone:ci`…), thân issue là brief tự đủ. Thứ tự = số ưu tiên trong tiêu đề.
- `scripts/ci/queue-report.mjs` thêm lệnh `next --zone <z>`: trả issue kế tiếp của vùng còn <2 PR mở (đếm PR theo nhãn vùng, không theo phiên). Phiên con gọi lệnh này ở bước cuối mỗi việc; tick 5 phút của coordinator gọi cho phiên đang rảnh.
- Việc chờ owner: nhãn `owner`; một issue ghim "Chờ owner" được `queue-report.mjs` cập nhật tại chỗ mỗi giờ (danh sách + số ngày chờ). Không nhắn lẻ.
- Tin giữa các phiên chỉ còn dùng cho câu hỏi chặn việc; giao việc luôn qua issue.
- Xong khi: 7 ngày không có phiên nào rảnh >30 phút khi vùng của nó còn issue `queue` (đo từ log tick).

## 3. Thứ tự

1. R3 (máy tự gỡ phải chạy được trước, vì nó che mọi thứ khác) và R2a song song (khác tệp trừ `cheap.mjs`: R2a làm trước, R3 rebase).
2. R1a → R1b → R1c.
3. R5, R4 song song.
4. R2b, R6, R7.
5. R8 làm ngay được, không phụ thuộc mã (chỉ `queue-report.mjs` + nhãn).

Bật merge queue (A4 trong ghi chú 06/12) chỉ sau R1–R3; nếu bật trước, hàng đợi sẽ rút PR liên tục vì xung đột tệp sinh.

## 4. Đo "không tái phát"

Thêm một bảng vào báo cáo hằng tuần của `red-report.mjs` (đã có), mỗi dòng một chữ ký, đích 0:

| Chữ ký | Nền 2 tuần | Đích |
|---|---|---|
| `pr-unconflict` HTTP 403 | 19 | 0 |
| `main-red-retry` `.filter is not a function` | 8 | 0 |
| `merge-recheck` `ERR_MODULE_NOT_FOUND` | 13 | 0 |
| Prod release đỏ vì tệp sinh native | ≥9 | 0 |
| PR phải gộp main ≥2 lần | 28 % | ≤5 % |
| Commit bot trên main | 47 % | <15 % |
| Issue của 4 workflow hiệu năng | 47 | ≤10 |
| PR `pending` >90 phút không nêu tên check | chưa đo | 0 |
| Phiên rảnh >30 phút khi còn việc | chưa đo | 0 |

Chữ ký nào xuất hiện lại sau khi brief của nó đã merge ⇒ `ci-triage` mở issue nhãn `regression` trỏ về brief đó.

## 5. Rủi ro

- R1a chặn tệp sinh trong PR trong khi `gen-sync` trên main hỏng ⇒ main lệch nguồn. Giữ bước so byte nghiêm ngặt trên main làm cổng cuối như hiện tại.
- R3 đổi client ở 11 script cùng lúc: chia 2 PR (nhóm gỡ xung đột/chạy lại trước, nhóm báo cáo sau), mỗi PR có test giả lập 403/429/5xx.
- R4 có thể bị hiểu là nới cổng: ngưỡng không đổi, chỉ đổi số mẫu; nếu trung vị che lỗi thật (đỏ 1/3 đều đặn) thì flake-tracker vẫn mở issue.
