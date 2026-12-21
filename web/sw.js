/* Service worker của app học. App ở /app/ (đăng ký: register('/sw.js', { scope: '/app/' })); / và /<lang>/ là trang giới thiệu tĩnh.
 * CÙNG FILE này còn chạy cho bản cài CŨ có phạm vi "/" (trước 10/2026 app nằm ở /): trình duyệt tự cập nhật sw.js cho đăng ký cũ
 * → LEGACY = true: xóa cache khung app cũ (giữ dữ liệu: lk-meta nhắc học, lk-audio, cache hiện hành dùng chung với /app/),
 * không bao giờ trả app cũ ở "/", chỉ khi MẤT MẠNG mở "/" hoặc "/index.html" (PWA cài cũ có start_url "/index.html#/home",
 * iOS không cập nhật start_url) thì chuyển hướng sang /app/ (đã có trong cache của /app/) → vẫn học offline được.
 * Dữ liệu học (IndexedDB, localStorage) thuộc nguồn lexkite.com, không phụ thuộc phạm vi SW → không mất. Test: scripts/test/landing-routing.mjs */
const CACHE = 'lexkite-0'; // CỐ ĐỊNH – đừng bump tay: build (scripts/build-web.sh) gắn hash nội dung → lexkite-0-<hash> (scripts/lib/sw-version.mjs)
const APP = '/app/';
const LEGACY = new URL(self.registration.scope).pathname === '/';
// Chỉ phần lõi (các file trong app/index.html) – phần nặng tải khi cần từ CDN và được lưu lại lúc dùng
const SHELL = ['/app/', '/css/style.css', '/js/heal.js', '/js/ads.js', '/js/kit.js', '/js/characters.js', '/js/teacher-slot.js', '/js/audio.js', '/js/i18n.js', '/js/data.js', '/js/target.js', '/js/core.js', '/js/dictionary.js', '/js/game.js', '/js/ui.js', '/js/exit-guard.js', '/js/app.js', '/js/study.js', '/js/path.js', '/js/plan.js', '/js/hubs.js', '/js/phrases.js', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png'];
const KEEP = k => k === CACHE || k === 'lk-meta' || k === AUDIO || k === VIMG || k === OFFLINE || k === SESS; // dữ liệu người dùng & cache dùng chung – không bao giờ xóa khi dọn

self.addEventListener('install', e => {
  if (LEGACY) { e.waitUntil(self.skipWaiting()); return; } // bản cũ: thay ngay, không cache gì
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))  /* cache:'reload' – bỏ qua bộ nhớ đệm HTTP, không bao giờ cất nhầm file cũ */)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP(k)).map(k => caches.delete(k))))
    .then(() => (LEGACY ? null : Promise.all([trimAudio(), trimVimg()]))) // máy cài cũ (FIFO/không trần) → về trần ngay khi lên bản này
    .then(() => LEGACY && self.registration.periodicSync ? self.registration.periodicSync.unregister('vb-daily').catch(() => {}) : null) // nhắc học chạy ở đăng ký /app/ – tránh nhắc 2 lần
    .then(() => self.clients.claim()));
});
// HTML/JS/CSS: lấy bản mới từ mạng (chờ tối đa 2,5 giây) → không bao giờ trộn file cũ với file mới; offline thì dùng cache.
// Ảnh/icon: lấy từ cache ngay.
// Âm thanh lưu riêng, tối đa 2000 file gần nhất (~40 MB) – nghe lại tức thì, offline được, không gọi lại Worker audio.lexkite.com
// (Worker = lượt tính hạn mức 100k/ngày – docs/CAPACITY.md §Kiến trúc A3; trước 600 file → người học nhiều bị đẩy ra rồi tải lại)
const AUDIO = 'lk-audio', AUDIO_MAX = 2000;
// Trần + LRU dùng chung: keys() theo thứ tự ghi → mục trúng được ghi lại (touch, thành mới nhất), vượt trần thì xóa cũ nhất.
// cap(): gộp các lượt dọn chồng nhau (mở app = hàng chục put cùng lúc → 1 lượt dọn + 1 lượt bù cuối), không bao giờ ném lỗi.
// touched: mỗi URL làm mới LRU 1 lần giữa 2 lượt xóa của cache đó (mở app ~40 file trúng cache ≠ 40 lần xóa+ghi mỗi lần mở) – có xóa thì
// thứ tự lại quan trọng → quên hết, lần trúng sau ghi lại (SW sống lâu vẫn LRU đúng; test sw-storage "file dùng mỗi ngày").
const touched = {};
const cap = (name, max, keep) => { let busy = null, again = false;
  const go = () => { if (busy) { again = true; return busy; }
    busy = caches.open(name).then(c => c.keys().then(ks => { ks = keep ? ks.filter(k => !keep(k)) : ks; const old = ks.slice(0, Math.max(0, ks.length - max)); if (old.length) touched[name] = new Set(); return Promise.all(old.map(k => c.delete(k))); }))
      .catch(() => {}).then(() => { busy = null; if (again) { again = false; return go(); } });
    return busy; };
  return go; };
