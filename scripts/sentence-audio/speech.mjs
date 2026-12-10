// Cách ĐỌC một câu khi render Kokoro (gen-audio.mjs + render.mjs) – khóa, chữ hiển thị, cổng ASR và cổng cấu trúc KHÔNG đổi.
/** Ký hiệu trình bày không đọc thành lời (Kokoro đọc "→" = "right arrow", "/" đầu câu = "slash"). */
export const spoken = t => String(t)
  .replace(/^\s*\/\s*/, '')
  .replace(/^\s*(?:→|⇒|=)\s*/, '')
  .replace(/\s*(?:→|⇒)\s*|\s+=\s+/g, ', ')
  .replace(/\s+\/\s+/g, ', ')
  .trim();
// Quãng nghỉ ở dấu phẩy của Kokoro hay dài 0,40–0,51 s (cổng cấu trúc: ≤ 0,4 s) → rút còn KEEP_S. Ngưỡng lặng cao hơn cổng (−45 dB) 3 dB để trừ hao nén mp3.
export const KEEP_S = 0.3;
const QUIET = 10 ** (-42 / 20);
/** pcm Float32 → bản rút quãng lặng GIỮA câu (lặng đầu/cuối giữ nguyên). */
export function squeeze(pcm, sr = 24000) {
  const keep = Math.round(KEEP_S * sr), half = keep >> 1, cuts = [];
  for (let i = 0, start = -1; i < pcm.length; i++) {
    if (Math.abs(pcm[i]) < QUIET) { if (start < 0) start = i; continue; }
    if (start > 0 && i - start > keep) cuts.push([start + half, i - (keep - half)]);
    start = -1;
  }
  if (!cuts.length) return pcm;
  const out = new Float32Array(pcm.length - cuts.reduce((n, [a, b]) => n + b - a, 0));
  let from = 0, at = 0;
  for (const [a, b] of cuts) { out.set(pcm.subarray(from, a), at); at += a - from; from = b; }
  out.set(pcm.subarray(from), at);
  return out;
}
