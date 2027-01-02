// 🎚️ Độ khó thích ứng mini-game (web/cpack/game/adapt.js + play-wordle/play-piano, ROADMAP-17-12 #23 phần 3). Chạy trong vm, không jsdom:
//  1) level(): cần ≥ 3 ván; trung bình 5 ván gần nhất < lo → -1, ≥ hi → +1, giữa → 0; cửa sổ trượt 5;  2) record(): id lạ/điểm sai bị bỏ, dữ liệu hỏng không ném lỗi;
//  3) tắt khẩn (lk.noadapt, cfg adapt_off) → luôn 0 và KHÔNG ghi;  4) Wordle.pick(lvl): -1 → 4 chữ trước, +1 → 6 chữ trước, 0 → 5 chữ như cũ, cùng seed → từ ổn định; thiếu độ dài → lùi về độ dài có;
//  5) piano: số câu 3/5/7, ghi acc/100 khi kết thúc; wordle ghi thắng/thua đúng 1 lần; 6) bundles pwd/ppn nạp adapt.js TRƯỚC game; không đổi XP/ngưỡng nào.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const rd = f => fs.readFileSync(f, 'utf8'), J = x => JSON.parse(JSON.stringify(x));
const store = {}, ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const ctx = { self: {}, localStorage: ls, Date, Math, JSON, Set, Array, String }; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(rd('web/cpack/game/adapt.js'), ctx);
const A = ctx.GameAdapt, reset = () => { for (const k of Object.keys(store)) delete store[k]; }, feed = (id, xs) => xs.forEach(x => A.record(id, x));
assert.equal(A.N, 5); assert.equal(A.MIN, 3);
// 1) level
assert.equal(A.level('wordle', .4, .8), 0, 'chưa có dữ liệu → 0'); feed('wordle', [0, 0]); assert.equal(A.level('wordle', .4, .8), 0, 'mới 2 ván → 0 (chưa đủ mẫu)');
feed('wordle', [0]); assert.equal(A.level('wordle', .4, .8), -1, '3 ván thua → dễ hơn'); reset();
feed('wordle', [1, 1, 1, 0, 1]); assert.equal(A.level('wordle', .4, .8), 1, '4/5 thắng (0,8) → khó hơn'); reset();
feed('wordle', [1, 0, 1, 0, 1]); assert.equal(A.level('wordle', .4, .8), 0, '3/5 → giữ nguyên'); reset();
feed('piano', [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]); assert.equal(A.level('piano', .6, .9), 1, 'cửa sổ trượt: chỉ 5 ván gần nhất'); assert.equal(J(JSON.parse(store['vb.adapt']).piano).length, 5); reset();
feed('piano', [0.9, 0.9, 0.9]); assert.equal(A.level('piano', .6, .9), 1, 'ngưỡng hi bao gồm (≥)');
feed('wordle', [1]); assert.equal(A.level('piano', .6, .9), 1, 'mỗi game một lịch sử riêng'); reset();
// 2) record chống dữ liệu xấu
A.record('Bad-Id', .5); A.record('', .5); A.record('x', -1); A.record('x', NaN); A.record('x', undefined); assert.equal(store['vb.adapt'], undefined, 'id lạ/điểm sai → không ghi');
A.record('wordle', 7); assert.equal(JSON.parse(store['vb.adapt']).wordle[0], 1, 'điểm > 1 chặn về 1');
store['vb.adapt'] = '{hỏng'; assert.equal(A.level('wordle', .4, .8), 0, 'dữ liệu hỏng → 0'); A.record('wordle', 1); assert.deepEqual(J(JSON.parse(store['vb.adapt']).wordle), [1], 'ghi lại sạch sau khi hỏng');
store['vb.adapt'] = JSON.stringify({ wordle: ['a', 5, null, 0, 0, 0] }); assert.equal(A.level('wordle', .4, .8), -1, 'phần tử rác bị lọc'); reset();
// 3) tắt khẩn
feed('wordle', [0, 0, 0]); store['lk.noadapt'] = '1'; assert.equal(A.level('wordle', .4, .8), 0, 'lk.noadapt → 0'); const snap = store['vb.adapt']; A.record('wordle', 1); assert.equal(store['vb.adapt'], snap, 'tắt khẩn không ghi'); delete store['lk.noadapt'];
store['lk.cfg'] = JSON.stringify({ v: { adapt_off: '1' } }); assert.equal(A.level('wordle', .4, .8), 0, 'adapt_off từ xa'); store['lk.cfg'] = '{x'; assert.equal(A.level('wordle', .4, .8), -1, 'cfg hỏng → không tắt nhầm'); reset();
// 4) Wordle.pick
const wc = { self: {} }; wc.self = wc; vm.createContext(wc); vm.runInContext(rd('web/cpack/play-app/play-wordle.js'), wc); const C = wc.PlayWordle.core;
const W = ['lion', 'tiger', 'plant', 'bravo', 'delta', 'monkey', 'zebras', 'cat', 'elephant'].map(word => ({ word }));
assert.equal(C.pick(W, 's').word.length, 5, 'lvl mặc định = 5 chữ (như cũ)'); assert.equal(C.pick(W, 's', 0).word.length, 5);
assert.equal(C.pick(W, 's', -1).word.length, 4, 'dễ → 4 chữ'); assert.equal(C.pick(W, 's', 1).word.length, 6, 'khó → 6 chữ');
assert.equal(C.pick(W, 's', 1).word, C.pick(W.slice().reverse(), 's', 1).word, 'ổn định theo seed dù đổi thứ tự');
assert.equal(C.pick([{ word: 'tiger' }, { word: 'plant' }], 's', 1).word.length, 5, 'khó nhưng không có từ 6 chữ → lùi về 5'); assert.equal(C.pick([{ word: 'tiger' }], 's', -1).word, 'tiger', 'dễ nhưng không có 4 chữ → lùi về 5');
assert.equal(C.pick([{ word: 'cat' }], 's', 1), null, 'không có từ 4–6 chữ → null (như cũ)');
// 5) nối vào game: số câu piano + ghi kết quả đúng chỗ
const pn = rd('web/cpack/play-app/play-piano.js'), wd = rd('web/cpack/play-app/play-wordle.js');
assert.ok(/const nSent = N_SENT \+ 2 \* \(g\.GameAdapt \? g\.GameAdapt\.level\('piano', 0\.6, 0\.9\) : 0\)/.test(pn) && /, nSent, \[/.test(pn) && /N_SENT = 5/.test(pn), 'piano: 5 ± 2 câu theo level, mặc định 5');
assert.ok(/GameAdapt\.record\('piano', acc \/ 100\);\s*\n\s*await App\.reward/.test(pn), 'piano: ghi acc/100 ngay trước thưởng (1 lần/ván)');
assert.ok(/S\.rewarded = 1; if \(g\.GameAdapt\) g\.GameAdapt\.record\('wordle', win \? 1 : 0\)/.test(wd), 'wordle: ghi thắng/thua trong khối thưởng một lần (S.rewarded)');
assert.ok(/GameAdapt\.level\('wordle', 0\.4, 0\.8\)/.test(wd), 'wordle: ngưỡng 0,4/0,8');
assert.ok(/xpFor\('game', \{ right: S\.hits, total: S\.total \}\)/.test(pn) && /xpFor\('game', \{ right: TRIES - tries \+ 1/.test(wd), 'công thức XP không đổi');
// 6) bundles
const bd = rd('web/js/bundles.js'); for (const [k, f] of [['pwd', 'play-wordle'], ['ppn', 'play-piano']]) { const m = new RegExp(`${k}: \\[([^\\]]*)\\]`).exec(bd); assert.ok(m && m[1].indexOf('cpack/game/adapt.js') > 0 && m[1].indexOf('cpack/game/adapt.js') < m[1].indexOf(f), `${k}: adapt.js nạp trước ${f}`); }
console.log('✓ game-adapt: độ khó theo 5 ván gần nhất (≥ 3 ván), Wordle 4/5/6 chữ, Đàn 3/5/7 câu, tắt khẩn không ghi, XP không đổi');
