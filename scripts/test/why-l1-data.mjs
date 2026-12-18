// Cổng dữ liệu "vì sao sai theo tiếng mẹ đẻ" (content/explain/why-l1/<l1>.json, Muse đợt 15; 10 ngôn ngữ × 80): id liên tục, cơ cấu 5 loại ±2, cấp, wrong/right ASCII 4–16 từ,
// spelling lệch đúng 1 từ, why đúng chữ viết của L1 (không lẫn tiếng Việt khi l1≠vi) + giới hạn độ dài + trích cụm « »/“ ”, focus không lặp, wrong không trùng toàn bộ.
import fs from 'node:fs';
const L1 = { vi: [25, 12], ja: [70, 30], ko: [25, 12], zh: [70, 30], es: [25, 12], fr: [25, 12], pt: [25, 12], de: [25, 12], ar: [25, 12], th: [130, 50] };   // [why tối đa, tip tối đa] – từ (hoặc chữ/ký tự với ja/zh/th)
const SCRIPT = { ja: /[぀-ヿ一-鿿]/, ko: /[가-힯]/, zh: /[一-鿿]/, ar: /[؀-ۿ]/, th: /[฀-๿]/ };
const VI = /[ăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i   /* chỉ chữ RIÊNG của tiếng Việt (không àáâãèéêìíòóôõùúý – dùng chung với es/fr/pt) */, BAN = /(duolingo|babbel|busuu|memrise|chatgpt|gemini|claude|google|facebook|youtube|tiktok|\bhttps?:\/\/|www\.)/i;
const words = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length, len = (l, s) => (l === 'ja' || l === 'zh' ? [...String(s).replace(/\s/g, '')].length : l === 'th' ? [...String(s)].length : words(s));
const errs = [], bad = (id, m) => errs.push(id + ': ' + m), seenWrong = new Set(); let n = 0;
for (const [l, [wl, tl]] of Object.entries(L1)) {
  const a = JSON.parse(fs.readFileSync(`content/explain/why-l1/${l}.json`, 'utf8')), cnt = {}, lvl = {}, foc = new Set();
  if (a.length !== 80) bad(l, 'cần 80 mục, có ' + a.length);
  a.forEach((x, i) => { n++; const id = x.id; if (id !== `${l}-${String(i + 1).padStart(3, '0')}` || x.l1 !== l) bad(id, 'id/l1');
    cnt[x.type] = (cnt[x.type] || 0) + 1; lvl[x.level] = (lvl[x.level] || 0) + 1;
    if (!['l1', 'meaning', 'pos', 'spelling', 'listening'].includes(x.type) || !['A1', 'A2', 'B1', 'B2'].includes(x.level)) bad(id, 'type/level');
    if (foc.has(x.focus) || !/^[a-z][a-z' -]*$/.test(x.focus) || words(x.focus) < 2 || words(x.focus) > 6) bad(id, 'focus'); foc.add(x.focus);
    for (const k of ['wrong', 'right']) if (!/^[\x20-\x7e]+$/.test(x[k]) || words(x[k]) < 4 || words(x[k]) > 16) bad(id, k + ' ASCII 4–16 từ');
    if (x.wrong === x.right) bad(id, 'wrong = right'); if (seenWrong.has(x.wrong.toLowerCase())) bad(id, 'wrong trùng'); seenWrong.add(x.wrong.toLowerCase());
    const w1 = x.wrong.split(/\s+/), w2 = x.right.split(/\s+/), diff = w1.filter((w, j) => w !== w2[j]).length; if (x.type === 'spelling' && w1.length === w2.length && diff !== 1) bad(id, 'spelling lệch ≠ 1 từ');
    if (['l1', 'meaning', 'pos'].includes(x.type) && !(x.l1form && /→/.test(x.l1form))) bad(id, 'thiếu l1form');
    if (!x.why || len(l, x.why) > wl || !x.tip || len(l, x.tip) > tl) bad(id, 'why/tip trống hoặc quá dài');
    if (SCRIPT[l] && !SCRIPT[l].test(x.why)) bad(id, 'why sai chữ viết'); if (l !== 'vi' && VI.test(x.why + x.tip)) bad(id, 'lẫn tiếng Việt');
    if (!/[«»“”"「」『』《》]/.test(x.why) && ['l1', 'meaning', 'pos'].includes(x.type)) bad(id, 'why chưa trích cụm tiếng mẹ đẻ');
    if (BAN.test(JSON.stringify(x))) bad(id, 'thương hiệu/URL'); });
  for (const [t, [lo, hi]] of Object.entries({ l1: [22, 26], meaning: [14, 18], pos: [14, 18], spelling: [10, 14], listening: [10, 14] })) if (!((cnt[t] || 0) >= lo && cnt[t] <= hi)) bad(l, `loại ${t}=${cnt[t]} ngoài ${lo}–${hi}`);
}
if (errs.length) { console.error('✗ why-l1-data: ' + errs.length + ' lỗi\n' + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ why-l1-data: ${n} mục vì-sao-sai × 10 ngôn ngữ`);
