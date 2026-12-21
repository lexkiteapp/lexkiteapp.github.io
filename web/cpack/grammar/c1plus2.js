/* Ngữ pháp – Bài C1 bổ sung, phần 2 (tự biên soạn) + bài A2 "may / might": mạo từ với danh từ trừu tượng, bổ ngữ động từ nâng cao,
   phân từ hoàn thành / tuyệt đối, liên từ trang trọng. Điểm ngữ pháp: content/framework/grammar-inventory.json (lessons). */
(function (g) {
const G = g.GRAMMAR = g.GRAMMAR || [];
// Q(câu, đáp án đúng, [3 phương án sai], lời giải, nhóm): đặt đáp án đúng ở vị trí xoay vòng 0-3 để các vị trí cân bằng
const Q = (q, right, wrong, explain, k) => { const pos = (k * 3 + (k >> 2) + 1) % 4, options = wrong.slice(); options.splice(pos, 0, right); return { q, options, answer: pos, explain }; };
// Nhiệm vụ tự đặt câu cuối bài (t: 'own'): chấm bằng GRAMMAR_CHECK (check.js)
const OWN = {
'abstract-articles-c1': [
{ t: 'rewrite', q: "The poverty limits the access to the education.", start: 'Poverty', a: ['Poverty limits access to education.'], ex: 'Nói chung → bỏ the trước danh từ trừu tượng.' },
{ t: 'rewrite', q: "Many young people are in the prison for minor crimes.", start: 'Many', a: ['Many young people are in prison for minor crimes.'], ex: 'Bị giam (hoạt động) → in prison, không mạo từ.' },
{ t: 'own', q: "Write a general sentence about society, education or nature (no article), then a specific one with the + of-phrase.", hint: "Education shapes … / The history of …", a: ["Education shapes society in many ways.", "The history of my town is full of surprises."], ex: "Nói chung: không mạo từ; có of-phrase giới hạn: the history of …, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'verb-complementation-c1': [
{ t: 'rewrite', q: "The manager forced them to work late.", start: 'They', a: ['They were made to work late.', 'They were forced to work late.'], ex: 'Bị động của make cần to: were made to + V.' },
{ t: 'own', q: "Write a sentence about something you find hard or easy, using find it + adjective + to V.", hint: "I find it … to …", a: ["I find it hard to concentrate when the room is noisy."], ex: "find it + tính từ + to V với it là tân ngữ giả." },
{ t: 'own', q: "Write a sentence about what you heard or saw someone do, using hear / see + object + verb.", hint: "I heard him … / I saw her …", a: ["I heard him leave the house at six."], ex: "Tri giác + tân ngữ + V nguyên mẫu = thấy / nghe trọn hành động, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'participle-absolute-c1': [
{ t: 'combine', q: "The students finished the exam. They left the hall.", hint: 'Having', a: ['Having finished the exam, the students left the hall.'], ex: 'Hành động trước, cùng chủ ngữ → Having + V3.' },
{ t: 'own', q: "Join two events in your day using Having + past participle.", hint: "Having …, I …", a: ["Having finished my homework, I watched a film."], ex: "Having + V3 cho hành động xảy ra trước, cùng chủ ngữ, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Write a sentence with an absolute construction (Weather permitting / All things considered / With + N + V-ing).", hint: "Weather permitting, …", a: ["Weather permitting, we will go camping this weekend."], ex: "Cấu trúc tuyệt đối có chủ ngữ riêng ngay trước phân từ, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'formal-linkers-c1': [
{ t: 'rewrite', q: "Although prices rose sharply, demand stayed strong.", start: 'Prices', a: ['Prices rose sharply; nonetheless, demand stayed strong.', 'Prices rose sharply; nevertheless, demand stayed strong.', 'Prices rose sharply. Nonetheless, demand stayed strong.', 'Prices rose sharply. Nevertheless, demand stayed strong.'], ex: 'nonetheless / nevertheless thay although, có dấu chấm hoặc chấm phẩy trước.' },
{ t: 'own', q: "Contrast two ideas using nonetheless or nevertheless.", hint: "…; nonetheless, …", a: ["The course was expensive; nonetheless, it was worth every penny."], ex: "nonetheless / nevertheless nối hai ý đối lập, đứng sau dấu chấm hoặc chấm phẩy, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Show a result using thereby + V-ing.", hint: "…, thereby + V-ing", a: ["The company cut its prices, thereby attracting more customers."], ex: "thereby + V-ing diễn tả kết quả trực tiếp, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'may-might-possibility': [
{ t: 'rewrite', q: "It is possible that she will call tonight.", start: 'She', a: ['She may call tonight.', 'She might call tonight.'], ex: 'Có thể xảy ra → may / might + V.' },
{ t: 'rewrite', q: "Perhaps they are at the library.", start: 'They', a: ['They may be at the library.', 'They might be at the library.'], ex: 'Perhaps (có lẽ) → may / might + be.' },
{ t: 'own', q: "Say what you may or might do this weekend.", hint: "I might … / I may …", a: ["I might visit my grandparents this weekend.", "I may go to the cinema on Sunday."], ex: "may / might + động từ nguyên mẫu = có thể (chưa chắc), nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
};
// Lời giải phải nêu đáp án hoặc lý do (learnability: phản hồi "vì sao"): thiếu thì nối đáp án đúng vào cuối
const WHY = /vì|because|→|nên|do |khi |dùng|là /;
const fixQ = q => { const l = q.explain.toLowerCase(); return [q.options[q.answer], ...q.options].some(k => l.includes(String(k).toLowerCase().trim().slice(0, 24))) || WHY.test(l) ? q : Object.assign(q, { explain: q.explain + ' Vì vậy đáp án đúng là "' + q.options[q.answer] + '".' }); };
const fixD = d => { if (d.ex.length < 40) d.ex += ' Ghi nhớ mẫu này khi tự viết câu.'; const l = d.ex.toLowerCase(); return [].concat(d.a || []).some(k => l.includes(String(k).toLowerCase().trim().slice(0, 24))) || WHY.test(l) ? d : ([].concat(d.a)[0] === undefined ? d : Object.assign(d, { ex: d.ex + ' Vì vậy đáp án mẫu là: ' + [].concat(d.a)[0] })); };
const mk = (id, unit, order, level, title, en, emoji, summary, blocks, quiz, drills) => G.push({ id, unit, order, title, en, level, emoji, summary, blocks, quiz: quiz.map((x, i) => fixQ(Q(x[0], x[1], x[2], x[3], i + order))), drills: drills.concat(OWN[id] || []).map(fixD) });

/* C1-6. Mạo từ với danh từ trừu tượng và thể chế */
mk('abstract-articles-c1', 'academic', 19, 'C1', 'Mạo từ với danh từ trừu tượng và thể chế', 'Articles with Abstract and Institutional Nouns', '🏛️',
'Danh từ trừu tượng (society, history, education, nature) thường không có mạo từ khi nói chung, nhưng cần the khi bị giới hạn bởi of-phrase hay mệnh đề. Danh từ thể chế (school, prison, hospital) bỏ mạo từ khi nói về hoạt động của nơi đó.',
[
{ type: 'formula', rows: [
{ label: 'Nghĩa chung: không mạo từ', parts: [ { t: 'N trừu tượng', c: 'subj' }, { t: 'V', c: 'verb' } ], ex: '[[Education]] shapes [[society]]. [[Nature]] has inspired artists for centuries.' },
{ label: 'The + N + of-phrase / mệnh đề: nghĩa đã giới hạn', parts: [ { t: 'the', c: 'adv' }, { t: 'N', c: 'subj' }, { t: 'of N / that…', c: 'obj' } ], ex: '[[The history of]] science is [[the story of]] curiosity.' },
{ label: 'Thể chế = hoạt động: không mạo từ', parts: [ { t: 'in / at / to', c: 'adv' }, { t: 'prison / hospital / university', c: 'obj' } ], ex: 'He spent three years [[in prison]] and now studies [[at university]].' },
{ label: 'Thể chế = tòa nhà, nơi chốn: dùng the', parts: [ { t: 'the', c: 'adv' }, { t: 'prison / hospital / school', c: 'obj' } ], ex: 'I visited my aunt at [[the hospital]]. The bus stops outside [[the school]].' }
] },
{ type: 'uses', items: [
{ title: 'Nói chung về một khái niệm: không mạo từ', ex: '[[Poverty]] limits access to [[education]].', vi: 'Nghèo đói hạn chế cơ hội tiếp cận giáo dục.' },
{ title: 'Giới hạn bằng of-phrase hoặc mệnh đề quan hệ: dùng the', ex: '[[The poverty]] that affects rural areas is largely hidden.', vi: 'Cái nghèo ảnh hưởng đến vùng nông thôn phần lớn bị che khuất.' },
{ title: 'Khi có tính từ chỉ loại: dùng a / an cho danh từ trừu tượng không đếm được', ex: 'She received [[a thorough education]] and [[an understanding]] of science.', vi: 'Cô ấy được hưởng một nền giáo dục kỹ lưỡng và hiểu biết về khoa học.' },
{ title: 'Tổ chức duy nhất trong bối cảnh: the economy, the government, the environment', ex: '[[The economy]] grew slowly while [[the government]] cut spending.', vi: 'Nền kinh tế tăng chậm trong khi chính phủ cắt giảm chi tiêu.' }
] },
{ type: 'table', head: ['Không mạo từ', 'Có the'], rows: [
['Society has changed.', 'The society we live in has changed.'],
['He is in prison.', 'The prison was built in 1890.'],
['She goes to university.', 'The university has a new library.'],
['History repeats itself.', 'The history of the region is complex.']
] },
{ type: 'tip', text: 'Khi danh từ trừu tượng đi với tính từ chỉ loại, thường cần a / an: a deep sense of loyalty, a good understanding of the law. Cụm cố định: in society, in nature, in history (= trong lịch sử nói chung), at university, in hospital (Anh-Anh).' },
{ type: 'mistake', wrong: 'The society should protect the children.', right: 'Society should protect children.', why: 'Nói chung về xã hội và trẻ em nên không dùng the.' },
{ type: 'mistake', wrong: 'He was sent to the prison for five years.', right: 'He was sent to prison for five years.', why: 'Nói về việc bị giam (hoạt động của thể chế), không phải tòa nhà → không mạo từ.' },
{ type: 'ielts', text: 'Task 2: lỗi mạo từ ở danh từ trừu tượng rất phổ biến. Nói chung, dùng danh từ trần: Technology improves life. Khi giới hạn cụ thể, thêm the: The technology used in classrooms…', ex: '[[Education]] is one of [[the most important]] factors that determine [[the economic success]] of a country.' }
],
[
['___ shapes society more than any other institution.', 'Education', ['The education', 'An education', 'Educations'], 'Nói chung về giáo dục, không giới hạn → không dùng mạo từ. The education cần giới hạn cụ thể; An education chỉ một nền giáo dục cụ thể; Educations sai số nhiều.'],
['___ of science is the story of curiosity.', 'The history', ['History', 'A history', 'Histories'], 'Danh từ history bị giới hạn bởi of science → the history of science. Dạng không mạo từ chỉ đúng khi nói chung (History repeats itself).'],
['He spent three years ___ for fraud.', 'in prison', ['in the prison', 'in a prison', 'to prison'], 'Nói về việc bị giam (hoạt động của thể chế) → in prison, không mạo từ. in the prison chỉ tòa nhà; in a prison không tự nhiên; to prison chỉ hướng đi, không hợp với spent … in.'],
['The company has opened a new branch outside ___.', 'the hospital', ['hospital', 'an hospital', 'hospitals'], 'Nói về tòa nhà cụ thể → the hospital. Không mạo từ chỉ dùng khi nói đến hoạt động (in hospital = nằm viện).'],
['She received ___ and a deep understanding of the law.', 'a thorough education', ['thorough education', 'the thorough educations', 'an thorough education'], 'Danh từ trừu tượng không đếm được, khi có tính từ chỉ loại thì dùng a: a thorough education. Thiếu mạo từ, sai số nhiều hoặc sai an đều không đúng.'],
['___ we live in has changed beyond recognition.', 'The society', ['Society', 'A society', 'Societies'], 'Danh từ bị giới hạn bằng mệnh đề quan hệ (we live in) → the society. Society không mạo từ chỉ khi nói chung.'],
['He is studying economics ___.', 'at university', ['at the university', 'in university', 'to university'], 'At university nói về hoạt động học; at the university chỉ tòa nhà hoặc một trường cụ thể. in university và to university không đúng giới từ ở đây.'],
['___ government has promised to cut taxes.', 'The', ['A', 'An', 'No article'], 'The government = chính phủ đang cầm quyền (duy nhất trong ngữ cảnh). A và An không phù hợp; không mạo từ cũng không dùng ở đây.'],
['Câu nào đúng?', 'Society should protect children.', ['The society should protect the children.', 'A society should protect the children.', 'Societies should protect a children.'], 'Nói chung, danh từ trần: Society và children. Các câu khác thêm the / a không cần thiết hoặc dùng a trước danh từ số nhiều.'],
['Câu nào đúng?', 'He was sent to prison for five years.', ['He was sent to the prison for five years.', 'He was sent to a prison for five years.', 'He was sent in prison for five years.'], 'Bị giam = hoạt động của thể chế → to prison, không mạo từ. Các câu khác nói đến tòa nhà cụ thể hoặc dùng sai giới từ.'],
['___ is the study of human behaviour and mind.', 'Psychology', ['The psychology', 'A psychology', 'Psychologies'], 'Tên môn học khi nói chung thường không mạo từ. Dạng có the hoặc a cần giới hạn riêng.'],
['She has ___ of the problem.', 'a clear understanding', ['clear understanding', 'the clear understandings', 'an clear understanding'], 'Danh từ trừu tượng + tính từ chỉ loại dùng a: a clear understanding. Thiếu mạo từ, sai số nhiều hoặc sai an đều sai.'],
['___ has always inspired artists and poets.', 'Nature', ['The nature', 'A nature', 'Natures'], 'Nature nói chung → không mạo từ: Nature has always inspired artists. The nature chỉ bản chất của một vật cụ thể; A nature và Natures không hợp nghĩa.'],
['Câu nào dùng mạo từ đúng nhất?', 'The history of the region is complex.', ['History of the region is complex.', 'A history of region is complex.', 'The history of region is complex.'], 'history bị giới hạn bởi of the region → the history; region cũng cần the. Các câu khác thiếu mạo từ hoặc dùng a sai.']
],
[
{ t: 'fill', q: "He spent two years ___ prison for tax fraud. (in / in the)", a: ['in'], ex: 'Hoạt động của thể chế: in prison, không mạo từ.' },
{ t: 'fill', q: "I left my umbrella in the car outside ___ hospital. (a / the / –)", a: ['the'], ex: 'Tòa nhà cụ thể → the hospital.' },
{ t: 'rewrite', q: "A society should protect the children.", start: 'Society', a: ['Society should protect children.'], ex: 'Nói chung → danh từ trần.' },
{ t: 'rewrite', q: "She received very thorough education.", start: 'She received', a: ['She received a thorough education.', 'She received a very thorough education.'], ex: 'Danh từ trừu tượng + tính từ chỉ loại → a.' },
{ t: 'combine', q: "Poverty limits access to education. This is true in many countries.", hint: 'Danh từ trần, which', a: ['Poverty limits access to education, which is true in many countries.', 'Poverty limits access to education, and this is true in many countries.'], ex: 'Nói chung → không mạo từ.' },
{ t: 'error', parts: ['The history', 'repeats itself', 'in many', 'ways.'], w: 0, fix: 'History', ex: 'History nói chung không mạo từ.' },
{ t: 'error', parts: ['He was sent', 'to the prison', 'for five', 'years.'], w: 1, fix: 'to prison', ex: 'Bị giam = hoạt động → không mạo từ.' },
{ t: 'error', parts: ['She has', 'good understanding', 'of the law', 'and politics.'], w: 1, fix: 'a good understanding', ex: 'Danh từ trừu tượng + tính từ chỉ loại → a.' }
]);

/* C1-7. Bổ ngữ động từ nâng cao */
mk('verb-complementation-c1', 'academic', 20, 'C1', 'Bổ ngữ động từ nâng cao: it làm tân ngữ, tân ngữ + V', 'Advanced Verb Complementation', '🧩',
'Ở C1, động từ đi kèm các bổ ngữ phức: find it hard to…, make it clear that…, hear her leave / hear her leaving, make / let / have sb V, be made to V. Chọn đúng dạng của động từ sau tân ngữ quyết định nghĩa của câu.',
[
{ type: 'formula', rows: [
{ label: 'it làm tân ngữ giả + adj + to V / that', parts: [ { t: 'find / make / consider', c: 'verb' }, { t: 'it', c: 'obj' }, { t: 'adj / N', c: 'adv' }, { t: 'to V / that-clause', c: 'verb' } ], ex: 'I [[find it hard to]] concentrate. She [[made it clear that]] she would resign.' },
{ label: 'Tri giác + tân ngữ + V (nguyên mẫu): thấy trọn hành động', parts: [ { t: 'see / hear / watch', c: 'verb' }, { t: 'sb', c: 'obj' }, { t: 'V', c: 'verb' } ], ex: 'I [[heard her leave]] at six. (cô ấy rời đi: trọn hành động)' },
{ label: 'Tri giác + tân ngữ + V-ing: thấy hành động đang diễn ra', parts: [ { t: 'see / hear / catch', c: 'verb' }, { t: 'sb', c: 'obj' }, { t: 'V-ing', c: 'verb' } ], ex: 'I [[heard her singing]] in the shower. They [[caught him stealing]].' },
{ label: 'make / let / have + tân ngữ + V; bị động: be made to V', parts: [ { t: 'make / let / have', c: 'aux' }, { t: 'sb', c: 'obj' }, { t: 'V', c: 'verb' } ], ex: 'The teacher [[made them rewrite]] the essay. They [[were made to rewrite]] it.' }
] },
{ type: 'uses', items: [
{ title: 'Đánh giá một việc bằng it + tính từ', ex: 'Many people [[find it difficult to]] save money.', vi: 'Nhiều người thấy khó tiết kiệm tiền.' },
{ title: 'Nhấn mạnh điều muốn nói rõ ràng', ex: 'He [[made it plain that]] he would not apologise.', vi: 'Anh ấy nói rõ rằng sẽ không xin lỗi.' },
{ title: 'Chứng kiến trọn sự việc và đang xảy ra', ex: 'I [[saw him cross]] the road; I [[saw him crossing]] it when the car hit him.', vi: 'Tôi thấy anh ấy băng qua đường; tôi thấy anh ấy đang băng qua thì xe tông phải.' },
{ title: 'Bắt buộc hoặc cho phép', ex: 'Staff [[were made to wear]] uniforms. We [[let the children stay]] up late.', vi: 'Nhân viên bị bắt mặc đồng phục. Chúng tôi để bọn trẻ thức khuya.' }
] },
{ type: 'table', head: ['Cấu trúc', 'Ví dụ'], rows: [
['it + adj + to V', 'I think it essential to check the data.'],
['sb + V (đã hoàn tất)', 'I saw the teacher write the answer on the board.'],
['sb + V-ing (đang diễn ra)', 'I saw the teacher writing on the board when I entered.'],
['have / get sth done', 'She had her car repaired. (nhờ ai làm)']
] },
{ type: 'tip', text: 'help + (to) V đều được: She helped me (to) finish. Bị động của make cần to: He was made to wait (chủ động: made him wait, không to). Bị động của let thường dùng allowed to: They were allowed to leave.' },
{ type: 'mistake', wrong: 'The teacher made them to rewrite the essay.', right: 'The teacher made them rewrite the essay.', why: 'make + tân ngữ + V nguyên mẫu (không to) ở chủ động.' },
{ type: 'mistake', wrong: 'I find hard to concentrate in the office.', right: 'I find it hard to concentrate in the office.', why: 'Cần it làm tân ngữ giả: find it + adj + to V.' },
{ type: 'ielts', text: 'Dùng it + tính từ + to V trong Task 2 để đưa đánh giá gọn: Many graduates find it difficult to… Trong Speaking, make / let / have sb V cho thấy bạn kiểm soát cấu trúc phức.', ex: 'Rising rents [[make it hard for]] young people [[to buy]] a home.' }
],
[
['Many people ___ difficult to save money.', 'find it', ['find', 'found it to be', 'finding it'], 'find it + tính từ + to V: find it difficult to save. "find" thiếu tân ngữ giả it; "found it to be" sai thì và sai mẫu; "finding it" thiếu động từ chia.'],
['The teacher made the students ___ the essay.', 'rewrite', ['to rewrite', 'rewriting', 'rewritten'], 'make + tân ngữ + V nguyên mẫu (không to). to rewrite chỉ dùng ở bị động be made to rewrite; rewriting và rewritten sai dạng.'],
['The students ___ the essay by the teacher.', 'were made to rewrite', ['were made rewrite', 'were made rewriting', 'made to rewrite'], 'Bị động của make cần to: were made to rewrite. Thiếu to, dùng V-ing hoặc thiếu were đều sai.'],
['I heard her ___ the building at six o’clock. (trọn hành động)', 'leave', ['leaving', 'to leave', 'left'], 'Tri giác + tân ngữ + V nguyên mẫu khi nghe trọn hành động. leaving chỉ hành động đang diễn ra; to leave không dùng sau hear + tân ngữ; left là quá khứ.'],
['I heard her ___ in the shower when I got home.', 'singing', ['sing', 'to sing', 'sang'], 'Tri giác + tân ngữ + V-ing khi hành động đang diễn ra. sing diễn tả trọn bài hát; to sing và sang sai dạng.'],
['The police caught the boy ___ the car.', 'stealing', ['steal', 'to steal', 'stolen'], 'catch + tân ngữ + V-ing = bắt gặp ai đang làm gì. steal, to steal, stolen đều sai mẫu.'],
['She ___ it clear that she would resign.', 'made', ['did', 'put', 'kept'], 'make it clear that… = nói rõ rằng. Các động từ còn lại không tạo thành cụm cố định này.'],
['Câu nào đúng?', 'The teacher made them rewrite the essay.', ['The teacher made them to rewrite the essay.', 'The teacher made them rewriting the essay.', 'The teacher made to them rewrite the essay.'], 'Chủ động: make + tân ngữ + V nguyên mẫu. Các câu còn lại thêm to hoặc dùng V-ing sai.'],
['Câu nào đúng?', 'I find it hard to concentrate in the office.', ['I find hard to concentrate in the office.', 'I find it hard concentrating in the office.', 'I find it is hard to concentrate in the office.'], 'Mẫu find + it + adj + to V; thiếu it, dùng V-ing hoặc thêm is đều sai.'],
['Staff ___ wear a uniform when the policy changed.', 'were made to', ['were let to', 'were had to', 'made to'], 'Bị động của make cần to: were made to wear. let và have không dùng ở bị động với to; made to thiếu were.'],
['We ___ the children stay up late for the party.', 'let', ['allowed to', 'made to', 'had to'], 'let + tân ngữ + V nguyên mẫu: let the children stay. allowed to / made to không tự đứng thay cho động từ chính ở dạng này; had to có nghĩa phải.'],
['Câu nào mang nghĩa “anh ta đang băng qua đường khi tôi thấy”?', 'I saw him crossing the road.', ['I saw him cross the road.', 'I saw him to cross the road.', 'I saw him crossed the road.'], 'V-ing nhấn mạnh hành động đang diễn ra; V nguyên mẫu nhấn mạnh trọn hành động. to cross và crossed sai mẫu sau see.'],
['She had her car ___ last week.', 'repaired', ['repair', 'repairing', 'to repair'], 'have + vật + V3 = nhờ người khác làm: had her car repaired. repair, repairing, to repair sai dạng của phân từ bị động.'],
['Câu nào KHÔNG đúng?', 'She helped me finishing the report.', ['She helped me finish the report.', 'She helped me to finish the report.', 'She helped me with the report.'], 'help + tân ngữ + (to) V nguyên mẫu, không dùng V-ing. Ba câu còn lại đúng.']
],
[
{ t: 'fill', q: "Many students find ___ hard to focus on long lectures.", a: ['it'], ex: 'Mẫu find it + tính từ + to V (thấy … là …).' },
{ t: 'fill', q: "The manager made them ___ the report again. (check)", a: ['check'], ex: 'make + tân ngữ + V nguyên mẫu.' },
{ t: 'rewrite', q: "They forced the workers to sign the contract.", start: 'The workers', a: ['The workers were made to sign the contract.', 'The workers were forced to sign the contract.'], ex: 'Bị động: were made to + V.' },
{ t: 'rewrite', q: "I watched the children. They were playing in the garden.", start: 'I watched', a: ['I watched the children playing in the garden.'], ex: 'watch + tân ngữ + V-ing: đang diễn ra.' },
{ t: 'rewrite', q: "Someone repaired her car last week.", start: 'She', a: ['She had her car repaired last week.', 'She got her car repaired last week.'], ex: 'have / get + vật + V3: nhờ người khác làm.' },
{ t: 'combine', q: "I saw the boy. He took the wallet.", hint: 'saw … take', a: ['I saw the boy take the wallet.'], ex: 'Nhìn thấy trọn hành động → V nguyên mẫu.' },
{ t: 'error', parts: ['I find', 'hard', 'to concentrate', 'when it is noisy.'], w: 1, fix: 'it hard', ex: 'Cần it làm tân ngữ giả.' },
{ t: 'error', parts: ['The teacher', 'made them', 'to rewrite', 'the essay.'], w: 2, fix: 'rewrite', ex: 'make + tân ngữ + V nguyên mẫu (chủ động không to).' }
]);

/* C1-8. Phân từ hoàn thành và cấu trúc tuyệt đối */
mk('participle-absolute-c1', 'academic', 21, 'C1', 'Phân từ hoàn thành, bị động và cấu trúc tuyệt đối', 'Perfect Participles and Absolute Constructions', '🧬',
'Ngoài V-ing và V3 cơ bản, C1 dùng Having V3 (xảy ra trước), Having been V3 (bị động xảy ra trước), Being + adj và các cấu trúc tuyệt đối có chủ ngữ riêng như The work completed, … hoặc Weather permitting, …',
[
{ type: 'formula', rows: [
{ label: 'Having + V3: xảy ra trước, cùng chủ ngữ', parts: [ { t: 'Having + V3', c: 'verb' }, { t: ', S + V', c: 'obj' } ], ex: '[[Having finished]] the report, she went home.' },
{ label: 'Having been + V3: bị động xảy ra trước', parts: [ { t: 'Having been + V3', c: 'verb' }, { t: ', S + V', c: 'obj' } ], ex: '[[Having been warned]] twice, he left the building.' },
{ label: 'N + V3 / V-ing: cấu trúc tuyệt đối (chủ ngữ riêng)', parts: [ { t: 'N (chủ ngữ riêng)', c: 'subj' }, { t: 'V3 / V-ing', c: 'verb' }, { t: ', S + V', c: 'obj' } ], ex: '[[The work completed]], they went home. [[Weather permitting]], we will sail.' },
{ label: 'with + N + V3 / V-ing / adj / giới từ', parts: [ { t: 'with', c: 'adv' }, { t: 'N', c: 'subj' }, { t: 'V3 / V-ing / adj', c: 'verb' } ], ex: '[[With prices rising]], few can afford a home. She sat [[with her eyes closed]].' }
] },
{ type: 'uses', items: [
{ title: 'Tiết kiệm hai câu thành một khi xảy ra liên tiếp', ex: '[[Having completed]] the survey, the team analysed the results.', vi: 'Sau khi hoàn thành khảo sát, nhóm phân tích kết quả.' },
{ title: 'Nêu nguyên nhân trong văn học thuật', ex: '[[Having been trained]] abroad, she introduced new methods.', vi: 'Vì được đào tạo ở nước ngoài, cô ấy đưa phương pháp mới vào.' },
{ title: 'Điều kiện hoặc thời gian ngắn gọn bằng cấu trúc tuyệt đối', ex: '[[All things considered]], the project was a success.', vi: 'Xét mọi mặt, dự án là một thành công.' },
{ title: 'Mô tả hoàn cảnh bằng with + N + V-ing', ex: '[[With the deadline approaching]], everyone stayed late.', vi: 'Khi hạn chót đến gần, mọi người ở lại muộn.' }
] },
{ type: 'table', head: ['Dạng', 'Ví dụ'], rows: [
['Having V3', 'Having read the contract, he refused to sign.'],
['Having been V3', 'Having been told the truth, she apologised.'],
['Not having V3', 'Not having eaten all day, he felt dizzy.'],
['Cấu trúc tuyệt đối (chủ ngữ riêng)', 'Weather permitting, the match will go ahead.']
] },
{ type: 'tip', text: 'Mệnh đề phân từ thường phải cùng chủ ngữ với mệnh đề chính. Cấu trúc tuyệt đối là ngoại lệ vì nó có chủ ngữ riêng ngay trước phân từ: The meeting over, everyone left.' },
{ type: 'mistake', wrong: 'Having finished the report, the computer was switched off.', right: 'Having finished the report, she switched off the computer.', why: 'Chủ ngữ của mệnh đề chính phải là người hoàn thành báo cáo (phân từ treo lơ lửng).' },
{ type: 'mistake', wrong: 'Having been told the truth, she apologising.', right: 'Having been told the truth, she apologised.', why: 'Mệnh đề chính cần động từ chia thì: apologised.' },
{ type: 'ielts', text: 'Task 2: Having + V3 và with + N + V-ing giúp nối hai ý nhân - quả gọn, tăng sự đa dạng cấu trúc (tiêu chí Grammatical Range). Chú ý không để phân từ treo lơ lửng.', ex: '[[Having weighed up]] the evidence, I believe public funding should be increased.' }
],
[
['___ the report, she switched off the computer.', 'Having finished', ['Finishing', 'Having been finished', 'To finish'], 'Cô ấy hoàn thành báo cáo trước khi tắt máy, cùng chủ ngữ → Having finished. Having been finished là bị động, không hợp chủ ngữ; Finishing diễn tả cùng lúc; To finish chỉ mục đích.'],
['___ twice, he left the building.', 'Having been warned', ['Having warned', 'Warning', 'Being warn'], 'Anh ấy là người bị cảnh báo → Having been warned. Having warned nói anh ta cảnh báo người khác; Warning cũng chủ động; Being warn sai dạng.'],
['___ permitting, we will sail tomorrow.', 'Weather', ['The weather is', 'Weather is', 'If weather'], 'Weather permitting là cấu trúc tuyệt đối cố định = nếu thời tiết cho phép. Các dạng còn lại thiếu phân từ hoặc không trang trọng như vậy.'],
['___ the deadline approaching, everyone stayed late.', 'With', ['Have', 'By', 'To'], 'with + N + V-ing diễn tả hoàn cảnh: With the deadline approaching. Have, By và To không tạo mệnh đề phân từ như vậy.'],
['___ eaten all day, he felt dizzy.', 'Not having', ['Having not been', 'Not been', 'Having no'], 'Phủ định của Having V3 là Not having V3. Having not been cần V3 bị động; Not been và Having no sai dạng.'],
['___ considered, the project was a success.', 'All things', ['All thing', 'Every things', 'The all things'], 'All things considered là cấu trúc tuyệt đối cố định (xét mọi mặt). Các dạng còn lại sai số hoặc mạo từ.'],
['___ rising, few people can afford a home.', 'With prices', ['By prices', 'Prices are', 'With price'], 'with + N + V-ing: with prices rising. By prices và Prices are không tạo mệnh đề phân từ; with price sai số.'],
['Câu nào đúng?', 'Having read the contract, he refused to sign.', ['Having been read the contract, he refused to sign.', 'Having reading the contract, he refused to sign.', 'He having read the contract refused to sign.'], 'Chủ ngữ đọc hợp đồng → Having read. Having been read là bị động sai; Having reading sai dạng; câu cuối thiếu dấu phẩy và tối nghĩa.'],
['Câu nào đúng?', 'Having finished the report, she went home.', ['Having finished the report, the office was empty.', 'Having finished the report, the lights were off.', 'Having finished the report, a coffee was needed.'], 'Chủ ngữ mệnh đề chính phải là người hoàn thành báo cáo. Ba câu còn lại có chủ ngữ không hợp (the office, the lights, a coffee) → phân từ treo.'],
['Câu nào có nghĩa gần nhất với “Because he had been warned, he left.”?', 'Having been warned, he left.', ['Having warned, he left.', 'Being warn, he left.', 'Warned having, he left.'], 'Because he had been warned → Having been warned. Các dạng khác sai thể hoặc trật tự.'],
['She sat with her eyes ___.', 'closed', ['close', 'closing', 'to close'], 'with + N + V3 (mắt là vật bị khép lại): with her eyes closed. close, closing, to close không hợp nghĩa.'],
['The meeting ___, everyone left.', 'over', ['overing', 'to be over', 'was over'], 'Cấu trúc tuyệt đối: chủ ngữ riêng + tính từ / phân từ, không có động từ chia: The meeting over, everyone left. was over tạo hai mệnh đề nối bằng dấu phẩy (sai); overing và to be over sai dạng.'],
['Câu nào đúng ngữ pháp?', 'Not having studied, she failed the test.', ['Not studied, she failed the test.', 'Having not studying, she failed the test.', 'No having studied, she failed the test.'], 'Phủ định: Not having + V3. Các dạng còn lại sai trật tự hoặc dạng động từ.']
],
[
{ t: 'verb', q: "___ the survey, the team analysed the results. (complete)", a: ['Having completed'], ex: 'Hành động xảy ra trước, cùng chủ ngữ → Having + V3.' },
{ t: 'verb', q: "___ twice, he stopped the experiment. (warn – bị động)", a: ['Having been warned'], ex: 'Bị động xảy ra trước → Having been + V3.' },
{ t: 'rewrite', q: "Because she had not eaten all day, she felt dizzy.", start: 'Not', a: ['Not having eaten all day, she felt dizzy.'], ex: 'Phủ định: Not having + V3.' },
{ t: 'rewrite', q: "If the weather permits, we will sail tomorrow.", start: 'Weather', a: ['Weather permitting, we will sail tomorrow.'], ex: 'Cấu trúc tuyệt đối Weather permitting.' },
{ t: 'rewrite', q: "When the work was done, they went home.", start: 'The work', a: ['The work done, they went home.', 'The work completed, they went home.', 'The work finished, they went home.'], ex: 'Cấu trúc tuyệt đối: chủ ngữ riêng + V3.' },
{ t: 'combine', q: "Prices are rising. Few people can afford a home.", hint: 'With', a: ['With prices rising, few people can afford a home.'], ex: 'Mẫu with + danh từ + V-ing diễn tả hoàn cảnh.' },
{ t: 'error', parts: ['Having finished', 'the report,', 'the computer was switched', 'off.'], w: 2, fix: 'she switched the computer', ex: 'Phân từ treo: chủ ngữ phải là người hoàn thành báo cáo.' },
{ t: 'error', parts: ['Having not', 'studied,', 'she failed', 'the test.'], w: 0, fix: 'Not having', ex: 'Phủ định: Not having + V3.' }
]);

/* C1-9. Liên từ trang trọng */
mk('formal-linkers-c1', 'academic', 22, 'C1', 'Liên từ trang trọng: nonetheless, hence, thereby, whereby', 'Formal Linkers and Connectors', '🔗',
'Văn học thuật dùng các liên từ trang trọng như nonetheless (đối lập), hence và thereby (kết quả), whereby (bằng cách mà), notwithstanding (bất chấp). Mỗi từ có vị trí và dấu câu riêng.',
[
{ type: 'formula', rows: [
{ label: 'Đối lập: nonetheless / nevertheless / notwithstanding', parts: [ { t: 'Câu 1.', c: 'obj' }, { t: 'Nonetheless,', c: 'adv' }, { t: 'câu 2', c: 'subj' } ], ex: 'The test was costly. [[Nonetheless]], it was worth doing.' },
{ label: 'Kết quả: hence + N / thereby + V-ing', parts: [ { t: 'S + V,', c: 'obj' }, { t: 'thereby', c: 'adv' }, { t: 'V-ing', c: 'verb' } ], ex: 'Costs fell, [[thereby increasing]] profits.' },
{ label: 'whereby = bằng cách mà / theo đó', parts: [ { t: 'N (hệ thống)', c: 'subj' }, { t: 'whereby', c: 'adv' }, { t: 'S + V', c: 'obj' } ], ex: 'A system [[whereby]] workers share profits was introduced.' },
{ label: 'albeit + tính từ / cụm: dù (nhưng)', parts: [ { t: 'S + V', c: 'obj' }, { t: ', albeit', c: 'adv' }, { t: 'adj / cụm', c: 'verb' } ], ex: 'The recovery was real, [[albeit slow]].' }
] },
{ type: 'uses', items: [
{ title: 'Giữ lập luận mặc dù có điểm bất lợi', ex: 'The trial was small; [[nonetheless]], the results are promising.', vi: 'Thử nghiệm quy mô nhỏ; tuy vậy, kết quả đáng khích lệ.' },
{ title: 'Nêu kết quả tự nhiên của một hành động', ex: 'The firm outsourced production, [[thereby cutting]] its costs.', vi: 'Công ty thuê ngoài sản xuất, nhờ đó giảm chi phí.' },
{ title: 'Giải thích cơ chế bằng whereby', ex: 'The law created a scheme [[whereby]] landlords must register.', vi: 'Luật tạo ra một cơ chế theo đó chủ nhà phải đăng ký.' },
{ title: 'Kết luận ngắn bằng hence', ex: 'Demand is rising; [[hence]] the shortage of housing.', vi: 'Nhu cầu đang tăng; do đó có tình trạng thiếu nhà.' }
] },
{ type: 'table', head: ['Từ', 'Cách dùng'], rows: [
['nonetheless / nevertheless', 'Đứng đầu câu hoặc sau dấu chấm phẩy; đối lập với câu trước.'],
['notwithstanding + N', 'Giới từ trang trọng = bất chấp: notwithstanding the delays.'],
['thereby + V-ing', 'Kết quả trực tiếp của hành động trước, nối bằng dấu phẩy.'],
['hence + N / mệnh đề ngắn', 'Do đó; dùng khi kết luận ngắn gọn, không có động từ bắt buộc.']
] },
{ type: 'tip', text: 'Liên từ trang trọng không thay thế được but trong mọi câu. Dùng chúng để nối hai ý lớn, không dùng ở đầu mọi câu. Nếu hai mệnh đề nối bằng however / nonetheless thì phải có dấu chấm hoặc chấm phẩy trước, không chỉ dấu phẩy.' },
{ type: 'mistake', wrong: 'The test was costly, nonetheless it was worth doing.', right: 'The test was costly; nonetheless, it was worth doing.', why: 'Nonetheless là trạng từ liên kết, cần dấu chấm hoặc chấm phẩy trước nó.' },
{ type: 'mistake', wrong: 'Costs fell, thereby to increase profits.', right: 'Costs fell, thereby increasing profits.', why: 'thereby đi với V-ing, không đi với to V.' },
{ type: 'ielts', text: 'Task 2: Coherence and Cohesion được đánh giá cao khi liên từ đa dạng và chính xác. Nonetheless, thereby, whereby chỉ nên dùng 1 – 2 lần mỗi bài để không lạm dụng.', ex: 'Remote work reduces commuting; [[nonetheless]], it can isolate employees, [[thereby harming]] team spirit.' }
],
[
['The test was costly; ___, it was worth doing.', 'nonetheless', ['hence', 'thereby', 'whereby'], 'Hai mệnh đề đối lập (tốn kém nhưng đáng làm) → nonetheless. hence và thereby chỉ kết quả; whereby không phải trạng từ liên kết.'],
['Costs fell, ___ increasing profits.', 'thereby', ['hence', 'nonetheless', 'whereas'], 'thereby + V-ing diễn tả kết quả trực tiếp. hence không đi với V-ing; nonetheless và whereas sai nghĩa.'],
['The law introduced a scheme ___ landlords must register.', 'whereby', ['thereby', 'hence', 'nonetheless'], 'whereby = theo đó, bằng cách mà, đứng sau danh từ (scheme). Các từ còn lại không có chức năng này.'],
['Demand is rising; ___ the shortage of housing.', 'hence', ['whereby', 'albeit', 'notwithstanding'], 'hence = do đó, dùng cho kết luận ngắn. whereby và albeit không hợp nghĩa; notwithstanding nghĩa là bất chấp.'],
['___ the delays, the project was completed on time.', 'Notwithstanding', ['Nonetheless', 'Thereby', 'Hence'], 'Notwithstanding + N là giới từ = bất chấp. Nonetheless, thereby, hence không đứng trước danh từ theo mẫu này.'],
['The recovery was real, ___ slow.', 'albeit', ['nevertheless', 'whereby', 'thereby'], 'albeit + tính từ = dù chậm; nevertheless cần dấu phẩy và mệnh đề đầy đủ; whereby và thereby không hợp.'],
['Câu nào đúng cả về nghĩa lẫn dấu câu?', 'The test was costly; nonetheless, it was worth doing.', ['The test was costly; hence, it was worth doing.', 'The test was costly; thereby, it was worth doing.', 'The test was costly; whereby, it was worth doing.'], 'Hai ý đối lập (tốn kém nhưng đáng làm) nên dùng nonetheless, đứng sau dấu chấm phẩy và có dấu phẩy theo sau. hence và thereby chỉ kết quả nên sai nghĩa; whereby không phải trạng từ liên kết.'],
['Câu nào đúng?', 'Costs fell, thereby increasing profits.', ['Costs fell, thereby to increase profits.', 'Costs fell, thereby increase profits.', 'Costs fell, thereby increased profits.'], 'thereby + V-ing; các dạng khác dùng to V hoặc động từ chia không đúng mẫu.'],
['Câu nào dùng whereby đúng?', 'It is a system whereby workers share the profits.', ['It is a system whereby the profits.', 'It is a system whereby sharing the profits.', 'It is a system whereby to share workers profits.'], 'whereby cần một mệnh đề đầy đủ phía sau: whereby workers share the profits. Các câu còn lại thiếu chủ ngữ hoặc động từ chia.'],
['Which linker shows CONTRAST?', 'nevertheless', ['hence', 'thereby', 'whereby'], 'nevertheless = tuy nhiên, đối lập. hence và thereby chỉ kết quả; whereby chỉ cách thức, cơ chế.'],
['Which linker shows RESULT?', 'hence', ['nonetheless', 'albeit', 'notwithstanding'], 'hence = do đó. Các từ còn lại chỉ nhượng bộ hoặc đối lập.'],
['Câu nào có nghĩa gần nhất với “Although prices rose, demand held up.”?', 'Prices rose; nevertheless, demand held up.', ['Prices rose; hence, demand held up.', 'Prices rose, thereby demand held up.', 'Prices rose whereby demand held up.'], 'nevertheless diễn tả đối lập cùng nghĩa với although. hence, thereby và whereby không có nghĩa này.'],
['___ the heavy rain, the match went ahead.', 'Notwithstanding', ['Albeit', 'Hence', 'Thereby'], 'Notwithstanding + cụm danh từ = bất chấp. Albeit đi với tính từ; Hence và Thereby chỉ kết quả.']
],
[
{ t: 'fill', q: "The trial was small; ___, the results are promising. (nonetheless / hence)", a: ['nonetheless'], ex: 'Đối lập → nonetheless.' },
{ t: 'fill', q: "The firm outsourced production, ___ cutting its costs. (thereby / hence)", a: ['thereby'], ex: 'thereby + V-ing = kết quả.' },
{ t: 'rewrite', q: "Although the delays were serious, the project was finished on time.", start: 'Notwithstanding', a: ['Notwithstanding the serious delays, the project was finished on time.', 'Notwithstanding the delays, the project was finished on time.'], ex: 'Notwithstanding + danh từ = bất chấp.' },
{ t: 'rewrite', q: "The recovery was slow, but it was real.", start: 'The recovery', a: ['The recovery was real, albeit slow.'], ex: 'albeit + tính từ = dù chậm.' },
{ t: 'rewrite', q: "Demand is rising, so there is a shortage of housing.", start: 'Demand', a: ['Demand is rising; hence the shortage of housing.', 'Demand is rising, hence the shortage of housing.'], ex: 'hence + danh từ = do đó.' },
{ t: 'combine', q: "The law created a scheme. Under it landlords must register.", hint: 'whereby', a: ['The law created a scheme whereby landlords must register.'], ex: 'whereby nối danh từ với mệnh đề nêu cơ chế.' },
{ t: 'error', parts: ['The test was costly,', 'nonetheless', 'it was', 'worth doing.'], w: 0, fix: 'The test was costly;', ex: 'Cần dấu chấm hoặc chấm phẩy trước nonetheless.' },
{ t: 'error', parts: ['Costs fell,', 'thereby', 'to increase', 'profits.'], w: 2, fix: 'increasing', ex: 'thereby + V-ing diễn tả kết quả, không dùng to V.' }
]);

/* A2. May và might: khả năng */
mk('may-might-possibility', 'verbs', 15, 'A2', 'May và might: nói điều có thể xảy ra', 'May and Might for Possibility', '🌦️',
'Dùng may hoặc might + động từ nguyên mẫu để nói điều có thể xảy ra, nhưng chưa chắc. Might hơi kém chắc hơn may một chút. Phủ định là may not / might not, không dùng cho điều bị cấm.',
[
{ type: 'formula', rows: [
{ label: 'Khẳng định: may / might + V', parts: [ { t: 'S', c: 'subj' }, { t: 'may / might', c: 'aux' }, { t: 'V', c: 'verb' } ], ex: 'It [[may rain]] tonight. I [[might go]] out later.' },
{ label: 'Phủ định: may not / might not + V', parts: [ { t: 'S', c: 'subj' }, { t: 'may not / might not', c: 'aux' }, { t: 'V', c: 'verb' } ], ex: 'She [[might not come]] to the party.' },
{ label: 'Câu hỏi nên dùng Do you think … ? hoặc Could … ?', parts: [ { t: 'Do you think', c: 'adv' }, { t: 'S', c: 'subj' }, { t: 'will / may', c: 'aux' }, { t: 'V', c: 'verb' } ], ex: '[[Do you think]] it will rain?' }
] },
{ type: 'uses', items: [
{ title: 'Kế hoạch chưa chắc', ex: 'I [[might visit]] my aunt this weekend.', vi: 'Có thể cuối tuần này tôi sẽ thăm dì.' },
{ title: 'Dự đoán thời tiết hoặc sự việc', ex: 'It [[may snow]] tomorrow, so take a coat.', vi: 'Ngày mai có thể có tuyết, nên mang áo khoác.' },
{ title: 'Lý do có thể', ex: 'He [[may be]] at work. He [[might not hear]] the phone.', vi: 'Có thể anh ấy đang ở chỗ làm. Có thể anh ấy không nghe điện thoại.' }
] },
{ type: 'table', head: ['Câu', 'Ý nghĩa'], rows: [
['It may rain.', 'Có thể trời mưa (khá có khả năng).'],
['It might rain.', 'Có thể trời mưa (ít chắc hơn).'],
['It will rain.', 'Chắc chắn trời mưa.'],
['It may not rain.', 'Có thể trời không mưa.']
] },
{ type: 'tip', text: 'Maybe (một từ) là trạng từ đứng đầu câu: Maybe it will rain. May be (hai từ) là động từ: It may be cold tomorrow. Sau may / might luôn là động từ nguyên mẫu, không có to.' },
{ type: 'mistake', wrong: 'She may to come tomorrow.', right: 'She may come tomorrow.', why: 'Sau may luôn là động từ nguyên mẫu, không có to.' },
{ type: 'mistake', wrong: 'He mays be late.', right: 'He may be late.', why: 'may không thêm -s ở ngôi thứ ba.' }
],
[
['It ___ rain this evening, so take an umbrella.', 'may', ['mays', 'may to', 'is may'], 'may + V nguyên mẫu, không chia -s hay thêm to. mays, may to và is may đều sai.'],
['I ___ go out tonight, but I am not sure.', 'might', ['will', 'must', 'am'], 'Câu nói chưa chắc chắn nên dùng might. will quá chắc chắn; must là bắt buộc; am không hợp ngữ pháp.'],
['She ___ come to the party. She is very busy.', 'might not', ['is not might', 'not might', 'might no'], 'Phủ định: might not + V. Các dạng còn lại sai trật tự hoặc thiếu not.'],
['Câu nào đúng?', 'He may be at work now.', ['He mays be at work now.', 'He may is at work now.', 'He may to be at work now.'], 'may + be (V nguyên mẫu); không thêm -s, không chia is và không có to.'],
['Câu nào nghĩa là “Có thể ngày mai trời có mưa”?', 'It may rain tomorrow.', ['It must rain tomorrow.', 'It does rain tomorrow.', 'It is rain tomorrow.'], 'may diễn tả khả năng. must là bắt buộc hoặc suy luận chắc; does và is không đúng cấu trúc.'],
['Câu nào KHÔNG đúng ngữ pháp?', 'She may to leave early.', ['She may leave early.', 'She might leave early.', 'She may not leave early.'], 'Sau may luôn là động từ nguyên mẫu không to, nên She may to leave sai. Ba câu còn lại đúng: may / might / may not + V.'],
['___ it will snow tomorrow. (một từ)', 'Maybe', ['May be', 'Might be', 'Mayby'], 'Maybe (một từ) là trạng từ = có lẽ, đứng đầu câu. May be (hai từ) là động từ nên không đứng đầu câu như vậy.'],
['Anna isn’t here. She ___ sick.', 'may be', ['maybe', 'is may', 'mays be'], 'may be (hai từ) = có thể là. maybe là trạng từ, cần đi với chủ ngữ + động từ sau nó; hai dạng còn lại sai.'],
['Câu nào ít chắc chắn nhất?', 'It might rain.', ['It will rain.', 'It is raining.', 'It rains.'], 'might là mức chắc chắn thấp nhất. will, is raining và rains diễn tả điều chắc chắn hoặc đang xảy ra.'],
['Câu nào đúng?', 'They might not know the answer.', ['They might not to know the answer.', 'They not might know the answer.', 'They might do not know the answer.'], 'Phủ định: might not + V. Không dùng to hay đảo not trước might.'],
['They ___ be late because of the traffic.', 'may', ['mays', 'can to', 'might to'], 'may + V nguyên mẫu. Các dạng còn lại thêm -s hoặc to, đều sai.'],
['Which sentence expresses a plan that is NOT sure?', 'I might travel to Japan next year.', ['I will travel to Japan next year.', 'I am travelling to Japan next year.', 'I have travelled to Japan next year.'], 'Chỉ might diễn tả kế hoạch chưa chắc. Ba câu còn lại là chắc chắn hoặc sai thì.']
],
[
{ t: 'fill', q: "It ___ rain tomorrow, so take a coat. (may / will)", a: ['may'], ex: 'Dự đoán chưa chắc → may.' },
{ t: 'fill', q: "I ___ not go to the party. I feel tired. (might)", a: ['might'], ex: 'Phủ định: might not + V nguyên mẫu.' },
{ t: 'rewrite', q: "Perhaps she will come to the party.", start: 'She', a: ['She may come to the party.', 'She might come to the party.'], ex: 'Perhaps + will → may / might + V (có thể).' },
{ t: 'rewrite', q: "Maybe he is at home.", start: 'He', a: ['He may be at home.', 'He might be at home.'], ex: 'Maybe (có lẽ) → may / might + be.' },
{ t: 'combine', q: "I'm not sure. I will go out tonight.", hint: 'might', a: ['I might go out tonight.'], ex: 'Chưa chắc chắn → might.' },
{ t: 'error', parts: ['She', 'may to', 'come', 'tomorrow.'], w: 1, fix: 'may', ex: 'Sau may không có to.' },
{ t: 'error', parts: ['He', 'mays', 'be', 'late.'], w: 1, fix: 'may', ex: 'may không thêm -s.' }
]);

})(typeof self !== 'undefined' ? self : this);
