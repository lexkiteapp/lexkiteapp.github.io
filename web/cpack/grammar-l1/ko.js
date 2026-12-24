/* 🌐 Lỗi hay gặp do ảnh hưởng tiếng mẹ đẻ – người nói tiếng Hàn (giao diện ko). Giải thích viết tay bằng tiếng Hàn.
* notes[id bài] = [[câu sai, câu đúng, giải thích]] */
window.GRAMMAR_L1 = { lang: "ko", title: "한국어 화자가 자주 하는 실수", because: "한국어로 생각하기 때문입니다:", notes: {
"articles": [
["My father is engineer.", "My father is an engineer.", "“우리 아버지는 엔지니어입니다”처럼 말하기 쉽지만, 한국어에는 관사가 없습니다. 셀 수 있는 단수 명사 앞에는 a/an/the(또는 my, this 등)가 필요합니다.", "우리 아버지는 엔지니어입니다 → \"My father is engineer\""],
["She is best student in our class.", "She is the best student in our class.", "«우리 반에서 가장 뛰어난 학생이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the before a superlative 형태를 씁니다.", "우리 반에서 가장 뛰어난 학생이다 → \"She is best student in our class.\""],
["I saw a elephant at the zoo yesterday.", "I saw an elephant at the zoo yesterday.", "«동물원에서 코끼리를 보았다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 an elephant before a vowel sound 형태가 필요합니다.", "동물원에서 코끼리를 보았다 → \"I saw a elephant at the zoo yesterday.\""],
["She plays piano very beautifully.", "She plays the piano very beautifully.", "한국어에서는 «피아노를»처럼 악기 앞에 관사를 붙이지 않아서 영어의 the piano에서 the를 빠뜨리기 쉽다.", "그녀는 피아노를 아주 아름답게 연주한다 → \"She plays piano very beautifully\""],
["The dogs are loyal animals.", "Dogs are loyal animals.", "한국어의 «개는»은 일반적인 개를 뜻하지만 영어에서 the dogs는 특정한 개들을 가리키므로 관사 없이 Dogs라고 해야 한다.", "개는 충성스러운 동물이다 → \"The dogs are loyal animals\""]
],
"noun-plurals": [
["Many student came to the lecture.", "Many students came to the lecture.", "“많은 학생이 강의에 왔어요”처럼 말하기 쉽지만, 한국어는 '들'을 자주 생략하지만, 영어는 복수일 때 명사에 반드시 -s를 붙입니다.", "많은 학생이 강의에 왔어요 → \"Many student came to the lecture\""],
["The childs are playing in the garden.", "The children are playing in the garden.", "«정원에서 노는 아이들»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the irregular plural children 형태를 씁니다.", "정원에서 노는 아이들 → \"The childs are playing in the garden.\""],
["Two mans are waiting at the gate.", "Two men are waiting at the gate.", "«두 남자가 문에서 기다리고 있다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the irregular plural men 형태가 필요합니다.", "두 남자가 문에서 기다리고 있다 → \"Two mans are waiting at the gate.\""],
["The childs are playing in the park.", "The children are playing in the park.", "한국어 «아이들이»은 들을 붙이는 규칙적인 복수라 child에도 s를 붙이기 쉽지만, child의 복수형은 children이다.", "아이들이 공원에서 놀고 있다 → \"The childs are playing in the park\""],
["She bought three knifes for the kitchen.", "She bought three knives for the kitchen.", "한국어 «칼 세 자루를»에서는 칼의 형태가 바뀌지 않아 knife에 s만 붙이기 쉽지만, f가 v로 바뀌는 knives가 맞다.", "그녀는 부엌용으로 칼 세 자루를 샀다 → \"She bought three knifes for the kitchen\""]
],
"present-simple": [
["He have a car.", "He has a car.", "“그는 차가 있어요”처럼 말하기 쉽지만, 주어가 3인칭 단수(he, she, it)인 현재 시제에서는 동사 형태가 바뀝니다: has, goes, works.", "그는 차가 있어요 → \"He have a car\""],
["She does not likes spicy food.", "She does not like spicy food.", "한국어의 «매운 음식을 좋아하지 않는다» 구조는 그대로 옮길 수 없습니다. 영어에서는 does not like, with the base verb 형태를 사용합니다.", "매운 음식을 좋아하지 않는다 → \"She does not likes spicy food.\""],
["The shop open at nine every day.", "The shop opens at nine every day.", "«가게는 아홉 시에 연다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 opens with -s after the shop 형태를 씁니다.", "가게는 아홉 시에 연다 → \"The shop open at nine every day.\""],
["He don't like spicy food.", "He doesn't like spicy food.", "«좋아하지 않는다»는 주어에 따라 변하지 않아서 he 뒤에도 don't를 쓰기 쉽다.", "그는 매운 음식을 좋아하지 않는다 → \"He don't like spicy food\""],
["Does he likes coffee in the morning?", "Does he like coffee in the morning?", "«좋아해요»처럼 한국어에는 does 같은 조동사가 없어서 does 뒤의 동사에도 likes의 s를 남기기 쉽다.", "그는 아침에 커피를 좋아해요? → \"Does he likes coffee in the morning\""]
],
"verb-types": [
["I coffee drink every morning.", "I drink coffee every morning.", "“나는 매일 아침 커피를 마셔요”처럼 말하기 쉽지만, 영어 어순은 '주어+동사+목적어'입니다. 한국어처럼 동사를 문장 끝에 두지 않습니다.", "나는 매일 아침 커피를 마셔요 → \"I coffee drink every morning\""],
["She gave to me a book yesterday.", "She gave me a book yesterday.", "«그녀는 나에게 책을 주었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 give somebody something, without to 형태가 필요합니다.", "그녀는 나에게 책을 주었다 → \"She gave to me a book yesterday.\""],
["He suggested me a good book to read.", "He suggested a good book to me.", "«좋은 책을 추천해 주었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 suggest something to somebody 형태를 씁니다.", "좋은 책을 추천해 주었다 → \"He suggested me a good book to read.\""],
["She arrived to the station early this morning.", "She arrived at the station early this morning.", "한국어 «역에 일찍 도착했어요»의 조사 에를 to로 옮기기 쉽지만 arrive는 at과 함께 쓴다.", "그녀는 오늘 아침 역에 일찍 도착했어요 → \"She arrived to the station early this morning\""],
["He explained me the rule very slowly yesterday.", "He explained the rule to me very slowly yesterday.", "한국어는 «나에게 규칙을 아주»처럼 간접목적어가 앞에 와서 explain 뒤에 바로 me를 놓기 쉽다.", "그는 어제 나에게 규칙을 아주 천천히 설명했다 → \"He explained me the rule very slowly yesterday\""]
],
"there-is-empty-it": [
["Is cold today.", "It is cold today.", "“오늘 추워요”처럼 말하기 쉽지만, 한국어는 주어를 생략할 수 있지만, 영어는 날씨·시간·거리를 말할 때도 주어 it이 필요합니다.", "오늘 추워요 → \"Is cold today\""],
["Is a park near my house.", "There is a park near my house.", "한국어의 «집 근처에 공원이 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 there is for existence 형태를 사용합니다.", "집 근처에 공원이 있다 → \"Is a park near my house.\""],
["There are a cat under the chair.", "There is a cat under the chair.", "한국어의 «의자 아래에 고양이가 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 there is with a singular cat 형태를 사용합니다.", "의자 아래에 고양이가 있다 → \"There are a cat under the chair.\""],
["There has a small park near my house.", "There is a small park near my house.", "한국어 «공원이 있다»의 있다를 has로 옮기기 쉽지만 존재를 말할 때는 there is를 쓴다.", "우리 집 근처에 작은 공원이 있다 → \"There has a small park near my house\""],
["It is a man waiting outside the door.", "There is a man waiting outside the door.", "한국어 «기다리는 남자가 있다»처럼 존재 문장에서도 it으로 시작하기 쉽지만 there is가 맞다.", "문 밖에 기다리는 남자가 있다 → \"It is a man waiting outside the door\""]
],
"ing-ed-adjectives-prepositions": [
["I am so boring in this class.", "I am so bored in this class.", "“이 수업에서 너무 지루해요”처럼 말하기 쉽지만, 사람의 감정은 -ed(bored, excited), 감정을 일으키는 대상은 -ing(boring, exciting)로 씁니다.", "이 수업에서 너무 지루해요 → \"I am so boring in this class\""],
["I am tired from waiting for the bus.", "I am tired of waiting for the bus.", "«버스를 기다리느라 지쳤다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 tired of + -ing 형태가 필요합니다.", "버스를 기다리느라 지쳤다 → \"I am tired from waiting for the bus.\""],
["The lesson was very bored today.", "The lesson was very boring today.", "«오늘 수업은 매우 지루했다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 boring for the lesson, bored for people 형태를 씁니다.", "오늘 수업은 매우 지루했다 → \"The lesson was very bored today.\""],
["She is very good in mathematics and science.", "She is very good at mathematics and science.", "한국어 «과학에 아주 능하다»의 조사 에를 in으로 옮기기 쉽지만 good은 at과 함께 쓴다.", "그녀는 수학과 과학에 아주 능하다 → \"She is very good in mathematics and science\""]
],
"subject-verb-agreement": [
["Everyone have their own opinion.", "Everyone has their own opinion.", "“모두가 자기 의견이 있어요”처럼 말하기 쉽지만, everyone은 뜻은 '모든 사람'이지만 문법상 단수이므로 동사는 has입니다.", "모두가 자기 의견이 있어요 → \"Everyone have their own opinion\""],
["The list of names are on the desk.", "The list of names is on the desk.", "«이름 목록이 책상 위에 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 is agreeing with the list 형태가 필요합니다.", "이름 목록이 책상 위에 있다 → \"The list of names are on the desk.\""],
["Nobody know the answer to this question.", "Nobody knows the answer to this question.", "한국어의 «아무도 답을 모른다» 구조는 그대로 옮길 수 없습니다. 영어에서는 knows with nobody 형태를 사용합니다.", "아무도 답을 모른다 → \"Nobody know the answer to this question.\""],
["The list of names are on the table.", "The list of names is on the table.", "한국어 동사는 주어의 수에 따라 변하지 않으며 «명단은»이 실제 주어이므로 뒤의 names에 끌려 are를 쓰지 말고 is를 써야 한다.", "이름 명단은 탁자 위에 있다 → \"The list of names are on the table\""],
["My shoes is under the bed.", "My shoes are under the bed.", "«신발은»처럼 한국어는 복수 표시가 없어도 되지만 영어 shoes는 복수라 are가 필요하다.", "내 신발은 침대 아래에 있다 → \"My shoes is under the bed\""]
],
"participle-clauses": [
["Walking to school, the rain started suddenly.", "As I was walking to school, the rain started suddenly.", "«학교에 걸어갈 때»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 a participle clause with the same subject as the main clause 형태가 필요합니다.", "학교에 걸어갈 때 → \"Walking to school, the rain started suddenly.\""],
["Having finishing the report, she went home.", "Having finished the report, she went home.", "한국어 «끝내고 나서»는 동사 어미로 연결되어 영어 having 뒤에도 동사 원형에 가까운 형태를 쓰기 쉽지만, 완료 분사구문에는 과거분사 finished가 필요하다.", "보고서를 끝내고 나서 그녀는 집에 갔다 → \"Having finishing the report, she went home\""],
["The letter writing yesterday is on the desk.", "The letter written yesterday is on the desk.", "한국어 «어제 쓴 편지가»의 쓴은 능동과 수동을 형태만으로 구별해 주지 않아 writing을 쓰기 쉽지만, 편지는 쓰인 것이므로 written이 맞다.", "어제 쓴 편지가 책상 위에 있다 → \"The letter writing yesterday is on the desk\""]
],
"subjunctive": [
["It is important that she is on time.", "It is important that she be on time.", "«그녀가 제시간에 오는 것»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the base form be after it is important that 형태를 씁니다.", "그녀가 제시간에 오는 것 → \"It is important that she is on time.\""],
["If I were you, I will accept the offer.", "If I were you, I would accept the offer.", "한국어 «받아들일 것이다»의 미래 표현을 그대로 옮겨 will을 쓰기 쉽지만, 현재 사실과 반대되는 가정에서는 would가 필요하다.", "내가 너라면 그 제안을 받아들일 것이다 → \"If I were you, I will accept the offer\""],
["I suggest you to take a rest.", "I suggest that you take a rest.", "한국어 «쉬라고 제안한다»는 상대에게 행동을 권하는 구조라 suggest 뒤에 목적어와 to부정사를 붙이기 쉽지만, 영어 suggest는 that절을 취한다.", "나는 너에게 쉬라고 제안한다 → \"I suggest you to take a rest\""]
],
"preference-advice": [
["You had better to rest today.", "You had better rest today.", "«오늘 쉬는 게 좋겠다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 had better + base verb without to 형태가 필요합니다.", "오늘 쉬는 게 좋겠다 → \"You had better to rest today.\""],
["You had better to leave now.", "You had better leave now.", "한국어 «지금 떠나는 것이 낫다»처럼 명사형 표현이 익숙해 had better 뒤에 to를 넣기 쉽지만, had better 뒤에는 동사 원형이 온다.", "너는 지금 떠나는 것이 낫다 → \"You had better to leave now\""],
["I prefer tea than coffee in the morning.", "I prefer tea to coffee in the morning.", "한국어 «커피보다»의 보다를 than으로 옮기기 쉽지만, prefer와 짝을 이루는 전치사는 to이다.", "나는 아침에 커피보다 차를 좋아한다 → \"I prefer tea than coffee in the morning\""]
],
"phrasal-verbs-grammar": [
["Please turn off it before leaving.", "Please turn it off before leaving.", "한국어의 «나가기 전에 그것을 꺼 주세요» 구조는 그대로 옮길 수 없습니다. 영어에서는 turn it off, with the pronoun before off 형태를 사용합니다.", "나가기 전에 그것을 꺼 주세요 → \"Please turn off it before leaving.\""],
["Please write down it in your notebook.", "Please write it down in your notebook.", "«공책에 적어 두세요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 write it down, with the pronoun in the middle 형태를 씁니다.", "공책에 적어 두세요 → \"Please write down it in your notebook.\""],
["We look forward to see you soon.", "We look forward to seeing you soon.", "한국어 «보기를 기대한다»의 보기는 명사처럼 쓰여 to 뒤에 동사 원형을 두기 쉽지만, look forward to의 to는 전치사라 동명사가 온다.", "우리는 곧 당신을 보기를 기대한다 → \"We look forward to see you soon\""]
],
"dependent-prepositions": [
["She is good in mathematics.", "She is good at mathematics.", "«수학을 잘한다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 good at, not good in 형태가 필요합니다.", "수학을 잘한다 → \"She is good in mathematics.\""],
["I am proud from my son and his work.", "I am proud of my son and his work.", "«아들이 자랑스럽다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 proud of, not proud from 형태가 필요합니다.", "아들이 자랑스럽다 → \"I am proud from my son and his work.\""],
["He apologized about the delay to us.", "He apologized for the delay to us.", "한국어 «지연에 대해 우리에게 사과했다»의 에 대해를 about으로 옮기기 쉽지만, 사과하는 이유에는 apologize for를 쓴다.", "그는 지연에 대해 우리에게 사과했다 → \"He apologized about the delay to us\""]
],
"reference-substitution": [
["This bag is old, so I need a new.", "This bag is old, so I need a new one.", "«새것이 필요해요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 a new one, with one replacing the noun 형태를 씁니다.", "새것이 필요해요 → \"This bag is old, so I need a new.\""],
["I lost my umbrella, so I bought new.", "I lost my umbrella, so I bought a new one.", "한국어 «새 것을 샀다»에서는 것을 가볍게 말하거나 생략하는 느낌이라 new만으로 끝내기 쉽지만, 영어에서는 one으로 앞의 우산을 대신해야 한다.", "우산을 잃어버려서 새 것을 샀다 → \"I lost my umbrella, so I bought new\""],
["She can swim, and so I can.", "She can swim, and so can I.", "한국어 «나도 수영할 수 있다»는 주어가 동사 앞에 오는 어순이라 so 뒤에서도 같은 순서를 쓰기 쉽지만, 영어에서는 조동사와 주어가 도치된다.", "그녀는 수영할 수 있고 나도 수영할 수 있다 → \"She can swim, and so I can\""]
],
"hedging": [
["The data proves that exercise prevents every illness.", "The data suggests that exercise may help prevent some illnesses.", "«분명히 증명한다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 cautious hedging such as suggests and may 형태가 필요합니다.", "분명히 증명한다 → \"The data proves that exercise prevents every illness.\""],
["Research suggests that coffee causes insomnia in everyone.", "Research suggests that coffee may cause insomnia in some people.", "한국어 «시사한다» 자체가 조심스러운 표현이라 뒤 절을 단정적으로 옮기기 쉽지만, 영어 학술 문장에서는 may와 some으로 범위를 좁혀야 한다.", "연구는 커피가 모든 사람에게 불면을 일으킨다고 시사한다 → \"Research suggests that coffee causes insomnia in everyone\""]
],
"nominalisation": [
["The develop of the city was very fast.", "The development of the city was very fast.", "한국어의 «도시의 발전» 구조는 그대로 옮길 수 없습니다. 영어에서는 the noun development, not the verb develop 형태를 사용합니다.", "도시의 발전 → \"The develop of the city was very fast.\""],
["The decide to close the shop surprised everyone.", "The decision to close the shop surprised everyone.", "한국어 «결정은»과 결정하다는 같은 어근이라 decide를 명사 자리에 쓰기 쉽지만, 영어에서는 명사형 decision이 필요하다.", "가게를 닫기로 한 결정은 모두를 놀라게 했다 → \"The decide to close the shop surprised everyone\""],
["There was a big increase of prices last year.", "There was a big increase in prices last year.", "한국어 «가격의 큰 증가가»의 의를 of로 옮기기 쉽지만, increase 뒤에서 오르는 대상은 in으로 연결한다.", "작년에 가격의 큰 증가가 있었다 → \"There was a big increase of prices last year\""]
],
"parallel-structure": [
["She likes reading, swimming and to run.", "She likes reading, swimming and running.", "«읽기와 수영과 달리기»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 parallel -ing forms after likes 형태가 필요합니다.", "읽기와 수영과 달리기 → \"She likes reading, swimming and to run.\""],
["The weather in spring is warmer than winter.", "The weather in spring is warmer than that in winter.", "한국어 «겨울보다 따뜻하다»에서는 비교 대상인 날씨를 반복하지 않아도 되지만, 영어에서는 that을 넣어 날씨끼리 비교해야 한다.", "봄 날씨는 겨울보다 따뜻하다 → \"The weather in spring is warmer than winter\""]
],
"punctuation": [
["Its a sunny day for a picnic.", "It's a sunny day for a picnic.", "«맑은 날이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 it's with an apostrophe for it is 형태를 씁니다.", "맑은 날이다 → \"Its a sunny day for a picnic.\""],
["Its raining outside today.", "It's raining outside today.", "한국어 «비가 오고 있다»에는 아포스트로피에 해당하는 표시가 없어 its로 쓰기 쉽지만, it is의 축약형은 it's이다.", "오늘 밖에 비가 오고 있다 → \"Its raining outside today\""],
["I was tired, I went to bed early.", "I was tired, so I went to bed early.", "한국어 «피곤해서 일찍 잠자리에 들었다»는 어미로 두 절이 이어져 쉼표만으로 연결하기 쉽지만, 영어에서는 접속사가 필요하다.", "나는 피곤해서 일찍 잠자리에 들었다 → \"I was tired, I went to bed early\""]
],
"future-in-past": [
["She said she will call me later that day.", "She said she would call me later that day.", "«나중에 전화하겠다고 했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 would for future in the past after said 형태가 필요합니다.", "나중에 전화하겠다고 했다 → \"She said she will call me later that day.\""],
["Yesterday she said she will call me that evening.", "Yesterday she said she would call me that evening.", "한국어 «전화하겠다고 말했다»의 겠다는 미래 느낌이 강해 will을 그대로 쓰기 쉽지만, 과거 시점에서 본 미래는 would로 나타낸다.", "어제 그녀는 그날 저녁에 나에게 전화하겠다고 말했다 → \"Yesterday she said she will call me that evening\""],
["I was about to leave when he arrives.", "I was about to leave when he arrived.", "한국어 «도착했다»의 시제를 현재 장면처럼 옮겨 arrives를 쓰기 쉽지만, was about to와 맞추어 과거형 arrived가 필요하다.", "내가 막 떠나려던 참에 그가 도착했다 → \"I was about to leave when he arrives\""]
],
"alternatives-to-if": [
["Unless you will study, you may fail.", "Unless you study, you may fail.", "한국어의 «공부하지 않으면» 구조는 그대로 옮길 수 없습니다. 영어에서는 the present simple after unless 형태를 사용합니다.", "공부하지 않으면 → \"Unless you will study, you may fail.\""],
["Unless you don't study, you will fail.", "Unless you study, you will fail.", "한국어 «공부하지 않으면»에는 부정이 들어 있어 unless 뒤에도 don't를 넣기 쉽지만, unless 자체에 부정의 뜻이 있다.", "공부하지 않으면 너는 떨어질 것이다 → \"Unless you don't study, you will fail\""]
],
"emphasis-variety": [
["Never I have seen such a tall building.", "Never have I seen such a tall building.", "«그렇게 높은 건물은 본 적이 없다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 inversion after never: never have I 형태가 필요합니다.", "그렇게 높은 건물은 본 적이 없다 → \"Never I have seen such a tall building.\""],
["Never I have seen such a view.", "Never have I seen such a view.", "한국어 «나는 그런 풍경을 본 적이 결코 없다»는 주어가 앞에 오는 어순이라 never 뒤에서도 같은 순서를 쓰기 쉽지만, 부정어 fronting에서는 도치가 일어난다.", "나는 그런 풍경을 본 적이 결코 없다 → \"Never I have seen such a view\""]
],
"possessive-case": [
["My sisters bag is on the chair.", "My sister's bag is on the chair.", "«언니의 가방»를 직역하면 이 실수를 하게 됩니다. 영어에서는 sister's with an apostrophe for possession 형태를 씁니다.", "언니의 가방 → \"My sisters bag is on the chair.\""],
["That is my brother car over there.", "That is my brother's car over there.", "«저것은 형의 차다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 brother's with an apostrophe 형태를 씁니다.", "저것은 형의 차다 → \"That is my brother car over there.\""],
["This bag is my sister.", "This bag is my sister's.", "한국어 «내 여동생의 것이다»의 것을 생략하는 느낌으로 sister에서 끝내기 쉽지만, 영어에서는 소유격 sister's가 필요하다.", "이 가방은 내 여동생의 것이다 → \"This bag is my sister\""],
["He is a friend of me.", "He is a friend of mine.", "한국어 «나의 친구이다»의 의를 of로 옮겨 of me라고 하기 쉽지만, 이중 소유격에서는 mine을 쓴다.", "그는 나의 친구이다 → \"He is a friend of me\""]
],
"adjectives-special": [
["The alive fish swims very quickly.", "The living fish swims very quickly.", "«살아 있는 물고기»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 living before a noun, alive after be 형태가 필요합니다.", "살아 있는 물고기 → \"The alive fish swims very quickly.\""],
["The asleep baby is in the room.", "The sleeping baby is in the room.", "한국어 «잠든 아기가»처럼 잠든이 명사 앞에 자연스럽게 와서 asleep을 앞에 두기 쉽지만, asleep은 주로 서술 위치에 쓴다.", "잠든 아기가 방에 있다 → \"The asleep baby is in the room\""]
],
"comparison-special": [
["She is getting more and more taller.", "She is getting taller and taller.", "한국어의 «점점 더 키가 커진다» 구조는 그대로 옮길 수 없습니다. 영어에서는 taller and taller for a growing change 형태를 사용합니다.", "점점 더 키가 커진다 → \"She is getting more and more taller.\""],
["The more you practice, more confident you become.", "The more you practice, the more confident you become.", "한국어 «연습할수록 더 자신감이 생긴다»에서는 두 번째 더 앞에 정관사에 해당하는 말이 없어 the를 빠뜨리기 쉽지만, the 비교급 구문은 양쪽 모두 the가 필요하다.", "연습할수록 더 자신감이 생긴다 → \"The more you practice, more confident you become\""],
["This book is twice as expensive than that one.", "This book is twice as expensive as that one.", "한국어 «그 책보다 두 배 비싸다»의 보다를 than으로 옮기기 쉽지만, as expensive 뒤에는 as가 짝을 이룬다.", "이 책은 그 책보다 두 배 비싸다 → \"This book is twice as expensive than that one\""]
],
"ed-s-endings": [
["She stoped the car near the gate.", "She stopped the car near the gate.", "«문 근처에 차를 세웠다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 stopped with a double p 형태가 필요합니다.", "문 근처에 차를 세웠다 → \"She stoped the car near the gate.\""],
["She watchs TV every evening.", "She watches TV every evening.", "한국어 «텔레비전을 본다»의 동사 어미만 바뀌는 방식에 익숙해 watch에 s만 붙이기 쉽지만, ch로 끝나는 동사는 es를 붙인다.", "그녀는 매일 저녁 텔레비전을 본다 → \"She watchs TV every evening\""]
],
"purpose-result": [
["He studies hard for to pass the exam.", "He studies hard to pass the exam.", "«시험에 합격하기 위해»를 직역하면 이 실수를 하게 됩니다. 영어에서는 to + verb for purpose, without for 형태를 씁니다.", "시험에 합격하기 위해 → \"He studies hard for to pass the exam.\""],
["She left early for catch the morning bus.", "She left early to catch the morning bus.", "«아침 버스를 타기 위해 일찍 떠났다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 to catch for purpose 형태가 필요합니다.", "아침 버스를 타기 위해 일찍 떠났다 → \"She left early for catch the morning bus.\""],
["I study hard for pass the exam.", "I study hard to pass the exam.", "한국어 «합격하기 위해»의 위해를 for로 옮기기 쉽지만, 목적을 나타내는 동사 앞에는 to부정사가 온다.", "나는 시험에 합격하기 위해 열심히 공부한다 → \"I study hard for pass the exam\""],
["The box was too heavy that I could not lift it.", "The box was so heavy that I could not lift it.", "한국어 «너무 무거워서»의 너무를 too로 옮기기 쉽지만, that절과 짝을 이루는 결과 표현은 so heavy that이다.", "상자가 너무 무거워서 나는 그것을 들 수 없었다 → \"The box was too heavy that I could not lift it\""]
],
"reason-contrast": [
["Because of he was tired, he went home.", "Because he was tired, he went home.", "«피곤했기 때문에»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 because + clause, because of + noun 형태가 필요합니다.", "피곤했기 때문에 → \"Because of he was tired, he went home.\""],
["In spite the rain, we went for a walk.", "In spite of the rain, we went for a walk.", "한국어의 «비에도 불구하고» 구조는 그대로 옮길 수 없습니다. 영어에서는 in spite of + noun 형태를 사용합니다.", "비에도 불구하고 → \"In spite the rain, we went for a walk.\""],
["Due to it rained heavily, the match was cancelled.", "Because it rained heavily, the match was cancelled.", "한국어 «비가 많이 왔기 때문에»는 절을 이끄는 표현이라 due to 뒤에도 절을 두기 쉽지만, due to 뒤에는 명사구가 온다.", "비가 많이 왔기 때문에 경기가 취소되었다 → \"Due to it rained heavily, the match was cancelled\""]
],
"as-if-unreal-past": [
["I wish I am taller than my brother.", "I wish I were taller than my brother.", "한국어의 «키가 더 컸으면 좋겠다» 구조는 그대로 옮길 수 없습니다. 영어에서는 were for an unreal wish 형태를 사용합니다.", "키가 더 컸으면 좋겠다 → \"I wish I am taller than my brother.\""],
["He orders everyone around as if he is the boss, but he is only a new worker.", "He orders everyone around as if he were the boss, but he is only a new worker.", "한국어 «상사인 것처럼»은 현재형처럼 보여 is를 쓰기 쉽지만, 사실이 아닌 가정에서는 were를 쓴다.", "그는 마치 상사인 것처럼 모두에게 지시하지만 신입 직원일 뿐이다 → \"He orders everyone around as if he is the boss, but he is only a new worker\""],
["I would rather you don't smoke here.", "I would rather you didn't smoke here.", "한국어 «피우지 않았으면 좋겠다»의 부정을 현재형으로 옮겨 don't를 쓰기 쉽지만, would rather 뒤 상대의 행동에는 과거형 didn't를 쓴다.", "나는 네가 여기서 담배를 피우지 않았으면 좋겠다 → \"I would rather you don't smoke here\""]
],
"idioms-style": [
["Dear Sir, I wanna ask about the course.", "Dear Sir, I would like to ask about the course.", "«여쭤보고 싶습니다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 formal would like to, not wanna 형태가 필요합니다.", "여쭤보고 싶습니다 → \"Dear Sir, I wanna ask about the course.\""],
["Break your leg before the performance!", "Break a leg before the performance!", "한국어 «다리를 부러뜨려»에서는 누구의 다리인지 말하지 않아 your를 넣기 쉽지만, 행운을 비는 관용 표현은 고정된 a leg를 쓴다.", "공연 전에 다리를 부러뜨려 → \"Break your leg before the performance\""]
],
"passive-advanced-c1": [
["He is believed that he left early.", "He is believed to have left early.", "«그는 일찍 떠났다고 여겨진다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 is believed to have + past participle 형태를 씁니다.", "그는 일찍 떠났다고 여겨진다 → \"He is believed that he left early.\""],
["He got his car repair yesterday.", "He got his car repaired yesterday.", "한국어 «차를 수리받았다»는 능동적인 느낌이라 repair를 그대로 두기 쉽지만, get 뒤 목적어가 수리되는 것이므로 과거분사 repaired가 필요하다.", "그는 어제 차를 수리받았다 → \"He got his car repair yesterday\""]
],
"reporting-stance-c1": [
["She admitted to steal the money.", "She admitted stealing the money.", "«돈을 훔쳤다고 인정했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 admit + -ing, not admit to + verb 형태가 필요합니다.", "돈을 훔쳤다고 인정했다 → \"She admitted to steal the money.\""],
["He accused me to steal his bag.", "He accused me of stealing his bag.", "한국어 «훔쳤다고 비난했다»의 인용 구조를 to부정사로 옮기기 쉽지만, accuse는 of와 동명사를 취한다.", "그는 내가 자기 가방을 훔쳤다고 비난했다 → \"He accused me to steal his bag\""]
],
"relative-quantifiers-c1": [
["I have three brothers, all of who live nearby.", "I have three brothers, all of whom live nearby.", "한국어의 «형제가 세 명 있는데 모두 근처에 산다» 구조는 그대로 옮길 수 없습니다. 영어에서는 all of whom after a preposition 형태를 사용합니다.", "형제가 세 명 있는데 모두 근처에 산다 → \"I have three brothers, all of who live nearby.\""],
["He arrived late, that annoyed everyone.", "He arrived late, which annoyed everyone.", "한국어 «그것이 모두를 짜증나게 했다»의 그것을 that으로 옮기기 쉽지만, 앞 절 전체를 받는 관계대명사는 which이다.", "그는 늦게 도착했고 그것이 모두를 짜증나게 했다 → \"He arrived late, that annoyed everyone\""]
],
"concessive-advanced-c1": [
["Much as I like him, but I cannot agree.", "Much as I like him, I cannot agree.", "«그를 좋아하지만»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 much as without but in the main clause 형태가 필요합니다.", "그를 좋아하지만 → \"Much as I like him, but I cannot agree.\""],
["However he is tired, he keeps working.", "However tired he is, he keeps working.", "한국어 «아무리 피곤해도»의 어순을 그대로 옮겨 however 뒤에 절을 두기 쉽지만, 영어에서는 however 바로 뒤에 형용사가 온다.", "아무리 피곤해도 그는 계속 일한다 → \"However he is tired, he keeps working\""]
],
"modal-nuance-c1": [
["You mustn't be tired after such a long trip.", "You must be tired after such a long trip.", "«피곤할 거예요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 must be for a confident deduction 형태를 씁니다.", "피곤할 거예요 → \"You mustn't be tired after such a long trip.\""],
["You must not need to come early tomorrow.", "You need not come early tomorrow.", "한국어 «올 필요는 없다»의 부정을 must not으로 옮기기 쉽지만, must not은 금지이고 불필요는 need not으로 나타낸다.", "너는 내일 일찍 올 필요는 없다 → \"You must not need to come early tomorrow\""]
],
"abstract-articles-c1": [
["The honesty is the best policy in life.", "Honesty is the best policy in life.", "«정직이 가장 중요하다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 no article before honesty in general 형태가 필요합니다.", "정직이 가장 중요하다 → \"The honesty is the best policy in life.\""],
["The life is short, so enjoy it.", "Life is short, so enjoy it.", "한국어 «인생은 짧으니»의 은은 주제를 표시할 뿐이라 the를 붙이기 쉽지만, 추상명사 life를 일반적으로 말할 때는 관사가 없다.", "인생은 짧으니 즐겨라 → \"The life is short, so enjoy it\""]
],
"verb-complementation-c1": [
["She avoided to answer the difficult question.", "She avoided answering the difficult question.", "한국어의 «어려운 질문에 대답하기를 피했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 avoid + -ing 형태를 사용합니다.", "어려운 질문에 대답하기를 피했다 → \"She avoided to answer the difficult question.\""],
["I found difficult to understand the instructions.", "I found it difficult to understand the instructions.", "한국어 «이해하기 어렵다고 생각했다»에서는 가목적어에 해당하는 말이 없어 it을 빠뜨리기 쉽지만, find 뒤에는 it이 필요하다.", "나는 지시사항을 이해하기 어렵다고 생각했다 → \"I found difficult to understand the instructions\""]
],
"participle-absolute-c1": [
["Having finish the report, she left the office.", "Having finished the report, she left the office.", "«보고서를 마친 뒤»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 having finished, with the past participle 형태가 필요합니다.", "보고서를 마친 뒤 → \"Having finish the report, she left the office.\""],
["The report having written, she sent it to the manager.", "The report having been written, she sent it to the manager.", "한국어 «보고서가 작성된 후»의 수동 의미가 어미에 녹아 있어 been을 빠뜨리기 쉽지만, 보고서가 쓰인 것이므로 having been written이 맞다.", "보고서가 작성된 후 그녀는 그것을 관리자에게 보냈다 → \"The report having written, she sent it to the manager\""]
],
"formal-linkers-c1": [
["In addition of the price, the quality is good.", "In addition to the price, the quality is good.", "«가격에 더해»를 직역하면 이 실수를 하게 됩니다. 영어에서는 in addition to, not in addition of 형태를 씁니다.", "가격에 더해 → \"In addition of the price, the quality is good.\""],
["This is a method whereby can save time.", "This is a method whereby we can save time.", "한국어 «시간을 절약할 수 있는 방법»에서는 주어가 생략되어 whereby 뒤에서도 주어를 빠뜨리기 쉽지만, 영어 절에는 주어가 필요하다.", "이것은 시간을 절약할 수 있는 방법이다 → \"This is a method whereby can save time\""]
],
"may-might-possibility": [
["It may to rain later this evening.", "It may rain later this evening.", "«나중에 비가 올지도 모른다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 may + base verb without to 형태가 필요합니다.", "나중에 비가 올지도 모른다 → \"It may to rain later this evening.\""],
["She may to come later today.", "She may come later today.", "한국어 «나중에 올지도 모른다»의 올이라는 형태 때문에 may 뒤에 to를 넣기 쉽지만, 조동사 may 뒤에는 동사 원형이 바로 온다.", "그녀는 오늘 나중에 올지도 모른다 → \"She may to come later today\""]
],
"sequence-of-tenses": [
["She said that she is busy the next day.", "She said that she would be busy the next day.", "한국어의 «다음 날 바쁘다고 했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 would be after said for the next day 형태를 사용합니다.", "다음 날 바쁘다고 했다 → \"She said that she is busy the next day.\""],
["When I will arrive home, I will call you.", "When I arrive home, I will call you.", "한국어 «집에 도착하면 너에게 전화하겠다»의 미래 의미를 when절에도 옮겨 will을 넣기 쉽지만, 시간 부사절에서는 현재형을 쓴다.", "집에 도착하면 너에게 전화하겠다 → \"When I will arrive home, I will call you\""]
],
"quantity-advanced": [
["There are less students in class today.", "There are fewer students in class today.", "«오늘은 학생이 더 적다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 fewer with countable students 형태가 필요합니다.", "오늘은 학생이 더 적다 → \"There are less students in class today.\""],
["I have much friends in this city.", "I have many friends in this city.", "한국어의 «이 도시에 친구가 많다» 구조는 그대로 옮길 수 없습니다. 영어에서는 many with countable friends 형태를 사용합니다.", "이 도시에 친구가 많다 → \"I have much friends in this city.\""],
["A large amount of people attended the meeting.", "A large number of people attended the meeting.", "한국어 «많은 사람들이»은 셀 수 있는 명사와 셀 수 없는 명사를 같은 방식으로 수식해 amount를 쓰기 쉽지만, people에는 number가 맞다.", "많은 사람들이 회의에 참석했다 → \"A large amount of people attended the meeting\""]
],
"paraphrase-structures": [
["Despite he was tired, he finished the work.", "Despite being tired, he finished the work.", "«피곤했음에도 불구하고»를 직역하면 이 실수를 하게 됩니다. 영어에서는 despite + -ing, although + clause 형태를 씁니다.", "피곤했음에도 불구하고 → \"Despite he was tired, he finished the work.\""],
["Only after the meeting did she understood the problem.", "Only after the meeting did she understand the problem.", "한국어 «회의 후에야 그녀는 문제를 이해했다»의 과거 표시를 understood에 남기기 쉽지만, did가 이미 과거를 나타내므로 동사 원형이 온다.", "회의 후에야 그녀는 문제를 이해했다 → \"Only after the meeting did she understood the problem\""]
],
"paraphrase-ielts": [
["The chart shows a big increase of prices.", "The chart shows a big increase in prices.", "«가격의 큰 상승»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 an increase in prices 형태가 필요합니다.", "가격의 큰 상승 → \"The chart shows a big increase of prices.\""],
["A quickly solution is needed for this problem.", "A quick solution is needed for this problem.", "한국어 «빠른 해결책이»을 바꿔 쓸 때 quickly라는 부사 형태를 명사 앞에 두기 쉽지만, 명사를 꾸미는 것은 형용사 quick이다.", "이 문제에는 빠른 해결책이 필요하다 → \"A quickly solution is needed for this problem\""]
],
"nouns": [
["These informations are useful for students.", "This information is useful for students.", "한국어의 «이 정보들은 유용하다» 구조는 그대로 옮길 수 없습니다. 영어에서는 uncountable information with is 형태를 사용합니다.", "이 정보들은 유용하다 → \"These informations are useful for students.\""],
["The furnitures in this room are new.", "The furniture in this room is new.", "한국어 «가구들은»처럼 들을 붙여 복수를 만들기 쉽지만, furniture는 셀 수 없는 명사라 단수 취급한다.", "이 방의 가구들은 새것이다 → \"The furnitures in this room are new\""]
],
"conjunctions": [
["Both the teacher and the students was happy.", "Both the teacher and the students were happy.", "«선생님과 학생들 모두»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 both ... and with a plural verb were 형태가 필요합니다.", "선생님과 학생들 모두 → \"Both the teacher and the students was happy.\""],
["I stayed home because of I was sick.", "I stayed home because I was sick.", "한국어 «아팠기 때문에»는 명사구와 절 모두 앞에 올 수 있어 because of 뒤에 절을 붙이기 쉽다.", "나는 아팠기 때문에 집에 있었다 → \"I stayed home because of I was sick\""],
["Not only he is kind, but he is also honest.", "Not only is he kind, but he is also honest.", "한국어 «친절할 뿐만 아니라»는 주어와 동사의 순서를 바꾸지 않지만, 영어에서 Not only가 문두에 오면 is he처럼 도치해야 한다.", "그는 친절할 뿐만 아니라 정직하기도 하다 → \"Not only he is kind, but he is also honest\""]
],
"reported-advanced": [
["She warned me not touch the hot pan.", "She warned me not to touch the hot pan.", "«뜨거운 팬을 만지지 말라고 경고했다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 warn somebody not to + verb 형태를 씁니다.", "뜨거운 팬을 만지지 말라고 경고했다 → \"She warned me not touch the hot pan.\""],
["She suggested me to leave the office early.", "She suggested that I leave the office early.", "한국어 «떠나라고 제안했다»의 구조를 옮겨 suggest 뒤에 목적어와 to를 붙이기 쉽다.", "그녀는 나에게 사무실에서 일찍 떠나라고 제안했다 → \"She suggested me to leave the office early\""]
],
"sentence-types": [
["Because she was ill. She stayed at home.", "Because she was ill, she stayed at home.", "«아팠기 때문에»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 a because clause joined to a main clause 형태가 필요합니다.", "아팠기 때문에 → \"Because she was ill. She stayed at home.\""],
["What beautiful day it is today!", "What a beautiful day it is today!", "한국어 «아름다운 날이다»에는 관사가 없어서 What 뒤의 a를 빠뜨리기 쉽지만, 셀 수 있는 단수 명사 day 앞에는 a가 필요하다.", "오늘은 정말 아름다운 날이다 → \"What beautiful day it is today\""]
],
"parts-of-speech-patterns": [
["She sings beautiful in the school choir.", "She sings beautifully in the school choir.", "한국어의 «합창단에서 아름답게 노래한다» 구조는 그대로 옮길 수 없습니다. 영어에서는 the adverb beautifully after sings 형태를 사용합니다.", "합창단에서 아름답게 노래한다 → \"She sings beautiful in the school choir.\""],
["The baby sleeps very peaceful at night here.", "The baby sleeps very peacefully at night here.", "한국어 «아주 평화롭게 잔다»의 평화롭게는 형태가 같아 형용사 peaceful을 쓰기 쉽다.", "아기는 여기서 밤에 아주 평화롭게 잔다 → \"The baby sleeps very peaceful at night here\""]
],
"word-formation": [
["This is an usefull tool for gardeners.", "This is a useful tool for gardeners.", "«유용한 도구»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 useful with one l at the end 형태가 필요합니다.", "유용한 도구 → \"This is an usefull tool for gardeners.\""],
["Her happy is clear to everyone here.", "Her happiness is clear to everyone here.", "«그녀의 행복은 모두에게 분명하다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the noun happiness 형태가 필요합니다.", "그녀의 행복은 모두에게 분명하다 → \"Her happy is clear to everyone here.\""],
["His decision was very unresponsible and careless.", "His decision was very irresponsible and careless.", "한국어 «아주 무책임하고»의 무-를 un-으로 옮기기 쉽지만 responsible의 반대말은 irresponsible이다.", "그의 결정은 아주 무책임하고 부주의했다 → \"His decision was very unresponsible and careless\""],
["He is a famous cooker in our small town.", "He is a famous cook in our small town.", "한국어 «유명한 요리사이다»처럼 직업명에 -er을 붙이기 쉽지만 요리사는 cook 자체가 명사이다.", "그는 우리 작은 마을에서 유명한 요리사이다 → \"He is a famous cooker in our small town\""]
],
"pronouns": [
["Me and my friend went to the market.", "My friend and I went to the market.", "«나와 친구는 시장에 갔다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 I as a subject, not me 형태를 씁니다.", "나와 친구는 시장에 갔다 → \"Me and my friend went to the market.\""],
["Him is my best friend at school.", "He is my best friend at school.", "«그는 학교에서 가장 친한 친구다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 he as a subject pronoun 형태가 필요합니다.", "그는 학교에서 가장 친한 친구다 → \"Him is my best friend at school.\""],
["He hurt hisself during the soccer game yesterday.", "He hurt himself during the soccer game yesterday.", "한국어 «자기 자신을 다쳤다»의 자기 자신을 his와 self로 조립하기 쉽지만 재귀대명사는 himself이다.", "그는 어제 축구 경기 중에 자기 자신을 다쳤다 → \"He hurt hisself during the soccer game yesterday\""],
["This notebook is my, not yours at all.", "This notebook is mine, not yours at all.", "한국어 «내 것이지»는 소유격과 소유대명사를 구별하지 않아 my를 그대로 쓰기 쉽다.", "이 공책은 내 것이지 네 것이 아니다 → \"This notebook is my, not yours at all\""]
],
"determiners": [
["I have a few money in my pocket.", "I have a little money in my pocket.", "«주머니에 돈이 조금 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 a little with uncountable money 형태가 필요합니다.", "주머니에 돈이 조금 있다 → \"I have a few money in my pocket.\""],
["Each students must bring a pen to class.", "Each student must bring a pen to class.", "한국어의 «학생마다 펜을 가져와야 한다» 구조는 그대로 옮길 수 없습니다. 영어에서는 each + singular student 형태를 사용합니다.", "학생마다 펜을 가져와야 한다 → \"Each students must bring a pen to class.\""],
["Each students must bring a notebook to class.", "Each student must bring a notebook to class.", "한국어는 «각 학생들은»처럼 복수 표시가 선택적이라 each 뒤에도 students를 쓰기 쉽다.", "각 학생들은 수업에 공책을 가져와야 한다 → \"Each students must bring a notebook to class\""],
["Both of students passed the final exam easily.", "Both students passed the final exam easily.", "한국어 «두 학생 모두»에는 관사가 없어 both of 뒤의 the를 빠뜨리기 쉽다.", "두 학생 모두 기말시험에 쉽게 합격했다 → \"Both of students passed the final exam easily\""]
],
"questions": [
["Where you went last weekend?", "Where did you go last weekend?", "한국어의 «지난 주말에 어디 갔어요» 구조는 그대로 옮길 수 없습니다. 영어에서는 did you go in a past question 형태를 사용합니다.", "지난 주말에 어디 갔어요 → \"Where you went last weekend?\""],
["Why you are late for class today?", "Why are you late for class today?", "«왜 오늘 수업에 늦었어요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 why are you, with inversion 형태를 씁니다.", "왜 오늘 수업에 늦었어요 → \"Why you are late for class today?\""],
["Where you went yesterday afternoon after school?", "Where did you go yesterday afternoon after school?", "한국어 «어디에 갔어요»는 조동사가 필요 없어 did를 빠뜨리고 went를 그대로 쓰기 쉽다.", "어제 오후 학교 끝나고 어디에 갔어요? → \"Where you went yesterday afternoon after school?\""],
["Do you know where is the nearest station?", "Do you know where the nearest station is?", "한국어 «역이 어디인지 아세요»에서도 직접 의문문의 어순을 그대로 가져오기 쉽다.", "가장 가까운 역이 어디인지 아세요? → \"Do you know where is the nearest station?\""]
],
"question-tags-short-answers": [
["You like tea, isn't it?", "You like tea, don't you?", "«차를 좋아하죠»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 don't you as the tag for you like 형태가 필요합니다.", "차를 좋아하죠 → \"You like tea, isn't it?\""],
["They are ready for the trip, isn't they?", "They are ready for the trip, aren't they?", "«여행 준비가 됐죠»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 aren't they as the tag 형태가 필요합니다.", "여행 준비가 됐죠 → \"They are ready for the trip, isn't they?\""],
["You are a new student here, isn't it?", "You are a new student here, aren't you?", "한국어 «새 학생이죠»의 죠는 형태가 고정되어 있어 isn't it을 모든 문장에 붙이기 쉽다.", "당신은 여기 새 학생이죠? → \"You are a new student here, isn't it?\""]
],
"imperatives-suggestions": [
["Let's to go home now.", "Let's go home now.", "«이제 집에 가자»를 직역하면 이 실수를 하게 됩니다. 영어에서는 let's + base verb without to 형태를 씁니다.", "이제 집에 가자 → \"Let's to go home now.\""],
["Do not to touch the wet paint please.", "Do not touch the wet paint, please.", "«젖은 페인트를 만지지 마세요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 do not touch without to 형태가 필요합니다.", "젖은 페인트를 만지지 마세요 → \"Do not to touch the wet paint please.\""],
["Let's to go home together after class today.", "Let's go home together after class today.", "한국어 «같이 집에 가자»를 옮길 때 to를 넣기 쉽지만 let's 뒤에는 동사원형이 바로 온다.", "오늘 수업 끝나고 같이 집에 가자 → \"Let's to go home together after class today\""]
],
"numbers-data-language": [
["The price increased with ten percent.", "The price increased by ten percent.", "«가격이 십 퍼센트 올랐다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 increased by for the amount of change 형태가 필요합니다.", "가격이 십 퍼센트 올랐다 → \"The price increased with ten percent.\""],
["The price increased by twenty percents last year.", "The price increased by twenty percent last year.", "한국어 «이십 퍼센트 올랐다»의 퍼센트에는 복수 표시가 없어 percents라고 쓰기 쉽다.", "가격이 작년에 이십 퍼센트 올랐다 → \"The price increased by twenty percents last year\""]
],
"so-such-too-enough": [
["It was so a hot day that we stayed inside.", "It was such a hot day that we stayed inside.", "한국어의 «너무 더운 날이었다» 구조는 그대로 옮길 수 없습니다. 영어에서는 such a hot day, so hot 형태를 사용합니다.", "너무 더운 날이었다 → \"It was so a hot day that we stayed inside.\""],
["The box is too heavy for lift alone.", "The box is too heavy to lift alone.", "«혼자 들기에는 너무 무겁다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 too heavy to lift 형태가 필요합니다.", "혼자 들기에는 너무 무겁다 → \"The box is too heavy for lift alone.\""],
["He is enough old to drive a car alone.", "He is old enough to drive a car alone.", "한국어는 «충분히 나이가 들었다»처럼 부사가 앞에 와서 enough를 형용사 앞에 놓기 쉽다.", "그는 혼자 차를 운전할 만큼 충분히 나이가 들었다 → \"He is enough old to drive a car alone\""]
],
"adverbs-position": [
["She always is late for class.", "She is always late for class.", "«그녀는 항상 늦는다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 always after be: she is always 형태가 필요합니다.", "그녀는 항상 늦는다 → \"She always is late for class.\""],
["He often is busy on Monday mornings.", "He is often busy on Monday mornings.", "«월요일 아침에는 자주 바쁘다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 often after be: he is often 형태가 필요합니다.", "월요일 아침에는 자주 바쁘다 → \"He often is busy on Monday mornings.\""],
["She always is late for the morning class.", "She is always late for the morning class.", "한국어는 «항상 늦는다»처럼 부사가 동사 앞에 와서 always를 is 앞에 놓기 쉽다.", "그녀는 아침 수업에 항상 늦는다 → \"She always is late for the morning class\""]
],
"present-simple-a1": [
["He watch television every evening.", "He watches television every evening.", "«그는 매일 저녁 텔레비전을 본다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 watches with -es after he 형태를 씁니다.", "그는 매일 저녁 텔레비전을 본다 → \"He watch television every evening.\""],
["My father work in a bank near our house.", "My father works in a bank near our house.", "한국어 «은행에서 일한다»는 주어에 따라 동사 형태가 바뀌지 않아 -s를 빠뜨리기 쉽다.", "우리 아버지는 집 근처 은행에서 일한다 → \"My father work in a bank near our house\""]
],
"do-does-a1": [
["Does she likes coffee in the morning?", "Does she like coffee in the morning?", "«그녀는 아침에 커피를 좋아하나요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 does she like, with the base verb 형태가 필요합니다.", "그녀는 아침에 커피를 좋아하나요 → \"Does she likes coffee in the morning?\""]
],
"pronouns-a1": [
["This book is my, not yours.", "This book is mine, not yours.", "한국어의 «이 책은 내 것이다» 구조는 그대로 옮길 수 없습니다. 영어에서는 mine without a noun after it 형태를 사용합니다.", "이 책은 내 것이다 → \"This book is my, not yours.\""],
["Her is my best friend at school now.", "She is my best friend at school now.", "한국어 «내 가장 친한 친구이다»의 그녀는 주격과 목적격 형태가 같아 her를 주어로 쓰기 쉽다.", "그녀는 지금 학교에서 내 가장 친한 친구이다 → \"Her is my best friend at school now\""]
],
"this-that-possessive-a1": [
["These book are on the desk.", "These books are on the desk.", "«이 책들은 책상 위에 있다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 these + plural books 형태가 필요합니다.", "이 책들은 책상 위에 있다 → \"These book are on the desk.\""],
["This is my sister bag on the table.", "This is my sister's bag on the table.", "한국어 «언니의 가방이다»의 의를 빠뜨리기 쉬워 sister 뒤에 's를 붙이지 않기 쉽다.", "이것은 탁자 위에 있는 언니의 가방이다 → \"This is my sister bag on the table\""]
],
"have-got-there-is": [
["There has a shop at the corner.", "There is a shop at the corner.", "«모퉁이에 가게가 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 there is, not there has 형태를 씁니다.", "모퉁이에 가게가 있다 → \"There has a shop at the corner.\""],
["She have got a new bicycle this year.", "She has got a new bicycle this year.", "«그녀는 새 자전거가 있다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 has got with she 형태가 필요합니다.", "그녀는 새 자전거가 있다 → \"She have got a new bicycle this year.\""],
["Do you have got a pen I can borrow?", "Have you got a pen I can borrow?", "한국어 «펜이 있어요»를 옮길 때 have와 have got의 형태를 섞어 쓰기 쉽다.", "제가 빌릴 수 있는 펜이 있어요? → \"Do you have got a pen I can borrow?\""]
],
"can-a1": [
["She cans swim very fast.", "She can swim very fast.", "«그녀는 빨리 수영할 수 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 can without -s before a verb 형태가 필요합니다.", "그녀는 빨리 수영할 수 있다 → \"She cans swim very fast.\""],
["I can to ride a bicycle very well.", "I can ride a bicycle very well.", "«자전거를 잘 탈 수 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 can ride without to 형태를 씁니다.", "자전거를 잘 탈 수 있다 → \"I can to ride a bicycle very well.\""],
["She can to swim very well in the pool.", "She can swim very well in the pool.", "한국어 «수영할 수 있다»를 옮길 때 can 뒤에 to를 넣기 쉽지만 동사원형이 바로 온다.", "그녀는 수영장에서 아주 잘 수영할 수 있다 → \"She can to swim very well in the pool\""]
],
"imperatives-lets-a1": [
["Please to open the window.", "Please open the window.", "한국어의 «창문을 열어 주세요» 구조는 그대로 옮길 수 없습니다. 영어에서는 please + base verb without to 형태를 사용합니다.", "창문을 열어 주세요 → \"Please to open the window.\""],
["Let's playing soccer after school this afternoon.", "Let's play soccer after school this afternoon.", "한국어 «축구하자»를 옮길 때 활동 명사처럼 playing을 쓰기 쉽지만 let's 뒤에는 원형이 온다.", "오늘 오후 학교 끝나고 축구하자 → \"Let's playing soccer after school this afternoon\""]
],
"wh-questions-a1": [
["When you start work every morning?", "When do you start work every morning?", "«아침에 몇 시에 일을 시작해요»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 do you start in a question 형태가 필요합니다.", "아침에 몇 시에 일을 시작해요 → \"When you start work every morning?\""],
["How many years do you have now?", "How old are you now?", "한국어의 «지금 몇 살이에요» 구조는 그대로 옮길 수 없습니다. 영어에서는 how old are you for age 형태를 사용합니다.", "지금 몇 살이에요 → \"How many years do you have now?\""],
["What you are doing right now at home?", "What are you doing right now at home?", "한국어 «뭐 하고 있어요»는 어순이 그대로라 are를 주어 뒤에 두기 쉽다.", "지금 집에서 뭐 하고 있어요? → \"What you are doing right now at home?\""]
],
"now-and-next-a1": [
["I am go to school now.", "I am going to school now.", "«지금 학교에 가고 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 am going for an action now 형태를 씁니다.", "지금 학교에 가고 있다 → \"I am go to school now.\""],
["We are going to shopping this afternoon.", "We are going shopping this afternoon.", "«오늘 오후에 쇼핑하러 간다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 go shopping, without to before shopping 형태가 필요합니다.", "오늘 오후에 쇼핑하러 간다 → \"We are going to shopping this afternoon.\""],
["She going to visit us tomorrow morning early.", "She is going to visit us tomorrow morning early.", "한국어 «방문할 거예요»에는 be동사에 해당하는 말이 없어 is를 빠뜨리기 쉽다.", "그녀는 내일 아침 일찍 우리를 방문할 거예요 → \"She going to visit us tomorrow morning early\""]
],
"past-basics-a1": [
["They was at home last night.", "They were at home last night.", "«어젯밤 그들은 집에 있었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 were with they in the past 형태가 필요합니다.", "어젯밤 그들은 집에 있었다 → \"They was at home last night.\""],
["She buyed a new dress last week.", "She bought a new dress last week.", "«지난주에 새 드레스를 샀다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the irregular past bought 형태를 씁니다.", "지난주에 새 드레스를 샀다 → \"She buyed a new dress last week.\""],
["Yesterday we goed to the park together happily.", "Yesterday we went to the park together happily.", "한국어 «공원에 갔다»는 규칙적으로 과거형이 만들어져 goed라고 쓰기 쉽지만 go의 과거형은 went이다.", "어제 우리는 함께 즐겁게 공원에 갔다 → \"Yesterday we goed to the park together happily\""]
],
"the-some-any-a1": [
["I do not have some money today.", "I do not have any money today.", "한국어의 «오늘은 돈이 없다» 구조는 그대로 옮길 수 없습니다. 영어에서는 any in a negative sentence 형태를 사용합니다.", "오늘은 돈이 없다 → \"I do not have some money today.\""],
["Would you like some waters with lunch?", "Would you like some water with lunch?", "«점심과 함께 물 드릴까요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 uncountable water with some 형태가 필요합니다.", "점심과 함께 물 드릴까요 → \"Would you like some waters with lunch?\""],
["I do not have some money with me today.", "I do not have any money with me today.", "한국어 «돈이 없어요»에는 some과 any의 구별이 없어 부정문에도 some을 쓰기 쉽다.", "나는 오늘 가진 돈이 없어요 → \"I do not have some money with me today\""]
],
"would-like-a1": [
["I would like drink some water.", "I would like to drink some water.", "«물을 마시고 싶어요»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 would like to + verb 형태가 필요합니다.", "물을 마시고 싶어요 → \"I would like drink some water.\""],
["I would like a apple, please.", "I would like an apple, please.", "한국어의 «사과 하나 주세요» 구조는 그대로 옮길 수 없습니다. 영어에서는 an apple before a vowel sound 형태를 사용합니다.", "사과 하나 주세요 → \"I would like a apple, please.\""],
["I would like drinking some water please now.", "I would like to drink some water please now.", "한국어 «물을 좀 마시고 싶어요»와 like 뒤의 -ing를 섞어 would like drinking이라고 하기 쉽다.", "지금 물을 좀 마시고 싶어요 → \"I would like drinking some water please now\""]
],
"inversion-range-c2": [
["Only then I understood the problem.", "Only then did I understand the problem.", "«그제야 문제를 이해했다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 inversion after only then: did I 형태를 씁니다.", "그제야 문제를 이해했다 → \"Only then I understood the problem.\""],
["Never I have seen such a beautiful place before.", "Never have I seen such a beautiful place before.", "한국어는 «본 적이 없다»처럼 동사가 끝에 와서 Never 뒤에서도 주어와 조동사를 바꾸지 않기 쉽다.", "이렇게 아름다운 곳을 전에 본 적이 없다 → \"Never I have seen such a beautiful place before\""]
],
"information-packaging-c2": [
["It was yesterday that I have met her.", "It was yesterday that I met her.", "«어제 그녀를 만난 것이다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 past simple met in a cleft sentence 형태가 필요합니다.", "어제 그녀를 만난 것이다 → \"It was yesterday that I have met her.\""],
["It is the students who is responsible for cleaning.", "It is the students who are responsible for cleaning.", "한국어 «학생들이다»는 수에 따라 동사가 바뀌지 않아 who 뒤에 is를 쓰기 쉽다.", "청소를 맡은 것은 학생들이다 → \"It is the students who is responsible for cleaning\""]
],
"subjunctive-formal-c2": [
["Be it as it may, but we must decide.", "Be it as it may, we must decide.", "한국어의 «어쨌든» 구조는 그대로 옮길 수 없습니다. 영어에서는 be it as it may without but 형태를 사용합니다.", "어쨌든 → \"Be it as it may, but we must decide.\""],
["Long lives the king and his family forever.", "Long live the king and his family forever.", "한국어 «영원히 오래 사시기를»처럼 기원 표현에서도 lives라고 쓰기 쉽지만 고정 표현은 long live이다.", "왕과 그 가족이 영원히 오래 사시기를 → \"Long lives the king and his family forever\""]
],
"conditionals-nuance-c2": [
["Were I know the answer, I would tell you.", "Were I to know the answer, I would tell you.", "«답을 알았다면»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 were I to know in a formal condition 형태가 필요합니다.", "답을 알았다면 → \"Were I know the answer, I would tell you.\""],
["If you would have told me, I would have helped.", "If you had told me, I would have helped.", "한국어 «말해 줬더라면»의 가정 의미를 if 절에도 would로 옮기기 쉽다.", "나에게 말해 줬더라면 도와줬을 것이다 → \"If you would have told me, I would have helped\""]
],
"ellipsis-substitution-c2": [
["She can swim, and I can swim too also.", "She can swim, and I can too.", "«그녀도 나도 수영할 수 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 I can too, with the verb left out 형태를 씁니다.", "그녀도 나도 수영할 수 있다 → \"She can swim, and I can swim too also.\""],
["I lost my pen, so I bought a new ones.", "I lost my pen, so I bought a new one.", "한국어 «새 것을 샀다»는 단수 표시가 없어 ones라고 쓰기 쉽지만 하나를 대신할 때는 one이다.", "펜을 잃어버려서 새 것을 샀다 → \"I lost my pen, so I bought a new ones\""]
],
"hedging-distance-c2": [
["The author claims that the method surely works for everyone.", "The author suggests that the method may work for many people.", "«확실히 효과가 있다고 주장한다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 distanced reporting with suggests and may 형태가 필요합니다.", "확실히 효과가 있다고 주장한다 → \"The author claims that the method surely works for everyone.\""],
["The data suggests that it might could work well.", "The data suggests that it might work well.", "한국어 «잘 될 수도 있다고»의 가능성을 might와 could로 겹쳐 표현하기 쉽다.", "자료는 그것이 잘 될 수도 있다고 시사한다 → \"The data suggests that it might could work well\""]
],
"stance-irony-c2": [
["That was a bit of a disaster, really terrible.", "That was rather a disaster.", "한국어의 «꽤 큰 재앙이었다» 구조는 그대로 옮길 수 없습니다. 영어에서는 understatement with rather a disaster 형태를 사용합니다.", "꽤 큰 재앙이었다 → \"That was a bit of a disaster, really terrible.\""],
["She spoke ironical about the new policy yesterday.", "She spoke ironically about the new policy yesterday.", "한국어 «아이러니하게 말했다»의 부사 형태를 ironical로 만들기 쉽지만 부사는 ironically이다.", "그녀는 어제 새 정책에 대해 아이러니하게 말했다 → \"She spoke ironical about the new policy yesterday\""]
],
"nominal-style-c2": [
["The making of a decision was done by the team.", "The decision was made by the team.", "«팀의 결정»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the noun decision in a nominal style 형태가 필요합니다.", "팀의 결정 → \"The making of a decision was done by the team.\""],
["Implementation of policy requires careful planning and time.", "The implementation of the policy requires careful planning and time.", "한국어 «정책의 시행은»에는 관사가 없어 명사구 앞의 the를 모두 빠뜨리기 쉽다.", "정책의 시행은 신중한 계획과 시간이 필요하다 → \"Implementation of policy requires careful planning and time\""]
],
"discourse-register-c2": [
["So, the results show a clear trend overall.", "Overall, the results show a clear trend.", "«전반적으로 결과는 경향을 보여준다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 overall as a formal signpost 형태를 씁니다.", "전반적으로 결과는 경향을 보여준다 → \"So, the results show a clear trend overall.\""],
["In conclusion, I wanna thank everyone for coming today.", "In conclusion, I want to thank everyone for coming today.", "한국어 «감사하고 싶습니다»는 격식 있는 마무리라 wanna 같은 축약형과 어울리지 않는다.", "결론적으로 오늘 와 주신 모두에게 감사하고 싶습니다 → \"In conclusion, I wanna thank everyone for coming today\""]
],
"modal-aspect-c2": [
["He would to visit us every summer as a child.", "He would visit us every summer as a child.", "«어릴 때 매년 여름 우리를 방문하곤 했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 would + base verb for a past habit 형태가 필요합니다.", "어릴 때 매년 여름 우리를 방문하곤 했다 → \"He would to visit us every summer as a child.\""],
["She must have been knowing the answer.", "She must have known the answer.", "한국어의 «알고 있었을 것이다»는 진행형처럼 보이지만 know는 상태 동사라 been knowing이 아니라 known을 쓴다.", "그녀는 답을 알고 있었을 것이다 → \"She must have been knowing the answer\""]
],
"able-allowed-b1": [
["She was able to can finish the work.", "She was able to finish the work.", "한국어의 «일을 마칠 수 있었다» 구조는 그대로 옮길 수 없습니다. 영어에서는 was able to + base verb, without can 형태를 사용합니다.", "일을 마칠 수 있었다 → \"She was able to can finish the work.\""],
["Students are allowed entering the library after class.", "Students are allowed to enter the library after class.", "한국어 «들어가도 된다»에는 to에 해당하는 말이 없어 allowed 뒤에 entering을 쓰기 쉽지만 allowed to enter가 맞다.", "학생들은 수업 후 도서관에 들어가도 된다 → \"Students are allowed entering the library after class\""]
],
"adjective-order-adverbs-b1": [
["She bought a red big bag yesterday.", "She bought a big red bag yesterday.", "«큰 빨간 가방»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 size before colour: a big red bag 형태가 필요합니다.", "큰 빨간 가방 → \"She bought a red big bag yesterday.\""]
],
"adjectives-very-a1": [
["This is a car red and fast.", "This is a red, fast car.", "«빨갛고 빠른 차»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the adjective before the noun: a red car 형태를 씁니다.", "빨갛고 빠른 차 → \"This is a car red and fast.\""],
["The answer is very perfect.", "The answer is absolutely perfect.", "한국어 «아주 완벽하다»의 아주를 very로 옮기기 쉽지만 perfect는 정도 표현이 제한되어 absolutely와 어울린다.", "답이 아주 완벽하다 → \"The answer is very perfect\""]
],
"comparing-a2": [
["This book is more better than that one.", "This book is better than that one.", "«저 책보다 더 좋다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 better without more 형태가 필요합니다.", "저 책보다 더 좋다 → \"This book is more better than that one.\""],
["This bag is more cheaper than that one.", "This bag is cheaper than that one.", "한국어 «더 싸다»의 더를 more로 옮기고 cheaper까지 쓰면 비교급이 겹치므로 cheaper만 쓴다.", "이 가방이 저것보다 더 싸다 → \"This bag is more cheaper than that one\""]
],
"compound-possessive-a2": [
["The door of the car is open.", "The car door is open.", "한국어의 «차 문이 열려 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 a compound noun: the car door 형태를 사용합니다.", "차 문이 열려 있다 → \"The door of the car is open.\""],
["My sister bag is on the chair.", "My sister's bag is on the chair.", "한국어 «언니 가방이»처럼 소유격 조사를 생략할 수 있지만 영어에서는 sister's처럼 소유를 표시해야 한다.", "언니 가방이 의자 위에 있다 → \"My sister bag is on the chair\""]
],
"ing-ed-too-enough-a2": [
["The film was very bored for the children.", "The film was very boring for the children.", "«영화는 지루했다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 boring for the film, bored for people 형태가 필요합니다.", "영화는 지루했다 → \"The film was very bored for the children.\""],
["The box is enough big for the books.", "The box is big enough for the books.", "한국어 «충분히 크다»에서는 충분히가 형용사 앞에 오지만 영어 enough는 big 뒤에 온다.", "상자는 책을 넣기에 충분히 크다 → \"The box is enough big for the books\""]
],
"linking-events-a2": [
["First we ate, than we went home.", "First we ate, then we went home.", "«먼저 먹고 그다음 집에 갔다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 then for sequence, than for comparison 형태를 씁니다.", "먼저 먹고 그다음 집에 갔다 → \"First we ate, than we went home.\""],
["Before go to bed, I brush my teeth.", "Before going to bed, I brush my teeth.", "한국어 «자기 전에»는 주어 없이 동사 어간으로 연결되지만 영어 before 뒤에는 going처럼 -ing형이 필요하다.", "자기 전에 이를 닦는다 → \"Before go to bed, I brush my teeth\""]
],
"must-have-to-should-a2": [
["You must to wear a uniform at school.", "You must wear a uniform at school.", "«학교에서는 교복을 입어야 한다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 must + base verb without to 형태가 필요합니다.", "학교에서는 교복을 입어야 한다 → \"You must to wear a uniform at school.\""],
["You must to wear a seat belt.", "You must wear a seat belt.", "한국어 «매야 한다»의 해야 한다는 뜻을 must to로 옮기기 쉽지만 조동사 must 뒤에는 to 없이 wear가 온다.", "안전벨트를 매야 한다 → \"You must to wear a seat belt\""]
],
"noun-phrases-articles-b2": [
["The education is important for every child.", "Education is important for every child.", "한국어의 «교육은 중요하다» 구조는 그대로 옮길 수 없습니다. 영어에서는 no article before education in general 형태를 사용합니다.", "교육은 중요하다 → \"The education is important for every child.\""],
["The honesty is important in friendship.", "Honesty is important in friendship.", "한국어 «정직은 우정에서 중요하다»처럼 주제 조사를 붙인 추상명사를 the로 옮기기 쉽지만 일반적인 정직에는 the를 쓰지 않는다.", "정직은 우정에서 중요하다 → \"The honesty is important in friendship\""]
],
"numbers-dates-times-a1": [
["My birthday is in Monday this year.", "My birthday is on Monday this year.", "«월요일에»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 on Monday for a day 형태가 필요합니다.", "월요일에 → \"My birthday is in Monday this year.\""],
["The train leaves at three thirty o'clock.", "The train leaves at three thirty.", "한국어 «세 시 삼십 분에»의 시를 o'clock으로 옮기기 쉽지만 o'clock은 정각에만 쓴다.", "기차는 세 시 삼십 분에 떠난다 → \"The train leaves at three thirty o'clock\""]
],
"past-continuous-stative-a2": [
["I was knowing the answer at that moment.", "I knew the answer at that moment.", "«답을 알고 있었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 knew, not was knowing, for a state 형태를 씁니다.", "답을 알고 있었다 → \"I was knowing the answer at that moment.\""],
["I was knowing the answer during the test.", "I knew the answer during the test.", "한국어 «알고 있었다»는 진행형처럼 보이지만 know는 상태 동사라 was knowing이 아니라 knew를 쓴다.", "시험 중에 답을 알고 있었다 → \"I was knowing the answer during the test\""]
],
"prepositions-movement-time-a2": [
["She walked until the station quickly.", "She walked to the station quickly.", "«역까지 걸어갔다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 to for movement towards a place 형태가 필요합니다.", "역까지 걸어갔다 → \"She walked until the station quickly.\""],
["She walked to home after school.", "She walked home after school.", "한국어 «집으로 걸어갔다»의 으로를 to로 옮기기 쉽지만 home 앞에서는 to를 쓰지 않는다.", "그녀는 방과 후 집으로 걸어갔다 → \"She walked to home after school\""]
],
"sentences-word-order-a1": [
["We enjoy very much this quiet park.", "We enjoy this quiet park very much.", "한국어의 «이 조용한 공원을 아주 좋아한다» 구조는 그대로 옮길 수 없습니다. 영어에서는 the object before very much 형태를 사용합니다.", "이 조용한 공원을 아주 좋아한다 → \"We enjoy very much this quiet park.\""],
["She speaks well English in class.", "She speaks English well in class.", "한국어 «영어를 잘 말한다»는 목적어가 부사와 동사 앞에 오지만 영어는 speaks English well 순서이다.", "그녀는 수업에서 영어를 잘 말한다 → \"She speaks well English in class\""]
],
"unless-wish-b1": [
["Take an umbrella in case it will rain.", "Take an umbrella in case it rains.", "«비가 올 경우를 대비해»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the present simple after in case 형태가 필요합니다.", "비가 올 경우를 대비해 → \"Take an umbrella in case it will rain.\""],
["I wish I can speak French fluently.", "I wish I could speak French fluently.", "한국어 «말할 수 있으면 좋겠다»의 현재 능력을 can으로 옮기기 쉽지만 wish 뒤에서는 could를 쓴다.", "프랑스어를 유창하게 말할 수 있으면 좋겠다 → \"I wish I can speak French fluently\""]
],
"used-to-ever-a2": [
["Did you used to play football as a child?", "Did you use to play football as a child?", "«어릴 때 축구를 했었나요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 did you use to, with the base form 형태를 씁니다.", "어릴 때 축구를 했었나요 → \"Did you used to play football as a child?\""],
["You used to lived near the sea.", "You used to live near the sea.", "한국어 «살았었다»의 과거 뜻 때문에 lived를 쓰기 쉽지만 used to 뒤에는 live 원형이 온다.", "너는 바닷가 근처에 살았었다 → \"You used to lived near the sea\""]
],
"want-to-purpose-a2": [
["I want that you help me with this.", "I want you to help me with this.", "«도와주길 바란다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 want somebody to + verb 형태가 필요합니다.", "도와주길 바란다 → \"I want that you help me with this.\""],
["I went to the shop for buy some milk.", "I went to the shop to buy some milk.", "한국어 «사기 위해»를 for buy로 옮기기 쉽지만 목적을 나타낼 때는 to buy를 쓴다.", "우유를 사기 위해 가게에 갔다 → \"I went to the shop for buy some milk\""]
],
"will-going-to-a2": [
["Look at those clouds; it will to rain soon.", "Look at those clouds; it is going to rain soon.", "한국어의 «곧 비가 올 것 같다» 구조는 그대로 옮길 수 없습니다. 영어에서는 is going to rain for a prediction from evidence 형태를 사용합니다.", "곧 비가 올 것 같다 → \"Look at those clouds; it will to rain soon.\""],
["I going to study at home tonight.", "I am going to study at home tonight.", "한국어 «공부할 것이다»에는 be동사에 해당하는 말이 없어 am을 빠뜨리기 쉽지만 I am going to가 맞다.", "오늘 밤 집에서 공부할 것이다 → \"I going to study at home tonight\""]
],
"question-tags-a2": [
["She is your sister, isn't she is?", "She is your sister, isn't she?", "«그녀는 당신의 언니죠»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 isn't she as a short tag 형태가 필요합니다.", "그녀는 당신의 언니죠 → \"She is your sister, isn't she is?\""],
["She likes coffee, isn't she?", "She likes coffee, doesn't she?", "한국어 «그렇지»라는 확인 표현은 동사와 상관없이 쓰이지만, 영어 부가의문문은 앞 문장의 동사 likes에 맞춰 doesn't she라고 해야 한다.", "그녀는 커피를 좋아해, 그렇지 → \"She likes coffee, isn't she\""]
],
"numbers-data-a2": [
["About a half of students passed the test.", "About half of the students passed the test.", "«학생의 약 절반»를 직역하면 이 실수를 하게 됩니다. 영어에서는 half of the students, without a 형태를 씁니다.", "학생의 약 절반 → \"About a half of students passed the test.\""],
["A third of cake is left on the plate.", "A third of the cake is left on the plate.", "한국어 «삼 분의 일이»처럼 분수를 말할 때 관사를 빠뜨리기 쉽지만 특정한 케이크에는 the cake라고 한다.", "케이크의 삼 분의 일이 접시에 남아 있다 → \"A third of cake is left on the plate\""]
],
"past-perfect-continuous-b1": [
["She was tired because she had been work all day.", "She was tired because she had been working all day.", "«하루 종일 일했기 때문에»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 had been working, with -ing 형태가 필요합니다.", "하루 종일 일했기 때문에 → \"She was tired because she had been work all day.\""],
["When I arrived, she had been cook for an hour.", "When I arrived, she had been cooking for an hour.", "한국어 «요리하고 있었다»의 진행 뜻은 had been 뒤에 cooking이 와야 하며 cook 원형만으로는 부족하다.", "내가 도착했을 때 그녀는 한 시간 동안 요리하고 있었다 → \"When I arrived, she had been cook for an hour\""]
],
"deduction-present-b1": [
["He can't to be at home; the lights are off.", "He can't be at home; the lights are off.", "한국어의 «집에 있을 리가 없다» 구조는 그대로 옮길 수 없습니다. 영어에서는 can't be for a present deduction 형태를 사용합니다.", "집에 있을 리가 없다 → \"He can't to be at home; the lights are off.\""],
["He must is tired after the long walk.", "He must be tired after the long walk.", "한국어 «피곤한 것이 틀림없다»의 이다를 is로 옮기기 쉽지만 조동사 must 뒤에는 be가 온다.", "그는 긴 산책 후 피곤한 것이 틀림없다 → \"He must is tired after the long walk\""]
],
"the-places-reflexive-b1": [
["They looked at themselves in the mirror each other.", "They looked at each other in the mirror.", "«거울로 서로를 보았다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 each other for two people together 형태가 필요합니다.", "거울로 서로를 보았다 → \"They looked at themselves in the mirror each other.\""],
["I made this cake by me.", "I made this cake by myself.", "한국어 «나 혼자 만들었다»의 나를 me로 옮기기 쉽지만 혼자라는 뜻은 by myself로 표현한다.", "이 케이크를 나 혼자 만들었다 → \"I made this cake by me\""]
],
"indirect-questions-b1": [
["Can you tell me where is the station?", "Can you tell me where the station is?", "«역이 어디인가요»를 직역하면 이 실수를 하게 됩니다. 영어에서는 where the station is in an indirect question 형태를 씁니다.", "역이 어디인가요 → \"Can you tell me where is the station?\""],
["Could you tell me where is the station?", "Could you tell me where the station is?", "한국어 «역이 어디인지»는 동사가 뒤에 오지만 간접 의문문에서는 where the station is 순서가 맞다.", "역이 어디인지 알려 주시겠어요 → \"Could you tell me where is the station?\""]
],
"verb-ing-to-meaning-b2": [
["I stopped to smoke last year for my health.", "I stopped smoking last year for my health.", "«작년에 담배를 끊었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 stop smoking for quitting a habit 형태가 필요합니다.", "작년에 담배를 끊었다 → \"I stopped to smoke last year for my health.\""],
["I regret to tell you the news yesterday.", "I regret telling you the news yesterday.", "한국어 «말한 것을 후회한다»는 이미 한 일을 후회하므로 regret to tell이 아니라 regret telling을 쓴다.", "어제 그 소식을 말한 것을 후회한다 → \"I regret to tell you the news yesterday\""]
],
"cleft-sentences-b2": [
["What I need it is some rest and quiet.", "What I need is some rest and quiet.", "한국어의 «내게 필요한 것은 휴식이다» 구조는 그대로 옮길 수 없습니다. 영어에서는 a what-cleft with is 형태를 사용합니다.", "내게 필요한 것은 휴식이다 → \"What I need it is some rest and quiet.\""],
["What I want are a quiet room.", "What I want is a quiet room.", "한국어 «내가 원하는 것은»은 하나의 내용을 가리키므로 what절 뒤에는 are가 아니라 is가 온다.", "내가 원하는 것은 조용한 방이다 → \"What I want are a quiet room\""]
],
"tense-nuance-c1": [
["I was wondering if you can help me tomorrow.", "I was wondering if you could help me tomorrow.", "«도와주실 수 있을지 궁금해서요»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 could for a polite request 형태가 필요합니다.", "도와주실 수 있을지 궁금해서요 → \"I was wondering if you can help me tomorrow.\""],
["If I would have more time, I would travel.", "If I had more time, I would travel.", "한국어 «시간이 더 있다면»의 가정을 would로 옮기기 쉽지만 if절에서는 had를 쓰고 would는 주절에 둔다.", "시간이 더 있다면 여행을 할 텐데 → \"If I would have more time, I would travel\""]
],
"register-phrasal-idiom-c1": [
["We need to put off the meeting until Friday.", "We need to postpone the meeting until Friday.", "«회의를 연기해야 한다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 formal postpone in a formal text 형태를 씁니다.", "회의를 연기해야 한다 → \"We need to put off the meeting until Friday.\""],
["They carried out a research on sleep.", "They carried out research on sleep.", "한국어 «연구를 수행했다»의 연구를 셀 수 있는 명사로 옮기기 쉽지만 research 앞에는 a를 쓰지 않는다.", "그들은 수면에 대한 연구를 수행했다 → \"They carried out a research on sleep\""]
],
"quantity-adjective-comparison-c1": [
["There is a great deal of people at the market.", "There are a great many people at the market.", "«시장에 사람이 아주 많다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 a great many with countable people 형태가 필요합니다.", "시장에 사람이 아주 많다 → \"There is a great deal of people at the market.\""],
["She has much more books than her brother.", "She has many more books than her brother.", "한국어 «훨씬 더 많은 책을»에서는 많은의 정도를 much로 옮기기 쉽지만, 셀 수 있는 books 앞에서는 many more라고 해야 한다.", "그녀는 오빠보다 훨씬 더 많은 책을 가지고 있다 → \"She has much more books than her brother\""]
],
"noun-clause-summary-c1": [
["What he said it surprised everyone in the room.", "What he said surprised everyone in the room.", "한국어의 «그가 한 말은 모두를 놀라게 했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 a what-clause as subject without it 형태를 사용합니다.", "그가 한 말은 모두를 놀라게 했다 → \"What he said it surprised everyone in the room.\""],
["Whether will she come is still uncertain.", "Whether she will come is still uncertain.", "한국어 «그녀가 올지는»처럼 동사가 절 끝에 오지만 영어 명사절은 whether she will come 순서이다.", "그녀가 올지는 아직 확실하지 않다 → \"Whether will she come is still uncertain\""]
],
"ellipsis-punctuation-parallel-c1": [
["The course is useful, practical and it is cheap.", "The course is useful, practical and cheap.", "«유용하고 실용적이며 저렴하다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 parallel adjectives without repeating it is 형태가 필요합니다.", "유용하고 실용적이며 저렴하다 → \"The course is useful, practical and it is cheap.\""],
["She likes reading, swimming, and to cook on weekends.", "She likes reading, swimming, and cooking on weekends.", "한국어 «읽기와 수영과 요리하기를»는 명사형으로 나열되지만 영어에서는 reading, swimming, cooking처럼 형태를 맞춰야 한다.", "그녀는 주말에 읽기와 수영과 요리하기를 좋아한다 → \"She likes reading, swimming, and to cook on weekends\""]
],
"narrative-voice-c2": [
["She opened the door and suddenly she is seeing a stranger.", "She opened the door and suddenly saw a stranger.", "«문을 열자 낯선 사람이 있었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 past simple saw in a past narrative 형태를 씁니다.", "문을 열자 낯선 사람이 있었다 → \"She opened the door and suddenly she is seeing a stranger.\""],
["Yesterday he walks into the room and smiled at everyone.", "Yesterday he walked into the room and smiled at everyone.", "한국어 «방에 들어와서 모두에게 미소 지었다»는 마지막 동사에만 과거가 표시되지만 영어는 walked와 smiled 모두 과거형이어야 한다.", "어제 그는 방에 들어와서 모두에게 미소 지었다 → \"Yesterday he walks into the room and smiled at everyone\""]
],
"articles-generic-names-c2": [
["He goes to the university every day as a student.", "He goes to university every day as a student.", "«학생으로 매일 대학교에 간다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 go to university for its main purpose, without the 형태가 필요합니다.", "학생으로 매일 대학교에 간다 → \"He goes to the university every day as a student.\""],
["She plays the soccer every Sunday.", "She plays soccer every Sunday.", "한국어 «축구를 한다»의 목적어에 the를 붙이기 쉽지만 운동 이름 앞에는 보통 the를 쓰지 않는다.", "그녀는 매주 일요일 축구를 한다 → \"She plays the soccer every Sunday\""]
],
"literary-relative-comparison-c2": [
["She is as brave like a lion in danger.", "She is as brave as a lion in danger.", "한국어의 «사자처럼 용감하다» 구조는 그대로 옮길 수 없습니다. 영어에서는 as brave as, not as brave like 형태를 사용합니다.", "사자처럼 용감하다 → \"She is as brave like a lion in danger.\""],
["The book which I read it last night was moving.", "The book which I read last night was moving.", "한국어 «내가 읽은 책은»처럼 관계절의 목적어가 비어 있지만 영어로 옮길 때 it를 다시 쓰면 중복된다.", "어젯밤 내가 읽은 책은 감동적이었다 → \"The book which I read it last night was moving\""]
],
"rhetoric-style-ambiguity-c2": [
["The old men and women left the hall early.", "The old men and the women left the hall early.", "«노인 남성과 여성»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the women to avoid ambiguity 형태가 필요합니다.", "노인 남성과 여성 → \"The old men and women left the hall early.\""]
],
"word-formation-creative-c2": [
["This is a very unpossible task for one person.", "This is a very impossible task for one person.", "«불가능한 일»를 직역하면 이 실수를 하게 됩니다. 영어에서는 impossible with im-, not un- 형태를 씁니다.", "불가능한 일 → \"This is a very unpossible task for one person.\""],
["His unresponsibility surprised the team.", "His irresponsibility surprised the team.", "한국어 «무책임함에»의 무를 un으로 옮기기 쉽지만 이 단어의 부정 접두사는 ir이다.", "그의 무책임함에 팀이 놀랐다 → \"His unresponsibility surprised the team\""]
],
"precision-genre-c2": [
["The results were quite extremely significant.", "The results were extremely significant.", "«매우 유의미했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 extremely significant without quite 형태가 필요합니다.", "매우 유의미했다 → \"The results were quite extremely significant.\""],
["This method is very better than the old one.", "This method is much better than the old one.", "한국어 «훨씬 더 좋다»의 강조를 very로 옮기기 쉽지만 비교급 better 앞에는 much를 쓴다.", "이 방법이 옛 방법보다 훨씬 더 좋다 → \"This method is very better than the old one\""]
],
"countable-uncountable": [
["How many money do you need for lunch?", "How much money do you need for lunch?", "한국어의 «점심에 돈이 얼마나 필요해요» 구조는 그대로 옮길 수 없습니다. 영어에서는 how much with uncountable money 형태를 사용합니다.", "점심에 돈이 얼마나 필요해요 → \"How many money do you need for lunch?\""],
["I need two breads for dinner tonight.", "I need some bread for dinner tonight.", "«저녁에 빵 두 개가 필요하다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 uncountable bread with some 형태가 필요합니다.", "저녁에 빵 두 개가 필요하다 → \"I need two breads for dinner tonight.\""],
["She gave me many advices yesterday.", "She gave me much advice yesterday.", "«많은 조언을»처럼 조언은 셀 수 있는 것처럼 느껴지지만 advice는 셀 수 없는 명사라 복수형이나 many와 함께 쓰지 않는다.", "그녀는 어제 나에게 많은 조언을 해 주었다 → \"She gave me many advices yesterday\""],
["We bought a furniture for the room.", "We bought a piece of furniture for the room.", "«가구를»는 한국어로 하나씩 셀 수 있지만 furniture는 셀 수 없는 명사라 a furniture라고 하지 않는다.", "우리는 방에 놓을 가구를 하나 샀다 → \"We bought a furniture for the room\""]
],
"adjectives-adverbs": [
["He drives very careful on wet roads.", "He drives very carefully on wet roads.", "«조심스럽게 운전한다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the adverb carefully after drives 형태가 필요합니다.", "조심스럽게 운전한다 → \"He drives very careful on wet roads.\""],
["The soup tastes deliciously tonight.", "The soup tastes delicious tonight.", "«오늘 밤 수프가 맛있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 delicious after tastes, a linking verb 형태가 필요합니다.", "오늘 밤 수프가 맛있다 → \"The soup tastes deliciously tonight.\""],
["She sings beautiful in the shower.", "She sings beautifully in the shower.", "«아름답게»는 동사를 꾸미는 부사라서 형용사 beautiful이 아니라 beautifully를 써야 한다.", "그녀는 샤워하면서 아름답게 노래한다 → \"She sings beautiful in the shower\""],
["The baby slept quiet all night.", "The baby slept quietly all night.", "«조용히»처럼 동작의 방식을 말할 때는 형용사 quiet이 아니라 부사 quietly가 필요하다.", "아기는 밤새 조용히 잤다 → \"The baby slept quiet all night\""]
],
"comparatives-superlatives": [
["This road is more narrow than that one.", "This road is narrower than that one.", "«저 길보다 더 좁다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 narrower for a short adjective 형태를 씁니다.", "저 길보다 더 좁다 → \"This road is more narrow than that one.\""],
["He is the most tallest boy in class.", "He is the tallest boy in class.", "«반에서 가장 키 큰 남자아이»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 the tallest without most 형태가 필요합니다.", "반에서 가장 키 큰 남자아이 → \"He is the most tallest boy in class.\""],
["He runs more faster than his friend.", "He runs faster than his friend.", "한국어 «더 빨리 달린다»의 더를 more로 옮겨 faster 앞에 다시 넣기 쉽지만, 비교급 faster 자체에 이미 더의 뜻이 들어 있다.", "그는 친구보다 더 빨리 달린다 → \"He runs more faster than his friend\""],
["She is the most tallest girl here.", "She is the tallest girl here.", "«가장 키가 큰»의 가장을 옮겨 most를 넣기 쉽지만 tallest 자체가 최상급이라 most와 함께 쓰지 않는다.", "그녀는 여기서 가장 키가 큰 소녀이다 → \"She is the most tallest girl here\""]
],
"prepositions": [
["We arrived in the station very late.", "We arrived at the station very late.", "«역에 늦게 도착했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 arrive at a station 형태가 필요합니다.", "역에 늦게 도착했다 → \"We arrived in the station very late.\""],
["She is interested on modern art and music.", "She is interested in modern art and music.", "«현대 미술에 관심이 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 interested in, not interested on 형태를 씁니다.", "현대 미술에 관심이 있다 → \"She is interested on modern art and music.\""],
["We arrived to the station early.", "We arrived at the station early.", "«역에»의 에를 to로 옮기기 쉽지만 arrive 뒤의 장소에는 at을 쓴다.", "우리는 역에 일찍 도착했다 → \"We arrived to the station early\""],
["I am interested about learning languages.", "I am interested in learning languages.", "«관심이 있다» 앞의 에를 about으로 옮기기 쉽지만 interested 뒤에는 in을 쓴다.", "나는 언어를 배우는 것에 관심이 있다 → \"I am interested about learning languages\""]
],
"relative-clauses": [
["The man which called me is my uncle.", "The man who called me is my uncle.", "한국어의 «나에게 전화한 남자» 구조는 그대로 옮길 수 없습니다. 영어에서는 who for a person in a relative clause 형태를 사용합니다.", "나에게 전화한 남자 → \"The man which called me is my uncle.\""],
["The book who I bought is very interesting.", "The book that I bought is very interesting.", "한국어의 «내가 산 책» 구조는 그대로 옮길 수 없습니다. 영어에서는 that or which for a thing 형태를 사용합니다.", "내가 산 책 → \"The book who I bought is very interesting.\""],
["The book which I bought it yesterday is interesting.", "The book which I bought yesterday is interesting.", "한국어 «내가 어제 산 책은»을 영어로 옮길 때 원래 문장의 목적어 it을 남기기 쉽지만 which가 이미 그 역할을 하므로 it을 빼야 한다.", "내가 어제 산 책은 재미있다 → \"The book which I bought it yesterday is interesting\""],
["The woman which teaches us is kind.", "The woman who teaches us is kind.", "한국어 «가르치는»에는 who와 which의 구별이 없어서 사람을 말할 때도 which를 쓰기 쉽다.", "우리를 가르치는 여자는 친절하다 → \"The woman which teaches us is kind\""]
],
"noun-clauses": [
["I do not know what does he want.", "I do not know what he wants.", "«그가 무엇을 원하는지 모른다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 what he wants in a noun clause 형태가 필요합니다.", "그가 무엇을 원하는지 모른다 → \"I do not know what does he want.\""],
["I wonder what does he want for lunch.", "I wonder what he wants for lunch.", "한국어 «무엇을 원하는지»는 의문문의 어순을 그대로 유지하지만, 영어 명사절에서는 what he wants처럼 주어가 동사보다 앞에 온다.", "나는 그가 점심으로 무엇을 원하는지 궁금하다 → \"I wonder what does he want for lunch\""]
],
"adverbial-clauses": [
["When she will arrive, we will start dinner.", "When she arrives, we will start dinner.", "«그녀가 도착하면 저녁을 시작하겠다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 the present simple after when for the future 형태를 씁니다.", "그녀가 도착하면 저녁을 시작하겠다 → \"When she will arrive, we will start dinner.\""],
["I will wait here until you will come back.", "I will wait here until you come back.", "«돌아올 때까지»에는 미래의 뜻이 들어 있어 will을 넣기 쉽지만 until 뒤의 시간절에서는 현재형 come을 쓴다.", "네가 돌아올 때까지 여기서 기다릴게 → \"I will wait here until you will come back\""]
],
"complex-sentences": [
["Although the room was small, but it was bright.", "Although the room was small, it was bright.", "«방은 작았지만»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 although without but 형태가 필요합니다.", "방은 작았지만 → \"Although the room was small, but it was bright.\""],
["Not only she speaks clearly, but she also writes well.", "Not only does she speak clearly, but she also writes well.", "«뿐만 아니라»로 시작해도 한국어 어순은 그대로라서 Not only 뒤에서 does she로 도치해야 한다는 점을 놓치기 쉽다.", "그녀는 말을 잘할 뿐만 아니라 글도 잘 쓴다 → \"Not only she speaks clearly, but she also writes well\""]
],
"inversion-cleft": [
["Rarely she visits her family in the village.", "Rarely does she visit her family in the village.", "한국어의 «그녀는 가족을 거의 방문하지 않는다» 구조는 그대로 옮길 수 없습니다. 영어에서는 inversion after rarely: does she visit 형태를 사용합니다.", "그녀는 가족을 거의 방문하지 않는다 → \"Rarely she visits her family in the village.\""],
["Never I have seen such a beautiful garden.", "Never have I seen such a beautiful garden.", "«본 적이 없다»처럼 한국어는 주어와 동사의 순서를 바꾸지 않아서 Never 뒤의 have I 도치를 빠뜨리기 쉽다.", "나는 이렇게 아름다운 정원을 한 번도 본 적이 없다 → \"Never I have seen such a beautiful garden\""]
],
"be-am-is-are": [
["She a kind teacher at our school.", "She is a kind teacher at our school.", "«그녀는 친절한 선생님이다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 is before a noun phrase 형태가 필요합니다.", "그녀는 친절한 선생님이다 → \"She a kind teacher at our school.\""],
["They is my close friends.", "They are my close friends.", "«친구들이다»의 이다는 주어에 따라 변하지 않아서 복수 주어 they 뒤에도 is를 쓰기 쉽다.", "그들은 내 친한 친구들이다 → \"They is my close friends\""]
],
"a-an-plurals": [
["I ate an banana for breakfast today.", "I ate a banana for breakfast today.", "«아침에 바나나를 먹었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 a banana, an before a vowel sound 형태를 씁니다.", "아침에 바나나를 먹었다 → \"I ate an banana for breakfast today.\""],
["She ate a apple after lunch.", "She ate an apple after lunch.", "«사과를 하나»에는 a와 an의 구별이 없어서 모음 소리로 시작하는 apple 앞에도 a를 쓰기 쉽다.", "그녀는 점심 후에 사과를 하나 먹었다 → \"She ate a apple after lunch\""]
],
"prepositions-time-place-basic": [
["The cat is in the table near the window.", "The cat is on the table near the window.", "«고양이가 탁자 위에 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 on the table for a surface 형태가 필요합니다.", "고양이가 탁자 위에 있다 → \"The cat is in the table near the window.\""],
["The cat is under of the table.", "The cat is under the table.", "«아래에»를 단어별로 옮기면 of를 넣기 쉽지만 영어 under는 그 자체로 전치사라 of가 필요 없다.", "고양이는 탁자 아래에 있다 → \"The cat is under of the table\""]
],
"present-continuous": [
["She are cooking dinner in the kitchen now.", "She is cooking dinner in the kitchen now.", "한국어의 «그녀는 지금 부엌에서 요리하고 있다» 구조는 그대로 옮길 수 없습니다. 영어에서는 is cooking with she 형태를 사용합니다.", "그녀는 지금 부엌에서 요리하고 있다 → \"She are cooking dinner in the kitchen now.\""],
["Look, the baby is sleep now.", "Look, the baby is sleeping now.", "«아기가 지금 자고 있다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 is sleeping for an action now 형태가 필요합니다.", "아기가 지금 자고 있다 → \"Look, the baby is sleep now.\""],
["I am study English right now.", "I am studying English right now.", "«공부하고 있다»를 옮길 때 am 뒤에 원형 study를 두기 쉽지만 진행형에는 studying이 필요하다.", "나는 지금 영어를 공부하고 있다 → \"I am study English right now\""]
],
"present-perfect": [
["I have just finished my homework yesterday.", "I finished my homework yesterday.", "«어제 숙제를 마쳤다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 past simple finished with yesterday 형태가 필요합니다.", "어제 숙제를 마쳤다 → \"I have just finished my homework yesterday.\""],
["She has went home already this evening.", "She has gone home already this evening.", "«그녀는 이미 집에 갔다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 has gone, with the past participle 형태가 필요합니다.", "그녀는 이미 집에 갔다 → \"She has went home already this evening.\""],
["I have seen that movie yesterday.", "I saw that movie yesterday.", "«어제 그 영화를 봤다»처럼 과거의 일을 말할 때 have seen을 쓰기 쉽지만 yesterday가 있으면 단순과거 saw를 써야 한다.", "나는 어제 그 영화를 봤다 → \"I have seen that movie yesterday\""],
["She has went to the market already.", "She has gone to the market already.", "«갔다»는 하나의 형태라서 has 뒤에도 went를 쓰기 쉽지만 현재완료에는 과거분사 gone이 필요하다.", "그녀는 이미 시장에 갔다 → \"She has went to the market already\""]
],
"present-perfect-continuous": [
["It has been rain since this morning.", "It has been raining since this morning.", "«오늘 아침부터 비가 오고 있다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 has been raining, with -ing 형태를 씁니다.", "오늘 아침부터 비가 오고 있다 → \"It has been rain since this morning.\""],
["She is waiting here since noon.", "She has been waiting here since noon.", "«기다리고 있다»를 현재진행으로 옮기기 쉽지만 since noon처럼 시작점이 있으면 has been waiting을 써야 한다.", "그녀는 낮부터 여기서 기다리고 있다 → \"She is waiting here since noon\""]
],
"past-simple": [
["Did you went to school yesterday?", "Did you go to school yesterday?", "«어제 학교에 갔어요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 did you go, with the base verb 형태가 필요합니다.", "어제 학교에 갔어요 → \"Did you went to school yesterday?\""],
["We goed to the park last Sunday.", "We went to the park last Sunday.", "한국어의 «지난 일요일에 공원에 갔다» 구조는 그대로 옮길 수 없습니다. 영어에서는 the irregular past went 형태를 사용합니다.", "지난 일요일에 공원에 갔다 → \"We goed to the park last Sunday.\""],
["We was happy at the party last night.", "We were happy at the party last night.", "«행복했다»는 주어의 수에 따라 변하지 않아서 we 뒤에도 was를 쓰기 쉽다.", "우리는 어젯밤 파티에서 행복했다 → \"We was happy at the party last night\""]
],
"past-continuous": [
["While I cooked, the phone rang loudly.", "While I was cooking, the phone rang loudly.", "한국어의 «요리하는 동안 전화가 울렸다» 구조는 그대로 옮길 수 없습니다. 영어에서는 was cooking for a background action 형태를 사용합니다.", "요리하는 동안 전화가 울렸다 → \"While I cooked, the phone rang loudly.\""],
["While I was walk home, it started to rain.", "While I was walking home, it started to rain.", "«걸어가는 동안»을 옮길 때 was 뒤에 원형 walk를 두기 쉽지만 과거진행형에는 walking이 필요하다.", "내가 집으로 걸어가는 동안 비가 오기 시작했다 → \"While I was walk home, it started to rain\""]
],
"past-perfect": [
["When we arrived, the film already started.", "When we arrived, the film had already started.", "«영화는 이미 시작했었다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 had already started for the earlier action 형태가 필요합니다.", "영화는 이미 시작했었다 → \"When we arrived, the film already started.\""],
["The train had leave before we arrived.", "The train had left before we arrived.", "«떠났다»는 하나의 형태라서 had 뒤에도 leave를 두기 쉽지만 과거완료에는 과거분사 left가 필요하다.", "우리가 도착하기 전에 기차는 떠났다 → \"The train had leave before we arrived\""]
],
"past-perfect-continuous": [
["His eyes were red because he had been cry.", "His eyes were red because he had been crying.", "«울었기 때문에 눈이 빨갰다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 had been crying, with -ing 형태를 씁니다.", "울었기 때문에 눈이 빨갰다 → \"His eyes were red because he had been cry.\""],
["He had been work all day before dinner.", "He had been working all day before dinner.", "«일하고 있었다»를 옮길 때 had been 뒤에 원형 work를 두기 쉽지만 이 형태에는 working이 필요하다.", "그는 저녁 식사 전에 하루 종일 일하고 있었다 → \"He had been work all day before dinner\""]
],
"future-forms": [
["I am going visit my aunt tomorrow.", "I am going to visit my aunt tomorrow.", "«내일 이모를 방문할 예정이다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 going to visit for a plan 형태가 필요합니다.", "내일 이모를 방문할 예정이다 → \"I am going visit my aunt tomorrow.\""],
["They will to come tomorrow morning early.", "They will come tomorrow morning early.", "«내일 아침 일찍 올 것이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 will come without to 형태를 씁니다.", "내일 아침 일찍 올 것이다 → \"They will to come tomorrow morning early.\""],
["I will to call you tomorrow morning.", "I will call you tomorrow morning.", "«전화할 것이다»를 옮길 때 will 뒤에 to를 넣기 쉽지만 will 뒤에는 동사원형만 온다.", "나는 내일 아침에 너에게 전화할 것이다 → \"I will to call you tomorrow morning\""],
["She is go to visit her grandmother tomorrow.", "She is going to visit her grandmother tomorrow.", "«방문할 예정이다»를 옮길 때 is go to로 쓰기 쉽지만 예정된 미래에는 is going to를 써야 한다.", "그녀는 내일 할머니를 방문할 예정이다 → \"She is go to visit her grandmother tomorrow\""]
],
"future-continuous-perfect": [
["By this time tomorrow, we will finish the test.", "By this time tomorrow, we will have finished the test.", "한국어의 «내일 이맘때쯤 끝냈을 것이다» 구조는 그대로 옮길 수 없습니다. 영어에서는 will have finished by a future time 형태를 사용합니다.", "내일 이맘때쯤 끝냈을 것이다 → \"By this time tomorrow, we will finish the test.\""],
["By tomorrow evening, I will have finish the report.", "By tomorrow evening, I will have finished the report.", "«끝낼 것이다»는 하나의 형태라서 will have 뒤에도 finish를 두기 쉽지만 미래완료에는 과거분사 finished가 필요하다.", "내일 저녁까지 나는 보고서를 끝낼 것이다 → \"By tomorrow evening, I will have finish the report\""]
],
"used-to-would": [
["I am used to wake up early every day.", "I am used to waking up early every day.", "«일찍 일어나는 데 익숙하다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 be used to + -ing 형태가 필요합니다.", "일찍 일어나는 데 익숙하다 → \"I am used to wake up early every day.\""],
["I am used to wake up early now.", "I am used to waking up early now.", "«익숙하다» 앞의 동작을 원형으로 옮기기 쉽지만 be used to 뒤에는 waking처럼 동명사가 온다.", "나는 이제 일찍 일어나는 것에 익숙하다 → \"I am used to wake up early now\""]
],
"stative-dynamic": [
["I am needing a new notebook for class.", "I need a new notebook for class.", "«새 공책이 필요하다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 need in the simple form for a state 형태를 씁니다.", "새 공책이 필요하다 → \"I am needing a new notebook for class.\""],
["I am knowing the answer now.", "I know the answer now.", "«알고 있다»는 진행형처럼 보여서 am knowing이라고 하기 쉽지만 know는 상태동사라 현재형 know를 쓴다.", "나는 지금 답을 알고 있다 → \"I am knowing the answer now\""]
],
"tenses-ielts": [
["In the past, people have travelled by horse.", "In the past, people travelled by horse.", "«과거에는 사람들이 말을 타고 여행했다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 past simple travelled for a finished past 형태가 필요합니다.", "과거에는 사람들이 말을 타고 여행했다 → \"In the past, people have travelled by horse.\""],
["The chart shows that prices increased since last year.", "The chart shows that prices have increased since last year.", "«증가했음을»처럼 과거로 옮기기 쉽지만 since last year가 있으면 현재완료 have increased를 써야 한다.", "도표는 지난해 이후 가격이 증가했음을 보여 준다 → \"The chart shows that prices increased since last year\""]
],
"modals-ability-permission": [
["Can I to open the window, please?", "Can I open the window, please?", "한국어의 «창문을 열어도 될까요» 구조는 그대로 옮길 수 없습니다. 영어에서는 can I open, without to 형태를 사용합니다.", "창문을 열어도 될까요 → \"Can I to open the window, please?\""],
["He could to speak three languages fluently.", "He could speak three languages fluently.", "«세 가지 언어를 말할 수 있었다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 could speak without to 형태가 필요합니다.", "세 가지 언어를 말할 수 있었다 → \"He could to speak three languages fluently.\""],
["He can speaks English very well.", "He can speak English very well.", "한국어 «말할 수 있다»에서는 동사 형태가 주어에 따라 바뀌지 않아 can 뒤에도 speaks를 쓰기 쉽지만, 조동사 뒤에는 원형 speak가 온다.", "그는 영어를 아주 잘 말할 수 있다 → \"He can speaks English very well\""]
],
"modals-obligation-advice": [
["You should to see a doctor soon.", "You should see a doctor soon.", "«곧 병원에 가 보는 게 좋겠다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 should + base verb without to 형태가 필요합니다.", "곧 병원에 가 보는 게 좋겠다 → \"You should to see a doctor soon.\""],
["She ought study harder for the exam.", "She ought to study harder for the exam.", "«공부해야 한다»에는 to가 없어서 ought 뒤의 to를 빠뜨리기 쉽다.", "그녀는 시험을 위해 더 열심히 공부해야 한다 → \"She ought study harder for the exam\""]
],
"modals-deduction": [
["She must to be at home; her car is here.", "She must be at home; her car is here.", "«집에 있을 것이다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 must be for a deduction 형태를 씁니다.", "집에 있을 것이다 → \"She must to be at home; her car is here.\""],
["He must forgot his bag at school.", "He must have forgotten his bag at school.", "«두고 온 게 틀림없다»는 과거의 추측이라서 must 뒤에 forgot를 두지 말고 must have forgotten이라고 해야 한다.", "그는 학교에 가방을 두고 온 게 틀림없다 → \"He must forgot his bag at school\""]
],
"passive-voice": [
["The bridge built two years ago near the town.", "The bridge was built two years ago near the town.", "«다리는 이 년 전에 지어졌다»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 was built in the passive 형태가 필요합니다.", "다리는 이 년 전에 지어졌다 → \"The bridge built two years ago near the town.\""],
["English is speak in many countries today.", "English is spoken in many countries today.", "한국어의 «영어는 많은 나라에서 사용된다» 구조는 그대로 옮길 수 없습니다. 영어에서는 is spoken in the passive 형태를 사용합니다.", "영어는 많은 나라에서 사용된다 → \"English is speak in many countries today.\""],
["This bridge was build many years ago.", "This bridge was built many years ago.", "«지어졌다»는 하나의 형태라서 was 뒤에도 build를 두기 쉽지만 수동태에는 과거분사 built가 필요하다.", "이 다리는 오래전에 지어졌다 → \"This bridge was build many years ago\""],
["The letter sent yesterday morning.", "The letter was sent yesterday morning.", "«보내졌다»를 옮길 때 be동사를 빠뜨리기 쉽지만 영어 수동태에는 was sent처럼 was가 필요하다.", "그 편지는 어제 아침에 보내졌다 → \"The letter sent yesterday morning\""]
],
"passive-reporting-causative": [
["I had my hair to cut yesterday.", "I had my hair cut yesterday.", "한국어의 «어제 머리를 잘랐다» 구조는 그대로 옮길 수 없습니다. 영어에서는 have something done: had my hair cut 형태를 사용합니다.", "어제 머리를 잘랐다 → \"I had my hair to cut yesterday.\""],
["He is said that he is very honest.", "It is said that he is very honest.", "«정직하다고 한다»의 주어를 그대로 옮기기 쉽지만 영어에서는 It is said that으로 시작하거나 to부정사를 써야 한다.", "그는 아주 정직하다고 한다 → \"He is said that he is very honest\""]
],
"conditionals-0-1": [
["If it rains tomorrow, we stay at home.", "If it rains tomorrow, we will stay at home.", "«내일 비가 오면 집에 있겠다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 will stay in a first conditional 형태가 필요합니다.", "내일 비가 오면 집에 있겠다 → \"If it rains tomorrow, we stay at home.\""],
["If you heat ice, it will melts quickly.", "If you heat ice, it melts quickly.", "«얼음을 가열하면 녹는다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 it melts in a zero conditional 형태가 필요합니다.", "얼음을 가열하면 녹는다 → \"If you heat ice, it will melts quickly.\""]
],
"conditionals-2-3": [
["If I was rich, I would travel the world.", "If I were rich, I would travel the world.", "«부자라면»를 직역하면 이 실수를 하게 됩니다. 영어에서는 were in a second conditional 형태를 씁니다.", "부자라면 → \"If I was rich, I would travel the world.\""],
["If she were here now, she will help us.", "If she were here now, she would help us.", "한국어 «여기 있다면»은 현재 사실과 반대되는 가정이라 will이 아니라 would를 써야 한다는 점을 놓치기 쉽다.", "그녀가 지금 여기 있다면 우리를 도와줄 텐데 → \"If she were here now, she will help us\""],
["If she had studied harder, she would pass the exam yesterday.", "If she had studied harder, she would have passed the exam yesterday.", "«합격했을 것이다»는 과거의 결과라서 would pass가 아니라 would have passed라고 해야 한다.", "그녀가 더 열심히 공부했더라면 어제 시험에 합격했을 것이다 → \"If she had studied harder, she would pass the exam yesterday\""]
],
"mixed-conditionals-wish": [
["I wish I did not ate so much last night.", "I wish I had not eaten so much last night.", "«그렇게 많이 먹지 않았으면 좋았을 텐데»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 had not eaten for a past regret 형태가 필요합니다.", "그렇게 많이 먹지 않았으면 좋았을 텐데 → \"I wish I did not ate so much last night.\""],
["I wish I have a bigger room now.", "I wish I had a bigger room now.", "한국어 «더 큰 방이 있으면»은 현재와 반대되는 바람이라 have가 아니라 과거형 had를 써서 비현실을 나타내야 한다.", "지금 더 큰 방이 있으면 좋겠다 → \"I wish I have a bigger room now\""]
],
"reported-speech": [
["He told that he was tired.", "He said that he was tired.", "한국어의 «피곤하다고 말했다» 구조는 그대로 옮길 수 없습니다. 영어에서는 said that, told somebody that 형태를 사용합니다.", "피곤하다고 말했다 → \"He told that he was tired.\""],
["She asked me where was I going then.", "She asked me where I was going then.", "«어디 가는지 물었다»를 직역하면 이 실수를 하게 됩니다. 영어에서는 where I was going in reported speech 형태를 씁니다.", "어디 가는지 물었다 → \"She asked me where was I going then.\""],
["He told to me that he was tired.", "He told me that he was tired.", "«나에게»의 에게를 to로 옮기기 쉽지만 tell 뒤에는 목적어가 바로 와서 told me라고 한다.", "그는 나에게 피곤하다고 말했다 → \"He told to me that he was tired\""],
["She asked where did I live.", "She asked where I lived.", "«어디 사는지»를 의문문 어순으로 옮기기 쉽지만 간접의문문에서는 where I lived처럼 주어가 동사 앞에 온다.", "그녀는 내가 어디 사는지 물었다 → \"She asked where did I live\""]
],
"gerund-infinitive": [
["I enjoy to read stories before bed.", "I enjoy reading stories before bed.", "«자기 전에 이야기를 읽는 것을 즐긴다»를 그대로 옮기면 이런 오류가 생깁니다. 영어에서는 여기서 enjoy + -ing 형태가 필요합니다.", "자기 전에 이야기를 읽는 것을 즐긴다 → \"I enjoy to read stories before bed.\""],
["Thank you for to help me today.", "Thank you for helping me today.", "«오늘 도와줘서 고마워요»는 한국어에서는 자연스럽지만 영어에서는 이 자리에서 thank you for + -ing 형태가 필요합니다.", "오늘 도와줘서 고마워요 → \"Thank you for to help me today.\""],
["I enjoy to read books at night.", "I enjoy reading books at night.", "«읽는 것을 즐긴다»를 to read로 옮기기 쉽지만 enjoy 뒤에는 reading처럼 동명사가 온다.", "나는 밤에 책 읽는 것을 즐긴다 → \"I enjoy to read books at night\""],
["She decided going home early today.", "She decided to go home early today.", "«가기로 결정했다»를 going으로 옮기기 쉽지만 decide 뒤에는 to go처럼 to부정사가 온다.", "그녀는 오늘 일찍 집에 가기로 결정했다 → \"She decided going home early today\""]
]
} };
