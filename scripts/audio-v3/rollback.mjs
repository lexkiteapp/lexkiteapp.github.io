// Hoàn tác MỘT tầng -s3 (rollout-100: kill switch theo tầng): gỡ khóa của tầng khỏi chỉ mục s3-index*.js → app phát lại giọng cũ ngay lần phát hành sau; mp3 -s3 vẫn nằm ở kho media (không xoá).
//   node scripts/audio-v3/rollback.mjs --tier 1|C (C = giọng City)   (sổ trượt ghi lý do để todo.mjs không tự render lại: dùng --retry-fail khi muốn làm lại)
import fs from 'node:fs'; import { collect } from '../sentence-audio/corpus.mjs'; import { readS3, writeS3, FAIL, TIERS } from './s3.mjs';
const A = process.argv, tv = A[A.indexOf('--tier') + 1], t = tv === 'C' ? 'C' : +tv; if (t !== 'C' && !(t >= 0 && t < TIERS.length)) { console.error('cần --tier 0..' + (TIERS.length - 1) + ' hoặc C'); process.exit(1); }
const { groups } = collect(), tier = new Map(), done = readS3();
TIERS.forEach((gs, n) => gs.forEach(g => { for (const k of groups.get(g) || []) if (!tier.has(k)) tier.set(k, n); }));   // cùng cách gán tầng như todo.mjs
const cityKeys = t === 'C' && fs.existsSync('infra/city-keys.txt') ? new Set(fs.readFileSync('infra/city-keys.txt', 'utf8').split('\n').filter(Boolean)) : null;   // tầng C = giọng City (merge.mjs ghi sổ khóa)
const gone = [...done].filter(k => cityKeys ? cityKeys.has(k) : (tier.get(k) ?? TIERS.length - 1) === t);
for (const k of gone) done.delete(k);
writeS3(done); const old = fs.existsSync(FAIL) ? fs.readFileSync(FAIL, 'utf8').trimEnd() : 'khóa\tlý do trượt cổng audio-v3';
fs.writeFileSync(FAIL, old + '\n' + gone.map(k => `${k}\thoàn tác tầng ${t}`).join('\n') + (gone.length ? '\n' : ''));
console.log(`rollback tầng ${t}: gỡ ${gone.length} khóa khỏi chỉ mục -s3 · còn ${done.size}`);
