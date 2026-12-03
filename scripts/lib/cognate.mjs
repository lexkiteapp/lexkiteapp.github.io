// Từ đồng gốc thật trong bộ lọc hàng đợi ext (docs/SEO-ARCH.md §4c). Bộ lọc cũ coi MỌI nghĩa bản địa trùng chữ gốc ("influence" → fr "influence")
// là "chưa dịch" → loại cả từ đồng gốc đúng. Nay: nghĩa trùng chữ gốc chỉ được nhận khi Wiktionary (mục tiếng Anh, đúng từ loại) có đúng bản dịch đó
// cho ngôn ngữ đó – kết quả kiểm lưu ở content/dict/add/cognates.json (chỉ khoá đạt, không chép dữ liệu Wiktionary). Không có trong sổ → vẫn loại.
import fs from 'node:fs';
export const COG_FILE = 'content/dict/add/cognates.json';
export const loadCog = (f = COG_FILE) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return {}; } };
const low = s => String(s || '').trim().toLowerCase();
// khoá sổ: <từ>#<gpos> (gpos của scripts/lib/seo-words.mjs)
export const cogKey = (word, gp) => `${low(word)}#${gp}`;
// Nghĩa bản địa đủ cho hàng đợi: có, cờ ≠ 0 (không phải dịch nhanh), và khác chữ gốc – hoặc trùng chữ gốc nhưng đã được Wiktionary xác nhận.
export function nativeGlossOk(l, word, gp, g, cog = {}) {
  if (!g || !g[0] || g[1] === 0) return false;
  if (low(g[0]) !== low(word)) return true;
  return !!(cog[l] && cog[l][cogKey(word, gp)]);
}
// gpos → từ loại kaikki
export const KAIKKI_POS = { n: ['noun'], v: ['verb'], adj: ['adj'], adv: ['adv'], prep: ['prep'], conj: ['conj'], pron: ['pron'] };
// entries: các dòng kaikki.org/dictionary/English/meaning/…/<từ>.jsonl. Đạt khi một mục CÙNG từ loại có bản dịch sang l đúng bằng chữ gốc (không phân biệt hoa thường).
export function wiktConfirms(entries, l, word, gp) {
  const ps = KAIKKI_POS[gp] || [];
  return entries.some(e => ps.includes(e.pos) && (e.translations || []).some(t => t.code === l && low(t.word) === low(word)));
}
