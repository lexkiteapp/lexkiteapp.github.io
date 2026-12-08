/* D4: bắt Hôm nay vừa dựng → nạp gói lười 'd4' chỉ khi có ≥ 6 thẻ đến hạn (nhóm thử/đo/thẻ lối vào nằm trong cpack/d4/d4.js). */
(function (g) {
  const A = g.App; if (!A || !A.view || g.__d4e) return; g.__d4e = 1;
  let busy = 0;
  const go = () => {
    busy = 0; const v = A.view, r = v.querySelector('.v2s-today,.v2s-today-desk'); if (!r || r.__d4 || /[?&](sandbox|demo)=/.test(location.href)) return;
    if (g.Core.Cards.dueList(A.state.cards, { practicable: true }).length < 6) return; r.__d4 = 1;
    const tok = A.routeToken(); A.need('d4').then(() => { if (!A.routeStale(tok) && g.D4 && v.contains(r)) g.D4.today(r); }).catch(() => {});
  };
  new MutationObserver(() => { if (!busy) { busy = 1; requestAnimationFrame(go); } }).observe(A.view, { childList: true });
  go();
})(typeof self !== 'undefined' ? self : this);
