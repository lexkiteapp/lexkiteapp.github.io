// Luyện theo định dạng TOPIK I/II (korean-course.md W5): đề TỰ SOẠN ở content/exams/ko/sets/. Kiểm: node scripts/target/exam-ko.mjs --check [--all-langs]
// Đóng gói cho UI (web/cpack/es-app/exam-ui.js, TX.ko): node scripts/target/exam-ko.mjs --write; --check cũng bắt gói cũ.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pack as koReading } from './exam-ko-reading.mjs';

export const D = 'content/exams/ko/', SETS = ['topik1-1', 'topik1-2', 'topik2-1', 'topik2-2'];
export const L15 = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
export const load = () => Object.fromEntries(SETS.map(n => [n, JSON.parse(fs.readFileSync(`${D}sets/${n}.json`, 'utf8'))]));
const str = s => typeof s === 'string' && s.trim().length > 0;
const norm = s => s.normalize('NFC').replace(/\s+/g, ' ').trim();

function whyErr(why, all) {
  if (!why || !str(why.en) || !str(why.vi)) return 'thiếu why en+vi';
  const keys = Object.keys(why);
  if ((all || keys.some(k => k !== 'en' && k !== 'vi')) && !L15.every(l => str(why[l]))) return 'why phải đủ 15 ngôn ngữ';
  if (keys.some(k => !L15.includes(k) || !str(why[k]) || why[k].length > 300)) return 'why: khoá lạ, rỗng hoặc > 300 ký tự';
  return '';
}

export function check(sets = load(), { allLangs = false } = {}) {
  const e = [], ids = new Set(), qs = new Set();
  for (const [name, S] of Object.entries(sets)) {
    const m = name.match(/^topik([12])-(\d+)$/), two = m?.[1] === '2', bad = (id, t) => e.push(`${name} ${id}: ${t}`);
    if (!m || S.v !== 1 || S.exam !== (two ? 'TOPIK II' : 'TOPIK I') || S.set !== +m[2] || !Array.isArray(S.items)) { bad('', 'đầu bộ sai (v/exam/set/items)'); continue; }
    for (const s of ['listen', 'read']) if (S.items.filter(i => i.section === s).length !== 15) bad(s, 'cần đúng 15 câu');
    if (S.items.length !== 30) bad('', 'cần đúng 30 câu');
    const pos = [0, 0, 0, 0]; let longest = 0;
    for (const it of S.items) {
      const id = it.id || '?';
      if (!str(it.id) || ids.has(it.id)) bad(id, 'id thiếu hoặc trùng'); ids.add(it.id);
      if (!['listen', 'read'].includes(it.section) || !str(it.type) || !str(it.q)) bad(id, 'thiếu section/type/q');
      if (!(two ? [3, 4, 5, 6] : [1, 2]).includes(it.level)) bad(id, 'level ngoài khoảng của kỳ thi');
      const sc = Array.isArray(it.script) ? it.script : [];
      if (it.section === 'listen' && (!sc.length || sc.some(l => !['A', 'B'].includes(l.s) || !str(l.t)))) bad(id, 'script nghe sai');
      if (it.section === 'read' && it.script) bad(id, 'câu đọc không có script');
      const sources = [it.q, it.passage, ...sc.map(l => l.t)].filter(str);
      const key = norm(sources.join(' ')); if (qs.has(key)) bad(id, 'câu hỏi trùng'); qs.add(key);
      if (!str(it.evidence) || !sources.some(s => s.includes(it.evidence))) bad(id, 'evidence không phải đoạn con của script/passage/stem');
      const o = it.options;
      if (!Array.isArray(o) || o.length !== 4 || !o.every(str) || new Set(o.map(norm)).size !== 4) { bad(id, 'cần 4 lựa chọn khác nhau'); continue; }
      if (![0, 1, 2, 3].includes(it.answer)) { bad(id, 'answer phải 0–3'); continue; }
      pos[it.answer]++;
      if (o.every((x, i) => i === it.answer || x.length < o[it.answer].length)) longest++;
      const w = whyErr(it.why, allLangs); if (w) bad(id, w);
    }
    if (pos.some(n => n < 5 || n > 10)) bad('', `vị trí đáp án lệch ${pos.join('/')} (mỗi vị trí 5–10)`);
    if (longest > S.items.length * 0.4) bad('', `đáp án dài nhất ${longest}/${S.items.length} > 40%`);
    const W = S.writing || [];
    if (!two) { if (W.length) bad('', 'TOPIK I không có phần viết'); continue; }
    if (W.map(w => w.n).join() !== '51,52,53,54') bad('writing', 'cần đúng các câu 51,52,53,54');
    for (const w of W) {
      const id = 'viết ' + w.n;
      if (!str(w.prompt) || !str(w.sample) || !(w.min > 0 && w.max > w.min)) { bad(id, 'thiếu prompt/sample/min/max'); continue; }
      if (qs.has(norm(w.prompt))) bad(id, 'đề trùng'); qs.add(norm(w.prompt));
      if (w.sample.length < w.min || w.sample.length > w.max) bad(id, `bài mẫu ${w.sample.length} ký tự ngoài ${w.min}–${w.max}`);
      if (!Array.isArray(w.keyPoints) || !w.keyPoints.length) bad(id, 'thiếu keyPoints');
      else for (const k of w.keyPoints) { try { if (!new RegExp(k, 's').test(w.sample)) bad(id, 'bài mẫu thiếu ý ' + k); } catch { bad(id, 'regex hỏng ' + k); } }
      const y = whyErr(w.why, allLangs); if (y) bad(id, y);
    }
  }
  return e;
}

