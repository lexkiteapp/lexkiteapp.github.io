#!/usr/bin/env node
// words-noindex-dyn: trang từ noindex của ngôn ngữ R2 dựng động từ shard tĩnh trên Pages (docs/specs/words-noindex-dynamic.md).
//  1) Function với ASSETS giả: không có trên R2 → 200 + noindex (meta + X-Robots-Tag) + đúng từng byte trang gốc; slug lạ/shard thiếu/ASSETS lỗi → next(); R2 có → R2 thắng.
//  2) Có dist (đối số 1, mặc định dist) + dist-words (đối số 2): mỗi ngôn ngữ R2 đủ SHARD_N shard ≤ SHARD_MAX, dòng đúng shard, trang dựng lại có
//     meta noindex + canonical = chính nó + ≤ 16 KB gzip (trừ nợ cũ words-noindex-dyn.known.txt); mọi link /<lang>/words/<slug> trên mục lục A–Z trỏ tới trang có thật (R2 hoặc shard) – không 404.
// Dùng: node scripts/test/words-noindex-dyn.mjs [dist] [dist-words]
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const F = await import('../../functions/[lang]/words/[[path]].js');
const { onRequest, SHARD_TIMEOUT_MS, R2_TIMEOUT_MS, SHARD_N, SHARD_MAX, MARK, shardOf, shardCount, shardPath, fillShell, pageFromShard, R2_LANGS } = F;
import vm from 'node:vm';
let bad = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} words-noindex-dyn: ${m}`); if (!c) bad++; };
const NEXT = new Response('static'), next = async () => NEXT, GZ = 16 * 1024;
const call = (url, env, method = 'GET') => { const u = new URL(url), s = u.pathname.split('/').filter(Boolean); return onRequest({ request: new Request(url, { method }), env, params: { lang: s[0], path: s.slice(2) }, next, waitUntil: () => {} }); };

// ---------- 1) Function + ASSETS giả ----------
const shell = `<!doctype html><html lang="ko"><head><title>${MARK}</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://lexkite.com/ko/words/${MARK}">${MARK}</head><body><a href="${MARK}">en</a><main id="nd">${MARK}</main></body></html>`;
const v = ['Apple | Lexkite', 'apple', '<script type="application/ld+json">{}</script>', '/en/words/apple', '<p>사과 – “an apple a day”</p>'];
const want = fillShell(shell, v), full = '<!doctype html><html><head><meta name="robots" content="noindex,follow"></head><body>full</body></html>';
const shardTxt = slugs => JSON.stringify({ shell }) + '\n' + slugs.map(s => JSON.stringify(s === 'banana' ? { s, f: full } : { s, v })).join('\n') + '\n';
const files = {}; for (const s of ['apple', 'apple-pie', 'banana']) (files[shardPath('ko', s)] ||= []).push(s);
const assets = (fail) => ({ fetch: async req => { if (fail) throw new Error('assets down'); const p = new URL(req.url).pathname; return files[p] ? new Response(shardTxt(files[p])) : new Response('nf', { status: 404 }); } });
const r2none = { get: async () => null };
let r = await call('https://lexkite.com/ko/words/apple', { WORDS: r2none, ASSETS: assets() });
const html = r !== NEXT ? await r.text() : '';
ok(r !== NEXT && r.status === 200 && html === want, 'không có trên R2 → 200 từ shard, đúng từng byte trang gốc');
ok(r.headers.get('x-robots-tag') === 'noindex' && /<meta name="robots" content="noindex,follow">/.test(html), 'noindex: X-Robots-Tag + meta robots');
ok(r.headers.get('content-type') === 'text/html; charset=utf-8' && r.headers.get('cache-control') === F.CACHE_CONTROL && r.headers.get('x-content-type-options') === 'nosniff', 'header content-type/cache/bảo mật như trang R2');
ok(zlib.gzipSync(html).length <= GZ, 'trang dựng lại ≤ 16 KB gzip');
r = await call('https://lexkite.com/ko/words/banana', { WORDS: r2none, ASSETS: assets() }); ok(r !== NEXT && (await r.text()) === full, 'dòng nguyên trang ("f") → trả nguyên trang');
r = await call('https://lexkite.com/ko/words/apple', { ASSETS: assets() }); ok(r !== NEXT && r.status === 200, 'thiếu binding WORDS mà có ASSETS → vẫn dựng từ shard');
r = await call('https://lexkite.com/ko/words/apple', { WORDS: r2none, ASSETS: assets() }, 'HEAD'); ok(r.status === 200 && (await r.text()) === '', 'HEAD → 200 không thân');
ok(await call('https://lexkite.com/ko/words/appl', { WORDS: r2none, ASSETS: assets() }) === NEXT, 'slug là tiền tố của slug khác nhưng không có dòng → next() (không khớp nhầm apple/apple-pie)');
ok(await call('https://lexkite.com/ja/words/apple', { WORDS: r2none, ASSETS: assets() }) === NEXT, 'shard của ngôn ngữ khác không có (404) → next()');
{ const slow = { fetch: async req => { await new Promise(res => setTimeout(res, 2200)); return assets().fetch(req); } }; // live 3/12: lần đầu 0,4–2 s → trước đây quá trần 1,5 s → 404 bị cache
  const rs = await call('https://lexkite.com/ko/words/apple', { WORDS: r2none, ASSETS: slow }); ok(rs !== NEXT && rs.status === 200, `shard tải chậm 2,2 s vẫn 200 (trần shard ${SHARD_TIMEOUT_MS} ms > trần R2 ${R2_TIMEOUT_MS} ms)`); }
