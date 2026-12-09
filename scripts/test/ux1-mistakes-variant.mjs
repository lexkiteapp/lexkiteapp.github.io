// Hồi quy: với cờ ux1 bật, #/mistakes?variant=1 phải chạy Mini-test biến thể (route cũ của plan.js → mistake-page.js → MVar.run),
// KHÔNG ra danh sách Stitch; #/mistakes thường và ?retry=1 vẫn do khung Stitch vẽ (web/cpack/ux1/mistakes.js chạy thật trong vm).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const calls = { old: [], stitch: 0 };
const old = async function (arg, q) { calls.old.push(q && q.get && q.get('variant') ? 'variant' : 'plain'); };
const App = { routes: { mistakes: old }, mistakesOpen: async () => { calls.stitch++; throw new Error('stitch'); }, guard: f => f, W: p => p, view: {}, ux1On: () => true };
const win = { App, UI: { esc: x => x }, t: x => x, self: null, ST2: { mistakes: {} }, console, Promise, document: {}, I18N: {}, Core: {} };
win.self = win.window = win; vm.createContext(win);
vm.runInContext(fs.readFileSync('web/cpack/ux1/mistakes.js', 'utf8'), win);
const route = App.routes.mistakes;
assert.notEqual(route, old, 'ux1 bao routes.mistakes');
const Q = s => new URLSearchParams(s);
await route('', Q('variant=1'));
assert.deepEqual(calls.old, ['variant'], 'ux1 bật + ?variant=1 → route cũ (Mini-test), không đụng khung Stitch');
assert.equal(calls.stitch, 0, 'không dựng danh sách Stitch cho ?variant=1');
await route('', Q('retry=1')).catch(() => {}); await route('', Q('')).catch(() => {}); await route('').catch(() => {});
assert.equal(calls.stitch, 3, 'ux1 bật + trang thường / ?retry=1 / không query → vẫn khung Stitch');
assert.deepEqual(calls.old, ['variant']);
App.ux1On = () => false; await route('', Q('')); assert.deepEqual(calls.old, ['variant', 'plain'], 'ux1 tắt → trang cũ như trước');
console.log('✓ ux1-mistakes-variant: ?variant=1 → Mini-test; trang thường vẫn Stitch; ux1 tắt → trang cũ');
