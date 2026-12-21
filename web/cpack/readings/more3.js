/* Bài đọc bổ sung đợt 2 (Muse viết, đã qua kiem-tra + đọc mẫu Claude): 0 B1 + 0 B2 + 17 C1, mỗi bài 8 câu. Nạp SAU more2.js – nối thêm vào READINGS. */
(function (g) {
  const list = g.READINGS || (g.READINGS = []);
  list.push(
    {
      "id": "a-farewell-to-the-team",
      "title": "A Farewell to the Team",
      "topic": "work",
      "level": "C1",
      "emoji": "👋",
      "summaryVi": "Email chia tay đồng nghiệp pha trộn cụm trang trọng và thành ngữ ấm áp như hit the ground running, the odd late night và by all means, cho thấy sắc thái ngôn ngữ.",
      "summaryEn": "A leaving email mixes formal good wishes with warm idioms, thanking colleagues and offering help to whoever takes over the role.",
      "text": "Dear colleagues,\n\nAfter much thought, I have decided to accept a new position elsewhere, and Friday will therefore be my last day with the team. I wanted to write properly, rather than letting the news travel by corridor, because the years I have spent here have meant a great deal to me, both professionally and personally. Please accept my sincere thanks for the support, patience and good humour with which you have put up with my questions, my enthusiasms and the odd late night when a deadline refused to move. I have not taken this decision lightly, and I hope you will forgive the mixture of gratitude and reluctance with which I write it. Leaving a team that has become, in the best sense, familiar is not something one does without a pang, however exciting the next step may be.\n\nWhen I arrived, I hoped to hit the ground running, and in truth I mostly hit the ground. It was this team that taught me how the work actually gets done: which details matter, which meetings can safely be survived with strong tea, and how to tell a genuine emergency from a merely loud one. I have learned more from watching colleagues handle difficult clients, impossible timetables and one another's bad days with grace than any training course could have taught me, and I shall carry those lessons into whatever comes next.\n\nThere are practical matters, of course, and I have tried to leave them in good order. My handover notes are in the shared folder, the outstanding cases are listed with their next steps, and I have flagged the two clients who will need particular care in the coming weeks. If anything is unclear after I have gone, by all means get in touch; I would much rather answer a question than leave a colleague to guess, and my new employer has kindly agreed that I may help with the transition for a short period. The shared drive has been tidied, passwords have been handed to the appropriate people through the proper channels, and my desk, for once, can actually be seen.\n\nI shall miss the work, but I shall miss the people more: the lunchtime debates, the rescue missions when a presentation collapsed an hour before it was due, and the quiet kindnesses that never appear in any report. Thank you for making this a place where it was possible to do good work and, on most days, to enjoy doing it. I wish the team every success in the projects ahead, and I hope our paths will cross again before too long. Please keep in touch, whether for professional advice, a reference, or simply to report that the impossible timetable has finally been defeated. I shall be cheering from a respectful distance, and I have no doubt that the team will continue to do work of which it can be proud.\n\nWith warmest regards and every good wish,\nDaniel",
      "keywords": [
        "colleagues",
        "handover",
        "outstanding",
        "transition",
        "deadline",
        "enthusiasms",
        "corridor",
        "flagged",
        "grace",
        "sincere"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Daniel is leaving to take a new job elsewhere.",
          "answer": "TRUE",
          "explain": "Anh quyết định \"accept a new position elsewhere\" và thứ Sáu là ngày làm việc cuối → TRUE."
        },
        {
          "type": "tfng",
          "q": "Daniel found the work easy from his first day.",
          "answer": "FALSE",
          "explain": "Anh đùa mình hy vọng bắt nhịp ngay nhưng \"mostly hit the ground\", và phải học từ đồng nghiệp → FALSE."
        },
        {
          "type": "tfng",
          "q": "Daniel is moving to another country for the new job.",
          "answer": "NOT GIVEN",
          "explain": "Quốc gia của công việc mới không được nhắc; email chỉ nói vị trí ở nơi khác, không đủ căn cứ về di chuyển quốc tế → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Daniel offers to answer questions after leaving.",
          "answer": "TRUE",
          "explain": "Anh mời đồng nghiệp \"by all means get in touch\" nếu điều gì chưa rõ sau khi anh đi → TRUE."
        },
        {
          "type": "mcq",
          "q": "What does \"hit the ground running\" mean here?",
          "options": [
            "Start a new job effectively from the beginning.",
            "Run away from a difficult deadline at work.",
            "Fall over in the office corridor on arrival.",
            "Arrive late on the very first day of work."
          ],
          "answer": 0,
          "explain": "Cụm này chỉ bắt đầu công việc hiệu quả ngay, điều Daniel nói mình đã hy vọng khi mới đến. (B) và (D) không phải nghĩa thành ngữ; (C) hiểu đen trò đùa tiếp theo của anh."
        },
        {
          "type": "mcq",
          "q": "What does \"the odd late night\" refer to?",
          "options": [
            "A strange night that nobody can remember clearly.",
            "An occasional evening working late.",
            "A night shift worked every single week.",
            "A party held in the office after midnight."
          ],
          "answer": 1,
          "explain": "The odd ở đây nghĩa là thỉnh thoảng, gắn với \"when a deadline refused to move\". (A) hiểu odd là kỳ lạ; (C) biến thỉnh thoảng thành hàng tuần; (D) không có tiệc nào được nhắc."
        },
        {
          "type": "mcq",
          "q": "Which phrase is the most formal in the email?",
          "options": [
            "hit the ground running, in truth",
            "survived with strong tea",
            "Please accept my sincere thanks",
            "the rescue missions at lunchtime"
          ],
          "answer": 2,
          "explain": "\"Please accept my sincere thanks\" là công thức trang trọng, khác các thành ngữ ấm áp còn lại. (A) là thành ngữ công việc; (B) là chi tiết hài hước; (D) là cách nói hình tượng thân mật."
        },
        {
          "type": "mcq",
          "q": "What practical help has Daniel left behind?",
          "options": [
            "A new employer waiting for the whole team.",
            "A promise to return to the office every Friday.",
            "Training courses for dealing with difficult clients.",
            "Handover notes and a list of outstanding cases."
          ],
          "answer": 3,
          "explain": "Anh để lại \"handover notes\" và danh sách vụ việc còn tồn đọng kèm bước tiếp theo. (B) không được hứa; (C) đảo ngược bài học từ đồng nghiệp; (A) bịa thêm về nhà tuyển dụng mới."
        }
      ]
    },
    {
      "id": "a-proposal-for-the-school-canteen",
      "title": "A Proposal for a New School Canteen",
      "topic": "work",
      "level": "C1",
      "emoji": "🍽️",
      "summaryVi": "Đề xuất của một công ty suất ăn hư cấu để vận hành căng tin trường học, chứa hai lỗ hổng: không có kế hoạch nhân sự kỳ nghỉ và ngày bắt đầu xung đột thi công.",
      "summaryEn": "A catering proposal promises fresh school meals, but it leaves holiday staffing unanswered and starts before building work in the kitchen ends.",
      "text": "BrightTray Catering is pleased to submit this proposal to operate the school canteen from the beginning of the autumn term, providing freshly prepared lunches for pupils and staff throughout the school year. Our menus are designed around seasonal vegetables, whole grains and familiar dishes presented in a way that encourages children to try unfamiliar foods without feeling that lunch has become a lesson. Ingredients will be sourced from regional suppliers wherever possible, and allergen information will be displayed clearly at the counter and shared with the school office in advance.\n\nThe proposed service includes a hot main course, a vegetarian alternative and a salad bar, together with fruit and water as standard. Meals will be cooked on the premises each morning by a team consisting of a head cook, two assistants and a supervisor responsible for ordering, hygiene records and liaison with school staff. All team members will receive training in food safety and allergen awareness before the service begins, and the supervisor will meet the school's designated contact each week to review menus, queues and any concerns raised by parents.\n\nStaffing arrangements have been costed on a term-time basis, which keeps the price of meals as low as possible during the periods when the canteen is busiest. Team members will be employed for the weeks in which pupils are in school, and their contracts will reflect that pattern. The proposal assumes that holiday clubs and other activities taking place on the site during school holidays will make their own arrangements for food, although the kitchen could in principle be made available if a separate agreement were reached at a later stage.\n\nIn preparing this proposal, we have noted the school's building programme, under which refurbishment of the kitchen and dining hall is scheduled to continue until the middle of the autumn term. Temporary cooking facilities will not be required, since our service will begin at the start of that same term and will use the refurbished kitchen from the first day of operation. We anticipate that this timetable will allow a smooth launch, with menus, staffing and deliveries all in place before pupils return.\n\nWe believe that BrightTray offers the school a reliable partnership, combining appetising food with careful management and open communication. References from other schools can be provided on request, and we would welcome the opportunity to discuss menus, pricing and service standards in more detail. Subject to agreement, we are ready to sign a contract and begin preparations immediately, so that the new canteen opens on the first day of the autumn term as proposed. We also propose a short trial period during which portion sizes, queueing times and waste levels will be monitored jointly, so that adjustments can be made on evidence rather than on first impressions alone. A brief written report will be shared with governors at the end of that period, setting out what has worked, what has not, and what changes are recommended for the following term.",
      "keywords": [
        "proposal",
        "catering",
        "allergen",
        "supervisor",
        "liaison",
        "refurbishment",
        "premises",
        "appetising",
        "contracts",
        "timetable"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The company proposes to start at the beginning of the autumn term.",
          "answer": "TRUE",
          "explain": "Đề xuất nói vận hành căng tin \"from the beginning of the autumn term\", đúng thời điểm bắt đầu được nêu → TRUE."
        },
        {
          "type": "tfng",
          "q": "The proposal includes a detailed plan for holiday staffing.",
          "answer": "FALSE",
          "explain": "Nhân sự chỉ tính theo học kỳ và câu lạc bộ kỳ nghỉ phải \"make their own arrangements for food\", nên không có kế hoạch chi tiết cho kỳ nghỉ → FALSE."
        },
        {
          "type": "tfng",
          "q": "The kitchen refurbishment will finish before the service starts.",
          "answer": "FALSE",
          "explain": "Thi công kéo dài \"until the middle of the autumn term\", trong khi dịch vụ bắt đầu đầu kỳ, nên bếp chưa xong khi mở cửa → FALSE."
        },
        {
          "type": "tfng",
          "q": "Parents have already approved the proposed menus.",
          "answer": "NOT GIVEN",
          "explain": "Sự chấp thuận của phụ huynh không được nhắc; đề xuất chỉ nói sẽ xem xét lo ngại của phụ huynh trong họp hàng tuần, không đủ căn cứ kết luận → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "What is the first gap in the proposal?",
          "options": [
            "No vegetarian alternative is offered at lunch.",
            "No cover is planned for holiday activities.",
            "No allergen information will be displayed anywhere.",
            "No supervisor will be appointed to the team."
          ],
          "answer": 1,
          "explain": "Lỗ hổng thứ nhất là nhân viên chỉ làm tuần học, còn hoạt động kỳ nghỉ tự lo ăn uống, tức thiếu người bao phủ kỳ nghỉ. (A) sai vì có món chay thay thế; (C) ngược với cam kết hiển thị dị nguyên; (D) sai vì đội có giám sát viên."
        },
        {
          "type": "mcq",
          "q": "What inconsistency affects the proposed start date?",
          "options": [
            "Menus change with the seasons.",
            "Deliveries come from regional suppliers.",
            "Building work continues after the planned opening.",
            "Pupils return before staff are trained."
          ],
          "answer": 2,
          "explain": "Mâu thuẫn là cải tạo bếp tới giữa kỳ nhưng công ty hứa dùng bếp đã cải tạo \"from the first day of operation\". (A) là tính năng thực đơn; (B) là nguồn cung; (D) trái với đào tạo trước khi bắt đầu."
        },
        {
          "type": "mcq",
          "q": "Who will meet the school contact each week?",
          "options": [
            "The head cook.",
            "A parent representative.",
            "A regional supplier.",
            "The supervisor."
          ],
          "answer": 3,
          "explain": "Giám sát viên là người \"meet the school's designated contact each week\" để rà soát thực đơn và hàng chờ. (A) nấu chính không được giao việc này; (C) chỉ cung cấp nguyên liệu; (B) phụ huynh chỉ nêu lo ngại, không họp hàng tuần."
        },
        {
          "type": "mcq",
          "q": "How should a careful reader judge this proposal?",
          "options": [
            "As promising but needing answers on holidays and timing.",
            "As dishonest about its menus, ingredients and suppliers.",
            "As unsuitable because it offers salad, fruit and water.",
            "As complete and ready to sign without further questions."
          ],
          "answer": 0,
          "explain": "Đề xuất hấp dẫn về thực đơn nhưng còn hai điểm phải hỏi: nhân sự kỳ nghỉ và lịch thi công chồng chéo. (D) bỏ qua hai lỗ hổng; (B) không có bằng chứng gian dối về nguyên liệu; (C) chê đúng phần lành mạnh được đề xuất."
        }
      ]
    },
    {
      "id": "fast-fashion-and-the-long-view",
      "title": "Fast Fashion and the Long View",
      "topic": "economy",
      "level": "C1",
      "emoji": "👗",
      "summaryVi": "Bài viết tổng hợp ba góc nhìn của người sản xuất, người mua và quan chức thành phố về chi phí quần áo rẻ, để trả lời câu hỏi ai nên trả tiền xử lý rác thải.",
      "summaryEn": "A maker, a shopper and a city official each see part of the cost of cheap clothes, and together they point to shared responsibility for waste.",
      "text": "Ask who should pay for the waste created by cheap clothing, and the answer depends very much on where the person answering stands in the chain. A garment maker, a shopper and a city official each see a different part of the cost, and each can point, with some justice, to pressures created by the others. Bringing those partial views together does not produce a single culprit, but it does suggest where responsibility might fairly be shared.\n\nThe maker speaks first of margins. When retailers demand lower prices and faster delivery, the factory that insists on durable fabric, generous seam allowances and wages that allow workers to live decently risks losing the order to a competitor who insists on none of these things. From this vantage point, throwaway clothing is not primarily a failure of craftsmanship; it is the predictable outcome of a purchasing system that rewards speed and cheapness while treating durability as an optional extra that somebody else should fund.\n\nThe shopper, meanwhile, describes a different constraint. For a parent buying school clothes or a young worker dressing for a first job, a low price is not a frivolous preference but the difference between participating and being excluded. Such shoppers may dislike waste and may even repair what they can, yet the garments available to them are often designed to survive only a limited number of washes. To blame consumers alone, therefore, is to ignore how thoroughly the market has arranged their choices before they enter the shop.\n\nThe city official sees the end of the story, where discarded clothing arrives at recycling centres and landfill sites in quantities that local services must handle at public expense. Collection, sorting and disposal all cost money, and garments made from mixed fibres are particularly difficult to recycle into anything of value. From this perspective, the price paid at the till was never the full price; part of it was quietly transferred to taxpayers, who had no say in how the garment was designed or how long it was meant to last.\n\nSynthesising these accounts points towards shared, but not equal, responsibility. Producers who design for disposability should contribute to the cost of collection and recycling, retailers should be required to make durability visible rather than hiding it behind novelty, and shoppers with genuine choices can reasonably be asked to buy less and keep garments longer. The long view is simply this: a garment that is cheap because its costs have been pushed onto workers, taxpayers and the future is not cheap at all, merely invoiced to people who were not present at the sale. None of the three voices, taken alone, tells the whole story, which is precisely why the question of payment cannot be settled by pointing at the nearest pair of hands. The maker, the shopper and the official are describing one system from three positions within it, and a fair settlement must begin by acknowledging that the system, rather than any single participant, is what produces the waste.",
      "keywords": [
        "garment",
        "durability",
        "landfill",
        "disposal",
        "margins",
        "retailers",
        "disposability",
        "taxpayers",
        "synthesising",
        "craftsmanship"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The maker blames purchasing pressure for throwaway clothing.",
          "answer": "TRUE",
          "explain": "Nhà sản xuất coi quần áo dùng một lần là kết quả của hệ thống mua hàng \"rewards speed and cheapness\" → TRUE."
        },
        {
          "type": "tfng",
          "q": "Shoppers are presented as the only people responsible for waste.",
          "answer": "FALSE",
          "explain": "Bài nói \"To blame consumers alone\" là bỏ qua cách thị trường sắp xếp lựa chọn, và kết luận trách nhiệm được chia sẻ → FALSE."
        },
        {
          "type": "tfng",
          "q": "Mixed-fibre garments are easy to recycle into valuable material.",
          "answer": "FALSE",
          "explain": "Quần áo sợi pha \"particularly difficult to recycle into anything of value\", trái với phát biểu → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most shoppers would pay double for durable clothes.",
          "answer": "NOT GIVEN",
          "explain": "Mức sẵn lòng trả gấp đôi không được khảo sát; bài chỉ nói giá thấp là ràng buộc thật với nhiều người mua, không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "What constraint does the shopper describe?",
          "options": [
            "School clothes are banned from local recycling centres.",
            "Factories refuse to sell any clothes to parents.",
            "Low prices can be a necessity, not a frivolous preference.",
            "Durable garments are always available at low prices."
          ],
          "answer": 2,
          "explain": "Với phụ huynh hay lao động trẻ, giá thấp là \"the difference between participating and being excluded\". (B) không được nói; (A) bịa quy định; (D) trái với quần áo chỉ chịu ít lần giặt."
        },
        {
          "type": "mcq",
          "q": "What cost does the city official highlight?",
          "options": [
            "Designing entirely new collections every single season.",
            "Advertising fashionable clothes to young workers.",
            "Repairing worn garments in people's own homes.",
            "Collection, sorting and disposal at public expense."
          ],
          "answer": 3,
          "explain": "Quan chức thấy chi phí \"Collection, sorting and disposal\" do dịch vụ địa phương gánh. (A) thuộc nhà bán lẻ; (B) không phải chi phí rác thải; (C) là việc người mua có thể tự làm."
        },
        {
          "type": "mcq",
          "q": "How does the writer synthesise the three views?",
          "options": [
            "Responsibility is shared but not equal.",
            "Nobody at all is responsible for clothing waste.",
            "Taxpayers should pay for absolutely everything.",
            "Makers alone should be punished for the waste."
          ],
          "answer": 0,
          "explain": "Tổng hợp kết luận \"shared, but not equal, responsibility\" giữa nhà sản xuất, bán lẻ và người mua. (B) phủ nhận trách nhiệm; (C) giữ nguyên bất công hiện tại; (D) bỏ qua hai góc nhìn còn lại."
        },
        {
          "type": "mcq",
          "q": "What does the final sentence imply about cheap garments?",
          "options": [
            "They are always better value than durable clothes.",
            "Their costs are pushed onto others and the future.",
            "They should be given away free to every shopper.",
            "Their price includes every social and environmental cost."
          ],
          "answer": 1,
          "explain": "Quần áo rẻ vì chi phí bị đẩy sang \"workers, taxpayers and the future\" nên không thật sự rẻ. (A) và (D) trái lập luận; (C) không phải đề xuất của bài."
        }
      ]
    },
    {
      "id": "how-bridges-carry-weight",
      "title": "How Bridges Carry Weight",
      "topic": "science",
      "level": "C1",
      "emoji": "🌉",
      "summaryVi": "Bài viết chuyên ngành dễ tiếp cận về cách cầu chịu lực: nén, kéo, vì sao vòm, dầm và cáp hợp với các nhịp khác nhau, cùng nguyên tắc dự phòng an toàn.",
      "summaryEn": "Bridges carry weight by channelling tension and compression through arches, beams or cables, with redundancy so one failure need not be fatal.",
      "text": "Every bridge is an argument with gravity, conducted in steel, stone or concrete, and the terms of that argument are set by two opposing forces. Compression pushes material together, as a column is pushed by the roof it supports, whereas tension pulls material apart, as a rope is pulled by the load hanging from it. Some materials tolerate one force far better than the other: stone and concrete are strong when squeezed but weak when stretched, while steel cable can be pulled with enormous force and yet would buckle uselessly if asked to stand upright and push.\n\nThe simplest bridge is a beam, a horizontal plank or girder laid across a gap, and its behaviour explains why span matters so much. When weight presses down in the middle of a beam, the top surface is compressed and the bottom surface is stretched, so that a single piece of material must resist both forces at once. As the span lengthens, the bending grows rapidly, and the beam must become deeper and heavier merely to carry itself, which is why plain beams suit short crossings and become impractical, however strong the material, over wide rivers.\n\nAn arch solves the problem by changing the direction of the forces. Instead of bending across the gap, a curved arch channels the weight of the roadway outwards and downwards into its supports at either end, keeping the material of the arch mainly in compression. This is why stone, which would snap if stretched across a river, can nevertheless form bridges that stand for centuries, provided the ground at each end can resist the outward thrust. Where the banks are soft or the span is very wide, that thrust becomes a liability, and the elegance of the arch turns into an engineering problem of anchoring what wants to spread.\n\nCables take the opposite approach, exploiting tension rather than compression. In a suspension bridge, the roadway hangs from vertical cables, which transfer its weight to great main cables draped over towers, and those cables are anchored firmly into the ground at either end. Because steel is so effective in tension, cables can cross spans that no beam or arch could manage, although the resulting structure is comparatively flexible and must be stiffened against wind, which can set a long deck moving in ways that are alarming and, in extreme cases, destructive.\n\nEngineers also design for failure, a principle known as redundancy. A bridge with redundancy contains more than one path by which loads can reach the ground, so that the damage or failure of a single member does not immediately become a collapse. Inspection, maintenance and this quiet duplication of strength are less visible than towers and cables, but they are what allow a structure to age safely. A bridge, in the end, is not merely a way across; it is a carefully arranged conversation between pushing and pulling, in which every part must know which side of the argument it is on.",
      "keywords": [
        "compression",
        "tension",
        "span",
        "girder",
        "arch",
        "thrust",
        "anchored",
        "redundancy",
        "buckle",
        "stiffened"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Stone is strong in compression but weak in tension.",
          "answer": "TRUE",
          "explain": "Bài nói đá và bê tông \"strong when squeezed but weak when stretched\", tức chịu nén tốt, chịu kéo kém → TRUE."
        },
        {
          "type": "tfng",
          "q": "Plain beams are ideal for crossing very wide rivers.",
          "answer": "FALSE",
          "explain": "Dầm thường chỉ hợp nhịp ngắn và trở nên không thực tế \"over wide rivers\" vì phải sâu, nặng để tự chịu chính nó → FALSE."
        },
        {
          "type": "tfng",
          "q": "Suspension bridges need stiffening against wind.",
          "answer": "TRUE",
          "explain": "Cầu treo tương đối linh hoạt và \"must be stiffened against wind\" để mặt cầu dài không dao động nguy hiểm → TRUE."
        },
        {
          "type": "tfng",
          "q": "The longest bridge in the world uses cables.",
          "answer": "NOT GIVEN",
          "explain": "Cầu dài nhất thế giới không được nêu tên hay xếp hạng; bài chỉ nói cáp vượt được nhịp mà dầm, vòm không làm nổi → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "What happens inside a beam loaded in the middle?",
          "options": [
            "The beam becomes stronger as the span lengthens.",
            "The whole beam is pulled apart evenly.",
            "Only the supports experience any force.",
            "The top is compressed and the bottom is stretched."
          ],
          "answer": 3,
          "explain": "Khi tải ép giữa dầm, \"the top surface is compressed and the bottom surface is stretched\". (B) bỏ qua nén ở mặt trên; (C) sai vì vật liệu dầm chịu cả hai lực; (A) ngược lại, nhịp dài làm uốn tăng nhanh."
        },
        {
          "type": "mcq",
          "q": "Why does an arch suit stone construction?",
          "options": [
            "It keeps the material mainly in compression.",
            "It stretches stone across the whole wide river.",
            "It removes the need for supports at either end.",
            "It makes the bridge flexible in strong wind."
          ],
          "answer": 0,
          "explain": "Vòm dẫn lực xuống mố và giữ vật liệu \"mainly in compression\", đúng thế mạnh của đá. (C) sai vì cần đất ở hai đầu chống lực đẩy; (B) là điều đá không chịu được; (D) thuộc cầu treo cáp."
        },
        {
          "type": "mcq",
          "q": "What does redundancy mean in bridge design?",
          "options": [
            "Building two identical bridges side by side.",
            "More than one load path to the ground.",
            "Painting the structure more often than needed.",
            "Using cables instead of beams everywhere."
          ],
          "answer": 1,
          "explain": "Dự phòng là \"more than one path by which loads can reach the ground\", nên một bộ phận hỏng không sập ngay. (A) hiểu đen việc nhân đôi; (C) là bảo trì bề mặt; (D) là lựa chọn kết cấu, không phải dự phòng."
        },
        {
          "type": "mcq",
          "q": "What limits the use of arches on soft banks?",
          "options": [
            "Stone becomes weak when placed in compression.",
            "Cables cannot be attached to stone arches.",
            "The outward thrust is hard to anchor.",
            "Wind sets the long deck moving dangerously."
          ],
          "answer": 2,
          "explain": "Lực đẩy ngang trở thành gánh nặng khi bờ mềm, vì khó neo giữ \"what wants to spread\". (A) trái thế mạnh của đá; (B) không được nêu; (D) là vấn đề của cầu treo dài."
        }
      ]
    },
    {
      "id": "how-cities-forget-their-floods",
      "title": "How Cities Forget Their Floods",
      "topic": "history",
      "level": "C1",
      "emoji": "🌊",
      "summaryVi": "Bài luận đòi hỏi cao về lý do cộng đồng xây lại ở nơi dễ ngập, pha trộn đoạn phân tích trang trọng, giai thoại cá nhân và đoạn mỉa mai ngắn.",
      "summaryEn": "Communities rebuild on floodplains because memory fades, land is cheap and defences breed confidence, a pattern the essay examines in shifting styles.",
      "text": "The recurrence of settlement on floodplains, despite the availability of historical evidence concerning their inundation, constitutes a persistent problem in the relationship between collective memory and land use. Flood defences, by reducing the frequency of minor events, may inadvertently encourage denser development behind them, so that the eventual failure of protection exposes a larger population to a more catastrophic loss. Risk, in such circumstances, is not eliminated but deferred and concentrated, while the economic advantages of flat, accessible land near rivers continue to exert their quiet pressure on planners and purchasers alike.\n\nMy grandmother kept a pencil line on the kitchen wall, higher than my head when I was small, marking where the water had reached the winter before I was born. She would touch it sometimes while the kettle boiled, not dramatically, just as you might check a picture was straight, and say that the river had come in for tea and stayed for a week. The new houses at the end of her street had no such lines, of course, because nobody had told the people who bought them, and the estate agent's particulars mentioned the riverside setting in language that made it sound like a view rather than a warning.\n\nHow reassuring it is, then, to learn that the river has been tamed, that the embankment has been raised, that the whole unfortunate business belongs to a less competent past. One may build with confidence, insure with optimism and express genuine astonishment when water, that notoriously unimaginative substance, returns to precisely the place it has always occupied. The river, regrettably, has not read the brochure.\n\nBetween these styles of remembering lies the practical difficulty. Formal records preserve levels, dates and damage, but they rarely preserve fear, and it is fear, more than information, that restrains building in dangerous places. Anecdote preserves the fear but fades with the generation that felt it, especially when newcomers arrive with no reason to distrust a dry street on a sunny viewing day. Cheap land completes the forgetting, because a lower price can make an abstract risk feel like somebody else's problem, particularly to households with few alternatives.\n\nCities forget their floods, therefore, not because the evidence is unavailable but because memory has a shorter life than a mortgage. Unless the pencil line on the kitchen wall is translated into planning rules, honest disclosure and defences maintained long after the last disaster has left the news, each generation will rediscover the river's habits at full price. The water remembers the way, even when the city does not. The pencil line fades, the embankment settles, the brochure is reprinted with a brighter photograph of the same river, and the street that was once a channel is sold again as a view. Forgetting, in this sense, is not an accident that befalls a city; it is a service that the city performs for itself, repeatedly, until the water declines to cooperate.",
      "keywords": [
        "floodplains",
        "inundation",
        "defences",
        "embankment",
        "anecdote",
        "disclosure",
        "catastrophic",
        "mortgage",
        "recurrence",
        "collective"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Flood defences can encourage denser building behind them.",
          "answer": "TRUE",
          "explain": "Đê giảm ngập nhỏ nhưng \"may inadvertently encourage denser development behind them\", làm tăng dân số phơi nhiễm khi bảo vệ thất bại → TRUE."
        },
        {
          "type": "tfng",
          "q": "The grandmother's pencil line marked the height of floodwater.",
          "answer": "TRUE",
          "explain": "Vạch bút chì đánh dấu \"where the water had reached\" mùa đông trước khi người kể sinh ra → TRUE."
        },
        {
          "type": "tfng",
          "q": "New buyers were always warned clearly about flood risk.",
          "answer": "FALSE",
          "explain": "Người mua nhà mới \"nobody had told\" họ điều gì, và tờ giới thiệu biến vị trí ven sông thành cảnh đẹp thay vì cảnh báo → FALSE."
        },
        {
          "type": "tfng",
          "q": "A named city has solved its flooding permanently.",
          "answer": "NOT GIVEN",
          "explain": "Bài không nêu tên thành phố nào đã chấm dứt ngập vĩnh viễn (chỉ nói chung rằng sông có thể trở lại), nên không đủ căn cứ cho khẳng định này → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "Which paragraph is written in a formal analytical style?",
          "options": [
            "The first, about settlement and collective memory.",
            "The second, about the grandmother's kitchen wall and kettle.",
            "The third, about the supposedly tamed river and brochure.",
            "The last, about the pencil line, memory and mortgages."
          ],
          "answer": 0,
          "explain": "Đoạn đầu dùng danh hóa trang trọng như \"recurrence of settlement\" và \"collective memory\". (B) là giai thoại cá nhân; (C) mỉa mai; (D) kết luận hình tượng, không phân tích hình thức như đoạn đầu."
        },
        {
          "type": "mcq",
          "q": "What is the tone of the paragraph beginning \"How reassuring\"?",
          "options": [
            "Neutral, reporting official figures and levels.",
            "Ironic, mocking false confidence.",
            "Frightened, describing a flood happening now.",
            "Romantic, praising the riverside views warmly."
          ],
          "answer": 1,
          "explain": "Giọng mỉa mai nằm ở \"the river has been tamed\" và sông chưa đọc tờ quảng cáo. (A) không có số liệu; (C) không tả trận ngập đang xảy ra; (D) chế giễu chứ không ca ngợi cảnh sông."
        },
        {
          "type": "mcq",
          "q": "Why does anecdote fail to protect later generations?",
          "options": [
            "It is always factually inaccurate in every detail it gives.",
            "It is banned from all official planning documents and records.",
            "It fades with the generation that felt the fear.",
            "Newcomers always prefer formal written records to anecdotes."
          ],
          "answer": 2,
          "explain": "Giai thoại giữ nỗi sợ nhưng \"fades with the generation that felt it\", nhất là khi người mới đến. (A) dùng always không có căn cứ; (B) không có lệnh cấm; (D) ngược với việc người mới tin phố khô ngày nắng."
        },
        {
          "type": "mcq",
          "q": "What does the writer recommend at the end?",
          "options": [
            "Building only behind higher and higher embankments.",
            "Removing pencil lines from kitchen walls in old houses.",
            "Trusting estate agents to warn every buyer clearly.",
            "Translating memory into rules, disclosure and maintained defences."
          ],
          "answer": 3,
          "explain": "Kết luận đòi biến ký ức thành \"planning rules, honest disclosure and defences maintained\". (A) chỉ dựa vào đê là điều bị cảnh báo; (B) hiểu đen hình ảnh; (C) trái với phê bình tờ giới thiệu nhà."
        }
      ]
    },
    {
      "id": "installing-a-rainwater-system",
      "title": "Installing a Rainwater Collection System",
      "topic": "environment",
      "level": "C1",
      "emoji": "🌧️",
      "summaryVi": "Hướng dẫn chi tiết lắp bể thu nước mưa trong vườn: chọn vị trí, làm nền phẳng, nối ống dẫn, lọc, ống tràn và kiểm tra lần đầu, kèm các lưu ý an toàn.",
      "summaryEn": "Fitting a garden rainwater tank requires a level base, a filtered inlet, a safe overflow and careful checks before the water is first used.",
      "text": "Before any digging or drilling begins, choose a position for the tank that is close to a downpipe, reasonably level and accessible for cleaning, since a system that cannot be reached easily will soon be neglected. The tank should stand on a firm, flat base, such as paving slabs bedded on compacted sand, because the weight of stored water will find and exaggerate any unevenness beneath it. Leave enough space around the tank to remove the lid and inspect the interior, and keep it away from overhanging branches if possible, as fallen leaves will otherwise become a permanent burden on the filter.\n\nOnce the base is ready, the downpipe is cut at a suitable height and a diverter is fitted into the gap, with its outlet connected by a short pipe to the inlet near the top of the tank. The diverter should be installed exactly as its maker directs, with any internal screen facing the correct way, because a diverter fitted backwards may send most of the rainwater straight past the tank and into the drain. Between the diverter and the tank, fit a filter that can be removed without tools, so that grit, moss and fragments of roofing material are caught before they settle as sediment at the bottom.\n\nEvery tank also needs an overflow, and this part of the installation is too often treated as an afterthought. The overflow pipe should leave from near the top of the tank and carry excess water to a drain or to a soakaway well away from the foundations of the house, never simply onto the ground beside the tank. It should slope gently downwards along its whole length, without dips in which water can stand and freeze, and its outlet should be visible so that a blockage can be noticed before the tank backs up against the wall.\n\nWith the pipework complete, the tap near the base of the tank can be fitted, using the seals supplied and tightening the fittings firmly by hand rather than forcing them with a wrench, which may crack the plastic. A short length of hose may be attached for filling watering cans, although the tap should remain closed and checked for drips once the tank begins to fill. Rainwater collected in this way is suitable for the garden and for washing outdoor surfaces, but it must not be treated as drinking water, however clear it may appear after settling.\n\nThe first heavy rain is the real test of the installation, and it should be observed rather than assumed to have gone well. Check that water is entering through the filter, that no joint is leaking, that the overflow runs freely when the tank is full and that the base has not shifted under the increasing weight. Thereafter, clean the filter whenever the flow slows, empty sediment from the tank from time to time, and inspect the overflow before winter. A rainwater system is simple in principle, but its reliability depends entirely on these unglamorous details being attended to in the right order.",
      "keywords": [
        "downpipe",
        "diverter",
        "overflow",
        "filter",
        "sediment",
        "foundations",
        "soakaway",
        "fittings",
        "accessible",
        "blockage"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The tank should stand on a firm, flat base.",
          "answer": "TRUE",
          "explain": "Hướng dẫn yêu cầu bể đứng trên \"a firm, flat base\" vì sức nặng nước sẽ làm lộ mọi chỗ không phẳng bên dưới → TRUE."
        },
        {
          "type": "tfng",
          "q": "The overflow can safely discharge beside the tank.",
          "answer": "FALSE",
          "explain": "Ống tràn phải dẫn nước tới cống hoặc hố thấm xa nền nhà, \"never simply onto the ground beside the tank\", nên xả cạnh bể là sai → FALSE."
        },
        {
          "type": "tfng",
          "q": "Collected rainwater is safe to drink if it looks clear.",
          "answer": "FALSE",
          "explain": "Bài cảnh báo nước mưa \"must not be treated as drinking water, however clear it may appear\", nên trong trẻo không đồng nghĩa uống được → FALSE."
        },
        {
          "type": "tfng",
          "q": "A tank of this kind will pay for itself within a year.",
          "answer": "NOT GIVEN",
          "explain": "Chi phí và thời gian hoàn vốn không được bàn; hướng dẫn chỉ nói lắp đặt, lọc, tràn và bảo trì, nên không đủ căn cứ kết luận tài chính → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "What should be done before the downpipe is cut?",
          "options": [
            "The tap should be tightened firmly with a wrench.",
            "A level, accessible position and base should be prepared.",
            "The tank should be filled completely to test the overflow.",
            "Sediment should be emptied from the bottom of the tank."
          ],
          "answer": 1,
          "explain": "Bước đầu là chọn vị trí gần ống dẫn, làm nền phẳng và chừa chỗ vệ sinh trước khi cắt ống. (A) thuộc bước lắp vòi và còn bị cảnh báo không siết bằng cờ lê; (C) là kiểm tra sau lắp; (D) là bảo trì về sau."
        },
        {
          "type": "mcq",
          "q": "Why is a removable filter fitted before the tank?",
          "options": [
            "To make the water safe for drinking.",
            "To warm the stored water during the winter months.",
            "To catch grit and moss before they become sediment.",
            "To increase the water pressure at the garden tap."
          ],
          "answer": 2,
          "explain": "Lọc giữ \"grit, moss and fragments of roofing material\" trước khi chúng lắng thành cặn. (A) trái cảnh báo không uống; (B) không phải chức năng được nêu; (D) áp lực vòi không được nhắc tới."
        },
        {
          "type": "mcq",
          "q": "What may happen if a diverter is fitted backwards?",
          "options": [
            "Leaves may fall from branches overhanging the tank.",
            "The base may shift under the increasing weight of water.",
            "The plastic tap may crack when it is tightened.",
            "Most rainwater may bypass the tank."
          ],
          "answer": 3,
          "explain": "Lắp ngược bộ chia nước khiến mưa \"straight past the tank and into the drain\", tức bỏ qua bể. (B) do nền không chắc; (C) do siết vòi quá mạnh; (A) là lý do tránh cành cây treo phía trên."
        },
        {
          "type": "mcq",
          "q": "What should be checked during the first heavy rain?",
          "options": [
            "Whether water enters, joints leak and overflow runs freely.",
            "Whether neighbours approve of the tank.",
            "Whether the water tastes clear and fresh.",
            "Whether the filter can be removed with tools."
          ],
          "answer": 0,
          "explain": "Mưa lớn đầu tiên phải quan sát nước vào, rò rỉ và ống tràn: \"the overflow runs freely when the tank is full\". (B) không liên quan kỹ thuật; (C) nguy hiểm và bị cấm uống; (D) ngược yêu cầu lọc tháo không cần dụng cụ."
        }
      ]
    },
    {
      "id": "minutes-library-extension-meeting",
      "title": "Minutes of the Library Extension Meeting",
      "topic": "work",
      "level": "C1",
      "emoji": "📋",
      "summaryVi": "Biên bản họp về việc mở rộng thư viện cộng đồng, ghi các quyết định, người phụ trách và một hạng mục bị hoãn, đặc biệt ảnh hưởng tới đội sự kiện.",
      "summaryEn": "Library extension minutes record agreed decisions, named owners and one deferred item, with several changes that directly affect the events team.",
      "text": "The meeting opened with a review of the extension plans, which will add a reading room and a small events space to the rear of the community library while the existing building remains open. Although the contractor had hoped to begin with the roof, it was agreed that the foundations must be completed first, since the old drainage beneath the yard has proved less reliable than the original drawings suggested. Nadia, who is coordinating the project, will confirm the revised sequence with the contractor and circulate it to all team leaders before the end of the week.\n\nAttention then turned to the services that will be disrupted while building work continues. It was decided that the children's story sessions, which currently meet in the main hall on Tuesday mornings, will move to the school hall across the road for the duration of the works, and Priya from the events team accepted responsibility for booking that hall and informing families. The Saturday craft club, by contrast, will pause entirely, because its materials cannot be stored safely while the rear rooms are stripped out, and no suitable alternative venue could be found at short notice.\n\nSeveral operational decisions were also recorded. Opening hours will remain unchanged, although the reading room will close earlier on weekday evenings so that noisy work can be scheduled after most readers have left. Tom will supervise the temporary shelving in the entrance area, ensuring that reserved books remain accessible, while Ana will monitor the budget and report any overspend to the committee before further orders are placed. Volunteers who usually staff the welcome desk will be redeployed to help visitors find their way around the hoardings.\n\nOne item was deferred after lengthy discussion. The proposal for a small cafe corner in the new extension attracted support, but members could not agree on whether it should be run by volunteers or leased to a local business, and the question of who would clean and maintain the equipment remained unresolved. It was therefore agreed that the cafe decision would return to the next meeting, once Ana has prepared a comparison of the two models and their likely costs over a full year.\n\nThe meeting closed by confirming the actions that affect each team. Priya will book the school hall and notify families about the story sessions, Tom will organise the temporary shelving, and Nadia will circulate the contractor's revised sequence. Members were reminded that the craft club pause should be announced sensitively, since several families rely on it, and that any further disruption to events must be agreed with the events team before it is announced publicly. Members also agreed that signs at the entrance should explain the changes in plain language, since many visitors arrive without having seen earlier announcements and should not have to guess which rooms remain available.",
      "keywords": [
        "extension",
        "contractor",
        "deferred",
        "redeployed",
        "hoardings",
        "overspend",
        "venue",
        "circulate",
        "disrupted",
        "foundations"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The library will close completely during the building work.",
          "answer": "FALSE",
          "explain": "Biên bản nói tòa nhà hiện tại \"remains open\" trong lúc thi công và giờ mở cửa không đổi, nên thư viện không đóng cửa hoàn toàn → FALSE."
        },
        {
          "type": "tfng",
          "q": "Children's story sessions will move to a school hall.",
          "answer": "TRUE",
          "explain": "Quyết định ghi rõ buổi kể chuyện \"will move to the school hall across the road\" trong thời gian thi công → TRUE."
        },
        {
          "type": "tfng",
          "q": "The cafe corner will be run by volunteers.",
          "answer": "NOT GIVEN",
          "explain": "Vấn đề quán cà phê bị hoãn vì chưa thống nhất \"whether it should be run by volunteers or leased\", nên chưa thể kết luận mô hình nào được chọn → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The Saturday craft club will continue in another venue.",
          "answer": "FALSE",
          "explain": "Câu lạc bộ thủ công \"will pause entirely\" vì không tìm được địa điểm thay thế phù hợp, trái với phát biểu → FALSE."
        },
        {
          "type": "mcq",
          "q": "Which decision most directly affects the events team?",
          "options": [
            "Tom supervising temporary shelving.",
            "Ana comparing cafe models.",
            "Priya booking a hall for story sessions.",
            "Nadia checking the drainage drawings."
          ],
          "answer": 2,
          "explain": "Priya thuộc đội sự kiện và phải \"booking that hall and informing families\" cho buổi kể chuyện, nên đây là quyết định chạm trực tiếp nhất. (A) là việc của Tom về kệ sách; (B) là việc ngân sách của Ana; (D) thuộc điều phối thi công của Nadia."
        },
        {
          "type": "mcq",
          "q": "Why must the foundations be completed before the roof?",
          "options": [
            "The cafe equipment needs storage space.",
            "The contractor prefers working underground.",
            "Readers asked for a quieter building.",
            "The old drainage is less reliable than expected."
          ],
          "answer": 3,
          "explain": "Lý do nằm ở \"the old drainage beneath the yard has proved less reliable\", buộc làm móng trước. (B) bịa sở thích của nhà thầu; (C) liên quan giờ đóng phòng đọc, không phải thứ tự thi công; (A) thuộc hạng mục cà phê bị hoãn."
        },
        {
          "type": "mcq",
          "q": "What will Ana do before the next meeting?",
          "options": [
            "Compare two models for running the cafe.",
            "Announce the craft club pause to families.",
            "Book the school hall for story sessions.",
            "Supervise shelving in the entrance area."
          ],
          "answer": 0,
          "explain": "Ana phải chuẩn bị \"a comparison of the two models and their likely costs\" cho quyết định cà phê. (C) là việc của Priya; (B) là nhắc nhở chung, không giao cho Ana; (D) là nhiệm vụ của Tom."
        },
        {
          "type": "mcq",
          "q": "What must happen before further disruption to events is announced?",
          "options": [
            "The contractor must finish the roof.",
            "It must be agreed with the events team.",
            "Volunteers must staff the welcome desk.",
            "The committee must approve the cafe lease."
          ],
          "answer": 1,
          "explain": "Câu cuối yêu cầu mọi gián đoạn thêm \"must be agreed with the events team before it is announced publicly\". (A) không phải điều kiện thông báo; (C) ngược lại, tình nguyện viên được điều đi hướng dẫn khách; (D) là quyết định bị hoãn, không liên quan thông báo sự kiện."
        }
      ]
    },
    {
      "id": "storms-seeds-and-spin",
      "title": "Storms, Seeds and Spin: Metaphor in the News",
      "topic": "media",
      "level": "C1",
      "emoji": "📰",
      "summaryVi": "Bài viết phân tích ẩn dụ trong báo chí như cơn bão phản đối, hạt giống thay đổi và spin, cùng cách chúng định hình cảm xúc và phán đoán của độc giả.",
      "summaryEn": "Journalistic metaphors such as storms, seeds and spin do more than decorate events; they quietly steer how readers feel about them.",
      "text": "A protest is rarely reported as a number of people standing in a street with banners; instead, a storm of protest breaks over a government, a wave of anger sweeps through a city, or a flood of complaints overwhelms an office. Such figurative language is so familiar that readers scarcely notice it, yet each metaphor smuggles in a judgement about the event it describes. A storm is powerful but temporary and nobody is responsible for the weather, whereas a flood suggests damage that somebody ought to have prevented.\n\nOther images work more gently. When journalists write about the seeds of change, they imply that something small and living has been planted, that growth is natural and that the future, given time, will vindicate the present. To describe the same proposal as a Trojan horse, by contrast, is to warn that an apparent gift conceals an enemy, although the facts of the proposal may not have changed at all. Metaphor, in other words, is never merely decoration; it is a compressed argument about what kind of thing an event is and how the reader should feel about it.\n\nThe word spin makes the point from the opposite direction. Borrowed from the spin placed on a ball to alter its path, it describes the presentation of facts in a way designed to produce a favourable interpretation. A minister who calls a defeat a learning opportunity, or a company that describes job losses as a restructuring journey, is attempting to choose the metaphor before journalists can choose a less flattering one. Skilled reporters recognise the attempt, quote it, and then supply the literal facts that allow readers to judge the presentation for themselves.\n\nNone of this means that figurative language should be banished from reporting, since a purely literal account can be accurate and yet strangely unilluminating. To say that prices rose quickly conveys less than to say that they soared, and a negotiation described as deadlocked communicates, in a single word, that movement has stopped and neither side can advance. The danger arises when metaphor replaces evidence altogether, so that a policy is condemned as a disaster or praised as a breakthrough before the reader has been told what it actually does.\n\nThe attentive reader, therefore, learns to translate. Behind every storm there are people with reasons, behind every seed there is a proposal whose growth is uncertain, and behind every piece of spin there is an interest hoping to be mistaken for a fact. Metaphors will continue to shape the news because they shape thought itself, but they shape it most powerfully when they pass unnoticed. A reader who pauses over a headline long enough to ask who benefits from its imagery, and what a plainer wording would reveal, has already recovered a measure of independence from the framing. Such scepticism need not curdle into cynicism, since language cannot report the world without selecting and shaping, but it can remind us that every vivid phrase is also a choice for which somebody, somewhere, is responsible.",
      "keywords": [
        "metaphor",
        "figurative",
        "spin",
        "literal",
        "smuggles",
        "vindicate",
        "deadlocked",
        "breakthrough",
        "interpretation",
        "flattering"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Calling a protest a storm suggests nobody is responsible for it.",
          "answer": "TRUE",
          "explain": "Ẩn dụ bão hàm ý \"nobody is responsible for the weather\", nên trách nhiệm con người bị làm mờ đi → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer wants figurative language banned from reporting.",
          "answer": "FALSE",
          "explain": "Bài nói rõ không nên loại bỏ ngôn ngữ hình tượng, vì tường thuật thuần đen có thể \"accurate and yet strangely unilluminating\" → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most journalists deliberately mislead their readers with metaphors.",
          "answer": "NOT GIVEN",
          "explain": "Động cơ của đa số nhà báo không được khẳng định; bài chỉ phân tích tác dụng của ẩn dụ và spin, không đủ căn cứ buộc tội cố ý lừa dối → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Spin means presenting facts to produce a favourable interpretation.",
          "answer": "TRUE",
          "explain": "Spin được định nghĩa là trình bày sự kiện \"designed to produce a favourable interpretation\", khớp đúng phát biểu → TRUE."
        },
        {
          "type": "mcq",
          "q": "What does the image of seeds of change imply?",
          "options": [
            "Movement in negotiations has stopped completely.",
            "An enemy is hidden inside an apparent and generous gift.",
            "Damage should have been prevented by officials in advance.",
            "Growth is natural and the future will justify the present."
          ],
          "answer": 3,
          "explain": "Hạt giống hàm ý tăng trưởng tự nhiên và tương lai \"will vindicate the present\". (B) là hình ảnh ngựa Trojan; (C) thuộc ẩn dụ lũ; (A) là nghĩa của deadlocked trong đàm phán."
        },
        {
          "type": "mcq",
          "q": "Why is metaphor described as a compressed argument?",
          "options": [
            "It tells readers what kind of event something is.",
            "It makes newspaper articles much shorter to print.",
            "It removes all the facts from a news report.",
            "It is only ever used in newspaper headlines."
          ],
          "answer": 0,
          "explain": "Ẩn dụ là lập luận nén về \"what kind of thing an event is\" và độc giả nên cảm thấy thế nào. (B) thu hẹp thành độ dài; (C) quá tuyệt đối, nguy hiểm chỉ khi thay thế bằng chứng; (D) không giới hạn ở tiêu đề."
        },
        {
          "type": "mcq",
          "q": "What should skilled reporters do with spin?",
          "options": [
            "Repeat it without comment or further questioning.",
            "Quote it and supply the literal facts.",
            "Invent an even more flattering metaphor in reply.",
            "Refuse to report the event to readers at all."
          ],
          "answer": 1,
          "explain": "Nhà báo giỏi nhận diện spin, trích nó rồi \"supply the literal facts\" để độc giả tự phán đoán. (A) là tiếp tay cho trình bày thiên lệch; (C) ngược vai trò kiểm chứng; (D) không được đề xuất."
        },
        {
          "type": "mcq",
          "q": "When is metaphor most dangerous, according to the writer?",
          "options": [
            "When readers notice it and translate it carefully.",
            "When it appears in a long analytical article.",
            "When it replaces evidence altogether.",
            "When it describes prices rising very quickly."
          ],
          "answer": 2,
          "explain": "Nguy hiểm khi ẩn dụ \"replaces evidence altogether\" trước khi độc giả biết chính sách làm gì. (B) độ dài không phải vấn đề; (A) nhận ra ẩn dụ là cách phòng vệ; (D) soared được coi là hữu ích."
        }
      ]
    },
    {
      "id": "the-case-for-boredom",
      "title": "The Case for Boredom",
      "topic": "lifestyle",
      "level": "C1",
      "emoji": "🛋️",
      "summaryVi": "Bài luận bênh vực sự buồn chán như khoảng trống giúp sáng tạo, với các khẳng định được rào đón và hai phản biện được thừa nhận công khai.",
      "summaryEn": "Boredom may help creativity by leaving the mind unoccupied, although it can also distress people or serve as an excuse for doing nothing.",
      "text": "Boredom has a poor reputation, largely because it feels like a failure of either the world to entertain us or ourselves to be interesting. Yet there is a case, admittedly a qualified one, for treating at least some boredom as a resource rather than a defect. When the mind is not being fed a continuous stream of other people's thoughts, it may begin, somewhat reluctantly, to produce a few of its own, and ideas that would never survive a busy schedule occasionally surface in the shower, on a train or during a walk taken for no particular reason.\n\nThe claim should not be overstated. Boredom does not manufacture creativity in the way that an oven manufactures heat, and in some cases it produces nothing more than restlessness and a powerful desire to check a telephone. What it may do, for some people and under some conditions, is remove the competition. A mind that is constantly reacting has little opportunity to wander, connect or daydream, whereas an unoccupied mind, precisely because it is uncomfortable, starts searching its own shelves for something to do.\n\nTwo counter-arguments deserve to be acknowledged rather than waved away. The first is that boredom can be genuinely distressing, particularly for people who are confined, unwell or trapped in work that offers neither meaning nor variety; to recommend boredom to them as a creative tonic would be both insensitive and absurd. The second is that boredom is easily used as an excuse, a respectable name for avoiding the difficult middle stage of any project, when the initial excitement has faded and the finished work is not yet in sight. Calling that avoidance contemplation does not make it productive.\n\nThese objections limit the argument without destroying it. The boredom being defended here is neither enforced idleness nor procrastination dressed in philosophical clothing, but the ordinary, chosen pause: the queue endured without a screen, the evening left deliberately unplanned, the walk on which nothing is listened to. In some cases such pauses will yield nothing at all, and that possibility should be accepted in advance, since a pause that must produce an idea has already become another form of work.\n\nPerhaps, then, the modest conclusion is that boredom deserves a small, defended place in a life that is otherwise efficiently filled. Not as a cure, not as a virtue in itself, and certainly not as a prescription for people whose boredom is imposed by circumstance, but as a reminder that a mind, like a field, may need occasional fallow periods. What grows afterwards cannot be assured, which is rather the point. A culture that fills every interval, however efficiently, should not be surprised when its members lose the habit of following a thought simply because it interests them. The defence of boredom is, in the end, a defence of unowned time, and of the possibility that something unplanned may be worth more than something optimised.",
      "keywords": [
        "boredom",
        "creativity",
        "qualified",
        "restlessness",
        "counter-arguments",
        "procrastination",
        "contemplation",
        "fallow",
        "unoccupied",
        "distressing"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer claims boredom always produces creativity.",
          "answer": "FALSE",
          "explain": "Khẳng định được rào đón: buồn chán \"does not manufacture creativity\" và đôi khi chỉ tạo bồn chồn → FALSE."
        },
        {
          "type": "tfng",
          "q": "Boredom can be distressing for people who are confined.",
          "answer": "TRUE",
          "explain": "Phản biện thứ nhất thừa nhận buồn chán \"can be genuinely distressing\" với người bị giam giữ, ốm hoặc kẹt trong công việc vô nghĩa → TRUE."
        },
        {
          "type": "tfng",
          "q": "Children should be given more boredom at school.",
          "answer": "NOT GIVEN",
          "explain": "Chính sách trường học cho trẻ em không được bàn; bài nói về khoảng lặng tự chọn của người lớn nói chung, không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The writer distinguishes chosen pauses from enforced idleness.",
          "answer": "TRUE",
          "explain": "Điều được bênh vực là \"neither enforced idleness nor procrastination\" mà là khoảng dừng bình thường, tự chọn → TRUE."
        },
        {
          "type": "mcq",
          "q": "How does the writer qualify the main claim?",
          "options": [
            "By saying it may help some people in some conditions.",
            "By promising ideas during every shower.",
            "By citing named research on creativity.",
            "By denying that boredom feels unpleasant."
          ],
          "answer": 0,
          "explain": "Rào đón nằm ở \"for some people and under some conditions\", không phải quy luật chung. (B) biến ví dụ thành bảo đảm; (C) không có nghiên cứu được nêu tên; (D) trái với cảm giác khó chịu được thừa nhận."
        },
        {
          "type": "mcq",
          "q": "What is the second counter-argument?",
          "options": [
            "Boredom is too enjoyable to be useful.",
            "Boredom can excuse avoiding difficult work.",
            "Boredom only affects people with telephones.",
            "Boredom makes every project finish faster."
          ],
          "answer": 1,
          "explain": "Phản biện thứ hai là buồn chán \"easily used as an excuse\" để tránh giai đoạn giữa khó khăn của dự án. (A) không được nêu; (C) thu hẹp sai; (D) ngược với trì hoãn được cảnh báo."
        },
        {
          "type": "mcq",
          "q": "Which pause does the writer defend?",
          "options": [
            "Avoiding a project while calling it contemplation.",
            "Months of confinement without variety.",
            "An evening deliberately left unplanned.",
            "A schedule filled with other people's thoughts."
          ],
          "answer": 2,
          "explain": "Ví dụ được bênh vực là \"the evening left deliberately unplanned\" và hàng chờ không màn hình. (B) là buồn chán áp đặt; (A) là ngụy biện bị bác; (D) là tình trạng bài phê phán."
        },
        {
          "type": "mcq",
          "q": "What does the field comparison suggest?",
          "options": [
            "Creativity can be harvested to a timetable.",
            "Boredom is a cure for every problem.",
            "Work should be abandoned altogether.",
            "Minds need occasional fallow periods."
          ],
          "answer": 3,
          "explain": "Tâm trí như cánh đồng \"may need occasional fallow periods\" trước khi có gì mọc lên. (A) trái ý không bảo đảm kết quả; (B) bị phủ nhận là thuốc chữa; (C) phóng đại thành bỏ việc."
        }
      ]
    },
    {
      "id": "the-fine-print-of-free-trials",
      "title": "The Fine Print of Free Trials",
      "topic": "economy",
      "level": "C1",
      "emoji": "🧾",
      "summaryVi": "Bài tư vấn người tiêu dùng giải thích điều khoản dùng thử miễn phí: tự động gia hạn, thời hạn báo hủy, ai chịu chi phí khi quên hủy và vì sao cần giữ xác nhận.",
      "summaryEn": "Free trials often become paid subscriptions unless cancelled in time, so the small print about renewal, notice and refunds deserves close reading.",
      "text": "A free trial feels like a gift, and that is precisely why its conditions deserve more attention than a straightforward purchase. In a typical set of subscription terms, the trial is not a separate arrangement that simply ends; it is the first stage of a continuing contract, which converts into a paid subscription unless the customer cancels before the trial expires. The word free, in other words, describes the opening period only, whereas the obligation that follows may continue for months if nobody intervenes.\n\nThe mechanism that catches people out is automatic renewal. Under such a clause, the provider is authorised to take payment from the card supplied at sign-up, first when the trial ends and then at each renewal date, without asking for fresh consent on every occasion. This is not necessarily improper, provided the arrangement was made clear at the outset, but its practical implication is easily missed: silence is treated as agreement, and doing nothing becomes the most expensive option available to the customer.\n\nClosely related is the notice period, the minimum warning a customer must give before cancellation takes effect. Where terms require notice before a renewal date, cancelling on the morning of that date may already be too late, so that another payment is taken even though the customer acted before any money left the account. Similarly, cancelling usually stops future charges rather than refunding the current period, which means that a customer who cancels halfway through a paid month may retain access until the month ends but should not expect the unused portion to be returned.\n\nWho bears the cost of forgetting is therefore rarely in doubt. Unless the provider failed to disclose the renewal clearly, or took payment after a valid cancellation, the forgotten trial is generally the customer's expense, however irritating that conclusion may feel. Providers, for their part, may reserve the right to raise prices, usually after giving notice, and continued use after that notice is commonly treated as acceptance of the new price. The financial risk is thus asymmetrical: the company needs only to send a message, whereas the customer must read it, remember it and act within the stated window.\n\nNone of this means that free trials should be avoided altogether, since they can be a sensible way to test a service before committing to it. It does mean that the sensible moment to decide is at sign-up, not on the day the first payment appears. Setting a reminder, noting the cancellation deadline and keeping the confirmation message when cancellation is complete are small acts of self-defence. In the world of subscriptions, the fine print is not decoration; it is the part of the agreement that determines what free will eventually cost. A customer who treats the trial as a loan of attention, repayable on a known date, is far less likely to be surprised than one who treats it as a present with no strings attached to the ribbon.",
      "keywords": [
        "subscription",
        "renewal",
        "notice",
        "consent",
        "refund",
        "cancellation",
        "provider",
        "disclose",
        "asymmetrical",
        "deadline"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "A free trial usually ends automatically without any payment.",
          "answer": "FALSE",
          "explain": "Điều khoản điển hình biến dùng thử thành thuê bao trả phí \"unless the customer cancels before the trial expires\", nên nó không tự kết thúc miễn phí → FALSE."
        },
        {
          "type": "tfng",
          "q": "Silence can be treated as agreement to continue paying.",
          "answer": "TRUE",
          "explain": "Cơ chế gia hạn được tóm gọn là \"silence is treated as agreement\", vì không làm gì thì khoản thanh toán vẫn bị trừ → TRUE."
        },
        {
          "type": "tfng",
          "q": "Cancelling halfway through a paid month normally brings a partial refund.",
          "answer": "FALSE",
          "explain": "Hủy thường chỉ \"stops future charges rather than refunding the current period\", nên phần tháng chưa dùng không được hoàn lại → FALSE."
        },
        {
          "type": "tfng",
          "q": "Providers are legally required to send three reminders before renewal.",
          "answer": "NOT GIVEN",
          "explain": "Số lần nhắc bắt buộc theo luật không được nêu; bài chỉ nói nhà cung cấp có thể gửi thông báo và khách phải tự đọc, tự nhớ, nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "What is the practical implication of automatic renewal?",
          "options": [
            "Customers must approve every payment separately.",
            "Doing nothing can lead to continued charges.",
            "Trials become cheaper after the first month.",
            "Cards are deleted when the trial ends."
          ],
          "answer": 1,
          "explain": "Hệ quả thực tế là \"doing nothing becomes the most expensive option\", vì thanh toán tự trừ khi không hủy. (A) trái với việc không cần đồng ý mới mỗi lần; (C) không được hứa, giá còn có thể tăng; (D) ngược lại, thẻ đã cung cấp được dùng để trừ tiền."
        },
        {
          "type": "mcq",
          "q": "Why might cancelling on the renewal date be too late?",
          "options": [
            "Websites close on renewal dates.",
            "Refunds are only paid in cash.",
            "A notice period may require earlier warning.",
            "Providers ignore all cancellation messages."
          ],
          "answer": 2,
          "explain": "Điều khoản có thể đòi \"notice before a renewal date\", nên hủy ngay sáng hôm đó vẫn muộn. (A) và (D) là khẳng định tuyệt đối không có trong bài; (B) bàn cách hoàn tiền, không giải thích thời hạn báo hủy."
        },
        {
          "type": "mcq",
          "q": "When is a forgotten trial most likely to be the provider's fault?",
          "options": [
            "When prices stay the same for a year.",
            "When the customer dislikes the service.",
            "When the trial felt like a gift.",
            "When payment is taken after a valid cancellation."
          ],
          "answer": 3,
          "explain": "Ngoại lệ được nêu là nhà cung cấp \"took payment after a valid cancellation\" hoặc không công bố rõ việc gia hạn. (B) chỉ là không hài lòng, không làm sai điều khoản; (C) là cảm giác ban đầu; (A) không liên quan trách nhiệm chi phí."
        },
        {
          "type": "mcq",
          "q": "What advice does the writer give at the end?",
          "options": [
            "Decide and set reminders at sign-up.",
            "Avoid every free trial on principle.",
            "Wait for the first payment before deciding.",
            "Delete confirmation messages immediately."
          ],
          "answer": 0,
          "explain": "Lời khuyên là quyết định ngay lúc đăng ký, đặt nhắc việc và \"keeping the confirmation message\" khi hủy xong. (B) quá cực đoan vì bài nói dùng thử có thể hợp lý; (C) là đúng thói quen bị cảnh báo; (D) ngược hẳn với việc giữ xác nhận."
        }
      ]
    },
    {
      "id": "the-night-train-to-the-coast",
      "title": "The Night Train to the Coast",
      "topic": "culture",
      "level": "C1",
      "emoji": "🚆",
      "summaryVi": "Truyện ngắn về chuyến tàu đêm đưa một người phụ nữ về thị trấn ven biển để bán nhà của người chú đã mất, xen giữa ký ức mùa hè và quyết định trì hoãn việc bán.",
      "summaryEn": "On a night train to sell her late uncle's coastal house, a woman revisits one bright summer and decides not to sign the papers yet.",
      "text": "The train left the city after midnight, carrying Mara through a darkness so complete that the windows returned only her own face, older than she expected and faintly accusing. In her bag, folded between a paperback and a packet of mints, lay the documents that would sell her uncle's house above the harbour at Brinewick, a town she had not visited since she was seventeen. She had rehearsed the journey as an errand, brisk and unsentimental, yet every mile of track seemed to loosen some carefully tied knot in her resolve.\n\nShe was seventeen again before the train had cleared the suburbs, barefoot on the harbour wall with a paper cone of chips cooling in her hand. That summer her uncle, a man of few words and extravagant kindness, had taught her to mend a fishing net and to read the weather in the behaviour of gulls. She remembered the house not as property but as a smell of salt and paraffin, a staircase that complained at the third step, and a kitchen where nobody ever seemed to hurry her towards becoming someone else.\n\nWhat Mara did not know, as the carriage rocked her between sleeping and waking, was that the house had already begun its own quiet negotiation with the sea. All winter the tide had worried at the garden wall, loosening one stone, then another, while gulls nested in the chimney and the post accumulated, unopened, behind the door. The town, which had watched the old man grow frail with the tactful blindness of neighbours, was waiting to see whether his niece would arrive as an heir, a stranger, or something for which it had no ready word.\n\nBy dawn the coast had assembled itself out of mist, first as a smell, then as a line of roofs, and finally as the harbour wall where she had once sat swinging her legs. Mara walked up from the station with the documents still unsigned, past shuttered shops and a bakery exhaling warmth into the cold street. At the house she stood a long time with her hand on the gate, listening to the gulls, before she understood that she had not come to finish anything; she had come to find out whether finishing was what she wanted.\n\nShe telephoned the agent from the kitchen, where the kettle still worked and the third step still complained, and said that the sale would wait until spring. Then she opened the windows, shook the dust from her uncle's chair, and made tea in a pot large enough for company, although there was nobody to share it. Outside, the tide was withdrawing over the mud, leaving the boats tilted and patient, and for the first time in years Mara felt no need to hurry them, or herself, back into the water.",
      "keywords": [
        "carriage",
        "harbour",
        "resolve",
        "errand",
        "frail",
        "heir",
        "shuttered",
        "tide",
        "unsentimental",
        "accusing"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Mara is travelling to sell her uncle's house.",
          "answer": "TRUE",
          "explain": "Giấy tờ trong túi là thứ \"would sell her uncle's house above the harbour\", cho thấy mục đích chuyến đi đúng như phát biểu → TRUE."
        },
        {
          "type": "tfng",
          "q": "Mara visited Brinewick regularly as an adult.",
          "answer": "FALSE",
          "explain": "Truyện nói cô chưa về thị trấn \"since she was seventeen\", nên không thể nói cô thường xuyên trở lại khi trưởng thành → FALSE."
        },
        {
          "type": "tfng",
          "q": "Mara's uncle left her money as well as the house.",
          "answer": "NOT GIVEN",
          "explain": "Di sản tiền bạc không được nhắc; truyện chỉ nói tới ngôi nhà và giấy tờ bán nhà, không đủ căn cứ để kết luận về tiền thừa kế → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Mara decides to delay the sale until spring.",
          "answer": "TRUE",
          "explain": "Cô gọi cho môi giới và nói \"the sale would wait until spring\", tức hoãn việc bán tới mùa xuân → TRUE."
        },
        {
          "type": "mcq",
          "q": "How does the story move in time?",
          "options": [
            "It stays entirely in the present journey.",
            "It begins at the end and runs backwards throughout.",
            "It moves between the journey and a remembered summer.",
            "It covers Mara's whole life year by year."
          ],
          "answer": 2,
          "explain": "Truyện chuyển từ chuyến tàu hiện tại sang \"She was seventeen again\" rồi quay về bình minh, đúng kiểu xen hiện tại và ký ức. (A) bỏ qua đoạn hồi tưởng; (B) sai vì mạch chính vẫn tiến về phía trước; (D) phóng đại phạm vi thời gian của truyện."
        },
        {
          "type": "mcq",
          "q": "Which paragraph shifts away from Mara's viewpoint?",
          "options": [
            "The one describing the train leaving the city.",
            "The one about chips on the harbour wall.",
            "The one in which she makes tea.",
            "The one describing the house and town waiting."
          ],
          "answer": 3,
          "explain": "Đoạn mở đầu \"What Mara did not know\" kể điều cô không biết về nhà và thị trấn, nên góc nhìn vượt ra ngoài nhân vật. (B) là ký ức của chính Mara; (C) và (A) đều bám theo hành động, cảm nhận của cô."
        },
        {
          "type": "mcq",
          "q": "What did Mara's uncle teach her that summer?",
          "options": [
            "To mend nets and read the weather.",
            "To drive trains along the coast.",
            "To sell houses and read contracts.",
            "To bake bread for the harbour shops."
          ],
          "answer": 0,
          "explain": "Ông dạy cô \"to mend a fishing net and to read the weather in the behaviour of gulls\". (C) thuộc về việc bán nhà hiện tại; (B) và (D) là chi tiết bịa thêm, không có trong ký ức mùa hè."
        },
        {
          "type": "mcq",
          "q": "What does the final scene suggest about Mara?",
          "options": [
            "She regrets coming to the coast.",
            "She feels less need to hurry her decision.",
            "She is angry with the town's neighbours.",
            "She plans to sell the house that afternoon."
          ],
          "answer": 1,
          "explain": "Câu kết nói cô \"felt no need to hurry them, or herself\", gợi sự thôi thúc vội vã đã lắng xuống. (A) trái với cảm giác bình yên ở bếp; (D) ngược với việc hoãn bán; (C) không có dấu hiệu giận dữ nào với hàng xóm."
        }
      ]
    },
    {
      "id": "the-quiet-power-of-hedging",
      "title": "The Quiet Power of Hedging",
      "topic": "language",
      "level": "C1",
      "emoji": "🗣️",
      "summaryVi": "Bài viết phân tích cách các từ như may, tends to hay undoubtedly làm thay đổi sức nặng của một khẳng định, và vì sao rào đón quá mức lại khiến văn bản yếu đi.",
      "summaryEn": "Small words can soften, strengthen or quietly distort a claim, so careful writers match their language to the evidence they actually have.",
      "text": "Consider a single, unremarkable fact: a new timetable has been introduced on a local bus route. Written plainly, the claim might read, \"The new timetable will cut delays.\" Add one small word and the temperature changes: \"The new timetable may cut delays\" promises nothing, whereas \"The new timetable tends to cut delays\" implies a pattern already observed. Push in the opposite direction with \"The new timetable will undoubtedly cut delays\" and a hope has been dressed as a certainty, although nothing about the buses themselves has changed at all.\n\nThis adjustment of strength is known as hedging, and far from being mere timidity, it is one of the principal ways in which language signals how much confidence a claim deserves. A writer who says that a treatment \"appears to help some patients\" is not necessarily being evasive; the qualification marks the boundary between what has been observed and what is merely hoped. Arguably, the most honest sentence in any report is often the one that contains a cautious verb, because it refuses to borrow authority that the evidence has not yet earned.\n\nEmphasis works by the same mechanism in reverse. Words such as clearly, obviously and undoubtedly do not add information; instead, they instruct the reader not to argue, which is legitimate only when the supporting material is genuinely overwhelming. When such adverbs are attached to thin evidence, they become a form of pressure, and experienced readers tend to notice the strain. The louder a claim insists on its own certainty, the more carefully a sceptical reader may wish to inspect the foundations beneath it.\n\nYet hedging, like emphasis, can be overdone, and a text in which everything \"may possibly perhaps\" suggest something soon ceases to say anything at all. Excessive caution protects the writer at the expense of the reader, who is left unable to tell which findings matter and which are decorative. In apologies and negotiations, moreover, heavy hedging can sound less like precision than like reluctance to accept responsibility, so that a sentence designed to be safe ends up sounding evasive.\n\nThe skill, therefore, lies in calibration rather than in choosing one register for every occasion. Strong claims require strong evidence, tentative claims should announce their tentativeness, and the space between the two is where most serious writing actually lives. A reader who attends to these small signals is not being pedantic; such a reader is following the writer's own map of certainty, and noticing where the map has been drawn more confidently than the territory deserves. An assertion that hides its uncertainty may sound decisive, but decisiveness purchased by exaggeration is a poor bargain for any reader who must act on the claim. The same discipline applies in ordinary conversation, where a friend who says that a plan will probably work is offering a different kind of promise from one who promises success without hesitation.",
      "keywords": [
        "hedging",
        "arguably",
        "undoubtedly",
        "qualification",
        "evasive",
        "tentative",
        "calibration",
        "assertion",
        "sceptical",
        "emphasis"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Adding \"undoubtedly\" to a claim makes it sound more certain.",
          "answer": "TRUE",
          "explain": "Ví dụ xe buýt cho thấy \"will undoubtedly cut delays\" biến hy vọng thành điều chắc chắn, dù sự việc không đổi, nên phát biểu đúng với ý bài → TRUE."
        },
        {
          "type": "tfng",
          "q": "Hedging is described as a sign that a writer lacks courage.",
          "answer": "FALSE",
          "explain": "Bài phủ nhận cách hiểu đó bằng cụm \"far from being mere timidity\", và coi rào đón là cách báo hiệu mức tin cậy mà khẳng định xứng đáng nhận → FALSE."
        },
        {
          "type": "tfng",
          "q": "Schools should teach hedging before they teach grammar.",
          "answer": "NOT GIVEN",
          "explain": "Thứ tự giảng dạy trong trường học không được bàn tới; bài chỉ phân tích tác dụng của từ rào đón trong văn viết nói chung, không đủ căn cứ cho khuyến nghị sư phạm này → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Too much hedging can make a text say very little.",
          "answer": "TRUE",
          "explain": "Khi mọi thứ đều \"may possibly perhaps\" thì văn bản, theo bài, \"soon ceases to say anything at all\", tức thận trọng quá mức làm mất nội dung → TRUE."
        },
        {
          "type": "mcq",
          "q": "What does \"tends to cut delays\" imply that \"may cut delays\" does not?",
          "options": [
            "The writer dislikes the new timetable.",
            "The timetable has been cancelled.",
            "Delays are impossible in future.",
            "A pattern has already been observed."
          ],
          "answer": 3,
          "explain": "Bài giải thích \"tends to\" hàm ý \"a pattern already observed\", còn \"may\" không hứa hẹn gì. (B) không được nhắc ở đâu; (C) là mức chắc chắn tuyệt đối mà cả hai cách viết đều tránh; (A) gán thái độ cá nhân không có trong ví dụ."
        },
        {
          "type": "mcq",
          "q": "Why can words like \"obviously\" be a form of pressure?",
          "options": [
            "They tell the reader not to argue.",
            "They make sentences much longer to read.",
            "They add detailed evidence to a claim.",
            "They are only used in legal documents."
          ],
          "answer": 0,
          "explain": "Những trạng từ ấy \"instruct the reader not to argue\" mà không thêm thông tin, nên chúng gây sức ép. (C) trái hẳn vì bài nói chúng không bổ sung dữ kiện; (B) không phải vấn đề được nêu; (D) bịa phạm vi sử dụng mà bài không giới hạn."
        },
        {
          "type": "mcq",
          "q": "In which situation can heavy hedging sound evasive?",
          "options": [
            "In a bus timetable.",
            "In apologies and negotiations.",
            "In a list of ingredients.",
            "In a weather forecast for sailors."
          ],
          "answer": 1,
          "explain": "Bài nêu đích danh \"In apologies and negotiations\" thì rào đón nặng nghe như né tránh trách nhiệm. (A) chỉ là ví dụ mở đầu về giờ xe; (C) và (D) đều không xuất hiện, nên không thể là đáp án theo bài."
        },
        {
          "type": "mcq",
          "q": "What is the writer's main point about hedging?",
          "options": [
            "Writers should hedge every claim they make.",
            "Emphasis is always more honest than caution.",
            "Certainty should be matched to the available evidence.",
            "Readers should ignore small words in serious texts."
          ],
          "answer": 2,
          "explain": "Luận điểm chốt là \"Strong claims require strong evidence\", tức mức chắc chắn phải khớp bằng chứng. (A) bị bác ở đoạn rào đón quá mức; (B) ngược với cảnh báo về undoubtedly; (D) trái với lời khuyên chú ý các tín hiệu nhỏ này."
        }
      ]
    },
    {
      "id": "three-reviews-one-restaurant",
      "title": "Three Reviews, One Restaurant",
      "topic": "food",
      "level": "C1",
      "emoji": "🍜",
      "summaryVi": "Ba bài đánh giá cùng một nhà hàng hư cấu với mức độ chi tiết và cân bằng khác nhau, giúp người đọc đánh giá bài nào đáng tin nhất và vì sao.",
      "summaryEn": "Three diners judge the same restaurant very differently, and the most useful review is the detailed, balanced one from a regular customer.",
      "text": "The Copper Ladle, a small restaurant on a side street that most visitors would walk past, has attracted three reviews so different that they might describe three separate establishments. One glows, one grumbles, and one, the least dramatic of the three, quietly notices almost everything. Read together, they offer a useful lesson in how much weight a review deserves, because enthusiasm, disappointment and reliability are by no means the same thing.\n\nThe first reviewer, visiting for the opening night, declares the meal unforgettable and the service flawless, although the account contains almost no detail that another diner could test. Dishes are described as amazing, the room as magical and the evening as perfect, yet we learn nothing about what was actually served, how long it took or what it cost in relation to similar places. That the reviewer was given a complimentary dessert is mentioned only in passing, and the possibility that opening-night excitement coloured the judgement is never considered. The review is sincere, perhaps, but sincerity without evidence helps nobody decide where to eat.\n\nThe second review comes from a regular who has eaten at the restaurant many times, in different seasons and with different companions. This writer praises the hand-cut noodles and the consistency of the broths, while admitting that the room becomes uncomfortably noisy when full and that one vegetable dish has twice arrived underseasoned. Prices are compared with neighbouring restaurants, portion sizes are described plainly, and the review distinguishes between dishes that are reliably good and those that depend on who is cooking. Because the judgements are specific, balanced and based on repeated visits, a reader can disagree with them while still trusting the information on which they rest.\n\nThe third reviewer visited once, on a night when the kitchen was clearly struggling, and waited a long time for soup that arrived lukewarm. The anger is understandable, and the details of that evening may be entirely accurate, but the review then generalises from a single bad experience to the conclusion that the restaurant is always careless and never worth visiting. No allowance is made for the possibility of an off night, a staff absence or a broken piece of equipment, although any of these might explain the failure without excusing it.\n\nJudged for reliability rather than entertainment, the regular's review is plainly the strongest, not because it is the most positive but because it shows its working. The opening-night rave tells us chiefly that its author had a lovely evening, and the furious account tells us that one evening went badly wrong. Only the second review gives a future diner enough tested detail, including faults, to form an expectation that reality is likely to meet. That is not a counsel of suspicion, since even an unreliable review may contain a useful warning, but it is a reminder to ask what the writer actually saw, how often, and with what opportunity to compare.",
      "keywords": [
        "reliability",
        "enthusiasm",
        "consistency",
        "underseasoned",
        "complimentary",
        "generalises",
        "lukewarm",
        "specific",
        "balanced",
        "expectation"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The first reviewer visited on the opening night.",
          "answer": "TRUE",
          "explain": "Người viết đầu tiên được giới thiệu là \"visiting for the opening night\", đúng thời điểm khai trương → TRUE."
        },
        {
          "type": "tfng",
          "q": "The regular reviewer finds every dish perfect.",
          "answer": "FALSE",
          "explain": "Khách quen vẫn chê phòng ồn và món rau \"twice arrived underseasoned\", nên không hề khen mọi món hoàn hảo → FALSE."
        },
        {
          "type": "tfng",
          "q": "The third reviewer has eaten at the restaurant many times.",
          "answer": "FALSE",
          "explain": "Người thứ ba chỉ \"visited once, on a night when the kitchen was clearly struggling\", trái với việc ăn nhiều lần → FALSE."
        },
        {
          "type": "tfng",
          "q": "The restaurant employs more than twenty people.",
          "answer": "NOT GIVEN",
          "explain": "Số nhân viên không được nhắc; bài chỉ nói tới bếp, phòng ăn và một buổi tối thiếu người có thể xảy ra, không đủ căn cứ về quy mô nhân sự → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "Why is the first review not very useful?",
          "options": [
            "It contains almost no testable detail.",
            "It was written by a regular customer.",
            "It focuses only on the prices.",
            "It describes a night when the kitchen struggled."
          ],
          "answer": 0,
          "explain": "Bài đầu thiếu chi tiết kiểm chứng được: \"almost no detail that another diner could test\". (B) mô tả người viết thứ hai; (C) sai vì giá cả hầu như không được bàn; (D) là hoàn cảnh của người thứ ba."
        },
        {
          "type": "mcq",
          "q": "What makes the regular's review more reliable?",
          "options": [
            "It is the most enthusiastic of the three.",
            "It is specific, balanced and based on repeated visits.",
            "It mentions a complimentary dessert.",
            "It promises that every reader will agree."
          ],
          "answer": 1,
          "explain": "Độ tin cậy đến từ phán đoán \"specific, balanced and based on repeated visits\". (A) thuộc bài khai trương; (C) là chi tiết làm giảm độ khách quan của bài đầu; (D) trái với ý người đọc vẫn có thể bất đồng."
        },
        {
          "type": "mcq",
          "q": "What is the main weakness of the third review?",
          "options": [
            "It compares prices with neighbours.",
            "It praises dishes it never tasted.",
            "It generalises from one bad experience.",
            "It was written after many visits."
          ],
          "answer": 2,
          "explain": "Điểm yếu là nó \"generalises from a single bad experience\" thành kết luận luôn luôn cẩu thả. (B) không được nói; (A) là điểm mạnh của khách quen; (D) ngược với việc chỉ đến một lần."
        },
        {
          "type": "mcq",
          "q": "What does the writer conclude about reviews in general?",
          "options": [
            "The most positive review is usually the truest.",
            "Angry reviews should always be ignored completely.",
            "Opening nights give the fairest picture of a restaurant.",
            "A review that shows its evidence deserves most trust."
          ],
          "answer": 3,
          "explain": "Kết luận khen bài đánh giá \"shows its working\", tức đưa bằng chứng và cả lỗi. (A) bị bác vì bài khen nhất lại ít hữu ích; (B) quá tuyệt đối, bài giận dữ vẫn có thể đúng về buổi tối đó; (C) trái với cảnh báo hào hứng đêm khai trương."
        }
      ]
    },
    {
      "id": "travelling-through-a-lens",
      "title": "Travelling Through a Lens",
      "topic": "travel",
      "level": "C1",
      "emoji": "📷",
      "summaryVi": "Bài viết du lịch mỉa mai về du khách chụp mọi thứ, với thái độ thật được hàm ý qua giọng điệu, cách nói giảm và lựa chọn từ ngữ.",
      "summaryEn": "An ironic travel writer watches tourists photograph everything and quietly suggests that recording a place can replace actually seeing it.",
      "text": "It is a comfort to know that no modern journey need be experienced at the time it happens. The cathedral, the market, the sunset and the plate of food can all be captured, filed and admired later, at leisure, by people who were technically present when the shutter clicked. The traveller of today is spared the inconvenience of looking at anything for longer than it takes to frame it, and may return home with several thousand images and a remarkably clear conscience about having been somewhere.\n\nAt famous viewpoints, the ritual is especially efficient. Visitors arrive, raise their telephones in unison like a congregation that has rehearsed, record the view from the approved angle and depart, often without discovering what the place is called. Conversation, when it occurs, concerns the quality of the light for photographs rather than the history in front of them, and a companion who pauses simply to look may be regarded with the gentle impatience reserved for someone blocking a doorway. The view, after all, will keep; it is the photograph that must be secured before lunch.\n\nNone of this is to deny that photographs can be wonderful things. A single image, taken with attention, may preserve a face, a street or a quality of light long after memory has blurred, and sharing such images is one of the innocent pleasures of travel. The difficulty begins when recording becomes a substitute for noticing, so that the traveller's first question is not what is happening but whether it will look impressive to people who are not there. At that point the journey has acquired an audience, and the audience, inevitably, begins to direct the performance.\n\nThere is also the small matter of other people, who have a tiresome habit of living in the places that visitors wish to photograph. A market trader arranging vegetables, an elderly couple on a bench, children playing in a square: all may find themselves converted into local colour without having been consulted. The camera, held at arm's length, can make such borrowing feel harmless, although the same visitors would presumably object to being photographed through their own kitchen windows by strangers collecting atmosphere.\n\nPerhaps the answer is not to abandon the camera but to demote it, to look first and photograph afterwards, if the moment still seems to deserve it. The traveller who does so may return with fewer images and a great deal more to say, having actually been present in the places visited. It is an unfashionable suggestion, admittedly, and one that will produce a disappointingly thin album, but the memories, unlike the photographs, may not need to be checked to prove that the journey took place. The places themselves, after all, were not built as backdrops, and the people who live in them are not extras in somebody else's album. To look at a place before recording it is a small courtesy, both to the place and to the person one hopes to be while visiting it.",
      "keywords": [
        "shutter",
        "viewpoints",
        "congregation",
        "impatience",
        "substitute",
        "audience",
        "demote",
        "unfashionable",
        "atmosphere",
        "leisure"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer believes photographs should be banned while travelling.",
          "answer": "FALSE",
          "explain": "Bài nói đáp án không phải bỏ máy ảnh mà là \"demote it\", nhìn trước rồi chụp sau → FALSE."
        },
        {
          "type": "tfng",
          "q": "Some visitors leave viewpoints without learning the place's name.",
          "answer": "TRUE",
          "explain": "Du khách chụp rồi rời đi \"without discovering what the place is called\" → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer never takes photographs on holiday.",
          "answer": "NOT GIVEN",
          "explain": "Thói quen chụp ảnh của chính tác giả không được tiết lộ; bài chỉ phê phán việc ghi hình thay thế quan sát → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Photographing local people without asking can be a problem.",
          "answer": "TRUE",
          "explain": "Người dân bị biến thành màu sắc địa phương \"without having been consulted\", điều tác giả coi là vay mượn thiếu tôn trọng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the writer's implied attitude to constant photographing?",
          "options": [
            "It is the best way to learn local history.",
            "It can replace actually experiencing a place.",
            "It makes travellers more patient with companions.",
            "It should be required at every viewpoint."
          ],
          "answer": 1,
          "explain": "Thái độ hàm ý nằm ở việc ghi hình thành \"a substitute for noticing\", thay thế trải nghiệm thật. (A) trái cảnh du khách không biết tên nơi; (C) ngược sự sốt ruột với người dừng nhìn; (D) không được đề xuất."
        },
        {
          "type": "mcq",
          "q": "Why is the opening paragraph ironic?",
          "options": [
            "It describes a cathedral in great detail.",
            "It asks readers to abandon their telephones.",
            "It praises as a comfort what the writer criticises.",
            "It admits the writer's own album is thin."
          ],
          "answer": 2,
          "explain": "Mở đầu gọi việc không cần trải nghiệm là \"a comfort\", khen bề ngoài điều bài phê phán. (A) không có mô tả chi tiết; (B) không phải yêu cầu của bài; (D) album mỏng chỉ là hệ quả đùa ở cuối."
        },
        {
          "type": "mcq",
          "q": "What happens when a journey acquires an audience?",
          "options": [
            "Local people start charging for photographs.",
            "The traveller looks more carefully at everything.",
            "Photographs become impossible to share.",
            "The audience begins to direct the performance."
          ],
          "answer": 3,
          "explain": "Khi chuyến đi có khán giả, \"the audience, inevitably, begins to direct the performance\". (A) không được nhắc; (B) ngược với chụp để gây ấn tượng; (C) trái niềm vui chia sẻ ảnh."
        },
        {
          "type": "mcq",
          "q": "What does the writer finally suggest?",
          "options": [
            "Look first and photograph afterwards.",
            "Photograph strangers through kitchen windows.",
            "Check photographs to prove the journey happened.",
            "Take several thousand images on every trip."
          ],
          "answer": 0,
          "explain": "Lời khuyên là \"look first and photograph afterwards\" nếu khoảnh khắc vẫn xứng đáng. (D) là thói quen bị mỉa mai; (B) là ví dụ hành vi bị phản đối; (C) trái câu kết về ký ức."
        }
      ]
    },
    {
      "id": "urban-heat-and-the-politics-of-shade",
      "title": "Urban Heat and the Politics of Shade",
      "topic": "environment",
      "level": "C1",
      "emoji": "🌳",
      "summaryVi": "Bài viết học thuật về sự phân bố không đều của tán cây và bóng mát trong thành phố, coi bóng mát là hạ tầng và việc trồng cây là lựa chọn chính trị.",
      "summaryEn": "Shade is unevenly distributed in cities, so exposure to heat reflects past investment and planting decisions as much as climate itself.",
      "text": "The distribution of shade within a city is rarely a matter of chance. The accumulation of mature tree canopy in some districts, and its conspicuous absence in others, reflects decades of decisions about investment, maintenance and the allocation of public space, decisions whose consequences become most visible during periods of extreme heat. Where vegetation is dense, the moderation of surface temperatures through shading and evaporation provides a form of protection that is experienced, quite literally, as relief; where it is sparse, the same afternoon is endured on pavements that store and reradiate the day's warmth long after sunset.\n\nExposure to heat, moreover, is not distributed according to need. The neighbourhoods with the least canopy are frequently those in which housing is densest, incomes are lowest and the capacity for private adaptation, through gardens, air conditioning or the simple ability to leave the city, is most constrained. Vulnerability, in this sense, is not merely a property of individual bodies, although age and illness plainly matter; it is also a product of the built environment, whose materials, layouts and histories determine how much heat a street absorbs and how readily it releases that heat again.\n\nThe politics of shade becomes clearer once trees are understood as infrastructure rather than decoration. A mature tree is the outcome of sustained expenditure: planting, watering through vulnerable early years, pruning, inspection and the protection of roots from the repeated excavation of pavements. The provision of such care is uneven precisely because its benefits are delayed and diffuse, whereas its costs are immediate and localised, a combination that public budgets, organised around shorter cycles, tend to reward poorly. Neglect, therefore, is seldom announced as a policy; it accumulates through postponement.\n\nMitigation, accordingly, involves more than the ceremonial planting of saplings, although planting remains necessary. The preservation of existing canopy, the design of streets with sufficient soil volume for roots, and the prioritisation of districts where exposure and vulnerability coincide are all components of a serious response. Equally important is the recognition that shade is a shared good whose absence is also shared, falling most heavily on those with the fewest private means of escaping it.\n\nTo describe urban heat as a purely climatic phenomenon is thus to miss the extent to which its burdens are socially organised. The sun falls on the whole city, but the shelter from it has been planted, funded and maintained, or neglected, street by street. Any account of adaptation that ignores that distribution will mistake a political outcome for a natural fact. The measurement of canopy cover, if it is conducted only as a citywide average, can conceal precisely the inequalities that matter most to the people living beneath, or without, that canopy. Averages flatter the whole while abandoning the parts, and a city that reports rising greenery may still be leaving its hottest streets exactly as exposed as they were before the planting began.",
      "keywords": [
        "canopy",
        "exposure",
        "distribution",
        "mitigation",
        "vulnerability",
        "vegetation",
        "allocation",
        "adaptation",
        "infrastructure",
        "postponement"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Tree cover is distributed evenly across most cities.",
          "answer": "FALSE",
          "explain": "Bài mở đầu khẳng định sự phân bố bóng mát \"rarely a matter of chance\" và tán cây dày ở nơi này, vắng mặt rõ rệt ở nơi khác → FALSE."
        },
        {
          "type": "tfng",
          "q": "Neighbourhoods with little shade often have denser housing.",
          "answer": "TRUE",
          "explain": "Khu ít tán cây thường là nơi \"housing is densest, incomes are lowest\", khớp trực tiếp với phát biểu → TRUE."
        },
        {
          "type": "tfng",
          "q": "Planting saplings alone is presented as a complete solution.",
          "answer": "FALSE",
          "explain": "Giảm thiểu nhiệt cần \"more than the ceremonial planting of saplings\", còn phải bảo tồn cây hiện có và ưu tiên khu dễ tổn thương → FALSE."
        },
        {
          "type": "tfng",
          "q": "A particular city has doubled its tree canopy in a decade.",
          "answer": "NOT GIVEN",
          "explain": "Không thành phố cụ thể hay số liệu nào được nêu; bài bàn nguyên tắc phân bố bóng mát nói chung, nên không đủ căn cứ cho khẳng định này → NOT GIVEN."
        },
        {
          "type": "mcq",
          "q": "Why does the writer call trees infrastructure?",
          "options": [
            "They belong only to the private gardens of wealthy households.",
            "They are manufactured from concrete, steel and glass.",
            "They require sustained spending and care like other public systems.",
            "They remove the need for any public budget or maintenance."
          ],
          "answer": 2,
          "explain": "Cây trưởng thành là kết quả của \"sustained expenditure\" cho trồng, tưới, tỉa và bảo vệ rễ, giống hạ tầng công cộng. (B) hiểu sai vật liệu; (A) trái với bóng mát dùng chung; (D) ngược lại, cây cần ngân sách duy trì."
        },
        {
          "type": "mcq",
          "q": "What does vulnerability mean in this text?",
          "options": [
            "Only the weakness of individual bodies in extreme heat.",
            "The speed at which street trees lose their leaves in autumn.",
            "A general dislike of hot weather among city residents.",
            "A product of health and the built environment."
          ],
          "answer": 3,
          "explain": "Dễ tổn thương \"is also a product of the built environment\", ngoài tuổi tác và bệnh tật. (A) bị bài bác bằng từ also; (C) thu hẹp thành sở thích; (B) không phải định nghĩa được dùng."
        },
        {
          "type": "mcq",
          "q": "Why is tree care often neglected, according to the writer?",
          "options": [
            "Benefits are delayed while costs are immediate.",
            "Residents always oppose every proposal for new planting.",
            "Trees provide no measurable benefit during periods of heat.",
            "Pavements cannot contain any soil for roots to grow in."
          ],
          "answer": 0,
          "explain": "Lợi ích \"delayed and diffuse, whereas its costs are immediate and localised\", nên ngân sách ngắn hạn ít ưu tiên. (C) trái với tác dụng làm mát; (B) dùng always không có căn cứ; (D) phóng đại yêu cầu thể tích đất cho rễ."
        },
        {
          "type": "mcq",
          "q": "What is the writer's concluding claim?",
          "options": [
            "Climate has no effect on cities or their residents at all.",
            "Heat burdens are partly a political outcome.",
            "Shade should be sold only to those residents who can pay.",
            "Every street already receives an equal share of shelter."
          ],
          "answer": 1,
          "explain": "Kết luận nói gánh nặng nhiệt bị \"socially organised\" và không nên nhầm kết quả chính trị với sự thật tự nhiên. (A) phủ nhận khí hậu quá mức; (C) trái với bóng mát là của chung; (D) ngược toàn bộ lập luận phân bố không đều."
        }
      ]
    },
    {
      "id": "what-a-small-study-can-tell-us",
      "title": "What a Small Study Can and Cannot Tell Us",
      "topic": "science",
      "level": "C1",
      "emoji": "🔬",
      "summaryVi": "Bài mô tả một nghiên cứu nhỏ hư cấu về thói quen học: phương pháp, kết quả chính và các giới hạn như mẫu nhỏ, tình nguyện viên tự chọn và nhật ký tự báo cáo.",
      "summaryEn": "A small invented study of revision habits shows a promising pattern, but its size, volunteers and self-reported diaries limit what can be claimed.",
      "text": "Imagine a modest investigation carried out in a single school, where a few dozen students volunteered to have their revision habits observed over the course of one term. Half of them were asked to revise mainly by rereading their notes, while the other half spent the same amount of time testing themselves with questions they had written earlier. Each student kept a brief diary of what they did and for how long, and at the end of the period everyone sat the same short test on material that had been taught weeks before.\n\nThe pattern that emerged was clear enough to be interesting. The students who had tested themselves tended to recall more of the older material, and they were also better at identifying which topics they still did not understand. Those who had reread their notes often reported feeling more confident beforehand, yet that confidence proved a poor guide to what they could actually produce under test conditions. The contrast is plausible, because retrieving an answer exposes gaps in a way that familiar-looking pages, however carefully highlighted, rarely do.\n\nA responsible account, however, must spend at least as long on the limitations as on the finding. The group was small, drawn from one school and composed entirely of volunteers, who may already have been more motivated or more organised than their classmates. The diaries were self-reported, so an evening recorded as an hour of testing may in reality have included long pauses, messages and cups of tea. Sleep, prior knowledge and help at home were not controlled, and the test covered a narrow range of material over a relatively short period.\n\nThese weaknesses do not make the investigation worthless, but they do determine what it can legitimately claim. It can suggest that self-testing deserves a place in a student's revision, and it can warn against mistaking the comfort of rereading for genuine command of a subject. What it cannot do is prove that the same result would appear in every school, every subject or every age group, nor can it specify how much testing is enough, because none of those questions was designed into the method.\n\nThat distinction, between a finding and the reach of a finding, is where much public discussion of research goes astray. A small study is best read as a well-lit corner rather than a map of the whole territory: it shows something real within its boundaries, while reminding the careful reader how much remains outside them. The honest conclusion is therefore modest but useful, namely that testing yourself probably helps, and that anyone claiming more than that on this evidence alone is claiming too much. Teachers and students alike benefit from that restraint, because a claim that knows its limits can be tested, improved and eventually trusted, whereas an inflated claim invites either blind acceptance or equally blind dismissal of the useful idea inside it.",
      "keywords": [
        "methodology",
        "limitation",
        "volunteers",
        "recall",
        "self-reported",
        "retrieving",
        "plausible",
        "legitimately",
        "revision",
        "boundaries"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The students in the study were all volunteers.",
          "answer": "TRUE",
          "explain": "Mẫu nghiên cứu gồm học sinh \"volunteered to have their revision habits observed\", nên tất cả đều tự nguyện → TRUE."
        },
        {
          "type": "tfng",
          "q": "Students who reread their notes recalled the most material.",
          "answer": "FALSE",
          "explain": "Nhóm tự kiểm tra mới là nhóm \"tended to recall more of the older material\", còn nhóm đọc lại chỉ tự tin hơn trước khi kiểm tra → FALSE."
        },
        {
          "type": "tfng",
          "q": "Self-testing works equally well for every school subject.",
          "answer": "NOT GIVEN",
          "explain": "Bài kiểm tra chỉ bao phủ \"a narrow range of material\", và bài viết nói rõ không chứng minh được cho mọi môn, nên phát biểu vượt quá bằng chứng → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The diaries may not have recorded study time accurately.",
          "answer": "TRUE",
          "explain": "Nhật ký là \"self-reported\", và một giờ ghi chép có thể gồm nghỉ dài, nhắn tin và uống trà, nên độ chính xác bị đặt dấu hỏi → TRUE."
        },
        {
          "type": "mcq",
          "q": "What was the method of the investigation?",
          "options": [
            "Parents recorded exactly how long children slept each night.",
            "Teachers marked essays collected from many different schools.",
            "Students were interviewed in depth about their childhood reading.",
            "Students compared rereading with self-testing and kept diaries."
          ],
          "answer": 3,
          "explain": "Phương pháp gồm hai nhóm ôn tập và nhật ký: một nhóm đọc lại, nhóm kia \"testing themselves with questions\". (B) sai vì chỉ một trường; (C) không phải nội dung phỏng vấn; (A) giấc ngủ là yếu tố không được kiểm soát, không phải phương pháp."
        },
        {
          "type": "mcq",
          "q": "Which limitation is mentioned in the text?",
          "options": [
            "The volunteers may have been unusually motivated.",
            "The final test questions were leaked to students in advance.",
            "No student in either group completed the final test.",
            "The diaries were written entirely in another language."
          ],
          "answer": 0,
          "explain": "Tình nguyện viên \"may already have been more motivated or more organised\" hơn bạn cùng lớp. (B) và (C) không hề xảy ra trong mô tả; (D) bịa thêm chi tiết ngôn ngữ không có trong bài."
        },
        {
          "type": "mcq",
          "q": "What can the study legitimately suggest?",
          "options": [
            "Rereading notes should be banned in all schools everywhere.",
            "Self-testing probably helps revision.",
            "Confidence is the best available measure of real knowledge.",
            "An hour of self-testing is always enough for every topic."
          ],
          "answer": 1,
          "explain": "Kết luận hợp lệ là \"testing yourself probably helps\", một gợi ý khiêm tốn. (A) quá cực đoan; (C) trái với phát hiện tự tin là thước đo kém; (D) là điều bài nói nghiên cứu không xác định được."
        },
        {
          "type": "mcq",
          "q": "What does the writer mean by a well-lit corner?",
          "options": [
            "A classroom with unusually bright lights.",
            "A complete map of all learning.",
            "Something real shown within clear boundaries.",
            "A place where students hide from tests."
          ],
          "answer": 2,
          "explain": "Hình ảnh này chỉ điều thật được thấy \"within its boundaries\", trong khi nhiều thứ vẫn nằm ngoài. (A) hiểu đen tối nghĩa bóng; (B) là bản đồ toàn cảnh bị phủ nhận; (D) không liên quan tới lập luận về phạm vi kết luận."
        }
      ]
    },
    {
      "id": "what-translators-cannot-carry",
      "title": "What Translators Cannot Carry Across",
      "topic": "language",
      "level": "C1",
      "emoji": "📖",
      "summaryVi": "Bài viết bàn về thành ngữ, cụm cố định và sắc thái trang trọng khiến bản dịch từng chữ trở nên lạnh lùng hoặc sai lệch, cùng cách dịch giả cân bằng trung thành và tự nhiên.",
      "summaryEn": "Idioms and register rarely survive word-for-word transfer, so translators must decide what to preserve when faithfulness and naturalness pull apart.",
      "text": "Every translator knows the moment when a sentence is perfectly understood and yet refuses to move. The words are ordinary, the grammar is clear, but something in the phrasing belongs so completely to its first language that carrying it across, item by item, produces a text that is accurate and faintly ridiculous. What has been lost is seldom information; more often it is warmth, timing or the social signal that tells a reader how formally, how intimately or how ironically the words are meant.\n\nFixed expressions are the most visible obstacle. A greeting that wishes someone strength before a meal, a farewell that literally hopes the road will behave, or a compliment built on an animal that another culture finds insulting cannot simply be dismantled and rebuilt from spare parts. Rendered literally, such phrases may sound poetic, but they may equally sound cold, comic or baffling, depending on associations that the original audience never needed to notice. The translator must therefore decide whether the strangeness is part of the meaning or merely an accident of packaging.\n\nRegister presents a quieter difficulty, because it is woven into pronouns, verb endings and forms of address that some languages mark explicitly and others leave to tone. A polite formula, transferred word for word, can read as distant in a language where politeness is shown by brevity, whereas a blunt original may become offensive when its softening particles have nowhere to live. Even within one language, the distance between a legal notice, a market trader's patter and a grandmother's teasing is enormous; across languages, those distances rarely align neatly enough for a single equivalent to serve every occasion.\n\nFaced with such mismatches, translators tend to choose between two loyalties. One favours faithfulness to the wording, preserving images and structures even at the cost of awkwardness, on the grounds that the reader should encounter something genuinely foreign. The other favours naturalness, replacing an idiom with a local counterpart that performs the same job, although the picture inside it may change completely. Neither loyalty is dishonest, but each sacrifices something, and the honest translator knows which sacrifice has been made.\n\nPerhaps that is why good translation is better understood as negotiation than as transport. Meaning is not a parcel that can be lifted from one shelf and set down on another; it is a relationship among words, audience and occasion, and relationships must be rebuilt rather than moved. The best versions do not pretend that nothing has been lost. They make their choices so gracefully that the reader feels, not the absence of the original, but the presence of a voice speaking naturally in a new room. A footnote can explain a joke, a custom or a vanished institution, but it cannot reproduce the instant recognition that the first audience felt, and too many notes turn reading into a guided tour of obstacles.",
      "keywords": [
        "register",
        "idiom",
        "literal",
        "faithfulness",
        "naturalness",
        "formula",
        "equivalent",
        "awkwardness",
        "intimately",
        "negotiation"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "A literal translation can be accurate yet sound ridiculous.",
          "answer": "TRUE",
          "explain": "Ngay đoạn đầu, bản dịch từng mục được mô tả là \"accurate and faintly ridiculous\", cho thấy đúng chữ vẫn có thể nghe lố bịch → TRUE."
        },
        {
          "type": "tfng",
          "q": "What is usually lost in translation is factual information.",
          "answer": "FALSE",
          "explain": "Bài nói điều mất đi \"seldom information\" mà thường là hơi ấm, nhịp điệu hay tín hiệu xã hội, nên phát biểu đảo ngược ý chính → FALSE."
        },
        {
          "type": "tfng",
          "q": "Machine translation has now solved the problem of register.",
          "answer": "NOT GIVEN",
          "explain": "Dịch máy không được nhắc tới lần nào; bài chỉ bàn lựa chọn của dịch giả con người giữa trung thành và tự nhiên, nên không đủ căn cứ kết luận về công nghệ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "A polite phrase can sound distant when translated word for word.",
          "answer": "TRUE",
          "explain": "Ví dụ về công thức lịch sự cho thấy nó \"can read as distant\" ở ngôn ngữ coi ngắn gọn là lịch sự, khớp đúng phát biểu → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why are fixed expressions difficult to translate?",
          "options": [
            "Their associations differ between cultures.",
            "They are always very long sentences.",
            "They contain no recognisable grammar at all.",
            "They are only used by much older speakers."
          ],
          "answer": 0,
          "explain": "Khó khăn nằm ở \"associations that the original audience never needed to notice\", tức liên tưởng văn hóa khác nhau. (B) không đúng vì cụm cố định thường ngắn; (C) sai vì ngữ pháp được nói là rõ ràng; (D) không hề được khẳng định trong bài."
        },
        {
          "type": "mcq",
          "q": "What does the word \"register\" refer to in the text?",
          "options": [
            "A list of translated books.",
            "The level of formality in language.",
            "A machine used in shops.",
            "The final page of a novel."
          ],
          "answer": 1,
          "explain": "Register được giải thích qua \"how formally, how intimately or how ironically\" lời nói được hiểu, tức mức trang trọng và quan hệ xã hội. (A) và (C) là nghĩa đen của register ngoài ngữ cảnh; (D) không liên quan gì tới đoạn bàn đại từ và cách xưng hô."
        },
        {
          "type": "mcq",
          "q": "What does a translator who favours naturalness do?",
          "options": [
            "Keeps every image exactly as it was.",
            "Adds footnotes to every sentence.",
            "Replaces an idiom with a local equivalent.",
            "Refuses to translate greetings and farewells."
          ],
          "answer": 2,
          "explain": "Lòng trung thành thứ hai là \"replacing an idiom with a local counterpart that performs the same job\". (A) mô tả phe trung thành với nguyên văn; (B) không được đề xuất; (D) phóng đại, bài nói phải lựa chọn chứ không từ chối dịch."
        },
        {
          "type": "mcq",
          "q": "How does the writer finally describe good translation?",
          "options": [
            "As transporting a parcel between shelves.",
            "As proof that nothing is ever lost in transfer.",
            "As a task only poets should ever attempt.",
            "As negotiation that rebuilds relationships."
          ],
          "answer": 3,
          "explain": "Kết luận gọi dịch tốt là \"better understood as negotiation than as transport\", vì quan hệ giữa từ, độc giả và dịp nói phải dựng lại. (A) là hình ảnh bị bác bỏ; (B) trái với câu thừa nhận có mất mát; (C) không hề giới hạn người làm nghề dịch."
        }
      ]
    },
  );
})(typeof self !== 'undefined' ? self : this);
