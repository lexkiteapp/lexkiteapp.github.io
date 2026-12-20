// Cổng ĐA TAB (ROADMAP-17-12 #24): hai tab cùng một trình duyệt dùng CHUNG kho dữ liệu (IndexedDB/chrome.storage) và chạy web/js/core.js THẬT.
// Hai tab thêm/sửa thẻ cùng lúc → không tab nào được đè mất thay đổi của tab kia (đọc–sửa–ghi chéo tab phải tuần tự qua Web Locks `navigator.locks`).
// Không dùng trình duyệt, chạy vài giây trong vm. Chạy: node scripts/test/multi-tab.mjs
import fs from 'node:fs';
import vm from 'node:vm';

let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const CORE = fs.readFileSync('web/js/core.js', 'utf8');
const mem = {};                                                   // kho dùng chung của 2 tab
const lockQ = new Map();                                          // Web Locks giả: mỗi tên một hàng đợi, giống trình duyệt thật (chung mọi tab)
const locks = { request: (name, cb) => { const p = (lockQ.get(name) || Promise.resolve()).then(() => cb({ name })); lockQ.set(name, p.catch(() => {})); return p; } };
const tick = () => new Promise(r => setImmediate(r));
function tab(withLocks) {
  const ls = {};
  const sb = {
    chrome: { storage: { local: { get: async k => { await tick(); return typeof k === 'string' ? (k in mem ? { [k]: structuredClone(mem[k]) } : {}) : structuredClone(mem); }, set: async o => { await tick(); Object.assign(mem, structuredClone(o)); }, remove: async k => { delete mem[k]; } }, onChanged: { addListener() {} } } },
    console: { log() {}, warn() {}, error() {} }, structuredClone, Promise, JSON, Date, Math, setTimeout, clearTimeout,
    localStorage: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; } },
    navigator: withLocks ? { onLine: true, locks } : { onLine: true },
    location: { hostname: 'lexkite.com', protocol: 'https:', hash: '', search: '' },
    document: { hidden: false, head: { appendChild() {} }, createElement: () => ({}), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} },
    addEventListener() {}, t: s => s, scrollY: 0, scrollTo() {}, requestAnimationFrame: f => f(),
  };
  sb.self = sb; sb.window = sb; sb.globalThis = sb; vm.createContext(sb); vm.runInContext(CORE, sb);
  return sb.Core;
}
const A = tab(true), B = tab(true);
await Promise.all([A.Cards.add({ word: 'alpha', meaning: 'a' }), B.Cards.add({ word: 'beta', meaning: 'b' })]);
let all = Object.keys(await A.Cards.all());
ok(all.includes('alpha') && all.includes('beta'), `2 tab thêm thẻ cùng lúc: cả 2 phải còn (có ${all.join(',') || 'không thẻ nào'})`);
await Promise.all([A.Cards.mutate(m => { m.alpha = { ...m.alpha, note: 'từ tab A' }; return m; }), B.Cards.mutate(m => { m.beta = { ...m.beta, note: 'từ tab B' }; return m; })]);
const m2 = await B.Cards.all();
ok(m2.alpha && m2.alpha.note === 'từ tab A' && m2.beta && m2.beta.note === 'từ tab B', '2 tab sửa 2 thẻ khác nhau cùng lúc: cả 2 bản sửa phải còn');
const N = 12; await Promise.all(Array.from({ length: N }, (_, i) => (i % 2 ? A : B).Cards.add({ word: 'w' + i, meaning: 'm' + i })));
all = Object.keys(await A.Cards.all());
ok(Array.from({ length: N }, (_, i) => 'w' + i).every(w => all.includes(w)), `${N} lượt thêm xen kẽ 2 tab: không mất thẻ nào (có ${all.length - 2}/${N})`);
const C0 = tab(false);   // trình duyệt không có Web Locks (cũ): vẫn chạy, không văng lỗi
await C0.Cards.add({ word: 'gamma', meaning: 'g' }); ok('gamma' in (await C0.Cards.all()), 'không có navigator.locks: vẫn ghi được thẻ');
if (fails) { console.error(`✗ multi-tab: ${fails} lỗi`); process.exit(1); }
console.log('✓ multi-tab: 2 tab ghi cùng lúc không đè nhau');
