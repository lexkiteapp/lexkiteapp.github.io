#!/usr/bin/env bash
# Gửi zip Muse lên CI nạp (docs/MUSE.md): bash scripts/muse/send.sh ~/Downloads/F-loigiaovien-001.zip [~/Downloads/T0-001.zip …]
# Nhẹ (giải nén + git push + 1 lệnh dispatch; KHÔNG chuẩn hoá/ASR trên máy). Nhiều zip = MỘT lần publish. ≤ ~1000 tệp/lần (cổng ASR+UTMOS chạy CPU ≈ 2 s/tệp).
# Mỗi zip tên <lô>.zip chứa emma/*.mp3 + james/*.mp3; CSV <lô>.csv lấy từ $MUSE_CSV_DIR (mặc định: sinh lại bằng batches.mjs).
set -euo pipefail
[ $# -ge 1 ] || { echo "dùng: $0 lô1.zip [lô2.zip …]"; exit 1; }
R=$(cd "$(dirname "$0")/../.." && pwd); W=$(mktemp -d "${TMPDIR:-/tmp}/muse.XXXXXX"); B="muse-in/$(date +%Y%m%d-%H%M%S)"
CD=${MUSE_CSV_DIR:-$W/csv}; [ -d "$CD" ] || (cd "$R" && node scripts/muse/batches.mjs --out "$CD" >/dev/null)
mkdir -p "$W/s/emma" "$W/s/james" "$W/s/csv"
for z in "$@"; do n=$(basename "$z" .zip); unzip -qo "$z" -d "$W/s"; cp "$CD/$n.csv" "$W/s/csv/" || { echo "thiếu CSV $n.csv"; exit 1; }; done
ls "$W/s/emma" "$W/s/james" | grep -c mp3 || true
T=$(gh auth token --user lexkiteapp); U="https://x-access-token:${T}@github.com/lexkiteapp/lexkiteapp.github.io.git"
(cd "$W/s" && git init -q && git add -A && git -c user.name=muse-ingest -c user.email=muse@lexkite.invalid commit -qm "muse in [CF-Pages-Skip]" && git -c credential.helper= push -q "$U" "HEAD:refs/heads/$B" 2>&1 | sed "s/$T/***/g")
curl -s -X POST -H "Authorization: Bearer $T" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/lexkiteapp/lexkiteapp.github.io/actions/workflows/audio-v3.yml/dispatches" -d "{\"ref\":\"main\",\"inputs\":{\"muse_branch\":\"$B\"}}" && echo "đã gửi: $B"
echo "sau khi publish xong: git push --delete lên nhánh $B"
