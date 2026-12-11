#!/usr/bin/env bash
# Từ warm-640.webp đã tách nền: ảnh đại diện vuông (đầu + vai) avatar-{192,384}.webp + ảnh trang giới thiệu hero-480.webp cho Emma/James. Cần magick + cwebp.
set -euo pipefail
cd "$(dirname "$0")/../../web/cpack/teacher"; T="$(mktemp -d "${TMPDIR:-/tmp}/tpav.XXXXXX")"
for a in emma:430x430+105+0 james:430x430+97+0; do p=${a%%:*}
  magick "$p/warm-640.webp" -crop "${a#*:}" +repage "$T/$p.png"
  for s in 192 384; do magick "$T/$p.png" -resize "${s}x${s}" "$T/$p-$s.png"; cwebp -quiet -q 82 -alpha_q 90 "$T/$p-$s.png" -o "$p/avatar-$s.webp"; done
  magick "$p/warm-640.webp" -resize 480x "$T/$p-h.png"; cwebp -quiet -q 80 -alpha_q 90 "$T/$p-h.png" -o "$p/hero-480.webp"
done
