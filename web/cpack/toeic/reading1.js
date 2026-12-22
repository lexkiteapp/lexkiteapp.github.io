/* TOEIC Reading – Test 1 (tự biên soạn) */
(function (g) {
/* Chuỗi dài dùng chung của cả bộ đề (viết một lần; các đề khác tham chiếu g.TQR[n]) – nạp reading1.js trước. Test: scripts/test/readtest-dedupe.mjs */
g.TQR = [
'In this part you will read a selection of texts, such as magazine and newspaper articles, e-mails, and instant messages. Each text or set of texts is followed by several questions. Select the best answer for each question.',
'Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Four answer choices for each question are given below the text. Select the best answer to complete the text.',
'A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence.',
'What is the article mainly about?',
'Questions 161-164 refer to the following online chat discussion.',
'Questions 149-150 refer to the following text-message chain.',
'Questions 139-142 refer to the following article.',
'Questions 172-175 refer to the following article.',
'Questions 158-160 refer to the following article.',
'Questions 169-171 refer to the following online chat discussion.',
'Questions 181-185 refer to the following Web page and online review.',
'What is the purpose of the memo?',
'Questions 131-134 refer to the following e-mail.',
'Questions 143-146 refer to the following letter.',
'Questions 147-148 refer to the following notice.',
'Questions 154-157 refer to the following letter.',
'Questions 135-138 refer to the following advertisement.',
'Questions 151-153 refer to the following Web page.',
'What is the discussion mainly about?',
'What is the purpose of the notice?',
'Questions 176-180 refer to the following Web page and e-mail.',
];
  const T = g.TOEIC = g.TOEIC || { reading: [], listening: [] };
  T.reading.push({ id: 'tr1', test: 1, title: 'TOEIC Reading Test 1', parts: [

    /* ================= PART 5 ================= */
    { part: 5, title: 'Incomplete Sentences', instr: g.TQR[2],
      groups: [ { type: 'mcq', instr: '', items: [
        { n: 101, q: 'Ms. Tanaka asked the interns to keep their workstations ------- at all times.', options: ['tidy', 'tidily', 'tidiness', 'tidies'], a: 0, cue: 'keep their workstations',
          explain: 'Cấu trúc keep + tân ngữ + TÍNH TỪ (giữ cái gì ở trạng thái nào) → "tidy". "tidily" là trạng từ, "tidiness" là danh từ, "tidies" là động từ.' },
        { n: 102, q: 'Brightwell Logistics ------- its new distribution center in Da Nang next spring.', options: ['opened', 'will open', 'has opened', 'was opening'], a: 1, cue: 'next spring',
          explain: '"next spring" chỉ tương lai → thì tương lai "will open". Các đáp án còn lại đều là thì quá khứ/hiện tại hoàn thành.' },
        { n: 103, q: 'All visitors must sign in at the front desk ------- entering the laboratory.', options: ['during', 'since', 'among', 'before'], a: 3, cue: 'entering the laboratory',
          explain: '"before + V-ing": đăng ký ở quầy TRƯỚC KHI vào phòng thí nghiệm. "during" đi với danh từ, "since" không hợp nghĩa, "among" = giữa (nhiều người/vật).' },
        { n: 104, q: 'Mr. Okafor will present the design proposal ------- because his manager is traveling.', options: ['he', 'his', 'him', 'himself'], a: 3, cue: 'will present the design proposal',
          explain: 'Câu đã đủ chủ ngữ và tân ngữ; đại từ phản thân "himself" dùng để nhấn mạnh "tự anh ấy" trình bày. "he/his/him" không đứng được ở vị trí này.' },
        { n: 105, q: 'The marketing team was ------- by the strong response to the spring promotion.', options: ['encouraged', 'encouraging', 'encourage', 'encouragement'], a: 0, cue: 'was ------- by',
          explain: 'Có "was ... by" → câu bị động, cần V3 "encouraged" (được khích lệ). "encouraging" mang nghĩa chủ động, "encourage" là V nguyên mẫu, "encouragement" là danh từ.' },
        { n: 106, q: 'Expense reports should be submitted ------- the end of each month.', options: ['until', 'along', 'by', 'among'], a: 2, cue: 'the end of each month',
          explain: '"by + mốc thời gian" = chậm nhất là, dùng cho hạn chót. "until" dùng cho hành động kéo dài liên tục, không hợp với "submit" (hành động một lần).' },
        { n: 107, q: 'The new software is ------- easier to use than the previous version.', options: ['very', 'much', 'too', 'so'], a: 1, cue: 'easier to use than',
          explain: 'Bổ nghĩa cho so sánh hơn (easier ... than) dùng "much/far/a lot". "very, too, so" không đứng trước tính từ so sánh hơn.' },
        { n: 108, q: 'Customers who wish to return a product ------- present the original receipt.', options: ['may be', 'having', 'to', 'must'], a: 3, cue: 'Customers who wish to return',
          explain: 'Chủ ngữ "Customers who wish to return a product" cần động từ chính: động từ khuyết thiếu "must" + V nguyên mẫu "present". "may be present" sai nghĩa; "having/to" không làm động từ chính.' },
        { n: 109, q: '------- the weather was poor, the outdoor product launch drew a large crowd.', options: ['Although', 'Because', 'However', 'Despite'], a: 0, cue: 'the weather was poor',
          explain: 'Hai vế tương phản (thời tiết xấu nhưng vẫn đông người) và theo sau là mệnh đề → liên từ "Although". "Despite" + danh từ/V-ing; "However" là trạng từ nối, không nối 2 mệnh đề kiểu này; "Because" sai nghĩa.' },
        { n: 110, q: 'Hollis Bank offers ------- interest rates to customers who open a savings account online.', options: ['competing', 'competitive', 'competition', 'compete'], a: 1, cue: 'interest rates',
          explain: 'Trước danh từ "interest rates" cần tính từ; "competitive interest rates" = lãi suất cạnh tranh (cụm cố định). "competing" = đang cạnh tranh nhau, không hợp nghĩa.' },
        { n: 111, q: "The board of directors will ------- the merger proposal at next Tuesday's meeting.", options: ['inform', 'arrive', 'review', 'respond'], a: 2, cue: 'the merger proposal',
          explain: '"review the proposal" = xem xét đề xuất. "inform" cần tân ngữ là người; "arrive" và "respond" là nội động từ (respond to), không đi trực tiếp với tân ngữ.' },
        { n: 112, q: 'Employees ------- parking permits have expired should contact building security.', options: ['who', 'whose', 'which', 'whom'], a: 1, cue: 'parking permits have expired',
          explain: 'Sau chỗ trống là danh từ "parking permits" thuộc về "Employees" → đại từ quan hệ sở hữu "whose". "who/which/whom" không đứng ngay trước danh từ để chỉ sở hữu.' },
        { n: 113, q: 'By the time the auditors arrived, the accounting staff ------- all the necessary documents.', options: ['prepares', 'will prepare', 'had prepared', 'is preparing'], a: 2, cue: 'By the time the auditors arrived',
          explain: '"By the time + quá khứ đơn" → hành động xảy ra trước đó dùng quá khứ hoàn thành "had prepared".' },
        { n: 114, q: 'Due to ------- demand, Pinecrest Bakery has extended its weekend hours.', options: ['increase', 'increasingly', 'increases', 'increased'], a: 3, cue: 'demand',
          explain: 'Trước danh từ "demand" cần tính từ: "increased demand" = nhu cầu tăng. "increasingly" là trạng từ; "increase/increases" là danh từ/động từ.' },
        { n: 115, q: 'The conference room on the third floor is available ------- 9:00 A.M. and 1:00 P.M.', options: ['between', 'from', 'during', 'through'], a: 0, cue: 'and 1:00 P.M.',
          explain: 'Cặp cố định "between ... and ..." (giữa ... và ...). "from" phải đi với "to/until".' },
        { n: 116, q: 'The technicians worked ------- to restore the network before the morning shift began.', options: ['quick', 'quicker', 'quickly', 'quickness'], a: 2, cue: 'worked',
          explain: 'Bổ nghĩa cho động từ "worked" cần trạng từ "quickly". "quick/quicker" là tính từ, "quickness" là danh từ.' },
        { n: 117, q: 'Applicants for the position should have at least three years of ------- in project management.', options: ['experiment', 'experience', 'expertly', 'expectation'], a: 1, cue: 'three years of',
          explain: '"years of experience" = số năm kinh nghiệm. "experiment" = thí nghiệm, "expectation" = sự mong đợi (sai nghĩa); "expertly" là trạng từ.' },
        { n: 118, q: 'The annual employee awards dinner ------- at the Quillmere Riverside Hotel last Saturday.', options: ['holds', 'is holding', 'will be held', 'was held'], a: 3, cue: 'last Saturday',
          explain: 'Bữa tiệc "được tổ chức" (bị động) và "last Saturday" là quá khứ → "was held". "will be held" sai thì; "holds/is holding" là chủ động.' },
        { n: 119, q: 'Ms. Dubois and her colleagues designed the trade show booth by -------.', options: ['themselves', 'himself', 'ourselves', 'yourself'], a: 0, cue: 'designed the trade show booth by',
          explain: '"by + đại từ phản thân" = tự mình (không ai giúp): "by themselves". Các dạng khác không dùng trong cụm này.' },
        { n: 120, q: 'Participants may register for the workshop either online ------- by phone.', options: ['and', 'nor', 'or', 'but'], a: 2, cue: 'either online',
          explain: 'Cặp liên từ "either ... or ..." (hoặc ... hoặc ...). "nor" đi với "neither".' },
        { n: 121, q: 'Ferro Motors has ------- a recall of 2,000 vehicles because of a faulty brake sensor.', options: ['issued', 'emerged', 'arrived', 'occurred'], a: 0, cue: 'a recall of 2,000 vehicles',
          explain: '"issue a recall" = ban hành lệnh thu hồi sản phẩm (collocation). "arrived/emerged/occurred" là nội động từ, không có tân ngữ.' },
        { n: 122, q: "The company's rapid ------- into Southeast Asian markets surprised many analysts.", options: ['expand', 'expansion', 'expansive', 'expanded'], a: 1, cue: "The company's rapid",
          explain: 'Sau sở hữu cách + tính từ "rapid" cần danh từ làm chủ ngữ → "expansion" (sự mở rộng).' },
        { n: 123, q: "The contract is ------- on the client's approval of the final budget.", options: ['eligible', 'accountable', 'capable', 'contingent'], a: 3, cue: "on the client's approval",
          explain: '"be contingent on" = phụ thuộc vào (điều kiện). "eligible for", "accountable for/to", "capable of" đi với giới từ khác và sai nghĩa.' },
        { n: 124, q: 'Mr. Varga is responsible for ------- the shipment schedules with overseas suppliers.', options: ['coordinate', 'coordinating', 'coordinated', 'coordinator'], a: 1, cue: 'is responsible for',
          explain: 'Sau giới từ "for" dùng V-ing, và còn tân ngữ "the shipment schedules" phía sau → "coordinating". "coordinator" là danh từ, không có tân ngữ theo sau.' },
        { n: 125, q: 'Because the original venue was unavailable, the seminar has been ------- to the Lakeside Convention Center.', options: ['relieved', 'reserved', 'relocated', 'replied'], a: 2, cue: 'to the Lakeside Convention Center',
          explain: 'Địa điểm cũ không dùng được → hội thảo "được chuyển" (relocated to) sang nơi khác. "relieved" = được giải tỏa, "reserved" = được đặt trước, "replied" không dùng bị động.' },
        { n: 126, q: '------- the renovation is complete, the lobby will remain closed to the public.', options: ['Until', 'Unless', 'Whereas', 'Even'], a: 0, cue: 'the lobby will remain closed',
          explain: '"remain closed until ..." = vẫn đóng cửa CHO ĐẾN KHI việc sửa xong. "Unless" (trừ khi) và "Whereas" (trong khi đó) sai nghĩa; "Even" không phải liên từ.' },
        { n: 127, q: 'Of all the candidates interviewed, Ms. Ruiz had the ------- qualifications for the role.', options: ['strongly', 'stronger', 'strong', 'strongest'], a: 3, cue: 'Of all the candidates interviewed',
          explain: '"Of all ..." + "the" → so sánh nhất "strongest". "stronger" dùng khi so sánh 2 đối tượng.' },
        { n: 128, q: 'To ------- delays at the border, all shipping documents should be completed in advance.', options: ['acquire', 'proceed', 'prolong', 'avoid'], a: 3, cue: 'delays at the border',
          explain: 'Hoàn tất giấy tờ trước để TRÁNH chậm trễ → "avoid delays". "prolong" = kéo dài (ngược nghĩa), "acquire" = có được, "proceed" là nội động từ.' },
        { n: 129, q: '------- had the new policy been announced than employees began submitting questions to HR.', options: ['Rarely', 'No sooner', 'Hardly', 'Not only'], a: 1, cue: 'than employees began',
          explain: 'Cấu trúc đảo ngữ "No sooner had S + V3 ... than ..." (vừa mới ... thì ...). "Hardly" đi với "when", không đi với "than".' },
        { n: 130, q: 'The safety inspector recommended that the factory ------- its ventilation system immediately.', options: ['upgrade', 'upgrades', 'upgraded', 'will upgrade'], a: 0, cue: 'recommended that',
          explain: 'Sau "recommend that" dùng thể giả định: S + V nguyên mẫu (không chia) → "upgrade".' }
      ] } ] },

    /* ================= PART 6 ================= */
    { part: 6, title: 'Text Completion', instr: g.TQR[1],
      passages: [
        { title: 'E-mail', text:
`To: All Harbor View staff
From: Linh Pham, Facilities Manager
Date: March 2
Subject: Parking garage maintenance

Dear colleagues,

Starting Monday, March 9, the parking garage beneath the Harbor View office building will undergo scheduled maintenance. The work is expected to -----(131)----- approximately two weeks.

During this period, only levels 1 and 2 will be open. -----(132)-----, employees are encouraged to use public transportation or carpool whenever possible. Staff who must drive to work may park at the Greenfield Plaza lot on Tran Phu Street, which is a five-minute walk from our building. -----(133)-----.

We apologize for any inconvenience and appreciate your -----(134)-----.

Linh Pham`,
          groups: [ { type: 'mcq', instr: g.TQR[12], items: [
            { n: 131, q: '(131)', options: ['lasting', 'lasted', 'last', 'lasts'], a: 2, cue: 'is expected to',
              explain: '"be expected to + V nguyên mẫu" → "last" (kéo dài). Các dạng khác không đứng sau "to".' },
            { n: 132, q: '(132)', options: ['Therefore', 'Instead', 'Otherwise', 'Similarly'], a: 0, cue: 'only levels 1 and 2 will be open',
              explain: 'Vế trước là nguyên nhân (chỉ mở 2 tầng), vế sau là hệ quả (khuyến khích đi xe công cộng) → "Therefore" (vì vậy). "Otherwise" = nếu không thì; "Instead" = thay vào đó; "Similarly" = tương tự.' },
            { n: 133, q: '(133)', options: ['The garage will be renovated next year.', 'Our cafeteria will close for cleaning tomorrow.', 'Parking there will be free for employees who show their company ID.', 'Please submit your visitor badges to reception before leaving today.'], a: 2, cue: 'Greenfield Plaza lot',
              explain: 'Câu (C) nối tiếp thông tin về bãi đậu xe ở Greenfield Plaza, vì vậy hợp lý nhất. Các lựa chọn còn lại không liên quan tới nội dung đã nêu.' },
            { n: 134, q: '(134)', options: ['patiently', 'patience', 'patient', 'patients'], a: 1, cue: 'appreciate your',
              explain: 'Sau tính từ sở hữu "your" cần danh từ; "appreciate your patience" = cảm ơn sự kiên nhẫn của bạn. "patients" = bệnh nhân (sai nghĩa).' }
          ] } ] },
        { title: 'Advertisement', text:
`Is your office ready for the way people work today?

At Corvana Office Furniture, we design desks and chairs that -----(135)----- comfort and flexibility. Our adjustable standing desks can be raised or lowered at the touch of a button, -----(136)----- employees to switch between sitting and standing throughout the day. -----(137)-----.

For a limited time, businesses that order ten or more desks will receive a 15 percent discount and free -----(138)-----. Our team will deliver and assemble everything at your workplace.

Visit any Corvana showroom to try our products for yourself.`,
          groups: [ { type: 'mcq', instr: g.TQR[16], items: [
            { n: 135, q: '(135)', options: ['combined', 'combination', 'combining', 'combine'], a: 3, cue: 'we design desks and chairs that',
              explain: 'Mệnh đề quan hệ "that ..." cần động từ chia theo chủ ngữ số nhiều "desks and chairs", thì hiện tại → "combine".' },
            { n: 136, q: '(136)', options: ['allows', 'allowed', 'to allow', 'allowing'], a: 3, cue: 'at the touch of a button',
              explain: 'Sau dấu phẩy, mệnh đề rút gọn chủ động chỉ kết quả: "..., allowing employees to ..." (giúp nhân viên ...). "allows" thiếu chủ ngữ/liên từ; "allowed" mang nghĩa bị động.' },
            { n: 137, q: '(137)', options: ['Studies show that changing positions regularly can reduce fatigue and improve concentration.', 'Our headquarters is located in Singapore.', 'Unfortunately, this model has been discontinued.', 'Please contact the hotel to confirm your reservation.'], a: 0, cue: 'switch between sitting and standing',
              explain: 'Câu trước nói về việc đổi tư thế ngồi/đứng; câu (A) nêu lợi ích của việc đổi tư thế → liền mạch. (C) mâu thuẫn với quảng cáo; (B), (D) lạc đề.' },
            { n: 138, q: '(138)', options: ['admission', 'tuition', 'installation', 'subscription'], a: 2, cue: 'deliver and assemble everything',
              explain: 'Câu sau nói đội ngũ sẽ giao và lắp ráp tại nơi làm việc → ưu đãi "free installation" (lắp đặt miễn phí). Các từ còn lại không liên quan đến nội thất.' }
          ] } ] },
        { title: 'Article', text:
`HAI PHONG (May 4) — Lotus Crest Foods, a maker of packaged rice noodles, announced yesterday that it will build a second factory in the Dinh Vu Industrial Zone. The new facility is -----(139)----- to create about 350 jobs when it opens next year.

Company president Hoang Minh Duc said the decision was driven by strong overseas demand. "Our export sales have doubled -----(140)----- the past three years," he explained. -----(141)-----.

Construction will begin in July, and the company plans to begin -----(142)----- workers in early spring.`,
          groups: [ { type: 'mcq', instr: g.TQR[6], items: [
            { n: 139, q: '(139)', options: ['expecting', 'expectation', 'expected', 'expects'], a: 2, cue: 'The new facility is',
              explain: 'Nhà máy "được dự kiến" tạo việc làm → bị động "is expected to + V". "is expecting" mang nghĩa chủ động (nhà máy tự mong đợi) – sai.' },
            { n: 140, q: '(140)', options: ['at', 'over', 'by', 'on'], a: 1, cue: 'the past three years',
              explain: '"over the past three years" = trong suốt ba năm qua, thường đi với thì hiện tại hoàn thành ("have doubled").' },
            { n: 141, q: '(141)', options: ['Mr. Hoang founded a software company in 2005.', 'Rice noodles are easy to prepare at home.', 'The factory will close for the holidays.', 'Most of these sales come from customers in Japan, South Korea, and Australia.'], a: 3, cue: 'strong overseas demand',
              explain: 'Đoạn đang nói về nhu cầu nước ngoài và doanh số xuất khẩu; câu (D) nói rõ "these sales" đến từ đâu → khớp. Các câu khác không liên quan.' },
            { n: 142, q: '(142)', options: ['hiring', 'hire', 'hired', 'to have hired'], a: 0, cue: 'plans to begin',
              explain: '"begin + V-ing" (hoặc to V nguyên mẫu) → "hiring". "to have hired" (nguyên mẫu hoàn thành) không hợp với hành động tương lai.' }
          ] } ] },
        { title: 'Memo', text:
`MEMO
To: Customer Service Team
From: Rafael Ortiz, Department Head
Subject: New ticketing system

Beginning next month, our department will switch to a new online ticketing system called HelpTrack. The system will allow us to respond to customer inquiries more -----(143)-----.

All team members are required to attend a training session -----(144)----- they begin using the system. Sessions will be held on April 2 and April 3 in Room 410. -----(145)-----.

If you have any questions, please contact Ms. Ingrid Sauer, who will -----(146)----- the transition.`,
          groups: [ { type: 'mcq', instr: 'Questions 143-146 refer to the following memo.', items: [
            { n: 143, q: '(143)', options: ['effective', 'efficiently', 'effectiveness', 'efficacies'], a: 1, cue: 'respond to customer inquiries more',
              explain: '"more + trạng từ" bổ nghĩa cho động từ "respond" → "more efficiently" (hiệu quả hơn).' },
            { n: 144, q: '(144)', options: ['so that', 'whereas', 'before', 'despite'], a: 2, cue: 'they begin using the system',
              explain: 'Phải dự đào tạo TRƯỚC KHI bắt đầu dùng hệ thống → "before". "despite" không đi với mệnh đề; "so that", "whereas" sai nghĩa.' },
            { n: 145, q: '(145)', options: ['Please review the new ticketing guidelines on the intranet by March 28.', 'Please sign up for one of these sessions on the shared calendar by March 28.', 'Please update your contact information in the system before the training begins.', 'Please return your old headsets to the IT desk by March 28.'], a: 1, cue: 'Sessions will be held on April 2 and April 3',
              explain: 'Câu trước nêu hai buổi đào tạo; câu (B) hướng dẫn đăng ký "one of these sessions" → nối tiếp tự nhiên.' },
            { n: 146, q: '(146)', options: ['achieve', 'consist', 'appeal', 'oversee'], a: 3, cue: 'the transition',
              explain: '"oversee the transition" = giám sát quá trình chuyển đổi. "consist" và "appeal" là nội động từ; "achieve the transition" không hợp nghĩa.' }
          ] } ] }
      ] },

    /* ================= PART 7 ================= */
    { part: 7, title: 'Reading Comprehension', instr: g.TQR[0],
      passages: [
        { title: 'E-mail', text:
`To: Daniel Mbeki
From: Priya Raman, Customer Accounts, Northgate Office Supplies
Date: June 12
Subject: Your order #48217

Dear Mr. Mbeki,

Thank you for your recent order of printer paper, toner cartridges, and desk organizers for Mbeki & Lowe Architects. We are writing to let you know that the toner cartridges (model TX-450) are temporarily out of stock at our main warehouse. Our supplier has informed us that new stock will arrive on June 20.

The rest of your order was shipped this morning and should reach your office within two business days. Because of the delay, we have removed the delivery charge from your invoice.

If you prefer not to wait, we can send you model TX-460 cartridges instead. This model is fully compatible with your printers and normally costs $8 more per unit, but we will offer it at the same price as the TX-450. Simply reply to this e-mail by June 15 to let us know your choice. If we do not hear from you, we will ship the TX-450 cartridges as soon as they become available.

Sincerely,
Priya Raman`,
          groups: [ { type: 'mcq', instr: 'Questions 147-150 refer to the following e-mail.', items: [
            { n: 147, q: 'What is the purpose of the e-mail?', options: ['To report a problem with part of an order', 'To request payment for an overdue invoice', 'To confirm a change of address', 'To advertise a new line of printers'], a: 0, cue: 'are temporarily out of stock',
              explain: 'Email báo hộp mực TX-450 tạm hết hàng – tức là một phần đơn hàng gặp vấn đề. Không nhắc đến đổi địa chỉ, đòi nợ hay quảng cáo máy in.' },
            { n: 148, q: 'What has Northgate Office Supplies done for Mr. Mbeki?', options: ['Waived a delivery fee', 'Upgraded his account', 'Refunded his entire order', 'Sent him a free printer'], a: 0, cue: 'we have removed the delivery charge from your invoice',
              explain: '"removed the delivery charge" = miễn phí giao hàng ("waived a delivery fee" – diễn đạt lại). Không hoàn tiền toàn bộ hay tặng máy in.' },
            { n: 149, q: 'What is indicated about the TX-460 cartridges?', options: ['They will be shipped on June 20.', 'They are currently out of stock.', 'They are compatible only with laser printers.', 'They are usually more expensive than the TX-450.'], a: 3, cue: 'normally costs $8 more per unit',
              explain: 'Câu đúng nêu rằng TX-460 thường đắt hơn TX-450. Các đáp án khác đưa ra thông tin không có trong đoạn văn.' },
            { n: 150, q: 'What will happen if Mr. Mbeki does not reply by June 15?', options: ['His order will be delayed.', 'He will receive the original cartridges later.', 'He will be offered a discount.', 'The TX‑460 cartridges will be shipped at a higher price.'], a: 1, cue: 'we will ship the TX-450 cartridges as soon as they become available',
              explain: 'Nếu không trả lời, công ty sẽ gửi các hộp mực TX‑450 đã đặt khi hàng về, vì vậy ông sẽ nhận được loại nguyên bản sau. Đáp án (D) sai vì công ty không gửi mẫu TX‑460 và không tính phí thêm.' }
          ] } ] },
        { title: 'Text-message chain', text:
`Kenji Arai [9:12 A.M.]: Hi Mariana, are you at the Fairmont Street site yet? The client wants to move the walkthrough to 10:30.
Mariana Costa [9:14 A.M.]: I'm still stuck in traffic on Route 7. There was an accident near the bridge.
Kenji Arai [9:15 A.M.]: How long do you think you'll be?
Mariana Costa [9:16 A.M.]: Probably 40 minutes. Could you ask Tomas to unlock the showroom and set up the samples?
Kenji Arai [9:18 A.M.]: Sure. He already has the keys. Do you want me to tell the client you might be a little late?
Mariana Costa [9:19 A.M.]: That won't be necessary. 10:30 still works for me.
Kenji Arai [9:20 A.M.]: Great. I'll let Tomas know.`,
          groups: [ { type: 'mcq', instr: 'Questions 151-153 refer to the following text-message chain.', items: [
            { n: 151, q: 'Why did Mr. Arai contact Ms. Costa?', options: ['To report an accident', 'To ask for directions to a site', 'To inform her of a schedule change', 'To request some samples'], a: 2, cue: 'move the walkthrough to 10:30',
              explain: 'Tin nhắn đầu: khách muốn dời buổi đi xem công trình sang 10:30 → thông báo thay đổi lịch. Chính Ms. Costa mới là người nhắc đến tai nạn.' },
            { n: 152, q: 'What is suggested about Tomas?', options: ['He is the client.', 'He was in an accident.', 'He is driving on Route 7.', 'He can open the showroom.'], a: 3, cue: 'He already has the keys',
              explain: 'Ms. Costa nhờ Tomas mở cửa phòng trưng bày, và Mr. Arai xác nhận "He already has the keys" → Tomas mở được phòng trưng bày.' },
            { n: 153, q: 'At 9:19 A.M., what does Ms. Costa most likely mean when she writes, "That won\'t be necessary"?', options: ['She does not need Tomas to unlock the showroom.', 'She wants to postpone the walkthrough to a later time.', 'She expects to arrive in time for the meeting.', 'She has already informed the client about the new schedule.'], a: 2, cue: '10:30 still works for me',
              explain: 'Kẹt xe khoảng 40 phút (đến khoảng 9:56) nên vẫn kịp buổi 10:30 → không cần báo khách là cô đến muộn.' }
          ] } ] },
        { title: 'Advertisement', text:
`GreenLeaf Co-Working Spaces — Now open in Thu Duc City!

Tired of working from your kitchen table? GreenLeaf offers bright, quiet workspaces for freelancers, start-ups, and remote employees.

Membership options:
• Flex Pass – $45/month: access to shared desks Monday to Friday, 8 A.M. to 6 P.M.
• Dedicated Desk – $120/month: your own reserved desk and locker, 24-hour access
• Private Office – from $350/month: lockable offices for teams of two to six

All memberships include high-speed Internet, free coffee and tea, and printing (up to 100 pages per month). Meeting rooms can be booked by the hour through our mobile app.

Grand opening offer: Sign up before August 31 and get your first month at half price. Members who refer a friend will receive a free week of membership.

Visit us at 18 Vo Van Ngan Street for a free one-day trial.`,
          groups: [ { type: 'mcq', instr: 'Questions 154-157 refer to the following advertisement.', items: [
            { n: 154, q: 'For whom is the advertisement most likely intended?', options: ['People who work independently or remotely', 'Real estate agents', 'Coffee suppliers', 'Restaurant owners'], a: 0, cue: 'freelancers, start-ups, and remote employees',
              explain: 'Quảng cáo hướng đến người làm tự do, start-up và nhân viên làm từ xa. Cà phê chỉ là tiện ích đi kèm, không phải đối tượng.' },
            { n: 155, q: 'What is included with the Dedicated Desk membership but NOT with the Flex Pass?', options: ['Free snack bar', 'Access at any time of day', 'Reserved parking space', 'On-site gym facilities'], a: 1, cue: '24-hour access',
              explain: 'Dedicated Desk có "24-hour access", còn Flex Pass chỉ 8h–18h các ngày trong tuần. Internet, cà phê, in ấn có trong MỌI gói.' },
            { n: 156, q: 'How can members reserve a meeting room?', options: ['By calling the front desk', 'By sending an e-mail', 'By using an app', 'By visiting the website'], a: 2, cue: 'booked by the hour through our mobile app',
              explain: 'Phòng họp đặt theo giờ qua ứng dụng di động ("mobile app").' },
            { n: 157, q: 'How can new members save money?', options: ['By paying for a full year in advance', 'By joining before the end of August', 'By printing fewer than 100 pages', 'By sharing an office with six people'], a: 1, cue: 'Sign up before August 31',
              explain: 'Đăng ký trước 31/8 được giảm nửa giá tháng đầu → tham gia trước cuối tháng Tám. Không có ưu đãi trả trước cả năm.' }
          ] } ] },
        { title: 'Notice', text:
`NOTICE TO ALL TENANTS — Westbrook Tower

The building management office would like to remind tenants that the annual fire safety inspection will take place on Thursday, October 22. Inspectors from the city fire department will need to enter every office suite between 9:00 A.M. and 3:00 P.M. to check smoke detectors, sprinklers, and emergency exits.

Please make sure that a staff member is present to let the inspectors into your suite. If no one will be available, you may leave a key with the security desk in the main lobby no later than 5:00 P.M. on Wednesday, October 21. Keys will be returned the following morning.

At 2:00 P.M., a fire alarm test will be conducted. The alarm will sound for approximately ten minutes. Tenants do NOT need to leave the building during this test.

Suites that do not pass inspection will receive a written report listing the items that must be corrected within 30 days.

Questions may be directed to Ahmed Farouk, Building Manager, at extension 201.`,
          groups: [ { type: 'mcq', instr: 'Questions 158-161 refer to the following notice.', items: [
            { n: 158, q: 'What is the main purpose of the notice?', options: ['To announce a building inspection', 'To introduce a new building manager', 'To describe a renovation project', 'To request volunteers for an emergency drill'], a: 0, cue: 'the annual fire safety inspection will take place',
              explain: 'Thông báo nhắc về đợt kiểm tra an toàn phòng cháy hằng năm. Mr. Farouk chỉ là người liên hệ, không phải quản lý mới.' },
            { n: 159, q: 'What are tenants who will be absent asked to do?', options: ['Call the fire department', 'Reschedule the inspection', 'Leave their doors unlocked', 'Drop off a key in advance'], a: 3, cue: 'leave a key with the security desk',
              explain: 'Nếu không có ai, gửi chìa khóa ở quầy bảo vệ trước 17h ngày 21/10 → gửi chìa khóa trước.' },
            { n: 160, q: 'What is indicated about the fire alarm test?', options: ['It will last about an hour.', 'It will take place in the morning.', 'Tenants may remain inside the building.', 'It is held every month.'], a: 2, cue: 'Tenants do NOT need to leave the building',
              explain: 'Người thuê KHÔNG cần rời tòa nhà → được ở lại bên trong. Còi kêu khoảng 10 phút, lúc 14h (buổi chiều).' },
            { n: 161, q: 'What will happen to suites that fail the inspection?', options: ['They will be required to submit a compliance report within 30 days.', 'They will be given a list of required repairs.', 'They will receive a notice of violation and a penalty charge.', 'Their access cards will be deactivated until the issues are resolved.'], a: 1, cue: 'a written report listing the items that must be corrected',
              explain: 'Văn phòng không đạt sẽ nhận báo cáo liệt kê các hạng mục phải khắc phục trong 30 ngày. "30 days" là hạn sửa các hạng mục, không phải hạn nộp báo cáo tuân thủ.' }
          ] } ] },
        { title: 'Article', text:
`Riverside Bookshop Turns a New Page
By Thandiwe Nkosi

CAN THO (November 3) — For nearly 25 years, Riverside Bookshop on Hai Ba Trung Street has been a favorite stop for students and tourists. Last month, however, owner Le Thi Mai decided it was time for a change. —[1]— The store, which once sold only new books, now includes a secondhand section and a small café on its second floor.

"Online retailers made it difficult to compete on price alone," Ms. Le said. "We needed to give people a reason to visit in person." —[2]—

The changes appear to be working. According to Ms. Le, the number of daily visitors has risen by about 40 percent since the café opened. The shop also hosts weekly events, including author talks on Friday evenings and storytelling sessions for children on Sunday mornings. —[3]—

Ms. Le has also started buying used books directly from customers, who can exchange them for store credit. "Many readers have shelves full of books they will never read again," she explained. "Now those books can find new owners." —[4]—

Riverside Bookshop is open daily from 8:00 A.M. to 9:00 P.M.`,
          groups: [ { type: 'mcq', instr: 'Questions 162-165 refer to the following article.', items: [
            { n: 162, q: g.TQR[3], options: ['Changes made to a long-established business', 'The inauguration of a community theater', 'A poetry contest for regional writers', 'The reduction of brick-and-mortar bookstores'], a: 0, cue: 'decided it was time for a change',
              explain: 'Bài viết nói về một hiệu sách gần 25 năm tuổi thay đổi mô hình (thêm sách cũ, quán cà phê, sự kiện).' },
            { n: 163, q: 'According to the article, why did Ms. Le make changes?', options: ['The store\'s lease was expiring at the end of the year.', 'Local authorities mandated a reduction in floor space for safety reasons.', 'Ms. Le wanted to expand the inventory of new releases.', 'It was hard to compete with online stores on price.'], a: 3, cue: 'Online retailers made it difficult to compete on price alone',
              explain: 'Bà Le nói các nhà bán lẻ trực tuyến khiến việc cạnh tranh chỉ bằng giá trở nên khó khăn.' },
            { n: 164, q: 'What can customers do with books they no longer want?', options: ['Trade them for store credit', 'Donate them to a school', 'Sell them online through the shop', 'Leave them in the café'], a: 0, cue: 'exchange them for store credit',
              explain: 'Khách có thể đổi sách cũ lấy "store credit" (tín dụng mua hàng tại cửa hàng).' },
            { n: 165, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Attendance at these events has been especially strong among young families."', options: ['[1]', '[2]', '[3]', '[4]'], a: 2, cue: 'storytelling sessions for children on Sunday mornings',
              explain: '"these events" phải đứng sau câu nhắc đến các sự kiện hằng tuần; "young families" khớp với buổi kể chuyện cho trẻ em → vị trí [3].' }
          ] } ] },
        { title: 'Online chat discussion', text:
`Ingrid Solberg [10:02 A.M.]: Morning, all. I just heard from Tamsin Hardwoods. The oak panels for the Bellmont Hotel order won't arrive until Thursday instead of Monday.
Rahul Mehta [10:05 A.M.]: That's a problem. We promised Bellmont the first 40 dining tables by next Friday.
Felipe Duarte [10:07 A.M.]: We still have about 15 panels left over from the Corvel Library job. That's enough to start on six or seven tables.
Ingrid Solberg [10:09 A.M.]: Good. Could the finishing team work on Saturday if the panels come in on Thursday?
Felipe Duarte [10:11 A.M.]: Most of them could. I'd need approval for overtime pay, though.
Ingrid Solberg [10:12 A.M.]: I'll ask Mr. Okafor this afternoon. Akosua, could you call Bellmont's purchasing office and let them know the tables may arrive a day or two late?
Akosua Mensah [10:15 A.M.]: I'm on it. I'll also ask whether they'd accept a partial delivery next Friday.
Rahul Mehta [10:17 A.M.]: Good idea. Their new restaurant doesn't open until the 28th, so they may not need all the tables right away.
Ingrid Solberg [10:18 A.M.]: Thanks, everyone. Let's meet at 3:00 to finalize the plan.`,
          groups: [ { type: 'mcq', instr: 'Questions 166-168 refer to the following online chat discussion.', items: [
            { n: 166, q: 'What problem are the writers discussing?', options: ['A hotel has canceled a large order.', 'A shipment of materials will arrive late.', 'Some dining tables were damaged.', 'A restaurant opening has been postponed.'], a: 1, cue: "won't arrive until Thursday instead of Monday",
              explain: 'Ván gỗ sồi "won\'t arrive until Thursday instead of Monday" → lô vật liệu sẽ đến trễ. Khách sạn không hủy đơn, bàn không bị hỏng, và nhà hàng vẫn khai trương ngày 28.' },
            { n: 167, q: 'What does Mr. Duarte need before the finishing team can work on Saturday?', options: ['Extra panels from another supplier', 'A larger workshop', 'A list of tables from the client', 'Permission to pay overtime'], a: 3, cue: "I'd need approval for overtime pay",
              explain: '"I\'d need approval for overtime pay" = cần được duyệt trả tiền làm thêm giờ. Anh ấy không xin thêm ván từ nhà cung cấp khác hay xưởng lớn hơn.' },
            { n: 168, q: 'At 10:15 A.M., what does Ms. Mensah most likely mean when she writes, "I\'m on it"?', options: ['She will arrive at the hotel early.', 'She will finish assembling the tables.', 'She will contact the customer as requested.', 'She will authorize the overtime payment.'], a: 2, cue: "I'm on it. I'll also ask whether they'd accept a partial delivery",
              explain: 'Ms. Solberg nhờ cô gọi cho phòng mua hàng của Bellmont; "I\'m on it" nghĩa là "tôi sẽ làm ngay" → cô sẽ liên hệ khách hàng. Người duyệt tiền làm thêm giờ là Mr. Okafor, không phải cô.' }
          ] } ] },
        { title: 'Memo', text:
`MEMO

To: All employees, Halvorsen Biotech
From: Oluwaseun Adeyemi, Finance Director
Date: February 3
Subject: New expense reporting system

Beginning on March 2, Halvorsen Biotech will replace paper expense forms with ExpenseTrack, an online system that can be used on computers and mobile phones. Employees will be able to photograph receipts, submit claims, and check the status of their reimbursements at any time.

To help staff become familiar with the system, the finance department will hold one-hour training sessions in Conference Room 4 on February 17, 18, and 19. Each session is limited to twenty participants, so please reserve a seat through the company intranet. A recorded version of the training will also be posted for employees at our Lyon and Porto laboratories.

Paper forms will still be accepted for expenses incurred before March 2, provided they are submitted by March 13. After that date, all claims must go through ExpenseTrack. Reimbursements processed through the new system will be deposited directly into employees' bank accounts within five business days, compared with the current average of three weeks.

Questions about the transition should be directed to Kaveh Jafari in the finance department at extension 2214.`,
          groups: [ { type: 'mcq', instr: 'Questions 169-171 refer to the following memo.', items: [
            { n: 169, q: g.TQR[11], options: ['To announce the launch of new research labs on campus.', 'To request employee input on the upcoming training curriculum.', 'To remind staff of the revised travel expense policy.', 'To explain a change in how expenses are submitted'], a: 3, cue: 'will replace paper expense forms with ExpenseTrack',
              explain: 'Bản ghi nhớ thông báo công ty "will replace paper expense forms with ExpenseTrack" → thay đổi cách nộp chi phí. Lyon và Porto là phòng thí nghiệm sẵn có, không phải mới mở; không có xin góp ý hay chính sách đi lại.' },
            { n: 170, q: 'What is NOT mentioned as a feature of ExpenseTrack?', options: ['It automatically approves small claims.', 'It lets users check the progress of their claims.', 'It can be used on mobile phones.', 'It allows receipts to be photographed.'], a: 0, cue: 'photograph receipts, submit claims, and check the status of their reimbursements',
              explain: 'Memo nêu dùng được trên điện thoại, chụp ảnh hóa đơn và "check the status" (xem tình trạng) yêu cầu hoàn tiền. Việc tự động duyệt các khoản nhỏ không hề được nhắc đến.' },
            { n: 171, q: 'In the memo, the word "hold" in paragraph 2 is closest in meaning to', options: ['grasp', 'conduct', 'contain', 'keep'], a: 1, cue: 'the finance department will hold one-hour training sessions',
              explain: '"hold training sessions" = tổ chức các buổi đào tạo → "conduct". "grasp" (nắm chặt), "contain" (chứa đựng), "keep" (giữ) là các nghĩa khác của "hold", không hợp với ngữ cảnh tổ chức sự kiện.' }
          ] } ] },
        { title: 'Article', text:
`A Second Life for Solar Panels
By Mei-Lin Tan

PENANG (March 9) — When solar panels reach the end of their working lives, most are sent to landfills. Sunvale Recovery, a company founded two years ago by engineer Arjun Pillai, hopes to change that. —[1]— Last week, the firm opened a recycling plant in the Batu Kawan industrial park that can process up to 60,000 panels a year.

At the plant, panels are separated into glass, aluminum, copper, and silicon. The glass is sold to manufacturers of insulation materials, while the metals are returned to suppliers in the region. Mr. Pillai says that about 90 percent of each panel can now be reused. —[2]—

"Many of the panels installed fifteen or twenty years ago are now being replaced," Mr. Pillai explained. "Until recently, owners had few options for disposing of them responsibly." —[3]— Sunvale charges a small collection fee, which is lower for customers who bring their panels directly to the plant.

The company currently employs 45 people and plans to hire another 30 technicians by the end of the year. —[4]— It is also in talks with two universities about developing a method to recover silver from older panels.`,
          groups: [ { type: 'mcq', instr: g.TQR[7], items: [
            { n: 172, q: g.TQR[3], options: ['A university research program', 'A manufacturer of solar panels', 'A shortage of skilled technicians', 'A facility that recycles used panels'], a: 3, cue: 'the firm opened a recycling plant',
              explain: 'Bài báo nói về nhà máy tái chế tấm pin mặt trời Sunvale vừa mở ("opened a recycling plant"). Sunvale không sản xuất tấm pin; trường đại học và việc tuyển kỹ thuật viên chỉ là chi tiết phụ.' },
            { n: 173, q: 'According to the article, who buys the glass recovered at the plant?', options: ['Producers of insulation materials', 'Solar energy consultants', 'Research institute laboratories', 'Local construction contractors'], a: 0, cue: 'The glass is sold to manufacturers of insulation materials',
              explain: '"The glass is sold to manufacturers of insulation materials" = kính bán cho nhà sản xuất vật liệu cách nhiệt. Các nhà cung cấp trong vùng nhận lại kim loại, không phải kính.' },
            { n: 174, q: "What is indicated about Sunvale's collection fee?", options: ['It was recently increased.', 'It is reduced for customers who deliver panels themselves.', 'It applies only to panels older than twenty years.', 'It is paid by the local government.'], a: 1, cue: 'which is lower for customers who bring their panels directly to the plant',
              explain: 'Phí thu gom "lower for customers who bring their panels directly to the plant" → rẻ hơn nếu khách tự mang tấm pin đến. Bài không nói phí vừa tăng hay do chính quyền chi trả.' },
            { n: 175, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "This rate is far higher than the industry average of about 60 percent."', options: ['[1]', '[3]', '[2]', '[4]'], a: 2, cue: 'about 90 percent of each panel can now be reused.',
              explain: '"This rate" (tỷ lệ này) phải chỉ một tỷ lệ phần trăm đứng ngay trước: "about 90 percent of each panel can now be reused" → vị trí [2]. Các vị trí khác không đi sau một con số tỷ lệ nào.' }
          ] } ] },
        { title: 'Schedule and E-mail', text:
`Kestrel Business Institute – Autumn Workshop Schedule

Workshop | Date | Instructor | Fee
Negotiation Skills for Managers | Sept. 14 | Olga Petrenko | $180
Effective Business Writing | Sept. 21 | Samuel Adeyemi | $150
Leading Remote Teams | Oct. 5 | Olga Petrenko | $200
Budgeting for Small Businesses | Oct. 12 | Chen Wei-Lin | $160

All workshops run from 9:00 A.M. to 4:00 P.M. and include lunch. Members of the Kestrel Alumni Network receive a 10% discount. Registrations canceled at least seven days before a workshop are fully refunded.

* * *

To: Registration Office, Kestrel Business Institute
From: Farah Haddad
Date: September 30
Subject: Registration change

Hello,

I registered for the workshop led by Mr. Adeyemi earlier this month, and I found it extremely useful. I would now like to sign up for Ms. Petrenko's workshop on October 5. As I am a member of the Kestrel Alumni Network, I understand I am eligible for a discount.

Unfortunately, I also need to cancel my registration for the budgeting workshop, since I will be attending a trade fair in Osaka that week. Could you please apply the refund for that workshop toward the cost of the new one?

Thank you,
Farah Haddad
Operations Manager, Bluewater Travel`,
          groups: [ { type: 'mcq', instr: 'Questions 176-180 refer to the following schedule and e-mail.', items: [
            { n: 176, q: 'What is true about all of the workshops?', options: ['They include a meal.', 'They take place in October.', 'They cost the same amount.', 'They are taught by the same instructor.'], a: 0, cue: 'include lunch',
              explain: 'Mọi workshop đều "include lunch" (có bữa trưa = a meal). Giảng viên, ngày và học phí khác nhau.' },
            { n: 177, q: 'Which workshop has Ms. Haddad already attended?', options: ['Leading Remote Teams', 'Negotiation Skills for Managers', 'Effective Business Writing', 'Budgeting for Small Businesses'], a: 2, cue: 'the workshop led by Mr. Adeyemi',
              explain: 'Câu hỏi kết hợp 2 bài: email nói đã học lớp của Mr. Adeyemi; lịch cho thấy Samuel Adeyemi dạy "Effective Business Writing".' },
            { n: 178, q: 'How much will Ms. Haddad most likely pay for the October 5 workshop before any refund is applied?', options: ['$144', '$180', '$200', '$162'], a: 1, cue: 'receive a 10% discount',
              explain: 'Lớp 5/10 (Leading Remote Teams) giá $200; cô là thành viên Alumni Network nên giảm 10% → $200 − $20 = $180.' },
            { n: 179, q: 'Why does Ms. Haddad want to cancel a registration?', options: ['She is moving to a new city.', 'She believes the workshop is too short.', 'The workshop is fully booked.', 'She has a conflict with a business event.'], a: 3, cue: 'attending a trade fair in Osaka',
              explain: 'Cô hủy đăng ký vì tuần đó phải tham dự hội chợ thương mại ở Osaka, nên đáp án (D) đúng. Đáp án (C) sai vì không có thông tin lớp đã kín chỗ.' },
            { n: 180, q: "What is suggested about Ms. Haddad's cancellation?", options: ["It meets the institute's deadline for a full refund.", 'It will be denied a refund under the institute\'s cancellation rules.', 'It refers to the September 21 workshop on business writing.', 'It was mailed directly to Ms. Petrenko by the registration office.'], a: 0, cue: 'at least seven days before a workshop',
              explain: 'Email gửi ngày 30/9, lớp Budgeting diễn ra 12/10 (trước 12 ngày) → thỏa điều kiện hủy trước ít nhất 7 ngày để được hoàn tiền đầy đủ.' }
          ] } ] },
        { title: 'Web page and Online review', text:
`www.tidewellstudios.com/rentals

Tidewell Studios – Studio Rental Rates

Studio | Size | Hourly rate | Half day (4 hours) | Full day (8 hours)
Studio A | 40 m² | $55 | $190 | $340
Studio B | 75 m² | $80 | $290 | $520
Studio C (with kitchen set) | 110 m² | $120 | $440 | $800

All rentals include basic lighting kits, backdrops in white, gray, and black, and free Wi-Fi. Professional camera equipment can be rented separately at the front desk. Bookings of a full day or more receive free use of our dressing room. Cancellations made less than 48 hours before the booking are charged 50 percent of the rental fee.

* * *

Reviewed by: Sofía Benavides, Benavides Food Media
Date: September 22
Rating: 4 out of 5 stars

Our team rented a studio at Tidewell last week to photograph dishes for a restaurant chain's new menu. We needed a working kitchen for the shoot, so the choice was easy. We booked the space for a half day, but the session ran long, and the manager, Mr. Haruki Sato, kindly allowed us to stay an extra hour at the normal hourly rate rather than charging us for a full day.

The space was spotless, and the natural light from the large windows was excellent. My only complaint is that parking is limited; two of our assistants had to leave their cars several blocks away. I would also recommend bringing your own camera gear, as the equipment available for rent was all reserved on the day of our visit. Still, I would gladly return for our next project.`,
          groups: [ { type: 'mcq', instr: g.TQR[10], items: [
            { n: 181, q: 'What is indicated about all the studios at Tidewell?', options: ['They have kitchen facilities.', 'They must be booked for a full day.', 'They include free use of a dressing room.', 'They come with basic lighting equipment.'], a: 3, cue: 'All rentals include basic lighting kits',
              explain: '"All rentals include basic lighting kits" → mọi phòng đều có bộ đèn cơ bản. Chỉ Studio C có bếp; phòng thay đồ chỉ miễn phí khi thuê từ cả ngày trở lên; có thể thuê theo giờ hoặc nửa ngày.' },
            { n: 182, q: "How much did Ms. Benavides' team most likely pay for the studio rental?", options: ['$340', '$500', '$560', '$680'], a: 2, cue: 'We booked the space for a half day',
              explain: 'Kết hợp hai văn bản: nhóm cần bếp → Studio C (trang web: "with kitchen set"); thuê nửa ngày $440 + thêm 1 giờ theo giá giờ $120 = $560. $800 là giá cả ngày mà quản lý đã không tính.' },
            { n: 183, q: "What is suggested about Ms. Benavides' team?", options: ['They were billed for the studio’s sound system.', 'They did not receive free use of the dressing room.', 'They had to pay an additional charge for the lighting kit.', 'They rented camera equipment from the front desk.'], a: 1, cue: 'Bookings of a full day or more receive free use of our dressing room',
              explain: 'Kết hợp hai văn bản: trang web cho dùng phòng thay đồ miễn phí khi thuê "a full day or more", còn bài đánh giá cho biết nhóm chỉ thuê nửa ngày (cộng thêm 1 giờ) → không được miễn phí phòng thay đồ. Thiết bị máy ảnh cho thuê đã hết nên họ không thuê được.' },
            { n: 184, q: 'In the online review, the word "ran" in paragraph 1 is closest in meaning to', options: ['continued', 'hurried', 'operated', 'managed'], a: 0, cue: 'the session ran long',
              explain: '"the session ran long" = buổi chụp kéo dài hơn dự kiến → "continued". "operated/managed" (vận hành, quản lý) và "hurried" (chạy vội) là các nghĩa khác của "run", không hợp ngữ cảnh thời gian.' },
            { n: 185, q: 'What problem does Ms. Benavides mention?', options: ['The windows let in too little light.', 'The studio was not clean.', 'The manager was unhelpful.', 'There was not enough parking.'], a: 3, cue: 'parking is limited',
              explain: '"parking is limited" – chỗ đỗ xe hạn chế, trợ lý phải đỗ xa vài dãy nhà. Ngược lại, phòng "spotless" (sạch bóng), ánh sáng tự nhiên tốt và quản lý rất nhiệt tình.' }
          ] } ] },
        { title: 'Order form, Invoice and E-mail', text:
`Corvane Office Supply – Online Order Form

Customer: Halden Architects
Contact: Priya Raman, Office Manager
Order date: March 3
Delivery address: 48 Quay Road, Suite 300, Portwick

Item | Quantity | Unit price
Ergonomic desk chair (gray) | 6 | $210
Adjustable standing desk | 4 | $340
Under-desk storage cabinet | 6 | $95

Delivery option: Standard (5–7 business days, free for orders over $1,000)
Special instructions: Please deliver before 10:00 A.M., as the building's freight elevator is not available in the afternoon.

* * *

Corvane Office Supply – Invoice No. 70815
Date: March 9
Bill to: Halden Architects, 48 Quay Road, Suite 300, Portwick

Item | Quantity | Amount
Ergonomic desk chair (black) | 6 | $1,260
Adjustable standing desk | 4 | $1,360
Under-desk storage cabinet | 6 | $570
Delivery | – | $0
Total due | | $3,190

Payment is due within 30 days of the invoice date. Items may be returned or exchanged within 14 days of delivery at no charge. Please keep all original packaging until you are sure that the items meet your needs.

* * *

To: customerservice@corvane.com
From: Priya Raman
Date: March 11
Subject: Invoice No. 70815

Dear Customer Service,

Our order arrived yesterday, and the desks and cabinets are exactly what we wanted. However, the chairs are not the color I selected. Our new office has been decorated in light tones, and the chairs we received would not match the rest of the furniture.

I would like to exchange all six chairs for the ones I originally ordered. I have kept the boxes, so the chairs can be collected at any time. Please note that the delivery arrived in the afternoon, and the driver had to carry everything up the stairs. I would therefore appreciate it if the collection could be scheduled for the morning.

Kind regards,
Priya Raman`,
          groups: [ { type: 'mcq', instr: 'Questions 186-190 refer to the following order form, invoice, and e-mail.', items: [
            { n: 186, q: 'Why did Ms. Raman send the e-mail?', options: ['To report that an order arrived late', 'To request a refund for damaged furniture', 'To ask for some items to be exchanged', 'To change a delivery address'], a: 2, cue: 'I would like to exchange all six chairs',
              explain: 'Đoạn 2 của email: "I would like to exchange all six chairs" → mục đích là đổi hàng. Hàng giao đúng hạn (đặt 3/3, giao 10/3), không hề bị hư hỏng và cô không đổi địa chỉ giao hàng.' },
            { n: 187, q: 'What color chairs did Ms. Raman originally order?', options: ['Black', 'Gray', 'White', 'Light brown'], a: 1, cue: 'Ergonomic desk chair (gray)',
              explain: 'Câu hỏi kết hợp 2 tài liệu: phiếu đặt hàng ghi "Ergonomic desk chair (gray)", còn hóa đơn ghi "(black)" – đúng với lời phàn nàn "not the color I selected". Màu đen là màu giao nhầm; "light tones" chỉ là tông màu trang trí văn phòng.' },
            { n: 188, q: 'What is probably true about the exchange Ms. Raman requested?', options: ['It must be paid for in advance.', 'It will be delayed until April.', 'It requires a new order form.', 'It will be handled at no charge.'], a: 3, cue: 'returned or exchanged within 14 days of delivery at no charge',
              explain: 'Hóa đơn: hàng được đổi "within 14 days of delivery at no charge"; email cho biết hàng giao ngày 10/3 ("arrived yesterday", email ngày 11/3) và cô còn giữ thùng → yêu cầu đổi nằm trong hạn, miễn phí. Không có thông tin về trả tiền trước, phiếu đặt hàng mới hay việc trì hoãn.' },
            { n: 189, q: 'In the invoice, the word "meet" in paragraph 1 is closest in meaning to', options: ['satisfy', 'encounter', 'gather', 'join'], a: 0, cue: 'meet your needs',
              explain: '"the items meet your needs" = sản phẩm đáp ứng nhu cầu → "meet" mang nghĩa "satisfy". "encounter" (gặp gỡ), "gather" (tập hợp), "join" (tham gia) là các nghĩa khác của "meet", không hợp ngữ cảnh.' },
            { n: 190, q: 'What is suggested about the delivery on March 10?', options: ['It included extra items not ordered.', 'It was delivered by a third‑party carrier.', "It did not follow the customer's instructions.", 'It was delivered with a surcharge for rush service.'], a: 2, cue: 'the delivery arrived in the afternoon',
              explain: 'Email cho biết giao hàng đến vào buổi chiều, trái với yêu cầu giao trước 10:00 a.m., vì vậy đáp án (C) đúng. Đáp án (A) sai vì số lượng giao đúng với đơn đặt hàng.' }
          ] } ] },
        { title: 'Advertisement, Registration form and E-mail', text:
`Dovecote Language Centre – Intensive Courses for Professionals

Improve your workplace communication in just four weeks! All courses meet twice a week in the evening at our Kingsway Road campus.

Course | Days | Time | Fee
Business Spanish (Intermediate) | Mon. & Wed. | 6:30–8:30 P.M. | $380
Business Japanese (Beginner) | Tue. & Thu. | 6:00–8:00 P.M. | $420
Business German (Intermediate) | Tue. & Thu. | 7:00–9:00 P.M. | $380
Presentation Skills in English | Mon. & Wed. | 6:00–8:00 P.M. | $350

Courses begin the week of May 4. Register by April 20 to receive a 10 percent early-registration discount. Learners who are new to Dovecote must take a short placement test before enrolling in an intermediate course; beginner courses require no test.

* * *

Dovecote Language Centre – Course Registration Form

Name: Tariq Haddad
Company: Pellworth Logistics
E-mail: t.haddad@pellworthlogistics.com
Course selected: Business Spanish (Intermediate)
Previous study at Dovecote: No
Date submitted: April 23
Payment method: Company invoice

Comments: I will be traveling for work during the first week of the course. Is it possible to make up the classes I miss?

* * *

To: Tariq Haddad
From: Ines Carvalho, Student Services, Dovecote Language Centre
Date: April 24
Subject: Your registration

Dear Mr. Haddad,

Thank you for registering for one of our spring courses. Before we can confirm your place, you will need to complete the placement test, which is taken online and lasts about 30 minutes. A link has been sent to you in a separate e-mail.

Regarding your question, missed classes cannot be made up individually. However, you may attend the same lessons in our Saturday morning group, which follows the same course materials. Please let me know which dates you would like to switch, and I will reserve seats for you.

An invoice for the full course fee will be sent to your company once your enrollment is confirmed.

Best regards,
Ines Carvalho`,
          groups: [ { type: 'mcq', instr: 'Questions 191-195 refer to the following advertisement, registration form, and e-mail.', items: [
            { n: 191, q: 'What is indicated about the courses in the advertisement?', options: ['They are taught online.', 'They last for about one month.', 'They are held on weekday mornings.', 'They are intended only for beginners.'], a: 1, cue: 'in just four weeks',
              explain: 'Quảng cáo: "in just four weeks" → khóa học kéo dài khoảng một tháng. Lớp học buổi tối tại cơ sở Kingsway Road (không phải trực tuyến hay buổi sáng), và có cả lớp trung cấp.' },
            { n: 192, q: "On which days will Mr. Haddad's regular classes take place?", options: ['Mondays and Wednesdays', 'Tuesdays and Fridays', 'Thursdays and Saturdays', 'Fridays and Sundays'], a: 0, cue: 'Business Spanish (Intermediate) | Mon. & Wed.',
              explain: 'Đúng là các lớp Business Spanish (Intermediate) được tổ chức vào thứ Hai và thứ Tư, như ghi trong bảng thời khóa biểu; các ngày khác như Thứ Ba, Thứ Năm, Thứ Sáu hay cuối tuần không xuất hiện trong lịch trình, vì vậy các đáp án còn lại đều sai.' },
            { n: 193, q: 'Why is Mr. Haddad required to take a placement test?', options: ['His company requested it.', 'He registered after the deadline.', 'He plans to miss the first week of classes.', 'He is a new learner enrolling in an intermediate course.'], a: 3, cue: 'Learners who are new to Dovecote must take a short placement test before enrolling in an intermediate course',
              explain: 'Kết hợp ba văn bản: quảng cáo yêu cầu học viên mới thi xếp lớp khi đăng ký lớp trung cấp; phiếu đăng ký ghi "Previous study at Dovecote: No" và chọn lớp Intermediate; e-mail yêu cầu ông làm bài thi. Hạn đăng ký chỉ liên quan đến giảm giá, không liên quan bài thi.' },
            { n: 194, q: 'How much will Pellworth Logistics most likely be charged for the course?', options: ['$340', '$365', '$380', '$440'], a: 2, cue: 'Date submitted: April 23',
              explain: 'Kết hợp ba văn bản: khóa tiếng Tây Ban Nha giá $380; ông nộp phiếu ngày 23/4, sau hạn 20/4 nên không được giảm 10% ($342); e-mail xác nhận sẽ gửi hóa đơn "full course fee" cho công ty → $380.' },
            { n: 195, q: 'In the e-mail, the word "follows" in paragraph 2 is closest in meaning to', options: ['chases', 'uses', 'succeeds', 'obeys'], a: 1, cue: 'which follows the same course materials',
              explain: '"follows the same course materials" = học theo, sử dụng cùng giáo trình → "uses". "chases" (đuổi theo), "succeeds" (nối tiếp) và "obeys" (tuân lệnh) là các nghĩa khác của "follow", không hợp với giáo trình.' }
          ] } ] },
        { title: 'Web page, E-mail and Receipt', text:
`www.quaylifthire.com/rates

Quaylift Van Hire – Daily Rates

Vehicle | Capacity | Daily rate
Compact van | 3.5 m³ | $65
Medium van (refrigerated) | 8 m³ | $110
Large box truck | 18 m³ | $145

Rates include insurance and the first 150 kilometers per day; additional kilometers are charged at $0.40 each. Additional drivers may be added for $12 per day. Vehicles must be returned with a full fuel tank, or a refueling charge of $35 will be added.

* * *

To: bookings@quaylifthire.com
From: Yetunde Balogun, Operations Manager, Saffron & Salt Catering
Date: July 8
Subject: Booking for July 18–19

Hello,

We are catering a two-day wedding celebration at Larchmont Vineyard on July 18 and 19, and we need a vehicle that can keep our food cold during transport. Our regular van is being repaired, so we would like to rent one of yours from 7:00 A.M. on July 18 until the evening of July 19. The vineyard is about 90 kilometers from our kitchen, and we will make one round trip each day.

Could you also confirm whether a second person may drive the vehicle? Our head chef, Dmitri Volkov, will be driving on the second day.

Thank you,
Yetunde Balogun

* * *

Quaylift Van Hire – Receipt

Customer: Saffron & Salt Catering
Vehicle: Medium van (refrigerated)
Rental period: July 18–19 (2 days)
Returned: July 19, 8:40 P.M.

Rental (2 days × $110) | $220.00
Additional kilometers (60 km) | $24.00
Additional driver (1 day) | $12.00
Refueling charge | $35.00
Total paid | $291.00`,
          groups: [ { type: 'mcq', instr: 'Questions 196-200 refer to the following Web page, e-mail, and receipt.', items: [
            { n: 196, q: 'Why does Ms. Balogun need to rent a vehicle?', options: ['Her company is moving to a new kitchen.', 'Her company has received a larger order than usual.', "Her head chef does not have a driver's license.", "Her company's usual van is being fixed."], a: 3, cue: 'Our regular van is being repaired',
              explain: '"Our regular van is being repaired" = xe tải thường dùng của công ty đang được sửa → thuê xe khác. E-mail không nhắc đến chuyển bếp hay đơn hàng lớn bất thường.' },
            { n: 197, q: 'Why was Saffron & Salt Catering charged $35?', options: ['The van was returned with a dent on the rear bumper.', 'The van was not refilled with fuel.', 'An extra fee for late paperwork processing was added.', 'The van was returned with the GPS unit missing.'], a: 1, cue: 'Vehicles must be returned with a full fuel tank, or a refueling charge of $35 will be added',
              explain: 'Kết hợp hai văn bản: biên lai có "Refueling charge $35", và trang web giải thích khoản này áp dụng khi xe không được trả với bình xăng đầy. Phí tài xế phụ là $12, phí quãng đường thêm là $24.' },
            { n: 198, q: 'How many kilometers did the van most likely travel during the rental?', options: ['210', '330', '360', '390'], a: 2, cue: 'the first 150 kilometers per day',
              explain: 'Kết hợp ba văn bản: thuê 2 ngày, mỗi ngày miễn phí 150 km (trang web) → 300 km; biên lai tính thêm 60 km → tổng 360 km, khớp với e-mail (đi về 90 km × 2 = 180 km mỗi ngày × 2 ngày).' },
            { n: 199, q: 'In the e-mail, the word "regular" in paragraph 1 is closest in meaning to', options: ['usual', 'balanced', 'frequent', 'standard-sized'], a: 0, cue: 'Our regular van is being repaired',
              explain: '"Our regular van" = chiếc xe tải công ty vẫn thường dùng → "usual". "frequent" (thường xuyên xảy ra), "balanced" (cân đối) hay "standard-sized" (cỡ tiêu chuẩn) không hợp với ngữ cảnh.' },
            { n: 200, q: 'What is suggested about Mr. Volkov?', options: ['He was the event coordinator for the catering firm.', 'He drove the van only on July 19.', 'He returned the van early in the morning on the 19th.', 'He requested a larger vehicle for the following week.'], a: 1, cue: 'Additional driver (1 day)',
              explain: 'Kết hợp hai văn bản: e-mail cho biết Mr. Volkov lái xe "on the second day" (19/7), và biên lai chỉ tính "Additional driver (1 day)" → ông chỉ lái ngày 19/7. Xe được trả lúc 8:40 tối, và e-mail cho thấy ông là bếp trưởng, không phải điều phối viên sự kiện.' }
          ] } ] }
      ] }
  ] });
})(typeof self !== 'undefined' ? self : this);
