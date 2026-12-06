// 読解 – đọc hiểu theo định dạng JLPT N5→N1 (docs/specs/japanese-reading.md): đoạn văn THẬT giấy phép mở (Aozora Bunko công cộng, Wikipedia/Wikisource ja CC BY-SA), KHÔNG do AI viết;
// AI chỉ soạn câu hỏi/lựa chọn/evidence/why. Nguồn: content/exams/ja/reading/<cấp>-<lô>.json + src/<pid>.txt (văn bản nguồn đã lưu, đoạn trích chỉ được cắt/chia đoạn).
// Kiểm: node scripts/target/exam-ja-reading.mjs --check [--all-langs]; ghi gói (qua buildExam('ja') → web/packs/tl/ja/drill/x-<cấp>-dk.js + khoá dkwhy trong x-ui-<ngôn ngữ>.js) + CREDITS.md: --write
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TL_RULES } from './lib.mjs';
import { BAN, deck, LV, D as JD } from './exam-ja.mjs';
import { unwrap, OUT as KJ } from './ja-kanji.mjs';

export const D = 'content/exams/ja/reading/', OUT = 'web/packs/tl/ja/drill/', CRED = D + 'CREDITS.md';
export const L15 = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
const NUM = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
// dải độ dài luyện tập tự đặt (ký tự, bỏ khoảng trắng) – KHÔNG phải số chính thức; compare = mỗi phần A/B
export const LEN = {
  short: { N5: [60, 150], N4: [80, 200], N3: [150, 250], N2: [180, 300], N1: [200, 350] },
  medium: { N3: [300, 450], N2: [400, 600], N1: [450, 700] },
  long: { N3: [550, 800], N2: [800, 1100], N1: [900, 1400] },
  info: { N4: [250, 900], N3: [250, 900], N2: [250, 900], N1: [250, 900] },
  compare: { N2: [200, 400], N1: [200, 400] },
};
export const NQ = { short: [1, 1], medium: [2, 3], long: [3, 4], info: [2, 2], compare: [2, 2] };
const KIND = { aozora: [/^https:\/\/(www\.)?aozora\.gr\.jp\//, ['public-domain']], wikipedia: [/^https:\/\/ja\.wikipedia\.org\//, ['CC BY-SA 4.0', 'CC BY-SA 3.0']], wikisource: [/^https:\/\/ja\.wikisource\.org\//, ['CC BY-SA 4.0', 'CC BY-SA 3.0']] };
const str = s => typeof s === 'string' && s.trim().length > 0;
const nfc = s => String(s).normalize('NFC');
const nk = s => String(s).normalize('NFKC').replace(/\s+/g, '');
const KANJI = /[一-鿿]/g;

export const names = () => (fs.existsSync(D) ? fs.readdirSync(D).filter(f => /^N[1-5]-\d+\.json$/.test(f)).map(f => f.slice(0, -5)).sort() : []);
export const load = () => Object.fromEntries(names().map(n => [n, JSON.parse(fs.readFileSync(`${D}${n}.json`, 'utf8'))]));
export const srcOf = pid => { const f = `${D}src/${pid}.txt`; return fs.existsSync(f) ? nfc(fs.readFileSync(f, 'utf8')) : null; };
// câu của đoạn trích: tách theo dòng rồi theo 。！？ – mỗi câu phải là chuỗi con của nguồn đã lưu (chỉ cắt, không viết lại)
export const units = text => nfc(text).split('\n').flatMap(l => l.split(/(?<=[。！？])/)).map(s => s.trim()).filter(Boolean);
const grams = s => { const t = nk(s), g = new Set(); for (let i = 0; i + 5 <= t.length; i++) g.add(t.slice(i, i + 5)); return g; };
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / ((a.size + b.size - n) || 1); };

let KT = null, VT = null;
// bảng chữ Hán theo cấp (ja-kanji.mjs, KANJIDIC2 JLPT): chữ → số cấp (5 = N5 … 1 = N1); chữ ngoài bảng = vượt mọi cấp
export const kanjiLv = () => KT || (KT = new Map(LV.flatMap(l => Object.keys(unwrap(fs.readFileSync(`${KJ}kanji-${l}.js`, 'utf8')).kanji).map(c => [c, NUM[l]]))));
// kho từ content/target/ja (reviewed, trường jlpt): từ → cấp dễ nhất
const vocab = () => VT || (VT = (() => { const m = new Map(); for (const w of deck()) if (w.word && w.jlpt) m.set(w.word, Math.max(m.get(w.word) || 0, w.jlpt)); return { m, max: Math.max(...[...m.keys()].map(w => w.length)) }; })());
// tỉ lệ token vượt cấp: khớp dài nhất trên kho từ (không có tách từ trên node); chữ không khớp từ nào bỏ qua; phần thuộc notes không tính
export function overRate(text, lv, notes = []) {
  const { m, max } = vocab(), t = nfc(text).replace(/\s+/g, ''), n = NUM[lv]; let tok = 0, over = 0;
  for (let i = 0; i < t.length;) {
    const nw = notes.find(x => x && str(x.w) && t.startsWith(x.w, i)); if (nw) { i += nw.w.length; continue; }
    let k = Math.min(max, t.length - i); for (; k > 0 && !m.has(t.slice(i, i + k)); k--);
    if (!k) { i++; continue; }
    tok++; if (m.get(t.slice(i, i + k)) < n) over++; i += k;
  }
  return { tok, over, rate: tok ? over / tok : 0 };
}

function whyErr(why, ans, all) {
  if (!why || !str(why.en) || !str(why.vi)) return 'thiếu why en+vi';
  const keys = Object.keys(why);
  if ((all || keys.some(k => k !== 'en' && k !== 'vi')) && !L15.every(l => str(why[l]))) return 'why phải đủ 15 ngôn ngữ';
  if (keys.some(k => !L15.includes(k) || !str(why[k]) || why[k].length > 300)) return 'why: khoá lạ, rỗng hoặc > 300 ký tự';
  const bad = keys.find(k => !why[k].trim().startsWith(`(${ans + 1})`)); if (bad) return `why[${bad}] phải mở đầu bằng nhãn đáp án đúng (${ans + 1})`;
  return '';
}

function srcErr(s, year) {
  if (!s || !KIND[s.kind]) return 'src.kind phải là aozora|wikipedia|wikisource';
  for (const k of ['work', 'url', 'license', 'date', 'edit']) if (!str(s[k])) return `src thiếu ${k}`;
  const [re, lic] = KIND[s.kind];
  if (!re.test(s.url)) return 'src.url sai miền cho ' + s.kind;
  if (!lic.includes(s.license)) return `src.license "${s.license}" không hợp với ${s.kind}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) return 'src.date phải là ngày ISO';
  if (s.kind === 'aozora' && (!str(s.author) || !Number.isInteger(s.died) || s.died > year - 71)) return 'aozora: cần author + died ≤ năm hiện tại − 71';
  if (s.kind !== 'aozora' && (!Number.isInteger(s.rev) || !s.url.includes(`oldid=${s.rev}`))) return 'wiki: cần rev (oldid) và url chứa oldid';
  return '';
}

export function check(all = load(), { allLangs = false, src = srcOf, year = new Date().getFullYear(), credits: cr = null } = {}) {
  const e = [], pids = new Set(), ids = new Set(), qs = new Set(), lint = TL_RULES.ja.lint || [], texts = [], per = {}, km = kanjiLv();
  const tat = LV.flatMap(l => { const f = `${JD}src/tatoeba-${l}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).items.map(i => nk(i.k === 'c' ? i.s.replace('___', i.a) : i.s)) : []; });
  for (const [name, B] of Object.entries(all)) {
    const m = name.match(/^(N[1-5])-(\d+)$/), bad = (id, t) => e.push(`${name} ${id}: ${t}`);
    if (!m || !B || B.v !== 1 || B.exam !== 'JLPT' || B.lv !== m[1] || B.batch !== +m[2] || !['draft', 'reviewed'].includes(B.status) || !Array.isArray(B.passages) || !B.passages.length) { bad('', 'đầu tệp sai (v/exam/lv/batch/status/passages)'); continue; }
    const lv = B.lv, P = per[lv] = per[lv] || { pos: [0, 0, 0, 0], longest: 0, n: 0, tok: 0, over: 0 }, bid = new Set();
    for (const p of B.passages) {
      const pid = p.pid || '?', bp = t => bad(pid, t);
      if (!str(p.pid) || !/^[a-z0-9-]+$/.test(p.pid) || pids.has(p.pid)) bp('pid thiếu/sai/trùng'); pids.add(p.pid);
      if (!NQ[p.type] || !LEN[p.type][lv]) { bp(`type "${p.type}" không có ở ${lv}`); continue; }
      if (!str(p.text)) { bp('thiếu text'); continue; }
      const text = nfc(p.text), notes = p.notes || [];
      // 6. độ dài theo cấp × dạng
      const [lo, hi] = LEN[p.type][lv], partsAB = p.type === 'compare' ? text.split(/^[AB]\n/m).slice(1) : [text];
      if (p.type === 'compare' && (!/^A\n/.test(text) || partsAB.length !== 2)) bp('compare: text phải là "A\\n…\\nB\\n…"');
      for (const x of partsAB) { const n = x.replace(/\s/g, '').length; if (n < lo || n > hi) bp(`độ dài ${n} ngoài ${lo}–${hi} (${p.type} ${lv})`); }
      // 8. lint + danh sách cấm (từng dòng; dòng A/B của compare bỏ qua)
      for (const l of text.split('\n').filter(l => !/^[AB]$/.test(l))) { if (!l || lint.some(re => re.test(l)) || BAN.test(l)) bp('vi phạm lint TL_RULES.ja / BAN: ' + l.slice(0, 20)); }
      // 5. notes + cấp chữ Hán + tỉ lệ từ vượt cấp
      if (!Array.isArray(notes) || notes.length > 3 || notes.some(x => !x || !str(x.w) || !/^[ぁ-ゖァ-ヺー]+$/.test(x.r || '') || !text.includes(x.w) || (x.gl !== undefined && !str(x.gl)))) bp('notes sai (≤ 3 mục {w trong text, r kana, gl?})');
      const hard = [...new Set(text.match(KANJI) || [])].filter(c => (km.get(c) || 0) < NUM[lv] && !(Array.isArray(notes) && notes.some(x => x && String(x.w).includes(c))));
      if (hard.length) bp(`chữ Hán vượt ${lv} không có trong notes: ${hard.join('')}`);
      const o = overRate(text, lv, Array.isArray(notes) ? notes : []); P.tok += o.tok; P.over += o.over;
      if (o.rate > 0.05) bp(`từ vượt cấp ${(o.rate * 100).toFixed(1)}% > 5%`);
      // 8. nguồn: src đủ trường + mỗi câu là chuỗi con của nguồn đã lưu
      const se = srcErr(p.src, year); if (se) bp(se);
      const raw = src(p.pid); if (raw == null) bp(`thiếu ${D}src/${p.pid}.txt`);
      else { const miss = units(text).filter(u => !/^[AB]$/.test(u) && !raw.includes(u)); if (miss.length) bp('câu không có nguyên văn trong nguồn: ' + miss[0].slice(0, 24)); }
      // 7. không trùng: đoạn khác (chuẩn hoá / Jaccard 5-gram), câu Tatoeba của exam-ja
      const g = grams(text), key = nk(text);
      for (const t of texts) if (t.key === key || jac(g, t.g) >= 0.6) bp('đoạn trùng/gần trùng với ' + t.pid);
      texts.push({ pid: p.pid, key, g });
      if (tat.some(s => s.length >= 6 && key.includes(s))) bp('đoạn chứa câu nguồn Tatoeba của exam-ja');
      const I = Array.isArray(p.items) ? p.items : [];
      if (I.length < NQ[p.type][0] || I.length > NQ[p.type][1]) bp(`cần ${NQ[p.type].join('–')} câu cho ${p.type}`);
      I.forEach((it, k) => {
        const id = it.id || '?', bi = t => bad(id, t);
        if (it.id !== `ja-${lv}-${B.batch}-${p.pid}-${k + 1}` || ids.has(it.id)) bi('id sai mẫu ja-<cấp>-<lô>-<pid>-<n> hoặc trùng'); ids.add(it.id); bid.add(it.id);
        if (it.section !== 'read' || it.type !== p.type || !str(it.q)) bi('cần section "read", type = dạng đoạn, q');
        if ('passage' in it) bi('không lặp passage trong câu');
        const qk = nk(it.q) + '|' + key; if (qs.has(qk)) bi('câu hỏi trùng'); qs.add(qk);
        if (!str(it.evidence) || !text.includes(nfc(it.evidence))) bi('evidence không phải chuỗi con của text');
        const op = it.options;
        if (!Array.isArray(op) || op.length !== 4 || !op.every(str) || new Set(op.map(nk)).size !== 4) { bi('cần 4 lựa chọn khác nhau'); return; }
        if (![0, 1, 2, 3].includes(it.answer)) { bi('answer phải 0–3'); return; }
        P.pos[it.answer]++; P.n++;
        if (op.every((x, i) => i === it.answer || x.length < op[it.answer].length)) P.longest++;
        const w = whyErr(it.why, it.answer, allLangs); if (w) bi(w);
      });
    }
    if (B.status === 'reviewed') {
      const r = B.review || {}, need = Math.max(1, Math.ceil(bid.size * 0.1));
      if (!Array.isArray(r.ids) || new Set(r.ids).size < need || r.ids.some(x => !bid.has(x)) || !str(r.by) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) bad('review', `lô reviewed cần review.ids ≥ ${need} câu của lô + by + date`);
    }
  }
  for (const [lv, P] of Object.entries(per)) {
    if (P.n >= 12 && P.pos.some(x => x < P.n * 0.15 || x > P.n * 0.35)) e.push(`${lv}: vị trí đáp án lệch ${P.pos.join('/')} (mỗi vị trí 15–35%)`);
    if (P.longest > P.n * 0.4) e.push(`${lv}: đáp án dài nhất ${P.longest}/${P.n} > 40%`);
  }
  const want = credits(all); if ((cr ?? (fs.existsSync(CRED) ? fs.readFileSync(CRED, 'utf8') : '')) !== want) e.push(`${CRED} cũ – chạy: node scripts/target/exam-ja-reading.mjs --write`);
  return e;
}

