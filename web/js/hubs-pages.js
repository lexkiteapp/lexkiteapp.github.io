/* Trang trung tâm Kỹ năng (#/skills, #/skill/<k>) + Thi thử (#/tests) bản cổ điển, tách khỏi khung app (hubs.js) – gói lười 'hubp'.
 * Bản Stitch v2 (skills-hub.js, tests-hub.js) vẫn nhận SK/itemsFor/cnt/EXAMS từ đây. Dùng chung từ khung: App.EXAMS, App.exam, App.hub (head, SK). */
(function () {
  const { esc } = UI;
  const App = window.App;
  const { state, routes } = App;
  const view = App.view;
  const EXAMS = App.EXAMS, { head, SK } = App.hub;

  const card = (href, ic, title, desc, meta = '') => `<a class="card hover hub-card" href="${href}"><span class="hub-ic" aria-hidden="true">${ic}</span><span class="hub-tx"><b>${title}</b><small>${desc}</small></span>${meta ? `<span class="hub-meta">${meta}</span>` : ''}</a>`;
  const sect = (title, html) => `<h3 class="set-h hub-h">${title}</h3><div class="hub-grid">${html}</div>`;
  const examBtn = () => `<button type="button" class="btn sm ghost" data-exam-pick>${UI.icon(EXAMS[App.exam()].ic)} ${esc(EXAMS[App.exam()].short)} · ${t('Đổi')}</button>`;
  const cnt = o => Object.keys(o || {}).length;

  // Nội dung từng kỹ năng theo kỳ thi: [đường dẫn, biểu tượng, tên, mô tả]
  const TOEFL_T = (k, ic, n, d) => ['#/toefl-p/' + k, ic, n, d];
  const CONTENT = {
    listening: {
      ielts: () => [['#/listening', UI.icon('headphones'), t('Luyện theo phần'), t('Part 1–4, có transcript và giải thích')], ['#/practice/listen', UI.icon('keyboard'), t('Nghe – gõ từ'), t('Nghe từ trong sổ và gõ lại')], ['#/watch', UI.icon('monitor'), t('Học qua video'), t('Video YouTube theo chủ đề, lặp đoạn, lưu từ')], ['#/stories', UI.icon('book-open'), t('Truyện & podcast'), t('Đọc và nghe theo cấp A1–C1, chạm từ để học')]],
      toeic: () => [['#/toeic', UI.icon('briefcase'), t('TOEIC Part 1–4'), t('Mô tả tranh, hỏi – đáp, hội thoại, bài nói')], ['#/watch', UI.icon('monitor'), t('Học qua video'), t('Video YouTube theo chủ đề, lặp đoạn, lưu từ')]],
      toefl: () => [TOEFL_T('response', UI.icon('message-circle'), 'Listen and Choose a Response', t('Chọn câu đáp phù hợp')), TOEFL_T('conversation', UI.icon('users'), 'Listen to a Conversation', t('Hội thoại đời sống')), TOEFL_T('announcement', UI.icon('megaphone'), 'Listen to an Announcement', t('Thông báo trong trường')), TOEFL_T('talk', UI.icon('graduation-cap'), 'Listen to an Academic Talk', t('Bài giảng ngắn')), ['#/watch', UI.icon('monitor'), t('Học qua video'), t('Video YouTube theo chủ đề, lặp đoạn, lưu từ')]],
      general: () => [['#/listening', UI.icon('headphones'), t('Luyện nghe'), t('Bài nghe theo trình độ, có transcript')], ['#/practice/listen', UI.icon('keyboard'), t('Nghe – gõ từ'), t('Nghe từ trong sổ và gõ lại')], ['#/watch', UI.icon('monitor'), t('Học qua video'), t('Video YouTube theo chủ đề, lặp đoạn, lưu từ')]],
    },
    reading: {
      ielts: () => [['#/reading', UI.icon('newspaper'), t('Bài đọc theo trình độ'), t('30 bài, có thể làm ở chế độ thi trên máy')], ['#/rtype', UI.icon('target'), t('Luyện theo dạng câu hỏi'), t('True/False/Not Given, Matching, điền từ…')], ['#/paraphrase', UI.icon('repeat'), t('Luyện paraphrase'), t('Nhận ra cách bài đọc diễn đạt lại từ khóa câu hỏi')], ['#/cbt', UI.icon('monitor'), t('Đọc trên máy tính'), t('Giao diện như thi IELTS trên máy')]],
      toeic: () => [['#/toeic', UI.icon('briefcase'), t('TOEIC Part 5–7'), t('Điền câu, điền đoạn, đọc hiểu')]],
      toefl: () => [TOEFL_T('cw', UI.icon('puzzle'), 'Complete the Words', t('Điền chữ còn thiếu')), TOEFL_T('daily', UI.icon('smartphone'), 'Read in Daily Life', t('Tin nhắn, thông báo, email')), TOEFL_T('academic', UI.icon('library'), 'Read an Academic Passage', t('Đoạn văn học thuật ngắn'))],
      general: () => [['#/reading', UI.icon('newspaper'), t('Bài đọc theo trình độ'), t('Đọc vừa sức, lưu từ mới kèm câu gốc')], ['#/stories', UI.icon('book-open'), t('Truyện & podcast'), t('Đọc và nghe theo cấp A1–C1, chạm từ để học')]],
    },
    writing: {
      ielts: () => [['#/task1', UI.icon('trending-up'), t('Task 1 – Biểu đồ'), t('Mô tả số liệu, có bài mẫu')], ['#/write', UI.icon('pen-line'), 'Writing Task 2', t('Viết luận, AI chấm theo 4 tiêu chí')], ['#/ideas', UI.icon('lightbulb'), t('Ngân hàng ý tưởng'), t('Ý tưởng và từ vựng theo chủ đề')], ['#/models', UI.icon('file-text'), t('Bài mẫu band 8'), t('Có đánh dấu cụm từ hay và từ nối')]],
      ieltsgt: () => [['#/letters', UI.icon('mail'), t('Task 1 – Viết thư'), t('Thư trang trọng, bán trang trọng, thân mật')], ['#/write', UI.icon('pen-line'), 'Writing Task 2', t('Viết luận, AI chấm theo 4 tiêu chí')], ['#/ideas', UI.icon('lightbulb'), t('Ngân hàng ý tưởng'), t('Ý tưởng và từ vựng theo chủ đề')], ['#/models?t=gt', UI.icon('file-text'), t('Thư mẫu band 8'), t('Có đánh dấu cụm từ hay và từ nối')]],
      toefl: () => [TOEFL_T('sentence', UI.icon('brick-wall'), 'Build a Sentence', t('Sắp xếp từ thành câu')), TOEFL_T('email', UI.icon('mail'), 'Write an Email', t('Viết email theo tình huống')), TOEFL_T('discussion', UI.icon('message-circle'), 'Write for an Academic Discussion', t('Thảo luận trên lớp học trực tuyến'))],
      general: () => [['#/write', UI.icon('pen-line'), t('Luyện viết'), t('Viết đoạn văn, AI sửa lỗi và gợi ý')], ['#/phrases', UI.icon('puzzle'), t('Cụm từ & cấu trúc'), t('Cấu trúc hay dùng')]],
    },
    speaking: {
      ielts: () => [['#/speaking/p1', UI.icon('smile'), 'Speaking Part 1', t('Câu hỏi quen thuộc về bản thân')], ['#/speaking/p2', UI.icon('timer'), 'Speaking Part 2', t('Nói 2 phút theo thẻ đề')], ['#/speaking/p3', UI.icon('brain'), 'Speaking Part 3', t('Thảo luận sâu, nêu quan điểm')]],
      toefl: () => [TOEFL_T('repeat', UI.icon('repeat'), 'Listen and Repeat', t('Nghe và nhắc lại câu')), TOEFL_T('interview', UI.icon('mic'), 'Take an Interview', t('Trả lời phỏng vấn ngắn'))],
      general: () => [['#/speaking/p1', UI.icon('smile'), t('Luyện nói'), t('Trả lời câu hỏi đời thường, ghi âm và nghe lại')], ['#/pron', UI.icon('a-large-small'), t('Phát âm'), t('Âm khó, trọng âm, nối âm')]],
    },
  };
  CONTENT.listening.ieltsgt = CONTENT.listening.ielts; CONTENT.reading.ieltsgt = CONTENT.reading.ielts; CONTENT.speaking.ieltsgt = CONTENT.speaking.ielts;
  const FIX = () => ['#/fix', UI.icon('pen-line'), t('Sửa ngữ pháp'), t('Dán đoạn văn – gạch chân lỗi, sửa 1 chạm')];
  const RP = () => ['#/roleplay', UI.icon('briefcase'), t('Roleplay công sở'), t('Đóng vai họp, phỏng vấn, đàm phán với AI')], CALL = () => ['#/call', UI.icon('phone'), t('Gọi {a} & {b}', { a: Chars.name('ama'), b: Chars.name('carlos') }), t('Cuộc gọi video luyện nói, sửa lỗi nhẹ nhàng')];
  const INTERP = () => ['#/interpret', UI.icon('globe'), t('Phiên dịch'), t('Hai người, hai ngôn ngữ: nói – dịch – học từ mới, miễn phí')];
  const CONF = () => ['#/confidence', UI.icon('message-circle'), t('Giao tiếp tự tin'), t('Nói tự tin trong tình huống thật · 5–8 phút/bài')];
  const itemsFor = (sk, ex) => (CONTENT[sk][ex] || (() => null))();
  const tiles = list => list.map(([h, ic, n, d]) => card(h, ic, esc(n), d)).join('');

  routes.skills = function () {
    if (App.ux1On && App.ux1On() && App.skillsV2 && self.ST2 && ST2.skills) return App.skillsV2({ SK, itemsFor, cnt });
    const ex = App.exam(), g = state.game || {};
    const done = { listening: cnt(g.listenDone), reading: cnt(g.readDone), grammar: cnt(g.grammarDone), pron: cnt(g.pronDone), mediate: cnt(g.medBest) };
    const skillCard = k => { const list = itemsFor(k, ex); return list ? card('#/skill/' + k, UI.icon(SK[k].ic), SK[k].name(), list.map(x => esc(x[2])).slice(0, 3).join(' · '), done[k] ? t('{n} bài đã làm', { n: done[k] }) : '') : ''; };
    const off = Object.keys(SK).filter(k => !itemsFor(k, ex));
    view.innerHTML = head(UI.icon('target') + ' ' + t('Kỹ năng'), t('Luyện từng kỹ năng theo đúng dạng bài của kỳ thi bạn chọn.'), examBtn())
      + `<a class="card hover hub-hero" href="#/courses"><span class="hub-ic" aria-hidden="true">${UI.icon('library')}</span><span class="hub-tx"><b>${t('Khóa học theo lộ trình')}</b><small>${t('Học theo chương, tự đánh dấu hoàn thành, luôn biết bài tiếp theo')}</small></span><span class="chev" aria-hidden="true">›</span></a>`
      + `<div class="hub-grid">${Object.keys(SK).map(skillCard).join('')}
        ${card('#/grammar', UI.icon('ruler'), t('Ngữ pháp'), t('Bài học ngắn kèm bài tập'), done.grammar ? t('{n} bài đã làm', { n: done.grammar }) : '')}
        ${card('#/pron', UI.icon('a-large-small'), t('Phát âm'), t('Âm khó, trọng âm, chấm phát âm từ'), done.pron ? t('{n} bài đã làm', { n: done.pron }) : '')}
        ${card('#/interpret', UI.icon('globe'), t('Phiên dịch'), t('Hai người, hai ngôn ngữ: nói – dịch – học từ mới, miễn phí'))}
        ${card('#/mediate', UI.icon('users'), t('Trung gian'), t('Chuyển ý từ nguồn tiếng Anh cho đúng người cần'), done.mediate ? t('{n} bài đã làm', { n: done.mediate }) : '')}</div>`
      + (off.length ? `<p class="small muted" style="margin-top:.8rem">${t('{exam} không thi {skills}.', { exam: EXAMS[ex].short, skills: off.map(k => SK[k].name()).join(', ') })} <a href="#/skill/${off[0]}">${t('Vẫn muốn luyện?')}</a></p>` : '')
      + (App.ux1On && App.ux1On() ? sect(t('Luyện'), card('#/train', UI.icon('zap'), t('Luyện'), t('Mọi bài luyện theo nhóm, luyện thi trước'))) : '')
      + sect(t('Ôn lại'), card('#/mistakes', UI.icon('book-x'), t('Sổ lỗi sai'), t('Làm lại các câu đã sai để không sai lần nữa'))
        + card('#/tests', UI.icon('flag'), t('Thi thử'), t('Làm đề đầy đủ có tính giờ khi đã sẵn sàng')));
  };

  routes.skill = function (k) {
    if (!SK[k]) { location.replace(location.pathname + location.search + '#/skills'); return; }
    const ex = App.exam(), mine = (x => k === 'speaking' ? [...(x || []), CONF(), RP(), CALL(), INTERP()] : k === 'writing' && x ? [...x, FIX()] : x)(itemsFor(k, ex));
    const others = Object.keys(EXAMS).filter(e => e !== ex && e !== 'general' && itemsFor(k, e) && !(e === 'ieltsgt' && ex === 'ielts' && k !== 'writing') && !(e === 'ielts' && ex === 'ieltsgt' && k !== 'writing'));
    view.innerHTML = head(UI.icon(SK[k].ic) + ' ' + SK[k].name(), mine ? t('Dạng bài {exam}', { exam: EXAMS[ex].name }) : t('{exam} không thi kỹ năng này – bạn vẫn có thể luyện theo kỳ thi khác bên dưới.', { exam: EXAMS[ex].short }), examBtn())
      + (mine ? `<div class="hub-grid">${tiles(mine)}</div>` : '')
      + (others.length ? `<details class="hub-more" ${mine ? '' : 'open'}><summary>${t('Kỳ thi khác')}</summary>${others.map(e => `<h3 class="set-h hub-h">${UI.icon(EXAMS[e].ic)} ${esc(EXAMS[e].name)}</h3><div class="hub-grid">${tiles(itemsFor(k, e))}</div>`).join('')}</details>` : '')
      + `<p class="small muted" style="margin-top:1rem">${UI.icon('flag')} ${t('Muốn làm đề đầy đủ có tính giờ?')} <a href="#/tests">${t('Đến Thi thử')} →</a></p>`;
  };

  // ---------- Thi thử ----------
  routes.tests = App.guard(async function () {
    const w = App.W;
    if (App.ux1On && App.ux1On() && App.testsV2 && self.ST2 && ST2.tests) return App.testsV2({ EXAMS });
    const ex = App.exam(), g = state.game || {};
    const mocks = await w(Core.Store.get('mocks', []));
    const toeic = (g.toeicTests || []).slice(-5).reverse(), lb = g.listenBest || {};
    const T = {
      ielts: [card('#/mock', UI.icon('flag'), t('Thi thử IELTS 4 kỹ năng'), t('Nghe – Đọc – Viết – Nói, có quy đổi band')), card('#/listening', UI.icon('headphones'), t('Đề Listening 40 câu'), t('Chọn đề ở trang Luyện nghe, làm như thi thật')), card('#/cbt', UI.icon('monitor'), t('Đề Reading trên máy (60 phút)'), t('3 passage, giao diện như thi trên máy'))],
      toeic: [card('#/toeic', UI.icon('briefcase'), t('Đề TOEIC đầy đủ'), t('Listening & Reading, quy đổi điểm 10–990'))],
      toefl: [card('#/toefl', UI.icon('landmark'), t('Luyện theo phần TOEFL iBT'), t('Reading, Listening, Writing, Speaking theo đúng dạng bài 2026'))],
      general: [card('#/grammar/mix?n=40', UI.icon('ruler'), t('Kiểm tra ngữ pháp 40 câu'), t('Trộn mọi chủ điểm, chấm ngay')), card('#/cambridge', UI.icon('landmark'), 'Cambridge English', t('Đề A2 Key → C2 Proficiency: Đọc & Viết, Nghe, Nói'))],
    };
    T.ieltsgt = T.ielts;
    const rows = [...mocks.slice(0, 5).map(m => [m.date || m.at, 'IELTS', t('Thi thử 4 kỹ năng'), m.overall != null ? 'Band ' + m.overall : '']),
      ...toeic.map(x => [x.at || x.date, 'TOEIC', t('Đề {n}', { n: x.n }), x.total + '/990']),
      ...Object.entries(lb).map(([n, b]) => ['', 'IELTS', 'Listening Test ' + n, 'Band ' + b])].slice(0, 8);
    const fmt = d => { if (!d) return ''; try { return new Date(d).toLocaleDateString(I18N.lang()); } catch (e) { return ''; } };
    view.innerHTML = head(UI.icon('flag') + ' ' + t('Thi thử'), t('Làm đề đầy đủ có tính giờ để biết mình đang ở đâu.'), examBtn())
      + `<div class="hub-grid">${card('#/placement', UI.icon('compass'), t('Kiểm tra trình độ (5 phút)'), state.settings.placement ? t('Làm lại để cập nhật trình độ') : t('Biết ngay trình độ để có lộ trình phù hợp'))}${(T[ex] || T.ielts).join('')}</div>`
      + `<h3 class="set-h hub-h" id="history">${UI.icon('trending-up')} ${t('Lịch sử điểm')}</h3>`
      + (rows.length ? `<div class="set-list">${rows.map(r => `<div class="set-row"><div class="set-l"><span>${esc(r[2])}</span><small>${esc(r[1])}${fmt(r[0]) ? ' · ' + fmt(r[0]) : ''}</small></div><div class="set-c"><b>${esc(r[3])}</b></div></div>`).join('')}</div>`
        : `<div class="card empty-note"><p class="muted" style="margin:0">${t('Chưa có bài thi nào. Làm bài kiểm tra trình độ 5 phút để bắt đầu.')}</p></div>`)
      + `<details class="hub-more"><summary>${t('Kỳ thi khác')}</summary><div class="hub-grid">${Object.keys(T).filter(e => e !== ex && e !== 'ieltsgt' && !(ex === 'ieltsgt' && e === 'ielts')).map(e => T[e].join('')).join('')}</div></details>`;
    if (window.ST2 && ST2.hubPage) ST2.hubPage(view); // thanh hub chung 5 tab
  });
})();
