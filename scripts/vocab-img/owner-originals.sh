#!/bin/bash
# Backup PNG gốc ảnh nghĩa từ do chủ gửi (ChatGPT) → release NHÁP 'vimg-chatgpt-originals' (offsite-sync chép sang HF private originals/, không bao giờ xoá – docs/STORAGE.md §7).
#   bash scripts/vocab-img/owner-originals.sh "<thư mục có 001.png…>"
set -euo pipefail
R=lexkiteapp/lexkiteapp.github.io; export GH_TOKEN="${GH_TOKEN:-$(gh auth token --user lexkiteapp)}"
gh release view vimg-chatgpt-originals -R $R >/dev/null 2>&1 || gh release create vimg-chatgpt-originals -R $R --draft --title vimg-chatgpt-originals --notes 'PNG gốc ảnh nghĩa từ (ChatGPT, chủ gửi 14/12). Giữ nháp, không xoá.'
find "$1" -maxdepth 1 -type f -name '[0-9][0-9][0-9].png' -print0 | xargs -0 -n 20 sh -c 'gh release upload vimg-chatgpt-originals -R '"$R"' --clobber "$@"' _
