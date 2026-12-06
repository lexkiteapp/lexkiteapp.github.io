/* 📏 D0 · Đo theo nhóm cờ (docs/specs/funnel.md §D0, docs/plans/beat-duolingo-plan.md D0) – gói lười 'd0', nạp cùng 'sync' (app.js syncUp).
 * Chỉ máy trong mẫu thống kê (hit_rate, cùng phép chọn với beacon phiên app.js) · không đo demo/sandbox/trình duyệt tự động/máy quản trị.
 * Gửi /api/hit t:'d0' (functions/api/_funnel.js d0Rows): r = máy mới (1 lần) · a = câu được chấm đầu tiên của ngày · s = cuối phiên, số giây học.
 * "Học" = App.reward (mọi câu/bài được chấm đều qua đây); giây học = tổng khoảng giữa hai lần chấm liền nhau ≤ 90 s (nghỉ lâu hơn không tính).
 * Ngày = ngày địa phương (Core.todayKey). Không gửi vid, nội dung câu trả lời hay dữ liệu cá nhân. */
(function () {
  const App = window.App, L = localStorage;
  if (!App || !App.reward || App.d0) return;
  try {
    if (/[?&](sandbox|demo)=/.test(location.search) || navigator.webdriver || L.getItem('lk.noTrack') === '1') return;
    const vid = L.getItem('lk.vid') || '', rate = Math.min(1, Math.max(0.01, +L.getItem('lk.hr') || 1));
    if (!vid || (parseInt(vid.slice(0, 6), 36) % 1000) >= rate * 1000) return;
  } catch (e) { return; }
  const K = () => Core.todayKey(), GAP = 90e3;
  const BASE = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) ? '' : 'https://lexkite.com';
  const cap = window.Capacitor, capP = cap && cap.getPlatform ? cap.getPlatform() : '';
  const plat = /^chrome-extension:/.test(location.protocol) ? 'ext' : capP === 'ios' || capP === 'android' ? capP : /^capacitor:/.test(location.protocol) || cap ? 'app' : matchMedia('(display-mode: standalone)').matches ? 'pwa' : 'web';
  // Nhóm cờ đang thử (bật/đối chứng cùng cỡ): thêm cờ mới = thêm một dòng [tên, App.<cờ>Arm]
  const flags = () => [['ret', App.retArm], ['ux1', App.ux1Arm]].map(([n, f]) => { try { const a = f && f(); return a ? n + '_' + a : ''; } catch (e) { return ''; } }).filter(Boolean);
  // Ngày nhóm: lần đầu chạy D0. Máy đã có ngày học trước hôm nay (có từ trước D0) → 'old' (không vào nhóm D1/D7, vẫn tính phút/phiên)
  const cohort = () => {
    let c = L.getItem('lk.d0c'); if (c) return c;
    const s = App.state || {}, past = Object.keys((s.game && s.game.days) || {}).concat(Object.keys((s.stats && s.stats.days) || {})).some(k => k < K());
    c = past ? 'old' : K(); L.setItem('lk.d0c', c);
    if (c !== 'old') send({ e: 'r', c, d: c });
    return c;
  };
  const send = x => { try { const b = JSON.stringify({ t: 'd0', p: plat, l: window.I18N ? I18N.lang() : '', f: flags(), ...x }); navigator.sendBeacon ? navigator.sendBeacon(BASE + '/api/hit', b) : fetch(BASE + '/api/hit', { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(() => {}); } catch (e) { /* thống kê không làm hỏng app */ } };
  let last = 0, sec = 0, sentS = 0, sd = '';
  const graded = () => {
    try {
      const now = Date.now(), d = K(), c = cohort();
      if (d !== sd) { flush(); sd = d; last = 0; sentS = 0; } // qua nửa đêm: giây học thuộc ngày mới
      if (last && now - last <= GAP) sec += (now - last) / 1000;
      last = now;
      if (L.getItem('lk.d0a') !== d) { L.setItem('lk.d0a', d); send({ e: 'a', c, d }); }
    } catch (e) { /* bỏ qua */ }
  };
  // Cuối phiên (ẩn tab / rời trang): gửi phần giây học tích lũy; 's' đếm 1 phiên cho mỗi ngày của phiên
  const flush = () => { const m = Math.round(sec); if (!sd || m < 1) return; send({ e: 's', c: L.getItem('lk.d0c') || 'old', d: sd, m, n: sentS ? 0 : 1 }); sentS = 1; sec = 0; };
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  addEventListener('pagehide', flush);
  const reward = App.reward;
  App.reward = function (delta) { const r = reward.apply(this, arguments); if (delta && (delta.xp || delta.quizzes || delta.spoken || delta.writes)) graded(); return r; };
  App.d0 = { flags, cohort, flush };
  cohort();
})();
