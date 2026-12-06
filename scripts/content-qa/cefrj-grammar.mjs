#!/usr/bin/env node
// Thước ngoài cho độ phủ ngữ pháp: đối chiếu 300 điểm EN (content/framework/grammar-inventory.json) với CEFR-J Grammar Profile
// (openlanguageprofiles/olp-en-cefrj, bản 20180315; © Tono Laboratory, TUFS – dùng thương mại được khi ghi nguồn). Chỉ đối chiếu, KHÔNG ship lại bộ dữ liệu:
// CSV tải lúc chạy (hoặc --csv <file>), repo chỉ giữ bản đối chiếu mã↔mã (content/framework/cefrj-grammar-map.json) và báo cáo.
// Dùng: node scripts/content-qa/grammar-map-check.mjs --cefrj [--csv f] [--write]   (--write ghi content/pipeline/GRAMMAR-CEFRJ.md)
// Lỗi (exit 1) chỉ khi bản đối chiếu hỏng (mã lạ / điểm lạ / mục CEFR-J chưa được xếp). Điểm thiếu chỉ báo cáo – không nới, không cắt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from '../lib/content-load.mjs';

export const CSV_URL = 'https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-grammar-profile-20180315.csv';
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export function parseCsv(t) { // CSV có ngoặc kép + xuống dòng trong ô
  const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.length > 1 || r[0]) rows.push(r); r = []; }
    else c += ch;
  }
  if (c || r.length) { r.push(c); rows.push(r); }
  const h = rows.shift(); return rows.map(x => Object.fromEntries(h.map((k, i) => [k, x[i] || ''])));
}
export function compare(csvRows, inv, map) {
  const pts = new Map(inv.points.map(p => [p.id, p])), errs = [], items = [];
  for (const r of csvRows) {
    const lv = (r['CEFR-J Level'].match(/^[ABC][12]/) || [])[0]; if (!lv) continue;
    const id = r.ID, key = map[id] ? id : id.split('-')[0];
    items.push({ id, key, level: lv, item: r['Grammatical Item'], code: r['Shorthand Code'], ids: map[key] });
  }
  for (const it of items) if (!it.ids) errs.push(`mục CEFR-J ${it.id} (${it.item}) chưa có trong cefrj-grammar-map.json`);
  const known = new Set(csvRows.map(r => r.ID));
  for (const [k, ids] of Object.entries(map)) { if (!known.has(k)) errs.push(`bản đối chiếu: mã CEFR-J "${k}" không có trong CSV`); for (const i of ids) if (!pts.has(i)) errs.push(`bản đối chiếu: ${k} → điểm "${i}" không có trong kho`); }
  const missing = {}, late = {}, covered = {}; LV.forEach(l => { missing[l] = []; late[l] = []; covered[l] = 0; });
  for (const it of items) {
    if (!it.ids) continue;
    if (!it.ids.length) { missing[it.level].push(it); continue; }
    const best = Math.min(...it.ids.map(i => LV.indexOf(pts.get(i)?.level)));
    if (best > LV.indexOf(it.level)) late[it.level].push({ ...it, ours: LV[best] }); else covered[it.level]++;
  }
  const used = new Set(items.flatMap(i => i.ids || []));
  const extra = inv.points.filter(p => !used.has(p.id));
  return { errs, items, missing, late, covered, extra };
}
export async function loadCsv(file) {
  if (file) return fs.readFileSync(path.resolve(file), 'utf8');
  const r = await fetch(CSV_URL); if (!r.ok) throw new Error(`CSV CEFR-J: HTTP ${r.status}`); return r.text();
}
export function report(c, nPts) {
  const L = [], n = c.items.length, ok = LV.reduce((a, l) => a + c.covered[l], 0), lateN = LV.reduce((a, l) => a + c.late[l].length, 0), missN = LV.reduce((a, l) => a + c.missing[l].length, 0);
  L.push('# Độ phủ ngữ pháp so với CEFR-J Grammar Profile', '',
    '> Sinh bởi `node scripts/content-qa/grammar-map-check.mjs --cefrj --write`. Thước ngoài, chỉ đối chiếu (không ship lại dữ liệu).',
    '> Nguồn: CEFR-J Grammar Profile ver. 20180315 – Tono Laboratory, Tokyo University of Foreign Studies (openlanguageprofiles/olp-en-cefrj). Bản đối chiếu mã: `content/framework/cefrj-grammar-map.json`.', '',
    `**${n} mục CEFR-J có cấp** ↔ ${nPts} điểm của Lexkite: **${ok} phủ đúng cấp**, **${lateN} dạy muộn hơn cấp CEFR-J**, **${missN} chưa có điểm**. ${c.extra.length} điểm Lexkite nằm ngoài CEFR-J (mở rộng B2–C2, chính tả, từ vựng…).`, '',
    '| Cấp CEFR-J | Mục | Phủ đúng cấp | Dạy muộn | Thiếu |', '|---|---|---|---|---|');
  for (const l of LV) { const t = c.covered[l] + c.late[l].length + c.missing[l].length; if (t) L.push(`| ${l} | ${t} | ${c.covered[l]} | ${c.late[l].length} | ${c.missing[l].length} |`); }
  L.push('', '## Thiếu (chưa có điểm tương ứng) – theo cấp CEFR-J', '');
  for (const l of LV) if (c.missing[l].length) { L.push(`### ${l}`); for (const it of c.missing[l]) L.push(`- CEFR-J ${it.id}: ${it.item} (\`${it.code}\`)`); L.push(''); }
  if (!missN) L.push('_Không có._', '');
  L.push('## Dạy muộn hơn cấp CEFR-J (điểm Lexkite sớm nhất ở cấp sau)', '');
  for (const l of LV) if (c.late[l].length) { L.push(`### CEFR-J ${l}`); for (const it of c.late[l]) L.push(`- ${it.id}: ${it.item} → Lexkite ${it.ours} (${it.ids.join(', ')})`); L.push(''); }
  if (!lateN) L.push('_Không có._', '');
  return L.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
export async function run(argv) {
  const arg = k => { const i = argv.indexOf(k); return i > 0 ? argv[i + 1] : undefined; };
  const inv = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/framework/grammar-inventory.json'), 'utf8'));
  const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/framework/cefrj-grammar-map.json'), 'utf8')).map;
  const c = compare(parseCsv(await loadCsv(arg('--csv'))), inv, map), md = report(c, inv.points.length);
  const out = path.join(ROOT, 'content/pipeline/GRAMMAR-CEFRJ.md');
  if (argv.includes('--write')) fs.writeFileSync(out, md);
  else if (fs.existsSync(out) && fs.readFileSync(out, 'utf8') !== md) c.errs.push('content/pipeline/GRAMMAR-CEFRJ.md lệch – chạy lại với --write');
  if (c.errs.length) { c.errs.slice(0, 40).forEach(e => console.log('✗', e)); console.log(`✗ cefrj-grammar: ${c.errs.length} lỗi`); process.exit(1); }
  console.log(`✓ cefrj-grammar: ${c.items.length} mục CEFR-J – phủ ${LV.reduce((a, l) => a + c.covered[l], 0)}, muộn ${LV.reduce((a, l) => a + c.late[l].length, 0)}, thiếu ${LV.reduce((a, l) => a + c.missing[l].length, 0)}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await run(process.argv.slice(2));
