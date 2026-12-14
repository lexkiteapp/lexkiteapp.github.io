// Thư viện gói luyện tập ngôn ngữ đích (es W2b, fr W2): dựng dữ liệu (câu điền từ + bài chia động từ sinh từ bộ chia của tl) – dùng bởi drill-pack.mjs và corpus âm thanh.
// MỘT engine cho mọi tl: mọi thứ riêng ngôn ngữ (thư mục, biến toàn cục gói, bộ chia, động từ theo cấp, tên thì, đại từ) ở bảng TLP – không nhánh `if (tl)`.
import { readJSON } from './lib.mjs';
import * as ES from './conjugate.mjs';
import * as FR from './conj-fr.mjs';
import * as JA from './conj-ja.mjs';
const { form, conjugate, TENSES } = ES;
import { buildPx } from './px-lib.mjs';
import { buildExam } from './exam-es-lib.mjs';
import { buildPath } from './path-lib.mjs';
import { pack as koExam } from './exam-ko.mjs';

export const D = 'content/target/es/', LV = ['A1', 'A2', 'B1'];
// Cấp mở cho người học: A1–B1 luôn có; B2 (và các cấp sau) mở khi MỌI điểm ngữ pháp của cấp đó đã có câu điền từ (drills.json) – dữ liệu tl nào sẵn sàng thì cấp đó tự hiện (khung chung, không cờ riêng)
export const levelsOf = (inv, cloze) => [...LV, ...['B2', 'C1', 'C2'].filter(l => { const ps = inv.filter(p => p.level === l); return ps.length && ps.every(p => (cloze[p.id] || []).length); })];
export const GX_LANGS = ['en', 'vi', 'es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr'];
const VERBAL = new Set(['verb', 'mood', 'sereestar', 'modal', 'cond']);
const VERBS = {
  A1: 'ser estar tener hacer ir querer poder comer beber hablar vivir ver dar decir venir'.split(' '),
  A2: 'saber poner salir volver pedir dormir pensar conocer llamar empezar seguir sentir'.split(' '),
  B1: 'traer oír construir leer conducir elegir mantener conseguir proponer resolver'.split(' '),
};
const TN = { pres: 'presente', pret: 'pretérito', impf: 'imperfecto', fut: 'futuro', cond: 'condicional', subj: 'presente de subjuntivo', subjImpf: 'imperfecto de subjuntivo', subjFut: 'futuro de subjuntivo',
  imp: 'imperativo', ger: 'gerundio', part: 'participio', perf: 'pretérito perfecto', plup: 'pluscuamperfecto', futPerf: 'futuro perfecto', condPerf: 'condicional perfecto',
  subjPerf: 'pretérito perfecto de subjuntivo', subjPlup: 'pluscuamperfecto de subjuntivo', pretAnt: 'pretérito anterior', prog: 'presente progresivo', irA: 'ir a + infinitivo' };
const PRON = ['yo', 'tú', 'él', 'nosotros', 'ellos'], IMPP = [['tu', 'tú'], ['usted', 'usted'], ['nos', 'nosotros'], ['ustedes', 'ustedes']];
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// fr (french-course.md W2): 6 ngôi, je → j' trước nguyên âm/h câm; mệnh lệnh không đại từ (nhãn ngôi trong ngoặc như sách); tên thì bằng tiếng Pháp
const FR_TN = { pres: 'présent', impf: 'imparfait', ps: 'passé simple', fut: 'futur simple', cond: 'conditionnel présent', subj: 'subjonctif présent', subjImpf: 'subjonctif imparfait', imp: 'impératif', part: 'participe passé', ppres: 'participe présent',
  pc: 'passé composé', plup: 'plus-que-parfait', pa: 'passé antérieur', futAnt: 'futur antérieur', condPasse: 'conditionnel passé', subjPasse: 'subjonctif passé', futProche: 'futur proche', passeRecent: 'passé récent' };
