/* 🌟 Chào mừng & thiết lập ban đầu: route #/welcome (+ /login, /setup), đăng nhập ở màn chào, hỏi lại mục tiêu ở Hôm nay, finishOnboarding.
 * Tách khỏi app.js (khung app) – chỉ nạp khi mở #/welcome*: gói 'welcp' (ROUTE_BUNDLE.welcome trong app.js; #/welcome/setup chỉ nạp gói này). welcomeGate/hasData/homeHref ở lại app.js (chạy trước khi nạp gói). Khóa test: scripts/test/shell-lazy.mjs */
(function () {
  const { Store } = Core;
  const { TOPICS } = IELTS_DATA;
  const { $, esc, toast, modal, closeModal } = UI;
  const App = window.App;
  const { state, routes, view, inDeck, addWord, topicOf, saveSettings, errState, hasData } = App;

  // Trang giới thiệu (js/welcome.js, tải lười) · thiết lập (js/onboard.js). Chuyển hướng người đã có dữ liệu: welcomeGate trong route(), trước khi tải gói. Bảng trạng thái: docs/specs/welcome.md
  routes.welcome = function (step, query) {
    document.body.classList.add('bare');
    App.cleanup = () => document.body.classList.remove('bare');
    if (step === 'setup') return setup(query);
    if (!window.Welcome) return errState(true);
    return Welcome.draw(step === 'login'); // #/welcome/login: nút Đăng nhập nổi bật
  };

  // Thiết lập lần đầu TỪNG BƯỚC (1 câu hỏi/màn – js/onboard.js, tải lười): mục tiêu → trình độ / kiểm tra đầu vào → điểm mục tiêu → cường độ → vào thẳng Ngày 1 (chưa cần tài khoản)
  async function setup(query) {
    const s = query && query.get('s');
    if (window.Onboard && Onboard.go(s)) return; // đang trong thiết lập (Back/vuốt/Esc): chỉ vẽ lại đúng bước, không khung chờ, không tải lại
    view.innerHTML = `<div class="onb" style="max-width:600px;margin:0 auto" aria-busy="true"><div class="skel skel-l"></div><div class="skel skel-l"></div><div class="skel skel-l"></div></div>`;
    await App.need('pathx', 'onb').catch(() => {});
    if (!window.Onboard) return errState(true);
    const onb = () => Onboard.run(s, { view, TOPICS, topicOf, inDeck, addWord, saveSettings, finish: finishOnboarding, login: loginOnboard });
    // P1-11 (04/12): trình độ xong là vào thẳng Bài 1 thật (#/day/go). fl60 (15/12, thử nghiệm đảo P1-11 có đo – docs/specs/welcome.md §Thử nghiệm fl60): nhóm bật làm bài 60 giây TRƯỚC thiết lập,
    // rồi goal → level → Bài 1 như đối chứng (bài thử trước thiết lập chỉ có bài 60 giây); nhóm đối chứng / cờ tắt = luồng P1-11 nguyên vẹn (≤ 5 chạm)
    if (!s && !state.settings.onboarded) {
      try { const a = App.fl60Arm(); if (a && App.habTrack) App.habTrack('fl60_' + a + '_seen'); } catch (e) { /* bỏ qua */ }
      let fresh = false; try { fresh = !localStorage.getItem('vb.firstLessonDone') && localStorage.getItem('vb.noFirstLesson') !== '1'; } catch (e) { /* riêng tư */ }
      if (fresh && App.fl60On && App.fl60On()) {
        const tok = App.routeToken(); await App.need('firstlesson').catch(() => {});
        if (!App.routeStale(tok) && window.FirstLesson) return FirstLesson.run(view, () => { if (/^#\/welcome\/setup/.test(location.hash)) onb(); }); // không đặt cờ bỏ bài đầu 3 phút: Bài 1 giống hệt nhóm đối chứng (lọc từ nội dung + hình) – A/B chỉ khác bài 60 giây
      }
    }
    onb();
  }

  // Đăng nhập ở màn chào/thiết lập: chờ tài khoản (≤ 6 s, hủy = không đổi gì) rồi chờ gộp xong (≤ 15 s). Tài khoản có dữ liệu → vào app; trống → empty() (ở lại đúng bước / sang thiết lập), KHÔNG đánh dấu đã thiết lập.
  let loginP = null;
  function loginOnboard(empty) {
    return loginP || (loginP = (async () => {
      if (!window.Sync) await App.need('sync').catch(() => {});
      if (!window.Sync) return empty && empty();
      await Sync.signIn();
      for (let i = 0; i < 30 && !state.user; i++) await new Promise(r => setTimeout(r, 200));
      if (!state.user) return;
      const merged = Promise.resolve(Sync.merged && Sync.merged()).then(() => 1, () => 1), done = await Promise.race([merged, new Promise(r => setTimeout(r, 15000))]);
      if (hasData()) return finishOnboarding();
      if (empty) empty();
      if (!done) merged.then(() => { if (hasData() && /^#\/welcome/.test(location.hash)) finishOnboarding(); }); // mạng chậm: dữ liệu về sau → vẫn vào app
    })().finally(() => { loginP = null; }));
  }
  App.loginOnboard = loginOnboard;
  // Thiết lập bỏ qua mục tiêu/cường độ (onboard.js gắn planAsk) → sau bài đầu (có XP), hỏi lại ĐÚNG 1 lần ở Hôm nay; chỉnh ở luồng mục tiêu → cường độ → tóm tắt
  function planAsk() {
    const S = state.settings; if (!S.planAsk || !((state.game || {}).xp > 0)) return;
    setTimeout(() => { // sau khi Hôm nay vẽ xong; đang có hộp thoại khác (cứu chuỗi, nhắc học…) hoặc đã rời Hôm nay → giữ cờ, hỏi ở lần sau
    if (!S.planAsk || !$('#modal').hidden || !/^#\/(home)?(\?|$)/.test(location.hash || '#/')) return;
    delete S.planAsk; saveSettings();
    const box = modal(`<h2>${t('Chỉnh mục tiêu và cường độ học?')}</h2><p class="muted">${t('Mình đang để mặc định: mục tiêu {t} · {m} phút/ngày. Chỉnh trong 20 giây, hoặc để sau – lúc nào cũng đổi được ở Cài đặt.', { t: esc(S.examTarget || ''), m: { 10: 5, 40: 15 }[S.pace] || 10 })}</p><div class="row center"><button type="button" class="btn ghost" id="paLater">${t('Để sau')}</button><a class="btn primary" id="paGo" href="#/welcome/setup?s=target">${t('Chỉnh ngay')}</a></div>`);
    box.querySelector('#paLater').onclick = closeModal; box.querySelector('#paGo').onclick = () => closeModal();
    }, 900);
  }
  async function finishOnboarding(celebrate, to = '#/home') {
    state.settings.onboarded = true;
    let back = 0;
    try { if (/^#\/welcome\/setup/.test(location.hash)) back = ((history.state && history.state.n) || 0) + ((JSON.parse(sessionStorage.getItem('lk.onbPick')) || {}).w ? 1 : 0); sessionStorage.removeItem('lk.onbPick'); } catch (e) { /* bỏ qua */ }
    if (state.settings.plXpDue) { delete state.settings.plXpDue; App.reward({ quizzes: 1, xp: 20 }); } // XP bài đầu vào làm trước khi thiết lập (placement.js)
    await saveSettings();
    if (!Store.sandbox) try { localStorage.setItem('lk.onb', '1'); } catch (e) { /* bỏ qua */ } // lk.onb = gợi ý về dữ liệu THẬT (khung chào, trang giới thiệu tự vào app) – phiên ?sandbox=1 không được ghi
    document.body.classList.remove('bare');
    // Bỏ mục lịch sử từng bước (+ Welcome): lùi tới mục đầu rồi THAY bằng trang đích; quá 500 ms không tới thì thay tại chỗ
    if (back) { App.setupTo = to; history.go(-back); setTimeout(() => { if (App.setupTo) { const x = App.setupTo; App.setupTo = ''; App.replaceHash(x); } }, 500); }
    else if (/^#\/welcome/.test(location.hash)) App.replaceHash(to); else location.hash = to;
    if (celebrate === true) { Sfx.win(); confetti(140); toast('🎉 ' + t('Bộ thẻ đã sẵn sàng – bắt đầu bài ôn đầu tiên nhé!'), 3500); }
  }
  App.planAsk = planAsk; // route() gọi sau khi Hôm nay vẽ xong (nạp gói 'welcp' khi có cờ planAsk)
})();
