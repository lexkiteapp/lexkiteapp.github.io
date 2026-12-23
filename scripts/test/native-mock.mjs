// Native P10: vectors chấm thi thử IELTS (native/shared/gen/vectors/mock.json) = đúng code web/js/mock.js + qengine.js + bất biến sản phẩm:
// band luôn là bội 0,5 trong 0…9, bài quá ngắn bị chặn trần, thiếu kỹ năng thì không có Overall (không bịa), phát âm không chấm tự động.
import fs from 'node:fs';
import { mockVectors, OUT } from '../native/gen-mock.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = await mockVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'mock.json cũ – chạy node scripts/native/gen-mock.mjs');
ok(await mockVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), half = x => Number.isFinite(x) && x * 2 === Math.round(x * 2);
ok(d.round5.every(r => half(r.out) && Math.abs(r.out - r.x) <= 0.25 + 1e-9), 'round5: bội 0,5 gần nhất');
ok(d.clock.every(c => /^\d{2,}:\d{2}$/.test(c.out)) && d.clock.find(c => c.s === -5).out === '00:00' && d.clock.find(c => c.s === 5400).out === '90:00', 'clock: MM:SS, không âm, phút không cắt');
for (const g of d.grammar) ok(half(g.out.g) && g.out.g >= 5 && g.out.g <= 8.5 && g.out.cx >= 0 && g.out.avg >= 0 && g.out.sd >= 0, `grammarRange ${g.name}: 5…8,5`);
const G = Object.fromEntries(d.grammar.map(g => [g.name, g.out.g]));
ok(G.empty === 5 && G['simple short'] === 5 && G['simple + passive'] === 5.5 && G.complex > G['one complex in five'] && G['one complex in five'] > G['simple short'], 'câu phức và bị động nâng điểm ngữ pháp; câu đơn = 5');
const KEYS2 = ['Task Response', 'Coherence & Cohesion', 'Lexical Resource', 'Grammar'];
for (const t of d.task2) {
  const o = t.out, w = t.lexis.words;
  ok(half(o.band) && o.band >= 3 && o.band <= 9 && o.words === w && JSON.stringify(Object.keys(o.crit)) === JSON.stringify(KEYS2), `task2 ${t.name}: band bội 0,5 trong 3…9, đủ 4 tiêu chí`);
  ok(o.crit['Lexical Resource'] === t.lexis.band && ['Task Response', 'Coherence & Cohesion', 'Grammar'].every(k => half(o.crit[k]) && o.crit[k] >= 5 && o.crit[k] <= 8.5), `task2 ${t.name}: LR = Lexis, tiêu chí khác 5…8,5`);
  ok(o.band <= (w < 150 ? 5 : w < 250 ? 6 : 9) && (w < 250) === o.notes.some(x => /tối thiểu 250 từ/.test(x)), `task2 ${t.name}: ${w} từ → trần ${w < 150 ? 5 : w < 250 ? 6 : 9}, nhắc khi thiếu từ`);
  const exp = Math.max(3, Math.min(w < 150 ? 5 : w < 250 ? 6 : 9, Math.round((o.crit['Task Response'] + o.crit['Coherence & Cohesion'] + o.crit['Lexical Resource'] + o.crit.Grammar) / 4 * 2) / 2));
  ok(Math.abs(o.band - exp) <= 0.5 && !/\{\w+\}|NaN|undefined/.test(o.notes.join('|')), `task2 ${t.name}: band ≈ trung bình 4 tiêu chí; nhận xét không lọt biến`);
}
const T = Object.fromEntries(d.task2.map(t => [t.name, t.out]));
ok(T['149 words'].band === 5 && T['150 words'].band === 6 && T['249 words'].band === 6 && T['250 words'].band === 7.5, 'mốc 150 / 250 từ');
ok(T['250 words, one block'].crit['Coherence & Cohesion'] < T['250 words'].crit['Coherence & Cohesion'] && T['overused words'].notes.some(x => /transport \(9\), cars \(7\), people \(6\), cities \(5\)/.test(x)) && !T['overused words'].notes.join().includes('roads'), 'không chia đoạn → CC thấp; từ lặp: nêu tối đa 4 từ');
ok(T['blank lines with spaces'].notes.every(x => !/Chia 4–5 đoạn/.test(x)) && T['three paragraphs'].notes.some(x => /Chia 4–5 đoạn/.test(x)), 'dòng trống có dấu cách/tab vẫn tách đoạn; 3 đoạn thì nhắc chia đoạn');
for (const t of d.speaking) {
  const o = t.out, words = (t.answers.map(a => a.text).join(' ').trim().match(/[A-Za-z][A-Za-z'’-]*/g) || []).length, secs = t.answers.reduce((a, b) => a + b.secs, 0);
  ok(o.words === words && half(o.band) && o.band <= 9, `speaking ${t.name}: đếm ${words} từ, band bội 0,5`);
  if (words < 15) ok(o.band === 0 && o.wpm === 0 && Object.keys(o.crit).length === 0 && o.notes.length === 1, `speaking ${t.name}: < 15 từ → không chấm, không bịa điểm`);
  else ok(o.band >= 3 && o.wpm === (secs > 5 ? Math.round(words / (secs / 60)) : 0) && o.crit.Pronunciation === '—' && o.crit['Lexical Resource'] === t.lexis.band && (words >= 150 || o.band <= 5) && o.notes.some(x => /Phát âm không chấm được tự động/.test(x)), `speaking ${t.name}: wpm, trần 5 khi < 150 từ, phát âm không chấm tự động`);
}
const S = Object.fromEntries(d.speaking.map(t => [t.name, t.out]));
ok(S['14 words'].band === 0 && S['15 words'].band > 0 && S['110 wpm, part 2 at 90 s'].crit['Fluency & Coherence'] === S['110 wpm, part 2 at 89 s'].crit['Fluency & Coherence'] + 0.5 && S['176+ wpm (too fast)'].crit['Fluency & Coherence'] < S['175 wpm'].crit['Fluency & Coherence'], 'mốc 15 từ; Part 2 đủ 90 giây +0,5; nói quá nhanh không được 7');
ok(S['fillers > 5 %'].notes.some(x => /từ đệm/.test(x)) && S['60 wpm'].notes.some(x => /60 từ\/phút/.test(x)) && S['5 seconds total (no wpm)'].wpm === 0, 'nhận xét từ đệm / tốc độ; ≤ 5 giây không tính wpm');
ok(d.writing.every(w => half(w.out) && w.out === Math.round((w.t1 + 2 * w.t2) / 3 * 2) / 2) && d.writing.find(w => w.t1 === 5 && w.t2 === 7).out > d.writing.find(w => w.t1 === 7 && w.t2 === 5).out, 'Viết = (Task 1 + 2·Task 2) / 3: Task 2 nặng gấp đôi');
for (const o of d.overall) { const v = ['listening', 'reading', 'writing', 'speaking'].map(k => o.bands[k]).filter(Boolean); ok(v.length === 4 ? half(o.out) && Math.abs(o.out - v.reduce((a, b) => a + b, 0) / 4) <= 0.25 : o.out === null, `overall ${JSON.stringify(o.bands)}: ${v.length === 4 ? 'trung bình làm tròn 0,5' : 'thiếu kỹ năng → null'}`); }
for (const [sk, arr] of Object.entries(d.band)) ok(arr.length === 41 && arr.every((b, i) => half(b) && b >= 0 && b <= 9 && (i === 0 || b >= arr[i - 1])) && arr[40] === 9, `bảng band ${sk}: 0…40 câu đúng, không giảm, 40 = 9`);
ok(d.band['reading-gt'].every((b, i) => b <= d.band.reading[i]), 'Reading GT quy đổi không cao hơn Academic');
if (fail) { console.error(`✗ native-mock: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-mock: ${n} kiểm – ${d.grammar.length} ngữ pháp, ${d.task2.length} Task 2, ${d.speaking.length} Speaking, ${d.writing.length + d.overall.length} ghép điểm khớp web/js/mock.js`);
