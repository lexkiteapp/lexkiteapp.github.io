/* Bài tập kiểu Cambridge English (B1 Preliminary · B2 First · C1 Advanced) – Use of English: viết lại câu với từ cho sẵn,
 * điền từ vào chỗ trống (open cloze), tạo từ (word formation), trắc nghiệm điền từ (multiple-choice cloze). Tự biên soạn 100%, không chép đề thật. */
(function (g) {
  const K = w => `Từ cho sẵn: ${w} · giữ nguyên nghĩa, viết lại cả câu`;
  // ---------- Viết lại câu với từ cho sẵn (Key word transformation) ----------
  const RW = {
    'present-perfect': [
      { t: 'rewrite', q: 'I last visited my grandparents in June.', hint: K('SINCE'), a: ["I haven't visited my grandparents since June.", 'I have not visited my grandparents since June.'], ex: 'last + quá khứ đơn → hiện tại hoàn thành phủ định + since + mốc thời gian.' },
      { t: 'rewrite', q: 'It is ten years since they moved to Canada.', hint: K('LIVED'), a: ['They have lived in Canada for ten years.', "They've lived in Canada for ten years."], ex: 'It is + khoảng thời gian + since + QKĐ ≈ hiện tại hoàn thành + for + khoảng thời gian.' },
    ],
    'past-perfect': [
      { t: 'rewrite', q: 'When we reached the station, the train was no longer there.', hint: K('LEFT'), a: ['When we reached the station, the train had left.', 'When we reached the station, the train had already left.', 'The train had left when we reached the station.', 'The train had already left when we reached the station.'], ex: 'Hành động tàu đi xảy ra trước lúc đến ga → quá khứ hoàn thành (had left).' },
    ],
    'passive-voice': [
      { t: 'rewrite', q: 'Someone has stolen my bicycle.', hint: K('BEEN'), a: ['My bicycle has been stolen.'], ex: 'Bị động hiện tại hoàn thành: has/have + been + V3. Tân ngữ my bicycle lên làm chủ ngữ.' },
      { t: 'rewrite', q: 'They are building a new bridge across the river.', hint: K('BEING'), a: ['A new bridge is being built across the river.'], ex: 'Bị động hiện tại tiếp diễn: is/are + being + V3.' },
    ],
    'passive-reporting-causative': [
      { t: 'rewrite', q: 'People say that the museum is the oldest in the country.', hint: K('SAID'), a: ['The museum is said to be the oldest in the country.'], ex: 'Bị động tường thuật: S + is said + to-V (cùng thì với say).' },
      { t: 'rewrite', q: "I'm going to ask a mechanic to service my car.", hint: K('HAVE'), a: ["I'm going to have my car serviced.", 'I am going to have my car serviced.'], ex: 'Thể sai bảo: have + vật + V3 (nhờ người khác làm).' },
    ],
    'conditionals-2-3': [
      { t: 'rewrite', q: "I don't have enough money, so I can't buy the laptop.", hint: K('IF'), a: ['If I had enough money, I could buy the laptop.', 'If I had enough money, I would buy the laptop.', 'I could buy the laptop if I had enough money.'], ex: 'Tình huống không có thật ở hiện tại → câu điều kiện loại 2 (if + QKĐ, would/could + V).' },
      { t: 'rewrite', q: "She didn't apply because she didn't know about the vacancy.", hint: K('HAD'), a: ['If she had known about the vacancy, she would have applied.', 'Had she known about the vacancy, she would have applied.', 'She would have applied if she had known about the vacancy.'], ex: 'Điều không xảy ra trong quá khứ → loại 3 (if + had V3, would have V3); có thể đảo Had she known.' },
    ],
    'mixed-conditionals-wish': [
      { t: 'rewrite', q: 'I regret not studying harder at school.', hint: K('WISH'), a: ['I wish I had studied harder at school.'], ex: 'Tiếc nuối về quá khứ → wish + quá khứ hoàn thành.' },
      { t: 'rewrite', q: "It's a pity you can't come to the party.", hint: K('COULD'), a: ['I wish you could come to the party.'], ex: 'Tiếc về hiện tại → wish + quá khứ đơn/could.' },
    ],
    'reported-speech': [
      { t: 'rewrite', q: "'I'll phone you tomorrow,' Tom said to Anna.", hint: K('PROMISED'), a: ['Tom promised to phone Anna the next day.', 'Tom promised to phone Anna the following day.', 'Tom promised Anna that he would phone her the next day.', 'Tom promised Anna he would phone her the next day.', 'Tom promised that he would phone Anna the next day.'], ex: 'promise + to-V hoặc promise + that + would; tomorrow → the next/following day.' },
      { t: 'rewrite', q: "'Don't touch the wires,' the electrician told us.", hint: K('NOT'), a: ['The electrician told us not to touch the wires.'], ex: 'Câu mệnh lệnh phủ định tường thuật: told + O + not + to-V.' },
    ],
    'gerund-infinitive': [
      { t: 'rewrite', q: 'She said she was sorry for being late.', hint: K('APOLOGISED'), a: ['She apologised for being late.', 'She apologised for arriving late.'], ex: 'apologise for + V-ing: xin lỗi vì (sau giới từ dùng V-ing).' },
      { t: 'rewrite', q: "Jack's parents didn't let him stay out late.", hint: K('ALLOWED'), a: ["Jack wasn't allowed to stay out late.", 'Jack was not allowed to stay out late.'], ex: 'let sb do → be allowed to do (bị động của allow + to-V).' },
    ],
    'modals-deduction': [
      { t: 'rewrite', q: "I'm sure that she left her phone at the office.", hint: K('MUST'), a: ['She must have left her phone at the office.'], ex: 'Suy đoán chắc chắn về quá khứ: must have + V3.' },
      { t: 'rewrite', q: "It's possible that they missed the bus.", hint: K('MIGHT'), a: ['They might have missed the bus.'], ex: 'Khả năng có thể về quá khứ: might/may/could have + V3.' },
    ],
    'modals-obligation-advice': [
      { t: 'rewrite', q: "It's not necessary for you to bring your own lunch.", hint: K('NEED'), a: ["You don't need to bring your own lunch.", 'You do not need to bring your own lunch.', "You needn't bring your own lunch.", 'You need not bring your own lunch.'], ex: "Không cần thiết → don't need to / needn't + V nguyên mẫu." },
    ],
    'comparatives-superlatives': [
      { t: 'rewrite', q: 'I have never read a more boring book than this one.', hint: K('MOST'), a: ['This is the most boring book I have ever read.', "This is the most boring book I've ever read."], ex: 'Never + so sánh hơn → so sánh nhất + ever + hiện tại hoàn thành.' },
      { t: 'rewrite', q: "Tom isn't as tall as his brother.", hint: K('THAN'), a: ["Tom's brother is taller than Tom.", "Tom's brother is taller than he is.", 'His brother is taller than Tom.', 'Tom is shorter than his brother.'], ex: 'not as … as ↔ so sánh hơn: B is taller than A.' },
    ],
    'so-such-too-enough': [
      { t: 'rewrite', q: "The suitcase was so heavy that I couldn't lift it.", hint: K('TOO'), a: ['The suitcase was too heavy for me to lift.', 'The suitcase was too heavy to lift.'], ex: 'so … that + không thể ↔ too + adj + (for sb) + to-V. Không lặp lại it.' },
      { t: 'rewrite', q: 'She is not old enough to drive.', hint: K('TOO'), a: ['She is too young to drive.'], ex: 'not old enough ↔ too young (đổi sang tính từ trái nghĩa).' },
    ],
    'inversion-cleft': [
      { t: 'rewrite', q: 'I had never seen such a beautiful sunset.', hint: K('NEVER'), a: ['Never had I seen such a beautiful sunset.'], ex: 'Trạng từ phủ định đứng đầu câu → đảo trợ động từ trước chủ ngữ.' },
      { t: 'rewrite', q: 'You must not open this door under any circumstances.', hint: K('NO'), a: ['Under no circumstances must you open this door.'], ex: 'Under no circumstances + trợ/khuyết thiếu động từ + S + V (đảo ngữ).' },
    ],
    'purpose-result': [
      { t: 'rewrite', q: 'He saved money so that he could buy a car.', hint: K('ORDER'), a: ['He saved money in order to buy a car.'], ex: 'so that + S + could + V → in order to + V (cùng chủ ngữ).' },
    ],
  };

  // ---------- Điền từ vào chỗ trống (Open cloze – mỗi chỗ trống một từ) ----------
  const FILL = {
    articles: [
      { t: 'fill', q: 'She works as ___ engineer for a company that designs bridges.', a: ['an'], ex: 'engineer bắt đầu bằng nguyên âm /e/ → an.' },
      { t: 'fill', q: 'Could you pass me ___ salt, please? It is next to your plate.', a: ['the'], ex: 'Vật đã xác định (cạnh đĩa của bạn) → the.' },
    ],
    prepositions: [
      { t: 'fill', q: 'The meeting has been put off ___ next Thursday.', a: ['until', 'till'], ex: 'put off until + mốc: hoãn tới.' },
      { t: 'fill', q: 'We arrived ___ the airport two hours before our flight.', a: ['at'], ex: 'arrive at + địa điểm nhỏ (sân bay, ga); arrive in + thành phố/quốc gia.' },
      { t: 'fill', q: 'He has been working here ___ more than twenty years.', a: ['for'], ex: 'for + khoảng thời gian.' },
    ],
    'relative-clauses': [
      { t: 'fill', q: 'The woman ___ car was stolen reported it to the police.', a: ['whose'], ex: 'whose + danh từ: chỉ sở hữu (car của người phụ nữ).' },
      { t: 'fill', q: 'This is the village ___ my grandmother was born.', a: ['where'], ex: 'where thay cho in which khi nói về nơi chốn.' },
    ],
    'conditionals-2-3': [
      { t: 'fill', q: "I'd be happier with the job ___ it paid a little more.", a: ['if'], ex: 'Điều kiện loại 2: would + V … if + QKĐ.' },
      { t: 'fill', q: 'If the weather ___ been better, we would have had the picnic outside.', a: ['had'], ex: 'Loại 3: if + had + V3.' },
    ],
    'comparatives-superlatives': [
      { t: 'fill', q: 'The more you practise, ___ better you will become.', a: ['the'], ex: 'Cấu trúc càng … càng: the + so sánh hơn …, the + so sánh hơn.' },
      { t: 'fill', q: 'This laptop is not nearly as expensive ___ the one I saw yesterday.', a: ['as'], ex: 'Cấu trúc so sánh không bằng: not (nearly) as + tính từ + as.' },
    ],
    'gerund-infinitive': [
      { t: 'fill', q: "I'm looking forward ___ meeting your family next month.", a: ['to'], ex: 'look forward to + V-ing (to là giới từ).' },
      { t: 'fill', q: 'She is used ___ getting up early because she has done it for years.', a: ['to'], ex: 'be used to + V-ing: đã quen với.' },
    ],
    'passive-voice': [
      { t: 'fill', q: 'The new stadium is expected to ___ opened by the mayor next spring.', a: ['be'], ex: 'to be + V3: bị động nguyên mẫu.' },
      { t: 'fill', q: 'The report ___ not been completed yet, so please wait.', a: ['has'], ex: 'Chưa hoàn thành (yet) → hiện tại hoàn thành bị động: has (not) been completed.' },
    ],
    'reported-speech': [
      { t: 'fill', q: 'She asked me ___ I had finished the report.', a: ['if', 'whether'], ex: 'Câu hỏi Yes/No tường thuật: asked + if/whether + S + V.' },
    ],
    'adverbial-clauses': [
      { t: 'fill', q: '___ the heavy rain, the match went ahead as planned.', a: ['Despite', 'In spite of'], ex: 'Despite + cụm danh từ (không có mệnh đề). Nếu có mệnh đề dùng although.' },
      { t: 'fill', q: "I'll lend you my notes ___ you promise to return them tomorrow.", a: ['provided', 'as long as', 'so long as', 'providing', 'if'], ex: 'provided (that)/as long as = với điều kiện.' },
    ],
    'quantity-advanced': [
      { t: 'fill', q: 'Very ___ people turned up at the lecture, so it was cancelled.', a: ['few'], ex: 'few + danh từ đếm được số nhiều (rất ít, nghĩa tiêu cực).' },
      { t: 'fill', q: 'There is hardly ___ milk left in the fridge.', a: ['any'], ex: 'hardly any = gần như không có; hardly đã mang nghĩa phủ định nên dùng any.' },
    ],
    'reference-substitution': [
      { t: 'fill', q: 'Neither of the two candidates had much experience, and ___ was offered the job.', a: ['neither'], ex: 'neither: không ai trong hai người (đại từ thay thế).' },
      { t: 'fill', q: "My phone is old, so I'm thinking of buying a new ___.", a: ['one'], ex: 'one thay cho danh từ đếm được số ít đã nhắc (phone).' },
    ],
    'dependent-prepositions': [
      { t: 'fill', q: 'She apologised ___ the delay and promised to reply by Friday.', a: ['for'], ex: 'apologise for + danh từ/V-ing: xin lỗi vì điều gì.' },
      { t: 'fill', q: 'Many people depend ___ public transport to get to work.', a: ['on'], ex: 'depend on + N: phụ thuộc vào, dựa vào.' },
    ],
    determiners: [
      { t: 'fill', q: 'There are two lifts, but ___ of them is working today.', a: ['neither'], ex: 'neither of the two = không cái nào trong hai.' },
    ],
  };

  // ---------- Tạo từ (Word formation) ----------
  const FORM = {
    'word-formation': [
      { t: 'form', q: 'The company was praised for its ___ approach to customer service. (INNOVATE)', a: ['innovative'], ex: 'Đứng trước danh từ approach cần tính từ: innovate → innovative.' },
      { t: 'form', q: 'Heavy traffic is one of the main ___ of city life. (DISADVANTAGE)', a: ['disadvantages'], ex: 'Sau of the main + danh từ số nhiều; tiền tố dis- tạo nghĩa trái.' },
      { t: 'form', q: 'He answered the question so ___ that nobody could understand him. (CONFUSE)', a: ['confusingly'], ex: 'Bổ nghĩa động từ answered cần trạng từ; nghĩa chủ động gây khó hiểu → confusingly.' },
      { t: 'form', q: 'The ___ of the new medicine surprised even the researchers. (EFFECT)', a: ['effectiveness'], ex: 'Sau the cần danh từ chỉ mức độ hiệu quả: effective → effectiveness.' },
      { t: 'form', q: 'It is ___ to expect everyone to agree on every detail. (REALITY)', a: ['unrealistic'], ex: 'Sau is cần tính từ phủ định: real → realistic → unrealistic.' },
      { t: 'form', q: 'The hotel offers ___ views of the mountains. (SPECTACLE)', a: ['spectacular'], ex: 'Trước danh từ views cần tính từ: spectacle → spectacular.' },
      { t: 'form', q: 'Her ___ to learn new skills impressed the interviewers. (WILL)', a: ['willingness'], ex: 'Sau her cần danh từ: willing → willingness.' },
      { t: 'form', q: 'Children are naturally ___ about the world around them. (CURIOSITY)', a: ['curious'], ex: 'Sau are naturally cần tính từ: curiosity → curious.' },
    ],
    'adjectives-adverbs': [
      { t: 'form', q: 'She spoke so ___ that I could barely hear her. (QUIET)', a: ['quietly'], ex: 'Bổ nghĩa động từ spoke → trạng từ quietly.' },
      { t: 'form', q: 'The two brothers look ___ alike, but they have very different personalities. (REMARK)', a: ['remarkably'], ex: 'Trạng từ bổ nghĩa cho alike: remarkably.' },
    ],
    'nominalisation': [
      { t: 'form', q: 'The ___ of the old factory caused a huge amount of dust. (DEMOLISH)', a: ['demolition'], ex: 'Sau the … of cần danh từ: demolish → demolition.' },
      { t: 'form', q: 'There has been a steady ___ in the number of tourists. (INCREASE)', a: ['increase'], ex: 'a steady + danh từ: increase vừa là động từ vừa là danh từ (không đổi dạng).' },
    ],
    'noun-plurals': [
      { t: 'form', q: 'Her speech was full of useful ___ for first-time managers. (ADVISE)', a: ['advice'], ex: 'advise (động từ) → advice (danh từ không đếm được, không thêm -s).' },
    ],
    'ing-ed-adjectives-prepositions': [
      { t: 'form', q: 'The film was so ___ that we left halfway through. (DISAPPOINT)', a: ['disappointing'], ex: 'Tính từ -ing mô tả bản chất của sự vật (bộ phim gây thất vọng).' },
      { t: 'form', q: 'The ___ passengers waited three hours for their luggage. (EXHAUST)', a: ['exhausted'], ex: 'Tính từ -ed mô tả cảm giác của người (hành khách kiệt sức).' },
    ],
    'parts-of-speech-patterns': [
      { t: 'form', q: 'Please read the ___ carefully before you start the test. (INSTRUCT)', a: ['instructions'], ex: 'Sau the và trước carefully cần danh từ (số nhiều): instructions.' },
      { t: 'form', q: 'A good ___ of the data is needed before we can draw conclusions. (ANALYSE)', a: ['analysis'], ex: 'Sau a good cần danh từ: analyse → analysis.' },
    ],
    'comparison-special': [
      { t: 'form', q: 'The new route is ___ shorter than the old one. (CONSIDER)', a: ['considerably'], ex: 'Trạng từ bổ nghĩa cho so sánh hơn shorter: considerably.' },
    ],
    'adverbs-position': [
      { t: 'form', q: 'The results were ___ different from what we had expected. (DRAMA)', a: ['dramatically'], ex: 'Trạng từ bổ nghĩa cho tính từ different: dramatically.' },
    ],
  };

  // ---------- Tìm lỗi (Cambridge: câu có lỗi từ vựng/ngữ pháp) ----------
  const ERR = {
    'dependent-prepositions': [
      { t: 'error', parts: ['She is very', 'interested', 'about', 'learning Spanish.'], w: 2, fix: 'in', ex: 'interested in (không dùng interested about).' },
    ],
    'gerund-infinitive': [
      { t: 'error', parts: ['He avoided', 'to answer', 'the question', 'in public.'], w: 1, fix: 'answering', ex: 'avoid + V-ing: tránh làm gì (không dùng to-V).' },
    ],
    'present-perfect': [
      { t: 'error', parts: ['I', 'am living', 'in this city', 'since 2018.'], w: 1, fix: 'have lived', ex: 'since + mốc thời gian → hiện tại hoàn thành (have lived).' },
    ],
  };

  // ---------- Trắc nghiệm điền từ (Multiple-choice cloze): từ vựng chính xác, cụm cố định, từ nối ----------
  const MC = {
    'dependent-prepositions': [
      { q: 'The company is responsible ___ the safety of all its visitors.', options: ['for', 'of', 'to', 'with'], answer: 0, explain: 'be responsible for + N. of, to, with không đi với responsible theo nghĩa chịu trách nhiệm về.' },
      { q: "She's very good ___ explaining difficult ideas simply.", options: ['in', 'at', 'on', 'for'], answer: 1, explain: 'be good at + V-ing (giỏi về). in, on, for không đi với good ở nghĩa này.' },
    ],
    'phrasal-verbs-grammar': [
      { q: 'We had to ___ the picnic because of the storm.', options: ['call off', 'put up', 'take after', 'turn up'], answer: 0, explain: 'call off = hủy. put up = dựng/cho ở nhờ; take after = giống (người nhà); turn up = xuất hiện — không hợp nghĩa.' },
      { q: "I couldn't ___ what he was saying because the line was so bad.", options: ['make out', 'give up', 'look after', 'set off'], answer: 0, explain: 'make out = nghe/hiểu ra được. give up = bỏ cuộc; look after = chăm sóc; set off = lên đường.' },
      { q: 'The plane finally ___ two hours late.', options: ['took off', 'set out', 'got over', 'made up'], answer: 0, explain: 'take off = (máy bay) cất cánh. set out = bắt đầu hành trình; get over = vượt qua; make up = bịa/bù.' },
    ],
    'reason-contrast': [
      { q: '___ the traffic was heavy, we arrived on time.', options: ['Although', 'Despite', 'Because', 'However'], answer: 0, explain: 'Although + mệnh đề (S + V) chỉ sự tương phản. Despite + cụm danh từ; because chỉ nguyên nhân; however là trạng từ nối đứng sau dấu chấm.' },
      { q: 'He felt ill. ___, he went to work.', options: ['Nevertheless', 'Therefore', 'Moreover', 'Since'], answer: 0, explain: 'Nevertheless = tuy vậy (tương phản). Therefore = vì thế; moreover = hơn nữa; since là liên từ, không đứng đầu câu độc lập sau dấu chấm.' },
    ],
    'idioms-style': [
      { q: 'I was so nervous that I had butterflies in my ___.', options: ['stomach', 'head', 'hands', 'throat'], answer: 0, explain: 'have butterflies in your stomach = bồn chồn lo lắng; các bộ phận khác không tạo thành thành ngữ này.' },
      { q: "It's ___ to say that the festival was a great success.", options: ['fair', 'big', 'wide', 'full'], answer: 0, explain: "it's fair to say = nói cho công bằng thì…; big, wide, full không tạo cụm này." },
    ],
    'adjectives-special': [
      { q: 'We had a ___ discussion about the budget, but nobody lost their temper.', options: ['heated', 'heating', 'hot', 'burnt'], answer: 0, explain: 'a heated discussion = cuộc thảo luận căng thẳng (collocation). heating là danh từ; hot/burnt không dùng cho discussion.' },
    ],
    conjunctions: [
      { q: 'You can borrow my car ___ you drive carefully.', options: ['as long as', 'even though', 'as if', 'in case of'], answer: 0, explain: 'as long as = miễn là (điều kiện). even though = mặc dù; as if = như thể; in case of + danh từ.' },
      { q: 'Take an umbrella ___ it rains later.', options: ['in case', 'unless', 'although', 'otherwise'], answer: 0, explain: 'in case + S + V = phòng khi. unless = trừ khi; although = mặc dù; otherwise đứng riêng, không nối mệnh đề trực tiếp như vậy.' },
    ],
    determiners: [
      { q: "I'm afraid I've got ___ news for you: the flight is cancelled.", options: ['some bad', 'a bad', 'bad a', 'many bad'], answer: 0, explain: 'news là danh từ không đếm được: some bad news. a bad news sai vì không có a; many dùng với danh từ đếm được.' },
    ],
    'quantity-advanced': [
      { q: 'We have made very ___ progress this month.', options: ['little', 'few', 'many', 'a few'], answer: 0, explain: 'progress không đếm được → little. few / a few / many dùng với danh từ đếm được.' },
    ],
    'tenses-ielts': [
      { q: 'By the time the rescue team arrived, the climbers ___ for nearly two days.', options: ['had been waiting', 'were waiting', 'have waited', 'waited'], answer: 0, explain: 'Hành động kéo dài tới một mốc quá khứ → quá khứ hoàn thành tiếp diễn. were waiting không nhấn mạnh khoảng thời gian trước mốc; have waited sai thì; waited không diễn đạt trước mốc.' },
    ],
    'modals-deduction': [
      { q: "She isn't answering her phone. She ___ be in a meeting.", options: ['could', 'ought', 'would have', 'had better'], answer: 0, explain: 'could = có thể (suy đoán hiện tại). ought đi với to; would have + V3 là quá khứ; had better dùng cho lời khuyên.' },
    ],
    'passive-voice': [
      { q: 'All applications ___ by the end of the month.', options: ['must be submitted', 'must submit', 'must be submit', 'must have submitted'], answer: 0, explain: 'Bị động với must: must be + V3. Các phương án còn lại sai dạng chủ động/bị động hoặc sai V3.' },
    ],
  };

  (g.GRAMMAR || []).forEach(l => {
    const ds = [].concat(RW[l.id] || [], FILL[l.id] || [], FORM[l.id] || [], ERR[l.id] || []);
    if (ds.length) l.drills = (l.drills || []).concat(ds);
    if (MC[l.id]) l.quiz = (l.quiz || []).concat(MC[l.id]);
  });
})(typeof self !== 'undefined' ? self : this);
