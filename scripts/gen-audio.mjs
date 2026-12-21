// Tạo file âm thanh chất lượng cao cho bài nghe IELTS/TOEIC bằng Kokoro-82M (Apache-2.0), chạy trên máy, miễn phí.
// Dùng: NODE_PATH=<thư mục có kokoro-js> NODE_USE_ENV_PROXY=1 node scripts/gen-audio.mjs [--limit N] [--shard i/N] [--index-only] [--tl es|fr]
//   --shard i/N: chỉ câu thứ i, i+N… (khóa sắp xếp cố định) – audio.yml chạy ma trận song song · --index-only: chỉ gộp mp3 đã có trong AUDIO_OUT vào chỉ mục
// Kết quả: .media-out/audio/l/<khóa>.mp3 (mono 64 kbps từ 31/10 – câu cũ 40 kbps; câu mới qua cổng ASR sentence-audio-asr.yml, AUDIO_OUT đổi được) → scripts/media/push.mjs đẩy lên kho media (infra/media-repos.json, KHÔNG vào repo chính)
//   + web/cpack/audio/audio-index.js (khóa đã có = chỉ mục cũ ∪ file mới). Bỏ qua khóa đã có trong chỉ mục → chạy lại an toàn.
import fs from 'node:fs'; import { spoken, squeeze, generateLong } from './sentence-audio/speech.mjs'; import { collect } from './sentence-audio/corpus.mjs'; import { collectTl, TL_AUDIO } from './sentence-audio/corpus-tl.mjs'; import { renderTl } from './sentence-audio/render-tl.mjs'; import { sortedJobs, partitionJobs } from './sentence-audio/partition.mjs'; import { readIndex, writeIndex as writeIndex2 } from './sentence-audio/lib.mjs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const require = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH.split(':')[0] + '/' : import.meta.url);
const OUT = process.env.AUDIO_OUT || '.media-out/audio/l', TMP = (process.env.TMPDIR || '/tmp') + '/vb-tts.wav';
const A = process.argv, opt = (k, d) => { const i = A.indexOf('--' + k); return i > 0 ? A[i + 1] : d; };
const limit = A.includes('--index-only') ? 0 : +opt('limit', Infinity), [si, sn] = opt('shard', '0/1').split('/').map(Number); // --limit 0 = chỉ đếm, không tạo
fs.mkdirSync(OUT, { recursive: true });
const { have: HAVE, s2: HAVE_S2 } = readIndex();
const has = k => HAVE.has(k) || fs.existsSync(`${OUT}/${k}.mp3`);
const TL = opt('tl', ''); // --tl es|fr: chỉ câu của ngôn ngữ đích (công cụ theo scripts/word-audio/tl-voices.json: es Kokoro + espeak es-419, fr Piper siwis – render-tl.mjs) – lượt tiếng Anh không đổi
if (TL && !TL_AUDIO.includes(TL)) { console.error(`✗ --tl ${TL}: chưa có corpus âm thanh (có: ${TL_AUDIO.join(', ')})`); process.exit(1); }
const { jobs: ALL, parts } = TL ? collectTl(TL) : collect(), jobs = partitionJobs(sortedJobs(ALL, has), si, sn);
const writeIndex = () => { const keys = new Set([...HAVE, ...fs.readdirSync(OUT).filter(f => f.endsWith('.mp3') && !f.includes('-')).map(f => f.slice(0, -4))]); writeIndex2(keys, HAVE_S2); return keys.size; };
console.log(`${parts.length} phần nghe · cần tạo ${jobs.size} câu${sn > 1 ? ` (shard ${si}/${sn})` : ''}`);
if (jobs.size && limit > 0 && TL) await renderTl(TL, jobs, { OUT, TMP, limit, writeIndex, require });
else if (jobs.size && limit > 0) {
  // phonemizer (emscripten) nuốt lỗi và in cả mã nguồn 1 dòng khổng lồ → tự in lỗi ngắn gọn trước
  for (const ev of ['uncaughtException', 'unhandledRejection']) process.prependListener(ev, e => console.error(`✗ ${ev}: ${e && (e.cause ? (e.cause.code || e.cause.message) + ' · ' : '') + (e && e.message)}`));
  const { KokoroTTS } = require('kokoro-js');
  // Tải mô hình (~90 MB từ Hugging Face) – thử lại khi mạng/máy chủ lỗi tạm thời (máy chủ CI hay bị từ chối lần đầu)
  let tts = null;
  for (let k = 1; k <= 6 && !tts; k++) { try { tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' }); } catch (e) { console.error(`Tải mô hình lỗi (lần ${k}): ${e && (e.cause && e.cause.code || e.message)}`); await new Promise(r => setTimeout(r, 15000 * k)); } }
  if (!tts) { console.error('Không tải được mô hình Kokoro – bỏ qua lượt này'); process.exit(1); }
  let n = 0; const t0 = Date.now(), DEADLINE = t0 + (process.env.AUDIO_MIN ? +process.env.AUDIO_MIN : 1e6) * 60000;
  for (const [key, { voice, text }] of jobs) {
    if (n >= limit || Date.now() > DEADLINE) break; // AUDIO_MIN: dừng đúng hạn để CI kịp lưu (quá giờ job bị hủy → mất hết)
    // Một câu hỏng KHÔNG được giết cả shard (12/12: câu 508 ký tự → ffmpeg ENOMEM ×2 → cả shard đỏ, cổng độ phủ đỏ): thử lại theo từng cụm câu rồi ghép; vẫn hỏng → bỏ qua câu đó (thiếu ≤ GRACE của cổng độ phủ)
    const one = async (t, f) => { const a = await generateLong(tts, spoken(t), { voice, speed: 1 }); a.audio = squeeze(a.audio, a.sampling_rate); await a.save(f); };
    const enc = (f, o) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-ac', '1', '-ar', '24000', '-b:a', '64k', o]);
    try { await one(text, TMP); enc(TMP, `${OUT}/${key}.mp3`); } catch (e) {
      try {
        const cs = (text.match(/[^.!?]+[.!?]*\s*/g) || [text]).map(x => x.trim()).filter(Boolean), fs_ = [];
        for (const [i, c] of cs.entries()) { const f = `${TMP}.${i}.wav`; await one(c, f); fs_.push(f); }
        execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...fs_.flatMap(f => ['-i', f]), '-filter_complex', `concat=n=${fs_.length}:v=0:a=1`, '-ac', '1', '-ar', '24000', '-b:a', '64k', `${OUT}/${key}.mp3`]);
        fs_.forEach(f => fs.rmSync(f, { force: true }));
      } catch (e2) { fs.rmSync(`${OUT}/${key}.mp3`, { force: true }); console.error(`✗ bỏ qua ${key} (${text.length} ký tự): ${String(e2 && e2.message).slice(0, 120)}`); }
    }
    if (++n % 25 === 0) { writeIndex(); console.log(`${n}/${jobs.size} · ${Math.round((Date.now() - t0) / 1000)}s`); }
  }
}
console.log(`✓ audio-index: ${writeIndex()} câu có giọng Kokoro`);
