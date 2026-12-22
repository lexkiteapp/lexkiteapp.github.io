/* TOEIC Reading – Test 8 (tự biên soạn) */
(function (g) {
  const T = g.TOEIC = g.TOEIC || { reading: [], listening: [] };
  T.reading.push({ id: 'tr8', test: 8, title: 'TOEIC Reading Test 8', parts: [

    /* ================= PART 5 ================= */
    { part: 5, title: 'Incomplete Sentences', instr: g.TQR[2],
      groups: [ { type: 'mcq', instr: '', items: [
        { n: 101, q: 'The finance team will submit the revised budget ------- the end of the week.', options: ['during', 'by', 'until', 'among'], a: 1, cue: 'the end of the week', lv: 'B1',
          explain: 'Cần giới từ chỉ hạn chót: "by + mốc thời gian" = chậm nhất vào lúc đó, đi với động từ "submit" (nộp). "until" dùng cho hành động kéo dài đến mốc đó; "during" đi với khoảng thời gian, không đi với "the end of"; "among" nghĩa là "giữa nhiều người/vật".' },
        { n: 102, q: 'Ms. Koval was ------- to the position of regional director last month.', options: ['promoting', 'promoted', 'promotion', 'promotes'], a: 1, cue: 'was ------- to the position', lv: 'B1',
          explain: 'Sau "was" và có "to the position of" → cần phân từ quá khứ để tạo câu bị động "was promoted to" (được thăng chức lên). "promoting" là V-ing; "promotion" là danh từ; "promotes" là động từ chia số ít, không đứng sau "was".' },
        { n: 103, q: 'The ------- of the new inventory system has reduced errors in the stockroom.', options: ['implemented', 'implement', 'implementation', 'implementable'], a: 2, cue: 'The ------- of the new inventory system', lv: 'B2',
          explain: 'Sau mạo từ "The" và trước "of" cần danh từ làm chủ ngữ → "implementation" (việc triển khai). "implement" (dụng cụ/thi hành), "implemented" (phân từ) và "implementable" (tính từ) không làm chủ ngữ phù hợp trong cấu trúc "The ... of ...".' },
        { n: 104, q: 'Each of the shipments ------- inspected before it leaves the warehouse.', options: ['are', 'were', 'have', 'is'], a: 3, cue: 'Each of the shipments', lv: 'B1',
          explain: 'Chủ ngữ thật là "Each" (số ít), dù đứng trước "of the shipments" số nhiều → động từ số ít "is" (bị động "is inspected"). "are" và "were" chia số nhiều; "have" cần phân từ chứ không đi với "inspected" bị động.' },
        { n: 105, q: 'The manager asked Ms. Ibarra and ------- to present the quarterly results to the board.', options: ['me', 'I', 'mine', 'my'], a: 0, cue: 'asked Ms. Ibarra and', lv: 'B2',
          explain: '"Ms. Ibarra and ------- " là tân ngữ của "asked" nên cần đại từ tân ngữ → "me". "I" là đại từ chủ ngữ; "my" là tính từ sở hữu, cần danh từ theo sau; "mine" là đại từ sở hữu, không hợp nghĩa.' },
        { n: 106, q: 'Customers may return items within 30 days ------- they have kept the receipt.', options: ['in spite of', 'because of', 'as long as', 'as well as'], a: 2, cue: 'they have kept the receipt', lv: 'B2',
          explain: 'Cần liên từ điều kiện đứng trước mệnh đề "they have kept the receipt" → "as long as" (miễn là). "in spite of" và "because of" là giới từ, đi với danh từ; "as well as" (cũng như) không tạo ra điều kiện.' },
        { n: 107, q: 'By the time the new distribution center opens in March, the logistics team ------- the transfer of every regional order.', options: ['completes', 'completed', 'completing', 'will have completed'], a: 3, cue: 'By the time the new distribution center opens in March', lv: 'C1',
          explain: '"By the time + hiện tại (opens)" chỉ mốc tương lai → mệnh đề chính dùng tương lai hoàn thành "will have completed" (đã hoàn tất trước mốc đó). "completes" và "completed" sai thì với mốc tương lai; "completing" không đứng một mình làm động từ chính.' },
        { n: 108, q: 'The bank\'s headquarters is ------- walking distance of the central train station.', options: ['within', 'among', 'between', 'along'], a: 0, cue: '------- walking distance', lv: 'B2',
          explain: 'Cụm cố định "within walking distance of" = trong tầm đi bộ tới. "among", "between" và "along" không tạo thành cụm này.' },
        { n: 109, q: 'The software update was ------- installed on all devices overnight.', options: ['successful', 'successfully', 'success', 'succeed'], a: 1, cue: 'was ------- installed', lv: 'B1',
          explain: 'Giữa "was" và phân từ "installed" cần trạng từ bổ nghĩa → "successfully" (một cách thành công). "successful" là tính từ; "success" là danh từ; "succeed" là động từ.' },
        { n: 110, q: 'Neither the supervisor nor the technicians ------- aware of the schedule change.', options: ['is', 'was', 'were', 'has been'], a: 2, cue: 'Neither the supervisor nor the technicians', lv: 'C1',
          explain: 'Với "neither ... nor ...", động từ chia theo danh từ gần nhất: "the technicians" (số nhiều) → "were". "was", "is" và "has been" đều là dạng số ít nên sai hòa hợp chủ vị.' },
        { n: 111, q: 'Ms. Ferreira\'s presentation was so ------- that several clients asked for a copy of the slides.', options: ['inform', 'informatively', 'information', 'informative'], a: 3, cue: 'was so -------', lv: 'B1',
          explain: 'Sau "was so" cần tính từ làm vị ngữ → "informative" (nhiều thông tin, bổ ích). "inform" là động từ; "information" là danh từ; "informatively" là trạng từ.' },
        { n: 112, q: 'Ms. Okafor, ------- team launched the mobile app, will lead tomorrow\'s training session.', options: ['where', 'when', 'whom', 'whose'], a: 3, cue: '------- team launched the mobile app', lv: 'B2',
          explain: 'Đại từ quan hệ đứng trước danh từ "team" để chỉ sở hữu (đội của cô Okafor) → "whose". "whom" là đại từ tân ngữ, không đứng trước danh từ chỉ sở hữu; "where" (nơi) và "when" (khi) chỉ nơi chốn, thời gian.' },
        { n: 113, q: 'The report, ------- was completed ahead of schedule, impressed the board.', options: ['which', 'when', 'that', 'who'], a: 0, cue: 'The report, -------', lv: 'B2',
          explain: 'Đáp án đúng là “which” vì nó là đại từ quan hệ dùng cho vật ("The report"). “who” chỉ dùng cho người, “when” chỉ chỉ thời gian, còn “that” không dùng trong mệnh đề quan hệ không xác định (sau dấu phẩy).' },
        { n: 114, q: 'The Dunmore plant is now ------- of the three factories in the region.', options: ['more productive', 'most productive', 'the most efficient', 'productively'], a: 2, cue: 'of the three factories', lv: 'B1',
          explain: 'So sánh nhất trong nhóm ba nhà máy ("of the three") → "the most efficient" (hiệu quả nhất). "more productive" là so sánh hơn (cần "than"); "most productive" thiếu "the"; "productively" là trạng từ.' },
        { n: 115, q: 'If the supplier had delivered the parts on time, the production line ------- stopped.', options: ['would not', 'would not have', 'will not have', 'did not'], a: 1, cue: 'If the supplier had delivered the parts on time', lv: 'C1',
          explain: 'Câu điều kiện loại 3 (If + had + V3) → mệnh đề chính "would not have + V3": dây chuyền đã không phải dừng. "would not" thiếu "have"; "will not have" sai thì; "did not" không đúng cấu trúc điều kiện loại 3.' },
        { n: 116, q: 'The warehouse manager suggested ------- the shelves by product category.', options: ['organizing', 'organize', 'organized', 'to organize'], a: 0, cue: 'suggested -------', lv: 'B2',
          explain: 'Sau động từ "suggest" dùng V-ing → "organizing". "to organize" sai vì "suggest" không đi với to-V; "organize" (nguyên mẫu) và "organized" không đúng cấu trúc này.' },
        { n: 117, q: 'Visitors are required ------- their badges at all times while on the factory floor.', options: ['wear', 'wearing', 'to wear', 'worn'], a: 2, cue: 'Visitors are required -------', lv: 'B1',
          explain: 'Cấu trúc "be required to do something" (bị yêu cầu phải làm gì) → "to wear". "wear", "wearing" và "worn" không đứng sau "are required" theo cấu trúc này.' },
        { n: 118, q: 'Not only ------- the new phone plan cheaper, but it also includes free international roaming.', options: ['does', 'is', 'has', 'being'], a: 1, cue: 'Not only -------', lv: 'C1',
          explain: '"Not only" đứng đầu câu thì đảo ngữ: động từ "is" đứng trước chủ ngữ "the new phone plan". "does" cần động từ nguyên mẫu theo sau; "has" và "being" không tạo thành đảo ngữ đúng với tính từ "cheaper".' },
        { n: 119, q: 'The ------- the shipment arrives, the sooner we can begin production.', options: ['early', 'more early', 'earliest', 'earlier'], a: 3, cue: 'the sooner we can begin production', lv: 'C1',
          explain: 'Cấu trúc so sánh kép "The + so sánh hơn, the + so sánh hơn" → "earlier" (càng sớm). "early" là dạng nguyên; "earliest" là so sánh nhất; "more early" sai dạng vì "early" là tính từ ngắn.' },
        { n: 120, q: 'The ------- shipment was returned to the supplier.', options: ['damaging', 'damage', 'damages', 'damaged'], a: 3, cue: 'The ------- shipment', lv: 'B2',
          explain: 'Cần tính từ dạng phân từ quá khứ mang nghĩa bị động → "damaged shipment" (lô hàng bị hư hại). "damaging" mang nghĩa chủ động (gây hại); "damage" và "damages" là danh từ.' },
        { n: 121, q: 'The hotel manager apologized for the ------- and offered the guests a complimentary breakfast.', options: ['invention', 'inconvenience', 'conclusion', 'permission'], a: 1, cue: 'apologized for the -------', lv: 'B1',
          explain: 'Người ta xin lỗi vì sự bất tiện → "inconvenience" (sự phiền toái), hợp với việc tặng bữa sáng miễn phí để bù đắp. "invention" (phát minh), "conclusion" (kết luận) và "permission" (sự cho phép) không hợp nghĩa sau "apologized for".' },
        { n: 122, q: 'Interested applicants should ------- a copy of their résumé to the human resources office.', options: ['submit', 'commit', 'permit', 'admit'], a: 0, cue: 'a copy of their résumé', lv: 'B1',
          explain: '"submit a copy of résumé" = nộp bản sao sơ yếu lý lịch. "admit" (thừa nhận), "commit" (cam kết) và "permit" (cho phép) không đi với tân ngữ "a copy" theo nghĩa này.' },
        { n: 123, q: 'The company\'s profits have increased ------- over the past three years.', options: ['narrowly', 'closely', 'steadily', 'densely'], a: 2, cue: 'over the past three years', lv: 'B2',
          explain: '"increase steadily" = tăng đều đặn, hợp với "over the past three years". "closely" (sát sao), "narrowly" (suýt soát) và "densely" (dày đặc) không kết hợp tự nhiên với "increased".' },
        { n: 124, q: 'All visitors must ------- with the safety regulations while they are on the factory floor.', options: ['arrive', 'depend', 'comply', 'attend'], a: 2, cue: 'with the safety regulations', lv: 'B2',
          explain: 'Cụm "comply with" = tuân thủ → "comply with the safety regulations". "arrive" đi với "at/in", "depend" đi với "on", "attend" không đi với "with" và không hợp nghĩa.' },
        { n: 125, q: 'The warranty ------- defects in materials and workmanship for two years.', options: ['covers', 'takes', 'holds', 'wraps'], a: 0, cue: 'The warranty -------', lv: 'B2',
          explain: 'Về bảo hành, "cover" = bao gồm/bảo vệ → "covers defects" (bảo hành các lỗi). "holds", "takes" và "wraps" không dùng với "warranty" theo nghĩa này.' },
        { n: 126, q: 'The airline has ------- its baggage policy to allow one free checked bag on all routes.', options: ['revived', 'revised', 'reserved', 'refused'], a: 1, cue: 'its baggage policy', lv: 'B2',
          explain: '"revise a policy" = sửa đổi chính sách, hợp với việc nay cho phép một hành lý ký gửi miễn phí. "revived" (làm sống lại), "reserved" (đặt trước) và "refused" (từ chối) không hợp nghĩa.' },
        { n: 127, q: 'Because of heavy snow, the ------- of the new product line has been postponed until March.', options: ['range', 'spare', 'track', 'launch'], a: 3, cue: 'has been postponed until March', lv: 'B2',
          explain: '"launch of a product line" = việc tung ra dòng sản phẩm; chỉ sự kiện như vậy mới bị hoãn đến tháng Ba → "launch". "range", "track" và "spare" không tạo thành danh từ hợp nghĩa với "has been postponed".' },
        { n: 128, q: 'Please ------- the attached invoice and let us know if any information is incorrect.', options: ['persuade', 'testify', 'qualify', 'verify'], a: 3, cue: 'let us know if any information is incorrect', lv: 'B2',
          explain: 'Nhờ kiểm tra hóa đơn để báo nếu có thông tin sai → "verify" (xác minh, kiểm tra). "persuade" (thuyết phục) cần tân ngữ chỉ người; "testify" (làm chứng) và "qualify" (đủ tiêu chuẩn) không hợp nghĩa.' },
        { n: 129, q: 'The landlord agreed to ------- the lease for another year.', options: ['repeat', 'renew', 'resume', 'rebuild'], a: 1, cue: 'the lease for another year', lv: 'B2',
          explain: '"renew a lease" = gia hạn hợp đồng thuê. "repeat" (lặp lại), "resume" (tiếp tục lại) và "rebuild" (xây lại) không đi với "lease".' },
        { n: 130, q: 'The merger is ------- upon approval from the regulators.', options: ['dependable', 'relevant', 'contingent', 'adjacent'], a: 2, cue: 'upon approval from the regulators', lv: 'C1',
          explain: 'Cụm "contingent upon" = tùy thuộc vào/phụ thuộc vào → vụ sáp nhập tùy thuộc vào việc cơ quan quản lý chấp thuận. "dependable" (đáng tin cậy), "relevant" (liên quan) và "adjacent" (liền kề) không đi với "upon".' }
      ] } ] },

    /* ================= PART 6 ================= */
    { part: 6, title: 'Text Completion', instr: g.TQR[1],
      passages: [
        { title: 'E-mail', lv: 'B2', text:
`To: All Staff
From: Ronan Achterberg, IT Support
Date: October 3
Subject: New password requirements

Starting October 20, all employees will be required to change their network passwords every 90 days. The change is intended to -----(131)----- the security of company data following a recent rise in phishing attempts.

New passwords must contain at least twelve characters, including one number and one symbol. -----(132)-----. You can change your password on the staff portal, which will tell you immediately if your choice does not meet these requirements.

If you -----(133)----- locked out of your account, please contact the IT Help Desk at extension 4410. Please note that Help Desk staff will -----(134)----- ask for your password under any circumstances.`,
          groups: [ { type: 'mcq', instr: 'Questions 131-134 refer to the following e-mail.', items: [
            { n: 131, q: '(131)', options: ['strengthen', 'strong', 'strength', 'strongly'], a: 0, cue: 'the security of company data', lv: 'B1',
              explain: 'Sau "to" cần động từ nguyên mẫu, có tân ngữ "the security" → "strengthen" (tăng cường). "strength" là danh từ; "strong" là tính từ; "strongly" là trạng từ.' },
            { n: 132, q: '(132)', options: ['The Help Desk is open from 8:00 A.M. to 6:00 P.M. on weekdays.', 'Please save your files before the server upgrade on Saturday.', 'Our new office in Dunmore will open next month.', 'Passwords that repeat any of your last five choices will also be rejected.'], a: 3, cue: 'if your choice does not meet these requirements', lv: 'B2',
              explain: 'Câu sau nói cổng thông tin sẽ báo ngay nếu mật khẩu "does not meet these requirements" → câu trống phải nêu thêm một quy tắc/yêu cầu: "Passwords that repeat any of your last five choices will also be rejected" (mật khẩu trùng 5 lần gần nhất cũng bị từ chối). Các câu về giờ làm việc, sao lưu tệp và văn phòng mới không liên quan đến yêu cầu mật khẩu.' },
            { n: 133, q: '(133)', options: ['will be', 'are', 'would be', 'being'], a: 1, cue: 'If you', lv: 'B1',
              explain: 'Câu điều kiện loại 1 diễn tả tình huống có thể xảy ra: mệnh đề "If" dùng hiện tại đơn → "are locked out". "will be" và "would be" không dùng trong mệnh đề "If" ở loại 1; "being" không đủ làm động từ chính.' },
            { n: 134, q: '(134)', options: ['never', 'always', 'once', 'ever'], a: 0, cue: 'under any circumstances', lv: 'B2',
              explain: 'Nghĩa cả đoạn là nhân viên Help Desk sẽ không bao giờ hỏi mật khẩu "under any circumstances" → "never". "ever" cần có từ phủ định khác đi kèm; "always" (luôn luôn) và "once" (một lần) trái nghĩa với yêu cầu bảo mật này.' }
          ] } ] },
        { title: 'Memo', lv: 'B2', text:
`MEMO
To: Front Desk and Billing Staff, Calder Valley Medical Group
From: Priya Raghunathan, Office Manager
Date: March 12
Re: Updated insurance verification procedure

Effective April 1, front desk staff must verify every patient's insurance coverage -----(135)----- the appointment is confirmed. In the past, verification was often completed on the day of the visit, which frequently -----(136)----- delays and unexpected bills for patients.

-----(137)-----. Verification can be done through the Dalton Health portal, and each check takes about two minutes. Please record the result in the patient's electronic file.

If a patient's coverage cannot be confirmed, notify the billing office -----(138)----- so that the patient can be contacted before his or her visit.`,
          groups: [ { type: 'mcq', instr: 'Questions 135-138 refer to the following memo.', items: [
            { n: 135, q: '(135)', options: ['although', 'unless', 'before', 'whereas'], a: 2, cue: 'must verify every patient\'s insurance coverage', lv: 'B2',
              explain: 'Quy trình mới: kiểm tra bảo hiểm trước khi xác nhận lịch hẹn (trước đây chỉ làm vào ngày khám) → liên từ chỉ thời gian "before". "although" (mặc dù), "unless" (trừ khi) và "whereas" (trong khi) không hợp logic của câu.' },
            { n: 136, q: '(136)', options: ['causing', 'to cause', 'caused', 'will cause'], a: 2, cue: 'In the past, verification was often completed', lv: 'B2',
              explain: 'Đoạn nói về quá khứ ("In the past ... was") → mệnh đề quan hệ chia quá khứ "caused" (đã gây ra). "causing" và "to cause" không làm động từ chính của mệnh đề quan hệ "which"; "will cause" là tương lai nên sai thì.' },
            { n: 137, q: '(137)', options: ['The new procedure should add very little time to each patient\'s check-in.', 'The clinic\'s parking garage will be closed for maintenance next month.', 'Dr. Menon is scheduled to attend a conference for two weeks in April.', 'Billing statements will now be mailed on a weekly basis.'], a: 0, cue: 'each check takes about two minutes', lv: 'C1',
              explain: 'Câu sau nói "each check takes about two minutes" (mỗi lần kiểm tra mất khoảng hai phút) → câu trống cần nêu ý chung rằng quy trình mới tốn ít thời gian: "should add very little time". Các câu về bãi đỗ xe, lịch dự hội nghị của bác sĩ và việc gửi sao kê hằng tuần đều lạc đề.' },
            { n: 138, q: '(138)', options: ['slowly', 'promptly', 'carefully', 'rarely'], a: 1, cue: 'notify the billing office', lv: 'B1',
              explain: 'Cần trạng từ bổ nghĩa cho động từ "notify" → "promptly" (kịp thời, ngay). "slowly" (chậm) và "rarely" (hiếm khi) trái mục đích liên hệ bệnh nhân trước buổi khám; "carefully" (cẩn thận) không nhấn vào yếu tố thời gian mà "so that … before" đòi hỏi.' }
          ] } ] },
        { title: 'Advertisement', lv: 'B1', text:
`Corvane Home & Garden – Spring Savings Event

Spring has arrived, and so have the lowest prices of the year at Corvane Home & Garden! From April 10 to April 20, take 25 percent off all outdoor furniture, and enjoy -----(139)----- savings on garden tools and planters.

Shoppers who spend $100 or more will -----(140)----- a free packet of wildflower seeds with their purchase. -----(141)-----. Simply show your Corvane Rewards card at the register to receive double points on every dollar you spend.

Quantities are limited, so we encourage you to visit early. All sale items are available in stores only -----(142)----- they are marked with the "Also Online" symbol.`,
          groups: [ { type: 'mcq', instr: 'Questions 139-142 refer to the following advertisement.', items: [
            { n: 139, q: '(139)', options: ['addition', 'additionally', 'add', 'additional'], a: 3, cue: 'savings on garden tools and planters', lv: 'B1',
              explain: 'Trước danh từ "savings" cần tính từ → "additional" (bổ sung, thêm). "addition" là danh từ; "additionally" là trạng từ; "add" là động từ.' },
            { n: 140, q: '(140)', options: ['spend', 'earn', 'raise', 'receive'], a: 3, cue: 'a free packet of wildflower seeds with their purchase', lv: 'B1',
              explain: 'Khách mua từ 100 đô sẽ "receive" (nhận) một gói hạt giống miễn phí. "spend" (tiêu), "earn" (kiếm được) và "raise" (nâng lên) không hợp nghĩa với tân ngữ "a free packet".' },
            { n: 141, q: '(141)', options: ['Our garden center will close at 6:00 P.M. on Sundays.', 'The seeds grow best in full sun and well-drained soil.', 'Corvane was founded in Dunmere more than forty years ago.', 'Members of our rewards program can save even more.'], a: 3, cue: 'Simply show your Corvane Rewards card at the register', lv: 'C1',
              explain: 'Câu sau hướng dẫn "Simply show your Corvane Rewards card" để nhận điểm gấp đôi → câu trống phải nói đến thành viên chương trình tích điểm: "Members of our rewards program can save even more". Giờ đóng cửa, cách trồng hạt giống và lịch sử cửa hàng không dẫn đến câu sau.' },
            { n: 142, q: '(142)', options: ['unless', 'although', 'because', 'as if'], a: 0, cue: 'All sale items are available in stores only', lv: 'B2',
              explain: 'Hàng giảm giá chỉ bán tại cửa hàng, trừ khi có ký hiệu "Also Online" → "unless" (trừ khi). "because" (bởi vì), "although" (mặc dù) và "as if" (như thể) không tạo ra ngoại lệ đúng nghĩa.' }
          ] } ] },
        { title: 'Letter', lv: 'B2', text:
`Dear Mr. Ferreira,

Thank you for opening a Business Advantage account at Tollgate Bank. We are pleased to welcome Ferreira Print Studio as a new customer.

Enclosed you will find your debit cards, a checkbook, and a guide to our online banking services. -----(143)-----. To protect your account, please activate your cards by calling the number on the sticker within 14 days.

You will also be assigned a personal banker, Ms. Yolanda Cruz, who -----(144)----- you with any questions about loans, payroll services, or international transfers. Ms. Cruz can be -----(145)----- directly at 555-0148 on weekdays -----(146)----- 8:30 A.M. and 5:30 P.M.`,
          groups: [ { type: 'mcq', instr: 'Questions 143-146 refer to the following letter.', items: [
            { n: 143, q: '(143)', options: ['For security reasons, your online banking password will arrive in a separate letter.', 'Tollgate Bank currently operates over thirty branches across the country.', 'We look forward to welcoming you at our newly opened downtown branch soon.', 'Recent adjustments to savings account interest rates were implemented last month.'], a: 0, cue: 'To protect your account', lv: 'C1',
              explain: 'Câu sau mở đầu bằng "To protect your account" (để bảo vệ tài khoản) → câu trống nên nói về biện pháp bảo mật liên quan: mật khẩu ngân hàng trực tuyến gửi riêng ("For security reasons ... a separate letter"). Các câu về số chi nhánh, chi nhánh mới và lãi suất không liên quan đến việc bảo vệ tài khoản.' },
            { n: 144, q: '(144)', options: ['assist', 'assists', 'assisting', 'to assist'], a: 1, cue: 'Ms. Yolanda Cruz, who', lv: 'B2',
              explain: '"who" thay cho "Ms. Yolanda Cruz" (số ít, hiện tại) → động từ chia ngôi thứ ba số ít "assists" (hỗ trợ). "assist" sai hòa hợp chủ vị; "assisting" và "to assist" không làm động từ chính của mệnh đề quan hệ.' },
            { n: 145, q: '(145)', options: ['arrived', 'touched', 'reached', 'joined'], a: 2, cue: 'can be -----(145)----- directly at 555-0148', lv: 'B2',
              explain: '"be reached at + số điện thoại" = có thể liên lạc theo số đó → "reached". "arrived" (đã đến), "touched" (chạm) và "joined" (tham gia) không hợp nghĩa với "directly at 555-0148".' },
            { n: 146, q: '(146)', options: ['among', 'until', 'during', 'between'], a: 3, cue: 'on weekdays', lv: 'B1',
              explain: 'Có "and" sau chỗ trống → cấu trúc "between ... and ..." (từ 8:30 đến 5:30). "among" dùng với ba đối tượng trở lên; "during" và "until" không đi với "and".' }
          ] } ] }
      ] },

    /* ================= PART 7 ================= */
    { part: 7, title: 'Reading Comprehension', instr: g.TQR[0],
      passages: [
        { title: 'Text-message chain', lv: 'B1', text:
`Tomas Wieczorek [9:42 A.M.]: Hi, Irene. The Halden Cold Storage truck just checked in at Dock 3, but the paperwork lists 40 pallets and I count only 36.
Irene Bakshi [9:44 A.M.]: Did the driver mention a second truck?
Tomas Wieczorek [9:45 A.M.]: He says there was no room, so four pallets will come tomorrow morning.
Irene Bakshi [9:47 A.M.]: Nobody told me about a split delivery. Please don't sign the receipt yet.
Tomas Wieczorek [9:48 A.M.]: Understood. I'll note the shortage on the form and take photos.
Irene Bakshi [9:50 A.M.]: Good. I'll call Halden's dispatcher and then e-mail you the confirmed arrival time for the rest.`,
          groups: [ { type: 'mcq', instr: 'Questions 147-148 refer to the following text-message chain.', items: [
            { n: 147, q: 'What problem does Mr. Wieczorek report?', options: ['A truck arrived at the correct dock but was delayed.', 'A shipment contains fewer pallets than listed.', 'A driver reported a delay due to traffic.', 'Some pallets were misplaced during loading.'], a: 1, cue: 'the paperwork lists 40 pallets and I count only 36', lv: 'B1',
              explain: 'Ông Wieczorek nói giấy tờ ghi 40 pallet nhưng ông chỉ đếm được 36 ("the paperwork lists 40 pallets and I count only 36") → lô hàng thiếu pallet. Xe không bị trễ, tài xế không nhắc đến kẹt xe, pallet không bị đặt nhầm mà chưa được chở tới.' },
            { n: 148, q: 'At 9:47 A.M., what does Ms. Bakshi most likely mean when she writes, "Please don\'t sign the receipt yet"?', options: ['She wants to use another paperwork template for the receipt.', 'She intends to check the pallets personally before signing.', 'She wants to confirm the delivery details before accepting it.', 'She believes the truck has arrived at an incorrect location.'], a: 2, cue: 'Please don\'t sign the receipt yet.', lv: 'B2',
              explain: 'Vì cô Bakshi chưa được thông báo về việc giao hàng chia đợt nên cô muốn xác nhận chi tiết trước khi ký biên nhận. Câu “She intends to check the pallets personally before signing” không phù hợp vì cô không đề cập đến việc tự kiểm hàng mà chỉ muốn chờ thông tin đầy đủ.' }
          ] } ] },
        { title: 'Notice', lv: 'B1', text:
`NOTICE TO GUESTS – The Larkspur Inn

To make our guests' stays more comfortable, we will be refinishing the hardwood floors in the second-floor corridor from Monday, June 2, to Wednesday, June 4. The work will take place between 9:00 A.M. and 3:00 P.M. each day.

During this time, some noise and a mild odor from the floor sealant may be noticeable. Guests staying on the second floor who prefer a quieter environment may request a room on the third floor, subject to availability. Please ask at the front desk before 8:00 P.M. on Sunday, June 1.

The elevator and stairs will remain open, but we ask guests to use caution near the work area. Complimentary coffee and pastries will be served in the lobby from 9:00 A.M. to 11:00 A.M. on all three mornings. We thank you for your patience.`,
          groups: [ { type: 'mcq', instr: 'Questions 149-150 refer to the following notice.', items: [
            { n: 149, q: 'According to the notice, why might some guests ask to change rooms?', options: ['To use a different elevator', 'To avoid noise from the work', 'To receive a lower rate', 'To be closer to the lobby'], a: 1, cue: 'prefer a quieter environment', lv: 'B1',
              explain: 'Khách tầng hai "who prefer a quieter environment" (thích yên tĩnh hơn) có thể xin phòng tầng ba → để tránh tiếng ồn do thi công. Thông báo không nói về thang máy khác, giá phòng thấp hơn hay gần sảnh.' },
            { n: 150, q: 'What is NOT indicated about the floor work?', options: ['The work will start on Monday, June 2.', 'It will be carried out between 9 a.m. and 3 p.m.', 'It will require the elevator to be closed.', 'A faint odor may be noticeable during the work.'], a: 2, cue: 'The elevator and stairs will remain open', lv: 'B2',
              explain: '"The elevator and stairs will remain open" (thang máy và cầu thang vẫn mở) → việc thi công không đòi hỏi đóng thang máy, nên đây là điều KHÔNG đúng. Các ý còn lại đều đúng: bắt đầu thứ Hai 2/6, làm từ 9 giờ sáng đến 3 giờ chiều, và có thể có "mild odor" (mùi nhẹ).' }
          ] } ] },
        { title: 'Advertisement', lv: 'B1', text:
`GRAND REOPENING – Fenwick & Lowe Kitchen Supply
Saturday, September 13 | 10:00 A.M. – 6:00 P.M.

After three months of renovations, our Pelham Road store is back – larger, brighter, and better stocked than ever! Join us for a day of savings and demonstrations.

• Take 30 percent off all cookware sets (one set per customer).
• Receive a free knife-sharpening voucher with any purchase over $60.
• Watch Chef Lucinda Moraes prepare seasonal dishes at 11:00 A.M. and 2:00 P.M.
• Enter a drawing to win a professional-grade stand mixer. No purchase necessary; entry forms are at the checkout.

Offers are valid on September 13 only and cannot be combined with other discounts.`,
          groups: [ { type: 'mcq', instr: 'Questions 151-152 refer to the following advertisement.', items: [
            { n: 151, q: 'What is indicated about the cookware discount?', options: ['It applies only to cookware sets on sale.', 'It is valid for the whole weekend.', 'It is limited to one set for each shopper.', 'It is limited to purchases over $100.'], a: 2, cue: 'one set per customer', lv: 'B1',
              explain: 'Giảm 30% bộ nồi chảo nhưng "one set per customer" (mỗi khách một bộ) → có giới hạn số lượng. Ưu đãi chỉ có ngày 13/9 (không kéo dài cả cuối tuần), áp dụng cho mọi bộ nồi chảo và không yêu cầu mua trên 100 đô.' },
            { n: 152, q: 'What must customers do to enter the drawing?', options: ['Fill out a form at the checkout', 'Spend at least $60', 'Attend a cooking demonstration', 'Show a knife-sharpening voucher'], a: 0, cue: 'entry forms are at the checkout', lv: 'B1',
              explain: 'Muốn tham gia rút thăm chỉ cần điền phiếu: "entry forms are at the checkout" (phiếu ở quầy thanh toán) và "No purchase necessary" (không cần mua hàng). Mức 60 đô chỉ áp dụng cho phiếu mài dao; xem trình diễn hay phiếu mài dao không bắt buộc.' }
          ] } ] },
        { title: 'E-mail', lv: 'B2', text:
`To: Naoki Brandt
From: Delphine Arceneaux, Customer Support
Date: November 5
Subject: Your support ticket #48213

Dear Mr. Brandt,

Thank you for contacting Quillfeather Software about the sync error in your project-planning app. Our engineers have reproduced the problem, which occurs when a project file contains more than 500 tasks and is edited on two devices at once.

A permanent fix is scheduled for version 6.3, which we expect to release by the end of the month. In the meantime, I recommend that you turn off automatic sync and save your changes manually. I have also enabled a free extended backup on your account so that no earlier versions are lost.

If you would like to test the fix before its public release, I can add you to our early-access group. Simply reply to this message and let me know.

Sincerely,
Delphine Arceneaux`,
          groups: [ { type: 'mcq', instr: 'Questions 153-155 refer to the following e-mail.', items: [
            { n: 153, q: 'Why did Ms. Arceneaux write to Mr. Brandt?', options: ['To report progress on a problem he raised', 'To request a discount on the software', 'To arrange a demonstration of a new feature', 'To ask for a complimentary training workshop'], a: 0, cue: 'Thank you for contacting Quillfeather Software about the sync error', lv: 'B1',
              explain: 'Cô Arceneaux cảm ơn ông đã liên hệ về lỗi đồng bộ ("the sync error") rồi báo kỹ sư đã tái hiện lỗi và lịch sửa → cập nhật tiến độ xử lý vấn đề ông nêu. E-mail không nói gì về giảm giá, buổi trình diễn tính năng mới hay buổi đào tạo miễn phí.' },
            { n: 154, q: 'What does Ms. Arceneaux recommend that Mr. Brandt do for now?', options: ['Delete his earlier file versions', 'Install version 6.3 right away', 'Reinstall the software', 'Turn off an automatic feature'], a: 3, cue: 'turn off automatic sync and save your changes manually', lv: 'B2',
              explain: 'Cô khuyên "turn off automatic sync and save your changes manually" → tắt tính năng tự động đồng bộ. Cô còn bật sao lưu để không mất bản cũ nên không cần xóa chúng; bản 6.3 chưa phát hành; không có đề nghị cài lại phần mềm.' },
            { n: 155, q: 'The word "reproduced" in the e-mail is closest in meaning to', options: ['photocopied', 'recreated', 'bred', 'quoted'], a: 1, cue: 'Our engineers have reproduced the problem', lv: 'C1',
              explain: '"reproduced the problem" = làm cho lỗi xảy ra lại để nghiên cứu → "recreated" (tái tạo). "photocopied" (sao chụp), "bred" (gây giống) và "quoted" (trích dẫn) không hợp nghĩa với "the problem".' }
          ] } ] },
        { title: 'Article', lv: 'B2', text:
`Ironwell Plant Cuts Defects by Half
By Marguerite Oyelaran

STONEHAVEN (March 18) – Ironwell Components, a maker of metal brackets used in commercial shelving, announced on Monday that defects at its Stonehaven plant fell by 52 percent last year. —[1]— The company credits the improvement to a quality program launched by plant director Ismail Torgersen, in which every machine operator can halt the assembly line when something looks wrong.

"At first, managers worried that stoppages would slow production," Mr. Torgersen said. "The opposite happened." —[2]— Because problems are now caught within minutes rather than at the end of a shift, fewer faulty parts have to be scrapped, and total output rose by 6 percent.

Operators also receive short weekly training sessions on measuring tools and reading inspection charts. —[3]— The sessions were designed with help from Redfern Technical College, which has since asked to use Ironwell's materials in its own manufacturing course.

Ironwell plans to extend the program to its two other plants by the end of next year. —[4]—`,
          groups: [ { type: 'mcq', instr: 'Questions 156-158 refer to the following article.', items: [
            { n: 156, q: 'What is the article mainly about?', options: ['The inauguration of a new production facility', 'A reduction in orders for metal shelving', 'A university course for machine operators', 'A factory\'s method for improving product quality'], a: 3, cue: 'defects at its Stonehaven plant fell by 52 percent last year', lv: 'B1',
              explain: 'Bài báo nói nhà máy giảm 52% sản phẩm lỗi nhờ chương trình chất lượng cho phép công nhân dừng dây chuyền → phương pháp cải thiện chất lượng. Không có nhà máy mới; trường cao đẳng chỉ là chi tiết phụ; không nhắc đến nhu cầu giảm.' },
            { n: 157, q: 'What is indicated about Ironwell\'s quality program?', options: ['It requires managers to approve every stoppage.', 'It was copied from a Redfern Technical College course.', 'It has helped increase the plant\'s output.', 'It was introduced at all three plants last year.'], a: 2, cue: 'total output rose by 6 percent', lv: 'B2',
              explain: 'Vì lỗi được phát hiện sớm, ít chi tiết hỏng phải loại bỏ và "total output rose by 6 percent" → chương trình giúp tăng sản lượng. Chính công nhân được dừng dây chuyền (không cần quản lý duyệt); trường là bên nhờ dùng tài liệu của Ironwell; chương trình mới mở rộng sang hai nhà máy khác vào năm sau.' },
            { n: 158, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Each session lasts only twenty minutes."', options: ['[1]', '[2]', '[3]', '[4]'], a: 2, cue: 'short weekly training sessions', lv: 'B2',
              explain: 'Câu cần chèn nói về một buổi huấn luyện ("Each session") nên phải đứng ngay sau câu "short weekly training sessions", trước câu "The sessions were designed ..." → vị trí [3]. Các vị trí [1], [2] và [4] nói về số lỗi, kết quả sản lượng và kế hoạch mở rộng nên chưa có "session" để nhắc tới.' }
          ] } ] },
        { title: 'Invoice', lv: 'B2', text:
`MARLOWE FREIGHT SERVICES
Invoice no. 20917 | Date: August 14
Bill to: Calloway Bicycle Works, 88 Tanner Row, Ellisburg
Payment due: September 13

Description | Amount
Pallet shipment, Ellisburg to Port Tolliver (6 pallets at $85.00) | $510.00
Fuel surcharge (6 percent of shipment charge) | $30.60
Customs documentation | $45.00
Temporary storage (6 pallets x 2 days x $4.00) | $48.00

Total due | $633.60

Pay by August 24 and deduct $20.00 from the total.
A late fee of 1.5 percent per month applies to balances unpaid after the due date. To dispute any charge, contact our billing department within seven days of the invoice date.`,
          groups: [ { type: 'mcq', instr: 'Questions 159-161 refer to the following invoice.', items: [
            { n: 159, q: 'How much will Calloway Bicycle Works owe if it pays on August 22?', options: ['$613.60', '$510.00', '$653.60', '$633.60'], a: 0, cue: 'Pay by August 24 and deduct $20.00 from the total.', lv: 'B2',
              explain: 'Thanh toán ngày 22/8 là trước hạn 24/8 nên được "deduct $20.00 from the total" (trừ 20 đô khỏi tổng): 633,60 − 20 = 613,60 đô. 633,60 đô là số tiền nếu không được giảm; 653,60 đô là cộng thêm sai; 510,00 đô chỉ là phí vận chuyển, chưa tính các khoản khác.' },
            { n: 160, q: 'Which service is NOT included on the invoice?', options: ['Short-term storage', 'Insurance coverage', 'Document preparation', 'A fuel charge'], a: 1, cue: 'Temporary storage (6 pallets x 2 days x $4.00)', lv: 'B2',
              explain: 'Hóa đơn gồm: vận chuyển pallet, phụ phí nhiên liệu, giấy tờ hải quan (= chuẩn bị tài liệu) và lưu kho tạm thời ("Temporary storage" = short-term storage). Không có khoản nào về bảo hiểm hàng hóa nên "Insurance coverage" là đáp án.' },
            { n: 161, q: 'The word "dispute" in the invoice is closest in meaning to', options: ['settle', 'challenge', 'delay', 'explain'], a: 1, cue: 'To dispute any charge', lv: 'C1',
              explain: '"dispute any charge" = phản đối/khiếu nại một khoản phí → "challenge" (thách thức, đặt vấn đề). "settle" (thanh toán xong) trái ngược với khiếu nại; "delay" (trì hoãn) và "explain" (giải thích) không đúng nghĩa.' }
          ] } ] },
        { title: 'Online chat discussion', lv: 'B1', text:
`Dina Marchetti [10:12 A.M.]: Kwabena, a patient called saying she was billed $180 for her annual physical. Her plan should cover it fully.
Kwabena Asante [10:14 A.M.]: Let me look. Name?
Dina Marchetti [10:15 A.M.]: Helga Lindqvist.
Kwabena Asante [10:18 A.M.]: Found it. The visit was coded as diagnostic rather than preventive, so her deductible applied. That's a coding error on our side.
Hendrik Sorensen [10:19 A.M.]: Can you correct it today?
Kwabena Asante [10:21 A.M.]: I'll resubmit the claim this afternoon, but the insurer usually takes about two weeks to reprocess.
Hendrik Sorensen [10:22 A.M.]: Then please put her account on hold so she doesn't get a reminder in the meantime.
Dina Marchetti [10:23 A.M.]: I'll call her back and explain.
Kwabena Asante [10:24 A.M.]: Thanks, Dina. I'll send you the corrected claim number once it's filed.`,
          groups: [ { type: 'mcq', instr: 'Questions 162-164 refer to the following online chat discussion.', items: [
            { n: 162, q: 'Why was Ms. Lindqvist charged $180?', options: ['She asked for an additional laboratory examination.', 'Her health insurance coverage had lapsed at the time of service.', 'She failed to attend the scheduled appointment for her check‑up.', 'A visit was recorded under the wrong category.'], a: 3, cue: 'The visit was coded as diagnostic rather than preventive', lv: 'B1',
              explain: 'Ông Asante tìm ra buổi khám bị ghi là "diagnostic rather than preventive" (chẩn đoán thay vì phòng ngừa) nên bà phải trả phần khấu trừ → ghi sai loại khám. Không có thông tin về bảo hiểm hết hạn, lỡ hẹn hay xét nghiệm thêm.' },
            { n: 163, q: 'What does Mr. Sorensen ask Mr. Asante to do?', options: ['Prevent a payment reminder from being sent to a patient', 'Issue a full refund to the patient without delay', 'Examine every charge related to annual physical examinations', 'Call the insurance company directly to discuss the claim'], a: 0, cue: 'put her account on hold so she doesn\'t get a reminder', lv: 'B2',
              explain: 'Ông Sorensen yêu cầu "put her account on hold so she doesn\'t get a reminder" (tạm khóa tài khoản để bà không nhận nhắc nợ) → ngăn gửi thư nhắc thanh toán. Ông không bảo gọi hãng bảo hiểm, hoàn tiền ngay hay rà soát mọi hóa đơn khám định kỳ.' },
            { n: 164, q: 'What will Mr. Asante most likely do after he files the claim?', options: ['Notify Ms. Lindqvist about the issue.', 'Give Ms. Marchetti a reference number', 'Ask Mr. Sorensen\'s manager for approval.', 'Adjust the claim without external help.'], a: 1, cue: 'I\'ll send you the corrected claim number once it\'s filed.', lv: 'B2',
              explain: 'Sau khi nộp lại yêu cầu, ông Asante hứa sẽ gửi mã số yêu cầu đã chỉnh sửa cho cô Marchetti, vì cô ấy cần thông tin này để liên lạc với bệnh nhân. Các phương án khác không phản ánh nội dung lời hứa trong đoạn văn.' }
          ] } ] },
        { title: 'Letter', lv: 'B2', text:
`Harrowgate Property Group
14 Quay Street, Aldermoor

April 9
Mr. Desmond Okonkwo
27 Fenwick Lane
Aldermoor

Dear Mr. Okonkwo,

Thank you for your inquiry about the commercial unit at 5 Candle Row. —[1]— The unit has 85 square meters of ground-floor space, a rear loading entrance, and two parking spaces. The monthly rent is $2,400, and a three-year lease is required.

I understand that you are opening a bakery, and I believe the location is well suited to your needs. —[2]— The unit was previously used as a café, so the plumbing and ventilation are already in place, which could save you considerable renovation costs. —[3]—

I would be happy to arrange a viewing at your convenience. Several other parties have expressed interest, so I encourage you to contact me soon. —[4]— You can reach me at 555-0172.

Sincerely,
Lucia Moretti
Leasing Agent`,
          groups: [ { type: 'mcq', instr: 'Questions 165-167 refer to the following letter.', items: [
            { n: 165, q: 'What is the purpose of the letter?', options: ['To provide details about a property available for lease', 'To request payment of overdue rent', 'To announce a change in rental rates', 'To ask for a reference for a tenant'], a: 0, cue: 'Thank you for your inquiry about the commercial unit at 5 Candle Row.', lv: 'B1',
              explain: 'Thư mở đầu bằng cảm ơn về yêu cầu tìm hiểu mặt bằng thương mại, rồi mô tả diện tích, tiền thuê và thời hạn hợp đồng → cung cấp thông tin về bất động sản cho thuê. Thư không đòi tiền thuê quá hạn, thông báo đổi giá hay xin giấy giới thiệu.' },
            { n: 166, q: 'What is NOT mentioned about the unit at 5 Candle Row?', options: ['It features a rear loading entrance.', 'It provides two dedicated parking spaces.', 'It is available on a one-year lease.', 'It was previously used as a café.'], a: 2, cue: 'a three-year lease is required', lv: 'B2',
              explain: 'Thư nói "a three-year lease is required" (bắt buộc thuê ba năm) → không thể thuê một năm, nên đây là điều KHÔNG đúng. Cửa đơn vị có lối bốc dỡ phía sau ("rear loading entrance"), hai chỗ đỗ xe và từng là quán cà phê.' },
            { n: 167, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "The location is two blocks from the Aldermoor train station, where thousands of commuters pass each morning."', options: ['[1]', '[2]', '[3]', '[4]'], a: 1, cue: 'I believe the location is well suited to your needs.', lv: 'C1',
              explain: 'Câu cần chèn giải thích vì sao "the location is well suited" (vị trí phù hợp) với tiệm bánh: gần ga tàu đông người đi làm → vị trí [2], ngay sau câu nhận xét về vị trí. [1] đứng trước phần mô tả diện tích, [3] đã nói về chi phí cải tạo, [4] nói về việc liên hệ xem nhà.' }
          ] } ] },
        { title: 'Memo', lv: 'B2', text:
`MEMO
To: All Department Managers
From: Sabine Toivonen, Director of Human Resources
Date: January 22
Subject: Revised interview process

Beginning February 3, all hiring for positions at the Wexham office will follow a revised interview process. —[1]— The change is based on feedback from candidates and from managers who found the previous process too long.

Under the new process, candidates will complete a single half-day visit instead of three separate interviews. The visit will include a meeting with the hiring manager, a short skills exercise, and a conversation with two future teammates. —[2]— Managers should send their questions for the skills exercise to Human Resources at least five working days before each visit.

To make decisions fairly, every interviewer must complete the online scoring sheet within 24 hours of the visit. —[3]— Candidates who have not been scored will not be considered by the hiring committee. We will also begin sending every candidate a written update within three business days of the visit, whether or not he or she is selected. —[4]—

A training session on the new process will be held on January 29 at 2:00 P.M. in Conference Room B. Attendance is required for any manager who expects to hire during the first quarter.`,
          groups: [ { type: 'mcq', instr: 'Questions 168-171 refer to the following memo.', items: [
            { n: 168, q: 'What is the purpose of the memo?', options: ['To recruit interviewers for a skills test', 'To report the results of a candidate survey', 'To introduce a new human resources director', 'To announce a new hiring procedure'], a: 3, cue: 'all hiring for positions at the Wexham office will follow a revised interview process', lv: 'B1',
              explain: 'Memo thông báo từ 3/2 mọi đợt tuyển dụng tại văn phòng Wexham theo quy trình phỏng vấn sửa đổi → công bố quy trình tuyển dụng mới. Không có việc tuyển người phỏng vấn, báo cáo khảo sát hay giới thiệu giám đốc nhân sự mới.' },
            { n: 169, q: 'What are managers asked to do before each candidate visit?', options: ['Submit questions for an exercise', 'Attend a training session', 'Send the candidate a written update', 'Complete an online scoring sheet'], a: 0, cue: 'send their questions for the skills exercise to Human Resources at least five working days before each visit', lv: 'B2',
              explain: 'Quản lý phải gửi câu hỏi cho bài tập kỹ năng cho phòng nhân sự trước mỗi buổi ít nhất 5 ngày làm việc. Phiếu chấm điểm phải nộp trong 24 giờ SAU buổi phỏng vấn; thư cập nhật gửi sau buổi gặp; buổi tập huấn tổ chức ngày 29/1, không phải trước từng buổi.' },
            { n: 170, q: 'What is suggested about the previous interview process?', options: ['It was conducted solely at the Wexham site.', 'It excluded any meeting with the hiring manager.', 'It required candidates to make more than one trip.', 'It lacked an official scoring system for candidates.'], a: 2, cue: 'instead of three separate interviews', lv: 'C1',
              explain: 'Quy trình mới chỉ cần một buổi nửa ngày "instead of three separate interviews" (thay cho ba buổi phỏng vấn riêng) → trước đây ứng viên phải đến nhiều lần. Memo không nói trước đây không có quản lý tuyển dụng, chỉ áp dụng ở Wexham hay không có chấm điểm.' },
            { n: 171, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Previously, some candidates waited as long as three weeks to hear anything after their visit."', options: ['[1]', '[2]', '[3]', '[4]'], a: 3, cue: 'We will also begin sending every candidate a written update within three business days', lv: 'B2',
              explain: 'Câu cần chèn ("Previously ...") đối chiếu quá khứ với thay đổi mới, nên đứng ngay sau cam kết gửi thư cập nhật trong 3 ngày làm việc → vị trí [4]. Các vị trí [1], [2] và [3] nói về quy trình chung, nội dung buổi phỏng vấn và chấm điểm, không có chỗ để so sánh thời gian chờ.' }
          ] } ] },
        { title: 'Article', lv: 'B2', text:
`Lantern Festival Returns to Mistral Bay
By Corinne Aldana, Travel Desk

MISTRAL BAY (September 4) – After a two-year break, the Mistral Bay Lantern Festival will return this October 17–19, and organizers expect the largest crowds in the event's history. —[1]— The festival, which began in 1987 as a small gathering of local fishing families, now attracts visitors from more than twenty countries.

This year's program includes a lantern parade along the harbor on Friday evening, a night market with more than eighty food stalls, and workshops where visitors can learn to build their own paper lanterns. —[2]— Tickets for the workshops cost $15 and must be reserved in advance at the festival's Web site. Entry to the parade and the market is free.

Because hotel rooms in the area tend to fill early, the tourism board is encouraging visitors to consider staying in neighboring towns such as Corvale, which is a 20-minute ferry ride away. —[3]— Extra ferries will run until midnight on all three festival nights.

Festival director Pilar Nakamura said that volunteers are still needed. "We have been overwhelmed by the response, but we could use another fifty people to help guide visitors," she said. —[4]—`,
          groups: [ { type: 'mcq', instr: 'Questions 172-175 refer to the following article.', items: [
            { n: 172, q: 'What is mentioned about the Mistral Bay Lantern Festival?', options: ['It has taken place every year since 1987.', 'It is expected to attract record attendance.', 'It is free for all visitors.', 'It is held in several towns.'], a: 1, cue: 'organizers expect the largest crowds in the event\'s history', lv: 'B1',
              explain: 'Ban tổ chức "expect the largest crowds in the event\'s history" (dự kiến đông kỷ lục) → lượng khách có thể cao nhất từ trước đến nay. Lễ hội có gián đoạn hai năm nên không diễn ra liên tục; hội thảo thu phí 15 đô; lễ hội diễn ra ở Mistral Bay, chỉ khách được khuyên ở các thị trấn lân cận.' },
            { n: 173, q: 'What is indicated about the workshops?', options: ['Participants must book places ahead of time.', 'They are free of charge.', 'They are held on Friday evening.', 'They teach visitors to cook local dishes.'], a: 0, cue: 'must be reserved in advance', lv: 'B2',
              explain: 'Vé hội thảo phải "reserved in advance" (đặt trước) và giá 15 đô, không miễn phí. Chỉ cuộc diễu hành đèn lồng diễn ra tối thứ Sáu, và hội thảo dạy làm đèn lồng giấy chứ không dạy nấu ăn.' },
            { n: 174, q: 'The word "guide" in the article is closest in meaning to', options: ['teach', 'publish', 'direct', 'follow'], a: 2, cue: 'could use another fifty people to help guide visitors', lv: 'B2',
              explain: '"help guide visitors" = giúp hướng dẫn, chỉ đường cho khách → "direct" (chỉ dẫn). "teach" (dạy), "publish" (xuất bản) và "follow" (đi theo) không đúng nghĩa trong ngữ cảnh tình nguyện viên hỗ trợ đám đông.' },
            { n: 175, q: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Advance ticket sales are already 40 percent higher than at this point two years ago."', options: ['[1]', '[2]', '[3]', '[4]'], a: 0, cue: 'organizers expect the largest crowds in the event\'s history', lv: 'C1',
              explain: 'Câu cần chèn đưa bằng chứng cho dự đoán "expect the largest crowds" → vị trí [1], ngay sau câu đó. [2] và [3] nói về chương trình và nơi ở; [4] nói về tình nguyện viên nên không phù hợp với dữ liệu bán vé.' }
          ] } ] },
        { title: 'E-mail and Schedule', lv: 'B2', text:
`To: Dispatch Team
From: Gerhard Lindqvist, Operations Manager
Date: November 3
Subject: Holiday delivery schedule

Team,

Because of expected increases in volume, our regional delivery schedule will change from November 17 through December 24. Please review the attached schedule carefully. The main change is that Route C will now depart at 5:30 A.M. instead of 7:00 A.M., since retail customers on that route have asked for earlier arrivals.

We have also hired six seasonal drivers, who will begin orientation on November 10. If you are willing to serve as a mentor to one of them, please tell Ms. Abara by November 7. Mentors will receive a $150 bonus.

Gerhard

* * *

Northgate Parcel – Holiday Delivery Schedule (November 17 – December 24)

Route A – Harlow / Dunmore – departs 6:00 A.M. – Monday to Saturday
Route B – Ashby / Keldon – departs 6:30 A.M. – Monday to Friday
Route C – Penrith / Marsh End – departs 5:30 A.M. – Monday to Saturday
Route D – City center – departs 8:00 A.M. – Monday to Sunday

Note: Seasonal drivers will begin on Routes A, B, and D. All drivers must return to the depot by 7:00 P.M.`,
          groups: [ { type: 'mcq', instr: 'Questions 176-180 refer to the following e-mail and schedule.', items: [
            { n: 176, q: 'What is the purpose of the e-mail?', options: ['To ask drivers to submit their preferred vacation periods.', 'To present the rollout plan for a new route‑planning system.', 'To inform management about a recent drop in order volumes.', 'To announce a temporary change in delivery operations'], a: 3, cue: 'our regional delivery schedule will change from November 17 through December 24', lv: 'B1',
              explain: 'E-mail báo lịch giao hàng khu vực sẽ thay đổi từ 17/11 đến 24/12 → thông báo thay đổi hoạt động giao hàng có thời hạn. Không có yêu cầu ngày nghỉ, hệ thống lập tuyến mới hay sự sụt giảm đơn hàng.' },
            { n: 177, q: 'Which area will receive deliveries earlier than before?', options: ['Harlow / Dunmore', 'Ashby / Keldon', 'Penrith / Marsh End', 'City center'], a: 2, cue: 'Route C will now depart at 5:30 A.M. instead of 7:00 A.M.', lv: 'B2',
              explain: 'E-mail nói Tuyến C sẽ xuất phát sớm hơn (5:30 thay vì 7:00); lịch trình cho biết Tuyến C phục vụ "Penrith / Marsh End" → khu vực đó nhận hàng sớm hơn. Các khu vực còn lại thuộc Tuyến A, B và D, không đổi giờ.' },
            { n: 178, q: 'What is indicated about Route D?', options: ['It departs earlier than all other routes.', 'It operates seven days a week.', 'It is limited to weekdays.', 'It serves only retail customers.'], a: 1, cue: 'Route D – City center – departs 8:00 A.M. – Monday to Sunday', lv: 'B1',
              explain: 'Lịch ghi Tuyến D chạy "Monday to Sunday" → bảy ngày một tuần. Tuyến D xuất phát lúc 8:00, muộn nhất (không phải sớm nhất); tuyến chỉ chạy các ngày trong tuần là Tuyến B; không có thông tin tuyến D chỉ phục vụ cửa hàng bán lẻ.' },
            { n: 179, q: 'What should drivers who want to be mentors do?', options: ['Attend orientation on November 10', 'Notify Ms. Abara by November 7', 'Submit a request to Mr. Lindqvist on November 17', 'Return to the depot by 7:00 P.M.'], a: 1, cue: 'please tell Ms. Abara by November 7', lv: 'B2',
              explain: 'E-mail nói tài xế muốn làm người hướng dẫn "please tell Ms. Abara by November 7" → báo cho cô Abara trước 7/11. Buổi định hướng ngày 10/11 là dành cho tài xế mới; 17/11 chỉ là ngày áp dụng lịch mới; 7 giờ tối là giờ về kho.' },
            { n: 180, q: 'Which route will seasonal drivers most likely NOT be assigned to at first?', options: ['Route A', 'Route B', 'Route D', 'Route C'], a: 3, cue: 'Seasonal drivers will begin on Routes A, B, and D.', lv: 'C1',
              explain: 'Lịch ghi tài xế thời vụ "will begin on Routes A, B, and D" → ban đầu họ không được phân vào Tuyến C, tuyến có giờ xuất phát sớm nhất (5:30) và vừa bị đổi giờ. Tuyến A, B và D đều nằm trong danh sách được phân công.' }
          ] } ] },
        { title: 'Web page, Online review and E-mail', lv: 'B2', text:
`The Alderbrook Hotel – Meeting and Event Packages

Host your next company event at the Alderbrook Hotel, in the heart of Wexcombe's business district.

Executive Package ($45 per person): meeting room, projector and screen, wireless internet, and morning coffee service.
Premier Package ($68 per person): everything in the Executive Package plus a three-course lunch and afternoon refreshments.
Celebration Package ($92 per person): a private dining room, a four-course dinner, and a live musician.

Groups of 20 or more receive 10 percent off. Cancellations made at least 14 days before the event are fully refundable.

* * *

Reviewed by Camila Ortega – November 12 – 4 out of 5 stars

Our firm held its annual planning day here last month with 25 staff members. The room was spacious, the Wi-Fi never dropped, and the lunch was excellent. Our only complaint was that the projector bulb failed during the morning session and took twenty minutes to replace. The events coordinator, Mr. Shimizu, apologized and offered a complimentary dessert platter, which was a nice gesture. I would book again.

* * *

To: Camila Ortega
From: Kenji Shimizu, Events Coordinator
Date: November 14
Subject: Your review

Dear Ms. Ortega,

Thank you for your kind review. I am sorry that the projector problem disrupted your session. We have since replaced all projectors in our meeting rooms. As a thank-you for your feedback, we would like to offer your firm a 15 percent discount on your next event, valid through March 31. Please note that this offer cannot be combined with the group discount.`,
          groups: [ { type: 'mcq', instr: 'Questions 181-185 refer to the following Web page, online review, and e-mail.', items: [
            { n: 181, q: 'Which package did Ms. Ortega\'s firm most likely book?', options: ['The Celebration Package', 'The Executive Package', 'The Premier Package', 'A customized package'], a: 2, cue: 'the lunch was excellent', lv: 'B2',
              explain: 'Công ty cô Ortega khen "the lunch was excellent" (bữa trưa tuyệt vời) trong một ngày họp → gói có bữa trưa là Premier ($68). Gói Executive chỉ có cà phê sáng; gói Celebration có bữa tối và nhạc sống; bài đánh giá không nhắc đến gói tùy chỉnh.' },
            { n: 182, q: 'How much did the firm most likely pay per person?', options: ['$61.20', '$45.00', '$68.00', '$82.80'], a: 0, cue: 'Groups of 20 or more receive 10 percent off.', lv: 'C1',
              explain: 'Gói Premier giá 68 đô; nhóm 25 người (từ 20 trở lên) được giảm 10% → 68 × 0,9 = 61,20 đô. 45 đô là giá gói Executive; 68 đô là giá chưa giảm; 82,80 đô là giá gói Celebration sau giảm, không phải gói họ chọn.' },
            { n: 183, q: 'The word "disrupted" in the e-mail is closest in meaning to', options: ['criticized', 'canceled', 'postponed', 'interrupted'], a: 3, cue: 'the projector problem disrupted your session', lv: 'B2',
              explain: '"disrupted your session" = làm gián đoạn buổi họp (bóng đèn máy chiếu hỏng và mất 20 phút để thay) → "interrupted". Buổi họp không bị hủy ("canceled"), hoãn ("postponed") hay bị chỉ trích ("criticized").' },
            { n: 184, q: 'What does Mr. Shimizu offer in his e-mail?', options: ['A free dessert platter', 'A refund of the original fee', 'An upgrade to a larger room', 'A discount on a future event'], a: 3, cue: 'we would like to offer your firm a 15 percent discount on your next event', lv: 'B1',
              explain: 'Trong e-mail, ông Shimizu đề nghị giảm 15% cho sự kiện kế tiếp ("a 15 percent discount on your next event"). Đĩa tráng miệng miễn phí đã được tặng ngay tại buổi họp (nêu trong bài đánh giá); không có hoàn tiền hay nâng cấp phòng.' },
            { n: 185, q: 'What is NOT indicated about the Alderbrook Hotel?', options: ['It has several locations in Wexcombe.', 'It offers refunds under certain conditions.', 'It provides live entertainment in one package.', 'It has replaced the projectors in its meeting rooms.'], a: 0, cue: 'in the heart of Wexcombe\'s business district', lv: 'B2',
              explain: 'Trang web chỉ nói khách sạn nằm "in the heart of Wexcombe\'s business district" (một địa điểm), không nói có nhiều cơ sở. Các ý còn lại đều có: đã thay toàn bộ máy chiếu, hoàn tiền nếu hủy trước 14 ngày, gói Celebration có nhạc sống.' }
          ] } ] },
        { title: 'Job posting and E-mails', lv: 'B2', text:
`Seabright Medical Supply – Job Opening: Inventory Coordinator

Seabright Medical Supply, a distributor of hospital equipment, seeks an Inventory Coordinator for its Dunmore warehouse.

Responsibilities: track incoming and outgoing stock, prepare weekly reports, and supervise a team of four warehouse associates.
Requirements: at least three years of warehouse or logistics experience; proficiency with inventory software; a valid forklift certificate (training can be provided for the right candidate).
Salary: $52,000–$58,000, depending on experience. Applications close October 31.
To apply, send a résumé and cover letter to Ms. Lorraine Beck, HR Manager.

* * *

To: Lorraine Beck
From: Tobias Ngata
Date: October 24
Subject: Inventory Coordinator application

Dear Ms. Beck,

I am writing to apply for the Inventory Coordinator position. For the past four years I have worked at Pinecrest Distribution, where I manage stock records using the Stockwise system and lead a team of three. I do not currently hold a forklift certificate, but I would be glad to complete the training. My résumé and cover letter are attached. I am available for an interview any weekday after 3:00 P.M.

* * *

To: Tobias Ngata
From: Lorraine Beck
Date: October 28
Subject: Interview

Dear Mr. Ngata,

Thank you for applying. We would like to invite you to interview on Tuesday, November 4, at 3:30 P.M. at our Dunmore warehouse. Please bring two references. You will also be asked to take a short test using our inventory software.`,
          groups: [ { type: 'mcq', instr: 'Questions 186-190 refer to the following job posting and e-mails.', items: [
            { n: 186, q: 'What is indicated about the Inventory Coordinator position?', options: ['The role offers flexible working hours.', 'It involves supervising other employees.', 'The job demands a high school diploma.', 'The assignment is located in a corporate office.'], a: 1, cue: 'supervise a team of four warehouse associates', lv: 'B1',
              explain: 'Trong mô tả công việc có ghi ‘giám sát một đội gồm bốn nhân viên kho’, vì vậy vị trí này bao gồm việc quản lý người khác. Các đáp án còn lại không được nhắc tới trong mô tả.' },
            { n: 187, q: 'What requirement does Mr. Ngata say he does not currently meet?', options: ['Experience in logistics', 'Skill with inventory software', 'A forklift certificate', 'Experience leading a team'], a: 2, cue: 'I do not currently hold a forklift certificate', lv: 'B1',
              explain: 'Ông Ngata viết "I do not currently hold a forklift certificate" (hiện chưa có chứng chỉ xe nâng) → yêu cầu ông chưa đáp ứng. Ông đã có 4 năm kinh nghiệm, dùng hệ thống Stockwise và đang dẫn dắt một nhóm.' },
            { n: 188, q: 'What is suggested about Mr. Ngata?', options: ['He has more experience than the minimum required.', 'He currently works at Seabright Medical Supply.', 'He applied after the deadline.', 'He earns less than $52,000.'], a: 0, cue: 'at least three years of warehouse or logistics experience', lv: 'C1',
              explain: 'Tin tuyển dụng yêu cầu "at least three years" kinh nghiệm, còn ông Ngata đã làm "the past four years" → vượt mức tối thiểu. Ông làm ở Pinecrest Distribution; ông nộp ngày 24/10, trước hạn 31/10; thu nhập hiện tại của ông không được nêu.' },
            { n: 189, q: 'In the application e-mail, the word "hold" is closest in meaning to', options: ['contain', 'possess', 'carry', 'grasp'], a: 1, cue: 'I do not currently hold a forklift certificate', lv: 'C1',
              explain: '"hold a certificate" = có chứng chỉ → "possess" (sở hữu). "carry" (mang), "contain" (chứa đựng) và "grasp" (nắm chặt) chỉ mang nghĩa vật lý, không hợp với "certificate".' },
            { n: 190, q: 'What will Mr. Ngata be asked to do on November 4?', options: ['Operate a forklift', 'Supervise warehouse associates', 'Submit a cover letter', 'Demonstrate his skills with a software program'], a: 3, cue: 'You will also be asked to take a short test using our inventory software.', lv: 'B2',
              explain: 'Cô Beck viết "take a short test using our inventory software" (làm bài kiểm tra ngắn bằng phần mềm quản lý kho) → thể hiện kỹ năng dùng phần mềm. Không nhắc đến lái xe nâng hay giám sát nhân viên; hồ sơ và thư xin việc ông đã gửi kèm e-mail.' }
          ] } ] },
        { title: 'Notice and E-mail', lv: 'B2', text:
`Tollgate Bank – Notice of Fee Changes

Effective January 1, the following changes will apply to Everyday Checking accounts:
• Monthly maintenance fee: $8 (was $5). The fee is waived if you keep a minimum daily balance of $1,500 or set up a direct deposit of at least $500 per month.
• Out-of-network ATM withdrawals: $2.50 each (was $3.00).
• Paper statements: $3 per month. Customers who switch to electronic statements before December 15 will not be charged.
• Overdraft protection transfers: no change ($10 per transfer).
Questions? Call 555-0133 or visit any branch.

* * *

To: Customer Service
From: Yvonne Castellanos
Date: December 2
Subject: Fee notice

Hello,

I received your notice about the changes to my Everyday Checking account. My balance usually falls to about $900 near the end of each month, but I receive a monthly paycheck of $2,100 by direct deposit, so I think I will not have to pay the maintenance fee. Could you confirm that? Also, I still receive paper statements because I do not have a home computer. Is there any way to avoid the new charge?

Thank you,
Yvonne Castellanos`,
          groups: [ { type: 'mcq', instr: 'Questions 191-195 refer to the following notice and e-mail.', items: [
            { n: 191, q: 'What is the purpose of the notice?', options: ['To announce a new branch location', 'To promote a savings account', 'To describe upcoming changes to account fees', 'To explain how to open a checking account'], a: 2, cue: 'the following changes will apply to Everyday Checking accounts', lv: 'B1',
              explain: 'Thông báo liệt kê các thay đổi phí áp dụng cho tài khoản Everyday Checking từ 1/1 → mô tả thay đổi phí sắp tới. Không có chi nhánh mới, quảng cáo tiết kiệm hay hướng dẫn mở tài khoản.' },
            { n: 192, q: 'What is indicated about out-of-network ATM withdrawals?', options: ['They will become free after December 15.', 'They are available only at branches.', 'They will cost less than they do now.', 'They are subject to a monthly limit.'], a: 2, cue: '$2.50 each (was $3.00)', lv: 'B2',
              explain: 'Phí rút tiền ATM ngoài mạng sẽ là "$2.50 each (was $3.00)" → giảm từ 3 xuống 2,5 đô. Thông báo không nói về việc miễn phí, chỉ rút tại chi nhánh hay giới hạn hằng tháng.' },
            { n: 193, q: 'Why will Ms. Castellanos most likely NOT have to pay the maintenance fee?', options: ['Her account balance regularly exceeds $1,500.', 'She now receives statements electronically.', 'She withdraws cash solely from in‑network ATMs.', 'She has a regular direct deposit of at least $500.'], a: 3, cue: 'or set up a direct deposit of at least $500 per month', lv: 'B2',
              explain: 'Phí được miễn nếu có chuyển khoản lương hằng tháng từ 500 đô; cô Castellanos nhận 2.100 đô qua "direct deposit" → đủ điều kiện. Số dư của cô chỉ khoảng 900 đô, dưới 1.500; cô vẫn nhận bản sao kê giấy; phí ATM không liên quan đến miễn phí duy trì tài khoản.' },
            { n: 194, q: 'The word "waived" in the notice is closest in meaning to', options: ['canceled', 'delayed', 'reduced', 'recorded'], a: 0, cue: 'The fee is waived if you keep a minimum daily balance', lv: 'C1',
              explain: '"The fee is waived if ..." = khoản phí được bỏ/miễn khi đủ điều kiện → "canceled" (hủy bỏ). "delayed" (trì hoãn), "reduced" (giảm bớt, chưa miễn hết) và "recorded" (ghi lại) không đúng nghĩa.' },
            { n: 195, q: 'What could Ms. Castellanos do to avoid the new paper statement fee?', options: ['Visit a branch on February 1', 'Switch to electronic statements by December 15', 'Increase her minimum daily balance to $2,000', 'Call the bank on January 15'], a: 1, cue: 'Customers who switch to electronic statements before December 15 will not be charged.', lv: 'B2',
              explain: 'Thông báo nói khách chuyển sang sao kê điện tử trước 15/12 sẽ không bị tính phí; e-mail gửi ngày 2/12 nên cô còn kịp. Đến chi nhánh ngày 1/2, tăng số dư tối thiểu (chỉ liên quan phí duy trì) hay gọi điện ngày 15/1 (đã quá hạn 15/12) không giúp tránh phí này.' }
          ] } ] },
        { title: 'Web page, E-mails', lv: 'B2', text:
`FOR RENT – Maple Court Apartments, Brightwater

Spacious one- and two-bedroom apartments available now, close to the Brightwater commuter rail station and Cedar Park.
• One-bedroom: $1,350 per month (650 sq. ft.)
• Two-bedroom: $1,780 per month (900 sq. ft.)
All units include in-unit laundry and a covered parking space. Pets under 20 kilograms are welcome with a one-time $300 pet fee. Utilities are not included. Tours are available weekdays from 10:00 A.M. to 5:00 P.M.; weekend tours by appointment only. Contact Ravi Chaudhary, Property Manager, at 555-0190.

* * *

To: Ravi Chaudhary
From: Elin Johansson
Date: May 6
Subject: Two-bedroom inquiry

Dear Mr. Chaudhary,

I saw your listing for the two-bedroom apartment. My partner and I would like to move in by July 1. We have one dog, a 15-kilogram terrier. Is the one-time pet fee refundable? Also, because we both work during the week, would it be possible to view the apartment on a Saturday?

Best regards,
Elin Johansson

* * *

To: Elin Johansson
From: Ravi Chaudhary
Date: May 7
Subject: RE: Two-bedroom inquiry

Dear Ms. Johansson,

Thank you for your interest. The pet fee is not refundable. I can show you the apartment on Saturday, May 10, at 11:00 A.M. A rental application with a $40 fee is required; if you bring a completed form to the tour, we can process it by Monday.`,
          groups: [ { type: 'mcq', instr: 'Questions 196-200 refer to the following Web page and e-mails.', items: [
            { n: 196, q: 'What is indicated about the apartments at Maple Court?', options: ['They are all furnished.', 'Each one comes with a parking space.', 'Their rent includes utilities.', 'They are available only to families.'], a: 1, cue: 'All units include in-unit laundry and a covered parking space.', lv: 'B1',
              explain: 'Tin cho thuê nêu "All units include in-unit laundry and a covered parking space" → mỗi căn đều có chỗ đỗ xe có mái che. Tin cho biết rõ tiền điện nước không bao gồm ("Utilities are not included"); không nói có nội thất hay chỉ cho gia đình thuê.' },
            { n: 197, q: 'Why does Ms. Johansson ask about a Saturday visit?', options: ['She works on weekdays.', 'The apartment is closed during the week.', 'Her partner lives out of town.', 'She wants to move in on a weekend.'], a: 0, cue: 'because we both work during the week', lv: 'B2',
              explain: 'Cô viết "because we both work during the week" (cả hai đều đi làm trong tuần) nên muốn xem nhà vào thứ Bảy. Tin nói căn hộ mở tham quan các ngày trong tuần; không có chi tiết về việc bạn đời ở xa hay chuyển vào cuối tuần.' },
            { n: 198, q: 'What is suggested about Ms. Johansson\'s dog?', options: ['It requires a special leash for safety.', 'It must be registered with the city annually.', 'It qualifies under the building\'s weight limit.', 'It must have a current vaccination record.'], a: 2, cue: 'Pets under 20 kilograms are welcome', lv: 'C1',
              explain: 'Chó của cô nặng 15 kg ("a 15-kilogram terrier"), dưới giới hạn "under 20 kilograms" trong tin cho thuê → đủ điều kiện nuôi. Không có thông tin về dây xích đặc biệt, đăng ký hằng năm với thành phố hay giấy tiêm phòng (chỉ có phí một lần $300).' },
            { n: 199, q: 'In the second e-mail, the word "process" is closest in meaning to', options: ['prepare', 'improve', 'produce', 'handle'], a: 3, cue: 'we can process it by Monday', lv: 'B2',
              explain: '"process it" = xử lý đơn thuê → "handle" (giải quyết, xử lý). "improve" (cải thiện), "produce" (sản xuất) và "prepare" (chuẩn bị) không đúng nghĩa khi nói về hồ sơ đăng ký.' },
            { n: 200, q: 'What will the monthly rent most likely be for the apartment Ms. Johansson will visit?', options: ['$1,350', '$1,480', '$2,080', '$1,780'], a: 3, cue: 'Two-bedroom: $1,780 per month (900 sq. ft.)', lv: 'B2',
              explain: 'Cô Johansson hỏi căn hai phòng ngủ và ông Chaudhary hẹn dẫn cô xem căn đó; tin ghi "Two-bedroom: $1,780 per month" → 1.780 đô/tháng. 1.350 đô là giá căn một phòng ngủ; 2.080 đô là 1.780 cộng phí thú cưng 300 đô (phí một lần, không phải tiền thuê hằng tháng); 1.480 đô không xuất hiện.' }
          ] } ] }
      ] }
  ] });
})(typeof self !== 'undefined' ? self : this);
