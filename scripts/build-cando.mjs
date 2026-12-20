// 🏅 Build nội dung bài Can-do hằng tháng (docs/specs/cando-monthly.md): content/cando/monthly/<LV>.json (gói Muse MUSE-CHU_cando-thang-300, đã qua kiem-tra.py)
//   → web/cpack/cando/<LV>.js (self.CANDO_FORMS[LV] = { items, candoTr, notes }) + web/cpack/cando/index.js (self.CANDO_LEVELS = cấp đã có).
// Kiểm tối thiểu ở đây (lược đồ đầy đủ do kiem-tra.py + scripts/test/cando-monthly.mjs): cando id có trong lkf.json, đủ 6 đề × 10 câu.
// Chạy: node scripts/build-cando.mjs [--check]
import fs from 'node:fs';
const ROOT = new URL('../', import.meta.url), P = p => new URL(p, ROOT);
const CHECK = process.argv.includes('--check'), LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const lkf = new Set(JSON.parse(fs.readFileSync(P('content/framework/lkf.json'), 'utf8')).objectives.map(o => o.id));
const out = {}, errs = [], have = [];
for (const lv of LV) {
  const f = P(`content/cando/monthly/${lv}.json`);
  if (!fs.existsSync(f)) continue;
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (d.lv !== lv) errs.push(`${lv}: lv = ${d.lv}`);
  const items = (d.items || []).map(({ id, form, n, cando, skill, type, text, q, qTr, options, answer, why }) => ({ id, form, n, cando, skill, type, text, q, qTr, options, answer, why }));
  for (let k = 1; k <= 6; k++) if (items.filter(x => x.form === k).length !== 10) errs.push(`${lv}: đề ${k} không đủ 10 câu`);
  for (const x of items) if (!lkf.has(x.cando)) errs.push(`${lv} ${x.id}: cando ${x.cando} không có trong lkf.json`);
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
