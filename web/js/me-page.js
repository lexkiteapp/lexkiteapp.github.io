/* Trang Tôi (#/me): tải lười – route + App.meCss vẫn ở js/hubs.js trong khung app. */
(function () {
  const { $, $$, esc, toast } = UI;
  const App = window.App;
  const { state } = App;
  const view = App.view;
  App.mePage = async function ({ head, EXAMS, sameSite }) {
    const w = App.W;
    await w(App.meCss());
    const u = state.user, g = state.game || {}, cards = state.cards || {};
    const L = Game.levelOf(g.xp || 0), streak = App.streak();
    const fi = (window.Core && Core.Stats) ? Core.Stats.freezeInfo(g) : { left: +g.freezes || 0, max: 2 };
    const freezeLeft = fi.left;
    const totalC = Object.keys(cards).length;
    // Từ vựng: Đã lưu / Đang học / Đã thuộc (khoảng ôn ≥ 21 ngày – cùng thước đo trang Từ vựng) / Cần ôn hôm nay
    const deck = Object.values(cards).filter(c => c && c.srs);
    const masteredC = deck.filter(c => c.srs.interval >= 21).length;
    const learningC = deck.filter(c => (c.srs.reps > 0 || c.srs.last) && !(c.srs.interval >= 21)).length;
    const dueC = totalC ? Core.Cards.dueCount(cards, state.settings, state.stats).due : 0;
    const forgettingC = (App.forgetting ? App.forgetting() : []).length;
    const exKey = App.exam ? App.exam() : 'ielts';
    const examObj = EXAMS[exKey] || { ic: 'graduation-cap', short: 'IELTS', name: 'IELTS Academic' };
    const xpPct = Math.min(100, Math.max(4, Math.round(L.into / L.need * 100)));

    let openMistakes = 0;
    try {
      const list = (window.Core && Core.Store) ? await w(Core.Store.get('mistakes', [])) : [];
      openMistakes = (list || []).filter(x => !x.fixed).length;
    } catch (e) { openMistakes = 0; }

    // Không để mạng chậm chặn hiển thị: chờ tối đa 0,5 s (kết quả đã đệm theo phiên nên lần sau tức thì)
    const cap = p => Promise.race([p, new Promise(r => setTimeout(() => r(false), 500))]);
    const [isAdmin, blogOn] = await w(Promise.all([
      cap(App.isAdmin ? App.isAdmin().catch(() => false) : false),
      cap(App.blogLive ? App.blogLive().catch(() => false) : false)
    ]));

    const row = (href, ic, label, hint = '', ext = false, badge = '') => `
      <a class="set-row me-row" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>
        <div class="me-row-left">
          <span class="me-icon-box" aria-hidden="true">${ic}</span>
          <div class="set-l">
            <span class="me-row-title">${label}</span>
            ${hint ? `<small>${hint}</small>` : ''}
          </div>
        </div>
        <div class="me-row-right">
          ${badge ? badge : ''}
          <span class="chev" aria-hidden="true">${ext ? '↗' : '›'}</span>
        </div>
      </a>`;

    view.innerHTML = `<div class="set-wrap">` + head(t('Tôi'), '')
      + `<div class="card me-head">
          <div class="me-avatar-wrap">
            <span class="avatar lg">${u && u.photoURL ? `<img decoding="async" src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : esc(((u && (u.displayName || u.email)) || 'L')[0].toUpperCase())}</span>
            ${streak > 0 ? `<span class="me-streak-flame" role="img" aria-label="${t('Chuỗi {n} ngày', { n: streak })}" title="${t('Chuỗi {n} ngày', { n: streak })}"><span aria-hidden="true">${UI.icon('flame')} ${streak}</span></span>` : ''}${freezeLeft ? `<button type="button" class="streak-freeze-badge" data-streak-freeze aria-label="${t('{n} lượt đóng băng chuỗi', { n: freezeLeft })}" title="${t('Đóng băng chuỗi: còn {n}/{max} lượt', { n: freezeLeft, max: fi.max || 2 })}">${UI.icon('snowflake')}×${freezeLeft}</button>` : ''}
          </div>
          <div class="me-tx">
            <div class="me-name-row">
              <b class="me-name" title="${esc((u && u.displayName) || '')}">${esc(window.Sync && Sync.nice ? Sync.nice((u && u.displayName) || t('Bạn')) : (u && u.displayName) || t('Bạn'))}</b>
              <span class="me-exam-badge">${UI.icon(examObj.ic)} ${esc(examObj.short)}</span>
            </div>
            <div class="me-title-chip"><span aria-hidden="true">${UI.icon('crown')}</span><span>${esc(L.title || '')}</span><span class="me-lv">${t('Cấp {n}', { n: L.level || 1 })}</span></div>
            <div class="me-xp-container">
              <div class="me-xp-bar"><div class="me-xp-fill" style="width:${xpPct}%"></div></div>
              <div class="me-xp-sub">
                <span>${t('{a}/{b} XP tới cấp {n}', { a: L.into, b: L.need, n: L.level + 1 })}</span>
                <span>${UI.icon('star')} ${t('Tổng {xp} XP', { xp: (g.xp || 0).toLocaleString(I18N.lang()) })}</span>
              </div>
            </div>
          </div>
        </div>
${window.Sync && Sync.renderBox ? `<section class="card me-acct" id="meAcct" aria-label="${esc(t('Tài khoản & đồng bộ'))}"></section>` : ''}
        <section class="card me-vocab" aria-labelledby="meVocH">
          <div class="me-vocab-head"><h2 id="meVocH">${UI.icon('library')} ${t('Từ vựng')}</h2>${totalC ? `<a class="me-more" href="#/deck">${t('Sổ từ của tôi')} <span aria-hidden="true">›</span></a>` : ''}</div>
          ${totalC ? `<ul class="me-stats">
            <li><a class="me-stat" href="#/deck"><b>${totalC.toLocaleString(I18N.lang())}</b><span>${t('Đã lưu')}</span></a></li>
            <li><a class="me-stat" href="#/deck"><b>${learningC.toLocaleString(I18N.lang())}</b><span>${t('Đang học')}</span></a></li>
            <li><a class="me-stat good" href="#/deck"><b>${masteredC.toLocaleString(I18N.lang())}</b><span>${t('Đã thuộc')}</span></a></li>
            <li><a class="me-stat${dueC ? ' due' : ''}" href="#/review"><b>${dueC.toLocaleString(I18N.lang())}</b><span>${t('Cần ôn hôm nay')}</span></a></li>
          </ul>` : `<div class="me-empty"><p class="muted small">${t('Lưu từ khi tra cứu hoặc học theo lộ trình – Lexkite nhắc bạn ôn đúng lúc sắp quên.')}</p><a class="btn primary me-cta" href="#/path"><span aria-hidden="true">${UI.icon('sparkles')}</span> ${t('Bắt đầu học {n} từ đầu tiên', { n: 10 })}</a></div>`}
        </section>
        <div class="me-bento">

          <a class="me-card" href="#/stats">
            <div class="me-card-head"><span class="me-card-lbl">${UI.icon('flame')} ${t('Chuỗi ngày')}</span></div>
            <div class="me-card-val">${streak || 0}</div>
            <div class="me-card-sub">${freezeLeft ? UI.icon('snowflake') + ' ' + t('{n}/{max} lượt', { n: freezeLeft, max: fi.max || 2 }) : t('{n} ngày', { n: streak || 0 })}</div>
          </a>

          <a class="me-card" href="#/review?src=forgetting">
            <div class="me-card-head"><span class="me-card-lbl">${UI.icon('alarm-clock')} ${t('Thời điểm vàng')}</span></div>
            <div class="me-card-val${forgettingC ? ' warn' : ''}">${forgettingC}</div>
            <div class="me-card-sub">${forgettingC ? t('{n} từ đang sắp quên', { n: forgettingC }) : t('Chưa có từ sắp quên')}</div>
          </a>
        </div>

        <h3 class="set-h">${t('Việc học')}</h3><div class="set-list">`
      + row('#/tracks', UI.icon('compass'), t('Gói học'), t('Đổi gói hoặc học nhiều gói cùng lúc'))
      + row('#/goal', UI.icon('flag'), t('Mục tiêu & kế hoạch'), t('Kỳ thi, điểm mục tiêu, ngày thi'))
      + row('#/stats', UI.icon('chart-column'), t('Tiến độ & huy hiệu'), t('Chuỗi {n} ngày · {xp} XP', { n: streak || 0, xp: (g.xp || 0).toLocaleString(I18N.lang()) }))
      + row('#/stats', UI.icon('sparkles'), t('Khoe thành tích')).replace('<a ', '<a data-share ')
      + row('#/league', UI.icon('trophy'), t('Giải đấu tuần'), t('Bảng xếp hạng 30 người học, thăng hạng mỗi tuần'))
      + row('#/class', UI.icon('school'), t('Lớp học'), t('Giáo viên giao bài, học sinh nhập mã lớp'))
      + row('#/mistakes', UI.icon('book-x'), t('Sổ lỗi sai'), t('Làm lại các câu đã sai'), false, openMistakes ? `<span class="pill-count warn">${openMistakes}</span>` : '')
      + `</div><h3 class="set-h">${t('Ứng dụng')}</h3><div class="set-list">`
      + (isAdmin ? row(App.adminUrl(), UI.icon('shield'), t('Quản trị hệ thống'), t('Người dùng, hộp thư, phân tích, chất lượng, Gemini API'), true) : '')
      + row('#/settings', UI.icon('settings'), t('Cài đặt'), t('Tài khoản, nhắc học, âm thanh, giao diện'))
      + row('#/me', UI.icon('smartphone'), t('Tải app')).replace('<a ', '<a data-get-app="me" hidden ') // js/get-app.js: App Store / Google Play / Chrome Web Store
      + `<button type="button" class="set-row me-row" data-exam-pick>
          <div class="me-row-left">
            <span class="me-icon-box" aria-hidden="true">${UI.icon(examObj.ic)}</span>
            <div class="set-l">
              <span class="me-row-title">${t('Kỳ thi của bạn')}</span>
              <small>${esc(examObj.name)}</small>
            </div>
          </div>
          <div class="me-row-right">
            <span class="me-badge">${esc(examObj.short)}</span>
            <span class="chev" aria-hidden="true">›</span>
          </div>
        </button>`
      + `</div><h3 class="set-h">${t('Tìm hiểu thêm')}</h3><div class="set-list">`
      + row('#/method', UI.icon('flask-conical'), t('Cách Lexkite giúp bạn nhớ lâu'))
      + row(App.blogHref(blogOn), UI.icon('newspaper'), t('Blog học tiếng Anh'), t('Mẹo thi, từ vựng theo chủ đề, phương pháp học'), !sameSite) /* ngôn ngữ chưa có blog → /en/blog/ */
      + row(App.aboutUrl(), UI.icon('info'), t('Trang giới thiệu'), '', !sameSite)
      + row('#/resources', UI.icon('globe'), t('Tài nguyên miễn phí'))
      + (I18N.lang() === 'vi' ? [['samples', UI.icon('file-text'), 'Bài mẫu Writing Task 2'], ['speaking', UI.icon('message-circle'), 'Chủ đề Speaking'], ['tu-vung', UI.icon('library'), 'Từ vựng theo chủ đề'], ['ngu-phap', UI.icon('brain'), 'Ngữ pháp tiếng Anh'], ['viet-thu', UI.icon('mail'), 'Thư mẫu IELTS General']].map(([p, ic, l]) => row('https://lexkite.com/' + p + '/', ic, l, '', true)).join('') : '')
      + `</div></div>`;
    if (App.getApp) App.getApp(view);
    const acct = view.querySelector('#meAcct'); if (acct) (window.Sync ? Promise.resolve() : App.need('sync')).then(() => Sync.renderBox(acct)).catch(() => {}); // thẻ tài khoản dùng chung với Cài đặt (sync.js) – tự cập nhật trạng thái
  };
})();
