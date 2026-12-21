#!/usr/bin/env node
// Cổng "đúng cấp" cho bài ĐỌC (READINGS, READTESTS) và bài NGHE (LISTENING) – 0 token, chỉ đọc repo (chủ yêu cầu 6/12).
// Với mỗi bài cấp L (khoảng "B2–C1" lấy đầu trên, "B1+" = cấp kế): đối chiếu từng từ với kho từ một nguồn (loadAllPlus, cột CEFR).
//   Luật 1: ≥ 95 % số từ (đã biết cấp) nằm ở cấp ≤ L.      Luật 2: KHÔNG từ nào vượt cấp > L+1 (cùng ngưỡng với cefrOver của cổng QA).
// Từ có trong danh sách từ của chính bài (keywords / vocab) được dạy sẵn → tính là trong cấp. Từ không có trong kho (tên riêng, từ lạ) không vào mẫu số, chỉ báo cáo.
// Bài đỏ có sẵn nằm ở content/pipeline/level-fit.baseline.json (chỉ GIẢM: bài mới phải sạch; bài trong baseline không được tệ hơn, hết đỏ thì phải xoá khỏi baseline).
// Dùng: node scripts/content-qa/level-fit.mjs [--write]   (--write ghi content/pipeline/LEVEL-FIT.md + level-fit.baseline.json theo hiện trạng – chỉ khi sửa bài, không để nới)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { IRR } from '../lib/irregular.mjs';
import { loadContent, ROOT } from '../lib/content-load.mjs';

