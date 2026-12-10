#!/usr/bin/env node
// Cổng cấu trúc + chặn xuất bản cho audio CÂU (D11a, docs/plans/beat-duolingo-plan.md §4): đi cùng cổng ASR (scripts/sentence-asr.py) và chuẩn −16 LUFS (norm.mjs)
// TRƯỚC khi scripts/media/push.mjs đẩy lên kho media. Chỉ chạy trên CI (ffmpeg hàng loạt).
//   check <todo.json> <thư mục> --res R.json --fail F.json [--suffix -s2]  → mỗi câu: không cắt đầu/đuôi, không im lặng > 400 ms giữa câu; trượt → res "pending: …" + thêm vào fail.json
//   scan <thư mục> --res R.json                                              → mọi <khóa>.mp3 trong thư mục: kiểm cấu trúc, trượt → xoá (lượt ngôn ngữ đích/Piper: chưa có ASR đa ngữ)
//   prune <todo.json> <thư mục> --res R.json                                 → câu trong todo chưa "ok"/"s2" → xoá mp3 gốc (không xuất bản); -s2 mồ côi cũng xoá
import fs from 'node:fs'; import path from 'node:path'; import { execFile } from 'node:child_process';
import { isMain } from '../lib/is-main.mjs';
export const GAP_MAX = 0.4, SIL_DB = -45, EDGE_DB = -30, EDGE_S = 0.06; // mép 60 ms (≥ 1 khung mp3 24 kHz = 48 ms: cửa sổ 10 ms có thể không ra số đo) // KHÔNG được nới (scripts/test/audio-clip-gate.mjs giữ)
/** Đọc silencedetect → [{start,end}] (đuôi thiếu silence_end = im lặng tới hết file). */
export function parseSilence(stderr, dur) {
  const out = []; let s = null;
  for (const l of String(stderr).split('\n')) {
    let m = l.match(/silence_start:\s*(-?[\d.]+)/); if (m) { s = Math.max(0, Number(m[1])); continue; }
    m = l.match(/silence_end:\s*(-?[\d.]+)/); if (m && s != null) { out.push({ start: s, end: Number(m[1]) }); s = null; }
  }
  if (s != null && dur != null) out.push({ start: s, end: dur });
  return out;
}
export const parseMean = stderr => { const m = String(stderr).match(/mean_volume:\s*(-?[\d.]+|-inf)\s*dB/); return m ? (m[1] === '-inf' ? -Infinity : Number(m[1])) : null; };
/** Kết luận: '' = đạt, ngược lại lý do. head/tail = mean_volume EDGE_S đầu/cuối (dB); null = không đo được → trượt. */
export function clipVerdict({ dur, silences, head, tail }) {
  if (!dur || dur <= 0.05) return 'rỗng/quá ngắn';
  if (head == null || tail == null) return 'không đo được mép đầu/đuôi'; // fail-closed: không có số đo thì không coi là đạt
  if (head > EDGE_DB) return `cắt đầu (${EDGE_S * 1000} ms đầu ${head.toFixed(0)} dB)`;
  if (tail > EDGE_DB) return `cắt đuôi (${EDGE_S * 1000} ms cuối ${tail.toFixed(0)} dB)`;
  const gap = silences.filter(x => x.start > 0.05 && x.end < dur - 0.05).map(x => Math.round((x.end - x.start) * 1000)).sort((a, b) => b - a)[0];
  if (gap > GAP_MAX * 1000) return `im lặng ${gap} ms giữa câu (> ${GAP_MAX * 1000})`;
  return '';
}
const ff = args => new Promise(res => execFile('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 16 << 20 }, (_e, _o, err) => res(err || '')));
export async function inspect(f) {
  const e = await ff(['-i', f, '-af', `silencedetect=n=${SIL_DB}dB:d=0.1`, '-f', 'null', '-']);
  const d = (e.match(/Duration:\s*(\d+):(\d+):([\d.]+)/) || []).slice(1).map(Number), dur = d.length ? d[0] * 3600 + d[1] * 60 + d[2] : 0;
  const head = parseMean(await ff(['-t', String(EDGE_S), '-i', f, '-af', 'volumedetect', '-f', 'null', '-']));
  const tail = parseMean(await ff(['-sseof', String(-EDGE_S), '-i', f, '-af', 'volumedetect', '-f', 'null', '-']));
  return clipVerdict({ dur, silences: parseSilence(e, dur), head, tail });
}
const rd = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
/** Câu trong todo chưa có kết quả cuối ok/s2 → khoá cần giữ lại khỏi xuất bản. */
export const held = (rows, res) => rows.map(r => r.key).filter(k => res[k] !== 'ok' && res[k] !== 's2');
async function main() {
  const A = process.argv.slice(2), cmd = A[0], opt = (k, d) => { const i = A.indexOf('--' + k); return i > 0 ? A[i + 1] : d; };
  if (!process.env.CI) { console.error('clip-gate: chỉ chạy trên CI (ffmpeg hàng loạt)'); process.exit(2); }
  if (cmd === 'scan') {
    const dir = A[1], bad = []; let n = 0;
    for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(x => /^[0-9a-z]+\.mp3$/.test(x)) : []) { n++; const why = await inspect(path.join(dir, f)); if (why) { bad.push(`${f}: ${why}`); fs.rmSync(path.join(dir, f)); } }
    const m = `## Cổng cấu trúc (mọi lượt): ${n - bad.length}/${n} đạt · ${bad.length} bị giữ lại (không đẩy)` + (bad.length ? '\n' + bad.slice(0, 20).map(x => '- ' + x).join('\n') : '');
    console.log(m); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, m + '\n'); return;
  }
  const [todo, dir] = [A[1], A[2]], rows = rd(todo, []), res = rd(opt('res', '.sa/res.json'), {}), md = [];
  if (cmd === 'check') {
    const suf = opt('suffix', ''), failF = opt('fail', '.sa/fail.json'), fail = rd(failF, []), bad = [];
    for (const r of rows) {
      const f = path.join(dir, r.key + suf + '.mp3'); if (!fs.existsSync(f)) continue;
      const why = await inspect(f); if (!why) continue;
      bad.push(r.key); res[r.key] = `pending: cấu trúc${suf} – ${why}`; if (!fail.some(x => x.key === r.key)) fail.push(r);
      if (suf) fs.rmSync(f); // bản -s2 hỏng cấu trúc: không xuất bản
    }
    fs.writeFileSync(opt('res', '.sa/res.json'), JSON.stringify(res)); fs.writeFileSync(failF, JSON.stringify(fail));
    md.push(`## Cổng cấu trúc${suf}: ${rows.length - bad.length}/${rows.length} đạt · ${bad.length} trượt (cắt đầu/đuôi hoặc im lặng > ${GAP_MAX * 1000} ms)`);
  } else if (cmd === 'prune') {
    const hold = held(rows, res); let n = 0;
    for (const k of hold) for (const s of ['', '-s2']) { const f = path.join(dir, k + s + '.mp3'); if (fs.existsSync(f)) { fs.rmSync(f); n++; } }
    // lý do từng câu bị giữ (chỉ ra log): không cần tải artifact mới biết ASR nghe gì
    for (const r of rows) if (hold.includes(r.key)) console.log(`HELD\t${r.key}\t${r.voice}\t${res[r.key] || 'chưa nghe'}\t${r.text}`);
    md.push(`## Cổng trước xuất bản (D11a): giữ lại ${hold.length}/${rows.length} câu chưa qua ASR/cấu trúc (không đẩy lên CDN, đêm sau tạo lại) · xoá ${n} tệp`);
  } else { console.error('dùng: check|prune <todo.json> <thư mục> --res R.json [--fail F.json] [--suffix -s2]'); process.exit(2); }
  console.log(md.join('\n')); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.join('\n') + '\n');
}
if (isMain(import.meta.url)) main();
