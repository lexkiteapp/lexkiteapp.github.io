// Danh sách câu cần render lại -s3, theo ƯU TIÊN lượt nghe (LX-1016): câu ví dụ từ điển → bài luyện/truyện giáo viên → cuộc gọi/nhập vai → còn lại.
//   node scripts/audio-v3/todo.mjs --count | --shard i/N --limit L [--tier T] --out .v3/todo.json
// Chỉ câu ĐÃ có file cũ (have) và chưa có -s3; trong cùng tầng sắp theo khóa (shard chia theo vị trí → rời nhau, chạy lại lấy đúng phần còn thiếu).
import fs from 'node:fs'; import { collect } from '../sentence-audio/corpus.mjs'; import { readIndex } from '../sentence-audio/lib.mjs'; import { readS3, FAIL } from './s3.mjs';
export const TIERS = [
  ['examples-uk', 'examples-us'],                                                     // 0: câu ví dụ trong từ điển/thẻ từ (nghe nhiều nhất)
  ['lesson-teacher', 'lesson-stories', 'pron', 'say-native', 'ui-lines', 'irregular', 'gold-examples'],   // 1: bài luyện + giáo viên + phát âm
  ['calls', 'roleplay', 'speak-situations', 'confidence', 'speaking-questions', 'speaking-samples'],       // 2: hội thoại / nhập vai / nói
  [],                                                                                 // 3: phần còn lại (nghe đề, đọc, ngữ pháp…)
];
const A = process.argv, opt = (k, d) => { const i = A.indexOf('--' + k); return i > 0 ? A[i + 1] : d; };
const { jobs, groups } = collect(), { have } = readIndex(), done = readS3(), tier = new Map(), retry = A.includes('--retry-fail');
const failed = new Set(fs.existsSync(FAIL) ? fs.readFileSync(FAIL, 'utf8').split('\n').slice(1).filter(Boolean).map(l => l.split('\t')[0]) : []);
TIERS.forEach((gs, t) => gs.forEach(g => { for (const k of groups.get(g) || []) if (!tier.has(k)) tier.set(k, t); }));
const todo = [...jobs].filter(([k]) => have.has(k) && !done.has(k) && (retry || !failed.has(k))).map(([k, j]) => [k, j, tier.get(k) ?? TIERS.length - 1])
  .sort((a, b) => a[2] - b[2] || (a[0] < b[0] ? -1 : 1)), only = opt('tier', '');
const sel = only === '' ? todo : todo.filter(x => x[2] === +only);
console.log(`${jobs.size} câu · đã -s3 ${done.size} · cần ${todo.length} (tầng ${TIERS.map((_, t) => todo.filter(x => x[2] === t).length).join('/')})`);
if (A.includes('--count')) { console.log(`left=${sel.length}`); process.exit(0); }
const [si, sn] = opt('shard', '0/1').split('/').map(Number), limit = +opt('limit', 1000), out = opt('out', '.v3/todo.json');
const mine = sel.filter((_, i) => i % sn === si).slice(0, limit).map(([key, j, t]) => ({ key, voice: j.voice, text: j.text, tier: t }));
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(out, JSON.stringify(mine));
console.log(`shard ${si}/${sn}: ${mine.length} câu → ${out}`);