ok(SHARD_TIMEOUT_MS >= 5000, 'trần chờ shard ≥ 5 s (shard 5–9 MB, lần đầu chưa có cache biên)');
ok(await call('https://lexkite.com/ko/words/apple', { WORDS: r2none, ASSETS: assets(true) }) === NEXT, 'ASSETS ném lỗi → next() (không 5xx)');
ok(await call('https://lexkite.com/ko/words/apple', { WORDS: r2none, ASSETS: assets(), WORDS_R2: '0' }) === NEXT, 'cầu dao WORDS_R2=0 → next()');
ok(await call('https://lexkite.com/ko/words/', { WORDS: r2none, ASSETS: assets() }) === NEXT, 'mục lục không có trên R2 → next() (không đọc shard)');
r = await call('https://lexkite.com/ko/words/apple', { WORDS: { get: async () => ({ arrayBuffer: async () => new TextEncoder().encode('<html>r2</html>').buffer }) }, ASSETS: assets() });
ok((await r.text()) === '<html>r2</html>' && !r.headers.get('x-robots-tag'), 'có trên R2 → R2 thắng (không đọc shard)');
ok(pageFromShard(new TextEncoder().encode(shardTxt(['apple'])).buffer, 'apple-pie') === null && pageFromShard(new ArrayBuffer(0), 'apple') === null, 'pageFromShard: không có dòng / shard rỗng → null');
ok([...'abcdefghijklmnopqrstuvwxyz'].every(c => { const n = shardOf(c + 'x'); return n >= 0 && n < SHARD_N && Number.isInteger(n); }) && shardOf('apple') === shardOf('apple'), `shardOf ổn định, trong [0, ${SHARD_N})`);

// ---------- 2) dist thật (nếu đã build) ----------
const D = process.argv[2] || 'dist', W = process.argv[3] || 'dist-words';
// Nợ cũ: trang đã > 16 KB gzip trước khi dựng động (chỉ được bớt, không thêm – trần 176 dòng)
const KNOWN = new Set(fs.readFileSync(new URL('./words-noindex-dyn.known.txt', import.meta.url), 'utf8').split('\n').filter(x => x && !x.startsWith('#')));
ok(KNOWN.size <= 176, `danh sách nợ > 16 KB chỉ được giảm (${KNOWN.size} ≤ 176)`);
const langs = [...R2_LANGS, 'en'].filter(l => fs.existsSync(path.join(D, l, 'words', '_n')));
if (!langs.length) console.log(`· words-noindex-dyn: chưa có ${D}/<lang>/words/_n – bỏ qua phần dist`);
for (const l of langs) {
  const dir = path.join(D, l, 'words', '_n'), have = new Set(); let nLine = 0, errs = 0;
  const E = m => { if (errs++ < 5) ok(false, `${l}: ${m}`); };
  for (let i = 0; i < shardCount(l); i++) {
    const f = path.join(dir, `${i}.ndjson`); if (!fs.existsSync(f)) { E(`thiếu ${f}`); continue; }
    const buf = fs.readFileSync(f); if (buf.length > SHARD_MAX) E(`${f}: ${buf.length} B > ${SHARD_MAX}`);
    const lines = buf.toString('utf8').split('\n').filter(Boolean), sh = JSON.parse(lines[0]).shell;
    if (typeof sh !== 'string' || !sh.includes(MARK)) E(`${f}: dòng 0 không phải khung`);
    lines.slice(1).forEach((ln, k) => {
      const { s } = JSON.parse(ln); have.add(s); nLine++;
      if (shardOf(s, shardCount(l)) !== i) E(`${s} nằm sai shard ${i}`);
      if (k % 25) return; // mẫu 1/25 dòng: dựng lại + kiểm (CPU CI vừa phải)
      const h = pageFromShard(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), s) || '';
      if (!/<meta name="robots" content="noindex,follow">/.test(h)) E(`${s}: thiếu meta noindex`);
      if (!h.includes(`<link rel="canonical" href="https://lexkite.com/${l}/words/${s}">`)) E(`${s}: canonical sai`);
      if (zlib.gzipSync(h).length > GZ && !KNOWN.has(`${l}/${s}`)) E(`${s}: ${zlib.gzipSync(h).length} B gzip > 16 KB`);
      if (fs.existsSync(path.join(W, l, 'words', s + '.html'))) E(`${s}: vừa có html R2 vừa có dòng shard`);
    });
  }
  const hub = path.join(W, l, 'words', 'index.html');
  if (fs.existsSync(hub)) {
    const links = [...new Set([...fs.readFileSync(hub, 'utf8').matchAll(new RegExp(`href="/${l}/words/([a-z0-9-]+)"`, 'g'))].map(m => m[1]))];
    const dead = links.filter(s => s !== 'topic' && !have.has(s) && !fs.existsSync(path.join(W, l, 'words', s + '.html')));
    if (dead.length) E(`${dead.length}/${links.length} link mục lục không có trang (R2 lẫn shard): ${dead.slice(0, 5).join(', ')}`);
  }
  if (!errs) ok(true, `${l}: ${shardCount(l)} shard, ${nLine} trang noindex động, mục lục không link chết`);
}

