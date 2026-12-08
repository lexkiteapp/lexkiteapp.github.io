#!/usr/bin/env bash
# Trước mỗi lần push (mọi luồng/session): tự dựng lại các file sinh ra hay bị quên + kiểm nhanh các cổng hay làm đỏ Prod release.
# Dùng: npm run prepush → xem `git status`, commit các file được dựng lại. Bộ test đầy đủ để CI chạy.
set -e
cd "$(dirname "$0")/.."
node scripts/build-tokens.mjs           # brand/tokens.json → :root CSS, add-on, icon.svg (docs/BRAND-RULES.md)
node scripts/test/native-visual.mjs --self-test --write-fixtures >/dev/null   # token đổi → ảnh mẫu QC native sinh lại (không thì npm test đỏ "fixture lỗi thời")
node scripts/native/gen.mjs >/dev/null && node scripts/native/gen.mjs --check | tail -1   # chuỗi/token web đổi (vd sau merge main) → file sinh native dựng lại; trước đây chỉ CI bắt (#721)
node scripts/test/no-conflict-markers.mjs | tail -2   # dấu xung đột gộp lọt vào commit (25/11: #1907 #1909 #1893) – đỏ trong vài giây thay vì sau ~100 job CI
node scripts/test/workflow-yaml.mjs | tail -2   # workflow YAML lỗi → run push "failure" 0 job, PR không sinh run (làn nhanh npm test cũng chạy)
node scripts/test/json-dupkeys.mjs | tail -1   # khoá JSON trùng sau khi gộp tay (bind Stitch…): JSON.parse lặng lẽ lấy khoá sau
node scripts/ci/required-gate.mjs --check  # gate = bộ canh lịch, không quay lại workflow_run (docs/CI-RUNNERS.md)
node scripts/path/build-mix.mjs          # sửa ngữ pháp/phát âm → web/js/path-mix.js
node scripts/grammar/build-lazy-idx.mjs --write >/dev/null   # sửa starter2.js/mastery.js → web/js/grammar/lazy-a1.js, lazy-c2.js (mục lục gói ngữ pháp A1/C2 tải lười)
node scripts/confidence/build.mjs        # sửa content/confidence → web/cpack/confidence/data.js
node scripts/speak/build.mjs --write    # sửa content/situations → web/js/speak/data.js + s/ (Play & Speak, tải lười theo tình huống × ngôn ngữ)
node scripts/lesson/build-gold.mjs       # sửa gold bank → web/cpack/lesson/gold.js (Giải thích của #/lesson)
node scripts/lesson/build-card.mjs       # sửa content/lesson/card → web/packs/lcard (thẻ kết quả theo câu)
node scripts/lesson/build-stories.mjs    # sửa content/lesson/stories.json → web/cpack/lesson/stories.js (Truyện + Radio)
node scripts/framework/build-functions.mjs --write   # sửa content/framework/functions.json → web/cpack/framework/functions.js + en-src (Sổ mẫu câu theo chức năng, #/phrases)
node scripts/fmt-stable.mjs | tail -1   # nguồn dịch i18n/ui + registry dài: mỗi mục một dòng, sắp xếp (chống xung đột PR – scripts/test/fmt-stable.mjs)
node scripts/mediation/build.mjs         # sửa content/mediation/*.json → web/cpack/mediation (màn #/mediate)
node scripts/lesson/build-path-nodes.mjs   # sửa content/lesson/path-nodes.json → web/cpack/lesson/path-nodes.js (nội dung nút Lộ trình)
node scripts/build-install-links.mjs      # infra/install-links.json → web/js/ext-config.js, functions/api/_install_data.js
# extension/app + gói dịch web/js/i18n KHÔNG commit trong PR (CI dựng lại, bot gen-sync commit; scripts/test/gen-pr-clean.mjs) → không dựng/kiểm ở đây
node scripts/vi-lint.mjs
node scripts/test/infra-check.mjs
node scripts/test/no-url-pathname.mjs
node scripts/test/ci-triage.mjs
node scripts/jobs/gen.mjs --write >/dev/null && node scripts/jobs/gen.mjs && node scripts/test/jobs-check.mjs   # workflow có lịch → infra/jobs.json
git checkout -q -- docs/JOBS.md functions/api/_jobs_reg.js 2>/dev/null || true   # 2 tệp này là bản sinh: CI dựng + bot gen-sync commit, PR không commit (gen-pr-clean)
# preflight (CHỈ ĐỌC, ≤ 90 s, docs/plans/ci-repeat-fail.md): docs-budget, ci-policy, content-qa gate, size-budget, zizmor… theo tệp đã đổi so với main; test liên quan ngay dưới nên bỏ affected-tests
node scripts/preflight.mjs --skip affected-tests
# Test liên quan file đã đổi (vài giây – bắt lỗi trước push thay vì chờ CI 30–40 phút). Worktree thiếu node_modules → mượn của checkout chính.
[[ -d node_modules ]] || { M="$(git worktree list --porcelain | sed -n 's/^worktree //p' | head -1)"; [[ -d "$M/node_modules" ]] && ln -s "$M/node_modules" node_modules; }
node scripts/test/run-suite.mjs --affected
git status --short
