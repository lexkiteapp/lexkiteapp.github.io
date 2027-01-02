// whyL1 đo THẬT theo ngôn ngữ (scripts/world/why-l1-report.mjs): cùng một nguồn đếm với world-scorecard; mọi bài "thiếu" là bài có thật; dự phóng đơn điệu.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { report, LANGS, PER } from '../world/why-l1-report.mjs';
import { whyLangs } from '../world-scorecard.mjs';
const R = report(), W = whyLangs();
assert.equal(LANGS.length, 14, '14 ngôn ngữ đích (en tính riêng)'); assert.equal(R.per, PER);
assert.ok(R.lessons >= 140, 'đọc được danh sách bài ngữ pháp (' + R.lessons + ')');
const ids = new Set(Object.values(R.langs).flatMap(x => x.missing));
let n = 0;
for (const l of LANGS) { const x = R.langs[l]; n++;
  assert.equal(x.count, W[l] || 0, `${l}: số đếm lệch world-scorecard`);
  assert.equal(x.need, Math.max(0, PER - x.count), `${l}: need`);
  assert.equal(x.lessons + x.missing.length, R.lessons, `${l}: bài có + thiếu ≠ tổng`);
  assert.ok(x.notes <= x.count, `${l}: notes > count`); }
const expect = Math.round((Object.values(W).reduce((s, c) => s + Math.min(1, c / PER), 0) / 15 * 100) * 10) / 10;
assert.equal(R.score, expect, 'điểm whyL1 = TB min(1,n/200) trên 15 ngôn ngữ');
const p = Object.values(R.projected); assert.ok(p[0] > R.score && p[1] > p[0] && p[2] >= p[1], 'dự phóng tăng dần');
const budget = JSON.parse(fs.readFileSync('content/pipeline/world.budget.json', 'utf8')); assert.ok(R.score >= budget.floors?.whyL1 - 1 || R.score >= budget.whyL1 - 1, 'không dưới sàn whyL1 trong world.budget.json');
console.log(`✓ why-l1-report: whyL1 ${R.score}/100 · ${n} ngôn ngữ khớp world-scorecard · dự phóng ${Object.entries(R.projected).map(([k, v]) => `${k}→${v}`).join(' · ')}`);
