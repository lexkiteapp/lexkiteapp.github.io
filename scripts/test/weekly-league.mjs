// 🗓️ Giải tuần vắng người → thẻ Thử thách tuần (web/js/league.js › wkView, ROADMAP-17-12 #23 phần 2). Chạy hàm thật trích từ league.js trong vm (không jsdom):
//  1) nhóm ≥ 5 người → null (giữ bảng như cũ); < 5 → { n, goal } đọc đúng trạng thái 'vb.wk' mà cpack/game/game-end.js ghi (cùng tuần T2→CN; tuần cũ → 0);
//  2) cờ tắt khẩn (lk.noweekly, cfg weekly_off) → null; dữ liệu hỏng → null (không ném lỗi);  3) cả hai đường vẽ (v2 Stitch + cũ) có thẻ và chỉ khi wkView trả về;
//  4) 3 chuỗi mới đủ 15 ngôn ngữ, giữ {n}/{goal}.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const L = fs.readFileSync('web/js/league.js', 'utf8'), GE = fs.readFileSync('web/cpack/game/game-end.js', 'utf8');
const a = L.indexOf('function wkView('), b = L.indexOf('\n  }\n', a) + 4; assert.ok(a > 0 && b > a, 'tìm thấy wkView trong league.js');
const store = {}, ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const ctx = { localStorage: ls, Date, Math, JSON, String, Array, Intl, location: { hash: '' }, document: {}, UI: {}, setTimeout: f => f() }; ctx.g = ctx; vm.createContext(ctx);
vm.runInContext(GE, ctx); vm.runInContext(`const WK_SMALL = 5, WK_GOAL = 3; ${L.slice(a, b)}; globalThis.wkView = wkView;`, ctx);
const { step, WK } = ctx.GameEnd.wk, wk = n => JSON.parse(JSON.stringify(ctx.wkView(new Array(n).fill({}))));
assert.equal(WK.goal, 3, 'league.js và game-end.js cùng mục tiêu 3 game'); assert.ok(/WK_GOAL = 3/.test(L), 'WK_GOAL = 3 khớp WK.goal');
assert.deepEqual(wk(2), { n: 0, goal: 3 }, 'chưa chơi → 0/3'); assert.equal(wk(5), null, 'nhóm đủ 5 người → bảng như cũ'); assert.equal(wk(30), null);
assert.deepEqual(wk(0), { n: 0, goal: 3 }, 'nhóm rỗng cũng hiện');
let r = step(null, 'wordle', new Date()); r = step(r.s, 'hive', new Date()); store['vb.wk'] = JSON.stringify(r.s); assert.deepEqual(wk(3), { n: 2, goal: 3 }, 'đọc đúng trạng thái game-end ghi');
r = step(r.s, 'piano', new Date()); r = step(r.s, 'rhythm', new Date()); store['vb.wk'] = JSON.stringify(r.s); assert.deepEqual(wk(3), { n: 3, goal: 3 }, 'chặn ở goal');
store['vb.wk'] = JSON.stringify({ w: '2020-01-06', g: ['a', 'b'], d: 0 }); assert.deepEqual(wk(3), { n: 0, goal: 3 }, 'tuần cũ → 0');
store['vb.wk'] = '{hỏng'; assert.equal(wk(3), null, 'dữ liệu hỏng → ẩn thẻ, không ném lỗi'); delete store['vb.wk'];
store['lk.noweekly'] = '1'; assert.equal(wk(3), null, 'lk.noweekly tắt khẩn'); delete store['lk.noweekly'];
store['lk.cfg'] = JSON.stringify({ v: { weekly_off: 'true' } }); assert.equal(wk(3), null, 'weekly_off từ xa tắt khẩn'); delete store['lk.cfg'];
assert.equal((L.match(/= wkView\(board\)/g) || []).length, 2, 'gọi wkView ở cả đường v2 và đường cũ');
assert.ok(/if \(wk\) cards\.push\(\{ k: 'wk'/.test(L) && /wk \? `<section class="card league-wk"/.test(L) && /a === 'wk'\) location\.hash = '#\/practice'/.test(L), 'thẻ chỉ vẽ khi có wk; nút dẫn tới #/practice');
const K = ['Thử thách tuần: {n}/{goal} game khác nhau', 'Nhóm giải đấu còn vắng – hoàn thành thử thách tuần để có mục tiêu ngay', 'Chọn game'], LANGS = ['ar', 'de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt', 'ru', 'th', 'tr', 'zh'], miss = [];
for (const l of LANGS) { const s = fs.readFileSync(`i18n/ui/${l}/league.js`, 'utf8'); for (const k of K) if (!s.includes(`"${k}":"`)) miss.push(l + ': ' + k); }
const en = fs.readFileSync('web/js/i18n/en/league.js', 'utf8'); for (const k of K) if (!en.includes(`"${k}": "`)) miss.push('en: ' + k);
assert.deepEqual(miss, [], 'thiếu bản dịch: ' + miss.join(' | '));
const fx = JSON.parse(fs.readFileSync('scripts/i18n-fixed.json', 'utf8')); for (const k of K) { assert.ok(fx[k] && LANGS.every(l => fx[k][l]), 'i18n-fixed.json đủ 13 ngôn ngữ: ' + k); if (k.includes('{n}')) for (const l of LANGS) assert.ok(fx[k][l].includes('{n}') && fx[k][l].includes('{goal}'), `${l}: giữ {n}/{goal}`); }
console.log('✓ weekly-league: nhóm vắng (<5) hiện Thử thách tuần theo đúng trạng thái game-end, tắt khẩn, 2 đường vẽ, 15 ngôn ngữ');
