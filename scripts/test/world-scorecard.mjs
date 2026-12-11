// 🌍 Test bảng World (docs/WORLD-SCORECARD.md): hàm chấm thuần, robots.txt, xếp Top 10, sàn CHỈ TĂNG so với main, trục hợp lệ.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { baseFloors, loweredFloors } from './lib/floor-guard.mjs';
import { parseTotal, shellScore, ratioScore, robotsAllows, rank, overall, raiseFloors, checkFloors, AXES, BUDGET, offlineNav } from '../world-scorecard.mjs';

let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
ok(parseTotal('**Tổng: 47.3 / 100**') === 47.3 && parseTotal('không có') === null, 'parseTotal');
ok(shellScore(300, 374, 300) === 100 && shellScore(374, 374, 300) === 0 && shellScore(400, 374, 300) === 0 && Math.round(shellScore(337, 374, 300)) === 50, 'shellScore');
ok(shellScore(276, 277.9, 300) === 100 && shellScore(300, 277.9, 300) === 100 && shellScore(301, 277.9, 300) === 0, 'shellScore khi trần thấp hơn đích');
ok(ratioScore(5, 10) === 50 && ratioScore(5, 3) === 100 && ratioScore(1, 0) === 100 && ratioScore(5, null) === null, 'ratioScore');
ok(robotsAllows('User-agent: *\nDisallow: /admin\n', '/') && !robotsAllows('User-agent: *\nDisallow: /\n', '/'), 'robots: Disallow /admin cho phép /, Disallow / chặn');
ok(robotsAllows('User-agent: Googlebot\nDisallow: /\n\nUser-agent: *\nAllow: /\n', '/'), 'robots: luật của bot khác không áp cho *');
ok(robotsAllows('User-agent: *\nDisallow: /\nAllow: /$\nAllow: /\n', '/'), 'robots: Allow dài bằng thắng Disallow');
const rows = [{ id: 'a', gap: 50, impact: 5, cost: 5, weight: 1, lexkite: 50 }, { id: 'b', gap: 20, impact: 5, cost: 1, weight: 3, lexkite: 80 }, { id: 'c', gap: 0, impact: 5, cost: 1, weight: 1, lexkite: 100 }, { id: 'd', gap: null, impact: 1, cost: 1, weight: 1, lexkite: null }];
const t = rank(rows); ok(t.length === 2 && t[0].id === 'b' && t[0].prio === 100, 'rank: ưu tiên = khoảng cách × tác động ÷ chi phí, bỏ trục đã đạt/chưa đo');
ok(overall(rows, 'lexkite') === 78, 'overall: trung bình có trọng số, bỏ null');
const fl = raiseFloors({ a: 60, b: 10 }, rows); ok(fl.a === 60 && fl.b === 80 && fl.c === 100 && !('d' in fl), 'raiseFloors: chỉ tăng');
ok(checkFloors({ a: 60, d: 5 }, rows).length === 2 && !checkFloors({ a: 50 }, rows).length, 'checkFloors: dưới sàn + mất số đo đều trượt');
// 26/11 (#2328): trục có noise nâng theo TRUNG VỊ 5 mẫu gần nhất, không theo một mẫu may; < 3 mẫu thì chưa nâng; trục tất định nâng ngay; không bao giờ hạ
{ const seen = {}, rw = v => [{ id: 'perf', lexkite: v }, { id: 'a', lexkite: v }]; let f = { perf: 97 };
  for (const v of [99, 95, 95]) f = raiseFloors(f, rw(v), seen);
  ok(f.perf === 97 && f.a === 99, 'noise: [99,95,95] → trung vị 95 − 2 = 93 < sàn 97 giữ 97; trục tất định (a) nâng ngay theo mẫu cao nhất');
  let g = {}; const s2 = {}; g = raiseFloors(g, [{ id: 'perf', lexkite: 99 }], s2); ok(g.perf === undefined, 'noise: 1 mẫu may (99) chưa đủ để nâng sàn');
  for (const v of [98, 99]) g = raiseFloors(g, [{ id: 'perf', lexkite: v }], s2); ok(g.perf === 97, 'noise: [99,98,99] → trung vị 99 − 2 = 97'); }
{ const { medianRun, summarize } = await import('../world/lh-local.mjs'); // #2328: trung vị 5 lần (median-run), chẵn → lần thấp hơn ở giữa
  ok(medianRun([95, 99, 97, 94, 98].map(score => ({ score }))).score === 97 && medianRun([90, 96].map(score => ({ score }))).score === 90 && medianRun([]) === null, 'medianRun');
  const d = summarize({ finalDisplayedUrl: 'u', fetchTime: 't', categories: { performance: { score: 0.974 } }, audits: Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index'].map(k => [k, { displayValue: '1 s' }])) }, 5);
  const src = fs.readFileSync('scripts/world/lh-local.mjs', 'utf8'); // #2921: spawnSync lighthouse chặn serve() cùng tiến trình → treo tới hết giờ
  ok(!/spawnSync\([^)]*lighthouse.*--output/.test(src) && /detached: true/.test(src) && /process\.kill\(-p\.pid/.test(src), 'lh-local: lighthouse chạy bất đồng bộ, nhóm tiến trình riêng, hết giờ giết cả nhóm');
  ok(d.scores.performance === 97 && d.runs === 5 && d.metrics['largest-contentful-paint'] === '1 s', 'summarize: cùng dạng reports/lighthouse.json'); }
// trục hợp lệ
const A = JSON.parse(fs.readFileSync(AXES, 'utf8'));
for (const a of A.axes) ok(a.id && a.name && a.target > 0 && a.target <= 100 && a.impact >= 1 && a.impact <= 5 && a.cost >= 1 && a.cost <= 5 && a.weight > 0 && a.duolingo, `trục ${a.id}: thiếu/sai trường`);
for (const a of A.axes) if (a.duolingo.score != null) ok(a.duolingo.note && (a.duolingo.source || a.duolingo.verified === false || /không|chưa/.test(a.duolingo.note)), `trục ${a.id}: điểm Duolingo ghi tay phải có nguồn hoặc đánh dấu chưa kiểm`);
ok(new Set(A.axes.map(a => a.id)).size === A.axes.length && A.axes.filter(a => a.mustWin).length >= 5, 'id trùng / thiếu 5 lợi thế phải thắng');
// sàn chỉ tăng: chỉ chặn khi PR TỰ hạ/xoá so với merge-base với origin/main (main nâng sau lúc tách ≠ lỗi của PR)
const cur = JSON.parse(fs.readFileSync(BUDGET, 'utf8')).floors || {};
const main = baseFloors(BUDGET);
if (main) for (const m of loweredFloors(cur, main)) ok(false, m + ' (chỉ được tăng – docs/WORLD-SCORECARD.md)');
assert.ok(offlineNav(fs.readFileSync('web/sw.js', 'utf8')), 'sw.js: mất mạng khi mở trang → trả app trong cache');
assert.ok(offlineNav("navigate; caches.match(APP)") && offlineNav("const cm = (r, o) => caches.match(r, o); navigate; cm(APP)") && !offlineNav("const cm = (r, o) => caches.match(r, o); navigate; cm(OTHER)") && !offlineNav("navigate; cmatch(APP)"), 'offlineNav');
console.log(`✓ world-scorecard: ${A.axes.length} trục, sàn chỉ tăng${main ? ' (so origin/main)' : ''}`);
