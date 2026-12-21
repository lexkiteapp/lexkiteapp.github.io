/* Bài tập kiểu Cambridge English (B1 Preliminary · B2 First · C1 Advanced) – Use of English: viết lại câu với từ cho sẵn,
 * điền từ vào chỗ trống (open cloze), tạo từ (word formation), trắc nghiệm điền từ (multiple-choice cloze). Tự biên soạn 100%, không chép đề thật. */
(function (g) {
  const K = w => `Từ cho sẵn: ${w} · giữ nguyên nghĩa, viết lại cả câu`;
  // ---------- Viết lại câu với từ cho sẵn (Key word transformation) ----------
  const RW = {
    'present-perfect': [
      { t: 'rewrite', q: 'I last visited my grandparents in June.', hint: K('SINCE'), a: ["I haven't visited my grandparents since June.", 'I have not visited my grandparents since June.'], ex: 'last + quá khứ đơn → hiện tại hoàn thành phủ định + since + mốc thời gian.' },
      { t: 'rewrite', q: 'It is ten years since they moved to Canada.', hint: K('LIVED'), a: ['They have lived in Canada for ten years.', "They've lived in Canada for ten years.", 'They have been living in Canada for ten years.'], ex: 'It is + khoảng thời gian + since + QKĐ ≈ hiện tại hoàn thành + for + khoảng thời gian.' },
    ],
    'past-perfect': [
      { t: 'rewrite', q: 'When we reached the station, the train was no longer there.', hint: K('LEFT'), a: ['When we reached the station, the train had left.', 'When we reached the station, the train had already left.'], ex: 'Hành động tàu đi xảy ra trước lúc đến ga → quá khứ hoàn thành (had left).' },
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
      { t: 'rewrite', q: "I don't have enough money, so I can't buy the laptop.", hint: K('IF'), a: ['If I had enough money, I could buy the laptop.', 'If I had enough money, I would buy the laptop.'], ex: 'Tình huống không có thật ở hiện tại → câu điều kiện loại 2 (if + QKĐ, would/could + V).' },
      { t: 'rewrite', q: "She didn't apply because she didn't know about the vacancy.", hint: K('HAD'), a: ['If she had known about the vacancy, she would have applied.', 'Had she known about the vacancy, she would have applied.'], ex: 'Điều không xảy ra trong quá khứ → loại 3 (if + had V3, would have V3); có thể đảo Had she known.' },
    ],
    'mixed-conditionals-wish': [
      { t: 'rewrite', q: 'I regret not studying harder at school.', hint: K('WISH'), a: ['I wish I had studied harder at school.'], ex: 'Tiếc nuối về quá khứ → wish + quá khứ hoàn thành.' },
      { t: 'rewrite', q: "It's a pity you can't come to the party.", hint: K('COULD'), a: ['I wish you could come to the party.'], ex: 'Tiếc về hiện tại → wish + quá khứ đơn/could.' },
    ],
    'reported-speech': [
      { t: 'rewrite', q: "'I'll phone you tomorrow,' Tom said to Anna.", hint: K('PROMISED'), a: ['Tom promised to phone Anna the next day.', 'Tom promised to phone Anna the following day.', 'Tom promised Anna that he would phone her the next day.', 'Tom promised Anna he would phone her the next day.'], ex: 'promise + to-V hoặc promise + that + would; tomorrow → the next/following day.' },
      { t: 'rewrite', q: "'Don't touch the wires,' the electrician told us.", hint: K('NOT'), a: ['The electrician told us not to touch the wires.'], ex: 'Câu mệnh lệnh phủ định tường thuật: told + O + not + to-V.' },
    ],
    'gerund-infinitive': [
      { t: 'rewrite', q: 'She said she was sorry for being late.', hint: K('APOLOGISED'), a: ['She apologised for being late.', 'She apologised for arriving late.'], ex: 'apologise for + V-ing: xin lỗi vì (sau giới từ dùng V-ing).' },
      { t: 'rewrite', q: "Jack's parents didn't let him stay out late.", hint: K('ALLOWED'), a: ["Jack wasn't allowed to stay out late.", 'Jack was not allowed to stay out late.'], ex: 'let sb do → be allowed to do (bị động của allow + to-V).' },
    ],
    'modals-deduction': [
      { t: 'rewrite', q: "I'm sure that she left her phone at the office.", hint: K('MUST'), a: ['She must have left her phone at the office.'], ex: 'Suy đoán chắc chắn về quá khứ: must have + V3.' },
      { t: 'rewrite', q: "It's possible that they missed the bus.", hint: K('MIGHT'), a: ['They might have missed the bus.', 'They may have missed the bus.', 'They could have missed the bus.'], ex: 'Khả năng có thể về quá khứ: might/may/could have + V3.' },
    ],
    'modals-obligation-advice': [
      { t: 'rewrite', q: "It's not necessary for you to bring your own lunch.", hint: K('NEED'), a: ["You don't need to bring your own lunch.", 'You do not need to bring your own lunch.', "You needn't bring your own lunch.", 'You need not bring your own lunch.'], ex: "Không cần thiết → don't need to / needn't + V nguyên mẫu." },
    ],
    'comparatives-superlatives': [
      { t: 'rewrite', q: 'I have never read a more boring book than this one.', hint: K('MOST'), a: ['This is the most boring book I have ever read.', "This is the most boring book I've ever read."], ex: 'Never + so sánh hơn → so sánh nhất + ever + hiện tại hoàn thành.' },
      { t: 'rewrite', q: "Tom isn't as tall as his brother.", hint: K('THAN'), a: ["Tom's brother is taller than Tom.", "Tom's brother is taller than he is.", 'His brother is taller than Tom.'], ex: 'not as … as ↔ so sánh hơn: B is taller than A.' },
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
      { t: 'fill', q: 'The report ___ been completed yet, so please wait.', a: ['has', "hasn't"], ex: 'Chưa hoàn thành (yet) → hiện tại hoàn thành bị động: has (not) been completed.' },
    ],
    'reported-speech': [
      { t: 'fill', q: 'She asked me ___ I had finished the report.', a: ['if', 'whether'], ex: 'Câu hỏi Yes/No tường thuật: asked + if/whether + S + V.' },
    ],
    'adverbial-clauses': [
      { t: 'fill', q: '___ the heavy rain, the match went ahead as planned.', a: ['Despite', 'In spite of'], ex: 'Despite + cụm danh từ (không có mệnh đề). Nếu có mệnh đề dùng although.' },
      { t: 'fill', q: "I'll lend you my notes ___ you promise to return them tomorrow.", a: ['provided', 'as long as', 'so long as', 'providing'], ex: 'provided (that)/as long as = với điều kiện.' },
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
      { q: "It's ___ to say that the festival was a great success.", options: ['fair', 'big', 'wide', 'true'], answer: 0, explain: "it's fair to say = nói cho công bằng thì…; big, wide không tạo cụm này; true không đi với to say theo cụm cố định này." },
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

  // ══════════ Bộ bổ sung Use of English (B2 First · C1 Advanced) – 2 bộ × 48 câu: viết lại câu, open cloze, tạo từ, trắc nghiệm điền từ ══════════
  // ---------- Bộ 1 · B2 First ----------
  const RW2 = {
    'present-perfect': [
      { t: 'rewrite', q: 'I started learning the guitar two years ago.', hint: K('BEEN'), a: ['I have been learning the guitar for two years.', "I've been learning the guitar for two years."], ex: 'started + ago → hiện tại hoàn thành tiếp diễn + for. Mẹo: thấy BEEN thì nghĩ tới have been + V-ing.' },
    ],
    'past-perfect': [
      { t: 'rewrite', q: 'The film started before we arrived at the cinema.', hint: K('HAD'), a: ['The film had started before we arrived at the cinema.', 'The film had already started when we arrived at the cinema.', 'When we arrived at the cinema, the film had started.', 'When we arrived at the cinema, the film had already started.'], ex: 'Việc xảy ra trước một mốc quá khứ → had + V3.' },
    ],
    'passive-voice': [
      { t: 'rewrite', q: 'They will announce the results on Friday.', hint: K('BE'), a: ['The results will be announced on Friday.'], ex: 'Bị động tương lai: will be + V3. Mẹo: đưa tân ngữ lên đầu câu.' },
    ],
    'passive-reporting-causative': [
      { t: 'rewrite', q: 'People believe that the painting is worth a million pounds.', hint: K('BELIEVED'), a: ['The painting is believed to be worth a million pounds.'], ex: 'S + is believed + to-V khi hai mệnh đề cùng thì.' },
      { t: 'rewrite', q: 'It is thought that the thieves escaped by boat.', hint: K('HAVE'), a: ['The thieves are thought to have escaped by boat.'], ex: 'Việc xảy ra trước lúc nói → to have + V3. Mẹo: escaped (quá khứ) → to have escaped.' },
      { t: 'rewrite', q: 'A burglar broke into their house last night.', hint: K('HAD'), a: ['They had their house broken into last night.', 'They had their house broken into by a burglar last night.'], ex: 'have + vật + V3 còn dùng cho việc không may xảy đến với mình.' },
    ],
    'conditionals-2-3': [
      { t: 'rewrite', q: "I didn't take an umbrella, so I got wet.", hint: K('IF'), a: ["If I had taken an umbrella, I wouldn't have got wet.", 'If I had taken an umbrella, I would not have got wet.', "If I had taken an umbrella, I wouldn't have gotten wet.", "I wouldn't have got wet if I had taken an umbrella."], ex: 'Điều kiện loại 3: If + had V3, would have V3. Mẹo: đảo khẳng định ↔ phủ định so với câu gốc.' },
      { t: 'rewrite', q: 'Without your help, I would have failed.', hint: K('BEEN'), a: ["If it hadn't been for your help, I would have failed.", 'If it had not been for your help, I would have failed.', 'Had it not been for your help, I would have failed.'], ex: 'Without + N ≈ If it had not been for + N (loại 3).' },
    ],
    'mixed-conditionals-wish': [
      { t: 'rewrite', q: 'I am sorry I shouted at you yesterday.', hint: K('WISH'), a: ["I wish I hadn't shouted at you yesterday.", 'I wish I had not shouted at you yesterday.'], ex: 'Tiếc việc quá khứ: wish + had (not) V3.' },
      { t: 'rewrite', q: "I don't have enough time to learn the piano.", hint: K('ONLY'), a: ['If only I had enough time to learn the piano.'], ex: 'If only + quá khứ đơn = ước cho hiện tại (mạnh hơn I wish).' },
    ],
    'reported-speech': [
      { t: 'rewrite', q: '"Where do you live?" the officer asked me.', hint: K('LIVED'), a: ['The officer asked me where I lived.'], ex: 'Câu hỏi gián tiếp: từ hỏi + S + V lùi thì, không đảo trợ động từ.' },
      { t: 'rewrite', q: '"You should see a doctor," my sister told me.', hint: K('ADVISED'), a: ['My sister advised me to see a doctor.'], ex: 'advise + người + to-V.' },
    ],
    'comparatives-superlatives': [
      { t: 'rewrite', q: 'I have never read a more interesting book than this.', hint: K('MOST'), a: ['This is the most interesting book I have ever read.', "This is the most interesting book I've ever read.", 'This is the most interesting book that I have ever read.'], ex: 'never … more + adj ≈ the most + adj … ever. Mẹo: never ↔ ever.' },
    ],
    'so-such-too-enough': [
      { t: 'rewrite', q: 'The soup was so hot that I could not eat it.', hint: K('TOO'), a: ['The soup was too hot for me to eat.', 'The soup was too hot to eat.'], ex: 'so + adj + that … not ≈ too + adj + (for sb) + to-V; bỏ it ở cuối.' },
    ],
    'gerund-infinitive': [
      { t: 'rewrite', q: '"Why don\'t we go to the beach?" said Maria.', hint: K('SUGGESTED'), a: ['Maria suggested going to the beach.', 'Maria suggested that we go to the beach.', 'Maria suggested that we should go to the beach.', 'Maria suggested we go to the beach.'], ex: 'suggest + V-ing hoặc suggest (that) + S + V; không dùng suggest to-V.' },
      { t: 'rewrite', q: '"I didn\'t break the window," said the boy.', hint: K('DENIED'), a: ['The boy denied breaking the window.', 'The boy denied having broken the window.', 'The boy denied that he had broken the window.'], ex: 'deny + V-ing. Mẹo: động từ tường thuật đã mang nghĩa phủ định nên bỏ not.' },
    ],
    'modals-deduction': [
      { t: 'rewrite', q: "I'm certain the neighbours heard the noise.", hint: K('MUST'), a: ['The neighbours must have heard the noise.'], ex: 'Chắc chắn về quá khứ: must have + V3.' },
      { t: 'rewrite', q: "It's impossible that she saw us; it was too dark.", hint: K('HAVE'), a: ["She can't have seen us; it was too dark.", 'She cannot have seen us; it was too dark.', "She couldn't have seen us; it was too dark."], ex: "Chắc chắn KHÔNG xảy ra trong quá khứ: can't have + V3 (không dùng mustn't have)." },
    ],
    'reason-contrast': [
      { t: 'rewrite', q: 'Although it was raining, they went for a walk.', hint: K('SPITE'), a: ['In spite of the rain, they went for a walk.', 'They went for a walk in spite of the rain.', 'In spite of the fact that it was raining, they went for a walk.'], ex: 'in spite of + N / V-ing; although + mệnh đề.' },
      { t: 'rewrite', q: 'She is rich, but she is not happy.', hint: K('THOUGH'), a: ['Rich though she is, she is not happy.', 'Though she is rich, she is not happy.', 'Even though she is rich, she is not happy.', "Though she is rich, she isn't happy."], ex: 'though + mệnh đề; văn trang trọng: adj + though + S + V.' },
    ],
    'inversion-cleft': [
      { t: 'rewrite', q: 'She had never tasted anything so delicious.', hint: K('NEVER'), a: ['Never had she tasted anything so delicious.', 'Never before had she tasted anything so delicious.'], ex: 'Trạng từ phủ định đứng đầu câu → đảo trợ động từ: Never had I + V3.' },
      { t: 'rewrite', q: 'As soon as we sat down, the phone rang.', hint: K('SOONER'), a: ['No sooner had we sat down than the phone rang.'], ex: 'No sooner + had + S + V3 + than + quá khứ đơn. Mẹo: sooner đi với than, hardly đi với when.' },
    ],
    'comparison-special': [
      { t: 'rewrite', q: 'As he gets older, he becomes more forgetful.', hint: K('THE'), a: ['The older he gets, the more forgetful he becomes.'], ex: 'So sánh kép: The + so sánh hơn + S + V, the + so sánh hơn + S + V.' },
    ],
    'purpose-result': [
      { t: 'rewrite', q: 'He left early because he did not want to miss the train.', hint: K('AS'), a: ['He left early so as not to miss the train.'], ex: 'Mục đích phủ định: so as not to + V (không viết so as to not).' },
    ],
  };
  const FILL2 = {
    'dependent-prepositions': [
      { t: 'fill', q: 'She apologised ___ being late and sat down quietly.', a: ['for'], ex: 'apologise for + V-ing = xin lỗi vì đã làm gì.' },
      { t: 'fill', q: 'He has always been keen ___ sailing.', a: ['on'], ex: 'be keen on + N / V-ing = rất thích.' },
      { t: 'fill', q: 'The success of the project depends largely ___ the weather.', a: ['on', 'upon'], ex: 'depend on + N = phụ thuộc vào.' },
    ],
    'relative-clauses': [
      { t: 'fill', q: 'The woman ___ car was stolen has gone to the police.', a: ['whose'], ex: 'Sau chỗ trống là danh từ (car) thuộc về người đứng trước → whose.' },
      { t: 'fill', q: 'The hotel ___ we stayed last summer has closed down.', a: ['where'], ex: 'Chỉ nơi chốn, mệnh đề sau đã đủ thành phần → where (= in which).' },
    ],
    'quantity-advanced': [
      { t: 'fill', q: 'There is hardly ___ milk left, so we need to buy some.', a: ['any'], ex: 'hardly mang nghĩa phủ định → any.' },
      { t: 'fill', q: 'There were very ___ people at the meeting, far fewer than expected.', a: ['few'], ex: 'very few + danh từ đếm được số nhiều = rất ít.' },
    ],
    'phrasal-verbs-grammar': [
      { t: 'fill', q: 'I have run ___ of coffee; could you lend me some?', a: ['out'], ex: 'run out of = hết.' },
      { t: 'fill', q: 'She takes ___ her mother: they have the same smile.', a: ['after'], ex: 'take after = giống (người thân lớn tuổi hơn).' },
      { t: 'fill', q: 'I could not make ___ what the sign said in the dark.', a: ['out'], ex: 'make out = nhìn/nghe ra, hiểu được.' },
    ],
    'reference-substitution': [
      { t: 'fill', q: 'I prefer this jacket to the blue ___.', a: ['one'], ex: 'one thay cho danh từ đếm được số ít đã nhắc (jacket).' },
      { t: 'fill', q: 'He said he would call, but he has not done ___ yet.', a: ['so'], ex: 'do so thay cho cả cụm động từ vừa nhắc (call).' },
    ],
    'purpose-result': [
      { t: 'fill', q: 'He spoke slowly so ___ everyone could follow him.', a: ['that'], ex: 'so that + mệnh đề chỉ mục đích.' },
      { t: 'fill', q: 'She wrote the address down in ___ she forgot it.', a: ['case'], ex: 'in case + mệnh đề = phòng khi.' },
    ],
    'adverbial-clauses': [
      { t: 'fill', q: 'I will phone you as ___ as I land.', a: ['soon'], ex: 'as soon as = ngay khi; mệnh đề sau dùng hiện tại đơn.' },
      { t: 'fill', q: 'You can borrow the car as ___ as you bring it back by six.', a: ['long'], ex: 'as long as = miễn là (điều kiện).' },
    ],
    'comparison-special': [
      { t: 'fill', q: 'The more you practise, ___ better you will play.', a: ['the'], ex: 'The more …, the better …: vế nào cũng có the.' },
      { t: 'fill', q: 'The exam was nowhere near ___ difficult as I had feared.', a: ['as'], ex: 'nowhere near as + adj + as = kém xa.' },
    ],
    'gerund-infinitive': [
      { t: 'fill', q: 'I am looking forward ___ seeing you next week.', a: ['to'], ex: 'look forward to + V-ing (to là giới từ).' },
    ],
    'modals-obligation-advice': [
      { t: 'fill', q: 'You had ___ leave now, or you will miss the bus.', a: ['better'], ex: 'had better + V nguyên mẫu = nên (kẻo có hậu quả).' },
    ],
    'reason-contrast': [
      { t: 'fill', q: '___ being exhausted, she insisted on finishing the report.', a: ['Despite'], ex: 'Despite + V-ing / N; không có of.' },
    ],
    'inversion-cleft': [
      { t: 'fill', q: 'Not only ___ he arrive late, but he also forgot the tickets.', a: ['did'], ex: 'Not only đứng đầu câu → đảo trợ động từ did + S + V.' },
      { t: 'fill', q: '___ was the manager who made the final decision, not me.', a: ['It'], ex: 'Câu chẻ: It was + thành phần nhấn mạnh + who/that …' },
    ],
    'mixed-conditionals-wish': [
      { t: 'fill', q: "It's high time the council ___ something about the traffic.", a: ['did'], ex: "It's (high) time + S + quá khứ đơn = đã đến lúc phải làm." },
    ],
  };
  const FORM2 = {
    'word-formation': [
      { t: 'form', q: 'Thank you for your ___; the party was wonderful. (GENEROUS)', a: ['generosity'], ex: 'Sau your cần danh từ: generous → generosity.' },
      { t: 'form', q: 'It was ___ of him to leave the door unlocked. (CARE)', a: ['careless'], ex: 'It was + adj + of sb; nghĩa tiêu cực → hậu tố -less.' },
      { t: 'form', q: 'The film was so ___ that I fell asleep. (BORE)', a: ['boring'], ex: 'Tính chất của sự vật → -ing; cảm xúc của người → -ed.' },
      { t: 'form', q: 'The instructions were ___, so nobody knew what to do. (CLEAR)', a: ['unclear'], ex: 'Vế sau cho thấy nghĩa phủ định → tiền tố un-.' },
      { t: 'form', q: 'Regular exercise will ___ your muscles. (STRONG)', a: ['strengthen'], ex: 'Sau will cần động từ: strong → strength → strengthen.' },
      { t: 'form', q: 'Many young people worry about ___. (EMPLOY)', a: ['unemployment'], ex: 'Sau giới từ cần danh từ; ngữ cảnh lo lắng → thêm un-. Mẹo: luôn kiểm tra có cần tiền tố phủ định không.' },
      { t: 'form', q: 'The weather changes every hour, so it is ___ to plan anything. (POSSIBLE)', a: ['impossible'], ex: 'possible → impossible (im- trước p, m, b).' },
      { t: 'form', q: 'His ___ to accept criticism makes him hard to work with. (ABLE)', a: ['inability'], ex: 'Sau His cần danh từ, nghĩa phủ định: able → ability → inability (không phải disability).' },
      { t: 'form', q: 'The new law proved highly ___ and was soon withdrawn. (POPULAR)', a: ['unpopular'], ex: 'Bị rút lại → nghĩa phủ định: unpopular.' },
      { t: 'form', q: 'He was dismissed for ___ behaviour. (PROFESSION)', a: ['unprofessional'], ex: 'Trước danh từ cần tính từ; bị sa thải → un- + professional.' },
      { t: 'form', q: 'The road was closed due to the ___ weather conditions. (PREDICT)', a: ['unpredictable'], ex: 'predict → predictable → unpredictable: hai bước biến đổi.' },
      { t: 'form', q: 'The witness gave a ___ account of the accident. (RELY)', a: ['reliable'], ex: 'Trước danh từ account cần tính từ: rely → reliable (y → i).' },
    ],
    'parts-of-speech-patterns': [
      { t: 'form', q: 'She smiled ___ and offered us some tea. (WARM)', a: ['warmly'], ex: 'Bổ nghĩa cho động từ smiled → trạng từ -ly.' },
      { t: 'form', q: 'The results were ___ different from what we had predicted. (SIGNIFY)', a: ['significantly'], ex: 'Bổ nghĩa cho tính từ different → trạng từ: signify → significant → significantly.' },
      { t: 'form', q: 'The medicine should ___ the pain within an hour. (LESS)', a: ['lessen'], ex: 'Sau should cần động từ: less → lessen (hậu tố -en).' },
      { t: 'form', q: 'Her latest novel is ___ by a real event. (INSPIRATION)', a: ['inspired'], ex: 'is + V3 + by → bị động: inspiration → inspire → inspired.' },
    ],
    nominalisation: [
      { t: 'form', q: 'There has been a sharp ___ in the price of fuel. (REDUCE)', a: ['reduction'], ex: 'Sau a sharp cần danh từ: reduce → reduction.' },
      { t: 'form', q: 'He gave a detailed ___ of the man he had seen. (DESCRIBE)', a: ['description'], ex: 'Sau a detailed cần danh từ: describe → description (be → p + tion).' },
      { t: 'form', q: 'The ___ of the bridge took three years. (CONSTRUCT)', a: ['construction'], ex: 'The + danh từ + of: construct → construction.' },
      { t: 'form', q: 'His ___ of the rules got him into trouble. (IGNORE)', a: ['ignorance'], ex: 'ignore → ignorance (hậu tố -ance).' },
      { t: 'form', q: 'She resigned because of a ___ with her manager. (AGREE)', a: ['disagreement'], ex: 'Sau a cần danh từ; từ chức → nghĩa phủ định: dis- + agree + -ment.' },
      { t: 'form', q: 'There is growing ___ that the climate is changing faster than predicted. (EVIDENT)', a: ['evidence'], ex: 'Sau tính từ growing cần danh từ: evident → evidence.' },
      { t: 'form', q: 'The ___ of the old theatre cost two million pounds. (RESTORE)', a: ['restoration'], ex: 'restore → restoration (bỏ e + ation).' },
      { t: 'form', q: 'They underestimated the ___ of the problem. (COMPLEX)', a: ['complexity'], ex: 'Sau the cần danh từ: complex → complexity.' },
    ],
  };
  const MC2 = {
    'phrasal-verbs-grammar': [
      { q: 'The meeting has been ___ off until next Tuesday.', options: ['put', 'taken', 'set', 'kept'], answer: 0, explain: 'put off = hoãn lại. take off = cất cánh; set off = khởi hành; keep off = tránh xa.' },
      { q: 'The concert was called ___ because of the storm.', options: ['out', 'up', 'off', 'away'], answer: 2, explain: 'call off = hủy bỏ. call out = gọi to; call up = gọi điện.' },
      { q: 'The film did not ___ up to my expectations.', options: ['go', 'keep', 'live', 'stand'], answer: 2, explain: 'live up to expectations = đáp ứng kỳ vọng. keep up with = theo kịp; stand up to = chống chọi.' },
    ],
    'idioms-style': [
      { q: 'Could you ___ me a favour and post this letter?', options: ['make', 'do', 'give', 'take'], answer: 1, explain: 'do sb a favour = giúp ai một việc (cụm cố định với do).' },
      { q: 'She ___ a great effort to arrive on time.', options: ['made', 'did', 'took', 'had'], answer: 0, explain: 'make an effort = nỗ lực. Mẹo: make đi với kết quả tạo ra (effort, mistake, decision).' },
      { q: 'The new manager quickly ___ a reputation for fairness.', options: ['gained', 'caught', 'reached', 'took'], answer: 0, explain: 'gain a reputation = tạo dựng được tiếng tăm.' },
      { q: 'She has a very good ___ of German.', options: ['control', 'command', 'power', 'hold'], answer: 1, explain: 'have a good command of + ngôn ngữ = thông thạo.' },
      { q: 'It never ___ my mind that he might be lying.', options: ['came', 'passed', 'crossed', 'reached'], answer: 2, explain: 'cross one’s mind = thoáng nghĩ tới.' },
      { q: 'The government has ___ strict limits on water use.', options: ['imposed', 'demanded', 'forced', 'ordered'], answer: 0, explain: 'impose limits on = áp đặt giới hạn lên.' },
      { q: 'I am afraid the tickets are no ___ available.', options: ['more', 'longer', 'further', 'later'], answer: 1, explain: 'no longer = không còn nữa (đứng trước tính từ / động từ chính).' },
      { q: 'He was on the ___ of giving up when help arrived.', options: ['line', 'point', 'border', 'limit'], answer: 1, explain: 'be on the point of + V-ing = sắp sửa làm gì.' },
      { q: 'There is no ___ in waiting any longer; they are not coming.', options: ['aim', 'reason', 'purpose', 'point'], answer: 3, explain: 'There is no point in + V-ing = chẳng ích gì.' },
      { q: 'The noise from the building site is getting on my ___.', options: ['mind', 'nerves', 'head', 'temper'], answer: 1, explain: 'get on sb’s nerves = làm ai khó chịu.' },
    ],
    'dependent-prepositions': [
      { q: 'He was accused ___ stealing a watch.', options: ['for', 'with', 'of', 'about'], answer: 2, explain: 'accuse sb of + V-ing. Mẹo: charge with, blame for, accuse of.' },
    ],
    'gerund-infinitive': [
      { q: 'I am not used to ___ up so early.', options: ['get', 'getting', 'got', 'be getting'], answer: 1, explain: 'be used to + V-ing (quen với); khác used to + V (đã từng).' },
      { q: 'She would rather ___ at home tonight.', options: ['to stay', 'staying', 'stay', 'stayed'], answer: 2, explain: 'would rather + V nguyên mẫu không to (cùng chủ ngữ).' },
    ],
    'so-such-too-enough': [
      { q: 'It was ___ a boring lecture that half the audience left.', options: ['so', 'too', 'very', 'such'], answer: 3, explain: 'such + a/an + adj + N + that. so đi với adj/adv không kèm danh từ.' },
    ],
    'modals-obligation-advice': [
      { q: 'You ___ have told me you were coming; I would have cooked.', options: ['must', 'can', 'would', 'should'], answer: 3, explain: 'should have + V3 = lẽ ra nên làm (trách nhẹ về quá khứ).' },
    ],
    'quantity-advanced': [
      { q: '___ of the two answers is correct; try again.', options: ['Neither', 'None', 'Both', 'All'], answer: 0, explain: 'Hai đối tượng + động từ số ít + nghĩa phủ định → Neither. None dùng cho từ ba trở lên.' },
    ],
    'tenses-ielts': [
      { q: 'By this time next year, I ___ my degree.', options: ['will finish', 'finish', 'am finishing', 'will have finished'], answer: 3, explain: 'By + mốc tương lai → tương lai hoàn thành: will have + V3.' },
    ],
    'adjectives-adverbs': [
      { q: 'He speaks English ___ than his brother.', options: ['more fluently', 'more fluent', 'most fluently', 'fluenter'], answer: 0, explain: 'Bổ nghĩa cho speaks cần trạng từ; có than → so sánh hơn: more fluently.' },
    ],
    'inversion-cleft': [
      { q: '___ had the meeting begun when the fire alarm went off.', options: ['Hardly', 'Rarely', 'No sooner', 'Only'], answer: 0, explain: 'Hardly + had + S + V3 + when. No sooner phải đi với than.' },
    ],
    'mixed-conditionals-wish': [
      { q: 'I would sooner you ___ smoke in here.', options: ["don't", "didn't", "won't", 'not'], answer: 1, explain: 'would sooner/rather + S khác + quá khứ đơn (nói về hiện tại).' },
    ],
    'reported-speech': [
      { q: 'He ___ to have lost his passport on the train.', options: ['claims', 'says', 'tells', 'insists'], answer: 0, explain: 'claim + to-V / to have V3. say và insist không đi trực tiếp với to-V; tell cần tân ngữ.' },
    ],
  };

  (g.GRAMMAR || []).forEach(l => {
    const ds = [].concat(RW[l.id] || [], FILL[l.id] || [], FORM[l.id] || [], ERR[l.id] || []);
    if (ds.length) l.drills = (l.drills || []).concat(ds);
    if (MC[l.id]) l.quiz = (l.quiz || []).concat(MC[l.id]);
    // Bộ bổ sung vào kho "Luyện thêm" tùy chọn (l.extra) – không kéo dài bài lõi quá vòng 30′
    const xd = [].concat(RW2[l.id] || [], FILL2[l.id] || [], FORM2[l.id] || []), xq = MC2[l.id] || [];
    if (xd.length || xq.length) { const e = l.extra || (l.extra = { quiz: [], drills: [] }); e.quiz = (e.quiz || []).concat(xq); e.drills = (e.drills || []).concat(xd); }
  });
})(typeof self !== 'undefined' ? self : this);