// ---------- 3) en: khung tải ở trình duyệt (docs/specs/words-noindex-en.md) ----------
ok(shardCount('en') === 256 && shardCount('ko') === SHARD_N && shardPath('en', 'apple') === `/en/words/_n/${shardOf('apple', 256)}.ndjson`, 'shardCount/shardPath: en 256 shard, ngôn ngữ R2 8 shard');
const rd = fs.readFileSync('web/_redirects', 'utf8');
ok(/^\/en\/words\/:slug \/en\/words\/_n\/page 200$/m.test(rd) && /^\/en\/words\/:slug\/ \/en\/words\/_n\/page 200$/m.test(rd), '_redirects: /en/words/:slug(/) → /en/words/_n/page 200 (không đuôi .html, không Function)');
ok(!/"\/en\/words\//.test(fs.readFileSync('web/_routes.json', 'utf8')), '_routes.json: KHÔNG chứa /en/words (en không tốn lượt Function)');
const pg = path.join(D, 'en', 'words', '_n', 'page.html');
if (!fs.existsSync(pg)) console.log(`· words-noindex-dyn: chưa có ${pg} – bỏ qua phần khung tải en`);
else {
  const html = fs.readFileSync(pg, 'utf8'), js = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>'));
  ok(/<meta name="robots" content="noindex,follow">/.test(html) && /<noscript>/.test(html), 'page.html: noindex + noscript');
  const run = async pathname => {
    let out = null, hidden = true; const doc = { getElementById: () => ({ set hidden(v) { hidden = v; } }), open() {}, write(h) { out = h; }, close() {} };
    const sb = { location: { pathname }, document: doc, fetch: async u => { const f = path.join(D, u); return fs.existsSync(f) ? { ok: true, text: async () => fs.readFileSync(f, 'utf8') } : { ok: false }; }, JSON, Math, Promise };
    vm.runInNewContext(js, sb);
    await new Promise(r => setTimeout(r, 50)); return { out, hidden };
  };
  const dirEn = path.join(D, 'en', 'words', '_n'); let n = 0;
  for (let i = 0; i < shardCount("en") && n < 60; i += 3) {
    const buf = fs.readFileSync(path.join(dirEn, `${i}.ndjson`)), lines = buf.toString('utf8').split('\n').filter(Boolean);
    for (const ln of lines.slice(1, 3)) { const { s } = JSON.parse(ln), want = pageFromShard(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), s), got = await run(`/en/words/${s}`), got2 = await run(`/en/words/${s}/`); n++;
      if (got.out !== want || got2.out !== want) ok(false, `khung tải en: ${s} dựng khác pageFromShard`); }
  }
  ok(n > 0, `khung tải en dựng ${n} trang mẫu giống hệt pageFromShard (có và không dấu / cuối)`);
  const miss = await run('/en/words/zzz-khong-co-trang'); ok(miss.out === null && miss.hidden === false, 'slug lạ → hiện thông báo "không tìm thấy", không ghi trang');
  const bad2 = await run('/en/words/A_B'); ok(bad2.out === null && bad2.hidden === false, 'slug sai dạng → thông báo, không gọi mạng bừa');
}
if (bad) process.exit(1); console.log('✓ words-noindex-dyn');
