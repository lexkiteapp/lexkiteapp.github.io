/* 📖 Bài đọc IELTS (Stitch v2 "reading-list", khung tự sinh web/js/st/v2/reading-list.js · bind/reading-list.json): lọc trình độ + danh sách bài (emoji, trình độ, tóm tắt,
 * phút đọc, số câu hỏi, điểm đã làm). Tải lười (gói readingv2): reading.js chỉ gọi App.readingV2 khi gói có mặt, thiếu thì vẽ bản cũ.
 * @icons menu_book timer quiz check chevron_right */
(function () {
  if (!window.App) return;
  App.readingV2 = async ({ all, lvs, lv, done }) => {
    const tok = location.hash; if (App.loadCss) await App.loadCss('css/st-v2-reading-list.css'); if (location.hash !== tok) return;
    const list = all.filter(r => lv === 'all' || r.level === lv);
    const tab = (k, name, n) => ({ on: k === lv, href: '#/reading?lv=' + k, name, n: String(n) });
    const teacher = self.Chars ? Chars.slot('ama', { pose: 'point', size: 's', lazy: false, hip: true }) : '';
    ST2.mount(App.view, 'reading-list', {
      sub: t('Đọc bài theo phong cách IELTS Academic · chạm vào bất kỳ từ nào để tra nghĩa và lưu kèm câu gốc làm ngữ cảnh.'),
      lvL: t('Trình độ'), teacher, coachName: self.Chars ? Chars.name('ama', 1) : '', note: t('Chạm vào bất kỳ từ nào trong bài để tra nghĩa và lưu kèm câu gốc.'),
      tabs: lvs.length > 1 ? [tab('all', t('Tất cả'), all.length), ...lvs.map(k => tab(k, k, all.filter(r => r.level === k).length))] : [],
      cards: list.map(r => ({
        done: !!done[r.id], emoji: r.emoji || '📖', level: r.level || '', score: String(done[r.id] || ''), newL: t('Mới'), title: r.title,
        sum: App.viHtml(r.summaryVi, r.summaryEn), min: t('{n} phút', { n: Math.max(2, Math.round(r.text.split(/\s+/).length / 140)) }), q: t('{n} câu hỏi', { n: r.questions.length }),
        cta: done[r.id] ? t('Ôn lại') : t('Đọc'), href: '#/read/' + r.id,
      })),
    }, null);
    document.body.classList.remove('st', 'v2on'); // khung chung inner (như #/pron): giữ thanh trên (Back), thanh 5 tab và lề #view chung
    { const ts = App.view.querySelector('.tslot'); if (ts && ts.parentElement) { ts.parentElement.style.overflow = 'visible'; const fg = ts.querySelector('.tslot-fig'); if (fg) { fg.style.left = fg.style.right = 'calc(var(--h)*-.08)'; ts.style.setProperty('--fh', 'calc(var(--h)*1.12)'); const im = fg.querySelector('img'); if (im) { im.style.maxWidth = '100%'; im.style.objectFit = 'cover'; } } } }
    App.view.querySelectorAll('.v2-reading-list div[aria-label]:not([role])').forEach(el => el.setAttribute('role', 'img'));
    App.bindCommon();
  };
})();
