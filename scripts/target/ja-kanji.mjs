// W1a/W1b dữ liệu chữ viết ja: kana (nét KanjiVG) + kanji N5→N1 (bộ, nét, on/kun, thành phần, ví dụ) → web/packs/tl/ja/{kana,kanji-N5..N1}.js (gói JS lazy `self.JAX.kana` / `JAX.kj[cấp]`, ngoài cpack; màn packs/tl/ja/kana-ui.js).
// Nguồn: KanjiVG (CC BY-SA 3.0, Ulrich Apel) + KANJIDIC2 (CC BY-SA 4.0, EDRDG). Chạy khi đổi nguồn:
//   KANJIVG=<kanjivg.xml> KANJIDIC=<kanjidic2.xml> node scripts/target/ja-kanji.mjs [--write]   |   node scripts/target/ja-kanji.mjs --check
import fs from 'node:fs';
import { romaji, ipa, hira, kata } from './ja-kana.mjs';
import { deck } from './exam-ja.mjs';

export const OUT = 'web/packs/tl/ja/', LV = ['N5', 'N4', 'N3', 'N2', 'N1'], JL = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'N2', 1: 'N1' };
export const CREDIT = 'Stroke data: KanjiVG (c) Ulrich Apel, CC BY-SA 3.0 (kanjivg.tagaini.net). Readings/radicals/strokes: KANJIDIC2 (c) EDRDG, CC BY-SA 4.0 (edrdg.org).';
const ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん'];
const DAKU = ['がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'], SMALL = 'ぁぃぅぇぉっゃゅょゎ';
const YOON = ['き', 'し', 'ち', 'に', 'ひ', 'み', 'り', 'ぎ', 'じ', 'び', 'ぴ'];
export const CONFUSE = [['し', 'つ'], ['ぬ', 'め'], ['ね', 'れ'], ['ね', 'わ'], ['れ', 'わ'], ['は', 'ほ'], ['あ', 'お'], ['い', 'り'], ['る', 'ろ'], ['さ', 'ち'], ['き', 'さ'], ['シ', 'ツ'], ['ソ', 'ン'], ['ク', 'ケ'], ['ウ', 'ワ'], ['ア', 'マ'], ['コ', 'ユ'], ['チ', 'テ'], ['ノ', 'メ'], ['ス', 'ヌ']];
const KANJI = /[一-鿿]/g;
export const wrap = (k, o) => `self.JAX=self.JAX||{};JAX.${k}=${JSON.stringify(o)};\n`, unwrap = s => JSON.parse(s.slice(s.indexOf('=', s.indexOf('JAX.') + 4) + 1).replace(/;\s*$/, ''));
export const kjKey = l => `kj${l}`;
const r1 = s => s.replace(/-?\d+\.\d+/g, m => String(Math.round(+m * 10) / 10)); // 1 chữ số lẻ

export function kanaList() {
  const base = []; for (const r of ROWS) base.push(...r); for (const r of DAKU) base.push(...r); base.push(...SMALL);
  const yo = []; for (const c of YOON) for (const y of 'ゃゅょ') yo.push(c + y);
  return { base, yoon: yo };
}

