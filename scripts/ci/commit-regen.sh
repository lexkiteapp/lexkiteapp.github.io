#!/bin/bash
# Commit tệp SINH RA dùng chung (chỉ mục 1 dòng như web/cpack/audio/audio-index.js) lên main: mỗi lần thử lấy main mới nhất rồi chạy lại lệnh
# sinh (idempotent, đọc kết quả còn trên đĩa: .media-out, .sa/res-*.json) + build add-on (bản add-on phải khớp web/, scripts/test/ext-sync.mjs).
# Vòng thử/backoff/reset/[skip ci]: scripts/ci/push-main.sh (một nơi duy nhất). COMMIT_REGEN_NO_EXT=1 = tệp sinh không thuộc web/ (sổ đăng ký).
#   bash scripts/ci/commit-regen.sh "<thông điệp>" "<lệnh sinh>" <tệp/thư mục…>
set -u
MSG=$1; REGEN=$2; shift 2
# 6/12 (main đỏ sentence-asr): lượt bắt đầu trước khi tệp sinh đổi chỗ vẫn mang YAML cũ (danh sách đường dẫn cũ) nhưng sinh bằng mã mới → commit lệch.
# Workflow đang chạy đã đổi trên main mới nhất → KHÔNG đẩy, lượt sau (YAML mới) làm lại.
WF=${GITHUB_WORKFLOW_REF:-}; WF=${WF%@*}; WF=${WF#*/*/}
if [ -n "$WF" ] && [ -n "${GITHUB_SHA:-}" ] && [ "${PUSH_MAIN_BRANCH:-main}" = main ] && git cat-file -e "$GITHUB_SHA^{commit}" 2>/dev/null; then   # sha không thuộc kho này (kho khác / kho thử) → bỏ qua
  REGEN="{ git diff --quiet $GITHUB_SHA HEAD -- '$WF' || { echo '::error::commit-regen: $WF đã đổi trên main từ lúc lượt này bắt đầu – không đẩy, chạy lại bằng bản mới'; false; }; } && ($REGEN)"
fi
[ "${COMMIT_REGEN_NO_EXT:-}" = 1 ] || REGEN="($REGEN) && bash scripts/build-extension.sh >/dev/null"
PUSH_MAIN_REGEN="$REGEN" exec bash "$(dirname "$0")/push-main.sh" "$MSG" "$@"
