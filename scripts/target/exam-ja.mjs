// Luyện theo định dạng JLPT N5→N1 (japanese-exam-w5.md): câu NGƯỜI VIẾT từ Tatoeba `jpn` (CC BY 2.0 FR, ghi công từng câu) → content/exams/ja/src/tatoeba-N<k>.json.
// Không AI sinh câu. Cấp câu = cấp khó nhất của các chữ Hán trong câu (bảng chữ Hán suy từ kho từ `reviewed`: chữ Hán đầu tiên xuất hiện ở cấp dễ nhất); không có tách từ nên
// điền từ chỉ nhận từ kho (≥ 2 ký tự, xuất hiện ĐÚNG MỘT lần trong câu, đứng trước trợ từ/dấu câu); bẫy = 2 từ kho cùng loại từ + cùng cấp + cùng độ dài, KHÔNG xuất hiện ở bất kỳ câu nào
// quanh chỗ trống (cửa sổ 2 ký tự mỗi bên) và không đồng xuất hiện với từ nội dung khác của câu.
// Chạy khi đổi nguồn: TATOEBA=<jpn_sentences_detailed.tsv> node scripts/target/exam-ja.mjs [--write]; kiểm: node scripts/target/exam-ja.mjs --check
import fs from 'node:fs';
import { readJSON, TL_RULES } from './lib.mjs';

