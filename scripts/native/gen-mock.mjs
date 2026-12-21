/* Native P10 – chấm thi thử IELTS (#/mock): vectors sinh từ CODE THẬT web/js/mock.js (grammarRange / scoreTask2 / scoreSpeaking / round5 / clock) + web/js/qengine.js
 * (QE.bandOf, QE.overall) trong môi trường trang của gen-skills (mk), TZ=UTC. Lexis.analyze được THAY bằng kết quả cho sẵn trong từng ca (in.lexis) nên vector
 * không trôi theo kho từ; bản port gọi Lexis của mình (đã khớp vectors/write.json) rồi áp ĐÚNG công thức ở đây. SwiftUI/Compose đọc native/shared/gen/vectors/mock.json.
 * Điểm viết/nói là ƯỚC TÍNH tham khảo (như web); phát âm không chấm tự động. Chữ nhận xét = khóa tiếng Việt đã thế biến → L10n sinh.
 * Chạy: node scripts/native/gen-mock.mjs (ghi) · --check (so byte; scripts/test/native-mock.mjs gọi). docs/plans/NATIVE-PARITY.md lát P10-V2. */
process.env.TZ = 'UTC';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { mk } from './gen-skills.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/mock.json';
const plain = x => JSON.parse(JSON.stringify(x));
/** Phần THUẦN của mock.js: từ đầu IIFE tới hết scoreSpeaking() (phần sau là màn hình + đồng hồ DOM). */
function mockCore() {
  const s = fs.readFileSync(path.join(ROOT, 'web/js/mock.js'), 'utf8'), at = s.indexOf('\n  function scoreSpeaking('); if (at < 0) throw new Error('gen-mock: không thấy scoreSpeaking() trong web/js/mock.js');
  let i = s.indexOf(') {', at) + 2, d = 0; for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}' && --d === 0) break; }
  return s.slice(0, i + 1) + '\n  window.__M = { round5, clock, grammarRange, scoreTask2, scoreSpeaking };\n})();';
}
// Câu mẫu tự chứa (tự viết) để ghép bài có độ dài / cấu trúc mong muốn
const SIMPLE = ['Many people live in big cities.', 'Cars make the air dirty.', 'Buses are cheap.', 'I like my town.', 'The streets are busy every day.', 'People need good jobs.'];
const COMPLEX = ['Although private cars offer convenience, they are responsible for much of the congestion which affects modern cities.', 'If governments invested more heavily in railways, commuters who currently drive would have a realistic alternative.',
  'Public transport is often criticised because services are unreliable, whereas roads are maintained whether or not they are used efficiently.', 'While some residents argue that new roads reduce delays, the extra capacity is usually filled within a few years since it encourages more driving.',
  'Not only does cycling improve public health, but it also frees space that was taken by parked vehicles.', 'Unless fares are kept affordable, low-income families, whose budgets are already stretched, will be excluded from these benefits.'];
