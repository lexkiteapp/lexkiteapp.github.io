// Ngôn ngữ có trang từ điển ở R2 (content/seo/words-r2.json) + thư mục ra dist-words/. SEO_WORDS_R2=0 = cầu dao: mọi trang về dist/ như cũ.
import fs from 'node:fs';
export const WORDS_DIR = process.env.SEO_WORDS_DIST || 'dist-words';
export function r2Langs(env = process.env, file = 'content/seo/words-r2.json') {
  if (String(env.SEO_WORDS_R2) === '0') return [];
  try { return JSON.parse(fs.readFileSync(file, 'utf8')).langs || []; } catch { return []; }
}

// Sổ trang ĐÃ có trên R2 (content/seo/words-r2-present.json, CI ghi từ _words/manifest.json – scripts/seo/words-r2-present.mjs, chỉ đọc R2).
// R2 đóng băng ($0 guard) → trang mới không lên R2 → Function trả 404. Trang ngôn ngữ R2 chưa có trong sổ = noindex, không vào sitemap/hreflang
// (docs/SEO-ARCH.md §4d). Không có sổ → null (không lọc, như cũ).
export const PRESENT_FILE = 'content/seo/words-r2-present.json';
export const r2Key = p => p.replace(/^\//, '') + (p.endsWith('/') ? 'index.html' : '.html');
export function loadPresent(file = PRESENT_FILE) {
  try { const d = JSON.parse(fs.readFileSync(file, 'utf8')); return Object.fromEntries(Object.entries(d.langs || {}).map(([l, a]) => [l, new Set(a)])); } catch { return null; }
}
// true = trang /<l>/words/<slug> của ngôn ngữ R2 chưa có trên R2 (phải noindex). Ngôn ngữ không ở R2 hoặc không có sổ → false.
// /<l>/words/topic/… nằm trên Pages (fileOf của build-seo-pages) → không lọc.
export const missingOnR2 = (present, r2l, l, p) => !!(present && r2l.has(l) && p.split('/')[3] !== 'topic' && !(present[l] && present[l].has(r2Key(p).slice(l.length + 1))));