export const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], MIN_PCT = 0.95, OVER_GAP = 1;
// Luật CỨNG (kiểm đột biến 21/12 – các kiểu này từng lọt cổng; không vào baseline): nhãn cấp phải hợp lệ, khoảng cấp ≤ 1 bậc, bài đủ dài,
// từ ngoài kho ≤ 30 % (nhồi từ lạ/sai chính tả làm mẫu số rỗng), từ khó được miễn nhờ danh sách từ của bài ≤ 12 % số từ đã biết.
const MIN_WORDS = 40, MAX_UNKNOWN = 0.3, MAX_TAUGHT = 0.12, MAX_SPAN = 1;
const rank = l => LV.indexOf(String(l || '').slice(0, 2).toUpperCase()) + 1;
export function topLevel(label) {
  const s = String(label || '').toUpperCase(), m = s.match(/[ABC][12]/g) || []; if (!m.length) return 0;
  return Math.min(6, rank(m[m.length - 1]) + (/\+\s*$/.test(s) ? 1 : 0));
}
export const tokens = t => (String(t || '').replace(/<[^>]+>/g, ' ').match(/[A-Za-z][A-Za-z'’]*/g) || []).map(w => w.toLowerCase().replace(/’/g, "'"));
export function forms(w) { // dạng gốc có thể (không cần từ điển hình thái): đủ để bắt biến cách thường gặp
  const o = [w], add = x => { if (x.length > 1) o.push(x); };
  if (w.endsWith("'s")) add(w.slice(0, -2));
  if (w.endsWith('ies')) add(w.slice(0, -3) + 'y'); if (w.endsWith('es')) add(w.slice(0, -2)); if (w.endsWith('s')) add(w.slice(0, -1));
  if (w.endsWith('ied')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('ed')) { add(w.slice(0, -2)); add(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) add(w.slice(0, -3)); }
  if (w.endsWith('ing')) { add(w.slice(0, -3)); add(w.slice(0, -3) + 'e'); if (/(.)\1ing$/.test(w)) add(w.slice(0, -4)); }
  if (w.endsWith('er')) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  if (w.endsWith('est')) { add(w.slice(0, -3)); add(w.slice(0, -2)); }
  if (w.endsWith('ly')) { add(w.slice(0, -2)); if (w.endsWith('ily')) add(w.slice(0, -3) + 'y'); }
  return o;
}
// Cấp của một dạng chữ đã có trong kho = cấp THẤP NHẤT giữa chính nó và từ gốc chắc chắn (số nhiều -s/-es/-ies, dạng bất quy tắc):
// "minutes" (biên bản, C1) trong bài A2 là "minute"; "found" (sáng lập, B2) là quá khứ của "find". Không đổi tập từ đã biết/ngoài kho.
const IRR_BASE = Object.fromEntries(Object.entries(IRR).flatMap(([b, fs]) => fs.split('|').map(f => [f, b])));
export const rankOf = (lex, w) => {
  let r = 0; for (const c of forms(w)) if (lex.has(c)) { r = lex.get(c); break; } if (!r) return 0;
  const base = [IRR_BASE[w], /[^s]s$/.test(w) && w.slice(0, -1), w.endsWith('es') && w.slice(0, -2), w.endsWith('ies') && w.slice(0, -3) + 'y'];
  for (const c of base) if (c && c.length >= 3 && lex.has(c)) r = Math.min(r, lex.get(c));
  return r;
};
export function analyze(text, level, lex, taught = new Set()) {
  const L = topLevel(level); let known = 0, inLevel = 0, unknown = 0, total = 0, excused = 0; const over = new Map();
  // từ đã dạy tính cả biến cách: bài dạy "stall" thì "stalls" cũng là đã dạy
  for (const w of tokens(text)) {
    total++; const r = rankOf(lex, w); if (!r) { unknown++; continue; }
    known++; if (r <= L || forms(w).some(f => taught.has(f))) { inLevel++; if (r > L) excused++; continue; }
    if (r > L + OVER_GAP) over.set(w, r);
  }
  return { L, total, known, unknown, excused, pct: known ? inLevel / known : 1, over: [...over.keys()].sort() };
}
// Lỗi khuôn của một bài (không phụ thuộc baseline): trả về mảng lý do, rỗng = hợp lệ
export function shape(level, a) {
  const e = [], m = String(level || '').toUpperCase().match(/[ABC][12]/g) || [];
  if (!a.L) e.push(`nhãn cấp "${level ?? ''}" không hợp lệ (cần A1…C2)`);
  else if (rank(m[m.length - 1]) - rank(m[0]) > MAX_SPAN || rank(m[0]) > rank(m[m.length - 1])) e.push(`khoảng cấp "${level}" rộng hơn ${MAX_SPAN} bậc`);
  if (a.total < MIN_WORDS) e.push(`bài chỉ ${a.total} từ < ${MIN_WORDS}`);
  else if (a.unknown / a.total > MAX_UNKNOWN) e.push(`${Math.round(a.unknown / a.total * 100)} % từ ngoài kho > ${MAX_UNKNOWN * 100} % (từ lạ/sai chính tả không được đo cấp)`);
  if (a.known && a.excused / a.known > MAX_TAUGHT) e.push(`${Math.round(a.excused / a.known * 100)} % từ vượt cấp được miễn nhờ danh sách từ của bài > ${MAX_TAUGHT * 100} %`);
  return e;
}
export const bad = a => a.L > 0 && (a.pct < MIN_PCT || a.over.length > 0);
const taughtOf = list => new Set((list || []).flatMap(x => tokens(typeof x === 'string' ? x : x?.w)));
export function unitsOf(c) {
  const U = [];
  for (const r of c.READINGS || []) U.push({ id: `read:${r.id}`, level: r.level, text: r.text, taught: taughtOf(r.keywords) });
  for (const t of c.READTESTS || []) for (const p of t.passages || []) U.push({ id: `readtest:${t.id}#${p.n}`, level: p.level, text: (p.paras || []).map(x => x.t).join(' '), taught: taughtOf(p.vocab) });
  for (const l of c.LISTENING || []) U.push({ id: `listen:${l.id}`, level: l.level, text: (l.script || []).filter(x => x.t).map(x => x.t).join(' '), taught: taughtOf(l.vocab) });
  // Đề Cambridge (nhãn cấp của cả đề): văn bản đọc (text/texts/thông báo của từng câu) và lời thoại nghe – mỗi đề 2 bài đo
  const flat = x => (Array.isArray(x) ? x.join(' ') : String(x || ''));
  for (const t of c.CAMBRIDGE || []) {
    const rw = (t.rw?.parts || []).flatMap(p => [flat(p.text), ...(p.texts || []).map(x => flat(x.text)), ...(p.items || []).map(i => flat(i.text))]).join(' ');
    const ls = (t.listening?.parts || []).flatMap(p => (p.units || []).flatMap(u => (u.script || []).filter(x => x.t).map(x => x.t))).join(' ');
    if (t.rw) U.push({ id: `cam:${t.id}#rw`, level: t.level, text: rw, taught: new Set() });
    if (t.listening) U.push({ id: `cam:${t.id}#listen`, level: t.level, text: ls, taught: new Set() });
  }
  return U;
}
export function check(units, lex, baseline = {}) {
  const errs = [], rows = [];
  for (const u of units) {
    const a = analyze(u.text, u.level, lex, u.taught), b = baseline[u.id]; rows.push({ id: u.id, level: u.level, ...a });
    for (const m of shape(u.level, a)) errs.push(`${u.id}: ${m}`);
    if (!bad(a)) { if (b) errs.push(`${u.id}: đã đạt cấp ${u.level} – xoá khỏi level-fit.baseline.json (baseline chỉ giảm)`); continue; }
    if (!b) { errs.push(`${u.id} (${u.level}): ${(a.pct * 100).toFixed(1)} % từ trong cấp${a.pct < MIN_PCT ? ` < ${MIN_PCT * 100} %` : ''}${a.over.length ? `, từ vượt cấp: ${a.over.slice(0, 8).join(', ')}` : ''}`); continue; }
    const fresh = a.over.filter(w => !(b.over || []).includes(w));
    if (a.pct + 1e-9 < b.pct - 0.0005 || fresh.length) errs.push(`${u.id}: tệ hơn baseline (${(a.pct * 100).toFixed(1)} % < ${(b.pct * 100).toFixed(1)} % hoặc từ vượt cấp mới: ${fresh.join(', ') || '–'})`);
  }
  const ids = new Set(units.map(u => u.id)); for (const id of Object.keys(baseline)) if (!ids.has(id)) errs.push(`baseline: bài "${id}" không còn trong nội dung – xoá khỏi baseline`);
  return { errs, rows };
}
export function report(rows) {
  const L = ['# Bài đọc/nghe đúng cấp (level-fit)', '', '> Sinh bởi `node scripts/content-qa/level-fit.mjs --write`. Luật: ≥ 95 % từ trong cấp, không từ vượt cấp > 1 bậc (từ đã có trong danh sách từ của bài tính là đã dạy). Bài đỏ có sẵn ở `level-fit.baseline.json` (chỉ giảm).', ''];
  const by = {}; for (const r of rows) (by[r.id.split(':')[0]] ||= []).push(r);
  L.push('| Loại | Bài | Đỏ | Trung bình trong cấp |', '|---|---|---|---|');
  for (const [k, a] of Object.entries(by)) L.push(`| ${k} | ${a.length} | ${a.filter(bad).length} | ${(a.reduce((s, x) => s + x.pct, 0) / a.length * 100).toFixed(1)} % |`);
  L.push('', '## Bài đỏ (xếp theo % trong cấp tăng dần)', '', '| Bài | Cấp | % trong cấp | Từ vượt cấp |', '|---|---|---|---|');
  for (const r of rows.filter(bad).sort((a, b) => a.pct - b.pct)) L.push(`| ${r.id} | ${r.level} | ${(r.pct * 100).toFixed(1)} % | ${r.over.slice(0, 10).join(', ')}${r.over.length > 10 ? ` … +${r.over.length - 10}` : ''} |`);
  return L.join('\n') + '\n';
}
export async function buildLex() {
  const { loadAllPlus } = await import('../lexicon/lib.mjs'), lex = new Map();
  for (const { row } of await loadAllPlus()) { const w = String(row[0] || '').toLowerCase(), r = rank(row[8]); if (w && r && !w.includes(' ') && !(lex.get(w) <= r)) lex.set(w, r); }
  return lex;
}
export async function run(argv) {
  const BASE = path.join(ROOT, 'content/pipeline/level-fit.baseline.json'), MD = path.join(ROOT, 'content/pipeline/LEVEL-FIT.md');
  const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {}, units = unitsOf(loadContent()), lex = await buildLex();
  if (argv.includes('--write')) {
    const rows = check(units, lex, {}).rows; const nb = {};
    for (const r of rows.filter(bad)) nb[r.id] = { pct: +r.pct.toFixed(4), over: r.over };
    const worse = Object.keys(nb).filter(id => base[id] && (nb[id].pct < base[id].pct - 0.0005 || nb[id].over.some(w => !base[id].over.includes(w))));
    if (worse.length) { console.log(`✗ level-fit --write: không được ghi baseline tệ hơn (${worse.slice(0, 5).join(', ')})`); process.exit(1); }
    const added = Object.keys(nb).filter(id => !base[id]);
    if (Object.keys(base).length && added.length) { console.log(`✗ level-fit --write: bài mới đỏ không được vào baseline (${added.slice(0, 5).join(', ')}) – sửa bài`); process.exit(1); }
    fs.writeFileSync(BASE, JSON.stringify(nb, null, 1) + '\n'); fs.writeFileSync(MD, report(rows));
    console.log(`✓ level-fit: ghi baseline ${Object.keys(nb).length}/${rows.length} bài đỏ`); return;
  }
  const { errs, rows } = check(units, lex, base);
  if (fs.existsSync(MD) && fs.readFileSync(MD, 'utf8') !== report(rows)) errs.push('content/pipeline/LEVEL-FIT.md lệch – chạy node scripts/content-qa/level-fit.mjs --write');
  if (errs.length) { errs.slice(0, 40).forEach(e => console.log('✗', e)); if (errs.length > 40) console.log(`… +${errs.length - 40} lỗi`); console.log(`✗ level-fit: ${errs.length} lỗi`); process.exit(1); }
  console.log(`✓ level-fit: ${rows.length} bài đọc/nghe, ${rows.filter(bad).length} đỏ có sẵn (baseline), 0 bài mới vượt cấp`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await run(process.argv.slice(2));
