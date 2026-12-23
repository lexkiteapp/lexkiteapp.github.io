// 🛰️ Thuộc tính định tuyến fetch của service worker (web/sw.js) khi MẤT MẠNG / MẠNG CHẬM – chạy sw.js thật trong vm, Cache API + mạng + đồng hồ giả, kịch bản có hạt giống.
// Bất biến: phản hồi lấy từ bộ đệm phải là của ĐÚNG tài nguyên đang hỏi:
//  • cùng đường dẫn; có bản đúng cả chuỗi truy vấn thì trả đúng bản đó (không lấy bản ?khác cũ hơn);
//  • /api/*: chuỗi truy vấn LÀ tham số → không bao giờ trả phản hồi của truy vấn khác (trước đây ignoreSearch trả /api/ref?c=A cho /api/ref?c=B khi mạng chậm > 2,5 s);
//  • file JS/CSS/JSON không bao giờ nhận trang khung /app/ thay thế; mở trang (navigate) thì được.
// sw-storage.mjs kiểm trần dung lượng/LRU, api-nocache.mjs kiểm Authorization – file này kiểm "trả đúng thứ đã hỏi". Chạy: node scripts/test/sw-route-props.mjs
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; if (fails <= 10) console.log('✗', m); } };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), int = k => Math.floor(R() * k), pick = a => a[int(a.length)];
const O = 'https://lexkite.com', SRC = fs.readFileSync(new URL('../../web/sw.js', import.meta.url), 'utf8');
const tick = () => new Promise(r => setImmediate(r)), settle = async () => { for (let i = 0; i < 6; i++) await tick(); };

function world() {
  const store = new Map(), key = r => (typeof r === 'string' ? new URL(r, O).href : r.url), bare = u => u.split('?')[0];
  const find = (m, r, o) => { const k = key(r); if (m.has(k)) return k; if (o && o.ignoreSearch) for (const u of m.keys()) if (bare(u) === bare(k)) return u; };
  const cacheOf = name => { const m = store.get(name) || (store.set(name, new Map()), store.get(name)); return {
    match: async (r, o) => { const k = find(m, r, o); return k ? new Response(m.get(k)) : undefined; }, put: async (r, res) => { const k = key(r); m.delete(k); m.set(k, await res.text()); },
    add: async r => { m.set(key(r), 'net:' + key(r)); }, addAll: async rs => { for (const r of rs) m.set(key(r), 'net:' + key(r)); }, keys: async () => [...m.keys()].map(url => ({ url })), delete: async r => m.delete(key(r)) }; };
  const caches = { open: async x => cacheOf(x), keys: async () => [...store.keys()], delete: async x => store.delete(x), has: async x => store.has(x),
    match: async (r, o) => { for (const m of store.values()) { const k = find(m, r, o); if (k) return new Response(m.get(k)); } } };
  const h = {}, self = { registration: { scope: O + '/app/' }, addEventListener: (t, f) => { h[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const net = { mode: 'ok', pending: [] }, timers = [];
  const fetch = r => { const u = key(r), res = () => new Response('net:' + u, { status: 200, headers: { 'content-type': /\.js$/.test(bare(u)) ? 'text/javascript' : 'application/json' } });
    if (net.mode === 'offline') return Promise.reject(new TypeError('offline')); if (net.mode === 'slow') return new Promise(ok2 => net.pending.push(() => ok2(res()))); return Promise.resolve(res()); };
  vm.runInNewContext(SRC, { self, caches, fetch, location: new URL(O + '/app/'), URL, Headers, Request: class { constructor(u) { this.url = key(u); } }, Response, console,
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: id => { if (timers[id - 1]) timers[id - 1].f = null; } });
  const get = async (url, mode = 'cors') => { let p; const ev = { request: { url: new URL(url, O).href, method: 'GET', mode, headers: new Headers() }, waitUntil() {}, respondWith: x => { p = x; } };
    h.fetch(ev); if (!p) return { passthrough: true };
    let body, done = false; Promise.resolve(p).then(async r => { body = r && r.type !== 'error' && r.status === 200 ? await r.text() : null; done = true; }, () => { body = null; done = true; });
    await settle(); for (const t of timers.splice(0)) if (t.f) t.f(); await settle();                 // mạng chậm: đồng hồ 2,5 giây nổ → nhánh dự phòng
    for (const f of net.pending.splice(0)) f(); await settle();                                        // rồi mạng mới trả lời
    return { body, done }; };
  return { get, net, store };
}

const PATHS = ['/api/ref', '/api/league', '/api/notices', '/data/say.json', '/data/pack.json', '/js/extra.js', '/js/pron/sounds.js', '/app/', '/app/index.html'];
const QS = ['', '?c=aaaa1111', '?c=bbbb2222', '?lang=vi', '?lang=en', '?v=1', '?v=2', '?utm_source=x'];
let fromCache = 0, apiMiss = 0;
for (let trial = 0; trial < 300; trial++) {
  const w = world(), seen = new Set();
  for (let i = 0, k = 3 + int(14); i < k; i++) { const u = pick(PATHS) + pick(QS); w.net.mode = 'ok'; const r = await w.get(u, u.startsWith('/app/') ? 'navigate' : 'cors'); if (!r.passthrough) seen.add(new URL(u, O).href); } // lúc có mạng: lấp bộ đệm
  for (let i = 0; i < 8; i++) {
    const path = pick(PATHS), u = path + pick(QS), full = new URL(u, O).href, nav = path.startsWith('/app/') && int(4) > 0, mode = pick(['offline', 'slow']);
    w.net.mode = mode; const r = await w.get(u, nav ? 'navigate' : 'cors'); if (r.passthrough) continue;
    const tag = `#${trial} ${mode} ${nav ? 'navigate ' : ''}${u}`;
    ok(r.done, `${tag}: luôn có phản hồi (không treo)`);
    if (r.body == null) { if (path.startsWith('/api/')) apiMiss++; ok(!seen.has(full), `${tag}: đã có đúng bản này trong bộ đệm mà không trả`); continue; }
    const src = r.body.replace(/^net:/, ''), sameRes = src.split('?')[0] === full.split('?')[0];
    if (src !== full || mode === 'offline') fromCache++;
    ok(sameRes || (nav && src === O + '/app/'), `${tag}: nhận phản hồi của ${src} (khác tài nguyên; chỉ mở trang mới được nhận khung /app/)`);
    if (seen.has(full)) ok(src === full, `${tag}: có đúng bản trong bộ đệm nhưng nhận ${src}`);
    if (path.startsWith('/api/')) ok(src === full, `${tag}: /api trả phản hồi của TRUY VẤN KHÁC (${src})`);
  }
}
ok(fromCache > 300 && apiMiss > 20, `kịch bản đủ đa dạng (${fromCache} lần trả từ bộ đệm, ${apiMiss} lần /api không có bản đúng → không trả bừa)`);
console.log(fails ? `✗ sw-route-props: ${fails}/${n} lỗi` : `✓ sw-route-props: ${n} kiểm tra – offline/mạng chậm luôn trả đúng tài nguyên đã hỏi`);
process.exit(fails ? 1 : 0);
