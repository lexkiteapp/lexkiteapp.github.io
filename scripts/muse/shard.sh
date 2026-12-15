#!/usr/bin/env bash
# Chia bản thu Muse thành shard (mỗi shard = một nhánh muse-in/<tên> của repo PRIVATE lexkite-muse-staging; cần chạy open-staging.sh một lần) rồi gửi workflow muse-bulk.yml (docs/muse/AUDIO-HOSTING.md).
# Dựng gói/CSV trước khi chia shard: scripts/muse/pack-blog.mjs (gói blog A, tham số bỏ qua N bài đầu), scripts/muse/pack-lang.mjs (lô thử ngôn ngữ), scripts/muse/city-csv.mjs (CSV City từ txt đã giao + đối chiếu mp3).
# Nhẹ: giải nén + git push (không xử lý âm thanh trên máy). Dùng: MUSE_ROOT=$TMPDIR/muse-all bash scripts/muse/shard.sh <tầng-nhóm> <số-shard> [--dispatch <kho>]  (env MUSE_ASR1=small.en|base.en|bench, MUSE_REF=main)
#   tầng-nhóm: tiền tố lô, vd 'F-loigiaovien,T0,T1' hoặc 'F-loigiaovien-001' → shard theo lô CSV (≤ ~4k tệp/shard), mỗi shard chỉ chứa CSV + tệp của các lô đó.
set -euo pipefail
RE=${1:?tiền tố lô, cách nhau dấu phẩy}; N=${2:?số shard}; ROOT=${MUSE_ROOT:?thư mục giải nén phan*/emma_james}; DISPATCH=""; [ "${3:-}" = --dispatch ] && DISPATCH=${4:?kho (m2|m3|m5)}
R=$(cd "$(dirname "$0")/../.." && pwd); W=$(mktemp -d "${TMPDIR:-/tmp}/shard.XXXXXX"); STAMP=$(date +%Y%m%d-%H%M%S)
[ -d "${MUSE_CSV_DIR:-}" ] || { MUSE_CSV_DIR=$W/csv; (cd "$R" && node scripts/muse/batches.mjs --out "$MUSE_CSV_DIR" >/dev/null); }
node "$R/scripts/muse/shard-prep.mjs" "$MUSE_CSV_DIR" "$RE" "$N" "$ROOT" "$W/o"
T=$(gh auth token --user lexkiteapp); U="https://x-access-token:${T}@github.com/lexkiteapp/lexkite-muse-staging.git"   # trạm PRIVATE (scripts/muse/open-staging.sh) – KHÔNG đẩy vào repo chính; BR=()
for ((i = 0; i < N; i++)); do
  S=$W/o/s$i; c=$(find "$S" -name '*.mp3' | wc -l | tr -d " ")
  b="muse-in/$STAMP-s$i"; (cd "$S" && git init -q && git add -A && git -c user.name=muse-ingest -c user.email=muse@lexkite.invalid commit -qm "muse shard $i [CF-Pages-Skip]" && git -c credential.helper= push -q "$U" "HEAD:refs/heads/$b") && echo "✓ $b ($c tệp)"; BR+=("$b")
done
rm -rf "$W"
LIST=$(IFS=,; echo "${BR[*]}"); echo "nhánh: $LIST"
[ -z "$DISPATCH" ] || curl -s -X POST -H "Authorization: Bearer $T" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/lexkiteapp/lexkiteapp.github.io/actions/workflows/audio-v3.yml/dispatches" -d "{\"ref\":\"${MUSE_REF:-main}\",\"inputs\":{\"muse_branches\":\"$LIST\",\"muse_repo\":\"$DISPATCH\",\"muse_asr1\":\"${MUSE_ASR1:-small.en}\"}}" && echo "đã dispatch audio-v3 muse_branches ($DISPATCH, ASR1=${MUSE_ASR1:-small.en})"
echo "xong thì xoá nhánh: git push --delete origin ${BR[*]}"