// số đo cho --check (in ra) và content-score: số đoạn reviewed + tỉ lệ token vượt cấp theo cấp
export function stats(all = load()) {
  const o = {};
  for (const B of Object.values(all)) {
    const s = o[B.lv] = o[B.lv] || { passages: 0, reviewed: 0, items: 0, tok: 0, over: 0 };
    for (const p of B.passages || []) { s.passages++; if (B.status === 'reviewed') s.reviewed++; s.items += (p.items || []).length; const r = overRate(p.text || '', B.lv, p.notes || []); s.tok += r.tok; s.over += r.over; }
  }
  return o;
}
export const reviewedCount = () => Object.values(stats()).reduce((a, s) => a + s.reviewed, 0);

const credLine = s => s.kind === 'aozora' ? `${s.author} (mất ${s.died}), Aozora Bunko, công cộng` : `${s.kind === 'wikipedia' ? 'Wikipedia' : 'Wikisource'} tiếng Nhật, ${s.license}, sửa đổi: rút gọn`;
// ghi công hiện dưới đoạn (tiếng Nhật như nội dung đoạn, không phải nhãn giao diện): tác phẩm, tác giả/nguồn, giấy phép, đã rút gọn
const shown = s => s.kind === 'aozora' ? `出典：${s.author}『${s.work}』（青空文庫・パブリックドメイン）` : `出典：${s.kind === 'wikipedia' ? 'ウィキペディア' : 'ウィキソース'}日本語版「${s.work}」（${s.license}・一部省略）`;
export function credits(all = load()) {
  const rows = [];
  for (const B of Object.values(all)) for (const p of B.passages || []) if (p.src) rows.push(`| ${p.pid} | ${B.lv} | ${p.src.work} | ${credLine(p.src)} | ${p.src.url} | ${p.src.date} | ${p.src.edit} |`);
  return '# Ghi công đoạn văn 読解 (luyện theo định dạng JLPT)\n\nĐoạn văn trích nguyên văn (chỉ rút gọn/chia đoạn) từ Aozora Bunko (tác phẩm công cộng) và Wikipedia/Wikisource tiếng Nhật (CC BY-SA; giấy phép giữ cho phần trích). Câu hỏi, lựa chọn và lời giải do LexKite soạn. Sinh bởi `node scripts/target/exam-ja-reading.mjs --write`.\n\n| Đoạn | Cấp | Tác phẩm / bài | Nguồn, giấy phép | URL | Ngày lấy | Sửa đổi |\n|---|---|---|---|---|---|---|\n' + rows.sort().join('\n') + '\n';
}

