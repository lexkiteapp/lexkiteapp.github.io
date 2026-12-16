/* Bài đọc bổ sung (Muse viết, đã qua kiểm máy + soát tay + Claude): 10 bài B1 + 10 bài B2. Nạp SAU more.js – nối thêm vào mảng READINGS, không ghi đè. */
(function (g) {
  const list = g.READINGS || (g.READINGS = []);
  list.push(
    /* ===================== Muse – thử nghiệm chữ (20 bài, đã qua kiem-tra + đọc mẫu) ===================== */
    {
      "emoji": "🌾",
      "id": "ancient-grains-revival",
      "keywords": [
        "varieties",
        "yields",
        "resilient",
        "genetic",
        "fibre",
        "harvests",
        "luxury",
        "gluten",
        "dependent",
        "dominant"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "FALSE",
          "explain": "Ý \"Ancient grains are safe for people…\": Bài viết nói ngược lại: \"most still contain gluten, so they are unsuitable for people who must avoid it\" → FALSE.",
          "q": "Ancient grains are safe for people who must avoid gluten.",
          "type": "tfng"
        },
        {
          "answer": "TRUE",
          "explain": "Ý \"Older grain varieties usually produce smaller…\": Bài viết khẳng định \"Older varieties usually produce smaller harvests\", vì vậy nông dân cần giá bán cao hơn → TRUE.",
          "q": "Older grain varieties usually produce smaller harvests than modern ones.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Spelt bread is the best-selling ancient…\": Bài chỉ liệt kê các loại hạt \"spelt, einkorn, emmer, sorghum, millet\" mà không nói loại nào bán chạy nhất ở nước nào, nên không kết luận được → NOT GIVEN.",
          "q": "Spelt bread is the best-selling ancient grain product in most countries.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"It can slow the spread of disease\" là đáp án đúng (B) vì ruộng có \"more genetic variety, which can slow the spread of disease\". A sai vì bài không nhắc tốc độ thu hoạch; C sai vì chịu hạn tốt hơn không có nghĩa là không cần nước; D sai vì vị bùi béo được nhắc riêng, không phải nhờ đa dạng gen.",
          "options": [
            "It makes harvesting faster.",
            "It can slow the spread of disease.",
            "It removes the need for water.",
            "It makes grains taste sweeter."
          ],
          "q": "Why can genetic variety in a field be useful?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"A useful correction alongside modern grains\" là đáp án đúng (D) vì \"a useful correction rather than a revolution\", các giống cổ nên tồn tại bên cạnh giống chủ đạo. A sai vì bỏ ngũ cốc hiện đại sẽ tạo vấn đề mới; B sai vì chúng có giá trị thật về hương vị và sức chống chịu; C sai vì đa dạng hóa làm hệ thống lương thực \"probably safer\".",
          "options": [
            "A revolution that should replace modern grains.",
            "A fashion with no real value.",
            "A danger to the food supply.",
            "A useful correction alongside modern grains."
          ],
          "q": "How does the writer describe the revival overall?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Bakers like the colour and texture that older grains give to bread.",
          "answer": "TRUE",
          "explain": "Ý \"Bakers like the colour and texture…\": bài viết nêu rõ \"Bakers also value the deeper colour and chewier texture these grains give to loaves\", tức thợ làm bánh đánh giá cao màu và độ dai mà các loại hạt này mang lại → TRUE"
        },
        {
          "type": "mcq",
          "q": "In the first paragraph, the word 'resilient' is closest in meaning to…",
          "options": [
            "able to recover from problems",
            "cheap to produce in large amounts",
            "popular with younger shoppers",
            "controlled by a few companies"
          ],
          "answer": 0,
          "explain": "\"able to recover from problems\" là đáp án đúng (A) vì trong cụm \"how resilient our food supply really is\", bài sau đó giải thích đa dạng giống \"spreads risk\" và giúp hệ thống \"probably safer when weather, disease or markets turn against a single favourite\" – tức là chịu được và hồi phục sau biến cố. B sai vì bài nói hạt cổ đắt hơn, không bàn chuyện sản xuất rẻ; C sai vì bài không nói về nhóm người mua trẻ; D sai vì bài không nhắc chuyện một vài công ty kiểm soát nguồn lương thực."
        },
        {
          "type": "mcq",
          "q": "Why might products made from ancient grains remain a luxury?",
          "options": [
            "Most shops refuse to sell them.",
            "They spoil faster than modern grains.",
            "Supply is small and processing costly.",
            "Governments add special taxes to them."
          ],
          "answer": 2,
          "explain": "\"Supply is small and processing costly.\" là đáp án đúng (C) vì bài viết nói \"Supply is limited, processing equipment is designed for standard grains\", nên sản phẩm \"often cost considerably more than ordinary bread or pasta\". A sai vì bài mở đầu cho biết chúng đang được bày bán \"In many bakeries and health-food shops\"; B sai vì bài không nói hạt cổ nhanh hỏng; D sai vì bài không hề nhắc tới thuế."
        }
      ],
      "summaryVi": "Các loại ngũ cốc cổ như spelt hay millet đang trở lại nhờ hương vị và khả năng chịu hạn, nhưng năng suất thấp và giá cao khiến chúng khó phổ biến rộng.",
      "summaryEn": "Older grain varieties are returning for their flavour and toughness, but low harvests and high costs keep them a niche choice that adds useful variety to the food system.",
      "text": "In many bakeries and health-food shops, breads and cereals now advertise grains with unfamiliar names: spelt, einkorn, emmer, sorghum, millet. These are sometimes grouped together as ancient grains, varieties that were farmed for centuries before modern wheat, bred for high yields, came to dominate fields and shelves. Their return is partly about taste and fashion, but it also raises serious questions about how resilient our food supply really is.\n\nFarmers who grow older varieties often praise their toughness. Some cope better with poor soil or dry conditions, and because they were never bred to be identical, a field of them contains more genetic variety, which can slow the spread of disease. For eaters, the attraction is flavour: many people find these grains nuttier and more satisfying than the neutral taste of highly refined flour, and they tend to contain more fibre. Bakers also value the deeper colour and chewier texture these grains give to loaves, qualities that industrial flour rarely provides on its own.\n\nThere are, however, practical obstacles. Older varieties usually produce smaller harvests, so farmers need higher prices to make growing them worthwhile. Supply is limited, processing equipment is designed for standard grains, and the final products often cost considerably more than ordinary bread or pasta. What begins as an interesting choice for curious shoppers can therefore remain a luxury that most families rarely buy.\n\nHealth claims also need care. Ancient grains are not automatically healthier simply because they are old, and most still contain gluten, so they are unsuitable for people who must avoid it. Their value lies less in magic nutrients than in variety itself: eating a wider range of grains, like growing a wider range, spreads risk and makes both diets and farms less dependent on a single crop.\n\nThe revival is therefore best understood as a useful correction rather than a revolution. Modern grains feed enormous numbers of people efficiently, and abandoning them would create new problems. But a food system with room for older varieties alongside the dominant ones is more interesting to eat from, and probably safer when weather, disease or markets turn against a single favourite.",
      "title": "The Return of Ancient Grains",
      "topic": "food"
    },
    {
      "emoji": "🌳",
      "id": "city-trees-heat",
      "keywords": [
        "shade",
        "absorb",
        "vapour",
        "mature",
        "reflective",
        "species",
        "prune",
        "pedestrians",
        "pavements",
        "avenue"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Trees cool the air partly by…\": Bài viết nói rõ cơ chế thứ hai: \"trees release water vapour through their leaves\" và quá trình này lấy nhiệt từ không khí → TRUE.",
          "q": "Trees cool the air partly by releasing water vapour through their leaves.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Reflective pavements also clean the air…\": Bài viết nói ngược lại: \"reflective surfaces do nothing to clean the air or provide homes for birds and insects\" → FALSE.",
          "q": "Reflective pavements also clean the air and provide homes for insects.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"City residents are willing to pay…\": Bài chỉ nói thành phố phải chi tiền chăm cây: \"a city that plants thousands of trees must also pay people to prune and inspect them\", không hề nói người dân có sẵn sàng đóng thuế cao hơn hay không → NOT GIVEN.",
          "q": "City residents are willing to pay higher taxes to plant more trees.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"Because buildings and roads store heat and release it slowly\" là đáp án đúng (B) vì bài viết: \"buildings and roads absorb heat during the day and release it slowly at night\". A sai vì bài không nêu mật độ dân là nguyên nhân; C sai vì bài không nhắc lượng mưa; D sai vì bài không nói gió bị chặn hoàn toàn.",
          "options": [
            "Because more people live and work there.",
            "Because buildings and roads store heat and release it slowly.",
            "Because there is less rain in cities.",
            "Because tall buildings block the wind completely."
          ],
          "q": "Why do cities tend to be warmer than the countryside around them?",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"Trees work best as part of a wider plan\" là đáp án đúng (C) vì \"most planners now treat trees as one tool among several rather than a complete solution\". A sai vì \"Trees cannot rescue a badly planned city on their own\"; B sai vì bài khuyên kết hợp các giải pháp chứ không thay thế cây; D sai vì cây là \"among the cheapest forms of comfort a city can buy\".",
          "options": [
            "Trees alone can solve the problem of hot cities.",
            "Reflective surfaces should replace trees everywhere.",
            "Trees work best as part of a wider plan.",
            "Planting trees is too expensive for most cities."
          ],
          "q": "What is the writer's overall conclusion?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Reflective roofs and pavements take many years to install.",
          "answer": "FALSE",
          "explain": "Ý \"Reflective roofs and pavements take many…\": bài viết nói ngược lại, bề mặt phản quang \"can be installed quickly where there is no room to plant\"; chính cây xanh mới là thứ \"need years to grow large enough to matter\" → FALSE"
        },
        {
          "type": "mcq",
          "q": "In paragraph 4, 'neglected' branches are branches that…",
          "options": [
            "grow too close to houses",
            "nobody looks after properly",
            "belong to very young trees",
            "have been cut by planners"
          ],
          "answer": 1,
          "explain": "\"nobody looks after properly\" là đáp án đúng (B) vì thành phố phải \"pay people to prune and inspect them, because neglected branches can become dangerous in storms\" – cành bị bỏ mặc là cành không ai cắt tỉa, kiểm tra. A sai vì bài không nói cành mọc sát nhà; C sai vì bài nói cây non cần tưới nước, không liên quan tới cành nguy hiểm; D sai vì cành đã được cắt tỉa thì ngược nghĩa với \"neglected\"."
        },
        {
          "type": "mcq",
          "q": "Which problem with young trees does the text mention?",
          "options": [
            "They block light from shop windows.",
            "They attract too many noisy birds.",
            "They make streets darker at night.",
            "They need watering in dry summers."
          ],
          "answer": 3,
          "explain": "\"They need watering in dry summers.\" là đáp án đúng (D) vì bài viết nói \"Young trees need regular watering, especially during dry summers\". A sai vì bài không nhắc cửa hàng hay cửa sổ; B sai vì bài không nói cây thu hút chim gây ồn, trái lại nơi ở cho chim là lợi ích mà bề mặt phản quang không có (\"do nothing to clean the air or provide homes for birds and insects\"); C sai vì bài không nói cây làm đường tối hơn vào ban đêm."
        }
      ],
      "summaryVi": "Cây xanh giúp làm mát đường phố nhờ bóng râm và hơi nước từ lá, nhưng cần nước, không gian và chăm sóc; bài viết cân nhắc cây cùng các giải pháp khác.",
      "summaryEn": "Trees help cool hot streets and bring several benefits at once, yet they need space, time and care, so planners use them alongside other cooling methods.",
      "text": "On a hot afternoon, two streets in the same city can feel completely different. One is lined with tall trees and busy with people walking in the shade, whereas the other, covered in dark asphalt and glass, seems to push people indoors. Cities tend to be warmer than the countryside around them because buildings and roads absorb heat during the day and release it slowly at night. As summers grow hotter, many city governments are asking whether planting more trees is a serious answer or simply a pleasant decoration.\n\nTrees cool their surroundings in two main ways. First, their leaves block sunlight, so pavements and walls below them stay cooler and store less heat. Second, trees release water vapour through their leaves, a process that uses heat from the air in much the same way as sweating cools the body. A single tree cannot change the weather, but a whole avenue of mature trees can make a street noticeably more comfortable for the people who use it every day.\n\nShade is not the only option. Light-coloured roofs and pavements reflect sunlight instead of absorbing it, and they can be installed quickly where there is no room to plant. However, reflective surfaces do nothing to clean the air or provide homes for birds and insects, and the reflected light can be uncomfortable for pedestrians at street level. Trees, by contrast, offer several benefits at once, although they need years to grow large enough to matter.\n\nThere are real limits. Young trees need regular watering, especially during dry summers, and their roots can damage pavements or underground pipes if the wrong species is chosen. Space is also precious: a wide tree pit may compete with cycle lanes, bus stops or underground cables. In addition, a city that plants thousands of trees must also pay people to prune and inspect them, because neglected branches can become dangerous in storms.\n\nFor these reasons, most planners now treat trees as one tool among several rather than a complete solution. The strongest results usually come from combining shade where people walk and wait, reflective materials on roofs, and buildings designed to stay cool without constant air conditioning. Trees cannot rescue a badly planned city on their own, but planted in the right places and cared for properly, they are among the cheapest forms of comfort a city can buy.",
      "title": "Can Trees Cool Our Cities?",
      "topic": "environment"
    },
    {
      "emoji": "🎶",
      "id": "community-choir",
      "keywords": [
        "audition",
        "rehearsal",
        "stressed",
        "conductor",
        "experience",
        "audience",
        "charities",
        "friendship",
        "members",
        "perform"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"New members usually do not have…\": Bài viết nói: \"most of them do not ask new members to audition\" – hầu hết các dàn hợp xướng không yêu cầu thành viên mới thử giọng → TRUE.",
          "q": "New members usually do not have to audition to join a community choir.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"New singers need to read music…\": Bài viết nói ngược lại: nhạc trưởng dạy từng phần thật chậm \"so nobody needs to read music well\" – không ai cần đọc nhạc giỏi → FALSE.",
          "q": "New singers need to read music well before they join.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Community choirs are more popular with…\": Bài chỉ nói các nhóm này chào đón mọi người yêu ca hát: \"these groups welcome anyone who enjoys singing\", không hề nhắc tỉ lệ nam nữ trong dàn hợp xướng nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Community choirs are more popular with women than with men.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"To meet people\" là đáp án đúng (B) vì bài viết: \"Others have moved to a new area and want to meet people\". A sai vì bài nói tham gia dàn hợp xướng \"is not about becoming a star\". C sai vì các buổi biểu diễn chỉ đôi khi gây quỹ cho tổ chức từ thiện, không phải để thành viên kiếm tiền. D sai vì bài nói không ai cần đọc nhạc giỏi.",
          "options": [
            "To become famous singers.",
            "To meet people.",
            "To earn money from concerts.",
            "To learn to read music."
          ],
          "q": "Why do some people join a choir after moving to a new area?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"New singers sit next to someone with more experience\" là đáp án đúng (D) vì bài viết: \"new singers usually sit next to someone with more experience\". A sai vì người mới chỉ ngồi hát cùng nhóm, không biểu diễn một mình. B sai vì hầu hết các nhóm \"do not ask new members to audition\" nên không có kiểm tra giọng. C sai vì bài không nhắc việc thành viên phải mang sách nhạc.",
          "options": [
            "New singers perform alone in front of the group.",
            "The conductor tests every new voice.",
            "Members must bring their own music books.",
            "New singers sit next to someone with more experience."
          ],
          "q": "What happens at a first rehearsal?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Most community choirs rehearse on Friday evenings.",
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most community choirs rehearse on Friday…\": bài chỉ nói dàn hợp xướng là \"one evening a week that belongs to you\" mà không cho biết buổi tập rơi vào ngày nào trong tuần → NOT GIVEN"
        },
        {
          "type": "mcq",
          "q": "Why is it easy to start conversations during the break?",
          "options": [
            "The conductor introduces everyone.",
            "Members sit in small groups.",
            "Everyone is learning the same songs.",
            "Drinks are served after each song."
          ],
          "answer": 2,
          "explain": "\"Everyone is learning the same songs.\" là đáp án đúng (C) vì bài viết nói \"Because everyone is learning the same songs, it is easy to start conversations during the break.\" A sai vì nhạc trưởng chỉ \"teaches each part of the song slowly\", không giới thiệu mọi người; B sai vì bài chỉ nói người mới ngồi cạnh người có kinh nghiệm, không nói ngồi theo nhóm nhỏ; D sai vì bài không nhắc đồ uống."
        },
        {
          "type": "mcq",
          "q": "What can we infer about the choirs' public concerts?",
          "options": [
            "They are friendly, informal events.",
            "They are mostly for paid audiences.",
            "They take place every single week.",
            "They are judged by music teachers."
          ],
          "answer": 0,
          "explain": "\"They are friendly, informal events.\" là đáp án đúng (A) vì bài viết cho biết \"The concerts are usually relaxed, and the audience is often made up of friends and family\", nên đây là những buổi diễn thân mật, không trang trọng. B sai vì khán giả chủ yếu là bạn bè, người thân, không nói bán vé; C sai vì các dàn chỉ \"perform in public a few times a year\"; D sai vì bài không nhắc giám khảo hay giáo viên chấm."
        }
      ],
      "summaryVi": "Dàn hợp xướng cộng đồng chào đón mọi người yêu ca hát, không cần thử giọng; bài viết kể về buổi tập đầu tiên và những buổi biểu diễn.",
      "summaryEn": "Community choirs welcome singers of any ability, offering friendship, relaxed concerts and a weekly break that many members come to love.",
      "text": "You do not need a perfect voice to join a community choir. In many towns, these groups welcome anyone who enjoys singing, and most of them do not ask new members to audition. You simply come to a rehearsal, find a seat, and join in.\n\nPeople join for different reasons. Some sang at school and miss it. Others have moved to a new area and want to meet people. Singing together also makes many people feel happier and less stressed after a long day at work. Because everyone is learning the same songs, it is easy to start conversations during the break.\n\nAt a first rehearsal, new singers usually sit next to someone with more experience. The conductor teaches each part of the song slowly, so nobody needs to read music well. Mistakes are normal, and nobody minds. By the end of the evening, the group can often sing a whole song together, which feels surprisingly good.\n\nMost choirs perform in public a few times a year, in a local hall, a church, or even a shopping centre. The concerts are usually relaxed, and the audience is often made up of friends and family. Some choirs also sing to raise money for local charities.\n\nJoining a choir is not about becoming a star. It is about music, friendship, and one evening a week that belongs to you. For many members, rehearsal night quickly becomes the best night of the week.",
      "title": "Why People Join a Community Choir",
      "topic": "culture"
    },
    {
      "emoji": "🚲",
      "id": "cycling-to-work",
      "keywords": [
        "traffic",
        "crowded",
        "exercise",
        "pollution",
        "dangerous",
        "sweaty",
        "employers",
        "salary",
        "cycle lanes",
        "stressful"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Cycling is often faster than driving…\": Bài viết nói rõ: \"for short journeys in a city it is often faster than driving\" – với quãng đường ngắn trong thành phố, đạp xe thường nhanh hơn lái ô tô → TRUE.",
          "q": "Cycling is often faster than driving for short journeys in a city.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"People who cycle to work usually…\": Bài viết nói ngược lại: người đạp xe đến nơi làm việc \"feeling awake rather than sleepy\" – tỉnh táo chứ không buồn ngủ → FALSE.",
          "q": "People who cycle to work usually arrive feeling sleepy.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Cycling is safer in small towns…\": Bài chỉ nói một số con đường cảm thấy nguy hiểm vì xe chạy nhanh: \"some roads feel dangerous because of fast cars\", không hề so sánh độ an toàn giữa thị trấn nhỏ và thành phố lớn nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Cycling is safer in small towns than in big cities.",
          "type": "tfng"
        },
        {
          "answer": 3,
          "explain": "\"Bikes being stolen from offices\" là đáp án đúng (D) vì bài không hề nhắc việc xe đạp bị trộm ở văn phòng. A được nhắc: \"Rain and cold wind can make the ride unpleasant\". B được nhắc: \"some roads feel dangerous because of fast cars\". C được nhắc: \"Arriving hot and sweaty is another worry\".",
          "options": [
            "Rain and cold wind.",
            "Fast cars on some roads.",
            "Arriving hot and sweaty.",
            "Bikes being stolen from offices."
          ],
          "q": "Which of these is NOT mentioned as a problem with cycling to work?",
          "type": "mcq"
        },
        {
          "answer": 0,
          "explain": "\"By taking small payments from their salary each month\" là đáp án đúng (A) vì bài viết: các công ty giúp nhân viên mua xe \"by taking small payments from their salary each month\". B sai vì bài không nói công ty tặng xe miễn phí. C sai vì xây làn đường xe đạp là việc của thành phố: \"Cities help too, when they build cycle lanes\". D sai vì bài không nhắc việc cho mượn xe vào cuối tuần.",
          "options": [
            "By taking small payments from their salary each month.",
            "By giving every worker a free bike.",
            "By paying for new cycle lanes.",
            "By lending bikes to workers at weekends."
          ],
          "q": "How do some companies help workers buy a bike?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Cycling to work costs very little once you own a bike.",
          "answer": "TRUE",
          "explain": "Ý \"Cycling to work costs very little…\": bài viết nói \"It costs very little once you have a bike\" → TRUE"
        },
        {
          "type": "mcq",
          "q": "What kind of cycle lanes does the text say help cyclists?",
          "options": [
            "Lanes painted in bright colours",
            "Lanes shared with buses and taxis",
            "Lanes that run through city parks",
            "Lanes that are separate from traffic"
          ],
          "answer": 3,
          "explain": "\"Lanes that are separate from traffic\" là đáp án đúng (D) vì bài viết nói thành phố giúp được \"when they build cycle lanes that are separate from traffic\". A sai vì bài không nhắc màu sơn; B sai vì làn chung với xe buýt trái với ý tách khỏi dòng xe; C sai vì bài không nói về công viên."
        },
        {
          "type": "mcq",
          "q": "The writer suggests that cycling to work suits people best when they…",
          "options": [
            "work in very large offices",
            "live a few kilometres from work",
            "have to wear smart clothes daily",
            "live in cities with little rain"
          ],
          "answer": 1,
          "explain": "\"live a few kilometres from work\" là đáp án đúng (B) vì câu kết nói \"for people who live a few kilometres from work, it can turn a stressful journey into the best part of the day\". A sai vì bài không nói tới quy mô văn phòng; C sai vì phải mặc đồ lịch sự lại là một nỗi lo, người đến nơi \"hot and sweaty\"; D sai vì bài nói nhiều người vẫn đạp xe \"even in cities where it often rains\"."
        }
      ],
      "summaryVi": "Đạp xe đi làm tốt cho sức khỏe và rẻ, nhưng mưa gió, an toàn và chỗ tắm rửa ở nơi làm việc là những vấn đề cần giải quyết.",
      "summaryEn": "Riding a bike to work is cheap, healthy and clean, and with support from employers and cities it can make the daily journey far less stressful.",
      "text": "For many people, the journey to work is the worst part of the day. Traffic is slow, buses are crowded, and parking is expensive. Cycling offers a different way to travel, and more people are choosing it, even in cities where it often rains.\n\nThe benefits are clear. Cycling is good exercise, so riders arrive at work feeling awake rather than sleepy. It costs very little once you have a bike, and for short journeys in a city it is often faster than driving. It also produces no pollution, which matters to many younger workers.\n\nOf course, there are problems. Rain and cold wind can make the ride unpleasant, and some roads feel dangerous because of fast cars. Arriving hot and sweaty is another worry, especially for people who must wear smart clothes in meetings.\n\nEmployers can help. A safe place to lock bikes, a shower, and somewhere to change clothes make cycling much easier. Some companies also help workers buy a bike by taking small payments from their salary each month. Cities help too, when they build cycle lanes that are separate from traffic.\n\nCycling will not suit every journey or every person. But for people who live a few kilometres from work, it can turn a stressful journey into the best part of the day.",
      "title": "Cycling to Work: Is It Worth It?",
      "topic": "health"
    },
    {
      "emoji": "🐕",
      "id": "day-at-the-vet",
      "keywords": [
        "clinic",
        "patients",
        "overnight",
        "operation",
        "vaccinations",
        "appointments",
        "owners",
        "frightened",
        "nurses",
        "gently"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Anna checks the animals that stayed…\": Bài viết nói rõ: \"Before the first patients come in, she checks the animals that stayed overnight\" – trước khi bệnh nhân đầu tiên đến, cô kiểm tra các con vật ở lại qua đêm → TRUE.",
          "q": "Anna checks the animals that stayed overnight before her first patients arrive.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Anna finds it easy to tell…\": Bài viết nói ngược lại về những cuộc trò chuyện này: \"These conversations are difficult\" – chúng rất khó khăn, không hề dễ dàng → FALSE.",
          "q": "Anna finds it easy to tell owners that their pet may not get better.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Anna decided to become a vet…\": Bài chỉ nói hiện tại cô hiếm khi muốn đổi nghề: \"she rarely wishes for a different job\", không hề kể cô quyết định làm bác sĩ thú y từ khi nào hay vì sao nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Anna decided to become a vet when she was a child.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"A rabbit with sore teeth\" là đáp án đúng (B) vì bài viết: cô \"checks a rabbit with sore teeth\" vào buổi sáng. A sai vì bài không nhắc con ngựa nào. C sai vì bài không nhắc chim gãy cánh. D sai vì con vật không chịu ăn trong bài là một con mèo: \"A cat that would not eat is eating again\", không phải cá.",
          "options": [
            "A horse with a sore leg.",
            "A rabbit with sore teeth.",
            "A bird with a broken wing.",
            "A fish that will not eat."
          ],
          "q": "Which animal does Anna treat during the morning?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"Because a pet is like a member of the family\" là đáp án đúng (D) vì bài viết: \"for many people, a pet is a member of the family\" nên chủ nuôi khóc khi thú cưng bệnh nặng. A sai vì bài không nhắc chi phí điều trị. B sai vì Anna giải thích các lựa chọn \"clearly and kindly\", tức rõ ràng và nhẹ nhàng. C sai vì bài không nói chủ nuôi phải chờ lâu.",
          "options": [
            "Because treatment at the clinic is expensive.",
            "Because Anna speaks to them unkindly.",
            "Because they have to wait a long time.",
            "Because a pet is like a member of the family."
          ],
          "q": "Why do owners often cry, according to the text?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Anna does not like teaching young nurses.",
          "answer": "FALSE",
          "explain": "Ý \"Anna does not like teaching young…\": bài viết nói ngược lại: \"Anna also enjoys teaching young nurses how to hold animals gently\" → FALSE"
        },
        {
          "type": "mcq",
          "q": "Why has the old dog stayed at the clinic overnight?",
          "options": [
            "It needs medicine twice a day.",
            "It is recovering from an operation.",
            "It has a stone stuck in its paw.",
            "Its owner is away on holiday."
          ],
          "answer": 0,
          "explain": "\"It needs medicine twice a day.\" là đáp án đúng (A) vì bài viết nói đó là \"an old dog that needs medicine twice a day\". B sai vì con đang hồi phục sau phẫu thuật là \"a cat recovering from an operation\"; C sai vì viên sỏi được gắp ra khỏi chân một con chó khác trong buổi sáng; D sai vì bài không nhắc chủ nuôi đi nghỉ."
        },
        {
          "type": "mcq",
          "q": "How does Anna probably feel about her job overall?",
          "options": [
            "She wants to change careers soon.",
            "She finds it too tiring to enjoy.",
            "She feels it is worth the effort.",
            "She prefers paperwork to animals."
          ],
          "answer": 2,
          "explain": "\"She feels it is worth the effort.\" là đáp án đúng (C) vì dù mệt, Anna \"rarely wishes for a different job\" và đây là \"work that feels worth doing\". A sai vì chị hiếm khi muốn đổi nghề; B sai vì mệt mỏi không làm chị hết yêu công việc; D sai vì ghi chép chỉ là việc làm \"Between appointments\", không phải điều chị thích hơn chăm thú."
        }
      ],
      "summaryVi": "Một ngày làm việc của bác sĩ thú y gồm khám chữa cho nhiều con vật, những cuộc trò chuyện khó với chủ nuôi và nhiều khoảnh khắc vui.",
      "summaryEn": "A vet spends a long, varied day treating animals and supporting worried owners, and despite the hard moments she finds the work deeply rewarding.",
      "text": "Anna Lee arrives at her veterinary clinic at eight in the morning. Before the first patients come in, she checks the animals that stayed overnight: a cat recovering from an operation, and an old dog that needs medicine twice a day.\n\nThe morning is busy. She gives vaccinations to puppies, checks a rabbit with sore teeth, and removes a small stone from a dog's paw. Between appointments, she answers phone calls from worried owners and writes notes about each animal.\n\nNot every part of the job is easy. Sometimes Anna must tell an owner that their pet is very ill and may not get better. These conversations are difficult, and she takes time to explain the choices clearly and kindly. Owners often cry, and she understands why: for many people, a pet is a member of the family.\n\nThere are happy moments too. A puppy that was frightened last month now wags its tail when it sees her. A cat that would not eat is eating again. Anna also enjoys teaching young nurses how to hold animals gently and speak to them in a calm voice.\n\nBy the evening, Anna is tired, but she rarely wishes for a different job. Helping animals feel better, and helping their owners worry less, is work that feels worth doing.",
      "title": "A Day at the Vet",
      "topic": "work"
    },
    {
      "emoji": "🔋",
      "id": "fast-charging-batteries",
      "keywords": [
        "manufacturers",
        "chemical",
        "vulnerable",
        "lifespan",
        "accumulates",
        "trade-off",
        "grid",
        "demand",
        "capacity",
        "default"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Devices often slow down charging as…\": Bài viết nói \"devices often charge quickly at first and then slow down as they approach full\" để bảo vệ pin ở giai đoạn nhạy cảm nhất → TRUE.",
          "q": "Devices often slow down charging as the battery approaches full.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Using a fast charger once before…\": Bài viết nói ngược lại: \"Using it occasionally, for example before a trip, is unlikely to ruin a modern battery\" → FALSE.",
          "q": "Using a fast charger once before a trip will probably ruin a modern battery.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Fast charging is more expensive per…\": Bài chỉ nói sạc nhanh đồng loạt \"places heavy demand on the electricity grid\", không hề bàn giá điện sạc nhanh đắt hay rẻ hơn sạc chậm → NOT GIVEN.",
          "q": "Fast charging is more expensive per unit of electricity than slow charging.",
          "type": "tfng"
        },
        {
          "answer": 0,
          "explain": "\"Heat\" là đáp án đúng (A) vì bài viết khẳng định \"Heat is the main enemy of battery health\". B sai vì bài không nhắc thời tiết lạnh; C sai vì \"Slower charging\" được mô tả là nhẹ nhàng hơn cho pin; D sai vì bài không nhắc độ sáng màn hình.",
          "options": [
            "Heat",
            "Cold weather",
            "Slow charging",
            "Bright screens"
          ],
          "q": "What is the main enemy of battery health, according to the text?",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"At motorway stops during long trips\" là đáp án đúng (C) vì \"rapid charging is most valuable when time genuinely matters, such as at motorway stops during long trips\". A sai vì đầu buổi tối là lúc lưới điện căng nhất; B và D sai vì dùng máy nặng hoặc trời nóng đều làm pin thêm căng thẳng.",
          "options": [
            "Every evening at home.",
            "While using the device heavily.",
            "At motorway stops during long trips.",
            "In hot weather."
          ],
          "q": "When is rapid charging described as most valuable?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Most electric car drivers use fast chargers every day.",
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most electric car drivers use fast…\": bài chỉ cảnh báo việc \"Relying on the fastest charger every day\" mà không cho biết bao nhiêu tài xế xe điện thực sự làm như vậy → NOT GIVEN"
        },
        {
          "type": "mcq",
          "q": "In paragraph 3, the word 'accumulates' means…",
          "options": [
            "disappears quickly",
            "builds up gradually",
            "stays exactly the same",
            "moves to other devices"
          ],
          "answer": 1,
          "explain": "\"builds up gradually\" là đáp án đúng (B) vì cụm \"adds stress that accumulates over months\" chỉ áp lực dồn dần theo thời gian. A sai vì nó ngược nghĩa với \"adds\"; C sai vì áp lực tăng lên chứ không giữ nguyên; D sai vì bài không nói áp lực chuyển sang thiết bị khác."
        },
        {
          "type": "mcq",
          "q": "Why is slower charging across the night better for the grid?",
          "options": [
            "It uses cheaper solar power at night.",
            "It makes batteries hold more charge.",
            "It lets drivers skip motorway stops.",
            "It avoids heavy demand at busy times."
          ],
          "answer": 3,
          "explain": "\"It avoids heavy demand at busy times.\" là đáp án đúng (D) vì sạc nhanh nhiều xe cùng lúc \"places heavy demand on the electricity grid, particularly in the early evening\", còn \"Slower charging spread across the night is gentler on both batteries and the grid\". A sai vì bài không nhắc điện mặt trời; B sai vì sạc chậm chỉ giảm hao mòn, không làm pin chứa thêm; C sai vì bài lại nói sạc nhanh hữu ích nhất ở trạm dừng đường cao tốc."
        }
      ],
      "summaryVi": "Sạc nhanh tiện lợi nhưng sinh nhiệt, làm pin mau xuống cấp và gây áp lực lên lưới điện; bài viết khuyên chỉ dùng khi thật cần thiết thay vì hằng ngày.",
      "summaryEn": "Rapid charging is convenient but adds heat and stress to batteries and the power network, so it works best for occasional use rather than every day.",
      "text": "Charging a phone or an electric car used to be an overnight habit. Now many devices can recover a large share of their battery during a coffee break, and manufacturers compete to promise ever shorter charging times. The convenience is real, especially for drivers on long journeys. Advertisements rarely mention what repeated rapid charging does to a battery over the years that follow. Yet speed has physical costs, and understanding them helps explain why the fastest option is not always the wisest one for everyday use.\n\nA battery stores energy through chemical changes, and forcing those changes to happen quickly produces heat. Heat is the main enemy of battery health: it speeds up the slow reactions that gradually reduce how much charge a battery can hold. This is why devices often charge quickly at first and then slow down as they approach full, a pattern designed to protect the battery during its most vulnerable stage.\n\nThe effect of fast charging on lifespan depends on habits. Using it occasionally, for example before a trip, is unlikely to ruin a modern battery, which is built with protective systems. Relying on the fastest charger every day, especially in hot weather or while also using the device heavily, adds stress that accumulates over months. Owners then face a trade-off between minutes saved now and capacity lost later.\n\nThere is also a wider cost. Charging many vehicles very quickly at the same time places heavy demand on the electricity grid, particularly in the early evening when homes are already using a lot of power. Slower charging spread across the night is gentler on both batteries and the grid, whereas rapid charging is most valuable when time genuinely matters, such as at motorway stops during long trips.\n\nNone of this means fast charging should be avoided. It means it works best as a tool for occasions rather than a daily default. Charging slowly when there is plenty of time, and quickly when there is not, gives users most of the convenience with much less of the wear. In battery life, as in many things, patience is quietly rewarded.",
      "title": "The Limits of Fast Charging",
      "topic": "energy"
    },
    {
      "emoji": "🚌",
      "id": "free-public-transport",
      "keywords": [
        "fare",
        "debate",
        "households",
        "inspectors",
        "reliable",
        "infrequent",
        "congestion",
        "maintenance",
        "budgets",
        "ingredient"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Free travel can make boarding faster…\": Bài viết nói hệ thống đơn giản hơn với \"no ticket machines, no inspectors\" và nhờ vậy \"Boarding becomes faster\" → TRUE.",
          "q": "Free travel can make boarding faster because there are no tickets to check.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most car drivers say they would…\": Bài chỉ nói \"some drivers who might have used a car may switch for short trips\", không nói đa số tài xế hay các chuyến dài, nên không kết luận được → NOT GIVEN.",
          "q": "Most car drivers say they would switch to free buses for long journeys.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Removing fares guarantees that buses will…\": Bài viết cảnh báo điều ngược lại: hành khách mới có thể khiến xe đông hơn, \"while making vehicles more crowded\", nên bỏ vé không bảo đảm xe vắng hơn → FALSE.",
          "q": "Removing fares guarantees that buses will become less crowded.",
          "type": "tfng"
        },
        {
          "answer": 0,
          "explain": "\"They may come from walking and cycling rather than cars\" là đáp án đúng (A) vì \"new passengers come mainly from walking and cycling rather than from cars\", nên ít giúp giảm tắc đường. B sai vì bài không nói hành khách từ chối đóng thuế; C sai vì máy bán vé bị loại bỏ chứ không bị phá; D sai vì bài không nhắc việc chỉ đi cuối tuần.",
          "options": [
            "They may come from walking and cycling rather than cars.",
            "They may refuse to pay the higher local taxes needed.",
            "They may damage ticket machines that are no longer used.",
            "They may travel only at weekends and avoid weekday services."
          ],
          "q": "What risk does the writer mention about new passengers?",
          "type": "mcq"
        },
        {
          "answer": 1,
          "explain": "\"Frequent services and routes that match real journeys\" là đáp án đúng (B) vì \"Frequent services, safe stops, clear information and routes that match real journeys matter at least as much as the fare\". A và D sai vì bài không nhắc màu xe hay quảng cáo; C sai vì phí đỗ xe được nhắc như nguồn thu thay thế, không phải yếu tố chất lượng dịch vụ.",
          "options": [
            "The colour and design of the buses on each route",
            "Frequent services and routes that match real journeys",
            "Free parking spaces near every station in the city",
            "Advertising and entertainment inside the vehicles"
          ],
          "q": "According to the final paragraph, what matters at least as much as the fare?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Visitors may find a free system less stressful to use.",
          "answer": "TRUE",
          "explain": "Ý \"Visitors may find a free system…\": bài viết nói \"For visitors, too, a free system removes the small anxiety of buying the wrong ticket in an unfamiliar city\" → TRUE"
        },
        {
          "type": "mcq",
          "q": "In paragraph 4, the word 'vulnerable' is closest in meaning to…",
          "options": [
            "very well known",
            "fully paid for",
            "easily put at risk",
            "hard to understand"
          ],
          "answer": 2,
          "explain": "\"easily put at risk\" là đáp án đúng (C) vì câu \"a scheme that is popular in its first year may become vulnerable when budgets tighten\" nói chương trình dễ bị đe dọa khi ngân sách eo hẹp. A sai vì được biết đến không liên quan tới ngân sách eo hẹp; B sai vì vấn đề chính là thiếu tiền chi trả; D sai vì bài không nói chương trình khó hiểu."
        },
        {
          "type": "mcq",
          "q": "What does the writer say about fares?",
          "options": [
            "They cover a meaningful share of costs.",
            "They pay for every part of the system.",
            "They are the main cause of crowding.",
            "They matter more than frequent buses."
          ],
          "answer": 0,
          "explain": "\"They cover a meaningful share of costs.\" là đáp án đúng (A) vì bài viết nói \"fares normally cover a meaningful share of those costs\". B sai vì đó chỉ là một phần, không phải toàn bộ chi phí; C sai vì bài không nói giá vé gây đông đúc; D sai vì đoạn cuối nói dịch vụ thường xuyên quan trọng \"at least as much as the fare\"."
        }
      ],
      "summaryVi": "Miễn phí giao thông công cộng giúp người thu nhập thấp và giảm thủ tục vé, nhưng tốn ngân sách và vô ích nếu xe ít chuyến hoặc tuyến không phù hợp.",
      "summaryEn": "Fare-free buses and trams can make travel fairer and simpler, but without good funding and frequent services they may achieve far less than hoped.",
      "text": "Imagine boarding a bus or tram without buying a ticket, tapping a card or worrying about the correct fare. Several cities have experimented with making public transport completely free, and the idea regularly returns to political debate elsewhere. Supporters see it as a bold step towards cleaner air and fairer cities. Critics ask a blunter question: if passengers do not pay, who does, and what else will lose funding as a result?\n\nThe arguments in favour are easy to understand. Free travel removes a daily cost that falls hardest on low-income households, for whom fares can decide whether a job, a class or a hospital visit is reachable. It also simplifies the system: no ticket machines, no inspectors, no arguments about zones. Boarding becomes faster, which can make buses more reliable, and some drivers who might have used a car may switch for short trips. For visitors, too, a free system removes the small anxiety of buying the wrong ticket in an unfamiliar city.\n\nYet free does not automatically mean good. If buses are infrequent, crowded or do not go where people need, removing the fare changes little, and the money spent on free travel might have bought more routes instead. There is also a risk that new passengers come mainly from walking and cycling rather than from cars, which would do little for congestion or air quality while making vehicles more crowded.\n\nFunding is the hardest part. Transport systems need drivers, fuel or electricity, maintenance and new vehicles, and fares normally cover a meaningful share of those costs. Replacing them requires higher local taxes, charges on parking or driving, or cuts elsewhere. Each option creates winners and losers, and a scheme that is popular in its first year may become vulnerable when budgets tighten.\n\nFor these reasons, many transport planners argue that price is only one ingredient. Frequent services, safe stops, clear information and routes that match real journeys matter at least as much as the fare. Free transport can be a powerful policy where a city is willing to pay for quality as well as access, but a free bus that rarely comes helps almost nobody.",
      "title": "Is Free Public Transport a Good Idea?",
      "topic": "travel"
    },
    {
      "emoji": "🚗",
      "id": "learning-to-drive",
      "keywords": [
        "afford",
        "nervous",
        "patient",
        "licence",
        "countryside",
        "instructor",
        "confidence",
        "roundabouts",
        "passenger",
        "achievement"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Some adults did not learn to…\": Bài viết nêu lý do này: \"Others could not afford lessons when they were young\" – không đủ tiền học lái xe khi còn trẻ → TRUE.",
          "q": "Some adults did not learn to drive when they were young because lessons were too expensive.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Adult learners usually forget their mistakes…\": Bài viết nói ngược lại: \"A small mistake that a teenager forgets in a minute may worry an adult all evening\" – người lớn lo về lỗi sai lâu hơn → FALSE.",
          "q": "Adult learners usually forget their mistakes more quickly than teenagers.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Driving lessons are cheaper in the…\": Bài chỉ nhắc chuyển về quê là một lý do muốn có bằng lái: \"a move to the countryside\", không hề so sánh giá học lái xe giữa quê và thành phố nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Driving lessons are cheaper in the countryside than in cities.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"To check that the teacher suits you\" là đáp án đúng (B) vì bài viết: \"not every teacher suits every student\" nên cần học thử để xem giáo viên có hợp với mình không. A sai vì bài không nói học thử giúp thi đậu nhanh hơn. C sai vì bài không nhắc tiết kiệm tiền mua xe. D sai vì đỗ xe chỉ là một tình huống luyện tập được liệt kê, không liên quan đến việc học thử.",
          "options": [
            "To pass the test more quickly.",
            "To check that the teacher suits you.",
            "To save money for a car.",
            "To practise parking first."
          ],
          "q": "Why is it a good idea to try one lesson before paying for many?",
          "type": "mcq"
        },
        {
          "answer": 0,
          "explain": "\"Short, regular lessons in different situations\" là đáp án đúng (A) vì bài viết: \"Short, regular lessons are usually better\" và nên luyện \"in different situations\". B sai vì bài nói buổi học dài mỗi tháng kém hiệu quả hơn: \"better than one long lesson every month\". C sai vì đường vắng chỉ là bước đầu, sau đó phải luyện đường đông hơn và vòng xuyến. D sai vì bài không nhắc xem video, chỉ khuyên quan sát đường khi ngồi ghế phụ.",
          "options": [
            "Short, regular lessons in different situations.",
            "One long lesson every month.",
            "Only on quiet streets near home.",
            "Watching driving videos at home."
          ],
          "q": "According to the text, what is the best way to practise?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "A good instructor shouts so learners remember their mistakes.",
          "answer": "FALSE",
          "explain": "Ý \"A good instructor shouts so learners…\": bài viết nói người dạy tốt \"does not shout when the learner makes a mistake\" → FALSE"
        },
        {
          "type": "mcq",
          "q": "Which reason for wanting a licence is mentioned in the text?",
          "options": [
            "visiting friends abroad",
            "taking part in races",
            "helping with school runs",
            "moving to the countryside"
          ],
          "answer": 3,
          "explain": "\"moving to the countryside\" là đáp án đúng (D) vì người lớn thường biết lý do mình cần bằng lái: \"a new job, a baby, or a move to the countryside\". A sai vì bài không nói đi thăm bạn ở nước ngoài; B sai vì bài không nhắc đua xe; C sai vì đưa đón con đi học không được nêu."
        },
        {
          "type": "mcq",
          "q": "What can we infer about adults who take a long time to pass the test?",
          "options": [
            "They should give up on driving.",
            "This is quite a normal experience.",
            "They probably chose a bad car.",
            "They should book much longer lessons."
          ],
          "answer": 1,
          "explain": "\"This is quite a normal experience.\" là đáp án đúng (B) vì bài viết nói \"Passing the test may take longer than expected, and that is normal.\" A sai vì bài động viên người học và coi lần lái một mình là \"a real achievement\"; C sai vì bài không nhắc chọn xe; D sai vì bài khuyên \"Short, regular lessons are usually better than one long lesson every month\"."
        }
      ],
      "summaryVi": "Học lái xe khi đã trưởng thành có lợi thế riêng nhưng cũng nhiều lo lắng; bài viết gợi ý cách chọn giáo viên và luyện tập đều đặn.",
      "summaryEn": "Adults who learn to drive later bring patience and clear goals, and with a calm instructor and steady practice they can become safe, confident drivers.",
      "text": "Many people learn to drive when they are teenagers, but others wait until they are much older. Some lived in cities with good buses and trains, so they never needed a car. Others could not afford lessons when they were young, or they simply felt too nervous to try.\n\nLearning later in life has some advantages. Adult learners are often more patient and more careful, and they usually know why they want a licence: a new job, a baby, or a move to the countryside. However, adults can also be harder on themselves. A small mistake that a teenager forgets in a minute may worry an adult all evening.\n\nChoosing the right instructor makes a big difference. A good instructor stays calm, explains things clearly, and does not shout when the learner makes a mistake. It is a good idea to try one lesson before paying for many, because not every teacher suits every student.\n\nPractice is the key to confidence. Short, regular lessons are usually better than one long lesson every month. Learners should practise in different situations: quiet streets first, then busier roads, roundabouts, and parking. It also helps to watch the road as a passenger and think about what the driver is doing.\n\nPassing the test may take longer than expected, and that is normal. The goal is not to be perfect, but to be safe. For many adults, the day they drive alone for the first time feels like a real achievement.",
      "title": "Learning to Drive as an Adult",
      "topic": "lifestyle"
    },
    {
      "emoji": "🌆",
      "id": "loneliness-in-cities",
      "keywords": [
        "dense",
        "acquaintances",
        "commutes",
        "casual",
        "outsiders",
        "sustain",
        "isolate",
        "familiarity",
        "occasions",
        "amplifies"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Working from home can remove casual…\": Bài viết nói \"Working from home removes even the casual conversations that offices once provided\", tức làm việc tại nhà làm mất cả những cuộc trò chuyện vu vơ nơi công sở → TRUE.",
          "q": "Working from home can remove casual conversations with colleagues.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"The writer believes big cities are…\": Bài viết nói ngược lại: \"It would be wrong, however, to describe cities as simply lonely places\", vì thành phố cũng giúp nhiều người tìm thấy cộng đồng → FALSE.",
          "q": "The writer believes big cities are simply lonely places for everyone.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Loneliness is more common among elderly…\": Bài không so sánh mức độ cô đơn giữa các nhóm tuổi; bài chỉ định nghĩa cô đơn là khi không có ai \"knows you well enough to notice when you are struggling\" → NOT GIVEN.",
          "q": "Loneliness is more common among elderly city residents than among young ones.",
          "type": "tfng"
        },
        {
          "answer": 0,
          "explain": "\"not having anyone who knows you well\" là đáp án đúng (A) vì \"It is about whether anyone knows you well enough to notice when you are struggling\". B sai vì cô đơn \"is not about the number of bodies nearby\"; C sai vì tàu đông chỉ là ví dụ tiếp xúc hời hợt; D sai vì ca làm thay đổi chỉ là một yếu tố gây khó kết nối, không phải bản chất của cô đơn.",
          "options": [
            "not having anyone who knows you well.",
            "living in a place with few people.",
            "spending too much time on crowded trains.",
            "working changing shifts."
          ],
          "q": "According to the text, loneliness is mainly about...",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"Small, regular points of contact in daily life\" là đáp án đúng (C) vì \"More useful are small, regular points of contact\" như lớp học hằng tuần hay quán cà phê quen. A sai vì \"grand solutions tend to disappoint\"; B sai vì bài không đề xuất chuyển về thị trấn nhỏ; D sai vì thách thức không phải thêm người vào phố mà là tạo dịp gặp gỡ lặp lại.",
          "options": [
            "Large national campaigns against loneliness.",
            "Moving lonely people to small towns.",
            "Small, regular points of contact in daily life.",
            "Building denser housing in city centres."
          ],
          "q": "What kind of solutions does the writer favour?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Language exchanges are the most effective way to make city friends.",
          "answer": "NOT GIVEN",
          "explain": "Ý \"Language exchanges are the most effective…\": bài chỉ liệt kê \"choirs, sports clubs, language exchanges and support groups\" như những hoạt động thành phố có thể duy trì, không so sánh hoạt động nào hiệu quả nhất → NOT GIVEN"
        },
        {
          "type": "mcq",
          "q": "In paragraph 3, 'anonymity' refers to…",
          "options": [
            "not being known by others",
            "living in a very small flat",
            "working without a contract",
            "joining many social clubs"
          ],
          "answer": 0,
          "explain": "\"not being known by others\" là đáp án đúng (A) vì câu \"Anonymity, which some people experience as coldness, can feel like freedom to others who are starting again\" nói về việc không ai biết mình là ai. B sai vì bài không nói về diện tích nhà; C sai vì hợp đồng lao động không được nhắc; D sai vì tham gia câu lạc bộ là ngược lại với vô danh."
        },
        {
          "type": "mcq",
          "q": "Why can gig work make friendship harder?",
          "options": [
            "Workers stay alone in a quiet office.",
            "Workers spend all day in long meetings.",
            "Workers rarely see the same person twice.",
            "Workers must move to a new city monthly."
          ],
          "answer": 2,
          "explain": "\"Workers rarely see the same person twice.\" là đáp án đúng (C) vì bài viết nói gig work \"may involve meeting strangers all day without ever seeing the same person twice\". A sai vì họ gặp người lạ cả ngày, không ngồi một mình ở văn phòng; B sai vì bài không nhắc họp hành; D sai vì việc chuyển thành phố là một kiểu công việc khác, không gắn với gig work hay mốc hàng tháng."
        }
      ],
      "summaryVi": "Sống giữa thành phố đông đúc vẫn có thể cô đơn vì thiếu kết nối thật; bài viết gợi ý những điểm gặp gỡ nhỏ, đều đặn thay vì giải pháp lớn lao.",
      "summaryEn": "Crowded cities do not cure or cause loneliness by themselves; what helps most is regular, low-pressure contact that lets the same people get to know each other.",
      "text": "A person can spend a whole day surrounded by thousands of people and still go home feeling completely alone. Cities offer constant contact in the shallow sense: crowded trains, busy cafés, neighbours behind thin walls. Yet loneliness is not about the number of bodies nearby. It is about whether anyone knows you well enough to notice when you are struggling, and that kind of connection does not appear automatically just because a city is dense.\n\nModern work patterns make connection harder for many people. Jobs with changing shifts, long commutes or frequent moves between cities interrupt the slow process by which acquaintances become friends. Working from home removes even the casual conversations that offices once provided, whereas gig work may involve meeting strangers all day without ever seeing the same person twice. Free time, meanwhile, is often spent recovering from work rather than building a social life.\n\nIt would be wrong, however, to describe cities as simply lonely places. For some people, especially those who felt like outsiders in small towns, a big city offers the chance to find others with shared interests or identities. Density can support choirs, sports clubs, language exchanges and support groups that a village could never sustain. The same streets that isolate one resident may liberate another. Anonymity, which some people experience as coldness, can feel like freedom to others who are starting again.\n\nBecause loneliness has many causes, grand solutions tend to disappoint. More useful are small, regular points of contact: a weekly class, a neighbourhood café where staff learn your name, a bench placed where people naturally pause. Such details sound minor, but repeated low-pressure meetings are exactly how familiarity grows. City design cannot manufacture friendship, yet it can make accidental meetings more or less likely.\n\nThe crowded city, then, is neither a cure for loneliness nor its main cause. It amplifies whatever connections people manage to build, and exposes the gaps when they cannot. The challenge is not to fill streets with more people, but to create more occasions where the same people meet often enough to matter to each other.",
      "title": "Lonely in a Crowded City",
      "topic": "society"
    },
    {
      "emoji": "🧳",
      "id": "lost-luggage",
      "keywords": [
        "suitcases",
        "baggage hall",
        "reference number",
        "receipts",
        "essential",
        "hand luggage",
        "label",
        "connecting flight",
        "deliver",
        "spoil"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"You should report a missing bag…\": Bài viết khuyên: \"do not leave the airport\" và đến quầy của hãng để \"report your missing bag\", tức báo mất túi trước khi rời sân bay → TRUE.",
          "q": "You should report a missing bag before leaving the airport.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Airlines will pay for expensive items…\": Bài viết nói ngược lại: hãng chỉ trả các chi phí hợp lý, \"they will not pay for expensive items\" – không trả tiền cho đồ đắt tiền → FALSE.",
          "q": "Airlines will pay for expensive items you buy while you wait.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Bags are more likely to be…\": Bài chỉ nói túi có thể đã lỡ chuyến bay nối: \"It may have missed a connecting flight\", không hề so sánh khả năng mất hành lý giữa chuyến nối và chuyến bay thẳng nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Bags are more likely to be lost on connecting flights than on direct flights.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"A reference number and a form\" là đáp án đúng (B) vì bài viết: \"They will give you a reference number and a form to complete\". A sai vì nhân viên không phát va li mới. C sai vì tiền mua đồ thiết yếu chỉ được hoàn lại sau, khi bạn giữ hóa đơn. D sai vì bài không nhắc phòng khách sạn miễn phí.",
          "options": [
            "A brand-new suitcase for your trip.",
            "A reference number and a form.",
            "Money to buy new clothes at once.",
            "A free hotel room for the night."
          ],
          "q": "What will the staff give you at the airline's desk?",
          "type": "mcq"
        },
        {
          "answer": 0,
          "explain": "\"Medicine and a change of clothes\" là đáp án đúng (A) vì bài viết: \"Keep medicine, chargers, important documents, and a change of clothes in your hand luggage\". B sai vì bài không khuyên mang theo mọi đôi giày. C sai vì bài không nhắc đồ trang sức đắt tiền. D sai vì hóa đơn cần giữ là hóa đơn mua đồ thiết yếu trong lúc chờ túi, không phải hóa đơn ở cửa hàng sân bay.",
          "options": [
            "Medicine and a change of clothes.",
            "All of your shoes and heavy coats.",
            "Expensive jewellery and gold watches.",
            "Receipts from the airport gift shops."
          ],
          "q": "What should you keep in your hand luggage?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Your name and phone number should also go inside your suitcase.",
          "answer": "TRUE",
          "explain": "Ý \"Your name and phone number should…\": bài viết khuyên \"Put your name and phone number inside your suitcase as well as on the outside, in case the label falls off\" → TRUE"
        },
        {
          "type": "mcq",
          "q": "According to the text, why might a bag not arrive with you?",
          "options": [
            "Staff may have opened it for checks.",
            "It may have missed a connection.",
            "It may have been too heavy to load.",
            "Its owner may have checked in late."
          ],
          "answer": 1,
          "explain": "\"It may have missed a connection.\" là đáp án đúng (B) vì bài viết nói \"It may have missed a connecting flight, or it may have gone to the wrong city.\" A sai vì bài không nhắc kiểm tra an ninh; C sai vì cân nặng không được nêu; D sai vì bài không nói hành khách làm thủ tục muộn."
        },
        {
          "type": "mcq",
          "q": "What is the writer's main message in the last paragraph?",
          "options": [
            "Holidays are often ruined by airlines.",
            "You should stay at the airport all day.",
            "You should buy new clothes straight away.",
            "A lost bag need not ruin your trip."
          ],
          "answer": 3,
          "explain": "\"A lost bag need not ruin your trip.\" là đáp án đúng (D) vì đoạn cuối nói \"A missing bag can spoil the start of a holiday, but it rarely spoils the whole trip.\" A sai vì bài nói ngược lại, chuyến đi hiếm khi bị hỏng cả; B sai vì chỉ cần báo mất trước khi rời sân bay, không phải ở cả ngày; C sai vì bài chỉ khuyên mua đồ thiết yếu khi cần và giữ hóa đơn."
        }
      ],
      "summaryVi": "Khi hành lý không đến nơi, bạn cần báo ngay tại sân bay, giữ hóa đơn và chuẩn bị sẵn đồ thiết yếu trong hành lý xách tay.",
      "summaryEn": "When a suitcase does not arrive, reporting it at once, keeping receipts and packing essentials in hand luggage can stop a bad start from ruining a trip.",
      "text": "You land after a long flight, wait by the belt, and watch the same three suitcases go round and round. Your bag is not there. It is a horrible feeling, but it happens to many travellers, and there are clear steps to follow.\n\nFirst, do not leave the airport. Go to the airline's desk in the baggage hall and report your missing bag. The staff will ask for your ticket and the small label you received when you checked in. They will give you a reference number and a form to complete. Keep both of these safe, because you will need them later.\n\nIn most cases, the bag is not lost forever. It may have missed a connecting flight, or it may have gone to the wrong city. Airlines usually deliver it to your hotel or home when it arrives, often within a day or two. While you wait, keep receipts for anything essential that you have to buy, such as a toothbrush or clean clothes. Many airlines will pay back reasonable costs, but they will not pay for expensive items.\n\nThe best protection is to pack wisely before you fly. Keep medicine, chargers, important documents, and a change of clothes in your hand luggage. Put your name and phone number inside your suitcase as well as on the outside, in case the label falls off.\n\nA missing bag can spoil the start of a holiday, but it rarely spoils the whole trip. Report it quickly, keep your receipts, and try to enjoy the first day anyway.",
      "title": "When Your Luggage Does Not Arrive",
      "topic": "travel"
    },
    {
      "emoji": "🏛️",
      "id": "museum-free-entry",
      "keywords": [
        "admission",
        "casual",
        "conservators",
        "fragile",
        "exhibitions",
        "subsidise",
        "audiences",
        "permanent",
        "residents",
        "compromises"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Free entry makes short unplanned visits…\": Bài viết nói \"Free admission also encourages short, casual visits\", tức miễn phí vé khuyến khích những chuyến ghé thăm ngắn, ngẫu hứng → TRUE.",
          "q": "Free entry makes short, unplanned visits more likely.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most museum visitors would prefer to…\": Bài chỉ nói \"Crowded galleries can make the experience worse for everyone\", không hề nói đa số khách sẵn sàng trả tiền để đỡ đông, nên không kết luận được → NOT GIVEN.",
          "q": "Most museum visitors would prefer to pay if it meant smaller crowds.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Ticket income is unimportant because museums…\": Bài viết nói ngược lại: \"museums are expensive to run\" và mất tiền vé có thể dẫn tới cắt giờ mở cửa hoặc đóng cửa → FALSE.",
          "q": "Ticket income is unimportant because museums are cheap to run.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"Because many visitors are wealthy tourists who could pay\" là đáp án đúng (B) vì \"many visitors are wealthy tourists who could easily pay\", bỏ vé có thể trợ giá cho người ít cần nhất. A sai vì bài không chê học sinh đông; C sai vì vé hẹn giờ kiểm soát số người \"whether or not money changes hands\"; D sai vì bài đặt điều kiện \"If governments do not replace ticket income\".",
          "options": [
            "Because free museums attract too many schoolchildren.",
            "Because many visitors are wealthy tourists who could pay.",
            "Because tickets are the only way to control crowds.",
            "Because governments always replace lost income."
          ],
          "q": "Why do some directors question abolishing charges completely?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"Free entry for anyone who books a month ahead\" là đáp án đúng (D) vì bài chỉ liệt kê \"free permanent collections with paid special exhibitions, free entry on certain evenings, or free admission for children and local residents\", tức A, B, C đều được nhắc, còn đặt trước một tháng thì không.",
          "options": [
            "Free permanent collections with paid special exhibitions.",
            "Free entry on certain evenings.",
            "Free admission for children and local residents.",
            "Free entry for anyone who books a month ahead."
          ],
          "q": "Which compromise is NOT mentioned in the text?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Removing charges usually reduces the total number of visits.",
          "answer": "FALSE",
          "explain": "Ý \"Removing charges usually reduces the total…\": bài viết nói ngược lại: \"Removing charges tends to increase total visits\" → FALSE"
        },
        {
          "type": "mcq",
          "q": "According to supporters, why should the public not pay twice?",
          "options": [
            "Rich visitors already give them gifts.",
            "Entry tickets are already very cheap.",
            "Public money often built the collections.",
            "Tourists already pay extra taxes in cities."
          ],
          "answer": 2,
          "explain": "\"Public money often built the collections.\" là đáp án đúng (C) vì người ủng hộ cho rằng \"collections were often built with public money, so the public should not have to pay twice\". A sai vì bài không nói khách giàu tặng quà, chỉ nói nhiều khách là \"wealthy tourists who could easily pay\"; B sai vì bài nói ngay cả \"a modest charge\" cũng là gánh nặng với gia đình nghèo; D sai vì bài không nhắc thuế du lịch."
        },
        {
          "type": "mcq",
          "q": "What does the writer imply in the final sentence?",
          "options": [
            "Museums must balance access and funding.",
            "Free museums always end up closing down.",
            "Expensive tickets are the best solution.",
            "Governments should run all museums."
          ],
          "answer": 0,
          "explain": "\"Museums must balance access and funding.\" là đáp án đúng (A) vì bài viết nói \"Such compromises accept that access and funding both matter\", rồi kết luận bảo tàng thất bại nếu không ai vào được hoặc nếu không đủ tiền mở cửa. B sai vì bài chỉ nói miễn phí \"can lead to\" cắt giảm, không phải luôn đóng cửa; C sai vì vé đắt bị coi là một kiểu thất bại; D sai vì bài không đề xuất nhà nước quản lý mọi bảo tàng."
        }
      ],
      "summaryVi": "Miễn phí vé bảo tàng giúp mọi người dễ tiếp cận văn hóa nhưng gây áp lực ngân sách; bài viết cân nhắc các giải pháp trung gian như miễn phí một phần.",
      "summaryEn": "Free museum entry widens access but strains budgets, so many museums mix free and paid options to balance openness with the cost of staying open.",
      "text": "A great museum can feel like a public living room: schoolchildren sketching statues, elderly visitors resting on benches, tourists sheltering from the rain. When entry is free, that mixture is easy to achieve. When tickets are expensive, the same rooms can quietly become places only for people who already feel confident about culture. This is why the question of museum charges returns again and again, and why simple answers rarely satisfy everyone. Behind the argument sits a deeper question about who culture is for, and who should pay to keep its doors open.\n\nSupporters of free entry argue that collections were often built with public money, so the public should not have to pay twice. Free admission also encourages short, casual visits: a parent can pop in for twenty minutes without feeling that the ticket must be worth it. For families on low incomes, even a modest charge multiplied by several children can turn a possible outing into an impossible one.\n\nOpponents reply that museums are expensive to run. Buildings need heating, security and repairs, while fragile objects require careful storage and skilled conservators. If governments do not replace ticket income, free entry can lead to shorter opening hours, fewer exhibitions or even closures. Some directors also note that many visitors are wealthy tourists who could easily pay, so abolishing charges may subsidise those who need help least.\n\nThere is also the question of what free entry actually changes. Removing charges tends to increase total visits, but much of the growth may come from people who already visited, coming more often, rather than from entirely new audiences. Crowded galleries can make the experience worse for everyone, and popular exhibitions may still need timed tickets to control numbers, whether or not money changes hands.\n\nBecause of these tensions, many museums choose a middle path: free permanent collections with paid special exhibitions, free entry on certain evenings, or free admission for children and local residents. Such compromises accept that access and funding both matter. A museum that nobody can afford to enter has failed in one way; a museum that cannot afford to open has failed in another.",
      "title": "Should Museums Be Free?",
      "topic": "culture"
    },
    {
      "emoji": "📦",
      "id": "online-returns",
      "keywords": [
        "parcel",
        "sizes",
        "uncomfortable",
        "screen",
        "expensive",
        "pollution",
        "size guides",
        "measure",
        "fee",
        "environment"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Some shoppers order several sizes and…\": Bài viết nói rõ: nhiều người \"order two or three sizes of the same item, planning to return the ones that do not fit\" – đặt hai ba size và định trả lại những cái không vừa → TRUE.",
          "q": "Some shoppers order several sizes and plan to return the ones that do not fit.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"All returned clothes can be sold…\": Bài viết nói ngược lại: \"Some returned clothes cannot be sold again and are thrown away\" – một số quần áo bị trả lại không bán lại được và bị vứt đi → FALSE.",
          "q": "All returned clothes can be sold again.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Young shoppers return more items than…\": Bài chỉ nói trả hàng miễn phí khiến mọi người mua nhiều hơn và cũng trả nhiều hơn: \"they buy more, but they also return more\", không hề so sánh theo độ tuổi của người mua nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Young shoppers return more items than older shoppers.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"Because people feel safe, so they buy more\" là đáp án đúng (B) vì bài viết: \"Free returns make people feel safe, so they buy more, but they also return more\". A sai vì bài không nói giao hàng chậm hơn. C sai vì bài không nói cửa hàng gửi sai size; người mua tự đặt nhiều size. D sai vì bài không nhắc chi phí gửi bưu kiện rẻ hơn.",
          "options": [
            "Because delivery becomes slower.",
            "Because people feel safe, so they buy more.",
            "Because shops send the wrong sizes.",
            "Because parcels become cheaper to send."
          ],
          "q": "Why do free returns make people return more items?",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"Clear size guides and honest photos\" là đáp án đúng (C) vì bài viết: \"Clear size guides and honest photos help people choose the right item first time\". A sai vì đặt nhiều size chính là một nguyên nhân gây trả hàng. B sai vì giấu thông tin size sẽ khiến người mua chọn sai nhiều hơn. D sai vì trả hàng miễn phí khiến mọi người trả hàng nhiều hơn, không ít đi.",
          "options": [
            "Ordering three sizes of everything.",
            "Hiding size information from shoppers.",
            "Clear size guides and honest photos.",
            "Making all returns completely free."
          ],
          "q": "Which of these can help reduce returns?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Most online clothes shops offer free returns for a whole year.",
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most online clothes shops offer free…\": bài chỉ nói chung chung \"Free returns make people feel safe\" mà không cho biết bao nhiêu cửa hàng miễn phí đổi trả hay trong thời hạn bao lâu → NOT GIVEN"
        },
        {
          "type": "mcq",
          "q": "What must someone do when a returned parcel reaches the shop?",
          "options": [
            "Send it to a charity shop.",
            "Return the money within a day.",
            "Take new photos for the website.",
            "Check the item and clean it."
          ],
          "answer": 3,
          "explain": "\"Check the item and clean it.\" là đáp án đúng (D) vì bài viết nói \"Someone must open the parcel, check the item, clean it if necessary, and put it back on sale.\" A sai vì bài không nhắc cửa hàng từ thiện; B sai vì không có thời hạn hoàn tiền nào được nêu; C sai vì bài chỉ khuyên dùng \"honest photos\" từ đầu, không nói chụp lại hàng bị trả."
        },
        {
          "type": "mcq",
          "q": "In paragraph 4, a fee that 'makes people think twice' makes them…",
          "options": [
            "buy two of every item",
            "consider more carefully",
            "change their mind often",
            "forget about the costs"
          ],
          "answer": 1,
          "explain": "\"consider more carefully\" là đáp án đúng (B) vì câu \"Some shops now charge a small fee for returns, which makes people think twice\" nghĩa là phí nhỏ khiến người mua cân nhắc kỹ hơn. A sai vì \"twice\" không có nghĩa là mua hai món; C sai vì cân nhắc kỹ không phải là hay đổi ý; D sai vì phí khiến họ để ý tới chi phí hơn chứ không quên đi."
        }
      ],
      "summaryVi": "Trả hàng mua online gây tốn kém cho cửa hàng và hại môi trường; hướng dẫn chọn size rõ ràng và mua sắm cẩn thận giúp giảm việc này.",
      "summaryEn": "Easy online returns encourage shoppers to buy more but create costs for shops and the environment, which more careful choices on both sides can reduce.",
      "text": "Buying clothes online is easy: you click, you pay, and a parcel arrives at your door. Sending things back is easy too, and many shoppers now order two or three sizes of the same item, planning to return the ones that do not fit.\n\nThere are other reasons for returns. Colours can look different on a screen, shoes can feel uncomfortable, and sometimes the product is simply not as good as it looked in the photos. Free returns make people feel safe, so they buy more, but they also return more.\n\nReturns are expensive for shops. Someone must open the parcel, check the item, clean it if necessary, and put it back on sale. Some returned clothes cannot be sold again and are thrown away. Vans carrying parcels back and forth also produce pollution, so the environment pays a price as well.\n\nShops and shoppers can both reduce the problem. Clear size guides and honest photos help people choose the right item first time. Shoppers can measure themselves before ordering and think carefully before buying something they do not really need. Some shops now charge a small fee for returns, which makes people think twice.\n\nOnline shopping is here to stay, and returns will always be part of it. But if everyone orders a little more carefully, fewer parcels will travel back and forth across the country.",
      "title": "The Problem with Online Returns",
      "topic": "technology"
    },
    {
      "emoji": "🍽️",
      "id": "phone-free-dinner",
      "keywords": [
        "rule",
        "punish",
        "screens",
        "urgent",
        "ban",
        "basket",
        "emergencies",
        "weekdays",
        "conversation",
        "teenagers"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Some families keep their phones in…\": Bài viết nói rõ cách thỏa hiệp này: \"Phones stay in a basket in the kitchen\" → TRUE.",
          "q": "Some families keep their phones in a basket in the kitchen during dinner.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"The rule is meant to punish…\": Bài viết nói ngược lại: \"The idea is not to punish anyone\" – quy tắc không nhằm phạt ai cả → FALSE.",
          "q": "The rule is meant to punish children who use their phones too much.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Phone-free dinners improve children's school results…\": Bài chỉ nói bữa tối trở thành lúc để trò chuyện: \"dinner becomes a time to talk, laugh, and listen\", hoàn toàn không nhắc đến kết quả học tập của trẻ nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Phone-free dinners improve children's school results.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"To hear about their children's day\" là đáp án đúng (B) vì bài viết: \"Parents say they want to hear about their children's day\". A sai vì không có màn hình thì \"meals usually last longer\", tức bữa ăn kéo dài hơn chứ không nhanh hơn. C sai vì ông bà gọi điện lúc ăn tối chỉ được nêu như một khó khăn, không phải lý do của quy tắc. D sai vì chụp ảnh món ăn chỉ là một thỏa hiệp được phép, không phải mục đích chính.",
          "options": [
            "To finish dinner more quickly.",
            "To hear about their children's day.",
            "To stop grandparents from calling.",
            "To take better photos of the food."
          ],
          "q": "Why do parents want phone-free dinners?",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"Letting everyone check messages between courses\" là đáp án đúng (C) vì bài không hề nhắc việc kiểm tra tin nhắn giữa các món ăn. A được nhắc: \"one phone is allowed for emergencies\". B được nhắc: \"phone-free dinners only on weekdays\". D được nhắc: \"allow photos of the food, but no messages until everyone has finished eating\".",
          "options": [
            "Allowing one phone for emergencies.",
            "Having phone-free dinners only on weekdays.",
            "Letting everyone check messages between courses.",
            "Allowing photos of the food, but no messages."
          ],
          "q": "Which compromise is NOT mentioned in the text?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Meals often last longer when there are no screens at the table.",
          "answer": "TRUE",
          "explain": "Ý \"Meals often last longer when there…\": bài viết nói \"Without screens, meals usually last longer\" → TRUE"
        },
        {
          "type": "mcq",
          "q": "Why might some adults find the rule difficult?",
          "options": [
            "They may need to answer urgent emails.",
            "They like watching videos while eating.",
            "They want to take photos of the food.",
            "They prefer to eat dinner on their own."
          ],
          "answer": 0,
          "explain": "\"They may need to answer urgent emails.\" là đáp án đúng (A) vì bài viết nói \"adults who work in the evening may need to answer urgent emails\". B sai vì người xem video ngắn trong ví dụ mở đầu là \"a teenager\"; C sai vì chụp ảnh món ăn là một cách thỏa hiệp được cho phép, không phải khó khăn; D sai vì bài không nói người lớn muốn ăn một mình."
        },
        {
          "type": "mcq",
          "q": "What does the mother mean by 'the phones can wait, but the conversation cannot'?",
          "options": [
            "Phones should be thrown away.",
            "Messages are never really urgent.",
            "Talking together is a priority.",
            "Dinner should be eaten quickly."
          ],
          "answer": 2,
          "explain": "\"Talking together is a priority.\" là đáp án đúng (C) vì câu \"the phones can wait, but the conversation cannot\" nhấn mạnh trò chuyện cùng nhau quan trọng hơn. A sai vì điện thoại chỉ được cất vào giỏ, không vứt đi; B sai vì bài vẫn cho phép \"one phone is allowed for emergencies\"; D sai vì bài nói bữa ăn không màn hình còn kéo dài hơn."
        }
      ],
      "summaryVi": "Nhiều gia đình thử quy tắc không điện thoại trong bữa tối để trò chuyện nhiều hơn, nhưng vẫn cần những thỏa hiệp nhỏ cho trường hợp khẩn cấp.",
      "summaryEn": "Families that put phones away at dinner often talk more and enjoy meals more, and flexible rules help the habit work in real family life.",
      "text": "At many family dinners, the food is on the table, but so are the phones. A parent checks a message, a teenager watches a short video, and soon nobody is really talking. For this reason, some families are trying a simple rule: no phones at the table during dinner.\n\nThe idea is not to punish anyone. Parents say they want to hear about their children's day, and children often say the same about their parents. Without screens, meals usually last longer, and people notice the taste of the food more. Some families also say they sleep better because they put their phones away earlier in the evening.\n\nThe first week is often the hardest. Teenagers worry that they will miss messages from friends, and adults who work in the evening may need to answer urgent emails. Grandparents who live far away sometimes call at dinner time, too. A total ban can feel unfair if one person breaks the rule and the others cannot.\n\nMany families find a middle way. Phones stay in a basket in the kitchen, but one phone is allowed for emergencies. Some families choose phone-free dinners only on weekdays, or only for the first twenty minutes of the meal. Others allow photos of the food, but no messages until everyone has finished eating.\n\nThe rule does not work for every family, and it does not need to be perfect. What matters is that dinner becomes a time to talk, laugh, and listen. As one mother puts it, the phones can wait, but the conversation cannot.",
      "title": "Phone-Free Dinners",
      "topic": "lifestyle"
    },
    {
      "emoji": "🏠",
      "id": "renting-first-flat",
      "keywords": [
        "budget",
        "deposit",
        "contract",
        "notice",
        "repairs",
        "damp",
        "damage",
        "flatmates",
        "bills",
        "arguments"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"The deposit is usually the same…\": Bài viết nói rõ: \"a deposit, which is usually equal to one month's rent\" – tiền đặt cọc thường bằng một tháng tiền thuê → TRUE.",
          "q": "The deposit is usually the same as one month's rent.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"You should sign the contract quickly…\": Bài viết khuyên ngược lại: \"Never sign a contract in a hurry\" – đừng bao giờ ký hợp đồng vội vàng → FALSE.",
          "q": "You should sign the contract quickly before someone else takes the flat.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Flats in city centres are more…\": Bài chỉ khuyên tính ngân sách vì tiền thuê chỉ là một phần chi phí: \"Rent is only part of the cost\", không hề so sánh giá thuê giữa trung tâm và vùng ngoại ô nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "Flats in city centres are more expensive than flats in the suburbs.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"So that you are not blamed for it later\" là đáp án đúng (B) vì bài viết: \"Take photos of any damage you find, so you are not blamed for it later\". A sai vì bài không nhắc việc khoe nhà với bạn bè. C sai vì ảnh chụp hư hỏng không phải để gửi cho bạn cùng nhà. D sai vì bài không nói gì về màu tường.",
          "options": [
            "To show your friends the new flat.",
            "So that you are not blamed for it later.",
            "To send to your flatmates.",
            "To remember the colour of the walls."
          ],
          "q": "Why should you take photos of any damage you find?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"Agree on simple rules early\" là đáp án đúng (D) vì bài viết: \"it is wise to agree on simple rules early\". A sai vì bài chỉ khuyên thỏa thuận khi nào khách được ở lại, không cấm khách. B sai vì bài chỉ nói cần thỏa thuận ai dọn bếp, không yêu cầu dọn mỗi ngày. C sai vì bài khuyên thỏa thuận cách chia hóa đơn: \"how to share bills\", chứ không phải mỗi người trả riêng.",
          "options": [
            "Never invite guests to stay.",
            "Clean the kitchen every day.",
            "Pay all the bills separately.",
            "Agree on simple rules early."
          ],
          "q": "What does the writer advise people who share a flat to do?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "The writer says rent is the only cost you need to plan for.",
          "answer": "FALSE",
          "explain": "Ý \"The writer says rent is the…\": bài viết nói \"Rent is only part of the cost\", còn phải tính thêm hóa đơn, ăn uống, đi lại và tiền đặt cọc → FALSE"
        },
        {
          "type": "mcq",
          "q": "Why should you visit a flat at different times of day?",
          "options": [
            "To meet all of the other tenants.",
            "A quiet street may be noisy at night.",
            "The landlord may lower the rent then.",
            "To check when the bills are paid."
          ],
          "answer": 1,
          "explain": "\"A quiet street may be noisy at night.\" là đáp án đúng (B) vì bài viết nói nên đến xem vào nhiều thời điểm \"because a quiet street in the morning may be noisy at night\". A sai vì bài không nhắc gặp hàng xóm thuê nhà; C sai vì việc giảm giá thuê không được nêu; D sai vì bài không gắn thời điểm xem nhà với hóa đơn."
        },
        {
          "type": "mcq",
          "q": "In paragraph 2, giving 'notice' means…",
          "options": [
            "paying the deposit back",
            "cleaning the flat before leaving",
            "fixing any damage yourself",
            "telling the landlord in advance"
          ],
          "answer": 3,
          "explain": "\"telling the landlord in advance\" là đáp án đúng (D) vì hợp đồng cần ghi \"how much notice you must give if you want to leave\", tức là báo trước cho chủ nhà bao lâu. A sai vì tiền cọc do người thuê đưa và không liên quan tới \"notice\"; B sai vì dọn dẹp không được nhắc; C sai vì sửa chữa là mục riêng: \"who pays for repairs\"."
        }
      ],
      "summaryVi": "Thuê căn hộ đầu tiên cần ngân sách rõ ràng, hợp đồng công bằng, kiểm tra kỹ nhà và thỏa thuận sớm với bạn cùng nhà.",
      "summaryEn": "Renting a first home goes more smoothly with a realistic budget, a carefully read contract, a close look at the property and clear rules with flatmates.",
      "text": "Renting your first flat is exciting, but it can also be stressful. Before you start looking, work out your budget. Rent is only part of the cost: you also need money for bills, food, transport, and a deposit, which is usually equal to one month's rent.\n\nWhen you find a flat you like, read the contract carefully before you sign it. The contract should say how long you will stay, how much notice you must give if you want to leave, and who pays for repairs. If you do not understand something, ask questions. Never sign a contract in a hurry.\n\nCheck the flat itself, too. Turn on the taps, open the windows, and look for damp patches on the walls. Visit at different times of day if you can, because a quiet street in the morning may be noisy at night. Take photos of any damage you find, so you are not blamed for it later.\n\nMany young people share with flatmates to save money. Living with others can be fun, but it is wise to agree on simple rules early: who cleans the kitchen, when guests can stay, and how to share bills. Small problems are easier to solve before they become big arguments.\n\nYour first flat will probably not be perfect, and that is fine. With a clear budget, a fair contract, and a careful check before you move in, it can quickly start to feel like home.",
      "title": "Renting Your First Flat",
      "topic": "society"
    },
    {
      "emoji": "♻️",
      "id": "second-hand-economy",
      "keywords": [
        "resale",
        "fashionable",
        "effortless",
        "cheated",
        "fakes",
        "unpredictable",
        "ratings",
        "manufacturers",
        "ownership",
        "possessions"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most second-hand buyers are under thirty…\": Bài không hề nói độ tuổi của người mua đồ cũ; bài chỉ nói \"many shoppers became uncomfortable with throwing away usable things\", nên không kết luận được → NOT GIVEN.",
          "q": "Most second-hand buyers are under thirty years old.",
          "type": "tfng"
        },
        {
          "answer": "TRUE",
          "explain": "Ý \"Secure payment systems made people less…\": Bài viết nói \"secure payment systems reduced the fear of being cheated\", tức hệ thống thanh toán an toàn làm giảm nỗi sợ bị lừa → TRUE.",
          "q": "Secure payment systems made people less afraid of being cheated.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Shops have all lost sales because…\": Bài viết nói \"Traditional shops feel the effects in mixed ways\" và một số cửa hàng còn mở khu bán đồ cũ riêng, nên không phải tất cả đều mất doanh số → FALSE.",
          "q": "Shops have all lost sales because of the second-hand market.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"Because products that fall apart earn poor second-hand prices\" là đáp án đúng (B) vì \"products that fall apart quickly now earn poor second-hand prices\", nên nhà sản xuất bị ép làm đồ bền hơn. A sai vì bài không nhắc phí ứng dụng; C sai vì bài không nói cửa hàng từ thiện từ chối sản phẩm; D sai vì người mua tìm nhiều loại đồ, không chỉ hàng hiệu.",
          "options": [
            "Because resale apps charge them high fees.",
            "Because products that fall apart earn poor second-hand prices.",
            "Because charity shops refuse their products.",
            "Because buyers only want designer brands."
          ],
          "q": "Why do manufacturers face new pressure?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"Mattresses and safety equipment\" là đáp án đúng (D) vì \"some items, such as mattresses or safety equipment, are better bought new\". A và B sai vì túi hiệu, áo khoác, đồ em bé đều được nêu như đồ mua cũ phổ biến; C sai vì bài không nói nội thất và giày nên mua mới.",
          "options": [
            "Designer bags and jackets",
            "Baby equipment and clothes",
            "Furniture and shoes",
            "Mattresses and safety equipment"
          ],
          "q": "Which items does the writer say are better bought new?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Resale apps charge sellers a fee for every item they sell.",
          "answer": "NOT GIVEN",
          "explain": "Ý \"Resale apps charge sellers a fee…\": bài chỉ nói ứng dụng giúp \"listing items almost effortless\" và có \"secure payment systems\", hoàn toàn không nhắc người bán có phải trả phí hay không → NOT GIVEN"
        },
        {
          "type": "mcq",
          "q": "In paragraph 3, 'the seller's optimism' suggests that some sellers…",
          "options": [
            "describe items very honestly",
            "post their items too slowly",
            "hope for unrealistic prices",
            "refuse to send items abroad"
          ],
          "answer": 2,
          "explain": "\"hope for unrealistic prices\" là đáp án đúng (C) vì câu \"the same item may be listed at wildly different amounts depending on the seller's optimism\" cho thấy có người đặt giá cao hơn thực tế vì kỳ vọng nhiều. A sai vì bài lại cảnh báo ảnh có thể che vết bẩn, hư hỏng; B sai vì đồ có thể được bán \"within an afternoon\"; D sai vì bài không nhắc gửi hàng ra nước ngoài."
        },
        {
          "type": "mcq",
          "q": "How can delivery costs affect a second-hand buyer?",
          "options": [
            "They can wipe out most of a bargain.",
            "They are always paid by the seller.",
            "They are included in every listing.",
            "They make fakes easier to spot."
          ],
          "answer": 0,
          "explain": "\"They can wipe out most of a bargain.\" là đáp án đúng (A) vì bài viết nói \"Delivery costs can also surprise buyers, turning an apparent bargain into something barely cheaper than buying the item new.\" B sai vì bài không nói người bán luôn trả phí; C sai vì nếu đã ghi sẵn thì người mua sẽ không bị bất ngờ; D sai vì hàng giả được nhắc riêng, không liên quan tới phí giao hàng."
        }
      ],
      "summaryVi": "Mua bán đồ cũ qua ứng dụng đã trở nên phổ biến nhờ tiện lợi và ý thức môi trường, dù vẫn còn rủi ro hàng giả và chất lượng không như mô tả.",
      "summaryEn": "Resale apps have made buying used goods normal and even fashionable, bringing new risks for buyers and pushing makers to create longer-lasting products.",
      "text": "Buying used goods was once associated mainly with charity shops and car-boot sales, and many people quietly hid the fact that their clothes or furniture had previous owners. Today, resale apps have turned second-hand shopping into a normal, even fashionable, habit. A jacket can be photographed, listed and sold within an afternoon, while buyers search for everything from designer bags to baby equipment that will only be needed for a few months.\n\nSeveral changes explain the shift. Phones made listing items almost effortless, and secure payment systems reduced the fear of being cheated. At the same time, many shoppers became uncomfortable with throwing away usable things, especially as the environmental cost of constant new production became harder to ignore. For sellers, the attraction is simpler: cupboards full of unworn clothes can be turned into money rather than rubbish. Social media has helped too, turning lucky finds into small victories worth showing to friends.\n\nThe market has its problems. Popular brands attract convincing fakes, and photographs can hide stains, smells or damage that only appear when a parcel arrives. Prices are also unpredictable: the same item may be listed at wildly different amounts depending on the seller's optimism. Buyers must therefore judge trust from ratings, descriptions and return policies, much as they would in any other marketplace. Delivery costs can also surprise buyers, turning an apparent bargain into something barely cheaper than buying the item new.\n\nTraditional shops feel the effects in mixed ways. Some lose sales when customers choose used versions of their products, whereas others have opened their own resale sections to keep those customers and show environmental responsibility. Manufacturers, meanwhile, face a new pressure: products that fall apart quickly now earn poor second-hand prices, which quietly rewards companies that build things to last.\n\nThe second-hand economy is unlikely to replace new goods entirely, since some items, such as mattresses or safety equipment, are better bought new. But it has changed what ownership means. Increasingly, people buy with one eye on resale value, and treat possessions less as permanent property and more as things passing through their lives on the way to someone else.",
      "title": "The Rise of the Second-Hand Economy",
      "topic": "economy"
    },
    {
      "emoji": "⌚",
      "id": "sleep-tracking-gadgets",
      "keywords": [
        "estimates",
        "heart rate",
        "patterns",
        "reliable",
        "wakefulness",
        "feedback",
        "anxiety",
        "trends",
        "unrefreshed",
        "routines"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "FALSE",
          "explain": "Ý \"Sleep trackers measure brain activity directly…\": Bài viết nói ngược lại: \"Most trackers do not measure the brain at all\", chúng chỉ theo dõi chuyển động và nhịp tim rồi đoán → FALSE.",
          "q": "Sleep trackers measure brain activity directly while you sleep.",
          "type": "tfng"
        },
        {
          "answer": "TRUE",
          "explain": "Ý \"Some people change their habits after…\": Bài viết cho biết dữ liệu \"can persuade them to change habits they had ignored for years\", tức một số người thay đổi thói quen nhờ thấy quy luật giấc ngủ → TRUE.",
          "q": "Some people change their habits after seeing patterns in their sleep data.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Rings measure sleep more accurately than…\": Bài chỉ nhắc chung \"Watches and rings that promise to measure your sleep\" mà không so sánh loại nào đo chính xác hơn, nên không đủ căn cứ kết luận → NOT GIVEN.",
          "q": "Rings measure sleep more accurately than watches.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"Because lying still while awake looks like sleep to its sensors\" là đáp án đúng (B) vì bài viết: \"lying still while awake can look like sleep\". A sai vì bài không nhắc pin yếu; C sai vì bài không nói người dùng quên đeo; D sai vì bài không nói giấc mơ làm nhiễu cảm biến nhịp tim.",
          "options": [
            "Because its battery runs low at night.",
            "Because lying still while awake looks like sleep to its sensors.",
            "Because users often forget to wear it.",
            "Because dreams confuse the heart-rate sensor."
          ],
          "q": "Why can a tracker mistake wakefulness for sleep?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"Looking at trends over weeks rather than single nights\" là đáp án đúng (D) vì \"Looking at trends over several weeks is more meaningful than reacting to one bad score\". A sai vì bài cảnh báo việc ám ảnh điểm số gây lo âu; B sai vì người ngáy to nên \"talk to a doctor instead of buying a more expensive gadget\"; C sai vì \"how you feel during the day matters more than any single graph\".",
          "options": [
            "Checking your score as soon as you wake up.",
            "Buying a more expensive gadget if you snore.",
            "Ignoring how you feel if the graph looks good.",
            "Looking at trends over weeks rather than single nights."
          ],
          "q": "What does the writer recommend?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Some trackers follow breathing as well as movement and heart rate.",
          "answer": "TRUE",
          "explain": "Ý \"Some trackers follow breathing as well…\": bài viết nói thiết bị \"follow movement, heart rate and sometimes breathing\" → TRUE"
        },
        {
          "type": "mcq",
          "q": "In paragraph 4, someone who wakes 'unrefreshed' wakes up…",
          "options": [
            "too early in the morning",
            "feeling hungry and thirsty",
            "in a different room",
            "still feeling tired"
          ],
          "answer": 3,
          "explain": "\"still feeling tired\" là đáp án đúng (D) vì câu \"Anyone who regularly wakes unrefreshed, snores heavily or falls asleep at dangerous moments should talk to a doctor\" mô tả người ngủ dậy vẫn mệt, chưa hồi sức. A sai vì từ này không nói về giờ thức dậy; B sai vì đói khát không được nhắc; C sai vì từ này không liên quan tới nơi ngủ."
        },
        {
          "type": "mcq",
          "q": "What does the writer say some anxious users do?",
          "options": [
            "They sleep with two devices at once.",
            "They cancel their morning exercise.",
            "They check the score every hour.",
            "They stop drinking coffee entirely."
          ],
          "answer": 1,
          "explain": "\"They cancel their morning exercise.\" là đáp án đúng (B) vì bài viết kể có người \"cancelling morning exercise because an app told them they had slept badly\". A sai vì bài không nhắc dùng hai thiết bị; C sai vì bài chỉ nói nhiều người xem điểm trước khi rời giường, không phải mỗi giờ; D sai vì cà phê muộn chỉ là một thói quen được phát hiện qua dữ liệu, không phải hành động của người lo âu."
        }
      ],
      "summaryVi": "Đồng hồ và nhẫn theo dõi giấc ngủ chỉ ước lượng qua chuyển động và nhịp tim, hữu ích để xem xu hướng nhưng dễ gây lo âu nếu tin tuyệt đối vào điểm số.",
      "summaryEn": "Sleep gadgets give rough estimates that can reveal helpful patterns, but treating their scores as exact can cause worry, so how you feel matters more.",
      "text": "Watches and rings that promise to measure your sleep have become common gifts, and many owners check a sleep score before they even get out of bed. The devices are attractive because sleep feels mysterious: we cannot watch ourselves doing it, so a neat graph in the morning seems to offer control. Yet the numbers on the screen are estimates, not direct measurements, and treating them as exact can create problems that did not exist before.\n\nMost trackers do not measure the brain at all. Instead, they follow movement, heart rate and sometimes breathing, then use patterns to guess when you were in light, deep or dreaming sleep. This guessing works reasonably well for spotting broad habits, such as going to bed at very different times each night. It is far less reliable at judging single nights, because lying still while awake can look like sleep, and restless sleep can look like wakefulness.\n\nFor some people, the feedback is genuinely useful. Seeing that late coffee or long afternoon naps match their worst nights can persuade them to change habits they had ignored for years. The danger begins when the score becomes a source of anxiety. Some users report lying awake worrying about tomorrow's number, or cancelling morning exercise because an app told them they had slept badly, even when they actually feel fine.\n\nA sensible approach is to treat the device as a rough diary rather than a medical judge. Looking at trends over several weeks is more meaningful than reacting to one bad score, and how you feel during the day matters more than any single graph. Anyone who regularly wakes unrefreshed, snores heavily or falls asleep at dangerous moments should talk to a doctor instead of buying a more expensive gadget.\n\nSleep trackers, then, are neither magic nor useless. They can reveal patterns and support better routines, provided their limits are understood. The best measure of a good night remains an old-fashioned one: waking up able to think clearly and get through the day without fighting to stay awake.",
      "title": "Sleep Trackers: Helpful or Harmful?",
      "topic": "technology"
    },
    {
      "emoji": "📊",
      "id": "sports-data-analysis",
      "keywords": [
        "analysts",
        "instinct",
        "tactics",
        "exhaustion",
        "patterns",
        "recovery",
        "statistics",
        "samples",
        "spreadsheets",
        "advantage"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Tracking players in training can help…\": Bài viết nói việc theo dõi giúp phát hiện cầu thủ gần kiệt sức để \"sessions can be adjusted before an injury occurs\", tức điều chỉnh buổi tập trước khi chấn thương xảy ra → TRUE.",
          "q": "Tracking players in training can help prevent injuries.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Most supporters prefer data-based tactics to…\": Bài chỉ nói \"Supporters sometimes mock this change\" và một số cổ động viên thấy lối chơi mới thận trọng, không nói đa số thích lối nào hơn → NOT GIVEN.",
          "q": "Most supporters prefer data-based tactics to instinctive play.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Statistics can measure a player's courage…\": Bài viết nói ngược lại: \"data cannot measure courage, mood or the trust between players\" → FALSE.",
          "q": "Statistics can measure a player's courage and mood.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"Because the numbers show they rarely succeed\" là đáp án đúng (B) vì các đội tránh sút xa do \"the numbers show how rarely they succeed\". A sai vì cổ động viên thấy lối chơi thận trọng nhàm chán, đó không phải lý do đội tránh sút xa; C sai vì bài không nhắc trọng tài; D sai vì bài không nói cầu thủ không sút xa được.",
          "options": [
            "Because fans find them boring.",
            "Because the numbers show they rarely succeed.",
            "Because referees discourage them.",
            "Because players cannot kick that far."
          ],
          "q": "Why do some teams avoid long shots from poor positions?",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"As an adviser combined with their own judgement\" là đáp án đúng (C) vì họ \"treat analysis as an adviser rather than a boss\" và kết hợp báo cáo với quan sát thực tế. A sai vì trái hẳn với câu trích; B sai vì báo cáo đến \"before, during and after games\"; D sai vì họ vẫn dựa vào điều \"they see in training\".",
          "options": [
            "As a boss that decides everything.",
            "Only after matches, never during them.",
            "As an adviser combined with their own judgement.",
            "Instead of watching training sessions."
          ],
          "q": "How do the most successful coaches use analysis?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Coaches now receive data reports only after matches.",
          "answer": "FALSE",
          "explain": "Ý \"Coaches now receive data reports only…\": bài viết nói huấn luyện viên \"now receive reports before, during and after games\" → FALSE"
        },
        {
          "type": "mcq",
          "q": "Why can data from only a few matches be misleading?",
          "options": [
            "Luck can look like a real pattern.",
            "Players behave differently on camera.",
            "Analysts often record the wrong games.",
            "Weather changes the numbers each week."
          ],
          "answer": 0,
          "explain": "\"Luck can look like a real pattern.\" là đáp án đúng (A) vì bài viết nói \"Small samples mislead too: a handful of matches can make luck look like a pattern.\" B sai vì bài không nhắc máy quay; C sai vì không có chi tiết ghi nhầm trận; D sai vì thời tiết không được nêu."
        },
        {
          "type": "mcq",
          "q": "What kind of 'vital work' might a player do that is hard to count?",
          "options": [
            "scoring goals from long distances",
            "running further than any teammate",
            "pulling defenders away from others",
            "winning the ball in every match"
          ],
          "answer": 2,
          "explain": "\"pulling defenders away from others\" là đáp án đúng (C) vì ví dụ trong bài là \"dragging defenders away from teammates\". A sai vì sút xa là thứ số liệu ghi lại được và nhiều đội còn tránh làm; B sai vì quãng đường chạy được đo bằng dữ liệu; D sai vì giành bóng cũng được ghi nhận, và bài không nói ai giành bóng mọi trận."
        }
      ],
      "summaryVi": "Dữ liệu đang thay đổi cách huấn luyện và chiến thuật thể thao, nhưng số liệu có giới hạn và không thay thế được phán đoán của huấn luyện viên.",
      "summaryEn": "Data now shapes training and tactics in professional sport, but numbers miss important human qualities, so the best coaches mix analysis with judgement.",
      "text": "In many professional sports, the most important new team member never touches the ball. Analysts sit behind laptops, recording every pass, sprint and shot, and turning matches into streams of numbers. Coaches who once relied almost entirely on instinct now receive reports before, during and after games. Supporters sometimes mock this change as turning sport into accounting, but the influence of data on training and tactics is now hard to deny.\n\nIn training, measurement can protect athletes as well as push them. Tracking how far and how fast players run helps staff notice when someone is close to exhaustion, so sessions can be adjusted before an injury occurs. In matches, data can reveal patterns that the eye misses: for example, that a team creates most of its chances after winning the ball in a particular area, or that a player performs worse after several short recovery periods.\n\nTactics have changed as a result. Some teams now avoid long shots from poor positions because the numbers show how rarely they succeed, preferring to work the ball closer to goal. Others press opponents in specific zones where mistakes are most likely. These choices can look cautious or even boring to fans who grew up with a more instinctive style, whereas coaches see them as removing unnecessary gambles.\n\nYet statistics have clear limits. Numbers describe what happened, not always why it happened, and a player who looks average in the data may be doing vital work that is hard to count, such as dragging defenders away from teammates. Small samples mislead too: a handful of matches can make luck look like a pattern. Above all, data cannot measure courage, mood or the trust between players when a game turns against them.\n\nThe most successful coaches therefore treat analysis as an adviser rather than a boss. They combine reports with what they see in training and know about individual characters, and they remain willing to ignore the numbers when the moment demands it. Sport is still played by people, not spreadsheets, but people who understand the numbers now start with an advantage.",
      "title": "Numbers in the Dugout: Data in Sport",
      "topic": "sport"
    },
    {
      "emoji": "🍵",
      "id": "tea-around-the-world",
      "keywords": [
        "ceremony",
        "black tea",
        "green tea",
        "mint tea",
        "foam",
        "spices",
        "ginger",
        "clay",
        "customs",
        "guests"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"In Japan green tea is served…\": Bài viết nói rõ: \"green tea is served without milk or sugar\" – trà xanh ở Nhật được phục vụ không sữa, không đường → TRUE.",
          "q": "In Japan, green tea is served without milk or sugar.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"In Morocco mint tea is served…\": Bài viết nói ngược lại về trà bạc hà Ma-rốc: \"It is very sweet\" – trà rất ngọt, tức có đường → FALSE.",
          "q": "In Morocco, mint tea is served without sugar.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"British people drink more tea than…\": Bài chỉ nói trà là một trong những đồ uống phổ biến nhất thế giới: \"Tea is one of the most popular drinks in the world\", không hề xếp hạng nước nào uống trà nhiều nhất nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "British people drink more tea than people in any other country.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"To create a light foam on top\" là đáp án đúng (B) vì bài viết: trà được rót từ trên cao \"which creates a light foam on top\" – tạo lớp bọt nhẹ trên mặt. A sai vì bài không nói rót cao để làm nguội trà. C sai vì vị ngọt đến từ đường, không phải cách rót. D sai vì bài không nhắc việc rót nhanh hơn.",
          "options": [
            "To cool it down quickly.",
            "To create a light foam on top.",
            "To make it taste sweeter.",
            "To fill the glass faster."
          ],
          "q": "Why is Moroccan mint tea poured from a height?",
          "type": "mcq"
        },
        {
          "answer": 2,
          "explain": "\"Milk, sugar, and spices\" là đáp án đúng (C) vì bài viết: chai là trà đun với \"milk, sugar, and spices such as ginger and cardamom\". A sai vì bạc hà và bọt là đặc điểm của trà Ma-rốc. B sai vì trà xanh không sữa, không đường là cách uống ở Nhật, và bài không nhắc chanh. D sai vì trà đen pha sữa mới là cách uống phổ biến ở Anh, còn chai luôn có sữa.",
          "options": [
            "Mint leaves and foam.",
            "Green tea and lemon.",
            "Milk, sugar, and spices.",
            "Black tea without milk."
          ],
          "q": "What is chai made with?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Chai from street sellers is cheaper than tea in cafés.",
          "answer": "NOT GIVEN",
          "explain": "Ý \"Chai from street sellers is cheaper…\": bài chỉ nói chai \"often bought from a street seller in a small clay cup\", không so sánh giá với trà ở quán → NOT GIVEN"
        },
        {
          "type": "mcq",
          "q": "In Britain, who might be offered a cup of tea?",
          "options": [
            "only family members at breakfast",
            "someone who has had bad news",
            "guests at a formal ceremony",
            "children after school"
          ],
          "answer": 1,
          "explain": "\"someone who has had bad news\" là đáp án đúng (B) vì bài viết nói \"A cup of tea is offered to visitors, workers, and anyone who has had bad news.\" A sai vì trà được mời cả khách và người làm, không chỉ người nhà; C sai vì nghi lễ trà trang trọng là ở Nhật; D sai vì bài không nhắc trẻ em tan học."
        },
        {
          "type": "mcq",
          "q": "Where tea is special, what do people tend to do?",
          "options": [
            "drink it quickly at work",
            "add more milk and sugar",
            "buy it from street sellers",
            "slow down and notice details"
          ],
          "answer": 3,
          "explain": "\"slow down and notice details\" là đáp án đúng (D) vì bài viết nói \"Where it is special, people slow down and pay attention to the taste, the cup, and the company.\" A sai vì uống cả ngày ở văn phòng là chuyện của nơi trà rẻ và phổ biến; B sai vì bài không gắn sữa, đường với trà đặc biệt; C sai vì mua ở hàng rong là ví dụ riêng của chai ở Ấn Độ."
        }
      ],
      "summaryVi": "Trà được pha và thưởng thức rất khác nhau ở Anh, Nhật Bản, Ma-rốc và Ấn Độ, nhưng ở đâu trà cũng là dịp để dừng lại và trò chuyện.",
      "summaryEn": "Tea is prepared and served in many different ways across cultures, but everywhere it offers people a reason to pause and spend time together.",
      "text": "Tea is one of the most popular drinks in the world, but people prepare and enjoy it in very different ways. In some countries it is a quick drink at breakfast; in others, making tea is a slow ceremony that can take an hour.\n\nIn Britain, most people drink black tea with milk, often with sugar. A cup of tea is offered to visitors, workers, and anyone who has had bad news. In Japan, by contrast, green tea is served without milk or sugar, and the traditional tea ceremony is quiet and careful, with every movement planned.\n\nIn Morocco, mint tea is poured from a height into small glasses, which creates a light foam on top. It is very sweet and is a sign of welcome for guests. In India, many people drink chai, tea boiled with milk, sugar, and spices such as ginger and cardamom, often bought from a street seller in a small clay cup.\n\nTea customs also show how people live. Where tea is cheap and common, it is drunk all day in offices and homes. Where it is special, people slow down and pay attention to the taste, the cup, and the company.\n\nHowever it is made, tea is rarely just a drink. It is a reason to stop, to talk, and to share a few quiet minutes with other people.",
      "title": "Tea Around the World",
      "topic": "food"
    },
    {
      "emoji": "⭐",
      "id": "trust-in-online-reviews",
      "keywords": [
        "manipulate",
        "invented",
        "incentivised",
        "sincere",
        "inflation",
        "trustworthy",
        "checkable",
        "exaggeration",
        "verdicts",
        "substitute"
      ],
      "level": "B2",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"People with extreme experiences are more…\": Bài viết nói \"people with extreme experiences, wonderful or terrible, are far more likely to write than the quietly satisfied majority\" → TRUE.",
          "q": "People with extreme experiences are more likely to write reviews than satisfied customers.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"A high average rating always means…\": Bài viết chỉ ra điểm số bị lạm phát khiến \"a perfectly decent business can look like a failure beside competitors with inflated averages\", nên điểm cao không luôn nghĩa là tốt hơn → FALSE.",
          "q": "A high average rating always means a business is better than its competitors.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"Restaurants receive more fake reviews than…\": Bài chỉ nhắc chung việc \"booking a hotel, choosing a restaurant\" mà không so sánh ngành nào nhận nhiều đánh giá giả hơn, nên không kết luận được → NOT GIVEN.",
          "q": "Restaurants receive more fake reviews than hotels do.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"The writer received something in exchange for praise\" là đáp án đúng (B) vì \"a customer receives a discount or free product in exchange for a positive write-up\", nên khó độc lập. A sai vì người viết là khách hàng, không phải chủ doanh nghiệp; C sai vì bài không nói loại đánh giá này thiếu chi tiết; D sai vì bài không nhắc độ dài.",
          "options": [
            "It is always written by the business owner.",
            "The writer received something in exchange for praise.",
            "It never mentions specific details.",
            "It is usually too long to read."
          ],
          "q": "Why might an incentivised review be a problem?",
          "type": "mcq"
        },
        {
          "answer": 3,
          "explain": "\"Reviews with specific, checkable facts\" là đáp án đúng (D) vì \"Detailed reviews that mention specific, checkable facts are usually more trustworthy than short bursts of praise or anger\", nên A sai. B sai vì \"A mixture of opinions is healthier than total agreement\"; C sai vì \"recent reviews matter more than old ones\".",
          "options": [
            "Short bursts of praise",
            "Reviews that all agree with each other",
            "The oldest reviews available",
            "Reviews with specific, checkable facts"
          ],
          "q": "Which reviews does the writer consider more trustworthy?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Recent reviews matter more if a business has changed owners.",
          "answer": "TRUE",
          "explain": "Ý \"Recent reviews matter more if a…\": bài viết nói \"recent reviews matter more than old ones if a business has changed owners or standards\" → TRUE"
        },
        {
          "type": "mcq",
          "q": "In paragraph 3, rating 'inflation' means…",
          "options": [
            "ratings becoming harder to find",
            "reviews getting much longer",
            "scores rising near the top",
            "fewer people leaving reviews"
          ],
          "answer": 2,
          "explain": "\"scores rising near the top\" là đáp án đúng (C) vì bài giải thích \"When almost everything scores near the top, small differences stop meaning much\" A sai vì điểm vẫn hiện rõ, chỉ là kém ý nghĩa; B sai vì độ dài nhận xét không liên quan tới lạm phát điểm; D sai vì bài không nói số người viết giảm đi."
        },
        {
          "type": "mcq",
          "q": "What might the same phrases in many reviews suggest?",
          "options": [
            "The comments were produced to order.",
            "The business has many loyal fans.",
            "The reviewers all visited together.",
            "The website has a technical fault."
          ],
          "answer": 0,
          "explain": "\"The comments were produced to order.\" là đáp án đúng (A) vì bài viết nói cụm từ lặp lại là \"a sign that comments may have been produced to order\". B sai vì bài coi đó là dấu hiệu đáng ngờ, không phải khách trung thành; C sai vì bài không nói người viết đi cùng nhau; D sai vì lỗi kỹ thuật không được nhắc."
        }
      ],
      "summaryVi": "Đánh giá trực tuyến dễ bị thao túng bởi bình luận giả, ưu đãi đổi lời khen và lạm phát điểm số; bài viết hướng dẫn cách đọc để đánh giá độ tin cậy.",
      "summaryEn": "Online reviews are powerful but easy to manipulate and exaggerate, so readers should weigh the details and patterns rather than trust the star rating alone.",
      "text": "Before booking a hotel, choosing a restaurant or buying headphones, many people now read what strangers say about them online. Reviews feel like advice from fellow customers rather than advertising, which is exactly why businesses value them so highly. A row of glowing stars can fill tables and sell products, whereas a handful of angry comments can empty a shop. That power, however, gives people strong reasons to manipulate what readers see.\n\nSome reviews are simply invented. Companies or their rivals may post praise or criticism for places they have never visited, sometimes in large numbers and in suspiciously similar language. Others are incentivised: a customer receives a discount or free product in exchange for a positive write-up, which may be sincere but is hardly independent. Even honest reviews can mislead, because people with extreme experiences, wonderful or terrible, are far more likely to write than the quietly satisfied majority.\n\nRatings also suffer from inflation. When almost everything scores near the top, small differences stop meaning much, and a perfectly decent business can look like a failure beside competitors with inflated averages. Readers who rely only on the headline number may therefore choose worse options than readers who examine what reviewers actually describe: noise, cleanliness, waiting times, or how staff handled a problem. A business with a slightly lower average but hundreds of detailed comments may be a safer choice than one with a perfect score and very few.\n\nCareful readers can still learn a lot. Detailed reviews that mention specific, checkable facts are usually more trustworthy than short bursts of praise or anger. A mixture of opinions is healthier than total agreement, and recent reviews matter more than old ones if a business has changed owners or standards. It also helps to notice whether the same phrases appear again and again, a sign that comments may have been produced to order.\n\nOnline reviews, then, are best treated as evidence to be weighed rather than verdicts to be obeyed. They can reveal patterns that advertising would hide, provided readers stay alert to manipulation and exaggeration. The stars are a starting point for judgement, not a substitute for it.",
      "title": "How Far Can We Trust Online Reviews?",
      "topic": "media"
    },
    {
      "emoji": "⛅",
      "id": "weather-and-mood",
      "keywords": [
        "energy",
        "mood",
        "sunlight",
        "daylight",
        "regular",
        "trapped",
        "uncomfortable",
        "habits",
        "exercise",
        "activities"
      ],
      "level": "B1",
      "questions": [
        {
          "answer": "TRUE",
          "explain": "Ý \"Some people feel tired and lose…\": Bài viết nói rõ: vào mùa đông, \"some people feel tired and lose interest in things they normally enjoy\" – một số người thấy mệt và mất hứng thú với những việc thường thích → TRUE.",
          "q": "Some people feel tired and lose interest in things during winter.",
          "type": "tfng"
        },
        {
          "answer": "FALSE",
          "explain": "Ý \"Everyone feels happiest on hot sunny…\": Bài viết nói ngược lại: \"Others find bright heat uncomfortable and feel happiest on a cool, cloudy day\" – có người thấy nóng nắng khó chịu và vui nhất vào ngày mát, nhiều mây → FALSE.",
          "q": "Everyone feels happiest on hot, sunny days.",
          "type": "tfng"
        },
        {
          "answer": "NOT GIVEN",
          "explain": "Ý \"People who live in sunny countries…\": Bài chỉ kết luận thời tiết là một phần của bức tranh tổng thể: \"it is only one part of the picture\", không hề so sánh mức độ hạnh phúc giữa các nước nắng và mưa nên không đủ căn cứ để kết luận → NOT GIVEN.",
          "q": "People who live in sunny countries are happier than people in rainy countries.",
          "type": "tfng"
        },
        {
          "answer": 1,
          "explain": "\"It helps the body keep a regular sleep pattern\" là đáp án đúng (B) vì bài viết: \"Daylight helps the body keep a regular sleep pattern\", và người ngủ ngon thường thấy khỏe hơn ban ngày. A sai vì bài không nói ánh sáng ban ngày làm thời tiết ấm hơn. C sai vì bài vẫn nhắc những người làm việc ngoài trời như nông dân và thợ xây. D sai vì bài nói buổi tối mùa đông đến sớm, không phải ngắn lại nhờ ánh sáng.",
          "options": [
            "It makes the weather warmer.",
            "It helps the body keep a regular sleep pattern.",
            "It stops people from working outside.",
            "It makes winter evenings shorter."
          ],
          "q": "Why does daylight help people feel better, according to the text?",
          "type": "mcq"
        },
        {
          "answer": 0,
          "explain": "\"Staying in bed all morning\" là đáp án đúng (A) vì bài không hề khuyên nằm trên giường cả buổi sáng. B được gợi ý: \"A walk outside at lunchtime\". C được gợi ý: \"Keeping regular sleep times\". D được gợi ý trong cùng câu: \"meeting friends, and planning enjoyable activities\".",
          "options": [
            "Staying in bed all morning.",
            "Walking outside at lunchtime.",
            "Keeping regular sleep times.",
            "Meeting friends."
          ],
          "q": "Which habit is NOT suggested for dark days?",
          "type": "mcq"
        },
        {
          "type": "tfng",
          "q": "Outdoor workers worry about rain mainly because grey skies make them sad.",
          "answer": "FALSE",
          "explain": "Ý \"Outdoor workers worry about rain mainly…\": bài viết nói họ lo về mưa \"for practical reasons, not because of the grey sky itself\" → FALSE"
        },
        {
          "type": "mcq",
          "q": "Why is a lunchtime walk helpful even on cloudy days?",
          "options": [
            "It helps people make new friends.",
            "It keeps the body warm all afternoon.",
            "It makes the clouds clear more quickly.",
            "It gives the body daylight and exercise."
          ],
          "answer": 3,
          "explain": "\"It gives the body daylight and exercise.\" là đáp án đúng (D) vì bài viết nói \"A walk outside at lunchtime, even when it is cloudy, gives the body daylight and exercise.\" A sai vì gặp bạn bè là một thói quen riêng; B sai vì bài không nói đi bộ giữ ấm cả buổi chiều; C sai vì đi bộ không thể làm mây tan."
        },
        {
          "type": "mcq",
          "q": "What is the writer's overall view of weather and mood?",
          "options": [
            "Weather has no effect on feelings.",
            "Weather is one factor among many.",
            "Sunny weather makes everyone happy.",
            "Only sleep affects our mood."
          ],
          "answer": 1,
          "explain": "\"Weather is one factor among many.\" là đáp án đúng (B) vì đoạn cuối nói thời tiết có ảnh hưởng \"but it is only one part of the picture\". A sai vì bài nói thời tiết \"probably does affect how many of us feel\"; C sai vì có người \"feel happiest on a cool, cloudy day\"; D sai vì sức khỏe, công việc và người xung quanh cũng quan trọng như vậy."
        }
      ],
      "summaryVi": "Ánh sáng ban ngày và những tối mùa đông u ám có thể ảnh hưởng tâm trạng, nhưng mỗi người mỗi khác và vài thói quen nhỏ có thể giúp ích.",
      "summaryEn": "Weather, especially daylight, can affect how people feel, but sleep, health, work and relationships matter just as much, and simple habits help on dull days.",
      "text": "On a bright spring morning, many people feel full of energy. On a dark, rainy afternoon in winter, the same people may feel slow and sad. It is natural to ask whether the weather really changes our mood, or whether we only imagine it.\n\nSunlight seems to matter. Daylight helps the body keep a regular sleep pattern, and people who sleep well usually feel better during the day. In winter, when mornings are dark and evenings come early, some people feel tired and lose interest in things they normally enjoy.\n\nBut people are different. Some love hot, sunny days and feel trapped indoors when it rains. Others find bright heat uncomfortable and feel happiest on a cool, cloudy day. Farmers, builders, and others who work outside may worry about rain for practical reasons, not because of the grey sky itself.\n\nSmall habits can help on dark days. A walk outside at lunchtime, even when it is cloudy, gives the body daylight and exercise. Keeping regular sleep times, meeting friends, and planning enjoyable activities can also lift the mood when the weather is poor.\n\nThe weather probably does affect how many of us feel, but it is only one part of the picture. Sleep, health, work, and the people around us matter just as much, whatever the sky is doing.",
      "title": "Does the Weather Change Our Mood?",
      "topic": "science"
    },
  );
})(typeof self !== 'undefined' ? self : this);
