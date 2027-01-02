#!/usr/bin/env node
// Nạp gói Muse chữ "từ vựng de/zh/fi" (MUSE-CHU_lang-<tl>-<n>; ROADMAP #15): kiểm → khử trùng với kho (seed/core/muse-pending) → ghi content/target/<tl>/muse-pending/<tên>.json (status cho-dich;
// CI target-content điền 15 nghĩa + IPA rồi mới thành core-NN). KHÔNG đụng core-*.json. Một lỗi bất kỳ ⇒ không ghi gì.
// Dùng: node scripts/muse/ingest-lang-words.mjs <de|zh|fi> --src <tệp Muse trả> [--name woerter-3] [--apply] [--root .]   (không --apply = chạy thử)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const POS = { de: ['n', 'v', 'adj', 'adv', 'prep', 'conj', 'num', 'pron', 'phrase'], zh: ['noun', 'verb', 'adj', 'adv', 'prep', 'conj', 'num', 'pron', 'measure', 'phrase'], fi: ['noun', 'verb', 'adj', 'adv', 'prep', 'conj', 'num', 'pron', 'measure', 'phrase'] };
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'], DEF = { de: 'woerter-3', zh: 'zh-tu-vung-2', fi: 'fi-tu-vung-2' };
const HAN = /\p{Script=Han}/u, VI = /[ăâđêôơưĂÂĐÊÔƠƯ]|[Ạ-ỹ]/u, LAT = /^[\p{Script=Latin}\p{M}'’\- ]+$/u;
const norm = s => String(s).normalize('NFC').trim().toLowerCase();

/** Lỗi của MỘT từ ([] = đạt). */
export function wordErrors(tl, w) {
  const e = [], s = (v, a, b) => typeof v === 'string' && v.trim().length >= a && v.length <= b, ex = tl === 'de' ? w.ex?.de : w.ex, en = tl === 'de' ? w.ex?.en : w.exEn, gl = tl === 'de' ? w.gl?.en : w.gl, lv = tl === 'de' ? w.level : w.cefr;
  if (!s(w.word, 1, 24)) e.push('word'); else if (/\s/.test(w.word.trim()) && w.pos !== 'phrase' && !(tl === 'de' && w.pos === 'v' && /^sich \S+$/.test(w.word.trim()))) e.push('có khoảng trắng nhưng pos≠phrase');
  if (!POS[tl].includes(w.pos)) e.push(`pos "${w.pos}"`); if (!LEVELS.includes(lv)) e.push(`cấp "${lv}"`);
  if (tl === 'zh') { if (!HAN.test(w.word || '') || LAT.test(w.word || '')) e.push('word phải là chữ Hán'); if (!s(w.pinyin, 1, 40) || !/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]|[a-z]\d?/i.test(w.pinyin || '') || HAN.test(w.pinyin || '')) e.push('pinyin (chữ Latinh có dấu thanh)'); }
  else if (!LAT.test(w.word || '')) e.push('word phải là chữ Latinh');
  if (!s(gl, 1, 60) || VI.test(gl) || HAN.test(gl || '')) e.push('nghĩa EN 1–60 ký tự, không tiếng Việt/chữ Hán');
  if (tl === 'zh') { if (!s(ex, 5, 40) || !HAN.test(ex || '') || (w.pos !== 'measure' && !ex.includes(w.word))) e.push('ví dụ zh 5–40 ký tự, chứa đúng từ'); }
  else if (!s(ex, 12, 120) || !/[.!?]$/.test(ex || '')) e.push(`ví dụ ${tl} 12–120 ký tự, kết bằng . ! ?`);
  if (!s(en, 8, 150) || !/[.!?]$/.test(en || '') || VI.test(en) || HAN.test(en || '')) e.push('ví dụ EN 8–150 ký tự, kết bằng . ! ?, không tiếng Việt');
  if (tl !== 'de' && !s(w.topic, 2, 30)) e.push('topic');
  if (tl === 'de' && w.pos === 'n') { if (!['m', 'f', 'n'].includes(w.gender)) e.push('danh từ thiếu gender m/f/n'); if (!s(w.plural, 1, 30)) e.push('danh từ thiếu plural (dùng "-" nếu không có)'); if (!/^\p{Lu}/u.test(w.word || '')) e.push('danh từ viết hoa'); }
  if (tl === 'de' && w.pos === 'v' && !(s(w.verb?.praes3, 2, 30) && s(w.verb?.perfekt, 4, 40))) e.push('động từ thiếu verb.praes3/perfekt');
  return e;
}
/** Từ đã có trong kho (seed + core + muse-pending) của một ngôn ngữ. */
export function known(tl, root) {
  const d = path.join(root, 'content/target', tl), set = new Set(), add = f => { try { for (const w of JSON.parse(fs.readFileSync(f, 'utf8')).words || []) set.add(norm(w.word)); } catch { /* tệp thiếu */ } };
  if (!fs.existsSync(d)) return set; for (const f of fs.readdirSync(d)) if (f === 'seed.json' || /^core-\d+\.json$/.test(f)) add(path.join(d, f));
  const mp = path.join(d, 'muse-pending'); if (fs.existsSync(mp)) for (const f of fs.readdirSync(mp)) if (f.endsWith('.json')) add(path.join(mp, f)); return set;
}
/** Kiểm cả tệp Muse trả; ghi khi apply. Trả {n, errs, out}. */
export function ingest(tl, srcFile, { root = '.', name = DEF[tl], apply = false } = {}) {
  const errs = []; let j; try { j = JSON.parse(fs.readFileSync(srcFile, 'utf8')); } catch (e) { return { n: 0, errs: [`không đọc được JSON: ${e.message}`] }; }
  const words = Array.isArray(j) ? j : j.words; if (!Array.isArray(words) || !words.length) return { n: 0, errs: ['không có mảng words'] };
  const have = known(tl, root), seen = new Set(); words.forEach((w, i) => {
    const id = `#${i + 1} ${w?.word ?? '?'}`, k = norm(w?.word ?? ''), er = w && typeof w === 'object' ? wordErrors(tl, w) : ['không phải object'];
    if (k && have.has(k)) er.push('đã có trong kho'); else if (k && seen.has(k)) er.push('trùng trong tệp'); seen.add(k); for (const m of er) errs.push(`${id}: ${m}`);
  });
  const dst = path.join(root, `content/target/${tl}/muse-pending/${name}.json`);
  if (!errs.length && apply) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, JSON.stringify({ v: 1, tl, status: 'cho-dich', note: `Từ Muse (${name}), chờ CI điền gl 15 ngôn ngữ + IPA rồi chuyển thành core-NN.json. Không phải core-*.json nên app/test chưa nạp.`, words }, null, 1) + '\n'); }
  return { n: words.length, errs, out: dst };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = k => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined), tl = a[0];
  if (!POS[tl] || !opt('--src')) { console.error('Dùng: ingest-lang-words.mjs <de|zh|fi> --src <tệp> [--name n] [--apply] [--root .]'); process.exit(2); }
  const r = ingest(tl, opt('--src'), { root: opt('--root') || '.', name: opt('--name') || DEF[tl], apply: a.includes('--apply') });
  r.errs.slice(0, 40).forEach(x => console.error('✗ ' + x)); if (r.errs.length > 40) console.error(`… và ${r.errs.length - 40} lỗi nữa`);
  console.log(r.errs.length ? `✗ ${r.errs.length} lỗi trên ${r.n} từ – không ghi gì` : `✓ ${r.n} từ đạt${a.includes('--apply') ? ` → ${r.out}` : ' (chạy thử, thêm --apply để ghi)'}`); process.exit(r.errs.length ? 1 : 0);
}
