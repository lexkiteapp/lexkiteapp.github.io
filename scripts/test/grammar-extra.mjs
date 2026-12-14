// Kho "Luyện thêm" (l.extra) là tùy chọn thật: bài lõi (quiz/drills → tiến độ, thời lượng) không đổi dù nạp kho; giao diện đóng sẵn và không ghi thưởng/tiến độ.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadContent } from '../lib/content-load.mjs';

const root = new URL('../../', import.meta.url);
const all = loadContent().GRAMMAR;
const banks = ['xbank-g1', 'xbank-g2'].map(f => fs.readFileSync(new URL(`web/cpack/grammar/${f}.js`, root), 'utf8'));
const stub = all.map(l => ({ id: l.id, quiz: ['q'], drills: ['d'] }));
const g = { GRAMMAR: stub }; g.self = g; vm.createContext(g);
vm.runInContext(banks[0], g); const n1 = new Map(stub.filter(l => l.extra).map(l => [l.id, l.extra.quiz.length + l.extra.drills.length]));
vm.runInContext(banks[1], g);
const withExtra = stub.filter(l => l.extra);
assert.ok(withExtra.length >= 74, 'kho Luyện thêm (lô 1 + lô 2) phải gắn vào bài');
// lô 2 gộp thêm vào l.extra, không ghi đè kho lô 1
for (const [id, n] of n1) { const l = stub.find(x => x.id === id); assert.ok(l.extra.quiz.length + l.extra.drills.length >= n, `${id}: lô 2 ghi đè kho lô 1`); }
for (const l of stub) assert.deepEqual([l.quiz, l.drills], [['q'], ['d']], `${l.id}: kho tùy chọn không được đụng quiz/drills lõi`);
const key = x => [x.q || (x.parts || []).join(' '), ...(x.options || []).slice().sort()].join('|');
for (const l of all.filter(x => x.extra)) {
  const core = new Set([...(l.quiz || []), ...(l.drills || [])].map(key));
  const seen = new Set();
  for (const x of [...l.extra.quiz, ...l.extra.drills]) { assert.ok(!core.has(key(x)), `${l.id}: câu tùy chọn lẫn vào bài lõi: ${key(x)}`); assert.ok(!seen.has(key(x)), `${l.id}: câu tùy chọn trùng nhau: ${key(x)}`); seen.add(key(x)); }
}

const src = fs.readFileSync(new URL('web/js/grammar.js', root), 'utf8');
const fn = src.slice(src.indexOf('const extraHtml'), src.indexOf('// ---------- Chế độ xem toàn bài'));
assert.ok(/id="gxBody"[^>]* hidden/.test(fn) && fn.includes('aria-expanded="false"'), 'mục Luyện thêm phải đóng sẵn');
assert.ok(!/App\.reward|Game\.|grammarDone/.test(fn), 'Luyện thêm không được ghi thưởng/tiến độ bài');
console.log(`✓ grammar-extra: ${withExtra.length} bài có kho tùy chọn, bài lõi không đổi`);