const touch = (name, req) => { const u = req.url || String(req), t = touched[name] || (touched[name] = new Set()); if (t.has(u)) return Promise.resolve(); t.add(u);
  return caches.open(name).then(c => c.match(req).then(h => h && c.delete(req).then(() => c.put(req, h)))).catch(() => {}); };
const bg = (e, p) => { try { e.waitUntil(p); } catch (x) { /* sự kiện đã xong – việc nền vẫn chạy */ } return p; };
const trimAudio = cap(AUDIO, AUDIO_MAX);
// Ảnh minh họa từ vựng (media.lexkite.com/vimg/<băm>[@2x].avif|webp, ≤ 6 KB, immutable): lưu khi xem, LRU 800 ảnh (~5 MB) – offline được (docs/LEXICON.md § Ảnh minh họa)
// LRU: keys() theo thứ tự ghi → trúng cache thì xóa + ghi lại (thành mới nhất), vượt trần thì xóa cũ nhất.
const VIMG = 'lk-vimg', VIMG_MAX = 800, VIMG_RE = /^\/vimg\/[0-9a-f]{16}(@2x)?\.(avif|webp)$/;
const trimVimg = cap(VIMG, VIMG_MAX);
const vimgFetch = e => caches.open(VIMG).then(c => c.match(e.request).catch(() => undefined).then(hit => {
  if (hit) { bg(e, touch(VIMG, e.request)); return hit; } // làm mới thứ tự LRU
  return fetch(e.request).then(r => { if (r.ok) { const x = r.clone(); bg(e, c.put(e.request, x).then(trimVimg).catch(() => {})); } return r; });
}), () => fetch(e.request)); // không mở được cache → đi mạng
// Cache khung app (CACHE): SHELL luôn giữ; phần runtime (JS/CSS băm, ảnh, gói nội dung /cpack/, file lexkite.com, trang đã mở) LRU tối đa RT_MAX mục.
// Trước: không trần – mọi file từng mở nằm lại tới lần đổi phiên bản (đo 7 ngày học: scripts/test/storage-audit.mjs, docs/PERF-SCROLL.md › Lưu trữ).
// Đổi phiên bản → activate xóa cả cache cũ (KEEP chỉ giữ CACHE hiện hành + dữ liệu người dùng). Test: scripts/test/sw-storage.mjs
const RT_MAX = 400, SHELL_SET = new Set(SHELL.map(u => new URL(u, location.origin).href));
// Từ điển giao diện (js/i18n/<ngôn ngữ>.js): KHÔNG nằm trong SHELL (người dùng vi không bao giờ tải – trước đây en.js 28 KB gz cài sẵn cho mọi máy, D12-2);
// i18n.js tự nạp lại khi SW vừa nắm trang lần đầu → vào cache runtime và GHIM ở đây (không bị LRU đẩy ra) → giao diện ≠ vi mở offline được, kể cả fr/ja… (trước chỉ en). Test: sw-storage.
const I18N_CORE = /\/js\/i18n\/[\w-]+\.js$/;
const trimRt = cap(CACHE, RT_MAX, k => SHELL_SET.has(k.url) || I18N_CORE.test(new URL(k.url).pathname));
const putRt = (e, res) => bg(e, caches.open(CACHE).then(x => x.put(e.request, res)).then(trimRt).catch(() => {}));
// Safari/WebKit: Cache Storage đôi khi lỗi nội bộ ("Cache API operation failed: Internal error") → coi như chưa có trong cache, đi mạng; không để respondWith nhận promise bị từ chối (trang hỏng tải)
const cmatch = (r, o) => caches.match(r, o).catch(() => undefined);
const HASHED = /^\/h\/(.+)\.[0-9a-f]{10}(\.(?:js|css))$/; // bản băm của scripts/build-hash.mjs → đường dẫn gốc: '/$1$2'
const STATIC = /\.(png|svg|jpg|jpeg|webp|avif|ico|woff2?|mp3)$|^\/cpack\/.+\.[0-9a-f]{10}\.js$/; // + gói nội dung /cpack/ (tên theo mã băm → cache-first, offline chạy lại bài đã mở) // âm thanh đặt tên theo nội dung → không bao giờ đổi
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (LEGACY) { // phạm vi "/" (bản cài cũ): mọi thứ đi mạng như không có SW; riêng mở "/" khi mất mạng → app trong cache /app/
    if (e.request.mode === 'navigate' && url.origin === location.origin && (url.pathname === '/' || url.pathname === '/index.html'))
      e.respondWith(fetch(e.request).catch(() => cmatch(APP, { ignoreSearch: true }).then(r => r ? Response.redirect(new URL(APP, location.origin).href, 302) : Response.error())));
    return;
  }
  // Proxy từ điển/dịch máy (cùng nguồn trên lexkite.com, hoặc https://lexkite.com/... từ app di động/127.0.0.1): SW KHÔNG đụng vào – trình duyệt tự đi
  // mạng + bộ đệm HTTP (Cache-Control của functions/api/dictlookup.js), AbortController của máy khách hủy thẳng request. Các nhánh dưới ép no-cache
  // (thêm lượt Functions), cất mọi lượt tra vào CACHE, dự phòng ignoreSearch có thể trả nhầm mục của TỪ KHÁC, và request qua SW bị treo quá 30 s
  // khi máy khách đã hủy (font audit 1/11: networkidle không bao giờ đạt ở #/review, #/practice/learn).
  if (url.pathname === '/api/dictlookup') return;
  // Request mang Authorization (phản hồi riêng của người đăng nhập: notices, push cfg, ref, watch…): KHÔNG BAO GIỜ đi qua cache SW, không được trả cho người khác
  // trên máy dùng chung khi offline/chậm (audit 3/12 P1-3). Trình duyệt tự đi mạng. /api/* công khai (không Authorization) vẫn theo nhánh dưới: offline → cache/503.
  if (e.request.headers && e.request.headers.has && e.request.headers.has('Authorization')) return;
  // App/add-on gọi file từ lexkite.com (khác nguồn): lấy mạng trước, lưu lại để dùng khi offline
  if (e.request.method === 'GET' && url.origin !== location.origin && (url.hostname === 'lexkite.pages.dev' || url.hostname === 'lexkite.com')) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') putRt(e, r.clone()); return r; }).catch(() => cmatch(e.request)).then(r => r || new Response('', { status: 503, statusText: 'offline' }))); // không có trong cache → phản hồi 503 hợp lệ (không để respondWith nhận undefined; Response.error() làm WebKit báo lỗi console)
    return;
  }
  // Âm thanh trên CDN riêng (tên file theo nội dung, không bao giờ đổi): có sẵn thì phát ngay, nghe được cả khi offline
  if (e.request.method === 'GET' && /^(audio\.lexkite\.com|lexkiteapp\.github\.io)$/.test(url.hostname) && /\.mp3$/.test(url.pathname)) {
    // Worker lỗi (mạng/5xx) → thử Pages kho media m2 rồi gốc cũ (dự phòng 1 bản phát hành, docs/STORAGE.md); lưu dưới URL gốc để lần sau trúng cache
    const alt = url.hostname === 'audio.lexkite.com' ? ['https://lexkiteapp.github.io/lexkite-media-2', 'https://lexkiteapp.github.io'].map(o => o + url.pathname) : [];
    const get = (i = -1) => fetch(i < 0 ? e.request : alt[i], i < 0 ? undefined : { mode: 'cors' }).then(r => (r.status >= 500 && i + 1 < alt.length ? get(i + 1) : r), err => (i + 1 < alt.length ? get(i + 1) : Promise.reject(err)));
    e.respondWith(cmatch(e.request).then(hit => (hit ? (bg(e, touch(AUDIO, e.request)), hit) : get().then(r => { if (r.ok) { const c = r.clone(); bg(e, caches.open(AUDIO).then(x => x.put(e.request, c)).then(trimAudio).catch(() => {})); } return r; }))));
    return;
  }
  if (e.request.method === 'GET' && url.hostname === 'media.lexkite.com' && VIMG_RE.test(url.pathname)) {
    e.respondWith(vimgFetch(e));
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API từ điển luôn đi mạng
  if (url.pathname.startsWith('/data/lex/')) return; // mảnh kho từ: immutable + IndexedDB (lex.js)
  if (url.pathname.endsWith('.mp4')) return; // clip (giáo viên ảnh): trình duyệt cần Range/206 – SW không cache/không trả 200 thay 206 (Safari vỡ phát)
  // JS/CSS theo mã băm (/h/…, scripts/build-hash.mjs): nội dung không bao giờ đổi → cache-first, không hỏi lại máy chủ. Trang cũ (cache) trỏ tên băm
  // đã gỡ ở lần deploy mới → 404/trang HTML → lấy file gốc cùng đường dẫn (bản mới nhất) thay vì vỡ trang; mất mạng → bản gốc trong cache.
  if (HASHED.test(url.pathname)) {
    const plain = url.pathname.replace(HASHED, '/$1$2');
    e.respondWith(cmatch(e.request).then(hit => (hit ? (bg(e, touch(CACHE, e.request)), hit) : fetch(e.request).then(r => {
      if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) return fetch(plain, { cache: 'no-cache' });
      putRt(e, r.clone()); return r;
    }, () => cmatch(plain, { ignoreSearch: true }).then(x => x || Response.error())))));
    return;
  }
  if (STATIC.test(url.pathname)) {
    e.respondWith(cmatch(e.request).then(hit => (hit ? (bg(e, touch(CACHE, e.request)), hit) : fetch(e.request).then(r => { if (r.ok) putRt(e, r.clone()); return r; }))));
    return;
  }
  e.respondWith(new Promise(resolve => {
    let done = false;
    // Trang chủ index.html chỉ là phương án dự phòng khi MỞ TRANG (navigate) – không bao giờ trả HTML thay cho file JS/CSS/JSON
    // (mạng chậm > 2,5 s mà file chưa có trong bộ đệm → trước đây trả index.html → lỗi "MIME text/html", mất tính năng)
    const nav = e.request.mode === 'navigate';
    // Bản ĐÚNG cả chuỗi truy vấn trước; bỏ qua truy vấn (?v=, ?utm…) chỉ là dự phòng – và không bao giờ cho /api/ (truy vấn là tham số: ?c=A ≠ ?c=B, ?lang=vi ≠ ?lang=en)
    const api = url.pathname.startsWith('/api/');
    const fallback = () => cmatch(e.request).then(r => r || (api ? null : cmatch(e.request, { ignoreSearch: true }))).then(r => r || (nav ? cmatch(APP) : null));
    const t = setTimeout(() => { fallback().then(r => { if (!done && r) { done = true; resolve(r); } }); }, 2500);
    let req = e.request; try { req = new Request(e.request, { cache: 'no-cache' }); } catch (x) { /* giữ nguyên */ }
    fetch(req).then(r => {
      if (r.ok) putRt(e, r.clone());
      clearTimeout(t); if (!done) { done = true; resolve(r); }
    }).catch(() => { clearTimeout(t); fallback().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
  }));
});
// 📥 Gói nghe offline (người dùng bật trong Cài đặt – mặc định tắt; web/js/audio.js LKAudio.offline): cache riêng 'lk-offline', không bị trimAudio đẩy ra.
// Từ: /data/offline-pack.json (~3000 từ thông dụng, khóa audio/w theo giọng – scripts/audio/offline-pack.mjs) · bài đang học: tối đa OFF_LESSON file gần nhất.
// Trần OFF_MAX_MB; trạng thái ghi trong '/__offline' của chính cache này. Fetch audio ở trên dùng caches.match → trúng cache này khi offline.
const OFFLINE = 'lk-offline', OFF_MAX_MB = 40, OFF_LESSON = 600, OFF_META = '/__offline';
let offJob = 0;
const offMeta = async c => { const r = await c.match(OFF_META); return (r && (await r.json().catch(() => null))) || { voice: '', total: 0, done: 0, bytes: 0, fail: 0, lesson: [] }; };
const offSave = (c, m) => c.put(OFF_META, new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/json' } }));
const offGet = async (c, m, url) => { // → số byte đã thêm (0 = đã có / lỗi)
  if (await c.match(url)) return 0;
  try { const r = await fetch(url, { mode: 'cors' }); if (!r.ok) { m.fail++; return 0; } const b = await r.clone().blob(); await c.put(url, r); return b.size; } catch (e) { m.fail++; return 0; }
};
async function offStart(o) {
  const job = ++offJob, c = await caches.open(OFFLINE); let m = await offMeta(c);
  if (m.voice && m.voice !== o.voice) { await caches.delete(OFFLINE); return offStart(o); } // đổi giọng Anh ↔ Mỹ → tải lại đúng giọng
  const pack = await fetch('/data/offline-pack.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => null);
  const keys = pack && pack.w && pack.w[o.voice]; if (!keys) return;
  const base = String(o.base || 'https://audio.lexkite.com/audio/l/').replace(/l\/$/, 'w/');
  Object.assign(m, { voice: o.voice, total: keys.length, done: 0, fail: 0, full: false, at: Date.now() });
  let i = 0;
  const worker = async () => {
    while (i < keys.length && job === offJob && !m.full) {
      const url = base + keys[i++] + '.mp3';
      const n = await offGet(c, m, url); m.bytes += n; m.done++; // đọc m.bytes SAU await – 4 luồng không cộng đè nhau
      if (m.bytes > OFF_MAX_MB * 1048576) m.full = true;
      if (m.done % 100 === 0) await offSave(c, m);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]); // 4 luồng – nhẹ cho mạng di động
  if (job === offJob) { m.complete = m.done >= m.total; await offSave(c, m); }
}
async function offAdd(urls) {
  const c = await caches.open(OFFLINE), m = await offMeta(c); if (!m.voice) return; // gói đã tắt
  for (const u of urls) {
    if (typeof u !== 'string' || !/^https:\/\/(audio\.lexkite\.com|lexkiteapp\.github\.io)\/.*\.mp3$/.test(u) || m.bytes > OFF_MAX_MB * 1048576) continue;
    const n = await offGet(c, m, u); m.bytes += n; if (n) m.lesson.push([u, n]);
  }
  while (m.lesson.length > OFF_LESSON) { const [u, n] = m.lesson.shift(); await c.delete(u); m.bytes -= n; }
  await offSave(c, m);
}
// 🌙 Phiên học ngoại tuyến (D13): trang gửi danh sách file của phiên HÔM NAY + NGÀY MAI (web/js/audio-offline.js LKOffline.session – chỉ khi
// không dùng mạng di động/tiết kiệm dữ liệu, còn chỗ lưu, 1 lần/ngày): JS/CSS màn ôn + luyện → audio từ đến hạn → ảnh từ vựng. Cache riêng 'lk-sess'
// (caches.match ở nhánh fetch tìm mọi cache → trúng khi offline), thay mới mỗi lượt (file không còn trong danh sách bị xóa), trần SESS_MB.
// Ảnh vào lk-vimg (nhánh ảnh chỉ đọc cache đó; LRU 800). File đã có ở cache khác → chép, không gọi mạng. Test: scripts/test/sw-session.mjs
const SESS = 'lk-sess', SESS_MB = 6;
const sessKind = u => { try { const x = new URL(u, location.origin); if (x.origin === location.origin && /\.(js|css)$/.test(x.pathname) && !x.pathname.startsWith('/data/')) return 's'; if (/^https:\/\/(audio\.lexkite\.com|lexkiteapp\.github\.io)\/.*\.mp3$/.test(x.href)) return 's'; if (x.hostname === 'media.lexkite.com' && VIMG_RE.test(x.pathname)) return 'v'; } catch (e) { /* bỏ qua */ } return ''; };
async function sessRun(urls) {
  const c = await caches.open(SESS), v = await caches.open(VIMG), want = new Set(), max = SESS_MB * 1048576; let bytes = 0, n = 0, fail = 0;
  for (const u0 of (Array.isArray(urls) ? urls : []).slice(0, 1500)) {
    const k = typeof u0 === 'string' && sessKind(u0); if (!k || bytes >= max) continue;
    const u = new URL(u0, location.origin).href, box = k === 'v' ? v : c; want.add(u);
    try {
      let r = await box.match(u); if (r) { bytes += (await r.blob()).size; n++; continue; }
      r = (await cmatch(u, { ignoreSearch: true })) || (await fetch(u, k === 's' && !u.startsWith(location.origin) ? { mode: 'cors' } : undefined));
      if (!r || !r.ok) { fail++; continue; }
      const sz = (await r.clone().blob()).size; if (bytes + sz > max) continue;
      await box.put(u, r); bytes += sz; n++;
    } catch (e) { fail++; }
  }
  for (const q of await c.keys()) if (!want.has(q.url)) await c.delete(q);
  await trimVimg();
  return { n, bytes, fail, maxMb: SESS_MB };
}
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0], reply = x => { try { port && port.postMessage(x); } catch (er) { /* bỏ qua */ } };
  if (d.type !== 'lk-offline' || LEGACY) return;
  if (d.op === 'session') { e.waitUntil(sessRun(d.urls).then(reply, () => reply(null))); return; }
  const status = () => caches.has(OFFLINE).then(h => (h ? caches.open(OFFLINE).then(offMeta) : null)).then(m => reply(Object.assign({ running: !!offJob && !!(m && !m.complete && !m.full), maxMb: OFF_MAX_MB }, m || { off: true })));
  if (d.op === 'start') { const p = offStart(d); e.waitUntil(p.catch(() => {})); return status(); }
  if (d.op === 'add') { e.waitUntil(offAdd(d.urls || []).catch(() => {}).then(status)); return; }
  if (d.op === 'clear') { offJob++; e.waitUntil(caches.delete(OFFLINE).then(() => reply({ off: true }))); return; }
  if (d.op === 'status') e.waitUntil(status());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  if (d.tpl) e.waitUntil(ev([['open', d.tpl, 1]]).then(async () => { const m = await META(); if (m) { m.op = (m.op || []).concat(d.tpl).slice(-5); await putMeta(m); } })); // CTR theo mẫu (docs/REMINDERS.md) + app biết đã mở (điều kiện tin 2)
  if (e.action === 'later') return;
  const target = d.url || '/app/#/review';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) { c.navigate(target); return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
// Số liệu nhắc học (functions/api/push.js op ev): chỉ mã mẫu + đếm, không nội dung học
const ev = e => fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ op: 'ev', e }), keepalive: true }).catch(() => {});
const localDay = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const META = async () => { const r = await (await caches.open('lk-meta')).match('/__meta'); return r ? r.json().catch(() => null) : null; };
const putMeta = async m => (await caches.open('lk-meta')).put('/__meta', new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/json' } }));
/** Nội dung lời nhắc hôm nay từ kế hoạch app đã ghi sẵn (đã dịch, web/js/remind.js) – máy chủ không biết gì về việc học. */
function pickToday(m) {
  const today = localDay(), it = m && (m.plan || []).find(x => x.day === today);
  if (it) return it;
  const act = m && m.act ? Date.parse(m.act + 'T00:00:00') : 0, idle = act ? Math.floor((Date.now() - act) / 864e5) : 0;
  const g = m && (idle >= 13 ? m.miss : m.gen);
  return g ? { ...g, url: idle >= 13 ? '/app/#/home' : '/app/#/review' } : { title: 'Lexkite', body: '⏰', url: '/app/#/review', tpl: 'gen1' };
}
// Báo "Lỗi LX-… đã được sửa" (docs/REPORTS.md § Báo đẩy): web/js/report.js ghi '/__rep' = { title, body (đã dịch), rows:[{t,id,st}] }. Push rỗng đến → hỏi trạng thái
// các phiếu chưa đóng (≤ 4 giây); có phiếu vừa Đã sửa → hiện báo này THAY lời nhắc, đánh dấu chk để app hỏi lại ngay khi mở (report-pill). Lỗi/mạng chậm → lời nhắc như cũ.
async function repFixed() {
  const c = await caches.open('lk-meta'), r = await c.match('/__rep'), m = r ? await r.json().catch(() => null) : null;
  const open = m && Array.isArray(m.rows) ? m.rows.filter(x => !['fixed', 'wontfix', 'dup'].includes(x.st)).slice(0, 20) : [];
  if (!open.length) return null;
  const j = await Promise.race([fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'mine', ts: open.map(x => x.t) }) }).then(x => x.json()), new Promise((y, n) => setTimeout(() => n(new Error('slow')), 4000))]);
  const fx = (j.rows || []).filter(y => y.status === 'fixed' && open.some(x => x.t === y.t));
  for (const y of j.rows || []) { const x = m.rows.find(z => z.t === y.t); if (x) x.st = y.status; }
  if (fx.length) m.chk = 1;
  await c.put('/__rep', new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/json' } }));
  return fx.length ? { title: String(m.title || 'Lexkite').replace('{id}', fx[0].id), body: String(m.body || ''), url: '/app/#/report/' + fx[0].t } : null;
}
// Web Push (cron Worker workers/push gửi push RỖNG – không mã hóa nội dung, không dữ liệu cá nhân). iOS/Safari bắt buộc hiện thông báo cho MỌI push → luôn hiện.
self.addEventListener('push', e => {
  if (LEGACY) return;
  e.waitUntil((async () => {
    const fx = await repFixed().catch(() => null);
    if (fx) { await self.registration.showNotification(fx.title, { body: fx.body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'rep', data: { url: fx.url, tpl: 'rfix' } }); await ev([['shown', 'rfix', 1]]); return; }
    const m = (await META()) || {}, today = localDay();
    // Push thứ 2 trong ngày (máy chủ chỉ gửi khi đủ điều kiện "giữ chuỗi") → lời tin 2 đã dịch trong meta; thiếu → lời nhắc thường
    const two = m.notified === today && m.notified2 !== today && m.save && m.save.day === today, it = two ? m.save : pickToday(m); // ngày ĐỊA PHƯƠNG (như kế hoạch/`lastDay` của app) – trước đây dùng ngày UTC nên lệch ngày ở mọi múi giờ ≠ UTC
    await self.registration.showNotification(it.title, { body: it.body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: two ? 'daily2' : 'daily', data: { url: it.url || '/app/#/review', tpl: it.tpl || 'gen1' } });
    if (m.v) { if (two) m.notified2 = today; else m.notified = today; await putMeta(m); }
    await ev([['shown', it.tpl || 'gen1', 1]]);
  })());
});
self.addEventListener('pushsubscriptionchange', e => { e.waitUntil(ev([['optout', 'expired', 1]])); }); // app tự đăng ký lại ở lần mở sau (touch → gone)
// Nhắc học khi app đang đóng (Chrome – app đã cài, Periodic Background Sync): không cần máy chủ.
// App ghi sẵn giờ nhắc, ngày học gần nhất và câu nhắc (đúng ngôn ngữ) vào cache 'lk-meta'.
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'vb-daily' || LEGACY) return;
  e.waitUntil((async () => {
    const m = await META(); if (!m) return;
    const now = new Date(), today = localDay();
    const [hh, mm] = String(m.time || '20:00').split(':').map(Number);
    const studied = m.lastDay !== undefined ? m.lastDay === today : m.last === today; // lastDay = ngày địa phương đã học (meta v2); meta cũ chỉ có `last`
    if (!m.on || studied || m.notified === today || now.getHours() * 60 + now.getMinutes() < hh * 60 + (mm || 0)) return;
    const wins = await self.clients.matchAll({ type: 'window' }); if (wins.some(c => c.visibilityState === 'visible')) return;
    const it = m.v ? pickToday(m) : { title: m.title, body: m.body, url: '/app/#/review' };
    await self.registration.showNotification(it.title, { body: it.body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'daily', data: { url: it.url, tpl: it.tpl } });
    m.notified = today; await putMeta(m);
    if (it.tpl) await ev([['shown', it.tpl, 1]]);
  })());
});
