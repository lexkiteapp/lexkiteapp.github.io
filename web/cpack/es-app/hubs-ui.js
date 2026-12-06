/* 📚 Hub ngôn ngữ đích trong khung app (docs/specs/tl-hubs.md): #/practice/<tl> = tab Từ vựng như #/vocab (khung Stitch vocab-hub, gói vhub).
 * Gọi từ study.js khi Target.hub(arg, query) ('vocab'); bài luyện chạy ở #/practice/<tl>?go=1 (chế độ tập trung như cũ). Tắt: cấu hình tl_hubs=0. */
(function () {
  const App = window.App, { state } = App, view = App.view;
  const LV = { es: 6, fr: 6, pt: 4, ja: 5 }, CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const lvOf = tl => { try { const v = localStorage.getItem('lk.' + tl + '.lv'); return CEFR.includes(v) ? v : 'A1'; } catch (e) { return 'A1'; } };
  App.tlhub = async function (tl) {
    await App.need('vhub');
    const P = '#/practice/' + tl, mine = {};
    for (const [k, c] of Object.entries(state.cards)) if (c && c.tl === tl) mine[k] = c;
    const deck = Object.values(mine), { total } = Core.Cards.dueCount(mine, state.settings, state.stats), mastered = deck.filter(c => c.srs && c.srs.interval >= 21).length;
    const lvs = CEFR.slice(0, LV[tl] || 3), at = Math.max(0, Math.min(lvs.indexOf(lvOf(tl)), lvs.length - 3));
    const root = ST2.mount(view, 'vocab-hub', {
      title: t('Từ vựng'), ph: '', tools: t('Luyện tập'),
      count: total ? total.toLocaleString(I18N.lang()) : '', label: total ? t('Thẻ cần ôn hôm nay') : t('Không còn thẻ cần ôn – học từ mới nhé'),
      stats: deck.length ? t('{n} từ · {m} từ đã thuộc', { n: deck.length, m: mastered }) : '', cta: total ? t('Ôn ngay') : t('Học từ mới'),
      href: P + '?go=1', teacher: Chars.slot('ama', { pose: total ? 'point' : 'happy', size: 's', lazy: false }),
      r: [[P + 'd', t('Lộ trình')], [P + 'l', t('Kiểm tra trình độ (5 phút)')], [P + 'p', t('Luyện phát âm')], [P + 'x', t('Thi thử')]].map(([href, x]) => ({ href, t: x, s: '' })),
      p: lvs.slice(at, at + 3).map(l => ({ href: P + '?lv=' + l, t: l })),
    }, null);
    document.body.classList.remove('st', 'v2on', 'focus'); // như vocab-hub.js: thanh trên, #bnav và lề #view chung
    const f = root.querySelector('[data-vh=search]'); if (f) f.remove(); // ô tra #/dict là từ điển tiếng Anh – chưa đúng cho ngôn ngữ đích
    root.querySelectorAll('a[href*="?lv="]').forEach(a => a.setAttribute('translate', 'no')); // nhãn cấp CEFR giữ nguyên
  };
})();
