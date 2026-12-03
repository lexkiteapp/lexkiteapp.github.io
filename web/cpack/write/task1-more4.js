/* Đề Writing Task 1 Academic bổ sung (đợt 4: 8 đề đủ 6 dạng) + bài mẫu band 8 có chú thích (tự biên soạn – DỮ LIỆU MINH HỌA, không phải số liệu thật) */
(function (g) {
  g.TASK1_MORE = (g.TASK1_MORE || []).concat([
    { id: 'plantmilk', type: 'line', title: 'The line graph shows the average amount of dairy milk and two plant-based drinks consumed per person each year (in litres) in one country between 2010 and 2025.',
      x: ['2010', '2013', '2016', '2019', '2022', '2025'], unit: 'litres',
      series: [['Dairy milk', [92, 88, 83, 76, 70, 66]], ['Oat drink', [1, 2, 5, 11, 18, 22]], ['Soya drink', [4, 5, 6, 6, 5, 5]]],
      overview: 'Overall, dairy milk remained by far the most widely consumed drink despite a steady decline, while oat drink grew rapidly from a very low base and soya drink hardly changed.' },
    { id: 'audiohabits', type: 'line', title: 'The line graph shows the average number of hours per week that adults in one country spent listening to live radio, music streaming services and podcasts between 2014 and 2024.',
      x: ['2014', '2016', '2018', '2020', '2022', '2024'], unit: 'hours',
      series: [['Live radio', [11, 10.5, 9.6, 8.8, 7.5, 6.8]], ['Music streaming', [3, 4.5, 6, 7.8, 8.4, 8.9]], ['Podcasts', [0.5, 0.8, 1.4, 2.6, 3.5, 4.1]]],
      overview: 'Overall, time spent on live radio fell steadily, whereas streaming and podcasts both grew; streaming overtook radio as the main way of listening, although podcasts still took up the least time.' },
    { id: 'remotework', type: 'bar', title: 'The bar chart shows the percentage of employees in five sectors who worked from home at least two days a week in one country in 2019 and 2024.',
      x: ['IT', 'Finance', 'Education', 'Retail', 'Manufacturing'], unit: '%',
      series: [['2019', [25, 12, 5, 3, 2]], ['2024', [71, 48, 14, 6, 7]]],
      overview: 'Overall, working from home became more common in every sector; IT had the highest rate in both years, followed by finance, whereas the figures for retail and manufacturing stayed very low.' },
    { id: 'languages', type: 'bar', title: 'The bar chart shows the number of secondary school pupils (in thousands) studying four foreign languages in one country in 2005, 2015 and 2025.',
      x: ['Spanish', 'French', 'German', 'Mandarin'], unit: 'thousand',
      series: [['2005', [140, 210, 120, 8]], ['2015', [190, 160, 85, 25]], ['2025', [230, 125, 60, 70]]],
      overview: 'Overall, Spanish and Mandarin attracted more and more learners, whereas French and German became steadily less popular, so that Spanish replaced French as the most widely studied language.' },
    { id: 'cityemissions', type: 'pie', title: 'The pie charts show the main sources of carbon emissions in one city in 2005 and 2025.',
      pies: [['2005', [['Buildings', 38], ['Road transport', 26], ['Industry', 24], ['Waste', 7], ['Aviation', 5]]], ['2025', [['Buildings', 29], ['Road transport', 35], ['Industry', 16], ['Waste', 4], ['Aviation', 16]]]],
      overview: 'Overall, road transport replaced buildings as the largest source of emissions, while the share from aviation rose sharply and the contributions of industry and waste shrank.' },
    { id: 'railnetwork', type: 'table', title: 'The table shows the length of the high-speed rail network, the maximum train speed and the number of passengers per year in five countries in 2024.',
      head: ['Country', 'High-speed lines (km)', 'Top speed (km/h)', 'Passengers per year (millions)'],
      rows: [['Ardenia', 3200, 320, 145], ['Belmont', 1850, 300, 98], ['Castoria', 620, 250, 21], ['Delvane', 2700, 350, 160], ['Eskara', 410, 230, 12]],
      overview: 'Overall, countries with longer networks tended to have faster trains and more passengers; Ardenia and Delvane clearly led the group, whereas Castoria and Eskara had relatively small systems.' },
    { id: 'oliveoil', type: 'process', title: 'The diagram shows how olive oil is produced.',
      steps: ['Olives are harvested from the trees in late autumn', 'The olives are washed and their leaves are removed', 'The olives, including the stones, are crushed into a thick paste', 'The paste is stirred slowly for about 40 minutes so that the oil droplets join together', 'A centrifuge separates the oil from the water and solids', 'The oil is stored in steel tanks for several weeks while sediment settles', 'The oil is filtered and poured into dark glass bottles', 'The bottles are labelled and sent to shops'],
      overview: 'Overall, olive oil production has eight stages, beginning with the harvest and ending with the delivery of bottled oil to shops; the middle stages turn the fruit into a paste and extract the oil from it.' },
    { id: 'riverside', type: 'map', title: 'The maps show an industrial area beside a river in 1990 and today.', road: 'Dock Road',
      maps: [['1990', [['Warehouses', 1, 1, 2, 2, '#64748b'], ['Railway yard', 1, 3, 2, 1, '#94a3b8'], ['River', 1, 4, 2, 1, '#38bdf8'], ['Factory', 3, 1, 2, 2, '#f59e0b'], ['Wasteland', 3, 3, 2, 1, '#fcd34d'], ['River', 3, 4, 2, 1, '#38bdf8']]],
             ['Today', [['Apartments', 1, 1, 2, 1, '#c026d3'], ['Shops and cafés', 1, 2, 2, 1, '#e5484d'], ['Tram stop', 1, 3, 2, 1, '#0ea5a4'], ['River', 1, 4, 2, 1, '#38bdf8'], ['Arts centre (former factory)', 3, 1, 2, 2, '#6d5dfc'], ['Riverside park', 3, 3, 2, 1, '#16a34a'], ['River', 3, 4, 2, 1, '#38bdf8']]]],
      overview: 'Overall, the area has been transformed from an industrial zone into a residential and leisure district; almost all of the industrial features have gone, although the road and the old factory building remain.' },
  ]);

  g.MODELS = (g.MODELS || []).concat([
    { id: 't1-plantmilk', task: 1, ref: 'plantmilk', band: '8.0', words: 193,
      notes: {
          "TA": "Tổng quan nêu sữa bò vẫn dẫn đầu dù giảm, đồ uống yến mạch tăng nhanh và sữa đậu nành gần như đứng yên; số liệu các mốc 2010, 2016, 2019, 2022, 2025 chính xác, có tính phần trăm giảm.",
          "CC": "Thân bài 1 nói về sữa bò, thân bài 2 về hai loại đồ uống thực vật; nối bằng meanwhile, As a result, on the other hand.",
          "LR": "Từ vựng chính xác: from a very low base, took off, the decline eased, overtook, hovered between.",
          "GRA": "Mệnh đề phân từ (reaching...), so sánh và mệnh đề thời gian (before...) dùng đúng; không lỗi."
      },
      text: `<<Mở bài>> The line graph [[illustrates|minh họa]] how much dairy milk, oat drink and soya drink was consumed per person each year in one country [[between 2010 and 2025|từ năm 2010 đến năm 2025]].

<<Tổng quan>> {{Overall}}, dairy milk remained [[by far the most popular|phổ biến nhất với khoảng cách lớn]] of the three, {{although}} its consumption [[fell steadily|giảm đều]] throughout the period. {{By contrast}}, oat drink [[grew rapidly from a very low base|tăng nhanh từ mức rất thấp]], {{while}} soya drink [[barely changed|hầu như không đổi]].

<<Thân bài 1>> In 2010, the average person drank 92 litres of dairy milk a year, [[compared with|so với]] only 4 litres of soya drink and just 1 litre of oat drink. Dairy consumption {{then}} [[declined gradually|giảm dần]] to 83 litres in 2016 {{and}} fell more sharply to 70 litres in 2022, {{before}} [[the decline eased|đà giảm dịu lại]]. {{By 2025}}, it stood at 66 litres, [[roughly 28% lower than|thấp hơn khoảng 28% so với]] its starting point.

<<Thân bài 2>> Oat drink, {{meanwhile}}, [[took off|bùng nổ]] after 2016: consumption rose from 5 litres that year to 11 litres in 2019 {{and}} 18 litres in 2022, {{before}} [[growth slowed|tốc độ tăng chậm lại]], with the figure reaching 22 litres in 2025. {{As a result}}, it had [[overtaken|vượt qua]] soya drink by 2019. Soya drink consumption, {{on the other hand}}, [[hovered between|dao động trong khoảng]] 4 and 6 litres [[for the entire period|trong suốt cả giai đoạn]], ending at 5 litres.` },
    { id: 't1-audiohabits', task: 1, ref: 'audiohabits', band: '8.0', words: 177,
      notes: {
          "TA": "Tổng quan nêu radio giảm, nghe nhạc trực tuyến và podcast tăng, nhạc trực tuyến vượt radio; số liệu đầu và cuối kì chính xác, chỉ ra thời điểm giao nhau và giai đoạn tăng mạnh nhất.",
          "CC": "Thân bài 1 nói về xuất phát điểm và radio, thân bài 2 về hai hình thức tăng; nối bằng Over the following decade, by contrast, after which.",
          "LR": "Từ vựng chính xác: lost ground, devoted to, surpassed, from a much lower base, more than eightfold.",
          "GRA": "So sánh bội số (nearly four times as long as), mệnh đề quan hệ không xác định (after which) và phân từ; chính xác."
      },
      text: `<<Mở bài>> The line graph [[compares|so sánh]] the average number of hours per week that adults in one country spent listening to live radio, music streaming services and podcasts [[between 2014 and 2024|từ năm 2014 đến năm 2024]].

<<Tổng quan>> {{Overall}}, live radio [[lost ground steadily|mất dần vị thế]], {{whereas}} both streaming and podcasts became [[increasingly popular|ngày càng phổ biến]]. {{By the end of the period}}, streaming had [[overtaken|vượt qua]] radio as the most common way of listening, {{although}} podcasts still [[accounted for|chiếm]] the least time.

<<Thân bài 1>> In 2014, adults spent 11 hours a week listening to live radio, [[nearly four times as long as|lâu gần gấp bốn lần]] the 3 hours they [[devoted to|dành cho]] streaming, {{while}} podcasts [[took up|chiếm]] only half an hour. {{Over the following decade}}, radio listening [[fell continuously|giảm liên tục]], [[dropping below|giảm xuống dưới]] 9 hours in 2020 {{and}} reaching 6.8 hours in 2024.

<<Thân bài 2>> Streaming, {{by contrast}}, [[climbed rapidly|tăng nhanh]] to 7.8 hours in 2020, {{after which}} [[its growth slowed|tốc độ tăng chậm lại]]; it [[surpassed|vượt qua]] radio [[around 2021|vào khoảng năm 2021]] and ended the period at 8.9 hours. Podcasts [[followed a similar upward path|đi theo xu hướng tăng tương tự]], {{but}} from a much lower base, rising [[more than eightfold|hơn tám lần]] to 4.1 hours, {{with}} the sharpest increase [[occurring|diễn ra]] between 2018 and 2020.` },
    { id: 't1-remotework', task: 1, ref: 'remotework', band: '8.0', words: 184,
      notes: {
          "TA": "Tổng quan nêu mọi ngành đều tăng, IT và tài chính dẫn đầu, bán lẻ và sản xuất vẫn thấp; số liệu đủ năm ngành ở hai năm, có so sánh tương đối (gấp bốn, gần gấp ba).",
          "CC": "Thân bài 1 hai ngành dẫn đầu, thân bài 2 ba ngành còn lại; nối bằng By 2024, however, meaning that, By contrast.",
          "LR": "Từ vựng chính xác: on a regular basis, soared, the vast majority of, quadrupled, saw only modest change.",
          "GRA": "Dùng đúng respectively, quá khứ hoàn thành (had soared) và mệnh đề phân từ (slightly overtaking); không lỗi."
      },
      text: `<<Mở bài>> The bar chart [[shows|thể hiện]] the proportion of employees in five sectors of one country's economy who worked from home for at least two days a week in 2019 and 2024.

<<Tổng quan>> {{Overall}}, home working became more common in every sector [[over the five years|trong năm năm đó]]. IT [[had the highest rate|có tỉ lệ cao nhất]] in both years, {{followed by}} finance, {{whereas}} the figures for retail and manufacturing [[remained very low|vẫn rất thấp]].

<<Thân bài 1>> In 2019, a quarter of IT employees worked from home [[on a regular basis|thường xuyên]], roughly double the figure for finance (12%). {{By 2024}}, {{however}}, these proportions had [[soared|tăng vọt]] to 71% and 48% respectively, {{meaning that}} [[the vast majority of|phần lớn]] IT staff and almost half of those in finance [[spent part of the week|dành một phần thời gian trong tuần]] working at home. Finance [[recorded the largest increase in relative terms|ghi nhận mức tăng tương đối lớn nhất]], {{as}} its figure [[quadrupled|tăng gấp bốn]].

<<Thân bài 2>> In education, the rate also [[nearly tripled|tăng gần gấp ba]], from 5% to 14%, {{although}} it remained [[far below|thấp hơn nhiều so với]] those of the two leading sectors. {{By contrast}}, retail and manufacturing [[saw only modest change|chỉ thay đổi khiêm tốn]]: the figure for retail doubled from 3% to 6%, {{while}} that for manufacturing rose from 2% to 7%, [[slightly overtaking|nhỉnh hơn một chút]] retail.` },
    { id: 't1-languages', task: 1, ref: 'languages', band: '8.0', words: 174,
      notes: {
          "TA": "Tổng quan nêu hai ngôn ngữ tăng, hai ngôn ngữ giảm và tiếng Tây Ban Nha thay tiếng Pháp dẫn đầu; số liệu ba năm đầy đủ, có tính phần trăm và bội số.",
          "CC": "Thân bài 1 năm 2005 và hai ngôn ngữ giảm, thân bài 2 hai ngôn ngữ tăng; nối bằng Over the next two decades, by contrast, however.",
          "LR": "Từ vựng chính xác: attracted growing numbers of learners, a mere, halved, striking, surpassing.",
          "GRA": "Nhượng bộ (although), phân từ (overtaking, surpassing) và so sánh nhất dùng chính xác."
      },
      text: `<<Mở bài>> The bar chart [[illustrates|minh họa]] how many secondary school pupils, in thousands, studied Spanish, French, German and Mandarin in one country in 2005, 2015 and 2025.

<<Tổng quan>> {{Overall}}, Spanish and Mandarin [[attracted growing numbers of learners|thu hút ngày càng nhiều người học]], {{whereas}} French and German [[became steadily less popular|ngày càng kém phổ biến]]. {{As a result}}, Spanish [[replaced|thay thế]] French as the most widely studied language [[within a decade|chỉ trong một thập kỷ]].

<<Thân bài 1>> In 2005, French was the leading language, with 210,000 learners, {{followed by}} Spanish (140,000) and German (120,000), {{while}} Mandarin was studied by [[a mere|chỉ vỏn vẹn]] 8,000 pupils. {{Over the next two decades}}, the number of French learners [[fell by|giảm]] around 40% to 125,000, {{and}} German [[halved|giảm một nửa]] to 60,000, [[less than half|chưa bằng một nửa]] the number of French learners.

<<Thân bài 2>> Spanish, {{by contrast}}, [[grew consistently|tăng đều đặn]] throughout the period, [[overtaking|vượt qua]] French by 2015 with 190,000 pupils {{and}} reaching 230,000 in 2025. The most [[striking|nổi bật]] change, {{however}}, was in Mandarin. {{Although}} it remained the least studied language [[until 2015|cho đến năm 2015]], its learner numbers [[nearly tripled|tăng gần gấp ba]] in the final decade to 70,000 in 2025, [[almost nine times|gần gấp chín lần]] the 2005 level, [[surpassing|vượt qua]] German [[for the first time|lần đầu tiên]].` },
    { id: 't1-cityemissions', task: 1, ref: 'cityemissions', band: '8.0', words: 173,
      notes: {
          "TA": "Tổng quan nêu giao thông đường bộ thay tòa nhà thành nguồn lớn nhất, hàng không tăng mạnh, công nghiệp và rác thải giảm; số liệu năm nguồn ở hai năm đều chính xác.",
          "CC": "Thân bài 1 hai nguồn lớn nhất, thân bài 2 ba nguồn còn lại; nối bằng Twenty years later, however, in contrast.",
          "LR": "Từ vựng chính xác: gave way to, were responsible for, made up the remainder, single largest contributor, more than tripled.",
          "GRA": "Quá khứ hoàn thành (had fallen, had risen), đại từ quan hệ whose và phân từ; không lỗi."
      },
      text: `<<Mở bài>> The two pie charts [[compare|so sánh]] the proportion of a city's carbon emissions that came from five different sources in 2005 and 2025.

<<Tổng quan>> {{Overall}}, buildings [[gave way to|nhường chỗ cho]] road transport as the largest source of emissions, {{while}} the share from aviation [[rose sharply|tăng mạnh]] and the contributions of industry and waste [[shrank|thu hẹp]]. {{In other words}}, emissions from transport [[became increasingly significant|ngày càng đáng kể]].

<<Thân bài 1>> In 2005, buildings [[were responsible for|là nguồn gây ra]] 38% of the city's emissions, {{followed by}} road transport at 26% and industry at 24%. Waste and aviation [[made up the remainder|chiếm phần còn lại]], with 7% and 5% respectively. {{Twenty years later}}, {{however}}, the share [[produced by|do ... tạo ra]] buildings had [[fallen to|giảm xuống]] 29%, {{and}} road transport had [[risen to|tăng lên]] 35%, [[becoming the single largest contributor|trở thành nguồn đóng góp lớn nhất]].

<<Thân bài 2>> The most dramatic change [[concerned|liên quan đến]] aviation, {{whose}} share [[more than tripled|tăng hơn gấp ba]] from 5% to 16%, [[equal to|ngang bằng]] that of industry in 2025. Industry, {{in contrast}}, [[saw its proportion fall by|có tỉ trọng giảm]] a third, from 24% to 16%, {{and}} waste [[declined|giảm]] from 7% to just 4%, [[becoming|trở thành]] the smallest source of all by the end of the period.` },
    { id: 't1-railnetwork', task: 1, ref: 'railnetwork', band: '8.0', words: 184,
      notes: {
          "TA": "Tổng quan nêu mối liên hệ giữa độ dài mạng lưới, tốc độ và lượng khách, cùng nhóm dẫn đầu và nhóm cuối; số liệu ba cột của cả năm nước được nêu đủ.",
          "CC": "Thân bài 1 ba nước lớn, thân bài 2 hai nước nhỏ; nối bằng However, it was ... that, By contrast.",
          "LR": "Từ vựng chính xác: most extensive network, capable of, occupied a middle position, lagged far behind, less than a tenth of.",
          "GRA": "Câu chẻ (it was Delvane that...), phân từ (carrying) và so sánh nhất; không lỗi."
      },
      text: `<<Mở bài>> The table [[provides information about|cung cấp thông tin về]] the high-speed rail systems of five countries in 2024, [[in terms of|xét về]] network length, top speed and annual passenger numbers.

<<Tổng quan>> {{Overall}}, the countries with longer networks [[tended to|có xu hướng]] have faster trains and carry more passengers. Ardenia and Delvane [[clearly led the group|dẫn đầu rõ rệt]], {{whereas}} Castoria and Eskara had [[relatively small|tương đối nhỏ]] systems.

<<Thân bài 1>> Ardenia had the [[most extensive|rộng nhất]] network, at 3,200 km, {{followed by}} Delvane with 2,700 km. {{However}}, it was Delvane that had the fastest trains, [[capable of|có khả năng đạt]] 350 km/h, compared with 320 km/h in Ardenia, {{and}} it also carried the largest number of passengers, 160 million, [[slightly ahead of|nhỉnh hơn một chút so với]] Ardenia's 145 million. Belmont [[occupied a middle position|ở vị trí trung bình]], with 1,850 km of track, a top speed of 300 km/h and 98 million passengers.

<<Thân bài 2>> {{By contrast}}, Castoria and Eskara [[lagged far behind|tụt lại rất xa]]. Castoria's network [[measured|dài]] 620 km and its trains reached 250 km/h, carrying 21 million people a year. Eskara had the smallest and slowest system, {{with}} just 410 km of lines, a maximum speed of 230 km/h and only 12 million passengers, [[less than a tenth of|chưa bằng một phần mười]] the figure for Delvane.` },
    { id: 't1-oliveoil', task: 1, ref: 'oliveoil', band: '8.0', words: 192,
      notes: {
          "TA": "Tổng quan nêu tám giai đoạn từ thu hoạch đến giao hàng, nhấn mạnh phần giữa là tạo bột và tách dầu; đủ mọi bước theo đúng thứ tự.",
          "CC": "Thân bài 1 bốn bước đầu, thân bài 2 bốn bước sau; liên kết bằng First, after which, Next, At this point, Once, Finally.",
          "LR": "Thuật ngữ chính xác: harvested, crushed into a paste, droplets, centrifuge, sediment settles, dispatched.",
          "GRA": "Bị động đa dạng, mệnh đề mục đích (so that) và mệnh đề thời gian (during which time, once); chính xác."
      },
      text: `<<Mở bài>> The diagram [[illustrates|minh họa]] the stages involved in producing olive oil, from the harvest to the [[point of sale|điểm bán]].

<<Tổng quan>> {{Overall}}, there are eight steps in the process, beginning with the picking of olives and ending with the delivery of bottled oil to shops. The [[central stages|các giai đoạn giữa]] involve turning the fruit into a paste and [[extracting|tách chiết]] the oil from it.

<<Thân bài 1>> {{First}}, the olives are [[harvested|thu hoạch]] from the trees in late autumn. They are {{then}} washed and their leaves are removed, {{after which}} they are crushed, [[stones included|kể cả hạt]], into a thick paste. {{Next}}, this paste is stirred slowly for about 40 minutes {{so that}} the tiny droplets of oil [[join together|kết lại với nhau]], [[making them easier to separate|giúp tách chúng dễ hơn]] in the following stage.

<<Thân bài 2>> {{At this point}}, a machine called a centrifuge is used to separate the oil from the water and the solid material. The oil is {{subsequently}} [[stored|được chứa]] in large steel tanks for several weeks, {{during which time}} any sediment [[settles at the bottom|lắng xuống đáy]]. {{Once}} this has happened, the oil is filtered and poured into dark glass bottles. {{Finally}}, the bottles are labelled and [[dispatched to|được gửi tới]] shops, {{where}} the oil is [[ready to be sold|sẵn sàng để bán]] to consumers.` },
    { id: 't1-riverside', task: 1, ref: 'riverside', band: '8.0', words: 189,
      notes: {
          "TA": "Tổng quan nêu chuyển đổi từ khu công nghiệp sang khu dân cư và giải trí, cùng những gì còn giữ lại; mô tả vị trí mọi hạng mục ở hai phía đường.",
          "CC": "Thân bài 1 bản đồ năm 1990, thân bài 2 hiện nay; trong mỗi đoạn đi từ phía tây sang phía đông; nối bằng Today, On the opposite side of the road.",
          "LR": "Từ vựng chính xác: ran north to south, demolished to make way for, converted into, landscaped, public transport link.",
          "GRA": "Hiện tại hoàn thành bị động (have been demolished, has been converted), đảo ngữ với stood và phân từ; không lỗi."
      },
      text: `<<Mở bài>> The maps [[illustrate|minh họa]] how an industrial area [[on the northern bank of|trên bờ bắc của]] a river has changed between 1990 and the present day.

<<Tổng quan>> {{Overall}}, the area has been [[transformed|biến đổi]] from an industrial zone into a residential and leisure district. Almost all of the original industrial features have disappeared, {{although}} the road and the former factory building [[have survived|vẫn còn tồn tại]].

<<Thân bài 1>> In 1990, Dock Road [[ran north to south|chạy theo hướng bắc – nam]] through the centre of the area towards the river. To the west of the road [[stood|có]] a large block of warehouses, {{with}} a railway yard [[between them and the river|nằm giữa chúng và dòng sông]]. On the eastern side, a factory [[occupied|chiếm]] the northern part, {{while}} an area of wasteland [[lay|nằm]] beside the river.

<<Thân bài 2>> {{Today}}, the warehouses have been [[demolished|phá bỏ]] [[to make way for|để nhường chỗ cho]] apartments in the north-west, with shops and cafés [[directly to their south|ngay phía nam]]. The railway yard has been replaced by a tram stop, [[providing a public transport link|tạo kết nối giao thông công cộng]] for residents. {{On the opposite side of the road}}, the factory has been [[converted into|chuyển đổi thành]] an arts centre, {{and}} the wasteland has been [[landscaped|cải tạo cảnh quan]] to create a riverside park, [[giving|mang lại cho]] the district a green space along the water.` },
  ]);
})(typeof self !== 'undefined' ? self : this);
