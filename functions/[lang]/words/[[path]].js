/* Trang từ điển /<lang>/words/<slug> của 13 ngôn ngữ ngoài en/vi: file nằm ở R2 (bucket lexkite-words, binding WORDS), Function đọc ra
 * (docs/specs/words-off-pages.md). URL KHÔNG đổi. Luật sống còn: MỌI thứ lạ (ngôn ngữ lạ, đường dẫn lạ, thiếu binding, thiếu đối tượng,
 * R2 lỗi/chậm, cầu dao WORDS_R2=0) → context.next() = Pages phục vụ file tĩnh/404 như cũ; không bao giờ trả 5xx.
 * Chỉ ngôn ngữ có trong web/_routes.json mới đi qua đây (PR bật từng ngôn ngữ); danh sách dưới là trần an toàn. */
export const R2_LANGS = ['es', 'ja', 'id', 'pt', 'fr', 'de', 'tr', 'ru', 'ar', 'hi', 'ko', 'zh', 'th', 'vi'];
export const R2_TIMEOUT_MS = 1500;
export const CACHE_CONTROL = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';
// Function trả Response riêng nên KHÔNG qua web/_headers của Pages → lặp lại bộ tiêu đề bảo mật của khối /* (docs/SEO-AUDIT-1511.md #3). CSP report-only không lặp (dài, chỉ báo cáo).
export const SECURITY_HEADERS = { 'x-frame-options': 'SAMEORIGIN', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'strict-transport-security': 'max-age=31536000; includeSubDomains', 'cross-origin-opener-policy': 'same-origin-allow-popups', 'permissions-policy': 'camera=(), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()' };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Trang noindex dựng động (docs/specs/words-noindex-dynamic.md): build ghi phần riêng của trang vào shard NDJSON tĩnh trên Pages
// /<lang>/words/_n/<0..SHARD_N-1>.ndjson – dòng 0 {"shell":khung có chỗ trống MARK}, mỗi dòng sau {"s":slug,"v":[giá trị theo thứ tự chỗ trống]}
// (hoặc {"s":slug,"f":html đủ} khi không tách được). R2 không có khoá → đọc shard qua env.ASSETS (asset tĩnh: không thêm lượt Function, không tốn R2).
// Shard 5–9 MB: lần đầu (chưa có cache biên) đo live 0,4–2 s → KHÔNG dùng chung trần 1,5 s của R2 (quá giờ → 404 bị Cache Rule giữ 5', 3/12).
export const SHARD_TIMEOUT_MS = 8000;
export const SHARD_N = 8, EN_SHARD_N = 256, MARK = '\uE000', SHARD_MAX = 20 * 1024 * 1024;
/** Shard của slug: FNV-1a 32 bit mod SHARD_N (build dùng chung hàm này). */
export function shardOf(slug, n = SHARD_N) { let h = 0x811c9dc5; for (let i = 0; i < slug.length; i++) { h ^= slug.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h % n; }
/** Số shard theo ngôn ngữ: en dựng ở trình duyệt (docs/specs/words-noindex-en.md) → shard nhỏ (~200 KB), các ngôn ngữ R2 đọc ở Function → 8 shard. */
export const shardCount = lang => (lang === 'en' ? EN_SHARD_N : SHARD_N);
export const shardPath = (lang, slug) => `/${lang}/words/_n/${shardOf(slug, shardCount(lang))}.ndjson`;
/** Ghép khung + giá trị (build kiểm khứ hồi bằng chính hàm này). */
export const fillShell = (shell, v) => { const seg = shell.split(MARK); let out = seg[0]; for (let i = 1; i < seg.length; i++) out += (v[i - 1] ?? '') + seg[i]; return out; };
/** Tìm trang trong shard (byte): nhảy theo dấu xuống dòng bằng indexOf gốc, chỉ giải mã dòng khớp + dòng khung → CPU ≪ 10 ms. null = không có. */
export function pageFromShard(buf, slug) {
  const b = new Uint8Array(buf), nd = new TextEncoder().encode(`{"s":${JSON.stringify(slug)},`), dec = new TextDecoder();
  const e0 = b.indexOf(10); if (e0 < 0) return null;
  for (let i = e0; i >= 0 && i < b.length; i = b.indexOf(10, i + 1)) {
    let k = 0; while (k < nd.length && b[i + 1 + k] === nd[k]) k++;
    if (k < nd.length) continue;
    const end = b.indexOf(10, i + 1), row = JSON.parse(dec.decode(b.subarray(i + 1, end < 0 ? b.length : end)));
    if (typeof row.f === 'string') return row.f;
    const { shell } = JSON.parse(dec.decode(b.subarray(0, e0)));
    return typeof shell === 'string' && Array.isArray(row.v) ? fillShell(shell, row.v) : null;
  }
  return null;
}

/** Khoá R2 cho đường dẫn đã tách; null = không thuộc phạm vi (→ next). */
export function keyOf(lang, rest) {
  if (!R2_LANGS.includes(lang)) return null;
  if (rest.length === 0) return `${lang}/words/index.html`;   // /<lang>/words/
  if (rest.length === 1 && SLUG.test(rest[0])) return `${lang}/words/${rest[0]}.html`;
  return null;
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('r2 timeout')), ms))]);