const frPron = (i, ans) => (i === 0 && /^[aeiouyéèêâîôœh]/i.test(ans) && !/^ha[ïrs]/i.test(ans) ? "j'" : ['je ', 'tu ', 'il ', 'nous ', 'vous ', 'ils '][i]);
export const TLP = {
  es: { tl: 'es', path: true, D: 'content/target/es/', OUT: 'web/cpack/es/', G: 'ESX', C: ES, n: 5, px: true, VERBAL: new Set(['verb', 'mood', 'sereestar', 'modal', 'cond']), VERBS, TN, PRON: i => PRON[i] + ' ', IMPP, extra: true },
  fr: { tl: 'fr', path: true, split: ['C1', 'C2'], D: 'content/target/fr/', OUT: 'web/cpack/fr/', G: 'FRX', C: FR, n: 6, px: true, VERBAL: new Set(['verb', 'mood', 'etreavoir', 'modal', 'cond', 'passive']),
    VERBS: { A1: 'être avoir aller faire parler aimer habiter manger finir prendre venir vouloir pouvoir voir'.split(' '),
      A2: 'partir sortir dormir savoir mettre dire lire écrire boire choisir attendre appeler acheter commencer'.split(' '),
      B1: 'connaître recevoir devoir croire vivre suivre ouvrir conduire peindre envoyer préférer réussir'.split(' ') },
    TN: FR_TN, PRON: frPron, IMPP: [['tu', 'tu'], ['nous', 'nous'], ['vous', 'vous']], imp: true, exam: true },
  // pt (pt-BR): mới có đề luyện định dạng W5 (exam: true → gói x-*.js/x-ui-*.js khi nguồn Tatoeba đã dựng); chưa có bộ chia động từ → VERBAL rỗng (đáp án chia nằm trong drills.json); lộ trình ngày W4 (path: dy + web/packs/pt/wd*) như ja; px/cl nằm ở web/packs/tl/pt (px-pack, calls-pack)
  pt: { tl: 'pt', path: true, px: true, noCl: true, D: 'content/target/pt/', OUT: 'web/packs/tl/pt/drill/', G: 'PTX', C: {}, n: 6, VERBAL: new Set(), VERBS: {}, TN: {}, PRON: () => '', IMPP: [], exam: true },
  // ja (japanese-course.md W2b-2/W4b): câu điền từ tự soạn (không sinh bài chia: VERBAL rỗng – đáp án chia nằm trong drills.json), gói ra web/packs/tl/ja (dr/gx/dy, ngoài cpack như px/cl) + web/packs/ja; đề luyện định dạng JLPT W5 (gói x-N<k>.js, nguồn exam-ja.mjs)
  ja: { tl: 'ja', path: true, D: 'content/target/ja/', OUT: 'web/packs/tl/ja/drill/', G: 'JAX', C: { ...JA, TENSES: JA.FORMS }, n: 1, px: true, VERBAL: new Set(), VERBS: {}, TN: {}, PRON: () => '', IMPP: [], noCl: true, exam: true },
  // ko (korean-ui-shell.md A0): câu điền từ + nhãn lộ trình (dr/dy ở web/packs/tl/ko/drill), khung bài 3a–3c (shell); gói ngoài cpack. Còn chờ PR sau (cờ noGx/noWd tắt khi dữ liệu vào): gx-<ngôn ngữ> (A4–A9), wd/cd ở web/packs/ko (A1). Đề TOPIK x-* do exam-ko.mjs (kox); cuộc gọi cl.js do calls-pack.mjs; chưa có px.
  // zh/fi (chinese-course.md, finnish-course.md): chỉ câu điền từ + giải thích sâu gx 15 ngôn ngữ (dr/gx-<ngôn ngữ> ở web/packs/tl/<tl>/drill, ngoài cpack, tải lười); chưa có lộ trình ngày/phát âm/cuộc gọi/đề (PR sau)
  zh: { tl: 'zh', D: 'content/target/zh/', OUT: 'web/packs/tl/zh/drill/', G: 'ZHX', C: {}, n: 1, VERBAL: new Set(), VERBS: {}, TN: {}, PRON: () => '', IMPP: [], noCl: true },
  fi: { tl: 'fi', D: 'content/target/fi/', OUT: 'web/packs/tl/fi/drill/', G: 'FIX', C: {}, n: 1, VERBAL: new Set(), VERBS: {}, TN: {}, PRON: () => '', IMPP: [], noCl: true },
  ko: { tl: 'ko', path: true, shell: true, D: 'content/target/ko/', OUT: 'web/packs/tl/ko/drill/', G: 'KOX', C: {}, n: 1, VERBAL: new Set(), VERBS: {}, TN: {}, PRON: () => '', IMPP: [], noCl: true, noGx: true, noWd: true, kox: true },
};

