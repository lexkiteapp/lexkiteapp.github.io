#!/usr/bin/env bash
# Ảnh giáo viên thật (AI tạo: Emma Carter, James Miller) → web/cpack/teacher/<who>/<expr>-{320,640}.webp (nền trong suốt, cắt chung mỗi người để đầu không nhảy khi đổi biểu cảm).
# Dùng: scripts/teach/photo-build.sh "<thư mục PNG nguồn>"   (cần magick + cwebp; PNG gốc ~2 MB KHÔNG commit). Tên nguồn → biểu cảm: bảng MAP bên dưới.
set -euo pipefail
SRC="${1:?thư mục PNG nguồn}"; OUT="$(cd "$(dirname "$0")/../.." && pwd)/web/cpack/teacher"
# who|expr|tên tệp nguồn   (bản nền đục "Portrait-1/Portrait.png", "approachable…-2.png" bỏ: đã có bản nền trong suốt cùng biểu cảm trung tính)
MAP='emma|neutral|Emma Carter neutral teacher avatar-3.png
emma|attentive|Attentive Emma Carter portrait-5.png
emma|speak|Emma Carter mid-speech portrait-2.png
emma|warm|Emma Carter with a Warm Smile-11.png
emma|radiant|Emma Carter’s radiant welcoming smile-3.png
emma|think|Emma Carter’s thoughtful clarifying portrait-8.png
emma|surprise|Emma Carter, pleasantly surprised portrait-6.png
emma|thumbs|Emma Carter’s warm thumbs-up portrait-1.png
emma|fist|Emma Carter'"'"'s joyful raised-fist portrait-17.png
james|neutral|James Miller English Teacher Avatar-1.png
james|attentive|Attentive portrait of James Miller-9.png
james|speak|James Miller speaking portrait-18.png
james|warm|James Miller with a Warm Smile-7.png
james|radiant|James Miller’s Radiant Smile-13.png
james|think|James Miller'"'"'s mildly puzzled portrait-16.png
james|surprise|James Miller’s pleasantly surprised portrait-12.png
james|fist|Joyful portrait with a raised fist-14.png
emma|concern|emma-concern.png
emma|clap|emma-clap.png
emma|laugh|emma-laugh.png
james|thumbs|james-thumbs.png
james|concern|james-concern.png
james|clap|james-clap.png
james|laugh|james-laugh.png'
# khung cắt chung (hợp các ảnh của người đó, ngưỡng alpha 15 %): WxH+X+Y trên PNG 1122×1402
crop() { case "$1" in emma) echo 1080x1397+20+5;; *) echo 1122x1397+0+5;; esac; }
mkdir -p "$OUT/emma" "$OUT/james"
while IFS='|' read -r who expr f; do
  [ -f "$SRC/$f" ] || continue # chạy lại một phần: bỏ tệp nguồn không có trong thư mục
  for w in 320 640; do
    for q in 88 87 86 85 84; do # khổ nhỏ ≤ 29 KB: hạ q từng nấc tới khi vừa
      magick "$SRC/$f" -crop "$(crop "$who")" +repage -filter Lanczos -resize "${w}x" -define webp:alpha-quality=92 png:- \
        | cwebp -quiet -q $q -alpha_q 92 -m 6 -sharp_yuv -exact -o "$OUT/$who/$expr-$w.webp" -- -
      [ "$w" != 320 ] || [ "$(wc -c < "$OUT/$who/$expr-$w.webp")" -le 29696 ] || [ "$q" = 84 ] || continue
      break
    done
  done
done <<< "$MAP"
ls -l "$OUT"/*/ | awk '{print $5, $9}'
