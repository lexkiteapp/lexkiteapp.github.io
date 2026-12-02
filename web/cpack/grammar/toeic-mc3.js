// TOEIC Part 5 style multiple-choice items (workplace context), set 3, appended to each lesson's quiz.
(function (g) {
  const MC = {
    'passive-voice': [
      { q: 'The quarterly report ___ to all department heads by Friday.', options: ['will distribute', 'will be distributed', 'will be distributing', 'is distributing'], answer: 1, explain: 'Báo cáo là vật được phân phát nên cần bị động tương lai "will be distributed". "will distribute", "will be distributing" và "is distributing" đều là dạng chủ động nên cần tân ngữ phía sau.' },
      { q: 'All invoices must ___ before the end of the month.', options: ['be processed', 'process', 'be processing', 'processing'], answer: 0, explain: 'Sau "must" dùng "be + V3" cho bị động vì hóa đơn được xử lý: "be processed". "process" là chủ động, "be processing" là tiếp diễn chủ động, "processing" không đứng sau "must".' },
      { q: 'The new branch ___ by a team of local architects last year.', options: ['designed', 'has designed', 'was designed', 'was designing'], answer: 2, explain: 'Chi nhánh được thiết kế, có "last year" nên dùng bị động quá khứ đơn "was designed". "designed" thiếu trợ động từ, "has designed" và "was designing" là chủ động.' },
      { q: 'The conference room is currently ___ for the board meeting.', options: ['prepared being', 'prepare', 'been prepared', 'being prepared'], answer: 3, explain: '"currently" cho thấy hành động đang diễn ra, dùng bị động tiếp diễn "is being prepared". "prepared being" sai trật tự, "prepare" là nguyên mẫu, "been prepared" thiếu "being".' },
      { q: 'Applicants ___ of the decision within five business days.', options: ['notify', 'will notify', 'are notifying', 'will be notified'], answer: 3, explain: 'Ứng viên được thông báo nên cần bị động "will be notified". "notify", "will notify" và "are notifying" là chủ động, sẽ cần tân ngữ trực tiếp theo sau.' },
    ],
    'relative-clauses': [
      { q: 'The consultant ___ proposal was accepted will start Monday.', options: ['who', 'whom', 'whose', 'which'], answer: 2, explain: '"proposal" thuộc về nhà tư vấn nên dùng đại từ sở hữu "whose" + danh từ. "who" và "whom" không đi trước danh từ có chủ ngữ riêng, "which" dùng cho vật.' },
      { q: 'The software ___ we purchased last month has several bugs.', options: ['who', 'whose', 'what', 'that'], answer: 3, explain: 'Phần mềm là vật và là tân ngữ của "purchased" nên dùng "that". "who" dùng cho người, "whose" chỉ sở hữu, "what" không dẫn mệnh đề quan hệ sau danh từ.' },
      { q: 'Ms. Lee, ___ manages the Seoul office, will visit us.', options: ['that', 'who', 'which', 'whom'], answer: 1, explain: 'Mệnh đề không xác định sau dấu phẩy, chỉ người, làm chủ ngữ nên dùng "who". "that" không dùng sau dấu phẩy, "which" cho vật, "whom" là dạng tân ngữ.' },
      { q: 'The client with ___ we signed the contract is based in Dubai.', options: ['who', 'that', 'whom', 'whose'], answer: 2, explain: 'Sau giới từ "with" đại từ chỉ người phải là "whom". "who" và "that" không đứng ngay sau giới từ, "whose" cần danh từ phía sau.' },
      { q: 'The office in ___ the meeting is held has no windows.', options: ['which', 'that', 'where', 'whom'], answer: 0, explain: 'Sau giới từ "in" chỉ vật dùng "which": "in which". "that" không đứng sau giới từ, "in where" sai vì "where" đã mang nghĩa giới từ, "whom" dành cho người.' },
    ],
    'comparatives-superlatives': [
      { q: 'This year\'s sales were ___ than last year\'s.', options: ['more high', 'higher', 'highest', 'the higher'], answer: 1, explain: '"than" đi với so sánh hơn; tính từ ngắn "high" thành "higher". "more high" sai dạng, "highest" là so sánh nhất, "the higher" không đi với "than".' },
      { q: 'Of all the candidates, Mr. Cho is ___ qualified.', options: ['more', 'most', 'the most', 'the more'], answer: 2, explain: '"Of all the candidates" báo hiệu so sánh nhất của tính từ dài: "the most qualified". "more" và "the more" là so sánh hơn, "most" thiếu mạo từ "the".' },
      { q: 'The new printer is twice as ___ as the old one.', options: ['fast', 'faster', 'fastest', 'more fast'], answer: 0, explain: 'Cấu trúc "as ... as" dùng tính từ nguyên dạng: "as fast as". Dạng so sánh hơn, so sánh nhất hay "more fast" đều không đi giữa hai "as".' },
      { q: 'The ___ we finish, the sooner we can leave.', options: ['early', 'earlier', 'earliest', 'more early'], answer: 1, explain: 'Cấu trúc "The + so sánh hơn, the + so sánh hơn" nên chọn "earlier". "early" nguyên dạng, "earliest" so sánh nhất và "more early" đều sai.' },
      { q: 'Our delivery service is ___ reliable than any other in the city.', options: ['as', 'most', 'the most', 'more'], answer: 3, explain: '"than" cần so sánh hơn của tính từ dài: "more reliable". "as" đi với "as", "most" và "the most" là so sánh nhất nên không đi với "than".' },
    ],
    'conditionals-0-1': [
      { q: 'If the printer ___ out of paper, the display shows a warning.', options: ['will run', 'runs', 'ran', 'would run'], answer: 1, explain: 'Đây là sự thật luôn đúng (câu điều kiện loại 0) nên cả hai vế dùng hiện tại đơn: "runs". "will run", "ran" và "would run" không dùng trong mệnh đề if loại 0.' },
      { q: 'If you ___ the deadline, we will ask the client for an extension.', options: ['miss', 'will miss', 'missed', 'would miss'], answer: 0, explain: 'Câu điều kiện loại 1: mệnh đề if dùng hiện tại đơn "miss", vế chính dùng "will". "will miss" và "would miss" không đứng sau if, "missed" là quá khứ.' },
      { q: 'Unless the supplier ___ the order today, we will switch vendors.', options: ['will confirm', 'confirmed', 'confirms', 'would confirm'], answer: 2, explain: 'Sau "unless" trong điều kiện loại 1 dùng hiện tại đơn: "confirms". "will confirm" và "would confirm" không đứng sau unless, "confirmed" là quá khứ nên lệch với "will switch".' },
      { q: 'When the temperature ___ above 30 degrees, the cooling system starts automatically.', options: ['rose', 'will rise', 'would rise', 'rises'], answer: 3, explain: 'Sự việc lặp lại theo quy luật nên dùng hiện tại đơn "rises" sau "when". "rose" là quá khứ, "will rise" và "would rise" không dùng trong mệnh đề thời gian này.' },
      { q: 'If Mr. Tan ___ the proposal tomorrow, I will forward it to legal.', options: ['will send', 'would send', 'sent', 'sends'], answer: 3, explain: 'Điều kiện loại 1: mệnh đề if dùng hiện tại đơn "sends" dù nói về ngày mai. "will send" và "would send" không đứng sau if, "sent" là quá khứ.' },
    ],
    'gerund-infinitive': [
      { q: 'The firm decided ___ its Paris office next year.', options: ['closing', 'to close', 'close', 'closed'], answer: 1, explain: '"decide" đi với to-V nên chọn "to close". "closing" là V-ing, "close" nguyên mẫu không có "to", "closed" là quá khứ nên đều sai sau "decided".' },
      { q: 'Mr. Gomez avoids ___ personal calls during work hours.', options: ['to make', 'make', 'making', 'made'], answer: 2, explain: '"avoid" luôn đi với V-ing nên chọn "making". "to make" và "make" là dạng nguyên mẫu, "made" là quá khứ nên không đi sau "avoids".' },
      { q: 'We are looking forward to ___ you at the annual dinner.', options: ['see', 'to see', 'seeing', 'saw'], answer: 2, explain: 'Trong "look forward to", "to" là giới từ nên theo sau là V-ing: "seeing". "see" và "to see" là nguyên mẫu, "saw" là quá khứ.' },
      { q: 'The manager asked the team ___ the report by noon.', options: ['finishing', 'finish', 'to finish', 'finished'], answer: 2, explain: '"ask somebody to V" nên chọn "to finish". "finishing" là V-ing, "finish" thiếu "to", "finished" là quá khứ nên đều sai sau tân ngữ "the team".' },
      { q: 'Ms. Wu suggested ___ the meeting to Thursday.', options: ['to move', 'moving', 'move', 'moved'], answer: 1, explain: '"suggest" đi với V-ing nên chọn "moving". "to move" sai cấu trúc, "move" nguyên mẫu trần và "moved" quá khứ đều không đứng sau "suggested" trong câu này.' },
    ],
    'articles': [
      { q: 'Mr. Kim is ___ honest man who always keeps his word.', options: ['a', 'an', 'some', 'each'], answer: 1, explain: '"honest" bắt đầu bằng âm nguyên âm (h câm) nên dùng "an". "a" dùng trước phụ âm, còn "some" và "each" không đi với danh từ đếm được số ít "man" trong câu này.' },
      { q: 'We need ___ advice on how to cut costs.', options: ['an', 'a', 'some', 'many'], answer: 2, explain: '"advice" là danh từ không đếm được nên dùng "some". "an" và "a" chỉ đi với danh từ đếm được số ít, "many" chỉ đi với danh từ đếm được số nhiều.' },
      { q: 'The CEO announced the merger at ___ press conference held in Tokyo.', options: ['a', 'an', 'some', 'much'], answer: 0, explain: '"press" bắt đầu bằng phụ âm và đây là danh từ đếm được số ít nên dùng "a". "an" dùng trước nguyên âm, "some" và "much" không hợp với danh từ đếm được số ít.' },
      { q: 'Mr. Reyes is ___ only employee who speaks Korean.', options: ['a', 'an', 'the', 'some'], answer: 2, explain: '"only" xác định duy nhất một người nên dùng mạo từ xác định "the". "a" và "an" là bất định, "some" không đi với danh từ đếm được số ít.' },
      { q: 'It takes about ___ hour to drive to the plant.', options: ['a', 'an', 'the', 'one of'], answer: 1, explain: '"hour" bắt đầu bằng âm nguyên âm (h câm) nên dùng "an". "a" dùng trước phụ âm, "the" không hợp với ước lượng chung, "one of" cần danh từ số nhiều.' },
    ],
    'future-forms': [
      { q: 'The train to the client\'s site ___ at 9:15 tomorrow morning.', options: ['leave', 'leaves', 'will leaving', 'left'], answer: 1, explain: 'Lịch trình cố định của tàu dùng hiện tại đơn: "leaves" (chủ ngữ số ít). "leave" sai chia động từ, "will leaving" sai cấu trúc, "left" là quá khứ.' },
      { q: 'A: The projector is broken. B: I ___ the technician right away.', options: ['am going to call', 'will call', 'call', 'have called'], answer: 1, explain: 'Quyết định tức thời ngay lúc nói dùng "will": "will call". "am going to call" dùng cho kế hoạch có sẵn, "call" là hiện tại đơn, "have called" đã xong.' },
      { q: 'By the end of next year, the company ___ 500 stores.', options: ['will open', 'is opening', 'opens', 'will have opened'], answer: 3, explain: '"By the end of next year" báo hiệu hoàn thành trước một mốc tương lai nên dùng tương lai hoàn thành "will have opened". Các dạng còn lại không nhấn mạnh việc đã hoàn tất.' },
      { q: 'We ___ a new client at 3 p.m. tomorrow, so I can\'t join the call.', options: ['meet', 'will have met', 'are meeting', 'met'], answer: 2, explain: 'Cuộc hẹn đã sắp xếp trong tương lai gần dùng hiện tại tiếp diễn: "are meeting". "meet" không diễn tả kế hoạch, "will have met" là hoàn thành, "met" là quá khứ.' },
      { q: 'This time next week, I ___ on a beach in Bali.', options: ['will lie', 'will be lying', 'lie', 'will have lain'], answer: 1, explain: '"This time next week" chỉ hành động đang diễn ra tại một thời điểm tương lai nên dùng tương lai tiếp diễn "will be lying". Các dạng khác không diễn tả hành động đang diễn ra.' },
    ],
    'present-perfect': [
      { q: 'The company ___ three new products since January.', options: ['launches', 'launched', 'has launched', 'is launching'], answer: 2, explain: '"since January" cần hiện tại hoàn thành: "has launched". "launches" là hiện tại đơn, "launched" là quá khứ đơn, "is launching" là tiếp diễn nên không hợp với "since".' },
      { q: 'How long ___ Mr. Silva worked in the finance department?', options: ['did', 'has', 'is', 'does'], answer: 1, explain: '"How long" hỏi khoảng thời gian kéo dài tới hiện tại, kết hợp V3 "worked" nên cần "has" để tạo hiện tại hoàn thành. "did", "is", "does" không đi với V3.' },
      { q: 'We ___ the budget report yet.', options: ['have not completed', 'has not completed', 'did not completing', 'were not complete'], answer: 0, explain: '"yet" đi với hiện tại hoàn thành phủ định, chủ ngữ "We" nên dùng "have not completed". "has" sai chủ ngữ, hai dạng còn lại sai cấu trúc.' },
      { q: 'I ___ never seen such a detailed proposal.', options: ['did', 'have', 'am', 'was'], answer: 1, explain: '"never" + V3 "seen" cần trợ động từ "have" để tạo hiện tại hoàn thành. "did" cần nguyên mẫu, "am" và "was" không tạo thì với "seen".' },
      { q: 'Sales ___ steadily over the past decade.', options: ['rose', 'are rising', 'have risen', 'will rise'], answer: 2, explain: '"over the past decade" là khoảng thời gian tới hiện tại nên dùng hiện tại hoàn thành "have risen". "rose" là quá khứ đơn, "are rising" và "will rise" sai thì.' },
    ],
    'participle-clauses': [
      { q: '___ the contract carefully, Ms. Ortiz noticed a mistake.', options: ['Read', 'Reading', 'To be read', 'Having been read'], answer: 1, explain: 'Ms. Ortiz là người chủ động đọc nên dùng V-ing: "Reading". "Read" và "Having been read" mang nghĩa bị động, "To be read" chỉ mục đích hoặc bị động.' },
      { q: 'The documents ___ in the archive room are confidential.', options: ['keeping', 'kept', 'keep', 'were kept'], answer: 1, explain: 'Rút gọn mệnh đề quan hệ bị động bằng V3: "kept" (files được giữ). "keeping" là chủ động, "keep" sai chia, "were kept" thừa động từ vì đã có "are".' },
      { q: '___ by the heavy traffic, the courier arrived late.', options: ['Delay', 'Delaying', 'Delayed', 'To delay'], answer: 2, explain: 'Người giao hàng bị trì hoãn nên dùng V3 bị động: "Delayed". "Delay" là nguyên mẫu, "Delaying" là chủ động, "To delay" chỉ mục đích.' },
      { q: 'The employees ___ the seminar received a certificate.', options: ['attended', 'attending', 'attend', 'to attending'], answer: 1, explain: 'Rút gọn mệnh đề quan hệ chủ động bằng V-ing: "attending" (who attended). "attended" mang nghĩa bị động hoặc thiếu động từ chính, "attend" sai dạng, "to attending" sai cấu trúc.' },
      { q: '___ that the deadline was near, the team worked through the weekend.', options: ['Known', 'Know', 'To know', 'Knowing'], answer: 3, explain: 'Đội là chủ thể chủ động biết điều đó nên dùng V-ing: "Knowing". "Known" mang nghĩa bị động, "Know" là nguyên mẫu, "To know" chỉ mục đích.' },
    ],
    'parts-of-speech-patterns': [
      { q: 'The company\'s ___ growth impressed investors.', options: ['rapid', 'rapidly', 'rapidity', 'rapids'], answer: 0, explain: 'Trước danh từ "growth" cần tính từ nên chọn "rapid". "rapidly" là trạng từ, "rapidity" là danh từ, "rapids" là danh từ số nhiều (ghềnh) nên không hợp nghĩa.' },
      { q: 'Employees must submit their expense reports ___.', options: ['prompt', 'promptly', 'promptness', 'prompted'], answer: 1, explain: 'Cuối câu sau động từ "submit" và tân ngữ cần trạng từ nên chọn "promptly". "prompt" là tính từ, "promptness" là danh từ, "prompted" là quá khứ.' },
      { q: 'The firm offers ___ support to new clients.', options: ['technique', 'technician', 'technical', 'technically'], answer: 2, explain: 'Trước danh từ "support" cần tính từ nên chọn "technical". "technique" và "technician" là danh từ, "technically" là trạng từ nên không bổ nghĩa cho danh từ.' },
      { q: 'Ms. Hall is highly ___ of her team\'s efforts.', options: ['appreciate', 'appreciation', 'appreciative', 'appreciatively'], answer: 2, explain: 'Sau "is highly" cần tính từ đi với "of" nên chọn "appreciative". "appreciate" là động từ, "appreciation" là danh từ, "appreciatively" là trạng từ.' },
    ],
    'word-formation': [
      { q: 'The ___ of the new system saved us two hours a day.', options: ['efficiently', 'efficient', 'effective', 'efficiency'], answer: 3, explain: 'Sau "The" và trước "of" cần danh từ nên chọn "efficiency". "efficiently" là trạng từ, "efficient" và "effective" là tính từ nên không đứng làm chủ ngữ.' },
      { q: 'We treat all client data as strictly ___.', options: ['confide', 'confidence', 'confidential', 'confidentially'], answer: 2, explain: 'Sau trạng từ "strictly" và "as" cần tính từ bổ nghĩa cho "data" nên chọn "confidential". "confide" là động từ, "confidence" là danh từ, "confidentially" là trạng từ.' },
      { q: 'Mr. Evans is a highly ___ negotiator.', options: ['skilled', 'skill', 'skillfully', 'skilling'], answer: 0, explain: 'Sau "highly" và trước danh từ "negotiator" cần tính từ nên chọn "skilled". "skill" là danh từ, "skillfully" là trạng từ, "skilling" không phải từ đúng.' },
      { q: 'The ___ of the warehouse doubled storage capacity.', options: ['expand', 'expansion', 'expansive', 'expansively'], answer: 1, explain: 'Sau "The" và trước "of" cần danh từ nên chọn "expansion". "expand" là động từ, "expansive" là tính từ, "expansively" là trạng từ.' },
    ],
    'prepositions': [
      { q: 'The safety seminar will take place ___ Tuesday at 10 a.m.', options: ['in', 'at', 'on', 'by'], answer: 2, explain: 'Dùng "on" trước thứ trong tuần. "in" dùng cho tháng, năm hoặc buổi, "at" cho giờ cụ thể, "by" chỉ hạn chót.' },
      { q: 'Please submit the form ___ Friday at the latest.', options: ['by', 'during', 'since', 'at'], answer: 0, explain: '"by" chỉ hạn chót, hợp với "at the latest". "during" đi với khoảng thời gian, "since" chỉ mốc bắt đầu trong quá khứ, "at" dùng cho giờ cụ thể.' },
      { q: 'The meeting was postponed ___ the manager\'s illness.', options: ['because', 'due to', 'despite', 'although'], answer: 1, explain: 'Sau chỗ trống là cụm danh từ nên cần giới từ chỉ nguyên nhân: "due to". "because" và "although" cần mệnh đề, "despite" mang nghĩa nhượng bộ.' },
      { q: 'She has worked here ___ 2015.', options: ['for', 'since', 'during', 'from'], answer: 1, explain: '"since" đi với mốc thời gian cụ thể (2015) trong hiện tại hoàn thành. "for" đi với khoảng thời gian, "during" và "from" không hợp với thì này.' },
    ],
    'dependent-prepositions': [
      { q: 'Mr. Lopez is responsible ___ the training program.', options: ['of', 'to', 'for', 'with'], answer: 2, explain: '"responsible for" là cụm cố định, nghĩa là chịu trách nhiệm về việc gì. "of", "to" và "with" không đi với "responsible" theo nghĩa này.' },
      { q: 'The new policy is similar ___ the previous one.', options: ['with', 'to', 'from', 'of'], answer: 1, explain: '"similar to" là cụm cố định. "similar with", "similar from" và "similar of" đều sai.' },
      { q: 'We apologize ___ the delay in shipment.', options: ['for', 'of', 'to', 'at'], answer: 0, explain: '"apologize for" + lý do là cụm cố định. "apologize to" chỉ dùng trước người nhận lời xin lỗi, còn "of" và "at" không đi với "apologize".' },
      { q: 'The proposal depends ___ board approval.', options: ['of', 'to', 'in', 'on'], answer: 3, explain: '"depend on" là cụm cố định. "depend of", "depend to" và "depend in" đều sai giới từ.' },
    ],
    'conjunctions': [
      { q: '___ the weather was bad, the outdoor event went ahead.', options: ['Because', 'Although', 'Unless', 'So'], answer: 1, explain: 'Hai vế đối lập (thời tiết xấu nhưng sự kiện vẫn diễn ra) nên dùng "Although". "Because" chỉ nguyên nhân, "Unless" là trừ khi, "So" không đứng đầu mệnh đề phụ.' },
      { q: 'Staff must wear badges ___ they can enter the secure area.', options: ['so that', 'despite', 'because of', 'however'], answer: 0, explain: '"so that" + mệnh đề chỉ mục đích. "despite" và "because of" cần cụm danh từ, "however" là trạng từ nối câu, không nối mệnh đề trong một câu.' },
      { q: 'You may pay by card ___ in cash.', options: ['and', 'but', 'or', 'so'], answer: 2, explain: 'Hai lựa chọn thay thế nhau nên dùng "or". "and" nghĩa là cả hai, "but" chỉ đối lập, "so" chỉ kết quả.' },
      { q: 'Neither the manager ___ the assistant was aware of the change.', options: ['and', 'or', 'but', 'nor'], answer: 3, explain: '"Neither" luôn đi cặp với "nor". "and", "or" và "but" không tạo thành cặp đúng với "neither".' },
    ],
    'subject-verb-agreement': [
      { q: 'The list of new clients ___ on the manager\'s desk.', options: ['are', 'is', 'were', 'have been'], answer: 1, explain: 'Chủ ngữ chính là "list" (số ít), không phải "clients" nên dùng "is". "are", "were" và "have been" là dạng số nhiều.' },
      { q: 'Each of the employees ___ a laptop.', options: ['receives', 'receive', 'are receiving', 'have received'], answer: 0, explain: '"Each of" đi với động từ số ít nên chọn "receives". "receive", "are receiving" và "have received" là dạng số nhiều.' },
      { q: 'Neither the supervisors nor the director ___ available today.', options: ['are', 'were', 'is', 'have been'], answer: 2, explain: 'Với "neither ... nor", động từ hòa hợp với chủ ngữ gần nhất là "the director" (số ít) nên dùng "is". Các dạng còn lại là số nhiều.' },
      { q: 'A number of applicants ___ been interviewed so far.', options: ['has', 'is', 'was', 'have'], answer: 3, explain: '"A number of" + danh từ số nhiều đi với động từ số nhiều nên dùng "have" (have been). "has", "is" và "was" là số ít.' },
    ],
    'pronouns': [
      { q: 'Ms. Reed asked the interns to introduce ___ to the team.', options: ['them', 'themselves', 'theirs', 'they'], answer: 1, explain: 'Chủ thể và tân ngữ cùng là các thực tập sinh nên dùng đại từ phản thân "themselves". "them" chỉ người khác, "theirs" là sở hữu, "they" là chủ ngữ.' },
      { q: 'The decision is ___ to make, not ours.', options: ['her', 'she', 'hers', 'herself'], answer: 2, explain: 'Cần đại từ sở hữu đứng độc lập, đối ứng với "ours": "hers". "her" cần danh từ theo sau, "she" là chủ ngữ, "herself" là phản thân.' },
      { q: 'Please send the invoice to Mr. Hall or ___.', options: ['I', 'myself', 'my', 'me'], answer: 3, explain: 'Sau giới từ "to" cần đại từ tân ngữ nên chọn "me". "I" là chủ ngữ, "my" là tính từ sở hữu, "myself" là phản thân và không hợp ở đây.' },
      { q: 'Our supplier raised ___ prices last month.', options: ['its', 'it', 'it\'s', 'itself'], answer: 0, explain: 'Trước danh từ "prices" cần tính từ sở hữu nên chọn "its". "it" là chủ ngữ hoặc tân ngữ, "it\'s" là viết tắt của "it is", "itself" là phản thân.' },
    ],
    'countable-uncountable': [
      { q: 'The firm gave us useful ___ on tax planning.', options: ['advices', 'advice', 'an advice', 'advise'], answer: 1, explain: '"advice" là danh từ không đếm được, không thêm "s" và không có "an". "advices" và "an advice" sai, "advise" là động từ.' },
      { q: 'We don\'t have ___ time left before the deadline.', options: ['many', 'a few', 'much', 'several'], answer: 2, explain: '"time" là danh từ không đếm được, trong câu phủ định dùng "much". "many", "a few" và "several" chỉ đi với danh từ đếm được số nhiều.' },
      { q: 'Only ___ employees attended the optional workshop.', options: ['a little', 'much', 'a few', 'less'], answer: 2, explain: '"employees" là danh từ đếm được số nhiều nên dùng "a few". "a little" và "much" đi với danh từ không đếm được, "less" không chuẩn với danh từ đếm được.' },
      { q: 'The new office has modern ___.', options: ['equipment', 'equipments', 'an equipment', 'equipped'], answer: 0, explain: '"equipment" là danh từ không đếm được nên không có "s" hay "an". "equipments" và "an equipment" sai, "equipped" là tính từ hoặc quá khứ.' },
    ],
    'adjectives-adverbs': [
      { q: 'The presentation was ___ boring, so many guests left.', options: ['extreme', 'extremely', 'extremity', 'more extreme'], answer: 1, explain: 'Cần trạng từ bổ nghĩa cho tính từ "boring" nên chọn "extremely". "extreme" là tính từ, "extremity" là danh từ, "more extreme" không bổ nghĩa theo cách này.' },
      { q: 'Mr. Wu drives ___ to avoid accidents.', options: ['careful', 'care', 'carefully', 'carefulness'], answer: 2, explain: 'Sau động từ "drives" cần trạng từ chỉ cách thức nên chọn "carefully". "careful" là tính từ, "care" và "carefulness" là danh từ.' },
      { q: 'The new tablet works ___ than the previous model.', options: ['good', 'better', 'best', 'well'], answer: 1, explain: '"than" cần so sánh hơn; trạng từ "well" có dạng so sánh hơn là "better". "good" và "well" là nguyên dạng, "best" là so sánh nhất.' },
      { q: 'The soup tasted ___, so we asked for another bowl.', options: ['delicious', 'deliciously', 'delicacy', 'deliciousness'], answer: 0, explain: 'Sau động từ nối "tasted" cần tính từ nên chọn "delicious". "deliciously" là trạng từ, "delicacy" và "deliciousness" là danh từ.' },
    ],
    'tenses-ielts': [
      { q: 'By the time the auditors arrived, we ___ all the records.', options: ['organized', 'had organized', 'have organized', 'were organizing'], answer: 1, explain: 'Việc sắp xếp xong trước một mốc quá khứ ("arrived") nên dùng quá khứ hoàn thành "had organized". Các dạng còn lại không diễn tả việc hoàn tất trước mốc đó.' },
      { q: 'While Ms. Lopez ___ the report, the power went out.', options: ['was writing', 'wrote', 'has written', 'writes'], answer: 0, explain: 'Hành động đang diễn ra thì bị cắt ngang nên dùng quá khứ tiếp diễn "was writing". "wrote" là quá khứ đơn, "has written" và "writes" sai thì.' },
      { q: 'I ___ in this company for eight years by next June.', options: ['work', 'worked', 'will have worked', 'have worked'], answer: 2, explain: '"by next June" cần tương lai hoàn thành: "will have worked". "work" và "worked" không nói về thời điểm tương lai, "have worked" là hiện tại hoàn thành.' },
      { q: 'We ___ the new software since March, and it works well.', options: ['use', 'used', 'will use', 'have been using'], answer: 3, explain: '"since March" cần hiện tại hoàn thành tiếp diễn: "have been using". "use" là hiện tại đơn, "used" là quá khứ, "will use" là tương lai.' },
    ],
    'modals-obligation-advice': [
      { q: 'Visitors ___ wear a helmet on the construction site; it is mandatory.', options: ['should', 'must', 'might', 'could'], answer: 1, explain: 'Quy định bắt buộc nên dùng "must". "should" chỉ là lời khuyên, "might" và "could" chỉ khả năng nên không diễn tả sự bắt buộc.' },
      { q: 'You ___ see a doctor if the pain continues.', options: ['ought', 'should', 'need', 'had'], answer: 1, explain: 'Lời khuyên dùng "should" + V nguyên mẫu. "ought" cần "to", "need" và "had" không đứng trực tiếp trước động từ nguyên mẫu theo nghĩa này.' },
      { q: 'You ___ have called the client first; now he is angry.', options: ['must', 'should', 'might', 'would'], answer: 1, explain: 'Chỉ trích việc đáng lẽ nên làm mà đã không làm dùng "should have + V3". "must have" là suy đoán chắc chắn, "might have" là có thể, "would have" cần điều kiện.' },
      { q: 'Staff ___ to submit timesheets every Friday.', options: ['must', 'should', 'are required', 'may'], answer: 2, explain: 'Sau chỗ trống có "to" nên cần "are required" (bị động). "must", "should" và "may" là động từ khuyết thiếu, không đi với "to".' },
    ],
    'verb-types': [
      { q: 'The manager ___ the team a bonus.', options: ['said', 'explained', 'suggested', 'offered'], answer: 3, explain: '"offer" là động từ có hai tân ngữ (người + vật) nên chọn "offered". "said", "explained" và "suggested" không đi với cấu trúc "the team a bonus".' },
      { q: 'The meeting ___ at 9 a.m.', options: ['began', 'was began', 'has been began', 'begun'], answer: 0, explain: '"began" là quá khứ đơn của "begin", không cần tân ngữ. "was began" và "has been began" sai dạng, "begun" là V3 và thiếu trợ động từ.' },
      { q: 'The price of fuel has ___ sharply this quarter.', options: ['raised', 'risen', 'rose', 'arisen'], answer: 1, explain: '"rise" là nội động từ, V3 là "risen", không có tân ngữ. "raised" là ngoại động từ cần tân ngữ, "rose" là quá khứ, "arisen" nghĩa là phát sinh.' },
      { q: 'The report ___ weak sales in the Asian market.', options: ['seems', 'appears', 'looks', 'shows'], answer: 3, explain: '"shows" là ngoại động từ nên có tân ngữ "weak sales". "seems", "appears" và "looks" là động từ nối, đi với tính từ chứ không đi với danh từ trực tiếp.' },
    ]
  };
  (g.GRAMMAR || []).forEach(l => { if (MC[l.id]) l.quiz = (l.quiz || []).concat(MC[l.id]); });
})(typeof self !== 'undefined' ? self : this);
