/* Đề Writing Task 1 Academic bổ sung (đợt 6: 12 đề tròn, bảng, quy trình, bản đồ) + bài mẫu band 8 có chú thích (tự biên soạn – DỮ LIỆU MINH HỌA, không phải số liệu thật) */
(function (g) {
  g.TASK1_MORE = (g.TASK1_MORE || []).concat([
    { id: 'townages', type: 'pie', title: 'The pie charts show the age structure of the population of one town in 2000 and 2025.',
      pies: [['2000', [['Under 18', 28], ['18–34', 26], ['35–49', 22], ['50–64', 15], ['65 and over', 9]]], ['2025', [['Under 18', 18], ['18–34', 21], ['35–49', 20], ['50–64', 23], ['65 and over', 18]]]],
      overview: 'Overall, the population of the town aged considerably: the shares of the two oldest groups rose, while those of all three younger groups fell.' },
    { id: 'charityspend', type: 'pie', title: 'The pie charts show how one charity spent its money in 2010 and 2024.',
      pies: [['2010', [['Projects', 52], ['Salaries', 24], ['Fundraising', 12], ['Office costs', 9], ['Other', 3]]], ['2024', [['Projects', 64], ['Salaries', 19], ['Fundraising', 9], ['Office costs', 3], ['Other', 5]]]],
      overview: 'Overall, projects took by far the largest share in both years and gained further, whereas the proportions for salaries, fundraising and office costs all declined.' },
    { id: 'binwaste', type: 'pie', title: 'The pie charts show what household rubbish in one country consisted of in 1995 and 2025.',
      pies: [['1995', [['Food', 24], ['Paper', 33], ['Plastic', 11], ['Glass', 14], ['Garden waste', 12], ['Other', 6]]], ['2025', [['Food', 32], ['Paper', 17], ['Plastic', 24], ['Glass', 9], ['Garden waste', 12], ['Other', 6]]]],
      overview: 'Overall, food replaced paper as the largest component, plastic grew sharply and glass declined, while garden and other waste were unchanged.' },
    { id: 'natparks', type: 'table', title: 'The table shows the area, annual number of visitors and adult entry fee of five national parks in one country in 2024.',
      head: ['Park', 'Area (km²)', 'Visitors (thousand)', 'Entry fee ($)'],
      rows: [['Alder Ridge', 420, 1250, 6], ['Blackfen', 180, 640, 0], ['Crystal Lakes', 950, 2100, 12], ['Dune Coast', 260, 890, 4], ['Eagle Peaks', 1300, 310, 15]],
      overview: 'Overall, Crystal Lakes was by far the most popular park, while Eagle Peaks, despite being the largest and most expensive, attracted the fewest visitors.' },
    { id: 'chores', type: 'table', title: 'The table shows the average number of minutes per day that men and women in one country spent on five household tasks in 2023.',
      head: ['Task', 'Men', 'Women'],
      rows: [['Cooking', 32, 68], ['Cleaning', 18, 49], ['Laundry', 7, 25], ['Shopping', 22, 31], ['Repairs and gardening', 29, 13]],
      overview: 'Overall, women spent considerably more time on household tasks than men, and repairs and gardening was the only activity to which men devoted more time.' },
    { id: 'ferryroutes', type: 'table', title: 'The table gives information about five ferry routes in one region in 2024.',
      head: ['Route', 'Distance (km)', 'Journey (minutes)', 'Passengers (thousand)'],
      rows: [['Quay–Lorn', 8, 20, 1150], ['Elm–Skerry', 12, 35, 820], ['Bay–Holm', 28, 60, 540], ['Ness–Orra', 45, 95, 310], ['Firth–Vell', 90, 210, 95]],
      overview: 'Overall, the shorter the route, the more passengers it carried; journey times also rose with distance.' },
    { id: 'applejuice', type: 'process', title: 'The diagram shows how apple juice is produced.',
      steps: ['Ripe apples are picked and taken to a factory', 'The fruit is washed and damaged apples are removed', 'The apples are crushed into a pulp', 'The pulp is pressed to squeeze out the juice', 'The juice is filtered to remove solid pieces', 'The juice is heated briefly to kill microbes', 'The juice is poured into bottles, which are sealed', 'The bottles are labelled and sent to shops'],
      overview: 'Overall, apple juice is made in eight stages, beginning with picking the fruit and ending with the delivery of labelled bottles to shops.' },
    { id: 'woolyarn', type: 'process', title: 'The diagram shows how wool from sheep is turned into yarn.',
      steps: ['Sheep are shorn, usually once a year', 'The fleeces are sorted by quality', 'The wool is washed to remove grease and dirt', 'The clean wool is dried', 'The fibres are combed (carded) to straighten them', 'The fibres are spun into yarn', 'The yarn is dyed in large vats', 'The dried yarn is wound into balls and packed'],
      overview: 'Overall, there are eight stages, in which raw fleece is first cleaned and prepared and then spun, coloured and packaged.' },
    { id: 'seasalt', type: 'process', title: 'The diagram shows how salt is obtained from seawater.',
      steps: ['Seawater flows into a large shallow pond at high tide', 'Sand and mud settle to the bottom', 'The water is moved into smaller ponds', 'Sun and wind evaporate much of the water', 'Salt crystals form as the brine becomes stronger', 'Workers rake the crystals into piles', 'The salt is dried, sieved and packed'],
      overview: 'Overall, this is a seven-stage natural process that relies on the tide, sunshine and wind, followed by manual collection and packing.' },
    { id: 'hospitalsite', type: 'map', title: 'The maps show the site of a hospital in 2005 and today.', road: 'Mill Road',
      maps: [['2005', [['Main hospital', 1, 1, 2, 2, '#38bdf8'], ['Staff housing', 1, 3, 2, 1, '#f59e0b'], ['Car park', 3, 1, 2, 1, '#94a3b8'], ['Gardens', 3, 2, 2, 2, '#86efac']]],
             ['Today', [['Main hospital', 1, 1, 2, 2, '#38bdf8'], ['Children’s wing', 1, 3, 2, 1, '#c026d3'], ['Multi-storey car park', 3, 1, 2, 1, '#64748b'], ['Pharmacy', 3, 2, 2, 1, '#e5484d'], ['Gardens', 3, 3, 2, 1, '#86efac']]]],
      overview: 'Overall, the site has been developed to provide more medical services and parking, at the expense of staff accommodation and some green space.' },
    { id: 'stationarea', type: 'map', title: 'The maps show the area around a railway station in 1995 and today.', road: 'Station Road',
      maps: [['1995', [['Railway station', 1, 1, 2, 1, '#6d5dfc'], ['Warehouses', 1, 2, 2, 2, '#94a3b8'], ['Terraced houses', 3, 1, 2, 2, '#f59e0b'], ['Waste ground', 3, 3, 2, 1, '#fcd34d']]],
             ['Today', [['Railway station', 1, 1, 2, 1, '#6d5dfc'], ['Offices', 1, 2, 2, 1, '#0ea5a4'], ['Bus terminal', 1, 3, 2, 1, '#e5484d'], ['Terraced houses', 3, 1, 2, 2, '#f59e0b'], ['Small park', 3, 3, 2, 1, '#86efac']]]],
      overview: 'Overall, the area has become more convenient and attractive, with the warehouses and waste ground replaced, while the station and houses remain.' },
    { id: 'sportscentre', type: 'map', title: 'The maps show the layout of a sports centre in 2010 and today.', road: 'Central path',
      maps: [['2010', [['Outdoor pool', 1, 1, 2, 2, '#38bdf8'], ['Squash courts', 1, 3, 2, 1, '#f59e0b'], ['Sports hall', 3, 1, 2, 2, '#6d5dfc'], ['Reception', 3, 3, 2, 1, '#94a3b8']]],
             ['Today', [['Indoor pool', 1, 1, 2, 2, '#0ea5a4'], ['Fitness gym', 1, 3, 2, 1, '#e5484d'], ['Sports hall', 3, 1, 2, 1, '#6d5dfc'], ['Dance studio', 3, 2, 2, 1, '#c026d3'], ['Reception and café', 3, 3, 2, 1, '#fcd34d']]]],
      overview: 'Overall, the centre has been modernised to offer more indoor activities; the squash courts have gone and the sports hall has become smaller.' },
  ]);

  const m = (ref, words, TA, CC, LR, GRA, text) => ({ id: 't1-' + ref, task: 1, ref, band: '8.0', words, notes: { TA, CC, LR, GRA }, text });
  g.MODELS = (g.MODELS || []).concat([
    m('townages', 186, 'Tổng quan nêu dân số già đi rõ rệt: hai nhóm già nhất tăng tỉ trọng, ba nhóm trẻ giảm; đủ số liệu năm nhóm ở cả hai năm, có gộp nhóm từ 50 tuổi (24% lên 41%) và lưu ý biểu đồ chỉ cho tỉ lệ.',
      'Thân bài 1 trình bày ba nhóm trẻ, thân bài 2 hai nhóm già; nối bằng By 2025, By contrast, As a result, mạch từ giảm sang tăng rất rõ.',
      'Từ vựng chính xác: aged considerably, the largest group, slipped slightly, the biggest category, doubled, in relative terms.',
      'Quá khứ hoàn thành sau By 2025 (had dropped to, had fallen to), phân từ (making it the biggest category), rút gọn so sánh (compared with only 24%); không lỗi.',
      `<<Mở bài>> The pie charts [[compare|so sánh]] the proportions of five age groups in the population of a town in 2000 and 2025.

<<Tổng quan>> {{Overall}}, the town's population [[aged considerably|già đi đáng kể]]. The shares of the two oldest groups rose, {{whereas}} those of all three younger groups fell.

<<Thân bài 1>> In 2000, children under 18 formed [[the largest group|nhóm lớn nhất]], at 28%, closely followed by people aged 18 to 34, with 26%. Those aged 35 to 49 made up a further 22%. By 2025, the figure for under-18s had [[dropped to|giảm xuống]] 18%, {{while}} the 18–34 group had fallen to 21% {{and}} the 35–49 group had [[slipped slightly|giảm nhẹ]] to 20%.

<<Thân bài 2>> {{By contrast}}, older residents became much more numerous in relative terms. The proportion aged 50 to 64 climbed from 15% to 23%, [[making it|khiến đây thành]] the biggest category in 2025. The share of people aged 65 and over [[doubled|tăng gấp đôi]], from 9% to 18%, {{and}} so equalled that of children. {{As a result}}, residents aged 50 or above [[accounted for|chiếm]] 41% of the total, compared with only 24% a quarter of a century earlier. Changes in actual numbers cannot be judged, however, since the charts give only percentages.`),
    m('charityspend', 181, 'Tổng quan nêu dự án chiếm phần lớn nhất ở cả hai năm và còn tăng, lương, gây quỹ, văn phòng đều giảm; đủ số liệu năm khoản, có tổng ba khoản giảm (45% xuống 31%).',
      'Thân bài 1 hai khoản tăng, thân bài 2 ba khoản giảm; nối bằng By 2024, The only other category to grow, however, Taken together.',
      'Từ vựng chính xác: the lion\'s share, just over half, almost two thirds, edged up, shrank, a third of the earlier level.',
      'Mệnh đề phân từ (meaning that, dropping from 12% to 9%), nhượng bộ (although their share fell), so sánh (the second largest item); không lỗi.',
      `<<Mở bài>> The pie charts [[illustrate|minh họa]] the way in which a charity divided its spending in 2010 and 2024.

<<Tổng quan>> {{Overall}}, projects received [[the lion's share|phần lớn nhất]] of the money in both years and gained further importance. {{By contrast}}, the proportions spent on salaries, fundraising and office costs all declined.

<<Thân bài 1>> In 2010, [[just over half|hơn một nửa một chút]] of the budget, 52%, went on projects. By 2024, this figure had [[risen by|tăng thêm]] 12 [[percentage points|điểm phần trăm]] to 64%, meaning that almost two thirds of all spending [[was devoted to|được dành cho]] the charity's main work. The only other category to grow was "other" expenses, which [[edged up|nhích lên]] from 3% to 5%.

<<Thân bài 2>> Salaries were the second largest item in both years, {{although}} their share fell from 24% to 19%. Fundraising also became less significant, {{dropping}} from 12% to 9%. The most striking relative decrease, {{however}}, was in office costs: they [[shrank|thu hẹp]] from 9% to just 3%, a third of the earlier level, {{and}} therefore [[went from|chuyển từ]] fourth place to being the smallest category in 2024. Taken together, these three shrinking items fell from 45% of the budget to 31% over the period.`),
    m('binwaste', 176, 'Tổng quan nêu thực phẩm thay giấy đứng đầu, nhựa tăng mạnh, thủy tinh giảm, rác vườn và loại khác không đổi; đủ sáu loại ở hai năm, có hai phép gộp so sánh.',
      'Thân bài 1 ba loại biến động mạnh (giấy, thực phẩm, nhựa), thân bài 2 ba loại còn lại; nối bằng however, Meanwhile, Consequently, by comparison.',
      'Từ vựng chính xác: the largest component, well ahead of, almost halved, nearly a third, more than doubled, remained constant, miscellaneous items.',
      'Quá khứ hoàn thành (had almost halved, had risen), mệnh đề quan hệ (which moved it into second place), phân từ (making it the smallest category); không lỗi.',
      `<<Mở bài>> The pie charts [[compare|so sánh]] the contents of household rubbish in one country in 1995 and 2025.

<<Tổng quan>> {{Overall}}, food [[replaced|thay thế]] paper as the largest component of household waste. Plastic also grew sharply and glass declined, {{while}} garden and other waste were unchanged.

<<Thân bài 1>> In 1995, paper made up 33% of rubbish, [[well ahead of|bỏ xa]] food at 24%. Thirty years later, however, the figure for paper had [[almost halved|giảm gần một nửa]] to 17%, {{whereas}} food had risen to 32%, [[nearly a third|gần một phần ba]] of the total. The change in plastic was equally striking: its share [[more than doubled|tăng hơn gấp đôi]], from 11% to 24%, which moved it into second place.

<<Thân bài 2>> The remaining materials changed far less. The proportion of glass [[fell from|giảm từ]] 14% to 9%, making it the smallest category apart from "other" waste. {{Meanwhile}}, garden waste [[remained constant|giữ nguyên]] at 12%, {{and}} miscellaneous items likewise accounted for 6% in both years. {{Consequently}}, food and plastic together [[represented|chiếm]] 56% of rubbish in 2025, compared with only 35% in 1995. Paper and glass combined, by comparison, dropped from 47% to just 26% of all household waste.`),
    m('natparks', 187, 'Tổng quan nêu công viên đông khách nhất và ít khách nhất dù lớn và đắt nhất; đủ diện tích, lượt khách, giá vé của cả năm nơi, suy đoán về giá vé được rào đón thận trọng.',
      'Thân bài 1 ba công viên đông nhất theo thứ tự giảm dần, thân bài 2 hai công viên còn lại; nối bằng came next, By contrast, In short.',
      'Từ vựng chính xác: by far the most visited, ranked second, free of charge, more than seven times, partly connected with.',
      'So sánh nhất (the smallest park), nhượng bộ (despite being, even though, although), cấu trúc độc lập (each adult paying $4); không lỗi.',
      `<<Mở bài>> The table [[provides information about|cung cấp thông tin về]] the size, popularity and admission price of five national parks in 2024.

<<Tổng quan>> {{Overall}}, Crystal Lakes was [[by far|vượt xa]] the most visited park. Eagle Peaks, {{despite}} being the largest and most expensive, attracted the fewest people.

<<Thân bài 1>> Crystal Lakes received 2.1 million visitors, {{even though}} adults paid $12 to enter and its area of 950 km² was only [[the second largest|lớn thứ hai]]. Alder Ridge [[ranked second|đứng thứ hai]], with 1.25 million visitors, a fee of $6 and an area of 420 km². Dune Coast came next: this 260 km² park drew 890,000 people, each adult paying $4.

<<Thân bài 2>> Blackfen, the smallest park at 180 km², was the only one that was [[free of charge|miễn phí]], and it recorded 640,000 visits. {{By contrast}}, Eagle Peaks covered 1,300 km², [[more than seven times|hơn bảy lần]] the area of Blackfen, yet it [[attracted|thu hút]] just 310,000 visitors. This may be [[partly connected with|một phần liên quan tới]] its entry fee of $15, the highest in the table, {{although}} the figures alone cannot prove this. In short, a larger area did not guarantee greater popularity, as the biggest park was visited least and Blackfen, the smallest, did not come last.`),
    m('chores', 179, 'Tổng quan nêu phụ nữ làm việc nhà nhiều hơn hẳn, trừ sửa chữa và làm vườn; đủ số phút của cả năm việc cho hai giới, có tổng 186 so với 108 phút.',
      'Thân bài 1 ba việc chênh lệch lớn theo hướng nữ, thân bài 2 mua sắm, ngoại lệ và tổng; nối bằng also, By contrast, In total, therefore.',
      'Từ vựng chính xác: the most time-consuming task, more than twice, the widest gap, in relative terms, shared more evenly, the equivalent figure.',
      'So sánh bội số (over three times the 7 minutes), phân từ quá khứ (recorded for men), whereas và with + V-ing để đối chiếu; không lỗi.',
      `<<Mở bài>> The table [[compares|so sánh]] how long men and women in one country spent each day on five domestic tasks in 2023.

<<Tổng quan>> {{Overall}}, women [[devoted considerably more time|dành nhiều thời gian hơn hẳn]] to housework than men. Repairs and gardening was the only activity in which this pattern was reversed.

<<Thân bài 1>> Cooking was the most time-consuming task for both sexes, but women spent 68 minutes on it, [[more than twice|hơn gấp đôi]] the 32 minutes recorded for men. The difference was also large for cleaning, at 49 minutes compared with 18. In [[relative terms|xét tương đối]], laundry showed [[the widest gap|khoảng cách lớn nhất]]: women's 25 minutes were over three times the 7 minutes spent by men.

<<Thân bài 2>> Shopping was shared [[more evenly|đồng đều hơn]], with women spending 31 minutes and men 22. {{By contrast}}, men spent 29 minutes a day on repairs and gardening, {{whereas}} women spent only 13. {{In total}}, the five tasks [[occupied|chiếm]] women for 186 minutes daily, {{while}} the equivalent figure for men was 108 minutes, a difference of well over an hour. Even for shopping, therefore, where the difference was fairly modest, women still spent nine minutes longer than men each day.`),
    m('ferryroutes', 177, 'Tổng quan nêu quan hệ nghịch giữa cự li và lượng khách, thời gian tăng theo cự li; đủ ba chỉ số của năm tuyến, có so sánh hai tuyến ngắn nhất với ba tuyến còn lại.',
      'Thân bài 1 ba tuyến ngắn, thân bài 2 hai tuyến dài nhất, đi theo cự li tăng dần; nối bằng also, while, However, Taken as a whole.',
      'Từ vựng chính xác: inverse relationship, the shortest crossing, the busiest, far less popular, a small fraction of, travellers.',
      'Cấu trúc the shorter..., the more..., rút gọn phân từ (lasting an hour), bị động (was used by 820,000 people), mệnh đề quan hệ (which transported); không lỗi.',
      `<<Mở bài>> The table [[gives details of|cho biết chi tiết về]] the length, journey time and passenger numbers of five ferry routes in 2024.

<<Tổng quan>> {{Overall}}, there was an [[inverse relationship|quan hệ tỉ lệ nghịch]] between distance and popularity: the shorter the route, the more passengers it carried. Journey times, {{meanwhile}}, rose with distance.

<<Thân bài 1>> The shortest crossing, Quay–Lorn, covered only 8 km and took 20 minutes. It was also [[the busiest|đông khách nhất]], {{with}} 1.15 million passengers. Elm–Skerry, at 12 km, required 35 minutes and was used by 820,000 people, {{while}} the 28 km Bay–Holm service, lasting an hour, [[carried|chở]] 540,000.

<<Thân bài 2>> The two longest routes were [[far less popular|kém đông hơn nhiều]]. Ness–Orra, a 45 km journey of 95 minutes, [[attracted|thu hút]] 310,000 travellers. Firth–Vell was [[exceptional|khác biệt]] in terms of length, at 90 km, [[twice that of|gấp đôi]] Ness–Orra, and passengers spent three and a half hours on board. {{However}}, only 95,000 people used it, [[a small fraction of|một phần nhỏ của]] the figure for Quay–Lorn. Taken as a whole, the figures show that the two shortest services together carried 1.97 million people, considerably more than the other three routes combined, which transported fewer than one million passengers.`),
    m('applejuice', 184, 'Tổng quan nêu quy trình tám giai đoạn từ hái táo đến giao nước ép đóng chai tới cửa hàng; đủ các bước đúng thứ tự, nêu mục đích của việc lọc, đun và loại quả hỏng.',
      'Thân bài 1 bốn bước đầu (đến ép), thân bài 2 từ lọc đến giao hàng; nối bằng First, Next, After pressing, Once, Following this, Finally.',
      'Từ vựng chủ đề chính xác: crushed into a pulp, squeeze out, solid pieces, kills microbes, sealed, dispatched.',
      'Bị động xuyên suốt (is removed, is passed through a filter), mệnh đề thời gian (Once it has been filtered), mệnh đề mục đích và quan hệ (so that, which kills microbes); không lỗi.',
      `<<Mở bài>> The diagram [[illustrates|minh họa]] the process by which juice is produced from apples.

<<Tổng quan>> {{Overall}}, there are eight main stages, [[beginning with|bắt đầu bằng]] the picking of the fruit and ending with the delivery of bottled juice to shops.

<<Thân bài 1>> {{First}}, ripe apples are picked and [[transported|được chở]] to a factory. There, they are washed, {{and}} any damaged fruit [[is removed|bị loại bỏ]] so that it does not spoil the product. {{Next}}, the remaining apples are [[crushed into a pulp|nghiền nhuyễn]]. This pulp is {{then}} pressed in order to [[squeeze out|ép lấy]] the liquid.

<<Thân bài 2>> {{After}} pressing, the juice still contains [[solid pieces|mảnh cặn rắn]], so it is passed through a filter. {{Once}} it has been filtered, it is heated for a short time, which [[kills microbes|diệt vi sinh vật]] and helps the drink to [[stay fresh|giữ tươi]] for longer. {{Following this}}, the juice is poured into bottles, {{which}} are immediately sealed. {{Finally}}, labels are attached to the bottles, and they are [[dispatched|được gửi đi]] to shops, where customers can buy them. It is worth noting that the early stages deal with preparing and breaking down the fruit, whereas the later ones are concerned with making the juice safe and ready for sale.`),
    m('woolyarn', 167, 'Tổng quan nêu tám giai đoạn gồm sơ chế rồi kéo sợi, nhuộm, đóng gói; đủ mọi bước từ xén lông đến cuộn búp, kèm tần suất xén và mục đích chải sợi.',
      'Thân bài 1 bốn bước làm sạch, thân bài 2 bốn bước tạo thành phẩm; nối bằng To begin with, In the third stage, Once the wool is dry, After that, Finally.',
      'Từ vựng chủ đề chính xác: are shorn, fleeces, grease and dirt, carding, twisted into yarn, large vats, wound into balls.',
      'Bị động đa dạng (are shorn, is washed, is dyed), phân từ (obtained in this way), mệnh đề quan hệ (during which the fibres are twisted); không lỗi.',
      `<<Mở bài>> The diagram [[shows|cho thấy]] how raw wool taken from sheep is converted into yarn.

<<Tổng quan>> {{Overall}}, the process has eight stages. The wool is first [[collected and prepared|thu và sơ chế]], after which it is spun, coloured and packaged.

<<Thân bài 1>> {{To begin with}}, sheep [[are shorn|được xén lông]], usually once a year. The fleeces obtained in this way are {{then}} [[sorted by quality|phân loại theo chất lượng]]. {{In the third stage}}, the wool is washed to get rid of [[grease and dirt|mỡ và bụi bẩn]], {{and}} the clean material is subsequently dried.

<<Thân bài 2>> {{Once}} the wool is dry, it is combed, a step known as [[carding|chải sợi]], which [[straightens the fibres|làm thẳng sợi]]. {{This prepares}} them for spinning, during which the fibres are [[twisted into yarn|xe thành sợi len]]. {{After that}}, the yarn is [[dyed|được nhuộm]] in large vats to give it the required colour. {{Finally}}, when the dyed yarn has dried, it is [[wound into balls|cuộn thành búp]] and packed, [[ready for use|sẵn sàng để dùng]] in making other products. The sequence can therefore be divided into two broad phases of four stages each: preparing the raw material and then producing the finished item.`),
    m('seasalt', 181, 'Tổng quan nêu bảy giai đoạn dựa vào triều, nắng, gió rồi thu gom và đóng gói; đủ các bước từ dẫn nước biển đến đóng gói, có mục đích của lắng cặn và sàng.',
      'Thân bài 1 các bước trong ao đến bay hơi, thân bài 2 kết tinh, thu hoạch, đóng gói; nối bằng At the first stage, Next, As water is lost, When this has happened, Finally.',
      'Từ vựng chủ đề chính xác: shallow pond, settle to the bottom, evaporate, brine, rakes, sieved.',
      'Xen chủ động và bị động (sun and wind cause much of it to evaporate; is moved), mệnh đề thời gian (As, When), rút gọn quan hệ (known as brine); không lỗi.',
      `<<Mở bài>> The diagram [[illustrates|minh họa]] the method by which salt is extracted from seawater.

<<Tổng quan>> {{Overall}}, this seven-stage process [[relies on|dựa vào]] natural forces, namely the tide, sunshine and wind, before the salt is collected by hand and packed.

<<Thân bài 1>> {{At the first stage}}, high tide brings seawater into a large, [[shallow pond|ao nông]]. It is left there so that sand and mud can [[settle to the bottom|lắng xuống đáy]]. {{Next}}, the water, now much cleaner, is moved into a series of smaller ponds. Here, the sun and wind cause much of it to [[evaporate|bốc hơi]].

<<Thân bài 2>> {{As}} water is lost, the remaining liquid, known as [[brine|nước muối đậm]], becomes increasingly strong, {{and}} salt crystals [[begin to form|bắt đầu hình thành]]. {{When}} this has happened, workers use rakes to [[gather|gom]] the crystals into piles. {{Finally}}, the salt is dried and [[sieved|được sàng]], which helps to separate [[large lumps|cục lớn]] from fine grains, {{and}} it is then packed. The crystals are therefore produced by natural evaporation [[rather than|thay vì]] by any artificial source of heat. The first five stages describe what happens as the water passes through the ponds, while the last two deal with collecting and preparing the salt.`),
    m('hospitalsite', 185, 'Tổng quan nêu thêm dịch vụ y tế và chỗ đỗ xe, đổi lại mất nhà ở nhân viên và một phần vườn; đủ mọi khu ở hai thời điểm, định vị đúng theo hướng và đường Mill Road.',
      'Thân bài 1 phía tây, thân bài 2 phía đông, mỗi bên đi từ bắc xuống nam; nối bằng South of it, On the opposite side, Below this, Today, As a result.',
      'Từ vựng bản đồ chính xác: demolished, made way for, replaced by, multi-storey, reduced in size, southern section.',
      'Hiện tại hoàn thành chủ động và bị động (has remained unchanged, have been demolished), there used to be, mệnh đề quan hệ (which can presumably hold); không lỗi.',
      `<<Mở bài>> The maps [[compare|so sánh]] the layout of a hospital site in 2005 with that of today.

<<Tổng quan>> {{Overall}}, the site has been developed to provide more medical services and parking. This has been achieved [[at the expense of|đánh đổi bằng]] staff accommodation and some green space.

<<Thân bài 1>> To the west of Mill Road, the main hospital building occupied the northern and central areas in 2005, and it [[has remained unchanged|vẫn giữ nguyên]]. South of it, {{however}}, there used to be housing for staff. These homes have been [[demolished|bị phá dỡ]] and have [[made way for|nhường chỗ cho]] a children's wing, so the western side is now used entirely for medical care.

<<Thân bài 2>> {{On the opposite side}} of the road, the original car park in the north has been [[replaced by|được thay bằng]] a multi-storey one, which can presumably hold many more vehicles. Below this, large gardens once [[covered|phủ]] the central and southern sections. {{Today}}, they have been [[reduced in size|thu nhỏ]] to the southern section only, {{while}} a pharmacy [[has been built|đã được xây]] in the middle, next to the road. As a result of these changes, the main building is the only large feature that looks exactly as it did before.`),
    m('stationarea', 175, 'Tổng quan nêu khu vực tiện lợi, đẹp hơn: kho và đất hoang không còn, ga và nhà liền kề được giữ; đủ mọi công trình ở hai thời điểm với vị trí đúng hai bên Station Road.',
      'Thân bài 1 phía tây, thân bài 2 phía đông, câu cuối tổng kết chức năng mỗi bên; nối bằng since, Across the road, However, Overall, therefore.',
      'Từ vựng bản đồ chính xác: made way for, immediately south of, at the southern end, transformed into, pleasant green space, retained.',
      'Quá khứ đơn cho 1995 (stood), hiện tại hoàn thành cho thay đổi (has been built), cấu trúc with + V-ing (with warehouses occupying), mệnh đề quan hệ không xác định; không lỗi.',
      `<<Mở bài>> The maps [[show|cho thấy]] how the district surrounding a railway station has changed since 1995.

<<Tổng quan>> {{Overall}}, the area has become more [[convenient and attractive|thuận tiện và hấp dẫn]]. The warehouses and waste ground have gone, {{whereas}} the station and the houses [[have been retained|được giữ lại]].

<<Thân bài 1>> In 1995, the station stood at the northern end of the western side of Station Road, with warehouses [[occupying|chiếm]] all the land to its south. The station is still in the same place, but the warehouses have since [[made way for|nhường chỗ cho]] two new facilities. Offices now lie immediately south of the station, {{and}} a bus terminal has been built at the southern end, which presumably allows passengers to [[change easily|chuyển đổi dễ dàng]] between bus and rail.

<<Thân bài 2>> {{Across the road}}, the terraced houses in the northern and central parts [[have not changed|không thay đổi]]. {{However}}, the waste ground to the south of them has been [[transformed into|biến thành]] a small park, giving local residents a [[pleasant green space|khoảng xanh dễ chịu]] close to their homes. Overall, therefore, the western side is now devoted to work and transport, while the eastern side combines housing with recreation.`),
    m('sportscentre', 182, 'Tổng quan nêu trung tâm được hiện đại hóa với nhiều hoạt động trong nhà, mất sân squash, nhà thi đấu thu nhỏ; đủ mọi khu ở hai thời điểm, vị trí đúng hai bên lối đi giữa.',
      'Thân bài 1 phía tây (bể bơi, squash), thân bài 2 phía đông từ bắc xuống nam; nối bằng since, Meanwhile, On the eastern side, Today, Consequently.',
      'Từ vựng bản đồ chính xác: replaced by, converted into, halved in size, is confined to, the space released, still in place.',
      'Hiện tại hoàn thành bị động (have been converted, has been created), mệnh đề mục đích (so that swimmers can), phân từ (providing visitors with, giving visitors); không lỗi.',
      `<<Mở bài>> The maps [[illustrate|minh họa]] changes to the layout of a sports centre between 2010 and the present day.

<<Tổng quan>> {{Overall}}, the centre has been [[modernised|hiện đại hóa]] to offer a wider range of indoor activities. The squash courts [[have disappeared|đã biến mất]] and the sports hall has become smaller.

<<Thân bài 1>> In 2010, there was an outdoor pool covering the northern and central areas west of the central path, with squash courts to the south. The pool has since been [[replaced by|được thay bằng]] an indoor one of the same size, so that swimmers can [[presumably|có lẽ]] use it all year round. {{Meanwhile}}, the squash courts have been [[converted into|chuyển thành]] a fitness gym.

<<Thân bài 2>> {{On the eastern side}}, the sports hall originally occupied the northern and central sections. {{Today}}, it has been [[halved in size|thu còn một nửa]] and is confined to the north, {{while}} a dance studio [[has been created|đã được tạo ra]] in the space released. At the southern end, the reception area is [[still in place|vẫn ở chỗ cũ]], {{but}} a café has been added to it, [[providing|cung cấp]] visitors with somewhere to relax. Consequently, the eastern side now has three separate areas rather than two, giving visitors a greater choice.`),
  ]);
})(typeof self !== 'undefined' ? self : this);
