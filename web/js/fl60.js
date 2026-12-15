/* 🌱 fl60 (15/12) – thử nghiệm ĐẢO P1-11 có đo (docs/specs/welcome.md §Thử nghiệm fl60): bài 60 giây trước thiết lập, 50/50.
 * Gói lười: nạp cùng 'welcp' (welcome-page.js hỏi App.fl60On) và 'd0' (d0.js gắn nhóm f:fl60_on|off) – KHÔNG nằm trong khung app (size-budget).
 * Ép máy này: ?fl60=1/0 hoặc vb.flag.fl60 '1'/'0' (kill switch cục bộ) > config fl60 '0' tắt khẩn / '1' bật hết > fl60_pct (mặc định 50): lk.flb < pct bật, [50, 50+pct) đối chứng cùng cỡ.
 * Sandbox/demo/trình duyệt tự động chỉ vào nhóm khi ép. first_win theo nhóm → hit.js HAB_EV fl60_<nhóm>_fw. */
(function () {
  const App = window.App, L = localStorage; if (!App || App.fl60Arm) return;
  const cfg = () => { try { return JSON.parse(L.getItem('lk.cfg') || '{}').v || {}; } catch (e) { return {}; } };
  const all = v => v === true || v === '1' || v === 'true', off = v => v === false || v === '0' || v === 'false';
  const bkt = () => { try { let b = L.getItem('lk.flb'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); L.setItem('lk.flb', b); } return +b; } catch (e) { return 99; } };
  const bot = () => /[?&](sandbox|demo)=/.test(location.search) || !!navigator.webdriver || /jsdom/i.test(navigator.userAgent);
  App.fl60Arm = () => { const c = cfg(), p = c.fl60_pct == null ? 50 : +c.fl60_pct; if (all(c.fl60) || off(c.fl60) || !(p > 0 && p <= 50) || bot()) return ''; const b = bkt(); return b < p ? 'on' : b >= 50 && b < 50 + p ? 'off' : ''; };
  App.fl60On = () => { try { const m = /[?&]fl60=([01])\b/.exec(location.search + location.hash); if (m) L.setItem('vb.flag.fl60', m[1]); const f = L.getItem('vb.flag.fl60'); if (f === '1' || f === '0') return f === '1'; const c = cfg(); if (off(c.fl60)) return false; if (all(c.fl60)) return !bot(); return App.fl60Arm() === 'on'; } catch (e) { return false; } };
  addEventListener('lexkite:first-win', () => { try { const a = App.fl60Arm(); if (a && App.habTrack) App.habTrack('fl60_' + a + '_fw'); } catch (e) { /* bỏ qua */ } }); // first_win theo nhóm (hit.js HAB_EV)
})();
