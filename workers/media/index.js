// ĐANG THAY bằng R2 tĩnh lexkite-media-cdn (docs/CAPACITY.md §A5, scripts/cdn/) – Worker giữ deploy làm đường lùi: scripts/cdn/cutover.mjs rollback --host media.
// media.lexkite.com – CDN ảnh (blog, ảnh chụp app) + kho dựng video /library/ (scripts/video/library.mjs): Cloudflare đứng trước kho GitHub Pages lexkiteapp/lexkite-media.
// Máy chủ gần người dùng. Ảnh blog: tên có mã băm → cache 1 năm immutable. /library/: tên chuẩn cố định (có thể cập nhật bằng _vN) → cache 1 ngày.
// MP4 hỗ trợ Range (tua video). Khi kho gần 1 GB: đổi ORIGIN sang R2, URL giữ nguyên.
const ORIGIN = 'https://lexkiteapp.github.io/lexkite-media';
const YEAR = 31536000, DAY = 86400;
// Ảnh theo nghĩa /vimg/<h16>.(webp|avif) (infra/media-repos.json kind img): m1 đầy → ảnh mới ở lexkite-media-4. URL KHÔNG đổi (img.json base = media.lexkite.com/vimg/):
// thử lần lượt m4 Pages → m4 raw (ngay sau push, trước khi Pages dựng xong / vượt giới hạn tệp Pages) → m1. Kho img mới: thêm vào đầu danh sách.
// /m<N>/vimg/… = trực tiếp kho N. 404 chỉ cache 60 s (ảnh vừa đẩy phải hiện ngay ở lượt kiểm CDN).
export const VIMG_ORIGINS = { m4: ['https://lexkiteapp.github.io/lexkite-media-4', 'https://raw.githubusercontent.com/lexkiteapp/lexkite-media-4/main'], m1: ['https://lexkiteapp.github.io/lexkite-media'] };
export const VIMG_ORDER = ['m4', 'm1']; // scripts/vocab-img/cdn-check.mjs dùng chung (CI kiểm thẳng gốc, không qua Worker)
async function vimg(req, url, ext) {
  const m = url.pathname.match(/^\/(?:(m\d+)\/)?vimg\/([0-9a-f]{16}(?:@2x)?\.(?:webp|avif))$/);
  if (!m || (m[1] && !VIMG_ORIGINS[m[1]])) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60' } });
  let r = null;
  for (const id of m[1] ? [m[1]] : VIMG_ORDER) for (const o of VIMG_ORIGINS[id]) {
    r = await fetch(`${o}/vimg/${m[2]}`, { method: req.method, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': YEAR, '404': 60, '500-599': 0 } } });
    if (r.ok) {
      const h = new Headers({ 'Content-Type': TYPES[ext], 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Timing-Allow-Origin': '*', 'Cache-Control': `public, max-age=${YEAR}, immutable`, 'X-Origin': id });
      for (const k of ['etag', 'content-length', 'last-modified']) if (r.headers.get(k) && !(k === 'content-length' && o.includes('raw.githubusercontent'))) h.set(k, r.headers.get(k));
      return new Response(req.method === 'HEAD' ? null : r.body, { status: 200, headers: h });
    }
  }
  return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60', 'Access-Control-Allow-Origin': '*' } });
}
// Ảnh riêng từng bài /blog/p/<băm>-<cỡ>.(avif|webp) (hero Muse): m1 đầy → tệp mới ở kho img m4 (cùng đường dẫn), thử m4 trước rồi mới tới ORIGIN (m1). URL KHÔNG đổi.
async function blogM4(req, url, ext) {
  if (!/^\/blog\/p\/[0-9a-f]{16}-\d+\.(?:avif|webp)$/.test(url.pathname)) return null;
  return fromM4(req, url, ext);
}
// Ảnh Kit trạng thái trống /empty/<id>.(webp|avif) (content/brand/empty-state, đẩy bằng workflow kit-push) – chỉ ở kho img m4; không có → 404 (60 s), KHÔNG lùi m1.
async function emptyM4(req, url, ext) {
  return /^\/empty\/[a-z0-9-]{3,60}\.(?:avif|webp)$/.test(url.pathname) ? await fromM4(req, url, ext) : null;
}
async function fromM4(req, url, ext) {
  for (const o of VIMG_ORIGINS.m4) {
    const r = await fetch(o + url.pathname, { method: req.method, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': YEAR, '404': 60, '500-599': 0 } } });
    if (r.ok) {
      const h = new Headers({ 'Content-Type': TYPES[ext], 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Timing-Allow-Origin': '*', 'Cache-Control': `public, max-age=${YEAR}, immutable`, 'X-Origin': 'm4' });
      for (const k of ['etag', 'content-length', 'last-modified']) if (r.headers.get(k) && !(k === 'content-length' && o.includes('raw.githubusercontent'))) h.set(k, r.headers.get(k));
      return new Response(req.method === 'HEAD' ? null : r.body, { status: 200, headers: h });
    }
  }
  return null;
}
const TYPES = { avif: 'image/avif', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', mp4: 'video/mp4', json: 'application/json' };
// /video/<bài>/<tên>-<băm>.(mp4|webp|jpg|vtt): bản web của short bản tin (scripts/video/web-rendition.mjs) – gốc = GitHub Release 'wv-<bài>' của repo web.
// Tên theo mã băm → immutable 1 năm; MP4 chuyển tiếp Range (tua), VTT cho <track crossorigin>.
const VIDEO_ORIGIN = 'https://github.com/lexkiteapp/lexkiteapp.github.io/releases/download/wv-';
const VTYPES = { mp4: 'video/mp4', webp: 'image/webp', jpg: 'image/jpeg', vtt: 'text/vtt; charset=utf-8' };
// R2 trước (binding BLOG_MEDIA, khoá video/<bài>/<tên> – top ~3.000 clip theo lượt xem, docs/VIDEO-STORAGE.md), không thấy → GitHub Release cũ.
export function parseRange(h, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(h || '').trim()); if (!m || (!m[1] && !m[2])) return null;
  let a = m[1] ? +m[1] : size - +m[2], b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1; if (a < 0) a = 0;
  return a <= b && a < size ? { offset: a, length: b - a + 1 } : null;
}
async function videoR2(req, env, m) {
  const key = `video/${m[1]}/${m[2]}`, range = m[3] === 'mp4' ? req.headers.get('Range') : null;
  const head = await env.BLOG_MEDIA.head(key); if (!head) return null;
  const rg = range ? parseRange(range, head.size) : null;
  const obj = req.method === 'HEAD' ? head : await env.BLOG_MEDIA.get(key, rg ? { range: rg } : {}); if (!obj) return null;
  const h = new Headers({ 'Content-Type': VTYPES[m[3]], 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Timing-Allow-Origin': '*', 'Cache-Control': `public, max-age=${YEAR}, immutable`, ETag: head.httpEtag, 'X-Origin': 'r2' });
  if (m[3] === 'mp4') h.set('Accept-Ranges', 'bytes');
  if (rg) { h.set('Content-Range', `bytes ${rg.offset}-${rg.offset + rg.length - 1}/${head.size}`); h.set('Content-Length', String(rg.length)); } else h.set('Content-Length', String(head.size));
  return new Response(req.method === 'HEAD' ? null : obj.body, { status: rg ? 206 : 200, headers: h });
}
async function video(req, url, env = {}) {
  const m = url.pathname.match(/^\/video\/([a-z0-9_]{6,80})\/([a-z0-9_-]{1,40}-[0-9a-f]{8}\.(mp4|webp|jpg|vtt))$/);
  if (!m || !['GET', 'HEAD'].includes(req.method)) return new Response('Not found', { status: 404 });
  if (env.BLOG_MEDIA) { try { const r2 = await videoR2(req, env, m); if (r2) return r2; } catch (e) { /* R2 lỗi → Release */ } }
  const range = m[3] === 'mp4' ? req.headers.get('Range') : null;
  const r = await fetch(VIDEO_ORIGIN + m[1] + '/' + m[2], { method: req.method, redirect: 'follow', headers: range ? { Range: range } : {}, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': YEAR, '404': 300, '500-599': 0 } } });
  const h = new Headers({ 'Content-Type': VTYPES[m[3]], 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Timing-Allow-Origin': '*', 'Cache-Control': r.ok ? `public, max-age=${YEAR}, immutable` : 'public, max-age=300' });
  for (const k of ['etag', 'content-range', 'content-length', 'last-modified']) if (r.headers.get(k)) h.set(k, r.headers.get(k));
  if (m[3] === 'mp4') h.set('Accept-Ranges', 'bytes');
  return new Response(r.body, { status: r.status, headers: h });
}
export default {
  async fetch(req, env = {}, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/video/')) return video(req, url, env);
    if (/^\/(m\d+\/)?vimg\//.test(url.pathname) && ['GET', 'HEAD'].includes(req.method)) return vimg(req, url, url.pathname.endsWith('.avif') ? 'avif' : 'webp');
    const m = url.pathname.match(/^\/([a-z0-9/_.-]+)\.(avif|webp|png|jpe?g|svg|mp4|json)$/i);
    const ext = m && m[2].toLowerCase(), lib = url.pathname.startsWith('/library/');
    if (!['GET', 'HEAD'].includes(req.method) || !m || url.pathname.includes('..') || ((ext === 'mp4' || ext === 'json') && !lib)) return new Response('Not found', { status: 404 });
    // Ảnh riêng từng bài (/blog/p/<hash>-<w>.<ext>, scripts/blog-images.mjs): R2 bucket lexkite-blog-media (binding BLOG_MEDIA) nếu đã gắn,
    // không có/không thấy → lùi về ORIGIN GitHub Pages (dự phòng khi CI đẩy vào repo lexkite-media). Tên theo mã băm → immutable.
    if (env.BLOG_MEDIA && url.pathname.startsWith('/blog/p/')) {
      const cache = typeof caches !== 'undefined' ? caches.default : null, key = new Request(url.origin + url.pathname); // cache biên: lượt đọc R2 (Class B) chỉ khi trượt cache
      const hit = cache && req.method === 'GET' ? await cache.match(key) : null; if (hit) return hit;
      const obj = await env.BLOG_MEDIA.get(url.pathname.slice(1));
      if (obj) {
        const h = new Headers({ 'Content-Type': TYPES[ext], 'Cache-Control': `public, max-age=${YEAR}, immutable`, 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Timing-Allow-Origin': '*', ETag: obj.httpEtag, 'Content-Length': String(obj.size) });
        const res = new Response(req.method === 'HEAD' ? null : obj.body, { status: 200, headers: h });
        if (cache && req.method === 'GET' && ctx) ctx.waitUntil(cache.put(key, res.clone()));
        return res;
      }
    }
    if (url.pathname.startsWith('/blog/p/')) { const m4 = await blogM4(req, url, ext); if (m4) return m4; }
    if (url.pathname.startsWith('/empty/')) return (await emptyM4(req, url, ext)) || new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=60', 'Access-Control-Allow-Origin': '*' } });
    const range = ext === 'mp4' ? req.headers.get('Range') : null;
    const ttl = lib ? DAY : YEAR;
    const r = await fetch(ORIGIN + url.pathname, { method: req.method, headers: range ? { Range: range } : {}, cf: range ? {} : { cacheEverything: true, cacheTtlByStatus: { '200-299': ttl, '404': 600, '500-599': 0 } } });
    const h = new Headers({ 'Content-Type': TYPES[ext], 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Timing-Allow-Origin': '*' });
    h.set('Cache-Control', r.ok ? (lib ? `public, max-age=${DAY}, stale-while-revalidate=${7 * DAY}` : `public, max-age=${YEAR}, immutable`) : 'public, max-age=600'); // /library/: trình duyệt dùng bản cũ ≤ 7 ngày khi làm mới nền → ít lượt Worker (docs/FREE-TIER.md §3)
    for (const k of ['etag', 'content-range', 'last-modified'].concat(ext === 'json' ? [] : ['content-length'])) if (r.headers.get(k)) h.set(k, r.headers.get(k));
    if (ext === 'mp4') h.set('Accept-Ranges', 'bytes');
    if (ext === 'svg') h.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"); // mở SVG trực tiếp: không chạy script (ảnh <img> không bị ảnh hưởng)
    return new Response(r.body, { status: r.status, headers: h });
  },
};
