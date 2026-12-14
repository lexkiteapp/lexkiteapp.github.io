// D10 câu giáo viên theo ngữ cảnh: 10 ngữ cảnh × 6 = 60 câu, đủ 15 ngôn ngữ, không dọa mất chuỗi, mọi câu 'ms' có {n}, pick ổn định + tránh lặp
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { t: k => k }; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync('web/cpack/teach/lines/lines.js', 'utf8'), ctx);
const L = ctx.TeachLines, all = L.all();
assert.equal(L.CTX.length, 10); assert.equal(L.count(), 60);
for (const [k, a] of Object.entries(all)) assert.equal(a.length, 6, k + ' đủ 6 câu');
assert.ok(all.ms.every(s => s.includes('{n}')) && Object.entries(all).every(([k, a]) => k === 'ms' || a.every(s => !s.includes('{n}'))), '{n} chỉ ở ngữ cảnh mốc');
assert.ok(Object.values(all).flat().every(s => !/mất chuỗi|đứt chuỗi|sẽ mất|phí công|lười/i.test(s)), 'không dọa mất chuỗi, không trách móc');
assert.equal(all.lost.some(s => /\d|\{n\}/.test(s)), false, 'câu lỡ chuỗi không nêu số đã mất');
const a = L.pick('ms', { n: 7, seed: 5 }), b = L.pick('ms', { n: 7, seed: 5 });
assert.deepEqual(a, b); assert.ok(a.text.includes('7') && !a.text.includes('{n}'));
assert.notEqual(L.pick('back3', { seed: 2, last: 2 }).i, 2, 'không lặp câu vừa nói');
// 15 ngôn ngữ: mọi câu có bản dịch ở i18n/ui/<lang>/tlines.js
const langs = fs.readFileSync('scripts/i18n-langs.txt', 'utf8').split('\n').filter(l => l && !l.startsWith('#')).join(' ').split(/\s+/);
const keys = Object.values(all).flat();
for (const l of langs) { const src = fs.readFileSync(`i18n/ui/${l}/tlines.js`, 'utf8'); for (const k of keys) assert.ok(src.includes(JSON.stringify(k)), `${l}: thiếu "${k}"`); }
const mood = fs.readFileSync('web/js/teacher-mood.js', 'utf8');
assert.ok(!/\.tts\(|new Audio|speechSynthesis/.test(mood) && /tmem_pct/.test(mood) && /'tmem'/.test(fs.readFileSync('web/js/d0.js', 'utf8')), 'không tự phát âm; có cờ + nhóm đối chứng đo ở d0');
console.log('✓ teach-lines: 60 câu × 15 ngôn ngữ, cờ tmem + đối chứng');
