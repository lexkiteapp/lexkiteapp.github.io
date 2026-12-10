#!/bin/bash
# Đẩy ảnh Muse vào release NHÁP 'vimg-muse-inbox' (chỉ người có quyền ghi thấy) rồi chạy workflow nạp. Cần gh; token đọc từ gh, không in.
#   bash scripts/vocab-img/muse-upload.sh "<thư mục ảnh>" [lượt tối đa]
set -euo pipefail
R=lexkiteapp/lexkiteapp.github.io
export GH_TOKEN="${GH_TOKEN:-$(gh auth token --user lexkiteapp)}"
gh release view vimg-muse-inbox -R $R >/dev/null 2>&1 || gh release create vimg-muse-inbox -R $R --draft --title vimg-muse-inbox --notes 'Hộp ảnh chờ nạp (scripts/vocab-img/muse.mjs). Giữ ở dạng nháp.'
find "$1" -maxdepth 1 -type f -name '*__*.png' -print0 | xargs -0 -n 40 sh -c 'gh release upload vimg-muse-inbox -R '"$R"' --clobber "$@"' _
gh workflow run vocab-img-scene.yml -R $R -f mode=muse -f max_gc="${2:-200}"
