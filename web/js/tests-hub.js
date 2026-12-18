/* 🏁 Tab Thi thử (Stitch v2 "tests", khung tự sinh web/js/st/v2/tests.js · bind/tests.json): điểm dự đoán + mục tiêu, thi thử đầy đủ, kiểm tra nhanh,
 * lối vào đề khác (CBT, Listening 40 câu, ngữ pháp 40, Cambridge) và lịch sử điểm. Tải lười (gói testsv2): hubs-pages.js (gói hubp) chỉ gọi App.testsV2 khi gói có mặt, thiếu thì vẽ bản cũ.
 * @icons headphones auto_stories edit_note record_voice_over devices school */
(function () {
  const ICON = { listening: 'headphones', reading: 'auto_stories', writing: 'edit_note', speaking: 'record_voice_over' };
  const SKN = { listening: 'Nghe hiểu', reading: 'Đọc hiểu', writing: 'Viết', speaking: 'Nói' };
  // Thời lượng chính thức (phút) từng phần; kỳ thi chưa có số liệu chắc chắn thì không ghi số.
  const MIN = { ielts: { listening: 30, reading: 60, writing: 60, speaking: 15 }, toeic: { listening: 45, reading: 75 } };
  MIN.ieltsgt = MIN.ielts;
  const MODS = { ielts: ['listening', 'reading', 'writing', 'speaking'], toeic: ['listening', 'reading'] };
  MODS.ieltsgt = MODS.ielts;
  const TOTAL = { ielts: 165, ieltsgt: 165, toeic: 120 };
  const HERO = { ielts: ['Thi thử IELTS 4 kỹ năng', '#/mock'], toeic: ['Đề TOEIC đầy đủ', '#/toeic'], toefl: ['Luyện theo phần TOEFL iBT', '#/toefl'], general: ['Cambridge English', '#/cambridge'] };
  HERO.ieltsgt = HERO.ielts;
  const MORE = {
    ielts: [['#/cbt', 'devices', 'Đề Reading trên máy (60 phút)', '3 passage, giao diện như thi trên máy'], ['#/listening', 'headphones', 'Đề Listening 40 câu', 'Chọn đề ở trang Luyện nghe, làm như thi thật']],
    general: [['#/grammar/mix?n=40', 'edit_note', 'Kiểm tra ngữ pháp 40 câu', 'Trộn mọi chủ điểm, chấm ngay']],
  };
  MORE.ieltsgt = MORE.ielts;
  const num = x => { const n = parseFloat(x); return isFinite(n) ? n : null; };
  const fmt = n => String(Math.round(n * 10) / 10);
  if (window.App) {
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-exam-set]'); if (b && App.setExam) App.setExam(b.getAttribute('data-exam-set')); });
    App.testsV2 = async ({ EXAMS }) => {
      const tok = location.hash, ex = App.exam(), X = EXAMS[ex], g = App.state.game || {}, S = App.state.settings || {};
      const mocks = (await Core.Store.get('mocks', [])) || [];
      if (location.hash !== tok) return; // đã sang trang khác trong lúc đọc dữ liệu
      const toeic = (g.toeicTests || []).slice(-5).reverse(), lb = g.listenBest || {}, m0 = mocks[0], lt = (g.toeicTests || []).slice(-1)[0];
      // điểm dự đoán = lần thi gần nhất của kỳ thi đang chọn
      let est = null, bands = {};
      if ((ex === 'ielts' || ex === 'ieltsgt') && m0) { est = num(m0.overall); bands = m0.bands || {}; }
      else if (ex === 'toeic' && lt) { est = num(lt.total); bands = { listening: lt.ls, reading: lt.rs }; }
      const target = App.targetFits && App.targetFits(ex, S.examTarget) && ex !== 'general' ? num(S.examTarget) : null;
      const toeicScale = ex === 'toeic', ieltsScale = ex === 'ielts' || ex === 'ieltsgt';
      const pct = est != null && target ? Math.max(0, Math.min(100, Math.round(est / target * 100))) : 0;
      const need = est == null || !target ? '—' : target > est ? t('Cần thêm {n}', { n: fmt(target - est) }) : '✓';
      const keys = MODS[ex] || ['listening', 'reading', 'writing', 'speaking'];
      const skills = (ieltsScale || toeicScale ? keys : ['listening', 'reading', 'writing', 'speaking']).map(k => ({ name: t(SKN[k]), val: bands[k] != null && bands[k] !== '' ? String(bands[k]) : '—' }));
      const weak = Object.keys(bands).filter(k => num(bands[k]) != null && SKN[k]).sort((a, b) => num(bands[a]) - num(bands[b]))[0];
      const hero = HERO[ex] || HERO.ielts, mins = MIN[ex] || {}, total = TOTAL[ex];
      const mods = keys.map(k => ({ icon: ICON[k], name: t(SKN[k]), sub: mins[k] ? t('{n} phút', { n: mins[k] }) : '' }));
      const rowsRaw = [...mocks.slice(0, 5).map(m => ({ at: m.date || m.at, ex: 'IELTS', name: t('Thi thử 4 kỹ năng'), score: m.overall != null ? String(m.overall) : '—' })),
        ...toeic.map(x => ({ at: x.at || x.date, ex: 'TOEIC', name: t('Đề {n}', { n: x.n }), score: String(x.total) })),
        ...Object.entries(lb).map(([n, b]) => ({ at: '', ex: 'IELTS', name: 'Listening Test ' + n, score: String(b) }))].slice(0, 8);
      const day = d => { if (!d) return ''; try { return new Date(d).toLocaleDateString(I18N.lang()); } catch (e) { return ''; } };
      const rows = rowsRaw.map((r, i) => ({ hi: i === 0, score: r.score, name: r.name, when: [r.ex, day(r.at)].filter(Boolean).join(' · ') }));
      const more = (MORE[ex] || []).map(([href, icon, name, note]) => ({ href, icon, name: t(name), note: t(note) }));
      const teacher = self.Chars ? Chars.slot('ama', { pose: 'point', size: 's', lazy: false, hip: true }) : '';
      const exams = Object.keys(EXAMS).map(k => ({ k, on: k === ex, name: k === 'general' ? EXAMS[k].name : EXAMS[k].short }));
      ST2.mount(App.view, 'tests', {
        title: t('Thi thử'), sub: t('Làm đề đầy đủ có tính giờ để biết mình đang ở đâu.'), examAria: t('Đổi kỳ thi: {x}', { x: X.short }), exams,
        est: est == null ? '—' : ieltsScale ? 'Band ' + fmt(est) : String(est), target: target ? t('Mục tiêu {s}', { s: fmt(target) }) : '—', need, pct, skills,
        note: est == null ? t('Chưa có bài thi nào. Làm bài kiểm tra trình độ 5 phút để bắt đầu.') : target ? t('Mục tiêu {s}', { s: fmt(target) }) : t('Chưa có điểm dự đoán'),
        teacher, coachName: self.Chars ? Chars.name('ama', 1) : '', coachLabel: t('Mẹo làm bài'),
        coach: weak ? t('Tập trung vào {s} để rút ngắn khoảng cách tới mục tiêu.', { s: t(SKN[weak]) }) : t('Làm đề đầy đủ có tính giờ để biết mình đang ở đâu.'),
        hero: { label: t('Thi thử đầy đủ'), name: ex === 'general' ? hero[0] : t(hero[0]), total: total ? t('{n} phút', { n: total }) : X.short, href: hero[1], cta: t('Bắt đầu') }, mods,
        q: { title: t('Kiểm tra trình độ (5 phút)'), pill: t('{n} phút', { n: 5 }), desc: S.placement ? t('Làm lại để cập nhật trình độ') : t('Biết ngay trình độ để có lộ trình phù hợp'), cta: t('Bắt đầu'), href: '#/placement' },
        more, histTitle: t('Lịch sử điểm'), histNote: rows.length ? t('{n} bài đã làm', { n: rows.length }) : '', histCta: t('Xem chi tiết'), histHref: '#/stats', rows,
      }, 'tests');
      if (!rows.length) { const l = App.view.querySelector('.v2-tests section:last-child > div:nth-child(2)'); if (l) l.textContent = t('Chưa có bài thi nào. Làm bài kiểm tra trình độ 5 phút để bắt đầu.'); }
      { const ts = App.view.querySelector('.tslot'); if (ts && ts.parentElement) { ts.parentElement.style.overflow = 'visible'; const fg = ts.querySelector('.tslot-fig'); if (fg) { fg.style.left = fg.style.right = 'calc(var(--h)*-.08)'; ts.style.setProperty('--fh', 'calc(var(--h)*1.12)'); const im = fg.querySelector('img'); if (im) { im.style.maxWidth = '100%'; im.style.objectFit = 'cover'; } } } } // ảnh (1,29h) rộng hơn khung hình (1,06h): cắt hai mép bằng object-fit (cùng hình) thay vì tràn bị overflow cắt (qa-bot clip, #2921)
      App.view.querySelectorAll('.v2-tests div[aria-label]:not([role])').forEach(el => el.setAttribute('role', 'img'));
    };
  }
})();
