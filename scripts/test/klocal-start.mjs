// Chạy THẬT đường KLocal.want() → start() của web/js/klocal.js và bản add-on extension/app/js/klocal.js (#2921).
// 30/11 (#2500): `await gpuDetect()` gọi một Promise như hàm → "TypeError: gpuDetect is not a function" ở mọi route, Add-on E2E đỏ,
// trong khi scripts/test/klocal.mjs (chỉ hàm thuần KLocalPolicy) vẫn xanh. Ở đây dựng DOM/Worker giả tối thiểu, gọi want('user')
// với/không WebGPU, trên trang web và trong add-on (khung kl.html): phải tới bước tạo worker/khung, không lỗi, không promise bị từ chối.
//   node scripts/test/klocal-start.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';

const FILES = ['web/js/klocal.js', 'extension/app/js/klocal.js'];
assert.equal(fs.readFileSync(FILES[0], 'utf8'), fs.readFileSync(FILES[1], 'utf8'), 'bản add-on lệch web/js/klocal.js – chạy bash scripts/build-extension.sh');

async function run(file, { ext, gpu }) {
  const made = [], errs = [], store = new Map(), on = new Set();
  const el = () => ({ hidden: false, style: {}, setAttribute() {}, remove() {}, contentWindow: { postMessage() {} } });
  const c = {
    Date, Math, JSON, DataView, ArrayBuffer, Float32Array, Promise, Map, Set, Error, TypeError, URL, console,
    setTimeout: () => 0, clearTimeout() {}, performance: { now: () => 0 },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    location: { protocol: ext ? 'chrome-extension:' : 'https:', origin: ext ? 'chrome-extension://abcdefghijklmnopabcdefghijklmnop' : 'https://lexkite.com', pathname: '/' },
    navigator: {
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36', deviceMemory: 8, hardwareConcurrency: 8, maxTouchPoints: 0,
      connection: { effectiveType: '4g' }, storage: { estimate: async () => ({ quota: 2 ** 34, usage: 0 }) },
      gpu: gpu ? { requestAdapter: async () => ({ features: new Set(['shader-f16']) }) } : undefined,
    },
    document: {
      hidden: false, body: { appendChild: e => made.push('frame:' + e.src) }, createElement: () => el(), querySelector: () => null,
      addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    },
    CustomEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } },
    addEventListener() {}, removeEventListener() {},
    Worker: class { constructor(u) { made.push('worker:' + u); } postMessage() {} terminate() {} },
  };
  c.self = c; vm.createContext(c);
  const onRej = e => errs.push(String(e && e.stack || e)); process.on('unhandledRejection', onRej); on.add(onRej);
  try {
    vm.runInContext(fs.readFileSync(file, 'utf8'), c, { filename: file });
    assert.ok(c.KLocal && typeof c.KLocal.want === 'function', `${file}: KLocal không nạp`);
    c.KLocal.want('user');
    for (let i = 0; i < 20 && !made.length; i++) await new Promise(r => setImmediate(r));
  } finally { await new Promise(r => setImmediate(r)); process.off('unhandledRejection', onRej); }
  return { made, errs, state: c.KLocal.state() };
}

const rows = [];
for (const file of FILES) for (const ext of [false, true]) for (const gpu of [false, true]) {
  const r = await run(file, { ext, gpu }), tag = `${file} ${ext ? 'add-on' : 'web'} ${gpu ? 'WebGPU' : 'không GPU'}`;
  assert.deepEqual(r.errs, [], `${tag}: start() ném lỗi (vd. gpuDetect không phải hàm)`);
  assert.equal(r.state, 'loading', `${tag}: start() phải tới bước nạp mô hình, đang '${r.state}'`);
  assert.deepEqual(r.made, [ext ? 'frame:https://lexkite.com/kl.html?o=' + encodeURIComponent('chrome-extension://abcdefghijklmnopabcdefghijklmnop') : 'worker:js/klocal-worker.js'], `${tag}: tạo đúng worker/khung`);
  rows.push(tag);
}
console.log(`✓ klocal-start: want('user') → start() chạy thật ${rows.length} cấu hình (web/add-on × WebGPU/không), tới bước nạp, 0 lỗi; bản add-on khớp web`);
