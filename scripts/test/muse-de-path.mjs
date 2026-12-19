// Gói Muse chữ đường học de (scripts/muse/ingest-de-path.mjs): xếp lớp 40, phát âm 8, cuộc gọi 24 – đạt khi đủ chuẩn; từng loại lỗi bị bắt; cổng calls-check biết de.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { placementErrors, pronErrors, callsErrors, PRON_IDS, PRON_LV } from '../muse/ingest-de-path.mjs';
// xếp lớp
const pl = []; for (const l of ['A1', 'A2', 'B1', 'B2']) for (let i = 1; i <= 10; i++) pl.push({ id: `de-pl-${l}-${String(i).padStart(2, '0')}`, level: l, q: `Das Buch ${l} ${i} ___ auf dem Tisch.`, a: i % 4, o: ['liegt', 'liegen', 'gelegen', 'legt'].map((x, k, arr) => arr[(k + 4 - (i % 4)) % 4]), en: 'The book is lying on the table.' });
pl.forEach(it => { it.a = it.o.indexOf('liegt'); });
assert.deepEqual(placementErrors({ items: pl }), [], 'xếp lớp hợp lệ');
const e = (items, re) => assert.ok(placementErrors({ items }).some(m => re.test(m)), String(re));
e(pl.slice(1), /câu ≠ 10|A1: 9/); e(pl.map((x, i) => i ? x : { ...x, q: 'không có chỗ trống' }), /một ___/); e(pl.map((x, i) => i ? x : { ...x, id: 'x1' }), /id dạng/);
// phát âm
const pr = PRON_IDS.map(id => ({ id, level: PRON_LV[id], ex: ['Bahn', 'Bohne', 'Biene', 'Birne', 'Buch'], pairs: ['Bahn/Bann', 'Bett/Beet', 'Stadt/Staat', 'Miete/Mitte', 'Ofen/offen'], dict: ['Haus', 'Maus', 'Tisch', 'Fisch', 'Brot', 'Boot'], say: ['Haus', 'Maus', 'Tisch', 'Fisch', 'Brot'] }));
assert.deepEqual(pronErrors({ topics: pr }), [], 'phát âm hợp lệ');
const ep = (t, re) => assert.ok(pronErrors({ topics: t }).some(m => re.test(m)), String(re));
ep(pr.slice(1), /đúng thứ tự/); ep(pr.map((x, i) => i ? x : { ...x, level: 'C1' }), /level phải/); ep(pr.map((x, i) => i ? x : { ...x, pairs: ['Bahn/Bahn', ...x.pairs.slice(1)] }), /giống nhau/); ep(pr.map((x, i) => i ? x : { ...x, say: ['Haus'] }), /say cần/); ep(pr.map((x, i) => i ? x : { ...x, ex: ['我', ...x.ex.slice(1)] }), /không hợp lệ/);
// cuộc gọi (đặt tạm vào content/target/de/calls, tự gỡ)
const node = (m, re, next) => ({ m, o: ['Ich heiße Max.', 'Mein Name ist Anna.', 'Ich bin Max.'], min: 2, kw: ['Max'], br: [['Max|Anna', 'Sehr gut, danke!', next]], re: 'Kein Problem, versuchen wir es noch einmal.', next });
const call = (lv, i) => ({ id: `de-t${lv.toLowerCase()}${i}`, em: '🙋', lv, kind: 'chat', who: 'ama', title: `Gespräch ${lv} ${i}`, tr: 'Chat', role: 'a friendly classmate', words: ['Name', 'heißen'], phrases: [['Ich heiße Max.', 'My name is Max.']], start: 'a', nodes: { a: node('Hallo! Wie heißt du?', 0, 'b'), b: node('Woher kommst du?', 0, 'end') }, end: 'Schön, dich kennenzulernen!' });
const calls = []; for (const [lv, n] of [['A1', 5], ['A2', 5], ['B1', 5], ['B2', 5], ['C1', 4]]) for (let i = 1; i <= n; i++) calls.push(call(lv, i));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-')), f = path.join(tmp, 'c.json'), dir = path.resolve('content/target/de/calls'), had = fs.existsSync(dir);
try {
  fs.writeFileSync(f, JSON.stringify(calls)); assert.deepEqual(callsErrors(f, path.resolve('.')), [], 'cuộc gọi hợp lệ (24, đủ A1–C1)');
  fs.writeFileSync(f, JSON.stringify(calls.slice(0, 20))); assert.ok(callsErrors(f, path.resolve('.')).some(m => /≥ 24|thiếu cấp C1/.test(m)), 'thiếu cuộc');
  fs.writeFileSync(f, JSON.stringify(calls.map((c, i) => i ? c : { ...c, id: 'zh-x' }))); assert.ok(callsErrors(f, path.resolve('.')).some(m => /id/.test(m)), 'id sai tiền tố');
  fs.writeFileSync(f, JSON.stringify(calls.map((c, i) => i ? c : { ...c, nodes: { ...c.nodes, a: { ...c.nodes.a, re: '' } } }))); assert.ok(callsErrors(f, path.resolve('.')).some(m => /thiếu re/.test(m)), 'thiếu phản hồi');
  assert.ok(!fs.existsSync(path.join(dir, 'calls-98.json')), 'đã gỡ tệp tạm');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); if (!had) fs.rmSync(dir, { recursive: true, force: true }); }
console.log('✓ muse-de-path');
