#!/bin/bash
# Gộp từ điển giao diện theo nhóm (web/js/i18n/en/*.js) thành 1 file js/i18n/en.js (1 request, thống nhất thuật ngữ)
cd "$(dirname "$0")/../web/js/i18n" || exit 1
# Nhóm tải lười: KHÔNG gộp vào en.js (khung app có ngân sách dung lượng) – module tự nạp js/i18n/en/<nhóm>.js khi mở.
# structs cambridge toefl league call handoff: chuỗi của trang tải lười → nạp qua gói i18nx (App.need luôn nạp trước mọi gói, js/app.js).
# verbs exams skills: chuỗi trang Chia động từ/Sửa ngữ pháp, đề thi, Ngữ pháp/Speaking/Phát âm → gói i18nl (App.need); khóa khung app/add-on cần ngay ở en/xcore.js.
# writecheck: chuỗi luật soát lỗi viết (writecheck-rules.js, fixer, add-on) → gói i18nl (App.need); add-on đọc thẳng en/writecheck.js (en) và <lang>/writecheck.js (REMX ở extension/background.js). 2 khóa khung dùng ('Lỗi chính tả' ở study.js, 'Vì sao?' ở thẻ bài) nằm ở khối thống nhất thuật ngữ bên dưới.
# ext: chữ giao diện add-on (content/popup/background) → add-on đọc <lang>/ext.js (REMX ở extension/background.js); web không nạp. Khóa web dùng (15 khóa) nằm ở khối thống nhất thuật ngữ bên dưới.
# topics: tên & mô tả bộ từ của cpack/lib → nạp cùng gói words/tsl (bundles.js); khóa khung dùng ngay ở en/topicscore.js (BE4).
# lazyui: chuỗi CHỈ module tải lười dùng, chuyển khỏi en.js 28/10 (khung app có chỗ trống) → gói i18nl. Báo khóa nên chuyển: node scripts/test/shell-size.mjs.
# i18n-missing.mjs / i18n-qa.mjs đọc danh sách này để kiểm cả các nhóm đó.
LAZY="xplan ext interpret stories mediate outcomes cando arrange watch ux1 ux1b v2 v2b speak goal lesson ret adoffer report anki usage explain account extpanel share export criteria rhythm notices pathx pathn lcardui rpbasic resources qtips tlui quick lfx wfeed classroom lvideo confidence rmodes nextstep ads remind d4 turbo d5 install getapp structs cambridge toefl league call handoff pron dlg ota speakt ideast verbs exams skills say score30 lazyui v2web espr storenotes diary firstlesson writecheck tphoto topics tlines longaudio"
{
  echo '/* English UI – FILE SINH TỰ ĐỘNG từ js/i18n/en/*.js bằng scripts/build-i18n.sh. Đừng sửa tay. */'
  for f in core topicscore writing xcore study shell hubs roleplay streak; do cat "en/$f.js"; echo; done
  cat <<'X'
/* Thống nhất thuật ngữ khi nhiều nhóm dùng chung 1 khóa */
(function (g) { Object.assign(g.I18N_DICT.en, {
  'Kiểm tra': 'Check', 'Tiếp tục': 'Continue', 'Bỏ qua': 'Skip', 'Điền từ': 'Fill in the blank', 'Chọn nghĩa đúng': 'Choose the correct meaning',
  'Học thông minh': 'Smart Learn', 'Phòng viết': 'Writing room', 'Đọc hiểu': 'Reading', 'Đáp án': 'Answer', 'Tra từ': 'Look up a word', 'Dịch câu': 'Translate',
  'Máy nghe được: “{heard}”': 'We heard: “{heard}”', 'Chế độ luyện tập': 'Practice modes',
  'Lỗi chính tả': 'Spelling', 'Vì sao?': 'Why?',
  // add-on (ext) – 15 khóa web cũng dùng
  'Nghe câu ví dụ': 'Play example',
  'Nghe giọng Anh–Mỹ': 'American pronunciation',
  '✓ Đã lưu': '✓ Saved',
  '✓ Đã chép': '✓ Copied',
  'mới': 'new',
  'Mục tiêu': 'Goal',
  'Tắt': 'Off',
  'vừa xong': 'just now',
  '{n} phút trước': '{n} min ago',
  '{n} giờ trước': '{n} h ago',
  '{n} ngày trước': '{n} days ago',
  'Thử lại': 'Retry',
  'Ôn ngay': 'Review now',
  'AI đang bận – thử lại sau ít phút.': 'AI is busy right now – try again in a few minutes.',
  'AI không dùng được khi ngoại tuyến – kết nối mạng rồi thử lại.': 'AI is unavailable offline – connect to the internet and try again.',
}); })(typeof self !== 'undefined' ? self : this);
X
} > en.js
node ../../../scripts/gen-hero.mjs >/dev/null  # khung trang chào mừng dựng sẵn (LCP nhanh)
node ../../../scripts/split-i18n.mjs >/dev/null # tách nhóm tải lười cho 13 ngôn ngữ ngoài en (nguồn i18n/ui/<lang>)
node ../../../scripts/i18n-pack.mjs >/dev/null  # nguồn i18n/ui → gói chạy khóa băm web/js/i18n/<lang>(.js|/<nhóm>.js) – docs/I18N-PIPELINE.md
