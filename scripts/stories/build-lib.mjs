// content/stories/*.json → web/cpack/stories/lib.js (self.STORIES_LIB, sắp theo cấp rồi id). Dùng: node scripts/stories/build-lib.mjs [--check]
// Truyện tranh (kind comic, LexKite City) tách mỗi seri một gói lười: S01 web/cpack/stories/city.js, sau đó city-sNN.js (nối vào self.STORIES_CITY) – chỉ nạp seri đang mở (docs/specs/lexkite-city.md).
// Chỉ giữ trường app cần (bỏ source.note dài…); nguồn bản quyền vẫn ở content/stories + cổng gate. Spec: docs/STORIES.md.
import fs from 'node:fs';
import { chapterKey, readState } from './render-audio.mjs';
const DIR = 'content/stories', OUT = 'web/cpack/stories/lib.js', CITY = 'web/cpack/stories/city.js', LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const all = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8')))
  .sort((a, b) => LV.indexOf(a.level) - LV.indexOf(b.level) || a.id.localeCompare(b.id));
// chỉ trường app dùng (bỏ summary/cover.scene/source.* dài – vẫn ở content/stories): gói lười nhỏ nhất có thể
// audio Kokoro (CI dựng, scripts/stories/audio-state.json): chỉ nhận khi khóa khớp chữ hiện tại; chương chưa có → null (app tự đọc từng câu bằng UI.tts)
const AU = readState();
const audioOf = x => { const st = AU[x.id] || {}, ok = x.chapters.map((_, ci) => st[ci] && st[ci].key === chapterKey(x, ci) ? st[ci] : null), got = ok.filter(Boolean); return { wpm: got.length ? Math.round(got.reduce((n, o) => n + o.wpm, 0) / got.length) : x.audio.wpm, files: got.length ? ok.map(o => o && o.key) : null, marks: got.length ? ok.map(o => o && o.marks.map(m => +m[0].toFixed(1))) : null }; };
const slim = x => ({ id: x.id, kind: x.kind, level: x.level, title: x.title, cover: { cast: x.cover.cast }, audio: audioOf(x), speakers: x.speakers, chapters: x.chapters.map(c => ({ title: c.title, sentences: c.sentences, words: c.words, quiz: c.quiz })) });
const pack = (out, name, what, list, add) => ({ out, n: list.length, body: `/* FILE SINH TỰ ĐỘNG – scripts/stories/build-lib.mjs từ content/stories/*.json. Đừng sửa tay. ${what} */\nself.${name} = ${add ? `(self.${name} || []).concat(${JSON.stringify(list)})` : JSON.stringify(list)};\n` });
const comic = x => { const s = slim(x); return { ...s, no: x.no, cover: { img: x.cover.img, h: x.cover.h }, chapters: s.chapters.map((c, i) => ({ ...c, clue: x.chapters[i].clue, say: x.chapters[i].say })) }; };
const packs = [pack(OUT, 'STORIES_LIB', 'Truyện & podcast theo cấp (docs/STORIES.md).', all.filter(x => x.kind !== 'comic').map(slim)),
  ...[...new Set(all.filter(x => x.kind === 'comic').map(x => x.series))].sort().map(se => pack(se === 'city-s01' ? CITY : `web/cpack/stories/${se}.js`, 'STORIES_CITY', `Truyện tranh LexKite City ${se.slice(5).toUpperCase()} (docs/specs/lexkite-city.md).`, all.filter(x => x.series === se).sort((a, b) => a.no - b.no).map(comic), true))];
for (const p of packs) {
  if (!process.argv.includes('--check')) { fs.writeFileSync(p.out, p.body); console.log(`stories lib: ${p.n} mục → ${p.out} (${p.body.length} B)`); continue; }
  if ((fs.existsSync(p.out) ? fs.readFileSync(p.out, 'utf8') : '') !== p.body) { console.error(`✗ ${p.out} cũ – chạy node scripts/stories/build-lib.mjs`); process.exit(1); }
  console.log(`✓ ${p.out}: ${p.n} mục`);
}
