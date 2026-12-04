#!/usr/bin/env node
// perf-median: chấm số đo thời gian theo TRUNG VỊ nhiều lượt (scripts/test/lib/perf-median.mjs) – 1 lượt nhiễu runner không đỏ PR,
// khựng thật lặp lại vẫn đỏ, ngưỡng không đổi. Hồi quy 10/11 #985 (scroll-perf desktop/dark roleplay task 349 ms 1 lượt).
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { median, medianRuns, RUNS, RUNS_MAX, RETRY_GAP_MS } from './lib/perf-median.mjs';
assert.equal(median([349, 0, 0]), 0, 'lẻ: trung vị'); assert.equal(median([5, 9]), 9, 'chẵn: phần tử trên (bảo thủ)'); assert.equal(median([]), 0);
const run = (d, l, extra = {}) => ({ id: 'roleplay', dist: 1716, droppedPct: d, cls: 0.0023, trace: { longMax: l, layoutMs: 0.2 }, ...extra });
// 1 lượt nhiễu (#985) → trung vị sạch; CLS/tất định giữ của lượt đầu
let r = medianRuns([run(10.1, 349, { cls: 0.0099 }), run(0, 0), run(0.4, 0)], ['droppedPct'], ['longMax', 'layoutMs']);
assert.equal(r.droppedPct, 0.4); assert.equal(r.trace.longMax, 0); assert.equal(r.cls, 0.0099, 'chỉ số tất định lấy từ lượt đầu'); assert.equal(r.runs.length, 3);
// khựng thật: 2/3 lượt vượt → vẫn đỏ
r = medianRuns([run(10.1, 349), run(9, 300), run(0, 0)], ['droppedPct'], ['longMax']);
assert.ok(r.trace.longMax >= 300 && r.droppedPct >= 9, 'khựng lặp ở đa số lượt vẫn vượt ngưỡng');
// lượt đo lại lỗi → không bao giờ xanh nhờ lượt hỏng: còn 1 lượt hợp lệ = chấm lượt đầu
r = medianRuns([run(10.1, 349), { crash: 'x' }, { crash: 'y' }], ['droppedPct'], ['longMax']);
assert.equal(r.trace.longMax, 349);
// 2 lượt hợp lệ → phần tử trên
r = medianRuns([run(10.1, 349), run(0, 0), { crash: 'x' }], ['droppedPct'], ['longMax']);
assert.equal(r.trace.longMax, 349, '2 lượt: lấy số xấu hơn');
assert.ok(RUNS >= 3, 'đủ 3 lượt cho trung vị thật');
// đợt nhiễu kéo dài 2 lượt sát nhau (04/12 desktop/light stats 6.7 · 5.9 · 0.8) → thêm 2 lượt cách quãng: 2/5 nhiễu → sạch; 3/5 khựng → vẫn đỏ
assert.ok(RUNS_MAX >= 5 && RETRY_GAP_MS >= 1000, 'đo thêm tới 5 lượt, có nghỉ giữa các lượt');
r = medianRuns([run(6.7, 121), run(5.9, 98), run(0.8, 0), run(0.4, 0), run(0.6, 0)], ['droppedPct'], ['longMax']);
assert.ok(r.droppedPct < 5 && r.trace.longMax === 0, '2/5 lượt nhiễu → trung vị sạch');
r = medianRuns([run(6.7, 121), run(5.9, 98), run(0.8, 0), run(6.1, 90), run(0.6, 0)], ['droppedPct'], ['longMax']);
assert.ok(r.droppedPct > 5, '3/5 lượt khựng → vẫn vượt ngưỡng');
// máy gác: scroll-perf dùng trung vị, không quay về "giữ lượt tốt hơn theo rớt khung"
const sp = fs.readFileSync('scripts/test/scroll-perf.mjs', 'utf8');
assert.match(sp, /medianRuns\(runs, \[[^\]]*'droppedPct'[^\]]*\], \[[^\]]*'longMax'/, 'scroll-perf chấm trung vị cả khung rớt lẫn task dài');
assert.doesNotMatch(sp, /r2\.droppedPct <= r\.droppedPct/, 'không còn đo lại 1 lượt chỉ xét rớt khung');
assert.match(sp, /runs\.length < RUNS_MAX && noisy\(med\(\)\)/, 'scroll-perf đo thêm khi các lượt lệch nhau');
const mq = fs.readFileSync('scripts/test/mobile-qa.mjs', 'utf8');
assert.match(mq, /if \(p\.inp == null\) continue;[\s\S]{0,200}k < RUNS[\s\S]{0,900}median\(runs\) : Math\.max/, 'mobile-qa: MỌI màn INP đo đủ RUNS lượt, chấm trung vị (thiếu lượt → lượt tệ nhất)');
assert.doesNotMatch(mq, /p\.inp > BUDGET\.inp_ms\)\) continue/, 'mobile-qa: không đo lại riêng lượt đỏ (thiên lệch)');
assert.match(mq, /n >= Math\.ceil\(p\.n \* 0\.8\)/, 'mobile-qa: lượt đo lại thiếu tương tác không được tính');
const mqb = JSON.parse(fs.readFileSync('scripts/test/mobile-qa.budget.json', 'utf8'));
assert.ok(mqb.inp_ms <= 200, 'ngưỡng INP không nới');
const bud = JSON.parse(fs.readFileSync('scripts/test/scroll-perf.budget.json', 'utf8'));
assert.ok(bud.desktop.longMaxMs <= 100 && bud.desktop.droppedPct <= 5, 'ngưỡng desktop không nới');
console.log('✓ perf-median: 1 lượt nhiễu không đỏ (scroll-perf + INP mobile-qa), khựng lặp vẫn đỏ, lượt hỏng không làm xanh, ngưỡng giữ nguyên');
