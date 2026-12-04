#!/usr/bin/env node
// words-r2-fn: Pages Function trang từ R2 (functions/[lang]/words/[[path]].js, docs/specs/words-off-pages.md) – thiếu đối tượng/ngôn ngữ lạ/lỗi R2/timeout → next(), header đúng, cầu dao.
import fs from 'node:fs';
const { onRequest, keyOf, R2_LANGS, CACHE_CONTROL, SECURITY_HEADERS, addEnAlternate } = await import('../../functions/[lang]/words/[[path]].js');
let bad = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} words-r2-fn: ${m}`); if (!c) bad++; };
const NEXT = new Response('static'), next = async () => NEXT;
const r2 = objs => ({ get: async k => (k in objs ? { httpEtag: '"e1"', arrayBuffer: async () => new TextEncoder().encode(objs[k]).buffer } : null) });
const call = async ({ url = 'https://lexkite.com/ko/words/hello', method = 'GET', env, params }) => {
  const u = new URL(url), segs = u.pathname.split('/').filter(Boolean);
  return onRequest({ request: new Request(url, { method }), env, params: params || { lang: segs[0], path: segs.slice(2) }, next, waitUntil: () => {} });
};
const env = { WORDS: r2({ 'ko/words/hello.html': '<html>안녕</html>', 'ko/words/index.html': '<html>hub</html>' }) };
let r = await call({ env });
ok(r !== NEXT && r.status === 200 && (await r.text()) === '<html>안녕</html>', 'có đối tượng → 200 từ R2');
ok(r.headers.get('content-type') === 'text/html; charset=utf-8' && r.headers.get('cache-control') === CACHE_CONTROL && /s-maxage=3600/.test(CACHE_CONTROL) && /stale-while-revalidate=86400/.test(CACHE_CONTROL), 'header content-type + cache-control đúng spec');
ok(Object.entries(SECURITY_HEADERS).every(([k, v]) => r.headers.get(k) === v) && /nosniff/.test(r.headers.get('x-content-type-options')), 'header bảo mật (HSTS, X-Frame-Options…) có trên phản hồi R2');
r = await call({ env, url: 'https://lexkite.com/ko/words/' }); ok((await r.text()) === '<html>hub</html>', '/ko/words/ → index.html');
r = await call({ env, method: 'HEAD' }); ok(r.status === 200 && (await r.text()) === '', 'HEAD → không có thân');
ok(await call({ env, url: 'https://lexkite.com/ko/words/missing' }) === NEXT, 'thiếu đối tượng → next()');
ok(await call({ env, url: 'https://lexkite.com/xx/words/hello' }) === NEXT && await call({ env, url: 'https://lexkite.com/en/words/hello' }) === NEXT && await call({ env, url: 'https://lexkite.com/pl/words/hello' }) === NEXT, 'ngôn ngữ lạ / en / vi → next()');
for (const u of ['https://lexkite.com/ko/words/a/b', 'https://lexkite.com/ko/words/..%2Fetc', 'https://lexkite.com/ko/words/Hello', 'https://lexkite.com/ko/words/hello.html'])
  ok(await call({ env, url: u }) === NEXT, `đường dẫn lạ → next(): ${u.slice(20)}`);
{ const rr = await call({ env, url: 'https://lexkite.com/ko/words/hello/' }); ok(rr !== NEXT && rr.status === 308 && rr.headers.get('location') === '/ko/words/hello', '/ko/words/slug/ → 308 /ko/words/slug (như các ngôn ngữ còn trong dist)'); }
ok(await call({ env, method: 'POST' }) === NEXT, 'POST → next()');
ok(await call({ env: {} }) === NEXT && await call({ env: undefined }) === NEXT, 'thiếu binding WORDS → next()');
ok(await call({ env: { ...env, WORDS_R2: '0' } }) === NEXT, 'cầu dao WORDS_R2=0 → next()');
ok(await call({ env: { WORDS: { get: async () => { throw new Error('R2 down'); } } } }) === NEXT, 'R2 ném lỗi → next() (không 5xx)');
ok(await call({ env: { WORDS: { get: async () => ({ arrayBuffer: async () => { throw new Error('body'); } }) } } }) === NEXT, 'đọc thân lỗi → next()');
{ const t0 = Date.now(); const s = await call({ env: { WORDS: { get: () => new Promise(() => {}) } } }); ok(s === NEXT && Date.now() - t0 < 4000, 'R2 treo → hết giờ → next()'); }
{ // P1-8: bản R2 cũ thiếu hreflang en + x-default sai → thêm en khi trang en có thật; có en rồi/thiếu trang en/ASSETS lỗi → giữ nguyên
  const L = (h, u) => `<link rel="alternate" hreflang="${h}" href="${u}">`, stale = `<head>${L('vi', 'https://lexkite.com/vi/words/consult')}\n${L('es', 'https://lexkite.com/es/words/consult')}\n${L('x-default', 'https://lexkite.com/es/words/consult')}</head>`;
  const fixedHtml = addEnAlternate(stale, 'consult');
  ok(fixedHtml && fixedHtml.includes(L('en', 'https://lexkite.com/en/words/consult')) && fixedHtml.includes(L('x-default', 'https://lexkite.com/en/words/consult')) && !fixedHtml.includes(L('x-default', 'https://lexkite.com/es/words/consult')) && fixedHtml.includes(L('es', 'https://lexkite.com/es/words/consult')), 'P1-8: thiếu en → thêm en, x-default về en, giữ link khác');
  ok(addEnAlternate(fixedHtml, 'consult') === null && addEnAlternate('<html>no links</html>', 'x') === null, 'P1-8: đã có en / không có x-default → không đụng');
  const seen = [], A = ok200 => ({ fetch: async rq => { seen.push([rq.method, new URL(rq.url).pathname]); return new Response(null, { status: ok200 ? 200 : 404 }); } });
  const W = { WORDS: r2({ 'vi/words/consult.html': stale }) };
  let rr = await call({ env: { ...W, ASSETS: A(true) }, url: 'https://lexkite.com/vi/words/consult' }); const tx = await rr.text();
  ok(rr.status === 200 && tx === fixedHtml && !rr.headers.get('etag') && seen.length === 1 && seen[0][0] === 'HEAD' && seen[0][1] === '/en/words/consult', 'P1-8: Function sửa thân R2 khi /en/words/<slug> có thật (HEAD asset), bỏ etag cũ');
  rr = await call({ env: { ...W, ASSETS: A(false) }, url: 'https://lexkite.com/vi/words/consult' }); ok((await rr.text()) === stale && rr.headers.get('etag') === '"e1"', 'P1-8: trang en không có → giữ nguyên');
  rr = await call({ env: { ...W, ASSETS: { fetch: async () => { throw new Error('x'); } } }, url: 'https://lexkite.com/vi/words/consult' }); ok(rr.status === 200 && (await rr.text()) === stale, 'P1-8: ASSETS lỗi → giữ nguyên thân R2 (không 5xx)');
}
ok(keyOf('ko', ['x']) === 'ko/words/x.html' && keyOf('ko', []) === 'ko/words/index.html' && keyOf('en', ['x']) === null, 'keyOf');
ok(R2_LANGS.length === 14 && !R2_LANGS.includes('en') && R2_LANGS.includes('vi'), '14 ngôn ngữ (có vi), không en');
const routes = JSON.parse(fs.readFileSync('web/_routes.json', 'utf8')).include.filter(x => /\/words\/\*$/.test(x)).map(x => x.split('/')[1]);
ok(routes.every(l => R2_LANGS.includes(l)), `_routes.json chỉ bật ngôn ngữ trong danh sách (${routes.join(',') || 'chưa bật'})`);
const cfgL = JSON.parse(fs.readFileSync('content/seo/words-r2.json', 'utf8')).langs;
ok([...routes].sort().join() === [...cfgL].sort().join(), `content/seo/words-r2.json (${cfgL.join(',')}) khớp _routes.json – ngôn ngữ ra khỏi dist mà không có route = 404`);
ok(/r2_buckets[\s\S]*binding = "WORDS"[\s\S]*lexkite-words/.test(fs.readFileSync('wrangler.toml', 'utf8')), 'wrangler.toml có binding WORDS → lexkite-words');
{ const { plan } = await import('../seo/words-r2-sync.mjs'); const os = await import('node:os'), pth = await import('node:path'); const d = fs.mkdtempSync(pth.join(os.tmpdir(), 'wr2-')); fs.mkdirSync(pth.join(d, 'ko/words'), { recursive: true }); fs.writeFileSync(pth.join(d, 'ko/words/a.html'), 'A'); fs.writeFileSync(pth.join(d, 'ko/words/b.html'), 'B');
  const p1 = plan(d, {}); ok(p1.all.length === 2 && p1.todo.length === 2 && p1.all[0].key.startsWith('ko/words/'), 'sync: lần đầu đẩy hết, khoá = ko/words/<slug>.html');
  const man = Object.fromEntries(p1.all.map(x => [x.key, x.h])); fs.writeFileSync(pth.join(d, 'ko/words/b.html'), 'B2'); const p2 = plan(d, man); ok(p2.todo.length === 1 && p2.todo[0].key === 'ko/words/b.html', 'sync: chỉ đẩy file đổi băm'); }
if (bad) process.exit(1); console.log('✓ words-r2-fn');
