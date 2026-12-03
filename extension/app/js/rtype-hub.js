/* 🎯 Luyện Reading theo dạng câu hỏi (Stitch v2 "rtype-hub", khung tự sinh web/js/st/v2/rtype-hub.js · bind/rtype-hub.json): mỗi dạng một thẻ (số câu/nhóm, tỉ lệ đúng,
 * mục tiêu 75%, dạng khuyên luyện kế tiếp) → #/rtype/<dạng>. Tải lười (gói rtypev2): rtype.js chỉ gọi App.rtypeV2 khi gói có mặt, thiếu thì vẽ bản cũ.
 * @icons lightbulb bar_chart chevron_right edit_note fact_check checklist category quiz person check_circle schedule play_arrow replay arrow_forward */
(function () {
  if (!window.App) return;
  const ICON = { completion: 'edit_note', tfng: 'fact_check', ynng: 'fact_check', mcq: 'checklist', multi: 'checklist', headings: 'category', info: 'quiz', features: 'person' };
  App.rtypeV2 = async ({ all, st, ORDER, KIND, rec, nums }) => {
    const tok = location.hash; if (App.loadCss) await App.loadCss('css/st-v2-rtype-hub.css'); if (location.hash !== tok) return;
    const cards = ORDER.map(k => {
      const n = all.filter(u => u.kind === k); if (!n.length) return null;
      const s = st[k] || { r: 0, t: 0 }, pct = s.t ? Math.round(s.r / s.t * 100) : null, ok = pct != null && pct >= 75;
      const v = ok ? 'done' : k === rec ? 'rec' : pct == null ? 'new' : 'low';
      return { v, icon: ICON[k] || 'quiz', name: KIND[k][1], meta: t('{q} câu · {g} nhóm', { q: n.reduce((a, u) => a + nums(u), 0), g: n.length }), pct: pct || 0,
        chip: pct == null ? t('Chưa làm') : t('{pct}% đúng', { pct }), goal: ok ? '✅ ' + t('Đã đạt mục tiêu – chuyển dạng tiếp theo') : pct == null && v === 'new' ? t('Bắt đầu luyện') : t('Mục tiêu 75%'),
        gap: pct == null ? '' : '−' + Math.max(0, 75 - pct) + '%', recL: t('Gợi ý tiếp theo'), cta: ok ? t('Luyện lại') : pct == null ? t('Bắt đầu luyện') : t('Luyện tiếp'), href: '#/rtype/' + k };
    }).filter(Boolean);
    ST2.mount(App.view, 'rtype-hub', {
      orderL: t('Luyện Reading theo dạng câu hỏi'), sub: t('Tập trung 1 dạng câu hỏi tới khi tỉ lệ đúng đạt <b>70–80%</b> rồi mới chuyển dạng. Thứ tự khuyên dùng: Điền từ → TRUE/FALSE/NOT GIVEN → Trắc nghiệm → Nối.').replace(/<\/?b>/g, ''),
      statsL: t('Xem tiến bộ theo kỹ năng và dạng câu hỏi'), count: t('{n} dạng câu hỏi', { n: cards.length }), exam: 'IELTS Academic', cards,
    }, null);
    document.body.classList.remove('st', 'v2on'); // khung chung inner (như #/pron): giữ thanh trên (Back), thanh 5 tab và lề #view chung
    App.bindCommon();
  };
})();
