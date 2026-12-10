/* 📚 Tab Từ vựng (#/vocab): một việc chính là ôn, phần còn lại là danh sách phẳng + ô tra từ. Khung Stitch brand/stitch/v2/vocab-hub-*.html (gói lười vhub). */
(function () {
  const App = window.App, { state, routes } = App, view = App.view;
  const row = (href, title, sub) => ({ href, t: title, s: sub }), pill = (href, title) => ({ href, t: title });
  // ⚡ Học từ siêu tốc (#/vocab?fast=1, cpack/turbo): cfg turbo='0' tắt khẩn · lk.turbo / ?turbo=0|1 ép máy
  const turboOn = () => { try { const q = /[?&]turbo=([01])\b/.exec(location.search + location.hash); if (q) localStorage.setItem('lk.turbo', q[1]); const f = localStorage.getItem('lk.turbo'); if (f === '1' || f === '0') return f === '1'; const c = JSON.parse(localStorage.getItem('lk.cfg') || '{}'); return String(c && c.v && c.v.turbo) !== '0'; } catch (e) { return true; } };
  routes.vocab = function (arg, query) {
    if (turboOn() && query && query.get && query.get('fast')) {
      const tok = App.routeToken();
      return ['words', 'voice', 'vimg', 'turbo'].reduce((p, k) => p.then(() => App.need(k)), Promise.resolve()).then(() => (App.routeStale(tok) ? null : window.Turbo.run())).catch(() => { if (!App.routeStale(tok)) location.hash = '#/vocab'; });
    }
    const { total } = Core.Cards.dueCount(state.cards, state.settings, state.stats);
    const deck = Object.values(state.cards), mastered = deck.filter(c => c.srs && c.srs.interval >= 21).length;
    const lib = '#/library' + (App.exam() === 'toeic' ? '?g=toeic' : '');
    const root = ST2.mount(view, 'vocab-hub', {
      title: t('Từ vựng'), ph: t('Tra từ…'), tools: t('Tra cứu'),
      count: total ? total.toLocaleString(I18N.lang()) : '', label: total ? t('Thẻ cần ôn hôm nay') : t('Không còn thẻ cần ôn – học từ mới nhé'),
      stats: deck.length ? t('{n} từ · {m} từ đã thuộc', { n: deck.length, m: mastered }) : '', cta: total ? t('Ôn ngay') : t('Học từ mới'),
      href: '#/review' + (App.ux1On() ? '?hub=1' : ''),
      teacher: Chars.slot('ama', { pose: total ? 'point' : 'happy', size: 's', lazy: false }),
      r: [row('#/path', t('Lộ trình từ vựng'), t('Từng chặng nhỏ, mở khóa dần theo trình độ')), row(lib, t('Thư viện từ'), t('Bộ từ theo chủ đề, kỳ thi và trình độ')), row('#/deck', t('Sổ từ của tôi'), deck.length ? t('{n} từ · {m} từ đã thuộc', { n: deck.length, m: mastered }) : ''), row('#/practice', t('Trò chơi từ vựng'), t('Ghép thẻ, gõ từ, nghe – gõ, trắc nghiệm'))],
      p: [pill('#/verb', t('Chia động từ')), pill('#/irregular', t('Động từ bất quy tắc')), pill('#/usage', t('Cách dùng từ')), pill('#/phrases', t('Cụm từ & cấu trúc'))],
    }, null);
    document.body.classList.remove('st', 'v2on'); // ST2.mount bật st + v2on (ẩn thanh trên chung < 1024 px, #view mất lề): tab này dùng thanh trên, #bnav và lề #view chung như Kỹ năng/Thi
    const f = root.querySelector('[data-vh=search]'), q = root.querySelector('[data-vh=q]');
    // ⚡ thẻ lối vào ngay DƯỚI thẻ ôn (thấy được ở màn đầu): tìm khối chứa nút ôn, là con trực tiếp cùng cấp ô tra từ
    const box = f.parentElement; let due = box && turboOn() ? root.querySelector(`a[href^="#/review"]`) : null;
    while (due && due.parentElement !== box) due = due.parentElement;
    if (due) due.insertAdjacentHTML('afterend', `<a class="btn" data-turbo-entry href="#/vocab?fast=1" style="display:flex;flex-direction:column;gap:2px;white-space:normal;text-align:center;min-height:56px;width:100%;margin:0 0 24px"><b>${UI.icon('zap')} ${t('Học từ siêu tốc')}</b><span class="small muted">${t('10 từ: xem ảnh, nghe, nói, chọn tranh')}</span></a>`);
    // Bàn phím ảo: đưa ô nhập lên vùng nhìn thấy sau khi bàn phím mở xong
    q.addEventListener('focus', () => setTimeout(() => q.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300));
    f.addEventListener('submit', e => { e.preventDefault(); const w = q.value.trim(); location.hash = '#/dict' + (w ? '/' + encodeURIComponent(w) : ''); });
  };
})();