function parseKvg(xml) {
  const m = new Map(), re = /<kanji id="kvg:kanji_([0-9a-f]+)">([\s\S]*?)<\/kanji>/g; let x;
  while ((x = re.exec(xml))) {
    const ch = String.fromCodePoint(parseInt(x[1], 16)), body = x[2];
    if (m.has(ch)) continue;
    const paths = [...body.matchAll(/<path [^>]*\sd="([^"]+)"/g)].map(p => r1(p[1].replace(/\s+/g, ' ').trim()));
    const parts = [...new Set([...body.matchAll(/kvg:element="([^"]+)"/g)].map(p => p[1]))].filter(p => p !== ch);
    m.set(ch, { paths, parts });
  }
  return m;
}
function parseKd(xml) {
  const m = new Map(), re = /<character>([\s\S]*?)<\/character>/g; let x;
  while ((x = re.exec(xml))) {
    const b = x[1], lit = (b.match(/<literal>(.*?)<\/literal>/) || [])[1]; if (!lit) continue;
    const rad = (b.match(/<rad_value rad_type="classical">(\d+)</) || [])[1], st = (b.match(/<stroke_count>(\d+)</) || [])[1];
    const on = [...b.matchAll(/<reading r_type="ja_on">(.*?)</g)].map(p => p[1]), kun = [...b.matchAll(/<reading r_type="ja_kun">(.*?)</g)].map(p => p[1]);
    m.set(lit, { rad: +rad, st: +st, on: on.map(kata => hira(kata)).slice(0, 4), kun: kun.slice(0, 5) });
  }
  return m;
}

export function build(kvgXml, kdXml) {
  const kv = parseKvg(kvgXml), kd = parseKd(kdXml), words = deck();
  // --- kana
  const { base, yoon } = kanaList(), kanaOut = { v: 1, credit: CREDIT, hira: {}, kata: {}, yoon: yoon.map(y => ({ h: y, k: kata(y), r: romaji(y), i: ipa(y) })), confuse: CONFUSE };
  const ex = c => { const w = words.filter(w => w.kana && w.kana[0] === c && !/[a-z]/i.test(w.word)).sort((a, b) => b.jlpt - a.jlpt || a.word.length - b.word.length || a.word.localeCompare(b.word))[0]; return w ? w.word : null; };
  for (const c of base) {
    for (const [key, ch] of [['hira', c], ['kata', kata(c)]]) {
      const g = kv.get(ch); if (!g || !g.paths.length) throw new Error('thiếu nét ' + ch);
      kanaOut[key][ch] = { r: /[ぁぃぅぇぉゃゅょゎっ]/.test(c) ? null : romaji(c), i: /[ぁぃぅぇぉゃゅょゎっ]/.test(c) ? null : ipa(c), s: g.paths, ...(key === 'hira' && ex(c) ? { ex: ex(c) } : {}) };
    }
  }
  // --- kanji: chữ Hán trong kho từ reviewed; cấp = cấp dễ nhất của từ chứa nó
  const lvOf = new Map(), exOf = new Map();
  for (const w of words) for (const c of new Set(w.word.match(KANJI) || [])) { lvOf.set(c, Math.max(lvOf.get(c) || 0, w.jlpt)); (exOf.get(c) || exOf.set(c, []).get(c)).push(w); }
  const per = Object.fromEntries(LV.map(l => [l, { v: 1, credit: CREDIT, lv: l, kanji: {} }]));
  for (const [c, lv] of [...lvOf].sort((a, b) => a[0].codePointAt(0) - b[0].codePointAt(0))) {
    const d = kd.get(c), g = kv.get(c); if (!d || !g) continue;
    const exs = [...new Map(exOf.get(c).map(w => [w.word, w])).values()].sort((a, b) => b.jlpt - a.jlpt || a.word.length - b.word.length || a.word.localeCompare(b.word)).slice(0, 3).map(w => w.word);
    per[JL[lv]].kanji[c] = { st: d.st, rad: d.rad, on: d.on, kun: d.kun, parts: g.parts.slice(0, 6), ex: exs };
  }
  return { kana: kanaOut, per };
}

export function check() {
  const err = [], f = OUT + 'kana.js'; if (!fs.existsSync(f)) return ['thiếu ' + f];
  const k = unwrap(fs.readFileSync(f, 'utf8')), { base } = kanaList();
  for (const c of base) for (const [key, ch] of [['hira', c], ['kata', kata(c)]]) { const e = k[key][ch]; if (!e || !e.s || !e.s.length) err.push('kana thiếu nét: ' + ch); else if (e.s.some(p => !/^M[-\d., a-zA-Z]+$/.test(p))) err.push('đường nét sai: ' + ch); }
  if (!k.credit || !/KanjiVG/.test(k.credit)) err.push('kana.json thiếu ghi công KanjiVG');
  if (!CONFUSE.every(p => p.every(c => k.hira[c] || k.kata[c]))) err.push('cặp dễ lẫn ngoài bảng');
  const words = deck(), need = new Map(); for (const w of words) for (const c of new Set(w.word.match(KANJI) || [])) need.set(c, Math.max(need.get(c) || 0, w.jlpt));
  const have = new Set(); let n = 0;
  for (const l of LV) {
    const g = OUT + `kanji-${l}.js`; if (!fs.existsSync(g)) { err.push('thiếu ' + g); continue; }
    const j = unwrap(fs.readFileSync(g, 'utf8')); if (!/EDRDG/.test(j.credit || '')) err.push(g + ' thiếu ghi công KANJIDIC2');
    for (const [c, e] of Object.entries(j.kanji)) { have.add(c); n++; if (need.get(c) && JL[need.get(c)] !== l) err.push(`kanji ${c} sai cấp ${l}`); if (!(e.st > 0 && e.rad > 0 && e.rad <= 214) || !e.ex.length || !e.ex.every(w => w.includes(c))) err.push(`kanji ${c} dữ liệu sai`); if (!e.on.length && !e.kun.length) err.push(`kanji ${c} thiếu cách đọc`); }
  }
  const miss = [...need.keys()].filter(c => !have.has(c)); if (miss.length / need.size > 0.03) err.push(`thiếu ${miss.length}/${need.size} kanji của kho từ: ${miss.slice(0, 10).join('')}`);
  if (n < 1000) err.push('quá ít kanji: ' + n);
  return err;
}

if ((process.argv[1] || '').endsWith('ja-kanji.mjs')) {
  if (process.argv.includes('--check')) { const e = check(); if (e.length) { console.error('✗ ja-kanji:\n- ' + e.join('\n- ')); process.exit(1); } console.log('✓ ja-kanji: kana + kanji N5–N1 đủ nét/bộ/cách đọc/ví dụ'); }
  else if (process.env.KANJIVG && process.env.KANJIDIC) {
    const o = build(fs.readFileSync(process.env.KANJIVG, 'utf8'), fs.readFileSync(process.env.KANJIDIC, 'utf8'));
    fs.writeFileSync(OUT + 'kana.js', wrap('kana', o.kana));
    for (const l of LV) { fs.writeFileSync(OUT + `kanji-${l}.js`, wrap(kjKey(l), o.per[l])); console.log(l, Object.keys(o.per[l].kanji).length, 'kanji'); }
    console.log('kana', Object.keys(o.kana.hira).length, 'hira', Object.keys(o.kana.kata).length, 'kata');
  }
}