export const D = 'content/exams/ja/', LV = ['N5', 'N4', 'N3', 'N2', 'N1'], N = 4, CLOZE = 10, LISTEN = 6;
const CAP = { N5: [24, 2], N4: [32, 3], N3: [40, 4], N2: [48, 4], N1: [60, 4] }; // [độ dài tối đa, số chữ Hán khác nhau tối thiểu để giữ cấp]
const JL = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'N2', 1: 'N1' };
export const BAN = /(死|殺|セックス|性的|戦争|宗教|神|イエス|仏|警察|政治|大統領|癌|がん|自殺|麻薬|暴力|強姦|テロ|爆弾|銃|人種|差別|貴様|野郎|おまえ|お前|馬鹿|バカ|阿呆|アホ|クソ|くそ|糞|畜生|ちくしょう|トム|メアリー|ジョン|ボブ|ケン|ジム|[A-Za-z0-9０-９@:/"“”「」『』()（）])/;
// câu bị người đọc soát loại (không phù hợp mọi lứa tuổi, bẫy cũng đúng, quá cấp)
export const BLOCK = new Set([10690404, 13259054, 216336, 2110138, 11031848, 11623775, 223944, 1241456, 3957572, 1734026, 170201, 1614230, 10509634, 11211720, 75669, 218056, 1191517, 2305137, 1005990, 10746011, 898161, 194656, 10140753, 1031830, 234602, 142476, 875892, 4562419]);
const SRC = lv => `${D}src/tatoeba-${lv}.json`;
const KANJI = /[一-鿿]/g;
const hash = id => (id * 2654435761) % 4294967296;

export function deck() {
  const dir = 'content/target/ja/', words = [];
  for (const f of fs.readdirSync(dir).filter(f => /^(core-\d+|seed)\.json$/.test(f))) {
    const j = readJSON(dir + f); if (f !== 'seed.json' && j.status !== 'reviewed') continue;
    for (const w of (Array.isArray(j.words) ? j.words : Object.values(j.words))) words.push(w);
  }
  return words;
}

export function build(tsv, prev = {}) { // prev: nguồn đã commit – giữ nguyên câu cũ (đề 1, 2 không đổi), chỉ nối thêm
  const words = deck(), kj = new Map(); // chữ Hán → cấp dễ nhất (số JLPT lớn = dễ)
  for (const w of words) for (const c of new Set(w.word.match(KANJI) || [])) kj.set(c, Math.max(kj.get(c) || 0, w.jlpt));
  const rows = tsv.split('\n').map(l => l.split('\t')).filter(r => r[1] === 'jpn' && r[2] && r[3] && r[3] !== '\\N');
  const text = rows.map(r => r[2].trim()).join('\n'); // để kiểm cửa sổ bẫy
  const lint = TL_RULES.ja.lint || [];
  const lvOf = s => { // cấp = cấp của chữ Hán khó nhất (nhỏ nhất theo số); chữ lạ → null
    const ks = [...new Set(s.match(KANJI) || [])]; let m = 5; for (const c of ks) { const l = kj.get(c); if (!l) return null; m = Math.min(m, l); } return { lv: JL[m], k: ks.length };
  };
  const byLv = Object.fromEntries(LV.map(l => [l, []])), cand = rows.map(r => ({ id: +r[0], au: r[3], s: r[2].trim() }))
    .filter(x => /^[぀-ヿ一-鿿]/.test(x.s) && /[。？！]$/.test(x.s) && !BAN.test(x.s) && !lint.some(re => re.test(x.s)) && x.s.length >= 6 && !/[、。]{2}/.test(x.s))
    .sort((a, b) => hash(a.id) - hash(b.id));
  for (const x of cand) { const L = lvOf(x.s); if (!L) continue; if (x.s.length > CAP[L.lv][0]) continue; if (byLv[L.lv].length < N * (CLOZE + LISTEN) * 60) byLv[L.lv].push(x); }
  // kho bẫy: theo (loại từ, cấp, độ dài); chỉ từ có ≥ 1 chữ Hán hoặc ≥ 3 kana, không từ ghép "する"
  const pool = new Map(), usable = w => w.word.length >= 2 && !/[\s・〜～]/.test(w.word) && !/する$/.test(w.word) && /^(n|adj|adv|v)$/.test(w.pos || '');
  for (const w of words.filter(usable)) { const k = [w.pos, w.jlpt, w.word.length].join('|'); (pool.get(k) || pool.set(k, []).get(k)).push(w.word); }
  const byWord = new Map(words.map(w => [w.word, w]));
  const out = {}, used = new Map(), kset = w => new Set(w.match(KANJI) || []);
  for (const lv of LV) {
    const old = (prev[lv]?.items || []).filter(i => !BLOCK.has(i.id)), clz = old.filter(i => i.k === 'c'), lis = old.filter(i => i.k === 'l'), seen = new Set(old.map(i => i.id)), tgt = Number(Object.keys(JL).find(k => JL[k] === lv));
    for (const i of clz) for (const d of i.o) if (d !== i.a) used.set(d, (used.get(d) || 0) + 1);
    for (const x of byLv[lv]) {
      if (clz.length >= N * CLOZE && lis.length >= N * LISTEN) break;
      if (seen.has(x.id) || BLOCK.has(x.id)) continue;
      if (clz.length < N * CLOZE) {
        const hits = [...new Set(words.filter(w => usable(w) && w.jlpt >= tgt && /[一-鿿]/.test(w.word) && w.word.length <= 4).map(w => w.word))].filter(w => x.s.includes(w) && x.s.split(w).length === 2);
        const a = hits.sort((p, q) => q.length - p.length)[0];
        if (a && !clz.some(c => c.a === a)) {
          const i = x.s.indexOf(a), pre = x.s.slice(Math.max(0, i - 2), i), post = x.s.slice(i + a.length, i + a.length + 2);
          if (post && /^[はがをにでへとのもやか、。]/.test(post[0]) && !/^[一-鿿]/.test(post)) {
            const w0 = byWord.get(a), key = [w0.pos, w0.jlpt, a.length].join('|'), ka = kset(a), ks = kset(x.s), sameLv = (pool.get(key) || []).filter(d => d !== a && !x.s.includes(d) && ![...kset(d)].some(c => ka.has(c) || ks.has(c)) && !text.includes(pre + d + post));
            const dis = sameLv.sort((p, q) => (used.get(p) || 0) - (used.get(q) || 0) || hash(p.codePointAt(0) + x.id) - hash(q.codePointAt(0) + x.id)).slice(0, 2);
            if (dis.length === 2) {
              for (const d of dis) used.set(d, (used.get(d) || 0) + 1);
              const o = [a, ...dis].sort((p, q) => hash(p.codePointAt(0) + x.id) - hash(q.codePointAt(0) + x.id));
              clz.push({ id: x.id, au: x.au, s: x.s.replace(a, '___'), a, o, k: 'c' }); continue;
            }
          }
        }
      }
      if (lis.length < N * LISTEN && x.s.length >= 8) lis.push({ id: x.id, au: x.au, s: x.s, k: 'l' });
      if (clz.length >= N * CLOZE && lis.length >= N * LISTEN) break;
    }
    out[lv] = { v: 1, source: 'Tatoeba (tatoeba.org), CC BY 2.0 FR', license: 'https://creativecommons.org/licenses/by/2.0/fr/', lv, items: [...clz, ...lis] };
  }
  return out;
}

export function credits(per) {
  const rows = []; for (const lv of LV) for (const i of per[lv].items) rows.push([i.id, i.au, lv]);
  rows.sort((a, b) => a[0] - b[0] || a[2].localeCompare(b[2]));
  return '# Ghi công câu Tatoeba (đề luyện theo định dạng JLPT, W5 tiếng Nhật)\n\nCâu tiếng Nhật lấy từ Tatoeba (https://tatoeba.org), giấy phép CC BY 2.0 FR (https://creativecommons.org/licenses/by/2.0/fr/). Sinh bởi `node scripts/target/exam-ja.mjs --write`.\n\n| Câu | Tác giả | Cấp |\n|---|---|---|\n' + rows.map(r => `| ${r[0]} | ${r[1]} | ${r[2]} |`).join('\n') + '\n';
}

export function check() {
  const err = [], words = deck(), set = new Set(words.map(w => w.word)), lint = TL_RULES.ja.lint || [];
  for (const lv of LV) {
    if (!fs.existsSync(SRC(lv))) { err.push(`thiếu ${SRC(lv)}`); continue; }
    const src = readJSON(SRC(lv)), cz = src.items.filter(i => i.k === 'c'), ls = src.items.filter(i => i.k === 'l');
    if (cz.length < N * CLOZE || ls.length < N * LISTEN) err.push(`${lv}: thiếu câu (${cz.length}/${N * CLOZE} điền từ, ${ls.length}/${N * LISTEN} nghe)`);
    for (const i of src.items) {
      if (BLOCK.has(i.id)) err.push(`${lv}: câu ${i.id} đã bị người đọc soát loại`);
      if (!i.id || !i.au) err.push(`${lv}: câu ${i.id} thiếu id/tác giả`);
      if (BAN.test(i.s) || lint.some(re => re.test(i.s))) err.push(`${lv}: câu ${i.id} vi phạm lint/danh sách cấm`);
      if (i.k === 'c') {
        if (!i.s.includes('___') || new Set(i.o).size !== 3 || !i.o.includes(i.a)) err.push(`${lv}: câu ${i.id} điền từ sai cấu trúc`);
        if (!set.has(i.a)) err.push(`${lv}: câu ${i.id} đáp án "${i.a}" ngoài kho từ`);
        if (i.o.filter(d => d !== i.a).some(d => i.s.includes(d))) err.push(`${lv}: câu ${i.id} bẫy xuất hiện trong câu`);
      }
    }
    if (new Set(src.items.map(i => i.id)).size !== src.items.length && !src.items.every((i, k, a) => a.findIndex(j => j.id === i.id && j.k === i.k) === k)) err.push(`${lv}: trùng id`);
  }
  if (fs.existsSync(D + 'CREDITS.md')) {
    const per = Object.fromEntries(LV.map(l => [l, fs.existsSync(SRC(l)) ? readJSON(SRC(l)) : { items: [] }]));
    if (fs.readFileSync(D + 'CREDITS.md', 'utf8') !== credits(per)) err.push('CREDITS.md cũ – chạy exam-ja.mjs --write');
  } else err.push('thiếu CREDITS.md');
  return err;
}

if ((process.argv[1] || '').endsWith('exam-ja.mjs')) {
  if (process.argv.includes('--check')) { const e = check(); if (e.length) { console.error('✗ exam-ja:\n- ' + e.join('\n- ')); process.exit(1); } console.log('✓ exam-ja: nguồn N5–N1 đủ, ghi công khớp'); }
  else if (process.env.TATOEBA) {
    const prev = Object.fromEntries(LV.filter(l => fs.existsSync(SRC(l))).map(l => [l, readJSON(SRC(l))]));
    const o = build(fs.readFileSync(process.env.TATOEBA, 'utf8'), prev); fs.mkdirSync(D + 'src', { recursive: true });
    for (const lv of LV) { fs.writeFileSync(SRC(lv), JSON.stringify(o[lv], null, 1) + '\n'); console.log(lv, o[lv].items.filter(i => i.k === 'c').length, 'điền từ', o[lv].items.filter(i => i.k === 'l').length, 'nghe'); }
    fs.writeFileSync(D + 'CREDITS.md', credits(o));
  }
}
