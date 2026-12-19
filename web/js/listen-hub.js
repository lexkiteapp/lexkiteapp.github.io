/* 🎧 Luyện nghe IELTS (Stitch v2 "listen-hub", khung tự sinh web/js/st/v2/listen-hub.js · bind/listen-hub.json): hàng tab đề, thẻ đề (thi thử 40 câu, band tốt nhất),
 * mỗi phần một thẻ (người nói + giọng, điểm/10, Luyện tập · Nghe 1 lần · Chép chính tả), giáo viên + mẹo giọng đọc, 5 mẹo làm bài.
 * Tải lười (gói listenv2): listening.js chỉ gọi App.listenV2 khi gói có mặt, thiếu thì vẽ bản cũ.
 * @icons headphones check_circle timer assignment volume_up play_arrow check tips_and_updates school lightbulb */
(function () {
  if (!window.App) return;
  App.listenV2 = async ({ all, cur, parts, PART, ACC, done, best }) => {
    const tok = location.hash; if (App.loadCss) await App.loadCss('css/st-v2-listen-hub.css'); if (location.hash !== tok) return;
    const voice = App.voiceTipHtml ? App.voiceTipHtml() : '';
    const tips = [t('<b>Đọc trước câu hỏi</b> trong thời gian chờ: gạch chân từ khóa, đoán loại từ cần điền (số, tên, danh từ…).'),
      t('<b>Cẩn thận bẫy “đổi ý”</b>: người nói hay nói một đáp án rồi sửa lại (“sorry, I mean…”). Đáp án là thông tin cuối cùng.'),
      t('<b>Paraphrase</b>: câu hỏi hiếm khi dùng đúng từ trong bài nghe – hãy nghe ý, không chỉ nghe từ.'),
      t('<b>Giới hạn từ</b>: “ONE WORD AND/OR A NUMBER” mà viết 2 từ là sai cả câu. Chú ý chính tả và số nhiều.'),
      t('<b>Chép chính tả</b> 10 phút mỗi ngày là cách nhanh nhất để nghe ra từng âm, nối âm và nuốt âm.')];
    const teacher = self.Chars ? Chars.slot('ama', { pose: 'point', size: 's', lazy: false, hip: true }) : '';
    ST2.mount(App.view, 'listen-hub', {
      testsL: t('Luyện nghe IELTS'),
      tabs: all.length > 1 ? all.map(n => ({ on: n === cur, ok: best[n] != null, name: 'Test ' + n, href: '#/listening?t=' + n })) : [],
      num: String(cur).padStart(2, '0'), testT: 'Test ' + cur,
      desc: t('Đề tự biên soạn theo đúng cấu trúc IELTS Listening (4 phần · 40 câu). Mỗi người nói một giọng riêng – Anh, Mỹ, Úc. Luyện từng phần với nghe lại & chỉ chỗ có đáp án, hoặc thi thật nghe một lần.'),
      bandL: best[cur] != null ? 'Band' : t('Chưa làm'), band: best[cur] != null ? String(best[cur]) : '–',
      mins: t('{n} phút', { n: 30 }), items: t('{n} câu hỏi', { n: 40 }), once: t('Nghe 1 lần'), fullL: t('Thi thử 40 câu'), fullHref: '#/listen-test/' + cur,
      partsT: t('Luyện từng phần'), partsN: t('{n} phần', { n: parts.length }),
      parts: parts.map(p => ({
        v: done[p.id] != null ? 'done' : 'new', part: 'Part ' + p.part + ' · ' + PART[p.part], score: done[p.id] != null ? done[p.id] + '/10' : '', newL: t('Chưa làm'),
        title: p.title, topic: (p.titleVi && I18N.lang() === 'vi' ? p.titleVi + ' · ' : '') + (p.topic || ''),
        spk: Object.values(p.speakers || {}).map(s => ({ flag: ACC[s.accent] || '', name: s.name })),
        pL: t('Luyện tập'), onceL: t('Nghe 1 lần'), dictL: t('Chép chính tả'), href: '#/listen/' + p.id, dict: '#/dictation/' + p.id,
      })),
      coachName: self.Chars ? Chars.name('ama', 1) : '', teacher, coachT: voice ? t('Giọng đọc') : t('Chép chính tả'), coach: voice ? voice.replace(/^🎧\s*/, '') : tips[4],
      tipsT: t('Mẹo làm bài Listening'), tips,
    }, null);
    document.body.classList.remove('st', 'v2on'); // khung chung inner (như #/pron): giữ thanh trên (Back), thanh 5 tab và lề #view chung
    App.view.querySelectorAll('.v2-listen-hub div[aria-label]:not([role])').forEach(el => el.setAttribute('role', 'img'));
    const on = App.view.querySelector('.v2-listen-hub a[aria-current="page"]'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' }); // Test đang chọn luôn nằm trong vùng thấy
    { const p = document.createElement('p'), a = document.createElement('a'); p.className = 'c'; a.className = 'btn ghost'; a.href = '#/longaudio/listen'; a.textContent = '🎧 ' + t('Nghe đề thi giọng người thật'); p.appendChild(a); App.view.appendChild(p); } // bài nghe dài giọng người thật (docs/specs/long-audio-ingest.md)
    App.bindCommon();
  };
})();
