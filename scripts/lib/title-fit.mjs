// <title> ≤ 60 ký tự (docs/SEO-AUDIT-1511.md #4): Google cắt/viết lại tiêu đề dài. Bỏ dần các đoạn đuôi (sau " | ", " – ", ": ")
// cho tới khi vừa; đoạn đầu (chứa từ khoá/từ riêng của trang) luôn giữ nên tiêu đề vẫn duy nhất. Đầu > 60 → cắt ở ranh giới từ + "…".
export const TITLE_MAX = 60;
// segments:false = chỉ cắt theo từ. KHÔNG dùng cho trang mẫu/ielts-writing: chủ đề duy nhất nằm ở đuôi dài → cắt gây trùng tiêu đề (CI seo-pages đỏ 30 lỗi, PR #1397).
export function fitTitle(title, max = TITLE_MAX, { segments = true } = {}) {
  const s = String(title || '').trim();
  if ([...s].length <= max) return s;
  const parts = s.split(/( \| | – | — |: )/); // [đoạn, sep, đoạn, sep, …]
  while (segments && parts.length > 1 && [...parts.join('')].length > max) parts.splice(-2, 2);
  let out = parts.join('');
  if ([...out].length > max) {
    const cut = [...out].slice(0, max - 1).join(''), sp = cut.lastIndexOf(' ');
    out = (sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[\s,;:–—|-]+$/, '') + '…';
  }
  return out;
}

// Trang bài học tĩnh (build-samples*.mjs): tiêu đề dài > 70 ký tự (SEO audit 12/2026: ~19 % trang index được) → rút gọn mà vẫn DUY NHẤT.
// Thử lần lượt: bỏ " | Lexkite" → bỏ đoạn đuôi sau " – "/" — " → bỏ đuôi mẫu ": Formula, Uses…" → cắt ở ranh giới từ + "…"; lấy bản đầu vừa ≤ max và chưa dùng.
// Chủ đề riêng của trang (nằm ở đuôi dài: đề bài mẫu, tên chủ đề) chỉ bị cắt ở bước cuối → hai trang cùng đầu đề vẫn khác nhau nhờ seen + hậu tố số.
export const TITLE_MAX_LESSON = 70;
export function fitLessonTitle(title, seen = new Set(), { max = TITLE_MAX_LESSON } = {}) {
  const len = s => [...s].length, s0 = String(title || '').trim();
  const cands = [s0];
  let s = s0.replace(/ \| Lexkite$/, ''); cands.push(s);
  const dash = s.search(/ [–—] (?!.* [–—] )/); if (dash > 15) { s = s.slice(0, dash); cands.push(s); }
  { const c = s.lastIndexOf(': '); if (c > 20 && /^(Formula|Rules|Uses|Công thức|Quy tắc)/.test(s.slice(c + 2))) cands.push(s.slice(0, c)); } // đuôi mẫu chung (không mang chủ đề riêng)
  let out = cands.find(c => len(c) <= max && !seen.has(c));
  if (!out) {
    const base = cands.find(c => len(c) <= max) || s0, cut = [...s0.replace(/ \| Lexkite$/, '')].slice(0, max - 1).join(''), sp = cut.lastIndexOf(' ');
    out = (len(base) <= max ? base : (sp > max * 0.5 ? cut.slice(0, sp) : cut).replace(/[\s,;:–—|-]+$/, '') + '…');
    for (let i = 2; seen.has(out); i++) out = `${[...out.replace(/…$/, '').replace(/ #\d+$/, '')].slice(0, max - 5).join('').trimEnd()} #${i}`;
  }
  seen.add(out); return out;
}
