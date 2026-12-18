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

// Câu rất dài (bài nghe độc thoại 90–150 chữ): Kokoro đọc một mạch bị nuốt/méo đầu câu, lặng giữa câu >0,4 s, hụt hơi → trượt cổng ASR/cấu trúc ở MỌI phương án tốc độ.
// Tách theo câu thành cụm ≤ LONG_CHUNK chữ, đọc từng cụm rồi nối bằng GAP_S lặng (≤ cổng 0,4 s). Câu ≤ LONG_WORDS chữ giữ nguyên đường cũ (không đổi file đã có).
export const LONG_WORDS = 45, LONG_CHUNK = 35, GAP_S = 0.25;
export function chunkText(t) {
  const s = (String(t).match(/[^.!?]+[.!?]*\s*/g) || [String(t)]).map(x => x.trim()).filter(Boolean), out = []; let cur = [], n = 0;
  for (const x of s) { const w = x.split(/\s+/).length; if (cur.length && n + w > LONG_CHUNK) { out.push(cur.join(' ')); cur = []; n = 0; } cur.push(x); n += w; }
  if (cur.length) out.push(cur.join(' ')); return out;
}
/** tts.generate cho câu bất kỳ độ dài → đối tượng như tts.generate (có .audio Float32, .sampling_rate, .save) nhưng câu dài được đọc theo cụm. */
export async function generateLong(tts, text, opt) {
  if (String(text).split(/\s+/).length <= LONG_WORDS) return tts.generate(text, opt);
  const parts = []; let first = null;
  for (const c of chunkText(text)) { const a = await tts.generate(c, opt); first ||= a; parts.push(a.audio); }
  const sr = first.sampling_rate, gap = Math.round(GAP_S * sr), out = new Float32Array(parts.reduce((n, p) => n + p.length, 0) + gap * (parts.length - 1)); let at = 0;
  for (const [i, p] of parts.entries()) { if (i) at += gap; out.set(p, at); at += p.length; }
  first.audio = out; return first;
}
