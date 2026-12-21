// Luật chung cho dữ liệu chữ Muse (content/muse-text: bài đọc, TOEIC Reading, hội thoại nhập vai) – dùng bởi 3 cổng scripts/test/muse-*-data.mjs.
// Kiểm đột biến 21/12: 38/46 kiểu dữ liệu xấu từng lọt 3 cổng đó (đáp án dồn ô A, đáp án không phải số nguyên, phương án rỗng,
// lời giải cụt/giữ chỗ/chép y, câu hỏi cụt, bài vượt cấp, bài lặp đoạn, lựa chọn chỉ khác hoa-thường…). 0 token, tất định.
// Trần có sẵn (đáp án đúng lộ qua độ dài, bài đọc vượt cấp) nằm ở content/qa/muse-lint.baseline.json – CHỈ GIẢM.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const POS_MAX = 0.4, LONG_MAX = 0.3, BEST_LONG_MAX = 0.6, UNIQ_MIN = 0.96, SET_MIN = 20, WHY_TPL_MAX = 0.2, WHY_TPL_N = 5;
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹẠ-ỹ]/i;
const HOLD = /\b(?:TODO|TBD|FIXME)\b|\bNaN\b|[Ll]orem ipsum|\[object Object\]|\bundefined\b|\{\{?[a-z_]\w*\}?\}/; // phân biệt hoa-thường: "nan giải" (vi), "todo" (es/pt) là chữ thật
const words = s => String(s ?? '').match(/[\p{L}\p{N}]+/gu) || [], key = s => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const BASE_FILE = fileURLToPath(new URL('../../content/qa/muse-lint.baseline.json', import.meta.url));
export const readBase = () => (fs.existsSync(BASE_FILE) ? JSON.parse(fs.readFileSync(BASE_FILE, 'utf8')) : {});
const longest = q => { const L = q.options.map(o => String(o).length), mx = Math.max(...L); return L[q.answer] === mx && L.filter(x => x === mx).length === 1 && mx - Math.max(...L.filter((_, i) => i !== q.answer)) >= 4; };

