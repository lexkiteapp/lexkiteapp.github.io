#!/bin/bash
# Backup PNG gốc ảnh nghĩa từ do chủ gửi → release NHÁP (offsite-sync chép sang HF private originals/, không bao giờ xoá – docs/STORAGE.md §7).
#   bash scripts/vocab-img/owner-originals.sh "<thư mục PNG>" [tag=vimg-chatgpt-originals] [mẫu='[0-9][0-9][0-9].png']
#   Muse: bash scripts/vocab-img/owner-originals.sh "<thư mục>" vimg-muse-originals '*.png'   (kèm muse-originals.sha256 để đối chiếu sau offsite-sync)
# Vòng Muse (tay, 0 mạng): gửi → scripts/vocab-img/muse-send.mjs (đóng gói zip; hàng đợi: scripts/vocab-img/tl-pack.mjs, scripts/vocab-img/tl-muse.mjs, scripts/vocab-img/upgrade-pack.mjs) → trả về → owner_import.py stage/index --by Muse → scripts/media/push.mjs / workflow vimg-push.
set -euo pipefail
R=lexkiteapp/lexkiteapp.github.io; export GH_TOKEN="${GH_TOKEN:-$(gh auth token --user lexkiteapp)}"
TAG="${2:-vimg-chatgpt-originals}"; PAT="${3:-[0-9][0-9][0-9].png}"
gh release view "$TAG" -R $R >/dev/null 2>&1 || gh release create "$TAG" -R $R --draft --title "$TAG" --notes 'PNG gốc ảnh nghĩa từ/blog do chủ gửi (ChatGPT/Muse). Giữ nháp, không xoá.'
find "$1" -maxdepth 1 -type f -name "$PAT" -print0 | xargs -0 -n 20 sh -c 'gh release upload "$0" -R '"$R"' --clobber "$@"' "$TAG"
