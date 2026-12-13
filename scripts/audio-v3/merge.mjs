// Gộp kết quả cổng audio-v3 của các shard → chỉ mục -s3 (s3-index*.js) + sổ trượt web/audio/l/v3-fail.tsv. Chạy SAU khi push.mjs đẩy xong mp3 -s3
// (đẩy lỗi → workflow dừng, app không trỏ tới tệp chưa có). Chỉ khóa có mp3 thật trong --src mới vào chỉ mục.
//   node scripts/audio-v3/merge.mjs --src .media-out/audio/l <res1.json> [res2.json …]
import fs from 'node:fs'; import { readS3, writeS3, FAIL } from './s3.mjs';
const A = process.argv.slice(2), si = A.indexOf('--src'), SRC = si >= 0 ? A[si + 1] : '.media-out/audio/l', files = A.filter((f, i) => f.endsWith('.json') && i !== si + 1);
const res = Object.assign({}, ...files.filter(f => fs.existsSync(f)).map(f => JSON.parse(fs.readFileSync(f, 'utf8'))));
const done = readS3(), fails = new Map((fs.existsSync(FAIL) ? fs.readFileSync(FAIL, 'utf8') : '').split('\n').slice(1).filter(Boolean).map(l => [l.split('\t')[0], l]));
let ok = 0, bad = 0;
for (const [k, v] of Object.entries(res)) {
  if (v === 'ok' && fs.existsSync(`${SRC}/${k}-s3.mp3`)) { done.add(k); fails.delete(k); ok++; }
  else if (String(v).startsWith('fail:')) { fails.set(k, `${k}\t${v.slice(5).replace(/[\t\n]+/g, ' ').slice(0, 120)}`); bad++; }
}
writeS3(done); fs.writeFileSync(FAIL, 'khóa\tlý do trượt cổng audio-v3\n' + [...fails.keys()].sort().map(k => fails.get(k)).join('\n') + (fails.size ? '\n' : ''));
const md = `## audio-v3 (-s3): +${ok} đạt · +${bad} trượt (giữ bản cũ) · tổng -s3 ${done.size}`; console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
