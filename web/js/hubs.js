/* 5 mục chính + chọn kỳ thi (nội dung lọc theo kỳ); trang trung tâm chỉ dẫn đường, không tải gói nặng. Phần khung: kỳ thi, Tôi, blog, đường dẫn ngược; trang Kỹ năng/Thi thử ở js/hubs-pages.js (gói lười hubp). */
(function () {
  const { esc, toast } = UI;
  const App = window.App;
  const { state, routes } = App;

  const EXAMS = {
    ielts: { short: 'IELTS', name: 'IELTS Academic', ic: 'graduation-cap' },
    ieltsgt: { short: 'IELTS GT', name: 'IELTS General Training', ic: 'luggage' },
    toeic: { short: 'TOEIC', name: 'TOEIC Listening & Reading', ic: 'briefcase' },
    toefl: { short: 'TOEFL', name: 'TOEFL iBT', ic: 'landmark' },
    general: { short: 'General', get name() { return t('Tiếng Anh nền tảng'); }, ic: 'sprout' },
  };
  // Kỳ thi đang chọn: cài đặt → mục tiêu đã đặt → đã làm bài kiểm tra IELTS → mặc định IELTS
  App.exam = () => { const s = state.settings; const e = s.exam || (s.goal && s.goal.exam) || 'ielts'; return EXAMS[e] ? e : 'ielts'; };
  // Nhãn điểm mục tiêu (CEFR lưu 1–6 = A1–C2): ở khung app vì tab Tôi (ux1-me.js) dùng trước khi gói lười goal.js tải
  App.goalLabel = g => (g.exam === 'general' ? ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][g.target - 1] || '' : String(g.target));
  App.EXAMS = EXAMS;
  // <exam-target> Mục tiêu thuộc đúng thang của kỳ đang chọn; đổi kỳ: nhớ số kỳ cũ, không mượn sang kỳ mới
  const TG_RANGE = { ielts: [0, 9], ieltsgt: [0, 9], toeic: [10, 990], toefl: [1, 6] };
  App.targetFits = (ex, v) => { if (v == null || v === '') return false; if (ex === 'general') return /^(A1|A2|B1|B2|C1|C2)\b/i.test(String(v)); const r = TG_RANGE[ex], n = parseFloat(v); return !!r && n >= r[0] && n <= r[1]; };
  const alignTrack = (s, e) => { const c = s.tracks; if (!c || !c.cur || !s.exam) return; if (c.cur === 'work' && (e === 'general' || e === 'toeic')) return;
    let want = { ielts: 'ielts', ieltsgt: 'ielts', toeic: 'toeic', toefl: 'toefl' }[e]; if (e === 'general') want = ['ielts', 'toeic', 'toefl'].includes(c.cur) ? 'comm' : c.cur;
    if (want && c.cur !== want) { if (c.on && !c.on.includes(want)) c.on.push(want); c.cur = want; }
    if (want === 'ielts') (c.v || (c.v = {})).ielts = e === 'ieltsgt' ? 'gt' : 'ac'; };
  const stashGoal = (s, e) => { if (s.goal && s.goal.exam && s.goal.exam !== e) { (s.goalsBy || (s.goalsBy = {}))[s.goal.exam] = s.goal; delete s.goal; } if (!s.goal && s.goalsBy && s.goalsBy[e]) s.goal = s.goalsBy[e]; };
  App.moveExamTarget = (s, from, to) => { if (from === to) return; const m = s.targets || (s.targets = {}); if (from && App.targetFits(from, s.examTarget)) m[from] = s.examTarget; s.examTarget = m[to] || ''; stashGoal(s, to); if (s.goal && s.goal.exam === to) s.examTarget = App.goalLabel(s.goal); alignTrack(s, to); };
  App.fixExamTarget = (s = state.settings) => { if (!s) return; const e = EXAMS[s.exam] ? s.exam : (s.goal && EXAMS[s.goal.exam] ? s.goal.exam : 'ielts'); stashGoal(s, e);
    const pk = s.goalPick; if (s.examTarget && (!App.targetFits(e, s.examTarget) || (pk && pk.exam && pk.exam !== e && parseFloat(s.examTarget) === pk.target))) s.examTarget = '';
    if (!s.examTarget && s.goal && s.goal.exam === e) s.examTarget = App.goalLabel(s.goal); if (!s.examTarget && s.targets && s.targets[e]) s.examTarget = s.targets[e]; alignTrack(s, e); };
  // </exam-target>
  App.setExam = async e => { if (!EXAMS[e]) return; const s0 = state.settings; App.moveExamTarget(s0, App.exam(), e); s0.exam = e; alignTrack(s0, e); await App.saveSettings(); if (window.Sync) Sync.schedule(); App.updateExamChip(); toast(EXAMS[e].name); App.route(); };
  App.updateExamChip = () => { App.fixExamTarget(); const b = document.getElementById('examChip'); if (!b) return; const x = EXAMS[App.exam()]; b.innerHTML = `<span class="tl-f tl-flag" aria-hidden="true">${Target.table(Target.cur()).em}</span><span aria-hidden="true">${UI.icon(x.ic)}</span> ${esc(x.short)} <span class="chev" aria-hidden="true">▾</span>`; b.title = t('Kỳ thi của bạn') + ': ' + x.name; b.hidden = Target.cur() !== 'en'; // kỳ thi IELTS/TOEIC… chỉ của tiếng Anh: ngôn ngữ đích khác → ẩn (nút cờ #tlBtn đổi ngôn ngữ)
    const tb = document.getElementById('tlBtn'); if (tb) tb.title = tb.ariaLabel = t('Ngôn ngữ đang học'); document.querySelectorAll('.tl-flag').forEach(f => f.textContent = Target.table(Target.cur()).em); };
  App.examPicker = () => App.need('tlpick').then(() => window.TLPick && TLPick.exam()).catch(() => {});   // bảng chọn ngôn ngữ + kỳ thi: gói lười tlpick (cpack/tl-app/tl-pick.js), không nằm ở khung
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#examChip')) App.examPicker(); else if (e.target.closest && e.target.closest('#tlBtn')) App.need('settings').then(() => App.tlMenu()); });

  // ---------- Khối dựng dùng chung ----------
  const head = (h1, sub, extra = '') => `<div class="page-head"><div><h1>${h1}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${extra}</div>`;
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-exam-pick]')) App.examPicker(); });

  // ---------- Kỹ năng (tên 4 kỹ năng cho đường dẫn ngược; trang #/skills #/skill #/tests ở js/hubs-pages.js) ----------
  const SK = {
    listening: { ic: 'headphones', name: () => t('Nghe hiểu') },
    reading: { ic: 'newspaper', name: () => t('Đọc hiểu') },
    writing: { ic: 'pen-line', name: () => t('Viết') },
    speaking: { ic: 'message-circle', name: () => t('Nói') },
  };
  App.hub = { head, SK }; // trang Kỹ năng/Thi thử ở gói lười hubp (js/hubs-pages.js) dùng chung

  // ---------- Tôi ----------
  // Lối vào trang Quản trị: chỉ hiện khi máy chủ xác nhận email là admin (ADMIN_EMAILS) – người khác không thấy
  // CSS trang Tôi + thẻ tài khoản tải lười (css/me.css) – chờ tối đa 1,5 s để không nháy bố cục, lỗi mạng vẫn vẽ
  let meCssP = null;
  App.meCss = () => meCssP || (meCssP = new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/me.css'; l.dataset.meCss = 1; l.onload = l.onerror = () => res(); setTimeout(res, 1500); document.head.appendChild(l); }));
  routes.me = App.guard(async () => { await App.lazy('mepage'); return App.mePage({ head, EXAMS, sameSite }); }); // trang Tôi tải lười: js/me-page.js

  // ---------- Blog (trang tĩnh /blog/ – tạo lúc build): chỉ hiện lối vào khi blog đã có trên máy chủ ----------
  // Blog chia theo ngôn ngữ: /vi/blog/, /en/blog/… – ngôn ngữ giao diện chưa có blog thì ẩn lối vào (không lẫn tiếng)
  const sameSite = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname);
  const BLOG = 'https://lexkite.com/' + I18N.lang() + '/blog/';
  App.blogUrl = () => (sameSite ? '/' + I18N.lang() + '/blog/' : BLOG);
  App.blogHref = on => (sameSite ? '' : 'https://lexkite.com') + '/' + (on ? I18N.lang() : 'en') + '/blog/'; // blog của ngôn ngữ giao diện, chưa có thì tiếng Anh
  App.aboutUrl = () => (sameSite ? '' : 'https://lexkite.com') + '/' + I18N.lang() + '/?home=1'; // trang giới thiệu theo ngôn ngữ; ?home=1 = không tự chuyển vào app
  // File tĩnh (JSON) – lỗi 5xx tạm thời ở CDN: thử lại 1 lần sau 1,5 s (fail open, không coi là "không có dữ liệu")
  App.getStatic = (u, o) => fetch(u, o).then(r => (r.status >= 500 ? new Promise(res => setTimeout(res, 1500)).then(() => fetch(u, o)).catch(() => r) : r));
  App.blogLive = async () => {
    try { const c = JSON.parse(localStorage.getItem('vb.blog.' + I18N.lang()) || 'null'); if (c && Date.now() - c.at < (c.on ? 864e5 : 3 * 3600e3)) return c.on; /* chưa có bài → kiểm tra lại sau 3 giờ */ } catch (e) { /* bỏ qua */ }
    let on = false, flaky = false;
    try { const r = await App.getStatic((sameSite ? '' : 'https://lexkite.com') + '/blog-langs.json', { cache: 'no-store' }); flaky = r.status >= 500; on = r.ok && (await r.json()).includes(I18N.lang()); } /* danh sách ngôn ngữ đã có bài (build-blog) – không dò rss 404 */
    catch (e) { try { const r = await fetch(App.blogUrl() + 'rss.xml', { cache: 'no-store' }); on = r.ok && /xml/.test(r.headers.get('content-type') || '') && (await r.text()).includes('<item'); } catch (x) { on = false; } }
    if (!flaky) try { localStorage.setItem('vb.blog.' + I18N.lang(), JSON.stringify({ on, at: Date.now() })); } catch (e) { /* bỏ qua */ } /* lỗi 5xx tạm thời của máy chủ: không ghi nhớ "chưa có blog" 3 giờ */
    return on;
  };
  // App iOS/Android & add-on: mở blog bằng trình duyệt (blog cần mạng); web: mở cùng tab
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[data-blog]'); if (!a || sameSite) return;
    e.preventDefault(); window.open(a.href, '_blank', 'noopener');
  });
  // Chân thanh bên (index.html .side-foot): link trang tĩnh theo ngôn ngữ giao diện lúc bấm; add-on/app mở lexkite.com ở tab mới
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.side-foot a[data-l]'); if (!a) return;
    const k = a.dataset.l, vi = I18N.lang() === 'vi', u = k === 'privacy' || k === 'terms' ? App.legalUrl(k) : (sameSite ? '' : 'https://lexkite.com') + (k === 'about' ? (vi ? '/' : '/' + I18N.lang() + '/') + '?home=1' : k === 'vocab' ? (vi ? '/tu-vung/' : '/en/vocabulary/') : (vi ? '/samples/' : '/en/samples/')); // about: trang giới thiệu đúng ngôn ngữ, ?home=1 = không tự quay lại app
    if (sameSite) { a.href = u; return; } e.preventDefault(); window.open(u, '_blank', 'noopener');
  });
  // Link Blog (menu + chân thanh bên) trỏ THẲNG /<lang>/blog/ ngay khi vẽ (theo bộ nhớ đệm blogLive) – không qua trang chuyển /blog/ → /blog-lang
  const blogLinks = on => document.querySelectorAll('#nav a[data-blog], .side-foot a[data-blog]').forEach(a => { a.href = App.blogHref(on); });
  try { const c = JSON.parse(localStorage.getItem('vb.blog.' + I18N.lang()) || 'null'); blogLinks(!!(c && c.on)); } catch (e) { blogLinks(false); }
  App.blogLive().then(on => { blogLinks(on); document.querySelectorAll('#nav a[data-blog]').forEach(a => { a.hidden = false; }); });

  // ---------- Bản đồ điều hướng: trang → [mục chính, mục con] (đánh dấu menu, đường dẫn "Kỹ năng › Nghe") ----------
  const SKILL_OF = { listening: 'listening', listen: 'listening', dictation: 'listening', watch: 'listening', reading: 'reading', read: 'reading', rtype: 'reading', cbt: 'reading', 'toeic-r': 'reading', write: 'writing', task1: 'writing', letters: 'writing', ideas: 'writing', model: 'writing', models: 'writing', speaking: 'speaking', roleplay: 'speaking', call: 'speaking', fix: 'writing', mediate: 'writing' };
  SKILL_OF.diary = 'speaking'; // Nhật ký giọng nói: Kỹ năng › Nói (mục riêng một dòng – gen-guard)
  SKILL_OF.longaudio = 'listening'; // Bài nghe dài giọng người thật: Kỹ năng › Nghe (docs/specs/long-audio-ingest.md)
  const TOEFL_SK = { cw: 'reading', daily: 'reading', academic: 'reading', response: 'listening', conversation: 'listening', announcement: 'listening', talk: 'listening', sentence: 'writing', email: 'writing', discussion: 'writing', repeat: 'speaking', interview: 'speaking' };
  App.navOf = (name, arg) => {
    if (!name || name === 'home' || name === 'tlprep') return ['home', 'home'];
    if (['vocab', 'review', 'path', 'library', 'topic', 'deck', 'phrases', 'dict', 'verb', 'usage'].includes(name)) return ['vocab', name === 'topic' ? 'library' : name === 'verb' || name === 'usage' ? 'dict' : name];
    if (name === 'day') return ['vocab', 'path'];
    if (name === 'practice') return arg === 'speak' ? ['skills', 'pron'] : ['vocab', 'practice'];
    if (name === 'skill') return ['skills', 'skill-' + arg];
    if (name === 'cbt' && arg && arg.includes(',')) return ['tests', 'tests'];
    if (name === 'interpret') return ['skills', 'skills']; // Phiên dịch: Kỹ năng (Back → #/skills)
    if (name === 'stories') return ['skills', 'skill-listening']; // Truyện & podcast: Kỹ năng › Nghe (docs/STORIES.md)
    if (SKILL_OF[name]) return ['skills', 'skill-' + SKILL_OF[name]];
    if (name === 'toefl-p') return ['skills', 'skill-' + (TOEFL_SK[arg] || 'reading')];
    if (['skills', 'grammar', 'pron', 'toeic', 'toefl', 'score', 'confidence', 'course', 'courses', 'criteria', 'train', 'toeic-sw', 'speak', 'style'].includes(name)) return ['skills', name];
    if (name === 'irregular') return ['skills', 'grammar']; // bảng động từ bất quy tắc: mở từ hub Ngữ pháp
    if (['tests', 'mock', 'listen-test', 'toeic-test', 'cambridge', 'placement'].includes(name)) return ['tests', name === 'placement' ? 'placement' : 'tests'];
    if (['me', 'goal', 'stats', 'league', 'class', 'mistakes', 'settings', 'method', 'resources', 'outcome', 'cando', 'contact', 'handoff', 'qstats', 'report', 'streak', 'tracks'].includes(name)) return ['me', name];
    return [null, null];
  };
  const TAB = { vocab: [UI.icon('library'), () => t('Từ vựng')], skills: [UI.icon('target'), () => t('Kỹ năng')], tests: [UI.icon('flag'), () => t('Thi')], me: [UI.icon('user'), () => t('Tôi')] };
  // Đường dẫn ngược (breadcrumb) trên các trang con – chèn tự động vào đầu tiêu đề trang
  App.crumb = (name, arg) => {
    const [tab, item] = App.navOf(name, arg);
    if (!TAB[tab] || name === tab) return '';
    const parts = [`<a href="#/${tab}">${TAB[tab][1]()}</a>`];
    if (/^skill-/.test(item) && name !== 'skill') { const k = item.slice(6); if (SK[k]) parts.push(`<a href="#/skill/${k}">${SK[k].name()}</a>`); }
    return `<nav class="crumb small" aria-label="${t('Đường dẫn')}">${parts.join('<span aria-hidden="true">›</span>')}</nav>`;
  };
})();
