/* TOEIC Reading – Test 3 (tự biên soạn) */
(function (g) {
  const T = g.TOEIC = g.TOEIC || { reading: [], listening: [] };
  T.reading.push({ id: 'tr3', test: 3, title: 'TOEIC Reading Test 3', parts: [

    /* ================= PART 5 ================= */
    { part: 5, title: 'Incomplete Sentences', instr: g.TQR[2],
      groups: [ { type: 'mcq', instr: '', items: [
        { n: 101, q: 'The new accounting software will help the finance team process invoices more -------.', options: ['productive', 'productivity', 'efficacy', 'efficiently'], a: 3, cue: 'process invoices more',
          explain: 'Cần trạng từ bổ nghĩa cho động từ "process" (dạng so sánh hơn "more + trạng từ") → "efficiently" (một cách hiệu quả). "productive" là tính từ; "productivity" và "efficacy" là danh từ – không bổ nghĩa cho động từ.' },
        { n: 102, q: 'Ms. Okafor ------- the regional sales conference in Lisbon next month.', options: ['attended', 'has attended', 'was attending', 'will attend'], a: 3, cue: 'next month',
          explain: '"next month" (tháng sau) chỉ tương lai → "will attend". Các phương án còn lại là quá khứ đơn, hiện tại hoàn thành và quá khứ tiếp diễn – không đi với mốc thời gian tương lai.' },
        { n: 103, q: 'All visitors must sign in at the security desk ------- entering the building.', options: ['before', 'during', 'until', 'among'], a: 0, cue: 'sign in at the security desk',
          explain: '"before + V-ing" = trước khi làm gì: phải ký tên ở bàn bảo vệ trước khi vào tòa nhà. "during" đi với danh từ chỉ khoảng thời gian (during the visit); "until" không hợp nghĩa; "among" = giữa (nhiều đối tượng).' },
        { n: 104, q: 'Because the consultant was unavailable, the managers prepared the budget proposal -------.', options: ['himself', 'themselves', 'ourselves', 'yourself'], a: 1, cue: 'the managers prepared the budget proposal',
          explain: 'Câu trả lời đúng vì cần dùng đại từ phản thân “themselves” để nhấn mạnh các quản lý tự chuẩn bị đề xuất; các lựa chọn khác không phải là đại từ phản thân phù hợp với chủ ngữ số nhiều.' },
        { n: 105, q: 'Applications for the summer internship program must be received ------- May 31.', options: ['until', 'by', 'since', 'within'], a: 1, cue: 'must be received',
          explain: '"by + mốc thời gian" = chậm nhất là, trước hạn (deadline) → "by May 31". "until" dùng cho hành động kéo dài liên tục; "since" đi với thì hoàn thành; "within" đi với khoảng thời gian (within 10 days).' },
        { n: 106, q: 'Customer feedback on the redesigned Web site has been overwhelmingly -------.', options: ['positive', 'positively', 'positivity', 'positiveness'], a: 0, cue: 'has been overwhelmingly',
          explain: 'Sau động từ liên kết "has been" cần tính từ làm bổ ngữ; "overwhelmingly" là trạng từ bổ nghĩa cho tính từ đó → "positive" (tích cực). "positively" là trạng từ; "positivity/positiveness" là danh từ.' },
        { n: 107, q: 'Harlow Electronics is ------- a new line of energy-saving refrigerators this spring.', options: ['including', 'involving', 'introducing', 'inquiring'], a: 2, cue: 'a new line of energy-saving refrigerators',
          explain: '"introduce a new line of products" = giới thiệu/ra mắt dòng sản phẩm mới → "introducing". "including" (bao gồm), "involving" (liên quan) không hợp nghĩa; "inquire" (hỏi) là nội động từ, cần "about".' },
        { n: 108, q: 'Employees ------- wish to attend the leadership workshop should register by Friday.', options: ['which', 'who', 'where', 'when'], a: 1, cue: 'Employees ------- wish',
          explain: 'Đại từ quan hệ thay cho người ("Employees") và làm chủ ngữ của "wish" → "who". "which" dùng cho vật; "where" chỉ nơi chốn, "when" chỉ thời gian.' },
        { n: 109, q: 'The renovation project was postponed ------- a shortage of construction materials.', options: ['as such', 'even though', 'due to', 'unless'], a: 2, cue: 'a shortage of construction materials',
          explain: '‘due to’ là giới từ đi kèm danh từ chỉ nguyên nhân (a shortage of construction materials). "even though" và "unless" là liên từ, phải đi với mệnh đề; "as such" (do đó) là cụm trạng từ, không đứng trước cụm danh từ.' },
        { n: 110, q: 'Ms. Lindqvist is responsible for ------- the company\'s social media accounts.', options: ['managing', 'manage', 'managed', 'manages'], a: 0, cue: 'is responsible for',
          explain: 'Sau giới từ "for" (be responsible for) động từ phải ở dạng V-ing → "managing". Các dạng nguyên mẫu, quá khứ, chia ngôi thứ ba không đứng sau giới từ.' },
        { n: 111, q: 'The hotel offers a free airport shuttle service for all ------- guests.', options: ['registers', 'registering', 'registration', 'registered'], a: 3, cue: 'guests',
          explain: 'Trước danh từ "guests" cần tính từ; khách "được đăng ký" (mang nghĩa bị động) → phân từ II "registered" (khách đã đăng ký lưu trú). "registering" mang nghĩa chủ động, không hợp; "registers/registration" không bổ nghĩa cho danh từ theo cách này.' },
        { n: 112, q: 'Our technicians are available ------- the clock to answer questions about your Internet service.', options: ['through', 'along', 'over', 'around'], a: 3, cue: 'the clock',
          explain: 'Thành ngữ cố định "around the clock" = suốt ngày đêm, 24/7. Các giới từ khác không tạo thành cụm có nghĩa với "the clock".' },
        { n: 113, q: 'The marketing team has ------- completed its analysis of last year\'s sales data.', options: ['already', 'still', 'ever', 'yet'], a: 0, cue: 'has ------- completed',
          explain: '"already" (đã… rồi) đứng giữa "has" và V3 trong câu khẳng định → "has already completed". "yet" dùng trong câu phủ định/nghi vấn và thường đứng cuối câu; "ever" dùng trong câu hỏi/phủ định; "still" không đi với hành động đã hoàn tất kiểu này.' },
        { n: 114, q: 'Of the three proposals submitted, Mr. Kaur\'s was clearly the ------- detailed.', options: ['more', 'much', 'most', 'many'], a: 2, cue: 'Of the three proposals … the',
          explain: 'So sánh trong nhóm từ ba đối tượng trở lên ("Of the three proposals") và có "the" → so sánh nhất "the most detailed". "more" dùng khi so sánh hai đối tượng.' },
        { n: 115, q: 'If the shipment ------- by Thursday, we will contact the supplier to request a refund.', options: ['will not arrive', 'does not arrive', 'did not arrive', 'not arriving'], a: 1, cue: 'we will contact',
          explain: 'Câu điều kiện loại 1: mệnh đề "If" dùng hiện tại đơn, mệnh đề chính dùng "will" → "does not arrive". Không dùng "will" trong mệnh đề If; "did not arrive" là loại 2; "not arriving" thiếu động từ chia.' },
        { n: 116, q: 'The guided factory tour lasts ------- ninety minutes and includes a product demonstration.', options: ['approximately', 'estimatedly', 'practically', 'calculatively'], a: 0, cue: 'ninety minutes',
          explain: 'Cần trạng từ bổ nghĩa cho số lượng "ninety minutes" → "approximately" (khoảng, xấp xỉ). "estimatedly" và "calculatively" không phải từ chuẩn; "practically" (gần như) không dùng để ước lượng thời lượng kiểu này.' },
        { n: 117, q: 'Ms. Ferraro was promoted to senior editor in ------- of her outstanding work on the annual report.', options: ['regard', 'response', 'reference', 'recognition'], a: 3, cue: 'was promoted … outstanding work',
          explain: '"in recognition of" = để ghi nhận (thành tích) → hợp nghĩa thăng chức vì làm việc xuất sắc. "in regard to / in reference to / in response to" đều đi với "to", không đi với "of", và nghĩa cũng không phù hợp.' },
        { n: 118, q: 'The conference room on the fifth floor is too small to ------- more than twelve people.', options: ['participate', 'accommodate', 'consist', 'proceed'], a: 1, cue: 'more than twelve people',
          explain: 'Cần ngoại động từ có tân ngữ "more than twelve people" với nghĩa "chứa được" → "accommodate". "participate (in)", "consist (of)", "proceed (with)" là nội động từ, không đi trực tiếp với tân ngữ.' },
        { n: 119, q: '------- the train was delayed by an hour, Mr. Salazar arrived in time for the client meeting.', options: ['Despite', 'Because', 'Although', 'Unless'], a: 2, cue: 'arrived in time',
          explain: 'Hai vế mang nghĩa tương phản (tàu trễ một tiếng nhưng vẫn đến kịp) và vế sau là mệnh đề → liên từ "Although" (mặc dù). "Despite" là giới từ, cần danh từ/V-ing; "Because" chỉ nguyên nhân; "Unless" = trừ khi.' },
        { n: 120, q: 'The new policy allows employees to work from home ------- two days per week.', options: ['until', 'within', 'up to', 'as of'], a: 2, cue: 'two days per week',
          explain: '"up to + số lượng" = tối đa, lên đến → được làm việc tại nhà tối đa hai ngày mỗi tuần. "until" chỉ mốc thời gian; "within" = trong vòng (khoảng thời gian); "as of" = kể từ (ngày nào).' },
        { n: 121, q: 'Neither of the candidates ------- the experience required for the senior accountant position.', options: ['are', 'has', 'having', 'to have'], a: 1, cue: 'Neither of the candidates',
          explain: 'Theo văn phong trang trọng (chuẩn TOEIC), "Neither of + danh từ số nhiều" đi với động từ số ít → "has". "are" sai vì động từ số nhiều không hợp với "Neither of", và "are the experience" vô nghĩa (ở đây cần động từ mang nghĩa sở hữu như "has", không phải động từ to be). "having/to have" không phải động từ chia, câu sẽ thiếu động từ chính.' },
        { n: 122, q: 'Please keep your receipt, as it will be needed for any returns or -------.', options: ['exchanging', 'exchanged', 'exchangeable', 'exchanges'], a: 3, cue: 'any returns or',
          explain: 'Cấu trúc song song với "or": "returns" là danh từ số nhiều → "exchanges" (việc đổi hàng). "exchanging/exchanged" là dạng động từ; "exchangeable" là tính từ.' },
        { n: 123, q: 'The company picnic will be held in the gymnasium ------- it rains on Saturday.', options: ['if', 'whereas', 'unless', 'so'], a: 0, cue: 'it rains on Saturday',
          explain: 'Logic điều kiện: NẾU trời mưa thì tổ chức trong nhà thi đấu → "if". "unless" (trừ khi) làm nghĩa ngược lại; "whereas" (trong khi đó) chỉ đối lập; "so" chỉ kết quả.' },
        { n: 124, q: 'Ms. Nakamura has worked at Ostrander Bank ------- she graduated from university in 2015.', options: ['for', 'since', 'during', 'when'], a: 1, cue: 'has worked',
          explain: 'Thì hiện tại hoàn thành + "since + mệnh đề quá khứ" (kể từ khi) → "since she graduated". "for" đi với khoảng thời gian; "during" đi với danh từ; "when" không dùng với hiện tại hoàn thành để chỉ mốc bắt đầu.' },
        { n: 125, q: 'Before signing the lease, tenants should read the terms and conditions -------.', options: ['thoroughly', 'completeness', 'complete', 'more complete'], a: 0, cue: 'read the terms and conditions',
          explain: 'Cần trạng từ bổ nghĩa cho động từ "read" (đứng sau tân ngữ) → "thoroughly" (kỹ lưỡng). "complete/more complete" là tính từ; "completeness" là danh từ.' },
        { n: 126, q: 'The CEO\'s speech at the annual meeting was so ------- that many shareholders asked for a copy.', options: ['inspired', 'inspiration', 'inspiring', 'inspire'], a: 2, cue: 'speech … was so',
          explain: 'Tính từ đuôi -ing mô tả tính chất của vật gây ra cảm xúc: bài phát biểu "truyền cảm hứng" → "inspiring". "inspired" (đuôi -ed) mô tả cảm xúc của người; "inspiration" là danh từ; "inspire" là động từ.' },
        { n: 127, q: 'The software update is expected to be ------- to all users by the end of the month.', options: ['avail', 'availably', 'availability', 'available'], a: 3, cue: 'to be ------- to all users',
          explain: 'Sau "to be" cần tính từ → "available to sb" (sẵn có cho ai). "availability" là danh từ; "availably" gần như không dùng; "avail" là động từ/danh từ.' },
        { n: 128, q: 'Rarely ------- the company exceeded its sales targets by such a wide margin.', options: ['have', 'did', 'was', 'has'], a: 3, cue: 'Rarely … exceeded',
          explain: 'Trạng từ phủ định "Rarely" đứng đầu câu → đảo ngữ trợ động từ lên trước chủ ngữ. Động từ "exceeded" là V3 → cần "has" (hiện tại hoàn thành, chủ ngữ số ít "the company"). "did" phải đi với động từ nguyên mẫu (did … exceed); "have" sai ngôi; "was" tạo bị động sai nghĩa.' },
        { n: 129, q: 'It is essential that every employee ------- the updated safety guidelines before the inspection.', options: ['reviewed', 'reviews', 'review', 'is reviewing'], a: 2, cue: 'It is essential that',
          explain: 'Cấu trúc giả định "It is essential that + S + V nguyên mẫu" (không chia theo ngôi) → "review". Các phương án chia theo ngôi hoặc theo thì đều sai trong cấu trúc này.' },
        { n: 130, q: 'By the time the auditors arrive next week, the accounting department ------- all the necessary documents.', options: ['will have prepared', 'has been prepared', 'creates', 'had been prepared'], a: 0, cue: 'By the time the auditors arrive next week',
          explain: '"By the time + hiện tại đơn" với mốc tương lai ("next week") → mệnh đề chính dùng tương lai hoàn thành "will have prepared" (sẽ đã chuẩn bị xong trước thời điểm đó). "has been prepared/had been prepared" là bị động, sai nghĩa và sai mốc thời gian; "creates" là hiện tại đơn, không diễn tả việc hoàn tất trước mốc tương lai.' }
      ] } ] },

    /* ================= PART 6 ================= */
    { part: 6, title: 'Text Completion', instr: g.TQR[1],
      passages: [
        { title: 'E-mail', text:
`To: All staff
From: Facilities Management
Date: March 3
Subject: Office relocation

Dear colleagues,

As you know, our team will move to the new building at 250 Carver Street over the weekend of March 15. To make the transition as smooth as possible, please pack the contents of your desk into the boxes -----(131)----- by the moving company. Label each box clearly with your name and your new desk number. -----(132)-----.

The movers will not be responsible for personal items such as plants or framed photos. -----(133)-----, we ask that you take these items home before Friday, March 14.

On Monday, March 17, members of the IT team will be on hand to help you -----(134)----- your computer and phone.

Thank you for your cooperation.

Facilities Management`,
          groups: [ { type: 'mcq', instr: g.TQR[12], items: [
            { n: 131, q: '(131)', options: ['providing', 'provided', 'provides', 'provision'], a: 1, cue: 'the boxes ------- by the moving company',
              explain: 'Rút gọn mệnh đề quan hệ bị động: "the boxes (which are) provided by the moving company" (những thùng do công ty chuyển nhà cung cấp) → V3 "provided". Có "by" chỉ tác nhân nên không dùng "providing" (chủ động); "provides/provision" sai từ loại.' },
            { n: 132, q: '(132)', options: ['The new building has a rooftop garden.', 'Desk numbers are listed on the floor plan attached to this e-mail.', 'The moving company was founded in 1998.', 'Please submit your expense reports by Thursday.'], a: 1, cue: 'your new desk number',
              explain: 'Câu trước yêu cầu ghi "new desk number" lên thùng → câu tiếp theo hợp lý là cho biết tìm số bàn mới ở đâu: trên sơ đồ tầng đính kèm. Các câu về vườn trên sân thượng, năm thành lập công ty chuyển nhà hay báo cáo chi phí không liên quan đến mạch văn.' },
            { n: 133, q: '(133)', options: ['Instead', 'Otherwise', 'Similarly', 'Therefore'], a: 3, cue: 'The movers will not be responsible for personal items',
              explain: 'Quan hệ nguyên nhân – kết quả: đội chuyển nhà không chịu trách nhiệm đồ cá nhân → VÌ VẬY hãy mang về nhà → "Therefore". "Otherwise" (nếu không thì), "Similarly" (tương tự), "Instead" (thay vào đó) không phù hợp logic.' },
            { n: 134, q: '(134)', options: ['connect', 'connection', 'connected', 'connecting'], a: 0, cue: 'help you',
              explain: 'Cấu trúc "help + somebody + V nguyên mẫu (hoặc to V)" → "help you connect" (giúp bạn kết nối máy tính và điện thoại). "connection" là danh từ; "connected/connecting" không theo sau "help sb".' }
          ] } ] },
        { title: 'Advertisement', text:
`Is your business ready to grow?

At Brightpath Business Academy, we offer evening and weekend courses designed for -----(135)----- professionals. Our instructors are experienced business owners who share practical strategies that you can use right away.

This fall, we are offering courses in digital marketing, basic accounting, and team leadership. Classes are small, with no more than fifteen students, so each participant receives -----(136)----- attention. -----(137)-----.

Register before August 31 and receive 20 percent off your first course. -----(138)----- more information, visit www.brightpathacademy.com.`,
          groups: [ { type: 'mcq', instr: g.TQR[16], items: [
            { n: 135, q: '(135)', options: ['work', 'worked', 'working', 'works'], a: 2, cue: '------- professionals',
              explain: 'Trước danh từ "professionals" cần tính từ; "working professionals" = người đang đi làm (nên khóa học mở buổi tối và cuối tuần). "worked" mang nghĩa bị động, không hợp; "work/works" là danh từ/động từ.' },
            { n: 136, q: '(136)', options: ['individual', 'individualize', 'individually', 'individuality'], a: 0, cue: 'receives ------- attention',
              explain: 'Trước danh từ "attention" cần tính từ → "individual attention" (sự quan tâm riêng đến từng người) – hợp với ý lớp nhỏ tối đa 15 học viên. "individually" là trạng từ; "individualize" là động từ; "individuality" là danh từ.' },
            { n: 137, q: '(137)', options: ['Courses can also be taken online by those who cannot attend in person.', 'Our building was designed by a local architect.', 'Last year\'s holiday party was a great success.', 'The academy is closed on weekends.'], a: 0, cue: 'Classes are small',
              explain: 'Đoạn văn đang giới thiệu hình thức và ưu điểm của khóa học → câu bổ sung "có thể học trực tuyến" là hợp lý. "closed on weekends" mâu thuẫn với "evening and weekend courses"; thông tin về kiến trúc sư hay tiệc cuối năm lạc đề.' },
            { n: 138, q: '(138)', options: ['In', 'At', 'For', 'With'], a: 2, cue: 'more information, visit',
              explain: 'Cụm cố định "For more information, …" = Để biết thêm thông tin, hãy… → "For" (chỉ mục đích).' }
          ] } ] },
        { title: 'Article', text:
`RIVERTON (June 4) – Calloway Coffee Roasters, a small company that started in a garage eight years ago, -----(139)----- its third café in downtown Riverton next week. The new location on Market Street will feature a glass-walled roasting room, allowing customers to see exactly how the beans are -----(140)-----.

Founder Delia Marsh says the company's success comes from its close relationships with farmers. "We buy directly from growers in Colombia and Ethiopia," she explained. "-----(141)-----."

To celebrate the opening, Calloway will offer free coffee tastings every afternoon -----(142)----- the first week.`,
          groups: [ { type: 'mcq', instr: g.TQR[6], items: [
            { n: 139, q: '(139)', options: ['opened', 'will open', 'has opened', 'was opening'], a: 1, cue: 'next week',
              explain: '"next week" chỉ tương lai → "will open". Các thì quá khứ và hiện tại hoàn thành không đi với mốc tương lai.' },
            { n: 140, q: '(140)', options: ['roasting', 'roasted', 'roast', 'roasts'], a: 1, cue: 'how the beans are',
              explain: 'Hạt cà phê "được rang" → bị động "are roasted" (be + V3). "are roasting" nghĩa là hạt cà phê tự rang – sai nghĩa; "roast/roasts" không đứng sau "are".' },
            { n: 141, q: '(141)', options: ['The new café will feature a selection of pastries sourced from local bakeries each morning.', 'Customers can enjoy free Wi‑Fi throughout the space, making it a popular spot for remote workers.', 'The interior design incorporates reclaimed wood and vintage lighting to create a cozy atmosphere.', 'This allows us to pay fair prices and guarantee consistent quality.'], a: 3, cue: 'We buy directly from growers',
              explain: 'Câu trước nói mua trực tiếp từ nông dân → câu sau giải thích lợi ích: "This allows us to pay fair prices…" ("This" thay cho việc mua trực tiếp) – khớp với ý "thành công nhờ quan hệ với nông dân". Các câu khác không nối tiếp lời của nhà sáng lập.' },
            { n: 142, q: '(142)', options: ['while', 'among', 'between', 'throughout'], a: 3, cue: 'every afternoon ------- the first week',
              explain: '"throughout + khoảng thời gian" = suốt, trong toàn bộ → suốt tuần đầu tiên. "while" là liên từ (cần mệnh đề); "among" dùng cho nhóm đối tượng; "between" cần hai mốc (between … and …).' }
          ] } ] },
        { title: 'Letter', text:
`Dear Mr. Ostrowski,

Thank you for being a loyal subscriber to Coastal Living Monthly. We are writing to let you know about an important change to your subscription.

Beginning with the January issue, the magazine will be -----(143)----- in digital format only. This decision was made to reduce our environmental impact and to keep subscription prices low. -----(144)-----.

Your current subscription will continue -----(145)----- interruption. Each month, you will receive an e-mail with a link to the latest issue, which you can read on any computer, tablet, or phone.

If you would prefer to cancel your subscription, please contact our customer service team. A refund for any remaining issues will be -----(146)----- to your original payment method.

Sincerely,
Hannah Celik
Subscriber Services`,
          groups: [ { type: 'mcq', instr: g.TQR[13], items: [
            { n: 143, q: '(143)', options: ['publish', 'published', 'publishing', 'publisher'], a: 1, cue: 'the magazine will be',
              explain: 'Tạp chí "được xuất bản" → bị động "will be published". "will be publishing" cần tân ngữ và chủ ngữ phải là người xuất bản; "publish" và "publisher" không đứng sau "will be" trong nghĩa này.' },
            { n: 144, q: '(144)', options: ['Our offices will move to a new location in March.', 'Readers can submit photos for our annual contest.', 'Printed copies will remain available at newsstands.', 'In fact, the annual price will stay the same for at least two years.'], a: 3, cue: 'to keep subscription prices low',
              explain: 'Câu trước nhắc lý do "giữ giá thuê bao thấp" → câu tiếp "In fact, the annual price will stay the same…" (thực tế giá năm sẽ giữ nguyên) bổ sung đúng ý. "Printed copies will remain available" mâu thuẫn với "digital format only"; hai câu còn lại lạc đề.' },
            { n: 145, q: '(145)', options: ['with', 'except', 'without', 'beyond'], a: 2, cue: 'continue ------- interruption',
              explain: 'Cụm "continue without interruption" = tiếp tục không bị gián đoạn. "with interruption" ngược ý đoạn văn (vẫn nhận email mỗi tháng); "except/beyond" không hợp nghĩa.' },
            { n: 146, q: '(146)', options: ['issued', 'issuing', 'issue', 'issuance'], a: 0, cue: 'A refund … will be',
              explain: 'Khoản hoàn tiền "được cấp/chuyển" → bị động "will be issued". "issuing" là chủ động; "issue/issuance" là danh từ hoặc động từ nguyên mẫu, không đứng sau "will be" ở đây.' }
          ] } ] }
      ] },

    /* ================= PART 7 ================= */
    { part: 7, title: 'Reading Comprehension', instr: g.TQR[0],
      passages: [
        { title: 'Notice', text:
`NOTICE TO ALL TENANTS – HOLLIS PLAZA OFFICE TOWER

The underground parking garage will be closed on Saturday, October 18, from 7:00 A.M. to 6:00 P.M. so that the floor can be resurfaced and the parking lines repainted. Vehicles left in the garage after 7:00 A.M. will be moved to the lot on Bexley Street at the owner's expense.

During the closure, tenants may park free of charge at the Bexley Street lot by showing their Hollis Plaza parking permit to the attendant. The lot is a five-minute walk from the main entrance of the building.

Questions may be directed to the building management office at extension 210.`,
          groups: [ { type: 'mcq', instr: g.TQR[14], items: [
            { n: 147, q: 'Why will the parking garage be closed?', options: ['To install security cameras', 'To host a community event', 'To carry out maintenance work', 'To add more parking spaces'], a: 2, cue: 'so that the floor can be resurfaced and the parking lines repainted',
              explain: 'Bãi đóng cửa để "resurface the floor" (làm lại mặt sàn) và "repaint the parking lines" (sơn lại vạch đỗ xe) → công việc bảo trì (C). Sơn lại vạch không có nghĩa là thêm chỗ đỗ (D).' },
            { n: 148, q: 'What should tenants show at the Bexley Street lot?', options: ['A parking permit', 'A building ID card', 'A payment receipt', 'A letter from management'], a: 0, cue: 'by showing their Hollis Plaza parking permit to the attendant',
              explain: '"by showing their Hollis Plaza parking permit" → xuất trình giấy phép đỗ xe (A). Đỗ xe miễn phí nên không cần biên lai (C).' }
          ] } ] },
        { title: 'Text-message chain', text:
`Marta Klein [9:12 A.M.]: Hi, Joon. I'm at the Pemberton Hotel for the client workshop, but the box of handouts isn't here.
Joon Park [9:14 A.M.]: Really? The print shop said it would deliver to the hotel by 8:30.
Marta Klein [9:15 A.M.]: I've checked with the front desk twice. Nothing.
Joon Park [9:17 A.M.]: Let me call the shop.
Joon Park [9:21 A.M.]: Bad news. The driver took the box to our office by mistake.
Marta Klein [9:22 A.M.]: The workshop starts at 10:00.
Joon Park [9:23 A.M.]: I'll grab a taxi and bring it over myself. I should be there by 9:45.
Marta Klein [9:24 A.M.]: You're a lifesaver. I'll set up the room in the meantime.`,
          groups: [ { type: 'mcq', instr: g.TQR[5], items: [
            { n: 149, q: 'At 9:22 A.M., what does Ms. Klein imply when she writes, "The workshop starts at 10:00"?', options: ['She is asking the participants to arrive earlier.', 'She mentioned that the venue had changed.', 'She said she would need to reschedule the meeting.', 'She is worried the handouts will not arrive in time.'], a: 3, cue: 'The driver took the box to our office by mistake.',
              explain: 'Ngay sau khi biết thùng tài liệu bị giao nhầm về văn phòng, cô nhắc "workshop bắt đầu lúc 10 giờ" → hàm ý lo không kịp có tài liệu (D). Không có dấu hiệu muốn hoãn hay rời khách sạn – cô còn chuẩn bị phòng trong lúc chờ.' },
            { n: 150, q: 'What will Mr. Park most likely do next?', options: ['Call the print shop again', 'Take a taxi to the hotel', 'Set up a workshop room', 'Print new handouts'], a: 1, cue: "I'll grab a taxi and bring it over myself",
              explain: '"I\'ll grab a taxi and bring it over myself" → bắt taxi mang thùng tài liệu đến khách sạn (B). Việc chuẩn bị phòng (C) là của cô Klein.' }
          ] } ] },
        { title: 'Job advertisement', text:
`Wellmont Medical Center – Now Hiring
Administrative Assistant (Full-time)

Wellmont Medical Center is seeking an organized and friendly administrative assistant to support our outpatient department.

Responsibilities:
• Greet patients and check them in
• Schedule appointments and send reminders
• Maintain patient records in our electronic system
• Answer phone calls and respond to e-mail inquiries

Requirements:
• At least two years of office experience
• Strong computer skills
• Excellent communication skills

Experience in a medical setting is preferred but not required. Training on our records system will be provided to the successful candidate.

Hours: Monday to Friday, 8:00 A.M. to 4:30 P.M. No evening or weekend work.

To apply, send a résumé and the names of two references to the Human Resources office by July 15.`,
          groups: [ { type: 'mcq', instr: 'Questions 151-153 refer to the following job advertisement.', items: [
            { n: 151, q: 'What is NOT mentioned as a responsibility of the position?', options: ['Ordering medical supplies', 'Checking in patients', 'Updating patient records', 'Responding to inquiries'], a: 0, cue: 'Responsibilities:',
              explain: 'Danh sách nhiệm vụ có: đón và làm thủ tục cho bệnh nhân (B), quản lý hồ sơ bệnh nhân (C), trả lời điện thoại/email (D). Đặt mua vật tư y tế (A) không được nhắc đến → đáp án.' },
            { n: 152, q: 'What is indicated about the position?', options: ['It requires weekend work.', 'It is a part-time job.', 'It includes training.', 'It requires medical experience.'], a: 2, cue: 'Training on our records system will be provided',
              explain: '"Training on our records system will be provided" → có đào tạo (C). A sai ("No evening or weekend work"); B sai ("Full-time"); D sai vì kinh nghiệm y tế chỉ là "preferred but not required" (ưu tiên, không bắt buộc).' },
            { n: 153, q: 'What are applicants asked to submit along with a résumé?', options: ['A completed application form', 'A recent photograph', 'A list of previous employers', 'Information about references'], a: 3, cue: 'the names of two references',
              explain: 'Thông báo chỉ yêu cầu gửi hồ sơ và tên hai người giới thiệu, vì vậy “thông tin về người giới thiệu” là đáp án đúng. Các lựa chọn khác như mẫu đơn đăng ký, ảnh cá nhân, danh sách các công ty đã làm việc không được đề cập trong yêu cầu, do đó sai.' }
          ] } ] },
        { title: 'E-mail', text:
`To: Kenji Moto
From: Anneliese Brandt, Customer Relations, Verdant Air
Date: September 3
Subject: Your recent flight

Dear Mr. Moto,

Thank you for contacting us about your flight from Frankfurt to Osaka on August 28. We sincerely apologize that your suitcase did not arrive with you. —[1]— Our records show that it was mistakenly loaded onto a flight to Seoul during a busy period at Frankfurt Airport.

I am pleased to confirm that your suitcase was delivered to your hotel in Osaka on August 30. —[2]— As you requested, we have also reviewed the receipts you submitted for clothing and toiletries purchased while you waited. —[3]— A payment of €185 has been approved and will be transferred to your bank account within ten business days.

In addition, as a gesture of goodwill, we have added 5,000 bonus miles to your Verdant Air Rewards account. —[4]—

We hope to welcome you on board again soon.

Sincerely,
Anneliese Brandt`,
          groups: [ { type: 'mcq', instr: 'Questions 154-157 refer to the following e-mail.', items: [
            { n: 154, q: 'Why did Ms. Brandt write the e-mail?', options: ['To confirm your seat reservation', 'To respond to a customer complaint', 'To provide travel insurance options', 'To update your frequent flyer status'], a: 1, cue: 'Thank you for contacting us about your flight',
              explain: 'Email bắt đầu bằng lời cảm ơn và lời xin lỗi, cho thấy đây là phản hồi khiếu nại; các lựa chọn khác nói về xác nhận đặt chỗ, bảo hiểm du lịch hoặc hạng khách hàng thường xuyên, không phù hợp với nội dung.' },
            { n: 155, q: 'What happened to Mr. Moto\'s suitcase?', options: ['It was damaged during transit.', 'It was delayed in Frankfurt.', 'It was never recovered.', 'It was sent to the wrong city.'], a: 3, cue: 'it was mistakenly loaded onto a flight to Seoul',
              explain: 'Vali bị chất nhầm lên chuyến bay đi Seoul → bị gửi đến sai thành phố (D). Vali sau đó đã được giao đến khách sạn ở Osaka nên không mất hẳn (C); không có thông tin hư hỏng (A).' },
            { n: 156, q: 'What will Mr. Moto receive within ten business days?', options: ['A reimbursement', 'His suitcase', 'A free ticket', 'A new rewards card'], a: 0, cue: 'A payment of €185 has been approved and will be transferred to your bank account within ten business days',
              explain: 'Khoản €185 bồi hoàn chi phí mua quần áo, đồ dùng cá nhân sẽ được chuyển trong 10 ngày làm việc → reimbursement (khoản hoàn tiền) (A). Vali đã được giao ngày 30/8 (B sai).' },
            { n: 157, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "All of them meet the requirements of our compensation policy."', options: ['[1]', '[2]', '[3]', '[4]'], a: 2, cue: 'we have also reviewed the receipts you submitted',
              explain: '"All of them" phải thay cho một danh từ số nhiều ngay trước đó → "the receipts" (các biên lai đã được xem xét). Đặt ở [3] tạo mạch hợp lý: biên lai đều hợp lệ → khoản thanh toán €185 được duyệt.' }
          ] } ] },
        { title: 'Article', text:
`FAIRVIEW (May 12) – Shared office spaces are becoming increasingly popular among small businesses in Fairview. According to a recent survey by the Fairview Chamber of Commerce, the number of companies renting desks in shared offices has risen by 40 percent over the past three years.

One of the city's largest providers, WorkNest, opened its fourth location last month in a former textile factory on Dunmore Avenue. The building offers 120 desks, private meeting rooms, and a café. "Our members include graphic designers, software developers, and accountants," said WorkNest manager Paulo Reyes. "Many of them tell us that the biggest advantage is flexibility. They can rent a desk one month at a time instead of signing a long-term lease."

However, not everyone is convinced. Some business owners say that shared offices can be noisy and lack privacy. In response, WorkNest has installed soundproof phone booths at all of its locations.`,
          groups: [ { type: 'mcq', instr: g.TQR[8], items: [
            { n: 158, q: g.TQR[3], options: ['The demolition of an old warehouse', 'The growing use of shared workspaces', 'The renovation of a historic library', 'A report on regional manufacturing trends'], a: 1, cue: 'Shared office spaces are becoming increasingly popular',
              explain: 'Câu chủ đề: văn phòng dùng chung ngày càng phổ biến với doanh nghiệp nhỏ → B. Bài không nói về phá dỡ nhà kho hay cải tạo thư viện; nhà máy dệt cũ chỉ là địa điểm của WorkNest, không phải báo cáo về ngành sản xuất.' },
            { n: 159, q: 'According to Mr. Reyes, why do members like WorkNest?', options: ['It is located near public transportation.', 'It does not require long-term commitments.', 'It offers free meals.', 'It provides business training.'], a: 1, cue: 'They can rent a desk one month at a time instead of signing a long-term lease',
              explain: 'Ưu điểm lớn nhất là sự linh hoạt: thuê theo từng tháng thay vì ký hợp đồng dài hạn → "does not require long-term commitments" (B). Các lựa chọn khác không được nhắc đến.' },
            { n: 160, q: 'What has WorkNest done to address a concern?', options: ['It has introduced a loyalty rewards program.', 'It has added a rooftop café for members.', 'It has installed quiet spaces for phone calls.', 'It has upgraded its internet bandwidth throughout the building.'], a: 2, cue: 'WorkNest has installed soundproof phone booths',
              explain: 'Để giải quyết lo ngại về tiếng ồn và thiếu riêng tư, WorkNest đã lắp “buồng điện thoại cách âm” → “đã cài đặt không gian yên tĩnh cho các cuộc gọi”. Các lựa chọn còn lại đề cập đến việc mở café, chương trình thưởng hay nâng cấp mạng, không liên quan đến biện pháp giảm tiếng ồn, vì vậy sai.' }
          ] } ] },
        { title: 'Online chat discussion', text:
`Rachel Dunn [11:02 A.M.]: Hi, team. The client from Oakridge Foods just told me they want to see the packaging designs on Wednesday instead of Friday. Their marketing director will be on vacation at the end of the week.
Victor Lam [11:04 A.M.]: Wednesday? That's only two days away.
Rachel Dunn [11:05 A.M.]: I know. Where are we with everything?
Sofia Grant [11:06 A.M.]: The cereal box designs are done. I just need to print color samples.
Victor Lam [11:08 A.M.]: The juice bottle labels are another matter. I'm still waiting for the final nutrition information from their product team.
Rachel Dunn [11:09 A.M.]: I'll call their product manager right now and ask her to send it today.
Ahmed Saleh [11:11 A.M.]: Sofia, the large-format printer is booked by the sales department all day tomorrow. Should I reserve it for you this afternoon?
Sofia Grant [11:12 A.M.]: Yes, please. Two o'clock would be ideal.
Ahmed Saleh [11:13 A.M.]: Done. It's yours from 2:00 to 4:00.`,
          groups: [ { type: 'mcq', instr: g.TQR[4], items: [
            { n: 161, q: 'Why was the presentation moved to an earlier date?', options: ['A design needs to be revised.', 'A printer is broken.', 'A client representative will be away.', 'The sales department requested a change.'], a: 2, cue: 'Their marketing director will be on vacation at the end of the week',
              explain: 'Giám đốc marketing của khách hàng đi nghỉ cuối tuần → một đại diện khách hàng sẽ vắng mặt (C). Máy in không hỏng mà chỉ bị phòng kinh doanh đặt trước (B sai).' },
            { n: 162, q: 'What is suggested about Ms. Grant?', options: ['She has completed some designs.', 'She works in the sales department.', 'She will travel on Friday.', 'She needs nutrition information.'], a: 0, cue: 'The cereal box designs are done',
              explain: '"The cereal box designs are done" → cô đã hoàn thành thiết kế hộp ngũ cốc (A). Người cần thông tin dinh dưỡng là Victor Lam (D sai).' },
            { n: 163, q: 'At 11:08 A.M., what does Mr. Lam mean when he writes, "The juice bottle labels are another matter"?', options: ['He prefers a different design.', 'He thinks the labels are too expensive.', 'He was not assigned to work on the labels.', 'The labels are not ready yet.'], a: 3, cue: "I'm still waiting for the final nutrition information",
              explain: '"another matter" (lại là chuyện khác) đối lập với việc thiết kế hộp đã xong; ngay sau đó anh nói vẫn đang chờ thông tin dinh dưỡng → nhãn chai nước chưa xong (D).' },
            { n: 164, q: 'What has Mr. Saleh just done?', options: ['Asked for clarification', 'Reserved a piece of equipment', 'Sent the final report', 'Arranged a conference call'], a: 1, cue: "Done. It's yours from 2:00 to 4:00.",
              explain: 'Câu trả lời “Done. It\'s yours from 2:00 to 4:00” cho biết thiết bị đã được đặt; các lựa chọn còn lại mô tả các hành động khác không xuất hiện trong đoạn hội thoại.' }
          ] } ] },
        { title: 'Memo', text:
`MEMO

To: All Employees
From: Gwendolyn Achterberg, Office Manager
Date: February 26
Subject: New visitor check-in process

Starting Monday, March 9, visitors to Brackenridge Consulting Engineers will no longer sign the paper logbook at the reception desk. Instead, they will check in on a tablet located next to the main entrance. The tablet will print a name badge and automatically send a text message to the employee they are meeting.

To make this system work, please register any expected visitors at least one day in advance through the "Guests" page of the company intranet. Visitors who have not been registered will still be admitted, but reception staff will need to contact you by phone before issuing a badge, which may cause delays.

Employees who regularly receive deliveries from couriers do not need to register them; couriers will continue to use the loading entrance on Halberd Lane.

A short video demonstrating the system is available on the intranet.`,
          groups: [ { type: 'mcq', instr: 'Questions 165-166 refer to the following memo.', items: [
            { n: 165, q: g.TQR[11], options: ['To introduce a new receptionist', 'To remind employees to wear name badges', 'To announce a change in a procedure for guests', 'To report a problem with the company intranet'], a: 2, cue: 'visitors to Brackenridge Consulting Engineers will no longer sign the paper logbook',
              explain: 'Bản ghi nhớ thông báo khách đến "will no longer sign the paper logbook" (không ký sổ giấy nữa) mà sẽ "check in on a tablet" (làm thủ tục trên máy tính bảng) → thay đổi quy trình tiếp khách. Thẻ tên là dành cho khách, không phải nhắc nhân viên đeo thẻ; không có lễ tân mới hay sự cố mạng nội bộ.' },
            { n: 166, q: 'What are employees asked to do?', options: ['Enter visitor information ahead of time', 'Watch a training session in person', 'Pick up visitors at the loading entrance', 'Send text messages to couriers'], a: 0, cue: 'please register any expected visitors at least one day in advance',
              explain: '"register any expected visitors at least one day in advance" → đăng ký thông tin khách trước ít nhất một ngày. Lối vào khu bốc hàng chỉ dành cho người giao hàng; video hướng dẫn xem trên mạng nội bộ chứ không phải buổi đào tạo trực tiếp; tin nhắn do máy tính bảng tự gửi cho nhân viên.' }
          ] } ] },
        { title: 'Receipt', text:
`HALLORAN MUSIC SUPPLY
412 Corvell Avenue, Brisbane
Tel: (07) 5550 2184

Receipt No. 20817
Date: Saturday, August 9
Customer: Ines Vasquez

Item | Qty | Price
Digital piano stand (model DS-40) | 1 | $89.00
Sustain pedal | 1 | $34.00
Piano tuning service (home visit) | 1 | $120.00
Subtotal | | $243.00
Member discount (10% on merchandise only) | | -$12.30
Total paid (credit card) | | $230.70

Home visit scheduled: Thursday, August 14, between 1:00 and 3:00 P.M.

Merchandise may be returned within 30 days with this receipt. Service fees are non-refundable once the service has been performed.`,
          groups: [ { type: 'mcq', instr: 'Questions 167-168 refer to the following receipt.', items: [
            { n: 167, q: 'What is indicated about Ms. Vasquez?', options: ['She paid in cash.', 'She is a member of a store program.', 'She bought a new piano.', 'She works at Halloran Music Supply.'], a: 1, cue: 'Member discount (10% on merchandise only)',
              explain: 'Hóa đơn có dòng "Member discount" (giảm giá cho hội viên) → cô Vasquez là hội viên của cửa hàng. Cô trả bằng thẻ tín dụng ("credit card"), không phải tiền mặt; cô mua giá đỡ đàn và bàn đạp, không mua đàn mới.' },
            { n: 168, q: 'What will most likely happen on August 14?', options: ['A new instrument will be showcased tomorrow.', 'Ms. Vasquez will schedule a lesson.', 'A piano bench will be shipped next week.', "A technician will visit Ms. Vasquez's home."], a: 3, cue: 'Home visit scheduled: Thursday, August 14',
              explain: '"Piano tuning service (home visit)" và "Home visit scheduled: Thursday, August 14" → ngày 14/8 sẽ có thợ đến nhà lên dây đàn. Không có thông tin về việc trưng bày nhạc cụ mới, đặt lịch học hay giao ghế đàn.' }
          ] } ] },
        { title: 'Online chat discussion', text:
`Folasade Adeyemi [10:02 A.M.]: Good morning. Harbison Pharmaceuticals has asked us to translate its product safety manual into Spanish and Portuguese by Friday instead of next Wednesday.
Mateus Cardoso [10:05 A.M.]: That's three days earlier than we agreed. How long is the manual?
Folasade Adeyemi [10:06 A.M.]: About 18,000 words. They've offered to pay a 20 percent rush fee.
Mateus Cardoso [10:08 A.M.]: I can handle the Portuguese version if someone takes over my marketing brochure for Delmont Tours.
Yvette Lambert [10:11 A.M.]: I can finish the brochure. I only have a short contract to proofread this week.
Folasade Adeyemi [10:12 A.M.]: Thanks, Yvette. Ricardo, could you do the Spanish version?
Ricardo Solís [10:14 A.M.]: I'll need help with the technical terms. Is there a glossary from their last project?
Folasade Adeyemi [10:15 A.M.]: Not that I know of. I'll ask their project manager this morning.
Ricardo Solís [10:16 A.M.]: OK. Then I'll start with the sections that don't have technical vocabulary.
Folasade Adeyemi [10:18 A.M.]: Great. I'll let Harbison know we can meet the new deadline.`,
          groups: [ { type: 'mcq', instr: g.TQR[9], items: [
            { n: 169, q: g.TQR[18], options: ['Completing a project sooner than planned', 'Discussing a change in project scope', 'Assigning tasks for a new client', 'Evaluating a software translation tool'], a: 0, cue: 'by Friday instead of next Wednesday',
              explain: 'Khách hàng muốn bản dịch xong "by Friday instead of next Wednesday" (thứ Sáu thay vì thứ Tư tuần sau) và cả nhóm phân công để kịp → hoàn thành dự án sớm hơn dự kiến. Phí làm gấp do khách tự đề nghị, không có thương lượng giá; tờ quảng cáo chỉ là việc phụ được chuyển cho người khác.' },
            { n: 170, q: 'What will Ms. Lambert most likely do this week?', options: ['Proofread a contract for Acme Corp', 'Schedule a meeting with the client', 'Work on a document for Delmont Tours', 'Compile a list of references'], a: 2, cue: 'I can finish the brochure.',
              explain: 'Yvette nói “I can finish the brochure”, vì cô chỉ có hợp đồng chỉnh sửa nên sẽ làm tài liệu cho Delmont Tours. Cô có hợp đồng cần đọc soát nhưng không có thông tin đó là của Acme Corp; việc liên hệ khách hàng là của Adeyemi.' },
            { n: 171, q: 'At 10:15 A.M., what does Ms. Adeyemi most likely mean when she writes, "Not that I know of"?', options: ['She is not aware of an existing list of terms.', "She is unsure whether the project budget has been approved.", 'She has not yet received the client\'s final specifications.', 'She cannot confirm the availability of a native‑language editor.'], a: 0, cue: 'Not that I know of.',
              explain: 'Cô trả lời “Not that I know of” khi được hỏi về bảng thuật ngữ, nghĩa là cô không biết có bảng nào tồn tại; các đáp án còn lại đề cập đến ngân sách, yêu cầu kỹ thuật của khách hoặc biên tập viên bản ngữ, không phù hợp với ngữ cảnh.' }
          ] } ] },
        { title: 'Article', text:
`Ferry Operator to Go Electric
By Oksana Hrytsenko

LYTTELTON BAY (March 4) – Brennan Isle Ferries announced on Monday that it will replace two of its diesel-powered vessels with electric ferries by the end of next year. The company operates the 40-minute crossing between Lyttelton Bay and Marrow Island, carrying roughly 3,000 passengers a day during the summer months. —[1]—

The new vessels, which are being built by Kvarnes Marine in Bergen, will each carry up to 350 passengers and 60 cars. They will be charged at both terminals during the ten-minute stop between trips. —[2]— Chief executive Dominic Ashworth said the switch will reduce the company's fuel costs by nearly half and make crossings noticeably quieter.

Construction of charging stations at the two terminals will begin in May. During this work, some parking spaces at the Lyttelton Bay terminal will be temporarily unavailable. —[3]— Passengers are encouraged to use the shuttle bus that runs from the city center every 30 minutes.

Ticket prices will not change as a result of the project, Mr. Ashworth confirmed. —[4]— The company also plans to add an extra evening departure on weekends once the electric ferries are in service.`,
          groups: [ { type: 'mcq', instr: g.TQR[7], items: [
            { n: 172, q: g.TQR[3], options: ["A proposal to modernize the dockyard", 'The launch of an additional river service', 'An adjustment to the fare structure', "A ferry company's switch to new vessels"], a: 3, cue: 'will replace two of its diesel-powered vessels with electric ferries',
              explain: 'Bài báo nói Brennan Isle Ferries "will replace two of its diesel-powered vessels with electric ferries" → hãng phà chuyển sang tàu mới chạy điện. Giá vé "will not change" (không đổi); tuyến Lyttelton Bay – Marrow Island đã có sẵn; xưởng đóng tàu chỉ được nhắc qua.' },
            { n: 173, q: 'What is NOT mentioned as an advantage of the electric ferries?', options: ['Lower fuel costs', 'Quieter crossings', 'Additional weekend service', 'Shorter travel times'], a: 3, cue: "reduce the company's fuel costs by nearly half and make crossings noticeably quieter",
              explain: 'Bài nêu: giảm gần một nửa chi phí nhiên liệu, chuyến đi yên tĩnh hơn, và thêm chuyến tối cuối tuần khi tàu điện hoạt động. Thời gian di chuyển ngắn hơn không được nhắc đến (chuyến đi vẫn là "40-minute crossing") → đáp án.' },
            { n: 174, q: 'In the article, the word "service" in paragraph 4 is closest in meaning to', options: ['repair', 'operation', 'assistance', 'ceremony'], a: 1, cue: 'once the electric ferries are in service',
              explain: '"once the electric ferries are in service" = khi phà điện đi vào hoạt động → "service" ở đây nghĩa là sự vận hành (operation). Nghĩa "sửa chữa", "sự giúp đỡ" hay "buổi lễ" đều không hợp với cụm "in service".' },
            { n: 175, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Such a short stop is possible because the batteries need only a partial recharge each time."', options: ['[1]', '[2]', '[3]', '[4]'], a: 1, cue: 'They will be charged at both terminals during the ten-minute stop between trips.',
              explain: 'Câu cần chèn có "Such a short stop" (một lần dừng ngắn như vậy) – phải đứng ngay sau câu nhắc đến "the ten-minute stop between trips" (10 phút dừng giữa các chuyến) để sạc pin → vị trí [2]. Các vị trí khác nói về số hành khách, bãi đỗ xe và giá vé, không có "stop" nào để liên kết.' }
          ] } ] },
        { title: 'Web page and E-mail', text:
`www.northernlogisticssummit.com/register

Northern Logistics Summit – Registration
Venue: Lakeside Convention Center, Duluth
Dates: November 5–6

Pass type | Early (by Sept. 30) | Regular (from Oct. 1)
Full pass (both days) | $420 | $490
One-day pass | $250 | $290
Student pass (ID required) | $120 | $120

All passes include lunch and access to the exhibition hall, where more than 80 companies will display the latest equipment and software. Full-pass holders are also invited to the networking dinner on the evening of November 5. Groups of five or more from the same company receive an additional 10 percent discount on full passes. Registration closes on October 25.

* * *

To: Registration Office, Northern Logistics Summit
From: Lucia Ferreira
Date: October 3
Subject: Group registration

Hello,

I would like to register six employees from Carrow Freight for full passes to this year's summit. I realize that the early registration period has ended, but I was hoping you might still offer us the early price, since our company has sent staff to the summit every year since it began.

Also, one of our employees, Mr. Ito, uses a wheelchair. Could you confirm that the exhibition hall and the dinner venue are fully accessible?

Finally, two of our team members will arrive late on November 5 because of a client meeting and will miss the daytime sessions. Would it be possible for them to pick up their badges at the dinner instead of at the registration desk?

Best regards,
Lucia Ferreira
Operations Manager, Carrow Freight`,
          groups: [ { type: 'mcq', instr: g.TQR[20], items: [
            { n: 176, q: 'What is indicated about the summit?', options: ['It is held every two years.', 'It includes an exhibition.', 'It is free for students.', 'It lasts three days.'], a: 1, cue: 'access to the exhibition hall, where more than 80 companies will display',
              explain: 'Trang web nêu sảnh triển lãm với hơn 80 công ty trưng bày thiết bị, phần mềm → có triển lãm (B). Vé sinh viên giá $120 (C sai); hội nghị diễn ra 2 ngày 5–6/11 (D sai); email nói công ty tham dự "every year" nên A sai.' },
            { n: 177, q: "What is the purpose of Ms. Ferreira's e-mail?", options: ['To request a refund for the pass', 'To inquire about sponsorship opportunities', 'To make arrangements for colleagues', 'To express dissatisfaction with the venue facilities'], a: 2, cue: 'I would like to register six employees',
              explain: 'Bà muốn đăng ký cho 6 nhân viên, hỏi về lối đi cho xe lăn và việc nhận thẻ cho hai đồng nghiệp đến muộn → sắp xếp cho đồng nghiệp (C). Bà chỉ đề nghị được hưởng giá sớm một cách lịch sự, không phàn nàn (D).' },
            { n: 178, q: 'What price per full pass is Ms. Ferreira hoping to pay before any group discount?', options: ['$420', '$530', '$300', '$150'], a: 0, cue: 'I was hoping you might still offer us the early price',
              explain: 'Bảng giá cho vé trọn gói trong giai đoạn early registration là $420, vì vậy đây là mức giá Ms. Ferreira muốn trả. Các mức $530, $300, $150 không xuất hiện trong bảng giá, vì vậy sai.' },
            { n: 179, q: 'Why will Carrow Freight most likely receive an additional discount?', options: ['Its staff members are currently on vacation.', 'It submitted the registration after the deadline.', 'It is registering more than five people.', 'It received a complimentary pass from the organizer.'], a: 2, cue: 'Groups of five or more from the same company receive an additional 10 percent discount',
              explain: 'Câu hỏi kết hợp: trang web giảm thêm 10% cho nhóm từ 5 người trở lên cùng công ty; email đăng ký 6 nhân viên → đủ điều kiện (C). Email gửi ngày 3/10, đã qua hạn giá sớm 30/9 (B sai).' },
            { n: 180, q: 'What does Ms. Ferreira ask about two of her colleagues?', options: ['Whether they can share a pass', 'Whether they can collect their badges at an evening event', 'Whether they can attend only the dinner', 'Whether they can stay at a different hotel'], a: 1, cue: 'pick up their badges at the dinner instead of at the registration desk',
              explain: 'Bà hỏi hai đồng nghiệp đến muộn có thể "pick up their badges at the dinner" không – bữa tối networking diễn ra vào tối 5/11 → nhận thẻ tại một sự kiện buổi tối (B). Họ vẫn đăng ký vé trọn gói, chỉ lỡ các phiên ban ngày (C sai).' }
          ] } ] },
        { title: 'Advertisement and Online review', text:
`Larkspur Office Rentals
Furniture for temporary offices, events, and growing teams

Need desks and chairs for a few weeks or a few months? Larkspur rents high-quality office furniture by the month, with free delivery and setup anywhere within the city limits.

Package | Contents | Monthly price
Starter | 4 desks, 4 chairs | $280
Team | 10 desks, 10 chairs, 1 meeting table | $650
Studio | 10 adjustable standing desks, 10 chairs, 2 storage cabinets | $890

• Rentals of three months or longer receive a 15% discount.
• Deliveries outside the city limits are available for a flat fee of $75.
• Damaged items are repaired or replaced within 48 hours at no charge.

Call 555-0147 or visit our showroom at 90 Fenwick Road.

* * *

Posted by: Halima Osei, Operations Director, Quillon Analytics
Rating: 4 out of 5

Our company needed temporary workspace for ten new data analysts while our main office was being expanded. We rented the package with standing desks from Larkspur for four months, and the team loved it. The furniture arrived on time, and the delivery crew set everything up in under two hours. When one of the cabinet doors came loose in the second month, a technician fixed it the next day.

My only complaint concerns billing. The first invoice did not include the discount we were promised for a long-term rental, and it took several phone calls to have it corrected. Still, I would recommend Larkspur to any business that needs furniture in a hurry.`,
          groups: [ { type: 'mcq', instr: 'Questions 181-185 refer to the following advertisement and online review.', items: [
            { n: 181, q: 'What is indicated about Larkspur Office Rentals?', options: ['It sells brand‑new furniture for permanent office use.', 'It operates multiple showrooms across the metropolitan area.', 'It provides interior design consulting for all customers.', 'It sets up furniture at no extra cost within the city.'], a: 3, cue: 'with free delivery and setup anywhere within the city limits',
              explain: 'Quảng cáo nêu "free delivery and setup anywhere within the city limits" → giao và lắp đặt miễn phí trong thành phố. Công ty cho thuê chứ không bán đồ nội thất mới; chỉ có một phòng trưng bày ở 90 Fenwick Road; không nhắc đến tư vấn thiết kế.' },
            { n: 182, q: 'Which package did Quillon Analytics most likely rent?', options: ['The Basic package', 'The Advanced package', 'The Premium package', 'The Studio package'], a: 3, cue: 'We rented the package with standing desks',
              explain: 'Bài đánh giá cho biết họ đã thuê gói có bàn đứng điều chỉnh và tủ lưu trữ, chỉ gói Studio có những yếu tố này. Bảng giá không có gói Basic, Advanced hay Premium, vì vậy các lựa chọn đó sai.' },
            { n: 183, q: 'How much should Quillon Analytics have been charged per month?', options: ['$756.50', '$720.00', '$845.00', '$1,015.00'], a: 0, cue: 'The first invoice did not include the discount we were promised for a long-term rental',
              explain: 'Giá gói Studio là 890 $, và vì thuê 4 tháng (≥3 tháng) được giảm 15 %, nên mức phí thực tế là 890 × 0,85 = 756,50 $. Các mức giá khác không tính giảm giá thời gian thuê.' },
            { n: 184, q: 'What is suggested about the repair mentioned in the review?', options: ['It was charged to Quillon Analytics.', 'It required a replacement cabinet.', 'It was completed within the time stated in the advertisement.', 'It took place during the first month of the rental.'], a: 2, cue: 'a technician fixed it the next day',
              explain: 'Kết hợp hai văn bản: quảng cáo hứa sửa hoặc thay đồ hỏng "within 48 hours at no charge"; bài đánh giá cho biết thợ sửa cửa tủ "the next day" (ngày hôm sau) → đúng thời hạn đã hứa. Việc sửa miễn phí, chỉ sửa cửa chứ không thay tủ, và xảy ra vào tháng thứ hai.' },
            { n: 185, q: 'In the online review, the word "concerns" in paragraph 2 is closest in meaning to', options: ['worries', 'interests', 'troubles', 'relates to'], a: 3, cue: 'My only complaint concerns billing.',
              explain: '"My only complaint concerns billing" = phàn nàn duy nhất của tôi liên quan đến việc lập hóa đơn → "concerns" là động từ, nghĩa "liên quan đến" (relates to). Nghĩa "lo lắng", "làm quan tâm" hay "gây phiền toái" không hợp với cấu trúc câu này.' }
          ] } ] },
        { title: 'Price list, E-mail and Delivery notice', text:
`Montaro Coffee Traders – Wholesale Price List (effective July 1)

Product | Origin | Price per 5 kg bag
House Blend | Brazil and Colombia | $92
Highland Reserve | Ethiopia | $128
Dark Harbor Espresso | Sumatra | $110
Morning Light Decaf | Peru | $105

Orders of ten or more bags receive free delivery; smaller orders are charged a flat fee of $25. Orders received by noon on a weekday are shipped the same day. Our Ethiopian beans are harvested once a year, so supplies may be limited from late summer until the next harvest arrives in November.

* * *

To: orders@montarocoffee.com
From: Leon Abara
Date: August 18
Subject: Weekly order

Hello,

Please send us the following: six bags of House Blend, three bags of Dark Harbor Espresso, and two bags of Highland Reserve. We have recently added a cold brew menu, and it has been far more popular than we expected, so we are going through beans much faster than before.

If any item is unavailable, please substitute the decaf rather than delaying the entire order. We would like to have everything by Thursday, as we are hosting a tasting event that evening.

Best regards,
Leon Abara
Manager, Bramble Street Café

* * *

Montaro Coffee Traders – Delivery Notice

Customer: Bramble Street Café
Order date: August 18
Shipped: August 18
Expected arrival: August 20 (Thursday)

Items shipped:
House Blend – 6 bags
Dark Harbor Espresso – 3 bags
Morning Light Decaf – 2 bags

Delivery charge: $0.00

Note: One item on your order was out of stock and has been replaced according to your instructions. We apologize for any inconvenience.`,
          groups: [ { type: 'mcq', instr: 'Questions 186-190 refer to the following price list, e-mail, and delivery notice.', items: [
            { n: 186, q: 'What is the purpose of the delivery notice?', options: ['To provide details about a shipment', 'To request a payment confirmation from the buyer', 'To inform customers about a new shipping fee', 'To request an update to the delivery location'], a: 0, cue: 'Items shipped',
              explain: 'Thông báo liệt kê ngày gửi, ngày dự kiến đến, "Items shipped" và phí giao hàng → cung cấp thông tin về lô hàng đã gửi. Không có yêu cầu thanh toán, tăng giá hay đổi địa chỉ.' },
            { n: 187, q: 'Why is Bramble Street Café using more coffee than before?', options: ['It is opening a second location.', 'Its supplier has raised its prices.', 'A new type of drink is selling well.', 'It is extending its business hours.'], a: 2, cue: 'far more popular than we expected',
              explain: 'Email: quán vừa thêm "a cold brew menu" và nó "far more popular than we expected" → loại đồ uống mới bán chạy. Không nhắc đến chi nhánh mới, tăng giá hay kéo dài giờ mở cửa.' },
            { n: 188, q: 'In the e-mail, the phrase "going through" in paragraph 1 is closest in meaning to', options: ['using up', 'examining', 'passing by', 'experiencing'], a: 0, cue: 'going through beans much faster',
              explain: '"going through beans much faster than before" = dùng hết hạt cà phê nhanh hơn → "using up". "examining" (xem xét kỹ), "experiencing" (trải qua) và "passing by" (đi ngang qua) là các nghĩa khác của "go through", không hợp ngữ cảnh.' },
            { n: 189, q: "What is suggested about Mr. Abara's order?", options: ['It will arrive after the tasting event.', 'It was received after noon.', 'It did not include any Ethiopian beans.', 'It contained only one type of coffee.'], a: 2, cue: 'Morning Light Decaf – 2 bags',
              explain: 'Kết hợp 3 tài liệu: ông đặt 2 bao Highland Reserve (bảng giá: xuất xứ "Ethiopia", nguồn cung hạn chế từ cuối hè); thông báo giao hàng thay bằng "Morning Light Decaf – 2 bags" theo đúng dặn dò "substitute the decaf" → đơn không có hạt Ethiopia. Hàng đến thứ Năm, đúng ngày tổ chức buổi thử cà phê; hàng gửi ngay trong ngày nên đơn được nhận trước buổi trưa.' },
            { n: 190, q: 'What is probably true about the delivery charge?', options: ['It was added to a later invoice.', 'It was waived because of the size of the order.', 'It was reduced because one item was out of stock.', 'It applies only to orders received after noon.'], a: 1, cue: 'Orders of ten or more bags receive free delivery',
              explain: 'Đơn hàng gồm 6 + 3 + 2 = 11 bao; bảng giá ghi "Orders of ten or more bags receive free delivery" và thông báo ghi "Delivery charge: $0.00" → được miễn phí vì số lượng lớn. Mức $25 chỉ áp dụng cho đơn dưới 10 bao; việc hết hàng không liên quan đến phí giao.' }
          ] } ] },
        { title: 'Memo, Schedule and E-mail', text:
`To: All Store Managers, Ravensworth Garden Centers
From: Petra Lindholm, Director of Operations
Date: April 3
Subject: Inventory system training

As announced last month, Ravensworth Garden Centers will switch to the StockWise inventory system on May 5. To prepare, every store manager must attend one half-day training session in April. Sessions will be held at our three regional offices, and managers should choose the location closest to their store. Each session is limited to twelve participants, so please register by April 10 through the HR portal.

Managers who cannot attend any of the scheduled sessions should contact Kwabena Mensah in the IT department, who will arrange an online session. Travel expenses for the training will be reimbursed in the usual way.

* * *

StockWise Training Sessions – April

Date | Time | Location | Trainer
Tuesday, April 15 | 9:00 A.M.–1:00 P.M. | Northfield Regional Office | Simone Duarte
Thursday, April 17 | 1:00–5:00 P.M. | Ashby Regional Office | Kwabena Mensah
Wednesday, April 23 | 9:00 A.M.–1:00 P.M. | Ashby Regional Office | Simone Duarte
Friday, April 25 | 1:00–5:00 P.M. | Calder Bay Regional Office | Simone Duarte

* * *

To: Kwabena Mensah
From: Arjun Kapoor
Date: April 14
Subject: Training session

Dear Kwabena,

I registered for the session at the Ashby office on April 17, since it is only 20 minutes from my store. Unfortunately, our regional director has just scheduled a store inspection for that afternoon, and I need to be present. The other session at the Ashby office would be ideal, but I see on the portal that it is already full. I would rather not drive to Calder Bay, which is nearly three hours away.

Would it be possible for me to join one of your online sessions instead? I am available any morning next week except Monday.

Thank you,
Arjun Kapoor
Manager, Ravensworth Garden Centers – Millbrook Store`,
          groups: [ { type: 'mcq', instr: 'Questions 191-195 refer to the following memo, schedule, and e-mail.', items: [
            { n: 191, q: g.TQR[11], options: ['To request feedback on a software system', 'To introduce a new director of operations', 'To explain a new travel reimbursement policy', 'To announce required training for managers'], a: 3, cue: 'every store manager must attend one half-day training session in April',
              explain: 'Bản ghi nhớ yêu cầu "every store manager must attend one half-day training session" → thông báo khóa đào tạo bắt buộc cho quản lý cửa hàng. Chi phí đi lại được hoàn "in the usual way" (theo cách thông thường), không phải chính sách mới; không xin ý kiến về phần mềm.' },
            { n: 192, q: 'In the memo, the word "limited" in paragraph 1 is closest in meaning to', options: ['basic', 'delayed', 'restricted', 'shortened'], a: 2, cue: 'Each session is limited to twelve participants',
              explain: '"Each session is limited to twelve participants" = mỗi buổi giới hạn tối đa 12 người → "limited" nghĩa là bị hạn chế (restricted). Nghĩa "cơ bản", "bị hoãn" hay "rút ngắn" không hợp với việc giới hạn số người.' },
            { n: 193, q: 'Who was originally scheduled to train Mr. Kapoor?', options: ['Petra Lindholm', 'Simone Duarte', 'His regional director', 'Kwabena Mensah'], a: 3, cue: 'I registered for the session at the Ashby office on April 17',
              explain: 'Kết hợp lịch học và e-mail: anh Kapoor đăng ký buổi "at the Ashby office on April 17"; theo lịch, buổi này do Kwabena Mensah giảng dạy. Simone Duarte dạy các buổi còn lại; Petra Lindholm là người gửi bản ghi nhớ.' },
            { n: 194, q: 'According to Mr. Kapoor, which session has no places available?', options: ['The session on April 23', 'The session on April 17', 'The session on April 15', 'The session on April 25'], a: 0, cue: 'The other session at the Ashby office would be ideal, but I see on the portal that it is already full.',
              explain: 'Kết hợp lịch học và e-mail: anh nói "the other session at the Ashby office" đã "already full" (hết chỗ); theo lịch, buổi còn lại ở Ashby là thứ Tư, 23/4. Buổi 17/4 là buổi anh đã đăng ký; buổi 25/4 ở Calder Bay.' },
            { n: 195, q: 'What is indicated about Mr. Kapoor?', options: ['He has already completed the StockWise training.', 'He is following a procedure described in the memo.', 'He works at the Ashby Regional Office.', 'He wants to be reimbursed for a trip to Calder Bay.'], a: 1, cue: 'should contact Kwabena Mensah in the IT department, who will arrange an online session',
              explain: 'Kết hợp bản ghi nhớ và e-mail: bản ghi nhớ hướng dẫn quản lý không dự được buổi nào thì "contact Kwabena Mensah… who will arrange an online session"; anh Kapoor viết cho Kwabena xin học trực tuyến → làm đúng quy trình. Anh là quản lý cửa hàng Millbrook, chưa học, và không muốn đi Calder Bay.' }
          ] } ] },
        { title: 'Price list, Booking form and E-mail', text:
`Aurelio Studios – Corporate Photography Rates

Service | Description | Price
Headshot session | Individual portraits, up to 15 people, 2 edited images each | $600
Event coverage (half day) | Up to 4 hours, 100 edited images | $950
Event coverage (full day) | Up to 8 hours, 250 edited images | $1,700
Rush editing | Edited images delivered within 48 hours instead of 10 business days | $250

Clients who book two or more services for the same date receive $100 off the total. A 30% deposit is required to confirm any booking.

* * *

Aurelio Studios – Booking Request

Client: Tidewell Renewable Energy
Contact: Benedikt Hauer, Communications Manager
Event date: Thursday, June 12
Location: Tidewell headquarters, 18 Marlow Quay
Services requested: Headshot session (morning); Event coverage, half day (afternoon product launch)
Additional notes: We would like at least 20 staff members photographed for our new Web site. Please contact me if this changes the price.

* * *

To: Benedikt Hauer
From: Lucinda Aurelio
Date: May 20
Subject: Your booking for June 12

Dear Mr. Hauer,

Thank you for choosing Aurelio Studios. I have reserved June 12 for your company. Because you would like 20 people photographed rather than 15, I will bring my assistant, Tomás Herrera, and add a charge of $200 for the additional portraits.

Your total therefore comes to $1,650. Once we receive your deposit, the booking will be confirmed. Please note that edited images from the product launch will be sent to you within ten business days. If you need them sooner for your press release, let me know and I can arrange it for an extra fee.

Best regards,
Lucinda Aurelio`,
          groups: [ { type: 'mcq', instr: 'Questions 196-200 refer to the following price list, booking form, and e-mail.', items: [
            { n: 196, q: 'Why did Ms. Aurelio add a charge of $200?', options: ['The session will provide video clips together with the photographs.', 'More people will be photographed than the session normally covers.', 'The final images will be supplied in a password‑protected online gallery.', 'All portraits will be taken using studio flash lighting.'], a: 1, cue: 'Because you would like 20 people photographed rather than 15',
              explain: 'Kết hợp ba văn bản: bảng giá ghi buổi chụp chân dung "up to 15 people"; phiếu đặt yêu cầu "at least 20 staff members"; e-mail giải thích phụ phí $200 vì "20 people… rather than 15" → số người vượt mức gói. Không có thông tin về video, thư viện ảnh có mật khẩu hay đèn flash studio.' },
            { n: 197, q: "Why was $100 deducted from Mr. Hauer's total?", options: ['He provided a credit card guarantee.', 'He referred another company to the studio.', 'He requested black‑and‑white photos only.', 'He booked two services for the same date.'], a: 3, cue: 'Clients who book two or more services for the same date receive $100 off the total.',
              explain: 'Khách hàng đặt hai dịch vụ vào cùng ngày nên được giảm 100 $, vì vậy tổng cộng là 1 650 $. Các lý do khác (bảo lãnh bằng thẻ tín dụng, giới thiệu khách hàng khác, chỉ chụp ảnh đen trắng) không được đề cập.' },
            { n: 198, q: 'How much will Mr. Hauer most likely have to pay to confirm the booking?', options: ['$495', '$450', '$525', '$330'], a: 0, cue: 'A 30% deposit is required to confirm any booking.',
              explain: 'Kết hợp bảng giá và e-mail: cần đặt cọc 30% để xác nhận; tổng tiền là $1,650 → 1,650 × 30% = $495. $450 không ứng với cách tính đúng nào (30% của giá gốc $1,550 là $465).' },
            { n: 199, q: 'In the e-mail, the word "arrange" in paragraph 2 is closest in meaning to', options: ['adapt', 'put in order', 'organize', 'settle'], a: 2, cue: 'I can arrange it for an extra fee',
              explain: '"I can arrange it for an extra fee" = tôi có thể sắp xếp/tổ chức việc gửi ảnh sớm hơn với phụ phí → "arrange" nghĩa là tổ chức, lo liệu (organize). Nghĩa "xếp theo thứ tự" (như sắp xếp đồ vật) hay "chuyển thể" không hợp ngữ cảnh.' },
            { n: 200, q: 'What is suggested about Tidewell Renewable Energy?', options: ['It has used Aurelio Studios before.', 'It is launching a product on June 12.', 'It has fewer than 15 employees.', 'It recently moved its headquarters.'], a: 1, cue: 'Event coverage, half day (afternoon product launch)',
              explain: 'Phiếu đặt ghi sự kiện ngày 12/6 là "afternoon product launch" (buổi ra mắt sản phẩm buổi chiều), e-mail cũng nhắc "edited images from the product launch" → công ty sẽ ra mắt sản phẩm ngày 12/6. Công ty muốn chụp ít nhất 20 nhân viên nên không thể có dưới 15 người; không có thông tin về việc từng thuê studio hay chuyển trụ sở.' }
          ] } ] }
      ] }
  ] });
})(typeof self !== 'undefined' ? self : this);
