// 🎧 QC tự động cho tệp "Nghe bài viết": trượt → KHÔNG tải lên, không ghi mốc (bài giữ nút "Sắp có" / bản cũ). Hàm thuần để test được.
import { spawnSync } from 'node:child_process';

export const LUFS = [-18, -14], MAX_TP = 2, MAX_SILENCE = 4, DUR_TOL = 1; // đo bài en đã phát hành: −16,2/−16,1 LUFS, đỉnh thật ≤ +1,1 dBTP

/** Đo tệp đã mã hoá: độ to tích hợp, đỉnh thật, đoạn lặng dài nhất (< −45 dB). */
export function measure(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true:framelog=verbose,silencedetect=noise=-45dB:d=1', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`QC: ffmpeg đo lỗi (${r.status})`);
  return parseMeasure(r.stderr);
}
export function parseMeasure(log) {
  const last = re => { const m = [...log.matchAll(re)].pop(); return m ? +m[1] : NaN; };
  return { lufs: last(/^\s*I:\s*(-?[\d.]+) LUFS/gm), tp: last(/^\s*Peak:\s*(-?[\d.]+) dBFS/gm), silence: Math.max(0, ...[...log.matchAll(/silence_duration: ([\d.]+)/g)].map(m => +m[1])) };
}
/** Trần loudnorm thử lần lượt: AAC 32k có thể đội đỉnh thật sau mã hoá (6/12: 3,1 dBTP) → mã hoá lại với trần thấp hơn. Ngưỡng MAX_TP giữ nguyên; vẫn vượt thì problems() báo lỗi. */
export const TP_STEPS = [-1.5, -3.5, -6];
/** encode(trần) ghi tệp, measureFn() đo tệp vừa ghi → số đo của lượt cuối. */
export function encodeWithinPeak(encode, measureFn) {
  let m;
  for (const tp of TP_STEPS) { encode(tp); m = measureFn(); if (m.tp <= MAX_TP) break; }
  return m;
}
/** Danh sách lỗi (rỗng = đạt). meta = [[khóa, [[a,b,t0,t1]…]]…] mốc 1/100 s; expect = số giây PCM đã ghép; sentences = số câu. */
export function problems({ lufs, tp, silence, dur, expect, meta, sentences }) {
  const out = [];
  if (!(Math.abs(dur - expect) <= DUR_TOL)) out.push(`thời lượng ${dur} s lệch bản ghép ${expect.toFixed(1)} s`);
  if (!(lufs >= LUFS[0] && lufs <= LUFS[1])) out.push(`độ to ${lufs} LUFS ngoài ${LUFS.join('…')}`);
  if (!(tp <= MAX_TP)) out.push(`đỉnh thật ${tp} dBTP > ${MAX_TP}`);
  if (silence > MAX_SILENCE) out.push(`lặng ${silence} s > ${MAX_SILENCE} s`);
  const marks = meta.flatMap(b => b[1]);
  if (marks.length !== sentences) out.push(`mốc ${marks.length} ≠ số câu ${sentences}`);
  let prev = 0;
  for (const [a, b, t0, t1] of marks) {
    if (!(b > a && t1 > t0 && t0 >= prev && t1 <= dur * 100 + 50)) { out.push(`mốc câu sai [${a},${b},${t0},${t1}]`); break; }
    prev = t1;
  }
  return out;
}
