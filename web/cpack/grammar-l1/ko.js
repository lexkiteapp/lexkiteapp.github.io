/* 🌐 Lỗi hay gặp do ảnh hưởng tiếng mẹ đẻ – người nói tiếng Hàn (giao diện ko). Giải thích viết tay bằng tiếng Hàn.
* notes[id bài] = [[câu sai, câu đúng, giải thích]] */
window.GRAMMAR_L1 = { lang: "ko", title: "한국어 화자가 자주 하는 실수", because: "한국어로 생각하기 때문입니다:", notes: {
"articles": [
["My father is engineer.", "My father is an engineer.", "“우리 아버지는 엔지니어입니다”처럼 말하기 쉽지만, 한국어에는 관사가 없습니다. 셀 수 있는 단수 명사 앞에는 a/an/the(또는 my, this 등)가 필요합니다.", "우리 아버지는 엔지니어입니다 → \"My father is engineer\""],
["She is best student in our class.", "She is the best student in our class.", "«우리 반에서 가장 뛰어난 학생이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the before a superlative 형태를 씁니다.", "우리 반에서 가장 뛰어난 학생이다 → \"She is best student in our class.\""],
["I saw a elephant at the zoo yesterday.", "I saw an elephant at the zoo yesterday.", "«동물원에서 코끼리를 보았다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 an elephant before a vowel sound 형태가 필요합니다.", "동물원에서 코끼리를 보았다 → \"I saw a elephant at the zoo yesterday.\""]
],
"noun-plurals": [
["Many student came to the lecture.", "Many students came to the lecture.", "“많은 학생이 강의에 왔어요”처럼 말하기 쉽지만, 한국어는 '들'을 자주 생략하지만, 영어는 복수일 때 명사에 반드시 -s를 붙입니다.", "많은 학생이 강의에 왔어요 → \"Many student came to the lecture\""],
["The childs are playing in the garden.", "The children are playing in the garden.", "«정원에서 노는 아이들»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the irregular plural children 형태를 씁니다.", "정원에서 노는 아이들 → \"The childs are playing in the garden.\""],
["Two mans are waiting at the gate.", "Two men are waiting at the gate.", "«두 남자가 문에서 기다리고 있다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the irregular plural men 형태가 필요합니다.", "두 남자가 문에서 기다리고 있다 → \"Two mans are waiting at the gate.\""]
],
"present-simple": [
["He have a car.", "He has a car.", "“그는 차가 있어요”처럼 말하기 쉽지만, 주어가 3인칭 단수(he, she, it)인 현재 시제에서는 동사 형태가 바뀝니다: has, goes, works.", "그는 차가 있어요 → \"He have a car\""],
["She does not likes spicy food.", "She does not like spicy food.", "한국어의 «매운 음식을 좋아하지 않는다» 구조는 그대로 옮길 수 없습니다. 영어에서는 does not like, with the base verb 형태를 사용합니다.", "매운 음식을 좋아하지 않는다 → \"She does not likes spicy food.\""],
["The shop open at nine every day.", "The shop opens at nine every day.", "«가게는 아홉 시에 연다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 opens with -s after the shop 형태를 씁니다.", "가게는 아홉 시에 연다 → \"The shop open at nine every day.\""]
],
"verb-types": [
["I coffee drink every morning.", "I drink coffee every morning.", "“나는 매일 아침 커피를 마셔요”처럼 말하기 쉽지만, 영어 어순은 '주어+동사+목적어'입니다. 한국어처럼 동사를 문장 끝에 두지 않습니다.", "나는 매일 아침 커피를 마셔요 → \"I coffee drink every morning\""],
["She gave to me a book yesterday.", "She gave me a book yesterday.", "«그녀는 나에게 책을 주었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 give somebody something, without to 형태가 필요합니다.", "그녀는 나에게 책을 주었다 → \"She gave to me a book yesterday.\""],
["He suggested me a good book to read.", "He suggested a good book to me.", "«좋은 책을 추천해 주었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 suggest something to somebody 형태를 씁니다.", "좋은 책을 추천해 주었다 → \"He suggested me a good book to read.\""]
],
"there-is-empty-it": [
["Is cold today.", "It is cold today.", "“오늘 추워요”처럼 말하기 쉽지만, 한국어는 주어를 생략할 수 있지만, 영어는 날씨·시간·거리를 말할 때도 주어 it이 필요합니다.", "오늘 추워요 → \"Is cold today\""],
["Is a park near my house.", "There is a park near my house.", "한국어의 «집 근처에 공원이 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 there is for existence 형태를 사용합니다.", "집 근처에 공원이 있다 → \"Is a park near my house.\""],
["There are a cat under the chair.", "There is a cat under the chair.", "한국어의 «의자 아래에 고양이가 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 there is with a singular cat 형태를 사용합니다.", "의자 아래에 고양이가 있다 → \"There are a cat under the chair.\""]
],
"ing-ed-adjectives-prepositions": [
["I am so boring in this class.", "I am so bored in this class.", "“이 수업에서 너무 지루해요”처럼 말하기 쉽지만, 사람의 감정은 -ed(bored, excited), 감정을 일으키는 대상은 -ing(boring, exciting)로 씁니다.", "이 수업에서 너무 지루해요 → \"I am so boring in this class\""],
["I am tired from waiting for the bus.", "I am tired of waiting for the bus.", "«버스를 기다리느라 지쳤다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 tired of + -ing 형태가 필요합니다.", "버스를 기다리느라 지쳤다 → \"I am tired from waiting for the bus.\""],
["The lesson was very bored today.", "The lesson was very boring today.", "«오늘 수업은 매우 지루했다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 boring for the lesson, bored for people 형태를 씁니다.", "오늘 수업은 매우 지루했다 → \"The lesson was very bored today.\""]
],
"subject-verb-agreement": [
["Everyone have their own opinion.", "Everyone has their own opinion.", "“모두가 자기 의견이 있어요”처럼 말하기 쉽지만, everyone은 뜻은 '모든 사람'이지만 문법상 단수이므로 동사는 has입니다.", "모두가 자기 의견이 있어요 → \"Everyone have their own opinion\""],
["The list of names are on the desk.", "The list of names is on the desk.", "«이름 목록이 책상 위에 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 is agreeing with the list 형태가 필요합니다.", "이름 목록이 책상 위에 있다 → \"The list of names are on the desk.\""],
["Nobody know the answer to this question.", "Nobody knows the answer to this question.", "한국어의 «아무도 답을 모른다» 구조는 그대로 옮길 수 없습니다. 영어에서는 knows with nobody 형태를 사용합니다.", "아무도 답을 모른다 → \"Nobody know the answer to this question.\""]
],
"participle-clauses": [
["Walking to school, the rain started suddenly.", "As I was walking to school, the rain started suddenly.", "«학교에 걸어갈 때»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 a participle clause with the same subject as the main clause 형태가 필요합니다.", "학교에 걸어갈 때 → \"Walking to school, the rain started suddenly.\""]
],
"subjunctive": [
["It is important that she is on time.", "It is important that she be on time.", "«그녀가 제시간에 오는 것»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the base form be after it is important that 형태를 씁니다.", "그녀가 제시간에 오는 것 → \"It is important that she is on time.\""]
],
"preference-advice": [
["You had better to rest today.", "You had better rest today.", "«오늘 쉬는 게 좋겠다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 had better + base verb without to 형태가 필요합니다.", "오늘 쉬는 게 좋겠다 → \"You had better to rest today.\""]
],
"phrasal-verbs-grammar": [
["Please turn off it before leaving.", "Please turn it off before leaving.", "한국어의 «나가기 전에 그것을 꺼 주세요» 구조는 그대로 옮길 수 없습니다. 영어에서는 turn it off, with the pronoun before off 형태를 사용합니다.", "나가기 전에 그것을 꺼 주세요 → \"Please turn off it before leaving.\""],
["Please write down it in your notebook.", "Please write it down in your notebook.", "«공책에 적어 두세요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 write it down, with the pronoun in the middle 형태를 씁니다.", "공책에 적어 두세요 → \"Please write down it in your notebook.\""]
],
"dependent-prepositions": [
["She is good in mathematics.", "She is good at mathematics.", "«수학을 잘한다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 good at, not good in 형태가 필요합니다.", "수학을 잘한다 → \"She is good in mathematics.\""],
["I am proud from my son and his work.", "I am proud of my son and his work.", "«아들이 자랑스럽다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 proud of, not proud from 형태가 필요합니다.", "아들이 자랑스럽다 → \"I am proud from my son and his work.\""]
],
"reference-substitution": [
["This bag is old, so I need a new.", "This bag is old, so I need a new one.", "«새것이 필요해요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 a new one, with one replacing the noun 형태를 씁니다.", "새것이 필요해요 → \"This bag is old, so I need a new.\""]
],
"hedging": [
["The data proves that exercise prevents every illness.", "The data suggests that exercise may help prevent some illnesses.", "«분명히 증명한다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 cautious hedging such as suggests and may 형태가 필요합니다.", "분명히 증명한다 → \"The data proves that exercise prevents every illness.\""]
],
"nominalisation": [
["The develop of the city was very fast.", "The development of the city was very fast.", "한국어의 «도시의 발전» 구조는 그대로 옮길 수 없습니다. 영어에서는 the noun development, not the verb develop 형태를 사용합니다.", "도시의 발전 → \"The develop of the city was very fast.\""]
],
"parallel-structure": [
["She likes reading, swimming and to run.", "She likes reading, swimming and running.", "«읽기와 수영과 달리기»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 parallel -ing forms after likes 형태가 필요합니다.", "읽기와 수영과 달리기 → \"She likes reading, swimming and to run.\""]
],
"punctuation": [
["Its a sunny day for a picnic.", "It's a sunny day for a picnic.", "«맑은 날이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 it's with an apostrophe for it is 형태를 씁니다.", "맑은 날이다 → \"Its a sunny day for a picnic.\""]
],
"future-in-past": [
["She said she will call me later that day.", "She said she would call me later that day.", "«나중에 전화하겠다고 했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 would for future in the past after said 형태가 필요합니다.", "나중에 전화하겠다고 했다 → \"She said she will call me later that day.\""]
],
"alternatives-to-if": [
["Unless you will study, you may fail.", "Unless you study, you may fail.", "한국어의 «공부하지 않으면» 구조는 그대로 옮길 수 없습니다. 영어에서는 the present simple after unless 형태를 사용합니다.", "공부하지 않으면 → \"Unless you will study, you may fail.\""]
],
"emphasis-variety": [
["Never I have seen such a tall building.", "Never have I seen such a tall building.", "«그렇게 높은 건물은 본 적이 없다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 inversion after never: never have I 형태가 필요합니다.", "그렇게 높은 건물은 본 적이 없다 → \"Never I have seen such a tall building.\""]
],
"possessive-case": [
["My sisters bag is on the chair.", "My sister's bag is on the chair.", "«언니의 가방»를 직역하면 이 실수를 하게 됩니다. 영어에서는 sister's with an apostrophe for possession 형태를 씁니다.", "언니의 가방 → \"My sisters bag is on the chair.\""],
["That is my brother car over there.", "That is my brother's car over there.", "«저것은 형의 차다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 brother's with an apostrophe 형태를 씁니다.", "저것은 형의 차다 → \"That is my brother car over there.\""]
],
"adjectives-special": [
["The alive fish swims very quickly.", "The living fish swims very quickly.", "«살아 있는 물고기»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 living before a noun, alive after be 형태가 필요합니다.", "살아 있는 물고기 → \"The alive fish swims very quickly.\""]
],
"comparison-special": [
["She is getting more and more taller.", "She is getting taller and taller.", "한국어의 «점점 더 키가 커진다» 구조는 그대로 옮길 수 없습니다. 영어에서는 taller and taller for a growing change 형태를 사용합니다.", "점점 더 키가 커진다 → \"She is getting more and more taller.\""]
],
"ed-s-endings": [
["She stoped the car near the gate.", "She stopped the car near the gate.", "«문 근처에 차를 세웠다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 stopped with a double p 형태가 필요합니다.", "문 근처에 차를 세웠다 → \"She stoped the car near the gate.\""]
],
"purpose-result": [
["He studies hard for to pass the exam.", "He studies hard to pass the exam.", "«시험에 합격하기 위해»를 직역하면 이 실수를 하게 됩니다. 영어에서는 to + verb for purpose, without for 형태를 씁니다.", "시험에 합격하기 위해 → \"He studies hard for to pass the exam.\""],
["She left early for catch the morning bus.", "She left early to catch the morning bus.", "«아침 버스를 타기 위해 일찍 떠났다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 to catch for purpose 형태가 필요합니다.", "아침 버스를 타기 위해 일찍 떠났다 → \"She left early for catch the morning bus.\""]
],
"reason-contrast": [
["Because of he was tired, he went home.", "Because he was tired, he went home.", "«피곤했기 때문에»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 because + clause, because of + noun 형태가 필요합니다.", "피곤했기 때문에 → \"Because of he was tired, he went home.\""],
["In spite the rain, we went for a walk.", "In spite of the rain, we went for a walk.", "한국어의 «비에도 불구하고» 구조는 그대로 옮길 수 없습니다. 영어에서는 in spite of + noun 형태를 사용합니다.", "비에도 불구하고 → \"In spite the rain, we went for a walk.\""]
],
"as-if-unreal-past": [
["I wish I am taller than my brother.", "I wish I were taller than my brother.", "한국어의 «키가 더 컸으면 좋겠다» 구조는 그대로 옮길 수 없습니다. 영어에서는 were for an unreal wish 형태를 사용합니다.", "키가 더 컸으면 좋겠다 → \"I wish I am taller than my brother.\""]
],
"idioms-style": [
["Dear Sir, I wanna ask about the course.", "Dear Sir, I would like to ask about the course.", "«여쭤보고 싶습니다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 formal would like to, not wanna 형태가 필요합니다.", "여쭤보고 싶습니다 → \"Dear Sir, I wanna ask about the course.\""]
],
"passive-advanced-c1": [
["He is believed that he left early.", "He is believed to have left early.", "«그는 일찍 떠났다고 여겨진다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 is believed to have + past participle 형태를 씁니다.", "그는 일찍 떠났다고 여겨진다 → \"He is believed that he left early.\""]
],
"reporting-stance-c1": [
["She admitted to steal the money.", "She admitted stealing the money.", "«돈을 훔쳤다고 인정했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 admit + -ing, not admit to + verb 형태가 필요합니다.", "돈을 훔쳤다고 인정했다 → \"She admitted to steal the money.\""]
],
"relative-quantifiers-c1": [
["I have three brothers, all of who live nearby.", "I have three brothers, all of whom live nearby.", "한국어의 «형제가 세 명 있는데 모두 근처에 산다» 구조는 그대로 옮길 수 없습니다. 영어에서는 all of whom after a preposition 형태를 사용합니다.", "형제가 세 명 있는데 모두 근처에 산다 → \"I have three brothers, all of who live nearby.\""]
],
"concessive-advanced-c1": [
["Much as I like him, but I cannot agree.", "Much as I like him, I cannot agree.", "«그를 좋아하지만»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 much as without but in the main clause 형태가 필요합니다.", "그를 좋아하지만 → \"Much as I like him, but I cannot agree.\""]
],
"modal-nuance-c1": [
["You mustn't be tired after such a long trip.", "You must be tired after such a long trip.", "«피곤할 거예요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 must be for a confident deduction 형태를 씁니다.", "피곤할 거예요 → \"You mustn't be tired after such a long trip.\""]
],
"abstract-articles-c1": [
["The honesty is the best policy in life.", "Honesty is the best policy in life.", "«정직이 가장 중요하다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 no article before honesty in general 형태가 필요합니다.", "정직이 가장 중요하다 → \"The honesty is the best policy in life.\""]
],
"verb-complementation-c1": [
["She avoided to answer the difficult question.", "She avoided answering the difficult question.", "한국어의 «어려운 질문에 대답하기를 피했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 avoid + -ing 형태를 사용합니다.", "어려운 질문에 대답하기를 피했다 → \"She avoided to answer the difficult question.\""]
],
"participle-absolute-c1": [
["Having finish the report, she left the office.", "Having finished the report, she left the office.", "«보고서를 마친 뒤»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 having finished, with the past participle 형태가 필요합니다.", "보고서를 마친 뒤 → \"Having finish the report, she left the office.\""]
],
"formal-linkers-c1": [
["In addition of the price, the quality is good.", "In addition to the price, the quality is good.", "«가격에 더해»를 직역하면 이 실수를 하게 됩니다. 영어에서는 in addition to, not in addition of 형태를 씁니다.", "가격에 더해 → \"In addition of the price, the quality is good.\""]
],
"may-might-possibility": [
["It may to rain later this evening.", "It may rain later this evening.", "«나중에 비가 올지도 모른다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 may + base verb without to 형태가 필요합니다.", "나중에 비가 올지도 모른다 → \"It may to rain later this evening.\""]
],
"sequence-of-tenses": [
["She said that she is busy the next day.", "She said that she would be busy the next day.", "한국어의 «다음 날 바쁘다고 했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 would be after said for the next day 형태를 사용합니다.", "다음 날 바쁘다고 했다 → \"She said that she is busy the next day.\""]
],
"quantity-advanced": [
["There are less students in class today.", "There are fewer students in class today.", "«오늘은 학생이 더 적다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 fewer with countable students 형태가 필요합니다.", "오늘은 학생이 더 적다 → \"There are less students in class today.\""],
["I have much friends in this city.", "I have many friends in this city.", "한국어의 «이 도시에 친구가 많다» 구조는 그대로 옮길 수 없습니다. 영어에서는 many with countable friends 형태를 사용합니다.", "이 도시에 친구가 많다 → \"I have much friends in this city.\""]
],
"paraphrase-structures": [
["Despite he was tired, he finished the work.", "Despite being tired, he finished the work.", "«피곤했음에도 불구하고»를 직역하면 이 실수를 하게 됩니다. 영어에서는 despite + -ing, although + clause 형태를 씁니다.", "피곤했음에도 불구하고 → \"Despite he was tired, he finished the work.\""]
],
"paraphrase-ielts": [
["The chart shows a big increase of prices.", "The chart shows a big increase in prices.", "«가격의 큰 상승»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 an increase in prices 형태가 필요합니다.", "가격의 큰 상승 → \"The chart shows a big increase of prices.\""]
],
"nouns": [
["These informations are useful for students.", "This information is useful for students.", "한국어의 «이 정보들은 유용하다» 구조는 그대로 옮길 수 없습니다. 영어에서는 uncountable information with is 형태를 사용합니다.", "이 정보들은 유용하다 → \"These informations are useful for students.\""]
],
"conjunctions": [
["Both the teacher and the students was happy.", "Both the teacher and the students were happy.", "«선생님과 학생들 모두»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 both ... and with a plural verb were 형태가 필요합니다.", "선생님과 학생들 모두 → \"Both the teacher and the students was happy.\""]
],
"reported-advanced": [
["She warned me not touch the hot pan.", "She warned me not to touch the hot pan.", "«뜨거운 팬을 만지지 말라고 경고했다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 warn somebody not to + verb 형태를 씁니다.", "뜨거운 팬을 만지지 말라고 경고했다 → \"She warned me not touch the hot pan.\""]
],
"sentence-types": [
["Because she was ill. She stayed at home.", "Because she was ill, she stayed at home.", "«아팠기 때문에»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 a because clause joined to a main clause 형태가 필요합니다.", "아팠기 때문에 → \"Because she was ill. She stayed at home.\""]
],
"parts-of-speech-patterns": [
["She sings beautiful in the school choir.", "She sings beautifully in the school choir.", "한국어의 «합창단에서 아름답게 노래한다» 구조는 그대로 옮길 수 없습니다. 영어에서는 the adverb beautifully after sings 형태를 사용합니다.", "합창단에서 아름답게 노래한다 → \"She sings beautiful in the school choir.\""]
],
"word-formation": [
["This is an usefull tool for gardeners.", "This is a useful tool for gardeners.", "«유용한 도구»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 useful with one l at the end 형태가 필요합니다.", "유용한 도구 → \"This is an usefull tool for gardeners.\""],
["Her happy is clear to everyone here.", "Her happiness is clear to everyone here.", "«그녀의 행복은 모두에게 분명하다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the noun happiness 형태가 필요합니다.", "그녀의 행복은 모두에게 분명하다 → \"Her happy is clear to everyone here.\""]
],
"pronouns": [
["Me and my friend went to the market.", "My friend and I went to the market.", "«나와 친구는 시장에 갔다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 I as a subject, not me 형태를 씁니다.", "나와 친구는 시장에 갔다 → \"Me and my friend went to the market.\""],
["Him is my best friend at school.", "He is my best friend at school.", "«그는 학교에서 가장 친한 친구다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 he as a subject pronoun 형태가 필요합니다.", "그는 학교에서 가장 친한 친구다 → \"Him is my best friend at school.\""]
],
"determiners": [
["I have a few money in my pocket.", "I have a little money in my pocket.", "«주머니에 돈이 조금 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 a little with uncountable money 형태가 필요합니다.", "주머니에 돈이 조금 있다 → \"I have a few money in my pocket.\""],
["Each students must bring a pen to class.", "Each student must bring a pen to class.", "한국어의 «학생마다 펜을 가져와야 한다» 구조는 그대로 옮길 수 없습니다. 영어에서는 each + singular student 형태를 사용합니다.", "학생마다 펜을 가져와야 한다 → \"Each students must bring a pen to class.\""]
],
"questions": [
["Where you went last weekend?", "Where did you go last weekend?", "한국어의 «지난 주말에 어디 갔어요» 구조는 그대로 옮길 수 없습니다. 영어에서는 did you go in a past question 형태를 사용합니다.", "지난 주말에 어디 갔어요 → \"Where you went last weekend?\""],
["Why you are late for class today?", "Why are you late for class today?", "«왜 오늘 수업에 늦었어요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 why are you, with inversion 형태를 씁니다.", "왜 오늘 수업에 늦었어요 → \"Why you are late for class today?\""]
],
"question-tags-short-answers": [
["You like tea, isn't it?", "You like tea, don't you?", "«차를 좋아하죠»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 don't you as the tag for you like 형태가 필요합니다.", "차를 좋아하죠 → \"You like tea, isn't it?\""],
["They are ready for the trip, isn't they?", "They are ready for the trip, aren't they?", "«여행 준비가 됐죠»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 aren't they as the tag 형태가 필요합니다.", "여행 준비가 됐죠 → \"They are ready for the trip, isn't they?\""]
],
"imperatives-suggestions": [
["Let's to go home now.", "Let's go home now.", "«이제 집에 가자»를 직역하면 이 실수를 하게 됩니다. 영어에서는 let's + base verb without to 형태를 씁니다.", "이제 집에 가자 → \"Let's to go home now.\""],
["Do not to touch the wet paint please.", "Do not touch the wet paint, please.", "«젖은 페인트를 만지지 마세요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 do not touch without to 형태가 필요합니다.", "젖은 페인트를 만지지 마세요 → \"Do not to touch the wet paint please.\""]
],
"numbers-data-language": [
["The price increased with ten percent.", "The price increased by ten percent.", "«가격이 십 퍼센트 올랐다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 increased by for the amount of change 형태가 필요합니다.", "가격이 십 퍼센트 올랐다 → \"The price increased with ten percent.\""]
],
"so-such-too-enough": [
["It was so a hot day that we stayed inside.", "It was such a hot day that we stayed inside.", "한국어의 «너무 더운 날이었다» 구조는 그대로 옮길 수 없습니다. 영어에서는 such a hot day, so hot 형태를 사용합니다.", "너무 더운 날이었다 → \"It was so a hot day that we stayed inside.\""],
["The box is too heavy for lift alone.", "The box is too heavy to lift alone.", "«혼자 들기에는 너무 무겁다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 too heavy to lift 형태가 필요합니다.", "혼자 들기에는 너무 무겁다 → \"The box is too heavy for lift alone.\""]
],
"adverbs-position": [
["She always is late for class.", "She is always late for class.", "«그녀는 항상 늦는다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 always after be: she is always 형태가 필요합니다.", "그녀는 항상 늦는다 → \"She always is late for class.\""],
["He often is busy on Monday mornings.", "He is often busy on Monday mornings.", "«월요일 아침에는 자주 바쁘다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 often after be: he is often 형태가 필요합니다.", "월요일 아침에는 자주 바쁘다 → \"He often is busy on Monday mornings.\""]
],
"present-simple-a1": [
["He watch television every evening.", "He watches television every evening.", "«그는 매일 저녁 텔레비전을 본다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 watches with -es after he 형태를 씁니다.", "그는 매일 저녁 텔레비전을 본다 → \"He watch television every evening.\""]
],
"do-does-a1": [
["Does she likes coffee in the morning?", "Does she like coffee in the morning?", "«그녀는 아침에 커피를 좋아하나요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 does she like, with the base verb 형태가 필요합니다.", "그녀는 아침에 커피를 좋아하나요 → \"Does she likes coffee in the morning?\""]
],
"pronouns-a1": [
["This book is my, not yours.", "This book is mine, not yours.", "한국어의 «이 책은 내 것이다» 구조는 그대로 옮길 수 없습니다. 영어에서는 mine without a noun after it 형태를 사용합니다.", "이 책은 내 것이다 → \"This book is my, not yours.\""]
],
"this-that-possessive-a1": [
["These book are on the desk.", "These books are on the desk.", "«이 책들은 책상 위에 있다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 these + plural books 형태가 필요합니다.", "이 책들은 책상 위에 있다 → \"These book are on the desk.\""]
],
"have-got-there-is": [
["There has a shop at the corner.", "There is a shop at the corner.", "«모퉁이에 가게가 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 there is, not there has 형태를 씁니다.", "모퉁이에 가게가 있다 → \"There has a shop at the corner.\""],
["She have got a new bicycle this year.", "She has got a new bicycle this year.", "«그녀는 새 자전거가 있다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 has got with she 형태가 필요합니다.", "그녀는 새 자전거가 있다 → \"She have got a new bicycle this year.\""]
],
"can-a1": [
["She cans swim very fast.", "She can swim very fast.", "«그녀는 빨리 수영할 수 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 can without -s before a verb 형태가 필요합니다.", "그녀는 빨리 수영할 수 있다 → \"She cans swim very fast.\""],
["I can to ride a bicycle very well.", "I can ride a bicycle very well.", "«자전거를 잘 탈 수 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 can ride without to 형태를 씁니다.", "자전거를 잘 탈 수 있다 → \"I can to ride a bicycle very well.\""]
],
"imperatives-lets-a1": [
["Please to open the window.", "Please open the window.", "한국어의 «창문을 열어 주세요» 구조는 그대로 옮길 수 없습니다. 영어에서는 please + base verb without to 형태를 사용합니다.", "창문을 열어 주세요 → \"Please to open the window.\""]
],
"wh-questions-a1": [
["When you start work every morning?", "When do you start work every morning?", "«아침에 몇 시에 일을 시작해요»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 do you start in a question 형태가 필요합니다.", "아침에 몇 시에 일을 시작해요 → \"When you start work every morning?\""],
["How many years do you have now?", "How old are you now?", "한국어의 «지금 몇 살이에요» 구조는 그대로 옮길 수 없습니다. 영어에서는 how old are you for age 형태를 사용합니다.", "지금 몇 살이에요 → \"How many years do you have now?\""]
],
"now-and-next-a1": [
["I am go to school now.", "I am going to school now.", "«지금 학교에 가고 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 am going for an action now 형태를 씁니다.", "지금 학교에 가고 있다 → \"I am go to school now.\""],
["We are going to shopping this afternoon.", "We are going shopping this afternoon.", "«오늘 오후에 쇼핑하러 간다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 go shopping, without to before shopping 형태가 필요합니다.", "오늘 오후에 쇼핑하러 간다 → \"We are going to shopping this afternoon.\""]
],
"past-basics-a1": [
["They was at home last night.", "They were at home last night.", "«어젯밤 그들은 집에 있었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 were with they in the past 형태가 필요합니다.", "어젯밤 그들은 집에 있었다 → \"They was at home last night.\""],
["She buyed a new dress last week.", "She bought a new dress last week.", "«지난주에 새 드레스를 샀다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the irregular past bought 형태를 씁니다.", "지난주에 새 드레스를 샀다 → \"She buyed a new dress last week.\""]
],
"the-some-any-a1": [
["I do not have some money today.", "I do not have any money today.", "한국어의 «오늘은 돈이 없다» 구조는 그대로 옮길 수 없습니다. 영어에서는 any in a negative sentence 형태를 사용합니다.", "오늘은 돈이 없다 → \"I do not have some money today.\""],
["Would you like some waters with lunch?", "Would you like some water with lunch?", "«점심과 함께 물 드릴까요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 uncountable water with some 형태가 필요합니다.", "점심과 함께 물 드릴까요 → \"Would you like some waters with lunch?\""]
],
"would-like-a1": [
["I would like drink some water.", "I would like to drink some water.", "«물을 마시고 싶어요»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 would like to + verb 형태가 필요합니다.", "물을 마시고 싶어요 → \"I would like drink some water.\""],
["I would like a apple, please.", "I would like an apple, please.", "한국어의 «사과 하나 주세요» 구조는 그대로 옮길 수 없습니다. 영어에서는 an apple before a vowel sound 형태를 사용합니다.", "사과 하나 주세요 → \"I would like a apple, please.\""]
],
"inversion-range-c2": [
["Only then I understood the problem.", "Only then did I understand the problem.", "«그제야 문제를 이해했다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 inversion after only then: did I 형태를 씁니다.", "그제야 문제를 이해했다 → \"Only then I understood the problem.\""]
],
"information-packaging-c2": [
["It was yesterday that I have met her.", "It was yesterday that I met her.", "«어제 그녀를 만난 것이다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 past simple met in a cleft sentence 형태가 필요합니다.", "어제 그녀를 만난 것이다 → \"It was yesterday that I have met her.\""]
],
"subjunctive-formal-c2": [
["Be it as it may, but we must decide.", "Be it as it may, we must decide.", "한국어의 «어쨌든» 구조는 그대로 옮길 수 없습니다. 영어에서는 be it as it may without but 형태를 사용합니다.", "어쨌든 → \"Be it as it may, but we must decide.\""]
],
"conditionals-nuance-c2": [
["Were I know the answer, I would tell you.", "Were I to know the answer, I would tell you.", "«답을 알았다면»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 were I to know in a formal condition 형태가 필요합니다.", "답을 알았다면 → \"Were I know the answer, I would tell you.\""]
],
"ellipsis-substitution-c2": [
["She can swim, and I can swim too also.", "She can swim, and I can too.", "«그녀도 나도 수영할 수 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 I can too, with the verb left out 형태를 씁니다.", "그녀도 나도 수영할 수 있다 → \"She can swim, and I can swim too also.\""]
],
"hedging-distance-c2": [
["The author claims that the method surely works for everyone.", "The author suggests that the method may work for many people.", "«확실히 효과가 있다고 주장한다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 distanced reporting with suggests and may 형태가 필요합니다.", "확실히 효과가 있다고 주장한다 → \"The author claims that the method surely works for everyone.\""]
],
"stance-irony-c2": [
["That was a bit of a disaster, really terrible.", "That was rather a disaster.", "한국어의 «꽤 큰 재앙이었다» 구조는 그대로 옮길 수 없습니다. 영어에서는 understatement with rather a disaster 형태를 사용합니다.", "꽤 큰 재앙이었다 → \"That was a bit of a disaster, really terrible.\""]
],
"nominal-style-c2": [
["The making of a decision was done by the team.", "The decision was made by the team.", "«팀의 결정»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the noun decision in a nominal style 형태가 필요합니다.", "팀의 결정 → \"The making of a decision was done by the team.\""]
],
"discourse-register-c2": [
["So, the results show a clear trend overall.", "Overall, the results show a clear trend.", "«전반적으로 결과는 경향을 보여준다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 overall as a formal signpost 형태를 씁니다.", "전반적으로 결과는 경향을 보여준다 → \"So, the results show a clear trend overall.\""]
],
"modal-aspect-c2": [
["He would to visit us every summer as a child.", "He would visit us every summer as a child.", "«어릴 때 매년 여름 우리를 방문하곤 했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 would + base verb for a past habit 형태가 필요합니다.", "어릴 때 매년 여름 우리를 방문하곤 했다 → \"He would to visit us every summer as a child.\""]
],
"able-allowed-b1": [
["She was able to can finish the work.", "She was able to finish the work.", "한국어의 «일을 마칠 수 있었다» 구조는 그대로 옮길 수 없습니다. 영어에서는 was able to + base verb, without can 형태를 사용합니다.", "일을 마칠 수 있었다 → \"She was able to can finish the work.\""]
],
"adjective-order-adverbs-b1": [
["She bought a red big bag yesterday.", "She bought a big red bag yesterday.", "«큰 빨간 가방»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 size before colour: a big red bag 형태가 필요합니다.", "큰 빨간 가방 → \"She bought a red big bag yesterday.\""]
],
"adjectives-very-a1": [
["This is a car red and fast.", "This is a red, fast car.", "«빨갛고 빠른 차»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the adjective before the noun: a red car 형태를 씁니다.", "빨갛고 빠른 차 → \"This is a car red and fast.\""]
],
"comparing-a2": [
["This book is more better than that one.", "This book is better than that one.", "«저 책보다 더 좋다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 better without more 형태가 필요합니다.", "저 책보다 더 좋다 → \"This book is more better than that one.\""]
],
"compound-possessive-a2": [
["The door of the car is open.", "The car door is open.", "한국어의 «차 문이 열려 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 a compound noun: the car door 형태를 사용합니다.", "차 문이 열려 있다 → \"The door of the car is open.\""]
],
"ing-ed-too-enough-a2": [
["The film was very bored for the children.", "The film was very boring for the children.", "«영화는 지루했다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 boring for the film, bored for people 형태가 필요합니다.", "영화는 지루했다 → \"The film was very bored for the children.\""]
],
"linking-events-a2": [
["First we ate, than we went home.", "First we ate, then we went home.", "«먼저 먹고 그다음 집에 갔다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 then for sequence, than for comparison 형태를 씁니다.", "먼저 먹고 그다음 집에 갔다 → \"First we ate, than we went home.\""]
],
"must-have-to-should-a2": [
["You must to wear a uniform at school.", "You must wear a uniform at school.", "«학교에서는 교복을 입어야 한다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 must + base verb without to 형태가 필요합니다.", "학교에서는 교복을 입어야 한다 → \"You must to wear a uniform at school.\""]
],
"noun-phrases-articles-b2": [
["The education is important for every child.", "Education is important for every child.", "한국어의 «교육은 중요하다» 구조는 그대로 옮길 수 없습니다. 영어에서는 no article before education in general 형태를 사용합니다.", "교육은 중요하다 → \"The education is important for every child.\""]
],
"numbers-dates-times-a1": [
["My birthday is in Monday this year.", "My birthday is on Monday this year.", "«월요일에»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 on Monday for a day 형태가 필요합니다.", "월요일에 → \"My birthday is in Monday this year.\""]
],
"past-continuous-stative-a2": [
["I was knowing the answer at that moment.", "I knew the answer at that moment.", "«답을 알고 있었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 knew, not was knowing, for a state 형태를 씁니다.", "답을 알고 있었다 → \"I was knowing the answer at that moment.\""]
],
"prepositions-movement-time-a2": [
["She walked until the station quickly.", "She walked to the station quickly.", "«역까지 걸어갔다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 to for movement towards a place 형태가 필요합니다.", "역까지 걸어갔다 → \"She walked until the station quickly.\""]
],
"sentences-word-order-a1": [
["We enjoy very much this quiet park.", "We enjoy this quiet park very much.", "한국어의 «이 조용한 공원을 아주 좋아한다» 구조는 그대로 옮길 수 없습니다. 영어에서는 the object before very much 형태를 사용합니다.", "이 조용한 공원을 아주 좋아한다 → \"We enjoy very much this quiet park.\""]
],
"unless-wish-b1": [
["Take an umbrella in case it will rain.", "Take an umbrella in case it rains.", "«비가 올 경우를 대비해»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the present simple after in case 형태가 필요합니다.", "비가 올 경우를 대비해 → \"Take an umbrella in case it will rain.\""]
],
"used-to-ever-a2": [
["Did you used to play football as a child?", "Did you use to play football as a child?", "«어릴 때 축구를 했었나요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 did you use to, with the base form 형태를 씁니다.", "어릴 때 축구를 했었나요 → \"Did you used to play football as a child?\""]
],
"want-to-purpose-a2": [
["I want that you help me with this.", "I want you to help me with this.", "«도와주길 바란다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 want somebody to + verb 형태가 필요합니다.", "도와주길 바란다 → \"I want that you help me with this.\""]
],
"will-going-to-a2": [
["Look at those clouds; it will to rain soon.", "Look at those clouds; it is going to rain soon.", "한국어의 «곧 비가 올 것 같다» 구조는 그대로 옮길 수 없습니다. 영어에서는 is going to rain for a prediction from evidence 형태를 사용합니다.", "곧 비가 올 것 같다 → \"Look at those clouds; it will to rain soon.\""]
],
"question-tags-a2": [
["She is your sister, isn't she is?", "She is your sister, isn't she?", "«그녀는 당신의 언니죠»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 isn't she as a short tag 형태가 필요합니다.", "그녀는 당신의 언니죠 → \"She is your sister, isn't she is?\""]
],
"numbers-data-a2": [
["About a half of students passed the test.", "About half of the students passed the test.", "«학생의 약 절반»를 직역하면 이 실수를 하게 됩니다. 영어에서는 half of the students, without a 형태를 씁니다.", "학생의 약 절반 → \"About a half of students passed the test.\""]
],
"past-perfect-continuous-b1": [
["She was tired because she had been work all day.", "She was tired because she had been working all day.", "«하루 종일 일했기 때문에»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 had been working, with -ing 형태가 필요합니다.", "하루 종일 일했기 때문에 → \"She was tired because she had been work all day.\""]
],
"deduction-present-b1": [
["He can't to be at home; the lights are off.", "He can't be at home; the lights are off.", "한국어의 «집에 있을 리가 없다» 구조는 그대로 옮길 수 없습니다. 영어에서는 can't be for a present deduction 형태를 사용합니다.", "집에 있을 리가 없다 → \"He can't to be at home; the lights are off.\""]
],
"the-places-reflexive-b1": [
["They looked at themselves in the mirror each other.", "They looked at each other in the mirror.", "«거울로 서로를 보았다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 each other for two people together 형태가 필요합니다.", "거울로 서로를 보았다 → \"They looked at themselves in the mirror each other.\""]
],
"indirect-questions-b1": [
["Can you tell me where is the station?", "Can you tell me where the station is?", "«역이 어디인가요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 where the station is in an indirect question 형태를 씁니다.", "역이 어디인가요 → \"Can you tell me where is the station?\""]
],
"verb-ing-to-meaning-b2": [
["I stopped to smoke last year for my health.", "I stopped smoking last year for my health.", "«작년에 담배를 끊었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 stop smoking for quitting a habit 형태가 필요합니다.", "작년에 담배를 끊었다 → \"I stopped to smoke last year for my health.\""]
],
"cleft-sentences-b2": [
["What I need it is some rest and quiet.", "What I need is some rest and quiet.", "한국어의 «내게 필요한 것은 휴식이다» 구조는 그대로 옮길 수 없습니다. 영어에서는 a what-cleft with is 형태를 사용합니다.", "내게 필요한 것은 휴식이다 → \"What I need it is some rest and quiet.\""]
],
"tense-nuance-c1": [
["I was wondering if you can help me tomorrow.", "I was wondering if you could help me tomorrow.", "«도와주실 수 있을지 궁금해서요»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 could for a polite request 형태가 필요합니다.", "도와주실 수 있을지 궁금해서요 → \"I was wondering if you can help me tomorrow.\""]
],
"register-phrasal-idiom-c1": [
["We need to put off the meeting until Friday.", "We need to postpone the meeting until Friday.", "«회의를 연기해야 한다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 formal postpone in a formal text 형태를 씁니다.", "회의를 연기해야 한다 → \"We need to put off the meeting until Friday.\""]
],
"quantity-adjective-comparison-c1": [
["There is a great deal of people at the market.", "There are a great many people at the market.", "«시장에 사람이 아주 많다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 a great many with countable people 형태가 필요합니다.", "시장에 사람이 아주 많다 → \"There is a great deal of people at the market.\""]
],
"noun-clause-summary-c1": [
["What he said it surprised everyone in the room.", "What he said surprised everyone in the room.", "한국어의 «그가 한 말은 모두를 놀라게 했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 a what-clause as subject without it 형태를 사용합니다.", "그가 한 말은 모두를 놀라게 했다 → \"What he said it surprised everyone in the room.\""]
],
"ellipsis-punctuation-parallel-c1": [
["The course is useful, practical and it is cheap.", "The course is useful, practical and cheap.", "«유용하고 실용적이며 저렴하다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 parallel adjectives without repeating it is 형태가 필요합니다.", "유용하고 실용적이며 저렴하다 → \"The course is useful, practical and it is cheap.\""]
],
"narrative-voice-c2": [
["She opened the door and suddenly she is seeing a stranger.", "She opened the door and suddenly saw a stranger.", "«문을 열자 낯선 사람이 있었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 past simple saw in a past narrative 형태를 씁니다.", "문을 열자 낯선 사람이 있었다 → \"She opened the door and suddenly she is seeing a stranger.\""]
],
"articles-generic-names-c2": [
["He goes to the university every day as a student.", "He goes to university every day as a student.", "«학생으로 매일 대학교에 간다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 go to university for its main purpose, without the 형태가 필요합니다.", "학생으로 매일 대학교에 간다 → \"He goes to the university every day as a student.\""]
],
"literary-relative-comparison-c2": [
["She is as brave like a lion in danger.", "She is as brave as a lion in danger.", "한국어의 «사자처럼 용감하다» 구조는 그대로 옮길 수 없습니다. 영어에서는 as brave as, not as brave like 형태를 사용합니다.", "사자처럼 용감하다 → \"She is as brave like a lion in danger.\""]
],
"rhetoric-style-ambiguity-c2": [
["The old men and women left the hall early.", "The old men and the women left the hall early.", "«노인 남성과 여성»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the women to avoid ambiguity 형태가 필요합니다.", "노인 남성과 여성 → \"The old men and women left the hall early.\""]
],
"word-formation-creative-c2": [
["This is a very unpossible task for one person.", "This is a very impossible task for one person.", "«불가능한 일»를 직역하면 이 실수를 하게 됩니다. 영어에서는 impossible with im-, not un- 형태를 씁니다.", "불가능한 일 → \"This is a very unpossible task for one person.\""]
],
"precision-genre-c2": [
["The results were quite extremely significant.", "The results were extremely significant.", "«매우 유의미했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 extremely significant without quite 형태가 필요합니다.", "매우 유의미했다 → \"The results were quite extremely significant.\""]
],
"countable-uncountable": [
["How many money do you need for lunch?", "How much money do you need for lunch?", "한국어의 «점심에 돈이 얼마나 필요해요» 구조는 그대로 옮길 수 없습니다. 영어에서는 how much with uncountable money 형태를 사용합니다.", "점심에 돈이 얼마나 필요해요 → \"How many money do you need for lunch?\""],
["I need two breads for dinner tonight.", "I need some bread for dinner tonight.", "«저녁에 빵 두 개가 필요하다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 uncountable bread with some 형태가 필요합니다.", "저녁에 빵 두 개가 필요하다 → \"I need two breads for dinner tonight.\""]
],
"adjectives-adverbs": [
["He drives very careful on wet roads.", "He drives very carefully on wet roads.", "«조심스럽게 운전한다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the adverb carefully after drives 형태가 필요합니다.", "조심스럽게 운전한다 → \"He drives very careful on wet roads.\""],
["The soup tastes deliciously tonight.", "The soup tastes delicious tonight.", "«오늘 밤 수프가 맛있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 delicious after tastes, a linking verb 형태가 필요합니다.", "오늘 밤 수프가 맛있다 → \"The soup tastes deliciously tonight.\""]
],
"comparatives-superlatives": [
["This road is more narrow than that one.", "This road is narrower than that one.", "«저 길보다 더 좁다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 narrower for a short adjective 형태를 씁니다.", "저 길보다 더 좁다 → \"This road is more narrow than that one.\""],
["He is the most tallest boy in class.", "He is the tallest boy in class.", "«반에서 가장 키 큰 남자아이»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the tallest without most 형태가 필요합니다.", "반에서 가장 키 큰 남자아이 → \"He is the most tallest boy in class.\""]
],
"prepositions": [
["We arrived in the station very late.", "We arrived at the station very late.", "«역에 늦게 도착했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 arrive at a station 형태가 필요합니다.", "역에 늦게 도착했다 → \"We arrived in the station very late.\""],
["She is interested on modern art and music.", "She is interested in modern art and music.", "«현대 미술에 관심이 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 interested in, not interested on 형태를 씁니다.", "현대 미술에 관심이 있다 → \"She is interested on modern art and music.\""]
],
"relative-clauses": [
["The man which called me is my uncle.", "The man who called me is my uncle.", "한국어의 «나에게 전화한 남자» 구조는 그대로 옮길 수 없습니다. 영어에서는 who for a person in a relative clause 형태를 사용합니다.", "나에게 전화한 남자 → \"The man which called me is my uncle.\""],
["The book who I bought is very interesting.", "The book that I bought is very interesting.", "한국어의 «내가 산 책» 구조는 그대로 옮길 수 없습니다. 영어에서는 that or which for a thing 형태를 사용합니다.", "내가 산 책 → \"The book who I bought is very interesting.\""]
],
"noun-clauses": [
["I do not know what does he want.", "I do not know what he wants.", "«그가 무엇을 원하는지 모른다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 what he wants in a noun clause 형태가 필요합니다.", "그가 무엇을 원하는지 모른다 → \"I do not know what does he want.\""]
],
"adverbial-clauses": [
["When she will arrive, we will start dinner.", "When she arrives, we will start dinner.", "«그녀가 도착하면 저녁을 시작하겠다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the present simple after when for the future 형태를 씁니다.", "그녀가 도착하면 저녁을 시작하겠다 → \"When she will arrive, we will start dinner.\""]
],
"complex-sentences": [
["Although the room was small, but it was bright.", "Although the room was small, it was bright.", "«방은 작았지만»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 although without but 형태가 필요합니다.", "방은 작았지만 → \"Although the room was small, but it was bright.\""]
],
"inversion-cleft": [
["Rarely she visits her family in the village.", "Rarely does she visit her family in the village.", "한국어의 «그녀는 가족을 거의 방문하지 않는다» 구조는 그대로 옮길 수 없습니다. 영어에서는 inversion after rarely: does she visit 형태를 사용합니다.", "그녀는 가족을 거의 방문하지 않는다 → \"Rarely she visits her family in the village.\""]
],
"be-am-is-are": [
["She a kind teacher at our school.", "She is a kind teacher at our school.", "«그녀는 친절한 선생님이다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 is before a noun phrase 형태가 필요합니다.", "그녀는 친절한 선생님이다 → \"She a kind teacher at our school.\""]
],
"a-an-plurals": [
["I ate an banana for breakfast today.", "I ate a banana for breakfast today.", "«아침에 바나나를 먹었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 a banana, an before a vowel sound 형태를 씁니다.", "아침에 바나나를 먹었다 → \"I ate an banana for breakfast today.\""]
],
"prepositions-time-place-basic": [
["The cat is in the table near the window.", "The cat is on the table near the window.", "«고양이가 탁자 위에 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 on the table for a surface 형태가 필요합니다.", "고양이가 탁자 위에 있다 → \"The cat is in the table near the window.\""]
],
"present-continuous": [
["She are cooking dinner in the kitchen now.", "She is cooking dinner in the kitchen now.", "한국어의 «그녀는 지금 부엌에서 요리하고 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 is cooking with she 형태를 사용합니다.", "그녀는 지금 부엌에서 요리하고 있다 → \"She are cooking dinner in the kitchen now.\""],
["Look, the baby is sleep now.", "Look, the baby is sleeping now.", "«아기가 지금 자고 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 is sleeping for an action now 형태가 필요합니다.", "아기가 지금 자고 있다 → \"Look, the baby is sleep now.\""]
],
"present-perfect": [
["I have just finished my homework yesterday.", "I finished my homework yesterday.", "«어제 숙제를 마쳤다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 past simple finished with yesterday 형태가 필요합니다.", "어제 숙제를 마쳤다 → \"I have just finished my homework yesterday.\""],
["She has went home already this evening.", "She has gone home already this evening.", "«그녀는 이미 집에 갔다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 has gone, with the past participle 형태가 필요합니다.", "그녀는 이미 집에 갔다 → \"She has went home already this evening.\""]
],
"present-perfect-continuous": [
["It has been rain since this morning.", "It has been raining since this morning.", "«오늘 아침부터 비가 오고 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 has been raining, with -ing 형태를 씁니다.", "오늘 아침부터 비가 오고 있다 → \"It has been rain since this morning.\""]
],
"past-simple": [
["Did you went to school yesterday?", "Did you go to school yesterday?", "«어제 학교에 갔어요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 did you go, with the base verb 형태가 필요합니다.", "어제 학교에 갔어요 → \"Did you went to school yesterday?\""],
["We goed to the park last Sunday.", "We went to the park last Sunday.", "한국어의 «지난 일요일에 공원에 갔다» 구조는 그대로 옮길 수 없습니다. 영어에서는 the irregular past went 형태를 사용합니다.", "지난 일요일에 공원에 갔다 → \"We goed to the park last Sunday.\""]
],
"past-continuous": [
["While I cooked, the phone rang loudly.", "While I was cooking, the phone rang loudly.", "한국어의 «요리하는 동안 전화가 울렸다» 구조는 그대로 옮길 수 없습니다. 영어에서는 was cooking for a background action 형태를 사용합니다.", "요리하는 동안 전화가 울렸다 → \"While I cooked, the phone rang loudly.\""]
],
"past-perfect": [
["When we arrived, the film already started.", "When we arrived, the film had already started.", "«영화는 이미 시작했었다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 had already started for the earlier action 형태가 필요합니다.", "영화는 이미 시작했었다 → \"When we arrived, the film already started.\""]
],
"past-perfect-continuous": [
["His eyes were red because he had been cry.", "His eyes were red because he had been crying.", "«울었기 때문에 눈이 빨갰다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 had been crying, with -ing 형태를 씁니다.", "울었기 때문에 눈이 빨갰다 → \"His eyes were red because he had been cry.\""]
],
"future-forms": [
["I am going visit my aunt tomorrow.", "I am going to visit my aunt tomorrow.", "«내일 이모를 방문할 예정이다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 going to visit for a plan 형태가 필요합니다.", "내일 이모를 방문할 예정이다 → \"I am going visit my aunt tomorrow.\""],
["They will to come tomorrow morning early.", "They will come tomorrow morning early.", "«내일 아침 일찍 올 것이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 will come without to 형태를 씁니다.", "내일 아침 일찍 올 것이다 → \"They will to come tomorrow morning early.\""]
],
"future-continuous-perfect": [
["By this time tomorrow, we will finish the test.", "By this time tomorrow, we will have finished the test.", "한국어의 «내일 이맘때쯤 끝냈을 것이다» 구조는 그대로 옮길 수 없습니다. 영어에서는 will have finished by a future time 형태를 사용합니다.", "내일 이맘때쯤 끝냈을 것이다 → \"By this time tomorrow, we will finish the test.\""]
],
"used-to-would": [
["I am used to wake up early every day.", "I am used to waking up early every day.", "«일찍 일어나는 데 익숙하다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 be used to + -ing 형태가 필요합니다.", "일찍 일어나는 데 익숙하다 → \"I am used to wake up early every day.\""]
],
"stative-dynamic": [
["I am needing a new notebook for class.", "I need a new notebook for class.", "«새 공책이 필요하다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 need in the simple form for a state 형태를 씁니다.", "새 공책이 필요하다 → \"I am needing a new notebook for class.\""]
],
"tenses-ielts": [
["In the past, people have travelled by horse.", "In the past, people travelled by horse.", "«과거에는 사람들이 말을 타고 여행했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 past simple travelled for a finished past 형태가 필요합니다.", "과거에는 사람들이 말을 타고 여행했다 → \"In the past, people have travelled by horse.\""]
],
"modals-ability-permission": [
["Can I to open the window, please?", "Can I open the window, please?", "한국어의 «창문을 열어도 될까요» 구조는 그대로 옮길 수 없습니다. 영어에서는 can I open, without to 형태를 사용합니다.", "창문을 열어도 될까요 → \"Can I to open the window, please?\""],
["He could to speak three languages fluently.", "He could speak three languages fluently.", "«세 가지 언어를 말할 수 있었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 could speak without to 형태가 필요합니다.", "세 가지 언어를 말할 수 있었다 → \"He could to speak three languages fluently.\""]
],
"modals-obligation-advice": [
["You should to see a doctor soon.", "You should see a doctor soon.", "«곧 병원에 가 보는 게 좋겠다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 should + base verb without to 형태가 필요합니다.", "곧 병원에 가 보는 게 좋겠다 → \"You should to see a doctor soon.\""]
],
"modals-deduction": [
["She must to be at home; her car is here.", "She must be at home; her car is here.", "«집에 있을 것이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 must be for a deduction 형태를 씁니다.", "집에 있을 것이다 → \"She must to be at home; her car is here.\""]
],
"passive-voice": [
["The bridge built two years ago near the town.", "The bridge was built two years ago near the town.", "«다리는 이 년 전에 지어졌다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 was built in the passive 형태가 필요합니다.", "다리는 이 년 전에 지어졌다 → \"The bridge built two years ago near the town.\""],
["English is speak in many countries today.", "English is spoken in many countries today.", "한국어의 «영어는 많은 나라에서 사용된다» 구조는 그대로 옮길 수 없습니다. 영어에서는 is spoken in the passive 형태를 사용합니다.", "영어는 많은 나라에서 사용된다 → \"English is speak in many countries today.\""]
],
"passive-reporting-causative": [
["I had my hair to cut yesterday.", "I had my hair cut yesterday.", "한국어의 «어제 머리를 잘랐다» 구조는 그대로 옮길 수 없습니다. 영어에서는 have something done: had my hair cut 형태를 사용합니다.", "어제 머리를 잘랐다 → \"I had my hair to cut yesterday.\""]
],
"conditionals-0-1": [
["If it rains tomorrow, we stay at home.", "If it rains tomorrow, we will stay at home.", "«내일 비가 오면 집에 있겠다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 will stay in a first conditional 형태가 필요합니다.", "내일 비가 오면 집에 있겠다 → \"If it rains tomorrow, we stay at home.\""],
["If you heat ice, it will melts quickly.", "If you heat ice, it melts quickly.", "«얼음을 가열하면 녹는다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 it melts in a zero conditional 형태가 필요합니다.", "얼음을 가열하면 녹는다 → \"If you heat ice, it will melts quickly.\""]
],
"conditionals-2-3": [
["If I was rich, I would travel the world.", "If I were rich, I would travel the world.", "«부자라면»를 직역하면 이 실수를 하게 됩니다. 영어에서는 were in a second conditional 형태를 씁니다.", "부자라면 → \"If I was rich, I would travel the world.\""]
],
"mixed-conditionals-wish": [
["I wish I did not ate so much last night.", "I wish I had not eaten so much last night.", "«그렇게 많이 먹지 않았으면 좋았을 텐데»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 had not eaten for a past regret 형태가 필요합니다.", "그렇게 많이 먹지 않았으면 좋았을 텐데 → \"I wish I did not ate so much last night.\""]
],
"reported-speech": [
["He told that he was tired.", "He said that he was tired.", "한국어의 «피곤하다고 말했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 said that, told somebody that 형태를 사용합니다.", "피곤하다고 말했다 → \"He told that he was tired.\""],
["She asked me where was I going then.", "She asked me where I was going then.", "«어디 가는지 물었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 where I was going in reported speech 형태를 씁니다.", "어디 가는지 물었다 → \"She asked me where was I going then.\""]
],
"gerund-infinitive": [
["I enjoy to read stories before bed.", "I enjoy reading stories before bed.", "«자기 전에 이야기를 읽는 것을 즐긴다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 enjoy + -ing 형태가 필요합니다.", "자기 전에 이야기를 읽는 것을 즐긴다 → \"I enjoy to read stories before bed.\""],
["Thank you for to help me today.", "Thank you for helping me today.", "«오늘 도와줘서 고마워요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 thank you for + -ing 형태가 필요합니다.", "오늘 도와줘서 고마워요 → \"Thank you for to help me today.\""]
]
} };
