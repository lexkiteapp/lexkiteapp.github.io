# Chặn "đỏ lặp" trên CI: bắt cục bộ trước khi push (08/12/2026)

> TL;DR: Trong 24 giờ, P1 #3558 đỏ 4 loại cổng nối tiếp, ba1 và d2 mỗi PR đỏ 2 lần cùng `npm test`, q1-ko đỏ vì `budget.json` cũ. Mọi lỗi đó đều bắt được trên máy trong vài giây. Repo đã có `npm run prepush` nhưng nó ghi đè tệp, không giới hạn thời gian và thiếu ba kiểm (nhánh cũ so main, zizmor, lượt thử xưởng) nên các phiên bỏ qua. Giải pháp: một lệnh **chỉ đọc** `npm run preflight` ≤ 90 giây (brief PF1), cộng luật "đỏ lần 2 → đổi model". Không nới cổng nào.

## 1. Bằng chứng (#3558, 4 tệp, 4 lượt push)

| Lượt | Cổng đỏ | Thông báo | Lệnh cục bộ bắt được | Thời gian |
|---|---|---|---|---|
| 1 | `zizmor` (job audit) | ratchet `2 > 1` | `node scripts/ci/zizmor-ratchet.mjs` (cần zizmor) | ~3 s |
| 2 | `workflow-yaml` (parse) + `npm test fast` | `content-factory.yml` dòng 30: mapping values are not allowed here | `node scripts/test/workflow-yaml.mjs` | < 2 s |
| 3 | `npm test shard 6/8` | `size-budget` | `node scripts/test/size-budget.mjs` | vài giây |
| 3–4 | Xưởng nội dung (`gen`, `collect`) | `is-main-guard`: so `import.meta.url` với `file://…` trong `scripts/factory/audio.mjs` | `node scripts/test/is-main-guard.mjs` | < 2 s |

Mỗi lượt đỏ tốn một vòng CI (~100 job, 20–40 phút) và một lượt model. Bốn vòng cho lỗi mà bốn lệnh trên bắt trong dưới 15 giây.

## 2. Bảng cổng hay đỏ lặp → lệnh bắt trước

| Loại | Dấu hiệu | Chạy khi đổi | Lệnh (chỉ đọc) |
|---|---|---|---|
| Nhánh cũ so main | `budget.json` cũ, `cpack` vượt mốc, `suite.txt`/`INDEX.md` xung đột | luôn | `git fetch` rồi liệt kê tệp nhạy (`scripts/test/budget.json`, `scripts/test/cpack-floor.json`, `scripts/test/suite.txt`, `docs/INDEX.md`, `docs/INDEX-ARCHIVE.md`, `web/js/bundles.js`) mà main đã đổi sau điểm rẽ nhánh → "merge main trước" |
| Dấu xung đột, JSON trùng khoá | merge tay | luôn | `no-conflict-markers.mjs`, `json-dupkeys.mjs` |
| YAML workflow | run 0 job, parse đỏ | `.github/**` | `workflow-yaml.mjs`, `ci-policy.mjs`, `required-gate.mjs --check` |
| zizmor | ratchet tăng | `.github/**` | `zizmor-ratchet.mjs` nếu có zizmor; không có → bộ kiểm nhẹ (§3) và in rõ "chưa chạy zizmor thật" |
| Byte | `size-budget`, `budget-shape`, `cpack-pr-clean`, `js-budget`, `big-data` | `web/**`, `scripts/test/budget.json` | năm test đó |
| Token/thiết kế | `token-drift`, `token-contrast` | `brand/**`, `web/css/**` | hai test đó |
| Tài liệu | `docs-budget` | `docs/**` | `docs-budget.mjs` |
| Chính tả, cú pháp | `vi-lint`, `syntax-check`, `is-main-guard` | `*.js`, `*.mjs`, nội dung vi | ba lệnh đó |
| Nội dung | `content-qa/gate`, `content-check` | `content/**` | hai lệnh đó |
| Tệp sinh lọt vào PR | `gen-pr-clean` | luôn | `gen-pr-clean.mjs` |
| Xưởng | lượt thử PR đỏ | `scripts/factory/**` | `node scripts/factory/run.mjs --plan --pilot` (chỉ lập kế hoạch, không gọi AI) |
| Test liên quan | cùng test đỏ 2 lần | luôn | `run-suite.mjs --affected` trong phần thời gian còn lại |

## 3. Brief PF1 – `npm run preflight` (Sonnet, một PR)

