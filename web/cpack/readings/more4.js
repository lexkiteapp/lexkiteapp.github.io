/* Bài đọc bổ sung đợt 2 (Muse viết, đã qua kiem-tra + đọc mẫu Claude): 10 B1 + 10 B2, mỗi bài 8 câu. Nạp SAU more3.js – nối thêm vào READINGS. */
(function (g) {
  const list = g.READINGS || (g.READINGS = []);
  list.push(
    {
      "id": "a-day-without-a-car",
      "title": "A Day Without a Car",
      "topic": "environment",
      "level": "B1",
      "emoji": "🚌",
      "summaryVi": "Bài lập luận rõ ràng về một ngày thị trấn không ô tô: lợi ích, khó khăn thực tế và kết luận vừa phải của người viết.",
      "summaryEn": "Leaving cars at home for one day makes streets quieter and safer, but buses and deliveries need planning, so the writer favours regular car-free days.",
      "text": "Imagine a town centre with no private cars for one day. Buses still run, deliveries arrive early in the morning, and people walk or cycle through streets that are usually full of traffic. It sounds like a holiday, but it could also teach us something useful.\n\nThe benefits are easy to see. The air feels cleaner, the streets are quieter, and children can cross roads with less fear. Shops often discover that people on foot stop more often than drivers, who pass quickly and rarely park near small stores. Cafes can put tables on pavements that are normally crowded with cars.\n\nThere are real problems, of course. Older residents and people with heavy shopping need good buses, not just good wishes. Workers who live far away may have no safe cycle route. A car-free day that ignores these needs will only make people angry and change nothing.\n\nSchools could use the day to teach road safety in streets that suddenly feel calm. Children who normally watch traffic from the pavement could cycle with their teachers and see their own town from a new angle. Such experiences stay in the memory long after the barriers are removed.\n\nThat is why planning matters more than slogans. Extra buses, clear delivery times, and safe crossings can make the day fair. One quiet day will not solve pollution, but it can show residents a different kind of centre, and that picture is hard to forget.",
      "keywords": [
        "traffic",
        "pollution",
        "deliveries",
        "pavements",
        "buses",
        "residents",
        "safer",
        "planning",
        "centre",
        "benefits"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Buses would still run on the car-free day.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"Buses still run\" — xe buýt vẫn chạy, chỉ xe cá nhân ở nhà → TRUE."
        },
        {
          "type": "tfng",
          "q": "Drivers stop at small shops more often than people on foot.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"people on foot stop more often than drivers\" — người đi bộ ghé cửa hàng nhỏ thường hơn tài xế → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most residents support a car-free day every week.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"show residents a different kind of centre\" — bài không nói tỉ lệ ủng hộ của cư dân nên không đủ căn cứ kết luận → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Planning matters more than slogans.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"planning matters more than slogans\" — kế hoạch thực tế quan trọng hơn khẩu hiệu → TRUE."
        },
        {
          "type": "mcq",
          "q": "What benefit do shops notice?",
          "options": [
            "Drivers park longer in every case.",
            "People on foot stop more often.",
            "Rent becomes cheaper at all times.",
            "Deliveries stop completely for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"people on foot stop more often than drivers\" — người đi bộ ghé mua thường hơn người lái xe qua nhanh. Phương án (A) sai vì tài xế ít đỗ gần cửa hàng nhỏ; phương án (C) cũng không khớp vì tiền thuê không được nhắc."
        },
        {
          "type": "mcq",
          "q": "Who needs good buses on such a day?",
          "options": [
            "Only tourists in every case.",
            "Cafe owners at all times.",
            "Older residents and people with heavy shopping.",
            "Children only for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"Older residents and people with heavy shopping\" — người cao tuổi và người mang đồ nặng cần xe buýt tốt. Phương án (A) sai vì khách du lịch không phải nhóm được nêu; phương án (B) cũng không khớp vì chủ quán cà phê hưởng lợi từ vỉa hè."
        },
        {
          "type": "mcq",
          "q": "What happens if the day ignores people's needs?",
          "options": [
            "It makes people angry and changes nothing.",
            "Everyone becomes healthier in every case.",
            "Buses run faster at all times.",
            "Shops close early for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"will only make people angry\" — ngày không xe mà bỏ qua nhu cầu thực tế chỉ gây giận dữ. Phương án (B) sai vì sức khỏe không tự cải thiện nhờ một ngày; phương án (C) cũng không khớp vì xe buýt nhanh hơn không được hứa."
        },
        {
          "type": "mcq",
          "q": "What is the writer's conclusion?",
          "options": [
            "One day solves pollution completely in every case.",
            "Cars should be banned forever at all times.",
            "Slogans are enough for everyone involved.",
            "A planned quiet day can show a different centre."
          ],
          "answer": 3,
          "explain": "Liên quan: \"show residents a different kind of centre\" — một ngày yên tĩnh có kế hoạch cho thấy hình ảnh trung tâm khác. Phương án (A) sai vì một ngày không giải quyết hết ô nhiễm; phương án (B) cũng không khớp vì khẩu hiệu bị coi là không đủ."
        }
      ]
    },
    {
      "id": "a-letter-from-a-new-city",
      "title": "A Letter From a New City",
      "topic": "society",
      "level": "B1",
      "emoji": "✉️",
      "summaryVi": "Một bức thư cá nhân kể về những tuần đầu ở thành phố mới: nỗi nhớ nhà, những niềm vui nhỏ và kế hoạch mời bạn đến thăm.",
      "summaryEn": "Moving to a new city feels lonely at first, but small routines, kind neighbours and a favourite cafe slowly make the place feel like home.",
      "text": "Dear Linh,\n\nI have been in my new city for three weeks now, and I finally feel ready to write a proper letter. The first days were harder than I expected. My room was quiet, the streets were unfamiliar, and in the evening I felt homesick for our old neighbourhood and your cooking.\n\nSlowly, small things are helping. A kind neighbour showed me the morning market, where the sellers now remember my face. I have found a little cafe near the station, and the owner already knows how I like my tea. At work, my colleagues invite me to lunch, although I still get lost on the way back to my desk.\n\nLast weekend I explored the river path on a borrowed bicycle. The air was cool, children were flying kites, and for the first time the city felt friendly instead of strange. I still miss home, of course, but the feeling is softer now. It comes and goes like the weather. I am also learning the small language of the place. The bus driver says good morning, the woman at the bread stall saves me the last warm roll, and my neighbour has taught me which park bench catches the evening sun. These details sound tiny, but together they are turning an address into a home.\n\nPlease come and visit when you have a free weekend. My room is small, but there is space for a mattress, and I want to show you the market and the river. Write soon and tell me all your news.\n\nWith love,\nMai",
      "keywords": [
        "homesick",
        "neighbour",
        "unfamiliar",
        "market",
        "colleagues",
        "weekend",
        "invitation",
        "explore"
      , "bench"],
      "questions": [
        {
          "type": "tfng",
          "q": "Mai felt homesick during her first evenings.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"I felt homesick for our old neighbourhood\" — những buổi tối đầu cô ấy nhớ khu phố cũ và món ăn của bạn → TRUE."
        },
        {
          "type": "tfng",
          "q": "Mai's colleagues never invite her to lunch.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"my colleagues invite me to lunch\" — đồng nghiệp có mời cô ấy ăn trưa, trái với phát biểu → FALSE."
        },
        {
          "type": "tfng",
          "q": "Mai plans to buy a bicycle next month.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"explored the river path on a borrowed bicycle\" — bài chỉ nói cô ấy mượn xe đạp, không nhắc kế hoạch mua xe nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Mai wants Linh to visit her.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"Please come and visit\" — lời mời bạn đến thăm được nói rõ ở đoạn cuối → TRUE."
        },
        {
          "type": "mcq",
          "q": "What made the first days difficult for Mai?",
          "options": [
            "The streets were unfamiliar and she missed home.",
            "Her job was too demanding in every case.",
            "Her neighbour was unfriendly at all times.",
            "The weather was very cold for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"the streets were unfamiliar\" — đường phố lạ và nỗi nhớ nhà khiến những ngày đầu khó khăn. Phương án (B) sai vì bài không nói công việc quá nặng; phương án (C) cũng không khớp vì người hàng xóm được tả là tốt bụng."
        },
        {
          "type": "mcq",
          "q": "What happens at the morning market now?",
          "options": [
            "Mai sells vegetables there in every case.",
            "Linh buys tea there at all times.",
            "The market is closed for everyone involved.",
            "The sellers remember Mai's face."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"the sellers now remember my face\" — người bán đã nhớ mặt Mai, dấu hiệu cô dần quen nơi mới. Phương án (A) sai vì Mai không bán rau ở chợ; phương án (B) cũng không khớp vì Linh chưa hề đến chợ này."
        },
        {
          "type": "mcq",
          "q": "How did the city feel during the bicycle ride?",
          "options": [
            "Noisy and dangerous in every case.",
            "Friendly instead of strange.",
            "Empty and silent at all times.",
            "Exactly like her home town for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"the city felt friendly instead of strange\" — chuyến đi xe đạp bên sông là lúc thành phố lần đầu thấy thân thiện. Phương án (A) sai vì bài không tả thành phố ồn ào nguy hiểm; phương án (C) cũng không khớp vì không khí có trẻ thả diều, không hề vắng lặng."
        },
        {
          "type": "mcq",
          "q": "What does Mai offer Linh for the visit?",
          "options": [
            "A hotel room near the station in every case.",
            "A new bicycle at all times.",
            "Space for a mattress in her room.",
            "A job at her office for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"there is space for a mattress\" — phòng nhỏ nhưng vẫn đủ chỗ trải nệm cho bạn. Phương án (A) sai vì không có phòng khách sạn nào được nhắc; phương án (B) cũng không khớp vì chiếc xe đạp chỉ là xe mượn."
        }
      ]
    },
    {
      "id": "breakfast-around-the-world",
      "title": "Breakfast Around the World",
      "topic": "food",
      "level": "B1",
      "emoji": "🥞",
      "summaryVi": "Bài viết giới thiệu bữa sáng điển hình ở nhiều vùng khác nhau, từ cháo, bánh mì đến trứng và trái cây, với từ vựng về món ăn.",
      "summaryEn": "Breakfast looks different around the world, from warm porridge and bread with cheese to rice soup, eggs and fruit, yet every version starts the day.",
      "text": "Breakfast is the first meal of the day, but it does not look the same everywhere. In some places people want something warm and filling, while in others a light meal of bread, fruit, and coffee is enough to start the morning.\n\nIn cooler regions, porridge made from oats is a common choice, often with milk, honey, or berries. Other families prefer bread with cheese, eggs, or jam, together with a hot drink. The meal is simple, but it gives energy for work and school.\n\nIn many parts of Asia, breakfast is savoury rather than sweet. A bowl of rice soup, noodles in hot broth, or steamed buns can be the first meal, sometimes with pickled vegetables or a boiled egg. Visitors are often surprised, yet the food is warm, gentle, and satisfying.\n\nBreakfast habits also change when people travel or move to a new country. A student abroad may miss rice soup and learn to love toast, while a visitor discovers that yoghurt and fruit can be a complete meal. The first meal of the day carries home with it, wherever home happens to be.\n\nWhere fruit grows easily, breakfast may be fresh and colourful: bananas, mangoes, yoghurt, and nuts. Whatever the menu, breakfast does the same job everywhere. It wakes the body, brings people to the table, and marks the real start of the day.",
      "keywords": [
        "breakfast",
        "porridge",
        "bread",
        "cheese",
        "yoghurt",
        "noodles",
        "fruit",
        "eggs",
        "soup",
        "savoury"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Breakfast looks the same in every country.",
          "answer": "FALSE",
          "explain": "Căn cứ: \"it does not look the same everywhere\" — bữa sáng khác nhau tùy nơi, không giống hệt nhau → FALSE."
        },
        {
          "type": "tfng",
          "q": "Porridge is often eaten with milk or honey.",
          "answer": "TRUE",
          "explain": "Trích dẫn: \"often with milk, honey, or berries\" — cháo yến mạch thường ăn kèm sữa, mật ong hoặc quả mọng → TRUE."
        },
        {
          "type": "tfng",
          "q": "Rice soup is the healthiest breakfast in the world.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"A bowl of rice soup\" — bài chỉ giới thiệu cháo gạo như một lựa chọn, không xếp hạng sức khỏe nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Breakfast brings people to the table.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"brings people to the table\" — bữa sáng đưa mọi người quây quần bên bàn ăn → TRUE."
        },
        {
          "type": "mcq",
          "q": "What do people in cooler regions often eat?",
          "options": [
            "Rice soup and pickles in every case.",
            "Only fresh fruit at all times.",
            "Noodles in broth for everyone involved.",
            "Porridge made from oats."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"porridge made from oats is a common choice\" — vùng lạnh thường ăn cháo yến mạch ấm bụng. Phương án (A) sai vì cháo gạo thuộc phần châu Á; phương án (B) cũng không khớp vì trái cây tươi thuộc vùng nóng."
        },
        {
          "type": "mcq",
          "q": "How is breakfast described in many parts of Asia?",
          "options": [
            "Sweet and cold in every case.",
            "Savoury rather than sweet.",
            "Always eaten alone at all times.",
            "Mostly bread and jam for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"breakfast is savoury rather than sweet\" — bữa sáng mặn như súp, mì, bánh bao hấp là nét đặc trưng. Phương án (A) sai vì ngọt và lạnh trái với mô tả; phương án (C) cũng không khớp vì bánh mì mứt thuộc đoạn trước."
        },
        {
          "type": "mcq",
          "q": "What might breakfast include where fruit grows easily?",
          "options": [
            "Only eggs and cheese in every case.",
            "Hot broth and buns at all times.",
            "Bananas, mangoes, yoghurt, and nuts.",
            "Porridge with berries for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"bananas, mangoes, yoghurt, and nuts\" — trái cây tươi, sữa chua và hạt làm bữa sáng nhiều màu sắc. Phương án (A) sai vì trứng phô mai thuộc bữa sáng bánh mì; phương án (B) cũng không khớp vì nước dùng nóng thuộc phần mì."
        },
        {
          "type": "mcq",
          "q": "What job does breakfast do everywhere?",
          "options": [
            "It wakes the body and starts the day.",
            "It replaces lunch in every case.",
            "It is only for children at all times.",
            "It must be cooked slowly for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"It wakes the body\" — dù thực đơn khác nhau, bữa sáng đánh thức cơ thể và mở đầu ngày mới. Phương án (B) sai vì bữa sáng không thay bữa trưa; phương án (C) cũng không khớp vì người lớn cũng ăn sáng trong bài."
        }
      ]
    },
    {
      "id": "craft-skills-comeback",
      "title": "The Comeback of Craft Skills",
      "topic": "culture",
      "level": "B2",
      "emoji": "🧶",
      "summaryVi": "Bài tạp chí về sự trở lại của nghề thủ công như đan, gốm, mộc, lý do người ta tìm đến và nguy cơ lãng mạn hóa quá khứ.",
      "summaryEn": "Woodwork, knitting and pottery attract people tired of screens, but the writer cautions against romanticising a past when craft was often hard, poorly paid work.",
      "text": "On a wet Saturday morning, a small workshop near the market fills with adults learning to throw clay, plane wood, or knit a scarf that may never be finished. Similar scenes are repeated in community centres and evening classes, where craft skills once associated with grandparents now attract office workers, students, and new parents.\n\nPart of the appeal is contrast. Much modern work is abstract: messages answered, documents edited, numbers moved from one screen to another. Craft, by contrast, leaves evidence. A bowl can be held, a joint can be tested, and a mistake is visible in the material rather than hidden in a system. Progress is slow, but it is unmistakably yours.\n\nThere is also a social pleasure that solitary hobbies rarely provide. Beginners compare their failures, share tools, and learn patience from experienced makers who never lecture. A good teacher does not merely demonstrate technique; she shows how to recover when the clay collapses or the wood splits, which is perhaps the most useful lesson of all.\n\nYet the comeback is easily romanticised. In the past, craft was often not a relaxing choice but hard, repetitive, and poorly paid labour, performed in cold rooms by people with little power to refuse it. Expensive handmade goods can also become a status symbol, available mainly to those who already have money and leisure.\n\nLocal economies feel the effect in small ways. Independent shops selling wool, timber, tools, and classes can survive where a generic chain might not, because they offer advice as well as products. A workshop that repairs furniture or teaches beginners becomes a meeting place, and such places give a neighbourhood a character that cannot be ordered online and delivered in a box. Such places also keep skills visible to children, who might otherwise grow up believing that everything arrives finished and nobody knows how it was made.\n\nThe healthiest attitude, I would argue, is neither nostalgia nor dismissal. Making things by hand will not repair the economy, but it can repair a person's sense of agency for an afternoon. That modest claim is quite enough to justify the clay under the fingernails.",
      "keywords": [
        "craft",
        "workshop",
        "romanticising",
        "handmade",
        "patience",
        "materials",
        "saturday",
        "morning",
        "market",
        "adults"
      , "nostalgia"],
      "questions": [
        {
          "type": "tfng",
          "q": "Craft leaves visible evidence of progress.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"A bowl can be held\" — sản phẩm cầm được trên tay, tiến bộ nhìn thấy rõ → TRUE."
        },
        {
          "type": "tfng",
          "q": "In the past, craft was always a relaxing choice.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"hard, repetitive, and poorly paid labour\" — xưa nghề thủ công thường nặng nhọc, lặp lại và lương thấp → FALSE."
        },
        {
          "type": "tfng",
          "q": "Pottery is the most popular craft class in the country.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"throw clay, plane wood, or knit\" — bài liệt kê nhiều nghề, không xếp hạng phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Expensive handmade goods can become a status symbol.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"become a status symbol\" — đồ thủ công đắt tiền có thể thành biểu tượng địa vị → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why does craft appeal to office workers?",
          "options": [
            "It is abstract like their jobs.",
            "It needs no patience at all times.",
            "It leaves tangible evidence.",
            "It is always profitable for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"leaves evidence\" — khác công việc trừu tượng, thủ công để lại sản phẩm cụ thể. Phương án (A) sai vì công việc văn phòng mới trừu tượng; phương án (B) cũng không khớp vì thủ công đòi kiên nhẫn."
        },
        {
          "type": "mcq",
          "q": "What does a good teacher show besides technique?",
          "options": [
            "How to recover from mistakes.",
            "How to sell quickly in every case.",
            "How to avoid materials at all times.",
            "How to work alone for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"how to recover when the clay collapses\" — giáo viên giỏi dạy cách xử lý khi đất sét sụp hay gỗ nứt. Phương án (B) sai vì bán nhanh không được nhắc; phương án (C) cũng không khớp vì học thủ công mang tính xã hội."
        },
        {
          "type": "mcq",
          "q": "What danger does the writer warn against?",
          "options": [
            "Learning too quickly in every case.",
            "Borrowing tools at all times.",
            "Making bowls for everyone involved.",
            "Romanticising the past."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"easily romanticised\" — nguy cơ lãng mạn hóa quá khứ lao động vất vả. Phương án (A) sai vì học nhanh không phải vấn đề; phương án (B) cũng không khớp vì mượn dụng cụ là niềm vui xã hội."
        },
        {
          "type": "mcq",
          "q": "What modest claim does the writer make at the end?",
          "options": [
            "Craft will repair the economy in every case.",
            "Making things can restore a sense of agency.",
            "Everyone should quit office work at all times.",
            "Handmade goods should be expensive for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"repair a person's sense of agency\" — làm đồ bằng tay khôi phục cảm giác chủ động trong một buổi chiều. Phương án (A) sai vì tác giả phủ nhận sửa chữa kinh tế; phương án (C) cũng không khớp vì bỏ việc văn phòng không được khuyên."
        }
      ]
    },
    {
      "id": "dark-sky-reserves",
      "title": "Protecting the Night Sky",
      "topic": "science",
      "level": "B2",
      "emoji": "🔭",
      "summaryVi": "Bài viết về ô nhiễm ánh sáng, tác động lên động vật hoang dã và việc ngắm sao, cùng các quy định địa phương để bảo vệ bầu trời đêm.",
      "summaryEn": "Artificial light hides the stars and disturbs wildlife, so dark-sky reserves use shielding, timing and local rules to protect the night without banning light.",
      "text": "For most of human history, the night sky was a familiar ceiling of stars. In many towns today, a child may grow up seeing only the brightest few, because artificial light spills upward and washes the darkness away. Astronomers call this light pollution, and its effects reach far beyond disappointed stargazers.\n\nWildlife is significantly affected. Nocturnal animals use darkness to hunt, hide, and move, whereas bright streets can confuse insects, birds, and bats. Some species avoid lit areas altogether, which fragments their habitat into islands. Others are drawn towards lamps, where they waste energy or become easy prey. The framework for understanding these effects is still developing, but the direction of harm is clear enough to act on.\n\nDark-sky reserves try to analyse the problem street by street rather than simply banning light. Shielding a lamp so that it points downward keeps pavements visible while reducing glare in the sky. Warmer colours, lower brightness, and timers that dim lights when streets are empty can all help, especially in villages near hills, coasts, or protected land.\n\nSuch rules require cooperation. A single floodlit car park can undo the careful work of a whole neighbourhood, so reserves usually involve councils, businesses, and residents agreeing on a shared standard. Visitors benefit too: on a clear night, the Milky Way becomes visible again, and an ordinary field turns into a place of wonder.\n\nThere is a cultural loss as well as a scientific one. Stories, calendars, and navigation once depended on a sky that everyone could see. When that sky disappears behind glare, a shared reference point disappears with it. Children who have never seen the Milky Way may still learn its name in a classroom, but the experience of standing under it teaches a sense of scale that no picture can quite replace.\n\nProtecting darkness is not an argument against safety or progress. It is a reminder that light, like any tool, works best when it is directed where it is needed. A town can be well lit at ground level and still allow its people to look up.",
      "keywords": [
        "pollution",
        "wildlife",
        "shielding",
        "analyse",
        "significant",
        "framework",
        "artificial",
        "reserve",
        "glare",
        "nocturnal"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Artificial light can hide most stars from children in towns.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"seeing only the brightest few\" — ánh sáng nhân tạo làm mờ bầu trời, chỉ còn vài ngôi sao sáng nhất → TRUE."
        },
        {
          "type": "tfng",
          "q": "Dark-sky reserves simply ban all light.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"rather than simply banning light\" — khu bảo vệ trời đêm phân tích từng phố thay vì cấm hết ánh sáng → FALSE."
        },
        {
          "type": "tfng",
          "q": "Bats are the animal most harmed by light pollution.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"insects, birds, and bats\" — bài liệt kê nhiều loài bị ảnh hưởng, không xếp hạng loài nào hại nhất nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Shielding a lamp points its light downward.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"points downward\" — che chắn đèn hướng ánh sáng xuống vỉa hè, giảm chói lên trời → TRUE."
        },
        {
          "type": "mcq",
          "q": "How does light pollution affect some species?",
          "options": [
            "It helps them hunt in every case.",
            "It fragments their habitat or draws them to lamps.",
            "It makes them sleep longer at all times.",
            "It has no effect on animals for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"fragments their habitat into islands\" — một số loài tránh vùng sáng, số khác bị hút về đèn. Phương án (A) sai vì ánh sáng gây hại chứ không giúp săn mồi; phương án (C) cũng không khớp vì bài nói tác động đáng kể."
        },
        {
          "type": "mcq",
          "q": "What measures can reserves use?",
          "options": [
            "Brighter floodlights everywhere in every case.",
            "Banning pavements at all times.",
            "Shielding, warmer colours, and timers.",
            "Removing all street lamps for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"Shielding a lamp\" — che chắn, màu ấm và hẹn giờ giảm sáng là các biện pháp nêu ra. Phương án (A) sai vì đèn pha sáng hơn làm vấn đề tệ hơn; phương án (B) cũng không khớp vì cấm vỉa hè không được nhắc."
        },
        {
          "type": "mcq",
          "q": "Why is cooperation necessary?",
          "options": [
            "One floodlit car park can undo careful work.",
            "Residents dislike stars in every case.",
            "Councils cannot make rules at all times.",
            "Visitors demand darkness for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"can undo the careful work\" — một bãi xe chiếu sáng mạnh phá hỏng nỗ lực cả khu phố. Phương án (B) sai vì cư dân hợp tác để bảo vệ trời đêm; phương án (C) cũng không khớp vì hội đồng tham gia thỏa thuận."
        },
        {
          "type": "mcq",
          "q": "What is the writer's final point?",
          "options": [
            "Safety requires maximum light in every case.",
            "Towns should be completely dark at all times.",
            "Stargazing is more important than safety for everyone involved.",
            "Light works best when directed where needed."
          ],
          "answer": 3,
          "explain": "Liên quan: \"directed where it is needed\" — ánh sáng tốt nhất khi hướng đúng nơi cần, vẫn an toàn mặt đất. Phương án (A) sai vì tác giả không chống an toàn; phương án (B) cũng không khớp vì thị trấn không cần tối hoàn toàn."
        }
      ]
    },
    {
      "id": "growing-herbs-on-a-windowsill",
      "title": "Growing Herbs on a Windowsill",
      "topic": "lifestyle",
      "level": "B1",
      "emoji": "🌿",
      "summaryVi": "Bài hướng dẫn cách trồng húng quế hoặc bạc hà trong chậu nhỏ trên bậu cửa sổ, từ chọn chậu, tưới nước đến cắt lá đúng cách.",
      "summaryEn": "A small pot, bright light and gentle watering are enough to grow basil or mint at home, as long as you wait patiently and cut the leaves carefully.",
      "text": "You do not need a garden to grow fresh herbs. A wide pot on a bright windowsill is enough for basil or mint, and both plants are happy indoors. Choose a pot with a hole in the bottom, because extra water must be able to escape. Put a small plate under the pot to protect the wood.\n\nFill the pot with light soil and press it down gently with your fingers. If you use seeds, cover them with only a thin layer of soil. Young plants from a shop are easier for beginners, since they already have strong roots. Place the pot where it gets sunlight for several hours a day, and turn it every few days so the stems grow straight.\n\nWater little and often rather than flooding the soil once a week. The top of the soil should feel slightly damp, never wet and heavy. Basil likes warm air and hates cold nights near an open window. Mint is tougher, but it spreads quickly, so keep it in its own pot instead of sharing with other herbs.\n\nA few small problems are normal in the first weeks. Yellow leaves often mean too much water, while thin, pale stems usually need more light. If tiny flies appear around the soil, let the surface dry out before watering again.\n\nWhen the plant is tall enough, pinch off the top leaves with your fingers. This encourages new side shoots and gives you more leaves to cook with. Never take more than a third of the plant at one time. With patience, a small windowsill pot can supply fresh herbs for many meals.",
      "keywords": [
        "windowsill",
        "herbs",
        "basil",
        "mint",
        "soil",
        "sunlight",
        "pinch",
        "garden",
        "bright",
        "enough"
      , "damp", "stems"],
      "questions": [
        {
          "type": "tfng",
          "q": "Extra water needs a way to leave the pot.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"extra water must be able to escape\" — nước thừa phải thoát ra được nên phát biểu khớp với bài → TRUE."
        },
        {
          "type": "tfng",
          "q": "Beginners should always start herbs from seeds.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Young plants from a shop are easier for beginners\" — cây non mua sẵn dễ hơn cho người mới, trái với ý bắt buộc gieo hạt → FALSE."
        },
        {
          "type": "tfng",
          "q": "Basil leaves taste best in the morning.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"pinch off the top leaves\" — bài chỉ nói cách ngắt lá trên ngọn, không nhắc thời điểm lá ngon nhất nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Mint should be kept in a separate pot.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"keep it in its own pot\" — bạc hà lan nhanh nên bài khuyên để riêng một chậu → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why does the pot need a hole in the bottom?",
          "options": [
            "To make the pot lighter in every case.",
            "To help the roots grow outside.",
            "To let extra water escape.",
            "To keep the plate dry for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"extra water must be able to escape\" — lỗ ở đáy giúp nước thừa thoát ra, tránh úng đất. Phương án (A) sai vì bài không nói lỗ giúp chậu nhẹ hơn; phương án (B) cũng không khớp vì rễ mọc ra ngoài không phải mục đích được nêu."
        },
        {
          "type": "mcq",
          "q": "What should a beginner do to help stems grow straight?",
          "options": [
            "Turn the pot every few days.",
            "Water the plant twice a day.",
            "Move the pot into a dark corner.",
            "Cut all the top leaves off for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"turn it every few days so the stems grow straight\" — xoay chậu giúp thân cây không nghiêng về một phía. Phương án (B) sai vì tưới hai lần mỗi ngày không được khuyên; phương án (C) cũng không khớp vì góc tối trái với yêu cầu nhiều ánh sáng."
        },
        {
          "type": "mcq",
          "q": "How does basil feel about cold nights?",
          "options": [
            "It grows faster in cold air.",
            "It needs cold air to rest.",
            "It only flowers at night.",
            "It does not like them."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"Basil likes warm air and hates cold nights\" — húng quế ưa ấm và ghét đêm lạnh gần cửa sổ mở. Phương án (A) sai vì không khí lạnh không làm cây lớn nhanh theo bài; phương án (B) cũng không khớp vì bài không nói cây cần lạnh để nghỉ."
        },
        {
          "type": "mcq",
          "q": "How much of the plant can you take at one time?",
          "options": [
            "All of it, if you cook often.",
            "No more than a third.",
            "Half of it every day.",
            "Only the roots for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"Never take more than a third of the plant\" — giới hạn một phần ba giúp cây còn sức mọc tiếp. Phương án (A) sai vì lấy hết cây trái hẳn với lời khuyên; phương án (C) cũng không khớp vì lấy một nửa mỗi ngày vượt quá giới hạn nêu trong bài."
        }
      ]
    },
    {
      "id": "hidden-costs-of-convenience",
      "title": "The Hidden Costs of Convenience",
      "topic": "lifestyle",
      "level": "B2",
      "emoji": "🛵",
      "summaryVi": "Bài viết về cái giá ẩn của sự tiện lợi: giao hàng, đồ ăn sẵn, mua một chạm và những đánh đổi về tiền, thời gian, kỹ năng.",
      "summaryEn": "Delivery, ready meals and one-click buying save effort, but the writer shows how fees, waste and lost skills quietly add up behind the convenience.",
      "text": "Convenience is sold as saved time. A meal arrives at the door, a forgotten item is ordered with one click, and a ready-made dinner waits in the fridge after a long day. None of these services is foolish in itself; for busy, ill, or exhausted people, they can be a genuine kindness. The question is what else is being bought at the same time.\n\nMoney is the most visible cost. Delivery fees, service charges, and higher prices can turn a modest meal into an expensive habit, especially when ordering becomes automatic rather than occasional. Subscriptions add a quieter pressure: once a service is paid for, people feel they ought to use it, even when cooking or walking to a local shop would be cheaper and more pleasant.\n\nWaste is harder to ignore once it is noticed. Packaging, plastic cutlery, and half-eaten portions accumulate in a way that a home-cooked meal rarely does. There is also a cost in skills. The person who never cooks loses confidence in the kitchen, just as the person who always orders a ride may stop knowing the streets of their own neighbourhood.\n\nPerhaps the subtlest cost is attention. One-click buying removes the pause in which a person might ask whether an item is needed at all. Impulse purchases arrive, disappoint, and are returned or forgotten, while the effort saved turns out to have been spent managing parcels, refunds, and clutter.\n\nBusinesses understand these habits better than customers do. Free delivery thresholds encourage people to add items they did not intend to buy, while saved payment details remove every moment of hesitation. None of this is a conspiracy; it is simply design working as intended. Recognising the design is the first step towards deciding, rather than drifting, into each purchase and each order.\n\nThe answer is not to reject convenience, but to use it deliberately. Pay for help when time or health truly demands it, and keep the ordinary skills of cooking, walking, and waiting in practice. Convenience is most valuable when it remains a choice, not a reflex.",
      "keywords": [
        "convenience",
        "delivery",
        "fees",
        "waste",
        "skills",
        "impulse",
        "packaging",
        "subscription",
        "effort"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Delivery services can be a genuine kindness for exhausted people.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"a genuine kindness\" — với người kiệt sức, dịch vụ giao hàng là sự giúp đỡ thật sự → TRUE."
        },
        {
          "type": "tfng",
          "q": "Subscriptions always save people money.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"people feel they ought to use it\" — đăng ký trả phí tạo áp lực phải dùng dù nấu ăn rẻ hơn → FALSE."
        },
        {
          "type": "tfng",
          "q": "Ready meals are the largest source of packaging waste.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Packaging, plastic cutlery\" — bài liệt kê bao bì như một chi phí, không xếp hạng nguồn lớn nhất nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "One-click buying removes a pause for reflection.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"removes the pause\" — mua một chạm xóa khoảng dừng để cân nhắc nhu cầu → TRUE."
        },
        {
          "type": "mcq",
          "q": "What money costs does the writer mention?",
          "options": [
            "Only the price of food in every case.",
            "Rent and heating at all times.",
            "Travel tickets for everyone involved.",
            "Delivery fees, service charges, and higher prices."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"Delivery fees, service charges, and higher prices\" — phí giao hàng, phí dịch vụ và giá cao hơn cộng dồn. Phương án (A) sai vì giá món ăn chỉ là một phần; phương án (B) cũng không khớp vì tiền thuê không thuộc bài này."
        },
        {
          "type": "mcq",
          "q": "What skill cost is described?",
          "options": [
            "Forgetting how to read in every case.",
            "Losing confidence in the kitchen.",
            "Being unable to use a phone at all times.",
            "Losing a driving licence for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"loses confidence in the kitchen\" — không nấu ăn khiến người ta mất tự tin trong bếp. Phương án (A) sai vì đọc không bị ảnh hưởng; phương án (C) cũng không khớp vì điện thoại là công cụ đặt hàng."
        },
        {
          "type": "mcq",
          "q": "How does impulse buying create extra effort?",
          "options": [
            "Shops become crowded in every case.",
            "Cooking takes longer at all times.",
            "Parcels, refunds, and clutter must be managed.",
            "Walking becomes impossible for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"managing parcels, refunds, and clutter\" — thời gian tiết kiệm bị tiêu vào kiện hàng, hoàn tiền, đồ đạc thừa. Phương án (A) sai vì cửa hàng đông không được nhắc; phương án (B) cũng không khớp vì nấu ăn là kỹ năng nên giữ."
        },
        {
          "type": "mcq",
          "q": "What attitude does the writer recommend?",
          "options": [
            "Use convenience deliberately as a choice.",
            "Reject all convenience in every case.",
            "Order everything online at all times.",
            "Never cook again for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"use it deliberately\" — dùng tiện lợi có chủ đích, không thành phản xạ. Phương án (B) sai vì tác giả không bảo từ chối hết; phương án (C) cũng không khớp vì đặt mọi thứ trực tuyến trái lời khuyên."
        }
      ]
    },
    {
      "id": "how-to-fall-asleep-faster",
      "title": "How to Fall Asleep More Easily",
      "topic": "health",
      "level": "B1",
      "emoji": "🌙",
      "summaryVi": "Bài viết gợi ý thói quen thường thức giúp ngủ dễ hơn: giờ giấc đều đặn, ánh sáng dịu, bớt màn hình và thư giãn trước khi ngủ.",
      "summaryEn": "Regular times, dim light and a calm routine before bed help most people fall asleep more easily, without any special products or medical promises.",
      "text": "Many people lie awake at night with a busy mind, then feel tired all the next day. Sleep problems often begin with small habits, which is good news, because small habits can be changed. No special product is needed for the first steps.\n\nA regular routine helps the body learn when to sleep. Going to bed and waking up at about the same time every day, even at weekends, makes the evening feel more natural. A short walk or gentle stretching earlier in the day also helps, while heavy exercise late at night can keep some people awake.\n\nLight matters too. Bright screens close to bedtime tell the brain that it is still daytime, so it is wise to put the phone away and dim the lights during the last hour. A cool, dark, and quiet bedroom makes falling asleep easier for most people.\n\nIt also helps to get daylight soon after waking, because morning light sets the body clock for the evening. A short walk to work, breakfast near a window, or opening the curtains early can make the night routine work better. Sleep begins, in a sense, when the day begins.\n\nFinally, give worries a place outside the bed. Writing tomorrow's tasks on paper can stop them circling in your head. Avoid coffee and strong tea in the afternoon if you are sensitive to caffeine. Calm, regular habits will not solve every sleep problem, but they are a sensible place to start.",
      "keywords": [
        "routine",
        "screens",
        "dim",
        "regular",
        "caffeine",
        "bedroom",
        "habits",
        "calm",
        "tired"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Sleep problems often begin with small habits.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"Sleep problems often begin with small habits\" — vấn đề giấc ngủ thường bắt đầu từ thói quen nhỏ → TRUE."
        },
        {
          "type": "tfng",
          "q": "Heavy exercise late at night helps everyone sleep.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"heavy exercise late at night can keep some people awake\" — tập nặng muộn có thể khiến một số người tỉnh táo → FALSE."
        },
        {
          "type": "tfng",
          "q": "A cool bedroom is better than a warm one for every person.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"A cool, dark, and quiet bedroom\" — bài nói phòng mát giúp hầu hết mọi người, không khẳng định cho mọi người nên không kết luận tuyệt đối được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Writing tasks on paper can stop worries circling.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"stop them circling in your head\" — viết việc ngày mai ra giấy giúp đầu óc bớt quay vòng → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why is a regular routine helpful?",
          "options": [
            "It makes weekends longer in every case.",
            "It removes the need for a bed.",
            "The body learns when to sleep.",
            "It stops all dreams for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"helps the body learn when to sleep\" — giờ giấc đều đặn dạy cơ thể nhận biết lúc ngủ. Phương án (A) sai vì cuối tuần không dài ra nhờ thói quen; phương án (B) cũng không khớp vì giường vẫn cần thiết."
        },
        {
          "type": "mcq",
          "q": "What do bright screens do near bedtime?",
          "options": [
            "They tell the brain it is still daytime.",
            "They make the room cooler in every case.",
            "They improve memory at all times.",
            "They replace reading for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"tell the brain that it is still daytime\" — ánh sáng màn hình sáng khiến não tưởng vẫn ban ngày. Phương án (B) sai vì màn hình không làm phòng mát hơn; phương án (C) cũng không khớp vì trí nhớ không được nhắc ở đây."
        },
        {
          "type": "mcq",
          "q": "What should sensitive people avoid in the afternoon?",
          "options": [
            "Water in every case.",
            "Walking at all times.",
            "Writing tasks for everyone involved.",
            "Coffee and strong tea."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"Avoid coffee and strong tea\" — người nhạy với caffeine nên tránh cà phê và trà đặc buổi chiều. Phương án (A) sai vì nước không bị khuyên tránh; phương án (B) cũng không khớp vì đi bộ nhẹ được khuyên làm."
        },
        {
          "type": "mcq",
          "q": "What is the writer's final advice?",
          "options": [
            "Buy a special product first in every case.",
            "Calm, regular habits are a sensible start.",
            "Sleep only at weekends at all times.",
            "Stay in bed all day for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"they are a sensible place to start\" — thói quen bình tĩnh, đều đặn là điểm bắt đầu hợp lý. Phương án (A) sai vì sản phẩm đặc biệt bị nói không cần thiết; phương án (C) cũng không khớp vì ngủ bù cuối tuần trái lời khuyên."
        }
      ]
    },
    {
      "id": "learning-a-song-by-ear",
      "title": "Learning a Song by Ear",
      "topic": "culture",
      "level": "B1",
      "emoji": "🎸",
      "summaryVi": "Bài viết kể cách nhiều người học nhạc không cần bản nhạc: nghe, lặp lại, sửa lỗi và những giới hạn của cách học này.",
      "summaryEn": "Many musicians learn songs by listening and repeating small parts, which builds a good ear even though complex pieces remain hard without written notes.",
      "text": "Not every musician reads music. In many families and small bands, people learn a song by ear, which means they listen carefully and copy what they hear. The method is old, simple, and still very common among guitar players and singers.\n\nThe secret is to work in small pieces. A learner plays a recording, stops after a few notes, and tries to find the same melody on the instrument. At first the fingers guess wrongly and the rhythm falls apart. After many repetitions, however, the hands begin to remember the pattern by themselves.\n\nLearning by ear has clear advantages. It trains attention, because you must notice small changes in the tune. It also makes it easier to join other musicians, since you can follow them without paper in front of you. Many players say a song learned this way stays in the memory for years.\n\nSingers use a similar approach with words and breathing. They copy a phrase, notice where the voice rises, and try again until the line feels natural. Recording yourself on a phone can be uncomfortable, but it shows clearly which notes are sharp, flat, or simply late.\n\nThere are limits, of course. A long and complex piece is hard to copy from sound alone, and mistakes can become habits if nobody corrects them. Still, for a favourite song and a patient learner, listening, repeating, and trying again is often enough.",
      "keywords": [
        "melody",
        "rhythm",
        "repeat",
        "notes",
        "instrument",
        "mistakes",
        "recording",
        "patience",
        "tune"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Learning by ear means copying music you hear.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"listen carefully and copy what they hear\" — học bằng tai nghĩa là nghe kỹ và bắt chước âm thanh → TRUE."
        },
        {
          "type": "tfng",
          "q": "Learners should copy a whole long song at once.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"work in small pieces\" — bí quyết là chia nhỏ từng đoạn vài nốt → FALSE."
        },
        {
          "type": "tfng",
          "q": "Guitar is the easiest instrument for learning by ear.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"common among guitar players and singers\" — bài chỉ nói cách này phổ biến với người chơi ghi-ta, không so sánh độ dễ nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Mistakes can become habits without correction.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"mistakes can become habits\" — lỗi không được sửa có thể thành thói quen khó bỏ → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the first step in the method described?",
          "options": [
            "Reading the notes aloud in every case.",
            "Playing with a band at all times.",
            "Listening to a few notes and copying them.",
            "Writing the melody down for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"stops after a few notes\" — người học dừng bản ghi sau vài nốt rồi tìm lại giai điệu. Phương án (A) sai vì đọc nốt là cách học khác; phương án (B) cũng không khớp vì chơi cùng ban nhạc đến sau khi đã thuộc."
        },
        {
          "type": "mcq",
          "q": "What happens after many repetitions?",
          "options": [
            "The hands remember the pattern.",
            "The recording becomes slower in every case.",
            "The learner stops listening at all times.",
            "The song becomes shorter for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"the hands begin to remember the pattern\" — lặp lại nhiều lần giúp tay tự nhớ mẫu nhạc. Phương án (B) sai vì bản ghi không thay đổi tốc độ; phương án (C) cũng không khớp vì người học vẫn phải nghe kỹ."
        },
        {
          "type": "mcq",
          "q": "Why does the method train attention?",
          "options": [
            "It uses expensive equipment in every case.",
            "It is always done in silence at all times.",
            "Teachers test you every day for everyone involved.",
            "You must notice small changes in the tune."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"notice small changes in the tune\" — phải nhận ra thay đổi nhỏ trong giai điệu nên sự chú ý được rèn. Phương án (A) sai vì thiết bị đắt tiền không được nhắc; phương án (B) cũng không khớp vì bài không nói học trong im lặng."
        },
        {
          "type": "mcq",
          "q": "What is a limit of learning by ear?",
          "options": [
            "It never works for singers in every case.",
            "Complex pieces are hard to copy from sound alone.",
            "It makes memory weaker at all times.",
            "It needs a large room for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"A long and complex piece is hard to copy\" — bài dài và phức tạp khó sao chép chỉ bằng âm thanh. Phương án (A) sai vì ca sĩ vẫn dùng cách này; phương án (C) cũng không khớp vì bài nói bài hát nhớ được nhiều năm."
        }
      ]
    },
    {
      "id": "moving-abroad-for-work",
      "title": "Moving Abroad for Work: The Reality",
      "topic": "work",
      "level": "B2",
      "emoji": "🧳",
      "summaryVi": "Bài viết trộn lẫn sự thật và ý kiến về chuyển ra nước ngoài làm việc, giúp người đọc phân biệt điều kiểm chứng được với lời hứa hẹn.",
      "summaryEn": "Relocating for work brings new skills and experiences, but housing, language and loneliness are real costs that glossy promises often leave out.",
      "text": "Brochures about working abroad tend to show smiling professionals in sunny squares, coffee in hand, apparently free of rent, paperwork, and homesickness. The reality is more mixed. Moving country for a job can be exciting and valuable, but it is neither the adventure of the advertisement nor the disaster that worried relatives sometimes predict.\n\nSome facts are straightforward. A higher salary may be cancelled out by higher housing costs, and a contract that looks generous can hide long hours or weak protection if the job ends. Language matters in practical ways: the person who can joke with colleagues in a meeting may still struggle to understand a landlord, a doctor, or a tax form.\n\nOther claims are opinions dressed as facts. To say that living abroad automatically makes someone independent, confident, and employable is a hope, not a promise. Some people grow through the challenge, whereas others spend a year lonely, counting the days until they can leave. The difference often lies in the support network they build and the honesty of their expectations.\n\nLoneliness deserves particular attention because it rarely appears in recruitment material. Making friends as an adult takes time, and video calls home can comfort and unsettle in equal measure. Small routines, a sports club, a language class, or regular meals with colleagues, may matter more to daily happiness than the famous sights of the new city.\n\nPractical preparation reduces many of these risks. Visiting before accepting a job, asking where employees actually live, and budgeting for the first months rather than the first week can reveal problems while they are still cheap to solve. It is also wise to agree in advance what would make you leave, because a clear exit plan makes staying a choice rather than a trap. Keeping friendships and professional contacts at home alive also matters, because the move may be one chapter rather than the whole story of a working life.\n\nNone of this is an argument against going. It is an argument for reading promises critically, checking the boring details, and deciding which costs you are willing to pay. The people who settle best are usually those who expected a real place, not a postcard.",
      "keywords": [
        "housing",
        "loneliness",
        "salary",
        "paperwork",
        "opinion",
        "claim",
        "network",
        "reality"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "A higher salary can be cancelled out by housing costs.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"cancelled out by higher housing costs\" — lương cao hơn có thể bị chi phí nhà ở cao hơn triệt tiêu → TRUE."
        },
        {
          "type": "tfng",
          "q": "Living abroad automatically makes everyone confident.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"a hope, not a promise\" — tự tin hơn chỉ là hy vọng, không phải điều bảo đảm → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most people who move abroad stay for at least five years.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"spend a year lonely\" — bài chỉ nhắc một năm cô đơn như ví dụ, không nói thời gian ở lại phổ biến nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Loneliness rarely appears in recruitment material.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"rarely appears in recruitment material\" — nỗi cô đơn hiếm khi xuất hiện trong tài liệu tuyển dụng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What do brochures tend to leave out?",
          "options": [
            "Sunny squares in every case.",
            "Coffee at all times.",
            "Rent, paperwork, and homesickness.",
            "Smiling professionals for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"free of rent, paperwork, and homesickness\" — tờ rơi bỏ qua tiền thuê, giấy tờ và nhớ nhà. Phương án (A) sai vì quảng trường nắng là hình ảnh được đưa vào; phương án (B) cũng không khớp vì cà phê xuất hiện trong hình minh họa."
        },
        {
          "type": "mcq",
          "q": "Which statement is presented as an opinion dressed as fact?",
          "options": [
            "Living abroad automatically makes people independent.",
            "Housing can cost more abroad in every case.",
            "Contracts can hide long hours at all times.",
            "Language affects daily tasks for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"automatically makes someone independent\" — độc lập tự động là ý kiến đội lốt sự thật. Phương án (B) sai vì chi phí nhà ở là sự thật thực tế; phương án (C) cũng không khớp vì hợp đồng dài giờ là chi tiết kiểm chứng được."
        },
        {
          "type": "mcq",
          "q": "What often makes the difference to settling well?",
          "options": [
            "Famous sights in every case.",
            "A higher salary alone at all times.",
            "Video calls only for everyone involved.",
            "Support network and honest expectations."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"the support network they build\" — mạng lưới hỗ trợ và kỳ vọng trung thực tạo khác biệt. Phương án (A) sai vì điểm tham quan nổi tiếng ít quan trọng hơn thói quen nhỏ; phương án (B) cũng không khớp vì lương cao có thể bị nhà ở triệt tiêu."
        },
        {
          "type": "mcq",
          "q": "What does the writer recommend?",
          "options": [
            "Never move abroad in every case.",
            "Read promises critically and check details.",
            "Trust brochures completely at all times.",
            "Avoid colleagues for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"reading promises critically\" — đọc lời hứa một cách phê phán và kiểm tra chi tiết nhàm chán. Phương án (A) sai vì tác giả không khuyên đừng đi; phương án (C) cũng không khớp vì tin tờ rơi là điều bị phê phán."
        }
      ]
    },
    {
      "id": "office-recycling-rules",
      "title": "New Recycling Rules at the Office",
      "topic": "work",
      "level": "B1",
      "emoji": "♻️",
      "summaryVi": "Thông báo nội bộ về quy định phân loại rác mới tại văn phòng: màu thùng, ngoại lệ và người phụ trách khi có thắc mắc.",
      "summaryEn": "Staff must sort paper, food waste and bottles into coloured bins, keep confidential documents separate, and ask the office manager when unsure.",
      "text": "Dear colleagues,\n\nFrom Monday, our office will use a new system for sorting waste. Please read these rules carefully, because the cleaning team will no longer separate mixed rubbish for us. Three large bins now stand near the kitchen door, and each colour has a clear purpose.\n\nThe blue bin is for clean paper and cardboard. The green bin is for food waste from the canteen and from lunch boxes. Bottles and cans go in the yellow bin, after you empty them. Ordinary rubbish that cannot be recycled should go in the small grey bin under your desk.\n\nThere are two important exceptions. Confidential documents must never go in the blue bin; please use the locked shredder box beside the printer. Batteries and broken electronics must be given to the office manager, because they need special treatment. Never put them in any of the coloured bins. The first week may feel slow while everyone learns the colours. After that, sorting becomes automatic, like locking the door at night. Managers will check the bins each Friday and share the results in the team meeting, so please help new colleagues who have not seen this notice.\n\nIf you are not sure where something belongs, please ask the office manager instead of guessing. A short guide with pictures is also pinned above the bins. Thank you for helping us keep the office clean and waste less.\n\nBest regards,\nThe Office Team",
      "keywords": [
        "recycling",
        "sorting",
        "confidential",
        "shredder",
        "exceptions",
        "canteen",
        "manager",
        "notice",
        "bins",
        "waste"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "The cleaning team will continue separating mixed rubbish.",
          "answer": "FALSE",
          "explain": "Căn cứ: \"will no longer separate mixed rubbish\" — đội vệ sinh sẽ không còn phân loại rác hỗn hợp nữa → FALSE."
        },
        {
          "type": "tfng",
          "q": "Bottles should be emptied before they go in the yellow bin.",
          "answer": "TRUE",
          "explain": "Trích dẫn: \"after you empty them\" — chai và lon phải đổ hết trước khi bỏ vào thùng vàng → TRUE."
        },
        {
          "type": "tfng",
          "q": "The new system will save the company a lot of money.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"helping us keep the office clean and waste less\" — thông báo chỉ nói giữ sạch và giảm rác, không nhắc tiết kiệm tiền nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Confidential documents go in a locked shredder box.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"use the locked shredder box\" — tài liệu mật phải vào hộp hủy giấy có khóa cạnh máy in → TRUE."
        },
        {
          "type": "mcq",
          "q": "Where do the three large bins stand?",
          "options": [
            "Beside the printer in every case.",
            "Under every desk at all times.",
            "Near the kitchen door.",
            "In the canteen only for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"Three large bins now stand near the kitchen door\" — ba thùng lớn đặt gần cửa bếp để mọi người dễ dùng. Phương án (A) sai vì cạnh máy in là hộp hủy giấy; phương án (B) cũng không khớp vì dưới bàn chỉ có thùng xám nhỏ."
        },
        {
          "type": "mcq",
          "q": "What goes in the green bin?",
          "options": [
            "Food waste.",
            "Clean paper.",
            "Batteries at all times.",
            "Bottles and cans."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"The green bin is for food waste\" — thùng xanh dành cho rác thực phẩm từ căng tin và hộp cơm. Phương án (B) sai vì giấy sạch thuộc thùng xanh dương; phương án (C) cũng không khớp vì pin phải giao cho quản lý văn phòng."
        },
        {
          "type": "mcq",
          "q": "What should staff do with broken electronics?",
          "options": [
            "Put them in the yellow bin in every case.",
            "Leave them in the kitchen at all times.",
            "Throw them in the grey bin for everyone involved.",
            "Give them to the office manager."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"must be given to the office manager\" — đồ điện tử hỏng cần xử lý đặc biệt qua quản lý văn phòng. Phương án (A) sai vì thùng vàng chỉ cho chai lon; phương án (B) cũng không khớp vì thùng xám chỉ cho rác thường."
        },
        {
          "type": "mcq",
          "q": "What should you do if you are unsure about an item?",
          "options": [
            "Guess and choose any bin.",
            "Ask the office manager.",
            "Take it home at all times.",
            "Leave it on the floor for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"please ask the office manager instead of guessing\" — hỏi quản lý thay vì đoán để tránh phân loại sai. Phương án (A) sai vì đoán bừa là điều thông báo khuyên tránh; phương án (C) cũng không khớp vì mang về nhà không được nhắc."
        }
      ]
    },
    {
      "id": "reading-on-screens",
      "title": "Reading on Screens or on Paper?",
      "topic": "technology",
      "level": "B2",
      "emoji": "📖",
      "summaryVi": "Bài viết xem xét luận điểm giấy tốt hơn màn hình một cách thận trọng, phân biệt luận điểm chính với bằng chứng và thói quen đọc.",
      "summaryEn": "Paper may help some readers concentrate, but the writer argues that text design, distraction and purpose matter more than the surface alone.",
      "text": "The claim that paper is simply better for reading has an intuitive appeal. A printed book has weight, fixed pages, and no notifications competing for attention. A screen, by contrast, is also a door to messages, news, and the rest of the internet. It is tempting to conclude that the surface itself determines how well we understand.\n\nThe evidence, described cautiously, is more complicated. For short, straightforward texts, many readers comprehend just as well on a screen, especially when the type is clear and the layout is stable. Differences appear more often with long or difficult material, where readers may skim, scroll back less patiently, and lose their sense of where an argument sits in the whole.\n\nDesign and habit explain much of this gap. A phone encourages interruption, whereas an e-reader with notifications disabled behaves more like a book. Annotation matters too: readers who underline, summarise, and question a text tend to remember it better, whether the marks are made with a pencil or a stylus. The active reader, not the passive surface, does most of the work.\n\nThere are also practical advantages that paper cannot match. Digital texts can be searched, enlarged, carried in hundreds, and read aloud by software for people who need that support. To insist on print for every purpose would exclude readers for whom a screen is not a distraction but an aid.\n\nTeachers face a version of the same question when they choose materials for a class. A printed novel may encourage slower, shared attention, whereas a digital text allows quick searching and support for weaker readers. The wise choice depends on the task: close analysis, rapid reference, and pleasure reading make different demands, and pretending that one format serves all three equally well helps nobody.\n\nThe sensible conclusion is therefore conditional. For deep study, many people may still prefer paper, and they should trust that preference. For access, search, and everyday reading, screens are hard to beat. The question is not which surface wins, but which conditions help a particular reader think.",
      "keywords": [
        "screens",
        "distraction",
        "annotation",
        "scrolling",
        "evidence",
        "claim",
        "design",
        "comprehension",
        "habits"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Printed books have no notifications competing for attention.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"no notifications competing for attention\" — sách giấy không có thông báo tranh giành sự chú ý → TRUE."
        },
        {
          "type": "tfng",
          "q": "Readers always comprehend worse on screens, even for short texts.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"comprehend just as well on a screen\" — với văn bản ngắn, nhiều người hiểu tốt như nhau trên màn hình → FALSE."
        },
        {
          "type": "tfng",
          "q": "E-readers are cheaper than printed books in most shops.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"carried in hundreds\" — bài nói lợi ích mang theo hàng trăm cuốn, không so sánh giá nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Annotation helps readers remember a text.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"tend to remember it better\" — gạch chân, tóm tắt, đặt câu hỏi giúp nhớ bài tốt hơn → TRUE."
        },
        {
          "type": "mcq",
          "q": "When do differences between screen and paper appear most?",
          "options": [
            "With long or difficult material.",
            "With short, easy texts in every case.",
            "When type is clear at all times.",
            "When layout is stable for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"long or difficult material\" — khác biệt rõ hơn với tài liệu dài hoặc khó. Phương án (B) sai vì văn bản ngắn cho kết quả tương đương; phương án (C) cũng không khớp vì chữ rõ giúp đọc màn hình tốt."
        },
        {
          "type": "mcq",
          "q": "What explains much of the gap, according to the writer?",
          "options": [
            "The price of books.",
            "The weight of paper.",
            "The colour of screens.",
            "Design and habit."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"Design and habit explain much of this gap\" — thiết kế và thói quen giải thích phần lớn khoảng cách. Phương án (A) sai vì giá sách không được bàn; phương án (B) cũng không khớp vì màu màn hình không phải nguyên nhân nêu ra."
        },
        {
          "type": "mcq",
          "q": "What advantage can screens offer some readers?",
          "options": [
            "They are always distracting in every case.",
            "Text can be enlarged or read aloud.",
            "They remove the need to think at all times.",
            "They make annotation impossible for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"enlarged, carried in hundreds, and read aloud\" — văn bản số phóng to, tìm kiếm và đọc to hỗ trợ người cần. Phương án (A) sai vì màn hình không luôn gây xao nhãng; phương án (C) cũng không khớp vì chú thích vẫn làm được bằng bút cảm ứng."
        },
        {
          "type": "mcq",
          "q": "What is the writer's conclusion?",
          "options": [
            "Paper wins for every purpose in every case.",
            "Screens win for every purpose at all times.",
            "The best choice depends on reader and conditions.",
            "Reading should be avoided on phones for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"which conditions help a particular reader think\" — kết luận có điều kiện tùy người đọc và hoàn cảnh. Phương án (A) sai vì giấy không thắng mọi mục đích; phương án (B) cũng không khớp vì màn hình cũng không thắng mọi mục đích."
        }
      ]
    },
    {
      "id": "shared-bikes-in-town",
      "title": "Shared Bikes in the Town Centre",
      "topic": "travel",
      "level": "B1",
      "emoji": "🚲",
      "summaryVi": "Bài ý kiến cân nhắc lợi ích và mặt trái của xe đạp chia sẻ ở trung tâm thị trấn, với quan điểm ủng hộ kèm điều kiện rõ ràng.",
      "summaryEn": "Shared bikes make short trips cheap and easy, yet careless parking blocks pavements, so the writer supports the scheme only with proper parking places.",
      "text": "Shared bikes have changed how people move around our town centre. With a phone, you can borrow a bike near the station, ride to the market, and leave it near your office. For short trips, this is often faster than waiting for a bus and cheaper than owning a car.\n\nThe problem is parking. Too many riders leave bikes across pavements, in front of shop doors, or even in the middle of narrow streets. For parents with pushchairs and for older residents, a fallen bike is not a small matter. It can block the whole path and force people into the road.\n\nSome residents want the scheme banned completely. I understand their anger, but I think a ban would punish careful riders and bring back more car trips. The real fault is not the bikes themselves. It is the lack of clear parking places and of fines for people who abandon them anywhere.\n\nVisitors benefit as well. A tourist who can cycle from the station to the museum spends more time in local shops and less time in traffic. The scheme also helps residents who cannot afford a car, provided the price stays low and the bikes are repaired quickly when they break.\n\nIn my view, the town should paint marked parking areas on wide streets and make riders take a photo when they return a bike. Shared bikes are a good idea, but only when the town protects the pavement as carefully as it promotes cycling.",
      "keywords": [
        "shared",
        "pavement",
        "parking",
        "scheme",
        "borrow",
        "return",
        "residents",
        "changed",
        "people",
        "around"
      , "fines"],
      "questions": [
        {
          "type": "tfng",
          "q": "Borrowing a shared bike can be done with a phone.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"With a phone, you can borrow a bike\" — chỉ cần điện thoại là mượn được xe gần ga → TRUE."
        },
        {
          "type": "tfng",
          "q": "The writer wants shared bikes banned completely.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"I think a ban would punish careful riders\" — tác giả phản đối lệnh cấm vì phạt cả người đi cẩn thận → FALSE."
        },
        {
          "type": "tfng",
          "q": "Shared bikes are more popular than buses in the town.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"faster than waiting for a bus\" — bài chỉ so sánh tốc độ chờ xe buýt, không nói mức độ phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Fallen bikes can force people into the road.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"force people into the road\" — xe ngã chắn lối đi khiến người đi bộ phải xuống lòng đường → TRUE."
        },
        {
          "type": "mcq",
          "q": "What is the main problem with shared bikes in the text?",
          "options": [
            "They are too expensive to borrow in every case.",
            "Riders park them across pavements.",
            "They are slower than buses at all times.",
            "There are too few bikes for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"leave bikes across pavements\" — vấn đề chính là đậu xe chắn vỉa hè và cửa hàng. Phương án (A) sai vì giá thuê được tả là rẻ; phương án (C) cũng không khớp vì xe đạp được nói nhanh hơn chờ xe buýt."
        },
        {
          "type": "mcq",
          "q": "Why does the writer oppose a complete ban?",
          "options": [
            "Bikes are never a problem in every case.",
            "Residents all support the scheme.",
            "It would punish careful riders.",
            "Cars are banned already for everyone involved."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"a ban would punish careful riders\" — cấm hẳn sẽ phạt người cẩn thận và tăng chuyến đi bằng ô tô. Phương án (A) sai vì tác giả thừa nhận xe gây vấn đề; phương án (B) cũng không khớp vì một số cư dân muốn cấm, không phải ai cũng ủng hộ."
        },
        {
          "type": "mcq",
          "q": "What does the writer blame most?",
          "options": [
            "The lack of clear parking places and fines.",
            "The bikes themselves in every case.",
            "The bus company at all times.",
            "Shop owners for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"the lack of clear parking places\" — thiếu chỗ đậu rõ ràng và thiếu phạt mới là lỗi chính. Phương án (B) sai vì tác giả nói rõ lỗi không nằm ở chiếc xe; phương án (C) cũng không khớp vì công ty xe buýt không bị trách."
        },
        {
          "type": "mcq",
          "q": "What solution does the writer suggest at the end?",
          "options": [
            "Free bikes for everyone in every case.",
            "Banning phones in the centre at all times.",
            "Wider car parks for everyone involved.",
            "Painted parking areas and a photo on return."
          ],
          "answer": 3,
          "explain": "Liên quan: \"paint marked parking areas\" — khu đậu xe kẻ vạch và chụp ảnh khi trả xe là giải pháp đề xuất. Phương án (A) sai vì xe miễn phí không được nhắc; phương án (B) cũng không khớp vì cấm điện thoại không phải giải pháp trong bài."
        }
      ]
    },
    {
      "id": "sleep-and-shift-work",
      "title": "Working Through the Night",
      "topic": "health",
      "level": "B2",
      "emoji": "🏥",
      "summaryVi": "Bài viết thận trọng về làm ca đêm: đồng hồ cơ thể, hỗ trợ từ người sử dụng lao động và khác biệt cá nhân trong thích nghi.",
      "summaryEn": "Night shifts fight the body clock, and while some workers adapt better than others, predictable rotas, rest and light management help employers support them.",
      "text": "Hospitals, airports, bakeries, and control rooms do not stop at midnight, so somebody must work while most people sleep. Night shifts keep essential services running, but they ask the body to perform at the very time it is designed to rest. The result is a tension that good intentions alone cannot remove.\n\nThe body clock is the central difficulty. Alertness, digestion, and mood all follow daily rhythms, which is why a night worker may feel wide awake at noon, when sleep is needed, and dangerously drowsy at dawn, when the shift is ending. Bright light, regular meals, and a dark, quiet room for daytime sleep can help, although none of these tricks fully reverses the rhythm.\n\nIndividual differences are significant. Some people adapt to nights with relative ease, especially if they keep a similar schedule on days off, whereas others feel ill after a single shift. Age, caring responsibilities, and the length of the commute all shape the experience. A policy that treats every worker as identical will therefore fail the very people who struggle most.\n\nEmployers carry part of the responsibility. Predictable rotas, limits on consecutive nights, proper breaks, and safe transport home are not luxuries; they are the conditions under which night work can be done without avoidable harm. Workers, for their part, need honest information rather than heroic stories about coping on willpower and coffee.\n\nFamilies share the burden in ways that rotas rarely record. A partner who keeps children quiet during daytime sleep, or relatives who adjust celebrations around a night schedule, are part of the system that makes essential services possible. Recognising that hidden support matters, because policies designed only around the individual worker miss the household that absorbs much of the cost. A fair system would count that invisible work instead of treating the night shift as a private problem for one tired employee to solve alone.\n\nSociety is unlikely to stop needing night work. The realistic aim is to share its costs fairly, recognise fatigue as a safety issue, and remember that the person serving, guarding, or healing at three in the morning is working against the grain of their own body.",
      "keywords": [
        "shift",
        "body clock",
        "rota",
        "fatigue",
        "adapt",
        "employers",
        "rest",
        "alertness",
        "individual",
        "support"
      , "avoidable"],
      "questions": [
        {
          "type": "tfng",
          "q": "Night shifts ask the body to work when it is designed to rest.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"designed to rest\" — ca đêm bắt cơ thể làm việc lúc lẽ ra phải nghỉ → TRUE."
        },
        {
          "type": "tfng",
          "q": "Bright light fully reverses the body clock.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"none of these tricks fully reverses the rhythm\" — ánh sáng và bữa ăn đều đặn chỉ giúp phần nào, không đảo ngược hoàn toàn → FALSE."
        },
        {
          "type": "tfng",
          "q": "Hospital workers cope with nights better than airport workers.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Hospitals, airports, bakeries\" — bài liệt kê nơi làm ca đêm, không so sánh khả năng thích nghi nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Predictable rotas are a responsibility of employers.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"Predictable rotas\" — lịch ca dự đoán được là trách nhiệm của người sử dụng lao động → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why may a night worker feel awake at noon?",
          "options": [
            "Coffee is served then in every case.",
            "Shifts end at noon at all times.",
            "Alertness follows daily rhythms.",
            "Rooms are bright for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"Alertness, digestion, and mood all follow daily rhythms\" — nhịp sinh học khiến tỉnh táo giữa trưa và buồn ngủ lúc rạng sáng. Phương án (A) sai vì cà phê không phải nguyên nhân chính; phương án (B) cũng không khớp vì ca kết thúc lúc rạng sáng trong ví dụ."
        },
        {
          "type": "mcq",
          "q": "What shapes how well someone adapts?",
          "options": [
            "Age, caring duties, and commute length.",
            "Only willpower in every case.",
            "The colour of the uniform at all times.",
            "Coffee alone for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"Age, caring responsibilities\" — tuổi, trách nhiệm chăm sóc và quãng đường đi làm ảnh hưởng thích nghi. Phương án (B) sai vì ý chí đơn thuần bị bác bỏ; phương án (C) cũng không khớp vì đồng phục không được nhắc."
        },
        {
          "type": "mcq",
          "q": "What should employers provide?",
          "options": [
            "Heroic stories in every case.",
            "Unlimited consecutive nights at all times.",
            "No information for everyone involved.",
            "Predictable rotas, breaks, and safe transport."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"limits on consecutive nights\" — giới hạn đêm liên tiếp, nghỉ giải lao, đi lại an toàn là điều kiện cần. Phương án (A) sai vì câu chuyện anh hùng là điều cần tránh; phương án (B) cũng không khớp vì đêm liên tiếp không giới hạn gây hại."
        },
        {
          "type": "mcq",
          "q": "What is the realistic aim, according to the writer?",
          "options": [
            "Abolish all night work in every case.",
            "Share costs fairly and treat fatigue as safety.",
            "Make everyone work nights at all times.",
            "Rely on coffee for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"share its costs fairly\" — chia sẻ chi phí công bằng và coi mệt mỏi là vấn đề an toàn. Phương án (A) sai vì xã hội vẫn cần ca đêm; phương án (C) cũng không khớp vì cà phê và ý chí không đủ."
        }
      ]
    },
    {
      "id": "the-future-of-the-high-street",
      "title": "The Future of the High Street",
      "topic": "economy",
      "level": "B2",
      "emoji": "🏬",
      "summaryVi": "Bài viết cân nhắc tương lai phố mua sắm trung tâm trước thương mại trực tuyến, dùng các từ nối đối lập và kết quả.",
      "summaryEn": "Town-centre shops face online competition and high rents, whereas services, food and community uses may give the high street a different but living future.",
      "text": "The traditional high street was built for a world in which shopping meant travelling to the centre, comparing goods in person, and carrying them home. That world has not disappeared, but it has shrunk. Many purchases that once required a visit now arrive at the door, whereas the costs of rent, staff, and heating have continued to rise.\n\nConsequently, shops that sell identical goods at higher prices struggle to survive. A customer may try shoes in a local store and then order the same pair online for less, a habit that turns the shop into a free showroom. When several units become vacant, the street looks neglected, which discourages the very visitors the remaining businesses need.\n\nNevertheless, reports of the death of the high street are exaggerated. People still value services that cannot be posted through a letterbox: haircuts, repairs, fresh food, advice, and places to meet. Cafes, clinics, libraries, and small workshops can bring regular footfall, even if they sell fewer objects than the department stores they replace.\n\nThe challenge is to manage the transition rather than pretend it is not happening. Landlords who insist on yesterday's rents may keep units empty for years, whereas flexible leases could allow new businesses to test an idea. Councils, for their part, can improve lighting, transport, and public space, so that visiting the centre feels pleasant rather than obligatory.\n\nHousing above shops can also bring life back after closing time. Residents who live in the centre use local services, notice problems early, and make streets feel safer in the evening. Converting empty upper floors into flats is not simple, since fire rules, access, and noise all need attention, but it addresses a basic truth: a street needs people, not only customers, if it is to stay alive.\n\nThe high street of the future will probably be less about buying things and more about doing things. That is a loss worth mourning, but it is not the same as emptiness. Streets that adapt may become smaller, stranger, and more local, yet still recognisably alive.",
      "keywords": [
        "landlords",
        "footfall",
        "vacant",
        "services",
        "consequently",
        "whereas",
        "nevertheless",
        "adapt"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "Online shopping has removed the need to visit shops for many purchases.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"now arrive at the door\" — nhiều món hàng nay giao tận cửa, không cần đến phố mua sắm → TRUE."
        },
        {
          "type": "tfng",
          "q": "Vacant shops encourage more visitors to the street.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"discourages the very visitors\" — cửa hàng trống làm phố trông bỏ hoang và đuổi khách → FALSE."
        },
        {
          "type": "tfng",
          "q": "Department stores will return to every town centre.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"department stores they replace\" — bài chỉ nói các dịch vụ thay thế cửa hàng bách hóa, không dự đoán chúng quay lại nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Services such as haircuts cannot be delivered by post.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"cannot be posted through a letterbox\" — cắt tóc, sửa chữa là dịch vụ không gửi qua hộp thư được → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why do some local shops become free showrooms?",
          "options": [
            "Landlords pay them to display goods in every case.",
            "They sell only online at all times.",
            "Visitors never enter for everyone involved.",
            "Customers try goods there and buy online for less."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"try shoes in a local store\" — khách thử giày tại cửa hàng rồi đặt rẻ hơn trên mạng. Phương án (A) sai vì chủ nhà không trả tiền trưng bày; phương án (B) cũng không khớp vì cửa hàng vẫn có khách vào xem."
        },
        {
          "type": "mcq",
          "q": "What can bring regular footfall to the centre?",
          "options": [
            "Empty units in every case.",
            "Cafes, clinics, libraries, and workshops.",
            "Higher rents at all times.",
            "Fewer buses for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"Cafes, clinics, libraries, and small workshops\" — dịch vụ và nơi gặp gỡ kéo người đến trung tâm đều đặn. Phương án (A) sai vì mặt bằng trống đuổi khách; phương án (C) cũng không khớp vì tiền thuê cao gây khó khăn."
        },
        {
          "type": "mcq",
          "q": "What should landlords consider, according to the text?",
          "options": [
            "Insisting on yesterday's rents in every case.",
            "Closing every unit at all times.",
            "Flexible leases for new businesses.",
            "Banning cafes for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"flexible leases could allow new businesses\" — hợp đồng linh hoạt giúp doanh nghiệp mới thử ý tưởng. Phương án (A) sai vì giữ tiền thuê cũ khiến mặt bằng trống nhiều năm; phương án (B) cũng không khớp vì đóng cửa hàng không phải giải pháp."
        },
        {
          "type": "mcq",
          "q": "How does the writer see the future high street?",
          "options": [
            "Less about buying, more about doing things.",
            "Only about buying things in every case.",
            "Completely empty at all times.",
            "Exactly as before for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"less about buying things and more about doing things\" — phố tương lai thiên về hoạt động và dịch vụ hơn mua sắm. Phương án (B) sai vì bài nói sự trống rỗng không phải kết cục duy nhất; phương án (C) cũng không khớp vì phố sẽ thay đổi, không như cũ."
        }
      ]
    },
    {
      "id": "the-psychology-of-queues",
      "title": "The Psychology of Queues",
      "topic": "society",
      "level": "B2",
      "emoji": "🧍",
      "summaryVi": "Bài viết phân tích vì sao chờ đợi trong hàng dài cảm thấy lâu hơn thực tế, vai trò của công bằng và sự không chắc chắn.",
      "summaryEn": "Waiting feels longer when people feel ignored or unsure how long it will last, whereas a single fair line and honest information make queues easier to bear.",
      "text": "Few experiences test patience like standing in a slow queue while the line beside you seems to move faster. The clock may say that both waits are equal, yet perception tells a different story. Waiting is not measured only in minutes; it is coloured by uncertainty, fairness, and the feeling that nobody is in control.\n\nUncertainty is the first enemy. When people do not know how long a wait will last, every pause feels like a warning that something has gone wrong. A rough estimate, even an imperfect one, usually calms the mind because it turns an open-ended delay into a task with an ending. Visible progress has a similar effect: a line that moves slowly but steadily feels shorter than one that stops and starts without explanation.\n\nFairness matters just as much. A single line feeding several counters is often less efficient in appearance, but it protects the principle that the person who arrived first is served first. Frustration rises quickly when latecomers jump ahead. The wait is no longer merely long, and it feels unjust. People will tolerate inconvenience far more readily than they will tolerate being treated as less important than others.\n\nOccupied time also passes differently from empty time. Reading a menu, watching a screen, or being given a form to complete gives the mind something to hold, whereas staring at a closed door leaves attention free to count every second. This is why a short walk to a waiting area can feel better than standing still, even when the total delay is identical.\n\nManagers sometimes try to hide the queue altogether, using tickets, appointments, or messages that call people forward when their turn arrives. This can work well, because waiting in a cafe feels different from waiting in a corridor. The danger is that a hidden system may look secretive, and people who cannot use the technology may feel pushed aside. Transparency, once again, is what turns a clever system into a trusted one.\n\nNone of this removes the need for enough staff or sensible systems. Psychology cannot excuse a badly organised service. Nevertheless, honest information, visible progress, and a fair order can transform the same number of minutes from an insult into an ordinary part of the day.",
      "keywords": [
        "psychology",
        "fairness",
        "uncertain",
        "perception",
        "efficient",
        "frustration",
        "estimate",
        "visible",
        "patience"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "A wait feels longer when people are unsure how long it will last.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"When people do not know how long a wait will last\" — sự không chắc chắn khiến mỗi lần dừng lại đều đáng lo → TRUE."
        },
        {
          "type": "tfng",
          "q": "A single line is always the fastest system in appearance.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"often less efficient in appearance\" — một hàng duy nhất trông kém hiệu quả hơn dù công bằng hơn → FALSE."
        },
        {
          "type": "tfng",
          "q": "Most people prefer queues with music in the background.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"watching a screen\" — bài chỉ nhắc màn hình và thực đơn để giết thời gian, không nói sở thích âm nhạc nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "People tolerate inconvenience more easily than unfair treatment.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"tolerate inconvenience far more readily\" — người ta chịu bất tiện dễ hơn chịu bị đối xử kém quan trọng → TRUE."
        },
        {
          "type": "mcq",
          "q": "What calms people during a wait, according to the text?",
          "options": [
            "Complete silence in every case.",
            "A longer line at all times.",
            "A rough estimate of the time.",
            "Hidden counters for everyone involved."
          ],
          "answer": 2,
          "explain": "Bằng chứng: \"A rough estimate, even an imperfect one\" — ước lượng thời gian biến sự chờ vô định thành việc có điểm kết thúc. Phương án (A) sai vì im lặng hoàn toàn không được khuyên; phương án (B) cũng không khớp vì hàng dài hơn chỉ làm chờ lâu hơn."
        },
        {
          "type": "mcq",
          "q": "Why does a single line feel fairer?",
          "options": [
            "The first person to arrive is served first.",
            "It moves faster than every other system in every case.",
            "It needs no staff at all times.",
            "Latecomers can join the front for everyone involved."
          ],
          "answer": 0,
          "explain": "Dấu hiệu: \"the person who arrived first is served first\" — nguyên tắc đến trước phục vụ trước bảo vệ cảm giác công bằng. Phương án (B) sai vì bài nói nó trông kém hiệu quả hơn; phương án (C) cũng không khớp vì người đến muộn chen lên gây bức xúc."
        },
        {
          "type": "mcq",
          "q": "How does occupied time differ from empty time?",
          "options": [
            "It always lasts longer in every case.",
            "It removes the need for staff at all times.",
            "It makes queues disappear for everyone involved.",
            "It gives the mind something to hold."
          ],
          "answer": 3,
          "explain": "Mốc chính: \"gives the mind something to hold\" — có việc để làm giúp đầu óc không đếm từng giây. Phương án (A) sai vì thời gian bận rộn cảm thấy ngắn hơn; phương án (B) cũng không khớp vì nhân viên vẫn cần thiết."
        },
        {
          "type": "mcq",
          "q": "What can psychology not excuse?",
          "options": [
            "Honest information in every case.",
            "A badly organised service.",
            "Visible progress at all times.",
            "A fair order for everyone involved."
          ],
          "answer": 1,
          "explain": "Liên quan: \"Psychology cannot excuse a badly organised service\" — tâm lý học không biện minh cho dịch vụ tổ chức kém. Phương án (A) sai vì thông tin trung thực được khen; phương án (C) cũng không khớp vì tiến triển nhìn thấy được là điều tốt."
        }
      ]
    },
    {
      "id": "the-quiet-carriage",
      "title": "The Quiet Carriage",
      "topic": "travel",
      "level": "B1",
      "emoji": "🚆",
      "summaryVi": "Bài ý kiến ủng hộ toa yên tĩnh trên tàu: quy tắc về điện thoại, phản ứng của hành khách và lý do người viết tán thành.",
      "summaryEn": "Quiet carriages protect rest on long train journeys, and the writer argues that clear signs and polite reminders make the idea work for everyone.",
      "text": "On many trains there is one carriage with a simple promise: no loud phone calls, no music without headphones, and no long conversations across the seats. For tired passengers, this quiet carriage can turn a stressful journey into a chance to rest, read, or simply think.\n\nThe rules are not difficult. Phones stay on silent, calls are taken in the space between carriages, and voices stay low. Most people respect the signs because they chose this carriage on purpose. When someone forgets, a polite reminder is usually enough, and the person apologises and lowers their voice.\n\nCritics say the idea makes passengers police each other and creates arguments. That can happen, especially when the signs are small or the train is crowded. But in my experience, the opposite is true. Clear rules prevent conflict, because everyone knows what to expect before sitting down.\n\nThe idea works best when staff support it calmly. A short announcement at the start of the journey reminds everyone of the rules, so passengers do not have to argue with strangers. Good design helps too: clear signs at eye level are kinder than tiny stickers hidden near the floor.\n\nA quiet carriage does not make the whole train silent, and it should not. Families, friends, and lively groups have plenty of other seats. Protecting one calm space is a fair balance, and I hope more train companies keep it.",
      "keywords": [
        "carriage",
        "passengers",
        "announcements",
        "headphones",
        "journey",
        "signs",
        "reminders",
        "respect"
      , "reminder"],
      "questions": [
        {
          "type": "tfng",
          "q": "Music without headphones is not allowed in the quiet carriage.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"no music without headphones\" — quy tắc cấm nhạc không tai nghe trong toa yên tĩnh → TRUE."
        },
        {
          "type": "tfng",
          "q": "Most passengers ignore the signs on purpose.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"Most people respect the signs\" — hầu hết hành khách tôn trọng biển báo vì họ tự chọn toa này → FALSE."
        },
        {
          "type": "tfng",
          "q": "Quiet carriages are the most popular part of every train.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"plenty of other seats\" — bài chỉ nói còn nhiều ghế khác, không xếp hạng mức phổ biến nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "The writer supports keeping quiet carriages.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"I hope more train companies keep it\" — người viết mong nhiều công ty tàu giữ toa yên tĩnh → TRUE."
        },
        {
          "type": "mcq",
          "q": "Where should passengers take phone calls?",
          "options": [
            "In the space between carriages.",
            "At their seat, loudly in every case.",
            "In the quiet carriage only at all times.",
            "Outside the train for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"calls are taken in the space between carriages\" — cuộc gọi nên thực hiện ở khoảng giữa các toa. Phương án (B) sai vì nói to tại ghế trái quy tắc; phương án (C) cũng không khớp vì toa yên tĩnh cấm gọi điện ồn ào."
        },
        {
          "type": "mcq",
          "q": "What do critics worry about?",
          "options": [
            "Trains becoming too fast in every case.",
            "Tickets costing more at all times.",
            "Seats becoming smaller for everyone involved.",
            "Passengers policing each other and arguing."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"makes passengers police each other\" — người phản đối lo hành khách tự nhắc nhau gây tranh cãi. Phương án (A) sai vì tốc độ tàu không được nhắc; phương án (B) cũng không khớp vì giá vé không phải mối lo trong bài."
        },
        {
          "type": "mcq",
          "q": "Why do clear rules prevent conflict, in the writer's view?",
          "options": [
            "Staff punish noisy people in every case.",
            "Everyone knows what to expect.",
            "The carriage is always empty at all times.",
            "Phones do not work there for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"everyone knows what to expect\" — ai cũng biết trước điều gì được phép nên ít xung đột. Phương án (A) sai vì hình phạt không được đề cập; phương án (C) cũng không khớp vì toa không hề luôn trống."
        },
        {
          "type": "mcq",
          "q": "What balance does the writer suggest?",
          "options": [
            "Silence on the whole train in every case.",
            "No families on trains at all times.",
            "One calm space, with lively groups elsewhere.",
            "Quiet carriages only at night for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"Protecting one calm space is a fair balance\" — giữ một không gian yên tĩnh, các nhóm sôi nổi ngồi nơi khác. Phương án (A) sai vì cả đoàn tàu im lặng là điều tác giả không muốn; phương án (B) cũng không khớp vì gia đình vẫn được chào đón ở toa khác."
        }
      ]
    },
    {
      "id": "translating-humour",
      "title": "Can Humour Be Translated?",
      "topic": "language",
      "level": "B2",
      "emoji": "😄",
      "summaryVi": "Bài viết nhẹ nhàng về dịch hài hước: chơi chữ, trò đùa văn hóa, vì sao một số câu đùa đi xa được còn số khác thì không.",
      "summaryEn": "Puns often die in translation because sounds differ, whereas situation comedy and shared human embarrassment travel better, as the writer shows with gentle irony.",
      "text": "Every translator of comedy knows the sinking feeling of a joke that arrives in the new language perfectly accurate and completely unfunny. The words have survived the journey, but the laughter has not. Humour, it turns out, is less like luggage and more like a soufflé: it depends on timing, temperature, and the mood of the room.\n\nPuns are the obvious casualties. A joke built on two meanings of one English word collapses when the target language uses two different words, and a footnote explaining the cleverness is rather like describing a sneeze. Skilled translators therefore cheat honourably, replacing the lost pun with a different joke that produces a similar laugh in a similar place.\n\nCultural references travel unevenly too. A remark about a school ritual, a television presenter, or a national obsession may delight one audience and puzzle another. The translator must decide whether to keep the reference and risk silence, or adapt it and risk changing the character who speaks. Neither choice is neutral, however invisible it looks on the page.\n\nWhat travels best is situation: embarrassment, vanity, misunderstanding, and the small humiliations of everyday life. A pompous person slipping on a banana skin needs no footnote in any language, which may be the most democratic fact in comedy. Physical timing and a recognisable human weakness cross borders that wordplay cannot.\n\nSubtitlers face the cruellest version of the problem, because the audience can hear the original laughter while reading the replacement joke. Timing must match the actor's face, and the line must be short enough to read before the scene moves on. When it works, viewers rarely notice the substitution, which is precisely the point: the best comic translation hides its own cleverness. The audience laughs, the scene moves on, and only the translator knows how much rebuilding was needed to make that moment feel effortless.\n\nSo can humour be translated? Not word for word, and rarely joke for joke. But a good translator can rebuild the effect with local materials, so that a new audience laughs at roughly the moment the first one did. The joke changes its clothes, and occasionally its face, yet something recognisably alive arrives.",
      "keywords": [
        "humour",
        "puns",
        "translation",
        "cultural",
        "audience",
        "timing",
        "reference",
        "embarrassment",
        "subtitles"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "A translated joke can be accurate but unfunny.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"perfectly accurate and completely unfunny\" — câu đùa dịch chính xác vẫn có thể không gây cười → TRUE."
        },
        {
          "type": "tfng",
          "q": "Explaining a pun in a footnote makes it funnier.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"rather like describing a sneeze\" — chú thích giải thích chơi chữ giống mô tả cái hắt hơi, không buồn cười → FALSE."
        },
        {
          "type": "tfng",
          "q": "Physical comedy is older than wordplay in every culture.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"Physical timing\" — bài nói hài hình thể vượt biên giới, không bàn tuổi đời so với chơi chữ nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Good translators may replace a lost pun with a different joke.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"replacing the lost pun\" — dịch giả giỏi thay chơi chữ mất bằng câu đùa khác tương đương → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why do puns collapse in translation?",
          "options": [
            "They are too long in every case.",
            "The target language may use different words for the two meanings.",
            "Audiences dislike jokes at all times.",
            "Translators are lazy for everyone involved."
          ],
          "answer": 1,
          "explain": "Bằng chứng: \"uses two different words\" — hai nghĩa của một từ tiếng Anh tách thành hai từ khác nhau. Phương án (A) sai vì độ dài không phải vấn đề; phương án (C) cũng không khớp vì khán giả vẫn thích cười."
        },
        {
          "type": "mcq",
          "q": "What choice faces translators of cultural references?",
          "options": [
            "Delete every joke in every case.",
            "Add music at all times.",
            "Keep the reference or adapt it.",
            "Change the language of the audience."
          ],
          "answer": 2,
          "explain": "Dấu hiệu: \"keep the reference and risk silence\" — giữ tham chiếu văn hóa hay thích ứng đều có rủi ro. Phương án (A) sai vì xóa mọi câu đùa không phải lựa chọn nêu ra; phương án (B) cũng không khớp vì âm nhạc không liên quan."
        },
        {
          "type": "mcq",
          "q": "What kind of humour travels best?",
          "options": [
            "Situation and embarrassment.",
            "Footnotes in every case.",
            "School rituals at all times.",
            "Television presenters for everyone involved."
          ],
          "answer": 0,
          "explain": "Mốc chính: \"What travels best is situation\" — tình huống, xấu hổ, hiểu lầm đi xa tốt nhất. Phương án (B) sai vì chú thích giết chết tiếng cười; phương án (C) cũng không khớp vì nghi lễ trường học thuộc tham chiếu văn hóa."
        },
        {
          "type": "mcq",
          "q": "What can a good translator rebuild?",
          "options": [
            "The exact words in every case.",
            "The original audience at all times.",
            "The banana skin for everyone involved.",
            "The effect, with local materials."
          ],
          "answer": 3,
          "explain": "Liên quan: \"rebuild the effect with local materials\" — dịch giả tái tạo hiệu ứng cười bằng chất liệu địa phương. Phương án (A) sai vì dịch từng chữ bị phủ nhận; phương án (B) cũng không khớp vì khán giả gốc không thể tái tạo."
        }
      ]
    },
    {
      "id": "why-we-lose-our-keys",
      "title": "Why We Keep Losing Our Keys",
      "topic": "science",
      "level": "B1",
      "emoji": "🔑",
      "summaryVi": "Bài viết giải thích vì sao ta hay để quên chìa khóa khi làm việc theo thói quen, và gợi ý những thói quen nhỏ giúp tìm đồ nhanh hơn.",
      "summaryEn": "Keys disappear when we put them down without thinking; a fixed place by the door and a moment of attention can save a daily search.",
      "text": "Almost everyone has searched the whole flat for a set of keys that was in a coat pocket all along. The problem is rarely a bad memory. More often, we put the keys down while our attention is somewhere else, thinking about dinner, a message, or the next thing on our list.\n\nDaily routines make this worse. When an action becomes automatic, the brain stops recording the details. You walk in, drop your bag, answer the phone, and the keys land on a chair, a shelf, or the bathroom sink. Later, you remember arriving home, but not the small movement of your hand.\n\nA simple habit can break the pattern. Choose one fixed place near the entrance, such as a hook by the door or a small bowl on a table. Always put the keys there, even when you are in a hurry. Saying the words quietly to yourself, keys on the hook, also helps your attention notice the action.\n\nThe same trick works for glasses, wallets, and phones. One home for each object sounds boring, yet boredom is exactly the point, because a predictable place needs no memory at all. When everything has a place, searching becomes checking, and checking takes seconds rather than minutes.\n\nIf the keys still disappear, retrace your steps calmly instead of searching everywhere at random. Think about what you did first, second, and third after coming in. Most lost keys are found within a few steps of the door, exactly where a distracted hand left them.",
      "keywords": [
        "attention",
        "routine",
        "memory",
        "hook",
        "habit",
        "distracted",
        "search",
        "entrance",
        "automatic",
        "notice"
      ],
      "questions": [
        {
          "type": "tfng",
          "q": "People lose keys mainly because their memory is bad.",
          "answer": "FALSE",
          "explain": "Căn cứ: \"The problem is rarely a bad memory\" — nguyên nhân hiếm khi là trí nhớ kém mà là thiếu chú ý → FALSE."
        },
        {
          "type": "tfng",
          "q": "Automatic routines can stop the brain recording details.",
          "answer": "TRUE",
          "explain": "Trích dẫn: \"the brain stops recording the details\" — khi hành động thành tự động, não không ghi lại chi tiết → TRUE."
        },
        {
          "type": "tfng",
          "q": "A hook by the door is the most popular solution in the country.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"such as a hook by the door\" — bài chỉ gợi ý móc treo như một ví dụ, không nói mức độ phổ biến nên không đủ căn cứ → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "Saying the action aloud can help you notice it.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"helps your attention notice the action\" — nói thầm việc mình làm giúp sự chú ý ghi nhận hành động → TRUE."
        },
        {
          "type": "mcq",
          "q": "Where do keys often end up, according to the text?",
          "options": [
            "In a locked drawer in every case.",
            "Inside the front door at all times.",
            "Under the bed for everyone involved.",
            "On a chair, a shelf, or the sink."
          ],
          "answer": 3,
          "explain": "Bằng chứng: \"the keys land on a chair, a shelf, or the bathroom sink\" — chìa khóa thường rơi vào những chỗ ngẫu nhiên khi ta mất tập trung. Phương án (A) sai vì ngăn kéo khóa không được nhắc; phương án (B) cũng không khớp vì bài không nói chìa khóa nằm trong cửa."
        },
        {
          "type": "mcq",
          "q": "What habit does the writer suggest?",
          "options": [
            "Carrying two sets of keys in every case.",
            "Always using one fixed place near the entrance.",
            "Keeping keys in a coat pocket at all times.",
            "Hiding keys outside the house for everyone involved."
          ],
          "answer": 1,
          "explain": "Dấu hiệu: \"Choose one fixed place near the entrance\" — một vị trí cố định gần lối vào giúp phá vỡ thói quen vô thức. Phương án (A) sai vì mang hai bộ chìa khóa không phải gợi ý trong bài; phương án (C) cũng không khớp vì để trong túi áo chính là tình huống gây rắc rối."
        },
        {
          "type": "mcq",
          "q": "What should you do first when keys disappear?",
          "options": [
            "Search every room at random.",
            "Buy a new lock at all times.",
            "Retrace your steps calmly.",
            "Call a friend for help for everyone involved."
          ],
          "answer": 2,
          "explain": "Mốc chính: \"retrace your steps calmly\" — đi lại các bước đã làm bình tĩnh hơn là lục tung mọi nơi. Phương án (A) sai vì lục ngẫu nhiên là điều bài khuyên tránh; phương án (B) cũng không khớp vì thay khóa mới không được đề cập."
        },
        {
          "type": "mcq",
          "q": "Where are most lost keys found?",
          "options": [
            "Within a few steps of the door.",
            "At the office in every case.",
            "In a neighbour's flat at all times.",
            "Inside a shopping bag for everyone involved."
          ],
          "answer": 0,
          "explain": "Liên quan: \"found within a few steps of the door\" — hầu hết chìa khóa nằm gần cửa, nơi bàn tay đãng trí đặt xuống. Phương án (B) sai vì văn phòng không phải nơi được nhắc; phương án (C) cũng không khớp vì nhà hàng xóm không xuất hiện trong bài."
        }
      ]
    },
    {
      "id": "why-we-love-lists",
      "title": "Why We Love Lists",
      "topic": "media",
      "level": "B2",
      "emoji": "📝",
      "summaryVi": "Bài tạp chí bàn về sức hút của các danh sách mười mục, cách chúng đơn giản hóa thế giới và điều chúng bỏ sót.",
      "summaryEn": "Top-ten lists promise order in a messy world and are easy to share, but the writer warns that their neat ranking often hides judgement and complexity.",
      "text": "Open any magazine or website and you will soon meet a list: ten films to see, seven habits of happy people, five mistakes every learner makes. The form is so familiar that we rarely ask why it works. Yet the popularity of lists tells us something about both readers and the media that feeds them.\n\nA list promises order. Faced with a complicated subject, the reader is offered a small number of items, arranged as if the world itself were tidy. Numbers create a feeling of completeness, even when the selection is arbitrary. To say that there are ten reasons sounds more authoritative than admitting that there are several, overlapping and hard to separate.\n\nLists are also easy to share and easy to argue with. A reader can agree with number three, reject number seven, and pass the whole thing to a friend in seconds. Editors know this, whereas a long essay asks for patience before it rewards attention. In a crowded media market, the list is a reliable way to win a click without demanding much time.\n\nThe cost is simplification. Ranking forces unlike things into a single scale, as if a film, a habit, or a city could be measured by one hidden ruler. What falls outside the chosen criteria disappears, and the judgement behind the selection is rarely explained. A list can therefore feel informative while teaching very little.\n\nWriters feel the pressure as well. A thoughtful article that admits uncertainty may be read by fewer people than a confident list of seven secrets, even when the article is more honest. Over time, this rewards certainty over accuracy and teaches readers to expect simple answers to questions that deserve slower treatment. The list is not the villain, but the incentives around it deserve scrutiny.\n\nNone of this means lists are worthless. A good one can be a map for beginners, provided it admits that it is only a starting point. The trouble begins when the map is mistaken for the territory, and ten neat items replace the messy thinking they were meant to introduce.",
      "keywords": [
        "ranking",
        "simplify",
        "judgement",
        "complexity",
        "criteria",
        "share",
        "authority",
        "magazine",
        "website",
        "habits"
      , "arbitrary"],
      "questions": [
        {
          "type": "tfng",
          "q": "Numbers in a list can create a false feeling of completeness.",
          "answer": "TRUE",
          "explain": "Căn cứ: \"Numbers create a feeling of completeness\" — con số tạo cảm giác đầy đủ dù lựa chọn tùy ý → TRUE."
        },
        {
          "type": "tfng",
          "q": "Editors dislike lists because they are hard to share.",
          "answer": "FALSE",
          "explain": "Trích dẫn: \"easy to share and easy to argue with\" — danh sách dễ chia sẻ nên biên tập viên ưa dùng → FALSE."
        },
        {
          "type": "tfng",
          "q": "Film lists are more popular than habit lists.",
          "answer": "NOT GIVEN",
          "explain": "Chỗ này: \"ten films to see, seven habits\" — bài chỉ liệt kê ví dụ, không so sánh mức phổ biến nên không kết luận được → NOT GIVEN."
        },
        {
          "type": "tfng",
          "q": "A good list can help beginners if it is treated as a starting point.",
          "answer": "TRUE",
          "explain": "Cụ thể: \"a map for beginners\" — danh sách tốt là bản đồ cho người mới nếu chỉ coi là điểm bắt đầu → TRUE."
        },
        {
          "type": "mcq",
          "q": "Why does saying ten reasons sound authoritative?",
          "options": [
            "It suggests completeness and order.",
            "Ten is a scientific number in every case.",
            "Readers count carefully at all times.",
            "Editors check every list for everyone involved."
          ],
          "answer": 0,
          "explain": "Bằng chứng: \"sounds more authoritative\" — mười lý do nghe có thẩm quyền hơn vài lý do chồng chéo. Phương án (B) sai vì mười không phải con số khoa học trong bài; phương án (C) cũng không khớp vì người đọc không đếm kỹ."
        },
        {
          "type": "mcq",
          "q": "What makes lists attractive to editors?",
          "options": [
            "They demand long essays in every case.",
            "They avoid all argument at all times.",
            "They are hard to pass on for everyone involved.",
            "They win attention without much time."
          ],
          "answer": 3,
          "explain": "Dấu hiệu: \"win a click without demanding much time\" — danh sách thu hút lượt bấm mà không đòi nhiều thời gian. Phương án (A) sai vì bài luận dài mới đòi kiên nhẫn; phương án (B) cũng không khớp vì danh sách dễ gây tranh luận."
        },
        {
          "type": "mcq",
          "q": "What is the main cost of ranking?",
          "options": [
            "It uses too many numbers in every case.",
            "It forces unlike things onto one scale.",
            "It makes magazines longer at all times.",
            "It hides the title for everyone involved."
          ],
          "answer": 1,
          "explain": "Mốc chính: \"forces unlike things into a single scale\" — xếp hạng ép những thứ khác nhau vào một thang đo duy nhất. Phương án (A) sai vì số lượng con số không phải vấn đề chính; phương án (C) cũng không khớp vì tạp chí dài hơn không được nhắc."
        },
        {
          "type": "mcq",
          "q": "When does trouble begin, in the writer's view?",
          "options": [
            "When beginners read lists in every case.",
            "When editors share lists at all times.",
            "When the map is mistaken for the territory.",
            "When readers argue for everyone involved."
          ],
          "answer": 2,
          "explain": "Liên quan: \"the map is mistaken for the territory\" — rắc rối khi bản đồ bị nhầm thành vùng đất thật. Phương án (A) sai vì người mới đọc danh sách là điều tốt; phương án (B) cũng không khớp vì tranh luận là một phần sức hút."
        }
      ]
    },
  );
})(typeof self !== 'undefined' ? self : this);
