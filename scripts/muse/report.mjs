#!/usr/bin/env node
// Gộp báo cáo nạp Muse (nhiều shard) vào sổ `infra/muse-thieu.tsv` = dòng THIẾU/LỖI cần thu lại (file, loại, câu, lý do). Tệp đã nạp đạt thì gỡ khỏi sổ.
//   node scripts/muse/report.mjs [.media-out/.v3]   (đọc *.report.json do scripts/muse/ingest.py ghi)
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2] || '.media-out/.v3', OUT = 'infra/muse-thieu.tsv';
const rows = new Map(); if (fs.existsSync(OUT)) for (const l of fs.readFileSync(OUT, 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c[0]) rows.set(c[0], c); }
let ok = 0, bad = 0;
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(x => x.endsWith('.report.json')) : []) {
  const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const x of r.ok || []) { if (rows.delete(x)) ok++; }
  for (const [kind, L] of [['thu-lai', r.rerecord || []], ['loi', r.other || []]]) for (const x of L) { rows.set(x.file, [x.file, kind, (x.text || '').replace(/[\t\n]/g, ' '), (x.why || '').replace(/[\t\n]/g, ' ')]); bad++; }
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, ['tep\tloai\tcau\tly_do', ...[...rows.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(c => c.join('\t'))].join('\n') + '\n');
console.log(`muse-thieu: ${rows.size} dòng cần thu lại/xử lý (+${bad} mới, −${ok} đã đạt)`);
