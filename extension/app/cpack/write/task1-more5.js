/* Đề Writing Task 1 Academic bổ sung (đợt 5: 8 đề đủ 6 dạng) + bài mẫu band 8 có chú thích (tự biên soạn – DỮ LIỆU MINH HỌA, không phải số liệu thật) */
(function (g) {
  g.TASK1_MORE = (g.TASK1_MORE || []).concat([
    { id: 'birdcounts', type: 'line', title: 'The line graph shows the number of breeding pairs (in thousands) of three bird species in one country between 2000 and 2025.',
      x: ['2000', '2005', '2010', '2015', '2020', '2025'], unit: 'thousand pairs',
      series: [['Skylark', [62, 55, 47, 41, 36, 33]], ['Barn owl', [8, 6.5, 7, 8.5, 10, 11]], ['Red kite', [0.5, 2, 5, 9, 13, 15]]],
      overview: 'Overall, the skylark remained by far the most numerous species despite almost halving, whereas both birds of prey recovered, with the red kite growing most dramatically and overtaking the barn owl.' },
    { id: 'hometypes', type: 'bar', title: 'The bar chart shows the percentage of households living in detached houses, terraced houses and flats in four cities in 2024.',
      x: ['Norhaven', 'Calder', 'Westbury', 'Ashport'], unit: '%',
      series: [['Detached houses', [12, 35, 22, 48]], ['Terraced houses', [28, 40, 45, 30]], ['Flats', [60, 25, 33, 22]]],
      overview: 'Overall, housing patterns varied considerably: flats dominated in Norhaven, terraced houses were the most common type in Calder and Westbury, and detached houses prevailed in Ashport.' },
    { id: 'freightmodes', type: 'pie', title: 'The pie charts show the proportion of goods transported by five different methods in one country in 2000 and 2025, measured in tonne-kilometres.',
      pies: [['2000', [['Road', 58], ['Rail', 14], ['Inland waterways', 12], ['Pipeline', 13], ['Air', 3]]], ['2025', [['Road', 49], ['Rail', 22], ['Inland waterways', 9], ['Pipeline', 15], ['Air', 5]]]],
      overview: 'Overall, road remained the main way of moving goods although its share fell; rail gained the most ground, pipelines and air rose slightly, and inland waterways declined.' },
    { id: 'farmlanduse', type: 'pie', title: 'The pie charts show how the farmland in one region was used in 1990 and 2025.',
      pies: [['1990', [['Cereals', 46], ['Grazing', 32], ['Vegetables', 10], ['Fruit orchards', 7], ['Wildlife habitat', 5]]], ['2025', [['Cereals', 33], ['Grazing', 25], ['Vegetables', 12], ['Fruit orchards', 10], ['Wildlife habitat', 20]]]],
      overview: 'Overall, cereals and grazing occupied the most land in both years but their combined share fell considerably, while land set aside for wildlife expanded dramatically.' },
    { id: 'broadbandspeed', type: 'table', title: 'The table shows the percentage of homes with a fibre broadband connection, the average download speed and the average monthly price of a broadband package in five countries in 2024.',
      head: ['Country', 'Homes with fibre (%)', 'Average download speed (Mbps)', 'Average monthly price ($)'],
      rows: [['Fennmark', 88, 210, 32], ['Galtria', 64, 150, 41], ['Holvane', 35, 78, 47], ['Istara', 92, 245, 28], ['Jorvenna', 18, 42, 39]],
      overview: 'Overall, countries with wider fibre coverage generally had faster and cheaper broadband; Istara and Fennmark performed best, whereas Holvane and Jorvenna lagged well behind.' },
    { id: 'cheesemaking', type: 'process', title: 'The diagram shows how cheese is made.',
      steps: ['Fresh milk is collected from farms and tested for quality', 'The milk is heated to kill harmful bacteria', 'Starter cultures and rennet are added, causing the milk to thicken', 'The firm mixture is cut into small pieces called curds', 'The liquid whey is drained off and the curds are pressed into moulds', 'The cheeses are soaked in salt water for one to two days', 'The cheeses are left to mature in a cool store for three to twelve months', 'The mature cheese is cut, wrapped and sent to shops'],
      overview: 'Overall, cheese making has eight stages, from the collection of milk to the delivery of packaged cheese to shops; maturation is by far the longest stage.' },
    { id: 'citypark', type: 'map', title: 'The maps show a public park in a city in 2005 and today.', road: 'Park Lane',
      maps: [['2005', [['Grass field', 1, 1, 2, 2, '#86efac'], ['Car park', 1, 3, 2, 1, '#94a3b8'], ['Bowling green', 3, 1, 2, 1, '#16a34a'], ['Tennis courts', 3, 2, 2, 1, '#f59e0b'], ['Pond', 3, 3, 2, 1, '#38bdf8']]],
             ['Today', [['Wildflower meadow', 1, 1, 2, 1, '#a3e635'], ['Playground', 1, 2, 1, 1, '#e5484d'], ['Outdoor gym', 2, 2, 1, 1, '#c026d3'], ['Café and toilets', 1, 3, 2, 1, '#6d5dfc'], ['Community garden', 3, 1, 2, 1, '#16a34a'], ['Tennis courts', 3, 2, 2, 1, '#f59e0b'], ['Pond with boardwalk', 3, 3, 2, 1, '#38bdf8']]]],
      overview: 'Overall, the park has been redesigned to offer a wider range of facilities; the tennis courts and the pond have been kept, whereas the car park and the bowling green have gone.' },
    { id: 'airfield', type: 'map', title: 'The maps show the site of a former military airfield in 1995 and today.', road: 'Airfield Road',
      maps: [['1995', [['Runway', 1, 1, 2, 3, '#64748b'], ['Hangars', 3, 1, 2, 1, '#94a3b8'], ['Control tower', 3, 2, 2, 1, '#f59e0b'], ['Farmland', 3, 3, 2, 1, '#fcd34d']]],
             ['Today', [['Solar farm', 1, 1, 2, 2, '#0ea5a4'], ['Cycle track (former runway)', 1, 3, 2, 1, '#e5484d'], ['Business park (former hangars)', 3, 1, 2, 1, '#6d5dfc'], ['Aviation museum (former control tower)', 3, 2, 2, 1, '#c026d3'], ['Housing estate', 3, 3, 2, 1, '#c2410c']]]],
      overview: 'Overall, the airfield has been redeveloped for energy, business, leisure and housing; flying has stopped, but several original structures have been given new uses.' },
  ]);

  g.MODELS = (g.MODELS || []).concat([
    { id: 't1-birdcounts', task: 1, ref: 'birdcounts', band: '8.0', words: 194,
      notes: {
          "TA": "Tổng quan nêu chim sơn ca vẫn đông nhất dù giảm gần một nửa, hai loài chim săn mồi phục hồi và diều đỏ vượt cú lợn; số liệu đầu, giữa, cuối kì chính xác, có bội số và thời điểm giao nhau.",
          "CC": "Thân bài 1 xuất phát điểm và sơn ca, thân bài 2 hai loài tăng; nối bằng Over the next quarter of a century, meanwhile, As a result.",
          "LR": "Từ vựng chính xác: by far the most numerous, almost absent, made a remarkable recovery, dipped, thirty times.",
          "GRA": "So sánh bội số (nearly eight times), bị động (was overtaken by) và phân từ (dropping, reaching); không lỗi."
      },
      text: `<<Mở bài>> The line graph [[illustrates|minh họa]] changes in the number of breeding pairs of skylarks, barn owls and red kites in one country [[between 2000 and 2025|từ năm 2000 đến năm 2025]].

<<Tổng quan>> {{Overall}}, the skylark remained [[by far the most numerous|đông nhất với khoảng cách lớn]] species, {{although}} its population [[almost halved|giảm gần một nửa]]. {{By contrast}}, both birds of prey [[recovered|phục hồi]], with the red kite [[showing the most dramatic growth|tăng mạnh nhất]] and [[overtaking|vượt qua]] the barn owl.

<<Thân bài 1>> In 2000, there were 62,000 pairs of skylarks, [[nearly eight times|gần gấp tám lần]] the number of barn owls (8,000), {{while}} red kites were [[almost absent|gần như vắng bóng]], with only 500 pairs. {{Over the next quarter of a century}}, the skylark population [[fell continuously|giảm liên tục]], [[dropping to|giảm xuống]] 47,000 in 2010 {{and}} 36,000 in 2020, {{before}} [[the decline slowed|đà giảm chậm lại]], with the figure standing at 33,000 in 2025.

<<Thân bài 2>> The red kite, {{meanwhile}}, [[made a remarkable recovery|phục hồi ngoạn mục]]. Its numbers [[climbed steadily|tăng đều]] to 5,000 pairs in 2010 {{and}} 13,000 in 2020, [[reaching|đạt]] 15,000 by the end of the period, [[thirty times|gấp ba mươi lần]] the original figure. The barn owl [[followed a different pattern|theo một xu hướng khác]]: it [[dipped|giảm nhẹ]] to 6,500 pairs in 2005 {{but}} {{then}} [[rose gradually|tăng dần]] to 11,000 in 2025. {{As a result}}, it was [[overtaken by|bị vượt qua bởi]] the red kite [[at some point between|vào một thời điểm giữa]] 2010 and 2015.` },
    { id: 't1-hometypes', task: 1, ref: 'hometypes', band: '8.0', words: 185,
      notes: {
          "TA": "Tổng quan nêu loại nhà chủ đạo ở từng thành phố; số liệu cả ba loại nhà ở bốn thành phố đều được nêu, có so sánh cao nhất – thấp nhất.",
          "CC": "Thân bài 1 hai thành phố đối lập (Norhaven, Ashport), thân bài 2 hai thành phố ở giữa; nối bằng showed the opposite pattern, However, by contrast.",
          "LR": "Từ vựng chính xác: the dominant form, prevailed, stood out, fell between these two extremes, considerably more widespread.",
          "GRA": "Dùng đúng respectively, so sánh nhất và hơn, mệnh đề with + danh từ; không lỗi."
      },
      text: `<<Mở bài>> The bar chart [[compares|so sánh]] the proportion of households living in detached houses, terraced houses and flats in four cities in 2024.

<<Tổng quan>> {{Overall}}, the [[pattern of housing|cơ cấu nhà ở]] [[varied considerably|khác nhau đáng kể]] from city to city. Flats were [[the dominant form|loại hình chủ đạo]] in Norhaven, terraced houses were the most common type in Calder and Westbury, {{whereas}} detached houses [[prevailed|chiếm ưu thế]] in Ashport.

<<Thân bài 1>> Norhaven [[stood out|nổi bật]] for its [[high proportion of|tỉ lệ cao]] flat dwellers: 60% of households lived in flats, [[compared with|so với]] 28% in terraced houses and only 12% in detached homes, the lowest figure for this type in any of the four cities. Ashport [[showed the opposite pattern|cho thấy xu hướng ngược lại]], {{with}} almost half of its households (48%) in detached houses {{and}} just 22% in flats, the smallest share of flat dwellers.

<<Thân bài 2>> Calder and Westbury [[fell between these two extremes|nằm giữa hai thái cực này]]. In both cities, terraced housing was the most common type, [[accounting for|chiếm]] 40% and 45% of homes respectively. {{However}}, the two cities [[differed in|khác nhau ở]] their second most common type: in Calder, detached houses [[made up|chiếm]] 35%, {{while}} flats [[represented|chiếm]] a quarter. In Westbury, {{by contrast}}, flats (33%) were [[considerably more widespread|phổ biến hơn đáng kể]] than detached houses (22%).` },
    { id: 't1-freightmodes', task: 1, ref: 'freightmodes', band: '8.0', words: 177,
      notes: {
          "TA": "Tổng quan nêu đường bộ vẫn chiếm ưu thế dù giảm, đường sắt tăng mạnh nhất, đường thủy nội địa giảm; số liệu năm phương thức ở hai năm đều chính xác, có điểm phần trăm.",
          "CC": "Thân bài 1 năm 2000 và đường bộ, thân bài 2 các phương thức còn lại; nối bằng By 2025, however, in contrast, apart from.",
          "LR": "Từ vựng chính xác: the principal means, gained the most ground, edged up, the main beneficiary of this shift, percentage points.",
          "GRA": "Quá khứ hoàn thành (had dropped), phân từ (making it, falling) và nhượng bộ (although); chính xác."
      },
      text: `<<Mở bài>> The pie charts [[illustrate|minh họa]] how freight was moved in one country in 2000 and 2025, [[broken down by|phân chia theo]] five methods of transport.

<<Tổng quan>> {{Overall}}, road remained [[the principal means|phương thức chủ yếu]] of moving goods in both years, {{although}} its share [[declined noticeably|giảm đáng kể]]. Rail [[gained the most ground|tăng nhiều nhất]], {{while}} the proportions for pipelines and air [[edged up|nhích lên]] and inland waterways [[lost some of their share|mất một phần tỉ trọng]].

<<Thân bài 1>> In 2000, road transport [[accounted for|chiếm]] 58% of all freight, [[well over half|hơn hẳn một nửa]] of the total. Rail, pipelines and inland waterways [[each handled|mỗi loại vận chuyển]] between 12% and 14%, {{whereas}} air transport [[represented|chiếm]] a [[tiny|rất nhỏ]] 3%. {{By 2025}}, {{however}}, the share carried by road had [[dropped to|giảm xuống]] 49%, [[slightly under half|chưa đến một nửa]].

<<Thân bài 2>> Rail [[was the main beneficiary of this shift|hưởng lợi nhiều nhất từ sự chuyển dịch này]], {{as}} its share [[rose by|tăng]] eight [[percentage points|điểm phần trăm]] to 22%, [[making it|khiến nó trở thành]] the second most important method. Pipelines [[saw a modest rise|tăng nhẹ]] from 13% to 15%, {{and}} air freight [[grew from|tăng từ]] 3% to 5%, {{although}} it remained the smallest category. Inland waterways, {{in contrast}}, were the only method {{apart from}} road to [[lose ground|mất vị thế]], falling from 12% to 9%.` },
    { id: 't1-farmlanduse', task: 1, ref: 'farmlanduse', band: '8.0', words: 184,
      notes: {
          "TA": "Tổng quan nêu ngũ cốc và chăn thả vẫn lớn nhất nhưng giảm, đất cho động vật hoang dã tăng mạnh; số liệu năm mục ở hai năm chính xác, có tổng gộp và thứ hạng.",
          "CC": "Thân bài 1 hai mục giảm, thân bài 2 ba mục tăng; nối bằng meaning that, As a result, albeit, Consequently.",
          "LR": "Từ vựng chính xác: set aside for, planted with, more than three quarters, quadrupled, albeit more modestly.",
          "GRA": "Quá khứ hoàn thành (had shrunk, had decreased), mệnh đề quan hệ không xác định (which quadrupled) và phân từ (bringing); không lỗi."
      },
      text: `<<Mở bài>> The two pie charts [[compare|so sánh]] the ways in which agricultural land in one region was used in 1990 and 2025.

<<Tổng quan>> {{Overall}}, cereals and grazing [[occupied the largest areas|chiếm diện tích lớn nhất]] in both years, {{but}} [[their combined share|tỉ trọng gộp của chúng]] fell considerably. {{Meanwhile}}, the land [[set aside for|dành riêng cho]] wildlife [[expanded dramatically|mở rộng mạnh]], {{and}} vegetables and fruit [[took up|chiếm]] slightly more space.

<<Thân bài 1>> In 1990, almost half of the farmland (46%) was [[planted with|được trồng]] cereals, {{and}} a further 32% was used for grazing animals, {{meaning that}} these two uses [[covered|bao phủ]] [[more than three quarters|hơn ba phần tư]] of the region's farmland. {{By 2025}}, the share for cereals had [[shrunk to|thu hẹp còn]] a third, {{while}} grazing land had [[decreased to|giảm còn]] a quarter, [[bringing their total to|đưa tổng của chúng xuống]] 58%.

<<Thân bài 2>> The most [[striking|nổi bật]] change was the growth of wildlife habitat, {{which}} [[quadrupled|tăng gấp bốn]] from just 5% to 20%. {{As a result}}, it [[moved from being|chuyển từ chỗ là]] the smallest category to [[the third largest|lớn thứ ba]]. Vegetables and fruit orchards {{also}} [[expanded|mở rộng]], {{albeit}} [[more modestly|khiêm tốn hơn]]: the proportion of land under vegetables rose from 10% to 12%, {{while}} that devoted to fruit [[climbed from|tăng từ]] 7% to 10%. {{Consequently}}, fruit orchards [[became|trở thành]] the smallest category in 2025.` },
    { id: 't1-broadbandspeed', task: 1, ref: 'broadbandspeed', band: '8.0', words: 176,
      notes: {
          "TA": "Tổng quan nêu mối liên hệ giữa độ phủ cáp quang, tốc độ và giá, cùng nhóm dẫn đầu và nhóm cuối; số liệu ba cột của cả năm nước được nêu đủ, chỉ ra ngoại lệ về giá.",
          "CC": "Thân bài 1 ba nước khá – trung bình, thân bài 2 hai nước yếu; nối bằng yet, By contrast, Surprisingly, though, although.",
          "LR": "Từ vựng chính xác: topped the table, a close second, occupied the middle ground, roughly a third of, lagged well behind.",
          "GRA": "So sánh nhất và phân số (roughly a third of), câu bị động (were connected to) và nhượng bộ; không lỗi."
      },
      text: `<<Mở bài>> The table [[provides data on|cung cấp số liệu về]] broadband in five countries in 2024, [[covering|bao gồm]] fibre coverage, download speeds and the monthly cost of a package.

<<Tổng quan>> {{Overall}}, countries with [[wider fibre coverage|độ phủ cáp quang rộng hơn]] generally [[enjoyed|được hưởng]] faster connections at lower prices. Istara and Fennmark [[performed best|đạt kết quả tốt nhất]] [[on all three measures|trên cả ba tiêu chí]], {{whereas}} Holvane and Jorvenna [[lagged well behind|tụt lại khá xa]].

<<Thân bài 1>> Istara [[topped the table|đứng đầu bảng]], {{with}} fibre reaching 92% of homes and an average speed of 245 Mbps, {{yet}} it also had the cheapest service, at $28 a month. Fennmark was [[a close second|xếp thứ hai sát nút]]: 88% of homes had fibre, speeds averaged 210 Mbps {{and}} users paid $32. Galtria [[occupied the middle ground|ở mức trung bình]], {{with}} 64% coverage, a speed of 150 Mbps and a price of $41.

<<Thân bài 2>> {{By contrast}}, only 35% of homes in Holvane were connected to fibre, {{and}} the average speed was 78 Mbps, [[roughly a third of|khoảng một phần ba]] Istara's. [[Surprisingly|Đáng ngạc nhiên là]], {{though}}, Holvane had the [[most expensive|đắt nhất]] packages, at $47 per month. Jorvenna had [[the lowest coverage|độ phủ thấp nhất]] (18%) and the slowest speed (42 Mbps), {{although}} its price of $39 was [[somewhat lower than|thấp hơn đôi chút so với]] Galtria's and Holvane's.` },
    { id: 't1-cheesemaking', task: 1, ref: 'cheesemaking', band: '8.0', words: 180,
      notes: {
          "TA": "Tổng quan nêu tám giai đoạn từ thu gom sữa đến giao hàng, nhấn mạnh giai đoạn ủ chín dài nhất; đủ mọi bước theo đúng thứ tự.",
          "CC": "Thân bài 1 bốn bước đầu, thân bài 2 bốn bước sau; liên kết bằng To begin with, After this, Once, In the next stage, subsequently, Finally.",
          "LR": "Thuật ngữ chính xác: harmful bacteria, rennet, curds, whey, drained off, left to mature, dispatched.",
          "GRA": "Bị động đa dạng (is heated, are pressed, being left), mệnh đề quan hệ không xác định (which causes) và mệnh đề thời gian (once, before); chính xác."
      },
      text: `<<Mở bài>> The diagram [[shows|cho thấy]] the [[sequence of stages|chuỗi các giai đoạn]] by which cheese is made from fresh milk.

<<Tổng quan>> {{Overall}}, the process [[consists of|gồm]] eight stages, starting with the collection of milk from farms and [[ending with|kết thúc bằng]] the delivery of packaged cheese to shops. The longest stage is [[maturation|ủ chín]], {{which}} can [[last up to|kéo dài tới]] a year.

<<Thân bài 1>> {{To begin with}}, fresh milk is collected from farms {{and}} [[tested for quality|kiểm tra chất lượng]]. It is {{then}} heated in order to kill [[harmful bacteria|vi khuẩn có hại]]. {{After this}}, starter cultures and rennet are added, {{which}} [[causes the milk to thicken|làm sữa đặc lại]]. {{Once}} the mixture has become firm, it is cut into small pieces [[known as|gọi là]] curds.

<<Thân bài 2>> {{In the next stage}}, the liquid [[whey|váng sữa]] is [[drained off|chắt bỏ]] {{and}} the curds are pressed into moulds [[to give the cheese its shape|để tạo hình cho pho mát]]. The cheeses are {{subsequently}} [[soaked in salt water|ngâm nước muối]] for one to two days, {{before}} being [[left to mature|để ủ chín]] in a cool store. [[Depending on the variety|Tùy theo loại]], this can take anywhere from three to twelve months. {{Finally}}, the mature cheese is cut, wrapped {{and}} [[dispatched to|được chuyển tới]] shops, {{where}} it is [[ready to be sold|sẵn sàng để bán]].` },
    { id: 't1-citypark', task: 1, ref: 'citypark', band: '8.0', words: 199,
      notes: {
          "TA": "Tổng quan nêu công viên được thiết kế lại với nhiều tiện ích hơn, những gì còn giữ lại và những gì đã mất; mô tả vị trí mọi hạng mục ở hai phía đường.",
          "CC": "Thân bài 1 bản đồ năm 2005, thân bài 2 hiện nay; mỗi đoạn đi từ phía tây sang phía đông; nối bằng Today, On the eastern side.",
          "LR": "Từ vựng chính xác: was dominated by, side by side, made way for, remain unchanged, have been retained.",
          "GRA": "Hiện tại hoàn thành bị động (has been turned into, has been replaced by), đảo ngữ với lay và phân từ (allowing); không lỗi."
      },
      text: `<<Mở bài>> The maps [[illustrate|minh họa]] the changes that have been made to a city park, [[which is divided by|được chia đôi bởi]] Park Lane, between 2005 and the present day.

<<Tổng quan>> {{Overall}}, the park has been [[redesigned|thiết kế lại]] to offer [[a much wider range of|nhiều hơn hẳn]] facilities for different groups of users. The tennis courts and the pond [[have been retained|được giữ lại]], {{whereas}} the car park and the bowling green [[have disappeared|đã biến mất]].

<<Thân bài 1>> In 2005, the western side of the park [[was dominated by|chủ yếu là]] a large grass field, {{with}} a car park [[to its south|ở phía nam]]. To the east of Park Lane [[lay|có]] a bowling green in the north, tennis courts in the centre {{and}} a pond in the south.

<<Thân bài 2>> {{Today}}, the northern half of the grass field has been [[turned into|biến thành]] a wildflower meadow, {{while}} the southern half [[now contains|nay có]] a playground and an outdoor gym [[side by side|cạnh nhau]]. The car park has been [[replaced by|được thay bằng]] a café with toilets, [[serving|phục vụ]] visitors who now arrive on foot or by bicycle. {{On the eastern side}}, the bowling green has [[made way for|nhường chỗ cho]] a community garden. The tennis courts [[remain unchanged|giữ nguyên]], {{and}} a boardwalk has been added to the pond, [[allowing visitors to|cho phép du khách]] get closer to the water and its wildlife.` },
    { id: 't1-airfield', task: 1, ref: 'airfield', band: '8.0', words: 174,
      notes: {
          "TA": "Tổng quan nêu sân bay được tái phát triển cho năng lượng, kinh doanh, giải trí và nhà ở, nhiều công trình cũ được dùng lại; mô tả vị trí mọi hạng mục ở hai phía đường.",
          "CC": "Thân bài 1 bản đồ năm 1995, thân bài 2 hiện nay; mỗi đoạn đi từ phía tây sang phía đông; nối bằng Today, Across the road, Finally.",
          "LR": "Từ vựng chính xác: ceased, given new purposes, the northern two thirds, adapted to house, now serves as, built on.",
          "GRA": "Hiện tại hoàn thành bị động (has been converted into, have been adapted), mệnh đề quan hệ không xác định (which preserves); không lỗi."
      },
      text: `<<Mở bài>> The maps [[compare|so sánh]] the site of a military airfield in 1995 with its [[present-day|hiện nay]] layout.

<<Tổng quan>> {{Overall}}, the airfield has been [[redeveloped|tái phát triển]] for a mixture of energy, business, leisure and residential uses. {{Although}} all flying has [[ceased|chấm dứt]], several of the original structures [[have been given new purposes|được dùng vào mục đích mới]].

<<Thân bài 1>> In 1995, a long runway [[occupied|chiếm]] the entire area to the west of Airfield Road. On the eastern side, hangars [[stood|nằm]] in the north, {{with}} the control tower [[immediately to their south|ngay phía nam]] {{and}} an area of farmland [[at the southern end|ở đầu phía nam]] of the site.

<<Thân bài 2>> {{Today}}, the northern two thirds of the former runway are [[covered by|được phủ bởi]] a solar farm, {{while}} its southern section has been [[converted into|chuyển đổi thành]] a cycle track. {{Across the road}}, the hangars have been [[adapted|cải tạo]] to [[house|làm nơi đặt]] a business park, {{and}} the control tower [[now serves as|nay dùng làm]] an aviation museum, {{which}} [[preserves a link with|giữ lại mối liên hệ với]] the site's history. {{Finally}}, the farmland in the south-east has been [[built on|được xây dựng]] to create a housing estate, [[making it|khiến đây trở thành]] the only part of the site that is now residential.` },
  ]);
})(typeof self !== 'undefined' ? self : this);
