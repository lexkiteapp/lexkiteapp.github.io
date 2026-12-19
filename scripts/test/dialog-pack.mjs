// Gói "Hội thoại nghe-hiểu + nói" (web/cpack/dialog/<cấp>.js, dựng từ content/muse-text/hoi-thoai): khớp nguồn, đủ 30 hội thoại/cấp, 6 lượt × 2 đáp án, đúng 1 best, id duy nhất. Chạy: node scripts/test/dialog-pack.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { LEVELS, TURNS } from '../dialog/build-pack.mjs';
const c = { }; c.window = c; vm.createContext(c); let n = 0; const ok = (v, m) => { assert.ok(v, m || 'lỗi'); n++; };
execFileSync('node', ['scripts/dialog/build-pack.mjs', '--check']); n++;
const ids = new Set();
for (const lv of LEVELS) {
  vm.runInContext(fs.readFileSync(`web/cpack/dialog/${lv}.js`, 'utf8'), c); const a = c.DLG[lv];
  ok(Array.isArray(a) && a.length === 30, lv + ': 30 hội thoại');
  for (const [id, title, set, setVi, name, role, turns] of a) {
    ok(id.startsWith('RP-' + lv + '-') && !ids.has(id), id + ': id'); ids.add(id);
    ok(title && set && setVi && name && role, id + ': trường');
    ok(turns.length === TURNS, id + ': ' + TURNS + ' lượt');
    for (const [ai, opts, best, why] of turns) ok(ai && opts.length === 2 && opts[0] !== opts[1] && (best === 0 || best === 1) && why.length === 2 && why.every(Boolean), id + ': lượt');
  }
}
console.log(`✓ dialog-pack: ${ids.size} hội thoại × ${TURNS} lượt (${LEVELS.join('+')}), ${n} kiểm`);
