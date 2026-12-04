/* English UI strings – web/js/app.js, web/index.html (app shell) */
(function (g) { const D = g.I18N_DICT = g.I18N_DICT || {}; D.en = Object.assign(D.en || {}, {
// ---- index.html: navigation, top bar ----
'Trang chủ': 'Home',
'Lộ trình': 'Learning path',
'Mục tiêu & kế hoạch': 'Goals & plan',
'Ôn tập': 'Review',
'Khám phá': 'Explore',
'Thư viện từ': 'Word library',
'Từ điển': 'Dictionary',
'Bài đọc': 'Readings',
'Luyện nghe': 'Listening',
'Thi thử 4 kỹ năng': 'Full mock test',
'Tài nguyên miễn phí': 'Free resources',
'Luyện tập': 'Practice',
'Trò chơi & bài tập': 'Games & exercises',
'Thư viện phát âm': 'Pronunciation library',
'Luyện phát âm từ': 'Word pronunciation',
'Writing Task 1': 'Writing Task 1',
'Sổ từ': 'My words',
'Sổ cụm từ & cấu trúc': 'Phrases & structures',
'Cài đặt': 'Settings',
'Tiến độ': 'Progress',
'Tra từ… (phím /)': 'Look up a word… (press /)', 'Tra từ…': 'Look up a word…',
'Chuỗi ngày học': 'Study streak',
'Tổng XP': 'Total XP',
'Đổi giao diện sáng/tối': 'Toggle light/dark theme',
'Tài khoản': 'Account',
'Ngôn ngữ đang học': 'Learning language',

// ---- Word origins ----
'Từ YouTube & video': 'From YouTube & videos',
'Lưu khi xem video có phụ đề': 'Saved while watching subtitled videos',
'Từ trang web': 'From websites',
'Lưu bằng add-on khi đọc báo, blog…': 'Saved with the add-on while reading news, blogs…',
'Từ bài đọc': 'From readings',
'Lưu khi đọc bài trong Lexkite': 'Saved while reading in Lexkite',
'Từ tra từ điển': 'From dictionary lookups',
'Từ bạn tự tra và lưu': 'Words you looked up and saved',
'Từ thư viện': 'From the library',
'Thêm từ các bộ từ IELTS': 'Added from IELTS word sets',

// ---- Streak, XP, level, rewards ----
'Hôm qua bạn lỡ học – đã tự dùng 1 lượt đóng băng, chuỗi 🔥{n} ngày vẫn được giữ!': 'You missed yesterday, so a streak freeze was used. Your 🔥{n}-day streak is safe!',
'Cấp {n}': 'Level {n}',
'{a}/{b} XP tới cấp {n}': '{a}/{b} XP to level {n}',
'Giao diện theo hệ thống': 'Theme: match system',
'Giao diện sáng': 'Light theme',
'Giao diện tối': 'Dark theme',
'Chuỗi {n} ngày! Bạn nhận 1 lượt đóng băng – lỡ 1 ngày chuỗi vẫn được giữ (đang có {k})': '{n}-day streak! You earned a streak freeze: miss a day and your streak is kept (you have {k})',
'Hoàn thành nhiệm vụ: {q} (+{xp} XP)': 'Quest complete: {q} (+{xp} XP)',
'Huy hiệu mới: {b}': 'New badge: {b}',
'Lên cấp {n}!': 'Level {n} reached!',
'Danh hiệu mới: <b>{title}</b>': 'New title: <b>{title}</b>',
'Đang tải…': 'Loading…',

// ---- Home ----
'T2': 'Mon', 'T3': 'Tue', 'T4': 'Wed', 'T5': 'Thu', 'T6': 'Fri', 'T7': 'Sat', 'CN': 'Sun',
'Chào buổi sáng': 'Good morning',
'Chào buổi chiều': 'Good afternoon',
'Chào buổi tối': 'Good evening',
'thẻ cần học hôm nay': 'cards to study today',
'{n} thẻ ôn lại': '{n} to review',
'{n} từ mới': '{n} new words',
'Học thông minh': 'Smart learn',
'Nhiệm vụ hôm nay': "Today's quests",
'Đã thuộc': 'Mastered',
'Cấp độ nhớ': 'Memory levels',
'Tuần này': 'This week',
'Từ của ngày': 'Word of the day',
'Đã có trong sổ': 'Already saved',

'Chế độ luyện tập': 'Practice modes',
'Học tiếp': 'Keep learning',
'Bài đọc hôm nay': "Today's reading",
'Tất cả bài đọc →': 'All readings →',
'Đọc →': 'Read →',
'{m} phút': '{m} min',
'Chọn bộ từ': 'Choose a word set',
'Kế hoạch hôm nay': "Today's plan",
'cá nhân hóa': 'personalized',

// ---- Memory level bars ----
'< 1 ngày': '< 1 day',

// ---- Practice mode tiles ----
'Trắc nghiệm → gõ từ, thích ứng theo bạn': 'Multiple choice → typing, adapts to you',
'Ghép từ với nghĩa thật nhanh': 'Match words to meanings, fast',
'Nói vào micro, chấm điểm ngay': 'Speak into the mic, get scored instantly',
'Chọn nghĩa đúng': 'Pick the right meaning',
'Hoàn thành câu IELTS': 'Complete IELTS sentences',
'Nghe phát âm, gõ lại': 'Hear the word, type it',
'20 câu tổng hợp, chấm điểm': '20 mixed questions, scored',
'Phòng viết': 'Writing room',
'Viết Task 2, phân tích từ vựng': 'Write Task 2, get vocabulary analysis',
'Part 1–3, ghi âm, chấm từ vựng': 'Parts 1–3, record yourself, vocabulary scoring',

// ---- Library & topics ----
'Thư viện từ vựng': 'Vocabulary library',
'{n} từ & cụm từ trong {k} bộ – phiên âm Anh–Anh, cấp độ CEFR, collocation và câu ví dụ IELTS.': '{n} words & phrases in {k} sets, with British IPA, CEFR levels, collocations and IELTS example sentences.',
'Lọc bộ từ…': 'Filter sets…',
'Tất cả': 'All',
'Đang học': 'Learning',
'Bộ từ đang học': 'Sets in progress',
'Bạn chưa lưu từ nào. Tra từ, đọc bài hoặc dùng add-on khi xem YouTube để bắt đầu.': "You haven't saved any words yet. Look up words, read articles, or use the add-on on YouTube to get started.",
'Bộ từ IELTS đang học': 'IELTS sets in progress',
'Không tìm thấy bộ từ phù hợp.': 'No matching word sets.',
'Thư viện của tôi': 'My library',
'Tự động phân loại theo nơi bạn gặp từ': 'Sorted automatically by where you found each word',
'{n} cần ôn': '{n} due',
'Học': 'Learn',
'Kiểm tra': 'Test',
'{n} đã thêm': '{n} added',
'Thêm {n} từ vào flashcard': 'Add {n} words to flashcards',
'Đã thêm toàn bộ': 'All added',
'Phát âm': 'Pronounce',
'Thêm': 'Add',
'Đã thêm {n} từ – vào Ôn tập hoặc Học thông minh để bắt đầu!': 'Added {n} words. Head to Review or Smart learn to start!',

// ---- Dictionary ----
'Không tìm thấy “{q}”.': 'No results for “{q}”.',
'Ví dụ': 'Example',
'Đồng nghĩa:': 'Synonyms:',
'Định nghĩa': 'Definitions',
'Câu ví dụ song ngữ': 'Bilingual examples',
'Dịch câu': 'Translate',
'Trái nghĩa:': 'Antonyms:',

// ---- My words (deck) ----
'Sổ từ của bạn': 'Your words',
'{n} từ · {k} đã thuộc': '{n} words · {k} mastered',
'Xuất': 'Export',
'Nhập': 'Import',
'Xuất sang Anki': 'Export to Anki',
'Nhập từ Anki': 'Import from Anki',
'Từ Anki': 'From Anki',
'Nhập từ bộ thẻ Anki': 'Imported from your Anki decks',
'Từ tài liệu': 'From a document',
'Nhập từ văn bản, PDF, ePub, phụ đề': 'Imported from text, PDF, ePub and subtitles',
'Tìm từ hoặc nghĩa…': 'Search words or meanings…',
'Tất cả bộ từ': 'All sets',
'Từ tự thêm': 'Added by me',
'Mọi nguồn': 'All sources',
'Sắp quên': 'Fading',
'Mọi mức độ': 'All levels',
'Chưa học': 'Not started',
'Quen': 'Familiar',
'Đến hạn {date}': 'Due {date}',
'Sửa': 'Edit',
'Hiển thị 400/{n} từ – dùng bộ lọc để thu hẹp.': 'Showing 400 of {n} words. Use the filters to narrow it down.',
'Không có từ phù hợp bộ lọc.': 'No words match these filters.',
'Sổ từ đang trống. Hãy thêm từ từ <a href="#/library">thư viện</a> hoặc <a href="#/dict">tra từ</a>.': 'No words yet. Add some from the <a href="#/library">library</a> or <a href="#/dict">look up a word</a>.',
'Đã nhập {n} thẻ': 'Imported {n} cards',
'File không hợp lệ': 'Invalid file',
'Sửa “{w}”': 'Edit “{w}”',
'Nghĩa tiếng Việt': 'Meaning',
'Phiên âm': 'IPA',
'Câu ví dụ': 'Example sentence',
'Ghi chú / mẹo nhớ': 'Notes / memory tip',
'VD: liên tưởng, từ gốc, cách dùng trong Writing…': 'E.g. associations, word roots, how to use it in Writing…',
'URL hình minh họa (để trống để dùng emoji {e})': 'Image URL (leave blank to use the {e} emoji)',
'Xóa': 'Delete',
'Học lại từ đầu': 'Start learning again from scratch',
'Học lại': 'Relearn',
'Thẻ sẽ được học lại như từ mới': 'This card will be relearned as a new word',
'Xóa “{w}” khỏi sổ từ?': 'Remove “{w}” from your words?',

// ---- Progress & badges ----
'Tổng {xp} XP': '{xp} XP total',
'ngày liên tiếp': 'day streak',
'Lượt ôn': 'Reviews',
'Ít': 'Less',
'Nhiều': 'More',
'từ': 'words',
'Huy hiệu': 'Badges',

// ---- Settings ----
'Nhắc học hằng ngày': 'Daily reminder',
'Giờ nhắc': 'Reminder time',
'đến': 'to',
'Không giới hạn': 'Unlimited',
'Anh – Mỹ': 'American English',
'Giọng đọc': 'Voice',
'Giao diện': 'Appearance',
'Tự động': 'Auto',
'Sáng': 'Light',
'Tối': 'Dark',
'Dữ liệu': 'Data',
'Xuất sao lưu': 'Export backup',
'Xóa toàn bộ dữ liệu học': 'Delete all study data',
'Xóa tài khoản': 'Delete account',
'khuyên dùng': 'recommended',
'Đã xóa dữ liệu': 'Data deleted',

// ---- Reminders & notifications ----
'Lexkite – đến giờ học rồi!': "Lexkite: it's study time!",
'Thời điểm vàng!': 'Golden time!',

// ---- Welcome & onboarding ----
'Flashcard FSRS như Anki': 'FSRS flashcards, like Anki',
'Add-on Chrome': 'Chrome add-on',
'Từ vựng vững,': 'Solid vocabulary,',
'band điểm bứt phá.': 'breakthrough band scores.',
'Học 15 phút mỗi ngày với flashcard thông minh, trò chơi, bài đọc và luyện phát âm. Mọi từ đều có phiên âm chuẩn Anh–Anh, nghĩa tiếng Việt và câu ví dụ IELTS.': 'Study 15 minutes a day with smart flashcards, games, readings and pronunciation practice. Every word comes with British IPA, a clear meaning and IELTS example sentences.',
'Bắt đầu miễn phí →': 'Start for free →',
'Tôi đã có tài khoản': 'I already have an account',
'Chọn chủ đề muốn học trước': 'Pick topics to start with',
'Bắt đầu học': 'Start learning',
'Bộ thẻ đã sẵn sàng – bắt đầu bài ôn đầu tiên nhé!': 'Your deck is ready. Time for your first review!',
'Đã thêm “{w}” vào flashcard': 'Added “{w}” to flashcards',

// ---- Install app, network ----
'Cài app': 'Install app',
'Cài Lexkite lên màn hình chính': 'Install Lexkite on your home screen',
'Đã cài Lexkite!': 'Lexkite installed!',
'Cài Lexkite lên iPhone': 'Install Lexkite on iPhone',
'Bấm nút <b>Chia sẻ</b> <span style="font-size:1.2rem">⎋</span> ở thanh dưới của Safari': 'Tap the <b>Share</b> button <span style="font-size:1.2rem">⎋</span> in Safari’s bottom bar',
'Chọn <b>“Thêm vào MH chính”</b> (Add to Home Screen)': 'Choose <b>“Add to Home Screen”</b>',
'Bấm <b>Thêm</b> – biểu tượng Lexkite sẽ xuất hiện như một app': 'Tap <b>Add</b>. The Lexkite icon will appear like any other app',
// Nút "Tải app" (js/get-app.js – landing + menu app)
'Tải app': "Get the app",
'Bấm nút <b>Chia sẻ</b> <span style=\"font-size:1.2rem\">⎋</span> ở thanh địa chỉ của Chrome': "Tap the <b>Share</b> button <span style=\"font-size:1.2rem\">⎋</span> in Chrome’s address bar",
'Cài Lexkite lên iPad': "Install Lexkite on iPad",
'Bấm nút <b>Chia sẻ</b> <span style="font-size:1.2rem">⎋</span> trên thanh trên cùng của Safari': "Tap the <b>Share</b> button <span style=\"font-size:1.2rem\">⎋</span> in Safari’s top bar",
'Cài Lexkite lên Mac': "Install Lexkite on your Mac",
'Trong Safari, chọn <b>Tệp › Thêm vào Dock</b>': "In Safari, choose <b>File › Add to Dock</b>",
'Bấm <b>Thêm</b> – Lexkite sẽ mở như một app': "Click <b>Add</b>. Lexkite will open like any other app",
'Mất kết nối – vẫn ôn tập được, tra từ mới cần mạng': "You're offline. Reviews still work; looking up new words needs a connection",
'Đã có mạng trở lại': 'Back online',
'Chế độ thử nghiệm – dữ liệu tách riêng, không đồng bộ': 'Sandbox mode: data is kept separate and not synced',
}); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, { 'Ngôn ngữ giao diện': 'Interface language', }); })(typeof self !== 'undefined' ? self : this);
/* Nhãn từ loại do Google trả về bằng tiếng Việt */
(function (g) { Object.assign(g.I18N_DICT.en, { 'danh từ': 'noun', 'động từ': 'verb', 'tính từ': 'adjective', 'trạng từ': 'adverb', 'giới từ': 'preposition', 'liên từ': 'conjunction', 'đại từ': 'pronoun', 'thán từ': 'interjection', 'từ hạn định': 'determiner', 'viết tắt': 'abbreviation', 'cụm từ': 'phrase', 'tiền tố': 'prefix', 'hậu tố': 'suffix' }); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, { }); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, { 'Nghĩa theo từ loại': 'Meanings by part of speech', }); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, { 'Lượt ôn': 'Reviews', 'Bài luyện': 'Quizzes', 'Ngày học': 'Days active' }); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, { 'Cài Lexkite như một app': 'Install Lexkite as an app', 'Mở nhanh từ màn hình chính, toàn màn hình, học được cả khi offline': 'Open from your home screen, full screen, works offline', 'Cài ngay – miễn phí': 'Install now – free', 'Đóng': 'Close' }); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, {
'Giọng hiện tại chưa tự nhiên. Mở Lexkite bằng <b>Microsoft Edge</b> để dùng giọng <b>Natural</b> (rất giống người thật, miễn phí).': 'This voice sounds robotic. Open Lexkite in <b>Microsoft Edge</b> to use its free <b>Natural</b> voices (very human-like).',
'Tải giọng chất lượng cao miễn phí: <b>Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → English</b> → chọn giọng có chữ <b>Nâng cao/Premium</b>, rồi mở lại Lexkite.': 'Get free high-quality voices: <b>Settings → Accessibility → Spoken Content → Voices → English</b> → pick an <b>Enhanced/Premium</b> voice, then reopen Lexkite.',
'Cài <b>Google Speech Services</b> (Dịch vụ giọng nói của Google) từ CH Play và tải giọng tiếng Anh chất lượng cao để nghe tự nhiên hơn.': 'Install <b>Speech Services by Google</b> from Google Play and download a high-quality English voice for more natural audio.',
'Dùng Chrome hoặc Edge mới nhất để có giọng đọc tự nhiên hơn.': 'Use the latest Chrome or Edge for more natural voices.',
}); })(typeof self !== 'undefined' ? self : this);
(function (g) { Object.assign(g.I18N_DICT.en, {
'Lexkite – Học từ vựng IELTS & TOEIC miễn phí: flashcard FSRS, từ điển, thi thử': 'Lexkite – Free IELTS & TOEIC vocabulary: FSRS flashcards, dictionary, mock tests',
'Học từ vựng IELTS, TOEIC & TOEFL miễn phí: flashcard FSRS, từ điển song ngữ có phát âm, luyện 4 kỹ năng và thi thử có giải thích chi tiết.': 'Learn IELTS, TOEIC & TOEFL vocabulary free: FSRS flashcards, a bilingual dictionary with pronunciation, 4-skill practice and mock tests with detailed explanations.',
'Quảng cáo': 'Advertisement',
'Xong mục tiêu hôm nay rồi! Giỏi quá 🎉': 'Today’s goal done! Amazing 🎉',
'Học 5 phút với mình để giữ chuỗi nhé!': 'Study 5 minutes with me to keep your streak!',
'Âm thanh': 'Sound',
'Nhắc học': 'Reminders',
'Tính năng': 'Features',
'Đăng nhập': 'Sign in',
'Blog': 'Blog',
'✓ Đã trong sổ thẻ': '✓ In your deck',
"Bạn lỡ quên 1 ngày?": "Missed a day?",
"Xem 1 video ngắn để khôi phục chuỗi 🔥 {n} ngày!": "Watch a short video to restore your 🔥 {n}-day streak!",
"Dùng khiên miễn phí (1 lần mỗi tháng) để khôi phục chuỗi 🔥 {n} ngày!": "Use your free shield (once a month) to restore your 🔥 {n}-day streak!",
"Xem video để cứu chuỗi": "Watch video to save streak",
"Dùng khiên cứu chuỗi": "Use streak shield",
"Chấp nhận bắt đầu lại": "Start over",
"Chưa xem hết video – chuỗi chưa được khôi phục": "Video not finished – streak not restored",
"Chuỗi ngày học đã được giải cứu thành công!": "Your study streak has been saved!",
"✓ Đã nhớ": "✓ Got it",
"Thời điểm vàng": "Golden moment",
"Từ mới lưu": "Recently saved",
"Từ hôm nay": "Word of the moment",
"Tìm trên web…": "Search the web…",
"Mở Lexkite": "Open Lexkite",
"Tắt thẻ ở tab mới": "Turn off new-tab card",
"Thẻ từ vựng ở tab mới": "Vocabulary card on new tab",
"Chia sẻ bộ thẻ": "Share deck",
"Chưa có từ nào để chia sẻ": "No words to share yet",
"Trình duyệt chưa hỗ trợ – hãy cập nhật trình duyệt": "Your browser does not support this – please update it",
"Bộ thẻ từ vựng trên Lexkite: {n}": "Vocabulary deck on Lexkite: {n}",
"{n} từ · người nhận mở link là xem trước và thêm vào lịch ôn của họ.": "{n} words · recipients can preview and add them to their review schedule.",
"Sao chép link": "Copy link",
"Đã sao chép link": "Link copied",
"Đang mở bộ thẻ…": "Opening deck…",
"Link bộ thẻ không hợp lệ": "Invalid deck link",
"Về Sổ từ": "Back to My words",
"Bộ thẻ được chia sẻ": "Shared deck",
"{n} từ · {k} từ mới với bạn": "{n} words · {k} new to you",
"Thêm vào lộ trình ôn FSRS của tôi": "Add to my FSRS review plan",
"Đang thêm…": "Adding…",
"Đã thêm {n} từ vào lịch ôn": "Added {n} words to your reviews",
"Bộ từ của {n}": "{n}'s word list",
"Từ học thuật – bấm để tra": "Academic word – click to look up",
"Gạch chân từ học thuật B2–C2": "Underline B2–C2 academic words",
"⌨️ A câu trước · S lặp câu · D câu sau": "⌨️ A previous line · S repeat line · D next line",
"Học bài: {n} →": "Lesson: {n} →",
"Xong {n} thẻ – tuyệt!": "Done {n} cards – great!",
"⚡ Ôn nhanh {i}/{n}": "⚡ Quick review {i}/{n}",
// ---- js/report-pill.js: nút báo lỗi nổi (phần còn lại ở en/report.js – tải lười) ----
'Báo lỗi': 'Report',
'Xem thêm': 'More',
// ---- nút chuông 🔔 trên thanh trên cùng (phần còn lại ở en/notices.js – tải lười) ----
'Thông báo': 'Notifications',
// ---- ⚡ Chơi nhanh / 🎯 Phong cách tiếng Anh: lối vào ở #/home & trang giới thiệu (phần còn lại ở en/quick.js – tải lười) ----
'Chơi nhanh 15 giây': '15-second Quick Play',
'4 câu cực ngắn · Không sợ sai, giữ phản xạ': '4 bite-sized questions · No pressure, just reflexes',
'Chơi ngay': 'Play now',
}); })(typeof self !== 'undefined' ? self : this);
/* Lời mời cài add-on (web/js/ext-cta.js) */
(function (g) { Object.assign(g.I18N_DICT.en, {"Thêm vào Chrome": "Add to Chrome", }); })(typeof self !== 'undefined' ? self : this);
/* Khóa của nhóm tải lười (toefl/league/call/handoff) mà khung app vẽ ngay (thẻ trang chủ, nút) – giữ trong en.js */
(function (g) { Object.assign(g.I18N_DICT.en, {"Dừng": "Stop", "Bài mẫu": "Model answer", "Hoàn thành": "Finish", "Giải đấu tuần": "Weekly League", "Bảng xếp hạng 30 người học, thăng hạng mỗi tuần": "30-learner leaderboard, promote every week", "Bảng xếp hạng": "Leaderboard", "XP tuần": "Weekly XP", "Gọi Ama & Carlos": "Call Ama & Carlos", "Gọi lại": "Call again", "Cuộc gọi video luyện nói, sửa lỗi nhẹ nhàng": "Video-call speaking practice with gentle corrections", "Xong": "Done", "Chuyển dữ liệu": "Move data"}); })(typeof self !== 'undefined' ? self : this);
/* Trang chủ gọn (1 thẻ "Học tiếp" + khối phụ) · chấm tab Từ vựng */
(function (g) { Object.assign(g.I18N_DICT.en, {"Thêm cho hôm nay": "More for today", "{n} thẻ cần ôn": "{n} cards to review"}); })(typeof self !== 'undefined' ? self : this);
/* Bài học trộn (#/lesson) trên trang chủ – khi cờ lesson_mix bật */
(function (g) { Object.assign(g.I18N_DICT.en, {"Bài học trộn": "Mixed lesson", "Nghe · nói · xếp câu từ chính các từ của bạn": "Listen, speak and build sentences with your own words"}); })(typeof self !== 'undefined' ? self : this);
/* ExitGuard (web/js/exit-guard.js): hỏi khi thoát giữa bài */
(function (g) { Object.assign(g.I18N_DICT.en, {"Thoát bây giờ sẽ mất tiến độ bài này?": "Leave now and lose your progress in this lesson?", "Thoát bài?": "Leave this lesson?", "Tiến độ đã được lưu – lần sau bạn học tiếp từ đây.": "Your progress is saved – next time you'll pick up right here.", "Tiếp tục học": "Keep learning", "Thoát bài học": "Quit lesson"}); })(typeof self !== 'undefined' ? self : this);
/* Thử thách nói 30 giây (lối vào ở Hôm nay/Luyện/kết quả Nói; màn: web/cpack/score30) */
(function (g) { Object.assign(g.I18N_DICT.en, {"Thử thách nói 30 giây": "30-second speaking challenge"}); })(typeof self !== 'undefined' ? self : this);
/* Nhật ký giọng nói ngày 1 vs ngày 30 (lối vào ở Luyện/thẻ điểm 30 s/kết quả Nói; màn: web/cpack/diary-app) */
(function (g) { Object.assign(g.I18N_DICT.en, {"Nhật ký giọng nói": "Voice diary"}); })(typeof self !== 'undefined' ? self : this);
/* Thiết lập P1-11: hỏi lại mục tiêu + cường độ 1 lần ở Hôm nay sau bài đầu (app.js planAsk) */
(function (g) { Object.assign(g.I18N_DICT.en, {"Chỉnh mục tiêu và cường độ học?": "Adjust your goal and study pace?", "Mình đang để mặc định: mục tiêu {t} · {m} phút/ngày. Chỉnh trong 20 giây, hoặc để sau – lúc nào cũng đổi được ở Cài đặt.": "We picked defaults for you: target {t} · {m} min/day. Adjust them in 20 seconds or later – you can always change them in Settings.", "Chỉnh ngay": "Adjust now"}); })(typeof self !== 'undefined' ? self : this);
/* Chuỗi P1-11: quà đóng băng bài đầu + tự đóng băng 2 ngày (app.js applyFreeze/reward, streak-ui) */
(function (g) { Object.assign(g.I18N_DICT.en, {"Quà bài học đầu tiên: 1 lượt đóng băng – lỡ học 1 ngày, chuỗi vẫn được giữ.": "First-lesson gift: 1 streak freeze – miss a day and your streak stays safe.", "Bạn lỡ học {d} ngày, nhưng Lexkite đã tự động dùng {d} lượt đóng băng để giữ chuỗi 🔥{n} ngày của bạn!": "You missed {d} days, but Lexkite automatically used {d} streak freezes to keep your 🔥{n}-day streak!"}); })(typeof self !== 'undefined' ? self : this);
