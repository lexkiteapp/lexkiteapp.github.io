// Dựng nguồn tiếng Nhật cho gói luyện tập ja (japanese-course.md W2b-2) từ tệp nguồn gọn của người soạn:
//   =<id điểm>  /  T: tiêu đề  /  X: giải thích en  /  C: mục tiêu can-do (sau "After this lesson you can ")  /  3 dòng "câu có ___ / đáp án / sai1 / sai2 [/ sai3] / bản dịch en"
// → content/target/ja/drills.json (cloze) + gx/en.json + cando.json (en). Phương án được trộn cố định theo băm id (không ngẫu nhiên → dựng lại cho kết quả giống hệt).
// Dùng: node scripts/target/ja-src-build.mjs <tệp nguồn>...   (gộp vào tệp đã có; không đụng các ngôn ngữ khác của gx/cando)
import fs from 'node:fs';
import { readJSON, TL_RULES } from './lib.mjs';

const TLX = process.argv.indexOf('--tl'), TL = TLX > 0 ? process.argv[TLX + 1] : 'ja', D = `content/target/${TL}/`, inv = new Map(readJSON(D + 'grammar-inventory.json').points.map(p => [p.id, p]));
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const rd = (f, d) => fs.existsSync(f) ? readJSON(f) : d;
const dr = rd(D + 'drills.json', { _doc: `Câu điền từ A1–B2 (${TL}) – gắn id điểm ngữ pháp; dựng gói bởi scripts/target/drill-pack.mjs`, cloze: {} });
fs.mkdirSync(D + 'gx', { recursive: true });
const gx = rd(D + 'gx/en.json', {}), cd = rd(D + 'cando.json', { en: {} }), errs = [], lint = TL_RULES[TL].lint;
for (const f of process.argv.slice(2).filter((a, i, v) => a !== '--tl' && v[i - 1] !== '--tl')) {
  let cur = null;
  for (const raw of fs.readFileSync(f, 'utf8').split('\n')) {
    const ln = raw.trim(); if (!ln) continue;
    if (ln[0] === '=') { cur = ln.slice(1); if (!inv.has(cur)) errs.push(`điểm lạ: ${cur}`); gx[cur] = {}; dr.cloze[cur] = []; continue; }
    if (ln.startsWith('T: ')) { gx[cur].t = ln.slice(3); continue; }
    if (ln.startsWith('X: ')) { gx[cur].x = ln.slice(3); continue; }
    if (ln.startsWith('C: ')) { cd.en[cur] = 'After this lesson you can ' + ln.slice(3); continue; }
    const p = ln.split('/'), s = p[0], a = p[1], en = p[p.length - 1], wr = p.slice(2, -1), w = `${cur}#${dr.cloze[cur].length + 1}`;
    if (p.length < 5) { errs.push(`${w}: thiếu trường (${p.length})`); continue; }
    if ((s.match(/___/g) || []).length !== 1) errs.push(`${w}: cần đúng một ___`);
    const o = [a, ...wr]; if (new Set(o).size !== o.length || o.length < 3 || o.length > 4) errs.push(`${w}: phương án ${o.join('|')}`);
    const full = s.replace('___', a);
    if (lint.some(re => re.test(full))) errs.push(`${w}: lint: ${full}`);
    if (!(TL === 'de' ? /[.?!]$/ : /[。？」]$/).test(full)) errs.push(`${w}: không kết thúc đúng dấu câu: ${full}`);
    const k = hash(cur + s) % o.length, oo = [...wr]; oo.splice(k, 0, a);
    dr.cloze[cur].push({ s, a, o: oo, en });
  }
}
for (const [id, v] of Object.entries(dr.cloze)) { if (v.length !== 3) errs.push(`${id}: ${v.length} câu (cần 3)`); if (!gx[id]?.t || !gx[id]?.x || !cd.en[id]) errs.push(`${id}: thiếu T/X/C`); else if (gx[id].x.length > 600 || gx[id].t.length > 80) errs.push(`${id}: T/X quá dài`); }
if (errs.length) { console.error('✗\n  ' + errs.join('\n  ')); process.exit(1); }
const sortBy = (o, order) => Object.fromEntries([...order].filter(i => o[i]).map(i => [i, o[i]]));
const order = [...inv.keys()];
fs.writeFileSync(D + 'drills.json', JSON.stringify({ _doc: dr._doc, cloze: sortBy(dr.cloze, order) }, null, 1) + '\n');
fs.writeFileSync(D + 'gx/en.json', JSON.stringify(sortBy(gx, order), null, 1) + '\n');
fs.writeFileSync(D + 'cando.json', JSON.stringify({ ...cd, en: sortBy(cd.en, order) }) + '\n');
console.log(`✓ ${Object.keys(dr.cloze).length} điểm · ${Object.values(dr.cloze).flat().length} câu`);
