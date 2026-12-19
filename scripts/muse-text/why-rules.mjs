/* Luật chấm MỘT mục "vì sao sai theo tiếng mẹ đẻ" [✗, ✓, vì sao, l1Form] – cùng luật với scripts/test/l1-notes.mjs (cổng cuối), dùng cho:
 *  · máy kiểm trong gói Muse chữ MUSE-CHU_why-<lang>-<n> (scripts/muse-text/why-pack.mjs NHÚNG tệp này vào kiem-tra.mjs, không cần cài gì)
 *  · why-ingest.mjs (nạp gói vào web/cpack/grammar-l1/<lang>.js).
 * Tệp tự đủ: chỉ hằng số bên dưới (khớp scripts/content-qa/lib.mjs: test why-pack.mjs canh cho hai bản không lệch). */
/*INLINE-START*/
const VI = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const SCRIPT = { th: /\p{Script=Thai}/u, zh: /\p{Script=Han}/u, ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, ko: /\p{Script=Hangul}/u, hi: /\p{Script=Devanagari}/u, ar: /\p{Script=Arabic}/u, ru: /\p{Script=Cyrillic}/u };
export const norm = s => String(s ?? '').toLowerCase().replace(/<[^>]+>|\*/g, '').replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
const toks = x => new Set(String(x).toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean));
const jac = (a, b) => { const i = [...a].filter(t => b.has(t)).length; return i / (a.size + b.size - i); };
const NOSPACE = new Set(['ja', 'zh', 'th']);
const nt = x => String(x).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
/** st = { seen:Set, pats:[] } dùng chung cho cả ngôn ngữ (nạp sẵn mục ĐÃ CÓ để bắt trùng); trả mảng lỗi (rỗng = đạt) */
export function checkEntry(l, x, at, st) {
  const err = [], [bad, good, why, f] = Array.isArray(x) ? x : [];
  if (![bad, good, why, f].every(s => typeof s === 'string' && s.trim())) return [`${at}: thiếu trường (cần đủ 4: sai, đúng, vì sao, l1Form)`];
  if (bad.trim() === good.trim()) err.push(`${at}: câu sai trùng câu đúng`);
  if (!/^[\x20-\x7E’‘“”–—…]+$/.test(bad + good) || bad.split(/\s+/).length < 2 || good.split(/\s+/).length < 2) err.push(`${at}: câu sai/đúng phải là tiếng Anh ASCII ≥ 2 từ`);
  if (why.trim().length < 25) err.push(`${at}: lời giải quá ngắn (<25 ký tự)`); if (why.length > 420) err.push(`${at}: lời giải quá dài (>420)`);
  if (l !== 'vi' && VI.test(why)) err.push(`${at}: lời giải lẫn tiếng Việt`);
  if (SCRIPT[l]) { const s = why.replace(/[A-Za-z0-9\s.,;:!?'"()\[\]\/+\-–—→=*<>…]/g, '').replace(/[“”‘’「」『』（）、。，：；！？]/g, ''); if ([...s].filter(c => SCRIPT[l].test(c)).length < 6) err.push(`${at}: lời giải không đủ chữ ${l}`); }
  if (!/→\s*"[^"]{2,}"\s*$/.test(f.trim())) err.push(`${at}: l1Form sai dạng (đúng: câu mẹ đẻ → "dịch sát từng chữ sang tiếng Anh")`);
  else {
    const lf = f.split('→')[0]; if (lf.trim().length < 3 || lf.length > 140) err.push(`${at}: l1Form quá ngắn/dài`);
    if (SCRIPT[l] && ![...lf].some(c => SCRIPT[l].test(c))) err.push(`${at}: l1Form không có chữ ${l}`);
    if (l !== 'vi' && VI.test(lf)) err.push(`${at}: l1Form lẫn tiếng Việt`);
    const lt = new Set(nt(lf));
    const flat = lf.replace(/\s+/g, ''); // chữ không cách từ (ja·zh·th): "trích" = chuỗi con của câu mẹ đẻ (không tách từ được)
    if (![...why.matchAll(/[«“"]([^»”"]{2,60})[»”"]/g)].some(m => { if (NOSPACE.has(l)) { const q = m[1].replace(/\s+/g, ''); return q.length >= 2 && flat.includes(q); } const t = nt(m[1]); return t.length && t.filter(y => lt.has(y)).length / t.length >= 0.8; })) err.push(`${at}: lời giải phải TRÍCH một đoạn của câu mẹ đẻ trong l1Form, đặt trong « » hoặc “ ”`);
    const gl = new Set(nt((f.match(/→\s*"([^"]+)"/) || [])[1] || '').flatMap(y => y.split('-'))), wt = nt(bad).filter(y => /[a-z0-9]/.test(y));
    if (!wt.length || wt.filter(y => gl.has(y)).length / wt.length < 0.5) err.push(`${at}: phần dịch sát trong l1Form phải chứa ≥ 50% từ của câu sai ("${bad}")`);
    if (norm(lf) === norm(bad) || norm(lf) === norm(good)) err.push(`${at}: l1Form phải là câu tiếng mẹ đẻ, không phải tiếng Anh`);
  }
  const bt = toks(bad), lq = String(f).split('→')[0].trim();
  for (const p of st.pats) if (jac(bt, p.bt) >= 0.8 || (lq && lq === p.lq)) { err.push(`${at}: trùng mẫu lỗi với ${p.at} ("${bad}")`); break; }
  st.pats.push({ bt, lq, at });
  const key = norm(bad); if (st.seen.has(key)) err.push(`${at}: trùng câu sai "${bad}"`); st.seen.add(key);
  return err;
}
/*INLINE-END*/
