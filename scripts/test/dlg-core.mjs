// Hội thoại nghe-hiểu + nói (web/js/dlg.js): phần thuần idFor · parse · grade · band, bundle/route/i18n/sự kiện đã nối, gói khớp id. Chạy: node scripts/test/dlg-core.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { appSrc } from './lib/app-src.mjs';
const c = {}; c.window = c; c.self = c; vm.createContext(c);
vm.runInContext(fs.readFileSync('web/js/dlg.js', 'utf8'), c); vm.runInContext(fs.readFileSync('web/cpack/dialog/A2.js', 'utf8'), c);
const D = c.Dlg, J = o => JSON.parse(JSON.stringify(o)); let n = 0; const eq = (a, b) => { assert.deepEqual(J(a), J(b)); n++; }, ok = (v, m) => { assert.ok(v, m); n++; };
// idFor: xoay vòng 1..30, đệm 0, cấp lạ → A2, ngày lạ → 1
eq([D.idFor('A2', 1), D.idFor('B1', 30), D.idFor('B1', 31), D.idFor('C9', 5), D.idFor('A2', 0), D.idFor('A2', -1), D.idFor('A2', NaN), D.idFor('A2', 10)], ['RP-A2-001', 'RP-B1-030', 'RP-B1-001', 'RP-A2-005', 'RP-A2-001', 'RP-A2-029', 'RP-A2-001', 'RP-A2-010']);
const ids = new Set(c.DLG.A2.map(r => r[0])); for (let k = 1; k <= 60; k++) ok(ids.has(D.idFor('A2', k)), 'idFor ↔ gói: ' + k);
// parse + grade
const d = D.parse(c.DLG.A2[0]); eq([d.id, d.level, d.turns.length, d.turns[0].opts.length], ['RP-A2-001', 'A2', 6, 2]); ok(d.name && d.title && d.setting && d.settingVi);
const best = d.turns.map(u => u.best); eq(D.grade(best, d.turns), { right: 6, total: 6, pct: 100 });
eq(D.grade(best.map((b, i) => i < 2 ? 1 - b : b), d.turns), { right: 4, total: 6, pct: 67 }); eq(D.grade([], d.turns).right, 0); eq(D.grade([], []).pct, 0);
eq([D.band(100), D.band(85), D.band(84), D.band(65), D.band(64), D.band(0)], ['great', 'great', 'close', 'close', 'again', 'again']);
// nối dây: bundle · route · nhóm i18n · sự kiện đo (HAB_EV) · gói cpack nêu đủ chữ
const B = fs.readFileSync('web/js/bundles.js', 'utf8'), A = appSrc(), H = fs.readFileSync('functions/api/hit.js', 'utf8'), S = fs.readFileSync('web/js/dlg.js', 'utf8');
ok(/dlg: \['js\/i18n\/en\/dlg\.js', 'js\/speak\/score\.js', 'js\/dlg\.js'\]/.test(B), 'bundle dlg'); ok(/^\s*dlg: 'dlg',/m.test(A), 'route dlg → bundle dlg');
ok(/const HAB_EV = \[[^\]]*'dlg_start'[^\]]*'dlg_done'/.test(H), 'HAB_EV'); ok(/ pron dlg ota /.test(fs.readFileSync('scripts/build-i18n.sh', 'utf8')), 'nhóm i18n dlg');
for (const lv of D.LV) ok(S.includes(`'cpack/dialog/${lv}.js'`), 'đường dẫn gói ' + lv);
console.log(`✓ dlg-core: ${n} kiểm`);
