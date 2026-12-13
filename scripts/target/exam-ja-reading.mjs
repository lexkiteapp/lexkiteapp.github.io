// 読解 – đọc hiểu theo định dạng JLPT N5→N1 (docs/specs/japanese-reading.md): đoạn văn THẬT giấy phép mở (Aozora Bunko công cộng, Wikipedia/Wikisource ja CC BY-SA), KHÔNG do AI viết;
// AI chỉ soạn câu hỏi/lựa chọn/evidence/why. Nguồn: content/exams/ja/reading/<cấp>-<lô>.json + src/<pid>.txt (văn bản nguồn đã lưu, đoạn trích chỉ được cắt/chia đoạn).
// Luật 1–8 chung ở reading-lib.mjs (dùng chung với exam-ko-reading.mjs); tệp này chỉ là cấu hình ja: cấp chữ Hán, kho từ jlpt, lint/BAN của exam-ja, câu Tatoeba, ghi công.
// Kiểm: node scripts/target/exam-ja-reading.mjs --check [--all-langs]; ghi gói (qua buildExam('ja') → web/packs/tl/ja/drill/x-<cấp>-dk.js + khoá dkwhy trong x-ui-<ngôn ngữ>.js) + CREDITS.md: --write
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TL_RULES } from './lib.mjs';
import { BAN, deck, LV, D as JD } from './exam-ja.mjs';
import { unwrap, OUT as KJ } from './ja-kanji.mjs';
import { reading, L15, nk } from './reading-lib.mjs';

export { L15 };
const NUM = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
const KANJI = /[一-鿿]/g;
let KT = null;
// chú thích (notes) phải là MỘT từ trọn: (1) hai đầu rơi đúng ranh giới từ của Intl.Segmenter (nơi cắt chỉ có chữ Hán hai bên thì cho qua: 日没|後); (2) không kết thúc bằng trợ từ が/を/は/も/や/の sau chữ Hán ("堅吉の", "闇の") và không có trợ từ + kana nối tiếp ("距離がお", "船のほ", "骨牌をし" là lỗi bộ tách)
const SEG = new Intl.Segmenter('ja', { granularity: 'word' }), KANA = /[ぁ-ゖァ-ヺー]/;
const OKEND = new Set(['又は']);
export const noteWhole = (text, w) => {
  if (/[一-鿿][がをはも][ぁ-ゖ]|[一-鿿]の[ぁ-ゖ]/.test(w) || (/[一-鿿][がをはもやの]$/.test(w) && !OKEND.has(w))) return false; // 椎の実・縁の下・又は: từ ghép/liên từ hợp lệ
  const B = new Set([0]); for (const g of SEG.segment(text)) B.add(g.index + g.segment.length);
  const okAt = i => B.has(i) || !(KANA.test(text[i - 1] || '') || KANA.test(text[i] || ''));
  for (let p = text.indexOf(w); p >= 0; p = text.indexOf(w, p + 1)) if (okAt(p) && okAt(p + w.length)) return true;
  return false;
};
// bảng chữ Hán theo cấp (ja-kanji.mjs, KANJIDIC2 JLPT): chữ → số cấp (5 = N5 … 1 = N1); chữ ngoài bảng = vượt mọi cấp
export const kanjiLv = () => KT || (KT = new Map(LV.flatMap(l => Object.keys(unwrap(fs.readFileSync(`${KJ}kanji-${l}.js`, 'utf8')).kanji).map(c => [c, NUM[l]]))));
export const OUT = 'web/packs/tl/ja/drill/';

