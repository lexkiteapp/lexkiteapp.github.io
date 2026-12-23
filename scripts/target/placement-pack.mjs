#!/usr/bin/env node
// Gói xếp lớp khóa đích (docs/specs/target-placement.md): chuẩn hoá content/target/<tl>/placement.json (3 khuôn nguồn: es/fr {q,o,a:chỉ số}, pt/ko {lv,s,a:chữ}, ja {level,s,a:chữ}) → web/cpack/tl-placement/<tl>.js.
// ja/ko: chỉ kiểm tra dữ liệu (chưa có màn, gói mồ côi bị scripts/test/cpack.mjs chặn).
// Gói: self.TLPL[tl] = { v:1, pass:0.8, items:[{id,l,q,o,a,en}] } (a = chỉ số đáp án đúng trong o, q chứa đúng một ___). Dùng: node scripts/target/placement-pack.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TLS = ['es', 'fr', 'pt', 'ja', 'ko', 'zh', 'fi', 'de'], AWAIT = ['de'], PACKS = ['es', 'fr', 'pt'], // PACKS = ngôn ngữ đã có màn (tlpl.js); ja/ko chỉ kiểm dữ liệu, dựng gói khi mở khóa
   LEVELS = ['A1', 'A2', 'B1', 'B2'], PER_LEVEL = 10, PASS = 0.8;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const passes = (right, total) => total > 0 && right / total >= PASS - 1e-9; // 8/10 qua, 7/10 trượt
export function normalize(raw) {
  return (raw.items || []).map(it => {
    const q = it.q ?? it.s, l = it.level ?? it.lv, o = [...(it.o || [])];
    const a = typeof it.a === 'number' ? it.a : o.indexOf(it.a);
    return { id: it.id, l, q, o, a, en: it.en || '' };
  });
}
export function validate(tl, items) {
  const errs = [], E = m => errs.push(`${tl}: ${m}`), ids = new Set(), per = {};
  for (const it of items) {
    if (ids.has(it.id)) E(`${it.id}: id trùng`); ids.add(it.id);
    if (!LEVELS.includes(it.l)) E(`${it.id}: cấp "${it.l}"`); per[it.l] = (per[it.l] || 0) + 1;
    if ((String(it.q).match(/___/g) || []).length !== 1) E(`${it.id}: cần đúng một ___`);
    if (it.o.length !== 4 || new Set(it.o).size !== 4 || !it.o.every(x => String(x).trim())) E(`${it.id}: cần 4 phương án khác nhau`);
    if (!Number.isInteger(it.a) || it.a < 0 || it.a > 3) E(`${it.id}: đáp án đúng không nằm trong phương án`);
    if (!String(it.en).trim()) E(`${it.id}: thiếu giải thích/dịch en`);
  }
  for (const l of LEVELS) if (per[l] !== PER_LEVEL) E(`${l}: ${per[l] || 0} câu ≠ ${PER_LEVEL}`);
  const pos = [0, 0, 0, 0]; for (const it of items) if (it.a >= 0 && it.a < 4) pos[it.a]++;
  if (Math.max(...pos) > items.length * 0.4) E(`đáp án đúng dồn một vị trí (${pos.join('/')})`);
  const qs = new Set(); for (const it of items) { if (qs.has(it.q)) E(`${it.id}: câu trùng`); qs.add(it.q); }
  return errs;
}
export const packText = (tl, items) => `self.TLPL=self.TLPL||{};TLPL[${JSON.stringify(tl)}]=${JSON.stringify({ v: 1, pass: PASS, items })};\n`;
export function build(tl) {
  const items = normalize(JSON.parse(fs.readFileSync(path.join(ROOT, `content/target/${tl}/placement.json`), 'utf8')));
  return { items, errs: validate(tl, items), text: packText(tl, items), file: path.join(ROOT, `web/cpack/tl-placement/${tl}.js`) };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check'); let bad = 0;
  for (const tl of TLS) {
    if (AWAIT.includes(tl) && !fs.existsSync(path.join(ROOT, `content/target/${tl}/placement.json`))) { console.log(`… ${tl}: chờ placement.json (Muse đợt 28)`); continue; }
    const b = build(tl); b.errs.forEach(e => { console.log('✗', e); bad++; });
    if (check && PACKS.includes(tl)) { if (!fs.existsSync(b.file) || fs.readFileSync(b.file, 'utf8') !== b.text) { console.log(`✗ ${tl}: web/cpack/tl-placement/${tl}.js cũ – chạy node scripts/target/placement-pack.mjs`); bad++; } }
    else if (!check && PACKS.includes(tl) && !b.errs.length) { fs.mkdirSync(path.dirname(b.file), { recursive: true }); fs.writeFileSync(b.file, b.text); }
  }
  if (bad) { console.log(`✗ placement-pack: ${bad} lỗi`); process.exit(1); }
  console.log(`✓ placement-pack: ${TLS.join(' ')} × 40 câu (10/cấp A1–B2), ngưỡng qua ${PASS * 100} %`);
}
