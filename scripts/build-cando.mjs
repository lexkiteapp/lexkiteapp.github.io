// 🏅 Build nội dung bài Can-do hằng tháng (docs/specs/cando-monthly.md): content/cando/monthly/<LV>.json (gói Muse MUSE-CHU_cando-thang-300, đã qua kiem-tra.py)
//   → web/cpack/cando/<LV>.js (self.CANDO_FORMS[LV] = { items, candoTr, notes }) + web/cpack/cando/index.js (self.CANDO_LEVELS = cấp đã có).
// Cổng nội dung (content/qa/sources.json › cando): lược đồ từng câu, Can-do đúng cấp + đúng kỹ năng (lkf.json), đủ 6 đề × 10 câu, 10 Can-do khác nhau mỗi đề,
//   bản dịch đủ 15 ngôn ngữ (qTr, candoTr, notes 4 dải × 2). Lỗi → exit 1 (scripts/test/cando-monthly.mjs chạy --check).
// Chạy: node scripts/build-cando.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = new URL('../', import.meta.url), P = p => new URL(p, ROOT);
const CHECK = process.argv.includes('--check'), LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const OBJ = new Map(JSON.parse(fs.readFileSync(P('content/framework/lkf.json'), 'utf8')).objectives.map(o => [o.id, o]));
const LANGS = ['vi', 'en', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'], SKILL = { read: 'R', listen: 'L', reply: 'I', order: 'W', mediate: 'M' };
const tr15 = o => o && typeof o === 'object' && LANGS.every(l => typeof o[l] === 'string' && o[l].trim());
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length, MAXW = { A1: 45, A2: 60, B1: 80, B2: 100, C1: 120 };
export function check(lv, d) { // → danh sách lỗi (rỗng = đạt)
  const e = [], items = d.items || [];
  if (d.lv !== lv) e.push(`${lv}: lv = ${d.lv}`);
  for (let k = 1; k <= 6; k++) { const f = items.filter(x => x.form === k); if (f.length !== 10) e.push(`${lv}: đề ${k} có ${f.length}/10 câu`); if (new Set(f.map(x => x.cando)).size !== f.length) e.push(`${lv}: đề ${k} lặp Can-do`); }
  for (const x of items) {
    const o = OBJ.get(x.cando), w = `${lv} ${x.id}`;
    if (!o) { e.push(`${w}: cando ${x.cando} không có trong lkf.json`); continue; }
    if (String(o.level).replace('+', '') !== lv) e.push(`${w}: cando ${x.cando} cấp ${o.level} ≠ ${lv}`);
    if (!SKILL[x.type] || o.skill !== SKILL[x.type] || x.skill !== o.skill) e.push(`${w}: type ${x.type} / skill ${x.skill} không khớp Can-do ${o.skill}`);
    if (!x.q || !tr15(x.qTr)) e.push(`${w}: thiếu q hoặc qTr 15 ngôn ngữ`);
    if (x.type === 'order') { if (typeof x.answer !== 'string' || words(x.answer) < 5 || words(x.answer) > 14) e.push(`${w}: câu sắp xếp phải 5–14 từ`); }
    else {
      if (!Array.isArray(x.options) || x.options.length !== 4 || new Set(x.options.map(v => String(v).trim().toLowerCase())).size !== 4 || !(Number.isInteger(x.answer) && x.answer >= 0 && x.answer < 4)) e.push(`${w}: cần 4 lựa chọn khác nhau + answer 0–3`);
      if (!x.text || words(x.text) > MAXW[lv]) e.push(`${w}: text trống hoặc quá ${MAXW[lv]} từ`);
      if (!x.why) e.push(`${w}: thiếu why`);
      else if ((x.type === 'read' || x.type === 'listen') && !String(x.text).includes(x.why)) e.push(`${w}: why phải trích nguyên văn từ text`);
    }
  }
  for (const c of new Set(items.map(x => x.cando))) if (!tr15((d.candoTr || {})[c])) e.push(`${lv}: candoTr ${c} thiếu bản dịch 15 ngôn ngữ`);
  for (const b of ['top', 'good', 'mid', 'low']) for (const v of [1, 2]) if (!tr15(((d.notes || []).find(n => n.band === b && n.v === v) || {}).tr)) e.push(`${lv}: notes ${b} v${v} thiếu 15 ngôn ngữ`);
  return e;
}
function main() {
  const out = {}, errs = [], have = [];
  for (const lv of LV) {
    const f = P(`content/cando/monthly/${lv}.json`);
    if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, 'utf8'));
    errs.push(...check(lv, d));
    const items = (d.items || []).map(({ id, form, n, cando, skill, type, text, q, qTr, options, answer, why }) => ({ id, form, n, cando, skill, type, text, q, qTr, options, answer, why }));
    const used = new Set(items.map(x => x.cando)), candoTr = Object.fromEntries(Object.entries(d.candoTr || {}).filter(([k]) => used.has(k)));
    out[`web/cpack/cando/${lv}.js`] = `/* TỰ SINH bởi scripts/build-cando.mjs từ content/cando/monthly/${lv}.json – KHÔNG sửa tay. */\n(self.CANDO_FORMS || (self.CANDO_FORMS = {}))[${JSON.stringify(lv)}] = ${JSON.stringify({ items, candoTr, notes: d.notes || [] })};\n`;
    have.push(lv);
  }
  out['web/cpack/cando/index.js'] = `/* TỰ SINH bởi scripts/build-cando.mjs – cấp đã có nội dung bài Can-do hằng tháng (rỗng = chưa mở lối vào). */\nself.CANDO_LEVELS = ${JSON.stringify(have)};\n`;
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  let bad = 0;
  for (const [p, s] of Object.entries(out)) {
    const cur = fs.existsSync(P(p)) ? fs.readFileSync(P(p), 'utf8') : null;
    if (cur === s) continue;
    if (CHECK) { console.error(`✗ ${p} lệch nguồn – chạy node scripts/build-cando.mjs`); bad++; } else fs.writeFileSync(P(p), s);
  }
  for (const f of fs.readdirSync(P('web/cpack/cando/'))) if (!out['web/cpack/cando/' + f]) { if (CHECK) { console.error(`✗ web/cpack/cando/${f} thừa`); bad++; } else fs.unlinkSync(P('web/cpack/cando/' + f)); }
  if (bad) process.exit(1);
  console.log(`✓ build-cando: ${have.length ? have.join(' ') : 'chưa có cấp nào'}${CHECK ? ' (khớp)' : ''}`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main(); // import { check } (test) không chạy build