// Gói (chỉ lô reviewed): JAX.dk[<cấp>] = { e: [[pid, type, text, notes, [[q, options, answer, id], …]], …], cr: { pid: ghi công } }; lời giải → khoá dkwhy của x-ui-<ngôn ngữ>.js; cờ dk: 1 vào x-<cấp>.js
// Gọi từ buildExam('ja') qua hook EXT.ja.extra (scripts/target/exam-es-lib.mjs) → drill-pack ghi cùng các gói đề khác.
export function pack(all = load()) {
  const by = {}, why = Object.fromEntries(L15.map(l => [l, {}]));
  for (const B of Object.values(all).filter(b => b.status === 'reviewed').sort((a, b) => a.batch - b.batch)) {
    const d = by[B.lv] = by[B.lv] || { e: [], cr: {} };
    for (const p of B.passages) {
      d.e.push([p.pid, p.type, p.text, p.notes || [], p.items.map(i => [i.q, i.options, i.answer, i.id])]);
      d.cr[p.pid] = shown(p.src);
      for (const i of p.items) for (const l of L15) why[l][i.id] = i.why[l] || i.why.en;
    }
  }
  const files = {}, lv = {};
  for (const [l, d] of Object.entries(by)) { files[`x-${l}-dk.js`] = `self.JAX=self.JAX||{};(JAX.dk=JAX.dk||{})[${JSON.stringify(l)}]=${JSON.stringify(d)};\n`; lv[l] = { dk: 1 }; }
  return { files, lv, ui: Object.keys(by).length ? Object.fromEntries(L15.map(l => [l, { dkwhy: why[l] }])) : {} };
}
export const stale = () => {
  const { files, ui } = pack(), e = Object.entries(files).filter(([f, s]) => !fs.existsSync(OUT + f) || fs.readFileSync(OUT + f, 'utf8') !== s).map(([f]) => `${OUT}${f} cũ`);
  if (fs.existsSync(OUT)) for (const f of fs.readdirSync(OUT).filter(f => /^x-N\d-dk\.js$/.test(f) && !files[f])) e.push(`${OUT}${f} mồ côi`);
  for (const [l, o] of Object.entries(ui)) { const f = `${OUT}x-ui-${l}.js`; if (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').includes(`"dkwhy":${JSON.stringify(o.dkwhy)}`)) e.push(`${f} thiếu dkwhy mới`); }
  return e.map(x => x + ' – chạy: node scripts/target/exam-ja-reading.mjs --write');
};

const main = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (main && process.argv.includes('--write')) {
  fs.writeFileSync(CRED, credits());
  import('./exam-es-lib.mjs').then(({ buildExam }) => { // nạp động, không await đầu tệp: exam-es-lib nhập file này (hook EXT.ja.extra) → vòng nhập
    fs.mkdirSync(OUT, { recursive: true }); for (const [f, s] of Object.entries(buildExam('ja').files)) fs.writeFileSync(OUT + f, s);
    for (const f of fs.readdirSync(OUT).filter(f => /^x-N\d-dk\.js$/.test(f) && !pack().files[f])) fs.rmSync(OUT + f);
  });
}
if (main && process.argv.includes('--check')) {
  const e = check(load(), { allLangs: process.argv.includes('--all-langs') }); if (!e.length) e.push(...stale());
  if (e.length) { console.error(e.map(x => '✗ ' + x).join('\n')); process.exit(1); }
  const st = stats();
  console.log(`✓ exam-ja-reading: ${names().length} lô đạt · ` + (Object.entries(st).map(([l, s]) => `${l}: ${s.passages} đoạn (${s.reviewed} reviewed), ${s.items} câu, từ vượt cấp ${s.tok ? (s.over / s.tok * 100).toFixed(1) : 0}% (${s.over}/${s.tok})`).join(' · ') || 'chưa có đoạn'));
}
