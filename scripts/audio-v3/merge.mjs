// Gộp kết quả cổng audio-v3 của các shard → chỉ mục -s3 (s3-index*.js) + sổ trượt web/audio/l/v3-fail.tsv. Chạy SAU khi push.mjs đẩy xong mp3 -s3
// (đẩy lỗi → workflow dừng, app không trỏ tới tệp chưa có). Chỉ khóa có mp3 thật trong --src mới vào chỉ mục.
//   node scripts/audio-v3/merge.mjs --src .media-out/audio/l <res1.json> [res2.json …]
import fs from 'node:fs'; import { readS3, writeS3, FAIL } from './s3.mjs'; import { readLong, writeLong } from './long.mjs';
const A = process.argv.slice(2), si = A.indexOf('--src'), SRC = si >= 0 ? A[si + 1] : '.media-out/audio/l', files = A.filter((f, i) => f.endsWith('.json') && i !== si + 1);
const res = Object.assign({}, ...files.filter(f => fs.existsSync(f)).map(f => JSON.parse(fs.readFileSync(f, 'utf8'))));
const done = readS3(), fails = new Map((fs.existsSync(FAIL) ? fs.readFileSync(FAIL, 'utf8') : '').split('\n').slice(1).filter(Boolean).map(l => [l.split('\t')[0], l]));
// Cổng THEO LÔ-TẦNG (chủ 14/12): mỗi tầng trong lượt này phải có TB WER ≤ LX_WER_AVG (0,03) và TB UTMOS ≥ LX_MOS_AVG (4,0) mới vào chỉ mục (app mới đổi giọng); trượt → giữ bản cũ, ghi sổ để thử lại.
const WER_AVG = +(process.env.LX_WER_AVG || 0.03), MOS_AVG = +(process.env.LX_MOS_AVG || 4.0), agg = {};   // tầng 'M' = bản thu Muse (hồ sơ người, đã qua cổng từng clip ở scripts/muse/ingest.py) → không tính vào cổng TB-lô của TTS
for (const v of Object.values(res)) { const m = /^ok\|([\d.]+)\|([\d.]+)\|(\d|M|C|L)$/.exec(String(v)); if (m && m[3] !== 'M' && m[3] !== 'C' && m[3] !== 'L') { const a = agg[m[3]] ||= { n: 0, mos: 0, wer: 0 }; a.n++; a.mos += +m[1]; a.wer += +m[2]; } }
const hold = new Set(Object.entries(agg).filter(([, a]) => a.wer / a.n > WER_AVG || a.mos / a.n < MOS_AVG).map(([t]) => t));
const long = readLong(); let ok = 0, bad = 0, held = 0; const CITY = 'infra/city-keys.txt', city = new Set(fs.existsSync(CITY) ? fs.readFileSync(CITY, 'utf8').split('\n').filter(Boolean) : []);   // tầng C (giọng City): sổ khóa để hoàn tác riêng
for (const [k, v] of Object.entries(res)) {
  const m = /^ok\|[\d.]+\|[\d.]+\|(\d|M|C|L)$/.exec(String(v)), g = /^ok\|[\d.]+\|[\d.]+\|G$/.test(String(v));   // g = lớp 'long' (tầng G): sổ riêng, không đụng tầng C/L
  if (m && hold.has(m[1])) { fails.set(k, `${k}\tlô tầng ${m[1]} trượt trung bình (WER ${(agg[m[1]].wer / agg[m[1]].n).toFixed(3)}, MOS ${(agg[m[1]].mos / agg[m[1]].n).toFixed(2)})`); held++; }
  else if ((v === 'ok' || m || g) && fs.existsSync(`${SRC}/${k}-s3.mp3`)) { (g ? long : done).add(k); fails.delete(k); ok++; if (m && m[1] === 'C') city.add(k); }
  else if (String(v).startsWith('fail:')) { fails.set(k, `${k}\t${v.slice(5).replace(/[\t\n]+/g, ' ').slice(0, 120)}`); bad++; }
}
writeS3(done); if (Object.values(res).some(v => /\|G$/.test(String(v)))) writeLong(long); if (city.size) fs.writeFileSync(CITY, [...city].sort().join('\n') + '\n'); fs.writeFileSync(FAIL, 'khóa\tlý do trượt cổng audio-v3\n' + [...fails.keys()].sort().map(k => fails.get(k)).join('\n') + (fails.size ? '\n' : ''));
console.log('tầng:', JSON.stringify(Object.fromEntries(Object.entries(agg).map(([t, a]) => [t, { n: a.n, mos: +(a.mos / a.n).toFixed(2), wer: +(a.wer / a.n).toFixed(3) }]))));
const md = `## audio-v3 (-s3): +${ok} đạt · +${bad} trượt · ${held} giữ lại do lô tầng trượt TB (giữ bản cũ) · tổng -s3 ${done.size}`; console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
