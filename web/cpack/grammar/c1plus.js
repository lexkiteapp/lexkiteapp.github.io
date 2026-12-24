/* Ngữ pháp – Bài C1 bổ sung, phần 1 (tự biên soạn): bị động nâng cao, động từ tường thuật thể hiện quan điểm,
   mệnh đề quan hệ với lượng từ, nhượng bộ nâng cao, tình thái tinh tế. Điểm ngữ pháp: content/framework/grammar-inventory.json (lessons). */
(function (g) {
const G = g.GRAMMAR = g.GRAMMAR || [];
// Q(câu, đáp án đúng, [3 phương án sai], lời giải, nhóm): đặt đáp án đúng ở vị trí xoay vòng 0-3 để các vị trí cân bằng (nhóm = số thứ tự trong bài)
const Q = (q, right, wrong, explain, k) => { const pos = (k * 3 + (k >> 2)) % 4, options = wrong.slice(); options.splice(pos, 0, right); return { q, options, answer: pos, explain }; };
// Nhiệm vụ tự đặt câu cuối bài (t: 'own'): chấm bằng GRAMMAR_CHECK (check.js)
const OWN = {
'passive-advanced-c1': [
{ t: 'rewrite', q: "The council sent the residents a warning letter.", start: 'The residents', a: ['The residents were sent a warning letter.'], ex: 'Lấy người nhận làm chủ ngữ: were sent + tân ngữ vật.' },
{ t: 'own', q: "Write a sentence about something that happened to you or a friend, using get + past participle.", hint: "My … got + V3", a: ["My bike got stolen outside the library last week."], ex: "get-passive: got + V3 (stolen, lost, fined) diễn tả sự cố xảy đến với chủ ngữ, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Write a sentence about a famous place or object, using is believed / is said + to have been + V3.", hint: "X is believed to have been built …", a: ["The palace is believed to have been built in the fifteenth century."], ex: "Bị động tường thuật: is believed to have been + V3 cho việc đã xảy ra trước và vật bị tác động, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'reporting-stance-c1': [
{ t: 'rewrite', q: "The minister said he would not resign, despite the pressure.", start: 'The minister', a: ['The minister maintained that he would not resign, despite the pressure.', 'The minister insisted that he would not resign, despite the pressure.'], ex: 'maintain / insist that… = giữ vững lập trường dù bị phản đối.' },
{ t: 'own', q: "Report an opinion you doubt, using a reporting verb that keeps your distance (claim, allege, purport).", hint: "The company claims that …", a: ["The company claims that its tablet can improve memory in a week."], ex: "claim / allege / purport giữ khoảng cách với nhận định chưa kiểm chứng, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Write a sentence in which an author admits a weakness in a study, using concede or acknowledge.", hint: "The author concedes that …", a: ["The author concedes that the sample was too small."], ex: "concede / acknowledge that… = thừa nhận hạn chế rồi mới phản biện, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'relative-quantifiers-c1': [
{ t: 'combine', q: "The company hired forty workers. Most of them had no experience.", hint: 'most of whom', a: ['The company hired forty workers, most of whom had no experience.'], ex: 'most of whom nối hai câu thành một mệnh đề quan hệ.' },
{ t: 'own', q: "Write a sentence about a group of people, using all / most / some of whom.", hint: "I know N + most of whom + V", a: ["My class has thirty students, most of whom live near the school."], ex: "Danh từ chỉ người + dấu phẩy + most of whom + động từ, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Comment on a whole event with a clause that begins with which (after a comma).", hint: "Event, which + verb + …", a: ["The train was cancelled, which meant that I missed my interview."], ex: "which nhận xét cả sự việc trước dấu phẩy, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'concessive-advanced-c1': [
{ t: 'rewrite', q: "Although she is talented, she is very modest.", start: 'Talented', a: ['Talented as she is, she is very modest.', 'Talented though she is, she is very modest.'], ex: 'Adj + as / though + S + V; vẫn dùng is.' },
{ t: 'own', q: "Concede a point and then disagree, using Much as + S + V.", hint: "Much as I … , I …", a: ["Much as I enjoy cities, I prefer living in the countryside."], ex: "Much as + S + V thừa nhận một điều rồi chuyển sang quan điểm của bạn, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Write a sentence with However + adjective / adverb + S + V.", hint: "However hard / carefully …", a: ["However carefully I plan, something unexpected always happens."], ex: "However + trạng từ / tính từ + S + V = dù … đến đâu, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
'modal-nuance-c1': [
{ t: 'combine', q: "The lake will almost certainly freeze tonight. The temperature is falling fast.", hint: 'bound to', a: ['The lake is bound to freeze tonight because the temperature is falling fast.', 'The lake is bound to freeze tonight as the temperature is falling fast.', 'The lake is bound to freeze tonight, since the temperature is falling fast.'], ex: 'be bound to + V = gần như chắc chắn, có căn cứ.' },
{ t: 'own', q: "Make a confident prediction about your city or country using be bound to.", hint: "… is / are bound to …", a: ["Rents in my city are bound to rise again next year."], ex: "be bound to + V = gần như chắc chắn, nên dùng đúng mẫu này để câu tự đặt được chấm." },
{ t: 'own', q: "Describe who might gain or lose from a change, using stand to.", hint: "… stand(s) to gain / lose …", a: ["Small shops stand to lose customers if the mall opens."], ex: "stand to + gain / lose = có nguy cơ hoặc cơ hội, nên dùng đúng mẫu này để câu tự đặt được chấm." },
],
};
// Lời giải phải nêu đáp án hoặc lý do (learnability: phản hồi "vì sao"): thiếu thì nối đáp án đúng vào cuối
const WHY = /vì|because|→|nên|do |khi |dùng|là /;
const fixQ = q => { const l = q.explain.toLowerCase(); return [q.options[q.answer], ...q.options].some(k => l.includes(String(k).toLowerCase().trim().slice(0, 24))) || WHY.test(l) ? q : Object.assign(q, { explain: q.explain + ' Vì vậy đáp án đúng là "' + q.options[q.answer] + '".' }); };
const fixD = d => { if (d.ex.length < 40) d.ex += ' Ghi nhớ mẫu này khi tự viết câu.'; const l = d.ex.toLowerCase(); return [].concat(d.a || []).some(k => l.includes(String(k).toLowerCase().trim().slice(0, 24))) || WHY.test(l) ? d : ([].concat(d.a)[0] === undefined ? d : Object.assign(d, { ex: d.ex + ' Vì vậy đáp án mẫu là: ' + [].concat(d.a)[0] })); };
const mk = (id, order, title, en, emoji, summary, blocks, quiz, drills) => G.push({ id, unit: 'academic', order, title, en, level: 'C1', emoji, summary, blocks, quiz: quiz.map((x, i) => fixQ(Q(x[0], x[1], x[2], x[3], i + order))), drills: drills.concat(OWN[id] || []).map(fixD) });

/* C1-1. Bị động nâng cao */
mk('passive-advanced-c1', 14, 'Bị động nâng cao: get, hai tân ngữ, to have been V3', 'Advanced Passive Structures', '🔁',
'Ở C1, bị động không chỉ là be + V3: còn có get-passive, bị động với hai tân ngữ, bị động tường thuật với nguyên mẫu hoàn thành (to have been V3) và dạng being / having been V3 sau giới từ, động từ.',
[
{ type: 'formula', rows: [
{ label: 'get + V3 (bị động đời thường, hay nói về sự cố, thay đổi)', parts: [ { t: 'S', c: 'subj' }, { t: 'get / got', c: 'aux' }, { t: 'V3', c: 'verb' } ], ex: 'Two of the climbers [[got trapped]] when the weather turned.' },
{ label: 'Động từ hai tân ngữ: lấy người hoặc vật làm chủ ngữ', parts: [ { t: 'Người / Vật', c: 'subj' }, { t: 'was given / sent / offered', c: 'aux' }, { t: 'vật / người', c: 'obj' } ], ex: 'She [[was offered]] a post in Geneva. A post [[was offered to]] her.' },
{ label: 'Bị động tường thuật: be said / believed / known + to V', parts: [ { t: 'S', c: 'subj' }, { t: 'is believed', c: 'aux' }, { t: 'to have been V3', c: 'verb' } ], ex: 'The vase [[is thought to have been made]] in the 1700s.' },
{ label: 'Sau giới từ / động từ: being V3, having been V3', parts: [ { t: 'enjoy / resent / without', c: 'adv' }, { t: 'being / having been', c: 'aux' }, { t: 'V3', c: 'verb' } ], ex: 'Nobody likes [[being kept]] waiting. [[Having been warned]], he took the other route.' }
] },
{ type: 'uses', items: [
{ title: 'Nhấn mạnh sự việc xảy đến với chủ ngữ (get-passive)', ex: 'My laptop [[got stolen]] on the train.', vi: 'Máy tính của tôi bị trộm trên tàu.' },
{ title: 'Giữ chủ đề của đoạn văn ở đầu câu (hai tân ngữ)', ex: 'The winners [[were awarded]] a trophy and a cash prize.', vi: 'Những người thắng cuộc được trao một chiếc cúp và tiền thưởng.' },
{ title: 'Nói về điều ai cũng tin mà không nêu nguồn', ex: 'The company [[is understood to have been]] in talks with a rival.', vi: 'Người ta hiểu rằng công ty đã đàm phán với một đối thủ.' },
{ title: 'Nguyên mẫu chủ động hoàn thành: người làm chính là chủ ngữ', ex: 'The minister [[is said to have resigned]] over the scandal.', vi: 'Bộ trưởng được cho là đã từ chức vì vụ bê bối.' }
] },
{ type: 'table', head: ['Tình huống', 'Cấu trúc đúng'], rows: [
['Sự việc xảy ra cùng lúc với lời nói', 'He is believed to be abroad. (to + V)'],
['Sự việc xảy ra trước lời nói, chủ ngữ làm việc đó', 'He is believed to have left the country. (to have + V3)'],
['Sự việc xảy ra trước lời nói, chủ ngữ bị tác động', 'The painting is believed to have been stolen. (to have been + V3)'],
['It + bị động + that-clause', 'It is rumoured that the CEO will step down.']
] },
{ type: 'tip', text: 'Nội động từ (happen, occur, appear, arrive, last, belong) không có bị động. Chỉ động từ ngoại động (cần tân ngữ) mới chuyển được: The accident happened (không nói “was happened”).' },
{ type: 'mistake', wrong: 'The mayor is understood to have informed in advance.', right: 'The mayor is understood to have been informed in advance.', why: 'Thị trưởng là người được báo tin (bị tác động) nên cần nguyên mẫu hoàn thành bị động: to have been + V3.' },
{ type: 'mistake', wrong: 'My brother was got fined for parking illegally.', right: 'My brother got fined for parking illegally.', why: 'get-passive dùng get + V3, không thêm was/were trước get.' },
{ type: 'ielts', text: 'Trong Task 2 và Task 1 mô tả quy trình, bị động giúp văn khách quan, còn It is widely believed that… hoặc X is thought to have V3 là cách nêu quan điểm chung mà không cần nguồn cụ thể.', ex: 'The first coins [[are believed to have been minted]] in Lydia around 600 BCE.' }
],
[
['The ancient manuscript is believed ___ in the twelfth century.', 'to have been written', ['to write', 'to be writing', 'having written'], 'Bản thảo là vật được viết và việc viết xảy ra trước lúc nói → to have been written (nguyên mẫu hoàn thành bị động). "to write" mang nghĩa chủ động; "to be writing" là tiếp diễn; "having written" không đi sau is believed.'],
['Two of the climbers ___ stranded when the weather turned.', 'got', ['were got', 'had got', 'getting'], 'get-passive = get + V3: got stranded (bị mắc kẹt). "were got" thừa trợ động từ; "had got" đổi trình tự thời gian; "getting" không có động từ chia.'],
['A generous scholarship ___ to her by the committee.', 'was awarded', ['awarded', 'was awarding', 'had awarding'], 'Chủ ngữ A scholarship là vật được trao nên dùng bị động was awarded to her. "awarded" thiếu be; "was awarding" là chủ động tiếp diễn; "had awarding" sai dạng.'],
['He resents ___ as a beginner.', 'being treated', ['to treat', 'treating', 'to be treat'], 'resent + V-ing; vì anh ta là người bị đối xử nên dùng dạng bị động being treated. "treating" là chủ động (anh ta đối xử), "to treat" sai mẫu, "to be treat" sai dạng.'],
['___ the evidence, the minister resigned the same afternoon.', 'Having been shown', ['Having shown', 'Been shown', 'To have shown'], 'Bộ trưởng là người được cho xem bằng chứng, xảy ra trước khi từ chức → Having been shown. "Having shown" nói bộ trưởng đã đưa bằng chứng; "Been shown" thiếu having; "To have shown" sai nghĩa mục đích.'],
['The suspect is said ___ the country before the investigation began.', 'to have left', ['to have been left', 'to leave', 'leaving'], 'leave ở đây là hành động của nghi phạm (chủ động) và xảy ra trước → to have left. "to have been left" biến thành bị động sai nghĩa; "to leave" không thể hiện việc đã xảy ra trước; "leaving" sai mẫu.'],
['The bridge is expected ___ by next spring.', 'to be completed', ['to complete', 'to have completed', 'completing'], 'Cầu là vật được hoàn thành, việc xảy ra trong tương lai → to be completed. "to complete" chủ động; "to have completed" chỉ việc đã xong; "completing" sai mẫu sau expect.'],
['It ___ that the company will merge with a rival.', 'is rumoured', ['rumours', 'is rumouring', 'has rumoured'], 'Mẫu It + bị động + that-clause: It is rumoured that… (có tin đồn rằng). Các dạng chủ động không có chủ thể hợp lý và rumour ít khi đi với chủ ngữ It.'],
['Nobody likes ___ the news second-hand.', 'being told', ['to tell', 'telling', 'been told'], 'like + V-ing; người nghe là người được báo → being told. "telling" nghĩa là tự đi báo; "to tell" không hợp nghĩa; "been told" thiếu being.'],
['Câu nào đúng?', 'The mayor is understood to have been informed in advance.', ['The mayor is understood to have informed in advance.', 'The mayor understood to have been informed in advance.', 'The mayor is understood having been informed in advance.'], 'Thị trưởng được báo tin trước → to have been informed. Các câu sai: thiếu is; dùng having been sau understood (phải là to have been); dùng sai chủ động.'],
['Câu nào đúng?', 'My brother got fined for parking illegally.', ['My brother was got fined for parking illegally.', 'My brother got fine for parking illegally.', 'My brother got fining for parking illegally.'], 'get-passive = got + fined (V3). "was got" thừa be; "got fine" dùng danh từ; "got fining" dùng V-ing, nên chỉ câu dùng got fined đúng.'],
['Câu nào có nghĩa gần nhất với “People believe the dam was built illegally.”?', 'The dam is believed to have been built illegally.', ['The dam is believed to be built illegally.', 'The dam believes to have been built illegally.', 'The dam is believed to build illegally.'], 'Hành động xây xảy ra trước lúc "believe" và đập là vật được xây → to have been built. "to be built" mang nghĩa hiện tại/tương lai; hai phương án còn lại sai chủ thể hoặc thể.'],
['Động từ nào KHÔNG dùng được ở dạng bị động?', 'happen', ['build', 'consider', 'ask'], 'happen là nội động từ (không có tân ngữ) nên không có bị động: không nói "was happened". build, consider, ask là ngoại động từ nên chuyển bị động được.'],
['Employees who ___ promoted this year will receive a bonus.', 'get', ['are get', 'getting', 'will got'], 'Trong mệnh đề quan hệ, get-passive không cần be: who get promoted = những người được thăng chức (get-passive hiện tại). "are get" và "will got" sai dạng; "getting" thiếu động từ chia.']
],
[
{ t: 'verb', q: "The city hall ___ in 1895 and rebuilt after the fire. (believe / build – dùng bị động tường thuật)", a: ['is believed to have been built'], ex: 'Sự việc xảy ra trước hiện tại và vật bị tác động → is believed to have been built.' },
{ t: 'fill', q: "Three of the hikers ___ lost in the fog and had to be rescued.", a: ['got'], ex: 'get-passive: got lost (bị lạc) – sự cố xảy đến với chủ ngữ.' },
{ t: 'rewrite', q: "People say that the explorer discovered the island in 1642.", start: 'The explorer', a: ['The explorer is said to have discovered the island in 1642.'], ex: 'Nghe thấy ở hiện tại, sự kiện trước đó, chủ ngữ làm việc → is said to have + V3.' },
{ t: 'rewrite', q: "They offered Maria a job in Lisbon.", start: 'Maria', a: ['Maria was offered a job in Lisbon.'], ex: 'Lấy người nhận làm chủ ngữ: was offered + tân ngữ vật.' },
{ t: 'rewrite', q: "They gave a prize to the youngest competitor.", start: 'A prize', a: ['A prize was given to the youngest competitor.'], ex: 'Lấy vật làm chủ ngữ: was given to + người nhận.' },
{ t: 'combine', q: "The workers were not paid for months. They went on strike.", hint: 'Having been …', a: ['Having not been paid for months, the workers went on strike.', 'Not having been paid for months, the workers went on strike.'], ex: 'Hành động bị tác động xảy ra trước → (Not) having been + V3 làm vế đầu.' },
{ t: 'error', parts: ['The accident', 'was happened', 'late at night', 'on the motorway.'], w: 1, fix: 'happened', ex: 'happen là nội động từ, không có bị động.' },
{ t: 'error', parts: ['The statue', 'is believed', 'to have stolen', 'last winter.'], w: 2, fix: 'to have been stolen', ex: 'Tượng là vật bị tác động → to have been stolen.' },
{ t: 'error', parts: ['She', 'was got', 'promoted', 'last month.'], w: 1, fix: 'got', ex: 'get-passive dùng got + V3, không thêm was.' }
]);

/* C1-2. Động từ tường thuật thể hiện quan điểm */
mk('reporting-stance-c1', 15, 'Động từ tường thuật thể hiện quan điểm', 'Reporting Verbs that Show Stance', '🗣️',
'Khi trích dẫn nguồn, động từ tường thuật cho người đọc biết mức độ đồng tình của bạn: claim và allege tạo khoảng cách; point out và demonstrate xác nhận; concede và acknowledge cho thấy người viết nhượng bộ có chủ ý.',
[
{ type: 'scale', caption: 'Mức độ tán thành của người viết với nhận định được trích', items: [ { t: 'allege / purport / pretend (nghi ngờ)', v: 5 }, { t: 'claim / assert / maintain', v: 30 }, { t: 'suggest / propose / argue', v: 50 }, { t: 'state / report / observe', v: 70 }, { t: 'acknowledge / concede / admit', v: 80 }, { t: 'demonstrate / show / prove / point out', v: 95 } ] },
{ type: 'formula', rows: [
{ label: 'Động từ + that-clause', parts: [ { t: 'The author', c: 'subj' }, { t: 'concedes / contends / maintains', c: 'verb' }, { t: 'that', c: 'adv' }, { t: 'S + V', c: 'obj' } ], ex: 'The author [[concedes that]] the sample was small.' },
{ label: 'Động từ + to V (chỉ nhận định gắn với chủ ngữ)', parts: [ { t: 'S', c: 'subj' }, { t: 'claims / purports', c: 'verb' }, { t: 'to V', c: 'verb' } ], ex: 'The product [[purports to reduce]] stress in a week.' },
{ label: 'Động từ + danh từ (nội dung)', parts: [ { t: 'S', c: 'subj' }, { t: 'acknowledges / questions', c: 'verb' }, { t: 'the extent / validity of N', c: 'obj' } ], ex: 'She [[questions the validity of]] the data.' },
{ label: 'Bị động khách quan + nguồn', parts: [ { t: 'It', c: 'subj' }, { t: 'has been claimed / conceded', c: 'aux' }, { t: 'that', c: 'adv' }, { t: 'S + V', c: 'obj' } ], ex: '[[It has been conceded that]] the policy had flaws.' }
] },
{ type: 'uses', items: [
{ title: 'Tạo khoảng cách với nhận định chưa kiểm chứng', ex: 'The firm [[claims]] its device is safe, but no study confirms it.', vi: 'Công ty khẳng định thiết bị an toàn, nhưng chưa nghiên cứu nào xác nhận.' },
{ title: 'Xác nhận điều có bằng chứng', ex: 'The study [[demonstrates]] that regular sleep improves memory.', vi: 'Nghiên cứu chứng minh ngủ đều đặn cải thiện trí nhớ.' },
{ title: 'Nhượng bộ một phần trước khi phản biện', ex: 'The authors [[acknowledge]] the limits of their survey, yet argue that the trend is clear.', vi: 'Các tác giả thừa nhận hạn chế của khảo sát nhưng vẫn cho rằng xu hướng rõ ràng.' },
{ title: 'Nhấn mạnh điều người khác bỏ sót', ex: 'The report [[points out that]] rural clinics are chronically understaffed.', vi: 'Báo cáo chỉ ra rằng các trạm y tế nông thôn thiếu nhân lực triền miên.' }
] },
{ type: 'table', head: ['Động từ', 'Sắc thái và mẫu câu'], rows: [
['claim / allege', 'Nghi ngờ; allege thường dùng với tố cáo chưa chứng minh. He is alleged to have lied.'],
['concede / acknowledge', 'Thừa nhận điểm yếu của mình hoặc của lập luận. She concedes that costs will rise.'],
['contend / maintain', 'Giữ vững lập trường dù bị phản đối. The firm maintains that it acted lawfully.'],
['point out / demonstrate', 'Người viết tin điều này đúng. The data demonstrate a clear link.']
] },
{ type: 'tip', text: 'suggest và recommend KHÔNG đi với to V. Dùng suggest + that-clause / V-ing: She suggested that we leave / suggested leaving early (không nói suggested us to leave).' },
{ type: 'mistake', wrong: 'The report demonstrates that maybe prices might rise.', right: 'The report suggests that prices may rise.', why: 'demonstrate mang sắc thái chắc chắn, không đi cùng nhận định dè dặt. Dùng suggest để khớp với may.' },
{ type: 'mistake', wrong: 'The author recommended me to read the first chapter.', right: 'The author recommended that I read the first chapter.', why: 'recommend không đi với tân ngữ + to V; dùng that-clause hoặc recommend + V-ing.' },
{ type: 'ielts', text: 'Trong Reading, câu hỏi YES / NO / NOT GIVEN xoay quanh quan điểm của tác giả; chú ý claim, concede, contend để biết tác giả đồng tình hay chỉ trích dẫn. Trong Writing Task 2, dùng concede / acknowledge để nhượng bộ trước khi nêu quan điểm chính.', ex: 'While critics [[contend that]] online courses lack rigour, supporters [[point out that]] completion rates are rising.' }
],
[
['The company ___ that its battery lasts a week, but independent tests found only three days.', 'claims', ['demonstrates', 'proves', 'shows'], 'Phần sau (but … only three days) cho thấy người viết không tin → dùng claims (khẳng định chưa kiểm chứng). demonstrates, proves, shows đều xác nhận điều đúng, mâu thuẫn với but.'],
['The author ___ that the sample was small, yet insists the findings are reliable.', 'concedes', ['alleges', 'pretends', 'purports'], 'concede = thừa nhận điểm yếu rồi tiếp tục phản biện (yet insists). alleges và pretends mang nghĩa nghi ngờ nguồn; purports đi với to V.'],
['The product ___ to reduce wrinkles in a fortnight.', 'purports', ['concedes', 'demonstrates', 'acknowledges'], 'purport + to V = tự nhận (thường không đáng tin). concede / acknowledge đi với that-clause hoặc danh từ; demonstrate chỉ điều đã được chứng minh.'],
['She ___ that I leave before the storm arrived.', 'suggested', ['recommended me', 'persuaded', 'told'], 'suggest + that + S + V (nguyên mẫu): suggested that I leave. recommended me, persuaded và told cần tân ngữ + to V (told me to leave), không đi với that I leave theo nghĩa này.'],
['It is ___ that the former director falsified the accounts, but no charges have been made.', 'alleged', ['demonstrated', 'acknowledged', 'conceded'], 'No charges have been made → cáo buộc chưa được chứng minh nên dùng alleged. demonstrated là đã chứng minh; acknowledged và conceded là thừa nhận.'],
['The report ___ out that rural clinics are chronically understaffed.', 'points', ['pretends', 'claims', 'alleges'], 'Cụm point out that… (chỉ ra rằng) không dùng với động từ khác. claims và alleges không đi với out.'],
['Critics ___ that the policy ignores the poorest households.', 'contend', ['concede', 'acknowledge', 'admit'], 'contend = lập luận mạnh để phản đối. concede, acknowledge, admit đều là thừa nhận điểm yếu của chính mình, không hợp với việc phê phán người khác.'],
['Câu nào đúng?', 'The author recommended that I read the first chapter.', ['The author recommended me to read the first chapter.', 'The author recommended me reading the first chapter.', 'The author recommended that I to read the first chapter.'], 'recommend + that + S + V (nguyên mẫu). Không dùng tân ngữ + to V hay tân ngữ + V-ing, cũng không thêm to sau that I.'],
['Động từ nào thể hiện người viết CHẮC CHẮN điều được nói là đúng?', 'demonstrate', ['allege', 'purport', 'claim'], 'demonstrate = chứng minh bằng bằng chứng. allege, purport, claim đều giữ khoảng cách với nhận định.'],
['The minister ___ the extent of the damage, but refused to resign.', 'acknowledged', ['alleged', 'purported', 'pretended'], 'acknowledge + danh từ (extent) = thừa nhận mức độ. alleged và purported đi với that-clause / to V theo nghĩa nghi ngờ; pretended không hợp với extent.'],
['The firm ___ that it acted lawfully, despite the evidence against it.', 'maintains', ['concedes', 'demonstrates', 'acknowledges'], 'maintain = khẳng định giữ nguyên lập trường dù bị phản bác (despite the evidence). concede, demonstrate và acknowledge hàm ý chấp nhận hoặc xác nhận.'],
['Câu nào dùng động từ tường thuật phù hợp nhất cho một nhận định chưa có bằng chứng?', 'The manager allegedly broke the rules.', ['The manager demonstrated breaking the rules.', 'The manager acknowledged to break the rules.', 'The manager pointed out breaking the rules.'], 'allegedly giữ khoảng cách với cáo buộc. Các câu còn lại hoặc xác nhận chắc chắn (demonstrated, pointed out) hoặc sai mẫu (acknowledged to break).'],
['She ___ the validity of the data, so she ran the test again.', 'questioned', ['conceded', 'acknowledged', 'maintained'], 'question + danh từ = nghi ngờ tính xác thực; hợp với việc chạy lại thử nghiệm. conceded, acknowledged, maintained không mang nghĩa nghi ngờ.'],
['___ that exercise lowers stress has been demonstrated in several trials.', 'The claim', ['It is claimed', 'Claiming', 'To claim'], 'Cần một cụm danh từ làm chủ ngữ cho has been demonstrated → The claim that… (danh từ + mệnh đề đồng vị). "It is claimed" là một câu hoàn chỉnh; Claiming và To claim không làm chủ ngữ phù hợp ở đây.']
],
[
{ t: 'fill', q: "The author ___ that the study had limits, but argued that the trend was clear. (concede)", a: ['conceded'], ex: 'concede that… = thừa nhận hạn chế rồi vẫn giữ lập luận.' },
{ t: 'verb', q: "Opponents ___ that the law will harm small firms. (contend)", a: ['contend'], ex: 'Chủ ngữ số nhiều, hiện tại đơn → contend.' },
{ t: 'rewrite', q: "The firm says its software is secure, but nobody has checked it.", start: 'The firm', a: ['The firm claims its software is secure, but nobody has checked it.', 'The firm claims that its software is secure, but nobody has checked it.'], ex: 'claim giữ khoảng cách với nhận định chưa kiểm chứng.' },
{ t: 'rewrite', q: "People say that the senator took bribes, but nothing has been proved.", start: 'The senator', a: ['The senator is alleged to have taken bribes, but nothing has been proved.', 'The senator is said to have taken bribes, but nothing has been proved.'], ex: 'Cáo buộc chưa chứng minh → is alleged to have + V3.' },
{ t: 'rewrite', q: "The researchers admit that their sample was small.", start: 'The researchers', a: ['The researchers concede that their sample was small.', 'The researchers acknowledge that their sample was small.'], ex: 'concede / acknowledge là cách thừa nhận trang trọng hơn admit.' },
{ t: 'combine', q: "The report shows the problem. The report does not offer a solution.", hint: 'points out … but', a: ['The report points out the problem but does not offer a solution.', 'The report points out the problem, but it does not offer a solution.'], ex: 'point out + danh từ: chỉ ra một vấn đề mà người khác ít để ý.' },
{ t: 'error', parts: ['The consultant', 'suggested me', 'reduce', 'the budget.'], w: 1, fix: 'suggested that I', ex: 'suggest không đi với tân ngữ + to V; dùng suggested that I reduce.' },
{ t: 'error', parts: ['The report', 'demonstrates maybe', 'that wages', 'have fallen.'], w: 1, fix: 'suggests', ex: 'demonstrate là khẳng định chắc chắn, không đi với maybe; dùng suggests.' }
]);

/* C1-3. Mệnh đề quan hệ với lượng từ */
mk('relative-quantifiers-c1', 16, 'Mệnh đề quan hệ với lượng từ và which chỉ cả mệnh đề', 'Quantifier Relative Clauses and Sentential Which', '🧷',
'Mệnh đề quan hệ không xác định có thể bắt đầu bằng lượng từ + of which / of whom (most of which, some of whom, none of whom). Which sau dấu phẩy còn có thể nhận xét cả mệnh đề trước, rất hữu ích để bình luận trong bài viết.',
[
{ type: 'formula', rows: [
{ label: 'Lượng từ + of whom (chỉ người)', parts: [ { t: 'N,', c: 'obj' }, { t: 'all / some / none of whom', c: 'adv' }, { t: 'V', c: 'verb' } ], ex: 'He has three sisters, [[all of whom]] are doctors.' },
{ label: 'Lượng từ + of which (chỉ vật)', parts: [ { t: 'N,', c: 'obj' }, { t: 'most / several / neither of which', c: 'adv' }, { t: 'V', c: 'verb' } ], ex: 'The firm sells forty products, [[most of which]] are made locally.' },
{ label: 'which nhận xét cả mệnh đề', parts: [ { t: 'Mệnh đề,', c: 'obj' }, { t: 'which', c: 'adv' }, { t: 'V / be', c: 'verb' } ], ex: 'She arrived two hours late, [[which]] annoyed everyone.' },
{ label: 'Cụm danh từ + of which / whose', parts: [ { t: 'N,', c: 'obj' }, { t: 'the name / the cost of which', c: 'adv' }, { t: 'V', c: 'verb' } ], ex: 'The scheme, [[the cost of which]] was never published, was abandoned.' }
] },
{ type: 'uses', items: [
{ title: 'Thêm thông tin về một phần của nhóm', ex: 'Fifty students applied, [[twelve of whom]] were offered places.', vi: 'Năm mươi sinh viên nộp đơn, trong đó mười hai người được nhận.' },
{ title: 'Bình luận cả sự việc vừa nêu', ex: 'The train was cancelled, [[which meant that]] we missed the flight.', vi: 'Chuyến tàu bị hủy, điều đó có nghĩa là chúng tôi lỡ chuyến bay.' },
{ title: 'Viết gọn thay hai câu ngắn', ex: 'The museum holds 3,000 paintings, [[few of which]] are on display.', vi: 'Bảo tàng có 3.000 bức tranh, nhưng rất ít bức được trưng bày.' },
{ title: 'Ghi nhận mức độ trong văn học thuật', ex: 'Several measures were tested, [[none of which]] proved effective.', vi: 'Nhiều biện pháp được thử nghiệm, không biện pháp nào hiệu quả.' }
] },
{ type: 'table', head: ['Mẫu', 'Ví dụ'], rows: [
['all / both / each of whom', 'The guests, all of whom were friends, left early.'],
['most / some / many / few of which', 'The reports, many of which were outdated, were withdrawn.'],
['neither / none of which', 'He wrote two novels, neither of which sold well.'],
['which = cả mệnh đề trước', 'Prices fell, which pleased consumers.']
] },
{ type: 'tip', text: 'Mệnh đề quan hệ có lượng từ luôn là mệnh đề không xác định: phải có dấu phẩy ở trước. Đại từ whom / which đứng ngay sau of, và chủ ngữ của mệnh đề là lượng từ đó nên chia động từ theo lượng từ (all of whom are, none of which was / were đều chấp nhận).' },
{ type: 'mistake', wrong: 'He has three sisters, all of them are doctors.', right: 'He has three sisters, all of whom are doctors.', why: 'Hai mệnh đề độc lập không thể nối chỉ bằng dấu phẩy. Dùng all of whom để vừa nối vừa thay chủ ngữ.' },
{ type: 'mistake', wrong: 'She passed the exam, that surprised everyone.', right: 'She passed the exam, which surprised everyone.', why: 'Mệnh đề không xác định (sau dấu phẩy) và which nhận xét cả câu: dùng which, không dùng that.' },
{ type: 'ielts', text: 'Trong Writing Task 1 và 2, mệnh đề với lượng từ giúp nhóm dữ liệu hoặc ví dụ vào một câu dài, gọn: nhóm nhỏ trong nhóm lớn. Which cũng cho phép đánh giá ngắn gọn: …, which suggests that…', ex: 'Over 200 firms were surveyed, [[most of which]] reported higher costs, [[which suggests that]] inflation is widespread.' }
],
[
['He has three sisters, ___ are doctors.', 'all of whom', ['all of them', 'all of which', 'whom all'], 'Sisters là người và cần đại từ quan hệ nối hai mệnh đề → all of whom. "all of them" chỉ là đại từ, không nối được; "all of which" dành cho vật; "whom all" sai trật tự.'],
['The firm sells forty products, ___ are made locally.', 'most of which', ['most of whom', 'which most', 'most of them'], 'Products là vật nên dùng of which; "most of whom" cho người; "which most" sai trật tự; "most of them" không nối mệnh đề.'],
['She arrived two hours late, ___ annoyed everyone.', 'which', ['that', 'what', 'who'], 'Which nhận xét cả mệnh đề trước, sau dấu phẩy. that không dùng trong mệnh đề không xác định; what không phải đại từ quan hệ ở đây; who chỉ người.'],
['Several measures were tested, ___ proved effective.', 'none of which', ['none of whom', 'which none', 'none of them'], 'Measures là vật → none of which. "none of whom" cho người; "which none" sai trật tự; "none of them" không có chức năng nối mệnh đề.'],
['Fifty students applied, ___ were offered places.', 'twelve of whom', ['twelve of which', 'whom twelve', 'twelve they'], 'Students là người → twelve of whom. "of which" dành cho vật; hai phương án còn lại sai trật tự hoặc thiếu đại từ quan hệ.'],
['The train was cancelled, ___ meant that we missed the flight.', 'which', ['what', 'that', 'it'], 'Which nhận xét cả sự việc "tàu bị hủy" và làm chủ ngữ của meant. what và that không dùng ở mệnh đề không xác định này; it không nối được hai mệnh đề.'],
['He wrote two novels, ___ sold well.', 'neither of which', ['both of whom', 'neither of whom', 'whom neither'], 'Novels là vật, nghĩa phủ định cả hai → neither of which. "both of whom" sai nghĩa và sai đối tượng; "neither of whom" cho người; "whom neither" sai trật tự.'],
['Câu nào đúng?', 'The reports, many of which were outdated, were withdrawn.', ['The reports, many of them were outdated, were withdrawn.', 'The reports, many of that were outdated, were withdrawn.', 'The reports, many of which was outdated, were withdrawn.'], 'many of which nối mệnh đề, động từ số nhiều were. "many of them" không nối; "of that" sai đại từ quan hệ; "was" sai hòa hợp với many.'],
['Câu nào dùng which để nhận xét cả mệnh đề?', 'Prices fell sharply, which pleased consumers.', ['Prices fell sharply, that pleased consumers.', 'Prices fell sharply, what pleased consumers.', 'Prices fell sharply, it pleased consumers.'], 'which sau dấu phẩy nhận xét cả sự việc. that, what và it không làm được chức năng đó theo chuẩn trang trọng.'],
['The scheme, ___ was never published, was abandoned.', 'the cost of which', ['which cost of it', 'which the cost', 'the cost of them'], 'Mẫu danh từ + of which đứng đầu mệnh đề quan hệ: the cost of which. Các dạng còn lại sai trật tự hoặc thiếu đại từ quan hệ.'],
['The museum holds 3,000 paintings, ___ are on display.', 'few of which', ['few of whom', 'which few', 'few they'], 'Paintings là vật → few of which. "few of whom" cho người; "which few" và "few they" sai trật tự / thiếu liên kết.'],
['Hai câu nào được nối đúng? “The guests were friends. All of them left early.”', 'The guests, all of whom were friends, left early.', ['The guests, all of which were friends, left early.', 'The guests, all of them were friends, left early.', 'The guests, whom all were friends, left early.'], 'Guests là người → all of whom; "all of which" sai đối tượng; "all of them" không nối; "whom all" sai trật tự.'],
['Câu nào KHÔNG đúng ngữ pháp?', 'She passed the exam, that surprised everyone.', ['She passed the exam, which surprised everyone.', 'She passed the exam, a result which surprised everyone.', 'She passed the exam, and this surprised everyone.'], 'that không dùng sau dấu phẩy (mệnh đề không xác định). Ba câu còn lại đúng: which, a result which, hoặc and this.'],
['Over 200 firms were surveyed, most of ___ reported higher costs.', 'which', ['whom', 'them', 'that'], 'Firms là tổ chức (vật) → most of which. whom dành cho người; them không nối mệnh đề; that không đi sau of.']
],
[
{ t: 'fill', q: "The company employs 500 people, most of ___ work part-time.", a: ['whom'], ex: 'people → most of whom (sau giới từ of, đại từ chỉ người là whom).' },
{ t: 'fill', q: "The library owns 10,000 books, few of ___ are available online.", a: ['which'], ex: 'books là vật → few of which.' },
{ t: 'combine', q: "She has two brothers. Both of them live abroad.", hint: 'both of whom', a: ['She has two brothers, both of whom live abroad.'], ex: 'both of whom nối hai mệnh đề và thay chủ ngữ both of them.' },
{ t: 'combine', q: "Several proposals were made. None of them was accepted.", hint: 'none of which', a: ['Several proposals were made, none of which was accepted.', 'Several proposals were made, none of which were accepted.'], ex: 'none of which nối mệnh đề; động từ số ít hoặc số nhiều đều được.' },
{ t: 'rewrite', q: "The lift was out of order. This made us late.", start: 'The lift', a: ['The lift was out of order, which made us late.'], ex: 'which = cả sự việc trước (lift out of order).' },
{ t: 'rewrite', q: "Sixty guests came to the opening, and ten of them were journalists.", start: 'Sixty guests', a: ['Sixty guests came to the opening, ten of whom were journalists.'], ex: 'Rút gọn bằng ten of whom.' },
{ t: 'error', parts: ['He has four', 'children, all of them', 'live in', 'the capital.'], w: 1, fix: 'children, all of whom', ex: 'Cần đại từ quan hệ whom để nối mệnh đề.' },
{ t: 'error', parts: ['The firm', 'made a profit,', 'that pleased', 'its investors.'], w: 2, fix: 'which pleased', ex: 'Mệnh đề không xác định dùng which, không dùng that.' }
]);

/* C1-4. Nhượng bộ nâng cao */
mk('concessive-advanced-c1', 17, 'Nhượng bộ nâng cao: much as, adj + as, however + adj', 'Advanced Concession', '🤝',
'Ngoài although và despite, C1 dùng các cấu trúc đảo như Strange as it seems, Much as I admire her, However hard he tried, Whatever the reason… để nhượng bộ trang trọng, gọn và có nhịp điệu.',
[
{ type: 'formula', rows: [
{ label: 'Adj / Adv + as + S + V (nhượng bộ đảo)', parts: [ { t: 'Adj / Adv', c: 'adv' }, { t: 'as / though', c: 'aux' }, { t: 'S + V', c: 'subj' }, { t: ', S + V', c: 'obj' } ], ex: '[[Strange as it seems]], the plan worked.' },
{ label: 'Much as + S + V', parts: [ { t: 'Much as', c: 'adv' }, { t: 'S + V', c: 'subj' }, { t: ', S + V', c: 'obj' } ], ex: '[[Much as]] I admire her, I disagree with the plan.' },
{ label: 'However + adj / adv + S + V', parts: [ { t: 'However', c: 'adv' }, { t: 'adj / adv', c: 'adv' }, { t: 'S + V', c: 'subj' } ], ex: '[[However hard]] he tried, he could not lift it.' },
{ label: 'Whatever / Whoever / Wherever + mệnh đề', parts: [ { t: 'Whatever', c: 'adv' }, { t: 'S + V', c: 'subj' }, { t: ', S + V', c: 'obj' } ], ex: '[[Whatever you decide]], we will support you.' },
{ label: 'Be + that + as + it may, nhượng bộ với may / might', parts: [ { t: 'Be that as it may', c: 'adv' }, { t: ', S + V', c: 'obj' } ], ex: '[[Be that as it may]], the schedule cannot change.' }
] },
{ type: 'uses', items: [
{ title: 'Thừa nhận điểm mạnh của đối phương rồi phản đối', ex: '[[Much as I respect]] his experience, I cannot support his proposal.', vi: 'Dù tôi tôn trọng kinh nghiệm của ông ấy, tôi không thể ủng hộ đề xuất.' },
{ title: 'Nhấn mạnh điều khó tin nhưng đúng', ex: '[[Surprising as it may sound]], most users never change the settings.', vi: 'Nghe có vẻ ngạc nhiên, nhưng phần lớn người dùng chẳng bao giờ đổi cài đặt.' },
{ title: 'Không phụ thuộc mức độ, cách thức, lựa chọn', ex: '[[However carefully]] you plan, something will go wrong.', vi: 'Dù bạn lên kế hoạch cẩn thận đến đâu, vẫn có chuyện xảy ra.' },
{ title: 'Kết luận bất kể nguyên nhân', ex: '[[Whatever the reason]], the result is unacceptable.', vi: 'Dù lý do là gì thì kết quả cũng không chấp nhận được.' }
] },
{ type: 'table', head: ['Cấu trúc', 'Chú ý'], rows: [
['Adj + as + S + V', 'Tính từ đứng đầu, động từ đứng sau S; có thể dùng though thay cho as.'],
['Much as + S + V', 'Much là trạng từ; thường đi với động từ chỉ cảm xúc (admire, like, respect).'],
['However + adj/adv + S + V', 'However + tính từ/trạng từ đứng liền nhau; không có dấu phẩy sau However.'],
['Whatever / Whoever + S + V', 'Có nghĩa bất kể điều gì / ai; đi với mệnh đề đầy đủ.']
] },
{ type: 'tip', text: 'Trong cấu trúc Adj + as, không dùng although song song: Strange as it seems, … (không nói Although strange as it seems). As và though có thể thay nhau, nhưng although không đứng sau tính từ.' },
{ type: 'mistake', wrong: 'Although strange as it seems, the plan worked.', right: 'Strange as it seems, the plan worked.', why: 'Không dùng although đồng thời với mẫu Adj + as; chọn một cách nhượng bộ.' },
{ type: 'mistake', wrong: 'However he tried hard, he could not lift it.', right: 'However hard he tried, he could not lift it.', why: 'However phải đi liền tính từ / trạng từ: However hard + S + V.' },
{ type: 'ielts', text: 'Nhượng bộ là kỹ thuật điển hình ở band 7+ trong Task 2: thừa nhận quan điểm đối lập rồi khẳng định lập trường của bạn. Much as … và Adj + as … giúp bài vừa trang trọng vừa tránh lặp although.', ex: '[[Much as I accept that]] cars are convenient, I believe cities should prioritise public transport.' }
],
[
['___ it seems, the plan worked perfectly.', 'Strange as', ['Strange although', 'As strange', 'Strangely as'], 'Mẫu Adj + as + S + V: Strange as it seems. "Strange although" sai; "As strange" đảo ngược; "Strangely as" dùng trạng từ không phù hợp với seems.'],
['___ I admire her, I cannot support the proposal.', 'Much as', ['Many as', 'Even much', 'Although much'], 'Much as + S + V là cách nhượng bộ với động từ chỉ cảm xúc. "Many as" dùng cho danh từ đếm được; "Even much" và "Although much" không phải cấu trúc chuẩn.'],
['___ hard he tried, he could not lift the box.', 'However', ['Although', 'Whatever', 'Despite'], 'However + adj + S + V = dù … đến đâu. Although và Despite không đi với hard + chủ ngữ; Whatever không đi liền tính từ theo cách này.'],
['___ the reason, the result is unacceptable.', 'Whatever', ['However', 'Whenever', 'Whichever'], 'Whatever the reason = dù lý do là gì. However cần tính từ / trạng từ; Whenever hỏi về thời gian; Whichever chỉ lựa chọn trong nhóm xác định.'],
['___ carefully you plan, something will go wrong.', 'However', ['Whatever', 'No matter', 'Although'], 'However + trạng từ + S + V; No matter cần how (No matter how carefully). Whatever và Although không đi trực tiếp với trạng từ.'],
['Câu nào đúng?', 'Surprising as it may sound, most users never change the settings.', ['Although surprising as it may sound, most users never change the settings.', 'Surprising as may it sound, most users never change the settings.', 'As surprising it may sound, most users never change the settings.'], 'Adj + as + S + V, không dùng đồng thời although; trật tự S + V không đảo trong mệnh đề as it may sound.'],
['Câu nào đúng?', 'However quickly she works, she never finishes on time.', ['However she works quickly, she never finishes on time.', 'Whatever quickly she works, she never finishes on time.', 'However she works quick, she never finishes on time.'], 'However + trạng từ liền nhau, sau đó đến S + V. Các câu còn lại đặt trạng từ sai chỗ hoặc dùng Whatever sai.'],
['___, we will go ahead with the event.', 'Come what may', ['Come what will it', 'What may come it', 'Coming what may'], 'Come what may là thành ngữ trang trọng: "dù chuyện gì xảy ra". Các dạng còn lại không tồn tại.'],
['___ that as it may, the schedule cannot change.', 'Be', ['Being', 'Is', 'To be'], 'Be that as it may = dù vậy / dù thế nào. Đây là cụm cố định với động từ ở thể giả định be.'],
['Câu nào có nghĩa gần nhất với “Although I respect his experience, I cannot support his proposal.”?', 'Much as I respect his experience, I cannot support his proposal.', ['Much I respect his experience, I cannot support his proposal.', 'Much as I respect his experience but I cannot support his proposal.', 'Much as respect I his experience, I cannot support his proposal.'], 'Much as + S + V rồi dấu phẩy và mệnh đề chính. Thiếu as, thêm but hoặc đảo S - V đều sai.'],
['___ you decide, we will support you.', 'Whatever', ['However', 'Whoever', 'Wherever'], 'Whatever you decide = dù bạn quyết định điều gì. Whoever nói về người, Wherever nói về nơi chốn, However cần tính từ / trạng từ.'],
['Brave ___ he was, he was afraid of the dark.', 'though', ['although', 'despite', 'in spite'], 'Mẫu Adj + though / as + S + V. Although không đứng sau tính từ; despite và in spite là giới từ, theo sau là danh từ hoặc V-ing.'],
['___ the weather is like, the match will go ahead.', 'Whatever', ['However', 'Whenever', 'Whoever'], 'Whatever + S + be like = dù thời tiết thế nào. However cần tính từ ngay sau; Whenever và Whoever sai nghĩa.']
],
[
{ t: 'fill', q: "___ as it seems, the plan worked. (strange)", a: ['Strange'], ex: 'Mẫu tính từ + as + S + V (Strange as it seems) = dù … nhưng.' },
{ t: 'fill', q: "___ hard she tried, she could not open the jar. (however)", a: ['However'], ex: 'Mẫu However + tính từ + S + V = dù … đến đâu.' },
{ t: 'rewrite', q: "Although I admire her courage, I disagree with her decision.", start: 'Much', a: ['Much as I admire her courage, I disagree with her decision.'], ex: 'Much as + S + V thay although với động từ chỉ cảm xúc.' },
{ t: 'rewrite', q: "Although the exam was difficult, most students passed it.", start: 'Difficult', a: ['Difficult as the exam was, most students passed it.', 'Difficult though the exam was, most students passed it.'], ex: 'Adj + as / though + S + V; vẫn dùng was.' },
{ t: 'rewrite', q: "It does not matter what you decide; we will support you.", start: 'Whatever', a: ['Whatever you decide, we will support you.'], ex: 'Whatever + S + V = dù bạn quyết định điều gì.' },
{ t: 'combine', q: "He tried very hard. He could not finish the race.", hint: 'However', a: ['However hard he tried, he could not finish the race.'], ex: 'Mẫu However + tính từ + S + V = dù … đến đâu.' },
{ t: 'error', parts: ['Although tired as he was,', 'he continued', 'to work', 'through the night.'], w: 0, fix: 'Tired as he was,', ex: 'Không dùng although cùng cấu trúc Adj + as.' },
{ t: 'error', parts: ['However', 'she tried hard,', 'she could not', 'win.'], w: 1, fix: 'hard she tried,', ex: 'However + tính từ / trạng từ đứng liền: However hard she tried.' }
]);

/* C1-5. Tình thái tinh tế */
mk('modal-nuance-c1', 18, 'Tình thái tinh tế: be bound to, stand to, would chê trách', 'Nuanced Modality', '🎚️',
'C1 dùng be bound to, be sure to, stand to, be apt to và dạng nhấn will / would để diễn đạt mức chắc chắn, rủi ro hoặc sự khó chịu về thói quen của người khác, tinh tế hơn must, may.',
[
{ type: 'scale', caption: 'Mức chắc chắn về tương lai / suy đoán', items: [ { t: 'be bound to / be certain to', v: 95 }, { t: 'be sure to / be likely to', v: 80 }, { t: 'is apt to / tends to', v: 60 }, { t: 'could well / may well', v: 55 }, { t: 'stands to (gain / lose)', v: 50 }, { t: 'might / may', v: 35 } ] },
{ type: 'formula', rows: [
{ label: 'be bound to + V (gần như chắc chắn)', parts: [ { t: 'S', c: 'subj' }, { t: 'be bound to', c: 'aux' }, { t: 'V', c: 'verb' } ], ex: 'Prices [[are bound to]] rise next year.' },
{ label: 'stand to gain / lose (có khả năng được / mất)', parts: [ { t: 'S', c: 'subj' }, { t: 'stand(s) to', c: 'aux' }, { t: 'gain / lose', c: 'verb' } ], ex: 'Investors [[stand to lose]] millions.' },
{ label: 'be supposed to (kỳ vọng / quy định không thực hiện)', parts: [ { t: 'S', c: 'subj' }, { t: 'be supposed to', c: 'aux' }, { t: 'V', c: 'verb' } ], ex: 'You [[are supposed to]] hand in the form by Friday.' },
{ label: 'will / would nhấn mạnh thói quen gây khó chịu', parts: [ { t: 'S', c: 'subj' }, { t: 'WILL / WOULD (nhấn)', c: 'aux' }, { t: 'V', c: 'verb' } ], ex: 'He [[WOULD]] say that, wouldn\'t he?' }
] },
{ type: 'uses', items: [
{ title: 'Dự đoán gần như chắc chắn', ex: 'If you skip the training, you [[are bound to]] make mistakes.', vi: 'Nếu bỏ buổi tập huấn, bạn thể nào cũng mắc lỗi.' },
{ title: 'Nói về rủi ro, lợi ích tiềm tàng', ex: 'Small farms [[stand to benefit]] from the new subsidy.', vi: 'Các trang trại nhỏ có khả năng hưởng lợi từ khoản trợ cấp mới.' },
{ title: 'Chê trách thói quen bằng will / would nhấn mạnh', ex: 'She [[will]] leave the lights on all night!', vi: 'Cô ấy cứ bật đèn suốt đêm là sao!' },
{ title: 'Nhắc điều được kỳ vọng nhưng chưa làm', ex: 'The report [[was supposed to be]] ready yesterday.', vi: 'Báo cáo lẽ ra phải xong từ hôm qua.' }
] },
{ type: 'table', head: ['Cấu trúc', 'Nghĩa và mức độ'], rows: [
['be bound to V', 'Gần như chắc chắn xảy ra (suy luận từ tình huống).'],
['be sure to V', 'Chắc chắn; hay dùng khi hứa hoặc khuyên: Be sure to call.'],
['stand to V', 'Có nguy cơ hoặc cơ hội (gain / lose / benefit).'],
['will / would + V (nhấn)', 'Thói quen gây phiền; khi nói, nhấn mạnh will / would.']
] },
{ type: 'tip', text: 'be bound to + V nói về dự đoán, còn be bound by + N nói về bị ràng buộc (be bound by a contract). Khi nói, will nhấn mạnh phải đọc to và rõ để mang nghĩa chê trách: "He WILL interrupt!"' },
{ type: 'mistake', wrong: 'Prices are bound rise next year.', right: 'Prices are bound to rise next year.', why: 'be bound + to V; thiếu to.' },
{ type: 'mistake', wrong: 'Investors stand to losing millions.', right: 'Investors stand to lose millions.', why: 'stand to + V nguyên mẫu, không dùng V-ing.' },
{ type: 'ielts', text: 'Trong Speaking Part 3 và Writing Task 2, dùng be bound to, be likely to, may well để đánh giá hậu quả mà không dùng must tuyệt đối. stand to gain / lose hợp với đề kinh tế, chính sách.', ex: 'Without investment, public transport [[is bound to]] decline, and low-income commuters [[stand to lose]] most.' }
],
[
['If you skip the training, you ___ make mistakes.', 'are bound to', ['are bound', 'are bounding to', 'bound to'], 'be bound to + V = chắc chắn sẽ. "are bound" thiếu to; "are bounding to" sai dạng; "bound to" thiếu be.'],
['Small farms ___ benefit from the new subsidy.', 'stand to', ['stand for', 'stands on', 'standing to'], 'stand to + gain / lose / benefit = có khả năng được hoặc mất. stand for có nghĩa là viết tắt cho; "stands on" và "standing to" sai mẫu.'],
['You ___ hand in the form by Friday, but you can ask for an extension.', 'are supposed to', ['are bound to', 'are apt to', 'stand to'], 'Be supposed to chỉ quy định / kỳ vọng; ngữ cảnh "xin gia hạn" phù hợp với quy định. bound to là dự đoán, apt to là khuynh hướng, stand to nói về lợi / hại.'],
['He ___ interrupt – it is so annoying! (nhấn mạnh thói quen)', 'WILL', ['is', 'does', 'has'], 'will nhấn mạnh thói quen gây phiền (He WILL interrupt). is, does và has không tạo được nghĩa chê trách đó.'],
['Investors ___ lose millions if the market crashes.', 'stand to', ['stand', 'are standing', 'stood'], 'stand to lose = có nguy cơ mất. Các dạng còn lại thiếu to nên không tạo thành cấu trúc.'],
['Câu nào đúng?', 'Prices are bound to rise next year.', ['Prices are bound rise next year.', 'Prices bound to rise next year.', 'Prices are binding to rise next year.'], 'Cấu trúc đầy đủ: be bound to + V. Câu khác thiếu to, thiếu be hoặc dùng sai dạng binding.'],
['Câu nào đúng?', 'Investors stand to lose millions.', ['Investors stand to losing millions.', 'Investors stand losing millions.', 'Investors stands to lose millions.'], 'stand to + V nguyên mẫu; chủ ngữ số nhiều nên dùng stand. Các câu khác sai dạng V hoặc hòa hợp.'],
['___ else you do, you are supposed to be on time.', 'Whatever', ['Whenever', 'However', 'Whoever'], 'Whatever else you do = dù bạn làm gì khác đi nữa. Whenever chỉ thời gian, However cần tính từ / trạng từ liền sau, Whoever chỉ người nên không hợp với you do.'],
['He ___ be late – that is typical of him. (chê trách)', 'WOULD', ['has', 'can', 'is'], 'would nhấn mạnh thói quen điển hình của ai (He WOULD be late). has, can, is không tạo ý chê trách.'],
['The report ___ been ready yesterday.', 'was supposed to have', ['is bound to have', 'stood to have', 'was apt to have'], 'Lẽ ra đã xong nhưng chưa → was supposed to have been ready. Các cấu trúc kia không chỉ ra việc đáng lẽ phải xảy ra.'],
['He is ___ forget names, so he writes everything down.', 'apt to', ['bound to', 'sure to', 'supposed to'], 'be apt to + V = có khuynh hướng (thói quen không mong muốn). bound to và sure to mang nghĩa chắc chắn; supposed to là kỳ vọng.'],
['Câu nào mô tả đúng sắc thái của “He was bound to find out.”?', 'Gần như chắc chắn là anh ấy sẽ phát hiện ra.', ['Anh ấy bị ràng buộc bởi hợp đồng.', 'Anh ấy muốn phát hiện ra.', 'Anh ấy có thể sẽ không phát hiện ra.'], 'be bound to + V = chắc chắn xảy ra. be bound by + N mới là bị ràng buộc.'],
['Which sentence is correct?', 'You are sure to enjoy the concert.', ['You are sure enjoying the concert.', 'You are sure enjoy the concert.', 'You sure to enjoy the concert.'], 'be sure to + V = chắc chắn sẽ. Các câu còn lại dùng sai dạng hoặc thiếu be.']
],
[
{ t: 'fill', q: "If prices keep climbing, many families ___ struggle to pay rent. (bound)", a: ['are bound to'], ex: 'be bound to + V = gần như chắc chắn.' },
{ t: 'fill', q: "Local shops ___ gain from the new tourist route. (stand)", a: ['stand to'], ex: 'stand to + V: có khả năng hưởng lợi.' },
{ t: 'rewrite', q: "It is almost certain that the meeting will overrun.", start: 'The meeting', a: ['The meeting is bound to overrun.'], ex: 'be bound to + V thay cho "it is almost certain that" (gần như chắc chắn).' },
{ t: 'rewrite', q: "It is normal to expect that you finish the form before Friday.", start: 'You', a: ['You are supposed to finish the form before Friday.'], ex: 'be supposed to = có kỳ vọng / quy định.' },
{ t: 'rewrite', q: "It is typical of him to arrive late.", start: 'He', a: ['He would arrive late.', 'He will arrive late.'], ex: 'would / will (nhấn mạnh) diễn đạt hành vi điển hình đáng chê.' },
{ t: 'combine', q: "Many workers may lose their jobs. The company is closing the factory.", hint: 'stand to', a: ['Many workers stand to lose their jobs because the company is closing the factory.', 'Many workers stand to lose their jobs as the company is closing the factory.'], ex: 'stand to lose = có nguy cơ mất.' },
{ t: 'error', parts: ['Investors', 'stand to', 'losing', 'millions.'], w: 2, fix: 'lose', ex: 'stand to + V nguyên mẫu.' },
{ t: 'error', parts: ['Prices', 'are bound', 'rise', 'next year.'], w: 1, fix: 'are bound to', ex: 'be bound to + V; thiếu to.' }
]);

})(typeof self !== 'undefined' ? self : this);
