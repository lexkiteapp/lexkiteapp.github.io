// Phiên học ngoại tuyến (D13, docs/plans/dispatch-queue.md): trang cất sẵn file của phiên HÔM NAY + NGÀY MAI, SW giữ trong 'lk-sess'.
//  1) web/sw.js chạy thật trong vm (Cache API giả): op 'session' chỉ nhận JS/CSS cùng nguồn + audio CDN + ảnh vimg; ảnh vào lk-vimg; trần 6 MB;
//     file đã có ở cache khác → chép, không gọi mạng; lượt sau thay mới (file không còn trong danh sách bị xóa); đổi phiên bản giữ lk-sess
//  2) web/js/audio-offline.js sessionUrls: thẻ đến hạn tới hết NGÀY MAI (không lấy ngày kia), thẻ mới kế tiếp, JS màn ôn/luyện (App.sessFiles)
//  3) web/js/audio.js: không chạy trên mạng di động / tiết kiệm dữ liệu / 2g / ngoại tuyến, 1 lần/ngày, có công tắc tắt
//  4) sync.js: ngoại tuyến không gọi mạng – push giữ dirty (hàng đợi gửi lại), pull đặt needPull → 'online' kéo + gộp + đẩy
//  5) đo: off_pre / off_done có trong HAB_EV (functions/api/hit.js), sự kiện lúc ngoại tuyến vào hàng đợi gửi bù (plan.js habQ)
import fs from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './lib/app-src.mjs';

let bad = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const rd = f => fs.readFileSync(f, 'utf8');
const SW = rd('web/sw.js');
const tick = () => new Promise(r => setImmediate(r));
const O = 'https://lexkite.com';

