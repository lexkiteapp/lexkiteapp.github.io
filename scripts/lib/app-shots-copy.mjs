// Nội dung & phong cách dùng chung cho ảnh cửa hàng app (Google Play: scripts/play-shots.mjs · App Store: scripts/ios-shots.mjs).
// Chữ trên ảnh chỉ nói đúng tính năng có thật trong web/js; không "best/#1", không giá, không tên nền tảng khác.
import fs from 'fs';
export const ICON = 'data:image/svg+xml;base64,' + fs.readFileSync('web/icons/icon.svg').toString('base64');
export const FONT = '<link rel="preconnect" href="https://fonts.gstatic.com"><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;700;800&display=block" rel="stylesheet">';

// Màn hình (giao diện Stitch v2, 10/11): route, chữ theo ngôn ngữ [nhãn, tiêu đề (<em> = chữ nhấn), phụ đề], chip nổi 'emoji|chữ' tuỳ chọn.
// Chữ chỉ nói đúng tính năng có thật trong web/js (home = Hôm nay + Lộ trình, lesson = js/lesson, vocab-hub.js, hubs.js skills, call.js, retention.js streak).
export const SCREENS = [
  { r: 'home', wait: 6000, chip: { en: '🔥|Daily streak', vi: '🔥|Chuỗi ngày học' },
    en: ['Learn English', 'Words, exams <em>&amp; speaking</em> – every day', 'A short daily path of new words, reviews and practice, built around your goal.'],
    vi: ['Học tiếng Anh', 'Từ&nbsp;vựng, luyện&nbsp;thi <em>&amp; nói</em> – mỗi&nbsp;ngày', 'Lộ trình ngắn mỗi ngày: từ mới, ôn tập và luyện tập theo mục tiêu của bạn.'] },
  { r: 'vocab', en: ['Vocabulary', 'Words you will <em>actually remember</em>', 'Pictures, audio and FSRS spaced repetition bring each word back right before you forget.'],
    vi: ['Từ vựng', 'Từ vựng <em>nhớ thật sự</em>', 'Ảnh, âm thanh và lặp lại ngắt quãng FSRS đưa từ quay lại đúng lúc bạn sắp quên.'] },
  { r: 'lesson?demo=1', wait: 6000, tap: ['.lsn-start'], en: ['Bite-size lessons', 'Short lessons <em>that really stick</em>', 'Listen, tap, speak and type – every answer checked instantly.'],
    vi: ['Bài học ngắn', 'Bài học ngắn, <em>nhớ thật lâu</em>', 'Nghe, chạm, nói và gõ – mỗi câu trả lời được chấm ngay.'] },
  { r: 'cambridge', en: ['Exam practice', 'IELTS · TOEIC · TOEFL <em>&amp; Cambridge</em>', 'Placement test, timed mock tests with explanations and your score history.'],
    vi: ['Luyện thi', 'IELTS · TOEIC · TOEFL <em>&amp; Cambridge</em>', 'Kiểm tra trình độ, thi thử tính giờ có giải thích và lịch sử điểm.'] },
  { r: 'call', wait: 6000, chip: { en: '🎙️|Speak out loud', vi: '🎙️|Nói thành tiếng' },
    en: ['Speaking practice', 'Practice calls with <em>Emma &amp; James</em>', 'Your AI teachers ask, you answer out loud – then see fixes and a fluency note.'],
    vi: ['Luyện nói', 'Gọi luyện nói cùng <em>Emma &amp; James</em>', 'Giáo viên AI hỏi, bạn trả lời thành tiếng – rồi xem lỗi đã sửa và nhận xét độ trôi chảy.'] },
  { r: 'pron', hideText: /ELSA/, en: ['Pronunciation', 'Sound <em>clearer</em> in English', 'Sentence rhythm, weak forms and tricky sound pairs – practise with your microphone.'],
    vi: ['Phát âm', 'Phát âm tiếng Anh <em>rõ hơn</em>', 'Nhịp câu, dạng yếu và cặp âm dễ nhầm – luyện bằng micro của bạn.'] },
  { r: 'streak', en: ['Progress &amp; goals', 'Keep your <em>streak alive</em>', 'Daily goals, streaks and XP – day or night, in 15 languages.'],
    vi: ['Tiến bộ &amp; mục tiêu', 'Giữ <em>chuỗi ngày học</em>', 'Mục tiêu ngày, chuỗi ngày và XP – ngày hay đêm, 15 ngôn ngữ.'] },
];
export const FEATURE = {
  en: ['Learn English: <em>words, exams &amp; speaking</em>', ['No login', 'Works offline', 'IELTS · TOEIC · TOEFL', 'Speak with AI teachers']],
  vi: ['Học&nbsp;tiếng&nbsp;Anh: <em>từ&nbsp;vựng, luyện&nbsp;thi &amp; nói</em>', ['Không cần đăng nhập', 'Học offline', 'IELTS · TOEIC · TOEFL', 'Nói với giáo viên AI']],
};

// Ẩn thứ chỉ có trên web / thông báo tạm (toast "chế độ thử nghiệm", nút cài PWA, nút báo lỗi) – app Android không hiện
// + nút 'Đăng nhập Google' (#avatarBtn.gsi, hiện chữ G khi chưa đăng nhập) và gợi ý trong ô tra từ (bị cắt 'Se…' ở khung hẹp): ảnh store không hiện
export const HIDE = '#toast,.install-nudge,#installBtn,.lk-rep,#lkRep,#avatarBtn.gsi{display:none!important}#gq::placeholder{color:transparent!important}.hb-s em{display:none!important}';

export const BG = `background:radial-gradient(900px 700px at 100% -5%,rgba(255,176,84,.30),transparent 60%),radial-gradient(900px 800px at -15% 105%,rgba(31,122,114,.55),transparent 60%),linear-gradient(165deg,#0B3233,#0F3D3E 45%,#123f40);`;
export const BASECSS = `*{box-sizing:border-box;margin:0}body{overflow:hidden;font-family:"Be Vietnam Pro","Noto Sans","Noto Sans CJK JP",system-ui,sans-serif;color:#fff;${BG}position:relative}
em{font-style:normal;padding:0 .06em .12em 0;background:linear-gradient(90deg,#FFB054,#F2553B);-webkit-background-clip:text;background-clip:text;color:transparent}
.brand{display:flex;align-items:center;gap:14px;font-weight:800;letter-spacing:-.02em}.brand img{border-radius:22%;box-shadow:0 8px 22px rgba(0,0,0,.35)}.brand b{color:#FFB054;font-weight:800}`;
