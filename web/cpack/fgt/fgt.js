/* FGT – "Từ sắp quên" trên Hôm nay (ROADMAP-17-12 #11): 1 việc nhẹ nêu top-5 từ có độ nhớ FSRS thấp nhất, bấm vào ôn ngay (#/review?src=forgetting).
 * Gói lười 'fgt' nạp từ plan.js; không thông báo đẩy; tự biến mất khi không còn từ sắp quên.
 * Tắt khẩn: cfg fgt='0' · lk.fgt='0' / ?fgt=0|1 ép tay. Đo (App.habTrack, 1 lượt/máy/ngày): fg_seen. */
(function (g) {
  const TOP = 5;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || '{}') || {}).v || {}; } catch (e) { return {}; } };
  const on = () => { try { const q = /[?&]fgt=([01])\b/.exec(location.search + location.hash); if (q) ls.set('lk.fgt', q[1]); const f = ls.get('lk.fgt'); if (f === '1' || f === '0') return f === '1'; return cfg().fgt !== '0'; } catch (e) { return true; } };
  /** Top-n thẻ sắp quên: độ nhớ thấp nhất trước (cards = App.forgetting()). */
  function top(cards, ret, n = TOP) {
    return (cards || []).filter(c => c && c.word && c.srs).map(c => ({ c, r: ret(c.srs) })).filter(x => x.r != null).sort((a, b) => a.r - b.r).slice(0, n).map(x => x.c.word);
  }
  /** Việc trên Hôm nay, hoặc null (cờ tắt / chưa có từ sắp quên). */
  function task(cards, ret) {
    if (!on()) return null;
    const words = top(cards, ret); if (!words.length) return null;
    if (g.App && g.App.habTrack) g.App.habTrack('fg_seen');
    return { em: '🧠', t: g.t('Từ sắp quên: ôn trước khi quên'), sub: g.t('{n} từ sắp quên · {words}', { n: (cards || []).length, words: words.join(', ') }), href: '#/review?src=forgetting', mins: 2, done: false, focus: 'vocab' };
  }
  g.FGT = { TOP, on, top, task };
})(typeof self !== 'undefined' ? self : this);
