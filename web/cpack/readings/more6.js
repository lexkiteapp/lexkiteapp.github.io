/* Bài đọc bổ sung đợt 2 (Muse viết, đã qua kiem-tra + đọc mẫu Claude): 10 B1 + 10 B2, mỗi bài 8 câu. Nạp SAU more5.js – nối thêm vào READINGS. */
(function (g) {
  const list = g.READINGS || (g.READINGS = []);
  list.push(
    {
      "id": "a-holiday-booking-confirmation",
      "title": "Your Holiday Booking Confirmation",
      "topic": "travel",
      "level": "B1",
      "emoji": "🏖️",
      "summaryVi": "Thông báo xác nhận đặt kỳ nghỉ trang trọng: ngày tháng, điều kiện thay đổi và hủy đặt phòng bằng ngôn ngữ rõ ràng.",
      "summaryEn": "A formal booking confirmation explains dates, payment, change and cancellation terms in plain language so guests know exactly where they stand.",
      "text": "Dear Mrs Carter,\nThank you for booking your holiday with Sunny Bay Cottages. This letter confirms your stay in Rose Cottage for two guests, arriving on Friday afternoon and leaving on Monday morning. Check-in is from three o'clock, and the key will be in the locked box beside the front door. The code will be sent to you on the morning of arrival.\n\nYour deposit has been received, and the remaining balance is due two weeks before your stay. We will send a reminder by email, and payment can be made by card or bank transfer. If the balance is not received by the due date, we may cancel the booking and keep the deposit, so please contact us promptly if you have any difficulty.\n\nIf you need to change your dates, please tell us as early as possible. Changes are free when another cottage is available, although the price may differ in busy weeks. Cancellations made more than four weeks before arrival receive a full refund of money paid, except the deposit. Later cancellations receive a refund only if we can rent the cottage to someone else.\n\nThe cottage will be cleaned before your arrival, with towels and bed linen provided. Please bring your own beach towels. Dogs are welcome by arrangement, but they must not be left alone in the cottage. Smoking is not permitted inside, although the garden is available for guests who smoke.\n\nWe hope you have a restful stay. If anything is wrong when you arrive, please telephone us the same day so we can put it right. Thank you again for choosing Sunny Bay Cottages, and we look forward to welcoming you.\nYours sincerely,\nThe Sunny Bay Team",
      "keywords": [
        "booking",
        "confirmation",
        "cancellation",
        "deposit",
        "check-in",
        "refund",
        "guests",
        "arrival",
        "balance"
      , "cancellations", "reminder"],
      "questions": [
        {
          "type": "tfng",
          "q": "The key code is sent on the morning of arrival.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"sent to you on the morning of arrival\" — mã hộp khóa gửi vào sáng ngày đến → TRUE."
        },
        {
          "type": "tfng",
          "q": "Late cancellations always receive a full refund.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"only if we can re-let the cottage\" — hủy muộn chỉ hoàn tiền nếu cho thuê lại được → FALSE."
        },
        {
          "type": "tfng",
          "q": "Rose Cottage is the most popular cottage in the company.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"your stay in Rose Cottage\" — thư chỉ xác nhận Rose Cottage, không xếp hạng phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Dogs must not be left alone in the cottage.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"must not be left alone\" — chó được chào đón nhưng không để một mình trong nhà → TRUE."
        },
        {
          "type": "mcq",
          "q": "When is check-in?",
          "options": [
            "Monday morning in every case.",
            "Two weeks before arrival at all times.",
            "From three o'clock on Friday.",
            "At noon every day for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"Check-in is from three o'clock\" — nhận phòng từ ba giờ chiều thứ Sáu. Phương án (A) sai vì sáng thứ Hai là lúc rời đi; phương án (B) cũng không khớp vì hai tuần trước là hạn trả số dư."
        },
        {
          "type": "mcq",
          "q": "What happens if the balance is not paid on time?",
          "options": [
            "The booking may be cancelled and deposit kept.",
            "The stay becomes free in every case.",
            "Guests pay double at all times.",
            "Nothing at all for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"may cancel the booking and keep the deposit\" — không trả số dư đúng hạn có thể bị hủy và mất đặt cọc. Phương án (B) sai vì kỳ nghỉ không miễn phí; phương án (C) cũng không khớp vì trả gấp đôi không được nêu."
        },
        {
          "type": "mcq",
          "q": "What must guests bring themselves?",
          "options": [
            "Bed linen in every case.",
            "Towels for the bathroom.",
            "A key for everyone involved.",
            "Beach towels."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"bring your own beach towels\" — khăn tắm biển khách tự mang, khăn phòng được cung cấp. Phương án (A) sai vì chăn ga được chuẩn bị sẵn; phương án (B) cũng không khớp vì chìa khóa trong hộp khóa."
        },
        {
          "type": "mcq",
          "q": "What should guests do if something is wrong on arrival?",
          "options": [
            "Wait until leaving in every case.",
            "Telephone the same day.",
            "Write a review at all times.",
            "Fix it themselves for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"telephone us the same day\" — gọi điện cùng ngày để công ty khắc phục. Phương án (A) sai vì chờ đến lúc về là quá muộn; phương án (C) cũng không khớp vì tự sửa không được yêu cầu."
        }
      ]
    },
    {
      "id": "a-picnic-in-the-rain",
      "title": "A Picnic in the Rain",
      "topic": "lifestyle",
      "level": "B1",
      "emoji": "☔",
      "summaryVi": "Truyện ngắn về buổi dã ngoại của nhóm bạn bị mưa bất ngờ, kế hoạch thay đổi và cái kết vui vẻ ngoài dự đoán.",
      "summaryEn": "Friends plan a sunny picnic, rain ruins the plan, and an improvised shelter under a bandstand turns the day into a better story.",
      "text": "Four friends had planned the picnic for weeks. Anna made sandwiches, Tom baked a cake, and Priya brought a blanket big enough for everyone. When they reached the park, the sky was blue, the grass was dry, and Leo, who had checked the weather three times, looked very pleased with himself.\n\nThey had just opened the basket when a fat raindrop landed on the cake. Then another fell, and another, until the blue sky disappeared behind grey clouds. Within a minute, rain was pouring down and other families were running for the park gates with blankets over their heads.\n\nLeo wanted to go home, but Anna pointed to the old bandstand in the middle of the park. They grabbed the basket, the blanket, and the cake, and ran. Under the bandstand roof they were dry, although their shoes were wet and Tom's hair was dripping onto the sandwiches.\n\nTo their surprise, the bandstand became the best picnic spot in the park. An older couple joined them with a flask of tea, and a street musician who had also run from the rain began to play quietly. They shared cake with strangers and watched the rain turn the paths into little rivers.\n\nWhen the sun returned, nobody wanted to move back to the wet grass. Leo admitted that his weather check had been useless, and everyone laughed. The picnic had failed completely, and somehow it was the best one they had ever had.",
      "keywords": [
        "picnic",
        "blanket",
        "bandstand",
        "sandwiches",
        "laughter",
        "basket",
        "clouds",
        "surprise"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Leo had checked the weather three times.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"checked the weather three times\" — Leo kiểm tra thời tiết ba lần và rất tự hào → TRUE."
        },
        {
          "type": "tfng",
          "q": "The friends went home when the rain started.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"running for the park gates\" — các gia đình khác chạy ra cổng, nhóm bạn chạy vào nhà nhạc → FALSE."
        },
        {
          "type": "tfng",
          "q": "Anna's sandwiches were the tastiest food at the picnic.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Anna made sandwiches\" — bài chỉ nói Anna làm bánh mì kẹp, không đánh giá ngon nhất nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "A street musician played under the bandstand.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"a street musician\" — nhạc công đường phố cũng trú mưa và chơi nhạc nhẹ nhàng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What happened just after they opened the basket?",
          "options": [
            "The sun came out in every case.",
            "The cake disappeared.",
            "Rain began to fall.",
            "Friends arrived late."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"a fat raindrop landed on the cake\" — giọt mưa đầu tiên rơi trúng bánh rồi mưa đổ xuống. Phương án (A) sai vì trời đang xanh trước mưa; phương án (B) cũng không khớp vì bánh vẫn còn để chia sẻ."
        },
        {
          "type": "mcq",
          "q": "Where did the friends shelter?",
          "options": [
            "Under the bandstand roof.",
            "Under a tree in every case.",
            "In a cafe at all times.",
            "At the park gates for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"Under the bandstand roof they were dry\" — nhà nhạc giữa công viên che mưa cho cả nhóm. Phương án (B) sai vì cây không được nhắc; phương án (C) cũng không khớp vì quán cà phê không xuất hiện."
        },
        {
          "type": "mcq",
          "q": "Who joined them under the bandstand?",
          "options": [
            "The park keeper in every case.",
            "Leo's parents at all times.",
            "A football team for everyone involved.",
            "An older couple and a musician."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"An older couple joined them\" — cặp vợ chồng lớn tuổi mang trà và nhạc công cùng trú mưa. Phương án (A) sai vì người giữ công viên không xuất hiện; phương án (B) cũng không khớp vì bố mẹ Leo không đến."
        },
        {
          "type": "mcq",
          "q": "How did the picnic end?",
          "options": [
            "Everyone went home angry in every case.",
            "It became their best picnic.",
            "The cake was ruined completely.",
            "They never picnicked again for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"the best one they had ever had\" — buổi dã ngoại thất bại thành buổi vui nhất của họ. Phương án (A) sai vì không ai giận dữ ra về; phương án (C) cũng không khớp vì bánh được chia sẻ với người lạ."
        }
      ]
    },
    {
      "id": "a-winter-walk-in-the-hills",
      "title": "A Winter Walk in the Hills",
      "topic": "sport",
      "level": "B1",
      "emoji": "🥾",
      "summaryVi": "Thư cá nhân về chuyến đi bộ mùa đông trên đồi: thời tiết, trang bị, một sai lầm và khung cảnh đáng nhớ.",
      "summaryEn": "A personal letter describes a winter hill walk with cold wind, a wrong turning, hot soup at the summit and a view worth every step.",
      "text": "Dear Tom,\nI finally did the winter walk we talked about, and I thought of you at every windy corner. The morning began bright and frosty, with ice on the puddles and my breath making little clouds. I wore the boots you recommended, two pairs of socks, and gloves thick enough to make opening my bag a comedy.\n\nThe path climbed gently at first through fields of sleeping sheep. Then the wind found us. It pushed against my coat, stole the words from my mouth, and made the grass lie flat in silver waves. My walking partner, Jess, laughed and said the hills were testing whether we really wanted the view.\n\nWe made one mistake near the top. In thick mist, we followed the wrong path for twenty minutes and reached a fence that was not on our map. For a moment I felt nervous, but Jess stayed calm, checked the compass, and led us back to the right track. I was grateful for her patience and for the spare chocolate in my pocket.\n\nAt the summit, the mist suddenly lifted. Below us, the valley shone in pale sunlight, the river curled like a ribbon, and distant hills wore caps of snow. We sat behind a rock, out of the wind, and ate hot soup from a flask. It tasted better than any restaurant meal I can remember.\n\nMy legs ached for two days, and I would do it all again tomorrow. Next time, though, you are coming with us. Bring your camera, your jokes, and please, a better sense of direction than mine.\nBest wishes,\nClara",
      "keywords": [
        "hills",
        "wind",
        "boots",
        "map",
        "summit",
        "soup",
        "frost",
        "path",
        "view",
        "gloves"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer wore two pairs of socks.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"two pairs of socks\" — người viết đi hai đôi tất và găng tay dày → TRUE."
        },
        {
          "type": "tfng",
          "q": "Jess panicked when they took the wrong path.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Jess stayed calm\" — Jess bình tĩnh kiểm tra la bàn và dẫn đường lại → FALSE."
        },
        {
          "type": "tfng",
          "q": "The summit is the highest hill in the region.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"At the summit\" — bài chỉ kể đỉnh đồi, không so sánh độ cao nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Hot soup tasted better than restaurant meals.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"better than any restaurant meal\" — súp nóng trên đỉnh ngon hơn bữa ăn nhà hàng trong ký ức → TRUE."
        },
        {
          "type": "mcq",
          "q": "What was the weather like at the start?",
          "options": [
            "Bright and frosty.",
            "Warm and rainy in every case.",
            "Foggy all day at all times.",
            "Snowy and dark for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"bright and frosty\" — buổi sáng sáng và có sương giá, vũng nước đóng băng. Phương án (B) sai vì mưa ấm không được tả; phương án (C) cũng không khớp vì sương mù xuất hiện gần đỉnh."
        },
        {
          "type": "mcq",
          "q": "What mistake did they make?",
          "options": [
            "They forgot the map in every case.",
            "They left the soup behind at all times.",
            "They wore sandals for everyone involved.",
            "They followed the wrong path in mist."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"followed the wrong path\" — đi sai đường hai mươi phút trong sương dày. Phương án (A) sai vì bản đồ và la bàn đều có; phương án (B) cũng không khớp vì súp được ăn trên đỉnh."
        },
        {
          "type": "mcq",
          "q": "What did they see when mist lifted?",
          "options": [
            "The sea and ships in every case.",
            "Valley, river, and snowy hills.",
            "A city at night at all times.",
            "Only sheep for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"the valley shone in pale sunlight\" — thung lũng, sông như dải ruy băng và đồi tuyết hiện ra. Phương án (A) sai vì biển không được nhắc; phương án (C) cũng không khớp vì cừu ở cánh đồng dưới thấp."
        },
        {
          "type": "mcq",
          "q": "What does Clara ask Tom to bring next time?",
          "options": [
            "A tent and a dog in every case.",
            "More soup only at all times.",
            "Camera, jokes, and sense of direction.",
            "New boots for Jess for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"Bring your camera, your jokes\" — máy ảnh, chuyện cười và khả năng định hướng tốt hơn. Phương án (A) sai vì lều và chó không được nhắc; phương án (B) cũng không khớp vì giày của Jess không phải vấn đề."
        }
      ]
    },
    {
      "id": "an-electric-bus-trial",
      "title": "An Electric Bus Trial",
      "topic": "energy",
      "level": "B1",
      "emoji": "🚍",
      "summaryVi": "Bài viết về thị trấn thử xe buýt điện: tiếng ồn, sạc điện, ý kiến hành khách, mỗi đoạn một ý chính rõ ràng.",
      "summaryEn": "A town trials electric buses and finds them quiet and popular, while charging, cost and winter range remain questions to solve.",
      "text": "Our town began an electric bus trial this spring, replacing diesel buses on two busy routes. The aim was simple: to discover whether electric buses could handle a full day of service while making streets quieter and cleaner. After several months, the results are encouraging, although questions remain.\n\nThe first change passengers notice is the quiet. Electric buses pull away from stops with a soft hum instead of a roar, and conversation inside is easier. Residents along the route say mornings feel calmer, especially near the school where buses wait with engines running no longer. Drivers, too, report less vibration and a smoother ride.\n\nCharging is the practical challenge. Buses return to the depot at night and charge while the town sleeps, which works well on ordinary days. Longer routes and cold winter weather, however, reduce battery range. Planners must decide whether to buy larger batteries, add charging points at terminals, or keep some diesel buses for the longest journeys.\n\nCost is the question councillors ask most, since electric buses are expensive to buy, although fuel and maintenance may be cheaper over time. The trial is collecting careful figures on electricity use, repairs, and passenger numbers so the final decision rests on evidence rather than enthusiasm alone.\n\nPassengers, for their part, have voted with their feet. Numbers on the trial routes have risen slightly, and passenger feedback indicates strong approval, particularly among older riders who value the quiet and smooth ride. If the figures support it, the town hopes to extend electric buses to every route within a few years.",
      "keywords": [
        "electric bus",
        "charging",
        "quiet",
        "passengers",
        "trial",
        "battery",
        "routes",
        "cost",
        "winter",
        "depot"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Electric buses are quieter than diesel buses.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"a soft hum instead of a roar\" — xe buýt điện khởi hành với tiếng ù nhẹ thay vì gầm rú → TRUE."
        },
        {
          "type": "tfng",
          "q": "Charging works perfectly in all conditions.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"reduce battery range\" — tuyến dài và trời lạnh giảm phạm vi pin, gây thách thức sạc → FALSE."
        },
        {
          "type": "tfng",
          "q": "Electric buses are cheaper to buy than diesel buses.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"expensive to buy\" — bài nói xe điện đắt khi mua, không khẳng định rẻ hơn nên phát biểu không có căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Older riders particularly approve of the buses.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"particularly among older riders\" — hành khách lớn tuổi đặc biệt thích sự yên tĩnh và êm ái → TRUE."
        },
        {
          "type": "mcq",
          "q": "What was the aim of the trial?",
          "options": [
            "To make buses faster in every case.",
            "To test full-day service, quiet, and cleanliness.",
            "To close bus routes at all times.",
            "To sell diesel buses for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"handle a full day of service\" — thử xem xe điện chạy cả ngày và làm phố yên, sạch hơn. Phương án (A) sai vì tốc độ không phải mục tiêu; phương án (C) cũng không khớp vì tuyến xe được giữ và có thể mở rộng."
        },
        {
          "type": "mcq",
          "q": "When do buses charge?",
          "options": [
            "At every stop in every case.",
            "While passengers board.",
            "At the depot at night.",
            "Only in winter for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"charge while the town sleeps\" — xe về kho sạc ban đêm khi thị trấn ngủ. Phương án (A) sai vì sạc tại điểm cuối là lựa chọn tương lai; phương án (B) cũng không khớp vì hành khách lên xe không phải lúc sạc."
        },
        {
          "type": "mcq",
          "q": "What figures is the trial collecting?",
          "options": [
            "Electricity use, repairs, and passenger numbers.",
            "Driver ages in every case.",
            "Weather records only at all times.",
            "Ticket colours for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"electricity use, repairs, and passenger numbers\" — số liệu điện, sửa chữa, hành khách làm cơ sở quyết định. Phương án (B) sai vì tuổi tài xế không được thu thập; phương án (C) cũng không khớp vì màu vé không liên quan."
        },
        {
          "type": "mcq",
          "q": "What does the town hope to do?",
          "options": [
            "Return to diesel only in every case.",
            "Stop bus services at all times.",
            "Charge buses in the street for everyone involved.",
            "Extend electric buses to every route."
          ],
          "answer": 3,
          "explain": "Liên quan: \"extend electric buses to every route\" — nếu số liệu ủng hộ, mở rộng xe điện mọi tuyến. Phương án (A) sai vì quay lại diesel trái kết quả thử nghiệm; phương án (B) cũng không khớp vì dừng dịch vụ không được đề xuất."
        }
      ]
    },
    {
      "id": "cities-and-wildlife",
      "title": "When Wildlife Moves Into the City",
      "topic": "environment",
      "level": "B2",
      "emoji": "🦊",
      "summaryVi": "Bài viết về động vật hoang dã đô thị như cáo và chim: lợi ích, xung đột, luận điểm chính và bằng chứng hỗ trợ.",
      "summaryEn": "Urban foxes and birds show that cities are ecosystems, and the writer argues that coexistence through design beats futile attempts at exclusion.",
      "text": "A fox crossing a quiet street at dawn no longer surprises many city residents. Birds nest on ledges designed for people, insects colonise railway banks, and gardens hum with creatures that official maps of the city never mention. The main claim of this article is simple: cities are ecosystems, whether planners intended them to be or not.\n\nThe evidence is visible to anyone who looks. Urban areas offer food, shelter, and warmth in unusual concentration. Discarded meals feed foxes and crows, heated buildings create mild microclimates, and parks, canals, and cemeteries form green corridors through concrete. Some species decline in cities, but others adapt with remarkable speed, changing their diet, timing, and tolerance of people.\n\nBenefits follow from this adaptation. Birds and insects pollinate plants and control pests, green spaces cool streets, and contact with wildlife improves many residents' sense of wellbeing. A child who watches a fox from a kitchen window learns something about the living world that no screen quite replaces. Nature in the city is not a decoration; it is a working system.\n\nConflicts are equally real. Foxes dig gardens and scatter rubbish, pigeons foul buildings, and nesting birds can delay construction. Feeding wildlife carelessly may create dependence or attract rats. Residents who romanticise urban nature from a distance can be less enthusiastic when it arrives in their own bins at three in the morning.\n\nExclusion, however, rarely works for long. Fences are climbed, deterrents are learned, and removed animals are replaced by others attracted to the same food and shelter. Coexistence through design is more promising: secure bins, wildlife-friendly planting, protected nesting sites, and honest public guidance about feeding and distance. Public health belongs in the discussion as well. Green corridors that shelter birds also give people shade, cleaner air, and places to walk. Designing for wildlife and designing for residents are often the same project viewed from different heights. A city that makes room for foxes, bees, and nesting birds is usually making room for its own people too.\n\nThe choice is not between a city with wildlife and a city without it. That decision was made by the animals themselves. The choice is whether residents and planners manage the relationship thoughtfully, or pretend that concrete has abolished nature and act surprised at every fox.",
      "keywords": [
        "wildlife",
        "urban",
        "foxes",
        "conflict",
        "coexistence",
        "evidence",
        "claim",
        "ecosystem",
        "adapt"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Cities are ecosystems whether planners intended it or not.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"cities are ecosystems\" — thành phố là hệ sinh thái dù nhà quy hoạch có ý định hay không → TRUE."
        },
        {
          "type": "tfng",
          "q": "Excluding wildlife from cities usually works permanently.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"rarely works for long\" — loại trừ động vật hiếm khi hiệu quả lâu dài → FALSE."
        },
        {
          "type": "tfng",
          "q": "Foxes are the most common urban wild animal everywhere.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"A fox crossing a quiet street\" — bài lấy cáo làm ví dụ, không xếp hạng phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Secure bins are part of coexistence through design.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"secure bins\" — thùng rác chắc chắn là thiết kế chung sống với động vật → TRUE."
        },
        {
          "type": "mcq",
          "q": "What do cities offer wildlife?",
          "options": [
            "Only danger in every case.",
            "No green corridors at all times.",
            "Food, shelter, and warmth.",
            "Complete silence for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"food, shelter, and warmth\" — thức ăn, nơi trú và hơi ấm tập trung bất thường ở đô thị. Phương án (A) sai vì công viên và kênh tạo hành lang xanh; phương án (B) cũng không khớp vì thành phố không im lặng."
        },
        {
          "type": "mcq",
          "q": "What benefits does urban wildlife bring?",
          "options": [
            "Pollination, pest control, and wellbeing.",
            "More rubbish in every case.",
            "Delayed construction at all times.",
            "Rat dependence for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"pollinate plants and control pests\" — thụ phấn, kiểm soát sâu hại và cảm giác hạnh phúc. Phương án (B) sai vì rác bừa là xung đột; phương án (C) cũng không khớp vì chậm xây dựng là mặt trái."
        },
        {
          "type": "mcq",
          "q": "Why does exclusion fail?",
          "options": [
            "Fences are too beautiful in every case.",
            "Residents feed every animal at all times.",
            "Planners love foxes for everyone involved.",
            "Animals learn deterrents and replacements arrive."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"deterrents are learned\" — hàng rào bị leo, biện pháp xua bị học, con khác thay thế. Phương án (A) sai vì cho ăn cẩu thả gây phụ thuộc; phương án (B) cũng không khớp vì nhà quy hoạch không phải nguyên nhân."
        },
        {
          "type": "mcq",
          "q": "What choice does the writer present?",
          "options": [
            "Remove all parks in every case.",
            "Manage the relationship thoughtfully or pretend nature is abolished.",
            "Feed wildlife daily at all times.",
            "Ban children from gardens for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"manage the relationship thoughtfully\" — quản lý quan hệ chu đáo thay vì giả vờ bê tông xóa thiên nhiên. Phương án (A) sai vì công viên là hành lang xanh; phương án (C) cũng không khớp vì cho ăn cần hướng dẫn trung thực."
        }
      ]
    },
    {
      "id": "customer-reviews-and-trust",
      "title": "Customer Reviews and Trust",
      "topic": "media",
      "level": "B2",
      "emoji": "⭐",
      "summaryVi": "Thư khiếu nại trang trọng và thư trả lời về đánh giá khách hàng: mục đích, giọng điệu và yêu cầu của mỗi phía.",
      "summaryEn": "A formal complaint about misleading reviews and the company's reply show how tone, evidence and requested remedies shape trust between customers and businesses.",
      "text": "Dear Sir or Madam,\nI am writing to complain about the way customer reviews are presented on your website. When I booked a room through your company last month, the property displayed an average rating of nearly five stars. Only after paying did I discover that the most recent critical reviews had been hidden below promotional material, while older positive reviews appeared first.\n\nThe room itself was clean, and I do not claim otherwise. My complaint concerns trust. I chose your company because I believed the reviews gave a fair picture, and I paid more than a competing site charged for the same dates. A rating that requires detective work to interpret is not information; it is decoration designed to mislead.\n\nI therefore request three things. First, a partial refund reflecting the price difference. Second, a clear explanation of how reviews are ordered on your site. Third, a commitment that recent reviews, favourable or not, will be shown in date order by default. I have kept screenshots and my booking confirmation, and I am prepared to share them with consumer advisers if necessary.\nYours faithfully,\nDaniel Price\n\nDear Mr Price,\nThank you for your letter, which we have investigated carefully. You are correct that recent reviews were not shown first on the property page, and we apologise for the misleading impression this created. The ordering resulted from a promotional test that should not have been applied to review content, and it has now been removed.\n\nTrust, once damaged, is expensive to rebuild. Customers who feel misled tell friends, leave warnings, and check competing sites more carefully in future. Companies that display reviews honestly may lose an occasional booking, but they gain the repeat business that comes from being believed. In a market built on other people's opinions, credibility is not decoration; it is the product itself.\n\nWe have refunded the price difference to your card and changed the default display so that reviews appear in date order, with the average rating calculated from all reviews rather than selected ones. We value the trust of customers who book through us, and we are grateful to you for providing evidence that allowed us to identify the problem quickly.",
      "keywords": [
        "complaint",
        "reviews",
        "trust",
        "misleading",
        "refund",
        "apology",
        "evidence",
        "investigate"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The customer says the room was dirty.",
          "answer": "FALSE",
          "explain": "Căn cứ: \"The room itself was clean\" — khách thừa nhận phòng sạch, khiếu nại về niềm tin → FALSE."
        },
        {
          "type": "tfng",
          "q": "Critical reviews were hidden below promotional material.",
          "answer": "TRUE",
          "explain": "Trích dẫn: \"hidden below promotional material\" — đánh giá phê phán gần đây bị giấu dưới nội dung quảng cáo → TRUE."
        },
        {
          "type": "tfng",
          "q": "The company is the largest booking site in the country.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"a competing site\" — thư nhắc trang đối thủ, không xếp hạng quy mô công ty nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The customer kept screenshots and booking confirmation.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"kept screenshots and my booking confirmation\" — khách giữ ảnh chụp màn hình và xác nhận đặt phòng làm bằng chứng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the main purpose of the complaint?",
          "options": [
            "To praise the room in every case.",
            "To challenge misleading review presentation.",
            "To book another room at all times.",
            "To apply for a job for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"complain about the way customer reviews are presented\" — mục đích là khiếu nại cách trình bày đánh giá gây hiểu lầm. Phương án (A) sai vì phòng sạch được thừa nhận; phương án (C) cũng không khớp vì đặt phòng khác không được yêu cầu."
        },
        {
          "type": "mcq",
          "q": "Why did the customer choose the company?",
          "options": [
            "It was cheapest in every case.",
            "Friends recommended the room at all times.",
            "He believed reviews gave a fair picture.",
            "The website was colourful for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"believed the reviews gave a fair picture\" — niềm tin vào đánh giá công bằng khiến khách trả cao hơn. Phương án (A) sai vì giá cao hơn trang đối thủ; phương án (B) cũng không khớp vì bạn bè không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What three remedies are requested?",
          "options": [
            "Refund, explanation, and date-order reviews.",
            "Free holiday, apology, and new room in every case.",
            "Refund only at all times.",
            "Closure of the website for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"request three things\" — hoàn một phần, giải thích thứ tự, hiển thị theo ngày. Phương án (B) sai vì kỳ nghỉ miễn phí không được đòi; phương án (C) cũng không khớp vì đóng trang web không phải yêu cầu."
        },
        {
          "type": "mcq",
          "q": "How would you describe the tone?",
          "options": [
            "Casual and joking in every case.",
            "Threatening and abusive at all times.",
            "Uncertain and apologetic for everyone involved.",
            "Formal, firm, and evidence-based."
          ],
          "answer": 3,
          "explain": "Liên quan: \"I have kept screenshots\" — giọng trang trọng, kiên quyết, dựa bằng chứng. Phương án (A) sai vì thư không đùa cợt; phương án (B) cũng không khớp vì khách không xin lỗi."
        }
      ]
    },
    {
      "id": "healthy-snacks-at-school",
      "title": "Healthy Snacks at School",
      "topic": "food",
      "level": "B1",
      "emoji": "🍎",
      "summaryVi": "Bài lập luận ủng hộ chính sách đồ ăn nhẹ lành mạnh ở trường: năng lượng học tập, phản biện về lựa chọn và kết luận rõ ràng.",
      "summaryEn": "Healthy school snacks support concentration and fairness, and the writer answers the choice argument with a clear, practical policy.",
      "text": "Every school morning, children arrive with very different breakfasts behind them. Some have eaten well, others have rushed out with nothing, and by mid-morning many are hungry. What schools allow as snacks is therefore not a small matter. It affects concentration, behaviour, and fairness in the classroom.\n\nSugary snacks give quick energy and a faster crash. A child who eats sweets at break may feel lively for twenty minutes and then tired, irritable, and unable to focus. Fruit, yoghurt, nuts where allergies allow, or a simple sandwich provide steadier energy. Teachers notice the difference in the lesson after break, even if children do not.\n\nCritics argue that food choices belong to families, not schools. There is truth in this: parents know their children, cultures, and budgets best. But schools already set rules about safety, uniforms, and behaviour. A snack policy that limits sweets and fizzy drinks during the school day does not control family life; it protects the learning environment everyone shares.\n\nFairness is another reason. When expensive branded snacks become a status symbol in the playground, children with less money feel the difference sharply. A simple shared standard, with free fruit available for anyone who needs it, removes that pressure. Nobody should feel poor because of what is in their lunchbox.\n\nA good policy is clear, kind, and practical. Schools should explain the reasons, involve parents, and make healthy options easy and affordable in the canteen. Children will still enjoy treats at home and at parties. During school hours, however, snacks should help them learn, not hinder them.",
      "keywords": [
        "snacks",
        "concentration",
        "policy",
        "fruit",
        "sugar",
        "fairness",
        "choices",
        "energy",
        "canteen"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Sugary snacks can cause energy to crash after a short rise.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"quick energy and a faster crash\" — đồ ngọt cho năng lượng nhanh rồi tụt nhanh, gây mệt và cáu → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer wants schools to control all family food.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"does not control family life\" — chính sách chỉ bảo vệ môi trường học, không kiểm soát đời sống gia đình → FALSE."
        },
        {
          "type": "tfng",
          "q": "Free fruit programmes exist in most schools already.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"free fruit available for anyone\" — bài đề xuất trái cây miễn phí, không nói đã phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Expensive snacks can become a status symbol.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"become a status symbol\" — đồ ăn vặt thương hiệu đắt tiền thành biểu tượng địa vị sân trường → TRUE."
        },
        {
          "type": "mcq",
          "q": "What does a snack policy affect?",
          "options": [
            "Only canteen profits in every case.",
            "Uniform colours at all times.",
            "School holidays for everyone involved.",
            "Concentration, behaviour, and fairness."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"concentration, behaviour, and fairness\" — đồ ăn nhẹ ảnh hưởng tập trung, hành vi và công bằng. Phương án (A) sai vì lợi nhuận căng tin không phải trọng tâm; phương án (B) cũng không khớp vì đồng phục chỉ là ví dụ quy định."
        },
        {
          "type": "mcq",
          "q": "What snacks give steadier energy?",
          "options": [
            "Sweets and fizzy drinks in every case.",
            "Fruit, yoghurt, or a sandwich.",
            "Only chocolate at all times.",
            "Nothing at all for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"provide steadier energy\" — trái cây, sữa chua, bánh mì kẹp cho năng lượng ổn định. Phương án (A) sai vì đồ ngọt gây tụt năng lượng; phương án (C) cũng không khớp vì không ăn khiến đói giữa buổi."
        },
        {
          "type": "mcq",
          "q": "How does the writer answer the family-choice argument?",
          "options": [
            "Parents know nothing in every case.",
            "Families should be banned from choices at all times.",
            "Schools already set shared rules to protect learning.",
            "Children decide everything for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"protects the learning environment\" — trường đã có quy định chung, chính sách ăn nhẹ bảo vệ học tập. Phương án (A) sai vì cha mẹ hiểu con và ngân sách nhất; phương án (B) cũng không khớp vì trẻ không quyết định mọi thứ."
        },
        {
          "type": "mcq",
          "q": "What should a good policy be?",
          "options": [
            "Clear, kind, and practical.",
            "Secret and strict in every case.",
            "Expensive and branded at all times.",
            "Only for rich children for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"clear, kind, and practical\" — chính sách tốt rõ ràng, tử tế, thực tế và có phụ huynh tham gia. Phương án (B) sai vì bí mật trái với giải thích lý do; phương án (C) cũng không khớp vì thương hiệu đắt gây bất công."
        }
      ]
    },
    {
      "id": "how-bees-make-honey",
      "title": "How Bees Make Honey",
      "topic": "science",
      "level": "B1",
      "emoji": "🐝",
      "summaryVi": "Bài thông tin đơn giản về cách ong làm mật: hút mật hoa, truyền qua ong thợ, quạt cánh làm khô và bịt sáp tổ ong.",
      "summaryEn": "Bees turn flower nectar into honey by passing it between workers, fanning away water and sealing the finished honey in wax cells.",
      "text": "Honey begins as nectar, the sweet liquid inside flowers. A worker bee visits flower after flower, drinking nectar with her long tongue and storing it in a special stomach. On the way, she also carries pollen from plant to plant, which helps flowers make seeds.\n\nBack at the hive, the bee passes the nectar to other worker bees, mouth to mouth. During this process, special substances from the bees begin to change the nectar. The watery liquid slowly becomes thicker and sweeter, although it is not honey yet.\n\nNext, the bees place the liquid into wax cells in the honeycomb. Then they fan their wings over the cells, creating a gentle wind through the hive. The moving air makes extra water evaporate from the liquid. When enough water has gone, the thick, golden honey is ready.\n\nFinally, the bees seal each full cell with a thin wax lid. Sealed honey can be stored for a long time without spoiling, which is why it is such a useful food for the colony in winter. Beekeepers take only part of the honey, leaving enough for the bees themselves.\n\nA single bee makes only a tiny amount of honey in her life, perhaps a spoonful or less. A jar on a breakfast table represents the work of thousands of bees and millions of flowers. That is worth remembering before spreading it thickly on toast.",
      "keywords": [
        "nectar",
        "hive",
        "worker bees",
        "wax",
        "evaporate",
        "cells",
        "flowers",
        "store",
        "wings",
        "sweet"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Bees store nectar in a special stomach.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"storing it in a special stomach\" — ong chứa mật hoa trong dạ dày đặc biệt → TRUE."
        },
        {
          "type": "tfng",
          "q": "Honey is ready as soon as nectar reaches the hive.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"it is not honey yet\" — mật hoa cần truyền qua ong và làm khô mới thành mật → FALSE."
        },
        {
          "type": "tfng",
          "q": "Bees prefer yellow flowers to all other colours.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"flower after flower\" — bài không nói ong thích màu hoa nào nhất nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Sealed honey can be stored for a long time.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"stored for a long time without spoiling\" — mật bịt sáp bảo quản lâu không hỏng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What else does a bee carry between flowers?",
          "options": [
            "Pollen.",
            "Water in every case.",
            "Wax at all times.",
            "Honey for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"carries pollen from plant to plant\" — ong mang phấn hoa giúp cây tạo hạt. Phương án (B) sai vì nước bay hơi trong tổ; phương án (C) cũng không khớp vì sáp dùng bịt ô mật."
        },
        {
          "type": "mcq",
          "q": "How do bees remove extra water?",
          "options": [
            "By drinking it in every case.",
            "By heating the hive with fire.",
            "By opening the cells for everyone involved.",
            "By fanning their wings."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"fan their wings over the cells\" — quạt cánh tạo gió làm nước thừa bay hơi. Phương án (A) sai vì ong không uống nước thừa; phương án (B) cũng không khớp vì lửa không xuất hiện trong tổ."
        },
        {
          "type": "mcq",
          "q": "Why do beekeepers take only part of the honey?",
          "options": [
            "Honey is too heavy in every case.",
            "To leave enough for the bees.",
            "Cells are hard to open at all times.",
            "Bees ask them to stop for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"leaving enough for the bees themselves\" — để lại đủ mật cho đàn ong qua mùa đông. Phương án (A) sai vì trọng lượng không phải lý do; phương án (C) cũng không khớp vì ô mật bịt sáp vẫn mở được."
        },
        {
          "type": "mcq",
          "q": "How much honey does one bee make in her life?",
          "options": [
            "A whole jar in every case.",
            "A bucket at all times.",
            "A spoonful or less.",
            "None at all for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"perhaps a spoonful or less\" — một con ong chỉ làm khoảng một thìa mật cả đời. Phương án (A) sai vì hũ mật là công của hàng nghìn con ong; phương án (B) cũng không khớp vì ong thợ trực tiếp làm mật."
        }
      ]
    },
    {
      "id": "how-languages-borrow-words",
      "title": "How Languages Borrow Words",
      "topic": "language",
      "level": "B2",
      "emoji": "🔤",
      "summaryVi": "Bài viết về lý do từ ngữ di chuyển giữa các ngôn ngữ: thương mại, công nghệ, ẩm thực, ví dụ đời thường và từ vựng học thuật.",
      "summaryEn": "Languages borrow words through trade, technology, food and fashion, adapting sounds and meanings, which shows that vocabularies are living systems, not sealed boxes.",
      "text": "Every language contains travellers. Words for foods, technologies, clothes, and ideas move from one speech community to another, settle down, and eventually feel native. English speakers who order a pizza, use a computer, or wear pyjamas are using borrowed vocabulary without a second thought. Borrowing is not a sign of weakness; it is evidence that languages are in contact with the world.\n\nTrade and travel are ancient routes for new words. When people encounter an unfamiliar object or practice, they often take its name along with it, adapting the pronunciation to sounds their own language allows. Within the framework of everyday communication, this is efficient: a borrowed word arrives with a ready-made meaning, whereas inventing a new term requires explanation and agreement.\n\nTechnology accelerates the process significantly. New devices and online habits spread faster than dictionaries can record them, and the language of the inventors often spreads with the invention. To analyse such borrowing, one must look at prestige as well as need: words from powerful or fashionable cultures may be adopted even when a perfectly good local word already exists.\n\nBorrowed words rarely stay unchanged. Sounds are reshaped, spellings are regularised, and meanings narrow, widen, or shift in surprising directions. A word that names a whole meal in one language may name only a snack in another. Grammar also claims its tribute, adding local endings and plurals until the traveller carries the passport of its new home.\n\nPurists sometimes resist borrowing as contamination, campaigning for invented native replacements. Occasionally these succeed, especially when governments and schools promote them. More often, speakers keep the word that everyone understands. Language, in the end, belongs to its users, and users are practical creatures who value being understood over being pure. Children reveal the process in miniature. They borrow words from games, songs, and older siblings, reshape them to fit their own pronunciation, and use them with complete confidence. Adults may correct the result, but the mechanism is the same one that built every adult vocabulary. Borrowing begins early because communication begins with imitation, and imitation rarely respects borders.\n\nA vocabulary is therefore a history book in disguise. Each borrowed word records a meeting: a market, a migration, a meal, or a machine. To study borrowing is to discover that no language has ever developed alone.",
      "keywords": [
        "borrow",
        "vocabulary",
        "adapt",
        "pronunciation",
        "trade",
        "technology",
        "analyse",
        "significant",
        "framework",
        "meaning"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Borrowing shows languages are in contact with the world.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"languages are in contact with the world\" — vay mượn chứng tỏ ngôn ngữ tiếp xúc với thế giới → TRUE."
        },
        {
          "type": "tfng",
          "q": "Borrowed words always keep their original meaning.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"meanings narrow, widen, or shift\" — nghĩa từ vay mượn thu hẹp, mở rộng hoặc chuyển đổi → FALSE."
        },
        {
          "type": "tfng",
          "q": "English has borrowed more words than any other language.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"English speakers who order a pizza\" — bài lấy tiếng Anh làm ví dụ, không xếp hạng vay mượn nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Prestige can cause borrowing even when a local word exists.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"even when a perfectly good local word already exists\" — uy tín văn hóa khiến từ ngoại được dùng dù đã có từ bản địa tốt → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why is borrowing efficient?",
          "options": [
            "Inventing words is forbidden in every case.",
            "Pronunciation never changes at all times.",
            "Dictionaries record everything instantly for everyone involved.",
            "A borrowed word arrives with ready-made meaning."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"arrives with a ready-made meaning\" — từ vay mượn mang sẵn nghĩa, khỏi giải thích và thỏa thuận. Phương án (A) sai vì phát âm được thích ứng; phương án (B) cũng không khớp vì từ điển chậm hơn công nghệ."
        },
        {
          "type": "mcq",
          "q": "How does technology affect borrowing?",
          "options": [
            "It slows it down in every case.",
            "New terms spread faster than dictionaries record.",
            "It removes prestige at all times.",
            "It stops trade for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"spread faster than dictionaries can record\" — thiết bị và thói quen trực tuyến lan nhanh hơn từ điển. Phương án (A) sai vì công nghệ tăng tốc vay mượn; phương án (C) cũng không khớp vì uy tín vẫn đóng vai trò."
        },
        {
          "type": "mcq",
          "q": "What happens to borrowed words over time?",
          "options": [
            "They stay unchanged in every case.",
            "They disappear quickly at all times.",
            "Sounds, spelling, and meanings adapt.",
            "Grammar rejects them for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"Sounds are reshaped\" — âm, chính tả, nghĩa và ngữ pháp đều thích ứng. Phương án (A) sai vì từ vay mượn thay đổi rõ rệt; phương án (B) cũng không khớp vì ngữ pháp thêm đuôi bản địa."
        },
        {
          "type": "mcq",
          "q": "Why do purist campaigns often fail?",
          "options": [
            "Speakers value being understood over purity.",
            "Governments ban new words in every case.",
            "Users dislike communication at all times.",
            "Borrowed words are illegal for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"value being understood over being pure\" — người dùng coi trọng được hiểu hơn sự thuần khiết. Phương án (B) sai vì chính phủ đôi khi thúc đẩy từ thay thế; phương án (C) cũng không khớp vì từ vay mượn không bất hợp pháp."
        }
      ]
    },
    {
      "id": "invisible-labour",
      "title": "The Invisible Work We Never Count",
      "topic": "society",
      "level": "B2",
      "emoji": "🧺",
      "summaryVi": "Bài tạp chí về lao động không lương trong nhà và việc tổ chức cuộc sống, lập trường của người viết với ngôn ngữ thận trọng.",
      "summaryEn": "Unpaid household and organising work keeps families running yet stays invisible, and the writer argues that naming and sharing it is a matter of fairness.",
      "text": "Every household runs on work that rarely appears in any account of the economy. Meals are planned, laundry is sorted, birthdays are remembered, appointments are booked, and somebody notices that the toothpaste, the school shoes, and the patience are all running low. This invisible labour keeps daily life functioning, yet it is often treated as a natural background rather than work at all.\n\nThe physical tasks are only part of the burden. Organising work, sometimes called the mental load, means holding the whole system in mind: who needs what, by when, and what happens if it is forgotten. A person may sit still while carrying this load, which makes it easy for others to assume that nothing is being done.\n\nRecognition matters because invisibility distorts fairness. When one partner earns money outside the home and the other performs unpaid work inside it, only one contribution is counted in income, pensions, and public respect. Even in households where both partners work for pay, the organising often falls unevenly, following old habits rather than deliberate agreement.\n\nNone of this requires romanticising housework or pretending that every task is equally unpleasant. Some people enjoy cooking, gardening, or organising celebrations. The issue is choice and acknowledgement: whether the work is shared by agreement, whether it can be refused or exchanged, and whether the person doing it is thanked as a worker rather than praised as naturally selfless.\n\nPractical change begins with naming. Listing the tasks, including the remembering and planning, makes discussion possible. Couples and families can then divide work by time and preference rather than by assumption, and employers can recognise that employees arrive at work from households that somebody maintains. Technology has changed the tools without removing the work. Shopping applications, school messaging systems, and online banking create new remembering, checking, and coordinating, often falling to the same person who managed the paper versions. Convenience for a household can mean extra invisible administration for one member of it, a transfer that is easy to miss because the tasks arrive silently on a phone.\n\nMy stance is simple: work does not become worthless because no invoice is attached. A society that counts only paid labour misunderstands how its own life is sustained. Making invisible work visible is not a complaint. It is an act of accuracy.",
      "keywords": [
        "invisible",
        "unpaid",
        "household",
        "organising",
        "recognition",
        "fairness",
        "mental load",
        "stance"
      , "invisibility"],
      "questions": [
        {
          "type": "tfng",
          "q": "Organising work includes holding the whole system in mind.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"holding the whole system in mind\" — gánh nặng tinh thần là giữ toàn bộ hệ thống trong đầu → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer romanticises all housework as pleasant.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"None of this requires romanticising housework\" — người viết không lãng mạn hóa việc nhà → FALSE."
        },
        {
          "type": "tfng",
          "q": "Women perform most invisible labour in every country.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"falls unevenly\" — bài nói việc tổ chức thường phân bổ không đều, không đưa số liệu mọi quốc gia nên không kết luận tuyệt đối được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Listing tasks makes discussion possible.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"makes discussion possible\" — liệt kê công việc giúp thảo luận chia sẻ công bằng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the mental load?",
          "options": [
            "Remembering and planning for everyone.",
            "Physical tiredness only in every case.",
            "Paid overtime at all times.",
            "Household shopping bills for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"who needs what, by when\" — ghi nhớ ai cần gì, khi nào và hậu quả nếu quên. Phương án (B) sai vì mệt thể chất chỉ là một phần; phương án (C) cũng không khớp vì làm thêm có lương được tính."
        },
        {
          "type": "mcq",
          "q": "Why does invisibility distort fairness?",
          "options": [
            "Housework is always enjoyable in every case.",
            "Partners never disagree at all times.",
            "Pensions cover everyone equally for everyone involved.",
            "Only paid contribution is counted."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"only one contribution is counted\" — chỉ đóng góp có lương được tính vào thu nhập và tôn trọng. Phương án (A) sai vì việc nhà không luôn dễ chịu; phương án (B) cũng không khớp vì thói quen cũ gây phân bổ lệch."
        },
        {
          "type": "mcq",
          "q": "What issue matters about enjoyable tasks?",
          "options": [
            "Whether they are paid in every case.",
            "Choice and acknowledgement.",
            "Who photographs them at all times.",
            "How quickly they finish for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"choice and acknowledgement\" — lựa chọn và ghi nhận quan trọng hơn việc thích hay không. Phương án (A) sai vì trả tiền không phải tiêu chí duy nhất; phương án (C) cũng không khớp vì tốc độ không phải vấn đề."
        },
        {
          "type": "mcq",
          "q": "What is the writer's stance?",
          "options": [
            "Unpaid work is worthless in every case.",
            "Households need no organisation at all times.",
            "Making invisible work visible is accuracy.",
            "Employers should do housework for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"an act of accuracy\" — làm hiện rõ lao động vô hình là hành động chính xác. Phương án (A) sai vì lao động không lương có giá trị; phương án (B) cũng không khớp vì tổ chức là cần thiết."
        }
      ]
    },
    {
      "id": "learning-a-musical-instrument-late",
      "title": "Learning an Instrument Later in Life",
      "topic": "culture",
      "level": "B1",
      "emoji": "🎹",
      "summaryVi": "Bài ý kiến khuyến khích học nhạc cụ khi trưởng thành: thời gian, kiên nhẫn, niềm vui và kỳ vọng thực tế của người viết.",
      "summaryEn": "Adults can learn an instrument with patience and realistic goals, and the writer argues that enjoyment matters more than catching up with childhood prodigies.",
      "text": "Many adults believe that learning a musical instrument belongs to childhood. They imagine flexible young fingers, endless free time, and a brain that absorbs everything. By forty or fifty, they assume, the door has closed. I disagree. The door is narrower, perhaps, but it is certainly not locked.\n\nAdults bring advantages that children rarely have. They choose the instrument themselves, understand why practice matters, and can connect music to a lifetime of listening. An adult beginner knows what a sad melody feels like, even if the fingers cannot produce it yet. Motivation of this kind is powerful, because nobody is forcing you to sit at the piano.\n\nTime is the honest difficulty. Work, family, and tired evenings compete with practice, and progress can feel painfully slow. Ten focused minutes most days, however, beat an ambitious hour once a month. A good teacher helps by setting small, realistic goals and choosing pieces that sound musical even at a simple level.\n\nComparison is the other enemy. Watching a talented teenager online can make an adult learner feel foolish. But the goal is not to catch up with prodigies or perform in concert halls. The goal might be to play a favourite song for friends, join a community group, or simply enjoy the private pleasure of making a beautiful sound.\n\nLearning late teaches patience in a way few hobbies can. Progress arrives in small steps, then suddenly a piece that seemed impossible flows under the fingers. That moment is worth every awkward beginning. Start where you are, with the time you have, and let enjoyment lead.",
      "keywords": [
        "instrument",
        "patience",
        "practice",
        "adult",
        "progress",
        "enjoyment",
        "realistic",
        "teacher"
      , "awkward", "endless"],
      "questions": [
        {
          "type": "tfng",
          "q": "The writer believes adults can still learn an instrument.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"it is certainly not locked\" — cánh cửa học nhạc hẹp hơn nhưng không khóa với người lớn → TRUE."
        },
        {
          "type": "tfng",
          "q": "An ambitious hour once a month beats daily short practice.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"beat an ambitious hour once a month\" — mười phút tập trung hầu hết các ngày tốt hơn một giờ mỗi tháng → FALSE."
        },
        {
          "type": "tfng",
          "q": "Piano is the easiest instrument for adult beginners.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"sit at the piano\" — bài chỉ lấy piano làm ví dụ, không xếp hạng độ dễ nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Comparison with talented teenagers can discourage adults.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"make an adult learner feel foolish\" — so sánh với thiếu niên tài năng khiến người lớn thấy mình ngốc nghếch → TRUE."
        },
        {
          "type": "mcq",
          "q": "What advantage do adults bring to learning?",
          "options": [
            "Endless free time in every case.",
            "They choose the instrument and understand practice.",
            "Flexible young fingers at all times.",
            "No need for a teacher for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"They choose the instrument themselves\" — người lớn tự chọn nhạc cụ và hiểu vì sao luyện tập quan trọng. Phương án (A) sai vì thời gian là khó khăn thật; phương án (C) cũng không khớp vì giáo viên giỏi vẫn giúp ích."
        },
        {
          "type": "mcq",
          "q": "What practice pattern does the writer suggest?",
          "options": [
            "One hour monthly in every case.",
            "Only at weekends at all times.",
            "Ten focused minutes most days.",
            "Practice when inspired for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"Ten focused minutes most days\" — mười phút tập trung hầu hết các ngày hiệu quả hơn. Phương án (A) sai vì một giờ mỗi tháng bị coi kém hơn; phương án (B) cũng không khớp vì chờ cảm hứng không đều đặn."
        },
        {
          "type": "mcq",
          "q": "What might the goal be for an adult learner?",
          "options": [
            "Playing a favourite song for friends.",
            "Beating prodigies in every case.",
            "Concert hall fame at all times.",
            "Passing exams quickly for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"play a favourite song for friends\" — mục tiêu có thể là chơi bài yêu thích cho bạn bè. Phương án (B) sai vì đuổi kịp thần đồng bị bác bỏ; phương án (C) cũng không khớp vì phòng hòa nhạc không phải đích đến."
        },
        {
          "type": "mcq",
          "q": "What moment rewards awkward beginnings?",
          "options": [
            "Buying a new instrument in every case.",
            "Watching teenagers online at all times.",
            "Skipping practice for everyone involved.",
            "A difficult piece suddenly flowing."
          ],
          "answer": 3,
          "explain": "Liên quan: \"flows under the fingers\" — bài tưởng không thể bỗng trôi chảy dưới ngón tay. Phương án (A) sai vì mua nhạc cụ mới không phải phần thưởng nêu ra; phương án (B) cũng không khớp vì xem thiếu niên gây nản lòng."
        }
      ]
    },
    {
      "id": "memory-and-smell",
      "title": "Memory and the Sense of Smell",
      "topic": "science",
      "level": "B2",
      "emoji": "👃",
      "summaryVi": "Bài viết thận trọng về vì sao mùi hương gợi ký ức mạnh mẽ, khoa học chung và câu hỏi suy luận về cảm xúc.",
      "summaryEn": "Smells trigger vivid memories because scent connects closely with emotion and memory systems, although the effect is personal and not always pleasant.",
      "text": "A smell can ambush us. The scent of rain on hot pavement, a particular soap, or bread baking in an unfamiliar street suddenly returns a person to a kitchen, a school corridor, or a holiday from decades earlier. The memory arrives with emotion attached, often before we can name where it came from.\n\nOne reason lies in how the brain is organised. Smell signals travel to areas closely connected with emotion and memory, whereas sight and sound take more indirect routes. This close connection may explain why odour memories feel vivid and personal, even when the details they carry are not especially accurate.\n\nAssociation does the rest. During childhood, when many smells are encountered for the first time, they become linked with places, people, and feelings. Later, the same scent acts as a key, unlocking not a single fact but a whole scene: light, voices, weather, and the mood of being young. The inference that smell is a superior sense goes too far, however. It is a particularly emotional one.\n\nNot every scent memory is pleasant, since hospitals, smoke, or a food eaten before illness can trigger anxiety or nausea years later. People also differ greatly: the smell that comforts one person may irritate another who formed a different association. There is no universal perfume of happiness, however hard advertisers may wish otherwise.\n\nWriters and cooks have long understood this power. A novelist who describes a smell precisely can place a reader inside a memory they never lived, and a cook recreating a family dish is often chasing a person as much as a flavour. Food memories, in particular, bind taste, smell, and belonging together. Ageing can change the sense of smell, and with it access to some memories. Losing familiar scents may therefore feel like losing part of one's own history, a grief that others underestimate because it leaves no visible mark. Protecting smell, where possible, protects more than appetite; it protects a route back to people and places that matter.\n\nMemory is not a recording, and smell does not play it back faithfully. It offers something else: a sudden, emotional reminder that the past is stored in the body as well as the mind, waiting for the right scent to open the door.",
      "keywords": [
        "memory",
        "smell",
        "emotion",
        "trigger",
        "childhood",
        "brain",
        "inference",
        "personal",
        "vivid",
        "association"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Smell memories can arrive before we name their source.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"before we can name where it came from\" — ký ức mùi đến kèm cảm xúc trước khi gọi tên nguồn gốc → TRUE."
        },
        {
          "type": "tfng",
          "q": "Odour memories are always accurate in detail.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"not especially accurate\" — ký ức mùi sống động nhưng chi tiết không đặc biệt chính xác → FALSE."
        },
        {
          "type": "tfng",
          "q": "Bread is the smell that triggers most people's memories.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"bread baking\" — bánh mì chỉ là ví dụ mùi gợi nhớ, không xếp hạng phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The same smell can comfort one person and irritate another.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"comforts one person may irritate another\" — cùng mùi an ủi người này, gây khó chịu người khác do liên tưởng khác → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why do smell memories feel emotional?",
          "options": [
            "Smells are always pleasant in every case.",
            "Sight takes no route to the brain at all times.",
            "Childhood has no smells for everyone involved.",
            "Smell connects closely with emotion and memory areas."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"closely connected with emotion and memory\" — tín hiệu mùi đi tới vùng gần cảm xúc và ký ức. Phương án (A) sai vì mùi bệnh viện gây lo âu; phương án (B) cũng không khớp vì thị giác đi đường gián tiếp hơn."
        },
        {
          "type": "mcq",
          "q": "How does association work?",
          "options": [
            "Smells erase scenes in every case.",
            "Scents link with places, people, and feelings.",
            "Advertisers create childhood at all times.",
            "Keys unlock doors literally for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"linked with places, people, and feelings\" — mùi gắn với nơi chốn, con người, cảm xúc từ thơ ấu. Phương án (A) sai vì mùi mở cả khung cảnh; phương án (C) cũng không khớp vì quảng cáo không tạo ký ức thơ ấu."
        },
        {
          "type": "mcq",
          "q": "What can writers and cooks do with smell?",
          "options": [
            "Guarantee happiness in every case.",
            "Remove anxiety at all times.",
            "Place readers in memory and recreate belonging.",
            "Record the past faithfully for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"place a reader inside a memory\" — nhà văn đặt người đọc vào ký ức, đầu bếp tái tạo thuộc về. Phương án (A) sai vì không có nước hoa hạnh phúc phổ quát; phương án (B) cũng không khớp vì ký ức không phải bản ghi."
        },
        {
          "type": "mcq",
          "q": "What does smell offer, in the conclusion?",
          "options": [
            "An emotional reminder stored in the body.",
            "Faithful playback in every case.",
            "Superior intelligence at all times.",
            "Universal comfort for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"stored in the body as well as the mind\" — quá khứ lưu trong cơ thể, chờ mùi đúng mở cửa. Phương án (B) sai vì phát lại trung thực bị phủ nhận; phương án (C) cũng không khớp vì mùi là giác quan cảm xúc, không vượt trội tuyệt đối."
        }
      ]
    },
    {
      "id": "renewable-energy-storage",
      "title": "Storing Renewable Energy",
      "topic": "energy",
      "level": "B2",
      "emoji": "🔋",
      "summaryVi": "Bài viết về lưu trữ năng lượng tái tạo: vì sao cần lưu trữ, các cách tiếp cận chung và giới hạn của từng phương pháp.",
      "summaryEn": "Renewable energy needs storage because sun and wind vary, and batteries, pumped water and other approaches each carry costs and limits.",
      "text": "Sunlight and wind are generous but unreliable employees. Solar panels produce most power at midday, whereas households need much of theirs in the evening. Wind turbines may spin through a stormy night and stand still on a calm, hot afternoon. Storing renewable energy is therefore not an optional extra; it is the bridge between when nature provides and when people demand.\n\nBatteries are the most familiar solution. They respond quickly, can be installed at many scales, and suit homes, businesses, and sections of the grid. Their limits are cost, lifespan, and the materials they require. A battery that stores an evening of household electricity is manageable; one that stores a windless week for a whole city is a far larger undertaking.\n\nOlder methods still matter. Pumped storage uses surplus electricity to push water uphill into a reservoir, then releases it through turbines when power is needed. It is efficient and long-lasting, but it requires suitable hills, water, and land. Geography, as often in energy policy, quietly decides what is possible.\n\nOther approaches store energy as heat, compressed air, or chemical fuels made from surplus power. Each involves losses during conversion, and each suits particular timescales. Heat storage may help buildings through a night, whereas fuels could carry energy across seasons. The inference is not that one technology will win, but that a mixture will be needed.\n\nStorage also changes behaviour. Households with batteries learn to run appliances when the sun shines, and grids can reward flexibility instead of simply building more capacity for the busiest hour. Demand, in other words, is not fixed. It can be shifted, softened, and shared. Costs will decide the speed of change as much as physics. Storage that is technically excellent but unaffordable helps nobody, whereas modest improvements repeated across millions of homes can transform a grid. Policy therefore matters: pricing that rewards flexibility, standards that allow batteries to support the network, and planning rules that treat storage as infrastructure rather than an afterthought.\n\nThe challenge is real, but it is an engineering and economic problem rather than a mystery. Sun and wind will remain variable. With enough storage, in enough forms, variability becomes a planning task instead of a reason to abandon clean power.",
      "keywords": [
        "storage",
        "batteries",
        "solar",
        "wind",
        "grid",
        "pumped",
        "capacity",
        "limits",
        "demand",
        "inference"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Solar power peaks at a different time from household demand.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"produce most power at midday\" — điện mặt trời mạnh giữa trưa, nhu cầu nhà cao buổi tối → TRUE."
        },
        {
          "type": "tfng",
          "q": "One storage technology will solve every timescale.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"a mixture will be needed\" — cần hỗn hợp công nghệ cho các khoảng thời gian khác nhau → FALSE."
        },
        {
          "type": "tfng",
          "q": "Batteries are the cheapest storage method available.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Their limits are cost\" — bài nói chi phí là giới hạn của pin, không xếp hạng rẻ nhất nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Pumped storage requires suitable geography.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"requires suitable hills, water, and land\" — thủy điện tích năng cần đồi, nước và đất phù hợp → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why is storage a bridge?",
          "options": [
            "It makes sun shine at night in every case.",
            "It connects when nature provides and people demand.",
            "It removes the grid at all times.",
            "It stops wind variability for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"between when nature provides and when people demand\" — lưu trữ nối thời điểm cung cấp và nhu cầu. Phương án (A) sai vì mặt trời vẫn biến đổi; phương án (C) cũng không khớp vì lưới điện vẫn cần thiết."
        },
        {
          "type": "mcq",
          "q": "What limits batteries?",
          "options": [
            "They respond slowly in every case.",
            "They need hills at all times.",
            "Cost, lifespan, and materials.",
            "They cannot scale at all for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"cost, lifespan, and the materials\" — chi phí, tuổi thọ, vật liệu giới hạn pin. Phương án (A) sai vì pin phản ứng nhanh; phương án (B) cũng không khớp vì đồi là yêu cầu thủy điện tích năng."
        },
        {
          "type": "mcq",
          "q": "How does pumped storage work?",
          "options": [
            "Water is pushed uphill and released through turbines.",
            "Air is heated in buildings in every case.",
            "Fuels are burned at midday at all times.",
            "Batteries are buried underground for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"push water uphill into a reservoir\" — điện thừa bơm nước lên hồ, xả qua tuabin khi cần. Phương án (B) sai vì nhiệt là phương pháp khác; phương án (C) cũng không khớp vì nhiên liệu hóa học là cách khác."
        },
        {
          "type": "mcq",
          "q": "How can storage change behaviour?",
          "options": [
            "Appliances run only at night in every case.",
            "Grids build unlimited capacity at all times.",
            "Households ignore sunlight for everyone involved.",
            "Demand can be shifted and softened."
          ],
          "answer": 3,
          "explain": "Liên quan: \"shifted, softened, and shared\" — nhu cầu có thể chuyển, giảm đỉnh và chia sẻ. Phương án (A) sai vì thiết bị chạy khi nắng với pin nhà; phương án (B) cũng không khớp vì xây thêm công suất không phải đáp án duy nhất."
        }
      ]
    },
    {
      "id": "the-appeal-of-minimalist-design",
      "title": "The Appeal of Minimalist Design",
      "topic": "culture",
      "level": "B2",
      "emoji": "🪑",
      "summaryVi": "Bài viết phân biệt sự thật, ý kiến và lời quảng cáo về thiết kế tối giản, với hương vị so sánh sản phẩm.",
      "summaryEn": "Minimalist design promises calm and clarity, but the writer separates facts about function from opinions and marketing claims about a better life.",
      "text": "A minimalist room photographs beautifully: pale walls, one elegant chair, a table with nothing on it, and light falling across an empty floor. The image promises calm, order, and a mind free of clutter. It is worth asking which parts of that promise are facts, which are opinions, and which are claims made by people selling chairs.\n\nSome facts are straightforward. Fewer objects can make a room easier to clean and cheaper to heat or cool. Clear surfaces reduce visual distraction for many people, and well-made simple furniture may last longer than fashionable pieces replaced every few years. Storage that hides everyday mess can genuinely help small homes feel larger.\n\nOpinions begin where taste enters. To call an empty room peaceful is a judgement; another person may find it cold, echoing, and faintly hostile to children, hobbies, or anyone who owns books. Minimalism suits some temperaments and irritates others. Honest opinion becomes exaggeration when a taste is called a universal law.\n\nMarketing claims go further. Advertisements suggest that buying a particular lamp, box, or chair will simplify your life, when the purchase itself adds an object to the home. Expensive minimalism is a particular paradox: simplicity sold at a premium, with the clutter merely moved into cupboards, storage units, or other people's houses.\n\nProduct comparisons reveal the same pattern. A plain desk may be praised for honesty of materials, while its price, weight, and lack of drawers receive less attention. A cheaper, busier desk might serve a student better. Function depends on the user, a fact that elegant photographs are designed to make us forget. Children, hobbies, and ageing bodies expose the limits of showroom simplicity. A home that cannot accommodate toys, tools, medication, or a chair that is easy to rise from may look calm while functioning badly. Good design begins with the life actually lived in a space, including its mess, rather than with a photograph of the life a magazine wishes to sell.\n\nNone of this denies the real pleasure of a clear, well-judged space. It argues for reading design claims critically. Ask what a room does, what it costs, and whose life it imagines. Simplicity that serves its owner is admirable; simplicity performed for an audience is just another kind of clutter.",
      "keywords": [
        "minimalist",
        "design",
        "clutter",
        "claim",
        "opinion",
        "function",
        "marketing",
        "calm",
        "expensive",
        "simplicity"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Fewer objects can make a room easier to clean.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"easier to clean\" — ít đồ giúp phòng dễ dọn dẹp hơn, một sự thật thực tế → TRUE."
        },
        {
          "type": "tfng",
          "q": "Everyone finds an empty room peaceful.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"another person may find it cold\" — người khác có thể thấy phòng trống lạnh lẽo, khó chịu → FALSE."
        },
        {
          "type": "tfng",
          "q": "Minimalist furniture is always more expensive than other furniture.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Expensive minimalism\" — bài nói tối giản đắt tiền là nghịch lý, không khẳng định luôn đắt hơn nên không kết luận tuyệt đối được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Buying a lamp to simplify life adds an object to the home.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"adds an object to the home\" — mua đèn để đơn giản hóa vẫn thêm đồ vào nhà → TRUE."
        },
        {
          "type": "mcq",
          "q": "Which statement is presented as fact?",
          "options": [
            "Empty rooms are peaceful in every case.",
            "Minimalism improves every life at all times.",
            "Clear surfaces reduce distraction for many people.",
            "Expensive chairs are honest for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"reduce visual distraction for many people\" — bề mặt trống giảm xao nhãng cho nhiều người là sự thật thận trọng. Phương án (A) sai vì phòng trống yên bình là ý kiến; phương án (B) cũng không khớp vì tối giản cải thiện mọi đời sống là phóng đại."
        },
        {
          "type": "mcq",
          "q": "What is the paradox of expensive minimalism?",
          "options": [
            "Simplicity sold at a premium.",
            "Chairs have no legs in every case.",
            "Rooms become smaller at all times.",
            "Clutter disappears forever for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"simplicity sold at a premium\" — sự đơn giản được bán giá cao, đồ đạc chỉ chuyển vào tủ. Phương án (B) sai vì ghế vẫn có chân trong ảnh; phương án (C) cũng không khớp vì đồ đạc bị giấu chứ không biến mất."
        },
        {
          "type": "mcq",
          "q": "Why might a busier desk serve a student better?",
          "options": [
            "Plain desks are always weak in every case.",
            "Students dislike light at all times.",
            "Drawers are fashionable for everyone involved.",
            "Function depends on the user."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"Function depends on the user\" — công năng tùy người dùng, bàn có ngăn kéo tiện cho học sinh. Phương án (A) sai vì bàn đơn giản có thể bền; phương án (B) cũng không khớp vì ánh sáng không phải vấn đề."
        },
        {
          "type": "mcq",
          "q": "What should readers ask about design claims?",
          "options": [
            "How pale the walls are in every case.",
            "What it does, costs, and whose life it imagines.",
            "Whether it photographs well at all times.",
            "How empty the floor is for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"what a room does, what it costs\" — hỏi công năng, chi phí và đời sống được hình dung. Phương án (A) sai vì màu tường là thẩm mỹ; phương án (C) cũng không khớp vì ảnh đẹp che giấu thực tế."
        }
      ]
    },
    {
      "id": "the-business-of-sport-clubs",
      "title": "Why Local Sports Clubs Struggle",
      "topic": "sport",
      "level": "B2",
      "emoji": "⚽",
      "summaryVi": "Báo cáo ngắn của câu lạc bộ thể thao địa phương: thu nhập, chi phí, tình nguyện viên và khuyến nghị, dùng từ ngữ thay số liệu.",
      "summaryEn": "A local sports club report explains rising costs, volunteer shortages and falling income, and recommends shared facilities, sponsorship and simpler administration.",
      "text": "This short report examines why our local sports club, like many others, is finding survival harder despite strong community support. Membership remains healthy in younger age groups, and weekend matches still draw families to the ground. The difficulties lie less in enthusiasm than in the economics that sit behind every fixture.\n\nIncome has become less reliable. Membership fees cover only part of running costs, while sponsorship from local businesses has thinned as those businesses face their own pressures. Fundraising events still help, but they depend heavily on the same small group of volunteers, whose energy cannot be treated as an unlimited resource.\n\nCosts, meanwhile, rise in several directions at once. Pitch hire, insurance, equipment, travel, and utility bills for the clubhouse all demand payment whether matches are played or cancelled by weather. A single broken boiler or damaged fence can consume the reserve that took seasons to build. The club therefore lives closer to the edge than its cheerful public face suggests.\n\nVolunteers are the deepest risk. Coaches, referees, treasurers, and the people who wash kits and unlock gates are rarely counted in budgets, yet without them nothing happens. When two or three key volunteers step back through age, work, or exhaustion, knowledge disappears with them. Recruiting replacements is slow because the roles look larger from outside than they need to be.\n\nThe report recommends three practical steps. First, share facilities and administration with neighbouring clubs where possible, reducing duplicated costs. Second, seek smaller, longer sponsorship agreements rather than chasing one large sponsor. Third, break volunteer roles into smaller tasks with clear limits, so helping does not feel like accepting a second job. Councils and governing bodies can help without taking over. Affordable facility hire, simple grant applications, and training for volunteer treasurers and safeguarding officers would remove burdens that small clubs cannot carry alone. Support should respect local independence while recognising that clubs deliver public benefits far beyond their membership lists, from youth activity to social connection for older residents.\n\nLocal sports clubs provide health, friendship, and belonging that commercial gyms rarely replace. Their survival will not be secured by nostalgia. It requires honest accounts, shared resources, and a community willing to treat volunteers as the asset they are.",
      "keywords": [
        "sports club",
        "income",
        "costs",
        "volunteers",
        "report",
        "recommendations",
        "facilities",
        "sponsorship",
        "membership",
        "risks"
      , "nostalgia"],
      "questions": [
        {
          "type": "tfng",
          "q": "Membership fees cover only part of running costs.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"cover only part of running costs\" — phí thành viên chỉ trang trải một phần chi phí vận hành → TRUE."
        },
        {
          "type": "tfng",
          "q": "Volunteers are counted fully in club budgets.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"rarely counted in budgets\" — tình nguyện viên hiếm khi được tính trong ngân sách → FALSE."
        },
        {
          "type": "tfng",
          "q": "The club will close within a year without sponsorship.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"finding survival harder\" — báo cáo nói tồn tại khó hơn, không dự đoán đóng cửa trong năm nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Sharing facilities can reduce duplicated costs.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"reducing duplicated costs\" — chia sẻ cơ sở và hành chính giảm chi phí trùng lặp → TRUE."
        },
        {
          "type": "mcq",
          "q": "Where do the club's difficulties lie?",
          "options": [
            "Lack of enthusiasm in every case.",
            "No young members at all times.",
            "Economics behind every fixture.",
            "Empty weekend matches for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"economics that sit behind every fixture\" — khó khăn nằm ở kinh tế sau mỗi trận đấu, không thiếu nhiệt tình. Phương án (A) sai vì thành viên trẻ vẫn khỏe; phương án (B) cũng không khớp vì gia đình vẫn đến sân."
        },
        {
          "type": "mcq",
          "q": "What can consume the reserve quickly?",
          "options": [
            "A broken boiler or damaged fence.",
            "Membership fees in every case.",
            "Fundraising events at all times.",
            "Weekend matches for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"broken boiler or damaged fence\" — lò hơi hỏng hoặc hàng rào hư ăn hết quỹ dự trữ. Phương án (B) sai vì phí thành viên là thu nhập; phương án (C) cũng không khớp vì gây quỹ giúp đỡ câu lạc bộ."
        },
        {
          "type": "mcq",
          "q": "Why is volunteer recruitment slow?",
          "options": [
            "Nobody likes sport in every case.",
            "Coaches are paid too much at all times.",
            "Gates are locked for everyone involved.",
            "Roles look larger from outside."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"look larger from outside\" — vai trò trông lớn hơn thực tế khiến người ta ngại nhận. Phương án (A) sai vì cộng đồng vẫn ủng hộ mạnh; phương án (B) cũng không khớp vì tình nguyện viên không được trả lương trong báo cáo."
        },
        {
          "type": "mcq",
          "q": "What sponsorship strategy is recommended?",
          "options": [
            "One large sponsor only in every case.",
            "Smaller, longer agreements.",
            "No sponsorship at all times.",
            "Sponsorship from players for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"smaller, longer sponsorship agreements\" — thỏa thuận tài trợ nhỏ hơn, dài hơn thay vì một nhà lớn. Phương án (A) sai vì một nhà tài trợ lớn bị khuyên tránh; phương án (C) cũng không khớp vì tài trợ vẫn cần thiết."
        }
      ]
    },
    {
      "id": "the-economics-of-attention-at-work",
      "title": "Interruptions at Work",
      "topic": "economy",
      "level": "B2",
      "emoji": "📨",
      "summaryVi": "Email công việc từ quản lý về quy định mới cho họp và tin nhắn: hạn chót, yêu cầu và cam kết được yêu cầu từ nhân viên.",
      "summaryEn": "A manager's email sets new rules for meetings and messages, with deadlines, response expectations and commitments requested from every team member.",
      "text": "Dear colleagues,\nI am writing to introduce new working practices for meetings and internal messages, following feedback that constant interruptions are making focused work difficult. These changes are not about working harder. They are about protecting the attention that good work requires, and they will apply to every team, including mine.\n\nFrom next Monday, meetings must have a written agenda circulated at least one day in advance, stating the decision or outcome required. Meetings without an agenda should be declined politely or converted into a short message. We will also protect two focus periods each week, on Tuesday and Thursday mornings, during which no internal meetings will be scheduled except for genuine emergencies.\n\nMessages need similar discipline. Please use email for matters that can wait a day, chat for matters that need an answer within the working day, and a telephone call only for true urgency. Nobody is expected to reply to routine messages in the evening or at weekends. If you send a message outside working hours, please schedule it for the next morning unless delay would cause real harm.\n\nI am asking each team leader to confirm by Friday that their team understands these arrangements and to raise any practical difficulties before the start date. In return, I commit to reviewing the policy after two months, publishing what we learn, and adjusting rules that create more problems than they solve. My own diary will observe the focus periods without exception.\n\nSome of these changes may feel formal at first. Experience in other departments suggests that clear expectations reduce anxiety rather than increase it, because people stop guessing how quickly they must respond. The aim is a working day with fewer fragments and more finished, thoughtful work. Managers have a particular responsibility to model the behaviour they request. A leader who sends midnight messages while preaching focus teaches the real policy instantly. Conversely, a leader who protects focus periods, writes clear agendas, and thanks people for raising problems early gives the new practices credibility. Culture, in offices as elsewhere, is what senior people repeatedly do, not what documents repeatedly say.\n\nThank you for the feedback that prompted this email, and for your cooperation in making the changes succeed. Please send questions or objections to me directly before Friday so they can be addressed openly.\nKind regards,\nSarah Mitchell, Operations Manager",
      "keywords": [
        "interruptions",
        "meetings",
        "messages",
        "commitment",
        "focus",
        "agenda",
        "response",
        "policy",
        "manager"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Meetings must have an agenda circulated a day in advance.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"circulated at least one day in advance\" — chương trình họp phải gửi trước ít nhất một ngày → TRUE."
        },
        {
          "type": "tfng",
          "q": "Routine messages must be answered in the evening.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Nobody is expected to reply\" — không ai phải trả lời tin nhắn thường vào buổi tối → FALSE."
        },
        {
          "type": "tfng",
          "q": "The new policy will increase company profits.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"protecting the attention\" — email nói bảo vệ sự chú ý, không hứa lợi nhuận nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Team leaders must confirm understanding by Friday.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"confirm by Friday\" — trưởng nhóm xác nhận đội hiểu quy định trước thứ Sáu → TRUE."
        },
        {
          "type": "mcq",
          "q": "When are focus periods protected?",
          "options": [
            "Monday and Friday afternoons in every case.",
            "Every evening at all times.",
            "Tuesday and Thursday mornings.",
            "Weekends only for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"Tuesday and Thursday mornings\" — hai buổi sáng thứ Ba và Năm không họp nội bộ trừ khẩn cấp. Phương án (A) sai vì chiều thứ Hai không được nêu; phương án (B) cũng không khớp vì buổi tối dành nghỉ ngơi."
        },
        {
          "type": "mcq",
          "q": "Which channel is for true urgency?",
          "options": [
            "Telephone call.",
            "Email in every case.",
            "Chat at all times.",
            "Scheduled message."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"a telephone call only for true urgency\" — điện thoại chỉ cho việc thật khẩn cấp. Phương án (B) sai vì email cho việc chờ một ngày; phương án (C) cũng không khớp vì chat cho việc trong ngày."
        },
        {
          "type": "mcq",
          "q": "What does the manager commit to do?",
          "options": [
            "Cancel all meetings forever in every case.",
            "Reply instantly at night at all times.",
            "Ignore objections for everyone involved.",
            "Review the policy after two months."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"reviewing the policy after two months\" — quản lý cam kết rà soát sau hai tháng và điều chỉnh. Phương án (A) sai vì họp vẫn diễn ra có chương trình; phương án (B) cũng không khớp vì phản đối được mời gửi trực tiếp."
        },
        {
          "type": "mcq",
          "q": "Why do clear expectations reduce anxiety?",
          "options": [
            "Work becomes easier in every case.",
            "People stop guessing response speed.",
            "Messages disappear at all times.",
            "Managers work less for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"stop guessing how quickly they must respond\" — kỳ vọng rõ ràng xóa việc đoán tốc độ phản hồi. Phương án (A) sai vì công việc không nhất thiết dễ hơn; phương án (C) cũng không khớp vì tin nhắn vẫn tồn tại có kỷ luật."
        }
      ]
    },
    {
      "id": "the-gap-year-debate",
      "title": "The Gap Year Debate",
      "topic": "society",
      "level": "B2",
      "emoji": "🎒",
      "summaryVi": "Bài viết trình bày quan điểm khác nhau về năm nghỉ học: giáo viên, phụ huynh, học sinh hư cấu và cách phân biệt ai nghĩ gì.",
      "summaryEn": "Teachers, parents and students disagree about gap years, and the article shows how cost, purpose and timing shape whether a year out helps or harms.",
      "text": "A gap year, the time some students take between school and university or work, inspires strong opinions. Supporters describe maturity, travel, and a clearer sense of purpose. Critics describe drift, expense, and lost momentum. The disagreement persists partly because each side is often talking about a different kind of year.\n\nTeachers who favour gap years usually emphasise readiness. A student who arrives at university having worked, volunteered, or lived independently may study with more focus than one who followed the conveyor belt without pausing. In their view, education is not a race, and a year spent growing up is not a year wasted.\n\nParents are often more divided. Some welcome the break after intense exams and trust their child to use it well. Others worry about cost, safety, and the risk that a comfortable job or a long trip will make returning to study feel impossible. Their caution is not necessarily lack of ambition; it reflects knowledge of how easily plans dissolve without structure.\n\nStudents themselves report the widest range of experiences. Those with a clear purpose, saving money, learning a language, caring for family, or testing a career, tend to describe the year as valuable. Those who drifted without money or plans often describe boredom and envy of friends who moved on. The same twelve months can be a bridge or a waiting room.\n\nEmployers and universities, for their part, rarely object to a gap year as such. What they look for is evidence that time was used deliberately. A year explained honestly, including mistakes and what they taught, can strengthen an application. A year that cannot be accounted for raises questions that a busy admissions tutor may not pause to ask kindly. Money quietly shapes every version of the debate. A wealthy student can buy structure through organised programmes, whereas a poorer student may spend the year in necessary work that looks less impressive on an application. Judging gap years fairly means recognising that earning, caring, and saving are also forms of purpose, even when they produce no photographs of distant mountains.\n\nThe debate therefore has no single winner. A gap year helps when it has purpose, structure, and a realistic budget; it harms when it is simply postponement dressed as freedom. The important question is not whether to take a year, but what the year is for.",
      "keywords": [
        "gap year",
        "debate",
        "teachers",
        "parents",
        "students",
        "purpose",
        "cost",
        "maturity",
        "views"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Teachers who favour gap years emphasise readiness.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"usually emphasise readiness\" — giáo viên ủng hộ nhấn mạnh sự sẵn sàng học tập → TRUE."
        },
        {
          "type": "tfng",
          "q": "All parents oppose gap years.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Parents are often more divided\" — phụ huynh chia rẽ, một số chào đón kỳ nghỉ → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most students take a gap year before university.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"some students take\" — bài nói một số học sinh nghỉ, không nói đa số nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Universities look for evidence time was used deliberately.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"used deliberately\" — trường tìm bằng chứng thời gian được dùng có chủ đích → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why does disagreement persist?",
          "options": [
            "Each side talks about a different kind of year.",
            "Nobody has taken a gap year in every case.",
            "Teachers and parents agree at all times.",
            "Cost never matters for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"talking about a different kind of year\" — mỗi phía nói về loại năm nghỉ khác nhau. Phương án (B) sai vì học sinh báo cáo trải nghiệm đa dạng; phương án (C) cũng không khớp vì chi phí là lo lắng của phụ huynh."
        },
        {
          "type": "mcq",
          "q": "What do worried parents fear?",
          "options": [
            "Too much maturity in every case.",
            "Clear purpose at all times.",
            "Volunteering for everyone involved.",
            "Cost, safety, and not returning to study."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"cost, safety, and the risk\" — chi phí, an toàn và nguy cơ không quay lại học. Phương án (A) sai vì trưởng thành là lợi ích; phương án (B) cũng không khớp vì mục đích rõ giúp năm nghỉ giá trị."
        },
        {
          "type": "mcq",
          "q": "Which students describe the year as valuable?",
          "options": [
            "Those who drifted without plans.",
            "Those with clear purpose.",
            "Those who envied friends.",
            "Those who avoided work for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"Those with a clear purpose\" — mục đích rõ như tiết kiệm, học ngôn ngữ, thử nghề nghiệp. Phương án (A) sai vì trôi dạt gây chán nản; phương án (C) cũng không khớp vì ghen tị với bạn là trải nghiệm xấu."
        },
        {
          "type": "mcq",
          "q": "When does a gap year harm?",
          "options": [
            "When it has structure in every case.",
            "When budget is realistic at all times.",
            "When it is postponement dressed as freedom.",
            "When mistakes are explained for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"postponement dressed as freedom\" — trì hoãn đội lốt tự do gây hại. Phương án (A) sai vì cấu trúc giúp năm nghỉ tốt; phương án (B) cũng không khớp vì ngân sách thực tế là điều kiện tốt."
        }
      ]
    },
    {
      "id": "using-the-self-checkout",
      "title": "Using the Self-Checkout",
      "topic": "technology",
      "level": "B1",
      "emoji": "🛒",
      "summaryVi": "Bài hướng dẫn dùng máy tự thanh toán ở siêu thị: quét mã, đặt đồ vào túi, xử lý sự cố thường gặp và gọi nhân viên hỗ trợ.",
      "summaryEn": "Self-checkout is simple when shoppers scan each item, place it in the bagging area, and call staff calmly when the machine needs help.",
      "text": "Self-checkout machines allow shoppers to scan and pay for their own groceries without waiting for a cashier. They are especially useful when you have only a few items and the ordinary queues are long. The process is simple, but it helps to know the steps before you begin.\n\nFirst, touch the screen to start and choose whether you have brought your own bag. Then pass each item over the scanner so the machine can read its barcode. You should hear a beep and see the item and price appear on the screen. Place every scanned item in the bagging area, because the machine checks the weight.\n\nFruit and vegetables without barcodes need a little more attention. Put the item on the scales, touch the picture or type the name on the screen, and wait for the price to appear. For items with a security tag, such as some clothes or electronics, you will need a member of staff to remove the tag.\n\nProblems are common and usually not your fault. If the machine says there is an unexpected item in the bagging area, check that you have not placed your handbag there. If it asks for assistance, press the help button and wait calmly. Staff are used to these messages and will not think you have done anything wrong.\n\nWhen everything is scanned, choose card or cash payment and follow the instructions. Take your receipt, even if you do not think you need it, in case you must return something later. With a little practice, self-checkout becomes quick and ordinary.",
      "keywords": [
        "self-checkout",
        "barcode",
        "scanner",
        "bagging area",
        "receipt",
        "card payment",
        "assistance",
        "weight",
        "screen",
        "queue"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The machine checks the weight of items in the bagging area.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"the machine checks the weight\" — máy kiểm tra trọng lượng đồ đặt vào khu đóng túi → TRUE."
        },
        {
          "type": "tfng",
          "q": "Staff will think you have done something wrong if you ask for help.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"will not think you have done anything wrong\" — nhân viên quen với thông báo lỗi và không trách khách → FALSE."
        },
        {
          "type": "tfng",
          "q": "Self-checkout is faster than a cashier for a full trolley.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"only a few items\" — bài nói máy hữu ích khi ít đồ, không so sánh với xe đầy nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "You should take your receipt in case of a return.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"in case you must return something\" — giữ hóa đơn phòng khi cần trả hàng → TRUE."
        },
        {
          "type": "mcq",
          "q": "When is self-checkout especially useful?",
          "options": [
            "With a full trolley in every case.",
            "When paying by cheque at all times.",
            "At closing time only for everyone involved.",
            "With a few items and long queues."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"only a few items and the ordinary queues are long\" — ít đồ và hàng thu ngân dài là lúc máy tự thanh toán hữu ích. Phương án (A) sai vì xe đầy không phải trường hợp nêu ra; phương án (B) cũng không khớp vì séc không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What should happen when you scan an item?",
          "options": [
            "The machine prints a receipt in every case.",
            "A beep and the price on screen.",
            "Staff remove a tag at all times.",
            "The bagging area locks for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"hear a beep and see the item and price\" — tiếng bíp và giá hiện trên màn hình xác nhận quét thành công. Phương án (A) sai vì hóa đơn in ở cuối; phương án (C) cũng không khớp vì thẻ an ninh cần nhân viên gỡ."
        },
        {
          "type": "mcq",
          "q": "How do you handle loose fruit?",
          "options": [
            "Skip it in every case.",
            "Scan your hand at all times.",
            "Weigh it and choose it on screen.",
            "Ask another shopper for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"Put the item on the scales\" — đặt lên cân rồi chạm hình hoặc gõ tên trên màn hình. Phương án (A) sai vì bỏ qua là không thanh toán; phương án (B) cũng không khớp vì quét tay không đọc được mã."
        },
        {
          "type": "mcq",
          "q": "What can cause an unexpected item message?",
          "options": [
            "A handbag in the bagging area.",
            "Paying by card in every case.",
            "Taking a receipt at all times.",
            "Choosing your own bag for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"placed your handbag there\" — túi xách đặt vào khu đóng túi làm sai trọng lượng. Phương án (B) sai vì thẻ là cách thanh toán bình thường; phương án (C) cũng không khớp vì hóa đơn lấy ở cuối."
        }
      ]
    },
    {
      "id": "why-we-need-friends",
      "title": "Why Friends Matter",
      "topic": "society",
      "level": "B1",
      "emoji": "🤝",
      "summaryVi": "Bài viết rõ ràng về tình bạn: chia sẻ niềm vui, hỗ trợ lúc khó khăn, giữ liên lạc và chất lượng hơn số lượng.",
      "summaryEn": "Friends share joy, support us in difficulty and keep us honest, and a few close friendships matter more than a long list of contacts.",
      "text": "Friends are the family we choose. Unlike relatives, whom we receive by birth, friends enter our lives because something connects us: a shared humour, a common interest, or simply kindness at the right moment. That choice makes friendship a special kind of bond, built and rebuilt by both sides.\n\nGood friends multiply joy. News that would feel small if kept alone becomes brighter when shared, whether it is a new job, a child's first steps, or a small victory nobody else would understand. Celebrating with friends also reminds us that our happiness matters to other people, which is a comforting thought on ordinary days.\n\nFriends matter even more in difficulty. When illness, loss, or failure arrives, practical help and quiet company can carry a person through weeks that would otherwise feel impossible. A friend who listens without rushing to fix everything offers something rare: the feeling of not being alone with a problem.\n\nHonesty is another gift of friendship. A true friend can tell us when we are wrong, when we are avoiding a decision, or when we are treating someone badly. Such honesty may sting at first, but it protects us from mistakes that polite strangers would watch in silence.\n\nFriendship needs maintenance, especially as lives become busy and people move away. A short message, a remembered birthday, or a walk together can keep a bond alive. Quality matters more than quantity: a few close friends who know us well are worth more than a long list of contacts we barely know.",
      "keywords": [
        "friendship",
        "share",
        "honest",
        "contact",
        "quality",
        "celebrate",
        "difficult",
        "friends",
        "family",
        "choose"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Friends are chosen, unlike relatives.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"the family we choose\" — bạn bè là gia đình ta tự chọn, khác họ hàng do sinh ra → TRUE."
        },
        {
          "type": "tfng",
          "q": "A long list of contacts is worth more than close friends.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Quality matters more than quantity\" — chất lượng tình bạn quan trọng hơn số lượng liên lạc → FALSE."
        },
        {
          "type": "tfng",
          "q": "Childhood friends always stay close for life.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"people move away\" — bài nói bạn bè chuyển đi xa cần giữ liên lạc, không khẳng định bạn thơ ấu luôn thân nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "A true friend can tell us when we are wrong.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"tell us when we are wrong\" — bạn thật dám nói khi ta sai, dù có thể khó nghe → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why is friendship a special bond?",
          "options": [
            "It never needs maintenance in every case.",
            "Friends are relatives at all times.",
            "It is built by choice on both sides.",
            "It avoids all honesty for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"built and rebuilt by both sides\" — tình bạn được cả hai phía lựa chọn và vun đắp. Phương án (A) sai vì tình bạn cần duy trì; phương án (B) cũng không khớp vì bạn bè không phải họ hàng."
        },
        {
          "type": "mcq",
          "q": "What do friends do in difficulty?",
          "options": [
            "Offer help and quiet company.",
            "Disappear quickly in every case.",
            "Fix everything immediately at all times.",
            "Judge our mistakes for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"practical help and quiet company\" — giúp đỡ thực tế và bầu bạn lặng lẽ qua lúc khó khăn. Phương án (B) sai vì bạn tốt không biến mất; phương án (C) cũng không khớp vì lắng nghe không vội sửa mọi thứ."
        },
        {
          "type": "mcq",
          "q": "How does honesty protect us?",
          "options": [
            "It makes us popular in every case.",
            "It avoids all pain at all times.",
            "It replaces support for everyone involved.",
            "It prevents mistakes strangers would ignore."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"protects us from mistakes\" — sự thẳng thắn ngăn lỗi lầm người lạ lịch sự bỏ qua. Phương án (A) sai vì thẳng thắn có thể gây khó chịu lúc đầu; phương án (B) cũng không khớp vì hỗ trợ vẫn cần thiết."
        },
        {
          "type": "mcq",
          "q": "How can busy people maintain friendship?",
          "options": [
            "Long contact lists in every case.",
            "Short messages and remembered birthdays.",
            "Moving away at all times.",
            "Avoiding walks together for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"A short message, a remembered birthday\" — tin nhắn ngắn, nhớ sinh nhật, đi dạo cùng giữ liên lạc. Phương án (A) sai vì danh sách dài kém giá trị hơn bạn thân; phương án (C) cũng không khớp vì chuyển đi xa làm khó duy trì."
        }
      ]
    },
    {
      "id": "writing-a-thank-you-note",
      "title": "Writing a Good Thank-You Note",
      "topic": "language",
      "level": "B1",
      "emoji": "💌",
      "summaryVi": "Bài hướng dẫn viết thiệp cảm ơn: nội dung cần có, giọng điệu, độ dài và ví dụ tự đặt cho nhiều tình huống.",
      "summaryEn": "A good thank-you note is short, specific and warm, naming the gift or help, its effect, and a hopeful closing without exaggeration.",
      "text": "A thank-you note is a small piece of writing with a large effect. In a world of quick messages, a short note that someone took time to write feels personal and sincere. It does not need to be long or literary. It needs to be specific, warm, and sent reasonably soon after the kindness.\n\nBegin by naming exactly what you are thanking the person for. Thank you for the book about gardens is stronger than a general thank you for the gift, because it shows you noticed and remembered. If someone helped you, describe the help: thank you for staying late to help me finish the report.\n\nNext, say what the gift or help meant to you. Perhaps the book gave you ideas for spring, or the help saved you from a stressful evening. This sentence is the heart of the note, because it tells the giver that their effort landed somewhere real. Keep the tone natural, as if speaking to the person kindly.\n\nClose with a warm wish or a hope to meet again. I hope we can have coffee soon is enough; grand promises are unnecessary and can sound false. Sign your name clearly, especially if the note may be read by someone who knows several people with your first name.\n\nHandwriting adds charm, but a typed note or thoughtful email is far better than silence. Three to five sentences are usually perfect. The best thank-you notes are not impressive performances. They are brief, honest proof that kindness was noticed and remembered.",
      "keywords": [
        "thank-you note",
        "specific",
        "tone",
        "handwritten",
        "gift",
        "sincere",
        "brief",
        "writing",
        "effect",
        "messages"
      , "charm"],
      "questions": [
        {
          "type": "tfng",
          "q": "A thank-you note should be specific about the gift or help.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"naming exactly what you are thanking\" — nêu cụ thể món quà hoặc sự giúp đỡ làm lời cảm ơn mạnh hơn → TRUE."
        },
        {
          "type": "tfng",
          "q": "Grand promises make a thank-you note better.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"grand promises are unnecessary\" — lời hứa lớn không cần thiết và có thể nghe giả tạo → FALSE."
        },
        {
          "type": "tfng",
          "q": "Handwritten notes are always better than emails.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"far better than silence\" — bài nói email chu đáo hơn im lặng, không xếp hạng tuyệt đối nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Three to five sentences are usually enough.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"Three to five sentences are usually perfect\" — ba đến năm câu thường là độ dài hoàn hảo → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why is specific thanks stronger?",
          "options": [
            "It is longer in every case.",
            "It sounds formal at all times.",
            "It shows you noticed and remembered.",
            "It avoids names for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"shows you noticed and remembered\" — cụ thể chứng tỏ bạn chú ý và ghi nhớ lòng tốt. Phương án (A) sai vì độ dài không phải ưu điểm; phương án (B) cũng không khớp vì giọng tự nhiên được khuyên."
        },
        {
          "type": "mcq",
          "q": "What is the heart of the note?",
          "options": [
            "What the gift or help meant to you.",
            "The signature in every case.",
            "The date at all times.",
            "A grand promise for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"the heart of the note\" — câu nói ý nghĩa món quà là trái tim của thiệp. Phương án (B) sai vì chữ ký chỉ cần rõ ràng; phương án (C) cũng không khớp vì lời hứa lớn bị khuyên tránh."
        },
        {
          "type": "mcq",
          "q": "How should a note close?",
          "options": [
            "With a complaint in every case.",
            "With a long story at all times.",
            "Without a name for everyone involved.",
            "With a warm wish or hope to meet."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"a warm wish or a hope to meet again\" — kết bằng lời chúc ấm áp hoặc hy vọng gặp lại. Phương án (A) sai vì phàn nàn trái mục đích cảm ơn; phương án (B) cũng không khớp vì tên cần ký rõ."
        },
        {
          "type": "mcq",
          "q": "What is better than silence?",
          "options": [
            "Waiting a year in every case.",
            "A typed note or thoughtful email.",
            "A general message at all times.",
            "Nothing at all for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"far better than silence\" — thiệp đánh máy hoặc email chu đáo hơn im lặng nhiều. Phương án (A) sai vì chờ một năm trái lời khuyên gửi sớm; phương án (C) cũng không khớp vì lời cảm ơn chung chung yếu hơn."
        }
      ]
    },
  );
})(typeof self !== 'undefined' ? self : this);
