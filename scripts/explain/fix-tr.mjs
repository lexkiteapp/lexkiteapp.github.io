#!/usr/bin/env node
// Nạp bản dịch lời giải đã SỬA (Muse: dich-*.json {items:[{k,lang,tr}]}) vào web/i18n/explain/<lang>.json. Mặc định chỉ in kế hoạch.
//   node scripts/explain/fix-tr.mjs <thư mục TRA-VE> [...] [--write]
// Chỉ thay khoá ĐÃ CÓ, và bản mới phải qua trIssues() (cổng explain-i18n) so với web/i18n/explain/en.json: không còn lỗi → mới nạp.
import fs from 'node:fs'; import path from 'node:path'; import { trIssues } from '../content-qa/lib.mjs';
const W = process.argv.includes('--write'), dirs = process.argv.slice(2).filter(a => !a.startsWith('--')), P = l => new URL(`../../web/i18n/explain/${l}.json`, import.meta.url);
const en = JSON.parse(fs.readFileSync(P('en'), 'utf8')), DB = {}, bad = [], seen = new Set(); let n = 0;
for (const d of dirs) for (const f of fs.readdirSync(d).filter(x => x.endsWith('.json')).sort()) for (const it of JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).items) {
  const db = DB[it.lang] || (DB[it.lang] = JSON.parse(fs.readFileSync(P(it.lang), 'utf8'))), id = it.lang + '|' + it.k;
  if (!(it.k in db) || !(it.k in en)) { bad.push(`${f}: ${id} không có trong kho`); continue; }
  if (seen.has(id)) { bad.push(`${f}: ${id} trùng`); continue; } seen.add(id);
  const iss = trIssues(en[it.k], it.tr, it.lang); if (iss.length) { bad.push(`${f}: ${id}: ${iss.join('; ')}`); continue; }
  db[it.k] = it.tr; n++;
}
console.log(`${W ? 'nạp' : 'sẽ nạp'} ${n} bản dịch · lỗi ${bad.length}${bad.length ? '\n' + bad.slice(0, 15).join('\n') : ''}`);
if (bad.length) process.exit(1);
if (W) for (const [l, db] of Object.entries(DB)) fs.writeFileSync(P(l), JSON.stringify(db));
