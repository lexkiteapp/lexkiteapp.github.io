#!/usr/bin/env node
// Xưởng nội dung – bước ÂM trong luồng (P1, docs/plans/beat-duolingo-plan.md): câu đọc to mà lô vừa thêm phải có giọng Kokoro TRƯỚC khi ra PR.
//   node scripts/factory/audio.mjs snapshot <before.json>            → ghi khóa câu còn thiếu giọng TRƯỚC khi gom lô (merge.mjs)
//   node scripts/factory/audio.mjs count <before.json>               → in "new=N" (câu mới của lô chưa có giọng) cho $GITHUB_OUTPUT
//   NODE_PATH=<kokoro-js> node scripts/factory/audio.mjs render <before.json> [--max 400]
//                                                                     → dựng mp3 cho câu mới vào .media-out/audio/l (cùng giọng/khóa như gen-audio.mjs); thiếu bất kỳ câu nào → thoát 1 (lô không ra PR)
//   node scripts/factory/audio.mjs verify <before.json>              → sau khi lập chỉ mục: câu mới nào vẫn thiếu giọng → thoát 1
// Nguồn câu = scripts/sentence-audio/corpus.mjs (một nguồn với audio.yml). Độ to −16 LUFS ±1 LU: workflow chạy scripts/audio/loudness.mjs normalize + gate (chuẩn không nới).
// Câu cũ đang thiếu giọng ở main KHÔNG tính (đó là việc của audio.yml đêm) – chỉ câu do lô này thêm.
import fs from 'node:fs';
import { isMain } from '../lib/is-main.mjs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { collect } from '../sentence-audio/corpus.mjs';
import { readIndex } from '../sentence-audio/lib.mjs';

export const OUT = process.env.AUDIO_OUT || '.media-out/audio/l';
/** khóa câu có trong kho câu hiện tại mà chưa có giọng (chỉ mục ∪ mp3 đã dựng trong OUT) */
export function missingKeys({ jobs = collect().jobs, have = readIndex().have, out = OUT } = {}) {
  return [...jobs.keys()].filter(k => !have.has(k) && !fs.existsSync(`${out}/${k}.mp3`)).sort();
}
/** câu của lô = thiếu bây giờ mà TRƯỚC khi gom chưa thiếu (không có trong snapshot; khóa mới hoàn toàn hoặc khóa cũ đã có giọng) */
export const newlyMissing = (before, now) => { const b = new Set(before); return now.filter(k => !b.has(k)); };

const A = process.argv.slice(2), cmd = A[0], file = A[1], opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
if (isMain(import.meta.url)) {
  if (!['snapshot', 'count', 'render', 'verify'].includes(cmd) || !file) { console.error('dùng: audio.mjs snapshot|count|render|verify <before.json> [--max N]'); process.exit(2); }
  if (cmd === 'snapshot') { fs.mkdirSync(file.replace(/\/[^/]+$/, '') || '.', { recursive: true }); fs.writeFileSync(file, JSON.stringify(missingKeys())); console.log(`factory/audio: ${JSON.parse(fs.readFileSync(file, 'utf8')).length} câu đang thiếu giọng (không tính cho lô)`); process.exit(0); }
  const before = JSON.parse(fs.readFileSync(file, 'utf8')), { jobs } = collect(), fresh = newlyMissing(before, missingKeys({ jobs }));
  if (cmd === 'count') { console.log(`new=${fresh.length}`); process.exit(0); }
  if (cmd === 'verify') {
    const lost = newlyMissing(before, missingKeys({ jobs, have: readIndex().have, out: '/nonexistent' }));
    if (lost.length) { console.error(`✗ factory/audio: ${lost.length} câu mới của lô chưa có giọng Kokoro – lô không ra PR (vd. ${lost.slice(0, 3).map(k => JSON.stringify(jobs.get(k).text)).join(' · ')})`); process.exit(1); }
    console.log('✓ factory/audio: mọi câu mới của lô đã có giọng'); process.exit(0);
  }
  // render
  const max = +opt('max', 400);
  if (fresh.length > max) { console.error(`✗ factory/audio: ${fresh.length} câu mới > ${max} – lô quá lớn cho một đêm, giảm --max của lô`); process.exit(1); }
  if (!fresh.length) { console.log('factory/audio: lô không thêm câu đọc to'); process.exit(0); }
  const require = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH.split(':')[0] + '/' : import.meta.url), { KokoroTTS } = require('kokoro-js');
  let tts = null;
  for (let k = 1; k <= 6 && !tts; k++) { try { tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' }); } catch (e) { console.error(`Tải mô hình lỗi (lần ${k}): ${e && (e.cause && e.cause.code || e.message)}`); await new Promise(r => setTimeout(r, 15000 * k)); } }
  if (!tts) { console.error('✗ factory/audio: không tải được mô hình Kokoro'); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const TMP = (process.env.TMPDIR || '/tmp') + '/factory-tts.wav';
  for (const key of fresh) {
    const { voice, text } = jobs.get(key), a = await tts.generate(text, { voice, speed: 1 });
    await a.save(TMP);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', TMP, '-ac', '1', '-ar', '24000', '-b:a', '64k', `${OUT}/${key}.mp3`]);
  }
  const left = newlyMissing(before, missingKeys({ jobs }));
  if (left.length) { console.error(`✗ factory/audio: còn ${left.length} câu chưa dựng`); process.exit(1); }
  console.log(`✓ factory/audio: dựng ${fresh.length} câu Kokoro cho lô`);
}
