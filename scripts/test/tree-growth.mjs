// Cổng cảnh báo tăng cây repo (scripts/ci/tree-growth.mjs): chọn mốc ≥ 6 ngày, tính MB/ngày, so ngưỡng 3 MB/ngày; không ghi file khi --dry.
import assert from 'node:assert'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
import { growth } from '../ci/tree-growth.mjs';
const H = [{ at: '2026-12-02', mb: 516.9 }, { at: '2026-12-06', mb: 561.9 }, { at: '2026-12-10', mb: 601.9 }, { at: '2026-12-13', mb: 616.5 }];
let g = growth(H, 620, '2026-12-20'); assert.equal(g.from.at, '2026-12-13', 'mốc gần nhất ≥ 6 ngày'); assert.ok(g.days >= 6 && g.rate < 1, 'tăng chậm không báo');
g = growth(H, 650, '2026-12-17'); assert.equal(g.from.at, '2026-12-10'); assert.ok(g.rate > 3, '601,9 → 650 trong 7 ngày vẫn ≈ 6,9/ngày'); 
g = growth([], 600, '2026-12-17'); assert.equal(g.rate, 0, 'chưa có mốc → 0');
const before = fs.readFileSync('infra/tree-size-history.json', 'utf8');
const out = execFileSync('node', ['scripts/ci/tree-growth.mjs', '--tree-mb', '700', '--date', '2026-12-20', '--dry'], { encoding: 'utf8' });
assert.match(out, /::warning title=cây repo tăng nhanh/); assert.equal(fs.readFileSync('infra/tree-size-history.json', 'utf8'), before, '--dry không ghi');
const h = JSON.parse(before); assert.ok(h.length >= 4 && h.every(x => x.at && x.mb > 0), 'lịch sử hợp lệ');
console.log('✓ tree-growth: mốc ≥ 6 ngày, ngưỡng 3 MB/ngày, --dry không ghi');
