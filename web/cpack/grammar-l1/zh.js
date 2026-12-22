/* 🌐 Lỗi hay gặp do ảnh hưởng tiếng mẹ đẻ – người nói tiếng Trung (giao diện zh). Giải thích viết tay bằng tiếng Trung giản thể.
* notes[id bài] = [[câu sai, câu đúng, giải thích]] */
window.GRAMMAR_L1 = { lang: 'zh', title: '中文母语者的常见错误', because: "因为你是按中文思维来说的：", notes: {
"articles": [
["I have dog.", "I have a dog.", "汉语没有冠词；单数可数名词前要加 a/an/the（或 my、this 等）。"]
],
"noun-plurals": [
["There are three book on the desk.", "There are three books on the desk.", "汉语靠数词和量词表示数量（三本书），英语名词本身还要加 -s。"]
],
"present-simple": [
["He like football.", "He likes football.", "汉语动词不随人称变化；英语一般现在时，主语是第三人称单数时动词要加 -s/-es。"]
],
"past-simple": [
["Yesterday I go to the library.", "Yesterday I went to the library.", "汉语用\"昨天\"\"了\"表示过去，英语动词本身也要变成过去式。"]
],
"reason-contrast": [
["Although it was expensive, but I bought it.", "Although it was expensive, I bought it.", "汉语说\"虽然……但是……\"，英语 although 和 but 只能用一个。"],
["Despite she was tired, she finished the work.", "Although she was tired, she finished the work.", "中文«尽管她很累»后面是完整句子，英语 despite 后面却不能直接接主谓句，要改用 although。", "尽管她很累，她还是完成了工作。 → \"Despite she was tired, she finished the work\""]
],
"purpose-result": [
["Because I was tired, so I went to bed.", "Because I was tired, I went to bed.", "\"因为……所以……\"：英语 because 和 so 只能用一个。"]
],
"pronouns": [
["My mother is a doctor. He works in a hospital.", "My mother is a doctor. She works in a hospital.", "口语中\"他\"\"她\"同音，但英语必须区分 he（男）和 she（女）。"]
],
"there-is-empty-it": [
["There have many people in the park.", "There are many people in the park.", "\"有\"在这里对应 there is / there are，不能说 there have。"],
["It has many tall trees in the garden.", "There are many tall trees in the garden.", "汉语说«花园里有很多高大的树»时没有 there 结构，表示存在英语要用 there are，所以容易用 it has。", "花园里有很多高大的树 → \"it has many tall trees in the garden\""],
["Is raining heavily outside now.", "It is raining heavily outside now.", "汉语说«外面现在雨下得很大»时不需要形式主语，英语谈天气要用 it，所以容易漏掉句首的 it。", "外面现在雨下得很大 → \"is raining heavily outside now\""]
],
"ing-ed-adjectives-prepositions": [
["I am very interesting in history.", "I am very interested in history.", "人的感受用 -ed（interested、bored），引起感受的事物用 -ing（interesting、boring）。"],
["I am very exciting about the school trip.", "I am very excited about the school trip.", "汉语说«我对学校旅行很兴奋»时兴奋不分形式，表示人的感受英语要用 excited，所以容易误用 exciting。", "我对学校旅行很兴奋 → \"I am very exciting about the school trip\""]
],
"participle-clauses": [
["Walking along the river, the bridge came into view.", "Walking along the river, I came to see the bridge.", "中文说«沿着河边走着»时可以省略走路的人，但英语分词短语的逻辑主语必须和主句主语一致，所以这里要写出 I。", "沿着河边走着，桥就出现在眼前。 → \"Walking along the river, the bridge came into view\""],
["Being very tired, the bed looked comfortable.", "Being very tired, I found the bed comfortable.", "中文«因为很累»后面可以直接说床，听者能补出主语；英语中 being very tired 的主语不能是 the bed，必须换成感到累的人。", "因为很累，床看起来很舒服。 → \"Being very tired, the bed looked comfortable\""]
],
"reference-substitution": [
["This book is mine, and that one is your.", "This book is mine, and that one is yours.", "中文«那本是你的»里的你的形式不变，英语句尾表示你的书要用 yours，不能只用 your。", "这本书是我的，那本是你的。 → \"This book is mine, and that one is your\""],
["There are two keys here, and both of it are mine.", "There are two keys here, and both of them are mine.", "中文«两把都是我的»不靠代词显示复数，英语指两把钥匙要用 them，不能用单数的 it。", "这里有两把钥匙，两把都是我的。 → \"There are two keys here, and both of it are mine\""]
],
"punctuation": [
["Its a lovely day for a walk.", "It's a lovely day for a walk.", "中文«这是散步的好天气»不需要撇号，英语表示 it is 时必须写成带撇号的 It's，its 是所有格。", "这是散步的好天气。 → \"Its a lovely day for a walk\""]
],
"alternatives-to-if": [
["Unless you do not hurry, you will miss the bus.", "Unless you hurry, you will miss the bus.", "中文«如果你不快点»里有不，但英语 unless 已经包含如果不的意思，后面要用肯定形式 hurry。", "如果你不快点，你会错过公共汽车。 → \"Unless you do not hurry, you will miss the bus\""]
],
"emphasis-variety": [
["It was yesterday when I met her.", "It was yesterday that I met her.", "中文«我是昨天遇见她的»容易把时间词后接 when，英语强调句 It was 后面要用 that 引出其余部分。", "我是昨天遇见她的。 → \"It was yesterday when I met her\""]
],
"concessive-advanced-c1": [
["However he tried hard, he could not open the door.", "However hard he tried, he could not open the door.", "中文«无论他多么努力»的语序容易带进英语，英语 however 后要紧跟形容词或副词 hard，再接主谓。", "无论他多么努力，他都打不开门。 → \"However he tried hard, he could not open the door\""]
],
"abstract-articles-c1": [
["The honesty is important in friendship.", "Honesty is important in friendship.", "中文«诚实对友谊很重要»是泛指一种品质，英语泛指抽象名词时通常不用 the。", "诚实对友谊很重要。 → \"The honesty is important in friendship\""]
],
"verb-complementation-c1": [
["I find difficult to learn grammar.", "I find it difficult to learn grammar.", "中文«我觉得学语法很难»不需要形式宾语，英语 find 后面却要用 it 作形式宾语再接 difficult。", "我觉得学语法很难。 → \"I find difficult to learn grammar\""]
],
"participle-absolute-c1": [
["Having been finished the work, we went home.", "Having finished the work, we went home.", "中文«工作完成后»以工作作话题，英语分词短语的主语是我们，所以要用主动的 having finished。", "工作完成后，我们回家了。 → \"Having been finished the work, we went home\""]
],
"may-might-possibility": [
["It might will rain tomorrow.", "It might rain tomorrow.", "中文«明天可能下雨»里的可能和会容易同时译出，英语 might 后面不能再加 will，只能接动词原形。", "明天可能下雨。 → \"It might will rain tomorrow\""]
],
"paraphrase-structures": [
["Despite of the rain, we went out.", "Despite the rain, we went out.", "中文«尽管下雨»容易把 despite 和 in spite of 混在一起，英语 despite 后面不能加 of。", "尽管下雨，我们还是出去了。 → \"Despite of the rain, we went out\""]
],
"reported-advanced": [
["He asked where was the station.", "He asked where the station was.", "汉语说«他问车站在哪里»时语序不变，英语间接问句要用陈述语序，所以容易保留 was 在主语前。", "他问车站在哪里 → \"he asked where was the station\""]
],
"questions": [
["Where you went last weekend?", "Where did you go last weekend?", "汉语说«你上周末去了哪里»时不用助动词，英语特殊疑问句要用 did 提前，所以容易照中文语序说。", "你上周末去了哪里 → \"where you went last weekend\""]
],
"question-tags-short-answers": [
["You like spicy food, isn't it?", "You like spicy food, don't you?", "汉语说«你喜欢辣的食物，是不是»时是不是可以通用，英语附加疑问要随前句动词变化，所以容易都用 isn't it。", "你喜欢辣的食物，是不是 → \"you like spicy food, isn't it\""],
["She can swim very well, can she?", "She can swim very well, can't she?", "汉语说«她游泳游得很好，对吗»时对吗不分正反，前句肯定时英语附加疑问要用否定形式，所以容易漏掉 n't。", "她游泳游得很好，对吗 → \"she can swim very well, can she\""]
],
"imperatives-suggestions": [
["Let's to play football after school.", "Let's play football after school.", "汉语说«我们放学后去踢足球吧»时有去字，let's 后面英语直接接动词原形，所以容易多加 to。", "我们放学后去踢足球吧 → \"let's to play football after school\""]
],
"so-such-too-enough": [
["This box is too heavy that I cannot lift it.", "This box is so heavy that I cannot lift it.", "汉语说«这个箱子太重了，我搬不动»时太可以引出结果，英语 too 后面不能接 that 从句，所以要用 so。", "这个箱子太重了，我搬不动 → \"this box is too heavy that I cannot lift it\""]
],
"adverbs-position": [
["I often am busy on Mondays.", "I am often busy on Mondays.", "汉语说«我周一经常很忙»时经常放在是前面，英语频率副词要放在 be 动词后面，所以容易说成 often am。", "我周一经常很忙 → \"I often am busy on Mondays\""]
],
"present-simple-a1": [
["The sun rise in the east every day.", "The sun rises in the east every day.", "汉语说«太阳每天从东方升起»时动词不随主语变化，主语是单数时英语动词要加 s，所以容易漏掉。", "太阳每天从东方升起 → \"the sun rise in the east every day\""]
],
"do-does-a1": [
["Does she likes coffee in the morning?", "Does she like coffee in the morning?", "汉语说«她早上喜欢咖啡吗»时喜欢不改变形式，does 后面英语要用动词原形，所以容易保留 likes 的 s。", "她早上喜欢咖啡吗 → \"does she likes coffee in the morning\""]
],
"pronouns-a1": [
["Her is my best friend at school.", "She is my best friend at school.", "汉语说«她是我在学校最好的朋友»时她作主语和宾语同形，英语主语要用 she，所以容易误用 her。", "她是我在学校最好的朋友 → \"her is my best friend at school\""]
],
"this-that-possessive-a1": [
["This is my sister bag on the chair.", "This is my sister's bag on the chair.", "汉语说«这是我姐姐的包»时用的是的，英语名词所有格要用 's，所以容易把这个标记漏掉。", "这是我姐姐的包，在椅子上 → \"this is my sister bag on the chair\""]
],
"have-got-there-is": [
["I have got a new bike yesterday.", "I got a new bike yesterday.", "汉语说«我昨天有了一辆新自行车»时有了可以表过去，have got 只表现在拥有，所以和 yesterday 不能连用。", "我昨天有了一辆新自行车 → \"I have got a new bike yesterday\""]
],
"can-a1": [
["He cans speak three languages well.", "He can speak three languages well.", "汉语说«他会说三种语言»时会不随主语变化，情态动词 can 也不加 s，所以容易说成 cans。", "他会说三种语言，说得很好 → \"he cans speak three languages well\""]
],
"imperatives-lets-a1": [
["Don't to touch the wet paint.", "Don't touch the wet paint.", "汉语说«不要碰未干的油漆»时不要后面直接接动词，don't 后面英语也直接接原形，所以容易多加 to。", "不要碰未干的油漆 → \"don't to touch the wet paint\""]
],
"wh-questions-a1": [
["Why you are crying now?", "Why are you crying now?", "汉语说«你为什么现在哭»时语序不变，英语特殊疑问句要把 are 提前，所以容易照中文语序说。", "你为什么现在哭 → \"why you are crying now\""]
],
"now-and-next-a1": [
["Look, the baby crying in the room now.", "Look, the baby is crying in the room now.", "汉语说«看，宝宝现在在房间里哭»时在可以省略，英语进行时要用 is 加动词-ing，所以容易漏掉 is。", "看，宝宝现在在房间里哭 → \"look, the baby crying in the room now\""]
],
"past-basics-a1": [
["She buyed a new dress yesterday.", "She bought a new dress yesterday.", "汉语说«她昨天买了一条新裙子»时买不改变形式，buy 的过去式是不规则的 bought，所以容易按规则加 ed。", "她昨天买了一条新裙子 → \"she buyed a new dress yesterday\""]
],
"the-some-any-a1": [
["She plays piano every day after school.", "She plays the piano every day after school.", "汉语说«她每天放学后弹钢琴»时钢琴前不用冠词，英语乐器前要用 the，所以容易漏掉。", "她每天放学后弹钢琴 → \"she plays piano every day after school\""]
],
"would-like-a1": [
["I would like drink some tea now.", "I would like to drink some tea now.", "汉语说«我现在想喝点茶»时想后面直接接动词，would like 后面英语要用 to，所以容易漏掉。", "我现在想喝点茶 → \"I would like drink some tea now\""]
],
"inversion-range-c2": [
["Only after the meeting I understood the problem.", "Only after the meeting did I understand the problem.", "汉语说«直到会议结束后我才理解这个问题»时语序不变，only 短语放句首时英语要倒装，所以容易漏掉 did。", "直到会议结束后我才理解这个问题 → \"only after the meeting I understood the problem\""]
],
"information-packaging-c2": [
["It is my brother who he won the prize.", "It is my brother who won the prize.", "汉语说«是我哥哥他得了奖»时可以再加一个他，英语分裂句里 who 已经作主语，所以容易多加 he。", "是我哥哥他得了奖 → \"it is my brother who he won the prize\""]
],
"subjunctive-formal-c2": [
["I wish I can fly like a bird.", "I wish I could fly like a bird.", "汉语说«我希望我能像鸟一样飞»时能不改变形式，wish 后面表示与现在事实相反要用 could，所以容易用 can。", "我希望我能像鸟一样飞 → \"I wish I can fly like a bird\""]
],
"conditionals-nuance-c2": [
["But for your help, I will fail the exam.", "But for your help, I would have failed the exam.", "汉语说«要不是你的帮助，我就会考试不及格»时就会不区分过去将来，英语这种虚拟要用 would have failed，所以容易用 will。", "要不是你的帮助，我就会考试不及格 → \"but for your help, I will fail the exam\""]
],
"ellipsis-substitution-c2": [
["I like tea, and my sister likes too.", "I like tea, and my sister does too.", "汉语说«我喜欢茶，我姐姐也喜欢»时喜欢可以单独用，英语省略时要用 does 代替，所以容易保留 likes。", "我喜欢茶，我姐姐也喜欢 → \"I like tea, and my sister likes too\""]
],
"hedging-distance-c2": [
["According to me, the new policy may fail.", "In my view, the new policy may fail.", "汉语说«据我看来»时可以这样开头，according to 不能用于说话人自己，所以容易直译成 according to me。", "据我看来，新政策可能会失败 → \"according to me, the new policy may fail\""]
],
"stance-irony-c2": [
["Surprisingly, but he passed the exam easily.", "Surprisingly, he passed the exam easily.", "汉语说«令人惊讶的是，他却轻松通过了考试»时却表示转折，surprisingly 已经表达意外，所以容易再多加 but。", "令人惊讶的是，他却轻松通过了考试 → \"surprisingly, but he passed the exam easily\""]
],
"nominal-style-c2": [
["An increase in prices was happened last year.", "An increase in prices occurred last year.", "汉语说«去年发生了价格上涨»时发生了像被动一样，happen 和 occur 都不能用被动，所以容易说成 was happened。", "去年发生了价格上涨 → \"an increase in prices was happened last year\""]
],
"discourse-register-c2": [
["On the one hand, the plan is cheap. In the other hand, it is risky.", "On the one hand, the plan is cheap. On the other hand, it is risky.", "汉语说«一方面这个计划便宜，另一方面它有风险»时另一方面不带介词区别，英语固定搭配是 on the other hand，所以容易误用 in。", "一方面这个计划便宜，另一方面它有风险 → \"on the one hand, the plan is cheap. In the other hand, it is risky\""]
],
"past-continuous-stative-a2": [
["While I was walking home, it starts to rain.", "While I was walking home, it started to rain.", "汉语«开始下雨了»的开始不变形，英语讲过去故事时要用 started 与 was walking 呼应。", "我走回家时，开始下雨了 → \"While I was walking home, it starts to rain\""]
],
"question-tags-a2": [
["You are a student, isn't it?", "You are a student, aren't you?", "汉语附加问句常用不变的«对吗»，英语反意疑问句要随主句变，这里要用 aren't you。", "你是学生，对吗 → \"You are a student, isn't it\""]
],
"narrative-voice-c2": [
["He opened the door and walks into the room quietly.", "He opened the door and walked into the room quietly.", "汉语«悄悄地走进房间»的走进不变形，英语过去叙述中要与 opened 一致，用 walked。", "他打开门，悄悄地走进房间 → \"He opened the door and walks into the room quietly\""]
],
"articles-generic-names-c2": [
["The dogs are loyal animals.", "Dogs are loyal animals.", "汉语«狗是忠诚的动物»用裸名词泛指，英语泛指狗这一类时复数 dogs 前不加 the。", "狗是忠诚的动物 → \"The dogs are loyal animals\""]
],
"adverbial-clauses": [
["Because of he was ill, he stayed at home.", "Because he was ill, he stayed at home.", "汉语说«因为他生病了»时“因为”后跟整句，所以容易误加 of，because 后直接跟从句。", "因为他生病了，他待在家里 → \"because of he was ill, he stayed at home\""],
["In spite she studied hard, she failed.", "In spite of studying hard, she failed.", "汉语说«尽管她努力学习»时后面跟整句，所以容易漏掉 of，in spite of 后要跟名词或动名词。", "尽管她努力学习，她还是没通过 → \"in spite she studied hard, she failed\""]
],
"complex-sentences": [
["The rain was heavy, we stayed at home.", "The rain was heavy, so we stayed at home.", "汉语常用逗号连接«雨下得很大»这样的分句，所以容易把两个英语分句只用逗号连接。", "雨下得很大，我们待在家里 → \"The rain was heavy, we stayed at home\""],
["This problem, I cannot solve it.", "I cannot solve this problem.", "汉语说«这个问题我解决不了»先提话题，所以容易在句尾再加一个 it 重复宾语。", "这个问题我解决不了 → \"This problem, I cannot solve it\""]
],
"be-am-is-are": [
["They is my good friends.", "They are my good friends.", "汉语«他们是我的好朋友»里的是不随主语变化，所以容易把 are 写成 is。", "他们是我的好朋友 → \"They is my good friends\""]
],
"past-continuous": [
["At that time, we playing football outside.", "At that time, we were playing football outside.", "汉语«那时我们在外面踢足球»里的在表示进行，所以容易漏掉过去进行时里的 were。", "那时我们在外面踢足球 → \"At that time, we playing football outside\""]
],
"conditionals-0-1": [
["If we will leave early tomorrow, we will catch the train.", "If we leave early tomorrow, we will catch the train.", "汉语«如果我们明天早点出发»带将来意味，所以容易在 if 从句里也加 will。", "如果我们明天早点出发，我们就能赶上火车 → \"If we will leave early tomorrow, we will catch the train\""]
],
"conditionals-2-3": [
["If I had more time, I will travel more.", "If I had more time, I would travel more.", "汉语«我会多去旅行»里的会不随假设语气变化，所以容易把 would 写成 will。", "如果我有更多时间，我会多去旅行 → \"If I had more time, I will travel more\""]
],
"mixed-conditionals-wish": [
["If you had saved money, you will be rich now.", "If you had saved money, you would be rich now.", "汉语说«如果你以前存了钱»时动词不变，所以容易用 will，现在的虚拟结果要用 would be。", "如果你以前存了钱，你现在就会有钱了 → \"if you had saved money, you will be rich now\""]
]
} };
