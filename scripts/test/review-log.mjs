// Nhật ký ôn FSRS (card.rl): ghi đúng dạng giây*4+điểm, giữ 50 lượt, gộp 2 máy = hợp (giao hoán + lũy đẳng).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const window = { localStorage: { getItem: () => null, setItem() {} } };
const ctx = vm.createContext({ window, self: window, console, t: s => s, localStorage: window.localStorage });
vm.runInContext(fs.readFileSync('web/js/core.js', 'utf8'), ctx);
const { SRS } = window.Core, c = {};
SRS.log(c, 2, 1_700_000_000_500);
assert.deepEqual([...c.rl], [1_700_000_000 * 4 + 2]);
for (let i = 1; i <= 60; i++) SRS.log(c, 0, 1_700_000_000_000 + i * 1000);
assert.equal(c.rl.length, 50);
assert.equal(c.rl.at(-1), 1_700_000_060 * 4);

const src = fs.readFileSync('web/js/sync.js', 'utf8'), a = src.indexOf('  const activity ='), b = src.indexOf('  const ord =');
const merge = vm.runInContext(`(() => { const stable = JSON.stringify; ${src.slice(a, b)} return mergeCards; })()`, ctx);
const m = merge({ w: { mod: 2, rl: [10, 30] } }, { w: { mod: 1, rl: [20, 10] } });
assert.equal(JSON.stringify(m.w.rl), '[10,20,30]');
assert.equal(JSON.stringify(merge(m, m)), JSON.stringify(m));
assert.equal('rl' in merge({ w: { mod: 2 } }, { w: { mod: 1 } }).w, false);

// mọi chỗ chấm điểm thẻ flashcard đều ghi nhật ký
for (const f of ['web/js/study.js', 'web/js/lesson/ui.js', 'web/js/mistake-variant.js']) {
  const s = fs.readFileSync(f, 'utf8');
  assert.equal((s.match(/c\.srs = (Core\.)?SRS\.review\(/g) || []).length, (s.match(/SRS\.log\(c,/g) || []).length, f);
}
console.log('review-log OK');
