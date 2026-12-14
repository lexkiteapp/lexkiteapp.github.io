// 읽기 – đọc hiểu đoạn văn theo định dạng TOPIK II (docs/specs/korean-reading.md): đoạn văn THẬT giấy phép mở (Wikipedia tiếng Hàn CC BY-SA, Wikisource tiếng Hàn: tác phẩm công cộng
// hoặc CC BY-SA), KHÔNG do AI viết; AI chỉ soạn câu hỏi/lựa chọn/evidence/why. Nguồn: content/exams/ko/reading/TOPIK2-<lô>.json + src/<pid>.txt (văn bản nguồn đã lưu, chỉ được cắt/chia đoạn).
// Luật 1–8 chung ở reading-lib.mjs (cùng engine với exam-ja-reading.mjs); tệp này chỉ là cấu hình ko: kho từ topik, lint TL_RULES.ko, câu bộ đề exam-ko (chống lộ chéo), ghi công.
// Kiểm: node scripts/target/exam-ko-reading.mjs --check [--all-langs]; ghi gói (qua pack() của exam-ko.mjs → web/packs/tl/ko/drill/x-TOPIK2-dk.js + khoá dkwhy trong x-ui-<ngôn ngữ>.js + cờ dk trong x-TOPIK2.js) + CREDITS.md: --write
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TL_RULES, coreFiles, seedPath, readJSON } from './lib.mjs';
import { reading, L15, nk } from './reading-lib.mjs';

export { L15 };
export const OUT = 'web/packs/tl/ko/drill/';
const WIKI = ['CC BY-SA 4.0', 'CC BY-SA 3.0'];
const SENT = /(?<=[.!?])\s+/;

const R = reading({
  tl: 'ko', exam: 'TOPIK II', D: 'content/exams/ko/reading/', OUT, cmd: 'node scripts/target/exam-ko-reading.mjs', G: 'KOX',
  file: /^(TOPIK2)-(\d+)$/, dkRe: /^x-TOPIK\d-dk\.js$/,
  // dải độ dài luyện tập tự đặt (âm tiết, bỏ khoảng trắng) – KHÔNG phải số chính thức
  LEN: { short: { TOPIK2: [120, 300] }, medium: { TOPIK2: [300, 600] }, long: { TOPIK2: [550, 1000] } },
  NQ: { short: [1, 1], medium: [2, 3], long: [3, 4] },
  KIND: { wikipedia: [/^https:\/\/ko\.wikipedia\.org\//, WIKI, true], wikisource: [/^https:\/\/ko\.wikisource\.org\//, ['public-domain', ...WIKI], true] },
  lint: TL_RULES.ko.lint || [], BAN: null, sent: SENT, notes: null,
  // kho từ content/target/ko (seed + core reviewed, trường topik 1–6): từ → cấp dễ nhất; đoạn TOPIK II luyện ở mức 3–4 → từ cấp 5–6 là vượt cấp
  vocab: () => {
    const m = new Map();
    for (const f of [seedPath('ko'), ...coreFiles('ko')]) { const j = readJSON(f); if (!f.endsWith('seed.json') && j.status !== 'reviewed') continue; for (const w of (Array.isArray(j.words) ? j.words : Object.values(j.words))) if (w.word && w.topik) m.set(w.word, Math.min(m.get(w.word) || 9, w.topik)); }
    return m;
  },
  over: v => v > 4, seg: 'eojeol',
  // câu đọc của bộ đề TOPIK tự soạn (exam-ko): đoạn không được chứa nguyên câu của bộ đề (lộ đáp án chéo)
  leak: () => fs.readdirSync('content/exams/ko/sets/').filter(f => f.endsWith('.json')).flatMap(f => readJSON('content/exams/ko/sets/' + f).items.filter(i => i.section === 'read')
    .flatMap(i => [i.passage || '', i.q].join('\n').split('\n').flatMap(l => l.split(SENT))).map(nk).filter(s => s.length >= 10)),
  leakMsg: 'đoạn chứa câu của bộ đề TOPIK tự soạn (exam-ko)',
  cred: {
    title: 'Ghi công đoạn văn 읽기 (luyện theo định dạng TOPIK II)',
    intro: 'Đoạn văn trích nguyên văn (chỉ rút gọn/chia đoạn) từ Wikipedia tiếng Hàn (CC BY-SA; giấy phép giữ cho phần trích) và Wikisource tiếng Hàn (tác phẩm công cộng hoặc CC BY-SA). Câu hỏi, lựa chọn và lời giải do LexKite soạn.',
    line: s => s.license === 'public-domain' ? `${s.author} (mất ${s.died}), Wikisource tiếng Hàn, công cộng` : `${s.kind === 'wikipedia' ? 'Wikipedia' : 'Wikisource'} tiếng Hàn, ${s.license}, sửa đổi: rút gọn`,
    // ghi công hiện dưới đoạn (tiếng Hàn như nội dung đoạn, không phải nhãn giao diện)
    shown: s => s.license === 'public-domain' ? `출처: ${s.author}, 「${s.work}」 (위키문헌, 퍼블릭 도메인)` : `출처: ${s.kind === 'wikipedia' ? '위키백과' : '위키문헌'} 한국어판 「${s.work}」 (${s.license}, 일부 생략)`,
  },
  // gói ghi qua pack() của exam-ko.mjs (gộp x-TOPIK2.js + x-ui-*); nạp động: exam-ko nhập file này → vòng nhập
  write: api => import('./exam-ko.mjs').then(({ pack }) => {
    const orphans = api.orphans(); fs.mkdirSync(OUT, { recursive: true }); for (const [f, s] of Object.entries(pack())) fs.writeFileSync(OUT + f, s);
    for (const f of orphans) fs.rmSync(OUT + f);
  }),
});

export const { D, CRED, LEN, NQ, names, load, srcOf, units, overRate, check, stats, reviewedCount, credits, pack, stale } = R;

const main = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (main) R.cli(process.argv);
