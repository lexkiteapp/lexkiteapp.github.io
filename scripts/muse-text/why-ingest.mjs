#!/usr/bin/env node
/* Nạp gói Muse chữ MUSE-CHU_why-<lang>-<n> (TRA-VE/whyl-<lang>-<n>.json) vào web/cpack/grammar-l1/<lang>.js: kiểm lại bằng CÙNG luật (why-rules.mjs), gộp với mục đã có (không đè, bỏ mục trùng),
 * ghi lại tệp theo khuôn tệp tay, nâng sàn scripts/test/l1-floors.json (CHỈ TĂNG). Sau đó chạy: node scripts/test/l1-notes.mjs (cổng cuối) + node scripts/world/why-l1-report.mjs.
 *   node scripts/muse-text/why-ingest.mjs <whyl-lang-n.json> [--root <thư mục gốc repo>] [--dry] */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT as R0, lessons, loadL1, writeL1 } from './why-lib.mjs';
import { checkEntry, norm } from './why-rules.mjs';
const A = process.argv.slice(2), ri = A.indexOf('--root'), file = A.find((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1)), ROOT = ri >= 0 ? path.resolve(A[ri + 1]) : R0;
if (!file) { console.error('cần tệp whyl-<lang>-<n>.json'); process.exit(2); }
const P = JSON.parse(fs.readFileSync(file, 'utf8')), l = P.lang, G = lessons(ROOT), ids = new Set(G.map(x => x.id));
if (!/^[a-z]{2}$/.test(l || '')) { console.error('thiếu lang'); process.exit(2); }
const D = loadL1(l, ROOT), st = { seen: new Set(), pats: [] }, err = [];
for (const [id, list] of Object.entries(D.notes)) for (const [i, x] of list.entries()) { st.seen.add(norm(x[0])); const lq = String(x[3] || '').split('→')[0].trim(); st.pats.push({ bt: new Set(String(x[0]).toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean)), lq, at: `${id}#${i + 1}` }); }
let add = 0;
for (const [id, list] of Object.entries(P.notes || {})) {
  if (!ids.has(id)) { err.push(`bài không tồn tại: ${id}`); continue; }
  for (const [i, x] of list.entries()) { const e = checkEntry(l, x, `${l}/${id}#${i + 1}`, st); if (e.length) err.push(...e); else { (D.notes[id] = D.notes[id] || []).push(x); add++; } }
}
if (err.length) { console.error(err.slice(0, 40).join('\n') + (err.length > 40 ? `\n… +${err.length - 40}` : '') + `\n✗ ${err.length} lỗi – KHÔNG ghi (sửa gói rồi nạp lại)`); process.exit(1); }
if (P.title) D.title = P.title; if (P.because) D.because = P.because;
const total = Object.values(D.notes).flat().length;
if (A.includes('--dry')) { console.log(`(dry) ${l}: +${add} → ${total} mục`); process.exit(0); }
writeL1(l, D, G.map(x => x.id), ROOT);
const fp = path.join(ROOT, 'scripts/test/l1-floors.json'), fl = JSON.parse(fs.readFileSync(fp, 'utf8')); fl[l] = Math.max(fl[l] || 0, total); fs.writeFileSync(fp, JSON.stringify(fl));
console.log(`✓ ${l}: +${add} mục → ${total} (${Object.keys(D.notes).length} bài); sàn l1-floors ${fl[l]}`);