function conjItems(pts, T = TLP.es, lvs = LV) {
  const out = Object.fromEntries(lvs.map(l => [l, []])), { form, conjugate, TENSES } = T.C;
  for (const p of pts) {
    if (!lvs.includes(p.level) || !T.VERBAL.has(p.area) || p.id.endsWith('-recognition')) continue; // điểm "chỉ nhận biết" không bắt gõ dạng chia
    const ts = (p.tenses || []).filter(t => TENSES.includes(t) && t !== 'impNeg').slice(0, 2); if (!ts.length) continue;
    const vs = T.VERBS[p.level] || T.VERBS.B1, h = hash(p.id); // B2: dùng bộ động từ B1 (khung chung, đủ dạng chia)
    for (let k = 0; k < 3; k++) {
      const t = ts[k % ts.length];
      let v = vs[(h + k * 4) % vs.length], pron, ans;
      for (let j = 0; j < vs.length && /^-?$/.test(t === 'imp' ? conjugate(v).imp[T.IMPP[(h + k) % T.IMPP.length][0]] : [].concat(form(v, t))[0] || ''); j++) v = vs[(h + k * 4 + j + 1) % vs.length]; // fr: bỏ động từ không có ô (pouvoir/devoir không có mệnh lệnh)
      if (t === 'imp') { const [key, lab] = T.IMPP[(h + k) % T.IMPP.length]; ans = conjugate(v).imp[key]; pron = T.imp ? '' : lab + ' '; if (T.imp) { out[p.level].push(['c', p.id, `___ (${v}, ${lab})`, ans, T.TN[t]]); continue; } }
      else if (t === 'ger' || t === 'part' || t === 'ppres') { pron = ''; ans = form(v, t); }
      else { const i = (h + k * 2) % T.n; ans = form(v, t)[i]; pron = T.PRON(i, ans); }
      out[p.level].push(['c', p.id, `${pron}___ (${v})`, ans, T.TN[t]]);
    }
  }
  return out;
}

