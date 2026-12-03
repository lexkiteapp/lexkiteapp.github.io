// Audit 3/12: (P1-3) service worker không bao giờ cất/đưa phản hồi của request có Authorization từ cache (lộ dữ liệu người đăng nhập
// trên máy dùng chung); (P1-6) /api/i18nfix công khai được đệm ở biên → 1000 lượt gọi dồn chỉ đọc D1 1 lần/TTL.
import fs from 'node:fs';
import vm from 'node:vm';
let bad = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const tick = () => new Promise(r => setImmediate(r));

{ // P1-3: chạy web/sw.js thật trong vm với Cache API giả
  const O = 'https://lexkite.com', store = new Map(), key = r => (typeof r === 'string' ? new URL(r, O).href : r.url);
  const open = n => { const m = store.get(n) || (store.set(n, new Map()), store.get(n)); return { match: async r => (m.has(key(r)) ? new Response(m.get(key(r))) : undefined), put: async (r, res) => { m.set(key(r), await res.text()); }, add: async r => { m.set(key(r), 's'); }, delete: async r => m.delete(key(r)), keys: async () => [...m.keys()].map(url => ({ url })) }; };
  const caches = { open: async n => open(n), keys: async () => [...store.keys()], delete: async n => store.delete(n), has: async n => store.has(n), match: async r => { for (const m of store.values()) if (m.has(key(r))) return new Response(m.get(key(r))); } };
  const h = {}, self = { registration: { scope: O + '/app/' }, addEventListener: (t, f) => { h[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  let netUp = true;
  const fetch = async r => { if (!netUp) throw new TypeError('offline'); return new Response('net:' + key(r), { status: 200, headers: { 'content-type': 'application/json' } }); };
  vm.runInNewContext(fs.readFileSync('web/sw.js', 'utf8'), { self, caches, fetch, location: new URL(O + '/app/'), URL, Headers, Request: class { constructor(u) { this.url = key(u); } }, Response, setTimeout, clearTimeout, console });
  const get = async (url, headers) => { let used = false; const ps = []; const ev = { request: { url: new URL(url, O).href, method: 'GET', mode: 'cors', headers: new Headers(headers || {}) }, waitUntil: p => ps.push(p), respondWith: () => { used = true; } }; h.fetch(ev); await Promise.all(ps); for (let i = 0; i < 10; i++) await tick(); return used; };
  const cached = () => [...store.values()].some(m => [...m.keys()].some(u => /\/api\//.test(u)));
  ok(!(await get('/api/notices?lang=vi', { Authorization: 'Bearer A' })), 'SW không chặn /api/notices có Authorization (trình duyệt tự đi mạng)');
  ok(!(await get('https://lexkite.com/api/ref', { Authorization: 'Bearer A' })), 'SW không chặn /api/* khác nguồn có Authorization (app/add-on gọi lexkite.com)');
  ok(!(await get('/data/x.json', { Authorization: 'Bearer A' })), 'SW không chặn request mang Authorization dù không phải /api/');
  ok(!cached(), 'không có phản hồi /api/* có Authorization nào nằm trong cache SW');
  ok(await get('https://lexkite.com/api/notices?lang=vi'), '/api/* công khai (không Authorization) vẫn qua SW → offline có cache/503 (hồi quy mobile-qa, landing-routing)');
  ok(await get('/js/app.js'), 'file tĩnh vẫn qua SW (cache offline giữ nguyên)');
  netUp = false;
}

{ // P1-6: /api/i18nfix đệm ở biên
  const mod = await import('../../functions/api/i18nfix.js');
  const mem = new Map(); let q = 0;
  globalThis.caches = { default: { match: async k => { const v = mem.get(k.url); return v ? new Response(v.body, { headers: v.h }) : undefined; }, put: async (k, r) => { mem.set(k.url, { body: await r.text(), h: Object.fromEntries(r.headers) }); } } };
  const env = { DB: { prepare: () => ({ all: async () => { q++; return { results: [{ lang: 'en', key: 'Xin chào', val: 'Hello' }] }; } }) } };
  const ps = [];
  const call = i => mod.onRequestGet({ env, request: new Request(`https://lexkite.com/api/i18nfix?x=${i}`), waitUntil: p => ps.push(p) });
  const first = await call(0); await Promise.all(ps);
  ok((await first.json())['Xin chào'].en === 'Hello', 'trả đúng bản dịch');
  ok(/max-age=\d+/.test(first.headers.get('Cache-Control') || '') && mod.TTL >= 300, `Cache-Control công khai, TTL ${mod.TTL}s ≥ 300`);
  for (let i = 1; i <= 1000; i++) await call(i);
  ok(q === 1, `1000 lượt gọi thêm (query khác nhau) → D1 chỉ đọc ${q} lần (cần 1)`);
  delete globalThis.caches;
  const noCache = await mod.onRequestGet({ env, request: new Request('https://lexkite.com/api/i18nfix'), waitUntil: () => {} });
  ok(noCache.status === 200, 'không có Cache API (môi trường khác) → vẫn trả 200');
}
if (bad) { console.error(`✗ api-nocache: ${bad} lỗi`); process.exit(1); }
console.log('✓ api-nocache');
