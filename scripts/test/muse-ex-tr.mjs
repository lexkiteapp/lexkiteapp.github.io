// Gói Muse "ví dụ dịch" de/es/fi/fr/ja/ko/pt/zh (scripts/muse/ingest-ex-tr.mjs): mọi exTr đã nạp phải qua validate() của cổng đích; sàn số câu chỉ đi lên (không cắt).
import fs from 'node:fs'; import path from 'node:path'; import { coreFiles, validate } from '../target/lib.mjs';
let bad = 0; const t = (n, ok) => { if (!ok) { bad++; console.error('✗', n); } else console.log('✓', n); };
const FLOOR = { ja: 1650, ko: 1650, pt: 2100, de: 465, es: 2965, fi: 266, fr: 869, zh: 231 };
for (const tl of Object.keys(FLOOR)) {
  let n = 0, errs = [];
  for (const f of coreFiles(tl)) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); n += d.words.filter(w => w.exTr).length; errs.push(...validate(d).filter(e => /exTr/.test(e)).map(e => path.basename(f) + ': ' + e)); }
  t(`${tl}: exTr hợp lệ (${errs.slice(0, 3).join(' | ')})`, errs.length === 0);
  t(`${tl}: ≥ ${FLOOR[tl]} từ có exTr trong lõi (hiện ${n})`, n >= FLOOR[tl]);
}
process.exit(bad ? 1 : 0);