export function build(tl = 'es') {
  const T = TLP[tl], D = T.D, X = T.G, inv = readJSON(D + 'grammar-inventory.json').points, cloze = readJSON(D + 'drills.json').cloze, files = {};
  const lvs = levelsOf(inv, cloze), pts = inv.filter(p => lvs.includes(p.level)), c = conjItems(inv, T, lvs), dr = Object.fromEntries(lvs.map(l => [l, []]));
  for (const p of pts) for (const it of cloze[p.id] || []) dr[p.level].push(['g', p.id, it.s, it.a, it.o, it.en]);
  for (const l of lvs) dr[l].push(...c[l]);
  // split = cấp phát hành ngoài cpack (trần web/cpack): câu → web/packs/<tl>/dr2.js, giải thích → gx2-<ngôn ngữ>.js (bundles.js nạp sau gói gốc; LK_GX2 cho espr/day-ui)
  const far = lvs.filter(l => (T.split || []).includes(l)), pick = ls => Object.fromEntries(ls.map(l => [l, dr[l]]));
  files['dr.js'] = `self.${X}=self.${X}||{};${X}.dr=${JSON.stringify(pick(lvs.filter(l => !far.includes(l))))};\n`;
  if (far.length) files['@packs/dr2.js'] = `self.${X}=self.${X}||{};Object.assign(${X}.dr=${X}.dr||{},${JSON.stringify(pick(far))});\n`;
  for (const l of T.noGx ? [] : GX_LANGS) {
    const src = readJSON(`${D}gx/${l}.json`);
    for (const [name, key, inFar] of [[`gx-${l}.js`, 'gx', false], ...(far.length ? [[`@packs/gx2-${l}.js`, 'gx2', true]] : [])]) {
      const o = {};
      for (const p of pts) if (far.includes(p.level) === inFar && src[p.id]) o[p.id] = [src[p.id].t, src[p.id].x];
      files[name] = `self.${X}=self.${X}||{};(${X}.${key}=${X}.${key}||{})[${JSON.stringify(l)}]=${JSON.stringify(o)};\n`;
    }
  }
  const px = T.px ? buildPx(tl) : null; // W3: gói phát âm của tl (px.js + px-<ngôn ngữ>.js), chủ đề dùng cho bước phát âm của lộ trình
  if (px && !T.noCl) Object.assign(files, px.files); // ja: px đã có ở web/packs/tl/ja (px-pack), không ghi trùng
  if (T.extra || T.exam) Object.assign(files, buildExam(tl).files); // W5: es DELE/SIELE · fr DELF/DALF (fr chỉ có gói khi nguồn Tatoeba đã dựng)
  if (T.path) Object.assign(files, buildPath(pts, px ? px.topics : [], T).files); // W4: lộ trình ngày (wd/dy/cl + bản dịch 15 ngôn ngữ) – cùng buildPath cho mọi tl
  if (T.noWd) for (const f of Object.keys(files)) if (f.startsWith('@packs/')) delete files[f]; // wd/cd (web/packs/<tl>) vào ở PR sau
  if (T.kox) Object.assign(files, koExam()); // đề TOPIK: cùng thư mục OUT, không mồ côi
  return { files, dr, pts, cloze, lvs };
}

// Câu đọc to của một câu hỏi (đáp án điền sẵn; bài chia động từ: bỏ phần "(động từ)") – js/espr.js dùng đúng phép biến đổi này
export const sayText = it => it[2].replace('___', it[3]).replace(/\s*\([^)]*\)/, '');

// ---------- Cổng chất lượng câu điền từ (docs/research/target-quality-0612.md Q2/Q6): ratchet theo ngôn ngữ, chỉ được giảm ----------
// a: câu có phương án lệch số từ so với đáp án · b: tỉ lệ % vị trí đáp án chiếm nhiều nhất (ngưỡng 30; màn luyện xáo phương án mỗi lượt – web/js/espr.js – nên chỉ là chỉ số dữ liệu)
// c: `en` là lời giải thích (means / is used / dấu ngoặc kép) thay cho bản dịch – lời giải thích để ở trường `why` · d: câu đã điền < 5 từ (es/fr/pt từ A2) · e: câu trùng
export const QUALITY_KEYS = ['a', 'b', 'c', 'd', 'e'], QUALITY_MAX_POS = 30;
const wc = s => String(s).trim().split(/\s+/).filter(Boolean).length, EXPLAIN = /\bmeans\b|\bis used\b|"/;
export const qualityOf = tl => qualityItems(tl, readJSON(`content/target/${tl}/drills.json`).cloze, new Map(readJSON(`content/target/${tl}/grammar-inventory.json`).points.map(p => [p.id, p.level])));
export function qualityItems(tl, cloze, lv) {
  const q = { a: 0, b: 0, c: 0, d: 0, e: 0 }, pos = {}, seen = new Set(); let n = 0;
  for (const [id, items] of Object.entries(cloze)) for (const it of items) {
    n++; const full = it.s.replace('___', it.a);
    if (it.o.some(o => wc(o) !== wc(it.a))) q.a++;
    const k = it.o.indexOf(it.a); pos[k] = (pos[k] || 0) + 1;
    if (EXPLAIN.test(it.en || '')) q.c++;
    if (['es', 'fr', 'pt'].includes(tl) && lv.get(id) !== 'A1' && wc(full) < 5) q.d++;
    if (seen.has(full)) q.e++; else seen.add(full);
  }
  q.b = n ? Math.round(1000 * Math.max(...Object.values(pos)) / n) / 10 : 0;
  return { n, ...q };
}
