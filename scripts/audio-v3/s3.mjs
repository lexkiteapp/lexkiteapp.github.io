// Chỉ mục "-s3" (giọng tự nhiên, LX-1016 – docs/TTS-BENCH.md): LISTEN_AUDIO_S3 = khóa đã render lại bằng audio-v3.yml; app tải <khóa>-s3.mp3 (ui.js).
// Tách khỏi audio-index.js (không đụng readIndex/writeIndex của luồng cũ): 4 tệp theo khoảng giá trị khóa như lib.mjs (mỗi tệp < trần 159 KB gzip).
import fs from 'node:fs'; import { encode, DEC } from '../sentence-audio/keyset.mjs'; import { SHARDS, shardOf } from '../sentence-audio/lib.mjs';
export const FAIL = 'web/audio/l/v3-fail.tsv';   // khóa\tlý do (trượt cổng audio-v3 – giữ bản cũ; todo.mjs --retry-fail thử lại)
export const TIERS = [
  ['examples-uk', 'examples-us', 'misses'],                                                     // 0: câu ví dụ từ điển/thẻ từ + câu người dùng thật hay rơi giọng máy (misses)
  ['lesson-teacher', 'lesson-stories', 'pron', 'say-native', 'ui-lines', 'irregular', 'gold-examples'],   // 1: bài luyện + giáo viên + phát âm
  ['calls', 'roleplay', 'speak-situations', 'confidence', 'speaking-questions', 'speaking-samples'],       // 2: hội thoại / nhập vai / nói
  [],                                                                                 // 3: phần còn lại (nghe đề, đọc, ngữ pháp…)
];
const BASE = 'web/cpack/audio/s3-index';
const files = (b = BASE) => Array.from({ length: SHARDS }, (_, i) => i ? `${b}-${i}.js` : `${b}.js`);
export function readS3(b = BASE) { const g = {}; for (const f of files(b)) if (fs.existsSync(f)) new Function('self', fs.readFileSync(f, 'utf8'))(g); return new Set(g.LISTEN_AUDIO_S3 || []); }
export function writeS3(keys, b = BASE) {
  const part = Array.from({ length: SHARDS }, () => []); for (const k of keys) part[shardOf(k)].push(k);
  files(b).forEach((f, i) => { const e = encode(part[i]);
    fs.writeFileSync(f, `/* Khóa câu đã có bản giọng tự nhiên -s3 (tự sinh bởi scripts/audio-v3/s3.mjs; lô ${i}/${SHARDS}, hợp vào g.LISTEN_AUDIO_S3). Kill switch: lk.cfg.audio_v3 = false. */\n(function (g) { var D = ${DEC}; var S = g.LISTEN_AUDIO_S3 || (g.LISTEN_AUDIO_S3 = new Set()); D(${JSON.stringify(e.s)},${e.k},${e.n}).forEach(function (k) { S.add(k); }); })(typeof self !== 'undefined' ? self : this);\n`); });
  return keys.size;
}
