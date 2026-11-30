// Điền ĐỒNG NGHĨA (cột syn) tất định từ WordNet 3.0 theo ĐÚNG NGHĨA của dòng → content/lexicon/syn.json { 'từ#loại': 'a|b' }.
// - Mục mở rộng: dùng synset đã khoá (src.sense = wordnet-3.0:lemma.pos.NN) – chính xác tuyệt đối theo synset.
// - Mục kho gốc: chọn synset cùng từ loại có định nghĩa trùng nhất với `def` của dòng (độ trùng ≥ ngưỡng, hơn hạng 2 rõ rệt;
//   từ chỉ có 1 synset cùng loại thì nhận). Không đủ chắc → bỏ trống (không bịa).
// - Lọc ứng viên: cùng loại (cùng synset), ≤ 2 từ, không biến thể chữ của từ gốc, không chữ hoa (tên riêng), phải có trong kho/đếm WordNet > 0 và
//   không hiếm hơn nhiều so với từ gốc; xếp theo độ thông dụng; 1–4 từ.
// Dùng:  WN_DIR=<thư mục wordnet NLTK> node scripts/lexicon/syn-fill.mjs [--sample 50] [--write]
// Dữ liệu WordNet 3.0 (Princeton, giấy phép WordNet) tải ở CI từ nltk_data; không đưa vào repo. Kênh áp: scripts/lexicon/syn-file.mjs.
import fs from 'fs';
import path from 'path';
import { loadAll, key, normPos } from './lib.mjs';
import { SYN_FILE, synMap } from './syn-file.mjs';
process.env.SYN_RAW = '1'; // đọc mục mở rộng KHÔNG kèm lớp phủ syn.json (để tính lại từ đầu, tất định)
const { loadExpand } = await import('./expand/lib.mjs');

