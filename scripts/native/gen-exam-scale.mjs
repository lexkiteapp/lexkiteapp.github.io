/* Native P10 – thang điểm TOEIC / TOEFL: vectors sinh từ CODE THẬT web/js/toeic.js (scaled) và web/js/toefl.js (BAND, bandEst, B120, halfUp) – các hằng/hàm một dòng
 * được CẮT NGUYÊN VĂN khỏi nguồn (web-ref.pick) rồi chạy trong node:vm; quy tắc ghi kết quả (toeicBest/toeicTests, toeflBest, toeflMock) lấy đúng biểu thức của hàm finish/resultView
 * và generator ném lỗi nếu nguồn đổi. SwiftUI/Compose đọc native/shared/gen/vectors/exam-scale.json: bản port (LKStore.ExamScale / :core ExamScale) phải ra ĐÚNG out
 * → điểm thi thử TOEIC/TOEFL trên app khớp web và đồng bộ được qua tài liệu `game`. Điểm là ƯỚC TÍNH nội bộ, không phải bảng quy đổi của ETS.
 * Chạy: node scripts/native/gen-exam-scale.mjs (ghi) · --check (so byte; scripts/test/native-exam-scale.mjs gọi). docs/plans/NATIVE-PARITY.md lát P10-V3. */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { pick } from './web-ref.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/exam-scale.json';
