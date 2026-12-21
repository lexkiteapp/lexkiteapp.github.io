// Test migration kho dữ liệu người học với IndexedDB GIẢ (web/js/core.js): (1) CSDL cũ "vocaband" → "lexkite" (chỉ chép khóa còn thiếu, xong mới xóa, đọc lỗi thì giữ nguyên);
// (2) thẻ còn trong localStorage → IndexedDB (giữ bản sửa mới nhất của từng thẻ, không mất thẻ nào). Ngẫu nhiên, seed cố định.
// Chạy: node scripts/test/idb-migrate.mjs (cũng chạy trong unit.mjs)
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(77), int = (a, b) => a + Math.floor(R() * (b - a + 1));
const SRC = ['data.js', 'core.js'].map(f => fs.readFileSync(new URL('../../web/js/' + f, import.meta.url), 'utf8'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---- IndexedDB giả tối thiểu: open/upgrade, databases, deleteDatabase, transaction(get/put/delete/openCursor, oncomplete) ----
function fakeIDB(opt = {}) {
  const dbs = new Map(); // tên → Map(kv)
  const later = f => setTimeout(f, 0);
  const mkReq = () => ({ result: undefined, onsuccess: null, onerror: null });
  const conn = (name, store) => ({
    createObjectStore: () => store,
    close() {},
    transaction(sn, mode) {
      let pending = 0, timer = null; const tx = { oncomplete: null, onerror: null, onabort: null, error: null };
      const settle = () => { clearTimeout(timer); timer = setTimeout(() => { if (!pending && tx.oncomplete) tx.oncomplete(); }, 2); };
      const op = (fn, fail) => { const r = mkReq(); pending++; later(() => { if (fail) { tx.error = new Error('io'); r.error = tx.error; if (r.onerror) r.onerror(); if (tx.onerror) tx.onerror(); pending--; return; } r.result = fn(); if (r.onsuccess) r.onsuccess(); pending--; settle(); }); return r; };
      tx.objectStore = () => ({
        get: k => op(() => store.get(k)), put: (v, k) => op(() => { store.set(k, structuredClone(v)); return k; }), delete: k => op(() => { store.delete(k); }),
        openCursor: () => { const r = mkReq(), keys = [...store.keys()]; let i = 0; pending++;
          const step = () => later(() => { if (opt.failRead && name === 'vocaband') { tx.error = new Error('io'); if (tx.onerror) tx.onerror(); return; } r.result = i < keys.length ? { key: keys[i], value: store.get(keys[i]), continue() { i++; step(); } } : null; if (r.onsuccess) r.onsuccess(); if (!r.result) { pending--; settle(); } });
          step(); return r; },
      });
      settle(); return tx;
    },
  });
  return {
    dbs, databases: async () => [...dbs.keys()].map(name => ({ name })),
    deleteDatabase(n) { dbs.delete(n); return mkReq(); },
    open(name) { const r = mkReq(); later(() => { let fresh = false; if (!dbs.has(name)) { dbs.set(name, new Map()); fresh = true; } r.result = conn(name, dbs.get(name)); if (fresh && r.onupgradeneeded) r.onupgradeneeded(); if (r.onsuccess) r.onsuccess(); }); return r; },
  };
}
function boot(idb, ls = {}) {
  const sb = { console: { log() {}, warn() {}, error() {} }, Date, Math, JSON, Promise, setTimeout, clearTimeout, structuredClone, navigator: {}, indexedDB: idb,
    localStorage: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; }, get length() { return Object.keys(ls).length; }, key: i => Object.keys(ls)[i] } };
  Object.defineProperty(sb.localStorage, 'length', { get: () => Object.keys(ls).length });
  sb.self = sb; sb.window = sb; sb.globalThis = sb; vm.createContext(sb); for (const s of SRC) vm.runInContext(s, sb); return sb;
}
const N = 40;
for (let i = 0; i < N; i++) {
  // 1) vocaband → lexkite
  const idb = fakeIDB(), ls = {}, old = new Map(), cur = new Map(), keys = ['ielts.cards', 'ielts.game', 'ielts.stats', 'ielts.x' + i, 'ielts.y'];
  idb.dbs.set('vocaband', old); idb.dbs.set('lexkite', cur);
  const mine = {}, oldRows = {};
  for (const k of keys) { if (R() < 0.6) { oldRows[k] = { from: 'old', n: int(0, 9) }; old.set(k, oldRows[k]); } if (R() < 0.4) { mine[k] = { from: 'new', n: int(0, 9) }; cur.set(k, mine[k]); } }
  const sb = boot(idb, ls); await sb.Core.Store.get('cards', null); await sleep(20);
  let bad = '';
  for (const k of keys) { const want = k in mine ? mine[k] : oldRows[k]; if (want && JSON.stringify(cur.get(k)) !== JSON.stringify(want)) bad = `khóa ${k}: mong ${JSON.stringify(want)} được ${JSON.stringify(cur.get(k))}`; if (!want && cur.has(k)) bad = 'khóa thừa ' + k; }
  ok(!bad, 'vocaband→lexkite #' + i + ': ' + bad); ok(!idb.dbs.has('vocaband'), 'vocaband bị xóa sau khi chép xong #' + i); ok(ls['lk.idbMoved'] === '1', 'đặt cờ lk.idbMoved #' + i);
}
{ // đọc lỗi → giữ CSDL cũ, không đặt cờ, không xóa
  const idb = fakeIDB({ failRead: true }), ls = {}; idb.dbs.set('vocaband', new Map([['ielts.cards', { a: 1 }]])); idb.dbs.set('lexkite', new Map());
  const sb = boot(idb, ls); await sb.Core.Store.get('cards', null); await sleep(30);
  ok(idb.dbs.has('vocaband') && ls['lk.idbMoved'] == null && idb.dbs.get('lexkite').size === 0, 'đọc CSDL cũ lỗi → giữ nguyên, thử lại lần sau');
}
{ // chạy lại khi cờ đã đặt: không đụng vào CSDL cũ nào còn sót
  const idb = fakeIDB(), ls = { 'lk.idbMoved': '1' }; idb.dbs.set('vocaband', new Map([['ielts.cards', { a: 1 }]])); idb.dbs.set('lexkite', new Map());
  const sb = boot(idb, ls); await sb.Core.Store.get('cards', null); await sleep(20);
  ok(idb.dbs.get('lexkite').size === 0 && idb.dbs.has('vocaband'), 'đã chuyển rồi (cờ) → không chạy lại');
}
// 2) localStorage → IndexedDB cho 'cards': hợp theo từ, giữ bản mod mới nhất, xóa bản localStorage
for (let i = 0; i < N; i++) {
  const idb = fakeIDB(), ls = { 'lk.idbMoved': '1' }, cur = new Map(); idb.dbs.set('lexkite', cur);
  const words = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], inIdb = {}, inLs = {};
  for (const w of words) { if (R() < 0.5) inIdb[w] = { word: w, mod: int(0, 50), where: 'idb' }; if (R() < 0.5) inLs[w] = { word: w, mod: int(0, 50), where: 'ls' }; }
  const sb = boot(idb, ls), key = 'ielts.cards';
  if (Object.keys(inIdb).length) cur.set(key, inIdb); if (Object.keys(inLs).length) ls[key] = JSON.stringify(inLs);
  const out = await sb.Core.Store.get('cards', {}); await sleep(10);
  const exp = {}; for (const w of words) { const a = inIdb[w], b = inLs[w]; if (a && b) exp[w] = (b.mod || 0) > (a.mod || 0) ? b : a; else if (a || b) exp[w] = a || b; }
  const hasBoth = Object.keys(inIdb).length && Object.keys(inLs).length;
  if (hasBoth) ok(JSON.stringify(Object.keys(out).sort()) === JSON.stringify(Object.keys(exp).sort()) && Object.keys(exp).every(w => out[w].mod === exp[w].mod), 'localStorage→IDB #' + i + ' hợp thẻ, giữ mod mới nhất: ' + JSON.stringify({ out, exp }).slice(0, 200));
  else if (Object.keys(inLs).length) ok(Object.keys(out).length === Object.keys(inLs).length, 'localStorage→IDB #' + i + ' không mất thẻ');
  if (Object.keys(inLs).length) ok(ls[key] === undefined && JSON.stringify([...Object.keys(cur.get(key) || {})].sort()) === JSON.stringify(Object.keys(hasBoth || !Object.keys(inIdb).length ? exp : { ...inIdb, ...inLs }).sort()), 'localStorage→IDB #' + i + ' dọn localStorage & ghi IDB đủ thẻ');
}
console.log(fails ? `✗ idb-migrate: ${fails} lỗi` : '✓ idb-migrate: migration vocaband→lexkite & localStorage→IndexedDB không mất dữ liệu'); if (fails) process.exitCode = 1;
