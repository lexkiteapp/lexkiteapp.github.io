/* 🌐 Lỗi hay gặp do ảnh hưởng tiếng mẹ đẻ – người nói tiếng Nhật (giao diện ja). Giải thích viết tay bằng tiếng Nhật.
* notes[id bài] = [[câu sai, câu đúng, giải thích]] */
window.GRAMMAR_L1 = { lang: "ja", title: "日本語話者によくある間違い", because: "あなたが日本語で考えているからです:", notes: {
"articles": [
["I bought new bag yesterday.", "I bought a new bag yesterday.", "“新しいかばんを昨日買いました”と言いたくなりますが、日本語には冠詞がありません。数えられる名詞の単数形には a/an/the（または my, this など）が必要です。", "新しいかばんを昨日買いました → \"I bought new bag yesterday\""],
["She is best student in our class.", "She is the best student in our class.", "«クラスで一番の生徒だ»をそのまま移すとこの誤りになります。英語ではここで the before a superlative が必要です。", "クラスで一番の生徒だ → \"She is best student in our class.\""],
["I saw a elephant at the zoo yesterday.", "I saw an elephant at the zoo yesterday.", "«動物園で象を見た»をそのまま移すとこの誤りになります。英語ではここで an elephant before a vowel sound が必要です。", "動物園で象を見た → \"I saw a elephant at the zoo yesterday.\""]
],
"noun-plurals": [
["I have two brother.", "I have two brothers.", "“兄弟が二人います”と言いたくなりますが、日本語では名詞の形は変わりませんが、英語では2つ以上なら名詞に -s を付けます。", "兄弟が二人います → \"I have two brother\""],
["The childs are playing in the garden.", "The children are playing in the garden.", "«庭で遊ぶ子どもたち»をそのまま移すとこの誤りになります。英語ではここで the irregular plural children が必要です。", "庭で遊ぶ子どもたち → \"The childs are playing in the garden.\""],
["Two mans are waiting at the gate.", "Two men are waiting at the gate.", "«二人の男性が門で待っている»をそのまま移すとこの誤りになります。英語ではここで the irregular plural men が必要です。", "二人の男性が門で待っている → \"Two mans are waiting at the gate.\""]
],
"present-simple": [
["She live in Osaka.", "She lives in Osaka.", "“彼女は大阪に住んでいます”と言いたくなりますが、主語が三人称単数（he, she, it など）の現在形では、動詞に -s/-es が付きます。", "彼女は大阪に住んでいます → \"She live in Osaka\""],
["She does not likes spicy food.", "She does not like spicy food.", "日本語の«辛い食べ物が好きではない»はそのまま置き換えられません。英語では does not like, with the base verb と言います。", "辛い食べ物が好きではない → \"She does not likes spicy food.\""],
["The shop open at nine every day.", "The shop opens at nine every day.", "«店は九時に開く»の発想で直訳すると間違えます。英語では opens with -s after the shop の形を使います。", "店は九時に開く → \"The shop open at nine every day.\""]
],
"verb-types": [
["I English study every day.", "I study English every day.", "“私は毎日英語を勉強します”と言いたくなりますが、英語の語順は「主語＋動詞＋目的語」です。日本語のように動詞を文末に置きません。", "私は毎日英語を勉強します → \"I English study every day\""],
["She gave to me a book yesterday.", "She gave me a book yesterday.", "«彼女は私に本をくれた»の発想で直訳すると間違えます。英語では give somebody something, without to の形を使います。", "彼女は私に本をくれた → \"She gave to me a book yesterday.\""],
["He suggested me a good book to read.", "He suggested a good book to me.", "«良い本を勧めてくれた»の発想で直訳すると間違えます。英語では suggest something to somebody の形を使います。", "良い本を勧めてくれた → \"He suggested me a good book to read.\""]
],
"there-is-empty-it": [
["Is very hot today.", "It is very hot today.", "“今日はとても暑いです”と言いたくなりますが、日本語では主語を省略できますが、英語では天気・時間・距離の文にも主語 it が必要です。", "今日はとても暑いです → \"Is very hot today\""],
["Is a park near my house.", "There is a park near my house.", "«家の近くに公園がある»は日本語では自然ですが、英語ではこの位置で there is for existence が求められます。", "家の近くに公園がある → \"Is a park near my house.\""],
["There are a cat under the chair.", "There is a cat under the chair.", "日本語の«椅子の下に猫がいる»はそのまま置き換えられません。英語では there is with a singular cat と言います。", "椅子の下に猫がいる → \"There are a cat under the chair.\""]
],
"ing-ed-adjectives-prepositions": [
["I was very exciting at the concert.", "I was very excited at the concert.", "“コンサートでとてもわくわくしていました”と言いたくなりますが、人の気持ちは -ed（excited, bored）、気持ちを引き起こすものは -ing（exciting, boring）で表します。", "コンサートでとてもわくわくしていました → \"I was very exciting at the concert\""],
["I am tired from waiting for the bus.", "I am tired of waiting for the bus.", "日本語の«バスを待つのに疲れた»はそのまま置き換えられません。英語では tired of + -ing と言います。", "バスを待つのに疲れた → \"I am tired from waiting for the bus.\""],
["The lesson was very bored today.", "The lesson was very boring today.", "«今日の授業はとても退屈だった»の発想で直訳すると間違えます。英語では boring for the lesson, bored for people の形を使います。", "今日の授業はとても退屈だった → \"The lesson was very bored today.\""]
],
"countable-uncountable": [
["We bought some furnitures.", "We bought some furniture.", "“家具をいくつか買いました”と言いたくなりますが、furniture, information, advice は数えられない名詞なので、-s も a/an も付きません。", "家具をいくつか買いました → \"We bought some furnitures\""],
["How many money do you need for lunch?", "How much money do you need for lunch?", "«昼食にいくら必要ですか»の発想で直訳すると間違えます。英語では how much with uncountable money の形を使います。", "昼食にいくら必要ですか → \"How many money do you need for lunch?\""],
["I need two breads for dinner tonight.", "I need some bread for dinner tonight.", "«夕食にパンが二つ必要だ»は日本語では自然ですが、英語ではこの位置で uncountable bread with some が求められます。", "夕食にパンが二つ必要だ → \"I need two breads for dinner tonight.\""]
],
"subject-verb-agreement": [
["Everyone have a smartphone.", "Everyone has a smartphone.", "“みんなスマホを持っています”と言いたくなりますが、everyone, everybody は意味は複数的でも文法上は単数扱いなので、動詞は has になります。", "みんなスマホを持っています → \"Everyone have a smartphone\""],
["The list of names are on the desk.", "The list of names is on the desk.", "«名前のリストは机の上にある»は日本語では自然ですが、英語ではこの位置で is agreeing with the list が求められます。", "名前のリストは机の上にある → \"The list of names are on the desk.\""],
["Nobody know the answer to this question.", "Nobody knows the answer to this question.", "日本語の«誰も答えを知らない»はそのまま置き換えられません。英語では knows with nobody と言います。", "誰も答えを知らない → \"Nobody know the answer to this question.\""]
],
"participle-clauses": [
["Walking to school, the rain started suddenly.", "As I was walking to school, the rain started suddenly.", "«学校へ歩いているとき»をそのまま移すとこの誤りになります。英語ではここで a participle clause with the same subject as the main clause が必要です。", "学校へ歩いているとき → \"Walking to school, the rain started suddenly.\""]
],
"subjunctive": [
["It is important that she is on time.", "It is important that she be on time.", "«彼女が時間どおりであること»の発想で直訳すると間違えます。英語では the base form be after it is important that の形を使います。", "彼女が時間どおりであること → \"It is important that she is on time.\""]
],
"preference-advice": [
["You had better to rest today.", "You had better rest today.", "«今日は休んだほうがいい»は日本語では自然ですが、英語ではこの位置で had better + base verb without to が求められます。", "今日は休んだほうがいい → \"You had better to rest today.\""]
],
"phrasal-verbs-grammar": [
["Please turn off it before leaving.", "Please turn it off before leaving.", "日本語の«出る前にそれを消して»はそのまま置き換えられません。英語では turn it off, with the pronoun before off と言います。", "出る前にそれを消して → \"Please turn off it before leaving.\""],
["Please write down it in your notebook.", "Please write it down in your notebook.", "«ノートに書き留めてください»の発想で直訳すると間違えます。英語では write it down, with the pronoun in the middle の形を使います。", "ノートに書き留めてください → \"Please write down it in your notebook.\""]
],
"dependent-prepositions": [
["She is good in mathematics.", "She is good at mathematics.", "«数学が得意だ»をそのまま移すとこの誤りになります。英語ではここで good at, not good in が必要です。", "数学が得意だ → \"She is good in mathematics.\""],
["I am proud from my son and his work.", "I am proud of my son and his work.", "«息子を誇りに思う»をそのまま移すとこの誤りになります。英語ではここで proud of, not proud from が必要です。", "息子を誇りに思う → \"I am proud from my son and his work.\""]
],
"reference-substitution": [
["This bag is old, so I need a new.", "This bag is old, so I need a new one.", "«新しいのが必要だ»の発想で直訳すると間違えます。英語では a new one, with one replacing the noun の形を使います。", "新しいのが必要だ → \"This bag is old, so I need a new.\""]
],
"hedging": [
["The data proves that exercise prevents every illness.", "The data suggests that exercise may help prevent some illnesses.", "«はっきり証明している»は日本語では自然ですが、英語ではこの位置で cautious hedging such as suggests and may が求められます。", "はっきり証明している → \"The data proves that exercise prevents every illness.\""]
],
"nominalisation": [
["The develop of the city was very fast.", "The development of the city was very fast.", "日本語の«街の発展»はそのまま置き換えられません。英語では the noun development, not the verb develop と言います。", "街の発展 → \"The develop of the city was very fast.\""]
],
"parallel-structure": [
["She likes reading, swimming and to run.", "She likes reading, swimming and running.", "«読書と水泳とランニング»をそのまま移すとこの誤りになります。英語ではここで parallel -ing forms after likes が必要です。", "読書と水泳とランニング → \"She likes reading, swimming and to run.\""]
],
"punctuation": [
["Its a sunny day for a picnic.", "It's a sunny day for a picnic.", "«晴れた日です»の発想で直訳すると間違えます。英語では it's with an apostrophe for it is の形を使います。", "晴れた日です → \"Its a sunny day for a picnic.\""]
],
"future-in-past": [
["She said she will call me later that day.", "She said she would call me later that day.", "«あとで電話すると言った»は日本語では自然ですが、英語ではこの位置で would for future in the past after said が求められます。", "あとで電話すると言った → \"She said she will call me later that day.\""]
],
"alternatives-to-if": [
["Unless you will study, you may fail.", "Unless you study, you may fail.", "日本語の«勉強しなければ»はそのまま置き換えられません。英語では the present simple after unless と言います。", "勉強しなければ → \"Unless you will study, you may fail.\""]
],
"emphasis-variety": [
["Never I have seen such a tall building.", "Never have I seen such a tall building.", "«そんな高い建物は見たことがない»をそのまま移すとこの誤りになります。英語ではここで inversion after never: never have I が必要です。", "そんな高い建物は見たことがない → \"Never I have seen such a tall building.\""]
],
"possessive-case": [
["My sisters bag is on the chair.", "My sister's bag is on the chair.", "«姉のかばん»の発想で直訳すると間違えます。英語では sister's with an apostrophe for possession の形を使います。", "姉のかばん → \"My sisters bag is on the chair.\""],
["That is my brother car over there.", "That is my brother's car over there.", "«あれは兄の車だ»の発想で直訳すると間違えます。英語では brother's with an apostrophe の形を使います。", "あれは兄の車だ → \"That is my brother car over there.\""]
],
"adjectives-special": [
["The alive fish swims very quickly.", "The living fish swims very quickly.", "«生きている魚»は日本語では自然ですが、英語ではこの位置で living before a noun, alive after be が求められます。", "生きている魚 → \"The alive fish swims very quickly.\""]
],
"comparison-special": [
["She is getting more and more taller.", "She is getting taller and taller.", "日本語の«ますます背が高くなる»はそのまま置き換えられません。英語では taller and taller for a growing change と言います。", "ますます背が高くなる → \"She is getting more and more taller.\""]
],
"ed-s-endings": [
["She stoped the car near the gate.", "She stopped the car near the gate.", "«門の近くで車を止めた»をそのまま移すとこの誤りになります。英語ではここで stopped with a double p が必要です。", "門の近くで車を止めた → \"She stoped the car near the gate.\""]
],
"purpose-result": [
["He studies hard for to pass the exam.", "He studies hard to pass the exam.", "«試験に合格するために»の発想で直訳すると間違えます。英語では to + verb for purpose, without for の形を使います。", "試験に合格するために → \"He studies hard for to pass the exam.\""],
["She left early for catch the morning bus.", "She left early to catch the morning bus.", "«朝のバスに乗るために早く出た»は日本語では自然ですが、英語ではこの位置で to catch for purpose が求められます。", "朝のバスに乗るために早く出た → \"She left early for catch the morning bus.\""]
],
"reason-contrast": [
["Because of he was tired, he went home.", "Because he was tired, he went home.", "«疲れていたので»は日本語では自然ですが、英語ではこの位置で because + clause, because of + noun が求められます。", "疲れていたので → \"Because of he was tired, he went home.\""],
["In spite the rain, we went for a walk.", "In spite of the rain, we went for a walk.", "日本語の«雨にもかかわらず»はそのまま置き換えられません。英語では in spite of + noun と言います。", "雨にもかかわらず → \"In spite the rain, we went for a walk.\""]
],
"as-if-unreal-past": [
["I wish I am taller than my brother.", "I wish I were taller than my brother.", "日本語の«もっと背が高ければいいのに»はそのまま置き換えられません。英語では were for an unreal wish と言います。", "もっと背が高ければいいのに → \"I wish I am taller than my brother.\""]
],
"idioms-style": [
["Dear Sir, I wanna ask about the course.", "Dear Sir, I would like to ask about the course.", "«お聞きしたいです»をそのまま移すとこの誤りになります。英語ではここで formal would like to, not wanna が必要です。", "お聞きしたいです → \"Dear Sir, I wanna ask about the course.\""]
],
"passive-advanced-c1": [
["He is believed that he left early.", "He is believed to have left early.", "«彼は早く帰ったと言われている»の発想で直訳すると間違えます。英語では is believed to have + past participle の形を使います。", "彼は早く帰ったと言われている → \"He is believed that he left early.\""]
],
"reporting-stance-c1": [
["She admitted to steal the money.", "She admitted stealing the money.", "«お金を盗んだことを認めた»は日本語では自然ですが、英語ではこの位置で admit + -ing, not admit to + verb が求められます。", "お金を盗んだことを認めた → \"She admitted to steal the money.\""]
],
"relative-quantifiers-c1": [
["I have three brothers, all of who live nearby.", "I have three brothers, all of whom live nearby.", "日本語の«兄弟は三人いてみんな近くに住む»はそのまま置き換えられません。英語では all of whom after a preposition と言います。", "兄弟は三人いてみんな近くに住む → \"I have three brothers, all of who live nearby.\""]
],
"concessive-advanced-c1": [
["Much as I like him, but I cannot agree.", "Much as I like him, I cannot agree.", "«彼が好きでも»をそのまま移すとこの誤りになります。英語ではここで much as without but in the main clause が必要です。", "彼が好きでも → \"Much as I like him, but I cannot agree.\""]
],
"modal-nuance-c1": [
["You mustn't be tired after such a long trip.", "You must be tired after such a long trip.", "«疲れているはずだ»の発想で直訳すると間違えます。英語では must be for a confident deduction の形を使います。", "疲れているはずだ → \"You mustn't be tired after such a long trip.\""]
],
"abstract-articles-c1": [
["The honesty is the best policy in life.", "Honesty is the best policy in life.", "«正直が一番大切だ»は日本語では自然ですが、英語ではこの位置で no article before honesty in general が求められます。", "正直が一番大切だ → \"The honesty is the best policy in life.\""]
],
"verb-complementation-c1": [
["She avoided to answer the difficult question.", "She avoided answering the difficult question.", "日本語の«難しい質問に答えるのを避けた»はそのまま置き換えられません。英語では avoid + -ing と言います。", "難しい質問に答えるのを避けた → \"She avoided to answer the difficult question.\""]
],
"participle-absolute-c1": [
["Having finish the report, she left the office.", "Having finished the report, she left the office.", "«報告書を終えてから»をそのまま移すとこの誤りになります。英語ではここで having finished, with the past participle が必要です。", "報告書を終えてから → \"Having finish the report, she left the office.\""]
],
"formal-linkers-c1": [
["In addition of the price, the quality is good.", "In addition to the price, the quality is good.", "«価格に加えて»の発想で直訳すると間違えます。英語では in addition to, not in addition of の形を使います。", "価格に加えて → \"In addition of the price, the quality is good.\""]
],
"may-might-possibility": [
["It may to rain later this evening.", "It may rain later this evening.", "«あとで雨が降るかもしれない»は日本語では自然ですが、英語ではこの位置で may + base verb without to が求められます。", "あとで雨が降るかもしれない → \"It may to rain later this evening.\""]
],
"sequence-of-tenses": [
["She said that she is busy the next day.", "She said that she would be busy the next day.", "日本語の«翌日は忙しいと言った»はそのまま置き換えられません。英語では would be after said for the next day と言います。", "翌日は忙しいと言った → \"She said that she is busy the next day.\""]
],
"quantity-advanced": [
["There are less students in class today.", "There are fewer students in class today.", "«今日は生徒が少ない»をそのまま移すとこの誤りになります。英語ではここで fewer with countable students が必要です。", "今日は生徒が少ない → \"There are less students in class today.\""],
["I have much friends in this city.", "I have many friends in this city.", "日本語の«この街に友達がたくさんいる»はそのまま置き換えられません。英語では many with countable friends と言います。", "この街に友達がたくさんいる → \"I have much friends in this city.\""]
],
"paraphrase-structures": [
["Despite he was tired, he finished the work.", "Despite being tired, he finished the work.", "«疲れていたにもかかわらず»の発想で直訳すると間違えます。英語では despite + -ing, although + clause の形を使います。", "疲れていたにもかかわらず → \"Despite he was tired, he finished the work.\""]
],
"paraphrase-ielts": [
["The chart shows a big increase of prices.", "The chart shows a big increase in prices.", "«価格の大幅な上昇»は日本語では自然ですが、英語ではこの位置で an increase in prices が求められます。", "価格の大幅な上昇 → \"The chart shows a big increase of prices.\""]
],
"nouns": [
["These informations are useful for students.", "This information is useful for students.", "日本語の«この情報は役に立つ»はそのまま置き換えられません。英語では uncountable information with is と言います。", "この情報は役に立つ → \"These informations are useful for students.\""]
],
"conjunctions": [
["Both the teacher and the students was happy.", "Both the teacher and the students were happy.", "«先生も生徒も»をそのまま移すとこの誤りになります。英語ではここで both ... and with a plural verb were が必要です。", "先生も生徒も → \"Both the teacher and the students was happy.\""]
],
"reported-advanced": [
["She warned me not touch the hot pan.", "She warned me not to touch the hot pan.", "«熱いフライパンに触るなと警告した»の発想で直訳すると間違えます。英語では warn somebody not to + verb の形を使います。", "熱いフライパンに触るなと警告した → \"She warned me not touch the hot pan.\""]
],
"sentence-types": [
["Because she was ill. She stayed at home.", "Because she was ill, she stayed at home.", "«病気だったので»は日本語では自然ですが、英語ではこの位置で a because clause joined to a main clause が求められます。", "病気だったので → \"Because she was ill. She stayed at home.\""]
],
"parts-of-speech-patterns": [
["She sings beautiful in the school choir.", "She sings beautifully in the school choir.", "日本語の«合唱団で美しく歌う»はそのまま置き換えられません。英語では the adverb beautifully after sings と言います。", "合唱団で美しく歌う → \"She sings beautiful in the school choir.\""]
],
"word-formation": [
["This is an usefull tool for gardeners.", "This is a useful tool for gardeners.", "«便利な道具»をそのまま移すとこの誤りになります。英語ではここで useful with one l at the end が必要です。", "便利な道具 → \"This is an usefull tool for gardeners.\""],
["Her happy is clear to everyone here.", "Her happiness is clear to everyone here.", "«彼女の幸せはみんなに分かる»をそのまま移すとこの誤りになります。英語ではここで the noun happiness が必要です。", "彼女の幸せはみんなに分かる → \"Her happy is clear to everyone here.\""]
],
"pronouns": [
["Me and my friend went to the market.", "My friend and I went to the market.", "«私と友達は市場へ行った»の発想で直訳すると間違えます。英語では I as a subject, not me の形を使います。", "私と友達は市場へ行った → \"Me and my friend went to the market.\""],
["Him is my best friend at school.", "He is my best friend at school.", "«彼は学校で一番の友達だ»をそのまま移すとこの誤りになります。英語ではここで he as a subject pronoun が必要です。", "彼は学校で一番の友達だ → \"Him is my best friend at school.\""]
],
"determiners": [
["I have a few money in my pocket.", "I have a little money in my pocket.", "«ポケットに少しお金がある»は日本語では自然ですが、英語ではこの位置で a little with uncountable money が求められます。", "ポケットに少しお金がある → \"I have a few money in my pocket.\""],
["Each students must bring a pen to class.", "Each student must bring a pen to class.", "日本語の«生徒はそれぞれペンを持ってくる»はそのまま置き換えられません。英語では each + singular student と言います。", "生徒はそれぞれペンを持ってくる → \"Each students must bring a pen to class.\""]
],
"questions": [
["Where you went last weekend?", "Where did you go last weekend?", "日本語の«先週末どこへ行ったの»はそのまま置き換えられません。英語では did you go in a past question と言います。", "先週末どこへ行ったの → \"Where you went last weekend?\""],
["Why you are late for class today?", "Why are you late for class today?", "«なぜ今日遅れたのですか»の発想で直訳すると間違えます。英語では why are you, with inversion の形を使います。", "なぜ今日遅れたのですか → \"Why you are late for class today?\""]
],
"question-tags-short-answers": [
["You like tea, isn't it?", "You like tea, don't you?", "«お茶が好きですよね»をそのまま移すとこの誤りになります。英語ではここで don't you as the tag for you like が必要です。", "お茶が好きですよね → \"You like tea, isn't it?\""],
["They are ready for the trip, isn't they?", "They are ready for the trip, aren't they?", "«旅行の準備ができていますよね»は日本語では自然ですが、英語ではこの位置で aren't they as the tag が求められます。", "旅行の準備ができていますよね → \"They are ready for the trip, isn't they?\""]
],
"imperatives-suggestions": [
["Let's to go home now.", "Let's go home now.", "«今家に帰ろう»の発想で直訳すると間違えます。英語では let's + base verb without to の形を使います。", "今家に帰ろう → \"Let's to go home now.\""],
["Do not to touch the wet paint please.", "Do not touch the wet paint, please.", "«濡れたペンキに触らないでください»は日本語では自然ですが、英語ではこの位置で do not touch without to が求められます。", "濡れたペンキに触らないでください → \"Do not to touch the wet paint please.\""]
],
"numbers-data-language": [
["The price increased with ten percent.", "The price increased by ten percent.", "«価格が十パーセント上がった»は日本語では自然ですが、英語ではこの位置で increased by for the amount of change が求められます。", "価格が十パーセント上がった → \"The price increased with ten percent.\""]
],
"so-such-too-enough": [
["It was so a hot day that we stayed inside.", "It was such a hot day that we stayed inside.", "日本語の«とても暑い日だった»はそのまま置き換えられません。英語では such a hot day, so hot と言います。", "とても暑い日だった → \"It was so a hot day that we stayed inside.\""],
["The box is too heavy for lift alone.", "The box is too heavy to lift alone.", "«一人で持ち上げるには重すぎる»をそのまま移すとこの誤りになります。英語ではここで too heavy to lift が必要です。", "一人で持ち上げるには重すぎる → \"The box is too heavy for lift alone.\""]
],
"adverbs-position": [
["She always is late for class.", "She is always late for class.", "«彼女はいつも遅れる»をそのまま移すとこの誤りになります。英語ではここで always after be: she is always が必要です。", "彼女はいつも遅れる → \"She always is late for class.\""],
["He often is busy on Monday mornings.", "He is often busy on Monday mornings.", "«月曜の朝はよく忙しい»は日本語では自然ですが、英語ではこの位置で often after be: he is often が求められます。", "月曜の朝はよく忙しい → \"He often is busy on Monday mornings.\""]
],
"present-simple-a1": [
["He watch television every evening.", "He watches television every evening.", "«彼は毎晩テレビを見る»の発想で直訳すると間違えます。英語では watches with -es after he の形を使います。", "彼は毎晩テレビを見る → \"He watch television every evening.\""]
],
"do-does-a1": [
["Does she likes coffee in the morning?", "Does she like coffee in the morning?", "«彼女は朝コーヒーが好きですか»は日本語では自然ですが、英語ではこの位置で does she like, with the base verb が求められます。", "彼女は朝コーヒーが好きですか → \"Does she likes coffee in the morning?\""]
],
"pronouns-a1": [
["This book is my, not yours.", "This book is mine, not yours.", "日本語の«この本は私のものだ»はそのまま置き換えられません。英語では mine without a noun after it と言います。", "この本は私のものだ → \"This book is my, not yours.\""]
],
"this-that-possessive-a1": [
["These book are on the desk.", "These books are on the desk.", "«これらの本は机の上にある»をそのまま移すとこの誤りになります。英語ではここで these + plural books が必要です。", "これらの本は机の上にある → \"These book are on the desk.\""]
],
"have-got-there-is": [
["There has a shop at the corner.", "There is a shop at the corner.", "«角に店がある»の発想で直訳すると間違えます。英語では there is, not there has の形を使います。", "角に店がある → \"There has a shop at the corner.\""],
["She have got a new bicycle this year.", "She has got a new bicycle this year.", "«彼女は新しい自転車を持っている»をそのまま移すとこの誤りになります。英語ではここで has got with she が必要です。", "彼女は新しい自転車を持っている → \"She have got a new bicycle this year.\""]
],
"can-a1": [
["She cans swim very fast.", "She can swim very fast.", "«彼女は速く泳げる»は日本語では自然ですが、英語ではこの位置で can without -s before a verb が求められます。", "彼女は速く泳げる → \"She cans swim very fast.\""],
["I can to ride a bicycle very well.", "I can ride a bicycle very well.", "«自転車に上手に乗れる»の発想で直訳すると間違えます。英語では can ride without to の形を使います。", "自転車に上手に乗れる → \"I can to ride a bicycle very well.\""]
],
"imperatives-lets-a1": [
["Please to open the window.", "Please open the window.", "日本語の«窓を開けてください»はそのまま置き換えられません。英語では please + base verb without to と言います。", "窓を開けてください → \"Please to open the window.\""]
],
"wh-questions-a1": [
["When you start work every morning?", "When do you start work every morning?", "«朝何時に仕事を始めますか»をそのまま移すとこの誤りになります。英語ではここで do you start in a question が必要です。", "朝何時に仕事を始めますか → \"When you start work every morning?\""],
["How many years do you have now?", "How old are you now?", "日本語の«今何歳ですか»はそのまま置き換えられません。英語では how old are you for age と言います。", "今何歳ですか → \"How many years do you have now?\""]
],
"now-and-next-a1": [
["I am go to school now.", "I am going to school now.", "«今学校へ行っている»の発想で直訳すると間違えます。英語では am going for an action now の形を使います。", "今学校へ行っている → \"I am go to school now.\""],
["We are going to shopping this afternoon.", "We are going shopping this afternoon.", "«今日の午後買い物に行く»をそのまま移すとこの誤りになります。英語ではここで go shopping, without to before shopping が必要です。", "今日の午後買い物に行く → \"We are going to shopping this afternoon.\""]
],
"past-basics-a1": [
["They was at home last night.", "They were at home last night.", "«昨夜彼らは家にいた»は日本語では自然ですが、英語ではこの位置で were with they in the past が求められます。", "昨夜彼らは家にいた → \"They was at home last night.\""],
["She buyed a new dress last week.", "She bought a new dress last week.", "«先週新しいドレスを買った»の発想で直訳すると間違えます。英語では the irregular past bought の形を使います。", "先週新しいドレスを買った → \"She buyed a new dress last week.\""]
],
"the-some-any-a1": [
["I do not have some money today.", "I do not have any money today.", "日本語の«今日はお金がない»はそのまま置き換えられません。英語では any in a negative sentence と言います。", "今日はお金がない → \"I do not have some money today.\""],
["Would you like some waters with lunch?", "Would you like some water with lunch?", "«昼食に水はいかがですか»は日本語では自然ですが、英語ではこの位置で uncountable water with some が求められます。", "昼食に水はいかがですか → \"Would you like some waters with lunch?\""]
],
"would-like-a1": [
["I would like drink some water.", "I would like to drink some water.", "«水を飲みたいです»をそのまま移すとこの誤りになります。英語ではここで would like to + verb が必要です。", "水を飲みたいです → \"I would like drink some water.\""],
["I would like a apple, please.", "I would like an apple, please.", "日本語の«りんごをください»はそのまま置き換えられません。英語では an apple before a vowel sound と言います。", "りんごをください → \"I would like a apple, please.\""]
],
"inversion-range-c2": [
["Only then I understood the problem.", "Only then did I understand the problem.", "«そのとき初めて問題が分かった»の発想で直訳すると間違えます。英語では inversion after only then: did I の形を使います。", "そのとき初めて問題が分かった → \"Only then I understood the problem.\""]
],
"information-packaging-c2": [
["It was yesterday that I have met her.", "It was yesterday that I met her.", "«昨日彼女に会ったのだ»は日本語では自然ですが、英語ではこの位置で past simple met in a cleft sentence が求められます。", "昨日彼女に会ったのだ → \"It was yesterday that I have met her.\""]
],
"subjunctive-formal-c2": [
["Be it as it may, but we must decide.", "Be it as it may, we must decide.", "日本語の«いずれにせよ»はそのまま置き換えられません。英語では be it as it may without but と言います。", "いずれにせよ → \"Be it as it may, but we must decide.\""]
],
"conditionals-nuance-c2": [
["Were I know the answer, I would tell you.", "Were I to know the answer, I would tell you.", "«答えを知っていたら»をそのまま移すとこの誤りになります。英語ではここで were I to know in a formal condition が必要です。", "答えを知っていたら → \"Were I know the answer, I would tell you.\""]
],
"ellipsis-substitution-c2": [
["She can swim, and I can swim too also.", "She can swim, and I can too.", "«彼女も私も泳げる»の発想で直訳すると間違えます。英語では I can too, with the verb left out の形を使います。", "彼女も私も泳げる → \"She can swim, and I can swim too also.\""]
],
"hedging-distance-c2": [
["The author claims that the method surely works for everyone.", "The author suggests that the method may work for many people.", "«確実に効くと主張している»は日本語では自然ですが、英語ではこの位置で distanced reporting with suggests and may が求められます。", "確実に効くと主張している → \"The author claims that the method surely works for everyone.\""]
],
"stance-irony-c2": [
["That was a bit of a disaster, really terrible.", "That was rather a disaster.", "日本語の«かなりの災難だった»はそのまま置き換えられません。英語では understatement with rather a disaster と言います。", "かなりの災難だった → \"That was a bit of a disaster, really terrible.\""]
],
"nominal-style-c2": [
["The making of a decision was done by the team.", "The decision was made by the team.", "«チームの決定»をそのまま移すとこの誤りになります。英語ではここで the noun decision in a nominal style が必要です。", "チームの決定 → \"The making of a decision was done by the team.\""]
],
"discourse-register-c2": [
["So, the results show a clear trend overall.", "Overall, the results show a clear trend.", "«全体として結果は傾向を示す»の発想で直訳すると間違えます。英語では overall as a formal signpost の形を使います。", "全体として結果は傾向を示す → \"So, the results show a clear trend overall.\""]
],
"modal-aspect-c2": [
["He would to visit us every summer as a child.", "He would visit us every summer as a child.", "«子どものころ毎夏訪ねてきた»は日本語では自然ですが、英語ではこの位置で would + base verb for a past habit が求められます。", "子どものころ毎夏訪ねてきた → \"He would to visit us every summer as a child.\""]
],
"able-allowed-b1": [
["She was able to can finish the work.", "She was able to finish the work.", "日本語の«仕事を終えることができた»はそのまま置き換えられません。英語では was able to + base verb, without can と言います。", "仕事を終えることができた → \"She was able to can finish the work.\""]
],
"adjective-order-adverbs-b1": [
["She bought a red big bag yesterday.", "She bought a big red bag yesterday.", "«大きな赤いかばん»をそのまま移すとこの誤りになります。英語ではここで size before colour: a big red bag が必要です。", "大きな赤いかばん → \"She bought a red big bag yesterday.\""]
],
"adjectives-very-a1": [
["This is a car red and fast.", "This is a red, fast car.", "«赤くて速い車»の発想で直訳すると間違えます。英語では the adjective before the noun: a red car の形を使います。", "赤くて速い車 → \"This is a car red and fast.\""]
],
"comparing-a2": [
["This book is more better than that one.", "This book is better than that one.", "«あの本より良い»は日本語では自然ですが、英語ではこの位置で better without more が求められます。", "あの本より良い → \"This book is more better than that one.\""]
],
"compound-possessive-a2": [
["The door of the car is open.", "The car door is open.", "日本語の«車のドアが開いている»はそのまま置き換えられません。英語では a compound noun: the car door と言います。", "車のドアが開いている → \"The door of the car is open.\""]
],
"ing-ed-too-enough-a2": [
["The film was very bored for the children.", "The film was very boring for the children.", "«映画は退屈だった»をそのまま移すとこの誤りになります。英語ではここで boring for the film, bored for people が必要です。", "映画は退屈だった → \"The film was very bored for the children.\""]
],
"linking-events-a2": [
["First we ate, than we went home.", "First we ate, then we went home.", "«まず食べて、それから帰った»の発想で直訳すると間違えます。英語では then for sequence, than for comparison の形を使います。", "まず食べて、それから帰った → \"First we ate, than we went home.\""]
],
"must-have-to-should-a2": [
["You must to wear a uniform at school.", "You must wear a uniform at school.", "«学校では制服を着なければならない»は日本語では自然ですが、英語ではこの位置で must + base verb without to が求められます。", "学校では制服を着なければならない → \"You must to wear a uniform at school.\""]
],
"noun-phrases-articles-b2": [
["The education is important for every child.", "Education is important for every child.", "日本語の«教育は大切だ»はそのまま置き換えられません。英語では no article before education in general と言います。", "教育は大切だ → \"The education is important for every child.\""]
],
"numbers-dates-times-a1": [
["My birthday is in Monday this year.", "My birthday is on Monday this year.", "«月曜日に»をそのまま移すとこの誤りになります。英語ではここで on Monday for a day が必要です。", "月曜日に → \"My birthday is in Monday this year.\""]
],
"past-continuous-stative-a2": [
["I was knowing the answer at that moment.", "I knew the answer at that moment.", "«答えを知っていた»の発想で直訳すると間違えます。英語では knew, not was knowing, for a state の形を使います。", "答えを知っていた → \"I was knowing the answer at that moment.\""]
],
"prepositions-movement-time-a2": [
["She walked until the station quickly.", "She walked to the station quickly.", "«駅まで歩いた»は日本語では自然ですが、英語ではこの位置で to for movement towards a place が求められます。", "駅まで歩いた → \"She walked until the station quickly.\""]
],
"sentences-word-order-a1": [
["We enjoy very much this quiet park.", "We enjoy this quiet park very much.", "日本語の«この静かな公園がとても好きだ»はそのまま置き換えられません。英語では the object before very much と言います。", "この静かな公園がとても好きだ → \"We enjoy very much this quiet park.\""]
],
"unless-wish-b1": [
["Take an umbrella in case it will rain.", "Take an umbrella in case it rains.", "«雨が降るといけないので»をそのまま移すとこの誤りになります。英語ではここで the present simple after in case が必要です。", "雨が降るといけないので → \"Take an umbrella in case it will rain.\""]
],
"used-to-ever-a2": [
["Did you used to play football as a child?", "Did you use to play football as a child?", "«子どものころサッカーをしていましたか»の発想で直訳すると間違えます。英語では did you use to, with the base form の形を使います。", "子どものころサッカーをしていましたか → \"Did you used to play football as a child?\""]
],
"want-to-purpose-a2": [
["I want that you help me with this.", "I want you to help me with this.", "«手伝ってほしい»は日本語では自然ですが、英語ではこの位置で want somebody to + verb が求められます。", "手伝ってほしい → \"I want that you help me with this.\""]
],
"will-going-to-a2": [
["Look at those clouds; it will to rain soon.", "Look at those clouds; it is going to rain soon.", "日本語の«もうすぐ雨が降りそうだ»はそのまま置き換えられません。英語では is going to rain for a prediction from evidence と言います。", "もうすぐ雨が降りそうだ → \"Look at those clouds; it will to rain soon.\""]
],
"question-tags-a2": [
["She is your sister, isn't she is?", "She is your sister, isn't she?", "«彼女はあなたの姉ですよね»をそのまま移すとこの誤りになります。英語ではここで isn't she as a short tag が必要です。", "彼女はあなたの姉ですよね → \"She is your sister, isn't she is?\""]
],
"numbers-data-a2": [
["About a half of students passed the test.", "About half of the students passed the test.", "«生徒の約半分»の発想で直訳すると間違えます。英語では half of the students, without a の形を使います。", "生徒の約半分 → \"About a half of students passed the test.\""]
],
"past-perfect-continuous-b1": [
["She was tired because she had been work all day.", "She was tired because she had been working all day.", "«一日中働いていたので»は日本語では自然ですが、英語ではこの位置で had been working, with -ing が求められます。", "一日中働いていたので → \"She was tired because she had been work all day.\""]
],
"deduction-present-b1": [
["He can't to be at home; the lights are off.", "He can't be at home; the lights are off.", "日本語の«家にいるはずがない»はそのまま置き換えられません。英語では can't be for a present deduction と言います。", "家にいるはずがない → \"He can't to be at home; the lights are off.\""]
],
"the-places-reflexive-b1": [
["They looked at themselves in the mirror each other.", "They looked at each other in the mirror.", "«鏡でお互いを見た»をそのまま移すとこの誤りになります。英語ではここで each other for two people together が必要です。", "鏡でお互いを見た → \"They looked at themselves in the mirror each other.\""]
],
"indirect-questions-b1": [
["Can you tell me where is the station?", "Can you tell me where the station is?", "«駅はどこですか»の発想で直訳すると間違えます。英語では where the station is in an indirect question の形を使います。", "駅はどこですか → \"Can you tell me where is the station?\""]
],
"verb-ing-to-meaning-b2": [
["I stopped to smoke last year for my health.", "I stopped smoking last year for my health.", "«去年たばこをやめた»は日本語では自然ですが、英語ではこの位置で stop smoking for quitting a habit が求められます。", "去年たばこをやめた → \"I stopped to smoke last year for my health.\""]
],
"cleft-sentences-b2": [
["What I need it is some rest and quiet.", "What I need is some rest and quiet.", "日本語の«必要なのは休息だ»はそのまま置き換えられません。英語では a what-cleft with is と言います。", "必要なのは休息だ → \"What I need it is some rest and quiet.\""]
],
"tense-nuance-c1": [
["I was wondering if you can help me tomorrow.", "I was wondering if you could help me tomorrow.", "«手伝っていただけないかと思って»をそのまま移すとこの誤りになります。英語ではここで could for a polite request が必要です。", "手伝っていただけないかと思って → \"I was wondering if you can help me tomorrow.\""]
],
"register-phrasal-idiom-c1": [
["We need to put off the meeting until Friday.", "We need to postpone the meeting until Friday.", "«会議を延期する必要がある»の発想で直訳すると間違えます。英語では formal postpone in a formal text の形を使います。", "会議を延期する必要がある → \"We need to put off the meeting until Friday.\""]
],
"quantity-adjective-comparison-c1": [
["There is a great deal of people at the market.", "There are a great many people at the market.", "«市場にたくさんの人がいる»は日本語では自然ですが、英語ではこの位置で a great many with countable people が求められます。", "市場にたくさんの人がいる → \"There is a great deal of people at the market.\""]
],
"noun-clause-summary-c1": [
["What he said it surprised everyone in the room.", "What he said surprised everyone in the room.", "日本語の«彼の言葉はみんなを驚かせた»はそのまま置き換えられません。英語では a what-clause as subject without it と言います。", "彼の言葉はみんなを驚かせた → \"What he said it surprised everyone in the room.\""]
],
"ellipsis-punctuation-parallel-c1": [
["The course is useful, practical and it is cheap.", "The course is useful, practical and cheap.", "«役に立ち、実用的で安い»をそのまま移すとこの誤りになります。英語ではここで parallel adjectives without repeating it is が必要です。", "役に立ち、実用的で安い → \"The course is useful, practical and it is cheap.\""]
],
"narrative-voice-c2": [
["She opened the door and suddenly she is seeing a stranger.", "She opened the door and suddenly saw a stranger.", "«ドアを開けると見知らぬ人がいた»の発想で直訳すると間違えます。英語では past simple saw in a past narrative の形を使います。", "ドアを開けると見知らぬ人がいた → \"She opened the door and suddenly she is seeing a stranger.\""]
],
"articles-generic-names-c2": [
["He goes to the university every day as a student.", "He goes to university every day as a student.", "«学生として毎日大学へ行く»は日本語では自然ですが、英語ではこの位置で go to university for its main purpose, without the が求められます。", "学生として毎日大学へ行く → \"He goes to the university every day as a student.\""]
],
"literary-relative-comparison-c2": [
["She is as brave like a lion in danger.", "She is as brave as a lion in danger.", "日本語の«ライオンのように勇敢だ»はそのまま置き換えられません。英語では as brave as, not as brave like と言います。", "ライオンのように勇敢だ → \"She is as brave like a lion in danger.\""]
],
"rhetoric-style-ambiguity-c2": [
["The old men and women left the hall early.", "The old men and the women left the hall early.", "«年配の男性と女性»をそのまま移すとこの誤りになります。英語ではここで the women to avoid ambiguity が必要です。", "年配の男性と女性 → \"The old men and women left the hall early.\""]
],
"word-formation-creative-c2": [
["This is a very unpossible task for one person.", "This is a very impossible task for one person.", "«不可能な仕事»の発想で直訳すると間違えます。英語では impossible with im-, not un- の形を使います。", "不可能な仕事 → \"This is a very unpossible task for one person.\""]
],
"precision-genre-c2": [
["The results were quite extremely significant.", "The results were extremely significant.", "«非常に有意だった»は日本語では自然ですが、英語ではこの位置で extremely significant without quite が求められます。", "非常に有意だった → \"The results were quite extremely significant.\""]
],
"adjectives-adverbs": [
["He drives very careful on wet roads.", "He drives very carefully on wet roads.", "日本語の«慎重に運転する»はそのまま置き換えられません。英語では the adverb carefully after drives と言います。", "慎重に運転する → \"He drives very careful on wet roads.\""],
["The soup tastes deliciously tonight.", "The soup tastes delicious tonight.", "«今夜のスープは美味しい»は日本語では自然ですが、英語ではこの位置で delicious after tastes, a linking verb が求められます。", "今夜のスープは美味しい → \"The soup tastes deliciously tonight.\""]
],
"comparatives-superlatives": [
["This road is more narrow than that one.", "This road is narrower than that one.", "«あの道より狭い»をそのまま移すとこの誤りになります。英語ではここで narrower for a short adjective が必要です。", "あの道より狭い → \"This road is more narrow than that one.\""],
["He is the most tallest boy in class.", "He is the tallest boy in class.", "«クラスで一番背の高い男の子»をそのまま移すとこの誤りになります。英語ではここで the tallest without most が必要です。", "クラスで一番背の高い男の子 → \"He is the most tallest boy in class.\""]
],
"prepositions": [
["We arrived in the station very late.", "We arrived at the station very late.", "«駅に遅く着いた»の発想で直訳すると間違えます。英語では arrive at a station の形を使います。", "駅に遅く着いた → \"We arrived in the station very late.\""],
["She is interested on modern art and music.", "She is interested in modern art and music.", "«現代美術に興味がある»の発想で直訳すると間違えます。英語では interested in, not interested on の形を使います。", "現代美術に興味がある → \"She is interested on modern art and music.\""]
],
"relative-clauses": [
["The man which called me is my uncle.", "The man who called me is my uncle.", "«電話をくれた男性»は日本語では自然ですが、英語ではこの位置で who for a person in a relative clause が求められます。", "電話をくれた男性 → \"The man which called me is my uncle.\""],
["The book who I bought is very interesting.", "The book that I bought is very interesting.", "日本語の«私が買った本»はそのまま置き換えられません。英語では that or which for a thing と言います。", "私が買った本 → \"The book who I bought is very interesting.\""]
],
"noun-clauses": [
["I do not know what does he want.", "I do not know what he wants.", "日本語の«彼が何を欲しがっているか分からない»はそのまま置き換えられません。英語では what he wants in a noun clause と言います。", "彼が何を欲しがっているか分からない → \"I do not know what does he want.\""]
],
"adverbial-clauses": [
["When she will arrive, we will start dinner.", "When she arrives, we will start dinner.", "«彼女が着いたら夕食を始める»をそのまま移すとこの誤りになります。英語ではここで the present simple after when for the future が必要です。", "彼女が着いたら夕食を始める → \"When she will arrive, we will start dinner.\""]
],
"complex-sentences": [
["Although the room was small, but it was bright.", "Although the room was small, it was bright.", "«部屋は小さかったけれど»の発想で直訳すると間違えます。英語では although without but の形を使います。", "部屋は小さかったけれど → \"Although the room was small, but it was bright.\""]
],
"inversion-cleft": [
["Rarely she visits her family in the village.", "Rarely does she visit her family in the village.", "«めったに家族を訪ねない»は日本語では自然ですが、英語ではこの位置で inversion after rarely: does she visit が求められます。", "めったに家族を訪ねない → \"Rarely she visits her family in the village.\""]
],
"be-am-is-are": [
["She a kind teacher at our school.", "She is a kind teacher at our school.", "日本語の«彼女は優しい先生だ»はそのまま置き換えられません。英語では is before a noun phrase と言います。", "彼女は優しい先生だ → \"She a kind teacher at our school.\""]
],
"a-an-plurals": [
["I ate an banana for breakfast today.", "I ate a banana for breakfast today.", "«朝食にバナナを食べた»をそのまま移すとこの誤りになります。英語ではここで a banana, an before a vowel sound が必要です。", "朝食にバナナを食べた → \"I ate an banana for breakfast today.\""]
],
"prepositions-time-place-basic": [
["The cat is in the table near the window.", "The cat is on the table near the window.", "«猫は机の上にいる»の発想で直訳すると間違えます。英語では on the table for a surface の形を使います。", "猫は机の上にいる → \"The cat is in the table near the window.\""]
],
"present-continuous": [
["She are cooking dinner in the kitchen now.", "She is cooking dinner in the kitchen now.", "«彼女は今台所で料理している»は日本語では自然ですが、英語ではこの位置で is cooking with she が求められます。", "彼女は今台所で料理している → \"She are cooking dinner in the kitchen now.\""],
["Look, the baby is sleep now.", "Look, the baby is sleeping now.", "«赤ちゃんは今寝ている»は日本語では自然ですが、英語ではこの位置で is sleeping for an action now が求められます。", "赤ちゃんは今寝ている → \"Look, the baby is sleep now.\""]
],
"present-perfect": [
["I have just finished my homework yesterday.", "I finished my homework yesterday.", "日本語の«昨日宿題を終えた»はそのまま置き換えられません。英語では past simple finished with yesterday と言います。", "昨日宿題を終えた → \"I have just finished my homework yesterday.\""],
["She has went home already this evening.", "She has gone home already this evening.", "«彼女はもう家に帰った»をそのまま移すとこの誤りになります。英語ではここで has gone, with the past participle が必要です。", "彼女はもう家に帰った → \"She has went home already this evening.\""]
],
"present-perfect-continuous": [
["It has been rain since this morning.", "It has been raining since this morning.", "«今朝から雨が降っている»をそのまま移すとこの誤りになります。英語ではここで has been raining, with -ing が必要です。", "今朝から雨が降っている → \"It has been rain since this morning.\""]
],
"past-simple": [
["Did you went to school yesterday?", "Did you go to school yesterday?", "«昨日学校へ行きましたか»の発想で直訳すると間違えます。英語では did you go, with the base verb の形を使います。", "昨日学校へ行きましたか → \"Did you went to school yesterday?\""],
["We goed to the park last Sunday.", "We went to the park last Sunday.", "日本語の«先週の日曜日に公園へ行った»はそのまま置き換えられません。英語では the irregular past went と言います。", "先週の日曜日に公園へ行った → \"We goed to the park last Sunday.\""]
],
"past-continuous": [
["While I cooked, the phone rang loudly.", "While I was cooking, the phone rang loudly.", "«料理をしている間に電話が鳴った»は日本語では自然ですが、英語ではこの位置で was cooking for a background action が求められます。", "料理をしている間に電話が鳴った → \"While I cooked, the phone rang loudly.\""]
],
"past-perfect": [
["When we arrived, the film already started.", "When we arrived, the film had already started.", "日本語の«映画はすでに始まっていた»はそのまま置き換えられません。英語では had already started for the earlier action と言います。", "映画はすでに始まっていた → \"When we arrived, the film already started.\""]
],
"past-perfect-continuous": [
["His eyes were red because he had been cry.", "His eyes were red because he had been crying.", "«泣いていたので目が赤かった»をそのまま移すとこの誤りになります。英語ではここで had been crying, with -ing が必要です。", "泣いていたので目が赤かった → \"His eyes were red because he had been cry.\""]
],
"future-forms": [
["I am going visit my aunt tomorrow.", "I am going to visit my aunt tomorrow.", "«明日おばを訪ねるつもりだ»の発想で直訳すると間違えます。英語では going to visit for a plan の形を使います。", "明日おばを訪ねるつもりだ → \"I am going visit my aunt tomorrow.\""],
["They will to come tomorrow morning early.", "They will come tomorrow morning early.", "«明日の朝早く来るだろう»の発想で直訳すると間違えます。英語では will come without to の形を使います。", "明日の朝早く来るだろう → \"They will to come tomorrow morning early.\""]
],
"future-continuous-perfect": [
["By this time tomorrow, we will finish the test.", "By this time tomorrow, we will have finished the test.", "«明日の今ごろには終わっているだろう»は日本語では自然ですが、英語ではこの位置で will have finished by a future time が求められます。", "明日の今ごろには終わっているだろう → \"By this time tomorrow, we will finish the test.\""]
],
"used-to-would": [
["I am used to wake up early every day.", "I am used to waking up early every day.", "日本語の«早起きに慣れている»はそのまま置き換えられません。英語では be used to + -ing と言います。", "早起きに慣れている → \"I am used to wake up early every day.\""]
],
"stative-dynamic": [
["I am needing a new notebook for class.", "I need a new notebook for class.", "«新しいノートが必要だ»をそのまま移すとこの誤りになります。英語ではここで need in the simple form for a state が必要です。", "新しいノートが必要だ → \"I am needing a new notebook for class.\""]
],
"tenses-ielts": [
["In the past, people have travelled by horse.", "In the past, people travelled by horse.", "«昔、人々は馬で旅行した»の発想で直訳すると間違えます。英語では past simple travelled for a finished past の形を使います。", "昔、人々は馬で旅行した → \"In the past, people have travelled by horse.\""]
],
"modals-ability-permission": [
["Can I to open the window, please?", "Can I open the window, please?", "«窓を開けてもいいですか»は日本語では自然ですが、英語ではこの位置で can I open, without to が求められます。", "窓を開けてもいいですか → \"Can I to open the window, please?\""],
["He could to speak three languages fluently.", "He could speak three languages fluently.", "«三つの言語を話せた»は日本語では自然ですが、英語ではこの位置で could speak without to が求められます。", "三つの言語を話せた → \"He could to speak three languages fluently.\""]
],
"modals-obligation-advice": [
["You should to see a doctor soon.", "You should see a doctor soon.", "日本語の«早めに医者に行ったほうがいい»はそのまま置き換えられません。英語では should + base verb without to と言います。", "早めに医者に行ったほうがいい → \"You should to see a doctor soon.\""]
],
"modals-deduction": [
["She must to be at home; her car is here.", "She must be at home; her car is here.", "«家にいるはずだ»をそのまま移すとこの誤りになります。英語ではここで must be for a deduction が必要です。", "家にいるはずだ → \"She must to be at home; her car is here.\""]
],
"passive-voice": [
["The bridge built two years ago near the town.", "The bridge was built two years ago near the town.", "«橋は二年前に建てられた»の発想で直訳すると間違えます。英語では was built in the passive の形を使います。", "橋は二年前に建てられた → \"The bridge built two years ago near the town.\""],
["English is speak in many countries today.", "English is spoken in many countries today.", "日本語の«英語は多くの国で話されている»はそのまま置き換えられません。英語では is spoken in the passive と言います。", "英語は多くの国で話されている → \"English is speak in many countries today.\""]
],
"passive-reporting-causative": [
["I had my hair to cut yesterday.", "I had my hair cut yesterday.", "«昨日髪を切ってもらった»は日本語では自然ですが、英語ではこの位置で have something done: had my hair cut が求められます。", "昨日髪を切ってもらった → \"I had my hair to cut yesterday.\""]
],
"conditionals-0-1": [
["If it rains tomorrow, we stay at home.", "If it rains tomorrow, we will stay at home.", "日本語の«明日雨が降ったら家にいる»はそのまま置き換えられません。英語では will stay in a first conditional と言います。", "明日雨が降ったら家にいる → \"If it rains tomorrow, we stay at home.\""],
["If you heat ice, it will melts quickly.", "If you heat ice, it melts quickly.", "«氷を温めると溶ける»をそのまま移すとこの誤りになります。英語ではここで it melts in a zero conditional が必要です。", "氷を温めると溶ける → \"If you heat ice, it will melts quickly.\""]
],
"conditionals-2-3": [
["If I was rich, I would travel the world.", "If I were rich, I would travel the world.", "«お金持ちだったら»をそのまま移すとこの誤りになります。英語ではここで were in a second conditional が必要です。", "お金持ちだったら → \"If I was rich, I would travel the world.\""]
],
"mixed-conditionals-wish": [
["I wish I did not ate so much last night.", "I wish I had not eaten so much last night.", "«あんなに食べなければよかった»の発想で直訳すると間違えます。英語では had not eaten for a past regret の形を使います。", "あんなに食べなければよかった → \"I wish I did not ate so much last night.\""]
],
"reported-speech": [
["He told that he was tired.", "He said that he was tired.", "«疲れていると言った»は日本語では自然ですが、英語ではこの位置で said that, told somebody that が求められます。", "疲れていると言った → \"He told that he was tired.\""],
["She asked me where was I going then.", "She asked me where I was going then.", "«どこへ行くのか聞かれた»の発想で直訳すると間違えます。英語では where I was going in reported speech の形を使います。", "どこへ行くのか聞かれた → \"She asked me where was I going then.\""]
],
"gerund-infinitive": [
["I enjoy to read stories before bed.", "I enjoy reading stories before bed.", "日本語の«寝る前に物語を読むのが好きだ»はそのまま置き換えられません。英語では enjoy + -ing と言います。", "寝る前に物語を読むのが好きだ → \"I enjoy to read stories before bed.\""],
["Thank you for to help me today.", "Thank you for helping me today.", "«今日手伝ってくれてありがとう»は日本語では自然ですが、英語ではこの位置で thank you for + -ing が求められます。", "今日手伝ってくれてありがとう → \"Thank you for to help me today.\""]
]
} };