const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), plain = x => JSON.parse(JSON.stringify(x));
const need = (s, lit, f) => { if (!s.includes(lit)) throw new Error(`gen-exam-scale: ${f} đã đổi "${lit}" – cập nhật quy tắc trong generator + _doc`); };
function load() {
  const TC = src('web/js/toeic.js'), TF = src('web/js/toefl.js'), sb = {}; vm.createContext(sb);
  vm.runInContext([pick(TC, /const scaled = pct =>/), pick(TF, /const BAND = \[\[/), pick(TF, /const bandEst = pct =>/), pick(TF, /const B120 = \{/), pick(TF, /const halfUp = x =>/)].join('\n') + '\nthis.X = { scaled, BAND, bandEst, B120, halfUp };', sb);
  // quy tắc ghi kết quả – phải còn nguyên trong nguồn
  need(TC, 'const ls = scaled(lr / Math.max(1, lt)), rs = scaled(rr / Math.max(1, rt)), total = ls + rs;', 'toeic.js');
  need(TC, 'gs.toeicBest = { total: Math.max(total, (gs.toeicBest || {}).total || 0), at: Date.now() }; gs.toeicTests = [...(gs.toeicTests || []), { n, ls, rs, total, at: Date.now() }].slice(-20);', 'toeic.js');
  need(TC, 'if (total >= 700)', 'toeic.js');
  need(TF, 'b[task] = Math.max(b[task] || 0, Math.round(pct * 100));', 'toefl.js');
  need(TF, 'const total = halfUp(SECTIONS.reduce((a, x) => a + bands[x.key], 0) / SECTIONS.length);', 'toefl.js');
  need(TF, 'pcts[sec.key] = ps.reduce((a, b) => a + b, 0) / ps.length; bands[sec.key] = bandEst(pcts[sec.key]);', 'toefl.js');
  need(TF, 'gs.toeflMock = [...(gs.toeflMock || []), rec].slice(-30);', 'toefl.js');
  need(TF, "const rec = { set: n, at: Date.now(), date: new Date().toISOString().slice(0, 10), bands, total, scale: B120[total] };", 'toefl.js');
  return sb.X;
}
export function examScaleVectors() {
  const X = load(), NOW = Date.UTC(2026, 11, 1, 9, 0);
  // 1) TOEIC: % đúng → 5…495 mỗi phần (bội 5); tổng = nghe + đọc
  const raw = []; for (let r = 0; r <= 100; r++) raw.push({ right: r, total: 100, out: X.scaled(r / 100) });
  const odd = [[0, 0], [0, 6], [1, 6], [3, 6], [6, 6], [7, 45], [44, 45], [45, 45], [29, 54], [99, 200], [199, 200]].map(([right, total]) => ({ right, total, out: X.scaled(right / Math.max(1, total)) }));
  const finish = (game, n, [lr, lt], [rr, rt], at) => { const ls = X.scaled(lr / Math.max(1, lt)), rs = X.scaled(rr / Math.max(1, rt)), total = ls + rs, gs = plain(game);
    gs.toeicBest = { total: Math.max(total, (gs.toeicBest || {}).total || 0), at }; gs.toeicTests = [...(gs.toeicTests || []), { n, ls, rs, total, at }].slice(-20); return { ls, rs, total, celebrate: total >= 700, game: gs }; };
  const many = Array.from({ length: 20 }, (_, i) => ({ n: 1 + (i % 3), ls: 200 + i * 5, rs: 205 + i * 5, total: 405 + i * 10, at: NOW - (20 - i) * 864e5 }));
  const toeicFinish = [['first test', {}, 1, [30, 45], [38, 54]], ['all wrong', {}, 1, [0, 45], [0, 54]], ['perfect', { toeicBest: { total: 600, at: 1 } }, 2, [45, 45], [54, 54]], ['empty sections', {}, 3, [0, 0], [0, 0]], ['lower than best keeps best (at refreshed)', { toeicBest: { total: 900, at: 1 }, toeicTests: [{ n: 1, ls: 450, rs: 450, total: 900, at: 1 }] }, 2, [20, 45], [20, 54]],
    ['exactly 700 celebrates', {}, 1, [73, 100], [73, 100]], ['21st test drops the oldest', { toeicBest: { total: 595, at: 1 }, toeicTests: many }, 2, [40, 45], [40, 54]], ['other game keys untouched', { xp: 120, freezes: 1, toeicTests: [] }, 1, [10, 45], [10, 54]]]
    .map(([name, game, n, L, R]) => ({ name, game, n, L, R, at: NOW, out: finish(game, n, L, R, NOW) }));
  // 2) TOEFL iBT 2026: % đúng → band 1…6 (bước 0,5); band tổng = trung bình 4 phần làm tròn nửa; kèm thang 0…120
  const band = []; for (let p = 0; p <= 100; p++) band.push({ pct: p / 100, out: X.bandEst(p / 100) });
  for (const pct of [0.0799, 0.08, 0.9499, 0.95, 1, 1.2, -0.1]) band.push({ pct, out: X.bandEst(pct) });
  const halfUp = [1, 1.24, 1.25, 1.49, 1.5, 2.74, 2.75, 3.125, 3.375, 4.625, 5.75, 5.875, 6].map(x => ({ x, out: X.halfUp(x) }));
  const KEYS = ['reading', 'listening', 'writing', 'speaking'];
  const mock = (game, set, tasks, at) => { const pcts = {}, bands = {}; for (const k of KEYS) { const ps = tasks[k]; pcts[k] = ps.reduce((a, b) => a + b, 0) / ps.length; bands[k] = X.bandEst(pcts[k]); }
    const total = X.halfUp(KEYS.reduce((a, k) => a + bands[k], 0) / KEYS.length), rec = { set, at, date: new Date(at).toISOString().slice(0, 10), bands, total, scale: X.B120[total] }, gs = plain(game);
    gs.toeflMock = [...(gs.toeflMock || []), rec].slice(-30); return { pcts, bands, total, scale: rec.scale, weak: [...KEYS].sort((a, b) => pcts[a] - pcts[b])[0], rec, count: gs.toeflMock.length, first: gs.toeflMock[0].at }; };
  const old = Array.from({ length: 30 }, (_, i) => ({ set: 1, at: NOW - (30 - i) * 864e5, date: '2026-11-01', bands: {}, total: 3, scale: 50 }));
  const toeflMock = [['balanced', {}, 1, { reading: [0.7, 0.8, 0.75], listening: [0.6, 0.7, 0.65, 0.7], writing: [0.5, 0.6, 0.7], speaking: [0.55, 0.65] }], ['all zero', {}, 1, { reading: [0, 0, 0], listening: [0, 0, 0, 0], writing: [0, 0, 0], speaking: [0, 0] }],
    ['all perfect', {}, 2, { reading: [1, 1, 1], listening: [1, 1, 1, 1], writing: [1, 1, 1], speaking: [1, 1] }], ['one weak section', {}, 1, { reading: [0.9, 0.95, 1], listening: [0.9, 0.85, 0.9, 0.95], writing: [0.2, 0.3, 0.1], speaking: [0.8, 0.9] }],
    ['tie on weakest → first in order', {}, 1, { reading: [0.5], listening: [0.5], writing: [0.5], speaking: [0.5] }], ['mean 5.875 → 6', {}, 1, { reading: [0.96], listening: [0.96], writing: [0.96], speaking: [0.9] }], ['mean 5.75 → 6 (half band rounds up)', {}, 1, { reading: [0.96], listening: [0.96], writing: [0.96], speaking: [0.8] }], ['mean 5.625 → 5.5', {}, 1, { reading: [0.96], listening: [0.96], writing: [0.9], speaking: [0.8] }], ['mean 3.25 → 3.5', {}, 1, { reading: [0.5], listening: [0.5], writing: [0.4], speaking: [0.4] }],
    ['31st run drops the oldest', { toeflMock: old }, 3, { reading: [0.6], listening: [0.6], writing: [0.6], speaking: [0.6] }]]
    .map(([name, game, set, tasks]) => ({ name, game: game.toeflMock ? { toeflMockCount: game.toeflMock.length, firstAt: game.toeflMock[0].at } : game, set, tasks, at: NOW, out: mock(game, set, tasks, NOW) }));
  const best = [[undefined, 0.5], [0, 0.666], [67, 0.5], [50, 0.505], [50, 0.504], [99, 1], [100, 0.2], [undefined, 0], [10, 0.105]].map(([prev, pct]) => ({ prev: prev ?? null, pct, out: Math.max(prev || 0, Math.round(pct * 100)) }));
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-exam-scale.mjs – one-line functions/tables cut VERBATIM from web/js/toeic.js (scaled) and web/js/toefl.js (BAND, bandEst, B120, halfUp) and run in node:vm; the record rules are the exact expressions of finish()/resultView() (the generator fails when the source changes). Estimates only – not ETS conversion tables. toeic.scaled: pct → max(5, min(495, round((5 + 490·pct^1.08) / 5)·5)); raw = 0…100 of 100, odd = other right/total pairs (pct = right / max(1, total)). toeic.finish(game, n, L [right, total], R [right, total], at): ls, rs, total = ls + rs; game.toeicBest = {total: max(total, old best), at} (at refreshed even when the best does not improve); game.toeicTests appended {n, ls, rs, total, at}, last 20 kept; celebrate when total ≥ 700. toefl.BAND: [min pct, band] first match from the top; bandEst(pct) (pct outside 0…1: ≥ .95 → 6, below 0 → 1). halfUp(x) = round(x·2)/2. toefl.mock(game, set, tasks {section: [task pct…]}, at): section pct = mean of its task pcts, band = bandEst; total = halfUp(mean of the 4 section bands); scale = B120[total]; weak = lowest pct (first on ties in the order reading, listening, writing, speaking); rec = {set, at, date, bands, total, scale} appended to game.toeflMock, last 30 kept (count/first describe the stored list). NOTE rec.date is the UTC date (toISOString) – unlike every other day key of the app, which is local. toefl.best: game.toeflBest[task] = max(old || 0, round(pct·100)).',
    now: NOW, toeic: { min: 5, max: 495, step: 5, celebrate: 700, keep: 20, raw, odd, finish: toeicFinish }, toefl: { BAND: plain(X.BAND), B120: plain(X.B120), keep: 30, sections: KEYS, band, halfUp, mock: toeflMock, best } }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = examScaleVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ exam-scale.json mới' : '✗ exam-scale.json cũ – chạy node scripts/native/gen-exam-scale.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
