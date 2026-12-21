/* 📦 Đăng ký gói tải lười: tên gói → danh sách tệp (js/… · cpack/…), nạp theo thứ tự này. TẠI ĐÂY (không phải app.js) để PR thêm nội dung không làm phình khung app (trần 374 KB gz).
 * app.js nạp tệp này LƯỜI lần đầu có App.need(...) (và lúc rảnh); mọi tệp test/công cụ đọc qua scripts/lib/bundles.mjs. Thêm tệp nội dung → thêm vào ĐÚNG gói ở đây. Một gói một dòng. */
(function (g) {
  const G = 'js/grammar/';
  // Gói giải thích bổ sung của cấp phát hành ngoài cpack (drill-lib TLP.split): <tiền tố><ngôn ngữ>.js, tải cạnh gói gx gốc (espr.js, day-ui.js)
  g.LK_GX2 = { fr: 'packs/fr/gx2-' };
  // 🧩 Màn học → Stitch lô A2 (#/usage · #/letters · #/path ·
  g.LK_LV2 = () => { try { return !!(g.App && App.ux1On && App.ux1On()) && String((JSON.parse(localStorage.getItem('lk.cfg') || '{}').v || {}).lv2_kill) !== '1'; } catch (e) { return false; } };
  g.LK_BUNDLES = {
    demo: ['js/app-demo.js'],
    cxfb: ['js/cx-fallback.js'], // dịch nội dung hỏng ở ngôn ngữ ≠ vi/en → rơi về en, không về vi (contentTranslate, app.js)
    mvar: ['js/mistake-variant.js'], // Mini-test biến thể từ Sổ lỗi sai (#/mistakes?variant=1 + gợi ý trên Hôm nay)
    grammar: ['js/i18n/en/arrange.js', 'js/word-arrange.js', 'js/structures.js', ...['cpack/grammar/tenses.js', 'cpack/grammar/verbs.js', 'cpack/grammar/sentences.js', 'cpack/grammar/foundation.js', 'cpack/grammar/starter.js', 'cpack/grammar/lazy-a1.js', 'cpack/grammar/academic.js', 'cpack/grammar/lazy-c2.js', 'cpack/grammar/chapters.js', 'cpack/grammar/book2.js', 'cpack/grammar/c1plus.js', 'cpack/grammar/c1plus2.js', 'cpack/grammar/lessons-g3.js', 'cpack/grammar/lessons-g4.js', 'cpack/grammar/drills-a.js', 'cpack/grammar/drills-b.js', 'cpack/grammar/drills-c.js', 'cpack/grammar/drills-own.js', 'cpack/grammar/drills-d.js', 'cpack/grammar/toeic-mc.js', 'cpack/grammar/toeic-mc2.js', 'cpack/grammar/xbank-g1.js', 'cpack/grammar/xbank-g2.js', 'bank-gen', 'cpack/grammar/check.js'].map(f => f.startsWith('cpack/') ? f : G + f + '.js'), 'js/grammar.js'],
    // 12 bài A1 / 10 bài C2 (~29 KB nén mỗi gói): chỉ tải khi mở
    grammarA1: ['cpack/grammar/starter2.js'],
    grammarC2: ['cpack/grammar/mastery.js'],
    pas: ['js/i18n/en/v2.js', 'js/i18n/en/speak.js', 'js/st/common.js', 'js/st/v2/runtime.js', 'js/st/v2/pas-sit.js', 'js/st/v2/pas-drill.js', 'js/characters.js', 'js/speak/data.js', 'js/speak/score.js', 'js/speak/app.js'], // 🎙️ Play & Speak (cờ speak_pack, docs/specs/play-and-speak.md)
    pron: ['js/i18n/en/pron.js', 'cpack/pron/sounds.js', 'cpack/pron/skills.js', 'js/pron/pairs.js', 'js/pron/sayit.js', 'js/pron/coach.js', 'js/pron/rhythm.js', 'js/st/v2/runtime.js', 'js/st/v2/pron-hub.js', 'js/pron.js'],
    score30: ['js/i18n/en/score30.js', 'js/speak/score.js', 'cpack/score-app/score30.js'], // 🎤 Thử thách nói 30 giây + thẻ điểm + link /c/<id> (docs/specs/score-card.md)
    longaudio: ['js/i18n/en/longaudio.js', 'cpack/longaudio/data.js', 'cpack/longaudio/keys.js', 'cpack/longaudio/app.js'], // 🎧 Bài nghe dài giọng người thật (nghe thi + hội thoại; docs/specs/long-audio-ingest.md), nạp khi vào #/longaudio
    diary: ['js/i18n/en/score30.js', 'js/i18n/en/diary.js', 'js/speak/score.js', 'cpack/score-app/score30.js', 'cpack/diary-app/diary.js'], // 🎙️ Nhật ký giọng nói: thu 1 câu ở mốc 0/7/14/30/60/90 ngày, chấm bằng Speak.score+Score30.grade, lưu IndexedDB trên máy (docs/specs/voice-diary.md)
    diaryvid: ['js/lib/save-file.js', 'js/characters.js', 'cpack/diary-app/diary-video.js'], // 🎬 dựng video 9:16 trước/sau trên máy – chỉ khi bấm Chia sẻ
    shadow: ['js/speak/score.js', 'js/pron/shadow.js'], // Nói đuổi liên tục (nút trong pron/rhythm.js)
    words: ['js/i18n/en/topics.js', 'cpack/lib/topics-more.js', 'cpack/lib/skills.js', 'cpack/lib/awl.js', 'cpack/lib/ngsl.js', 'cpack/lib/ngsl3.js', 'cpack/lib/ngsl2.js', 'cpack/lib/office.js', 'js/distract.js'], // 4 kho từ (~145 KB nén) – không chặn trang đầu, tải khi cần/lúc rảnh
    readings: ['js/lexis.js', 'js/reading.js', 'js/readings.js', 'cpack/readings/more.js', 'cpack/readings/more2.js', 'cpack/readings/more3.js', 'cpack/readings/hl.js', 'js/choice-kit.js', 'js/exam-clock.js', 'js/cbt.js', 'js/method.js'], // 30 bài đọc – chỉ tải khi cần (trang chủ tự điền mục "Bài đọc hôm nay")
    l1: ['cpack/grammar-l1/ar.js', 'cpack/grammar-l1/de.js', 'cpack/grammar-l1/es.js', 'cpack/grammar-l1/fr.js', 'cpack/grammar-l1/hi.js', 'cpack/grammar-l1/id.js', 'cpack/grammar-l1/ja.js', 'cpack/grammar-l1/ko.js', 'cpack/grammar-l1/pt.js', 'cpack/grammar-l1/ru.js', 'cpack/grammar-l1/th.js', 'cpack/grammar-l1/tr.js', 'cpack/grammar-l1/vi.js', 'cpack/grammar-l1/zh.js'], // ghi chú "vì sao sai" theo tiếng mẹ đẻ – grammar.js nạp đúng 1 gói theo ngôn ngữ giao diện (L1_PACK), KHÔNG prefetch cả 14
    micdiag: ['cpack/lesson/micdiag.js'], // chẩn đoán lỗi micro (micro câm / nhận dạng hỏng) – chỉ nạp khi nhận dạng kết thúc không kết quả
    klocal: ['js/klocal.js'], // Kokoro trên máy cho chữ chưa có file dựng sẵn (docs/specs/kokoro-on-device.md) – tự quyết có nạp mô hình hay không
    voice: ['js/listen/kvoice.js', 'cpack/audio/audio-index.js', 'cpack/audio/audio-index-1.js', 'cpack/audio/audio-index-2.js', 'cpack/audio/audio-index-3.js', 'cpack/audio/s3-index.js', 'cpack/audio/s3-index-1.js', 'cpack/audio/s3-index-2.js', 'cpack/audio/s3-index-3.js'], // danh mục giọng Kokoro: mọi lần phát âm từ/câu dùng giọng chất lượng cao nếu có
    handsfree: ['js/handsfree.js'],
    bgaudio: ['cpack/bg/bgplayer.js'],
    selpop: ['js/sel-pop.js'], // bảng bôi đen: tra nghĩa / dịch
    mepage: ['js/me-page.js'], // trang Tôi
    mpage: ['js/mistake-page.js'], // trang Sổ lỗi sai cổ điển (ux1 bọc lên trên)
    assist: ['js/assist.js'], // trợ lý viết: ngoài khung app; gói 'writing' mang kèm, AI chấm bài nạp khi cần
    reflex: ['js/reflex.js'],
    watch: ['js/i18n/en/watch.js', 'js/watch-topics.js', 'js/watch.js'], // 🎬 Học qua video (#/watch) – docs/specs/video-learn.md
    stories: ['js/i18n/en/stories.js', 'js/characters.js', 'js/listen/kvoice.js', 'cpack/audio/audio-index.js', 'cpack/audio/audio-index-1.js', 'cpack/audio/audio-index-2.js', 'cpack/audio/audio-index-3.js', 'cpack/audio/s3-index.js', 'cpack/audio/s3-index-1.js', 'cpack/audio/s3-index-2.js', 'cpack/audio/s3-index-3.js', 'cpack/stories/core.js', 'cpack/stories/lib.js', 'cpack/stories/ui.js'], // 📚 Truyện & podcast theo cấp (#/stories, #/story/<id>/<ch>) – docs/STORIES.md
    city: ['cpack/stories/comic.js'], // 🏙️ truyện tranh LexKite City – nạp trong stories/ui.js khi cờ city bật (docs/specs/lexkite-city.md)
    city1: ['cpack/stories/city.js'], // dữ liệu từng seri, chỉ tải seri đang mở
    city2: ['cpack/stories/city-s02.js'],
    city3: ['cpack/stories/city-s03.js'],
    city4: ['cpack/stories/city-s04.js'],
    city5: ['cpack/stories/city-s05.js'],
    city10: ['cpack/stories/city-s10.js'],
    city6: ['cpack/stories/city-s06.js'],
    city7: ['cpack/stories/city-s07.js'],
    city8: ['cpack/stories/city-s08.js'],
    city9: ['cpack/stories/city-s09.js'],
    handoff: ['js/lib/qr.js', 'js/handoff.js'], // 📲 chuyển dữ liệu bằng mã QR, không cần đăng nhập (mã hóa trên máy)
    roleplay: ['js/i18n/en/rpbasic.js', 'js/roleplay/data-everyday.js', 'js/roleplay/data-a.js', 'js/roleplay/data-b.js', 'cpack/roleplay/data-lot1.js', 'cpack/roleplay/data-lot2.js', 'js/roleplay.js'], // Roleplay: 6 tình huống hằng ngày A1–A2 + 10 kịch bản công sở
    say: ['js/i18n/en/v2.js', 'js/i18n/en/say.js', 'js/i18n/en/share.js', 'js/st/v2/runtime.js', 'js/st/v2/shell.js', 'js/st/v2/say-front.js', 'js/st/v2/say-back.js', 'js/say.js'], // 🗣️ Say it like a native: thẻ phản xạ 2 mặt, khung Stitch v2 say-front/back (docs/SAY-NATIVE.md)
    call: ['js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'js/st/v2/teacher-call.js', 'js/pron/pairs.js', 'js/listen/kvoice.js', 'js/lesson/engine.js', 'js/say-text.js', 'js/lesson/teacher.js', 'js/call/calls.js', 'js/call/calls-exam.js', 'js/call/calls-lot1.js', 'js/call/calls-lot2.js', 'cpack/call/calls-lot3.js', 'cpack/call/calls-lot4.js', 'js/call/engine.js', 'js/call/harper.js', 'js/call/endpoint.js', 'js/call/fillers.js', 'js/call/rt.js', 'js/call.js'], // Call Ama/Carlos: cuộc gọi luyện nói rẽ nhánh, giáo viên khớp môi (docs/CALL.md); khung Stitch v2 teacher-call
    ai: ['js/ai.js'], // AI chấm bài/giải thích (15 KB gz) – tải lười ngay lần gọi AI đầu tiên; shim window.AI trong app.js giữ mọi chỗ dò `window.AI`
    struct: ['js/structures.js'], // VBStruct cho popup dịch (phrases.js) – thiếu khóa này App.need('struct') ném TypeError
    // Mục tiêu & kế hoạch: tải lười (khung app chạm trần 380 KB)
    courses: ['js/courses.js'],
    goal: ['js/i18n/en/goal.js', 'js/st/common.js', 'js/st/goal.js', 'js/goal.js'],
    paraphrase: ['cpack/lib/paraphrase-data.js', 'js/paraphrase.js'],
    listening: ['js/lexis.js', 'js/choice-kit.js', 'js/qengine.js', 'js/i18n/en/qtips.js', 'js/qtips.js', ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => `js/listen/test${n}.js`), 'cpack/listen/test9.js', 'cpack/listen/test10.js', 'cpack/listen/test11.js', 'js/listen/kvoice.js', 'cpack/audio/audio-index.js', 'cpack/audio/audio-index-1.js', 'cpack/audio/audio-index-2.js', 'cpack/audio/audio-index-3.js', 'cpack/audio/s3-index.js', 'cpack/audio/s3-index-1.js', 'cpack/audio/s3-index-2.js', 'cpack/audio/s3-index-3.js', 'js/exam-clock.js', 'js/listening.js'],
    writing: ['js/lexis.js', 'js/i18n/en/ideast.js', 'cpack/write/task2-more.js', 'cpack/write/task2-more4.js', 'cpack/write/task2-more5.js', 'cpack/write/task2-more6.js', 'cpack/write/task2-more7.js', 'cpack/write/task2-more8.js', 'cpack/write/task2-more9.js', 'cpack/write/task2-more10.js', 'cpack/write/task1-more.js', 'cpack/write/task1-more2.js', 'cpack/write/task1-more3.js', 'cpack/write/task1-more4.js', 'cpack/write/task1-more5.js', 'cpack/write/task1-more6.js', 'cpack/write/ideas.js', 'js/assist.js', 'js/write.js', 'js/task1.js', 'cpack/write/models.js', 'cpack/write/models2.js', 'cpack/write/models3.js', 'cpack/write/models4.js', 'cpack/write/models5.js', 'cpack/write/models8.js', 'cpack/write/models9.js', 'cpack/write/models10.js', 'cpack/write/models11.js', 'cpack/write/models12.js', 'cpack/write/models13.js', 'cpack/write/models14.js', 'cpack/write/models15.js', 'cpack/write/models16.js', 'cpack/write/models17.js', 'cpack/write/models18.js', 'cpack/write/models19.js', 'cpack/write/models20.js', 'cpack/write/gt-letters.js', 'cpack/write/gt-bands.js', 'js/letters.js', 'js/ideas.js', 'js/phrases-model.js'],
    mock: ['js/lexis.js', 'js/choice-kit.js', 'js/qengine.js', 'js/i18n/en/qtips.js', 'js/qtips.js', 'cpack/readtest/_i.js', 'cpack/readtest/test1.js', 'cpack/readtest/test2.js', 'cpack/readtest/test3.js', 'cpack/readtest/test4.js', 'cpack/readtest/test5.js', 'cpack/readtest/test6.js', 'cpack/readtest/test7.js', 'cpack/readtest/test8.js', 'cpack/readtest/test9.js', 'cpack/readtest/test10.js', 'cpack/readtest/explain-a.js', 'cpack/readtest/explain-b.js', 'cpack/readtest/explain-c.js', 'cpack/readtest/explain-d.js', 'cpack/readtest/explain-e.js', 'cpack/readtest/explain-f.js', 'cpack/readtest/explain-g.js', 'cpack/readtest/gt1.js', 'cpack/readtest/gt2.js', 'cpack/readtest/explain-gt.js', 'cpack/readtest/gt3.js', 'cpack/readtest/gt6.js', 'cpack/readtest/rt11.js', 'cpack/readtest/rt12.js', 'cpack/readtest/rt13.js', 'cpack/readtest/rt14.js', 'cpack/readtest/rt15.js', 'cpack/readtest/rt16.js', 'cpack/readtest/rt17.js', 'cpack/readtest/rt18.js', 'cpack/readtest/rt19.js', 'cpack/readtest/rt20.js', 'cpack/readtest/gt8.js', 'cpack/readtest/gt9.js', 'cpack/readtest/gt10.js', 'js/mock.js', 'js/rtype.js', 'js/speech-session.js'],
    dist: ['js/distract.js'],
    lcard: ['js/i18n/en/lcardui.js', 'cpack/lesson/why.js', 'cpack/lesson/card.js'],
    tsl: ['js/i18n/en/topics.js', 'cpack/lib/tsl-a.js', 'cpack/lib/tsl-b.js', 'cpack/lib/domain-a.js', 'cpack/lib/domain-b.js', 'cpack/lib/exam-vocab.js', 'cpack/lib/exam-vocab2.js', 'cpack/lib/exam-vocab3.js', 'cpack/lib/exam-vocab4.js', 'cpack/lib/nawl.js', 'cpack/lib/bsl.js'],
    speak: ['js/lexis.js', 'js/i18n/en/speakt.js', 'js/listen/kvoice.js', 'cpack/audio/audio-index.js', 'cpack/audio/audio-index-1.js', 'cpack/audio/audio-index-2.js', 'cpack/audio/audio-index-3.js', 'cpack/audio/s3-index.js', 'cpack/audio/s3-index-1.js', 'cpack/audio/s3-index-2.js', 'cpack/audio/s3-index-3.js', 'cpack/speak/samples.js', 'cpack/speak/samples2.js', 'cpack/speak/more2.js', 'cpack/speak/more3.js', 'cpack/speak/more4.js', 'js/speak/more.js', 'js/speech-session.js', 'js/speaking.js'],
    qstats: ['js/qengine.js', 'js/i18n/en/qtips.js', 'js/qtips.js', 'cpack/qstats/week.js'],
    pbook: ['cpack/framework/functions.js', 'cpack/framework/phrase-book.js'], // 🗣️ Sổ mẫu câu theo chức năng: nạp khi mở mục trong #/phrases lần đầu (scripts/framework/build-functions.mjs)
    mediate: ['js/i18n/en/mediate.js', 'js/characters.js', 'js/listen/kvoice.js', 'cpack/audio/audio-index.js', 'cpack/audio/audio-index-1.js', 'cpack/audio/audio-index-2.js', 'cpack/audio/audio-index-3.js', 'cpack/audio/s3-index.js', 'cpack/audio/s3-index-1.js', 'cpack/audio/s3-index-2.js', 'cpack/audio/s3-index-3.js', 'js/mediate-core.js', 'cpack/mediation/index.js', 'js/mediate.js'], // 🤝 Trung gian (docs/specs/mediation.md §2): bài mở thêm cpack/mediation/<id>.js lúc vào
    // chủ đề sâu (docs/specs/topic-depth.md): giao diện + 1 gói dữ liệu/chủ đề (scripts/build-topic-depth.mjs)
    topicx: ['cpack/topic/ui.js'],
    'topicx-work': ['cpack/topic/work.js'],
    'topicx-travel': ['cpack/topic/travel.js'],
    'topicx-food': ['cpack/topic/food.js'],
    'topicx-health': ['cpack/topic/health.js'],
    'topicx-consumerism': ['cpack/topic/consumerism.js'],
    retcards: ['cpack/ret-app/cards.js'], // thẻ quay lại + tuần qua của trang chủ (retention.js Ret.home)
    cambridge: ['js/i18n/en/cambridge.js', 'js/choice-kit.js', 'cpack/qe/norm.js', 'js/qengine.js', 'cpack/cambridge/rubric.js', 'cpack/cambridge/a2/t1.js', 'cpack/cambridge/a2/t2.js', 'cpack/cambridge/a2/t3.js', 'cpack/cambridge/a2/t4.js', 'cpack/cambridge/a2/t5.js', 'cpack/cambridge/a2/t6.js', 'cpack/cambridge/b1/t1.js', 'cpack/cambridge/b1/t2.js', 'cpack/cambridge/b1/t3.js', 'cpack/cambridge/b1/t4.js', 'cpack/cambridge/b1/t5.js', 'cpack/cambridge/b1/t6.js', 'cpack/cambridge/b1/t7.js', 'cpack/cambridge/b2/t1.js', 'cpack/cambridge/b2/t2.js', 'cpack/cambridge/b2/t3.js', 'cpack/cambridge/b2/t4.js', 'cpack/cambridge/b2/t5.js', 'cpack/cambridge/b2/t6.js', 'cpack/cambridge/b2/t15.js', 'cpack/cambridge/b2/t16.js', 'cpack/cambridge/b2/t7.js', 'cpack/cambridge/b2/t8.js', 'cpack/cambridge/b2/t9.js', 'cpack/cambridge/b2/t10.js', 'cpack/cambridge/b2/t11.js', 'cpack/cambridge/b2/t12.js', 'cpack/cambridge/b2/t13.js', 'cpack/cambridge/b2/t14.js', 'cpack/cambridge/c1/t1.js', 'cpack/cambridge/c1/t2.js', 'cpack/cambridge/c1/t3.js', 'cpack/cambridge/c1/t4.js', 'cpack/cambridge/c1/t5.js', 'cpack/cambridge/c1/t6.js', 'cpack/cambridge/c1/t7.js', 'cpack/cambridge/c1/t8.js', 'cpack/cambridge/c1/t9.js', 'cpack/cambridge/c1/t10.js', 'cpack/cambridge/c1/t12.js', 'cpack/cambridge/c1/t11.js', 'cpack/cambridge/c1/t13.js', 'cpack/cambridge/c1/t14.js', 'cpack/cambridge/c2/t1.js', 'cpack/cambridge/c2/t2.js', 'cpack/cambridge/c2/t3.js', 'cpack/cambridge/c2/t4.js', 'cpack/cambridge/c2/t5.js', 'cpack/cambridge/c2/t6.js', 'cpack/cambridge/c2/t7.js', 'cpack/cambridge/c2/t8.js', 'cpack/cambridge/c2/t9.js', 'cpack/cambridge/c2/t10.js', 'cpack/cambridge/c2/t11.js', 'cpack/cambridge/c2/t12.js', 'js/cambridge.js'], // Cambridge A2–C2 (docs/specs/cambridge.md): thêm đề mới = thêm 1 đường dẫn ở đây
    toefl: ['js/i18n/en/arrange.js', 'js/word-arrange.js', 'js/choice-kit.js', 'cpack/qe/norm.js', 'js/qengine.js', 'js/i18n/en/qtips.js', 'js/qtips.js', 'cpack/toefl/data1.js', 'cpack/toefl/data2.js', 'cpack/toefl/data3.js', 'cpack/toefl/data4.js', 'cpack/toefl/data5.js', 'cpack/toefl/data6.js', 'cpack/toefl/data7.js', 'cpack/toefl/data8.js', 'cpack/toefl/data9.js', 'cpack/toefl/data10.js', 'cpack/toefl/data11.js', 'js/toefl.js'],
    toeic: ['js/choice-kit.js', 'cpack/qe/norm.js', 'js/qengine.js', 'js/i18n/en/qtips.js', 'js/qtips.js', 'cpack/toeic/howto.js', 'cpack/toeic/howto-listen.js', 'cpack/toeic/howto-read.js', 'cpack/toeic/practice.js', 'cpack/toeic/reading1.js', 'cpack/toeic/reading2.js', 'cpack/toeic/listening1.js', 'cpack/toeic/listening2.js', 'cpack/toeic/reading3.js', 'cpack/toeic/listening3.js', 'cpack/toeic/reading4.js', 'cpack/toeic/listening4.js', 'cpack/toeic/reading5.js', 'cpack/toeic/listening5.js', 'cpack/toeic/reading6.js', 'cpack/toeic/listening6.js', 'cpack/toeic/reading7.js', 'cpack/toeic/listening7.js', 'cpack/toeic/reading8.js', 'cpack/toeic/listening8.js', 'cpack/toeic/reading9.js', 'cpack/toeic/listening9.js', 'cpack/toeic/reading10.js', 'cpack/toeic/listening10.js', 'cpack/toeic/sw1.js', 'cpack/toeic/sw2.js', 'cpack/toeic/sw3.js', 'cpack/toeic/sw4.js', 'cpack/toeic/sw5.js', 'cpack/toeic/sw6.js', 'js/toeic.js'],
    // 🏫 Lớp học (giáo viên/học sinh)
    nxs: ['js/i18n/en/nextstep.js', 'js/next-step.js'],
    league: ['js/league.js'],
    d0: ['js/fl60.js', 'js/d0.js'], // 📏 đo D1/D7/phút·ngày theo nhóm cờ (docs/specs/funnel.md §D0) – nạp cùng 'sync'
    sync: ['js/firebase-config.js', 'js/sync.js'], // tài khoản & đồng bộ: ngoài khung app, nạp ngay sau lần vẽ đầu (đã đăng nhập) hoặc lúc rảnh (khách) – docs/specs/byte-diet.md
    classroom: ['js/i18n/en/classroom.js', 'js/classroom.js'],
    criteria: ['js/i18n/en/criteria.js', 'js/criteria.js'],
    resources: ['js/i18n/en/resources.js', 'js/resources.js'], // 🌐 Tài nguyên miễn phí (tách khỏi khung)
    pnodes: ['js/i18n/en/pathn.js', 'cpack/lesson/path-nodes.js'], // nội dung nút Lộ trình (dữ liệu + bản dịch lười, ngoài gói ngôn ngữ web/js)
    psheet: ['js/st/v2/path-sheet.js'],
    // 🚀 thiết lập lần đầu từng bước (chuỗi ở en/pathx.js) // 🏁 Màn thưởng cuối bước lộ trình (path.js gọi khi xong lượt)
    pathx: ['js/i18n/en/pathx.js', 'js/skill-acc.js', 'js/path-reward.js', 'js/tracks.js', 'js/path-mix.js', 'js/path-day.js'],
    onb: ['js/i18n/en/v2.js', 'js/st/common.js', 'js/st/v2/runtime.js', 'js/st/v2/onb-goal.js', 'js/st/v2/onb-lang.js', 'js/st/v2/onb-level.js', 'js/st/v2/onb-target.js', 'js/st/v2/onb-pace.js', 'js/st/v2/onb-ready.js', 'js/characters.js', 'js/onboard.js'],
    welcome: ['js/i18n/en/v2.js', 'js/st/common.js', 'js/st/v2/runtime.js', 'js/st/v2/welcome.js', 'js/st/v2/welcome-desk.js', 'js/characters.js', 'js/welcome.js'],
    notices: ['js/i18n/en/notices.js', 'js/notices.js'], // 🔔 Chuông thông báo người học (tải lười sau khi vẽ trang) // 📋 Tiêu chí chấm IELTS Writing & Speaking
    ota: ['js/i18n/en/ota.js', 'js/ota-key.js', 'js/ota.js'], // 🔄 cập nhật OTA + nhắc cập nhật app (chỉ app gốc, docs/OTA.md)
    // ⚙️ Cài đặt (tách khỏi khung 23/10)
    remind: ['js/i18n/en/remind.js', 'js/remind.js'],
    d4: ['js/i18n/en/d4.js', 'cpack/d4/d4.js'], // 🎮 Ôn 3 phút bằng trò chơi: nhóm thử D4 (App.d4Arm/d4On), lối vào Hôm nay, chấm FSRS cho Ghép thẻ + Phản xạ
    d5: ['js/i18n/en/d5.js', 'cpack/d5/d5.js'], // 🔁 lỗi sai quay lại đúng lúc: loại lỗi + "Vì sao" + đóng sau 2 lần cách ≥ 1 ngày (nhóm thử D5; nạp từ mistake-variant.js)
    d2: ['cpack/d2/tomorrow.js'], // 🌙 kết bài có lý do quay lại: "Ngày mai" + xin quyền nhắc (nhóm thử D2; nạp từ remind.js)
    mail: ['cpack/mail-app/mail.js'], // email nhắc học (remind.js mailSync)
    getapp: ['js/i18n/en/getapp.js', 'js/getapp-bar.js'], // 📲 băng rôn mỏng Tải app/Thêm vào Chrome đầu trang, nạp lúc rảnh từ idle-page.js (docs/specs/getapp-bar.md)
    install: ['js/i18n/en/install.js', 'js/install-sheet.js'], // 📲 mời cài app ở khoảnh khắc giá trị (docs/INSTALL-GROWTH.md)
    settings: ['js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'js/st/v2/settings.js', 'js/settings.js'], // ⚙️ khung Stitch v2 (mục lục nhóm hàng) + trang Cài đặt
    // 🔥 lớp giữ thói quen – luôn nạp cùng gói 'streak' (mỗi file
    badges: ['cpack/badges/svg.js'], // 🏅 15 huy hiệu SVG phẳng (LKBadge.svg) – kết bài, chuỗi ngày, lên chặng
    streak: ['js/streak-ui.js'],
    ret: ['js/i18n/en/ret.js', 'js/retention.js'],
    tlines: ['js/i18n/en/tlines.js', 'cpack/teach/lines/lines.js'], // 💬 câu giáo viên theo ngữ cảnh (D10, cờ tmem; teacher-mood.js say)
    // 📖 trang Từ điển #/dict (tách khỏi app.js 01/11)
    dictp: ['js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'js/st/v2/dict.js', 'js/dict-page.js'],
    statsp: ['js/stats-page.js'],
    contp: ['js/contact-page.js'], // ✉️ trang Liên hệ #/contact (tách khỏi app.js – BA8)
    deckp: ['js/deck-page.js'], // 📒 trang Sổ từ #/deck (tách khỏi app.js)
    libp: ['js/library-page.js'], // 📚 trang Thư viện #/library + Chủ đề #/topic (tách khỏi app.js)
    welcp: ['js/fl60.js', 'js/welcome-page.js'], // 🌟 route #/welcome (+ /login, /setup), đăng nhập ở màn chào, finishOnboarding (tách khỏi app.js)
    idlep: ['js/idle-page.js', 'js/rare-actions.js'], // 🔎📲 ô tìm kiếm toàn cục #gq + nút/gợi ý Cài app: nạp lúc rảnh hoặc khi chạm #gq (tách khỏi app.js)
    // 🔤 Chia động từ · ✍️ Sửa ngữ pháp
    vcore: ['js/verbs-core.js'],
    verbs: ['js/verbs.js'],
    verbv2: ['cpack/verbs/page.js'], // 🔤 Chia động từ (Stitch v2, cờ ux1): verbs.js gọi App.verbV2 khi có gói, CSS css/st-v2-verb.css tải theo màn
    irregular: ['js/i18n/en/v2.js', 'js/characters.js', 'js/st/v2/runtime.js', 'js/st/v2/shell.js', 'cpack/irregular/table.js'],
    irvdrill: ['cpack/irregular/drill.js'],
    fixer: ['js/writecheck-rules.js', 'js/fixer.js'],
    // 📘 Cách dùng từ (dữ liệu theo nhóm, usage.js tự gọi App.need)
    uidx: ['js/usage-index.js'],
    learnv2: ['cpack/learn/kit.js', 'cpack/learn/usage.js', 'cpack/learn/letters.js', 'cpack/learn/path.js'], // 🧩 khung Stitch Kit màn học lô A2 (g.LK_LV2): usage.js/letters.js/path-day.js/tracks.js gọi khi cờ bật; CSS css/st-v2-learn-<màn>.css tải theo màn
    usage: ['js/i18n/en/usage.js', 'js/choice-kit.js', 'js/usage-core.js', 'js/usage.js'],
    uP: ['cpack/usage/prep-adj.js', 'cpack/usage/prep-verb.js', 'cpack/usage/prep-noun.js'],
    uV: ['cpack/usage/verb.js'],
    uA: ['cpack/usage/adv.js'],
    uS: ['cpack/usage/struct.js'],
    uC: ['cpack/usage/pair.js'],
    esl: ['js/i18n/en/espr.js', 'js/tlpl.js', 'cpack/tl-placement/es.js'], // 🧭 xếp lớp khóa es (tlpl.js, docs/specs/target-placement.md)
    frl: ['js/i18n/en/espr.js', 'js/tlpl.js', 'cpack/tl-placement/fr.js'], // 🧭 xếp lớp khóa fr (tlpl.js, docs/specs/target-placement.md)
    ptl: ['js/i18n/en/espr.js', 'js/tlpl.js', 'cpack/tl-placement/pt.js'], // 🧭 xếp lớp khóa pt (tlpl.js, docs/specs/target-placement.md)
    placement: ['js/placement.js'], // 🧭 Kiểm tra đầu vào thích ứng (ước tính band + khoảng tin cậy)
    outcome: ['js/i18n/en/outcomes.js', 'js/i18n/en/cando.js', 'js/writecheck-rules.js', 'cpack/outcomes/forms.js', 'cpack/outcomes-app/outcomes-core.js', 'cpack/cando/index.js', 'cpack/outcomes-app/outcomes.js'],
    cando: ['js/i18n/en/cando.js', 'cpack/outcomes-app/outcomes-core.js', 'cpack/cando/index.js', 'cpack/cando-app/cando-core.js', 'cpack/cando-app/cando.js'], // 🏅 bài Can-do hằng tháng (docs/specs/cando-monthly.md); đề theo cấp cpack/cando/<LV>.js nạp khi làm
    // 🇪🇸 Luyện tiếng TBN (spanish-course.md W2b); dữ liệu cpack/es
    espr: ['js/i18n/en/espr.js', 'js/i18n/en/lesson.js', 'js/i18n/en/v2.js', 'js/st/common.js', 'js/st/lesson.js', 'js/st/v2/runtime.js', 'js/st/v2/lesson-question.js', 'cpack/st/v2/ex-frame.js', 'cpack/st/v2/ex-match.js', 'cpack/st/v2/word-intro.js', 'cpack/wordintro/wi.js', 'cpack/speakwrite/sw.js', 'js/st/v2/feedback-correct.js', 'js/st/v2/feedback-wrong.js', 'js/st/v2/lesson-complete.js', 'js/qengine.js', 'js/skill-acc.js', 'js/i18n/en/arrange.js', 'js/i18n/en/lcardui.js', 'js/word-arrange.js', 'cpack/es/dr.js', 'cpack/es/px.js', 'js/espr.js', 'cpack/es-app/pron-ui.js'],
    pronL1: ['cpack/pron-l1/ar.js', 'cpack/pron-l1/de.js', 'cpack/pron-l1/es.js', 'cpack/pron-l1/fr.js', 'cpack/pron-l1/hi.js', 'cpack/pron-l1/id.js', 'cpack/pron-l1/it.js', 'cpack/pron-l1/ja.js', 'cpack/pron-l1/ko.js', 'cpack/pron-l1/pt.js', 'cpack/pron-l1/ru.js', 'cpack/pron-l1/th.js', 'cpack/pron-l1/tr.js', 'cpack/pron-l1/vi.js', 'cpack/pron-l1/zh.js'], // 🎯 15 gói âm khó theo tiếng mẹ đẻ (content/pron/l1-hard) – pron/wrong.js tải ĐÚNG MỘT gói theo ngôn ngữ qua <script> (không nạp cả bộ); khai ở đây để cổng cpack/build-cpack thấy
    frpx: ['cpack/fr/px.js'], // chủ đề + cặp tối thiểu + IPA phát âm tiếng Pháp (cpack/es-app/pron-ui.js chung engine es; french-course.md W3)
    ptpx: ['packs/tl/pt/px.js'], // phát âm pt-BR (pron-ui.js bảng TLX; portuguese-course.md W3), ngoài cpack
    ptpr: ['packs/tl/pt/drill/dr.js'], // câu luyện ngữ pháp pt-BR A1–B2 (js/espr.js bảng TLC; portuguese-course.md W2), ngoài cpack
    frpr: ['cpack/fr/dr.js', 'packs/fr/dr2.js'], // dr2 = cấp C1/C2 ngoài cpack (drill-lib TLP.split); câu hỏi luyện tiếng Pháp (js/espr.js chung engine es; french-course.md W2)
    calles: ['cpack/es/cl.js'],
    callfr: ['cpack/fr/cl.js'], // 24 cuộc gọi AI tiếng Pháp A1–C1 (french-course.md W4; js/call.js chọn theo tl)
    callpt: ['packs/tl/pt/cl.js'], // cuộc gọi pt-BR, ngoài cpack
    storyfi: ['packs/tl/fi/st.js'], // truyện ngắn fi
    storyzh: ['packs/tl/zh/st.js'], // truyện ngắn zh (cùng pipeline storyfr)
    storyes: ['packs/tl/es/st.js'], // truyện ngắn es (cùng pipeline storyfr)
    storypt: ['packs/tl/pt/st.js'], // truyện ngắn pt-BR (cùng pipeline storyfr)
    storyfr: ['packs/tl/fr/st.js'], // truyện ngắn fr (docs/specs/target-stories.md; scripts/target/stories-pack.mjs) – nạp khi mở #/lesson/go?story=fr-…
    jakana: ['packs/tl/ja/kana-ui.js'], // bài chữ cái hiragana/katakana (japanese-course.md W1a; dữ liệu nét App.jaKana), ngoài cpack
    japr: ['packs/tl/ja/drill/dr.js'], // câu hỏi luyện tiếng Nhật (js/espr.js TLC.ja; japanese-course.md W2b), ngoài cpack
    callja: ['packs/tl/ja/cl.js'], // cuộc gọi ja (japanese-course.md W4), ngoài cpack
    esx: ['cpack/es-app/exam-ui.js'],
    tlhub: ['cpack/es-app/hubs-ui.js'], // hub Từ vựng ngôn ngữ đích trong khung app (docs/specs/tl-hubs.md; tự nạp vhub)
    esday: ['cpack/es/dy.js', 'cpack/es-app/day-ui.js'], // từ lộ trình: web/packs/<tl>/*.json (day-ui tự tải)
    frday: ['cpack/fr/dy.js', 'cpack/es-app/day-ui.js'], // lộ trình ngày tiếng Pháp: CÙNG day-ui.js (bảng TLD theo tl)
    ptday: ['packs/tl/pt/drill/dy.js', 'cpack/es-app/day-ui.js'], // lộ trình ngày pt-BR: CÙNG day-ui.js
    // ko: lộ trình ngày + câu điền từ + cuộc gọi (packs/tl/ko, ngoài cpack)
    koday: ['packs/tl/ko/drill/dy.js', 'cpack/es-app/day-ui.js'],
    jaday: ['packs/tl/ja/drill/dy.js', 'cpack/es-app/day-ui.js'],
    kopr: ['packs/tl/ko/drill/dr.js'],
    callko: ['packs/tl/ko/cl.js'],
    zhpr: ['packs/tl/zh/drill/dr.js'], // câu điền từ zh (js/espr.js TLC.zh; chinese-course.md), ngoài cpack
    fipr: ['packs/tl/fi/drill/dr.js'], // câu điền từ fi (js/espr.js TLC.fi; finnish-course.md), ngoài cpack
    lvideo: ['js/i18n/en/lvideo.js', 'js/lib/video-rank.js', 'js/lesson-video.js'], // 🎬 Video bài học (thẻ từ, ngữ pháp, ngày học) – docs/VIDEO-SCALE-PLAN.md §10
    vimg: ['js/vocab-img.js'], // 🖼️ Ảnh minh họa theo nghĩa – CHỈ tải khi cờ vocab_img bật (App.vimgReady), khung app +0
    wordcard: ['js/wordcard.js'], // 🧠 Khối "Hiểu sâu" của thẻ từ (mẹo nhớ · lỗi sai/đúng · dùng khi thi · họ từ)
    ailocal: ['js/ai-local.js'], // 🔒 AI trên máy (Chrome/Edge built-in AI) – chỉ tải khi một tính năng AI cần, xem docs/AI-LOCAL.md
    anki: ['js/lib/save-file.js', 'js/anki.js'], // 🃏 Xuất/nhập Anki (.apkg/.txt/.csv) – chỉ tải khi mở hộp thoại Anki
    impdeck: ['cpack/importdeck-app/freq-rank.js', 'cpack/importdeck-app/importdeck.js'], // 📥 cờ importdeck
    share: ['js/lib/qr.js', 'js/lib/save-file.js', 'js/share-card.js'],
    xport: ['js/export.js'],
    file: ['js/lib/save-file.js'],
    lsw: ['js/lang-menu.js'],
    tlpick: ['js/i18n/en/tlui.js', 'cpack/tl-app/tl-pick.js'],
    quick: ['js/i18n/en/quick.js', 'js/quick.js'],
    interpret: ['js/i18n/en/interpret.js', 'cpack/interpret/core.js', 'cpack/interpret/interpret.js'], // 🗣️ Phiên dịch (#/interpret, docs/INTERPRET.md): đối mặt 2 ngôn ngữ, miễn phí trên máy; câu mẫu cpack/interpret tải khi mở "Câu mẫu"
    gend: ['js/i18n/en/lesson.js', 'js/i18n/en/v2.js', 'js/st/common.js', 'js/st/v2/runtime.js', 'js/st/v2/lesson-complete.js', 'cpack/game/game-end.js'], // 🏁 màn kết mini-game chung (khung Stitch lesson-complete, docs/specs/game-system.md P3)
    pxw: ['js/i18n/en/rhythm.js', 'js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'cpack/game/game-crossword.js', 'cpack/play-app/xw-core.js', 'cpack/play-app/play-crossword.js'], // 🧩 Ô chữ mỗi ngày (game-system P5; khung Stitch game-crossword)
    pwd: ['js/i18n/en/rhythm.js', 'js/i18n/en/lazyui.js', 'cpack/play-app/play-wordle.js'],
    ppn: ['js/i18n/en/rhythm.js', 'js/i18n/en/lazyui.js', 'js/i18n/en/lesson.js', 'cpack/play-app/play-piano.js'], // 🎹 Đàn trọng âm
    phv: ['js/i18n/en/rhythm.js', 'js/i18n/en/v2.js', 'js/i18n/en/lazyui.js', 'cpack/play-app/play-hive.js'], // 🐝 Tổ ong chữ
    ppm: ['js/i18n/en/rhythm.js', 'js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'cpack/game/game-picmatch.js', 'cpack/play-app/play-picmatch.js'], // 🖼️ Ghép tranh
    pgames: ['js/i18n/en/rhythm.js', 'cpack/play-app/match-v2.js', 'js/study-games.js', 'js/pron/coach.js', 'cpack/play-app/play-blitz.js', 'cpack/play-app/play-rhythm.js'], // ⚡ Thử thách 60 giây (docs/specs/play-learn.md)
    rmodes: ['js/i18n/en/rmodes.js', 'js/study-modes.js'], // 🔁 Ôn tập đa chế độ (Gõ phản xạ · Nghe chọn nghĩa) + ✍️ thẻ "Câu của bạn" [P2-1.2/P2-1.1-UI]
    swipe: ['js/study-swipe.js'], // ⚡ Ghép thẻ + 🎙️ Phát âm · 👆 vuốt thẻ + 🐦 Kit mini (G2)
    xplan: ['js/i18n/en/xplan.js', 'js/xplan.js'], // 🗓️ "3 việc tuần này" sau bài thi thử (mock/toeic/toefl/cambridge nạp khi xong bài)
    wfeed: ['js/i18n/en/wfeed.js', 'js/widget-feed.js'], // 📱 widget "Từ mỗi giờ" (chỉ app gốc – native.js nạp)
    firstlesson: ['js/i18n/en/firstlesson.js', 'js/firstlesson.js'], // 🌱 bài đầu 60 giây trước thiết lập (người mới); kill switch vb.noFirstLesson
    lfx: ['js/i18n/en/lfx.js', 'js/choice-kit.js', 'js/lesson-fx.js'],
    adoffer: ['js/i18n/en/adoffer.js', 'js/ad-offers.js'], // 🎁 Cơ hội 2 · x2 XP ở thẻ kết quả (docs/ADS.md §1c)
    i18nx: ['structs', 'toefl', 'league', 'call', 'handoff'].map(n => `js/i18n/en/${n}.js`), // chuỗi giao diện trang tải lười (xem App.need)
    i18nl: ['js/i18n/en/verbs.js', 'js/i18n/en/exams.js', 'js/i18n/en/skills.js', ...['lazyui', 'writecheck'].map(n => `js/i18n/en/${n}.js`)], // chuỗi Chia động từ/Sửa ngữ pháp, đề thi, Ngữ pháp/Speaking/Phát âm (ra khỏi en.js 27/10; add-on không cần nên tách khỏi i18nx)
    readingv2: ['js/i18n/en/lazyui.js', 'js/st/v2/reading-list.js', 'js/reading-hub.js'], // 📖 Bài đọc IELTS (Stitch v2), nạp khi vào #/reading
    roleplayv2: ['js/i18n/en/lazyui.js', 'js/st/v2/roleplay-list.js', 'js/st/v2/roleplay-brief.js', 'js/roleplay-hub.js'], // 🎭 Hội thoại đóng vai (Stitch v2: danh sách + brief), nạp khi vào #/roleplay
    listenv2: ['js/i18n/en/lazyui.js', 'js/st/v2/listen-hub.js', 'js/listen-hub.js'], // 🎧 Luyện nghe IELTS (Stitch v2), nạp khi vào #/listening
    rtypev2: ['js/i18n/en/lazyui.js', 'js/st/v2/rtype-hub.js', 'js/rtype-hub.js'], // 🎯 Reading theo dạng câu hỏi (Stitch v2), nạp khi vào #/rtype
    phrasesv2: ['js/i18n/en/lazyui.js', 'js/st/v2/phrases.js', 'js/phrases-hub.js'], // 🧩 Sổ cụm từ (Stitch v2), nạp cùng gói writing
    testsv2: ['js/i18n/en/lesson.js', 'js/i18n/en/qtips.js', 'js/i18n/en/usage.js', 'js/st/v2/tests.js', 'js/tests-hub.js'], // 🏁 tab Thi thử (Stitch v2), ngoài khung app
    hubp: ['js/i18n/en/lazyui.js', 'js/hubs-pages.js'], // 🧭 trang trung tâm Kỹ năng #/skills #/skill/<k> + Thi thử #/tests (nội dung theo kỳ thi), tách khỏi khung hubs.js 17/12
    skillsv2: ['js/st/v2/skills.js', 'js/skills-hub.js'], // 🎯 tab Kỹ năng (Stitch v2), ngoài khung app
    // 🧩 Bài học trộn bài tập nhỏ (cờ lesson_mix, docs/LESSON-ENGINE.md) · gold bank cho "Giải thích"
    // 🧩 Stitch nhóm B (cờ ux1, ROUTE_UX1 ở app.js)
    utopic: ['js/i18n/en/ux1b.js', 'js/i18n/en/v2b.js', 'cpack/st2/topic.js', 'cpack/ux1/topic.js'],
    udeck: ['js/i18n/en/ux1b.js', 'js/i18n/en/v2b.js', 'cpack/st2/deck.js', 'cpack/ux1/deck.js'],
    umist: ['js/i18n/en/ux1b.js', 'js/i18n/en/v2b.js', 'cpack/st2/mistakes.js', 'cpack/ux1/mistakes.js'],
    ustat: ['js/i18n/en/ux1b.js', 'js/i18n/en/v2b.js', 'cpack/st2/stats.js', 'cpack/ux1/stats.js'],
    // ux1 = lõi chung (mọi trang bật cờ ux1 nạp); mỗi màn Stitch nằm gói riêng u1* và chỉ nạp cùng trang cần nó (app.js UX1_SCR; trang lạ nạp đủ như cũ) – LCP #/path #/review #/dict #/me bớt 25–50 KB
    ux1: ['js/i18n/en/ux1.js', 'js/say-text.js', 'js/i18n/en/v2.js', 'js/st/common.js', 'js/st/home.js', 'js/st/v2/runtime.js', 'js/st/v2/shell.js', 'js/st/v2/streak.js', 'js/ux1.js'],
    u1home: ['js/path-trail.js', 'js/st/v2/path.js', 'js/st/v2/today.js', 'js/st/v2/today-new.js', 'js/st/v2/today-desk.js', 'js/st/v2/today-rail.js', 'cpack/d4/entry.js'], // + D4: bắt Hôm nay dựng xong → nạp gói 'd4' khi ≥ 6 thẻ đến hạn
    u1rev: ['js/st/v2/review.js'],
    u1prac: ['js/st/v2/practice.js'],
    u1lg: ['js/st/v2/leagues.js'],
    u1ex: ['js/st/v2/exam-readiness.js'],
    u1me: ['js/st/v2/me.js', 'js/ux1-me.js'],
    lesson: ['js/i18n/en/lesson.js', 'js/i18n/en/lcardui.js', 'js/i18n/en/v2.js', 'js/st/common.js', 'js/st/lesson.js', 'js/st/v2/runtime.js', 'js/st/v2/lesson-question.js', 'cpack/st/v2/ex-frame.js', 'cpack/st/v2/ex-match.js', 'cpack/st/v2/word-intro.js', 'cpack/wordintro/wi.js', 'cpack/speakwrite/sw.js', 'js/st/v2/feedback-correct.js', 'js/st/v2/feedback-wrong.js', 'js/st/v2/lesson-complete.js', 'js/st/v2/lsn-levelup.js', 'js/st/v2/story-duo.js', 'js/listen/kvoice.js', 'js/skill-acc.js', 'js/lesson/engine.js', 'js/i18n/en/arrange.js', 'js/word-arrange.js', 'js/lesson/teacher.js', 'cpack/lesson/stories.js', 'cpack/lesson/path-nodes.js', 'cpack/lesson/ex.js', 'js/lesson/ui.js'],
    lgold: ['cpack/lesson/gold.js'],
    trfast: ['cpack/tr-fast.js'], // dịch câu (phrases.js nạp)
    dayv2: ['js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'js/st/v2/day.js', 'js/characters.js'], // 📅 Khung Stitch v2 của trang buổi học #/day/N (path-day.js page)
    libv2: ['js/i18n/en/v2.js', 'js/i18n/en/watch.js', 'js/st/v2/runtime.js', 'js/st/v2/library.js', 'js/ux1-lib.js'], // 📚 Thư viện (khung Stitch v2 sau cờ ux1; bọc routes.library)
    turbo: ['js/i18n/en/turbo.js', 'cpack/turbo/turbo.js'], // ⚡ Học từ siêu tốc (#/vocab?fast=1)
    vhub: ['js/st/v2/vocab-hub.js', 'js/vocab-hub.js'], // 📚 Tab Từ vựng
    ghub: ['js/i18n/en/v2.js', 'js/st/v2/runtime.js', 'js/st/v2/grammar.js'], // 📐 Hub Ngữ pháp (khung Stitch v2 grammar; mã dựng dữ liệu nằm trong gói grammar)
    confidence: ['js/i18n/en/confidence.js', 'cpack/confidence/data.js', 'js/speech-session.js', 'js/confidence.js'], // 🔥 Nhịp buổi học: chuỗi đúng liền, lỗi chính tả nhỏ, Giải thích, thẻ số liệu cuối lượt, tạm tắt nghe/nói, chế độ khó
  };
  // 👩‍🏫 Gói có màn hiện giáo viên (Chars.*, ST.tStill/tFace) hoặc đọc cờ TPhoto → ảnh Emma/James nạp TRƯỚC mã của màn. Thêm màn mới → thêm tên gói vào đây (cổng scripts/test/tphoto.mjs đỏ nếu quên). Lõi ux1 không cần: giáo viên của ux1.js chỉ ở Hôm nay = luôn kèm u1home
  const TEACH = 'u1home hubp d0 settings dayv2 espr lesson call pas goal onb welcome gend placement pathx pron vhub listenv2 readingv2 skillsv2 testsv2 mediate stories say ret remind umist ustat irvdrill diaryvid tlhub esday frday ptday koday jaday quick roleplayv2';
  for (const k of TEACH.split(' ')) g.LK_BUNDLES[k].unshift('js/i18n/en/tphoto.js', 'cpack/teacher/photo.js', ...(/^(lesson|call)$/.test(k) ? ['cpack/teacher/live.js'] : []));
})(window);