export async function onRequest(context) {
  const { request, env, params } = context;
  try {
    if (!['GET', 'HEAD'].includes(request.method) || !env || (!env.WORDS && !env.ASSETS) || String(env.WORDS_R2) === '0') return context.next();
    const rest = [].concat(params.path || []);
    const url = new URL(request.url), slash = url.pathname.endsWith('/');
    if (rest.length && slash) {                                 // /xx/words/slug/ → 308 về /xx/words/slug như Pages vẫn làm cho file tĩnh (file đã rời dist nên Pages tự trả 404 – SEO-AUDIT-1511 #2)
      if (rest.length === 1 && keyOf(String(params.lang), rest)) return new Response(null, { status: 308, headers: { location: url.pathname.slice(0, -1) + url.search, 'cache-control': CACHE_CONTROL, ...SECURITY_HEADERS } });
      return context.next();
    }
    const key = keyOf(String(params.lang), rest);
    if (!key) return context.next();
    const cache = typeof caches !== 'undefined' ? caches.default : null, ck = new Request(url.origin + url.pathname, { method: 'GET' });
    if (cache) { try { const hit = await cache.match(ck); if (hit) return request.method === 'HEAD' ? new Response(null, hit) : hit; } catch (e) { /* bỏ qua cache */ } }
    const obj = env.WORDS ? await withTimeout(env.WORDS.get(key), R2_TIMEOUT_MS) : null;
    if (!obj) return (rest.length === 1 && await fromShard(context, url, String(params.lang), rest[0], cache, ck)) || context.next();
    const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': CACHE_CONTROL, ...SECURITY_HEADERS };
    if (obj.httpEtag) headers.etag = obj.httpEtag;
    let body = await withTimeout(obj.arrayBuffer(), R2_TIMEOUT_MS);
    if (rest.length === 1 && env.ASSETS) { const fixed = await withEnAlternate(env, url, rest[0], body); if (fixed) { body = fixed; delete headers.etag; } }
    const res = new Response(body, { status: 200, headers });
    if (cache && context.waitUntil) context.waitUntil(cache.put(ck, res.clone()).catch(() => {}));
    return request.method === 'HEAD' ? new Response(null, { status: 200, headers }) : res;
  } catch (e) { return context.next(); }                        // R2 lỗi/chậm → Pages như cũ
}

/** P1-8 (03/12): bản R2 cũ (R2 đóng băng, không ghi lại được) của vài trang thiếu hreflang "en" và để x-default trỏ ngôn ngữ khác,
 *  lệch sitemap (đo live 4/12: 3/100 trang vi). Thêm link en + đưa x-default về en như build hiện nay. null = không cần/không sửa được. */
export function addEnAlternate(html, slug) {
  if (/hreflang="en"/.test(html)) return null;
  const re = /<link rel="alternate" hreflang="x-default" href="[^"]*">/, en = `https://lexkite.com/en/words/${slug}`;
  return re.test(html) ? html.replace(re, `<link rel="alternate" hreflang="en" href="${en}">\n<link rel="alternate" hreflang="x-default" href="${en}">`) : null;
}
/** Chỉ thêm khi trang en có thật (asset tĩnh Pages, không tốn R2). Lỗi/chậm → giữ nguyên thân R2. */
async function withEnAlternate(env, url, slug, buf) {
  try {
    const out = addEnAlternate(new TextDecoder().decode(buf), slug);
    if (!out) return null;
    const r = await withTimeout(env.ASSETS.fetch(new Request(`${url.origin}/en/words/${slug}`, { method: 'HEAD' })), R2_TIMEOUT_MS);
    return r && r.ok ? new TextEncoder().encode(out) : null;
  } catch (e) { return null; }
}

/** Trang noindex từ shard tĩnh (không có trên R2). Thiếu ASSETS/shard/dòng → null (→ next() = 404 như cũ). */
async function fromShard(context, url, lang, slug, cache, ck) {
  const { request, env } = context;
  if (!env.ASSETS) return null;
  const buf = await withTimeout(env.ASSETS.fetch(new Request(url.origin + shardPath(lang, slug), { method: 'GET' })).then(r => (r && r.ok ? r.arrayBuffer() : null)), SHARD_TIMEOUT_MS); // một trần chung cho tải + đọc thân
  if (!buf) return null;
  const html = pageFromShard(buf, slug);
  if (!html) return null;
  const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': CACHE_CONTROL, 'x-robots-tag': 'noindex', ...SECURITY_HEADERS };
  const res = new Response(html, { status: 200, headers });
  if (cache && context.waitUntil) context.waitUntil(cache.put(ck, res.clone()).catch(() => {}));
  return request.method === 'HEAD' ? new Response(null, { status: 200, headers }) : res;
}
