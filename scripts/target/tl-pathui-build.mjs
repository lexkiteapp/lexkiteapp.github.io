// Dựng content/target/<tl>/path-ui.json từ path-ui của fr (cùng khóa giao diện lộ trình, 15 ngôn ngữ): đổi tiêu đề `ti` sang tên ngôn ngữ đích; tl có khung bài 3a–3c (SHELL) thêm 9 nhãn (path-lib.SHELL_UI).
// Dùng: node scripts/target/tl-pathui-build.mjs ko   (tổng quát hóa ja-pathui-build.mjs, lệnh cũ vẫn chạy)
import fs from 'node:fs';
import { readJSON } from './lib.mjs';

const TI = {
  ko: { en: 'Daily path: Korean', vi: 'Lộ trình ngày: tiếng Hàn', es: 'Ruta diaria: coreano', pt: 'Trilha diária: coreano', fr: 'Parcours quotidien : coréen', de: 'Tagespfad: Koreanisch',
    id: 'Jalur harian: bahasa Korea', th: 'เส้นทางรายวัน: ภาษาเกาหลี', zh: '每日路径：韩语', ja: '毎日の学習パス：韓国語', ko: '일일 학습 경로: 한국어', hi: 'दैनिक पथ: कोरियाई', ar: 'المسار اليومي: الكورية', ru: 'Ежедневный путь: корейский', tr: 'Günlük yol: Korece' },
};
// 9 nhãn khung bài (cdq own ownh ck1 ck2 ck3 fq fok fno): {p} = tên điểm ngữ pháp, {n} số câu, {a}/{b} = số đúng/tổng. ck1–3 của ko: công thức · tiểu từ/đuôi câu · thể 해요체 (ko 해요체, ja です・ます, de Sie, fr vous khi là ngôn ngữ giao diện)
const SHELL = {
  ko: {
    en: ['Goal for today', 'Write 1–2 sentences of your own using {p}', 'Type your sentences here', 'The pattern is correct', 'Particles and endings are correct', 'The polite 해요체 style is correct', 'Final review: {n} questions', 'Passed! {a} of {b} correct', '{a} of {b} correct. You need at least 4 of 5, so try again.'],
    vi: ['Mục tiêu hôm nay', 'Viết 1–2 câu của bạn dùng {p}', 'Gõ câu của bạn ở đây', 'Đúng công thức', 'Đúng tiểu từ và đuôi câu', 'Đúng thể lịch sự 해요체', 'Ôn cuối bài: {n} câu', 'Đạt! Đúng {a}/{b} câu', 'Đúng {a}/{b} câu. Cần ít nhất 4/5, hãy làm lại nhé.'],
    es: ['Objetivo de hoy', 'Escribe 1–2 frases tuyas con {p}', 'Escribe tus frases aquí', 'La estructura es correcta', 'Las partículas y las terminaciones son correctas', 'El estilo cortés 해요체 es correcto', 'Repaso final: {n} preguntas', '¡Superado! {a} de {b} correctas', '{a} de {b} correctas. Necesitas al menos 4 de 5; inténtalo de nuevo.'],
    pt: ['Meta de hoje', 'Escreva 1–2 frases suas usando {p}', 'Digite suas frases aqui', 'A estrutura está correta', 'As partículas e as terminações estão corretas', 'O estilo educado 해요체 está correto', 'Revisão final: {n} perguntas', 'Aprovado! {a} de {b} corretas', '{a} de {b} corretas. É preciso acertar pelo menos 4 de 5; tente de novo.'],
    fr: ["Objectif du jour", 'Écrivez 1 à 2 phrases de vous avec {p}', 'Saisissez vos phrases ici', 'La structure est correcte', 'Les particules et les terminaisons sont correctes', 'Le style poli 해요체 est correct', 'Révision finale : {n} questions', 'Réussi ! {a} sur {b} correctes', '{a} sur {b} correctes. Il faut au moins 4 sur 5 ; réessayez.'],
    de: ['Ziel für heute', 'Schreiben Sie 1–2 eigene Sätze mit {p}', 'Geben Sie hier Ihre Sätze ein', 'Das Muster ist richtig', 'Partikeln und Endungen sind richtig', 'Der höfliche Stil 해요체 ist richtig', 'Abschlusswiederholung: {n} Fragen', 'Bestanden! {a} von {b} richtig', '{a} von {b} richtig. Sie brauchen mindestens 4 von 5, versuchen Sie es noch einmal.'],
    id: ['Tujuan hari ini', 'Tulis 1–2 kalimat Anda sendiri dengan {p}', 'Ketik kalimat Anda di sini', 'Pola sudah benar', 'Partikel dan akhiran sudah benar', 'Gaya sopan 해요체 sudah benar', 'Ulasan akhir: {n} soal', 'Lulus! {a} dari {b} benar', '{a} dari {b} benar. Minimal 4 dari 5, silakan coba lagi.'],
    th: ['เป้าหมายวันนี้', 'เขียนประโยคของคุณเอง 1–2 ประโยคโดยใช้ {p}', 'พิมพ์ประโยคของคุณที่นี่', 'โครงสร้างถูกต้อง', 'คำช่วยและคำลงท้ายถูกต้อง', 'ใช้รูปสุภาพ 해요체 ถูกต้อง', 'ทบทวนท้ายบท: {n} ข้อ', 'ผ่านแล้ว! ถูก {a} จาก {b} ข้อ', 'ถูก {a} จาก {b} ข้อ ต้องถูกอย่างน้อย 4 จาก 5 ลองใหม่อีกครั้ง'],
    zh: ['今日目标', '用{p}写 1–2 个你自己的句子', '在这里输入你的句子', '句型正确', '助词和词尾正确', '敬语体 해요체 正确', '课末复习：{n} 题', '通过！答对 {a}/{b} 题', '答对 {a}/{b} 题。至少需要答对 5 题中的 4 题，请再试一次。'],
    ja: ['今日の目標', '{p}を使って自分の文を 1～2 文書きましょう', 'ここに文を入力してください', '文型が合っている', '助詞と語尾が合っている', '丁寧な해요체になっている', '最後の復習：{n} 問', '合格！{a}/{b} 問正解', '{a}/{b} 問正解。5 問中 4 問以上の正解が必要です。もう一度挑戦しましょう。'],
    ko: ['오늘의 목표', '{p}을(를) 써서 나만의 문장을 1~2개 써 보세요', '여기에 문장을 입력하세요', '문형이 맞아요', '조사와 어미가 맞아요', '존댓말 해요체가 맞아요', '마무리 복습: {n}문제', '통과! {b}문제 중 {a}문제 정답', '{b}문제 중 {a}문제 정답이에요. 5문제 중 4문제 이상 맞혀야 해요. 다시 도전해 보세요.'],
    hi: ['आज का लक्ष्य', '{p} का उपयोग करके अपने 1–2 वाक्य लिखें', 'अपने वाक्य यहाँ टाइप करें', 'संरचना सही है', 'परसर्ग और प्रत्यय सही हैं', 'शिष्ट शैली 해요체 सही है', 'अंतिम दोहराव: {n} प्रश्न', 'उत्तीर्ण! {b} में से {a} सही', '{b} में से {a} सही। 5 में से कम से कम 4 सही होने चाहिए, फिर से कोशिश करें।'],
    ar: ['هدف اليوم', 'اكتب جملة أو جملتين من عندك باستخدام {p}', 'اكتب جملك هنا', 'التركيب صحيح', 'الأدوات واللواحق صحيحة', 'أسلوب المخاطبة المهذبة 해요체 صحيح', 'المراجعة الأخيرة: {n} أسئلة', 'نجحت! {a} من {b} صحيحة', '{a} من {b} صحيحة. تحتاج إلى 4 من 5 على الأقل، حاول مرة أخرى.'],
    ru: ['Цель на сегодня', 'Напишите 1–2 своих предложения с {p}', 'Введите свои предложения здесь', 'Конструкция верна', 'Частицы и окончания верны', 'Вежливый стиль 해요체 верен', 'Итоговое повторение: {n} вопросов', 'Зачёт! Верно {a} из {b}', 'Верно {a} из {b}. Нужно не меньше 4 из 5, попробуйте ещё раз.'],
    tr: ['Bugünün hedefi', '{p} ile kendi cümlelerinizden 1–2 tane yazın', 'Cümlelerinizi buraya yazın', 'Kalıp doğru', 'Ekler ve sonlar doğru', 'Nazik 해요체 üslubu doğru', 'Son tekrar: {n} soru', 'Geçtiniz! {b} sorudan {a} doğru', '{b} sorudan {a} doğru. 5 sorudan en az 4 doğru gerekir, tekrar deneyin.'],
  },
};
const KEYS = 'cdq own ownh ck1 ck2 ck3 fq fok fno'.split(' ');
const tl = process.argv[2];
if (!TI[tl]) { console.error('Dùng: node scripts/target/tl-pathui-build.mjs ko'); process.exit(2); }
const u = readJSON('content/target/fr/path-ui.json'), o = {};
for (const l of Object.keys(u)) o[l] = { ...u[l], ti: TI[tl][l], ...Object.fromEntries(KEYS.map((k, i) => [k, SHELL[tl][l][i]])) };
fs.writeFileSync(`content/target/${tl}/path-ui.json`, JSON.stringify(o, null, 1) + '\n');
console.log(`✓ path-ui ${tl}`, Object.keys(o).length);