const WN = process.env.WN_DIR; if (!WN || !fs.existsSync(WN)) { console.error('Thiếu WN_DIR (thư mục wordnet NLTK)'); process.exit(2); }
const POSF = { n: 'noun', v: 'verb', adj: 'adj', adv: 'adv' };
const SSMAP = { 1: 'n', 2: 'v', 3: 'adj', 4: 'adv', 5: 'adj' };
const syns = {}, byLemma = {}, tc = {}; // syns[pos][offset] = {lemmas, gloss}; byLemma[pos][lemma] = [{off, sn}]; tc[pos][lemma] = tổng đếm
for (const [p, f] of Object.entries(POSF)) {
  syns[p] = Object.create(null); byLemma[p] = Object.create(null); tc[p] = Object.create(null);
  for (const ln of fs.readFileSync(path.join(WN, 'data.' + f), 'utf8').split('\n')) {
    if (!/^\d{8} /.test(ln)) continue;
    const [head, gloss = ''] = ln.split(' | '); const t = head.split(' '); const n = parseInt(t[3], 16); const lemmas = [];
    for (let i = 0; i < n; i++) lemmas.push(t[4 + 2 * i].replace(/\(.*\)$/, ''));
    syns[p][t[0]] = { lemmas, gloss };
  }
}
for (const ln of fs.readFileSync(path.join(WN, 'index.sense'), 'utf8').split('\n')) {
  const t = ln.split(' '); if (t.length < 4) continue;
  const m = /^(.+)%(\d):/.exec(t[0]); if (!m) continue; const p = SSMAP[m[2]]; const lem = m[1];
  (byLemma[p][lem] ||= []).push({ off: t[1], sn: +t[2], cnt: +t[3] }); tc[p][lem] = (tc[p][lem] || 0) + (+t[3]);
}
const STOP = new Set('a an the of or and to in on at by for with from as is are be that this which who whom whose it its one some any not no very more most into onto than then so such used use esp especially usually often something someone somebody person people thing things etc'.split(' '));
const stem = w => w.replace(/(ing|ed|es|s|ly|ment|ness)$/, '').slice(0, 6);
const toks = s => new Set((String(s).toLowerCase().match(/[a-z]+/g) || []).filter(w => w.length > 2 && !STOP.has(w)).map(stem));
const defPart = g => g.split(/;\s*"/)[0].split(';')[0];
const cos = (a, b) => { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / Math.sqrt(a.size * b.size); };

// từ vựng kho (để ưu tiên từ người học biết)
const rowsAll = loadAll(), exp = loadExpand();
const vocab = new Set([...rowsAll.map(e => key(e.row)), ...exp.map(x => x.e.w.toLowerCase().trim() + '#' + normPos(x.e.pos))]); // từ#loại có trong kho

const lev1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j <= 1; }; // cách nhau ≤ 1 ký tự (wreck/wrack, gauge/gage)
const fam = (h, c) => { if (lev1(h, c)) return true; const a = h.replace(/[^a-z]/g, ''), b = c.replace(/[^a-z]/g, ''); if (a === b) return true; const k = Math.min(5, a.length, b.length); return k >= 4 && a.slice(0, k) === b.slice(0, k) || (a.length >= 4 && b.includes(a)) || (b.length >= 4 && a.includes(b)); };
function pickFrom(p, off, head, locked) {
  const s = syns[p][off]; if (!s) return [];
  const h = head.toLowerCase().replace(/ /g, '_'), headTc = tc[p][h] || 0, out = [];
  for (const raw of s.lemmas) {
    if (/[A-Z]/.test(raw) || /[^a-z_'-]/.test(raw)) continue;
    const c = raw.toLowerCase(), cs = c.replace(/_/g, ' ');
    if (c === h || cs.split(' ').length > 2 || fam(head.toLowerCase(), cs)) continue;
    const ctc = tc[p][c] || 0, inV = vocab.has(cs + '#' + p), me = (byLemma[p][c] || []).find(x => x.off === off);
    if (c.length < 3 || !me || !(me.cnt >= 1 || me.sn <= (locked ? 2 : 1))) continue; // từ phải THẬT SỰ dùng theo nghĩa này (có đếm ở synset này, hoặc là nghĩa 1 của nó)
    if (!inV && me.cnt < (locked ? 1 : 2)) continue; // ngoài kho: phải thông dụng theo nghĩa này
    if (!inV && headTc >= 20 && ctc * 10 < headTc) continue; // hiếm hơn từ gốc nhiều
    out.push({ w: cs, f: (inV ? 1000 : 0) + ctc });
  }
  return out.sort((a, b) => b.f - a.f).slice(0, 4).map(x => x.w);
}
function matchSynset(p, head, defText) {
  const cands = (byLemma[p][head.toLowerCase().replace(/ /g, '_')] || []);
  if (!cands.length) return null;
  const D = toks(defText), sc = cands.map(c => { const s = syns[p][c.off], g = toks(defPart(s.gloss)); let b = cos(D, g); const lem = s.lemmas.map(x => x.toLowerCase().replace(/_/g, ' ')); const dl = ' ' + String(defText).toLowerCase() + ' '; if (lem.some(l => l !== head.toLowerCase() && dl.includes(' ' + l + ' '))) b += 0.15; return { off: c.off, s: b + (c.sn === 1 ? 0.12 : c.sn === 2 ? 0.06 : 0), raw: b }; }).sort((a, b) => b.s - a.s);
  if (cands.length === 1) return sc[0].s > 0 ? sc[0].off : (tc[p][head.toLowerCase().replace(/ /g, '_')] ? sc[0].off : null);
  if (process.env.DBG2 && !(sc[0].raw >= 0.2 && sc[0].s >= 0.3 && sc[0].s >= sc[1].s * 1.25 + 0.08) && Math.random() < 0.03) console.log('NM', head, '|', defText.slice(0, 60), '|', sc.slice(0, 2).map(x => x.s.toFixed(2) + ' ' + defPart(syns[p][x.off].gloss).slice(0, 50) + ' {' + syns[p][x.off].lemmas.join(',') + '}').join(' // '));
  if (sc[0].raw >= 0.2 && sc[0].s >= 0.3 && sc[0].s >= sc[1].s * 1.25 + 0.08) return sc[0].off;
  return null;
}
const lockOff = (p, sense) => { const m = /wordnet-3\.0:(.+)\.([nvars])\.(\d+)$/.exec(sense || ''); if (!m) return null; const hit = (byLemma[p][m[1].toLowerCase()] || []).find(x => x.sn === +m[3]); return hit ? hit.off : null; };

const out = {}, why = { exp: 0, lock: 0, match: 0, nomatch: 0, nosyn: 0 }, trace = {};
const todo = [];
const prevMap = synMap(); // lần chạy trước (đã áp vào kho) → vẫn tính lại để chạy lại ra cùng kết quả
for (const e of rowsAll) if (!e.row[7] || prevMap[key(e.row)] === e.row[7]) todo.push({ k: key(e.row), w: e.row[0], p: normPos(e.row[2]), def: e.row[4], src: null });
for (const { e } of exp) if (!(e.syn || []).length) todo.push({ k: e.w.toLowerCase().trim() + '#' + normPos(e.pos), w: e.w, p: normPos(e.pos), def: e.def, src: e.src && e.src.sense });
const baseHas = new Set(rowsAll.filter(e => e.row[7] && prevMap[key(e.row)] !== e.row[7]).map(e => key(e.row))); // từ#loại đã có đồng nghĩa GỐC ở bộ nào đó → không điền (INDEX gộp các bộ, tập trang không đổi)
const seen = new Set(baseHas);
for (const t of todo) {
  if (seen.has(t.k)) continue; seen.add(t.k);
  if (!POSF[t.p]) continue;
  let off = t.src ? lockOff(t.p, t.src) : null; if (off) why.lock++;
  if (!off) { off = matchSynset(t.p, t.w, t.def); if (off) why.match++; }
  if (!off) { why.nomatch++; continue; }
  { const so = syns[t.p][off].lemmas.filter(x => x.toLowerCase() !== t.w.toLowerCase()).length; why['hasOther'] = (why['hasOther'] || 0) + (so ? 1 : 0); }
  const r = pickFrom(t.p, off, t.w, !!(t.src && lockOff(t.p, t.src))); if (!r.length) { if (process.env.DBG && Math.random() < 0.02) console.log('KILL', t.k, '|', t.def.slice(0, 50), '|', syns[t.p][off].lemmas.join(','), (byLemma[t.p][t.w.toLowerCase()] || []).map(x => x.off === off ? x.sn + ':' + x.cnt : '').join('')); why.nosyn++; continue; }
  out[t.k] = r.join('|'); trace[t.k] = { def: t.def, syn: out[t.k], gloss: defPart(syns[t.p][off].gloss) };
}
const have = new Set(rowsAll.filter(e => e.row[7] && prevMap[key(e.row)] !== e.row[7]).map(e => key(e.row)));
console.log(JSON.stringify({ todo: seen.size, filled: Object.keys(out).length, ...why, alreadyHad: have.size }));
const si = process.argv.indexOf('--sample');
if (si > 0) { const ks = Object.keys(out).sort(); const n = +process.argv[si + 1] || 50; for (let i = 0; i < n; i++) { const k = ks[Math.floor(i * ks.length / n)]; console.log(k.padEnd(22), '|', trace[k].syn.padEnd(30), '|', trace[k].def.slice(0, 70), ' || ', trace[k].gloss.slice(0, 60)); } }
if (process.argv.includes('--write')) {
  const merged = Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(SYN_FILE, JSON.stringify(merged, null, 1) + '\n'); console.log('đã ghi', Object.keys(merged).length, 'mục →', SYN_FILE);
}
