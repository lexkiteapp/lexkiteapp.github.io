#!/usr/bin/env node
// Nạp lời giải TIẾNG VIỆT do Muse viết (cd*.json: {items:[{id, vi:{hook,why,wrong}}]}) vào content/explain/usage.json (khoá `vi`, cạnh `en`).
//   node scripts/explain/ingest-vi.mjs <thư mục TRA-VE> [...thêm] [--write]   (mặc định chỉ in kế hoạch; ghi cùng định dạng scripts/explain/job.mjs)
// Kiểm khi nạp: id có trong usage.json, `wrong` đúng bộ khoá của en, không ghi đè vi đã có. Luật chữ do scripts/test/usage-vi-data.mjs gác.
import fs from 'node:fs'; import path from 'node:path';
const W = process.argv.includes('--write'), dirs = process.argv.slice(2).filter(a => !a.startsWith('--'));
const F = new URL('../../content/explain/usage.json', import.meta.url), DB = JSON.parse(fs.readFileSync(F, 'utf8'));
let n = 0; const bad = [];
for (const d of dirs) for (const f of fs.readdirSync(d).filter(x => x.endsWith('.json')).sort()) for (const it of JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).items) {
  const e = DB[it.id], v = it.vi;
  if (!e) { bad.push(`${f}: id lạ ${it.id}`); continue; }
  if (e.vi) { bad.push(`${f}: ${it.id} đã có vi`); continue; }
  if (!v || Object.keys(v).sort().join() !== 'hook,why,wrong' || Object.keys(v.wrong || {}).sort().join('|') !== Object.keys(e.en.wrong || {}).sort().join('|')) { bad.push(`${f}: ${it.id} khuôn/wrong lệch en`); continue; }
  e.vi = v; n++;
}
console.log(`${W ? 'nạp' : 'sẽ nạp'} ${n} mục vi · lỗi ${bad.length}${bad.length ? '\n' + bad.slice(0, 10).join('\n') : ''}`);
if (bad.length) process.exit(1);
if (W) fs.writeFileSync(F, JSON.stringify(Object.fromEntries(Object.entries(DB).sort(([a], [b]) => (a < b ? -1 : 1))), null, 0).replace(/\},"/g, '},\n"'));