// Một câu 4 phương án + lời giải { correct, distractors[3] } → mảng lỗi
export function mcq(tag, q) {
  const e = [], o = Array.isArray(q.options) ? q.options : [], x = q.explain || {}, ex = [x.correct, ...(Array.isArray(x.distractors) ? x.distractors : [])];
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= o.length) e.push(`${tag}: đáp án phải là số nguyên 0…${o.length - 1}`);
  if (o.some(s => typeof s !== 'string' || !words(s).length)) e.push(`${tag}: phương án rỗng/không phải chữ`);
  else if (new Set(o.map(key)).size < o.length) e.push(`${tag}: hai phương án chỉ khác hoa-thường/dấu câu`);
  if (o.some(s => /\b(?:all|none|both) of the above\b/i.test(String(s)))) e.push(`${tag}: "all/none of the above"`);
  if (!/-{5,}/.test(String(q.q ?? '')) && words(q.q).length < 3 && !Number.isInteger(q.blank)) e.push(`${tag}: câu hỏi cụt`);
  if (ex.some(s => typeof s !== 'string' || s.trim().length < 25 || !VI.test(s))) e.push(`${tag}: lời giải cụt (< 25 ký tự) hoặc không phải tiếng Việt`);
  else if (new Set(ex.map(key)).size < ex.length) e.push(`${tag}: các lời giải trong câu chép y nhau`);
  if (HOLD.test([q.q, ...o, ...ex].join(' ¦ '))) e.push(`${tag}: còn chữ giữ chỗ (TODO/{biến}/undefined)`);
  return e;
}
// Trần chỉ giảm: giá trị > trần chỉ được phép khi ≤ số đã ghi trong baseline; đã về dưới trần thì phải xoá khỏi baseline
function capped(tag, what, v, cap, b) {
  if (v > cap + 1e-9) return b == null ? [`${tag}: ${what} ${Math.round(v * 100)} % > ${cap * 100} %`] : v > b + 1e-9 ? [`${tag}: ${what} ${Math.round(v * 100)} % tệ hơn baseline ${Math.round(b * 100)} %`] : [];
  return b == null ? [] : [`${tag}: ${what} đã ≤ ${cap * 100} % – xoá khỏi content/qa/muse-lint.baseline.json (chỉ giảm)`];
}
// Một tệp câu hỏi (≥ 20 câu): vị trí đáp án, đáp án lộ qua độ dài, lời giải/câu hỏi lặp
export function mcqSet(tag, Q, base = {}) {
  const e = [], ok = Q.filter(q => Array.isArray(q.options) && Number.isInteger(q.answer) && q.options[q.answer] != null);
  if (ok.length < SET_MIN) return e;
  const pos = {}; for (const q of ok) pos[q.answer] = (pos[q.answer] || 0) + 1;
  const pm = Math.max(...Object.values(pos)) / ok.length; if (pm > POS_MAX) e.push(`${tag}: ${Math.round(pm * 100)} % đáp án dồn một ô > ${POS_MAX * 100} %`);
  e.push(...capped(tag, 'đáp án đúng dài nhất', +(ok.filter(longest).length / ok.length).toFixed(3), LONG_MAX, (base.long || {})[tag]));
  const cs = ok.map(q => key(q.explain?.correct)), ds = ok.flatMap(q => (q.explain?.distractors || []).map(key));
  if (new Set(cs).size / cs.length < UNIQ_MIN) e.push(`${tag}: chỉ ${new Set(cs).size}/${cs.length} lời giải đáp án khác nhau`);
  if (ds.length && new Set(ds).size / ds.length < 0.9) e.push(`${tag}: chỉ ${new Set(ds).size}/${ds.length} lời giải phương án sai khác nhau`);
  return e;
}
// Văn bản bài đọc/đoạn TOEIC: câu lặp lại, vốn từ nghèo bất thường (chép lặp đoạn), tóm tắt tiếng Việt cụt
export function passage(tag, p) {
  const e = [], w = String(p.text ?? '').toLowerCase().match(/[a-z']+/g) || [], s = String(p.text ?? '').split(/(?<=[.!?])\s+/).map(key).filter(x => x.length > 20);
  if (new Set(s).size < s.length) e.push(`${tag}: bài có câu lặp lại nguyên văn`);
  if (w.length >= 100 && new Set(w).size / w.length < 0.4) e.push(`${tag}: vốn từ lặp bất thường (${Math.round(new Set(w).size / w.length * 100)} % từ khác nhau)`);
  if ('summaryVi' in p && (String(p.summaryVi).trim().length < 40 || !VI.test(p.summaryVi))) e.push(`${tag}: tóm tắt tiếng Việt cụt (< 40 ký tự)`);
  const qk = (p.questions || []).filter(q => words(q.q).length).map(q => key(q.q) + '|' + (q.options || []).map(key).sort().join('|'));
  if (new Set(qk).size < qk.length) e.push(`${tag}: câu hỏi trùng trong cùng bài`); // Part 6: câu không có q (chỗ trống trong bài) → không so
  return e;
}
// Một hội thoại nhập vai: lượt AI đủ chữ và không lặp; 2 lựa chọn tiếng Anh, khác nhau thật; lời giải đủ dài, không giữ chỗ
export function dialogue(d) {
  const e = [], ai = (d.turns || []).map(u => key(u.ai));
  if (new Set(ai).size < ai.length) e.push(`${d.id}: lượt AI lặp lại trong cùng hội thoại`);
  for (const [i, u] of (d.turns || []).entries()) {
    const tag = `${d.id}.t${i + 1}`, o = u.options || [];
    if (words(u.ai).length < 2) e.push(`${tag}: lượt AI cụt`);
    if (o.length === 2 && key(o[0].text) === key(o[1].text)) e.push(`${tag}: hai lựa chọn chỉ khác hoa-thường/dấu câu`);
    for (const x of o) {
      if (words(x.text).length < 2 || VI.test(x.text) || !/^[\x20-\x7e’‘“”–—…£€°é]+$/.test(String(x.text))) e.push(`${tag}: lựa chọn phải là câu tiếng Anh ≥ 2 từ`);
      if (String(x.why ?? '').trim().length < 20) e.push(`${tag}: lời giải cụt (< 20 ký tự)`);
      if (HOLD.test(`${x.text} ¦ ${x.why}`)) e.push(`${tag}: còn chữ giữ chỗ (TODO/{biến}/undefined)`);
    }
  }
  return e;
}
// Một tệp hội thoại: đáp án hay nhất không dồn một ô, không lộ qua độ dài ("chọn câu dài hơn là đúng")
export function dialogueSet(tag, L, base = {}) {
  const T = L.flatMap(d => d.turns || []).filter(u => (u.options || []).length === 2 && [0, 1].includes(u.best)); if (T.length < SET_MIN) return [];
  const b0 = T.filter(u => !u.best).length / T.length, e = [];
  if (b0 > 0.6 || b0 < 0.4) e.push(`${tag}: ${Math.round(Math.max(b0, 1 - b0) * 100)} % đáp án hay nhất dồn một ô (cần 40–60 %)`);
  e.push(...capped(tag, 'lựa chọn đúng dài hơn hẳn', +(T.filter(u => String(u.options[u.best].text).length > String(u.options[1 - u.best].text).length + 3).length / T.length).toFixed(3), BEST_LONG_MAX, (base.bestLonger || {})[tag]));
  // Lời giải rập khuôn (22/12): bộ ~16 câu mẫu xoay vòng, chỉ đổi chủ đề, vẫn "khác nhau 100 %" nên lọt luật trùng – đo theo 3 từ mở đầu lặp ≥ 5 lần trong tệp
  const W = T.flatMap(u => u.options.map(o => String(o.why || '').toLowerCase().split(/\s+/).slice(0, 3).join(' '))), c = {}; for (const k of W) c[k] = (c[k] || 0) + 1;
  e.push(...capped(tag, 'lời giải rập khuôn (cùng 3 từ mở đầu)', +(W.filter(k => c[k] >= WHY_TPL_N).length / W.length).toFixed(3), WHY_TPL_MAX, (base.whyTpl || {})[tag]));
  return e;
}
// Mục baseline trỏ tệp không còn (hoặc không thuộc cổng đang chạy: lọc theo tiền tố) → phải xoá
export const stale = (map, seen, prefix) => Object.keys(map || {}).filter(k => k.startsWith(prefix) && !seen.has(k)).map(k => `${k}: không còn trong dữ liệu – xoá khỏi content/qa/muse-lint.baseline.json`);
