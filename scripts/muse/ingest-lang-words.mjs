#!/usr/bin/env node
// Nạp gói Muse "từ vựng ngôn ngữ đích" (MUSE-CHU_lang-<tl>-N, vao/tu-<tl>-N.json hoặc *tu-vung*.json: {v,tl,words:[…]}) vào hàng chờ
// content/target/<tl>/muse-pending/<tên>.json (status "cho-dich": CI gen.mjs --ext-in điền gl 15 ngôn ngữ + IPA rồi chuyển thành core-NN.json; app/test chưa đọc).
// Cổng ở đây = các luật CẤU TRÚC của validate() (scripts/target/lib.mjs: chữ, loại từ, giống/số nhiều/kana theo TL_RULES) + ví dụ chứa từ + không trùng lõi/seed/hàng chờ khác.
//   node scripts/muse/ingest-lang-words.mjs <tl> <gói|tệp.json>... [--name <tên>] [--write]   (không --write = chỉ kiểm, in báo cáo JSON)
// Mục lỗi bị LOẠI khỏi tệp ra (không dừng cả gói); --strict: có mục lỗi → thoát 1 và không ghi. Hai dạng đầu vào được giữ nguyên dạng: phẳng (gl/ex chuỗi + exEn) hoặc lồng (gl{en,vi}, ex{tl,en,vi}).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, POS, TL_RULES, coreFiles, seedPath, readJSON } from '../target/lib.mjs';

const LONG = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', pronoun: 'pron', preposition: 'prep', conjunction: 'conj', numeral: 'num', interjection: 'interj', determiner: 'det' };
export const posOf = p => LONG[p] || p;
const EXTRA_POS = ['measure', 'phrase', 'idiom', 'particle']; // zh: lượng từ, cụm, thành ngữ, trợ từ – CI quy về loại lõi khi chuyển
const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const SCRIPT = { ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, ko: /\p{Script=Hangul}/u, zh: /\p{Script=Han}/u };
const CJK = new Set(['ja', 'ko', 'zh']);
const SOFT = 'ví dụ không chứa từ'; // dạng biến đổi bất quy tắc (tách động từ de, luân phiên phụ âm fi…): giữ mục, chỉ cảnh báo – CI gen.mjs kiểm lại bằng inSentence()
const norm = s => String(s || '').toLowerCase().normalize('NFC');