// Gói tải lười: x-TOPIK1/2.js (câu đọc + câu viết) + x-ui-<ngôn ngữ>.js (nhãn + lời giải của ngôn ngữ đó). Phần nghe CHƯA đóng gói vì chưa có audio.
// 읽기 đoạn văn (korean-reading.md, exam-ko-reading.mjs): gói x-TOPIK2-dk.js + cờ dk của cấp + khoá dkwhy trong x-ui (cùng dạng hook EXT.ja.extra của buildExam)
export const OUT = 'web/packs/tl/ko/drill/';
export function pack(sets = load()) {
  const ui = JSON.parse(fs.readFileSync(D + 'ui.json', 'utf8')), XT = koReading(), files = { ...XT.files };
  const js = (k, key, v) => `self.KOX=self.KOX||{};(KOX.${k}=KOX.${k}||{})[${JSON.stringify(key)}]=${JSON.stringify(v)};\n`;
  for (const n of [1, 2]) {
    const e = SETS.filter(s => s.startsWith(`topik${n}-`)).map(s => ({
      c: sets[s].items.filter(i => i.section === 'read').map(i => [i.q, i.passage || '', i.options, i.answer, i.id]),
      w: (sets[s].writing || []).map(w => [w.n, w.prompt, w.min, w.max, w.sample, `${s}-w${w.n}`]),
    }));
    files[`x-TOPIK${n}.js`] = js('x', `TOPIK${n}`, { p: e[0].w.length ? ['rd', 'wr'] : ['rd'], sp: {}, e, ...XT.lv[`TOPIK${n}`] });
  }
  for (const l of L15) {
    const why = {};
    for (const s of SETS) {
      for (const i of sets[s].items) if (i.section === 'read') why[i.id] = i.why[l];
      for (const w of sets[s].writing || []) why[`${s}-w${w.n}`] = w.why[l];
    }
    files[`x-ui-${l}.js`] = js('xl', l, { ...ui[l], why, ...XT.ui[l] });
  }
  return files;
}
export const stale = () => Object.entries(pack()).filter(([f, s]) => !fs.existsSync(OUT + f) || fs.readFileSync(OUT + f, 'utf8') !== s).map(([f]) => `${OUT}${f} cũ – chạy: node scripts/target/exam-ko.mjs --write`);

const main = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (main && process.argv.includes('--write')) { fs.mkdirSync(OUT, { recursive: true }); for (const [f, s] of Object.entries(pack())) fs.writeFileSync(OUT + f, s); }
if (main && process.argv.includes('--check')) {
  const e = check(load(), { allLangs: process.argv.includes('--all-langs') }); if (!e.length) e.push(...stale());
  if (e.length) { console.error(e.map(x => '✗ ' + x).join('\n')); process.exit(1); }
  console.log(`✓ exam-ko: ${SETS.length} bộ đạt`);
}
