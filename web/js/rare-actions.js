/* 🛟📥 Việc hiếm, không cần lúc mở app – nạp cùng gói 'idlep' (lúc rảnh, chạm #gq, hoặc khi gọi): cứu chuỗi (offerRescue, 1,5 s sau khi mở)
 * và nhập dữ liệu JSON (importData – Cài đặt, Sổ từ). Tách khỏi app.js (khung app, B3 BA9); app.js gọi qua App.need('idlep'). Khóa test: scripts/test/shell-lazy.mjs */
(function () {
  const { Store, Cards, todayKey } = Core;
  const { $, toast, modal, closeModal } = UI;
  const App = window.App;
  const { state, activeDays } = App;
  const load = () => App.load(), route = () => App.route();

  // 🛟 Cứu chuỗi: lỡ đúng 1 ngày và đã hết lượt đóng băng → Kit hỏi một lần trong ngày.
  // App (có quảng cáo): xem quảng cáo có thưởng; web: khiên… APP-NOTES §4
  const repair2On = () => { try { return String((JSON.parse(localStorage.getItem('lk.cfg') || '{}').v || {}).repair2) !== '0'; } catch (e) { return true; } };
  const hab = ev => { try { if (App.habTrack) App.habTrack(ev); } catch (e) { /* bỏ qua */ } };
  async function offerRescue() {
    const g = state.game, days = activeDays(), d = new Date(), today = todayKey(d); d.setDate(d.getDate() - 1);
    const y = todayKey(d); d.setDate(d.getDate() - 1);
    if (days.has(y) || g.rescueAsked === today) return;
    // 2 ngày liền lỡ (chuỗi trước ≥ 3, còn bài 5 câu): sửa nhẹ cả 2 ngày bằng 1 bài – không khiên/video (kill switch lk.cfg.v.repair2 = '0')
    const y2 = todayKey(d), miss2 = !days.has(y2) && repair2On(); if (miss2) d.setDate(d.getDate() - 1);
    let prev = 0; while (days.has(todayKey(d))) { prev++; d.setDate(d.getDate() - 1); }
    if (prev < (miss2 ? 3 : Core.Streak.firstWeek(days) ? 1 : 2)) return;
    state.game = await Game.mutate(gs => { gs.rescueAsked = today; });
    const month = today.slice(0, 7), native = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
    const freeLeft = state.game.rescueMonth !== month;
    // video thưởng (nếu có) → khiên miễn phí (web 1 lần/tháng) → bài 5 câu (firstlesson.js)
    const viaAd = !miss2 && window.Ads ? await Ads.rewarded('streak', 1).catch(() => false) : false;
    const rp = await App.need('firstlesson').then(() => window.FirstLesson && FirstLesson.canRepair(state.game), () => 0), noShield = miss2 || (!viaAd && !native && !freeLeft);
    if (noShield && !rp) return;
    hab(miss2 ? 'rp2_offer' : 'rp_offer');
    const box = modal(`<div class="center">${window.Kit ? Kit.svg('sad', 84, true) : '🥺'}
      <h2 style="margin:.4rem 0">${miss2 ? t('Bạn lỡ quên 2 ngày?') : t('Bạn lỡ quên 1 ngày?')}</h2>
      <p class="muted">${viaAd ? t('Xem 1 video ngắn để khôi phục chuỗi 🔥 {n} ngày!', { n: prev }) : t('Dùng khiên miễn phí (1 lần mỗi tháng) để khôi phục chuỗi 🔥 {n} ngày!', { n: prev })}</p>
      <div class="row center" style="gap:.6rem;margin-top:1rem;flex-wrap:wrap"><button class="btn primary" id="rsYes">${viaAd ? '▶ ' + t('Xem video để cứu chuỗi') : '🛟 ' + t('Dùng khiên cứu chuỗi')}</button><button class="btn ghost" id="rsNo">${t('Chấp nhận bắt đầu lại')}</button></div></div>`);
    $('#rsNo', box).onclick = () => closeModal();
    if (rp) FirstLesson.repairBtn(box, { y, prev, gs: state.game, noShield, close: closeModal, save: async () => { state.game = await Game.mutate(gs => { gs.frozen = { ...(gs.frozen || {}), [y]: 1, ...(miss2 ? { [y2]: 1 } : {}) }; gs.repairAt = new Date().toISOString(); }); hab(miss2 ? 'rp2_done' : 'rp_done'); App.updateChrome(); toast(`🎉 ${t('Chuỗi ngày học đã được giải cứu thành công!')}`, 4000); } });
    ($('#rsYes', box) || {}).onclick = async () => {
      const ok = viaAd ? await Ads.rewarded('streak').catch(() => false) : true;
      if (!ok) { toast(t('Chưa xem hết video – chuỗi chưa được khôi phục')); return; }
      state.game = await Game.mutate(gs => { gs.frozen = { ...(gs.frozen || {}), [y]: 1 }; if (!viaAd && !native) gs.rescueMonth = month; });
      closeModal(); Sfx.win(); confetti(140); App.updateChrome && App.updateChrome();
      toast(`🎉 ${t('Chuỗi ngày học đã được giải cứu thành công!')}`, 4000);
    };
  }
  async function importData(e) {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data.cards) throw new Error();
      await Cards.save({ ...(await Cards.all()), ...data.cards }); // kho đầy đủ: state.cards chỉ là thẻ của ngôn ngữ đích đang học
      if (data.stats) { const s = state.stats; for (const [k, v] of Object.entries(data.stats.days || {})) s.days[k] = Math.max(s.days[k] || 0, v); await Store.set('stats', s); }
      if (data.game && data.game.xp > state.game.xp) await Store.set('game', data.game);
      await load(); toast(t('Đã nhập {n} thẻ', { n: Object.keys(data.cards).length })); route();
    } catch (err) { toast(t('File không hợp lệ')); }
  }
  App.offerRescue = offerRescue;
  App.importData = importData;
})();
