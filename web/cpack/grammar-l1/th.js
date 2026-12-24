/* 🌐 Lỗi hay gặp do ảnh hưởng tiếng mẹ đẻ – người nói tiếng Thái (giao diện th). Giải thích viết tay bằng tiếng Thái.
* notes[id bài] = [[câu sai, câu đúng, giải thích]] */
window.GRAMMAR_L1 = { lang: "th", title: "ข้อผิดพลาดที่ผู้พูดภาษาไทยมักทำ", because: "เพราะคุณคิดเป็นภาษาไทย:", notes: {
"articles": [
["I want to buy car.", "I want to buy a car.", "เมื่อคิดว่า “ฉันอยากซื้อรถ” ภาษาไทยไม่มีคำนำหน้านาม แต่ภาษาอังกฤษต้องใส่ a/an/the (หรือ my, this) หน้าคำนามนับได้เอกพจน์", "ฉันอยากซื้อรถ → \"I want to buy car\""],
["She is best student in our class.", "She is the best student in our class.", "ถ้าคิดตาม «เธอเป็นนักเรียนที่ดีที่สุดในห้อง» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ the before a superlative", "เธอเป็นนักเรียนที่ดีที่สุดในห้อง → \"She is best student in our class.\""],
["I saw a elephant at the zoo yesterday.", "I saw an elephant at the zoo yesterday.", "«ฉันเห็นช้างที่สวนสัตว์» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ an elephant before a vowel sound", "ฉันเห็นช้างที่สวนสัตว์ → \"I saw a elephant at the zoo yesterday.\""],
["I saw movie last night.", "I saw a movie last night.", "ภาษาไทยพูด «ดูหนังเรื่องหนึ่ง» ใช้ลักษณนามแทน แต่คำนามนับได้เอกพจน์ในภาษาอังกฤษต้องมี a", "เมื่อคืนฉันดูหนังเรื่องหนึ่ง → \"Last night I saw movie one\""]
],
"noun-plurals": [
["I have two cat.", "I have two cats.", "เมื่อคิดว่า “ฉันมีแมวสองตัว” ภาษาไทยใช้ลักษณนาม (แมวสองตัว) โดยไม่เปลี่ยนรูปคำนาม แต่ภาษาอังกฤษต้องเติม -s เมื่อเป็นพหูพจน์", "ฉันมีแมวสองตัว → \"I have two cat\""],
["The childs are playing in the garden.", "The children are playing in the garden.", "«เด็กๆ เล่นในสวน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ the irregular plural children", "เด็กๆ เล่นในสวน → \"The childs are playing in the garden.\""],
["Two mans are waiting at the gate.", "Two men are waiting at the gate.", "«ผู้ชายสองคนรออยู่ที่ประตู» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ the irregular plural men", "ผู้ชายสองคนรออยู่ที่ประตู → \"Two mans are waiting at the gate.\""]
],
"present-simple": [
["She like coffee.", "She likes coffee.", "เมื่อคิดว่า “เธอชอบกาแฟ” ประธานเอกพจน์บุรุษที่สาม (he, she, it) ใน present simple ต้องเติม -s/-es ที่กริยา", "เธอชอบกาแฟ → \"She like coffee\""],
["He very tall.", "He is very tall.", "เมื่อคิดว่า “เขาสูงมาก” ภาษาไทยไม่ต้องมีกริยาหน้าคุณศัพท์ แต่ภาษาอังกฤษต้องมี am/is/are", "เขาสูงมาก → \"He very tall\""],
["She does not likes spicy food.", "She does not like spicy food.", "«เธอไม่ชอบอาหารเผ็ด» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ does not like, with the base verb", "เธอไม่ชอบอาหารเผ็ด → \"She does not likes spicy food.\""],
["The shop open at nine every day.", "The shop opens at nine every day.", "ถ้าคิดตาม «ร้านเปิดเก้าโมงทุกวัน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ opens with -s after the shop", "ร้านเปิดเก้าโมงทุกวัน → \"The shop open at nine every day.\""]
],
"past-simple": [
["Last week I visit my grandmother.", "Last week I visited my grandmother.", "เมื่อคิดว่า “สัปดาห์ที่แล้วฉันไปเยี่ยมยาย” ภาษาไทยบอกเวลาด้วยคำ (เมื่อวาน, แล้ว) แต่ภาษาอังกฤษต้องเปลี่ยนรูปกริยาเป็นอดีตด้วย", "สัปดาห์ที่แล้วฉันไปเยี่ยมยาย → \"Last week I visit my grandmother\""],
["Did you went to school yesterday?", "Did you go to school yesterday?", "โครงสร้าง «เมื่อวานคุณไปโรงเรียนไหม» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ did you go, with the base verb", "เมื่อวานคุณไปโรงเรียนไหม → \"Did you went to school yesterday?\""],
["We goed to the park last Sunday.", "We went to the park last Sunday.", "โครงสร้าง «เราไปสวนเมื่อวันอาทิตย์ที่แล้ว» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the irregular past went", "เราไปสวนเมื่อวันอาทิตย์ที่แล้ว → \"We goed to the park last Sunday.\""]
],
"pronouns": [
["My sister is a nurse. He works at night.", "My sister is a nurse. She works at night.", "เมื่อคิดว่า “พี่สาวของฉันเป็นพยาบาล เขาทำงานกลางคืน” คำว่า \"เขา\" ใช้ได้ทั้งชายและหญิง แต่ภาษาอังกฤษต้องแยก he (ผู้ชาย) กับ she (ผู้หญิง)", "พี่สาวของฉันเป็นพยาบาล เขาทำงานกลางคืน → \"My sister is a nurse He works at night\""],
["Me and my friend went to the market.", "My friend and I went to the market.", "«ฉันกับเพื่อนไปตลาด» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ I as a subject, not me", "ฉันกับเพื่อนไปตลาด → \"Me and my friend went to the market.\""],
["Him is my best friend at school.", "He is my best friend at school.", "«เขาเป็นเพื่อนที่ดีที่สุดของฉันที่โรงเรียน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ he as a subject pronoun", "เขาเป็นเพื่อนที่ดีที่สุดของฉันที่โรงเรียน → \"Him is my best friend at school.\""]
],
"reason-contrast": [
["Although the hotel was cheap, but it was clean.", "Although the hotel was cheap, it was clean.", "เมื่อคิดว่า “ถึงแม้โรงแรมจะถูก แต่ก็สะอาด” \"ถึงแม้…แต่…\" ในภาษาอังกฤษใช้คำเชื่อมได้คำเดียว: although หรือ but", "ถึงแม้โรงแรมจะถูก แต่ก็สะอาด → \"Although the hotel was cheap, but it was clean\""],
["Because of he was tired, he went home.", "Because he was tired, he went home.", "ถ้าคิดตาม «เพราะเขาเหนื่อย» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ because + clause, because of + noun", "เพราะเขาเหนื่อย → \"Because of he was tired, he went home.\""],
["In spite the rain, we went for a walk.", "In spite of the rain, we went for a walk.", "โครงสร้าง «ทั้งที่ฝนตก» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ in spite of + noun", "ทั้งที่ฝนตก → \"In spite the rain, we went for a walk.\""]
],
"there-is-empty-it": [
["Have many people in the market.", "There are many people in the market.", "เมื่อคิดว่า “มีคนเยอะในตลาด” \"มีคนเยอะ\" ใช้ There is / There are ไม่ใช้ have", "มีคนเยอะในตลาด → \"Have many people in the market\""],
["Is a park near my house.", "There is a park near my house.", "โครงสร้าง «มีสวนสาธารณะใกล้บ้านฉัน» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ there is for existence", "มีสวนสาธารณะใกล้บ้านฉัน → \"Is a park near my house.\""],
["There are a cat under the chair.", "There is a cat under the chair.", "โครงสร้าง «มีแมวอยู่ใต้เก้าอี้» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ there is with a singular cat", "มีแมวอยู่ใต้เก้าอี้ → \"There are a cat under the chair.\""],
["Is very hot today.", "It is very hot today.", "ภาษาไทยพูด «วันนี้ร้อนมาก» โดยไม่มีประธาน แต่ภาษาอังกฤษต้องมี it เป็นประธานหลอกก่อน is", "วันนี้ร้อนมาก → \"today is very hot\""]
],
"ing-ed-adjectives-prepositions": [
["I am very exciting about the trip.", "I am very excited about the trip.", "เมื่อคิดว่า “ฉันตื่นเต้นมากกับการเดินทาง” ความรู้สึกของคนใช้ -ed (excited, bored) ส่วนสิ่งที่ทำให้เกิดความรู้สึกใช้ -ing (exciting, boring)", "ฉันตื่นเต้นมากกับการเดินทาง → \"I am very exciting about the trip\""],
["I am tired from waiting for the bus.", "I am tired of waiting for the bus.", "«เหนื่อยกับการรอรถเมล์» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ tired of + -ing", "เหนื่อยกับการรอรถเมล์ → \"I am tired from waiting for the bus.\""],
["The lesson was very bored today.", "The lesson was very boring today.", "ถ้าคิดตาม «บทเรียนวันนี้เบื่อมาก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ boring for the lesson, bored for people", "บทเรียนวันนี้เบื่อมาก → \"The lesson was very bored today.\""]
],
"participle-clauses": [
["Walking to school, the rain started suddenly.", "As I was walking to school, the rain started suddenly.", "«ระหว่างเดินไปโรงเรียน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ a participle clause with the same subject as the main clause", "ระหว่างเดินไปโรงเรียน → \"Walking to school, the rain started suddenly.\""],
["Finish homework, she went to bed early.", "Having finished her homework, she went to bed early.", "ภาษาไทยพูด «ทำการบ้านเสร็จแล้ว» ด้วยกริยารูปเดิม แต่ภาษาอังกฤษต้องใช้ Having finished เพื่อแสดงว่าทำเสร็จก่อนเข้านอน", "ทำการบ้านเสร็จแล้ว เธอเข้านอนเร็ว → \"finish homework already, she went to bed early\""]
],
"subjunctive": [
["It is important that she is on time.", "It is important that she be on time.", "ถ้าคิดตาม «ที่เธอมาตรงเวลา» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ the base form be after it is important that", "ที่เธอมาตรงเวลา → \"It is important that she is on time.\""],
["I suggest that he goes home early.", "I suggest that he go home early.", "ภาษาไทย «แนะนำว่าเขากลับบ้านเร็ว» กริยาไม่เปลี่ยนรูป แต่หลัง suggest that ภาษาอังกฤษต้องใช้กริยารูปพื้นฐาน go ไม่ใช่ goes", "ฉันแนะนำว่าเขากลับบ้านเร็ว → \"I suggest that he goes back home early\""]
],
"preference-advice": [
["You had better to rest today.", "You had better rest today.", "«วันนี้คุณควรพักดีกว่า» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ had better + base verb without to", "วันนี้คุณควรพักดีกว่า → \"You had better to rest today.\""]
],
"phrasal-verbs-grammar": [
["Please turn off it before leaving.", "Please turn it off before leaving.", "โครงสร้าง «ปิดมันก่อนออกไป» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ turn it off, with the pronoun before off", "ปิดมันก่อนออกไป → \"Please turn off it before leaving.\""],
["Please write down it in your notebook.", "Please write it down in your notebook.", "ถ้าคิดตาม «กรุณาจดลงในสมุดของคุณ» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ write it down, with the pronoun in the middle", "กรุณาจดลงในสมุดของคุณ → \"Please write down it in your notebook.\""]
],
"dependent-prepositions": [
["She is good in mathematics.", "She is good at mathematics.", "«เก่งคณิตศาสตร์» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ good at, not good in", "เก่งคณิตศาสตร์ → \"She is good in mathematics.\""],
["I am proud from my son and his work.", "I am proud of my son and his work.", "«ฉันภูมิใจในลูกชายของฉัน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ proud of, not proud from", "ฉันภูมิใจในลูกชายของฉัน → \"I am proud from my son and his work.\""]
],
"reference-substitution": [
["This bag is old, so I need a new.", "This bag is old, so I need a new one.", "ถ้าคิดตาม «ต้องการอันใหม่» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ a new one, with one replacing the noun", "ต้องการอันใหม่ → \"This bag is old, so I need a new.\""],
["My phone is old, so I want a new it.", "My phone is old, so I want a new one.", "ภาษาไทยใช้ลักษณนาม «อันใหม่» แทนสิ่งของ จึงเผลอใช้ it แต่เมื่อแทนคำนามนับได้ phone ต้องใช้ one", "โทรศัพท์ของฉันเก่า ฉันเลยอยากได้อันใหม่ → \"my phone old, so I want new it\""]
],
"hedging": [
["The data proves that exercise prevents every illness.", "The data suggests that exercise may help prevent some illnesses.", "«พิสูจน์อย่างชัดเจน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ cautious hedging such as suggests and may", "พิสูจน์อย่างชัดเจน → \"The data proves that exercise prevents every illness.\""]
],
"nominalisation": [
["The develop of the city was very fast.", "The development of the city was very fast.", "โครงสร้าง «การพัฒนาของเมือง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the noun development, not the verb develop", "การพัฒนาของเมือง → \"The develop of the city was very fast.\""]
],
"parallel-structure": [
["She likes reading, swimming and to run.", "She likes reading, swimming and running.", "«อ่านหนังสือ ว่ายน้ำ และวิ่ง» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ parallel -ing forms after likes", "อ่านหนังสือ ว่ายน้ำ และวิ่ง → \"She likes reading, swimming and to run.\""],
["She enjoys reading, swimming, and to cook.", "She enjoys reading, swimming, and cooking.", "ภาษาไทย «อ่านหนังสือ ว่ายน้ำ และทำอาหาร» กริยาทุกตัวรูปเดิม แต่รายการหลัง enjoys ในภาษาอังกฤษต้องเป็นรูป -ing ขนานกันทั้งหมด", "เธอชอบอ่านหนังสือ ว่ายน้ำ และทำอาหาร → \"she likes reading, swimming, and to cook\""]
],
"punctuation": [
["Its a sunny day for a picnic.", "It's a sunny day for a picnic.", "ถ้าคิดตาม «เป็นวันที่แดดออก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ it's with an apostrophe for it is", "เป็นวันที่แดดออก → \"Its a sunny day for a picnic.\""],
["I was tired, I went to bed early.", "I was tired, so I went to bed early.", "ภาษาไทยวาง «ฉันเหนื่อย» ต่อกับอีกประโยคได้โดยไม่ต้องมีคำเชื่อม แต่ภาษาอังกฤษใช้จุลภาคอย่างเดียวเชื่อมสองประโยคไม่ได้ ต้องเติม so", "ฉันเหนื่อย ฉันเข้านอนเร็ว → \"I tired, I went to bed early\""],
["I bought apples oranges and bananas yesterday.", "I bought apples, oranges, and bananas yesterday.", "ภาษาไทยเขียนรายการ «แอปเปิล ส้ม และกล้วย» โดยเว้นวรรคได้ แต่ภาษาอังกฤษต้องใส่จุลภาคคั่นรายการแต่ละอย่าง", "เมื่อวานฉันซื้อแอปเปิล ส้ม และกล้วย → \"yesterday I bought apples oranges and bananas\""]
],
"future-in-past": [
["She said she will call me later that day.", "She said she would call me later that day.", "«เธอบอกว่าจะโทรมาทีหลัง» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ would for future in the past after said", "เธอบอกว่าจะโทรมาทีหลัง → \"She said she will call me later that day.\""]
],
"alternatives-to-if": [
["Unless you will study, you may fail.", "Unless you study, you may fail.", "โครงสร้าง «ถ้าคุณไม่เรียน» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the present simple after unless", "ถ้าคุณไม่เรียน → \"Unless you will study, you may fail.\""],
["Unless you do not hurry, you will miss the bus.", "Unless you hurry, you will miss the bus.", "ภาษาไทยพูด «ถ้าคุณไม่รีบ» มีคำปฏิเสธชัดเจน แต่ unless แปลว่า if not อยู่แล้ว จึงไม่ต้องเติม do not ซ้ำ", "ถ้าคุณไม่รีบ คุณจะพลาดรถบัส → \"if you do not hurry, you will miss the bus\""]
],
"emphasis-variety": [
["Never I have seen such a tall building.", "Never have I seen such a tall building.", "«ฉันไม่เคยเห็นตึกสูงแบบนี้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ inversion after never: never have I", "ฉันไม่เคยเห็นตึกสูงแบบนี้ → \"Never I have seen such a tall building.\""]
],
"possessive-case": [
["My sisters bag is on the chair.", "My sister's bag is on the chair.", "ถ้าคิดตาม «กระเป๋าของพี่สาวฉัน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ sister's with an apostrophe for possession", "กระเป๋าของพี่สาวฉัน → \"My sisters bag is on the chair.\""],
["That is my brother car over there.", "That is my brother's car over there.", "ถ้าคิดตาม «นั่นคือรถของพี่ชายฉัน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ brother's with an apostrophe", "นั่นคือรถของพี่ชายฉัน → \"That is my brother car over there.\""]
],
"adjectives-special": [
["The alive fish swims very quickly.", "The living fish swims very quickly.", "«ปลาที่ยังมีชีวิต» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ living before a noun, alive after be", "ปลาที่ยังมีชีวิต → \"The alive fish swims very quickly.\""]
],
"comparison-special": [
["She is getting more and more taller.", "She is getting taller and taller.", "โครงสร้าง «ยิ่งสูงขึ้นเรื่อยๆ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ taller and taller for a growing change", "ยิ่งสูงขึ้นเรื่อยๆ → \"She is getting more and more taller.\""]
],
"ed-s-endings": [
["She stoped the car near the gate.", "She stopped the car near the gate.", "«เธอหยุดรถใกล้ประตู» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ stopped with a double p", "เธอหยุดรถใกล้ประตู → \"She stoped the car near the gate.\""]
],
"purpose-result": [
["He studies hard for to pass the exam.", "He studies hard to pass the exam.", "ถ้าคิดตาม «เพื่อสอบผ่าน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ to + verb for purpose, without for", "เพื่อสอบผ่าน → \"He studies hard for to pass the exam.\""],
["She left early for catch the morning bus.", "She left early to catch the morning bus.", "«เธอออกไปเร็วเพื่อขึ้นรถเมล์เช้า» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ to catch for purpose", "เธอออกไปเร็วเพื่อขึ้นรถเมล์เช้า → \"She left early for catch the morning bus.\""]
],
"as-if-unreal-past": [
["I wish I am taller than my brother.", "I wish I were taller than my brother.", "«อยากตัวสูงกว่านี้» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ were for an unreal wish", "อยากตัวสูงกว่านี้ → \"I wish I am taller than my brother.\""]
],
"idioms-style": [
["Dear Sir, I wanna ask about the course.", "Dear Sir, I would like to ask about the course.", "โครงสร้าง «อยากสอบถามเรื่องหลักสูตร» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ formal would like to, not wanna", "อยากสอบถามเรื่องหลักสูตร → \"Dear Sir, I wanna ask about the course.\""]
],
"passive-advanced-c1": [
["He is believed that he left early.", "He is believed to have left early.", "«เชื่อกันว่าเขากลับไปเร็ว» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ is believed to have + past participle", "เชื่อกันว่าเขากลับไปเร็ว → \"He is believed that he left early.\""]
],
"reporting-stance-c1": [
["She admitted to steal the money.", "She admitted stealing the money.", "ถ้าคิดตาม «เธอยอมรับว่าขโมยเงิน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ admit + -ing, not admit to + verb", "เธอยอมรับว่าขโมยเงิน → \"She admitted to steal the money.\""]
],
"relative-quantifiers-c1": [
["I have three brothers, all of who live nearby.", "I have three brothers, all of whom live nearby.", "«พี่น้องสามคนทุกคนอยู่ใกล้ๆ» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ all of whom after a preposition", "พี่น้องสามคนทุกคนอยู่ใกล้ๆ → \"I have three brothers, all of who live nearby.\""],
["The students, most of who passed, celebrated together.", "The students, most of whom passed, celebrated together.", "ภาษาไทย «นักเรียนส่วนใหญ่ที่ผ่าน» คำว่าที่ไม่เปลี่ยนรูปตามหน้าที่ แต่หลัง of ในภาษาอังกฤษต้องใช้ whom ไม่ใช่ who", "นักเรียนส่วนใหญ่ที่ผ่านฉลองด้วยกัน → \"students, most of who passed, celebrated together\""]
],
"concessive-advanced-c1": [
["Much as I like him, but I cannot agree.", "Much as I like him, I cannot agree.", "โครงสร้าง «ถึงฉันจะชอบเขา» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ much as without but in the main clause", "ถึงฉันจะชอบเขา → \"Much as I like him, but I cannot agree.\""],
["However hard he tries, but he cannot pass.", "However hard he tries, he cannot pass.", "ภาษาไทยมี «แต่เขาก็สอบไม่ผ่าน» เป็นคำเชื่อมที่สอง แต่ประโยค However hard ในภาษาอังกฤษแสดงความขัดแย้งพอแล้ว จึงไม่เติม but", "ไม่ว่าเขาจะพยายามหนักแค่ไหน แต่เขาก็สอบไม่ผ่าน → \"however hard he try, but he cannot pass\""]
],
"modal-nuance-c1": [
["You mustn't be tired after such a long trip.", "You must be tired after such a long trip.", "«คุณคงเหนื่อย» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ must be for a confident deduction", "คุณคงเหนื่อย → \"You mustn't be tired after such a long trip.\""]
],
"abstract-articles-c1": [
["The honesty is the best policy in life.", "Honesty is the best policy in life.", "ถ้าคิดตาม «ความซื่อสัตย์สำคัญที่สุด» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ no article before honesty in general", "ความซื่อสัตย์สำคัญที่สุด → \"The honesty is the best policy in life.\""]
],
"verb-complementation-c1": [
["She avoided to answer the difficult question.", "She avoided answering the difficult question.", "«เธอหลีกเลี่ยงการตอบคำถามยาก» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ avoid + -ing", "เธอหลีกเลี่ยงการตอบคำถามยาก → \"She avoided to answer the difficult question.\""]
],
"participle-absolute-c1": [
["Having finish the report, she left the office.", "Having finished the report, she left the office.", "โครงสร้าง «หลังจากทำรายงานเสร็จ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ having finished, with the past participle", "หลังจากทำรายงานเสร็จ → \"Having finish the report, she left the office.\""],
["The weather fine, we went for a walk yesterday.", "The weather being fine, we went for a walk yesterday.", "ภาษาไทยพูด «อากาศดี» ได้โดยไม่มีกริยา แต่โครงสร้างสัมบูรณ์ในภาษาอังกฤษต้องมี being เชื่อม weather กับ fine", "อากาศดี เราไปเดินเล่นเมื่อวาน → \"weather fine, we went for a walk yesterday\""]
],
"formal-linkers-c1": [
["In addition of the price, the quality is good.", "In addition to the price, the quality is good.", "«นอกจากราคาแล้ว» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ in addition to, not in addition of", "นอกจากราคาแล้ว → \"In addition of the price, the quality is good.\""],
["Nevertheless the rain, we went out.", "Despite the rain, we went out.", "ภาษาไทย «อย่างไรก็ตามฝนตก» ขึ้นต้นประโยคได้ แต่ nevertheless ต้องตามด้วยประโยคสมบูรณ์ ถ้าตามด้วยคำนาม the rain ต้องใช้ Despite", "อย่างไรก็ตามฝนตก เราออกไปข้างนอก → \"nevertheless rain falls, we went out\""]
],
"may-might-possibility": [
["It may to rain later this evening.", "It may rain later this evening.", "ถ้าคิดตาม «เย็นนี้ฝนอาจตก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ may + base verb without to", "เย็นนี้ฝนอาจตก → \"It may to rain later this evening.\""]
],
"sequence-of-tenses": [
["She said that she is busy the next day.", "She said that she would be busy the next day.", "«เธอบอกว่าวันรุ่งขึ้นจะยุ่ง» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ would be after said for the next day", "เธอบอกว่าวันรุ่งขึ้นจะยุ่ง → \"She said that she is busy the next day.\""]
],
"quantity-advanced": [
["There are less students in class today.", "There are fewer students in class today.", "โครงสร้าง «วันนี้นักเรียนน้อยลง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ fewer with countable students", "วันนี้นักเรียนน้อยลง → \"There are less students in class today.\""],
["I have much friends in this city.", "I have many friends in this city.", "โครงสร้าง «ฉันมีเพื่อนมากมายในเมืองนี้» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ many with countable friends", "ฉันมีเพื่อนมากมายในเมืองนี้ → \"I have much friends in this city.\""]
],
"paraphrase-structures": [
["Despite he was tired, he finished the work.", "Despite being tired, he finished the work.", "«ทั้งที่เหนื่อย» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ despite + -ing, although + clause", "ทั้งที่เหนื่อย → \"Despite he was tired, he finished the work.\""],
["Not only she sings, but she also dances.", "Not only does she sing, but she also dances.", "ภาษาไทยเรียง «ไม่เพียงแต่เธอร้องเพลง» เป็นประธานก่อนกริยา แต่เมื่อขึ้นต้นด้วย Not only ภาษาอังกฤษต้องสลับเป็น does she sing", "ไม่เพียงแต่เธอร้องเพลง แต่เธอยังเต้นด้วย → \"not only she sings, but she dances also\""]
],
"paraphrase-ielts": [
["The chart shows a big increase of prices.", "The chart shows a big increase in prices.", "ถ้าคิดตาม «ราคาที่เพิ่มขึ้นอย่างมาก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ an increase in prices", "ราคาที่เพิ่มขึ้นอย่างมาก → \"The chart shows a big increase of prices.\""]
],
"nouns": [
["These informations are useful for students.", "This information is useful for students.", "«ข้อมูลเหล่านี้มีประโยชน์» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ uncountable information with is", "ข้อมูลเหล่านี้มีประโยชน์ → \"These informations are useful for students.\""],
["The furniture are new in this room.", "The furniture is new in this room.", "ภาษาไทยมอง «เฟอร์นิเจอร์ในห้องนี้» เป็นหลายชิ้น จึงใช้ are แต่ furniture ในภาษาอังกฤษเป็นคำนามนับไม่ได้และใช้กริยาเอกพจน์ is", "เฟอร์นิเจอร์ในห้องนี้ใหม่ → \"furniture in this room are new\""]
],
"verb-types": [
["She gave to me a book yesterday.", "She gave me a book yesterday.", "โครงสร้าง «เธอให้หนังสือฉัน» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ give somebody something, without to", "เธอให้หนังสือฉัน → \"She gave to me a book yesterday.\""],
["He suggested me a good book to read.", "He suggested a good book to me.", "ถ้าคิดตาม «เขาแนะนำหนังสือดีให้ฉัน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ suggest something to somebody", "เขาแนะนำหนังสือดีให้ฉัน → \"He suggested me a good book to read.\""]
],
"conjunctions": [
["Both the teacher and the students was happy.", "Both the teacher and the students were happy.", "«ทั้งครูและนักเรียน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ both ... and with a plural verb were", "ทั้งครูและนักเรียน → \"Both the teacher and the students was happy.\""],
["Neither the teacher nor the students was in the room.", "Neither the teacher nor the students were in the room.", "ภาษาไทยพูด «ไม่ได้อยู่ในห้อง» โดยกริยาไม่เปลี่ยนรูป แต่ neither กับ nor ต้องผันตามประธานตัวใกล้คือ students จึงใช้ were", "ทั้งครูและนักเรียนไม่ได้อยู่ในห้อง → \"neither the teacher nor the students was in the room\""]
],
"reported-advanced": [
["She warned me not touch the hot pan.", "She warned me not to touch the hot pan.", "ถ้าคิดตาม «เธอเตือนฉันว่าอย่าแตะกระทะร้อน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ warn somebody not to + verb", "เธอเตือนฉันว่าอย่าแตะกระทะร้อน → \"She warned me not touch the hot pan.\""]
],
"sentence-types": [
["Because she was ill. She stayed at home.", "Because she was ill, she stayed at home.", "«เพราะเธอป่วย» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ a because clause joined to a main clause", "เพราะเธอป่วย → \"Because she was ill. She stayed at home.\""],
["She smiled, she waved at us.", "She smiled and waved at us.", "ภาษาไทยเรียง «เธอยิ้ม เธอโบกมือให้เรา» ติดกันได้ แต่ภาษาอังกฤษประโยคสมบูรณ์สองประโยคต้องเชื่อมด้วย and ไม่ใช่จุลภาคอย่างเดียว", "เธอยิ้ม เธอโบกมือให้เรา → \"she smiled she waved at us\""]
],
"parts-of-speech-patterns": [
["She sings beautiful in the school choir.", "She sings beautifully in the school choir.", "โครงสร้าง «เธอร้องเพลงเพราะในคณะประสานเสียง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the adverb beautifully after sings", "เธอร้องเพลงเพราะในคณะประสานเสียง → \"She sings beautiful in the school choir.\""],
["He is a happily man.", "He is a happy man.", "ภาษาไทยพูด «ผู้ชายที่มีความสุข» โดยคำขยายไม่เปลี่ยนรูป แต่ happily เป็นกริยาวิเศษณ์ขยายคำนามไม่ได้ ต้องใช้ happy", "เขาเป็นผู้ชายที่มีความสุข → \"he is a happily man\""]
],
"word-formation": [
["This is an usefull tool for gardeners.", "This is a useful tool for gardeners.", "«เครื่องมือที่มีประโยชน์» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ useful with one l at the end", "เครื่องมือที่มีประโยชน์ → \"This is an usefull tool for gardeners.\""],
["Her happy is clear to everyone here.", "Her happiness is clear to everyone here.", "«ความสุขของเธอชัดเจนสำหรับทุกคน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ the noun happiness", "ความสุขของเธอชัดเจนสำหรับทุกคน → \"Her happy is clear to everyone here.\""],
["I feel very happiness today.", "I feel very happy today.", "ภาษาไทยพูด «รู้สึกมีความสุขมาก» ใช้คำนามความสุขได้ แต่หลัง feel ต้องใช้คุณศัพท์ happy ไม่ใช่คำนาม happiness", "วันนี้ฉันรู้สึกมีความสุขมาก → \"today I feel very happiness\""]
],
"determiners": [
["I have a few money in my pocket.", "I have a little money in my pocket.", "ถ้าคิดตาม «ฉันมีเงินนิดหน่อยในกระเป๋า» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ a little with uncountable money", "ฉันมีเงินนิดหน่อยในกระเป๋า → \"I have a few money in my pocket.\""],
["Each students must bring a pen to class.", "Each student must bring a pen to class.", "โครงสร้าง «นักเรียนแต่ละคนต้องนำปากกามา» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ each + singular student", "นักเรียนแต่ละคนต้องนำปากกามา → \"Each students must bring a pen to class.\""]
],
"questions": [
["Where you went last weekend?", "Where did you go last weekend?", "«สุดสัปดาห์ที่แล้วคุณไปไหน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ did you go in a past question", "สุดสัปดาห์ที่แล้วคุณไปไหน → \"Where you went last weekend?\""],
["Why you are late for class today?", "Why are you late for class today?", "ถ้าคิดตาม «ทำไมวันนี้คุณมาสาย» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ why are you, with inversion", "ทำไมวันนี้คุณมาสาย → \"Why you are late for class today?\""],
["You are going where tonight?", "Where are you going tonight?", "ภาษาไทยถาม «คุณจะไปที่ไหน» วางที่ไหนท้ายประโยค แต่ภาษาอังกฤษต้องย้าย where มาหน้าประโยคและสลับ are ขึ้นก่อนประธาน", "คืนนี้คุณจะไปที่ไหน → \"tonight you are going where\""]
],
"question-tags-short-answers": [
["You like tea, isn't it?", "You like tea, don't you?", "โครงสร้าง «คุณชอบชาใช่ไหม» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ don't you as the tag for you like", "คุณชอบชาใช่ไหม → \"You like tea, isn't it?\""],
["They are ready for the trip, isn't they?", "They are ready for the trip, aren't they?", "«พวกเขาพร้อมสำหรับการเดินทางใช่ไหม» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ aren't they as the tag", "พวกเขาพร้อมสำหรับการเดินทางใช่ไหม → \"They are ready for the trip, isn't they?\""],
["Let's go home, will you?", "Let's go home, shall we?", "ภาษาไทยพูด «กลับบ้านกันเถอะ» รวมผู้พูดด้วย หางคำถามของ let's จึงต้องใช้ shall we ไม่ใช่ will you", "กลับบ้านกันเถอะ จะไปไหม → \"let's go home will you\""]
],
"imperatives-suggestions": [
["Let's to go home now.", "Let's go home now.", "«กลับบ้านกันเถอะ» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ let's + base verb without to", "กลับบ้านกันเถอะ → \"Let's to go home now.\""],
["Do not to touch the wet paint please.", "Do not touch the wet paint, please.", "«กรุณาอย่าแตะสีที่ยังเปียก» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ do not touch without to", "กรุณาอย่าแตะสีที่ยังเปียก → \"Do not to touch the wet paint please.\""],
["Why not to take a rest?", "Why not take a rest?", "ภาษาไทยพูด «ทำไมไม่พักสักหน่อย» เรียงกริยาตรง ๆ แต่ why not ต้องตามด้วยกริยารูปเดิมโดยไม่มี to", "ทำไมไม่พักสักหน่อยล่ะ → \"why not to take a rest\""]
],
"numbers-data-language": [
["The price increased with ten percent.", "The price increased by ten percent.", "ถ้าคิดตาม «ราคาเพิ่มขึ้นสิบเปอร์เซ็นต์» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ increased by for the amount of change", "ราคาเพิ่มขึ้นสิบเปอร์เซ็นต์ → \"The price increased with ten percent.\""],
["The number of visitors are increasing every year.", "The number of visitors is increasing every year.", "ภาษาไทยพูด «จำนวนผู้เยี่ยมชมเพิ่มขึ้น» กริยาไม่ผันตามจำนวน แต่ the number เป็นเอกพจน์จึงต้องใช้ is", "จำนวนผู้เยี่ยมชมเพิ่มขึ้นทุกปี → \"the number of visitors are increasing every year\""]
],
"so-such-too-enough": [
["It was so a hot day that we stayed inside.", "It was such a hot day that we stayed inside.", "«เป็นวันที่ร้อนมาก» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ such a hot day, so hot", "เป็นวันที่ร้อนมาก → \"It was so a hot day that we stayed inside.\""],
["The box is too heavy for lift alone.", "The box is too heavy to lift alone.", "«กล่องหนักเกินกว่าจะยกคนเดียว» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ too heavy to lift", "กล่องหนักเกินกว่าจะยกคนเดียว → \"The box is too heavy for lift alone.\""]
],
"adverbs-position": [
["She always is late for class.", "She is always late for class.", "โครงสร้าง «เธอมาสายเสมอ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ always after be: she is always", "เธอมาสายเสมอ → \"She always is late for class.\""],
["He often is busy on Monday mornings.", "He is often busy on Monday mornings.", "«เขามักยุ่งในเช้าวันจันทร์» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ often after be: he is often", "เขามักยุ่งในเช้าวันจันทร์ → \"He often is busy on Monday mornings.\""]
],
"present-simple-a1": [
["He watch television every evening.", "He watches television every evening.", "«เขาดูโทรทัศน์ทุกเย็น» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ watches with -es after he", "เขาดูโทรทัศน์ทุกเย็น → \"He watch television every evening.\""],
["The sun rise in the east every day.", "The sun rises in the east every day.", "ภาษาไทยพูด «พระอาทิตย์ขึ้น» ใช้รูปเดิม แต่ the sun เป็นเอกพจน์จึงต้องใช้ rises เติม s", "พระอาทิตย์ขึ้นทางทิศตะวันออกทุกวัน → \"the sun rise in the east every day\""]
],
"do-does-a1": [
["Does she likes coffee in the morning?", "Does she like coffee in the morning?", "ถ้าคิดตาม «เธอชอบกาแฟตอนเช้าไหม» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ does she like, with the base verb", "เธอชอบกาแฟตอนเช้าไหม → \"Does she likes coffee in the morning?\""],
["Does he likes football?", "Does he like football?", "ภาษาไทยพูด «เขาชอบฟุตบอลไหม» กริยาไม่เปลี่ยน แต่เมื่อมี does แล้วกริยาหลักต้องเป็น like ไม่มี s", "เขาชอบฟุตบอลไหม → \"does he likes football\""]
],
"pronouns-a1": [
["This book is my, not yours.", "This book is mine, not yours.", "«หนังสือเล่มนี้เป็นของฉัน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ mine without a noun after it", "หนังสือเล่มนี้เป็นของฉัน → \"This book is my, not yours.\""]
],
"this-that-possessive-a1": [
["These book are on the desk.", "These books are on the desk.", "โครงสร้าง «หนังสือเหล่านี้อยู่บนโต๊ะ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ these + plural books", "หนังสือเหล่านี้อยู่บนโต๊ะ → \"These book are on the desk.\""]
],
"have-got-there-is": [
["There has a shop at the corner.", "There is a shop at the corner.", "«มีร้านอยู่ที่หัวมุม» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ there is, not there has", "มีร้านอยู่ที่หัวมุม → \"There has a shop at the corner.\""],
["She have got a new bicycle this year.", "She has got a new bicycle this year.", "«เธอมีจักรยานคันใหม่ปีนี้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ has got with she", "เธอมีจักรยานคันใหม่ปีนี้ → \"She have got a new bicycle this year.\""],
["She have got a new bicycle.", "She has got a new bicycle.", "ภาษาไทยพูด «เธอมีจักรยานใหม่» คำว่ามีไม่เปลี่ยนรูป แต่ she ต้องคู่กับ has got ไม่ใช่ have got", "เธอมีจักรยานใหม่ → \"she have got a new bicycle\""],
["There is two chairs in the kitchen.", "There are two chairs in the kitchen.", "ภาษาไทยใช้ «มีเก้าอี้สองตัว» คำว่ามีใช้ได้ทุกจำนวน แต่ two chairs เป็นพหูพจน์จึงต้องใช้ there are", "มีเก้าอี้สองตัวในครัว → \"there is two chairs in the kitchen\""]
],
"can-a1": [
["She cans swim very fast.", "She can swim very fast.", "ถ้าคิดตาม «เธอว่ายน้ำเร็วมากได้» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ can without -s before a verb", "เธอว่ายน้ำเร็วมากได้ → \"She cans swim very fast.\""],
["I can to ride a bicycle very well.", "I can ride a bicycle very well.", "ถ้าคิดตาม «ฉันขี่จักรยานได้ดีมาก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ can ride without to", "ฉันขี่จักรยานได้ดีมาก → \"I can to ride a bicycle very well.\""],
["He can to swim very fast.", "He can swim very fast.", "ภาษาไทยพูด «ว่ายน้ำได้เร็วมาก» วางได้หลังกริยา แต่ can ต้องตามด้วยกริยารูปเดิมโดยไม่มี to", "เขาว่ายน้ำได้เร็วมาก → \"he can to swim very fast\""]
],
"imperatives-lets-a1": [
["Please to open the window.", "Please open the window.", "«กรุณาเปิดหน้าต่าง» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ please + base verb without to", "กรุณาเปิดหน้าต่าง → \"Please to open the window.\""],
["Let's to play outside together.", "Let's play outside together.", "ภาษาไทยพูด «มาเล่นข้างนอกด้วยกันเถอะ» เรียงกริยาตรง ๆ แต่ let's ต้องตามด้วยกริยารูปเดิมโดยไม่มี to", "มาเล่นข้างนอกด้วยกันเถอะ → \"let's to play outside together\""]
],
"wh-questions-a1": [
["When you start work every morning?", "When do you start work every morning?", "โครงสร้าง «คุณเริ่มงานตอนเช้ากี่โมง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ do you start in a question", "คุณเริ่มงานตอนเช้ากี่โมง → \"When you start work every morning?\""],
["How many years do you have now?", "How old are you now?", "โครงสร้าง «ตอนนี้คุณอายุเท่าไร» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ how old are you for age", "ตอนนี้คุณอายุเท่าไร → \"How many years do you have now?\""],
["What you are doing now?", "What are you doing now?", "ภาษาไทยถาม «คุณกำลังทำอะไร» วางอะไรท้ายประโยค แต่ภาษาอังกฤษต้องย้าย what มาหน้าและสลับ are ขึ้นก่อน you", "ตอนนี้คุณกำลังทำอะไร → \"now what you are doing\""]
],
"now-and-next-a1": [
["I am go to school now.", "I am going to school now.", "«ฉันกำลังไปโรงเรียนตอนนี้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ am going for an action now", "ฉันกำลังไปโรงเรียนตอนนี้ → \"I am go to school now.\""],
["We are going to shopping this afternoon.", "We are going shopping this afternoon.", "«เราจะไปซื้อของบ่ายนี้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ go shopping, without to before shopping", "เราจะไปซื้อของบ่ายนี้ → \"We are going to shopping this afternoon.\""]
],
"past-basics-a1": [
["They was at home last night.", "They were at home last night.", "ถ้าคิดตาม «เมื่อคืนพวกเขาอยู่บ้าน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ were with they in the past", "เมื่อคืนพวกเขาอยู่บ้าน → \"They was at home last night.\""],
["She buyed a new dress last week.", "She bought a new dress last week.", "ถ้าคิดตาม «เธอซื้อชุดใหม่สัปดาห์ที่แล้ว» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ the irregular past bought", "เธอซื้อชุดใหม่สัปดาห์ที่แล้ว → \"She buyed a new dress last week.\""]
],
"the-some-any-a1": [
["I do not have some money today.", "I do not have any money today.", "«วันนี้ฉันไม่มีเงิน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ any in a negative sentence", "วันนี้ฉันไม่มีเงิน → \"I do not have some money today.\""],
["Would you like some waters with lunch?", "Would you like some water with lunch?", "«คุณอยากได้น้ำกับอาหารกลางวันไหม» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ uncountable water with some", "คุณอยากได้น้ำกับอาหารกลางวันไหม → \"Would you like some waters with lunch?\""]
],
"would-like-a1": [
["I would like drink some water.", "I would like to drink some water.", "โครงสร้าง «ฉันอยากดื่มน้ำ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ would like to + verb", "ฉันอยากดื่มน้ำ → \"I would like drink some water.\""],
["I would like a apple, please.", "I would like an apple, please.", "โครงสร้าง «ฉันขอแอปเปิ้ลหนึ่งลูก» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ an apple before a vowel sound", "ฉันขอแอปเปิ้ลหนึ่งลูก → \"I would like a apple, please.\""]
],
"inversion-range-c2": [
["Only then I understood the problem.", "Only then did I understand the problem.", "«ตอนนั้นเองฉันจึงเข้าใจปัญหา» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ inversion after only then: did I", "ตอนนั้นเองฉันจึงเข้าใจปัญหา → \"Only then I understood the problem.\""],
["Only after the meeting I understood the problem.", "Only after the meeting did I understand the problem.", "ภาษาไทยพูด «ฉันจึงเข้าใจปัญหา» เรียงประธานก่อนกริยาตามปกติ แต่ only after ขึ้นต้นประโยคภาษาอังกฤษต้องสลับ did ขึ้นก่อนประธาน", "หลังจากประชุมเท่านั้นฉันจึงเข้าใจปัญหา → \"only after the meeting I understood the problem\""]
],
"information-packaging-c2": [
["It was yesterday that I have met her.", "It was yesterday that I met her.", "ถ้าคิดตาม «เมื่อวานนี้เองที่ฉันเจอเธอ» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ past simple met in a cleft sentence", "เมื่อวานนี้เองที่ฉันเจอเธอ → \"It was yesterday that I have met her.\""],
["It was yesterday when we met her.", "It was yesterday that we met her.", "ภาษาไทยใช้ «เป็นเมื่อวานที่เราพบเธอ» คำว่าที่เชื่อมได้ทุกอย่าง แต่ประโยคเน้นแบบ cleft ภาษาอังกฤษต้องใช้ that ไม่ใช่ when", "เป็นเมื่อวานที่เราพบเธอ → \"it was yesterday when we met her\""]
],
"subjunctive-formal-c2": [
["Be it as it may, but we must decide.", "Be it as it may, we must decide.", "«อย่างไรก็ตาม» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ be it as it may without but", "อย่างไรก็ตาม → \"Be it as it may, but we must decide.\""],
["It is essential that he is present at the hearing.", "It is essential that he be present at the hearing.", "ภาษาไทยพูด «เขาต้องอยู่ในการพิจารณา» ใช้รูปปกติ แต่หลัง essential that แบบทางการต้องใช้กริยารูปเดิม be", "เป็นสิ่งจำเป็นที่เขาต้องอยู่ในการพิจารณา → \"essential that he is present at the hearing\""]
],
"conditionals-nuance-c2": [
["Were I know the answer, I would tell you.", "Were I to know the answer, I would tell you.", "โครงสร้าง «ถ้าฉันรู้คำตอบ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ were I to know in a formal condition", "ถ้าฉันรู้คำตอบ → \"Were I know the answer, I would tell you.\""],
["If I would have known, I would have helped you.", "If I had known, I would have helped you.", "ภาษาไทยพูด «ถ้าฉันรู้» ไม่ผันกริยาเลย แต่เงื่อนไขอดีตภาษาอังกฤษฝั่ง if ต้องใช้ had known ไม่ใส่ would ซ้ำ", "ถ้าฉันรู้ ฉันคงช่วยคุณแล้ว → \"if I would have known I would have helped you\""]
],
"ellipsis-substitution-c2": [
["She can swim, and I can swim too also.", "She can swim, and I can too.", "«เธอว่ายน้ำได้ ฉันก็ว่ายได้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ I can too, with the verb left out", "เธอว่ายน้ำได้ ฉันก็ว่ายได้ → \"She can swim, and I can swim too also.\""],
["If you can help me, please do so it.", "If you can help me, please do so.", "ภาษาไทยพูด «กรุณาทำอย่างนั้น» มีกรรมอย่างนั้นอยู่ แต่ do so แทนกริยาวลีทั้งชุดแล้วจึงไม่เติม it ตามหลัง", "ถ้าคุณช่วยฉันได้ กรุณาทำอย่างนั้น → \"if you can help me please do so it\""]
],
"hedging-distance-c2": [
["The author claims that the method surely works for everyone.", "The author suggests that the method may work for many people.", "ถ้าคิดตาม «อ้างว่าวิธีนี้ได้ผลแน่นอน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ distanced reporting with suggests and may", "อ้างว่าวิธีนี้ได้ผลแน่นอน → \"The author claims that the method surely works for everyone.\""],
["According to me, the policy may fail.", "In my view, the policy may fail.", "ภาษาไทยพูด «ตามความคิดของฉัน» จึงแปลตรงเป็น according to me แต่ภาษาอังกฤษใช้ according to กับแหล่งอื่นเท่านั้น ความเห็นตัวเองใช้ in my view", "ตามความคิดของฉัน นโยบายอาจล้มเหลว → \"according to me the policy may fail\""]
],
"stance-irony-c2": [
["That was a bit of a disaster, really terrible.", "That was rather a disaster.", "«เป็นหายนะพอสมควร» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ understatement with rather a disaster", "เป็นหายนะพอสมควร → \"That was a bit of a disaster, really terrible.\""],
["Frankly speakingly, I disagree with the proposal.", "Frankly speaking, I disagree with the proposal.", "ภาษาไทยพูด «พูดตรงๆ» เป็นคำขยาย จึงเติม ly ซ้ำเป็น speakingly แต่สำนวนที่ถูกต้องคือ frankly speaking โดยไม่เติม ly", "พูดตรงๆ ฉันไม่เห็นด้วยกับข้อเสนอ → \"frankly speakingly I disagree with the proposal\""]
],
"nominal-style-c2": [
["The making of a decision was done by the team.", "The decision was made by the team.", "โครงสร้าง «การตัดสินใจของทีม» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the noun decision in a nominal style", "การตัดสินใจของทีม → \"The making of a decision was done by the team.\""]
],
"discourse-register-c2": [
["So, the results show a clear trend overall.", "Overall, the results show a clear trend.", "«โดยรวมผลลัพธ์แสดงแนวโน้ม» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ overall as a formal signpost", "โดยรวมผลลัพธ์แสดงแนวโน้ม → \"So, the results show a clear trend overall.\""],
["Dear Sir, I wanna ask about the job.", "Dear Sir, I would like to ask about the job.", "ภาษาไทยพูด «ฉันอยากถามเกี่ยวกับงาน» ใช้ได้ทุกสถานการณ์ แต่จดหมายทางการภาษาอังกฤษต้องใช้ would like ไม่ใช่ wanna ที่เป็นภาษาพูด", "เรียนท่าน ฉันอยากถามเกี่ยวกับงาน → \"dear sir I wanna ask about the job\""]
],
"modal-aspect-c2": [
["He would to visit us every summer as a child.", "He would visit us every summer as a child.", "ถ้าคิดตาม «ตอนเด็กเขามาเยี่ยมเราทุกฤดูร้อน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ would + base verb for a past habit", "ตอนเด็กเขามาเยี่ยมเราทุกฤดูร้อน → \"He would to visit us every summer as a child.\""],
["She should have went earlier.", "She should have gone earlier.", "ภาษาไทยพูด «เธอน่าจะไปเร็วกว่านี้» ใช้ไปรูปเดิม แต่หลัง should have ต้องใช้กริยาช่องสาม gone ไม่ใช่ went", "เธอน่าจะไปเร็วกว่านี้ → \"she should have went earlier\""]
],
"able-allowed-b1": [
["She was able to can finish the work.", "She was able to finish the work.", "«เธอสามารถทำงานเสร็จได้» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ was able to + base verb, without can", "เธอสามารถทำงานเสร็จได้ → \"She was able to can finish the work.\""],
["He is able swim across the river.", "He is able to swim across the river.", "ภาษาไทย «สามารถว่ายข้ามแม่น้ำได้» ไม่มีคำเชื่อมหน้ากริยา แต่ภาษาอังกฤษ be able ต้องตามด้วย to swim", "เขาสามารถว่ายข้ามแม่น้ำได้ → \"he is able swim across the river\""]
],
"adjective-order-adverbs-b1": [
["She bought a red big bag yesterday.", "She bought a big red bag yesterday.", "โครงสร้าง «กระเป๋าใบใหญ่สีแดง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ size before colour: a big red bag", "กระเป๋าใบใหญ่สีแดง → \"She bought a red big bag yesterday.\""]
],
"adjectives-very-a1": [
["This is a car red and fast.", "This is a red, fast car.", "«รถสีแดงและเร็ว» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ the adjective before the noun: a red car", "รถสีแดงและเร็ว → \"This is a car red and fast.\""],
["The room is clean very.", "The room is very clean.", "ภาษาไทย «สะอาดมาก» วาง มาก หลังคุณศัพท์ แต่ภาษาอังกฤษต้องวาง very ไว้หน้า clean", "ห้องนี้สะอาดมาก → \"the room is clean very\""]
],
"comparing-a2": [
["This book is more better than that one.", "This book is better than that one.", "ถ้าคิดตาม «ดีกว่าหนังสือเล่มนั้น» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ better without more", "ดีกว่าหนังสือเล่มนั้น → \"This book is more better than that one.\""]
],
"compound-possessive-a2": [
["The door of the car is open.", "The car door is open.", "«ประตูรถเปิดอยู่» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ a compound noun: the car door", "ประตูรถเปิดอยู่ → \"The door of the car is open.\""]
],
"ing-ed-too-enough-a2": [
["The film was very bored for the children.", "The film was very boring for the children.", "โครงสร้าง «หนังน่าเบื่อสำหรับเด็ก» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ boring for the film, bored for people", "หนังน่าเบื่อสำหรับเด็ก → \"The film was very bored for the children.\""],
["She is not tall enough reach the shelf.", "She is not tall enough to reach the shelf.", "ภาษาไทย «สูงไม่พอที่จะเอื้อมถึงชั้น» ไม่มี to แยกชัด แต่ภาษาอังกฤษ enough ต้องตามด้วย to reach", "เธอสูงไม่พอที่จะเอื้อมถึงชั้น → \"she is not tall enough reach the shelf\""]
],
"linking-events-a2": [
["First we ate, than we went home.", "First we ate, then we went home.", "«เรากินก่อน แล้วจึงกลับบ้าน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ then for sequence, than for comparison", "เรากินก่อน แล้วจึงกลับบ้าน → \"First we ate, than we went home.\""],
["After finished dinner, we went for a walk.", "After finishing dinner, we went for a walk.", "ภาษาไทย «หลังจากกินอาหารเย็นเสร็จ» ละประธานได้ แต่ภาษาอังกฤษหลัง after ต้องใช้ finishing หรือประโยคเต็ม", "หลังจากกินอาหารเย็นเสร็จ เราไปเดินเล่น → \"after finished dinner we went for a walk\""]
],
"must-have-to-should-a2": [
["You must to wear a uniform at school.", "You must wear a uniform at school.", "ถ้าคิดตาม «คุณต้องใส่เครื่องแบบที่โรงเรียน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ must + base verb without to", "คุณต้องใส่เครื่องแบบที่โรงเรียน → \"You must to wear a uniform at school.\""]
],
"noun-phrases-articles-b2": [
["The education is important for every child.", "Education is important for every child.", "«การศึกษาสำคัญสำหรับเด็กทุกคน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ no article before education in general", "การศึกษาสำคัญสำหรับเด็กทุกคน → \"The education is important for every child.\""],
["The honesty is important in friendship.", "Honesty is important in friendship.", "ภาษาไทย «ความซื่อสัตย์» พูดถึงคุณสมบัติทั่วไปได้โดยไม่มีคำนำหน้า แต่ภาษาอังกฤษคำนามนามธรรมทั่วไปไม่ใช้ the", "ความซื่อสัตย์สำคัญในมิตรภาพ → \"the honesty is important in friendship\""]
],
"numbers-dates-times-a1": [
["My birthday is in Monday this year.", "My birthday is on Monday this year.", "โครงสร้าง «วันจันทร์นี้» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ on Monday for a day", "วันจันทร์นี้ → \"My birthday is in Monday this year.\""]
],
"past-continuous-stative-a2": [
["I was knowing the answer at that moment.", "I knew the answer at that moment.", "«ฉันรู้คำตอบตอนนั้น» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ knew, not was knowing, for a state", "ฉันรู้คำตอบตอนนั้น → \"I was knowing the answer at that moment.\""]
],
"prepositions-movement-time-a2": [
["She walked until the station quickly.", "She walked to the station quickly.", "ถ้าคิดตาม «เธอเดินไปสถานี» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ to for movement towards a place", "เธอเดินไปสถานี → \"She walked until the station quickly.\""]
],
"sentences-word-order-a1": [
["We enjoy very much this quiet park.", "We enjoy this quiet park very much.", "«เราชอบสวนที่เงียบแห่งนี้มาก» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ the object before very much", "เราชอบสวนที่เงียบแห่งนี้มาก → \"We enjoy very much this quiet park.\""],
["She reads always books before bed.", "She always reads books before bed.", "ภาษาไทย «อ่านหนังสือก่อนนอนเสมอ» วาง เสมอ ท้ายประโยค แต่ภาษาอังกฤษ always อยู่หน้ากริยาหลัก reads", "เธออ่านหนังสือก่อนนอนเสมอ → \"she reads books before bed always\""]
],
"unless-wish-b1": [
["Take an umbrella in case it will rain.", "Take an umbrella in case it rains.", "โครงสร้าง «เผื่อฝนตก» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the present simple after in case", "เผื่อฝนตก → \"Take an umbrella in case it will rain.\""]
],
"used-to-ever-a2": [
["Did you used to play football as a child?", "Did you use to play football as a child?", "«ตอนเด็กคุณเล่นฟุตบอลไหม» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ did you use to, with the base form", "ตอนเด็กคุณเล่นฟุตบอลไหม → \"Did you used to play football as a child?\""]
],
"want-to-purpose-a2": [
["I want that you help me with this.", "I want you to help me with this.", "ถ้าคิดตาม «ฉันอยากให้คุณช่วยฉัน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ want somebody to + verb", "ฉันอยากให้คุณช่วยฉัน → \"I want that you help me with this.\""]
],
"will-going-to-a2": [
["Look at those clouds; it will to rain soon.", "Look at those clouds; it is going to rain soon.", "«ฝนกำลังจะตกเร็วๆ นี้» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ is going to rain for a prediction from evidence", "ฝนกำลังจะตกเร็วๆ นี้ → \"Look at those clouds; it will to rain soon.\""]
],
"question-tags-a2": [
["She is your sister, isn't she is?", "She is your sister, isn't she?", "โครงสร้าง «เธอเป็นพี่สาวของคุณใช่ไหม» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ isn't she as a short tag", "เธอเป็นพี่สาวของคุณใช่ไหม → \"She is your sister, isn't she is?\""],
["You live near here, isn't it?", "You live near here, don't you?", "ภาษาไทย «ใช่ไหม» ใช้ท้ายประโยคได้ทุกแบบ แต่ภาษาอังกฤษ question tag ต้องใช้ don't you ให้ตรงกับประธานและกริยา", "คุณอาศัยอยู่ใกล้ที่นี่ใช่ไหม → \"you live near here isn't it\""]
],
"numbers-data-a2": [
["About a half of students passed the test.", "About half of the students passed the test.", "«นักเรียนประมาณครึ่งหนึ่ง» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ half of the students, without a", "นักเรียนประมาณครึ่งหนึ่ง → \"About a half of students passed the test.\""],
["About fifty percents of students passed the test.", "About fifty percent of students passed the test.", "ภาษาไทย «ห้าสิบเปอร์เซ็นต์» คำนามไม่เติม s แต่ภาษาอังกฤษ percent หลังตัวเลขก็ไม่เติม s เช่นกัน", "นักเรียนประมาณห้าสิบเปอร์เซ็นต์สอบผ่าน → \"about fifty percents of students passed the test\""]
],
"past-perfect-continuous-b1": [
["She was tired because she had been work all day.", "She was tired because she had been working all day.", "ถ้าคิดตาม «เธอทำงานมาทั้งวัน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ had been working, with -ing", "เธอทำงานมาทั้งวัน → \"She was tired because she had been work all day.\""]
],
"deduction-present-b1": [
["He can't to be at home; the lights are off.", "He can't be at home; the lights are off.", "«เขาอยู่บ้านไม่ได้หรอก» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ can't be for a present deduction", "เขาอยู่บ้านไม่ได้หรอก → \"He can't to be at home; the lights are off.\""],
["It can't to be true.", "It can't be true.", "ภาษาไทย «เป็นไปไม่ได้ที่จะเป็นเรื่องจริง» มี ที่จะ เชื่อม แต่ภาษาอังกฤษ can't ตามด้วย be โดยไม่มี to", "มันเป็นไปไม่ได้ที่จะเป็นเรื่องจริง → \"it can't to be true\""]
],
"the-places-reflexive-b1": [
["They looked at themselves in the mirror each other.", "They looked at each other in the mirror.", "โครงสร้าง «พวกเขามองกันในกระจก» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ each other for two people together", "พวกเขามองกันในกระจก → \"They looked at themselves in the mirror each other.\""]
],
"indirect-questions-b1": [
["Can you tell me where is the station?", "Can you tell me where the station is?", "«สถานีอยู่ที่ไหน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ where the station is in an indirect question", "สถานีอยู่ที่ไหน → \"Can you tell me where is the station?\""]
],
"verb-ing-to-meaning-b2": [
["I stopped to smoke last year for my health.", "I stopped smoking last year for my health.", "ถ้าคิดตาม «ฉันเลิกสูบบุหรี่ปีที่แล้ว» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ stop smoking for quitting a habit", "ฉันเลิกสูบบุหรี่ปีที่แล้ว → \"I stopped to smoke last year for my health.\""]
],
"cleft-sentences-b2": [
["What I need it is some rest and quiet.", "What I need is some rest and quiet.", "«สิ่งที่ฉันต้องการคือการพักผ่อน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ a what-cleft with is", "สิ่งที่ฉันต้องการคือการพักผ่อน → \"What I need it is some rest and quiet.\""]
],
"tense-nuance-c1": [
["I was wondering if you can help me tomorrow.", "I was wondering if you could help me tomorrow.", "โครงสร้าง «ฉันอยากถามว่าคุณช่วยได้ไหม» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ could for a polite request", "ฉันอยากถามว่าคุณช่วยได้ไหม → \"I was wondering if you can help me tomorrow.\""]
],
"register-phrasal-idiom-c1": [
["We need to put off the meeting until Friday.", "We need to postpone the meeting until Friday.", "«เราต้องเลื่อนการประชุม» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ formal postpone in a formal text", "เราต้องเลื่อนการประชุม → \"We need to put off the meeting until Friday.\""]
],
"quantity-adjective-comparison-c1": [
["There is a great deal of people at the market.", "There are a great many people at the market.", "ถ้าคิดตาม «มีคนมากมายที่ตลาด» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ a great many with countable people", "มีคนมากมายที่ตลาด → \"There is a great deal of people at the market.\""],
["The more you practice, more confident you become.", "The more you practice, the more confident you become.", "ภาษาไทยพูด «ยิ่งมั่นใจมากขึ้น» โดยไม่มี the แต่โครงสร้าง the more ต้องมี the ทั้งสองส่วน", "ยิ่งคุณฝึกมาก คุณก็ยิ่งมั่นใจมากขึ้น → \"The more you practice, more confident you become\""]
],
"noun-clause-summary-c1": [
["What he said it surprised everyone in the room.", "What he said surprised everyone in the room.", "«สิ่งที่เขาพูดทำให้ทุกคนประหลาดใจ» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ a what-clause as subject without it", "สิ่งที่เขาพูดทำให้ทุกคนประหลาดใจ → \"What he said it surprised everyone in the room.\""]
],
"ellipsis-punctuation-parallel-c1": [
["The course is useful, practical and it is cheap.", "The course is useful, practical and cheap.", "โครงสร้าง «มีประโยชน์ ปฏิบัติได้จริง และถูก» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ parallel adjectives without repeating it is", "มีประโยชน์ ปฏิบัติได้จริง และถูก → \"The course is useful, practical and it is cheap.\""],
["The job requires patience, care, and being honest.", "The job requires patience, care, and honesty.", "ภาษาไทยพูด «และซื่อสัตย์» ต่อท้ายได้ แต่รายการภาษาอังกฤษต้องขนานกัน สองคำแรกเป็นคำนาม คำสุดท้ายจึงต้องเป็น honesty", "งานนี้ต้องการความอดทน ความใส่ใจ และซื่อสัตย์ → \"The job requires patience, care, and honest\""]
],
"narrative-voice-c2": [
["She opened the door and suddenly she is seeing a stranger.", "She opened the door and suddenly saw a stranger.", "«เธอเปิดประตูและเห็นคนแปลกหน้า» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ past simple saw in a past narrative", "เธอเปิดประตูและเห็นคนแปลกหน้า → \"She opened the door and suddenly she is seeing a stranger.\""]
],
"articles-generic-names-c2": [
["He goes to the university every day as a student.", "He goes to university every day as a student.", "ถ้าคิดตาม «เขาไปมหาวิทยาลัยทุกวันในฐานะนักเรียน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ go to university for its main purpose, without the", "เขาไปมหาวิทยาลัยทุกวันในฐานะนักเรียน → \"He goes to the university every day as a student.\""]
],
"literary-relative-comparison-c2": [
["She is as brave like a lion in danger.", "She is as brave as a lion in danger.", "«กล้าหาญเหมือนสิงโต» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ as brave as, not as brave like", "กล้าหาญเหมือนสิงโต → \"She is as brave like a lion in danger.\""],
["The book, that I read last summer, changed my life.", "The book, which I read last summer, changed my life.", "ภาษาไทย «หนังสือเล่มที่ฉันอ่าน» ใช้ ที่ เชื่อมได้ แต่ภาษาอังกฤษอนุประโยคไม่จำกัดความหลังเครื่องหมายจุลภาคต้องใช้ which ไม่ใช่ that", "หนังสือเล่มที่ฉันอ่านเมื่อฤดูร้อนที่แล้วเปลี่ยนชีวิตฉัน → \"the book that I read last summer changed my life\""]
],
"rhetoric-style-ambiguity-c2": [
["The old men and women left the hall early.", "The old men and the women left the hall early.", "โครงสร้าง «ชายชราและผู้หญิง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the women to avoid ambiguity", "ชายชราและผู้หญิง → \"The old men and women left the hall early.\""]
],
"word-formation-creative-c2": [
["This is a very unpossible task for one person.", "This is a very impossible task for one person.", "«งานที่เป็นไปไม่ได้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ impossible with im-, not un-", "งานที่เป็นไปไม่ได้ → \"This is a very unpossible task for one person.\""]
],
"precision-genre-c2": [
["The results were quite extremely significant.", "The results were extremely significant.", "ถ้าคิดตาม «ผลลัพธ์มีนัยสำคัญอย่างมาก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ extremely significant without quite", "ผลลัพธ์มีนัยสำคัญอย่างมาก → \"The results were quite extremely significant.\""],
["The results were very unique and quite perfect.", "The results were unique and perfect.", "ภาษาไทย «มีเอกลักษณ์และสมบูรณ์แบบมาก» เติม มาก ได้ แต่ภาษาอังกฤษ unique และ perfect เป็นคุณศัพท์สัมบูรณ์จึงไม่ใช้ very หรือ quite", "ผลลัพธ์มีเอกลักษณ์และสมบูรณ์แบบมาก → \"the results were very unique and quite perfect\""]
],
"countable-uncountable": [
["How many money do you need for lunch?", "How much money do you need for lunch?", "«คุณต้องการเงินเท่าไรสำหรับอาหารกลางวัน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ how much with uncountable money", "คุณต้องการเงินเท่าไรสำหรับอาหารกลางวัน → \"How many money do you need for lunch?\""],
["I need two breads for dinner tonight.", "I need some bread for dinner tonight.", "«ฉันต้องการขนมปังสองก้อนสำหรับมื้อเย็น» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ uncountable bread with some", "ฉันต้องการขนมปังสองก้อนสำหรับมื้อเย็น → \"I need two breads for dinner tonight.\""]
],
"adjectives-adverbs": [
["He drives very careful on wet roads.", "He drives very carefully on wet roads.", "โครงสร้าง «เขาขับรถอย่างระมัดระวัง» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ the adverb carefully after drives", "เขาขับรถอย่างระมัดระวัง → \"He drives very careful on wet roads.\""],
["The soup tastes deliciously tonight.", "The soup tastes delicious tonight.", "«ซุปคืนนี้อร่อย» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ delicious after tastes, a linking verb", "ซุปคืนนี้อร่อย → \"The soup tastes deliciously tonight.\""]
],
"comparatives-superlatives": [
["This road is more narrow than that one.", "This road is narrower than that one.", "«ถนนสายนี้แคบกว่าสายนั้น» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ narrower for a short adjective", "ถนนสายนี้แคบกว่าสายนั้น → \"This road is more narrow than that one.\""],
["He is the most tallest boy in class.", "He is the tallest boy in class.", "«เด็กชายที่สูงที่สุดในห้อง» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ the tallest without most", "เด็กชายที่สูงที่สุดในห้อง → \"He is the most tallest boy in class.\""]
],
"prepositions": [
["We arrived in the station very late.", "We arrived at the station very late.", "ถ้าคิดตาม «เรามาถึงสถานีช้ามาก» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ arrive at a station", "เรามาถึงสถานีช้ามาก → \"We arrived in the station very late.\""],
["She is interested on modern art and music.", "She is interested in modern art and music.", "ถ้าคิดตาม «เธอสนใจศิลปะสมัยใหม่» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ interested in, not interested on", "เธอสนใจศิลปะสมัยใหม่ → \"She is interested on modern art and music.\""]
],
"subject-verb-agreement": [
["The list of names are on the desk.", "The list of names is on the desk.", "«รายชื่ออยู่บนโต๊ะ» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ is agreeing with the list", "รายชื่ออยู่บนโต๊ะ → \"The list of names are on the desk.\""],
["Nobody know the answer to this question.", "Nobody knows the answer to this question.", "โครงสร้าง «ไม่มีใครรู้คำตอบของคำถามนี้» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ knows with nobody", "ไม่มีใครรู้คำตอบของคำถามนี้ → \"Nobody know the answer to this question.\""],
["The list of names are on the board.", "The list of names is on the board.", "ภาษาไทยพูด «รายชื่อทั้งหมดอยู่» โดยกริยาไม่เปลี่ยนรูป แต่ประธานจริงคือ list เอกพจน์จึงต้องใช้ is", "รายชื่อทั้งหมดอยู่บนกระดาน → \"the list of names on the board\""],
["Each of the students have a workbook.", "Each of the students has a workbook.", "ภาษาไทยพูด «นักเรียนแต่ละคนมี» โดยคำว่ามีไม่เปลี่ยน แต่ each เป็นเอกพจน์จึงต้องใช้ has", "นักเรียนแต่ละคนมีสมุดแบบฝึกหัด → \"each of the students have a workbook\""]
],
"relative-clauses": [
["The man which called me is my uncle.", "The man who called me is my uncle.", "โครงสร้าง «ผู้ชายที่โทรหาฉัน» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ who for a person in a relative clause", "ผู้ชายที่โทรหาฉัน → \"The man which called me is my uncle.\""],
["The book who I bought is very interesting.", "The book that I bought is very interesting.", "โครงสร้าง «หนังสือที่ฉันซื้อ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ that or which for a thing", "หนังสือที่ฉันซื้อ → \"The book who I bought is very interesting.\""],
["The woman which lives next door is kind.", "The woman who lives next door is kind.", "ภาษาไทยใช้ «ผู้หญิงที่อยู่» โดยคำว่าที่ใช้ได้ทั้งคนและสิ่งของ แต่ภาษาอังกฤษพูดถึงคนต้องใช้ who ไม่ใช่ which", "ผู้หญิงที่อยู่บ้านข้าง ๆ ใจดี → \"the woman which lives next door is kind\""]
],
"noun-clauses": [
["I do not know what does he want.", "I do not know what he wants.", "«ฉันไม่รู้ว่าเขาต้องการอะไร» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ what he wants in a noun clause", "ฉันไม่รู้ว่าเขาต้องการอะไร → \"I do not know what does he want.\""],
["She asked me where did I buy this shirt.", "She asked me where I bought this shirt.", "ภาษาไทยเรียง «ว่าฉันซื้อเสื้อตัวนี้ที่ไหน» เป็นประโยคบอกเล่า ภาษาอังกฤษในประโยคย่อยก็ต้องเรียงประธานก่อนกริยา ไม่สลับแบบคำถาม", "เธอถามฉันว่าฉันซื้อเสื้อตัวนี้ที่ไหน → \"she asked me where I buy this shirt\""]
],
"adverbial-clauses": [
["When she will arrive, we will start dinner.", "When she arrives, we will start dinner.", "ถ้าคิดตาม «เมื่อเธอมาถึงเราจะเริ่มอาหารเย็น» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ the present simple after when for the future", "เมื่อเธอมาถึงเราจะเริ่มอาหารเย็น → \"When she will arrive, we will start dinner.\""],
["I will call you when I will arrive home.", "I will call you when I arrive home.", "ภาษาไทยใส่ «เมื่อฉันจะถึงบ้าน» โดยมีคำว่าจะทั้งสองส่วน แต่หลัง when ภาษาอังกฤษใช้ปัจจุบันธรรมดา arrive ไม่ใช้ will", "ฉันจะโทรหาคุณเมื่อฉันจะถึงบ้าน → \"I will call you when I will arrive home\""]
],
"complex-sentences": [
["Although the room was small, but it was bright.", "Although the room was small, it was bright.", "«แม้ห้องจะเล็ก» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ although without but", "แม้ห้องจะเล็ก → \"Although the room was small, but it was bright.\""],
["Although the course was difficult and the homework took hours.", "Although the course was difficult and the homework took hours, she passed it.", "ภาษาไทยพูด «แม้หลักสูตรจะยากและการบ้านใช้เวลาหลายชั่วโมง» ค้างไว้ได้ในภาษาพูด แต่ประโยคเขียนภาษาอังกฤษต้องมีประโยคหลักตามหลัง although", "แม้หลักสูตรจะยากและการบ้านใช้เวลาหลายชั่วโมง → \"although the course difficult and homework took hours\""]
],
"inversion-cleft": [
["Rarely she visits her family in the village.", "Rarely does she visit her family in the village.", "โครงสร้าง «เธอแทบไม่ไปเยี่ยมครอบครัว» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ inversion after rarely: does she visit", "เธอแทบไม่ไปเยี่ยมครอบครัว → \"Rarely she visits her family in the village.\""]
],
"be-am-is-are": [
["She a kind teacher at our school.", "She is a kind teacher at our school.", "«เธอเป็นครูที่ใจดี» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ is before a noun phrase", "เธอเป็นครูที่ใจดี → \"She a kind teacher at our school.\""]
],
"a-an-plurals": [
["I ate an banana for breakfast today.", "I ate a banana for breakfast today.", "ถ้าคิดตาม «ฉันกินกล้วยเป็นอาหารเช้า» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ a banana, an before a vowel sound", "ฉันกินกล้วยเป็นอาหารเช้า → \"I ate an banana for breakfast today.\""]
],
"prepositions-time-place-basic": [
["The cat is in the table near the window.", "The cat is on the table near the window.", "«แมวอยู่บนโต๊ะ» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ on the table for a surface", "แมวอยู่บนโต๊ะ → \"The cat is in the table near the window.\""]
],
"present-continuous": [
["She are cooking dinner in the kitchen now.", "She is cooking dinner in the kitchen now.", "โครงสร้าง «เธอกำลังทำอาหารในครัวตอนนี้» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ is cooking with she", "เธอกำลังทำอาหารในครัวตอนนี้ → \"She are cooking dinner in the kitchen now.\""],
["Look, the baby is sleep now.", "Look, the baby is sleeping now.", "«ตอนนี้ทารกกำลังนอน» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ is sleeping for an action now", "ตอนนี้ทารกกำลังนอน → \"Look, the baby is sleep now.\""],
["Look, the children playing outside right now.", "Look, the children are playing outside right now.", "ภาษาไทยใช้ «กำลังเล่นอยู่» โดยไม่มีกริยา be แต่ภาษาอังกฤษรูปกำลังทำต้องมี are หน้า playing เสมอ", "ดูสิ เด็ก ๆ กำลังเล่นอยู่ข้างนอกตอนนี้ → \"look the children playing outside right now\""]
],
"present-perfect": [
["I have just finished my homework yesterday.", "I finished my homework yesterday.", "«ฉันทำการบ้านเสร็จเมื่อวาน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ past simple finished with yesterday", "ฉันทำการบ้านเสร็จเมื่อวาน → \"I have just finished my homework yesterday.\""],
["She has went home already this evening.", "She has gone home already this evening.", "«เธอกลับบ้านไปแล้วเย็นนี้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ has gone, with the past participle", "เธอกลับบ้านไปแล้วเย็นนี้ → \"She has went home already this evening.\""]
],
"present-perfect-continuous": [
["It has been rain since this morning.", "It has been raining since this morning.", "ถ้าคิดตาม «ฝนตกตั้งแต่เช้านี้» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ has been raining, with -ing", "ฝนตกตั้งแต่เช้านี้ → \"It has been rain since this morning.\""]
],
"past-continuous": [
["While I cooked, the phone rang loudly.", "While I was cooking, the phone rang loudly.", "«ระหว่างฉันทำอาหารโทรศัพท์ดัง» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ was cooking for a background action", "ระหว่างฉันทำอาหารโทรศัพท์ดัง → \"While I cooked, the phone rang loudly.\""]
],
"past-perfect": [
["When we arrived, the film already started.", "When we arrived, the film had already started.", "โครงสร้าง «หนังเริ่มไปแล้ว» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ had already started for the earlier action", "หนังเริ่มไปแล้ว → \"When we arrived, the film already started.\""]
],
"past-perfect-continuous": [
["His eyes were red because he had been cry.", "His eyes were red because he had been crying.", "«ตาเขาแดงเพราะร้องไห้» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ had been crying, with -ing", "ตาเขาแดงเพราะร้องไห้ → \"His eyes were red because he had been cry.\""]
],
"future-forms": [
["I am going visit my aunt tomorrow.", "I am going to visit my aunt tomorrow.", "ถ้าคิดตาม «พรุ่งนี้ฉันจะไปเยี่ยมป้า» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ going to visit for a plan", "พรุ่งนี้ฉันจะไปเยี่ยมป้า → \"I am going visit my aunt tomorrow.\""],
["They will to come tomorrow morning early.", "They will come tomorrow morning early.", "ถ้าคิดตาม «พวกเขาจะมาพรุ่งนี้เช้า» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ will come without to", "พวกเขาจะมาพรุ่งนี้เช้า → \"They will to come tomorrow morning early.\""]
],
"future-continuous-perfect": [
["By this time tomorrow, we will finish the test.", "By this time tomorrow, we will have finished the test.", "«พรุ่งนี้เวลานี้เราจะทำเสร็จแล้ว» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ will have finished by a future time", "พรุ่งนี้เวลานี้เราจะทำเสร็จแล้ว → \"By this time tomorrow, we will finish the test.\""],
["This time tomorrow, we will fly to the island.", "This time tomorrow, we will be flying to the island.", "ภาษาไทยพูด «พรุ่งนี้เวลานี้เราจะบิน» ไม่ได้บอกว่ากำลังทำอยู่ แต่ this time tomorrow ต้องใช้ will be flying", "พรุ่งนี้เวลานี้เราจะบินไปเกาะ → \"Tomorrow this time we will fly to the island\""]
],
"used-to-would": [
["I am used to wake up early every day.", "I am used to waking up early every day.", "โครงสร้าง «ฉันชินกับการตื่นเช้า» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ be used to + -ing", "ฉันชินกับการตื่นเช้า → \"I am used to wake up early every day.\""]
],
"stative-dynamic": [
["I am needing a new notebook for class.", "I need a new notebook for class.", "«ฉันต้องการสมุดเล่มใหม่» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ need in the simple form for a state", "ฉันต้องการสมุดเล่มใหม่ → \"I am needing a new notebook for class.\""]
],
"tenses-ielts": [
["In the past, people have travelled by horse.", "In the past, people travelled by horse.", "ถ้าคิดตาม «ในอดีตผู้คนเดินทางด้วยม้า» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ past simple travelled for a finished past", "ในอดีตผู้คนเดินทางด้วยม้า → \"In the past, people have travelled by horse.\""]
],
"modals-ability-permission": [
["Can I to open the window, please?", "Can I open the window, please?", "«ฉันเปิดหน้าต่างได้ไหม» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ can I open, without to", "ฉันเปิดหน้าต่างได้ไหม → \"Can I to open the window, please?\""],
["He could to speak three languages fluently.", "He could speak three languages fluently.", "«เขาพูดได้สามภาษา» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ could speak without to", "เขาพูดได้สามภาษา → \"He could to speak three languages fluently.\""]
],
"modals-obligation-advice": [
["You should to see a doctor soon.", "You should see a doctor soon.", "โครงสร้าง «คุณควรไปหาหมอเร็วๆ นี้» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ should + base verb without to", "คุณควรไปหาหมอเร็วๆ นี้ → \"You should to see a doctor soon.\""]
],
"modals-deduction": [
["She must to be at home; her car is here.", "She must be at home; her car is here.", "«เธอคงอยู่บ้าน» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ must be for a deduction", "เธอคงอยู่บ้าน → \"She must to be at home; her car is here.\""]
],
"passive-voice": [
["The bridge built two years ago near the town.", "The bridge was built two years ago near the town.", "ถ้าคิดตาม «สะพานสร้างเมื่อสองปีก่อน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ was built in the passive", "สะพานสร้างเมื่อสองปีก่อน → \"The bridge built two years ago near the town.\""],
["English is speak in many countries today.", "English is spoken in many countries today.", "โครงสร้าง «ภาษาอังกฤษใช้ในหลายประเทศ» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ is spoken in the passive", "ภาษาอังกฤษใช้ในหลายประเทศ → \"English is speak in many countries today.\""]
],
"passive-reporting-causative": [
["I had my hair to cut yesterday.", "I had my hair cut yesterday.", "«เมื่อวานฉันไปตัดผม» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ have something done: had my hair cut", "เมื่อวานฉันไปตัดผม → \"I had my hair to cut yesterday.\""]
],
"conditionals-0-1": [
["If it rains tomorrow, we stay at home.", "If it rains tomorrow, we will stay at home.", "โครงสร้าง «ถ้าพรุ่งนี้ฝนตกเราจะอยู่บ้าน» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ will stay in a first conditional", "ถ้าพรุ่งนี้ฝนตกเราจะอยู่บ้าน → \"If it rains tomorrow, we stay at home.\""],
["If you heat ice, it will melts quickly.", "If you heat ice, it melts quickly.", "«ถ้าให้ความร้อนน้ำแข็ง มันจะละลาย» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ it melts in a zero conditional", "ถ้าให้ความร้อนน้ำแข็ง มันจะละลาย → \"If you heat ice, it will melts quickly.\""]
],
"conditionals-2-3": [
["If I was rich, I would travel the world.", "If I were rich, I would travel the world.", "«ถ้าฉันรวย» ทำให้แปลตรงตัวแล้วผิด ภาษาอังกฤษตรงนี้ต้องใช้ were in a second conditional", "ถ้าฉันรวย → \"If I was rich, I would travel the world.\""]
],
"mixed-conditionals-wish": [
["I wish I did not ate so much last night.", "I wish I had not eaten so much last night.", "ถ้าคิดตาม «อยากไม่กินเยอะเมื่อคืน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ had not eaten for a past regret", "อยากไม่กินเยอะเมื่อคืน → \"I wish I did not ate so much last night.\""],
["If you saved money last year, you would be rich now.", "If you had saved money last year, you would be rich now.", "ภาษาไทยพูด «เก็บเงินไว้เมื่อปีที่แล้ว» เป็นเงื่อนไขอดีตที่ไม่ได้เกิดขึ้น จึงต้องใช้ had saved แม้ผลลัพธ์เป็นปัจจุบัน", "ถ้าคุณเก็บเงินไว้เมื่อปีที่แล้ว ตอนนี้คุณคงรวยแล้ว → \"If you saved money last year, you would be rich now\""]
],
"reported-speech": [
["He told that he was tired.", "He said that he was tired.", "«เขาบอกว่าเขาเหนื่อย» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ said that, told somebody that", "เขาบอกว่าเขาเหนื่อย → \"He told that he was tired.\""],
["She asked me where was I going then.", "She asked me where I was going then.", "ถ้าคิดตาม «เธอถามฉันว่าจะไปไหน» จะเกิดข้อผิดพลาดนี้ ภาษาอังกฤษที่ถูกคือ where I was going in reported speech", "เธอถามฉันว่าจะไปไหน → \"She asked me where was I going then.\""]
],
"gerund-infinitive": [
["I enjoy to read stories before bed.", "I enjoy reading stories before bed.", "โครงสร้าง «ฉันชอบอ่านเรื่องก่อนนอน» ย้ายมาตรงๆ ไม่ได้ ภาษาอังกฤษใช้ enjoy + -ing", "ฉันชอบอ่านเรื่องก่อนนอน → \"I enjoy to read stories before bed.\""],
["Thank you for to help me today.", "Thank you for helping me today.", "«ขอบคุณที่ช่วยฉันวันนี้» เป็นเรื่องปกติในภาษาไทย แต่ภาษาอังกฤษตรงนี้ต้องการ thank you for + -ing", "ขอบคุณที่ช่วยฉันวันนี้ → \"Thank you for to help me today.\""]
]
} };
