// Kiểm từ đồng gốc cho hàng đợi ext (scripts/lib/cognate.mjs, docs/SEO-ARCH.md §4c): với mỗi từ ứng viên có nghĩa bản địa TRÙNG chữ gốc,
// tra mục tiếng Anh trên Wiktionary (kaikki.org, CC BY-SA – chỉ đọc, 1 tệp nhỏ/từ) → đạt thì ghi khoá vào content/dict/add/cognates.json.
// Không đạt = không ghi (bộ lọc vẫn loại). Lỗi mạng sau 3 lần → thoát 3 (không ghi kết quả dở). Dùng: node scripts/dict/cognate-check.mjs [--limit N]
import fs from 'node:fs';
import { all, ranked, gloss, gpos } from '../lib/seo-words.mjs';
import { LANGS } from '../lib/seo-pages-i18n.mjs';
import { kaikki } from '../target/lib.mjs';
import { COG_FILE, loadCog, cogKey, wiktConfirms } from '../lib/cognate.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const LIMIT = +arg('limit', 1e9), have = new Set(ranked), L13 = LANGS.filter(l => l !== 'en' && l !== 'vi');
const low = s => String(s || '').toLowerCase();
const cog = loadCog(), todo = [];
for (const e of all) {
  if (have.has(e) || !e.vi || /\s/.test(e.word) || e.word.length < 3) continue;
  const gp = gpos(e.pos), same = L13.filter(l => { const g = gloss(l, e); return g && g[0] && g[1] !== 0 && low(g[0]) === low(e.word) && !(cog[l] && cog[l][cogKey(e.word, gp)]); });
  if (same.length) todo.push([e, gp, same]);
}
let ok = 0, no = 0, n = 0;
for (const [e, gp, langs] of todo.slice(0, LIMIT)) {
  const E = await kaikki('English', e.word);
  for (const l of langs) if (wiktConfirms(E, l, e.word, gp)) { (cog[l] = cog[l] || {})[cogKey(e.word, gp)] = 1; ok++; } else no++;
  if (++n % 100 === 0) console.error(`… ${n}/${Math.min(todo.length, LIMIT)} từ`);
}
const out = Object.fromEntries(Object.keys(cog).sort().map(l => [l, Object.fromEntries(Object.keys(cog[l]).sort().map(k => [k, 1]))]));
fs.writeFileSync(COG_FILE, JSON.stringify(out, null, 1) + '\n');
console.log(`✓ cognate-check: ${n} từ, ${ok} nghĩa trùng chữ được Wiktionary xác nhận, ${no} không → ${COG_FILE}`);
