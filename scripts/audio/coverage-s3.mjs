// Độ phủ giọng NÂNG CẤP (-s3) THỰC TẾ theo nhóm nội dung app đọc to (khác coverage.mjs = độ phủ file Kokoro cũ): % khóa câu đã có -s3, % chỉ có Kokoro cũ, và từ đơn (audio/w s3.tsv).
// Khóa chưa có -s3 → app phát file Kokoro cũ; chưa có cả file cũ → giọng máy. Tầng (audio-v3 TIERS) cho biết nhóm nào CI render trước; còn lại chờ cron AUDIO_V3_AUTO=1 hoặc dispatch.
//   node scripts/audio/coverage-s3.mjs   → bảng (ghi GITHUB_STEP_SUMMARY nếu có)
import fs from 'node:fs';
import { collect } from '../sentence-audio/corpus.mjs'; import { readIndex } from '../sentence-audio/lib.mjs'; import { readS3, TIERS } from '../audio-v3/s3.mjs';
const { groups } = collect(), { have } = readIndex(), s3 = readS3(), tier = g => { const t = TIERS.findIndex(x => x.includes(g)); return t < 0 ? TIERS.length - 1 : t; };
const rows = [...groups].map(([g, ks]) => { const n = ks.size, f = [...ks].filter(k => have.has(k)).length, s = [...ks].filter(k => s3.has(k)).length; return { g, t: tier(g), n, f, s }; }).sort((a, b) => a.t - b.t || b.n - a.n);
const pc = (a, n) => (n ? (100 * a / n).toFixed(1) : '100.0');
const w = fs.existsSync('web/audio/w/s3.tsv') ? fs.readFileSync('web/audio/w/s3.tsv', 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')) : [];
const out = ['| Tầng | Nhóm | Khóa | Có -s3 % | Chỉ Kokoro cũ % | Giọng máy % |', '|---:|---|---:|---:|---:|---:|',
  ...rows.map(r => `| ${r.t} | ${r.g} | ${r.n} | ${pc(r.s, r.n)} | ${pc(r.f - r.s, r.n)} | ${pc(r.n - r.f, r.n)} |`)];
const T = rows.reduce((a, r) => a + r.n, 0), S = rows.reduce((a, r) => a + r.s, 0), F = rows.reduce((a, r) => a + r.f, 0);
out.push(`| | **Tổng câu** | ${T} | ${pc(S, T)} | ${pc(F - S, T)} | ${pc(T - F, T)} |`, '', `Từ đơn (audio/w): ${w.length} từ · UK ok ${w.filter(x => x[1] === 'ok').length} · US ok ${w.filter(x => x[2] === 'ok').length}`);
console.log(out.join('\n')); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join('\n') + '\n');
