// Luật chất lượng cho ghi chú lỗi theo tiếng mẹ đẻ (web/cpack/grammar-l1/<lang>.js) – dùng bởi scripts/test/l1-notes.mjs.
// Kiểm đột biến 21/12: cổng l1-notes chỉ kiểm khuôn + chữ viết nên để lọt 19/24 kiểu mục xấu: ✗/✓ chỉ khác dấu chấm cuối hay hoa-thường,
// lời giải là ký tự lặp vô nghĩa (đúng chữ viết), lời giải rập khuôn y nhau, còn chữ giữ chỗ, lời giải tiếng Anh ở ngôn ngữ chữ Latin.
// Thuần hàm, 0 token. Mỗi hàm trả mảng lý do (rỗng = sạch).
import { SCRIPT } from './lib.mjs';

const HOLD = /\b(?:TODO|TBD|FIXME)\b|\bNaN\b|[Ll]orem ipsum|\[object Object\]|\bundefined\b|\{\{?[a-z_]\w*\}?\}/; // phân biệt hoa-thường: "nan giải" (vi), "todo" (es/pt) là chữ thật
const EN = new Set('the is are so does not this that in of to and it you they verb because with for'.split(' '));
const tok = s => String(s ?? '').toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
// phần lời giải do người viết (bỏ đoạn trích trong ngoặc kép – đó là câu L1/câu tiếng Anh được dẫn lại)
const own = s => String(s ?? '').replace(/[«“"„「『][^»”"“」』]*[»”"“」』]/g, ' ');
const flat = s => String(s ?? '').toLowerCase().replace(/[.?!…\s]+$/, '').replace(/\s+/g, ' ').trim();

// Cặp ✗/✓: phải khác nhau thật (dấu phẩy/dấu thập phân giữa câu là bài học hợp lệ; chỉ khác hoa-thường hay dấu kết câu thì không)
export const pairIssues = (bad, good) => (flat(bad) === flat(good) ? ['✗ và ✓ chỉ khác hoa-thường/dấu kết câu'] : []);
// Lời giải của một mục (l = mã ngôn ngữ giao diện)
export function whyIssues(l, why) {
  const e = [], o = own(why), t = tok(o), L = [...o.replace(/[\s\d\p{P}\p{S}]/gu, '').toLowerCase()], bi = new Set(L.slice(1).map((c, i) => L[i] + c));
  if (HOLD.test(String(why))) e.push('lời giải còn chữ giữ chỗ (TODO/{biến}/undefined)');
  // chữ lặp vô nghĩa: tỉ lệ cặp ký tự khác nhau (văn thật ≥ 0,54 trên cả 14 ngôn ngữ; chuỗi lặp ≤ 0,1) – đúng cho cả chữ không dấu cách (ja/zh/th)
  if (L.length >= 20 && bi.size / (L.length - 1) < 0.3) e.push('lời giải là chuỗi ký tự lặp vô nghĩa');
  else if (t.length >= 8) { const c = {}; for (const x of t) c[x] = (c[x] || 0) + 1; if (Math.max(...Object.values(c)) / t.length > 0.5) e.push('lời giải lặp một từ quá nửa'); }
  if (l !== 'vi' && !SCRIPT[l] && t.length >= 8 && t.filter(x => EN.has(x)).length / t.length >= 0.4) e.push('lời giải viết bằng tiếng Anh (phải là tiếng mẹ đẻ của người học)');
  return e;
}
// Cả bộ của một ngôn ngữ: list = [{ at, why }] → lời giải chép y nhau, rập khuôn cùng 5 từ đầu
export function setIssues(list) {
  const e = [], seen = new Map(), lead = new Map();
  for (const { at, why } of list) {
    const k = tok(own(why)).join(' '); if (seen.has(k)) e.push(`${at}: lời giải chép y ${seen.get(k)}`); else seen.set(k, at);
    const h = k.split(' ').slice(0, 5).join(' '); lead.set(h, (lead.get(h) || 0) + 1);
  }
  const cap = Math.max(3, Math.ceil(list.length * 0.12));
  for (const [h, n] of lead) if (n > cap) e.push(`${n} lời giải cùng mở đầu "${h}" (> ${cap}) – rập khuôn`);
  return e;
}