function boot(seed = {}) {
  const store = new Map(), key = r => (typeof r === 'string' ? new URL(r, O).href : r.url);
  const mk = n => { const m = new Map(); store.set(n, m); return m; };
  for (const [n, es] of Object.entries(seed)) { const m = mk(n); for (const u of es) m.set(new URL(u, O).href, 'seed'); }
  const open = n => { const m = store.get(n) || mk(n); return {
    match: async r => (m.has(key(r)) ? new Response(m.get(key(r))) : undefined),
    put: async (r, res) => { const k = key(r), v = await res.text(); m.delete(k); m.set(k, v); },
    add: async r => { m.set(key(r), 'shell'); }, delete: async r => m.delete(key(r)), keys: async () => [...m.keys()].map(url => ({ url })),
  }; };
  const caches = { open: async n => open(n), has: async n => store.has(n), delete: async n => store.delete(n), keys: async () => [...store.keys()],
    match: async r => { for (const m of store.values()) if (m.has(key(r))) return new Response(m.get(key(r))); } };
  const h = {}, net = { urls: [] };
  const fetch = async r => { const u = key(r); net.urls.push(u); return new Response(/big/.test(u) ? 'x'.repeat(4 * 1048576) : 'net:' + u, { status: /missing/.test(u) ? 404 : 200 }); };
  const self = { registration: { scope: O + '/app/', periodicSync: null }, addEventListener: (t, f) => { h[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  vm.runInNewContext(SW, { self, caches, fetch, location: new URL(O + '/app/'), URL, Request: class { constructor(u) { this.url = key(u); } }, Response, setTimeout, clearTimeout, console });
  const fire = async (type, ev = {}) => { const ps = []; ev.waitUntil = p => ps.push(p); ev.respondWith = () => {}; h[type](ev); await Promise.all(ps); for (let i = 0; i < 5; i++) await tick(); };
  const session = async urls => { let out; await fire('message', { data: { type: 'lk-offline', op: 'session', urls }, ports: [{ postMessage: x => { out = x; } }] }); return out; };
  const has = (c, u) => !!store.get(c) && store.get(c).has(new URL(u, O).href);
  return { store, fire, session, net, has, n: c => (store.get(c) ? store.get(c).size : 0) };
}

{ // 1) SW
  const A = 'https://audio.lexkite.com/audio/w/abc.mp3', IMG = 'https://media.lexkite.com/vimg/0123456789abcdef.avif';
  const S = boot({ 'lexkite-0': ['/h/js/study.0123456789.js'] });
  const r = await S.session([O + '/h/js/study.0123456789.js', O + '/js/tsl.js', O + '/css/lazy-ui.css', A, IMG, 'https://evil.example/x.js', O + '/data/lex/01.json', O + '/data/words.js', O + '/js/missing.js', 42]);
  ok(r && r.n === 5 && r.maxMb === 6, `op session trả kết quả (${r && r.n} file, trần ${r && r.maxMb} MB)`);
  ok(S.has('lk-sess', '/js/tsl.js') && S.has('lk-sess', '/css/lazy-ui.css') && S.has('lk-sess', A), 'JS/CSS màn ôn + audio từ vào lk-sess');
  ok(S.has('lk-vimg', IMG) && !S.has('lk-sess', IMG), 'ảnh từ vựng vào lk-vimg (nhánh ảnh chỉ đọc cache đó)');
  ok(!S.net.urls.some(u => /evil|\/data\//.test(u)) && !S.has('lk-sess', '/data/words.js') && !S.has('lk-sess', 'https://evil.example/x.js'), 'không tải file khác nguồn lạ / mảnh kho từ (IndexedDB lo)');
  ok(!S.net.urls.includes(O + '/h/js/study.0123456789.js') && S.has('lk-sess', '/h/js/study.0123456789.js'), 'file đã có ở cache khung → chép sang, không gọi mạng');
  ok(!S.has('lk-sess', '/js/missing.js'), 'không cất phản hồi lỗi (404)');
  const r2 = await S.session([O + '/js/tsl.js', O + '/js/big1.js', O + '/js/big2.js', A]);
  ok(S.has('lk-sess', '/js/big1.js') && !S.has('lk-sess', '/js/big2.js') && r2.bytes <= 6 * 1048576, `trần 6 MB: dừng thêm khi vượt (${(r2.bytes / 1048576).toFixed(1)} MB)`);
  ok(!S.has('lk-sess', '/css/lazy-ui.css') && S.has('lk-sess', '/js/tsl.js'), 'lượt sau thay mới: file không còn trong phiên bị xóa');
  S.store.set('lexkite-0-old', new Map());
  await S.fire('activate');
  ok(S.store.has('lk-sess') && !S.store.has('lexkite-0-old'), 'đổi phiên bản: giữ lk-sess (audio/ảnh vẫn dùng được), xóa cache khung cũ');
  // Kiểm đột biến 21/12: op 'add' (gói ngoại tuyến) bỏ danh sách host vẫn qua mọi cổng → SW tải + cất file từ host bất kỳ theo lời trang
  const T = boot();
  T.store.set('lk-offline', new Map([[O + '/__offline', JSON.stringify({ voice: 'us', total: 0, done: 0, bytes: 0, fail: 0, lesson: [] })]]));
  const BAD = ['https://evil.example/a.mp3', 'https://audio.lexkite.com.evil.example/a.mp3', 'http://audio.lexkite.com/audio/l/a.mp3', 'https://audio.lexkite.com/audio/l/a.js', O + '/api/sync?x=.mp3', 7, null];
  await T.fire('message', { data: { type: 'lk-offline', op: 'add', urls: [A, ...BAD] }, ports: [{ postMessage() {} }] });
  ok(T.net.urls.includes(A) && T.has('lk-offline', A), "op add: audio bài học từ CDN của Lexkite vào lk-offline");
  ok(T.net.urls.filter(u => u !== A).length === 0 && T.n('lk-offline') === 2, `op add: chỉ nhận .mp3 https từ audio.lexkite.com / lexkiteapp.github.io (đã gọi: ${T.net.urls.filter(u => u !== A).join(', ') || 'không'})`);
}

{ // 2) audio-offline.js sessionUrls
  const now = Date.now(), end = new Date(); end.setHours(23, 59, 59, 999);
  const card = (word, due, reps = 1) => ({ word, vi: 'nghĩa', pos: 'n', srs: { reps, due, last: reps ? now - 864e5 : 0 } });
  const cards = { a: card('alpha', now - 1000), b: card('beta', +end + 3600e3), c: card('gamma', +end + 2 * 864e5 + 3600e3), d: card('delta', 0, 0) };
  const g = { App: { state: { cards, settings: { dailyNew: 5, accent: 'en-GB' } }, sessFiles: async () => ['h/js/study.0123456789.js', 'css/lazy-ui.css'] },
    Core: { Cards: { newToday: (m, s) => (s.dailyNew === 10 ? Object.values(m).filter(c => !c.srs.reps) : []) } },
    audioUrls: k => ['https://audio.lexkite.com/audio/w/' + k + '.mp3'], LKAudio: { fnv36: s => s.split('|')[1] } };
  g.document = { baseURI: O + '/' };
  const ctx = { self: g, document: g.document, location: { href: O + '/app/' }, URL, navigator: {}, localStorage: { setItem() {}, removeItem() {} }, Promise, Object, Array, Set, Date, Math };
  vm.runInNewContext(rd('web/js/audio-offline.js'), ctx);
  const urls = await g.LKOffline.sessionUrls('en-GB');
  const w = urls.filter(u => /\.mp3$/.test(u)).map(u => u.split('/').pop().replace('.mp3', ''));
  ok(w.includes('alpha') && w.includes('beta'), 'thẻ đến hạn hôm nay + ngày mai có audio trong phiên');
  ok(!w.includes('gamma'), 'thẻ đến hạn ngày kia không tải (chỉ hôm nay + ngày mai)');
  ok(w.includes('delta'), 'thẻ mới kế tiếp (2 × số từ mới/ngày) có trong phiên');
  ok(urls[0] === O + '/h/js/study.0123456789.js' && urls.includes(O + '/css/lazy-ui.css'), 'JS/CSS màn ôn/luyện đi trước (mở được màn khi ngoại tuyến)');
}

{ // 3) audio.js – điều kiện chạy
  const A = rd('web/js/audio.js'), m = /const sessOk = \(\) => \{([\s\S]*?)\};\n/.exec(A), body = m ? m[1] : '';
  ok(/!cn\.saveData/.test(body) && /cn\.type !== 'cellular'/.test(body) && /2g\$/.test(body), 'không tải trước trên mạng di động / tiết kiệm dữ liệu / 2g');
  ok(/navigator\.onLine !== false/.test(body) && /offline\.supported\(\)/.test(body), 'không chạy khi ngoại tuyến / không có SW (add-on)');
  ok(/lk\.sess'\) === '0'/.test(body) && /sess_pre === false/.test(body), "kill switch: lk.sess = '0' hoặc config sess_pre = false");
  ok(/lk\.sessDay'\) === sessDay\(\)/.test(body) && /localStorage\.setItem\('lk\.sessDay', sessDay\(\)\)/.test(A), '1 lần/ngày (ghi ngày chỉ khi SW trả kết quả)');
  ok(/FREE_MIN = 50 \* 1048576/.test(rd('web/js/audio-offline.js')) && /skip: 'quota'/.test(rd('web/js/audio-offline.js')), 'còn < 50 MB chỗ lưu → bỏ (không vượt hạn mức)');
}

{ // 4) sync.js hàng đợi gửi lại
  const Y = rd('web/js/sync.js'), push0 = (/async function push0\(\) \{([\s\S]*?)\n  \}\n/.exec(Y) || [])[1] || '', pull0 = (/async function pullMerge0\(opt = \{\}\) \{([\s\S]*?)\n  \}\n/.exec(Y) || [])[1] || '';
  ok(/if \(offline\(\)\) return netFail\(/.test(push0) && push0.indexOf('offline()') < push0.indexOf('await api('), 'push ngoại tuyến: không gọi API, dirty giữ nguyên (chỉ xóa khi gửi thành công)');
  ok(/if \(offline\(\)\) \{ needPull = true; return netFail\(/.test(pull0) && pull0.indexOf('offline()') < pull0.indexOf('await api('), 'kéo ngoại tuyến: needPull = true → có mạng kéo + gộp TRƯỚC khi đẩy');
  ok(/addEventListener\('online', \(\) => \{[^\n]*needPull \|\| dirty \|\| netT[^\n]*needPull \? pullMerge/.test(Y), "sự kiện 'online': còn việc chờ → kéo (nếu cần) rồi đẩy");
}

{ // 5) đo
  const H = rd('functions/api/hit.js'), P = rd('web/js/plan.js'), APP = appSrc();
  ok(/const HAB_EV = \[[^\]]*'off_pre', 'off_done'/.test(H), "hit.js HAB_EV nhận off_pre / off_done");
  ok(/hab\('plan_done'\); if \(navigator\.onLine === false\) hab\('off_done'\)/.test(APP), 'xong kế hoạch lúc ngoại tuyến → off_done');
  ok(/if \(navigator\.onLine === false\) return habQ\(ev, 1\)/.test(P) && /addEventListener\('online', \(\) => habQ\(\)\)/.test(P), 'sự kiện đo lúc ngoại tuyến → hàng đợi, gửi bù khi có mạng');
}

if (bad) { console.error(`✗ sw-session: ${bad} lỗi`); process.exit(1); }
console.log('✓ sw-session: phiên ngoại tuyến hôm nay + ngày mai');
