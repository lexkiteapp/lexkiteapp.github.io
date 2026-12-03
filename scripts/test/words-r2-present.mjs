// Sổ trang có trên R2 (docs/SEO-ARCH.md §4d): lọc 2 nhánh + sổ thật hợp lệ + sitemap không chứa URL ngôn ngữ R2 thiếu trên R2. Không mạng.
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { missingOnR2, r2Key, loadPresent, PRESENT_FILE } from '../lib/words-r2.mjs';
import { presentOf, serialize } from '../seo/words-r2-present.mjs';
const r2l = new Set(['vi', 'es']), P = { vi: new Set(['words/ask.html', 'words/index.html']) };
assert.equal(r2Key('/vi/words/ask'), 'vi/words/ask.html'); assert.equal(r2Key('/vi/words/'), 'vi/words/index.html');
// có trên R2 → không thiếu; chưa có → thiếu (noindex, ngoài sitemap)
assert.equal(missingOnR2(P, r2l, 'vi', '/vi/words/ask'), false);
assert.equal(missingOnR2(P, r2l, 'vi', '/vi/words/far'), true);
assert.equal(missingOnR2(P, r2l, 'es', '/es/words/ask'), true); // ngôn ngữ R2 chưa có khoá nào
// ngôn ngữ không ở R2 (en tĩnh trên Pages) hoặc không có sổ → không lọc
assert.equal(missingOnR2(P, r2l, 'en', '/en/words/far'), false);
assert.equal(missingOnR2(null, r2l, 'vi', '/vi/words/far'), false);
assert.equal(missingOnR2(P, r2l, 'vi', '/vi/words/topic/awl8'), false); // trang chủ đề ở Pages
// sổ dựng từ manifest: chỉ khoá <lang>/words/*.html, bỏ _words/…
const d = presentOf({ 'vi/words/ask.html': 'h', 'es/words/a.html': 'h', '_words/x.json': 'h', 'vi/words/b.html': 'h' });
assert.deepEqual(d.langs, { es: ['words/a.html'], vi: ['words/ask.html', 'words/b.html'] });
assert.deepEqual(JSON.parse(serialize(d)).langs, d.langs);
// sổ thật (nếu có) + sitemap đã dựng (nếu có): mọi URL words của ngôn ngữ R2 phải có trong sổ
const R = loadPresent(); let n = 0;
if (R) {
  for (const [l, s] of Object.entries(R)) { assert.match(l, /^[a-z]{2}$/); for (const k of s) assert.match(k, /^words\/.+\.html$/); }
  const r2langs = new Set(JSON.parse(fs.readFileSync('content/seo/words-r2.json', 'utf8')).langs);
  for (const l of r2langs) { const f = `dist/sitemap-words-${l}.xml`; if (!fs.existsSync(f)) continue;
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/<loc>https:\/\/[^/]+(\/[^<]+)<\/loc>/g)) { n++; assert.equal(missingOnR2(R, r2langs, l, m[1]), false, `sitemap có URL chưa lên R2: ${m[1]}`); } }
}
console.log(`✓ words-r2-present: lọc 2 nhánh + sổ ${R ? Object.values(R).reduce((s, x) => s + x.size, 0) + ' trang' : 'chưa có'}${n ? `, ${n} URL sitemap đều có trên R2` : ''}`);
