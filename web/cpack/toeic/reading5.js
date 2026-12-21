/* TOEIC Reading – Test 5 (tự biên soạn) */
(function (g) {
  const T = g.TOEIC = g.TOEIC || { reading: [], listening: [] };
  T.reading.push({ id: 'tr5', test: 5, title: 'TOEIC Reading Test 5', parts: [

    /* ================= PART 5 ================= */
    { part: 5, title: 'Incomplete Sentences', instr: g.TQR[2],
      groups: [ { type: 'mcq', instr: '', items: [
        { n: 101, q: 'Ms. Whitaker worked ------- for the past month to prepare for the product launch.', options: ['tirelessly', 'exhaustedly', 'fatigue', 'exhaust'], a: 0, cue: 'worked -------',
          explain: 'Động từ “worked” cần một trạng từ, vì vậy “tirelessly” là đáp án đúng. “Exhaustedly” không phổ biến và không phù hợp ngữ cảnh, “fatigue” là danh từ, “exhaust” là động từ, nên các lựa chọn này sai.' },
        { n: 102, q: 'Please contact ------- if you have any questions about your new benefits package.', options: ['we', 'our', 'us', 'ourselves'], a: 2, cue: 'Please contact -------',
          explain: 'Sau động từ "contact" cần đại từ tân ngữ → "us". "we" là đại từ chủ ngữ; "our" là tính từ sở hữu, phải đi kèm danh từ; "ourselves" là đại từ phản thân, chỉ dùng khi chủ ngữ và tân ngữ là cùng một đối tượng.' },
        { n: 103, q: 'The renovation of the east wing ------- by the end of June.', options: ['has been completed', 'is being completed', 'to be completed', 'will be completed'], a: 3, cue: 'by the end of June',
          explain: 'Câu nói rằng việc cải tạo “sẽ được hoàn thành” trước cuối tháng 6 yêu cầu dạng bị động tương lai ‘will be completed’. Các dạng khác như ‘has been completed’, ‘is being completed’ hay ‘to be completed’ không diễn tả thời điểm tương lai như yêu cầu.' },
        { n: 104, q: 'The shipment of spare parts arrived late ------- the heavy snowfall in the mountain region.', options: ['because', 'because of', 'although', 'even if'], a: 1, cue: 'the heavy snowfall',
          explain: 'Theo sau là cụm danh từ "the heavy snowfall" và mang nghĩa nguyên nhân nên cần giới từ "because of". Các lựa chọn còn lại như "because" hay "although" là liên từ, đòi hỏi một mệnh đề hoàn chỉnh.' },
        { n: 105, q: 'Ridgefield Electronics ------- a new line of wireless headphones last week.', options: ['introduced', 'introducing', 'introduces', 'introduction'], a: 0, cue: 'last week',
          explain: 'Có trạng từ thời gian "last week" → thì quá khứ đơn "introduced" (đã ra mắt). "introduces" là hiện tại đơn; "introducing" không làm động từ chính khi thiếu "be"; "introduction" là danh từ.' },
        { n: 106, q: 'Visitors must sign in at the front desk ------- entering the laboratory.', options: ['prior', 'ago', 'before', 'previously'], a: 2, cue: '------- entering the laboratory',
          explain: '"before + V-ing" = trước khi làm gì → "before entering" (trước khi vào phòng thí nghiệm). "prior" phải đi với "to" (prior to entering); "ago" đứng sau khoảng thời gian (two days ago); "previously" là trạng từ, không đứng trước V-ing để nối như vậy.' },
        { n: 107, q: 'The new accounting software is ------- easier to use than the old system.', options: ['more', 'very', 'most', 'much'], a: 3, cue: 'easier to use than',
          explain: 'Để nhấn mạnh so sánh hơn ("easier … than") dùng "much" (dễ hơn nhiều). "very" không bổ nghĩa cho dạng so sánh hơn; "more easier" là lỗi lặp so sánh vì "easier" đã là so sánh hơn; "most" dùng cho so sánh nhất.' },
        { n: 108, q: 'The hiring committee was impressed by the ------- of Mr. Delgado\'s proposal.', options: ['creative', 'creatively', 'create', 'creativity'], a: 3, cue: 'by the ------- of',
          explain: 'Giữa mạo từ "the" và giới từ "of" cần danh từ → "creativity" (sự sáng tạo). "creative" là tính từ; "creatively" là trạng từ; "create" là động từ.' },
        { n: 109, q: 'Our store will remain open ------- 9:00 P.M. during the holiday season.', options: ['until', 'since', 'within', 'by'], a: 0, cue: 'will remain open',
          explain: '"remain open until + giờ" = vẫn mở cửa cho đến (hành động kéo dài liên tục) → "until 9:00 P.M.". "by" chỉ hạn chót (trước hoặc vào lúc), không dùng với hành động kéo dài; "since" đi với thì hoàn thành; "within" đi với khoảng thời gian.' },
        { n: 110, q: 'Mr. Ishida ------- the Lisbon office for three years before he transferred to Madrid.', options: ['has managed', 'had managed', 'manages', 'will manage'], a: 1, cue: 'before he transferred to Madrid',
          explain: 'Hành động quản lý văn phòng Lisbon xảy ra và kéo dài TRƯỚC một hành động khác trong quá khứ (transferred) → quá khứ hoàn thành "had managed". "has managed" là hiện tại hoàn thành, không đi với mốc quá khứ; "manages" và "will manage" sai thì.' },
        { n: 111, q: 'Please ------- that all lights are turned off before leaving the office.', options: ['assure', 'endure', 'ensure', 'secure'], a: 2, cue: '------- that all lights are turned off',
          explain: '"ensure that…" = đảm bảo rằng → hãy đảm bảo mọi đèn đều đã tắt. "endure" (chịu đựng) không hợp nghĩa; "assure" (cam đoan) cần tân ngữ chỉ người (assure sb that…); "secure" (giành được, bảo vệ) không đi với mệnh đề "that".' },
        { n: 112, q: 'The main conference room, ------- was renovated last year, can now hold 120 people.', options: ['who', 'where', 'which', 'what'], a: 2, cue: 'The main conference room, -------',
          explain: 'Đáp án đúng là “which” vì cần đại từ quan hệ cho danh từ chỉ vật “the main conference room” và đứng sau dấu phẩy. “who” dùng cho người, “where” là trạng từ, “what” không phù hợp làm đại từ quan hệ sau danh từ.' },
        { n: 113, q: 'Neither the manager ------- her assistant was available to answer the reporter\'s questions.', options: ['or', 'but', 'and', 'nor'], a: 3, cue: 'Neither the manager',
          explain: 'Cặp liên từ cố định "neither … nor …" (cả … lẫn … đều không) → "nor". "either" mới đi với "or"; "both" đi với "and"; "not only" đi với "but (also)".' },
        { n: 114, q: 'Customers who ------- their orders before noon will receive them the same day.', options: ['place', 'placing', 'to place', 'placement'], a: 0, cue: 'Customers who -------',
          explain: 'Mệnh đề quan hệ "who + động từ chia" và chủ ngữ "customers" số nhiều → "place" (đặt hàng). "placement" là danh từ; "placing" và "to place" không làm động từ chính của mệnh đề.' },
        { n: 115, q: 'The Quarry Hill History Museum is ------- closed for repairs but will reopen in September.', options: ['permanently', 'temporarily', 'previously', 'frequently'], a: 1, cue: 'but will reopen in September',
          explain: 'Bảo tàng sẽ mở cửa lại vào tháng 9 → chỉ đóng cửa "tạm thời" → "temporarily". "permanently" (vĩnh viễn) mâu thuẫn với "will reopen"; "previously" (trước đây) sai thì với "is closed"; "frequently" (thường xuyên) không hợp nghĩa.' },
        { n: 116, q: 'Applicants must have ------- three years of experience in a similar role.', options: ['at last', 'at least', 'at most', 'at once'], a: 1, cue: 'three years of experience',
          explain: '"at least" = ít nhất, tối thiểu → yêu cầu ít nhất ba năm kinh nghiệm. "at last" (cuối cùng thì), "at once" (ngay lập tức) không đi với số lượng; "at most" (tối đa) vô lý vì nhà tuyển dụng không giới hạn kinh nghiệm tối đa.' },
        { n: 117, q: 'The deadline for the grant application has been ------- to May 30.', options: ['extended', 'expanded', 'expired', 'exceeded'], a: 0, cue: 'has been ------- to May 30',
          explain: '"extend a deadline (to + ngày)" = gia hạn thời hạn → hạn nộp đã được gia hạn đến ngày 30/5. "expanded" (mở rộng quy mô), "exceeded" (vượt quá) không đi với "deadline"; "expired" (hết hạn) là nội động từ, không dùng ở dạng bị động.' },
        { n: 118, q: 'Ms. Romero asked her assistant to ------- copies of the report for all board members.', options: ['take', 'do', 'make', 'have'], a: 2, cue: '------- copies of the report',
          explain: 'Cụm kết hợp cố định "make copies" = sao chụp, photo tài liệu. "do", "take", "have" không đi với "copies" theo nghĩa này.' },
        { n: 119, q: 'Employees ------- in joining the company cycling club should contact Ms. Abebe.', options: ['interest', 'interests', 'interesting', 'interested'], a: 3, cue: 'in joining',
          explain: '"be interested in + V-ing" = quan tâm đến; ở đây là mệnh đề quan hệ rút gọn (Employees who are interested in…) → "interested". "interesting" mô tả sự vật gây hứng thú; "interest/interests" là danh từ hoặc động từ chia.' },
        { n: 120, q: 'If the weather ------- good, the company picnic will be held at Willowmere Park.', options: ['is', 'will be', 'were', 'would be'], a: 0, cue: 'the company picnic will be held',
          explain: 'Mệnh đề chính dùng "will be held" → câu điều kiện loại 1, mệnh đề "If" dùng hiện tại đơn → "is". Không dùng "will" trong mệnh đề "If"; "were/would be" thuộc câu điều kiện loại 2.' },
        { n: 121, q: 'The safety manual should be read ------- before operating the machine.', options: ['detailed', 'completeness', 'more detailed', 'thoroughly'], a: 3, cue: 'should be read -------',
          explain: 'Cần trạng từ bổ nghĩa cho động từ "be read" → "thoroughly" (một cách kỹ lưỡng). "detailed" và "more detailed" là tính từ; "completeness" là danh từ.' },
        { n: 122, q: '------- by a team of local architects, the new library features a rooftop garden.', options: ['Designing', 'Designed', 'Design', 'Designer'], a: 1, cue: 'by a team of local architects',
          explain: 'Cụm phân từ đầu câu bổ nghĩa cho chủ ngữ "the new library"; thư viện "được thiết kế" bởi các kiến trúc sư ("by" chỉ tác nhân) → phân từ bị động "Designed". "Designing" mang nghĩa chủ động (thư viện đi thiết kế) – vô lý; "Design" và "Designer" là danh từ/động từ nguyên mẫu.' },
        { n: 123, q: 'Ms. Kapadia is the most ------- candidate we have interviewed for the position.', options: ['qualification', 'qualify', 'qualified', 'qualifies'], a: 2, cue: 'the most ------- candidate',
          explain: 'Giữa "the most" và danh từ "candidate" cần tính từ → "qualified" (đủ năng lực, đạt tiêu chuẩn). "qualify/qualifies" là động từ; "qualification" là danh từ (bằng cấp, trình độ).' },
        { n: 124, q: 'The number of online orders has increased ------- since the company redesigned its Web site.', options: ['stable', 'consistency', 'stabilized', 'steadily'], a: 3, cue: 'has increased -------',
          explain: 'Cần trạng từ bổ nghĩa cho động từ "has increased" → "steadily" (đều đặn, ổn định). "stable" là tính từ; "consistency" là danh từ; "stabilized" là động từ quá khứ/phân từ.' },
        { n: 125, q: 'Ms. Takeda will be out of the office ------- Thursday, so please direct urgent matters to Mr. Ellis.', options: ['along', 'among', 'between', 'through'], a: 3, cue: 'will be out of the office',
          explain: '"through + ngày" (tiếng Anh Mỹ) = cho đến hết ngày đó → cô Takeda vắng mặt đến hết thứ Năm. "among" dùng cho nhóm từ ba đối tượng; "between" cần hai mốc (between … and …); "along" chỉ dọc theo.' },
        { n: 126, q: 'By the time the guests arrived, the catering staff ------- setting up the tables.', options: ['had finished', 'have finished', 'will finish', 'finish'], a: 0, cue: 'By the time the guests arrived',
          explain: '"By the time + quá khứ đơn (arrived)" → hành động hoàn tất trước đó dùng quá khứ hoàn thành "had finished". "have finished" là hiện tại hoàn thành; "finish" và "will finish" sai thì.' },
        { n: 127, q: 'Rarely ------- the company received so many applications for a single position.', options: ['did', 'has', 'was', 'is'], a: 1, cue: 'Rarely',
          explain: 'Trạng từ phủ định "Rarely" đứng đầu câu → đảo trợ động từ lên trước chủ ngữ; động từ chính ở dạng V3 "received" → trợ động từ "has" (Rarely has the company received…). "did" phải đi với động từ nguyên mẫu (receive); "was/is" + V3 tạo nghĩa bị động, sai vì có tân ngữ "so many applications".' },
        { n: 128, q: 'This year\'s survey results were ------- to those of last year, showing little change in customer satisfaction.', options: ['similarly', 'similarity', 'similar', 'similarities'], a: 2, cue: 'were ------- to those of last year',
          explain: 'Sau động từ "were" cần tính từ; cấu trúc "be similar to" = tương tự với → "similar". "similarly" là trạng từ; "similarity/similarities" là danh từ.' },
        { n: 129, q: 'The revised travel policy will take ------- on January 1.', options: ['affect', 'effective', 'effect', 'effectively'], a: 2, cue: 'will take -------',
          explain: 'Cụm cố định "take effect" = có hiệu lực → "effect" (danh từ). "affect" là động từ (ảnh hưởng) – dễ nhầm với "effect"; "effective" là tính từ (dùng trong "become effective"); "effectively" là trạng từ.' },
        { n: 130, q: 'Mr. Bower\'s flight was delayed by six hours; -------, he missed the opening session of the conference.', options: ['consequently', 'nevertheless', 'otherwise', 'meanwhile'], a: 0, cue: 'he missed the opening session',
          explain: 'Chuyến bay bị trễ → hệ quả là lỡ phiên khai mạc → trạng từ nối chỉ kết quả "consequently" (do đó). "nevertheless" (tuy nhiên) chỉ tương phản; "otherwise" (nếu không thì) chỉ điều kiện; "meanwhile" (trong khi đó) chỉ hai việc xảy ra đồng thời.' }
      ] } ] },

    /* ================= PART 6 ================= */
    { part: 6, title: 'Text Completion', instr: g.TQR[1],
      passages: [
        { title: 'E-mail', text:
`To: All tenants, Wexford Tower
From: Patricia Holmgren, Building Operations
Date: September 3
Subject: Elevator upgrade

Starting on September 15, the elevators in Wexford Tower will be upgraded -----(131)----- part of a building-wide modernization project. The work will be done on one elevator at a time, so two of the three elevators will remain in service -----(132)----- the project.

-----(133)-----. We therefore recommend that tenants allow extra time when arriving in the morning or going out for lunch.

The new elevators will be faster, quieter, and more energy-efficient. We appreciate your -----(134)----- while this important work is completed.`,
          groups: [ { type: 'mcq', instr: g.TQR[12], items: [
            { n: 131, q: '(131)', options: ['for', 'as', 'by', 'with'], a: 1, cue: 'part of a building-wide modernization project',
              explain: 'Cụm cố định "as part of" = như một phần của → việc nâng cấp thang máy là một phần của dự án hiện đại hóa toàn tòa nhà. "for part of", "by part of", "with part of" không tạo nghĩa đúng.' },
            { n: 132, q: '(132)', options: ['while', 'whereas', 'unless', 'throughout'], a: 3, cue: 'the project',
              explain: 'Theo sau là cụm danh từ "the project" và nghĩa là "trong suốt (thời gian dự án)" → giới từ "throughout". "while", "unless", "whereas" là liên từ, phải đi với mệnh đề (S + V).' },
            { n: 133, q: '(133)', options: ['The building will be renovated next year.', 'Tenants can now use the rooftop terrace.', 'The lobby café will extend its opening hours.', 'Waiting times may be longer during busy periods.'], a: 3, cue: 'We therefore recommend that tenants allow extra time',
              explain: 'Câu sau bắt đầu bằng "therefore" (vì vậy) khuyên cư dân dành thêm thời gian → câu cần điền phải nêu nguyên nhân: "Waiting times may be longer during busy periods" (thời gian chờ thang máy có thể lâu hơn vào giờ cao điểm), hợp với việc chỉ còn hai thang hoạt động. Việc cải tạo năm sau, sân thượng hay giờ mở cửa của quán cà phê ở sảnh không dẫn đến lời khuyên này.' },
            { n: 134, q: '(134)', options: ['patient', 'patiently', 'patience', 'patients'], a: 2, cue: 'We appreciate your',
              explain: 'Sau tính từ sở hữu "your" cần danh từ → "patience" (sự kiên nhẫn); "appreciate your patience" là cách cảm ơn lịch sự rất hay gặp. "patient" là tính từ; "patiently" là trạng từ; "patients" là danh từ nhưng nghĩa là "bệnh nhân".' }
          ] } ] },
        { title: 'Job advertisement', text:
`Cedar Hollow Animal Clinic is seeking a friendly and organized receptionist to join our busy team. The successful candidate will greet clients, schedule appointments, and process -----(135)-----.

Previous experience in a medical or veterinary office is preferred but not -----(136)-----. Full training will be provided.

This is a full-time position with some Saturday shifts. -----(137)-----.

To apply, send your résumé to hiring@cedarhollowvet.com. Applications will be reviewed -----(138)----- they are received.`,
          groups: [ { type: 'mcq', instr: 'Questions 135-138 refer to the following job advertisement.', items: [
            { n: 135, q: '(135)', options: ['payments', 'pay', 'payable', 'paid'], a: 0, cue: 'schedule appointments, and process',
              explain: 'Sau động từ "process" (xử lý) cần danh từ làm tân ngữ, song song với "clients", "appointments" → "payments" (các khoản thanh toán). "payable" và "paid" là tính từ/phân từ; "pay" (tiền lương) không hợp nghĩa với việc của lễ tân.' },
            { n: 136, q: '(136)', options: ['requiring', 'required', 'requires', 'requirement'], a: 1, cue: 'is preferred but not',
              explain: 'Cấu trúc song song "is preferred but not required" (được ưu tiên nhưng không bắt buộc) – cả hai đều là phân từ bị động sau "is". "requiring" mang nghĩa chủ động; "requires" là động từ chia; "requirement" là danh từ, cần mạo từ "a".' },
            { n: 137, q: '(137)', options: ['The clinic offers a 24‑hour emergency line for pet owners.', 'All appointments must be scheduled at least two weeks in advance.', 'The receptionist will also be responsible for managing social media accounts.', 'Employees receive a generous discount on pet care services.'], a: 3, cue: 'This is a full-time position with some Saturday shifts.',
              explain: 'Câu cần điền thông tin về quyền lợi của nhân viên, vì vậy đáp án "Employees receive a generous discount on pet care services" là đúng. Các câu còn lại nói về dịch vụ khẩn cấp, quy định đặt hẹn, hoặc công việc quản lý mạng xã hội, không liên quan đến lợi ích cho nhân viên.' },
            { n: 138, q: '(138)', options: ['as soon as', 'so as', 'as long', 'in order that'], a: 0, cue: 'Applications will be reviewed',
              explain: '"as soon as" (ngay khi) + mệnh đề → hồ sơ sẽ được xem xét ngay khi nhận được. "in order that" (để mà) không hợp nghĩa; "so as" phải đi với "to V"; "as long" thiếu "as" (as long as = miễn là).' }
          ] } ] },
        { title: 'Article', text:
`ELMSFORD (March 12) – The Palisade Theater, which has been closed since 2022, will reopen to the public on May 3 after a two-year restoration. The project, -----(139)----- cost $4.2 million, was funded by the city and private donors.

Workers repaired the theater's original 1920s ceiling and replaced all 650 seats. They also installed a modern sound system -----(140)----- preserving the building's historic appearance.

-----(141)-----. The first performance will be a concert by the Elmsford Symphony Orchestra. Tickets for the opening night are expected to sell out -----(142)-----.`,
          groups: [ { type: 'mcq', instr: g.TQR[6], items: [
            { n: 139, q: '(139)', options: ['who', 'which', 'where', 'what'], a: 1, cue: 'The project, ------- cost $4.2 million',
              explain: 'Đại từ quan hệ thay cho danh từ chỉ vật "The project" và làm chủ ngữ cho "cost" trong mệnh đề có dấu phẩy → "which". "who" dùng cho người; "where" chỉ nơi chốn; "what" không đứng sau danh từ làm đại từ quan hệ.' },
            { n: 140, q: '(140)', options: ['despite', 'because', 'while', 'during'], a: 2, cue: 'preserving the building\'s historic appearance',
              explain: '"while + V-ing" = đồng thời với việc, trong khi vẫn → lắp hệ thống âm thanh hiện đại trong khi vẫn giữ nguyên vẻ cổ kính của tòa nhà. "during" đi với danh từ chỉ khoảng thời gian; "because" cần mệnh đề; "despite preserving" (mặc dù giữ gìn) sai logic.' },
            { n: 141, q: '(141)', options: ['The theater\'s renovation cost $4.2 million.', 'Many theaters have closed in recent years.', 'The theater will host more than 100 events in its first year.', 'Donors can receive a complimentary program booklet online.'], a: 2, cue: 'The first performance will be a concert',
              explain: 'Câu cần điền mô tả kế hoạch hoạt động của nhà hát trong năm đầu, vì vậy câu đúng là “The theater will host more than 100 events in its first year”. Các đáp án khác nói về chi phí cải tạo (đã nêu ở đoạn 1), việc nhiều nhà hát đóng cửa hoặc tập chương trình cho nhà tài trợ, không liên quan tới kế hoạch sự kiện.' },
            { n: 142, q: '(142)', options: ['quickly', 'slowly', 'hastily', 'promptly'], a: 0, cue: 'are expected to sell out',
              explain: 'Câu cần một trạng từ để mô tả cách bán hết, vì vậy dùng "quickly". Các lựa chọn còn lại là trạng từ không phù hợp: "slowly" diễn tả chậm, "hastily" mang nghĩa làm vội vã, "promptly" không thường dùng với "sell out".' }
          ] } ] },
        { title: 'E-mail', text:
`Dear Mr. Quintero,

Thank you for choosing Brightmoor Home Services. This e-mail -----(143)----- your appointment for the repair of your dishwasher on Wednesday, June 11, between 1:00 and 3:00 P.M.

Our technician, Mr. Lucas Haverkamp, will call you about 30 minutes before he arrives. -----(144)-----. If no one is home, he will be unable to perform the repair.

Please clear the area around the dishwasher before the visit. This will allow the technician to work more -----(145)-----.

If you need to reschedule, please call us at 555-0147 at least 24 hours in advance. -----(146)-----, a cancellation fee of $40 may be charged.

Sincerely,
Brightmoor Home Services Customer Care`,
          groups: [ { type: 'mcq', instr: 'Questions 143-146 refer to the following e-mail.', items: [
            { n: 143, q: '(143)', options: ['confirming', 'confirms', 'confirmation', 'to confirm'], a: 1, cue: 'This e-mail ------- your appointment',
              explain: 'Câu thiếu động từ chính; chủ ngữ "This e-mail" số ít, diễn tả sự việc ở hiện tại → "confirms" (xác nhận). "confirming" và "to confirm" không làm động từ chính; "confirmation" là danh từ.' },
            { n: 144, q: '(144)', options: ['Please make sure that an adult is present during the visit.', 'The technician will arrive between 1:00 and 3:00 P.M.', 'Our office hours are from 8:00 A.M. to 6:00 P.M., Monday through Friday.', 'Please note that the warranty expires after one year.'], a: 0, cue: 'If no one is home, he will be unable to perform the repair.',
              explain: 'Sau câu "If no one is home, he will be unable to perform the repair" cần một lời nhắc bảo đảm có người ở nhà, vì vậy "Please make sure that an adult is present during the visit" là đáp án đúng. Các đáp án còn lại chỉ cung cấp thông tin về thời gian đến, giờ làm việc hoặc thời hạn bảo hành, không giải thích nguyên nhân việc sửa chữa không thể thực hiện.' },
            { n: 145, q: '(145)', options: ['efficient', 'efficiently', 'efficiency', 'more efficient'], a: 1, cue: 'to work more',
              explain: 'Sau "work more" cần trạng từ bổ nghĩa cho động từ "work" → "work more efficiently" (làm việc hiệu quả hơn). "efficient" là tính từ; "more efficient" lặp "more"; "efficiency" là danh từ.' },
            { n: 146, q: '(146)', options: ['Therefore', 'Otherwise', 'Similarly', 'Instead'], a: 1, cue: 'a cancellation fee of $40 may be charged',
              explain: '"Otherwise" = nếu không (báo trước 24 giờ) thì → có thể bị thu phí hủy $40. "Therefore" (vì vậy) làm câu vô lý – báo trước mà vẫn bị phạt; "Similarly" (tương tự) và "Instead" (thay vào đó) không hợp logic.' }
          ] } ] }
      ] },

    /* ================= PART 7 ================= */
    { part: 7, title: 'Reading Comprehension', instr: g.TQR[0],
      passages: [
        { title: 'Notice', text:
`Ashcombe Fitness Center
Notice to Members

The indoor pool will be closed from July 7 to July 20 while new tiles are installed and the filtration system is serviced.

During this period, members may use the pool at our Kendrick Street branch at no additional charge. Simply show your membership card at the front desk.

All other facilities, including the weight room and group exercise studios, will remain open as usual. Swimming lessons scheduled during the closure will be rescheduled, and instructors will contact participants directly.`,
          groups: [ { type: 'mcq', instr: g.TQR[14], items: [
            { n: 147, q: 'Why will the pool be closed?', options: ['A swimming competition will be held.', 'Maintenance work will be done.', 'The center is changing owners.', 'Lifeguards are being trained.'], a: 1, cue: 'while new tiles are installed and the filtration system is serviced',
              explain: 'Bể bơi đóng cửa "while new tiles are installed and the filtration system is serviced" (để lát gạch mới và bảo dưỡng hệ thống lọc) → có công việc bảo trì. Không có thông tin về cuộc thi bơi, đổi chủ hay đào tạo nhân viên cứu hộ.' },
            { n: 148, q: 'What are members offered during the closure?', options: ['A complimentary towel service', 'Free sauna access', 'Access to a pool at another location', 'Additional personal training sessions'], a: 2, cue: 'members may use the pool at our Kendrick Street branch at no additional charge',
              explain: 'Hội viên có thể "use the pool at our Kendrick Street branch at no additional charge" (dùng bể bơi ở chi nhánh phố Kendrick mà không mất thêm phí) → được dùng bể bơi ở cơ sở khác. Các lớp bơi chỉ được dời lịch, không phải miễn phí; phòng tập nhóm vẫn hoạt động bình thường, không có lớp thêm.' }
          ] } ] },
        { title: 'Text-message chain', text:
`Beatriz Salgado [7:42 A.M.]: Tomasz, my flight to Chicago has been canceled because of the storm. I won't make it to the Halberd Logistics meeting at ten.
Tomasz Wren [7:44 A.M.]: Oh no. Should I ask them to reschedule?
Beatriz Salgado [7:45 A.M.]: They're finalizing their budget this week, so I'd rather not. Could you lead the presentation instead?
Tomasz Wren [7:47 A.M.]: Leave it to me. Are the slides in the shared folder?
Beatriz Salgado [7:48 A.M.]: Yes, the latest version is dated yesterday. I'll join by phone if I can find a quiet spot here at the airport.`,
          groups: [ { type: 'mcq', instr: g.TQR[5], items: [
            { n: 149, q: 'Why does Ms. Salgado contact Mr. Wren?', options: ['She misplaced the presentation slides.', 'She needs a copy of the contract.', 'She wants to change her travel itinerary.', 'She cannot attend a meeting in person.'], a: 3, cue: "I won't make it to the Halberd Logistics meeting at ten.",
              explain: 'Chuyến bay bị hủy vì bão nên "I won\'t make it to the Halberd Logistics meeting at ten" (tôi không kịp dự cuộc họp lúc 10 giờ) → cô không thể trực tiếp dự họp. Ngân sách là của khách hàng Halberd; bản trình chiếu vẫn nằm trong thư mục chung chứ không bị mất.' },
            { n: 150, q: 'At 7:47 A.M., what does Mr. Wren mean when he writes, "Leave it to me"?', options: ['He will give the presentation.', 'He will contact Halberd Logistics.', 'He will update the slides.', 'He will pick Ms. Salgado up at the airport.'], a: 0, cue: 'Could you lead the presentation instead?',
              explain: 'Ngay trước đó cô hỏi "Could you lead the presentation instead?" → "Leave it to me" (cứ để tôi lo) nghĩa là anh nhận trình bày thay. Cô đã nói không muốn đề nghị khách hàng dời lịch, nên anh không cần liên hệ họ; bản trình chiếu mới nhất đã sẵn có.' }
          ] } ] },
        { title: 'Web page', text:
`Orchard Lane Cooking Studio – Corporate Classes

Looking for a fun way to bring your team together? Orchard Lane Cooking Studio offers hands-on cooking classes for groups of 8 to 24 people. Led by professional chefs, participants work in small teams to prepare a three-course meal, which they then enjoy together in our dining room.

Classes last about three hours and can be scheduled on weekday afternoons or evenings. Menus can be adjusted for vegetarian, vegan, and gluten-free diets if we are informed at least one week in advance.

Prices start at $85 per person and include all ingredients, aprons, and printed recipe cards to take home. Book before September 30 and receive a free bottle of our house-made olive oil for each participant.`,
          groups: [ { type: 'mcq', instr: g.TQR[17], items: [
            { n: 151, q: 'For whom is the Web page most likely intended?', options: ['Restaurants looking for suppliers', 'Professional chefs seeking employment', 'Companies planning team activities', 'Students enrolling in a culinary school'], a: 2, cue: 'Looking for a fun way to bring your team together?',
              explain: 'Tiêu đề "Corporate Classes" (lớp học dành cho doanh nghiệp) và câu mở đầu "Looking for a fun way to bring your team together?" → hướng tới các công ty muốn tổ chức hoạt động gắn kết đội nhóm. Đầu bếp chuyên nghiệp là người dạy lớp, không phải đối tượng tìm việc.' },
            { n: 152, q: 'What is stated about the classes?', options: ['They are held on weekends.', 'They are limited to eight people.', 'Participants must bring their own aprons.', 'Participants eat the food they prepare.'], a: 3, cue: 'prepare a three-course meal, which they then enjoy together in our dining room',
              explain: 'Học viên nấu bữa ăn ba món "which they then enjoy together in our dining room" (rồi cùng thưởng thức trong phòng ăn) → họ ăn món mình nấu. Lớp học vào chiều hoặc tối các ngày trong tuần; nhóm từ 8 đến 24 người; tạp dề đã bao gồm trong giá.' },
            { n: 153, q: 'According to the Web page, what should customers do if they have special dietary needs?', options: ['Pay an additional fee', 'Bring their own ingredients', 'Choose an evening class', 'Notify the studio in advance'], a: 3, cue: 'if we are informed at least one week in advance',
              explain: 'Thực đơn có thể điều chỉnh cho người ăn chay, thuần chay, không gluten "if we are informed at least one week in advance" (nếu được báo trước ít nhất một tuần) → báo trước cho studio. Không có phụ phí hay yêu cầu tự mang nguyên liệu – nguyên liệu đã bao gồm trong giá.' }
          ] } ] },
        { title: 'Letter', text:
`Dear Mr. Oyelaran,

Thank you for being a loyal customer of Sedgewick Paper Supply for more than ten years. I am writing to let you know about some changes to our ordering process. —[1]—

Beginning on November 1, all orders will be placed through our new online portal instead of by fax or telephone. The portal allows customers to track deliveries, view past invoices, and save lists of frequently ordered items. —[2]—

To help customers get started, our account representatives will hold free 30-minute online training sessions throughout October. —[3]— You can register for a session at www.sedgewickpaper.com/training.

We will also be moving our warehouse from Hollins to a larger facility in Eastbridge this winter. As a result, delivery times for most customers will decrease from three days to two. —[4]—

If you have any questions, please contact me directly at 555-0129.

Sincerely,
Yvonne Castellanos
Customer Accounts Manager`,
          groups: [ { type: 'mcq', instr: g.TQR[15], items: [
            { n: 154, q: 'Why did Ms. Castellanos write the letter?', options: ['To inform a customer about changes to a service', 'To notify a buyer about a delayed delivery', 'To request prompt payment of an overdue bill', 'To announce the upcoming opening of a store'], a: 0, cue: 'I am writing to let you know about some changes to our ordering process.',
              explain: 'Thư dùng cấu trúc "I am writing to let you know about some changes..." để thông báo việc chuyển sang hệ thống đặt hàng trực tuyến, tức là thay đổi quy trình dịch vụ. Các lựa chọn khác như giao hàng trễ, yêu cầu thanh toán hay khai trương cửa hàng đều không xuất hiện trong bài.' },
            { n: 155, q: 'What is NOT mentioned as a feature of the online portal?', options: ['Tracking deliveries', 'Viewing past invoices', 'Chatting with a representative', 'Saving lists of items'], a: 2, cue: 'The portal allows customers to track deliveries, view past invoices, and save lists of frequently ordered items.',
              explain: 'Cổng trực tuyến cho phép theo dõi giao hàng, xem hóa đơn cũ và lưu danh sách mặt hàng hay đặt. Trò chuyện với nhân viên không được nhắc đến; nhân viên phụ trách khách hàng chỉ tổ chức các buổi hướng dẫn trực tuyến → đáp án.' },
            { n: 156, q: 'What is indicated about Sedgewick Paper Supply\'s deliveries?', options: ['They will be made only on weekdays.', 'They will become faster for most customers.', 'They will require a signature.', 'They will cost more starting in November.'], a: 1, cue: 'delivery times for most customers will decrease from three days to two',
              explain: 'Nhờ chuyển kho đến cơ sở lớn hơn, "delivery times for most customers will decrease from three days to two" (thời gian giao hàng giảm từ ba ngày xuống hai ngày) → giao hàng nhanh hơn. Không có thông tin về ngày giao, chữ ký hay phí giao hàng tăng.' },
            { n: 157, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Each session will include a demonstration of the portal\'s main features."', options: ['[1]', '[2]', '[4]', '[3]'], a: 3, cue: 'our account representatives will hold free 30-minute online training sessions throughout October',
              explain: '"Each session" (mỗi buổi) phải chỉ các buổi đã được nhắc ngay trước → "free 30-minute online training sessions". Đặt ở [3] tạo mạch: có các buổi hướng dẫn – mỗi buổi trình diễn tính năng chính – đăng ký tại trang web. Ở các vị trí khác chưa có "session" nào được nhắc đến.' }
          ] } ] },
        { title: 'Article', text:
`WRENFIELD (June 5) – Tessaro Bikes, a maker of electric bicycles, will open a training academy for bicycle mechanics at its Wrenfield factory in September. The academy will offer a twelve-week course covering the repair of both traditional and electric bicycles.

"Sales of electric bicycles have doubled in three years, but there are not enough trained mechanics to service them," said Mireille Dufresne, Tessaro's director of operations. "Many of our customers wait weeks for simple repairs."

The course is free for participants, who will also receive a weekly allowance. Graduates who meet the course requirements will be offered jobs at Tessaro's service centers or at partner bike shops in the region.

Applications open on July 1. The first class will be limited to 20 students.`,
          groups: [ { type: 'mcq', instr: g.TQR[8], items: [
            { n: 158, q: 'What is the purpose of the article?', options: ['To review a new electric bicycle', 'To report on a factory closure', 'To announce a new training program', 'To compare local bike shops'], a: 2, cue: 'will open a training academy for bicycle mechanics',
              explain: 'Câu chủ đề: Tessaro Bikes sẽ mở "a training academy for bicycle mechanics" (học viện đào tạo thợ sửa xe đạp) với khóa học 12 tuần → thông báo chương trình đào tạo mới. Nhà máy Wrenfield là nơi đặt học viện, không phải đóng cửa; bài báo không đánh giá sản phẩm hay so sánh cửa hàng.' },
            { n: 159, q: 'According to Ms. Dufresne, what problem does the industry face?', options: ['A shortage of qualified mechanics', 'Rising prices of bicycle parts', 'Falling sales of electric bicycles', 'A lack of factory space'], a: 0, cue: 'there are not enough trained mechanics to service them',
              explain: '"there are not enough trained mechanics to service them" (không đủ thợ được đào tạo để bảo dưỡng xe) → thiếu thợ có tay nghề. Doanh số xe đạp điện tăng gấp đôi chứ không giảm; giá phụ tùng và mặt bằng nhà máy không được nhắc đến.' },
            { n: 160, q: 'What is indicated about the course?', options: ['It lasts six months.', 'Participants do not pay to attend.', 'It begins on July 1.', 'It is open only to Tessaro employees.'], a: 1, cue: 'The course is free for participants',
              explain: '"The course is free for participants, who will also receive a weekly allowance" → học viên không phải trả học phí (còn được trợ cấp hằng tuần). Khóa học kéo dài 12 tuần (khoảng 3 tháng); ngày 1/7 là ngày mở nhận hồ sơ, không phải ngày khai giảng (tháng 9).' }
          ] } ] },
        { title: 'Online chat discussion', text:
`Anjali Rao [10:02 A.M.]: Alderidge Hotels just placed an order for 300 white bath towels. They need them at their Lakeshore property by Monday.
Marek Dvorak [10:04 A.M.]: That's a big one. According to the system, we only have 180 in the warehouse.
Anjali Rao [10:05 A.M.]: Suzette, can our supplier get us the rest by then?
Suzette Lambert [10:09 A.M.]: I just checked. The earliest they can deliver is Wednesday.
Anjali Rao [10:10 A.M.]: Hmm. Alderidge is opening a new wing on Monday, so the date is firm.
Marek Dvorak [10:12 A.M.]: What if we send the 180 now and the remaining 120 on Wednesday? That way they'd have enough for the new rooms on opening day.
Anjali Rao [10:13 A.M.]: Worth a try. I'll call their purchasing manager and suggest it.
Suzette Lambert [10:15 A.M.]: And I'll place the order with our supplier so it's ready to go if they agree.`,
          groups: [ { type: 'mcq', instr: g.TQR[4], items: [
            { n: 161, q: g.TQR[18], options: ['Fulfilling a large order', 'Opening a new hotel wing', 'Choosing a new supplier', 'Reducing warehouse costs'], a: 0, cue: 'Alderidge Hotels just placed an order for 300 white bath towels.',
              explain: 'Cả nhóm bàn cách giao đơn hàng 300 khăn tắm cho Alderidge Hotels khi kho chỉ còn 180 chiếc → hoàn tất một đơn hàng lớn. Khu phòng mới là của khách sạn (khách hàng), không phải việc của nhóm; họ vẫn dùng nhà cung cấp hiện tại.' },
            { n: 162, q: 'What does Mr. Dvorak say about the towels?', options: ['They were damaged in shipping.', 'They are the wrong color.', 'Not enough are in stock.', 'They cost more than expected.'], a: 2, cue: 'we only have 180 in the warehouse',
              explain: '"According to the system, we only have 180 in the warehouse" (theo hệ thống, kho chỉ còn 180 chiếc) – thiếu so với 300 chiếc được đặt → không đủ hàng tồn kho. Màu sắc, hư hỏng hay giá cả không được nhắc đến.' },
            { n: 163, q: 'At 10:13 A.M., what does Ms. Rao most likely mean when she writes, "Worth a try"?', options: ['She wants to call the supplier today.', 'She doubts the client will approve the order.', 'She thinks the client might accept a proposal.', 'She plans to visit the client in person.'], a: 2, cue: "What if we send the 180 now and the remaining 120 on Wednesday?",
              explain: 'Marek đề xuất giao 180 chiếc trước, 120 chiếc còn lại vào thứ Tư; Anjali đáp "Worth a try" (đáng để thử) rồi gọi cho quản lý mua hàng của khách sạn để đề xuất → cô nghĩ khách hàng có thể chấp nhận đề xuất này. Người làm việc với nhà cung cấp là Suzette; Anjali không nghi ngờ mà còn hy vọng khách đồng ý; cô gọi điện chứ không đến gặp trực tiếp.' },
            { n: 164, q: 'What does Ms. Lambert say she will do?', options: ['Call the purchasing manager', 'Deliver the towels on Monday', 'Check the warehouse system', 'Order more towels'], a: 3, cue: "I'll place the order with our supplier so it's ready to go if they agree.",
              explain: '"I\'ll place the order with our supplier" → đặt thêm khăn từ nhà cung cấp (120 chiếc còn thiếu). Người gọi cho quản lý mua hàng là Anjali; người xem hệ thống kho là Marek.' }
          ] } ] },
        { title: 'Receipt', text:
`Quayside Car Hire
Harbour Terminal Branch, 14 Pier Road, Port Ellery
Receipt No. QC-58214

Customer: Ms. Henrietta Valdivia
Vehicle: Compact sedan, automatic
Pickup: Monday, March 9, 8:30 A.M. – Harbour Terminal Branch
Return: Thursday, March 12, 6:15 P.M. – Airport Branch

Item | Quantity | Amount
Daily rate ($46.00 per day) | 3 days | $138.00
Child safety seat ($7.00 per day) | 3 days | $21.00
One-way return fee | 1 | $25.00
Fuel refill charge | 1 | $18.50
Total charged to card ending in 4471 | | $202.50

Please note: Vehicles must be returned with a full tank to avoid refueling charges. Members of our Road Rewards program earn one point for every dollar spent. Thank you for choosing Quayside Car Hire!`,
          groups: [ { type: 'mcq', instr: 'Questions 165-166 refer to the following receipt.', items: [
            { n: 165, q: "What is indicated about Ms. Valdivia's rental?", options: ['She chose a luxury SUV for the trip.', 'She booked the car for a ten‑day vacation.', 'She settled the bill with a personal check.', 'She returned the car to a different location.'], a: 3, cue: 'One-way return fee',
              explain: 'Biên lai có mục "One-way return fee" và ghi rõ trả xe ở Airport Branch, nên đáp án đúng là cô trả xe ở địa điểm khác. Các đáp án sai đề cập kỳ nghỉ mười ngày, xe SUV hạng sang hoặc thanh toán bằng séc cá nhân, nhưng biên lai cho thấy thời gian thuê 3 ngày, xe là compact sedan và thanh toán bằng thẻ.' },
            { n: 166, q: 'Why was Ms. Valdivia most likely charged $18.50?', options: ['She did not return the car with a full tank.', 'She requested an additional driver on the contract.', 'She returned the rental car after the deadline.', 'She damaged an item of equipment in the vehicle.'], a: 0, cue: 'Vehicles must be returned with a full tank to avoid refueling charges.',
              explain: 'Hóa đơn ghi khoản $18.50 là "Fuel refill charge" kèm lưu ý "Vehicles must be returned with a full tank to avoid refueling charges", cho thấy cô bị phạt vì không trả xe đầy bình nhiên liệu. Phương án về trả xe trễ, tài xế phụ hay làm hỏng thiết bị không có trong hóa đơn.' }
          ] } ] },
        { title: 'Memo', text:
`MEMO

To: All laboratory and office staff
From: Gunnar Eklund, Facilities Manager
Date: August 18
Subject: New access badges

Starting Monday, August 31, the current magnetic-strip cards will no longer open doors at our Larchmont campus. They will be replaced by new contactless badges, which can also be used to pay at the staff café and to release documents from shared printers.

To receive your badge, please visit the security desk in the main lobby between August 24 and August 28. Bring a form of photo identification; your photograph will be taken on the spot. Staff who work night shifts may collect their badges from the evening security officer after 6:00 P.M.

Old cards should be placed in the collection box at the security desk when you pick up your new badge. Please note that lost badges cost $15 to replace.`,
          groups: [ { type: 'mcq', instr: 'Questions 167-168 refer to the following memo.', items: [
            { n: 167, q: 'What is NOT mentioned as a use of the new badges?', options: ['Paying at the staff café', 'Parking in the staff garage', 'Printing documents', 'Opening doors'], a: 1, cue: 'They will be replaced by new contactless badges, which can also be used to pay at the staff café and to release documents from shared printers.',
              explain: 'Thẻ mới dùng để mở cửa, "pay at the staff café" (thanh toán ở quán cà phê nhân viên) và "release documents from shared printers" (in tài liệu từ máy in chung). Việc đỗ xe ở nhà xe nhân viên hoàn toàn không được nhắc đến → đáp án.' },
            { n: 168, q: 'What are employees asked to do when they collect their badges?', options: ['Pay a $15 fee', 'Return their old cards', 'Submit a recent photograph', 'Sign a security agreement'], a: 1, cue: 'Old cards should be placed in the collection box at the security desk when you pick up your new badge.',
              explain: '"Old cards should be placed in the collection box … when you pick up your new badge" (bỏ thẻ cũ vào hộp thu khi nhận thẻ mới) → trả lại thẻ cũ. Phí $15 chỉ áp dụng khi làm mất thẻ; ảnh được chụp tại chỗ nên không cần nộp ảnh; không có thỏa thuận an ninh nào phải ký.' }
          ] } ] },
        { title: 'Online chat discussion', text:
`Klara Nyberg [10:02 A.M.]: Quick update: the Brenton Valley school board moved its deadline. They now want our design proposal by Friday instead of next Wednesday.
Hyun-woo Park [10:04 A.M.]: That's tight. The 3-D renderings of the gymnasium still aren't finished.
Klara Nyberg [10:05 A.M.]: How much time do you need for them?
Hyun-woo Park [10:07 A.M.]: Two full days, if nobody pulls me onto other projects.
Oluwaseun Adebayo [10:09 A.M.]: I can take over your site visit in Dunmore tomorrow so you can focus on the renderings.
Hyun-woo Park [10:10 A.M.]: That would help a lot. Thanks, Seun.
Klara Nyberg [10:12 A.M.]: Sofia, is the cost estimate ready to go?
Sofia Esteban [10:15 A.M.]: Almost. I'm just waiting on updated prices from the steel supplier.
Klara Nyberg [10:16 A.M.]: Can you call them this morning? We can't submit without those numbers.
Sofia Esteban [10:17 A.M.]: I'm on it.
Klara Nyberg [10:18 A.M.]: Great. Let's meet on Thursday at 2:00 to review everything before we send it.`,
          groups: [ { type: 'mcq', instr: g.TQR[9], items: [
            { n: 169, q: 'What is the purpose of the discussion?', options: ['To respond to a change in a deadline', 'To schedule a meeting with the client', 'To discuss the budget for the renovation', 'To evaluate alternative steel suppliers'], a: 0, cue: 'They now want our design proposal by Friday instead of next Wednesday.',
              explain: 'Bà Nyberg mở đầu bằng việc thông báo thay đổi thời hạn, vì vậy mục đích là phản hồi sự thay đổi này. Các lựa chọn khác như “To schedule a meeting with the client”, “To discuss the budget for the renovation”, “To evaluate alternative steel suppliers” không liên quan tới việc thay đổi deadline.' },
            { n: 170, q: 'What will Mr. Adebayo most likely do tomorrow?', options: ['Finish some renderings', 'Prepare a cost estimate', 'Visit a site in Dunmore', 'Meet with the school board'], a: 2, cue: 'I can take over your site visit in Dunmore tomorrow',
              explain: 'Ông Adebayo nói "I can take over your site visit in Dunmore tomorrow" (tôi có thể đi khảo sát công trường ở Dunmore thay anh vào ngày mai) → ngày mai ông đi khảo sát ở Dunmore. Việc hoàn thành bản vẽ 3-D là của ông Park; dự toán chi phí là của bà Esteban.' },
            { n: 171, q: 'At 10:17 A.M., what does Ms. Esteban most likely mean when she writes, "I\'m on it"?', options: ['She is reviewing the renderings.', 'She has already submitted the proposal.', 'She will attend the Thursday meeting.', 'She will contact a supplier right away.'], a: 3, cue: 'Can you call them this morning?',
              explain: 'Ngay trước đó bà Nyberg hỏi "Can you call them this morning?" (chị gọi cho họ – nhà cung cấp thép – sáng nay được không?) → "I\'m on it" (tôi làm ngay đây) nghĩa là cô sẽ liên hệ nhà cung cấp ngay. Bản đề xuất chưa được nộp; cuộc họp thứ Năm và bản vẽ không liên quan đến câu này.' }
          ] } ] },
        { title: 'Article', text:
`PORT SELWYN (February 11) – Tidemark Foods, a small producer of seaweed snacks, has signed an agreement to supply its products to more than 400 Halvorsen supermarkets across northern Europe. —[1]— The deal, which takes effect in May, is the largest in the company's eight-year history.

Tidemark was founded by marine biologist Ingrid Solberg, who began selling roasted seaweed chips at a weekend farmers market. "At first, people were curious but cautious," Ms. Solberg recalled. "Once they tried the chips, though, they kept coming back." —[2]—

To meet the expected demand, Tidemark will add a second production line at its plant on Quarry Road and hire about 30 additional workers by April. —[3]— The company also plans to introduce two new flavors, sea salt and lime and smoked paprika, exclusively for Halvorsen stores.

Industry analysts say the agreement reflects growing consumer interest in plant-based snacks. "Shoppers are looking for alternatives to potato chips that are lower in fat," said Desmond Achterberg of the Northern Grocery Council. —[4]— Tidemark's chips currently sell for about $3.50 per bag.`,
          groups: [ { type: 'mcq', instr: g.TQR[7], items: [
            { n: 172, q: g.TQR[3], options: ['The launch of a regional grocery store', 'The resignation of a senior manager', 'A report on nutrition and wellness', 'A business deal involving a local company'], a: 3, cue: 'has signed an agreement to supply its products to more than 400 Halvorsen supermarkets',
              explain: 'Bài báo nói Tidemark Foods "has signed an agreement to supply its products to more than 400 Halvorsen supermarkets" (đã ký thỏa thuận cung cấp sản phẩm cho hơn 400 siêu thị Halvorsen) → một thương vụ của công ty địa phương. Không có siêu thị mới mở, nghiên cứu về ăn uống hay việc nhà sáng lập nghỉ hưu.' },
            { n: 173, q: 'What is indicated about Ms. Solberg?', options: ['She once sold her products at a market.', 'She plans to start a second company.', 'She is a member of the Northern Grocery Council.', 'She previously worked for Halvorsen.'], a: 0, cue: 'who began selling roasted seaweed chips at a weekend farmers market',
              explain: 'Bà Solberg "began selling roasted seaweed chips at a weekend farmers market" (bắt đầu bán snack rong biển ở một chợ nông sản cuối tuần) → từng bán sản phẩm ở chợ. Người thuộc Northern Grocery Council là ông Achterberg; không có thông tin bà từng làm cho Halvorsen hay định lập công ty thứ hai.' },
            { n: 174, q: 'The word "meet" in paragraph 3, line 1, is closest in meaning to', options: ['greet', 'satisfy', 'gather', 'encounter'], a: 1, cue: 'To meet the expected demand',
              explain: '"To meet the expected demand" = để đáp ứng nhu cầu dự kiến → "meet" ở đây nghĩa là đáp ứng, thỏa mãn = "satisfy". Các nghĩa "chào đón" (greet), "tụ họp" (gather), "bắt gặp, gặp phải" (encounter) không hợp với "demand" trong ngữ cảnh đáp ứng nhu cầu.' },
            { n: 175, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "This loyalty helped the company expand into more than 60 local shops and cafés within two years."', options: ['[2]', '[1]', '[3]', '[4]'], a: 0, cue: 'Once they tried the chips, though, they kept coming back.',
              explain: '"This loyalty" (sự trung thành này) phải chỉ lại ý khách hàng quay lại mua nhiều lần → câu đứng sau "Once they tried the chips, though, they kept coming back" (khi đã thử thì họ cứ quay lại mua). Vị trí [2] cũng hợp mạch kể về giai đoạn đầu của công ty; ở các vị trí khác không có chi tiết nào về sự trung thành của khách hàng.' }
          ] } ] },
        { title: 'Schedule and E-mail', text:
`Greystone Business Library
Spring Workshop Series for Small Business Owners

Date | Workshop | Presenter
April 3 | Writing a Business Plan | Corinne Adler, small business consultant
April 10 | Bookkeeping Basics | Tobias Wenger, accountant
April 17 | Marketing on a Small Budget | Lydia Marsh, owner, Marsh Design Studio
April 24 | Applying for Small Business Loans | Raymond Ochoa, loan officer, Fairmount Credit Union

All workshops are held in Room 204, begin at 6:30 P.M., and last 90 minutes. Workshops are free for library cardholders; other participants pay $15 per session. Seating is limited to 25, so registration is required at the information desk or on our Web site.

* * *

To: events@greystonelibrary.org
From: Delia Sorensen
Date: April 11
Subject: Workshop series

Hello,

I attended last night's workshop and found it extremely useful. I have just opened a small bakery and had been keeping my financial records in a notebook. Thanks to the presenter, I have now set up a simple spreadsheet.

I would like to attend next week's session too, as I'm hoping to promote the bakery without spending much. Unfortunately, I will be away at a trade fair until April 18. Will a recording of the session be available?

Also, a friend of mine who does not have a library card would like to come to the final workshop with me. Could you tell me how she can pay?

Thank you,
Delia Sorensen`,
          groups: [ { type: 'mcq', instr: 'Questions 176-180 refer to the following schedule and e-mail.', items: [
            { n: 176, q: 'What is indicated about the workshops?', options: ['They are free for all participants.', 'They take place in different rooms.', 'They are held in the evening.', 'They do not require registration.'], a: 2, cue: 'begin at 6:30 P.M., and last 90 minutes',
              explain: 'Các buổi hội thảo "begin at 6:30 P.M." (bắt đầu lúc 6 giờ 30 tối) → được tổ chức vào buổi tối. Tất cả đều ở phòng 204; chỉ miễn phí cho người có thẻ thư viện (người khác trả $15); và bắt buộc đăng ký vì chỉ có 25 chỗ.' },
            { n: 177, q: 'Which workshop did Ms. Sorensen attend?', options: ['Writing a Business Plan', 'Applying for Small Business Loans', 'Marketing on a Small Budget', 'Bookkeeping Basics'], a: 3, cue: "I attended last night's workshop",
              explain: 'Email ngày 11/4 nhắc đến việc cô tham dự buổi hội thảo "last night" (tối ngày 10/4), đối chiếu lịch là buổi "Bookkeeping Basics" (đáp án D). Cô cũng đề cập việc chuyển ghi chép từ sổ tay sang bảng tính, phù hợp với nội dung kế toán.' },
            { n: 178, q: 'Whose workshop will Ms. Sorensen most likely miss?', options: ["Mr. Wenger's", "Ms. Marsh's", "Mr. Ochoa's", "Ms. Adler's"], a: 1, cue: 'I will be away at a trade fair until April 18.',
              explain: 'Cô muốn dự buổi tuần sau (17/4) về quảng bá tiệm bánh với ít chi phí, nhưng đi hội chợ thương mại đến ngày 18/4 → sẽ lỡ buổi "Marketing on a Small Budget" của Lydia Marsh. Buổi của Wenger cô đã dự; buổi của Ochoa (24/4) diễn ra sau khi cô về.' },
            { n: 179, q: 'In the e-mail, the word "promote" in paragraph 2 is closest in meaning to', options: ['move up', 'support', 'advertise', 'raise'], a: 2, cue: "I'm hoping to promote the bakery without spending much",
              explain: '"promote the bakery" = quảng bá tiệm bánh ≈ "advertise", phù hợp với chủ đề buổi hội thảo "Marketing on a Small Budget". "move up" (thăng chức) là nghĩa khác của "promote" khi nói về nhân viên; "support" (ủng hộ) và "raise" (nâng lên) không hợp ngữ cảnh.' },
            { n: 180, q: "How much will Ms. Sorensen's friend most likely pay for the final workshop?", options: ['Nothing', '$25', '$15', '$90'], a: 2, cue: 'other participants pay $15 per session',
              explain: 'Người không có thẻ thư viện phải trả $15 cho mỗi buổi học, do đó bạn của cô Sorensen sẽ trả $15 cho buổi cuối cùng. $0 chỉ áp dụng cho người có thẻ thư viện, $25 là giới hạn số chỗ ngồi và 90 là số phút của mỗi buổi học.' }
          ] } ] },
        { title: 'Web page and Online review', text:
`www.wordhaven.com/services

Wordhaven Translation Services
Fast, accurate translation for businesses since 2009

Service | Turnaround | Price
Standard | 5 business days | $0.12 per word
Express | 2 business days | $0.18 per word
Certified (legal and medical documents) | 4 business days | $0.20 per word

All translations are reviewed by a second linguist before delivery. Orders of more than 10,000 words receive a 10 percent discount. First-time customers may request a free sample translation of up to 300 words to evaluate our quality. Files can be uploaded in most formats; documents that must be retyped from paper copies are subject to a $25 formatting fee.

* * *

Customer Review
Posted by: Mariela Konstantinou, Operations Manager, Brightwater Kayak Tours
Rating: 4 out of 5 stars

Our company recently expanded its tours to Japan and Brazil, so we hired Wordhaven to translate our booking site and safety guide, about 12,000 words in total. Because our new season was starting in just two weeks, we chose the faster of the two non-certified options, and every file arrived on time. The quality was excellent; our partners in Osaka said the Japanese text read naturally.

My only complaint concerns the safety guide. We had only a printed version, so I mailed it in, and I was surprised by an additional charge on the invoice. That fee should be explained more clearly when customers place orders. Still, I would happily use Wordhaven again.`,
          groups: [ { type: 'mcq', instr: g.TQR[10], items: [
            { n: 181, q: 'What is NOT indicated about Wordhaven Translation Services?', options: ['It has offices in Japan and Brazil.', 'Its translations are checked by a second person.', 'It has been in business for many years.', 'It offers free samples to new customers.'], a: 0, cue: 'All translations are reviewed by a second linguist before delivery.',
              explain: 'Trang web nêu công ty hoạt động "since 2009", bản dịch "reviewed by a second linguist" (được người thứ hai kiểm tra) và có "free sample translation" cho khách mới. Nhật Bản và Brazil là nơi công ty Brightwater mở tour, không phải nơi Wordhaven có văn phòng → đáp án.' },
            { n: 182, q: 'What price per word did Brightwater Kayak Tours most likely pay before any discount?', options: ['$0.12', '$0.18', '$0.20', '$0.25'], a: 1, cue: 'we chose the faster of the two non-certified options',
              explain: 'Bảng giá cho các gói không chứng thực là Standard $0.12 và Express $0.18 mỗi từ; khách hàng đã chọn gói nhanh hơn (Express), nên giá trước khi giảm là $0.18. Các mức giá khác không xuất hiện trong tài liệu.' },
            { n: 183, q: "What is suggested about Brightwater Kayak Tours' order?", options: ['It qualified for a discount.', 'It required notarized signatures.', 'It arrived after the deadline.', 'It was sent as a free sample request.'], a: 0, cue: 'about 12,000 words in total',
              explain: 'Đơn hàng có khoảng 12.000 từ, vượt quá ngưỡng 10.000 từ nên được giảm giá 10 %, vì vậy câu "It qualified for a discount." là đúng. Các đáp án còn lại đều không đúng: đơn không cần chữ ký công chứng, không giao trễ và không phải yêu cầu dịch mẫu miễn phí.' },
            { n: 184, q: 'Why was Ms. Konstantinou most likely surprised?', options: ['Her sample translation was canceled.', 'The translation contained serious errors.', 'Her documents were lost in the post.', 'She was charged a formatting fee.'], a: 3, cue: 'documents that must be retyped from paper copies are subject to a $25 formatting fee',
              explain: 'Bà Konstantinou gửi tài liệu bản in qua bưu điện và bất ngờ vì có thêm khoản phí phụ phí trong hóa đơn. Trang web ghi rõ tài liệu phải đánh máy lại từ bản giấy sẽ tốn $25 phí định dạng (đáp án D). Đáp án B sai vì cô khen chất lượng dịch thuật rất tốt.' },
            { n: 185, q: 'In the online review, the word "concerns" in paragraph 2, line 1, is closest in meaning to', options: ['worries', 'interests', 'troubles', 'relates to'], a: 3, cue: 'My only complaint concerns the safety guide.',
              explain: '"My only complaint concerns the safety guide" = lời phàn nàn duy nhất của tôi liên quan đến cuốn hướng dẫn an toàn → "concerns" là động từ nghĩa "có liên quan đến" = "relates to". Nghĩa "làm lo lắng" (worries, troubles) hay "làm quan tâm" (interests) không hợp với chủ ngữ "complaint".' }
          ] } ] },
        { title: 'Job posting, E-mail and Schedule', text:
`Position Available: Customer Support Team Leader
Lumora Home Appliances – Westford Service Center

Lumora is seeking an experienced team leader to supervise a group of twelve support agents who assist customers by phone and online chat. Responsibilities include preparing weekly work schedules, training new staff, and handling complaints that agents cannot resolve on their own.

Applicants must have at least three years of experience in customer service, including one year in a supervisory role. Fluency in Spanish is an advantage, as many of our customers are Spanish speakers. The position is full-time, with some weekend shifts.

To apply, send a résumé and cover letter to Ines Corvo at hr@lumora.com by September 25. Interviews will be held the following week.

* * *

To: Ines Corvo
From: Rafael Okafor
Date: September 22
Subject: Customer Support Team Leader position

Dear Ms. Corvo,

I am writing to apply for the team leader position advertised on your Web site. For the past four years, I have worked in the customer care department at Delmont Telecom, where I was promoted to shift supervisor eighteen months ago. In that role, I oversee eight agents and am responsible for resolving escalated complaints.

I grew up in Monterrey, Mexico, and speak Spanish as my first language. My résumé is attached.

Please note that I will be attending a training course in Chicago from September 29 to October 1, so I would be grateful if any interview could be arranged after those dates.

Sincerely,
Rafael Okafor

* * *

Lumora Home Appliances – Interview Schedule
Position: Customer Support Team Leader
Interview panel: Ines Corvo (Human Resources), Paul Haskins (Service Center Manager)

Date | Time | Candidate
September 30 | 10:00 A.M. | Hye-jin Park
September 30 | 2:00 P.M. | Daniel Whitford
October 1 | 11:00 A.M. | Amara Ndiaye
October 2 | 9:30 A.M. | Rafael Okafor

All interviews take place in Meeting Room 3. Candidates will be asked to complete a 20-minute written exercise before meeting the panel, so they should arrive fifteen minutes early.`,
          groups: [ { type: 'mcq', instr: 'Questions 186-190 refer to the following job posting, e-mail, and schedule.', items: [
            { n: 186, q: 'What is one responsibility of the advertised position?', options: ['Selling products by phone', 'Creating staff schedules', 'Translating documents', 'Repairing home appliances'], a: 1, cue: 'preparing weekly work schedules',
              explain: 'Tin tuyển dụng liệt kê nhiệm vụ "preparing weekly work schedules" → lập lịch làm việc cho nhân viên. Công ty bán đồ gia dụng nhưng vị trí này không sửa chữa hay bán hàng; tiếng Tây Ban Nha chỉ là lợi thế, không phải việc dịch tài liệu.' },
            { n: 187, q: 'Why did Mr. Okafor write the e-mail?', options: ['To accept a job offer', 'To request a training course', 'To apply for a job', 'To recommend a colleague'], a: 2, cue: 'I am writing to apply',
              explain: 'Câu mở đầu email: "I am writing to apply for the team leader position" → nộp đơn xin việc. Khóa đào tạo ở Chicago chỉ được nhắc để giải thích lịch bận, không phải mục đích của email.' },
            { n: 188, q: 'What is suggested about Mr. Okafor?', options: ['He currently supervises twelve agents.', 'He has a skill that Lumora considers useful.', 'He has worked at Lumora before.', 'He submitted his application after the deadline.'], a: 1, cue: 'speak Spanish as my first language',
              explain: 'Kết hợp 2 tài liệu: tin tuyển dụng ghi "Fluency in Spanish is an advantage"; email: ông "speak Spanish as my first language" → ông có kỹ năng Lumora coi trọng. Ông giám sát 8 người (12 là số nhân viên ở Lumora); email gửi ngày 22/9, trước hạn 25/9; ông đang làm ở Delmont Telecom.' },
            { n: 189, q: "What is probably true about Mr. Okafor's interview?", options: ['It was scheduled after he returns from a course.', 'It will be conducted by phone.', 'It is the first interview of the week.', 'It will last only twenty minutes.'], a: 0, cue: 'October 2 | 9:30 A.M. | Rafael Okafor',
              explain: 'Email: ông học ở Chicago "from September 29 to October 1" và xin phỏng vấn sau thời gian đó; lịch xếp ông vào "October 2 | 9:30 A.M." → được sắp xếp theo yêu cầu. Buổi phỏng vấn diễn ra tại Meeting Room 3, không qua điện thoại; ông là người cuối cùng; 20 phút chỉ là thời gian làm bài viết.' },
            { n: 190, q: 'In the job posting, the word "handling" in paragraph 1 is closest in meaning to', options: ['carrying', 'touching', 'dealing with', 'delivering'], a: 2, cue: 'handling complaints',
              explain: '"handling complaints that agents cannot resolve" = xử lý các khiếu nại → "dealing with". "touching" (chạm vào), "carrying" (mang vác), "delivering" (giao) là nghĩa vật lý của "handle", không hợp ngữ cảnh.' }
          ] } ] },
        { title: 'Price list, Order form and E-mail', text:
`Mossgrove Office Plants – Monthly Rental Price List

Plant | Size | Monthly rental (per plant)
Snake plant | Small (desk) | $9
Peace lily | Medium (floor) | $16
Fiddle-leaf fig | Large (floor) | $28
Living wall panel | 1 m x 1 m | $65

All rentals include a decorative pot, weekly watering, and free replacement of any plant that does not stay healthy. Contracts run for a minimum of six months. Customers who sign a twelve-month contract receive their first month free.

* * *

Mossgrove Office Plants – Rental Order Form

Customer: Calloway Reyes Legal Group
Contact: Natalia Sorokina, Office Manager
Address: 220 Brightwell Avenue, Suite 9, Ostrander
Contract length: 12 months
Start date: Monday, June 1

Plant | Quantity | Monthly cost
Snake plant | 10 | $90
Peace lily | 4 | $64
Fiddle-leaf fig | 2 | $56
Total per month | | $210

Preferred service day: Wednesday
Notes: Please place the fiddle-leaf figs on either side of the reception desk.

* * *

To: service@mossgroveplants.com
From: Natalia Sorokina
Date: July 9
Subject: Account 4417

Hello,

I am writing about a few matters. First, your technician has been visiting on Thursdays rather than on the day we requested on our order form. Thursday mornings are when our partners meet clients in the reception area, so the visits are somewhat disruptive. Could the schedule be changed?

Second, one of the peace lilies in our conference room has turned yellow and lost several leaves, even though it has been watered regularly. I understand that your service covers this situation, so please let me know when someone can come by.

Finally, I noticed that we were charged $210 for June. Since we chose a twelve-month contract, I believe this amount should not have been billed. I would appreciate a credit on our next invoice.

Regards,
Natalia Sorokina`,
          groups: [ { type: 'mcq', instr: 'Questions 191-195 refer to the following price list, order form, and e-mail.', items: [
            { n: 191, q: "What is indicated about Mossgrove's rental contracts?", options: ['They require customers to supply their own pots.', 'They allow customers to buy plants later.', 'They include watering every two weeks.', 'They must last at least six months.'], a: 3, cue: 'Contracts run for a minimum of six months.',
              explain: 'Bảng giá ghi "Contracts run for a minimum of six months" (hợp đồng kéo dài tối thiểu sáu tháng). Chậu trang trí đã bao gồm, cây được tưới hằng tuần ("weekly watering"), và không có thông tin về việc mua lại cây.' },
            { n: 192, q: 'On what day does Ms. Sorokina want the technician to visit?', options: ['Monday', 'Thursday', 'Wednesday', 'Friday'], a: 2, cue: 'Preferred service day: Wednesday',
              explain: 'Trong đơn đặt hàng ghi “Preferred service day: Wednesday” và email phàn nàn rằng kỹ thuật viên đến vào thứ Năm, vì vậy bà Sorokina muốn ngày thứ Tư. Các ngày khác không khớp với yêu cầu.' },
            { n: 193, q: 'What will Mossgrove most likely do about the peace lily?', options: ['Schedule a monthly maintenance check', 'Transfer it to the lobby area', 'Water it three times a month', 'Replace it free of charge'], a: 3, cue: 'free replacement of any plant that does not stay healthy',
              explain: 'Kết hợp hai văn bản: e‑mail cho biết cây lan ý bị vàng lá và bà tin rằng dịch vụ "covers this situation"; bảng giá cam kết "free replacement of any plant that does not stay healthy" (thay miễn phí cây không khỏe) → cây sẽ được thay miễn phí. Không có thông tin về kiểm tra hằng tháng, dời cây ra sảnh hay tưới ba lần mỗi tháng (cây vẫn được tưới hằng tuần).' },
            { n: 194, q: 'Why does Ms. Sorokina believe the June charge was a mistake?', options: ['Her contract length entitles her to a free first month.', 'The order was placed for a different plant quantity.', 'The contract required a six‑month minimum, not twelve months.', 'The monthly rental price list was misprinted.'], a: 0, cue: 'Customers who sign a twelve-month contract receive their first month free.',
              explain: 'Kết hợp ba văn bản: đơn đặt hàng ghi "Contract length: 12 months" và bắt đầu ngày 1/6; bảng giá nêu hợp đồng 12 tháng được miễn phí tháng đầu → khoản $210 của tháng Sáu lẽ ra không bị tính. Tổng $90 + $64 + $56 = $210 là đúng, và dịch vụ đã bắt đầu từ tháng Sáu.' },
            { n: 195, q: 'In the e-mail, the word "covers" in paragraph 2, line 2, is closest in meaning to', options: ['hides', 'includes', 'protects', 'travels'], a: 1, cue: 'I understand that your service covers this situation',
              explain: '"your service covers this situation" = dịch vụ của quý công ty bao gồm cả trường hợp này → "covers" nghĩa là "bao gồm, áp dụng cho" = "includes". "che giấu" (hides), "che chắn" (protects) và "đi được quãng đường" (travels) không hợp ngữ cảnh.' }
          ] } ] },
        { title: 'Notice, Entry form and E-mail', text:
`Larkspur Valley Tourism Board
Annual Photography Contest – Call for Entries

Amateur photographers are invited to submit images that capture life in Larkspur Valley. This year's categories are Landscapes, People at Work, and Food and Markets. Each participant may enter up to two photographs, in one category or in two different categories. The entry fee is $10 per photograph.

Entries must be received by 5:00 P.M. on Friday, September 18. Winners will be announced on October 2, and winning images will appear in the board's next visitor guide as well as on posters at Larkspur Station. First-prize winners in each category will receive $500 and a weekend stay at the Hollowmere Lodge.

Photographs must have been taken within the past twelve months. Professional photographers are not eligible.

* * *

Photography Contest Entry Form

Name: Linnea Haugland
Address: 47 Mill Race Lane, Larkspur
Occupation: Pharmacist

Entry | Title | Category | Date taken
1 | Morning Catch | People at Work | August 3 of this year
2 | Pepper Stalls at Dawn | Food and Markets | July 14 of last year

Total fee enclosed: $20
Date submitted: September 15

* * *

To: Linnea Haugland
From: Dominik Varga, Larkspur Valley Tourism Board
Date: October 2
Subject: Contest results

Dear Ms. Haugland,

Congratulations! Your photograph "Morning Catch," which shows fishermen unloading their boats at sunrise, has won first prize in its category. The judges admired how it captured the energy of the harbor.

Unfortunately, we were unable to consider your second entry, as it did not meet one of the contest rules. Your fee for that photograph will be refunded within ten business days.

We would also like to feature you in a short interview for the visitor guide. Could you visit our office on Harbor Street sometime next week? Please reply with a convenient time.

Sincerely,
Dominik Varga
Contest Coordinator`,
          groups: [ { type: 'mcq', instr: 'Questions 196-200 refer to the following notice, entry form, and e-mail.', items: [
            { n: 196, q: 'What is suggested about the photography contest?', options: ['It is intended for amateur photographers.', 'It has four categories.', 'It is free to enter.', 'It is sponsored by a photography magazine.'], a: 0, cue: 'Professional photographers are not eligible.',
              explain: 'Thông báo mời "Amateur photographers" (nhiếp ảnh gia nghiệp dư) và nêu "Professional photographers are not eligible" (người chuyên nghiệp không đủ điều kiện) → cuộc thi dành cho người nghiệp dư. Cuộc thi có ba hạng mục, phí $10 mỗi ảnh, và do Ban Du lịch tổ chức.' },
            { n: 197, q: 'What prize did Ms. Haugland most likely receive?', options: ['A new camera', 'A framed print of her photograph', '$500 and a weekend stay at a lodge', 'A position at the tourism board'], a: 2, cue: 'First-prize winners in each category will receive $500 and a weekend stay at the Hollowmere Lodge.',
              explain: 'Thư thông báo bức ảnh "Morning Catch" của bà đoạt giải nhất, và theo quy định, người thắng giải nhất sẽ nhận $500 cùng một kỳ nghỉ cuối tuần tại Hollowmere Lodge. Các phần thưởng khác như máy ảnh, ảnh đóng khung hay vị trí công việc không được đề cập.' },
            { n: 198, q: "Why was Ms. Haugland's second entry most likely not considered?", options: ['The photograph was submitted after the deadline.', 'The image file was not in the required resolution.', 'The entry did not include the required consent form.', 'It was taken too long ago.'], a: 3, cue: 'Photographs must have been taken within the past twelve months.',
              explain: 'Ảnh thứ hai có ngày chụp là 14/7 năm ngoái, cách ngày nộp 15/9 hơn 12 tháng, vi phạm quy định "taken within the past twelve months", nên đáp án đúng là ảnh đã được chụp quá lâu. Các đáp án sai đề cập việc nộp muộn, định dạng file hoặc thiếu giấy tờ, nhưng các yếu tố này không vi phạm quy định trong trường hợp này.' },
            { n: 199, q: 'In the e-mail, the word "captured" in paragraph 1, line 3, is closest in meaning to', options: ['arrested', 'conveyed', 'collected', 'occupied'], a: 1, cue: 'The judges admired how it captured the energy of the harbor.',
              explain: '"how it captured the energy of the harbor" = bức ảnh đã lột tả được sự sôi động của bến cảng → "captured" nghĩa là thể hiện, truyền tải = "conveyed". Các nghĩa "bắt giữ" (arrested), "thu gom" (collected), "chiếm đóng" (occupied) không hợp khi nói về một bức ảnh.' },
            { n: 200, q: 'What does Mr. Varga ask Ms. Haugland to do?', options: ['Submit another photograph', 'Arrange a time for an interview', 'Pay an additional fee', 'Pick up her prize at Larkspur Station'], a: 1, cue: 'Please reply with a convenient time.',
              explain: 'Ông Varga muốn phỏng vấn bà cho cẩm nang du lịch và đề nghị "Please reply with a convenient time" (vui lòng trả lời với thời gian thuận tiện) → sắp xếp thời gian phỏng vấn. Bà không phải nộp thêm ảnh hay trả thêm phí – ngược lại còn được hoàn phí; ga Larkspur chỉ là nơi treo áp phích.' }
          ] } ] }
      ] }
  ] });
})(typeof self !== 'undefined' ? self : this);