**Mục tiêu.** Một lệnh chỉ đọc, ≤ 90 giây, chạy đúng các kiểm ở §2 theo tệp đã đổi so với main, in bảng kết quả và thoát 1 khi có mục đỏ.

**Hành vi.**
- Không ghi tệp nào trong cây làm việc (khác `prepush`, vốn dựng lại bản sinh). Cuối lệnh `git status --porcelain` phải giống đầu lệnh; khác → tự báo đỏ.
- Mỗi bước có giới hạn riêng (mặc định 20 s) và tổng 90 s; quá giờ thì giết tiến trình con, ghi "CHƯA CHẠY: <tên>" và thoát 2 (không xanh, không đỏ). Chạy tuần tự, không song song, để máy không nóng.
- Chọn bước bằng bảng `scripts/preflight.rules.json` (mẫu đường dẫn → danh sách lệnh), thêm cổng mới = thêm một dòng.
- zizmor: dùng `$ZIZMOR`, hoặc `zizmor` trên PATH. Không có thì chạy bộ kiểm nhẹ viết bằng JS cho ba mẫu hay tăng ratchet (biểu thức `${{ … }}` nằm trong `run:`, action không ghim SHA, `pull_request_target` có checkout mã PR) và in "chưa chạy zizmor thật". Không tự cài gì lên máy; trên phiên đám mây thì cài theo `scripts/ci/zizmor-req.txt` như workflow.
- Xanh → in một dòng `preflight OK <sha ngắn> <số bước> bước <giây>s` để dán vào mô tả PR.
- `scripts/prepush.sh` gọi preflight ở cuối (sau khi dựng lại bản sinh), thay khối kiểm trùng.

**Được đụng:** `scripts/preflight.mjs` (mới), `scripts/preflight.rules.json` (mới), `scripts/ci/zizmor-lite.mjs` (mới), `scripts/test/preflight.mjs` (mới) + một dòng `scripts/test/suite.txt`, `package.json` (một dòng `preflight`), `scripts/prepush.sh` (chỉ khối kiểm cuối), `docs/METHODS.md` (bỏ chữ "khi có").
**Cấm:** sửa bất kỳ test/cổng hiện có, ngưỡng, `budget.json`, workflow; thêm workflow; thêm phụ thuộc npm; chạy `build-web.sh`, Playwright, jsdom nặng hay bất cứ thứ gì cần mạng ngoài `git fetch`.
**Cổng:** `scripts/test/preflight.mjs` kiểm: (a) mỗi dòng trong bảng §2 có trong `preflight.rules.json`; (b) trên kho giả có YAML hỏng, khoá JSON trùng, dấu xung đột → preflight đỏ đúng mục; (c) bước treo bị giết đúng hạn và mã thoát là 2; (d) cây làm việc không đổi sau khi chạy.
**Xong khi:** chạy lại preflight trên bốn commit đỏ của #3558 (`b11d1b03`, `97dcbf22`, `a29b4720`, `89491a39`) thì cả bốn đều đỏ đúng cổng (ghi kết quả vào PR; lượt zizmor chấp nhận "bộ kiểm nhẹ đỏ" hoặc "chưa chạy zizmor thật" kèm lý do); thời gian trên máy dev ≤ 90 s với PR 30 tệp; merged.

## 4. Luật đỏ lặp (đã thêm vào `docs/METHODS.md` §1)

Cùng một cổng đỏ lần 2 trên cùng PR → dừng push. Lần sửa thứ 3 do model mạnh hơn một bậc làm (Haiku → Sonnet → Opus → Fable): đọc log gốc của cổng, ghi nguyên nhân một dòng vào PR, chạy preflight xanh rồi mới push. Không sửa bằng cách nới cổng, tắt test hay thêm ngoại lệ.

Coordinator áp luật bằng số liệu có sẵn: nhãn `ci-failure` + tên cổng trên cùng PR. Khi R8 (#3465) merge, hàng việc máy đọc tự đếm "cùng cổng × cùng PR ≥ 2" và ghi model đề nghị.

## 5. Ngoài phạm vi

- `CLAUDE.md` không sửa trong PR này: nó đã yêu cầu `npm run prepush` trước khi push, và PF1 cho `prepush` gọi preflight. Muốn nêu thẳng `preflight` trong `CLAUDE.md` là việc của chủ.
- Không thêm git hook: hook nằm ngoài repo theo từng bản sao, không ép được phiên con; dòng `preflight OK <sha>` trong mô tả PR là thứ coordinator kiểm.
- Đỏ do hạ tầng (hết hạn mức, runner chết) thuộc R3/R4 của [root-causes](root-causes.md), không tính là đỏ lặp.