const OPINION = 'In my opinion, investment in public transport should be given priority.', EXAMPLE = 'For example, cities such as Vienna have been transformed by cheap annual passes.', CONCL = 'In conclusion, I strongly believe that spending on buses and trains benefits everyone.', PASSIVE = 'New lines were opened last year and more are being planned.';
const rep = (a, n) => Array.from({ length: n }, (_, i) => a[i % a.length]).join(' ');
const LX = (words, band, link = [], overused = []) => ({ words, band, link, overused });
export async function mockVectors() {
  const P = await mk({ hash: '#/home', files: ['web/js/lexis.js', 'web/js/qengine.js'] }), sb = P.sb;
  let lex = LX(0, 5); sb.Lexis = { analyze: () => ({ words: lex.words, band: lex.band, link: new Set(lex.link), overused: lex.overused }) };
  vm.runInContext(mockCore(), sb, { filename: 'web/js/mock.js' });
  const M = sb.__M, QE = sb.QE;
  const K = { complex: 'which|who|whom|whose|although|though|whereas|while|unless|because|since|if|when|whether|so that|in order to|not only', passive: '\\b(is|are|was|were|be|been|being)\\s+\\w+(ed|en)\\b', fillers: '\\b(um+|uh+|er+|erm|ah+|you know|i mean|like)\\b', historyMax: 30 };
  { const S = fs.readFileSync(path.join(ROOT, 'web/js/mock.js'), 'utf8'); for (const lit of [`/\\b(${K.complex})\\b/gi`, `/${K.passive}/gi`, `/${K.fillers}/gi`, 'hist.slice(0, 30)']) if (!S.includes(lit)) throw new Error('gen-mock: web/js/mock.js đã đổi ' + lit + ' – cập nhật consts'); }
  const round5 = [0, 0.24, 0.25, 0.26, 0.74, 0.75, 4.9, 5.2, 5.25, 5.74, 5.75, 6.1666, 6.3333, 6.5, 8.75, 9].map(x => ({ x, out: M.round5(x) }));
  const clock = [-5, 0, 1, 59, 60, 61, 599.9, 600, 3599, 3600, 5400].map(s => ({ s, out: M.clock(s) }));
  // 1) độ đa dạng ngữ pháp: 5 + mệnh đề phức/câu (>0,3 >0,6 >0,9) + độ lệch độ dài câu > 5 + câu TB 14…30 từ + có bị động; trần 8,5
  const gTexts = { empty: '', 'no punctuation': 'cars are bad and buses are good', 'simple short': rep(SIMPLE, 6), 'simple + passive': rep(SIMPLE, 4) + ' ' + PASSIVE, 'one complex in five': rep(SIMPLE, 4) + ' ' + COMPLEX[0], complex: rep(COMPLEX, 6), 'complex + passive': rep(COMPLEX, 6) + ' ' + PASSIVE,
    'mixed lengths': SIMPLE[0] + ' ' + COMPLEX[1] + ' ' + SIMPLE[2] + ' ' + COMPLEX[3] + ' ' + SIMPLE[3], 'one very long sentence': rep(COMPLEX, 3).replace(/\./g, ',') + ' and so on.', 'questions and exclamations': 'Why do people drive? Because it is easy! When buses improve, will they change? Perhaps.', 'curly apostrophes': 'It’s true that we don’t walk. Although we’d like to, we can’t since roads aren’t safe.' };
  const grammar = Object.entries(gTexts).map(([name, text]) => ({ name, text, out: plain(M.grammarRange(text)) }));
  // 2) Writing Task 2 (ước tính): TR + CC + LR (Lexis) + GRA, chia 4, làm tròn 0,5; < 150 từ trần 5, < 250 từ trần 6; sàn 3
  const para4 = [OPINION + ' ' + rep(COMPLEX, 2), EXAMPLE + ' ' + rep(COMPLEX, 3), rep(COMPLEX, 3) + ' ' + PASSIVE, CONCL].join('\n\n');
  const T2 = [['empty', '', LX(0, 4)], ['41 words, 3 paragraphs', OPINION + ' ' + COMPLEX[0] + '\n\n' + EXAMPLE + '\n\n' + CONCL, LX(41, 5, ['however'])], ['149 words', para4, LX(149, 7, ['however', 'moreover', 'for example', 'in conclusion'])], ['150 words', para4, LX(150, 7, ['however', 'moreover', 'for example', 'in conclusion'])],
    ['249 words', para4, LX(249, 7.5, ['however', 'moreover', 'for example', 'in conclusion', 'although'])], ['250 words', para4, LX(250, 7.5, ['however', 'moreover', 'for example', 'in conclusion', 'although'])], ['250 words, top lexis, 8 linkers', para4, LX(300, 8.5, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])],
    ['250 words, one block', para4.replace(/\n\n/g, ' '), LX(260, 6.5, ['however', 'moreover'])], ['250 words, simple sentences, no markers', rep(SIMPLE, 50).replace(/(([^.]+\.\s?){25})/g, '$1\n\n'), LX(280, 5, [])], ['overused words', para4, LX(270, 6, ['however', 'moreover', 'for example', 'in conclusion'], [['transport', 9], ['cars', 7], ['people', 6], ['cities', 5], ['roads', 4]])],
    ['three paragraphs', para4.split('\n\n').slice(0, 3).join('\n\n'), LX(255, 6.5, ['however', 'moreover', 'therefore', 'thus'])], ['five paragraphs, weak lexis', para4 + '\n\n' + SIMPLE[0], LX(265, 4, ['however', 'moreover', 'therefore', 'thus'])], ['blank lines with spaces', OPINION + '\n   \n' + EXAMPLE + '\n\t\n' + rep(COMPLEX, 2) + '\n\n\n\n' + CONCL, LX(250, 6, ['x', 'y', 'z', 'w'])],
    ['very weak, long', rep(SIMPLE, 60), LX(300, 3, [])], ['lowest lexis, short', SIMPLE[0], LX(6, 2, [])]];
  const task2 = T2.map(([name, text, lx]) => { lex = lx; return { name, text, lexis: lx, out: plain(M.scoreTask2(text, {})) }; });
  // 3) Speaking (ước tính): FC theo từ/phút (110–175 → 7, ≥ 90 → 6, ≥ 70 → 5, còn lại 4,5; −0,5 nếu từ đệm > 5 %; +0,5 nếu Part 2 ≥ 90 s) + LR + GRA, chia 3; < 150 từ trần 5; < 15 từ → 0
  const A = (part, secs, text) => ({ part, secs, text, q: `Question ${part}` }), talk = n => rep(COMPLEX, 40).split(' ').slice(0, n).join(' ') + '.';
  const SP = [['silence', [A(1, 20, ''), A(2, 60, ''), A(3, 30, '')], LX(0, 4)], ['14 words', [A(1, 20, 'I live in a small town near the sea and I like it very')], LX(14, 5)], ['15 words', [A(1, 20, 'I live in a small town near the sea and I like it very much')], LX(15, 5)],
    ['60 wpm', [A(1, 60, talk(30)), A(2, 120, talk(120)), A(3, 60, talk(90))], LX(240, 6)], ['70 wpm', [A(1, 60, talk(70)), A(2, 60, talk(70)), A(3, 60, talk(70))], LX(210, 6)], ['90 wpm', [A(1, 60, talk(90)), A(2, 80, talk(120)), A(3, 60, talk(90))], LX(300, 6.5)],
    ['110 wpm, part 2 at 90 s', [A(1, 60, talk(110)), A(2, 90, talk(165)), A(3, 60, talk(110))], LX(385, 7)], ['110 wpm, part 2 at 89 s', [A(1, 60, talk(110)), A(2, 89, talk(163)), A(3, 61, talk(112))], LX(385, 7)], ['175 wpm', [A(1, 60, talk(175)), A(2, 120, talk(350)), A(3, 60, talk(175))], LX(700, 7.5)],
    ['176+ wpm (too fast)', [A(1, 60, talk(200)), A(2, 120, talk(400)), A(3, 60, talk(200))], LX(800, 7.5)], ['fillers > 5 %', [A(1, 60, 'Um, you know, I mean, like, uh, ' + talk(100)), A(2, 120, 'Erm, ah, like, you know, ' + talk(200) + ' um uh er like'), A(3, 60, talk(100))], LX(430, 6.5)],
    ['4 fillers, under 5 %', [A(1, 60, 'Um, ' + talk(110) + ' uh'), A(2, 120, talk(220) + ' you know'), A(3, 60, 'Like I said, ' + talk(110))], LX(450, 7)], ['under 150 words caps at 5', [A(1, 30, talk(60)), A(2, 30, talk(60)), A(3, 10, talk(20))], LX(140, 8.5)],
    ['5 seconds total (no wpm)', [A(1, 5, talk(40))], LX(40, 6)], ['top everything', [A(1, 60, talk(150)), A(2, 120, talk(300) + ' ' + PASSIVE), A(3, 90, talk(225))], LX(680, 8.5)], ['part 2 only, long', [A(2, 150, talk(330))], LX(330, 7)]];
  const speaking = SP.map(([name, answers, lx]) => { lex = lx; return { name, answers, lexis: lx, out: plain(M.scoreSpeaking(answers)) }; });
  // 4) ghép điểm: Viết = round5((Task 1 + 2·Task 2) / 3); Overall = QE.overall(4 kỹ năng) chỉ khi đủ 4 band khác 0, thiếu → null; lịch sử `mocks` giữ 30 lần gần nhất, mới nhất đứng đầu
  const writing = [[6, 6], [5, 7], [7, 5], [6.5, 6], [6, 6.5], [3, 8.5], [8.5, 3], [5.5, 6.5], [0, 6], [9, 9]].map(([t1, t2]) => ({ t1, t2, out: M.round5((t1 + 2 * t2) / 3) }));
  const fin = b => { const got = ['listening', 'reading', 'writing', 'speaking'].filter(k => b[k]); return got.length === 4 ? QE.overall(got.map(k => b[k])) : null; };
  const overall = [{ listening: 7, reading: 6.5, writing: 6, speaking: 6.5 }, { listening: 6.5, reading: 6.5, writing: 6, speaking: 6 }, { listening: 8, reading: 7.5, writing: 6.5, speaking: 7 }, { listening: 5, reading: 5, writing: 5.5, speaking: 5.5 }, { listening: 9, reading: 9, writing: 8.5, speaking: 8.5 },
    { listening: 4, reading: 4.5, writing: 5, speaking: 4 }, { listening: 7, reading: 6.5, writing: 6 }, { listening: 7, reading: 6.5, writing: 6, speaking: 0 }, { listening: 7 }, {}].map(bands => ({ bands, out: fin(bands) }));
  const band = Object.fromEntries(['listening', 'reading', 'reading-gt'].map(sk => [sk, Array.from({ length: 41 }, (_, r) => QE.bandOf(r, sk))]));
  return JSON.stringify({ _doc: 'GENERATED by scripts/native/gen-mock.mjs from web/js/mock.js (pure half up to scoreSpeaking(); REAL code in the page env of gen-skills) + web/js/qengine.js (QE.bandOf / QE.overall). Lexis.analyze is REPLACED by the given `lexis` of each case ({words, band, link: distinct linking words, overused: [[word, count]]}) so these vectors do not move with the word library – the port feeds its own Lexis result (vectors/write.json) into the same formulas. round5(x) = round(x·2)/2 (JS Math.round: halves go up). clock(s) = MM:SS of max(0, s), minutes not capped. grammar: grammarRange(text) → {g, avg words per sentence, sd, cx = complex markers per sentence}; sentences = /[^.!?]+[.!?]+/g (whole text when none); words = /[A-Za-z\']+/g; markers and passive regex: consts. task2: scoreTask2(text) → {band, words (= lexis.words), crit (4 criteria, each ≤ 8.5, rounded to 0.5; Lexical Resource = lexis.band as is), notes (Vietnamese L10n keys, variables filled)}; paragraphs = blocks split by a blank line (/\\n\\s*\\n/); band capped at 5 under 150 words, 6 under 250, floor 3. speaking: scoreSpeaking(answers[{part, secs, text}]) → {band, words (regex count over the joined text, NOT lexis.words), wpm (0 when total ≤ 5 s), crit, notes}; under 15 words → band 0, crit {}; Pronunciation is never auto-scored ("—"). writing: round5((task1 + 2·task2) / 3). overall: QE.overall of the four skill bands only when all four are non-zero, else null (mean rounded to the nearest half band: fraction ≥ .75 up to the next whole, ≥ .25 → .5); history: prepend {at, bands, overall, lt, rt} to store `mocks`, keep 30. band = QE.bandOf(raw 0…40) tables (same as vectors/skills.json qe.band; repeated so the exam player needs one file).',
    consts: K,
    round5, clock, grammar, task2, speaking, writing, overall, band }, null, 1) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const s = await mockVectors(), p = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s; console.log(ok ? '✓ mock.json mới' : '✗ mock.json cũ – chạy node scripts/native/gen-mock.mjs'); process.exit(ok ? 0 : 1); }
  fs.writeFileSync(p, s); console.log('ghi', OUT, s.length, 'B');
}
