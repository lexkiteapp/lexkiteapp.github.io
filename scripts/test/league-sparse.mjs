// Giải đấu rỗng: < 5 người thật → thu gọn (League.sparse). Cờ tắt khẩn vb.flag.lgq / cfg lgq.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync('web/js/league.js', 'utf8');
const store = {};
const sb = { window: {}, localStorage: { getItem: k => (k in store ? store[k] : null), setItem() {} }, document: { getElementById: () => ({}), createElement: () => ({ style: {} }), head: { appendChild() {} }, addEventListener() {} }, t: s => s, console, App: {}, UI: {}, setTimeout, navigator: {} };
sb.window = sb; vm.createContext(sb);
try { vm.runInContext(src, sb); } catch (e) { /* DOM tối thiểu có thể thiếu: chỉ cần League xuất */ }
const L = sb.League; assert.ok(L && L.sparse, 'League.sparse xuất ra');
const b = n => Array.from({ length: n }, (_, i) => ({ rank: i + 1 }));
assert.equal(L.MIN_REAL, 5);
assert.equal(L.sparse(b(0)), true); assert.equal(L.sparse(b(4)), true); assert.equal(L.sparse(b(5)), false); assert.equal(L.sparse(b(30)), false);
assert.equal(L.sparse(null), true);
assert.equal(L.sparse(b(2), '0'), false, 'cờ máy 0 tắt thu gọn');
assert.equal(L.sparse(b(2), null, { lgq: '0' }), false, 'cfg lgq=0 tắt khẩn');
assert.equal(L.sparse(b(2), null, { lgq: false }), false);
assert.equal(L.sparse(b(2), '1', { lgq: '0' }), true, 'cờ máy 1 ép bật');
assert.equal(L.sparse(b(2), null, {}), true, 'mặc định BẬT');
store['lk.cfg'] = JSON.stringify({ v: { lgq: '0' } }); assert.equal(L.isSparse(b(1)), false);
delete store['lk.cfg']; store['vb.flag.lgq'] = '0'; assert.equal(L.isSparse(b(1)), false);
delete store['vb.flag.lgq']; assert.equal(L.isSparse(b(1)), true);
const ux = fs.readFileSync('web/js/ux1.js', 'utf8'); assert.match(ux, /League\.isSparse/, 'Hôm nay thu gọn thẻ giải đấu rỗng');
console.log('✓ league-sparse');
