// Test luật chất lượng ghi chú L1 (scripts/content-qa/l1-lint.mjs) bằng KIỂM ĐỘT BIẾN: mục tốt sạch, mỗi kiểu mục xấu từng lọt cổng l1-notes (đo 21/12) phải bị bắt.
import assert from 'node:assert/strict';
import { pairIssues, whyIssues, setIssues } from '../content-qa/l1-lint.mjs';

const has = (errs, re, m) => assert.ok(errs.some(e => re.test(e)), `${m} – nhận: ${errs.join(' ¦ ') || '(không lỗi)'}`);
const GOOD = {
  vi: 'Trong «tôi sống ở một ngôi làng» động từ «sống» giữ nguyên dù nói về quá khứ. Tiếng Anh phải đổi cả hai vế sang quá khứ: was ... lived.',
  es: 'En español se dice «vivo aquí desde 2015», pero en inglés una situación que empezó en el pasado y continúa hoy exige present perfect.',
  fr: '« Dépendre de » → depend on (et non of).', de: 'In look forward to ist „to“ eine Präposition – danach folgt die -ing-Form.',
  id: 'Dalam «Saya terlambat karena bus lambat» satu kata «karena» dipakai untuk because maupun because of.', tr: 'Türkçede sıfattan önce fiil gerekmez, ama İngilizcede am/is/are yazılmalıdır.',
  ja: '日本語には冠詞がありません。数えられる名詞の単数形には a/an/the（または my, this など）が必要です。', zh: '中文没有冠词，所以容易漏掉 a/an/the；英语里可数名词单数前必须有限定词。', th: 'ภาษาไทยไม่มีการผันกริยาตามกาล จึงมักลืมเติม -ed ในภาษาอังกฤษเมื่อพูดถึงอดีต',
};
for (const [l, w] of Object.entries(GOOD)) assert.deepEqual(whyIssues(l, w), [], `đối chứng ${l}: lời giải thật phải sạch`);

// ✗/✓
assert.deepEqual(pairIssues('The city has a population of 1,5 million.', 'The city has a population of 1.5 million.'), [], 'bài học dấu thập phân: khác dấu giữa câu là hợp lệ');
assert.deepEqual(pairIssues('I think, that he is right.', 'I think that he is right.'), [], 'bài học dấu phẩy hợp lệ');
has(pairIssues('I live here since 2015.', 'i live here since 2015!'), /chỉ khác/, '✗/✓ chỉ khác hoa-thường + dấu kết câu');
has(pairIssues('She go to school', 'She go to school.'), /chỉ khác/, '✗/✓ chỉ khác dấu chấm cuối');

// lời giải
for (const [l, fill] of [['vi', 'ờ à ừ ạ '], ['es', 'bla ble bli '], ['ja', 'あいうえお'], ['hi', 'अआइई '], ['th', 'กขคง']]) has(whyIssues(l, fill.repeat(12)), /lặp vô nghĩa/, `${l}: chuỗi ký tự lặp đúng chữ viết`);
has(whyIssues('vi', `«tôi sống ở làng» ${'rất '.repeat(9)}quan trọng nhé bạn ơi`), /lặp một từ/, 'lặp một từ quá nửa');
for (const h of ['TODO viết lời giải cho mục này sau khi duyệt xong.', 'Vì {l1} khác tiếng Anh nên người học hay nhầm ở đây.', 'Lỗi này do undefined gây ra, cần xem lại quy tắc.']) has(whyIssues('vi', h), /giữ chỗ/, `chữ giữ chỗ: ${h.slice(0, 12)}`);
assert.deepEqual(whyIssues('es', 'En español todo verbo lleva sujeto implícito, por eso se olvida el pronombre it en inglés.'), [], 'es: "todo" là chữ thật, không phải chữ giữ chỗ');
assert.deepEqual(whyIssues('vi', 'Đây là điểm nan giải với người Việt vì tiếng Việt không chia động từ theo thì như tiếng Anh.'), [], 'vi: "nan giải" là chữ thật');
const EN = 'In this language the verb does not change, so learners forget the ending in the past.';
for (const l of ['es', 'pt', 'fr', 'de', 'id', 'tr']) has(whyIssues(l, EN), /tiếng Anh/, `${l}: lời giải viết bằng tiếng Anh`);
assert.ok(!whyIssues('ja', EN).some(e => /tiếng Anh/.test(e)), 'ngôn ngữ có chữ viết riêng: cổng l1-notes đã bắt bằng SCRIPT, không báo đôi');

// cả bộ
const S = (n, f) => Array.from({ length: n }, (_, i) => ({ at: `es/x#${i + 1}`, why: f(i) }));
assert.deepEqual(setIssues(S(12, i => `${GOOD.es} Caso ${'abcdefghijkl'[i]} distinto.`.split(' ').reverse().slice(0, 12 - (i % 3)).join(' ') + ` ${'abcdefghijkl'[i]}`)), [], 'đối chứng: 12 lời giải khác nhau');
has(setIssues(S(12, () => 'En español no existe esta regla, por eso se olvida; recuerda usar la estructura inglesa.')), /chép y es\/x#1/, 'lời giải chép y nhau');
has(setIssues(S(12, i => `«frase ${i}» En español no existe esta regla, por eso se olvida.`)), /chép y/, 'chép y, chỉ đổi đoạn trích L1');
has(setIssues(S(12, i => `Este es un error muy común número ${i}, hay que practicar el caso ${'abcdefghijkl'[i]}.`)), /cùng mở đầu "este es un error muy"/, 'rập khuôn cùng 5 từ đầu');
assert.deepEqual(setIssues(S(200, i => `Mẫu ${i % 10 < 1 ? 'chung' : 'riêng ' + i} của lời giải số ${i} trong bộ này.`)).filter(e => /rập khuôn/.test(e)), [], 'bộ lớn: một mở đầu dùng ≤ 12 % số mục vẫn được');
console.log('✓ l1-lint: 9 đối chứng sạch · ✗/✓, chữ lặp, giữ chỗ, sai ngôn ngữ, chép y, rập khuôn đều bị bắt');
