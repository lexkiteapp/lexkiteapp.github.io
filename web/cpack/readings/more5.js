/* Bài đọc bổ sung đợt 2 (Muse viết, đã qua kiem-tra + đọc mẫu Claude): 10 B1 + 10 B2, mỗi bài 8 câu. Nạp SAU more4.js – nối thêm vào READINGS. */
(function (g) {
  const list = g.READINGS || (g.READINGS = []);
  list.push(
    {
      "id": "a-weekend-at-a-farm-stay",
      "title": "A Weekend at a Farm Stay",
      "topic": "travel",
      "level": "B1",
      "emoji": "🐄",
      "summaryVi": "Bài viết kể cuối tuần của một gia đình tại trang trại: dậy sớm, cho vật nuôi ăn, bữa ăn đơn giản và những phản ứng trái chiều.",
      "summaryEn": "A family spends a weekend on a farm, feeding animals, collecting eggs and eating simple food, and discovers that early mornings can be surprisingly enjoyable.",
      "text": "Our family arrived at the farm on Friday evening, tired from the drive and a little nervous about the quiet. There was no television in our room, and the nearest shop was a long walk away. My daughter looked at the dark fields and asked what we were supposed to do all weekend.\n\nThe answer came early the next morning. The farmer knocked on our door and invited us to help feed the animals. We carried buckets to the pigs, scattered grain for the hens, and collected warm eggs from the straw. My son, who never gets up early at home, was suddenly wide awake and very proud of his muddy boots.\n\nBreakfast was simple and wonderful: eggs we had collected, thick bread, homemade jam, and milk from the farm cows. After eating, we walked through the orchard and helped pick apples that had fallen in the night. The farmer explained how the seasons decide the work, and how a wet spring can change the whole year.\n\nNot everything was perfect. The rooster woke us before dawn, the shower was cold on Sunday, and my husband discovered that he is afraid of geese. Still, nobody asked for a phone or a screen. We played cards, watched the stars, and slept deeply in the clean, quiet air.\n\nOn the drive home, the children were already asking when we could return. A farm stay is not a luxury hotel, and that is exactly its charm. For one weekend, our food, our time, and our entertainment came from the place itself.",
      "keywords": [
        "farm",
        "animals",
        "eggs",
        "breakfast",
        "muddy",
        "boots",
        "quiet",
        "family"
      , "buckets", "charm", "scattered"],
      "questions": [
        {
          "type": "tfng",
          "q": "The children were nervous about the quiet at first.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"a little nervous about the quiet\" — gia đình hơi lo lắng về sự yên tĩnh khi mới đến → TRUE."
        },
        {
          "type": "tfng",
          "q": "The son usually gets up early at home.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"who never gets up early at home\" — cậu con trai không bao giờ dậy sớm ở nhà → FALSE."
        },
        {
          "type": "tfng",
          "q": "The farm stay was cheaper than a hotel.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"not a luxury hotel\" — bài chỉ so sánh trải nghiệm với khách sạn sang, không nói giá nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The husband is afraid of geese.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"he is afraid of geese\" — người chồng phát hiện mình sợ ngỗng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What did the family do on Saturday morning?",
          "options": [
            "They watched television in every case.",
            "They drove to a shop at all times.",
            "They helped feed the animals.",
            "They slept until noon for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"help feed the animals\" — cả nhà mang xô cho lợn ăn, rải thóc cho gà và nhặt trứng. Phương án (A) sai vì phòng không có ti vi; phương án (B) cũng không khớp vì cửa hàng ở xa và không ai đi."
        },
        {
          "type": "mcq",
          "q": "What was breakfast like?",
          "options": [
            "Simple and wonderful.",
            "Cold and small in every case.",
            "Bought from a shop at all times.",
            "Only fruit and coffee."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"Breakfast was simple and wonderful\" — bữa sáng đơn giản với trứng nhặt được, bánh mì và mứt nhà làm. Phương án (B) sai vì vòi sen lạnh không liên quan bữa sáng; phương án (C) cũng không khớp vì thức ăn đến từ trang trại."
        },
        {
          "type": "mcq",
          "q": "What problem happened on Sunday?",
          "options": [
            "The car broke down in every case.",
            "The hens escaped at all times.",
            "It rained all day for everyone involved.",
            "The shower was cold."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"the shower was cold on Sunday\" — vòi sen lạnh là một trong những điểm chưa hoàn hảo. Phương án (A) sai vì xe không hỏng trong bài; phương án (B) cũng không khớp vì gà không trốn thoát."
        },
        {
          "type": "mcq",
          "q": "Why do the children want to return?",
          "options": [
            "The farm has a swimming pool in every case.",
            "Food, time, and fun came from the place itself.",
            "They miss the television at all times.",
            "The farmer gave them a dog for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"came from the place itself\" — sức hút nằm ở trải nghiệm tự nhiên của chính trang trại. Phương án (A) sai vì hồ bơi không được nhắc; phương án (C) cũng không khớp vì không có ti vi trong phòng."
        }
      ]
    },
    {
      "id": "a-year-of-no-shopping",
      "title": "A Year Without New Clothes",
      "topic": "lifestyle",
      "level": "B1",
      "emoji": "👕",
      "summaryVi": "Bài ý kiến của người viết sau một năm không mua quần áo mới: điều khó khăn, điều thay đổi và lời khuyên cho người đọc.",
      "summaryEn": "After a year without buying clothes, the writer found repairs, swaps and a smaller wardrobe freeing, and recommends trying a shorter challenge first.",
      "text": "Last January I made a promise that sounded simple: no new clothes for a whole year. I could repair what I owned, borrow for special occasions, and swap with friends, but I could not buy. By the second week, I understood that the challenge was not really about clothes. It was about habits.\n\nThe hardest moments were ordinary ones. A sale email arrived, a colleague wore a beautiful coat, and suddenly my own wardrobe looked tired. I learned to wait a day before wanting something, and usually the desire faded. When a button fell off or a seam tore, I repaired it instead of using the damage as an excuse to shop.\n\nSlowly, my relationship with my clothes changed. I wore favourite pieces more often and stopped saving them for a special day that never came. Swapping with friends felt like shopping without money or waste, and a borrowed dress for a wedding received more compliments than anything I had bought in years.\n\nThere were costs, of course. My walking shoes wore out and had to be replaced for health reasons, which I allowed myself without guilt. Some mornings I felt bored by the same combinations. But boredom, I discovered, is not an emergency, and it often passes by the time I leave the house.\n\nWould I recommend the challenge? Yes, but start smaller: one month, or one season. A year taught me that I need far less than shops suggest, and that satisfaction grows when things are chosen, kept, and repaired with care.",
      "keywords": [
        "challenge",
        "wardrobe",
        "repair",
        "swap",
        "habits",
        "borrow",
        "satisfaction",
        "recommend"
      , "faded", "swapping"],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer could swap clothes with friends during the challenge.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"swap with friends\" — thử thách cho phép trao đổi quần áo với bạn bè → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer never felt bored by her clothes.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"I felt bored by the same combinations\" — có những buổi sáng cô thấy chán với cùng cách phối đồ → FALSE."
        },
        {
          "type": "tfng",
          "q": "The writer saved a large amount of money during the year.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"shopping without money or waste\" — bài nói trao đổi không tốn tiền, không nêu số tiền tiết kiệm nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Walking shoes were replaced for health reasons.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"replaced for health reasons\" — giày đi bộ mòn được thay vì lý do sức khỏe → TRUE."
        },
        {
          "type": "mcq",
          "q": "What was the challenge really about?",
          "options": [
            "Fashion design.",
            "Saving for a house.",
            "Habits.",
            "Pleasing colleagues."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"it was about habits\" — thử thách thực chất về thói quen mua sắm. Phương án (A) sai vì thiết kế thời trang không được nhắc; phương án (B) cũng không khớp vì tiết kiệm mua nhà không phải mục tiêu."
        },
        {
          "type": "mcq",
          "q": "What did the writer do when desire for new clothes came?",
          "options": [
            "Waited a day, and it usually faded.",
            "Bought immediately in every case.",
            "Asked friends for money at all times.",
            "Threw old clothes away for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"wait a day before wanting something\" — chờ một ngày giúp ham muốn thường tan biến. Phương án (B) sai vì mua ngay trái lời hứa; phương án (C) cũng không khớp vì vứt đồ cũ trái tinh thần sửa chữa."
        },
        {
          "type": "mcq",
          "q": "How did swapping feel?",
          "options": [
            "Embarrassing and difficult in every case.",
            "Expensive but fun at all times.",
            "Like work for everyone involved.",
            "Like shopping without money or waste."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"like shopping without money or waste\" — trao đổi giống mua sắm mà không tốn tiền hay lãng phí. Phương án (A) sai vì cô không thấy xấu hổ khi trao đổi; phương án (B) cũng không khớp vì trao đổi không tốn tiền."
        },
        {
          "type": "mcq",
          "q": "What does the writer recommend?",
          "options": [
            "A full year for everyone in every case.",
            "Starting with one month or one season.",
            "Never repairing clothes at all times.",
            "Buying only in sales for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"start smaller: one month\" — bắt đầu nhỏ với một tháng hoặc một mùa. Phương án (A) sai vì một năm cho mọi người là quá sức theo lời khuyên; phương án (C) cũng không khớp vì sửa đồ là việc cô làm thường xuyên."
        }
      ]
    },
    {
      "id": "festivals-and-local-economies",
      "title": "Festivals and Local Economies",
      "topic": "economy",
      "level": "B2",
      "emoji": "🎪",
      "summaryVi": "Email trang trọng từ ban tổ chức lễ hội gửi doanh nghiệp địa phương: yêu cầu hợp tác, hạn chót và cam kết hỗ trợ.",
      "summaryEn": "A festival organiser writes to local businesses requesting cooperation, setting deadlines for stalls and sponsorship, and committing to promotion and clean-up.",
      "text": "Dear local business owners,\nI am writing on behalf of the Riverside Festival committee to invite your business to take part in this year's event. The festival will occupy the market square and adjoining streets over one weekend, bringing visitors to the town centre at a time when trade is usually quiet. We hope local firms will benefit directly, rather than watching the crowds pass by.\n\nThere are three ways to participate. First, shops and cafes may extend their seating or displays onto the pavement in the marked festival zone, provided a clear walkway remains. Second, a limited number of market stalls will be available for food, crafts, and services. Third, businesses may sponsor a stage, a workshop tent, or the children's area, with acknowledgement in the programme and on festival signs.\n\nTo plan safely, we need firm replies by the deadlines below. Stall applications must reach us by the end of this month, together with proof of insurance where food is sold. Sponsorship agreements should be confirmed two weeks later, so that printing deadlines can be met. Pavement extensions require a simple form, which the council has agreed to process quickly for festival weekend.\n\nIn return, the committee makes several commitments. We will promote participating businesses in the printed programme, on the festival website, and in announcements from the main stage. Volunteers will manage litter all weekend. A professional cleaning team will restore the square by Monday morning. A named contact will be available to businesses at all times during the event.\n\nWe recognise that festivals bring disruption as well as customers: deliveries must be rescheduled, and some regular shoppers may stay away. Our aim is to make the balance clearly positive. A meeting for interested owners will be held at the community hall next week, where questions about access, noise, and costs can be discussed openly.\n\nPlease reply to this email indicating how you would like to participate, or attend the meeting to learn more. With your involvement, the festival can be more than a weekend of entertainment; it can be an investment in the town centre we share.\nYours faithfully,\nHelen Ward, Festival Coordinator",
      "keywords": [
        "festival",
        "sponsorship",
        "deadline",
        "stalls",
        "commitment",
        "promotion",
        "businesses",
        "volunteers",
        "clean-up"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Stall applications must arrive by the end of the month.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"must reach us by the end of this month\" — đơn đăng ký gian hàng phải đến trước cuối tháng → TRUE."
        },
        {
          "type": "tfng",
          "q": "The committee makes no commitment about clean-up.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"a professional clean-up will restore the square\" — ban tổ chức cam kết dọn dẹp chuyên nghiệp trước sáng thứ Hai → FALSE."
        },
        {
          "type": "tfng",
          "q": "The festival is the largest event in the region.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"bringing visitors to the town centre\" — bài nói lễ hội kéo khách đến trung tâm, không xếp hạng quy mô nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Businesses may sponsor a stage or workshop tent.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"sponsor a stage, a workshop tent\" — doanh nghiệp có thể tài trợ sân khấu hoặc lều hội thảo → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the purpose of the email?",
          "options": [
            "To close the market square in every case.",
            "To complain about litter at all times.",
            "To invite businesses to participate.",
            "To sell the festival for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"invite your business to take part\" — email mời doanh nghiệp tham gia lễ hội theo ba cách. Phương án (A) sai vì quảng trường được dùng cho lễ hội; phương án (B) cũng không khớp vì rác được cam kết dọn sạch."
        },
        {
          "type": "mcq",
          "q": "What must food stall applicants provide?",
          "options": [
            "Proof of insurance.",
            "A sponsorship agreement.",
            "Pavement furniture.",
            "Volunteers for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"proof of insurance where food is sold\" — gian hàng thực phẩm cần bằng chứng bảo hiểm. Phương án (B) sai vì tài trợ là lựa chọn riêng; phương án (C) cũng không khớp vì tình nguyện viên do ban tổ chức quản lý."
        },
        {
          "type": "mcq",
          "q": "What promotion do participants receive?",
          "options": [
            "Free rent for a year in every case.",
            "Television advertising at all times.",
            "New shop signs for everyone involved.",
            "Programme, website, and stage announcements."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"promote participating businesses\" — quảng bá trong chương trình, trang web và thông báo sân khấu. Phương án (A) sai vì miễn thuê không được hứa; phương án (B) cũng không khớp vì quảng cáo truyền hình không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What disruption does the organiser recognise?",
          "options": [
            "Roads closed for a month in every case.",
            "Deliveries rescheduled and regular shoppers staying away.",
            "Shops forced to close at all times.",
            "Noise all night every night for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"deliveries must be rescheduled\" — giao hàng phải đổi lịch và khách quen có thể tránh đi. Phương án (A) sai vì đường chỉ dùng cuối tuần lễ hội; phương án (C) cũng không khớp vì cửa hàng được mời mở rộng."
        }
      ]
    },
    {
      "id": "how-maps-shape-our-view",
      "title": "How Maps Shape Our View of the World",
      "topic": "history",
      "level": "B2",
      "emoji": "🗺️",
      "summaryVi": "Bài viết về cách bản đồ định hình nhận thức: phép chiếu, điều được đặt ở trung tâm, điều bị bỏ sót, với từ vựng học thuật.",
      "summaryEn": "Every map distorts the Earth and chooses a centre, so reading maps critically means asking what is enlarged, omitted and placed in the middle.",
      "text": "A map feels like a window onto the world, neutral and complete. In reality, every map is an argument. The Earth is curved, so a flat map always distorts it. Map makers must choose what to show. Shape, area, distance, and direction cannot all be kept at once. Something significant is always sacrificed, and the choice shapes what readers notice.\n\nProjection is the most technical of these decisions. A map that keeps familiar shapes may enlarge land near the poles, making some countries look far bigger than they are. Generations of schoolchildren absorbed that enlarged view without questioning it, and size quietly became associated with importance. To analyse a map properly, one must ask not only what it shows, but how it bends reality to show it.\n\nThe centre is another quiet argument. Maps usually place the maker's own region in the middle, with other places arranged around the edges. This is natural, even comforting, but it teaches a perspective: we are central, others are peripheral. A map centred elsewhere can feel strangely wrong at first, which reveals how deeply the familiar version has settled into the imagination.\n\nOmission matters as much as inclusion. A road map omits footpaths, a tourist map omits factories, and a historical map may omit peoples who were present but inconvenient to the story being told. Within the framework of its purpose, each omission may be reasonable. The danger comes when readers forget that a selection was made and treat the map as the territory itself.\n\nDigital maps have not removed these choices; they have hidden them behind smooth zooming and personalised results. The places shown first and the routes suggested reflect choices made by designers. Convenience can make a representation feel like simple truth. Historical maps make the point vividly. Coastlines wobble, interiors are filled with guesswork, and distant peoples are drawn from rumour. Modern readers smile at the errors, yet our own maps contain their own quiet fictions: borders that look settled, places that are labelled or ignored, and a centre that feels natural only because we grew up with it.\n\nNone of this makes maps dishonest or useless. It makes them human. A good reader of maps, like a good reader of articles, asks who made this, for what purpose, and what has been left outside the frame.",
      "keywords": [
        "projection",
        "distortion",
        "centre",
        "analyse",
        "significant",
        "framework",
        "perspective",
        "representation"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Flattening the Earth always involves distortion.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"cannot be flattened without distortion\" — làm phẳng bề mặt cong luôn gây biến dạng → TRUE."
        },
        {
          "type": "tfng",
          "q": "Digital maps have removed all choices from mapmaking.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"they have hidden them\" — bản đồ số giấu lựa chọn sau thao tác phóng mượt mà → FALSE."
        },
        {
          "type": "tfng",
          "q": "Schoolchildren today use better maps than earlier generations.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Generations of schoolchildren\" — bài nói trẻ em hấp thụ hình ảnh phóng đại, không so sánh bản đồ nay nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Maps usually place the maker's region in the centre.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"place the maker's own region in the middle\" — bản đồ thường đặt vùng của người vẽ ở trung tâm → TRUE."
        },
        {
          "type": "mcq",
          "q": "What must mapmakers choose to preserve?",
          "options": [
            "Only colour in every case.",
            "Every detail equally at all times.",
            "Nothing at all for everyone involved.",
            "Shape, area, distance, or direction."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"what to preserve: shape, area, distance, or direction\" — không thể giữ mọi thứ, phải hy sinh điều đáng kể. Phương án (A) sai vì màu sắc không phải lựa chọn chính; phương án (B) cũng không khớp vì mọi chi tiết không thể giữ nguyên."
        },
        {
          "type": "mcq",
          "q": "How can enlarged polar land affect readers?",
          "options": [
            "Countries disappear in every case.",
            "Size becomes associated with importance.",
            "Maps become useless at all times.",
            "Children refuse geography for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"size quietly became associated with importance\" — kích thước phóng đại gắn với tầm quan trọng trong tâm trí. Phương án (A) sai vì quốc gia không biến mất; phương án (C) cũng không khớp vì bản đồ vẫn hữu ích."
        },
        {
          "type": "mcq",
          "q": "Why does omission matter?",
          "options": [
            "Maps become too detailed in every case.",
            "Footpaths are dangerous at all times.",
            "Readers may treat selection as the whole territory.",
            "Tourists dislike factories for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"treat the map as the territory itself\" — người đọc quên lựa chọn đã được thực hiện. Phương án (A) sai vì bản đồ bỏ sót chứ không quá chi tiết; phương án (B) cũng không khớp vì đường mòn chỉ là ví dụ."
        },
        {
          "type": "mcq",
          "q": "What should a good map reader ask?",
          "options": [
            "Who made it, for what purpose, and what is omitted?",
            "How much does it cost?",
            "Is it colourful enough?",
            "Does it zoom smoothly?"
          ],
          "answer": 0,
          "explain": "Liên quan: \"who made this, for what purpose\" — hỏi người làm, mục đích và điều bị bỏ ngoài khung. Phương án (B) sai vì giá không được nhắc; phương án (C) cũng không khớp vì phóng mượt giấu lựa chọn."
        }
      ]
    },
    {
      "id": "how-to-book-a-doctor-appointment",
      "title": "How to Book a Doctor's Appointment",
      "topic": "health",
      "level": "B1",
      "emoji": "🩺",
      "summaryVi": "Bài hướng dẫn thực tế cho bệnh nhân mới đặt lịch khám: mang theo gì, nói gì khi gọi điện và điều gì chờ đợi tại phòng khám.",
      "summaryEn": "New patients can book a doctor's appointment calmly by preparing documents, describing symptoms briefly, and arriving early with a list of medicines.",
      "text": "Booking a doctor's appointment for the first time can feel stressful, especially in a new town. The process is usually simple, however, if you prepare a few things before you call. Most clinics ask new patients to arrive early, so keep that in mind when you choose a time.\n\nFirst, find your identity card, your insurance card if you have one, and a list of any medicines you take regularly. Write down your main symptoms in short, clear words: where the pain is, when it started, and whether you have a fever, so that you can speak calmly on the phone.\n\nWhen you call, say your name, explain that you are a new patient, and describe the problem briefly. The receptionist may ask whether the matter is urgent. Answer honestly, but do not exaggerate. If the clinic is fully booked, ask politely when the next free appointment is, or whether another doctor can see you sooner.\n\nOn the day, arrive fifteen minutes early with your documents. You may need to fill in a form about your health history and allergies. In the waiting room, keep your phone on silent and listen for your name. If you cannot come, call to cancel as soon as possible so another patient can take your place.\n\nAfter the visit, check that you understand any prescription and the date of a follow-up appointment before you leave. Write the instructions down while they are fresh. A little preparation turns a worrying task into an ordinary one.",
      "keywords": [
        "appointment",
        "reception",
        "symptoms",
        "insurance",
        "prescription",
        "waiting room",
        "documents",
        "cancel",
        "clinic",
        "patient"
      , "exaggerate"],
      "questions": [
        {
          "type": "tfng",
          "q": "New patients are often asked to arrive early.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"ask new patients to arrive early\" — hầu hết phòng khám yêu cầu bệnh nhân mới đến sớm → TRUE."
        },
        {
          "type": "tfng",
          "q": "You should exaggerate symptoms to get a faster appointment.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"do not exaggerate\" — bài khuyên trả lời trung thực, không phóng đại triệu chứng → FALSE."
        },
        {
          "type": "tfng",
          "q": "The clinic charges new patients more than regular patients.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"insurance card if you have one\" — bài chỉ nhắc thẻ bảo hiểm, không nói phí khám nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "You should cancel if you cannot come.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"call to cancel as soon as possible\" — hủy lịch sớm để bệnh nhân khác có chỗ → TRUE."
        },
        {
          "type": "mcq",
          "q": "What should you prepare before calling?",
          "options": [
            "A list of medicines and symptoms.",
            "A gift for the doctor in every case.",
            "Your school reports at all times.",
            "A taxi for the whole day for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"a list of any medicines\" — chuẩn bị giấy tờ, thuốc đang dùng và triệu chứng chính. Phương án (B) sai vì quà cho bác sĩ không được nhắc; phương án (C) cũng không khớp vì học bạ không liên quan."
        },
        {
          "type": "mcq",
          "q": "What may the receptionist ask?",
          "options": [
            "Your favourite food in every case.",
            "Where you went on holiday at all times.",
            "How tall your children are for everyone involved.",
            "Whether the matter is urgent."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"whether the matter is urgent\" — lễ tân hỏi mức độ khẩn cấp để sắp xếp lịch. Phương án (A) sai vì món ăn yêu thích không được hỏi; phương án (B) cũng không khớp vì kỳ nghỉ không liên quan."
        },
        {
          "type": "mcq",
          "q": "What might you fill in at the clinic?",
          "options": [
            "A job application in every case.",
            "A form about health history and allergies.",
            "A travel survey at all times.",
            "A cooking questionnaire for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"a form about your health history and allergies\" — mẫu khai tiền sử bệnh và dị ứng là việc thường gặp. Phương án (A) sai vì đơn xin việc không thuộc phòng khám; phương án (C) cũng không khớp vì khảo sát du lịch không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What should you check before leaving?",
          "options": [
            "The colour of the waiting room in every case.",
            "The doctor's holiday plans at all times.",
            "Prescription instructions and follow-up date.",
            "Your phone battery for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"understand any prescription\" — kiểm tra đơn thuốc và ngày tái khám trước khi về. Phương án (A) sai vì màu phòng chờ không quan trọng; phương án (B) cũng không khớp vì kế hoạch nghỉ của bác sĩ không được nhắc."
        }
      ]
    },
    {
      "id": "learning-english-through-films",
      "title": "Learning English Through Films",
      "topic": "language",
      "level": "B1",
      "emoji": "🎬",
      "summaryVi": "Bài viết về học tiếng Anh qua phim: phụ đề, xem lại, bắt chước giọng nói và cách chọn phim phù hợp trình độ.",
      "summaryEn": "Films help English learners when they use subtitles wisely, rewatch short scenes and shadow speakers, rather than simply watching for entertainment.",
      "text": "Watching films in English is enjoyable, but enjoyment alone does not ensure learning. Many learners watch with subtitles in their own language and remember the story while learning almost no English. The good news is that a few simple habits can turn a film into a powerful teacher.\n\nStart with subtitles in English, not in your first language. Reading the words while hearing them connects spelling, sound, and meaning. Choose a film you have already seen, so the plot is familiar and your attention is free to notice the language. Series with everyday dialogue are often better than action films full of shouting and explosions.\n\nWork with short scenes instead of whole films. Watch two or three minutes, pause, and repeat useful lines aloud. This technique, called shadowing, means copying the speaker's rhythm and intonation as closely as you can. It feels strange at first, but it improves pronunciation and makes common phrases automatic.\n\nWrite down a small number of new expressions, not every unknown word. Five useful phrases from one scene, reviewed the next day, are worth more than fifty words copied and forgotten. Notice how characters greet, apologise, disagree, and joke, because these are the phrases you will actually use.\n\nFinally, rewatch the same scene after a week without subtitles. You will be surprised by how much more you understand. Films cannot replace conversation or study, but used actively, they bring real voices, real speed, and real culture into your learning.",
      "keywords": [
        "subtitles",
        "scenes",
        "shadowing",
        "pronunciation",
        "dialogue",
        "rewatch",
        "plot",
        "watching",
        "english",
        "enjoyable"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Subtitles in your own language can stop you learning English.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"learning almost no English\" — phụ đề tiếng mẹ đẻ khiến người học nhớ truyện mà ít học tiếng Anh → TRUE."
        },
        {
          "type": "tfng",
          "q": "Action films are always the best choice for learners.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"better than action films\" — phim hội thoại đời thường thường tốt hơn phim hành động → FALSE."
        },
        {
          "type": "tfng",
          "q": "Shadowing is the fastest way to learn pronunciation.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"improves pronunciation\" — bài nói bắt chước cải thiện phát âm, không xếp hạng nhanh nhất nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Reviewing five phrases is better than copying fifty words.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"worth more than fifty words\" — năm cụm hữu ích ôn lại giá trị hơn năm mươi từ chép rồi quên → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why choose a film you have already seen?",
          "options": [
            "The plot is familiar, so attention goes to language.",
            "It is always cheaper in every case.",
            "Subtitles are unavailable at all times.",
            "Actors speak more slowly for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"the plot is familiar\" — cốt truyện quen giúp tập trung vào ngôn ngữ. Phương án (B) sai vì giá phim không được nhắc; phương án (C) cũng không khớp vì phụ đề tiếng Anh được khuyên dùng."
        },
        {
          "type": "mcq",
          "q": "What is shadowing?",
          "options": [
            "Watching in the dark in every case.",
            "Writing subtitles at all times.",
            "Translating the plot for everyone involved.",
            "Copying rhythm and intonation aloud."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"copying the speaker's rhythm and intonation\" — bắt chước nhịp và ngữ điệu của người nói thành tiếng. Phương án (A) sai vì xem trong tối không phải kỹ thuật; phương án (B) cũng không khớp vì viết phụ đề không được khuyên."
        },
        {
          "type": "mcq",
          "q": "How many expressions should you write down?",
          "options": [
            "Every unknown word in every case.",
            "A small number, such as five.",
            "None at all at all times.",
            "Fifty from each scene for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"Five useful phrases from one scene\" — ghi ít cụm hữu ích và ôn lại hôm sau. Phương án (A) sai vì ghi mọi từ lạ bị khuyên tránh; phương án (C) cũng không khớp vì năm mươi từ bị coi kém giá trị."
        },
        {
          "type": "mcq",
          "q": "What happens when you rewatch after a week?",
          "options": [
            "The film becomes boring in every case.",
            "Subtitles disappear forever.",
            "You understand much more.",
            "You forget the plot for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"how much more you understand\" — xem lại không phụ đề cho thấy tiến bộ rõ rệt. Phương án (A) sai vì phim không nhất thiết nhàm chán; phương án (B) cũng không khớp vì cốt truyện đã quen từ đầu."
        }
      ]
    },
    {
      "id": "learning-from-failure",
      "title": "Learning From Failure at Work",
      "topic": "work",
      "level": "B2",
      "emoji": "📉",
      "summaryVi": "Bài viết về văn hóa đổ lỗi và văn hóa học hỏi nơi làm việc, với cụm từ và phrasal verbs như come up with, take on, carry out.",
      "summaryEn": "Workplaces that punish failure hide mistakes, whereas learning cultures examine them openly, so teams come up with better ideas and take on harder problems.",
      "text": "Every organisation claims to value learning, yet many punish the very failures that learning requires. A project misses its target, a product disappoints customers, or an experiment produces embarrassing results. What happens next reveals the culture more honestly than any statement of values on the wall.\n\nIn a blame culture, people protect themselves first. Mistakes are hidden, softened, or passed to another team, and meetings become exercises in self-defence. Managers receive polished reports that conceal the real problem until it is too large to ignore. Employees learn a clear lesson: never take on a difficult task, never volunteer an untested idea, and never be the person holding the problem when the music stops.\n\nA learning culture behaves differently. Teams carry out a calm review after a failure, separating what was known at the time from what is obvious in hindsight. They ask what the system allowed, where feedback arrived too late, and which assumptions proved false. Individuals remain accountable, but accountability means explaining and improving, not simply being punished.\n\nThe difference shows in innovation. People who trust that a sensible experiment will not end their career are willing to come up with unusual ideas and test them small. Some tests fail, cheaply and informatively. In a blame culture, by contrast, only safe ideas survive, and the organisation slowly becomes expert at doing yesterday's work slightly more efficiently.\n\nLeaders set the tone by how they respond to bad news. Thanking the messenger, asking curious questions, and admitting their own mistakes are not soft gestures; they are practical investments in honesty. A team that tells the truth early gives managers time to act, whereas a frightened team delivers surprises. Documentation helps turn individual lessons into organisational memory. A short, honest record of what was tried, what happened, and what will change prevents the same failure from being rediscovered by the next team. Without such records, learning depends on who happens to remember, and memory leaves the building whenever experienced staff move on to new jobs elsewhere.\n\nFailure will never be pleasant, and it should not be celebrated carelessly. But treated as information rather than shame, it becomes one of the most valuable resources a workplace has. The organisations that improve fastest are rarely those that fail least; they are those that learn most from each failure.",
      "keywords": [
        "failure",
        "blame",
        "culture",
        "take on",
        "carry out",
        "feedback",
        "experiment",
        "trust",
        "improve"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Blame cultures encourage people to hide mistakes.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"Mistakes are hidden\" — văn hóa đổ lỗi khiến người ta giấu lỗi để tự bảo vệ → TRUE."
        },
        {
          "type": "tfng",
          "q": "Accountability in a learning culture means only punishment.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"not simply being punished\" — trách nhiệm nghĩa là giải thích và cải thiện, không chỉ bị phạt → FALSE."
        },
        {
          "type": "tfng",
          "q": "Safe ideas are always more profitable than experiments.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"only safe ideas survive\" — bài nói ý tưởng an toàn tồn tại trong văn hóa đổ lỗi, không so sánh lợi nhuận nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Leaders set the tone by responding to bad news.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"Leaders set the tone\" — lãnh đạo định giọng điệu bằng cách phản ứng với tin xấu → TRUE."
        },
        {
          "type": "mcq",
          "q": "What lesson does a blame culture teach?",
          "options": [
            "Take on difficult tasks in every case.",
            "Report problems early at all times.",
            "Never volunteer untested ideas.",
            "Trust managers for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"never volunteer an untested idea\" — người lao động học cách tránh việc khó và ý tưởng mới. Phương án (A) sai vì nhận việc khó bị trừng phạt gián tiếp; phương án (B) cũng không khớp vì báo cáo sớm không được khuyến khích."
        },
        {
          "type": "mcq",
          "q": "What does a learning culture review?",
          "options": [
            "What the system allowed and which assumptions failed.",
            "Who to punish first in every case.",
            "Only successes at all times.",
            "Competitors' mistakes for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"what the system allowed\" — xem xét hệ thống, phản hồi muộn và giả định sai. Phương án (B) sai vì phạt trước là văn hóa đổ lỗi; phương án (C) cũng không khớp vì thành công không phải trọng tâm."
        },
        {
          "type": "mcq",
          "q": "Why do trusted teams innovate more?",
          "options": [
            "Failure is celebrated carelessly.",
            "Managers ignore results at all times.",
            "Ideas are always safe for everyone involved.",
            "Experiments will not end careers."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"will not end their career\" — tin tưởng thử nghiệm hợp lý không hủy sự nghiệp giúp dám nghĩ khác. Phương án (A) sai vì thất bại không nên ăn mừng cẩu thả; phương án (B) cũng không khớp vì kết quả vẫn được xem xét."
        },
        {
          "type": "mcq",
          "q": "Which organisations improve fastest?",
          "options": [
            "Those that fail least in every case.",
            "Those that learn most from failure.",
            "Those with polished reports at all times.",
            "Those that hide problems for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"learn most from each failure\" — học nhiều nhất từ thất bại mới cải thiện nhanh nhất. Phương án (A) sai vì ít thất bại không bảo đảm học hỏi; phương án (C) cũng không khớp vì báo cáo bóng bẩy che giấu vấn đề."
        }
      ]
    },
    {
      "id": "microbes-in-our-food",
      "title": "Microbes and the Food We Eat",
      "topic": "science",
      "level": "B2",
      "emoji": "🧀",
      "summaryVi": "Bài viết về lên men: vi sinh vật biến đổi hương vị và thời gian bảo quản của bánh mì, sữa chua, dưa muối một cách an toàn.",
      "summaryEn": "Fermentation uses helpful microbes to transform flavour and preserve food, from bread and yoghurt to pickles, long before refrigeration existed.",
      "text": "Long before refrigeration, people learned to keep food by encouraging the right microbes and discouraging the wrong ones. Fermentation is the name for this controlled transformation, and it sits quietly inside many familiar foods: bread, yoghurt, cheese, pickles, and countless sauces and drinks across the world.\n\nThe process begins when bacteria or yeast feed on sugars in the food. As they grow, they produce acids, gases, or alcohol, depending on the type of microbe and the conditions provided. In bread dough, yeast creates gas that lifts the loaf. In yoghurt, bacteria turn milk sugar into lactic acid, thickening the milk and giving it a clean, sharp taste.\n\nAcid is also a preservative. Many harmful microbes struggle to survive in sour conditions, which is why pickled vegetables can keep far longer than fresh ones. Salt, temperature, and time must be balanced carefully, however. Fermentation is not magic; it is management, and a neglected jar can spoil as surely as any other food.\n\nFlavour is the other great gift. Fermentation creates complexity that fresh ingredients alone rarely achieve: the tang of a pickle, the depth of a mature cheese, the gentle sourness of good bread. Cooks who understand this treat microbes as partners rather than enemies, feeding them and watching for signs that the transformation is proceeding well.\n\nModern industry has standardised many of these processes, selecting reliable cultures and controlling conditions with precision. At home, many fermenters rediscover older traditions with cabbage, cucumbers and jars on the kitchen counter. Both approaches depend on the same ancient partnership between human patience and microbial appetite. Safety depends on respecting the process. Clean jars, correct salt levels, and attention to smell and appearance are not old-fashioned fussiness; they are how generations learned to tell a healthy ferment from a spoiled one. Modern guidance can help beginners, but the principle remains the same: encourage the right microbes, and give them conditions in which they can win.\n\nTo eat fermented food is to accept that not all microbes are threats. Some, given the right conditions, preserve our food, improve its flavour, and connect today's kitchen to thousands of ordinary meals that came before it.",
      "keywords": [
        "microbes",
        "fermentation",
        "yoghurt",
        "pickles",
        "flavour",
        "preserve",
        "bacteria",
        "yeast",
        "acid",
        "tradition"
      , "preservative"],
      "questions": [
        {
          "type": "tfng",
          "q": "Fermentation helped preserve food before refrigeration.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"Long before refrigeration\" — lên men bảo quản thực phẩm từ trước khi có tủ lạnh → TRUE."
        },
        {
          "type": "tfng",
          "q": "A neglected fermenting jar can never spoil.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"a neglected jar can spoil\" — lọ lên men bị bỏ quên vẫn có thể hỏng → FALSE."
        },
        {
          "type": "tfng",
          "q": "Yoghurt is the most popular fermented food in the world.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"bread, yoghurt, cheese, pickles\" — bài liệt kê nhiều thực phẩm lên men, không xếp hạng phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Yeast produces gas that lifts bread dough.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"yeast creates gas that lifts the loaf\" — men tạo khí làm bột bánh nở → TRUE."
        },
        {
          "type": "mcq",
          "q": "What do microbes produce as they feed?",
          "options": [
            "Only water in every case.",
            "Acids, gases, or alcohol.",
            "Plastic packaging at all times.",
            "Heat and light for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"produce acids, gases, or alcohol\" — vi sinh vật tạo axit, khí hoặc cồn tùy loại và điều kiện. Phương án (A) sai vì nước không phải sản phẩm chính; phương án (C) cũng không khớp vì bao bì không liên quan."
        },
        {
          "type": "mcq",
          "q": "Why does acid preserve pickles?",
          "options": [
            "Acid removes all salt in every case.",
            "Pickles become frozen at all times.",
            "Harmful microbes struggle in sour conditions.",
            "Jars are always sealed for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"struggle to survive in sour conditions\" — môi trường chua ức chế nhiều vi sinh vật gây hại. Phương án (A) sai vì muối vẫn cần cân bằng; phương án (B) cũng không khớp vì dưa muối không đông lạnh."
        },
        {
          "type": "mcq",
          "q": "What flavour does fermentation create?",
          "options": [
            "Complexity and tang.",
            "Only sweetness in every case.",
            "No change at all at all times.",
            "Bitterness in every food."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"creates complexity\" — lên men tạo vị chua, sâu và phức tạp. Phương án (B) sai vì vị ngọt không phải quà chính; phương án (C) cũng không khớp vì hương vị thay đổi rõ rệt."
        },
        {
          "type": "mcq",
          "q": "How do cooks treat microbes in fermentation?",
          "options": [
            "As enemies to destroy in every case.",
            "As decoration at all times.",
            "As a modern invention for everyone involved.",
            "As partners to feed and watch."
          ],
          "answer": 3,
          "explain": "Liên quan: \"treat microbes as partners\" — đầu bếp coi vi sinh vật là đối tác cần nuôi và theo dõi. Phương án (A) sai vì không phải mọi vi sinh vật đều là mối đe dọa; phương án (B) cũng không khớp vì lên men là truyền thống cổ xưa."
        }
      ]
    },
    {
      "id": "open-plan-or-private",
      "title": "Open-Plan or Private Offices?",
      "topic": "work",
      "level": "B2",
      "emoji": "🖥️",
      "summaryVi": "Bài viết cân nhắc văn phòng mở và phòng riêng: tiếng ồn, làm việc nhóm, riêng tư, với từ nối đối lập và kết quả.",
      "summaryEn": "Open-plan offices encourage collaboration but damage concentration, whereas private rooms protect focus at a cost, so the writer favours a thoughtful mixture.",
      "text": "The open-plan office was sold as a democratic idea. Remove the walls, the argument ran, and ideas would flow as freely as people. Managers would sit beside junior staff, teams would overhear useful information, and the hierarchy of corner offices would melt away. It is an attractive story, and in some workplaces it may even be true.\n\nThe difficulty is that conversation is both the benefit and the cost. A quick question across a desk can solve a problem in seconds, whereas the same conversation, overheard for the tenth time, destroys concentration. Work that requires sustained attention, such as writing, coding, or careful analysis, suffers most. Consequently, employees invent defences: headphones, booked meeting rooms, or working from home on the days that matter.\n\nPrivate offices solve the noise problem but create others. They are expensive, they can isolate people from colleagues, and they often become status symbols rather than tools. A closed door may protect one person's focus while signalling to everyone else that interruption is unwelcome, even when a short conversation would help the whole team.\n\nThe evidence of everyday experience suggests that the question itself is badly framed. People do not need one kind of space all day; they need different spaces for different tasks. A morning of collaboration and an afternoon of deep work make opposite demands, and a building that offers only one answer will frustrate somebody by lunchtime.\n\nA thoughtful mixture is therefore more promising than either extreme. Open areas for teamwork, small quiet rooms that anyone can book, and clear social rules about interruption give employees some control over their environment. Control, notably, is what people miss most in noisy offices: not silence itself, but the ability to choose it. Hybrid working has complicated the picture further. An office that is half empty on some days and crowded on others needs furniture and rules that can flex. Booking systems for quiet rooms, honest signals about availability, and team agreements on which days are for collaboration can prevent the worst frustrations. Design, in other words, now includes the calendar as well as the floor plan.\n\nOffices will keep changing as work changes, so the test of any design should not be whether it looks modern in a brochure, but whether ordinary people can think, talk, and rest inside it without fighting the building all day.",
      "keywords": [
        "open-plan",
        "privacy",
        "concentration",
        "collaboration",
        "noise",
        "interruptions",
        "whereas",
        "consequently",
        "design"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Open-plan offices were presented as a democratic idea.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"sold as a democratic idea\" — văn phòng mở được giới thiệu như ý tưởng dân chủ bỏ tường ngăn → TRUE."
        },
        {
          "type": "tfng",
          "q": "Private offices have no disadvantages.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"They are expensive\" — phòng riêng đắt, cô lập và thành biểu tượng địa vị → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most employees prefer working from home every day.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"working from home on the days that matter\" — bài chỉ nói làm tại nhà vào ngày quan trọng, không nói sở thích chung nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "People miss control over their environment in noisy offices.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"the ability to choose it\" — điều người ta nhớ nhất là khả năng chọn sự yên tĩnh → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is both benefit and cost of open-plan offices?",
          "options": [
            "Expensive rent.",
            "Corner offices.",
            "Conversation.",
            "Headphones for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"conversation is both the benefit and the cost\" — trò chuyện vừa giải quyết nhanh vừa phá tập trung. Phương án (A) sai vì tiền thuê thuộc phòng riêng; phương án (B) cũng không khớp vì tai nghe là cách phòng thủ."
        },
        {
          "type": "mcq",
          "q": "Which work suffers most from noise?",
          "options": [
            "Sustained attention work.",
            "Team celebrations in every case.",
            "Quick questions at all times.",
            "Walking meetings for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"requires sustained attention\" — viết, lập trình, phân tích cần chú ý bền bỉ chịu hại nhất. Phương án (B) sai vì câu hỏi nhanh hưởng lợi từ mở; phương án (C) cũng không khớp vì ăn mừng nhóm không cần yên tĩnh."
        },
        {
          "type": "mcq",
          "q": "Why is the question badly framed?",
          "options": [
            "Offices are too expensive in every case.",
            "Managers dislike walls at all times.",
            "Nobody works in offices for everyone involved.",
            "People need different spaces for different tasks."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"different spaces for different tasks\" — nhu cầu thay đổi theo công việc trong ngày. Phương án (A) sai vì chi phí chỉ là một yếu tố; phương án (B) cũng không khớp vì quản lý ngồi cùng nhân viên là ý tưởng ban đầu."
        },
        {
          "type": "mcq",
          "q": "What mixture does the writer favour?",
          "options": [
            "Only private offices in every case.",
            "Open areas plus bookable quiet rooms.",
            "No offices at all at all times.",
            "Meeting rooms only for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"small quiet rooms that anyone can book\" — khu mở cho nhóm và phòng yên tĩnh đặt trước cho tập trung. Phương án (A) sai vì phòng riêng cực đoan bị phê phán; phương án (C) cũng không khớp vì không văn phòng không phải đề xuất."
        }
      ]
    },
    {
      "id": "stargazing-for-beginners",
      "title": "Stargazing for Beginners",
      "topic": "space",
      "level": "B1",
      "emoji": "⭐",
      "summaryVi": "Bài hướng dẫn bắt đầu ngắm sao: tìm chỗ tối, kiên nhẫn, dùng bản đồ sao, mặc ấm và nhận biết các chòm sao dễ thấy.",
      "summaryEn": "Beginners can enjoy stargazing with a dark spot, warm clothes, patience and a simple star map, starting with the brightest constellations.",
      "text": "You do not need an expensive telescope to enjoy the night sky. In fact, beginners often see more with their own eyes, because a telescope shows a very small piece of sky at a time. What you really need is darkness, patience, and a clear evening away from bright street lights.\n\nChoose a place with a wide view of the horizon, such as a field, a hill, or a quiet beach. Arrive before it is fully dark so you can find a safe spot and lay out a blanket. Your eyes need about twenty minutes to adjust to the darkness, so avoid looking at your phone during that time.\n\nStart with the brightest objects. The Moon is beautiful through binoculars, and its craters are easy to see near the edge of the shadow. A star map or a simple app can help you find a famous constellation, but try to learn its shape with your eyes first. Soon you will recognise it without any help.\n\nDress more warmly than you think necessary, because standing still at night is colder than walking. Bring a hot drink, a torch with a red cover if you have one, and a friend to share the wonder. Red light protects your night vision better than white light.\n\nDo not expect to see everything on the first night. Clouds, moonlight, and city glow all change the view. Stargazing rewards people who return often and notice slowly. Each clear night teaches your eyes something new.",
      "keywords": [
        "stargazing",
        "constellation",
        "telescope",
        "darkness",
        "patience",
        "blanket",
        "moonlight",
        "horizon",
        "binoculars"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Beginners need an expensive telescope to start.",
          "answer": "FALSE",
          "explain": "Căn cứ: \"You do not need an expensive telescope\" — người mới không cần kính thiên văn đắt tiền → FALSE."
        },
        {
          "type": "tfng",
          "q": "Eyes need time to adjust to darkness.",
          "answer": "TRUE",
          "explain": "Trích dẫn: \"adjust to the darkness\" — mắt cần khoảng hai mươi phút thích nghi bóng tối → TRUE."
        },
        {
          "type": "tfng",
          "q": "Winter is the best season for stargazing everywhere.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"a clear evening\" — bài chỉ cần tối trời quang, không xếp hạng mùa nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Red light protects night vision better than white light.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"Red light protects your night vision\" — ánh sáng đỏ bảo vệ thị lực ban đêm tốt hơn → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why can beginners see more with their own eyes?",
          "options": [
            "Eyes are stronger than glass in every case.",
            "A telescope shows a small piece of sky.",
            "Stars are brighter indoors at all times.",
            "Maps are forbidden for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"a very small piece of sky at a time\" — kính thiên văn chỉ cho thấy một mảnh trời nhỏ. Phương án (A) sai vì mắt không mạnh hơn kính; phương án (C) cũng không khớp vì sao không sáng hơn trong nhà."
        },
        {
          "type": "mcq",
          "q": "What should you avoid while your eyes adjust?",
          "options": [
            "Sitting on a blanket in every case.",
            "Drinking something hot.",
            "Looking at your phone.",
            "Talking to a friend for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"avoid looking at your phone\" — ánh sáng điện thoại làm chậm thích nghi bóng tối. Phương án (A) sai vì chăn được khuyên mang theo; phương án (B) cũng không khớp vì đồ uống nóng được gợi ý."
        },
        {
          "type": "mcq",
          "q": "What is easy to see on the Moon through binoculars?",
          "options": [
            "Craters near the edge of the shadow.",
            "Rivers and forests in every case.",
            "Cities and roads at all times.",
            "Clouds and rain for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"its craters are easy to see\" — miệng hố gần rìa bóng tối dễ quan sát qua ống nhòm. Phương án (B) sai vì sông rừng không có trên Mặt Trăng trong bài; phương án (C) cũng không khớp vì thành phố không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What does stargazing reward?",
          "options": [
            "Buying new equipment in every case.",
            "Staying indoors at all times.",
            "Watching only the Moon for everyone involved.",
            "Returning often and noticing slowly."
          ],
          "answer": 3,
          "explain": "Liên quan: \"rewards people who return often\" — ngắm sao thưởng cho người quay lại thường xuyên và quan sát chậm rãi. Phương án (A) sai vì thiết bị mới không phải điều kiện; phương án (B) cũng không khớp vì ở trong nhà trái hướng dẫn."
        }
      ]
    },
    {
      "id": "the-ethics-of-pet-ownership",
      "title": "The Ethics of Pet Ownership",
      "topic": "society",
      "level": "B2",
      "emoji": "🐈",
      "summaryVi": "Bài tạp chí về trách nhiệm nuôi thú cưng: chi phí, xu hướng giống, cứu hộ động vật và lập trường rõ ràng của người viết.",
      "summaryEn": "Keeping pets brings companionship but also duties of time, money and care, and the writer argues that rescue and honest self-knowledge should come before fashion.",
      "text": "A pet can transform a house. The dog waiting at the door, the cat asleep in a patch of sun, the small rituals of feeding and walking give shape to a day and soften its loneliness. It is hardly surprising that so many people regard an animal not as a possession but as a member of the family.\n\nThat language, however, creates obligations. A family member is not discarded when it becomes old, ill, or inconvenient. Yet shelters receive animals every week whose owners underestimated the time, cost, and patience involved. Veterinary care, food, training, and holiday arrangements are not optional extras; they are the ordinary price of the companionship people celebrate.\n\nFashion makes the problem worse. When a particular breed becomes fashionable, demand rises faster than responsible breeding can supply, and unscrupulous sellers fill the gap. Animals bred for appearance may suffer health problems that owners discover only later, while less fashionable animals wait in shelters for homes that never come.\n\nRescue is not a perfect answer, and honesty matters here too. Some shelter animals need experienced owners, quiet homes, or medical care that a first-time keeper cannot provide. Choosing a rescue animal out of guilt, without asking whether the match is right, helps neither the animal nor the person. Good intentions require practical self-knowledge.\n\nMy own view is that pet ownership should begin with unfashionable questions. Can I afford this animal for its whole life? Who will care for it when I travel, move, or fall ill? Am I choosing a companion, or an accessory that photographs well? The answers may delay the purchase, and that delay is a good thing. There is also a question of honesty about lifestyle. A dog that needs long walks will not be content with a busy owner who travels constantly, however loving that owner feels. Matching an animal's needs to the life actually lived, rather than the life imagined on weekends, is one of the kindest decisions a future owner can make.\n\nAnimals cannot consent to the lives we arrange for them. That simple fact places the burden of thought on us. A pet kept well is a joy; a pet kept carelessly is a quiet injustice with a wagging tail.",
      "keywords": [
        "companionship",
        "rescue",
        "breed",
        "responsibility",
        "veterinary",
        "fashion",
        "shelter",
        "transform",
        "waiting",
        "asleep"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Shelters receive animals whose owners underestimated the commitment.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"underestimated the time, cost, and patience\" — trại cứu hộ nhận vật nuôi bị chủ đánh giá thấp trách nhiệm → TRUE."
        },
        {
          "type": "tfng",
          "q": "Fashionable breeds are always bred responsibly.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"unscrupulous sellers fill the gap\" — nhu cầu giống thời thượng thu hút người bán vô lương tâm → FALSE."
        },
        {
          "type": "tfng",
          "q": "Cats make better pets than dogs for busy people.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"The dog waiting at the door, the cat asleep\" — bài nhắc cả chó mèo, không so sánh loài nào tốt hơn nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Animals cannot consent to the lives arranged for them.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"cannot consent to the lives we arrange\" — động vật không thể đồng ý với cuộc sống ta sắp đặt → TRUE."
        },
        {
          "type": "mcq",
          "q": "What obligations does family language create?",
          "options": [
            "Not discarding the animal when inconvenient.",
            "Buying fashionable breeds in every case.",
            "Photographing the pet often at all times.",
            "Avoiding veterinary care for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"not discarded when it becomes old\" — coi là gia đình thì không bỏ rơi khi già, bệnh, bất tiện. Phương án (B) sai vì giống thời thượng gây vấn đề; phương án (C) cũng không khớp vì chăm sóc thú y là bắt buộc."
        },
        {
          "type": "mcq",
          "q": "How does fashion harm animals?",
          "options": [
            "Pets become too healthy in every case.",
            "Shelters close down at all times.",
            "Owners travel more for everyone involved.",
            "Demand outruns responsible breeding."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"demand rises faster than responsible breeding\" — nhu cầu vượt khả năng nhân giống có trách nhiệm. Phương án (A) sai vì sức khỏe giống thời thượng có thể kém; phương án (B) cũng không khớp vì trại cứu hộ vẫn đầy."
        },
        {
          "type": "mcq",
          "q": "Why is rescue not a perfect answer?",
          "options": [
            "Shelters have no animals in every case.",
            "Some animals need experienced owners or special care.",
            "Rescue animals cannot bond at all times.",
            "Guilt always helps for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"need experienced owners\" — một số vật cứu hộ cần chủ kinh nghiệm hoặc chăm sóc đặc biệt. Phương án (A) sai vì trại có nhiều vật chờ nhà; phương án (C) cũng không khớp vì tội lỗi không giúp lựa chọn đúng."
        },
        {
          "type": "mcq",
          "q": "What questions should come first?",
          "options": [
            "Will it photograph well?",
            "Is the breed fashionable?",
            "Can I afford and care for it for life?",
            "Can I return it easily?"
          ],
          "answer": 2,
          "explain": "Liên quan: \"afford this animal for its whole life\" — câu hỏi không thời thượng về chi phí và chăm sóc trọn đời. Phương án (A) sai vì chụp ảnh đẹp là động cơ bị phê phán; phương án (B) cũng không khớp vì giống thời thượng gây hại."
        }
      ]
    },
    {
      "id": "the-joy-of-a-library-card",
      "title": "The Joy of a Library Card",
      "topic": "culture",
      "level": "B1",
      "emoji": "📚",
      "summaryVi": "Bài viết về những gì thư viện hiện đại mang lại ngoài sách: không gian học, hoạt động cộng đồng và câu chuyện cá nhân.",
      "summaryEn": "A library card opens far more than books, from study space and community classes to warm welcome, as the writer's personal story shows.",
      "text": "When I was a child, a library card meant one thing: books. I would fill a bag with stories, carry them home like treasure, and return two weeks later for more. As an adult, I assumed libraries had become quiet relics in a world of phones. Then I moved to a new neighbourhood and walked into the local branch on a rainy afternoon.\n\nThe first surprise was the noise, or rather the life. Toddlers sang in a corner, students shared a long study table, and an older man learned to use email with a patient volunteer. The shelves of books were still there, but they were only part of the picture. This was a living room for the whole neighbourhood.\n\nMy card, which cost nothing, opened doors I had not expected. I borrowed novels, yes, but also a language course, a guide to repairing bicycles, and a cookbook I would never have bought. I joined a Saturday conversation group, used the computers when my laptop broke, and attended a talk by a local historian.\n\nLibraries also offer something harder to name: permission to stay without buying anything. In a city where every warm seat seems to require a coffee, that welcome matters. Nobody checks whether you are productive enough to deserve the chair. You can read, think, charge your phone, or simply watch the rain.\n\nA library card is small enough to lose in a coat pocket, yet it connects a person to books, skills, neighbours, and quiet. That is a remarkable amount of joy for a piece of plastic.",
      "keywords": [
        "library",
        "card",
        "borrow",
        "study",
        "welcome",
        "shelves",
        "stories",
        "treasure",
        "return",
        "assumed"
      , "productive"],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer thought libraries were outdated as an adult.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"quiet relics in a world of phones\" — người viết từng nghĩ thư viện là di tích yên tĩnh thời điện thoại → TRUE."
        },
        {
          "type": "tfng",
          "q": "The library card cost a lot of money.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"which cost nothing\" — thẻ thư viện miễn phí → FALSE."
        },
        {
          "type": "tfng",
          "q": "The local library is the largest in the city.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"the local branch\" — bài chỉ nói chi nhánh địa phương, không so sánh kích thước nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "People can stay in the library without buying anything.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"permission to stay without buying anything\" — thư viện cho phép ở lại mà không cần mua gì → TRUE."
        },
        {
          "type": "mcq",
          "q": "What surprised the writer first?",
          "options": [
            "The silence in every case.",
            "The price of books at all times.",
            "The life and activity inside.",
            "Empty shelves for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"the noise, or rather the life\" — sự sống động bên trong là bất ngờ đầu tiên. Phương án (A) sai vì thư viện không im lặng như tưởng; phương án (B) cũng không khớp vì sách vẫn đầy kệ."
        },
        {
          "type": "mcq",
          "q": "What did the writer borrow besides novels?",
          "options": [
            "A language course and a cookbook.",
            "A bicycle in every case.",
            "A laptop at all times.",
            "A coat for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"a language course\" — thẻ mở ra khóa ngôn ngữ, sách sửa xe, sách nấu ăn. Phương án (B) sai vì xe đạp không được mượn; phương án (C) cũng không khớp vì máy tính dùng tại chỗ khi laptop hỏng."
        },
        {
          "type": "mcq",
          "q": "Why does the welcome matter in a city?",
          "options": [
            "Libraries sell coffee cheaply in every case.",
            "Chairs are very soft at all times.",
            "Rain is common for everyone involved.",
            "Warm seats usually require buying coffee."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"every warm seat seems to require a coffee\" — nơi ấm áp thường phải mua cà phê, thư viện thì không. Phương án (A) sai vì thư viện không bán cà phê trong bài; phương án (B) cũng không khớp vì ghế mềm không phải lý do chính."
        },
        {
          "type": "mcq",
          "q": "What does the card connect a person to?",
          "options": [
            "Only old books in every case.",
            "Books, skills, neighbours, and quiet.",
            "Expensive courses at all times.",
            "A private office for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"books, skills, neighbours, and quiet\" — thẻ nhỏ kết nối sách, kỹ năng, hàng xóm và sự yên tĩnh. Phương án (A) sai vì sách cũ chỉ là một phần; phương án (C) cũng không khớp vì khóa học đắt tiền không được nhắc."
        }
      ]
    },
    {
      "id": "the-limits-of-multitasking",
      "title": "The Limits of Multitasking",
      "topic": "science",
      "level": "B2",
      "emoji": "🧠",
      "summaryVi": "Bài viết phân biệt niềm tin phổ biến về đa nhiệm với lập luận thận trọng: chuyển đổi chú ý, lỗi sai và khi nào đa nhiệm thực sự hiệu quả.",
      "summaryEn": "People rarely do two demanding tasks at once; they switch attention rapidly, paying in errors and stress, although automatic routines can safely accompany thinking.",
      "text": "Multitasking has become a badge of modern competence. Job advertisements demand it, students boast about it, and many people answer messages while cooking, listening, and half-watching a screen. The popular claim is that a busy brain is an efficient brain. Careful reasoning suggests a less flattering picture.\n\nFor demanding tasks, the mind does not truly do two things at once. It switches attention rapidly between them, and each switch carries a cost: a moment of reorientation, a higher chance of error, and a feeling of effort that accumulates into stress. Writing an email while following a meeting usually means doing both badly, however productive the flurry feels.\n\nOpinions about multitasking often confuse speed with quality. Finishing three tasks in an afternoon looks impressive until the mistakes are counted: the wrong attachment sent, the instruction misheard, the detail that must be checked again tomorrow. Facts about output must include the cost of correction, or they are merely claims dressed as measurements.\n\nThere are genuine exceptions. Automatic routines, such as walking a familiar route, folding laundry, or washing dishes, require little conscious attention and can accompany thinking, conversation, or listening quite safely. The distinction is not between one task and many, but between tasks that compete for the same mental resources and tasks that do not.\n\nThis distinction matters for how people organise work. Batching similar small tasks, protecting periods of single focus for difficult problems, and silencing notifications during those periods are not signs of slowness. They are ways of spending attention where it earns the highest return. Technology intensifies the problem by design. Notifications arrive in colours and sounds engineered to interrupt, and each interruption presents itself as urgent. Turning them off is not a rejection of modern life; it is a recognition that attention is finite. The person who chooses when to check messages is not slower than the person who reacts instantly, only less governed by other people's priorities.\n\nThe honest conclusion is unfashionable: most of us are not multitasking, we are interrupting ourselves repeatedly and calling it efficiency. Recognising the limit is the first step towards working with the mind we have, rather than the one advertisements describe.",
      "keywords": [
        "multitasking",
        "attention",
        "switching",
        "errors",
        "automatic",
        "claim",
        "opinion",
        "focus",
        "stress",
        "routine"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The mind switches attention rapidly between demanding tasks.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"switches attention rapidly between them\" — não chuyển chú ý nhanh giữa các việc đòi hỏi cao → TRUE."
        },
        {
          "type": "tfng",
          "q": "Automatic routines always compete for mental resources.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"require little conscious attention\" — việc tự động như gấp quần áo cần ít chú ý ý thức → FALSE."
        },
        {
          "type": "tfng",
          "q": "Employers who demand multitasking pay higher salaries.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Job advertisements demand it\" — bài nói quảng cáo việc làm yêu cầu đa nhiệm, không nói lương nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Mistakes must be counted when judging multitasking output.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"until the mistakes are counted\" — hiệu quả phải tính cả chi phí sửa lỗi → TRUE."
        },
        {
          "type": "mcq",
          "q": "What cost does each attention switch carry?",
          "options": [
            "Reorientation, errors, and stress.",
            "Faster learning in every case.",
            "Better memory at all times.",
            "Lower effort for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"a moment of reorientation\" — mỗi lần chuyển đổi tốn thời gian định hướng lại và tăng lỗi. Phương án (B) sai vì học nhanh hơn không được hứa; phương án (C) cũng không khớp vì nỗ lực cảm thấy tăng."
        },
        {
          "type": "mcq",
          "q": "What do opinions confuse?",
          "options": [
            "Walking with thinking.",
            "Email with meetings.",
            "Stress with rest for everyone involved.",
            "Speed with quality."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"confuse speed with quality\" — nhầm tốc độ hoàn thành với chất lượng thật. Phương án (A) sai vì đi bộ là ngoại lệ tự động; phương án (B) cũng không khớp vì căng thẳng tích lũy là chi phí."
        },
        {
          "type": "mcq",
          "q": "Which tasks can accompany thinking safely?",
          "options": [
            "Writing and meeting at once in every case.",
            "Automatic routines like folding laundry.",
            "Two difficult problems at all times.",
            "Driving and texting for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"Automatic routines\" — việc tự động ít cạnh tranh nguồn lực tinh thần. Phương án (A) sai vì viết và họp cùng lúc làm cả hai kém; phương án (C) cũng không khớp vì hai việc khó cạnh tranh chú ý."
        },
        {
          "type": "mcq",
          "q": "What work habits does the writer support?",
          "options": [
            "Constant notifications in every case.",
            "Interrupting yourself often at all times.",
            "Batching tasks and protecting single focus.",
            "Boasting about busyness for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"protecting periods of single focus\" — gom việc nhỏ và bảo vệ thời gian tập trung đơn nhiệm. Phương án (A) sai vì thông báo nên tắt lúc tập trung; phương án (B) cũng không khớp vì tự ngắt quãng bị phê phán."
        }
      ]
    },
    {
      "id": "the-office-lunch-club",
      "title": "The Office Lunch Club",
      "topic": "work",
      "level": "B1",
      "emoji": "🥗",
      "summaryVi": "Email nội bộ về câu lạc bộ ăn trưa hằng tuần của nhân viên: ngày tổ chức, đăng ký, nhu cầu ăn kiêng và chia sẻ chi phí.",
      "summaryEn": "Staff are invited to a weekly lunch club with shared costs, a sign-up sheet, and options for different dietary needs every Thursday.",
      "text": "Dear team,\nWe are starting a weekly office lunch club, and everyone is invited. The idea is simple: instead of eating alone at our desks, we will share one relaxed meal together each week. Our first lunch will be next Thursday in the kitchen area, starting at half past twelve.\n\nEach week, two volunteers will choose the menu and order or prepare the food. Costs will be shared equally, and we will keep the price low so that nobody feels excluded. A sign-up sheet is pinned beside the kitchen door. Please add your name by Tuesday evening so the volunteers know how many people to expect.\n\nWe want the club to suit everyone. When you sign up, please note any dietary needs, such as vegetarian meals or food allergies. The volunteers will always include at least one vegetarian dish, and ingredients will be listed on a small card beside each plate. If you have a serious allergy, please also speak to the volunteers directly.\n\nYou do not need to come every week. Join when you can, bring your appetite, and leave work talk at your desk if possible. The club is a chance to know colleagues from other teams and to take a proper break in the middle of the day.\n\nIf you would like to volunteer as a cook or organiser, please reply to this email. New ideas for menus are very welcome, especially simple dishes from your home region.\nBest wishes,\nAnna from Human Resources",
      "keywords": [
        "lunch club",
        "sign-up",
        "dietary",
        "shared",
        "menu",
        "colleagues",
        "kitchen",
        "vegetarian",
        "weekly"
      , "appetite"],
      "questions": [
        {
          "type": "tfng",
          "q": "The lunch club meets once a week.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"share one relaxed meal together each week\" — câu lạc bộ ăn chung một bữa mỗi tuần → TRUE."
        },
        {
          "type": "tfng",
          "q": "Staff must attend every week.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"You do not need to come every week\" — nhân viên tham gia khi có thể, không bắt buộc hằng tuần → FALSE."
        },
        {
          "type": "tfng",
          "q": "The company pays for all the food.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Costs will be shared equally\" — chi phí chia đều, bài không nói công ty trả hết nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Ingredients will be listed beside each plate.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"ingredients will be listed\" — thành phần món ăn ghi trên thẻ nhỏ cạnh đĩa → TRUE."
        },
        {
          "type": "mcq",
          "q": "When is the first lunch?",
          "options": [
            "Next Monday morning in every case.",
            "Every Tuesday evening at all times.",
            "At the weekend for everyone involved.",
            "Next Thursday at half past twelve."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"next Thursday in the kitchen area\" — bữa đầu tiên vào thứ Năm tuần sau lúc mười hai giờ rưỡi. Phương án (A) sai vì thứ Ba là hạn đăng ký; phương án (B) cũng không khớp vì cuối tuần không được nhắc."
        },
        {
          "type": "mcq",
          "q": "By when should staff sign up?",
          "options": [
            "Thursday morning.",
            "Tuesday evening.",
            "Friday night at all times.",
            "The end of the month."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"add your name by Tuesday evening\" — đăng ký trước tối thứ Ba để tình nguyện viên chuẩn bị. Phương án (A) sai vì sáng thứ Năm là ngày ăn; phương án (C) cũng không khớp vì cuối tháng không phải hạn."
        },
        {
          "type": "mcq",
          "q": "What will volunteers always include?",
          "options": [
            "A meat dish in every case.",
            "A birthday cake at all times.",
            "At least one vegetarian dish.",
            "Coffee for everyone for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"at least one vegetarian dish\" — luôn có ít nhất một món chay cho mọi người. Phương án (A) sai vì món thịt không được bảo đảm; phương án (B) cũng không khớp vì bánh sinh nhật không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What is a purpose of the club?",
          "options": [
            "To know colleagues and take a proper break.",
            "To discuss work problems in every case.",
            "To save the company money at all times.",
            "To test new recipes for sale for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"know colleagues from other teams\" — câu lạc bộ giúp quen đồng nghiệp và nghỉ trưa đúng nghĩa. Phương án (B) sai vì bài khuyên để chuyện công việc ở bàn; phương án (C) cũng không khớp vì bán công thức không phải mục đích."
        }
      ]
    },
    {
      "id": "the-rise-of-remote-learning",
      "title": "The Rise of Remote Learning",
      "topic": "technology",
      "level": "B2",
      "emoji": "💻",
      "summaryVi": "Bài viết về học từ xa: cơ hội tiếp cận, khoảng cách động lực và công nghệ, luận điểm chính cùng bằng chứng hỗ trợ.",
      "summaryEn": "Remote learning widens access to education, but motivation, feedback and unequal technology mean it works best as part of a supported mixture.",
      "text": "Remote learning promises a simple revolution: a student anywhere can learn from a teacher anywhere else, at a time that suits work and family life. Recorded lectures, online exercises, and video seminars have made that promise partly real. The question is not whether remote learning works at all, but for whom, and under what conditions.\n\nAccess is the clearest gain. A parent who cannot travel to a campus, a worker in a small town, or a student with a disability may find in remote study a door that was previously closed. Flexible timing matters too. Learning at midnight after a shift is not ideal, but for some adults it is the only hour available.\n\nMotivation is the corresponding weakness. A classroom supplies structure, embarrassment, friendship, and the gentle pressure of other people expecting you to appear. Alone with a screen, many learners drift. Courses that begin with enthusiasm often end in silence, not because the material was poor, but because nobody noticed the student disappearing.\n\nFeedback and technology deepen the divide. A confident student with a quiet room, fast connection, and money for support can thrive online. A student sharing one phone in a crowded home faces a different course entirely, even if the videos are identical. Equal access to content is not the same as equal opportunity to learn.\n\nThe strongest claim the evidence of experience supports is therefore a modest one: remote learning works best as part of a mixture. Live discussion, prompt feedback, local study groups, and occasional face-to-face meetings supply the human structure that recordings lack. Technology can carry information efficiently; it is less good at carrying encouragement. Employers and universities are still adjusting their expectations. A certificate earned online may represent the same knowledge as one earned in a lecture hall, yet trust takes time to build. Clear assessment, honest identity checks, and visible teaching quality help. Without them, remote learning risks being treated as a cheaper substitute rather than a serious form of education in its own right.\n\nEducation has always depended on more than content. The rise of remote learning should push institutions to ask what teachers and fellow students actually provide, and how to protect those things when the classroom becomes a screen.",
      "keywords": [
        "remote",
        "access",
        "motivation",
        "feedback",
        "flexible",
        "evidence",
        "claim",
        "support"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Remote learning can open access for students who cannot travel.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"a door that was previously closed\" — học từ xa mở cửa cho người không thể đến trường → TRUE."
        },
        {
          "type": "tfng",
          "q": "Equal access to content means equal opportunity to learn.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"not the same as equal opportunity\" — cùng video không có nghĩa cơ hội học bằng nhau → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most remote students prefer recorded lectures to live classes.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Recorded lectures, online exercises\" — bài liệt kê hình thức học, không nói sở thích đa số nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Technology is less good at carrying encouragement than information.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"less good at carrying encouragement\" — công nghệ truyền thông tin tốt hơn truyền động viên → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the clearest gain of remote learning?",
          "options": [
            "Automatic motivation in every case.",
            "Free technology for all at all times.",
            "Access and flexible timing.",
            "No need for teachers for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"Access is the clearest gain\" — tiếp cận và thời gian linh hoạt là lợi ích rõ nhất. Phương án (A) sai vì động lực là điểm yếu; phương án (B) cũng không khớp vì giáo viên vẫn cần phản hồi."
        },
        {
          "type": "mcq",
          "q": "Why do many learners drift online?",
          "options": [
            "Nobody notices them disappearing.",
            "Material is always poor in every case.",
            "Screens are too bright at all times.",
            "Classes are too social for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"nobody noticed the student disappearing\" — thiếu cấu trúc và sự chú ý khiến người học lặng lẽ bỏ cuộc. Phương án (B) sai vì tài liệu không nhất thiết kém; phương án (C) cũng không khớp vì lớp học trực tiếp tạo áp lực nhẹ."
        },
        {
          "type": "mcq",
          "q": "What deepens the divide between students?",
          "options": [
            "Recorded lectures alone in every case.",
            "Flexible timing at all times.",
            "Local study groups for everyone involved.",
            "Feedback and technology conditions."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"Feedback and technology deepen the divide\" — phòng yên tĩnh, mạng nhanh, tiền hỗ trợ tạo khác biệt. Phương án (A) sai vì bài giảng ghi sẵn là nội dung chung; phương án (B) cũng không khớp vì nhóm học địa phương giúp thu hẹp."
        },
        {
          "type": "mcq",
          "q": "What mixture does the writer support?",
          "options": [
            "Recordings only in every case.",
            "Live discussion, feedback, and occasional meetings.",
            "No technology at all at all times.",
            "Exams every week for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"part of a mixture\" — kết hợp thảo luận trực tiếp, phản hồi nhanh, gặp mặt thỉnh thoảng. Phương án (A) sai vì chỉ ghi hình thiếu cấu trúc con người; phương án (C) cũng không khớp vì công nghệ vẫn có vai trò."
        }
      ]
    },
    {
      "id": "the-school-sports-day",
      "title": "The School Sports Day",
      "topic": "sport",
      "level": "B1",
      "emoji": "🏃",
      "summaryVi": "Email cá nhân của phụ huynh về ngày hội thể thao trường học: hồi hộp, khoảnh khắc hài hước và giải thưởng bất ngờ.",
      "summaryEn": "A parent describes school sports day nerves, a funny relay moment and a surprise prize, in a warm personal email to a friend.",
      "text": "Dear Sarah,\nYou asked how the school sports day went, so here is the full report. I arrived with a picnic, a sun hat, and what I thought was a calm heart. Then I saw my daughter lining up for the relay race, and my hands started shaking more than hers.\n\nThe morning was full of small dramas. One boy ran the wrong way in the sack race, the teachers' tug of war ended with everyone sitting down suddenly in the grass, and the head teacher's whistle disappeared into a sandwich. The children found all of this hilarious, and honestly, so did the parents.\n\nMy daughter's team was losing the relay until the final runner, a quiet girl who rarely speaks in class, flew past two other teams in the last metres. The cheering was so loud that a baby in the next picnic blanket woke up and joined in. Our team finished second, and the girls hugged each other like champions.\n\nThe biggest surprise came at the prize ceremony. My daughter received a medal not for running, but for helping a younger child who had fallen in an earlier race. I had not even seen it happen. She shrugged and said anyone would have done the same, which made me prouder than any victory.\n\nWe walked home tired, sunburnt, and happy, eating the last strawberries from the picnic. Sports day reminded me that school is not only lessons and tests. Sometimes it is grass stains, teamwork, and a medal for kindness.\nLove,\nEmma",
      "keywords": [
        "sports day",
        "relay",
        "cheering",
        "prize",
        "team",
        "race",
        "proud",
        "picnic",
        "medal"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer was nervous watching her daughter.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"my hands started shaking\" — tay người mẹ run hơn cả con gái khi xem chạy tiếp sức → TRUE."
        },
        {
          "type": "tfng",
          "q": "The daughter's team won the relay race.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Our team finished second\" — đội của con gái về nhì, không thắng → FALSE."
        },
        {
          "type": "tfng",
          "q": "Sports day is held every year at the school.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"school sports day went\" — bài kể một ngày hội thể thao, không nói tổ chức hằng năm nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The daughter got a medal for helping another child.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"helping a younger child\" — huy chương dành cho việc giúp em nhỏ bị ngã → TRUE."
        },
        {
          "type": "mcq",
          "q": "What funny thing happened in the sack race?",
          "options": [
            "The sacks disappeared in every case.",
            "Teachers won easily at all times.",
            "It started to rain for everyone involved.",
            "A boy ran the wrong way."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"ran the wrong way in the sack race\" — một cậu bé chạy ngược hướng trong đua bao bố. Phương án (A) sai vì bao bố không biến mất; phương án (B) cũng không khớp vì giáo viên ngã ngồi xuống cỏ."
        },
        {
          "type": "mcq",
          "q": "Who changed the relay race?",
          "options": [
            "The head teacher in every case.",
            "A quiet girl on the final leg.",
            "The writer at all times.",
            "A baby for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"a quiet girl who rarely speaks\" — cô bé trầm lặng chạy lượt cuối vượt hai đội. Phương án (A) sai vì hiệu trưởng mất còi vào bánh mì; phương án (C) cũng không khớp vì em bé chỉ khóc theo tiếng reo."
        },
        {
          "type": "mcq",
          "q": "Why was the writer proudest?",
          "options": [
            "Her daughter won gold in every case.",
            "The picnic was delicious at all times.",
            "Her daughter helped a fallen child.",
            "She won the tug of war for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"prouder than any victory\" — lòng tốt của con gái khiến mẹ tự hào hơn chiến thắng. Phương án (A) sai vì con gái không thắng vàng chạy; phương án (B) cũng không khớp vì kéo co kết thúc hài hước."
        },
        {
          "type": "mcq",
          "q": "What did sports day remind the writer?",
          "options": [
            "School includes teamwork and kindness.",
            "School is only tests in every case.",
            "Picnics need strawberries at all times.",
            "Sun hats are essential for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"grass stains, teamwork, and a medal for kindness\" — trường học còn là làm việc nhóm và lòng tốt. Phương án (B) sai vì bài phủ nhận chỉ có bài kiểm tra; phương án (C) cũng không khớp vì dâu tây chỉ là chi tiết cuối."
        }
      ]
    },
    {
      "id": "walking-as-urban-planning",
      "title": "Designing Cities for Walkers",
      "topic": "society",
      "level": "B2",
      "emoji": "🚶",
      "summaryVi": "Bài viết về thiết kế thành phố cho người đi bộ: vỉa hè rộng, lối qua đường, ghế nghỉ, đánh đổi với tài xế và hệ quả kinh tế.",
      "summaryEn": "Cities designed for walkers gain health, trade and safety, whereas drivers lose some space, so the writer argues for balance rather than banishment.",
      "text": "A city reveals its priorities at ankle height. Where pavements are wide, crossings are frequent, and benches sit in the shade, walking feels like a natural choice. Where pavements narrow to a strip beside fast traffic, the same journey becomes an obstacle course. Urban planning is often discussed in grand projects, but its daily quality is decided by these small details.\n\nThe benefits of walkable design spread widely. People who walk regularly gain exercise without joining a gym, whereas streets full of pedestrians feel safer because they are watched by ordinary eyes. Local shops benefit too: a person on foot can stop on impulse, while a driver sealed in traffic rarely does. Consequently, money spent on pavements can return as health, trade, and social contact.\n\nAccessibility is the test that exposes weak design. A crossing that is convenient for a young athlete may be impossible for an older person, a parent with a pushchair, or a wheelchair user. Dropped kerbs, longer crossing times, smooth surfaces, and places to rest are not decorations. They decide who is allowed to participate in public life independently.\n\nDrivers, understandably, fear losing space. Removing parking or narrowing roads can make deliveries harder and journeys slower, especially for people whose work depends on a vehicle. A serious walking policy must therefore plan loading bays, disabled parking, and public transport with the same care it gives to benches and trees. Whereas slogans divide residents into camps, practical design can serve both.\n\nClimate adds another argument. Trees that shade pavements in summer also cool buildings and clean the air, while surfaces that absorb rain reduce flooding. A street designed only for moving cars quickly wastes these opportunities, treating the space between buildings as a pipe rather than a place. Small trials can help cities learn without committing to permanent change. A street closed to traffic for one weekend, with planters, seating, and space for children to play, lets residents experience an alternative before arguing about it in the abstract. Some trials fail and are removed. Others reveal demand that traffic counts never captured, because people cannot use a pleasant street that does not yet exist.\n\nNo city can make every journey walkable, and none should try to banish vehicles entirely. The realistic aim is balance: streets where walking is safe, pleasant, and dignified, so that choosing it does not feel like a sacrifice.",
      "keywords": [
        "pavements",
        "crossings",
        "benches",
        "consequently",
        "whereas",
        "drivers",
        "accessibility",
        "shade"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Walkable streets can benefit local shops.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"a person on foot can stop on impulse\" — người đi bộ ghé mua ngẫu hứng, có lợi cho cửa hàng địa phương → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer wants vehicles banished entirely from cities.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"none should try to banish vehicles entirely\" — tác giả không muốn loại bỏ hoàn toàn phương tiện → FALSE."
        },
        {
          "type": "tfng",
          "q": "Benches are the most expensive part of street design.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"benches sit in the shade\" — bài nhắc ghế nghỉ dưới bóng mát, không nói chi phí nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Trees can cool buildings and clean the air.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"cool buildings and clean the air\" — cây che vỉa hè cũng làm mát tòa nhà và lọc không khí → TRUE."
        },
        {
          "type": "mcq",
          "q": "What decides daily quality of urban planning?",
          "options": [
            "Grand projects only in every case.",
            "Fast traffic at all times.",
            "Tall buildings for everyone involved.",
            "Small details like pavements and crossings."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"decided by these small details\" — chất lượng hằng ngày nằm ở vỉa hè, lối qua đường, ghế nghỉ. Phương án (A) sai vì dự án lớn không phải tất cả; phương án (B) cũng không khớp vì giao thông nhanh làm đi bộ khó."
        },
        {
          "type": "mcq",
          "q": "Why do pedestrian streets feel safer?",
          "options": [
            "Cars move faster in every case.",
            "They are watched by ordinary eyes.",
            "Shops are closed at all times.",
            "Benches block the road for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"watched by ordinary eyes\" — đường đông người đi bộ được quan sát tự nhiên. Phương án (A) sai vì xe nhanh làm vỉa hè nguy hiểm; phương án (C) cũng không khớp vì cửa hàng mở giúp phố sống động."
        },
        {
          "type": "mcq",
          "q": "What must a walking policy plan for drivers?",
          "options": [
            "No deliveries ever in every case.",
            "Wider pavements only at all times.",
            "Loading bays and disabled parking.",
            "Slogans for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"plan loading bays, disabled parking\" — khu bốc hàng và đậu xe khuyết tật cần được tính kỹ. Phương án (A) sai vì giao hàng vẫn cần thiết; phương án (B) cũng không khớp vì khẩu hiệu chia rẽ cư dân."
        },
        {
          "type": "mcq",
          "q": "What is the realistic aim?",
          "options": [
            "Balance where walking is safe and pleasant.",
            "Every journey on foot in every case.",
            "Cars only in centres at all times.",
            "Removing all trees for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"The realistic aim is balance\" — cân bằng để đi bộ an toàn, dễ chịu, không như hy sinh. Phương án (B) sai vì không phải mọi chuyến đi đều đi bộ được; phương án (C) cũng không khớp vì cây mang lợi ích khí hậu."
        }
      ]
    },
    {
      "id": "what-is-a-smart-meter",
      "title": "What Is a Smart Meter?",
      "topic": "energy",
      "level": "B1",
      "emoji": "💡",
      "summaryVi": "Bài giải thích đơn giản về đồng hồ điện thông minh trong nhà: đo điện, gửi số liệu, màn hình hiển thị và quyền riêng tư.",
      "summaryEn": "A smart meter measures home energy use and sends readings automatically, helping households see costs, while raising fair questions about privacy.",
      "text": "A smart meter is a small device that measures how much electricity or gas a home uses. Unlike an old meter, which someone must read by eye, a smart meter records usage regularly and sends the readings to the energy company automatically. The household does not need to submit numbers or wait for estimated bills.\n\nInside the home, a small display often shows energy use almost immediately. When the kettle boils or the heating starts, the numbers rise, and a coloured light may change from green to red. This feedback helps some families notice wasteful habits, such as lights left on in empty rooms or an old freezer working too hard.\n\nFor energy companies, accurate readings mean fewer billing mistakes and a clearer picture of demand across a town. If many homes use electricity at the same hour, the network must be ready. Better information can help plan repairs and encourage people to run washing machines at quieter times, when power may be cheaper.\n\nPrivacy is the concern most often raised. Detailed readings can reveal patterns, such as when a house is empty or when people wake up. For that reason, rules about who can see the data, and for what purpose, matter greatly. Households should be told clearly what is collected and how to ask questions.\n\nA smart meter does not save energy by itself; it only makes usage visible. The saving comes from decisions people make with better information. Like a mirror, it cannot change your habits, but it can show you exactly what they cost.",
      "keywords": [
        "smart meter",
        "energy",
        "readings",
        "display",
        "bills",
        "privacy",
        "electricity",
        "usage",
        "automatic",
        "household"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Smart meters send readings automatically.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"sends the readings to the energy company automatically\" — đồng hồ thông minh tự gửi số liệu cho công ty điện → TRUE."
        },
        {
          "type": "tfng",
          "q": "A smart meter saves energy by itself.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"does not save energy by itself\" — đồng hồ chỉ làm mức dùng hiện rõ, tiết kiệm nhờ quyết định của người dùng → FALSE."
        },
        {
          "type": "tfng",
          "q": "Smart meters are installed in most homes in the country.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"many homes use electricity\" — bài không nói tỉ lệ lắp đặt nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Detailed readings can reveal when a house is empty.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"when a house is empty\" — số liệu chi tiết có thể lộ mẫu sinh hoạt như nhà trống → TRUE."
        },
        {
          "type": "mcq",
          "q": "What does the home display show?",
          "options": [
            "The weather forecast in every case.",
            "Energy use almost immediately.",
            "Television programmes at all times.",
            "Water pressure for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"shows energy use almost immediately\" — màn hình hiển thị mức dùng điện gần thời gian thực. Phương án (A) sai vì dự báo thời tiết không được nhắc; phương án (C) cũng không khớp vì áp lực nước không thuộc đồng hồ điện."
        },
        {
          "type": "mcq",
          "q": "How do accurate readings help companies?",
          "options": [
            "They remove all bills in every case.",
            "They repair freezers at all times.",
            "Fewer billing mistakes and clearer demand.",
            "They switch off lights for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"fewer billing mistakes\" — số liệu chính xác giảm lỗi hóa đơn và rõ nhu cầu điện. Phương án (A) sai vì hóa đơn vẫn tồn tại; phương án (B) cũng không khớp vì công ty không sửa tủ đông."
        },
        {
          "type": "mcq",
          "q": "Why does privacy matter with smart meters?",
          "options": [
            "Readings reveal daily patterns.",
            "Meters are noisy in every case.",
            "Displays are too bright at all times.",
            "Bills arrive by post for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"reveal patterns\" — số liệu lộ giờ thức dậy và lúc nhà trống. Phương án (B) sai vì đồng hồ không gây ồn trong bài; phương án (C) cũng không khớp vì độ sáng màn hình không phải lo ngại."
        },
        {
          "type": "mcq",
          "q": "What comparison ends the text?",
          "options": [
            "A window.",
            "A clock at all times.",
            "A map for everyone involved.",
            "A mirror."
          ],
          "answer": 3,
          "explain": "Liên quan: \"Like a mirror\" — đồng hồ như tấm gương cho thấy chi phí thói quen. Phương án (A) sai vì cửa sổ không phải hình ảnh kết bài; phương án (B) cũng không khớp vì đồng hồ treo tường không được dùng."
        }
      ]
    },
    {
      "id": "why-we-collect-things",
      "title": "Why We Collect Things",
      "topic": "culture",
      "level": "B1",
      "emoji": "🪙",
      "summaryVi": "Bài viết về sưu tầm tem, vỏ sò, thẻ bài: lý do người ta sưu tầm và những từ ít gặp có thể đoán nghĩa từ ngữ cảnh.",
      "summaryEn": "People collect stamps, shells and cards for memory, mastery and belonging, and a collection often tells the story of its owner's life.",
      "text": "Almost every home contains a collection of some kind. It may be a box of old stamps, a shelf of shells from holidays, or a folder of football cards kept since childhood. To other people, these objects can look worthless. To the collector, each one is a small treasure with a story attached.\n\nMemory is one reason people collect. A shell is never only a shell; it is the beach, the friend who was there, and the summer that felt very long. Keeping the object keeps the day within reach. Many collectors can tell you exactly where and when each piece was found, even after many years.\n\nMastery is another attraction. Collecting teaches patience and sharpens the eye. A stamp collector learns to notice tiny differences in colour and printing that others would miss. Completing a set gives a quiet satisfaction, like finishing a difficult puzzle. The hunt itself, searching markets and trading with friends, is often as enjoyable as owning the final piece.\n\nCollections also create belonging. Clubs, online groups, and local fairs bring together people who share a passion that their families may find strange. At a fair, a teenager with a coin album and an older collector with decades of experience speak the same language.\n\nOf course, a collection can grow until it fills rooms and causes arguments. The happiest collectors seem to know when to display, when to store, and when to let a piece go. What they keep is not really objects, but a map of their own lives.",
      "keywords": [
        "collect",
        "stamps",
        "shells",
        "treasure",
        "display",
        "memories",
        "passion",
        "almost",
        "contains",
        "collection"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "A shell can hold memories of a holiday.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"it is the beach, the friend who was there\" — vỏ sò gắn với bãi biển và người bạn trong kỳ nghỉ → TRUE."
        },
        {
          "type": "tfng",
          "q": "Collectors only care about the money value of objects.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"each one is a small treasure with a story\" — giá trị nằm ở câu chuyện, không chỉ tiền bạc → FALSE."
        },
        {
          "type": "tfng",
          "q": "Stamp collecting is more popular than coin collecting.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"a coin album\" — bài nhắc cả tem và tiền xu, không so sánh phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The hunt for pieces can be as enjoyable as owning them.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"as enjoyable as owning the final piece\" — quá trình tìm kiếm thú vị như sở hữu mảnh cuối cùng → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why does a shell matter to its collector?",
          "options": [
            "It is always rare in every case.",
            "It can be sold easily at all times.",
            "It holds a memory of a day.",
            "It is heavy and beautiful for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"Keeping the object keeps the day within reach\" — giữ vật là giữ ngày kỷ niệm trong tầm tay. Phương án (A) sai vì vỏ sò không luôn hiếm; phương án (B) cũng không khớp vì bán dễ không phải lý do nêu ra."
        },
        {
          "type": "mcq",
          "q": "What skill does collecting teach?",
          "options": [
            "Patience and a sharp eye.",
            "Fast running in every case.",
            "Public speaking at all times.",
            "Cooking for crowds for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"teaches patience and sharpens the eye\" — sưu tầm dạy kiên nhẫn và mắt quan sát tinh tường. Phương án (B) sai vì chạy nhanh không liên quan; phương án (C) cũng không khớp vì nấu ăn không được nhắc."
        },
        {
          "type": "mcq",
          "q": "How do collections create belonging?",
          "options": [
            "They fill rooms in every case.",
            "They cause arguments at all times.",
            "They stay hidden in boxes for everyone involved.",
            "Clubs and fairs bring people together."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"bring together people who share a passion\" — câu lạc bộ và hội chợ kết nối người cùng đam mê. Phương án (A) sai vì đầy phòng là mặt trái; phương án (B) cũng không khớp vì tranh cãi là vấn đề, không phải gắn kết."
        },
        {
          "type": "mcq",
          "q": "What do happy collectors know?",
          "options": [
            "How to buy everything in every case.",
            "When to display, store, or let go.",
            "How to hide collections at all times.",
            "When to stop remembering for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"when to display, when to store\" — người sưu tầm hạnh phúc biết khi trưng bày, cất giữ, buông bỏ. Phương án (A) sai vì mua mọi thứ gây đầy phòng; phương án (C) cũng không khớp vì giấu bộ sưu tập trái tinh thần bài."
        }
      ]
    },
    {
      "id": "why-we-over-plan-trips",
      "title": "Why We Over-Plan Our Trips",
      "topic": "travel",
      "level": "B2",
      "emoji": "🧭",
      "summaryVi": "Bài viết hài hước nhẹ nhàng về lên kế hoạch du lịch quá mức: bảng tính, lịch trình từng giờ và điểm nghiêm túc bên dưới.",
      "summaryEn": "Over-planning trips promises control but steals spontaneity, and the writer gently mocks spreadsheets while defending a loose plan with room to wander.",
      "text": "There is a special kind of traveller who arrives in a new city with a spreadsheet. Every museum has a time slot, every meal a reservation, and every sunset a location chosen weeks in advance. The itinerary is colour-coded, backed up, and shared with companions who did not ask for it. One almost admires the organisation, until the trip begins.\n\nThe problem is not planning itself. Booking a bed and knowing how to reach it are sensible acts, and nobody enjoys discovering that the last train left an hour ago. Over-planning begins when the schedule stops serving the journey and the journey starts serving the schedule. A delayed bus becomes a catastrophe, a closed cafe a personal insult, and an unexpected festival an inconvenience because it was not in the plan.\n\nBeneath the comedy lies a serious point about control. A detailed itinerary promises that precious holiday time will not be wasted, yet it often wastes the very thing holidays offer: unscripted attention. The traveller photographs the famous view at the appointed minute and hurries on, while the unplanned street behind them, full of ordinary life, goes unnoticed.\n\nSpontaneity has its own risks, of course. Wandering without any plan can mean queues, closed doors, and expensive mistakes. The cheerful drifter who boasts about never booking anything often relies on companions who quietly did the booking. Irony is rarely in short supply on holiday.\n\nA loose plan seems the wiser compromise: reserve what must be reserved, choose a few priorities, and leave deliberate gaps. Gaps are not empty time. They are where conversations, discoveries, and second cups of coffee happen. A trip remembered fondly usually contains at least one story that nobody scheduled. Companions matter too. One person's perfect itinerary is another person's forced march, and holidays have been quietly ruined by mismatched expectations about pace. Agreeing in advance which sights truly matter, and which afternoons belong to nobody's plan, prevents resentment. The best travel companions are not those with identical lists, but those who can laugh when the list collapses.\n\nSo by all means make the spreadsheet, if it gives pleasure. Then, on at least one afternoon, close it. The city has been improvising for centuries without your colour-coding, and it may have something better in mind.",
      "keywords": [
        "itinerary",
        "spreadsheet",
        "spontaneity",
        "bookings",
        "irony",
        "control",
        "wander",
        "schedule"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Over-planning makes a delayed bus feel like a catastrophe.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"A delayed bus becomes a catastrophe\" — lên kế hoạch quá mức biến chậm xe thành thảm họa → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer thinks booking a bed is foolish.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Booking a bed\" — đặt chỗ ngủ và biết đường đi là việc hợp lý → FALSE."
        },
        {
          "type": "tfng",
          "q": "Spreadsheet travellers enjoy holidays more than other people.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"One almost admires the organisation\" — bài châm biếm nhẹ nhàng, không so sánh mức tận hưởng nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Deliberate gaps in a plan allow discoveries.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"leave deliberate gaps\" — khoảng trống có chủ đích là nơi khám phá xảy ra → TRUE."
        },
        {
          "type": "mcq",
          "q": "When does over-planning begin?",
          "options": [
            "When a bed is booked in every case.",
            "When the journey serves the schedule.",
            "When companions share plans at all times.",
            "When a museum is chosen for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"the journey starts serving the schedule\" — khi lịch trình điều khiển chuyến đi thay vì phục vụ nó. Phương án (A) sai vì đặt giường là hợp lý; phương án (C) cũng không khớp vì chọn bảo tàng không phải vấn đề."
        },
        {
          "type": "mcq",
          "q": "What does a detailed itinerary promise?",
          "options": [
            "Better weather in every case.",
            "Cheaper meals at all times.",
            "Holiday time will not be wasted.",
            "No queues anywhere for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"precious holiday time will not be wasted\" — lịch chi tiết hứa không lãng phí thời gian nghỉ quý giá. Phương án (A) sai vì thời tiết không được bảo đảm; phương án (B) cũng không khớp vì hàng chờ vẫn có thể xảy ra."
        },
        {
          "type": "mcq",
          "q": "What risk does spontaneity carry?",
          "options": [
            "Queues, closed doors, expensive mistakes.",
            "Too much organisation in every case.",
            "Colour-coded plans at all times.",
            "Reserved sunsets for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"queues, closed doors, and expensive mistakes\" — lang thang không kế hoạch cũng có rủi ro thực tế. Phương án (B) sai vì tổ chức quá mức là cực đối lập; phương án (C) cũng không khớp vì hoàng hôn đặt trước là châm biếm."
        },
        {
          "type": "mcq",
          "q": "What compromise does the writer suggest?",
          "options": [
            "No plan at all in every case.",
            "Plan every minute at all times.",
            "Let companions do everything for everyone involved.",
            "Reserve essentials, choose priorities, leave gaps."
          ],
          "answer": 3,
          "explain": "Liên quan: \"A loose plan seems the wiser compromise\" — kế hoạch lỏng với vài ưu tiên và khoảng trống. Phương án (A) sai vì không kế hoạch có rủi ro; phương án (B) cũng không khớp vì lên kế hoạch từng phút bị phê phán."
        }
      ]
    },
  );
})(typeof self !== 'undefined' ? self : this);
