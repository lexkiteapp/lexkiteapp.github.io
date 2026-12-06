// Dùng chung cho cổng ASR audio câu (sentence-audio-asr.yml, docs/WORD-AUDIO.md mục "Audio câu"):
//  - web/cpack/audio/audio-index.js: LISTEN_AUDIO (khóa có file) + LISTEN_AUDIO_S2 (khóa đã render lại s2 → app tải <khóa>-s2.mp3, web/js/ui.js audioUrl)
//  - web/audio/l/asr.tsv: "khóa \t ok | s2 | fail" (khóa đã có kết quả CUỐI) · asr-fail.tsv: câu trượt (giữ bản cũ) kèm lý do · asr-stats.json: cộng dồn
import fs from 'node:fs';
export const IDX = 'web/cpack/audio/audio-index.js', LEDGER = 'web/audio/l/asr.tsv', FAIL = 'web/audio/l/asr-fail.tsv', STATS = 'web/audio/l/asr-stats.json';
export const S2 = '-s2'; // hậu tố khóa mới (CDN đệm 1 năm – không ghi đè khóa cũ). Đổi cách tạo lần nữa → hậu tố mới, không dùng lại.
import { encode, DEC } from './keyset.mjs';
// Chỉ mục tách 4 lô theo KHOẢNG GIÁ TRỊ khóa (FNV-1a 32 bit: lô = floor(giá_trị / 2^30)) → thành viên lô ổn định, thêm khóa chỉ đổi lô chứa nó.
// IDX = lô 0 + toàn bộ LISTEN_AUDIO_S2; IDX_SHARDS[i-1] = lô i (chỉ hợp khóa vào LISTEN_AUDIO). Tách để mỗi tệp < trần dữ liệu 159 KB gzip.
export const SHARDS = 4, SHARD_SPAN = 2 ** 30;
export const idxFiles = (f = IDX) => [f, ...Array.from({ length: SHARDS - 1 }, (_, i) => f.replace(/\.js$/, `-${i + 1}.js`))];
export const shardOf = k => Math.min(SHARDS - 1, Math.floor(parseInt(k, 36) / SHARD_SPAN));
// Đọc bằng cách CHẠY các tệp (dạng nén keyset.mjs; vẫn đọc được dạng chuỗi cũ) – không regex
export function readIndex(f = IDX) { const g = {}; for (const x of idxFiles(f)) if (fs.existsSync(x)) new Function('self', fs.readFileSync(x, 'utf8'))(g); return { have: new Set(g.LISTEN_AUDIO || []), s2: new Set(g.LISTEN_AUDIO_S2 || []) }; }
export function writeIndex(have, s2, f = IDX) {
  const j = x => { const e = encode(x); return `D(${JSON.stringify(e.s)},${e.k},${e.n})`; };
  const part = Array.from({ length: SHARDS }, () => []);
  for (const k of have) part[shardOf(k)].push(k);
  const files = idxFiles(f);
  fs.writeFileSync(files[0], `/* Danh sách câu thoại đã có file âm thanh Kokoro (tự sinh bởi scripts/gen-audio.mjs; LISTEN_AUDIO_S2 = đã render lại qua cổng ASR, scripts/sentence-audio/merge.mjs). Dạng nén Rice – scripts/sentence-audio/keyset.mjs. Lô 0/${SHARDS} của LISTEN_AUDIO (khóa < 2^30) + toàn bộ S2; các lô 1..${SHARDS - 1} ở audio-index-N.js (hợp vào cùng Set). */\n(function (g) { var D = ${DEC}; var S = g.LISTEN_AUDIO || (g.LISTEN_AUDIO = new Set()); D(${JSON.stringify(encode(part[0]).s)},${encode(part[0]).k},${encode(part[0]).n}).forEach(function (k) { S.add(k); }); g.LISTEN_AUDIO_S2 = ${j(s2)}; })(typeof self !== 'undefined' ? self : this);\n`);
  for (let i = 1; i < SHARDS; i++) { const e = encode(part[i]); fs.writeFileSync(files[i], `/* Lô ${i}/${SHARDS} của LISTEN_AUDIO (khóa trong [${i}·2^30, ${i + 1}·2^30)), tự sinh bởi scripts/sentence-audio/lib.mjs writeIndex – hợp vào g.LISTEN_AUDIO cùng audio-index.js */\n(function (g) { var D = ${DEC}; var S = g.LISTEN_AUDIO || (g.LISTEN_AUDIO = new Set()); D(${JSON.stringify(e.s)},${e.k},${e.n}).forEach(function (k) { S.add(k); }); })(typeof self !== 'undefined' ? self : this);\n`); }
  return have.size;
}
export const readLedger = (f = LEDGER) => new Map((fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '').split('\n').filter(Boolean).map(l => l.split('\t')));
// ≤ 3 chữ (từ vựng đọc đơn): tạo lại bằng các phương án từ đơn (scripts/word-audio/kokoro.mjs METHODS); dài hơn: câu, đổi tốc độ
export const isShort = t => /^[A-Za-z][A-Za-z' -]*$/.test(t) && t.trim().split(/\s+/).length <= 3;
