/* Bản sửa dịch giao diện đã được quản trị duyệt (Quản trị → Chất lượng → Áp dụng) – công khai (chỉ là bản dịch),
 * workflow i18n.yml tải mỗi đêm và gộp vào scripts/i18n-fixed.json. GET /api/i18nfix → { "<khóa tiếng Việt>": { "<lang>": "bản dịch" } }
 * Công khai, không đăng nhập → đệm ở biên TTL giây (Cache API, khóa cố định bỏ query): mỗi colo đọc D1 tối đa 1 lần/TTL, gọi dồn không làm cạn hạn mức D1 (audit 3/12 P1-6). */
export const TTL = 300;
export async function onRequestGet({ env, request, waitUntil }) {
  const cache = typeof caches !== 'undefined' && caches.default, key = new Request(new URL('/api/i18nfix', request.url).href);
  if (cache) { const hit = await cache.match(key).catch(() => null); if (hit) return hit; }
  const out = {};
  try { for (const r of (await env.DB.prepare('SELECT lang, key, val FROM i18n_fix').all()).results || []) (out[r.key] = out[r.key] || {})[r.lang] = r.val; } catch (e) { /* chưa có bảng */ }
  const res = new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${TTL}` } });
  if (cache) { const p = cache.put(key, res.clone()).catch(() => {}); try { waitUntil(p); } catch (e) { /* ngoài Pages */ } }
  return res;
}