const R = reading({
  tl: 'ja', exam: 'JLPT', D: 'content/exams/ja/reading/', OUT, cmd: 'node scripts/target/exam-ja-reading.mjs', G: 'JAX',
  file: /^(N[1-5])-(\d+)$/, dkRe: /^x-N\d-dk\.js$/,
  // dải độ dài luyện tập tự đặt (ký tự, bỏ khoảng trắng) – KHÔNG phải số chính thức; compare = mỗi phần A/B
  LEN: {
    short: { N5: [60, 150], N4: [80, 200], N3: [150, 250], N2: [180, 300], N1: [200, 350] },
    medium: { N3: [300, 450], N2: [400, 600], N1: [450, 700] },
    long: { N3: [550, 800], N2: [800, 1100], N1: [900, 1400] },
    info: { N4: [250, 900], N3: [250, 900], N2: [250, 900], N1: [250, 900] },
    compare: { N2: [200, 400], N1: [200, 400] },
  },
  NQ: { short: [1, 1], medium: [2, 3], long: [3, 4], info: [2, 2], compare: [2, 2] },
  KIND: { aozora: [/^https:\/\/(www\.)?aozora\.gr\.jp\//, ['public-domain'], false], wikipedia: [/^https:\/\/ja\.wikipedia\.org\//, ['CC BY-SA 4.0', 'CC BY-SA 3.0'], true], wikisource: [/^https:\/\/ja\.wikisource\.org\//, ['CC BY-SA 4.0', 'CC BY-SA 3.0'], true] },
  lint: TL_RULES.ja.lint || [], BAN, sent: /(?<=[。！？])/, notes: /^[ぁ-ゖァ-ヺー]+$/,
  // kho từ content/target/ja (reviewed, trường jlpt): từ → cấp dễ nhất; vượt cấp = số JLPT nhỏ hơn cấp lô
  vocab: () => { const m = new Map(); for (const w of deck()) if (w.word && w.jlpt) m.set(w.word, Math.max(m.get(w.word) || 0, w.jlpt)); return m; },
  over: (v, lv) => v < NUM[lv], seg: 'chars',
  level: (text, notes, lv, bad) => { // mọi chữ Hán có cấp ≤ lv hoặc thuộc một mục notes
    const km = kanjiLv(), hard = [...new Set(text.match(KANJI) || [])].filter(c => (km.get(c) || 0) < NUM[lv] && !notes.some(x => x && String(x.w).includes(c)));
    if (hard.length) bad(`chữ Hán vượt ${lv} không có trong notes: ${hard.join('')}`);
    for (const x of notes) if (x && x.w && !noteWhole(text, x.w)) bad(`chú thích cắt giữa từ hoặc kèm trợ từ: ${x.w}`);
  },
  leak: () => LV.flatMap(l => { const f = `${JD}src/tatoeba-${l}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).items.map(i => nk(i.k === 'c' ? i.s.replace('___', i.a) : i.s)) : []; }),
  leakMsg: 'đoạn chứa câu nguồn Tatoeba của exam-ja',
  cred: {
    title: 'Ghi công đoạn văn 読解 (luyện theo định dạng JLPT)',
    intro: 'Đoạn văn trích nguyên văn (chỉ rút gọn/chia đoạn) từ Aozora Bunko (tác phẩm công cộng) và Wikipedia/Wikisource tiếng Nhật (CC BY-SA; giấy phép giữ cho phần trích). Câu hỏi, lựa chọn và lời giải do LexKite soạn.',
    line: s => s.kind === 'aozora' ? `${s.author} (mất ${s.died}), Aozora Bunko, công cộng` : `${s.kind === 'wikipedia' ? 'Wikipedia' : 'Wikisource'} tiếng Nhật, ${s.license}, sửa đổi: rút gọn`,
    // ghi công hiện dưới đoạn (tiếng Nhật như nội dung đoạn, không phải nhãn giao diện): tác phẩm, tác giả/nguồn, giấy phép, đã rút gọn
    shown: (s, text = '') => s.kind === 'aozora' ? `出典：${s.author}『${s.work}』（青空文庫・パブリックドメイン）${/[。！？」』）]$/.test(text.trim()) ? '' : '（文の途中までの抜粋）'}` : `出典：${s.kind === 'wikipedia' ? 'ウィキペディア' : 'ウィキソース'}日本語版「${s.work}」（${s.license}・一部省略）`,
  },
  // gói ghi qua buildExam('ja') (hook EXT.ja.extra); nạp động: exam-es-lib nhập file này → vòng nhập
  write: api => import('./exam-es-lib.mjs').then(({ buildExam }) => {
    const orphans = api.orphans(); fs.mkdirSync(OUT, { recursive: true }); for (const [f, s] of Object.entries(buildExam('ja').files)) fs.writeFileSync(OUT + f, s);
    for (const f of orphans) fs.rmSync(OUT + f);
  }),
});

export const { D, CRED, LEN, NQ, names, load, srcOf, units, overRate, check, stats, reviewedCount, credits, pack, stale } = R;

const main = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (main) R.cli(process.argv);