/** Thuần: kiểm 1 mục → danh sách lỗi (rỗng = đạt). */
export function checkWord(w, tl) {
  const e = [], R = TL_RULES[tl] || {}, flat = typeof w.ex === 'string', str = x => typeof x === 'string' && x.trim() === x && x.length > 0;
  if (!w || typeof w !== 'object') return ['mục không phải đối tượng'];
  if (!str(w.word)) return ['thiếu word'];
  const cjk = CJK.has(tl);
  if (cjk ? !(SCRIPT[tl] || /./).test(w.word) : !/^\p{L}[\p{L}' -]*$/u.test(w.word)) e.push('word sai chữ viết');
  const pos = posOf(w.pos); if (!POS.includes(pos) && !EXTRA_POS.includes(pos)) e.push('pos sai: ' + w.pos);
  if (R.nounCap && pos === 'n' && !/^\p{Lu}/u.test(w.word)) e.push('danh từ phải viết hoa');
  if (R.noGender && w.gender !== undefined) e.push('ngôn ngữ không có giống');
  if (pos !== 'n' && w.gender !== undefined) e.push('gender chỉ cho danh từ'); // giống/số nhiều thiếu: CI điền khi chuyển sang lõi (validate() đầy đủ ở đó)
  if (tl === 'ja' && !/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(w.kana || '')) e.push('thiếu kana');
  if (tl === 'zh' && !str(w.pinyin)) e.push('thiếu pinyin');
  const lv = w.level || w.cefr; if (lv !== undefined && !CEFR.includes(lv)) e.push('cấp sai: ' + lv);
  // gl / ví dụ: dạng phẳng (chuỗi) hoặc lồng ({en,vi} / {tl,en,vi})
  const glEn = flat ? w.gl : w.gl && w.gl.en, exTl = flat ? w.ex : w.ex && w.ex[tl], exEn = flat ? w.exEn : w.ex && w.ex.en;
  if (!str(glEn)) e.push('thiếu nghĩa en (gl)');
  if (!str(exTl)) e.push('thiếu ví dụ ' + tl); if (!str(exEn)) e.push('thiếu bản dịch en của ví dụ');
  if (!flat && w.ex && w.ex.vi !== undefined && !/[À-ỹ]/.test(w.ex.vi) && /[a-z]{4}/i.test(w.ex.vi)) e.push('ví dụ vi không có dấu');
  if (!flat && w.gl && w.gl.vi !== undefined && !str(w.gl.vi)) e.push('gl.vi rỗng');
  if (str(exTl)) {
    if (!/[.!?。！？]$/.test(exTl)) e.push('ví dụ thiếu dấu kết câu');
    if (cjk) { if (!SCRIPT[tl].test(exTl)) e.push('ví dụ sai chữ viết'); if (tl !== 'ja' && !exTl.includes(w.word) && tl !== 'ko') e.push(SOFT); if (tl === 'ja' && !exTl.includes(w.word) && !exTl.includes(w.kana || '\0')) e.push(SOFT); if (tl === 'ko') { const st = w.word.replace(/다$/, ''); if (!exTl.includes(st.slice(0, Math.max(1, st.length - 0)))) e.push(SOFT); } }
    else { const fold = x => norm(x).normalize('NFD').replace(/[\u0300-\u036f]/g, ''), t = fold(exTl); if (!fold(w.word).split(/\s+/).some(tok => tok.length < 3 || t.includes(tok.slice(0, 3)))) e.push(SOFT); }
    if (/[À-ỹ]/.test(exTl) && tl !== 'fr' && tl !== 'pt' && tl !== 'es' && /[ăơưđ]/i.test(exTl)) e.push('ví dụ lẫn tiếng Việt');
  }
  return e;
}

/** Gom tệp từ vựng: thư mục (đệ quy; chỉ tệp tên tu-*, woerter-*, words-*, *tu-vung*) hoặc tệp. Tệp calls/placement/pron… của cùng gói bị bỏ. */
const walk = p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).sort().flatMap(n => walk(path.join(p, n))) : /^(tu|woerter|words|vocab)[-_.\d]|tu-vung/i.test(path.basename(p)) && /\.json$/.test(p) ? [p] : [];

export function run(argv) {
  const tl = argv[0], W = argv.includes('--write'), strict = argv.includes('--strict'), ni = argv.indexOf('--name'), name = ni > 0 ? argv[ni + 1] : '', src = argv.slice(1).filter((x, i, a) => !x.startsWith('--') && a[i - 1] !== '--name');
  if (!/^[a-z]{2}$/.test(tl || '') || !src.length) throw new Error('Dùng: ingest-lang-words.mjs <tl> <gói|tệp>... [--name tên] [--write] [--strict]');
  const dir = path.join(ROOT, 'content/target', tl), pdir = path.join(dir, 'muse-pending');
  const key = w => norm(w.word) + '#' + posOf(w.pos);
  const have = new Map();
  for (const f of coreFiles(tl)) for (const w of readJSON(f).words || []) have.set(key(w), 'lõi'); if (fs.existsSync(seedPath(tl))) for (const w of readJSON(seedPath(tl)).words || []) have.set(key(w), 'seed');
  const pend = fs.existsSync(pdir) ? fs.readdirSync(pdir).filter(f => /\.json$/.test(f)) : [];
  for (const f of pend) { const d = JSON.parse(fs.readFileSync(path.join(pdir, f), 'utf8')); for (const w of d.words || []) if (w && w.word && !have.has(key(w))) have.set(key(w), 'chờ:' + f); }
  const items = src.flatMap(walk).flatMap(f => { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (d && d.tl && d.tl !== tl) throw new Error(`${f}: tl ${d.tl} ≠ ${tl}`); return Array.isArray(d) ? d : d.words || []; });
  const rep = { tl, items: items.length, ok: 0, dupHave: 0, dupIn: 0, bad: [], warn: [] }, out = [], seen = new Set();
  for (const w of items) {
    const k = key(w || {}); if (!w || !w.word) { rep.bad.push('? : thiếu word'); continue; }
    const all = checkWord(w, tl), er = all.filter(x => x !== SOFT); if (all.length > er.length) rep.warn.push(w.word); if (er.length) { rep.bad.push(`${w.word}: ${er.join('; ')}`); continue; }
    if (have.has(k)) { rep.dupHave++; continue; } if (seen.has(k)) { rep.dupIn++; continue; } seen.add(k); out.push(w); rep.ok++;
  }
  const n = name || `${tl}-tu-vung-d${String(pend.length + 1).padStart(2, '0')}`, dest = path.join(pdir, n.replace(/\.json$/, '') + '.json');
  console.log(JSON.stringify({ ...rep, warn: rep.warn.length, warnEx: rep.warn.slice(0, 8), bad: rep.bad.length, badEx: rep.bad.slice(0, 8), dest: path.relative(ROOT, dest) }));
  if (strict && rep.bad.length) return 1;
  if (!out.length) return rep.bad.length && strict ? 1 : 0;
  if (W) {
    if (fs.existsSync(dest)) throw new Error('đã có ' + path.relative(ROOT, dest) + ' – đặt --name khác');
    fs.mkdirSync(pdir, { recursive: true });
    fs.writeFileSync(dest, JSON.stringify({ v: 1, tl, status: 'cho-dich', note: 'Từ Muse (nạp bằng scripts/muse/ingest-lang-words.mjs), chờ CI điền gl 15 ngôn ngữ + IPA rồi chuyển thành core-NN.json. Không phải core-*.json nên app/test chưa nạp.', words: out }, null, 1) + '\n');
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { try { process.exit(run(process.argv.slice(2))); } catch (e) { console.error('✗ ' + e.message); process.exit(2); } }
