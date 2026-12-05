// Gold bank (content/video/scripts/bank/*.jsonl) → web/cpack/lesson/gold.js: chỉ mục THEO TỪ cho nút "Giải thích" của #/lesson (0 AI).
// Dùng: node scripts/lesson/build-gold.mjs [--check]  (--check: đỏ khi file sinh ra cũ hơn nguồn – chạy trong npm test)
import fs from 'node:fs';
import path from 'node:path';
const SRC = 'content/video/scripts/bank', OUT = 'web/cpack/lesson/gold.js';
const keyOf = pid => { const p = String(pid || '').split(':'); // u:v:consider:m0 · u:c:see-look-watch · w:sleeping bag#n · m:hang#v · p:x#n · u:p:cope:with
  if (p[0] === 'u') return p[1] === 'c' ? (p[2] || '').split('-') : [p[2]];
  if (p[0] === 'c' && p[1] === 'mixup') return (p[2] || '').split('-'); // c:mixup:say-tell – cặp dễ nhầm soạn tay (mixups.jsonl); trước 02/11 bị bỏ sót, không vào nút "Giải thích"
  if (['w', 'm', 'p'].includes(p[0])) return [String(p[1] || '').split('#')[0]];
  return []; };
const m = {}, bad = [];
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.jsonl')).sort()) {
  for (const line of fs.readFileSync(path.join(SRC, f), 'utf8').split('\n')) {
    if (!line.trim()) continue; const d = JSON.parse(line);
    // máy gác lô gold-usage soạn tay: quiz điền phương án đúng/sai phải ra đúng câu right/wrong (thiếu → câu sai khác câu đúng ngoài chỗ trống)
    if (f.startsWith('gold-usage-')) { const q = d.quiz || {}, o = q.options || [], fill = i => String(q.q).replace('___', () => o[i]);
      if (fill(q.answer) !== d.right || fill(1 - q.answer) !== d.wrong) bad.push(`${f} ${d.pid}`); }
    if (!d.why || !d.right) continue;
    for (const k of keyOf(d.pid).map(x => String(x || '').trim().toLowerCase()).filter(x => x.length > 1)) {
      const e = { why: d.why, w: d.wrong || '', r: d.right, ex: (d.ex || []).slice(0, 2), mem: (d.memory || '').replace(/🙂/g, '(+)').replace(/🙁/g, '(−)') }; // không emoji mặt (luật nhân vật: chỉ Ama/Carlos bank v2)
      (m[k] = m[k] || []).length < 2 && m[k].push(e);
    }
  }
}
if (bad.length) { console.error(`✗ quiz không khớp câu wrong/right:\n${bad.join('\n')}`); process.exit(1); }
const keys = Object.keys(m).sort(), body = {}; keys.forEach(k => { body[k] = m[k]; });
const out = `/* FILE SINH TỰ ĐỘNG – scripts/lesson/build-gold.mjs từ gold bank (${SRC}). Đừng sửa tay. Chỉ mục theo từ cho "Giải thích" của #/lesson (docs/LESSON-ENGINE.md). */\nself.LESSON_GOLD = ${JSON.stringify(body)};\n`;
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== out) { console.error(`✗ ${OUT} cũ – chạy node scripts/lesson/build-gold.mjs`); process.exit(1); }
  console.log(`✓ lesson gold: ${keys.length} từ`); process.exit(0);
}
fs.writeFileSync(OUT, out); console.log(`lesson gold: ${keys.length} từ → ${OUT} (${out.length} B)`);
