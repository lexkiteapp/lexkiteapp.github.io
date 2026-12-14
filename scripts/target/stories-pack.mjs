#!/usr/bin/env node
// Gói truyện ngôn ngữ đích → web/packs/tl/<tl>/st.js (docs/specs/target-stories.md). Dùng: node scripts/target/stories-pack.mjs <tl> [--check]
// Đổi lược đồ target (câu chính ở khoá <tl>, bản dịch ở tr{}) sang lược đồ LESSON_STORIES có sẵn của #/lesson (câu chính ở `en`, thêm `tl` + `gl` = nghĩa 15 ngôn ngữ):
// KHÔNG viết engine mới – js/lesson/engine.js storyItems đọc `en` như cũ; ui.js chỉ thêm giọng/accent theo `tl` + dòng nghĩa. Nguồn: content/target/<tl>/stories.json.
import fs from 'node:fs';
const tl = process.argv.slice(2).find(a => /^[a-z]{2}$/.test(a)), check = process.argv.includes('--check');
if (!tl) { console.error('Dùng: node scripts/target/stories-pack.mjs <tl> [--check]'); process.exit(2); }
const SRC = `content/target/${tl}/stories.json`, OUT = `web/packs/tl/${tl}/st.js`;
if (!fs.existsSync(SRC)) { console.error(`✗ thiếu ${SRC}`); process.exit(1); }
const J = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const items = J.items.map(s => ({
  id: s.id, kind: 'story', cefr: s.cefr, em: s.em, tl, title: s.title, titleGl: s.titleTr,
  lines: s.lines.map(l => ({ who: l.who, en: l[tl], gl: l.tr })),
  checks: s.checks.map(c => c.type === 'match' ? { at: c.at, type: 'match', pairs: c.pairs.map(p => ({ en: p[tl], m: { ...p.m, [tl]: p[tl] } })) }
    : c.type === 'q' ? { at: c.at, type: 'q', q: c.q, qGl: c.qTr, options: c.options, answer: c.answer, why: c.why }
      : { at: c.at, type: 'tap', line: c.line, extra: c.extra }),
}));
const text = `/* FILE SINH TỰ ĐỘNG – scripts/target/stories-pack.mjs từ ${SRC}. Đừng sửa tay. */\nself.LESSON_STORIES=(self.LESSON_STORIES||[]).concat(${JSON.stringify(items)});\n`;
if (check) {
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) { console.error(`✗ ${OUT} lệch nguồn – chạy: node scripts/target/stories-pack.mjs ${tl}`); process.exit(1); }
  console.log(`✓ ${OUT} khớp (${items.length} truyện)`);
} else { fs.mkdirSync(`web/packs/tl/${tl}`, { recursive: true }); fs.writeFileSync(OUT, text); console.log(`✓ ${items.length} truyện → ${OUT} (${Math.round(text.length / 1024)} KB)`); }
