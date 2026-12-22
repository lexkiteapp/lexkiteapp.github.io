// 🧪 Cổng JSON-LD trang chủ 15 ngôn ngữ (ROADMAP S2/S7): mỗi web/<lang>/index.html có Organization, WebSite, WebPage, WebApplication, FAQPage đủ thuộc tính
// Google cần, URL tuyệt đối lexkite.com, inLanguage = ngôn ngữ trang, cùng bộ kiểu + cùng số câu hỏi FAQ ở cả 15 ngôn ngữ, câu hỏi/đáp không rỗng.
// Chỉ-tăng: số FAQ không dưới sàn scripts/test/seo-jsonld.floor. Không mạng.
import fs from 'node:fs';
const LANGS = ['ar', 'de', 'en', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt', 'ru', 'th', 'tr', 'vi', 'zh'], O = 'https://lexkite.com';
const REQ = { Organization: ['name', 'url', 'logo', 'sameAs'], WebSite: ['name', 'url', 'inLanguage'], WebPage: ['name', 'url', 'description', 'inLanguage'], WebApplication: ['name', 'url', 'applicationCategory', 'operatingSystem', 'offers'], FAQPage: ['mainEntity'] };
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗ ' + m); } };
const nodes = l => { const h = fs.readFileSync(`web/${l}/index.html`, 'utf8'); const out = []; for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { let d; try { d = JSON.parse(m[1]); } catch (e) { ok(false, `${l}: JSON-LD không parse được`); continue; } out.push(...(Array.isArray(d) ? d : d['@graph'] || [d])); } return out; };
const sig = {}; let faq0 = null, minFaq = 1e9;
for (const l of LANGS) {
  const ns = nodes(l), by = Object.fromEntries(ns.map(x => [x['@type'], x]));
  sig[l] = Object.keys(by).sort().join();
  for (const [t, props] of Object.entries(REQ)) { ok(by[t], `${l}: thiếu ${t}`); for (const p of props) ok(by[t] && by[t][p] != null && by[t][p] !== '', `${l}: ${t} thiếu ${p}`); }
  for (const t of ['Organization', 'WebSite', 'WebPage', 'WebApplication']) if (by[t]) ok(String(by[t].url).startsWith(O + '/'), `${l}: ${t}.url không phải ${O}/…`);
  ok(by.WebPage?.inLanguage === l, `${l}: WebPage.inLanguage = ${by.WebPage?.inLanguage}`);
  const q = by.FAQPage?.mainEntity || [];
  ok(q.length >= 3, `${l}: FAQPage < 3 câu hỏi`);
  for (const e of q) ok(e['@type'] === 'Question' && e.name?.trim() && e.acceptedAnswer?.['@type'] === 'Answer' && e.acceptedAnswer.text?.trim(), `${l}: câu hỏi FAQ thiếu name/acceptedAnswer.text`);
  faq0 ??= q.length; ok(q.length === faq0, `${l}: ${q.length} FAQ ≠ ${faq0} của ${LANGS[0]}`); minFaq = Math.min(minFaq, q.length);
}
ok(new Set(Object.values(sig)).size === 1, 'bộ kiểu JSON-LD khác nhau giữa các ngôn ngữ');
const floor = +fs.readFileSync('scripts/test/seo-jsonld.floor', 'utf8').trim();
ok(minFaq >= floor, `FAQ ${minFaq} < sàn ${floor} (chỉ-tăng; muốn tăng sàn thì sửa seo-jsonld.floor)`);
console.log(fails ? `✗ seo-jsonld: ${fails}/${n} lỗi` : `✓ seo-jsonld: ${n} kiểm tra, 15 ngôn ngữ, FAQ ≥ ${minFaq}`);
process.exit(fails ? 1 : 0);
