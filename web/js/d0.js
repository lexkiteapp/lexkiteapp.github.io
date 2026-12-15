/* 📏 D0 · Đo theo nhóm cờ (docs/specs/funnel.md §D0, docs/plans/beat-duolingo-plan.md D0) – gói lười 'd0', nạp cùng 'sync' (app.js syncUp).
 * Chỉ máy trong mẫu thống kê (hit_rate, cùng phép chọn với beacon phiên app.js) · không đo demo/sandbox/trình duyệt tự động/máy quản trị.
 * Gửi /api/hit t:'d0' (functions/api/_funnel.js d0Rows): r = máy mới (1 lần) · a = câu được chấm đầu tiên của ngày · s = giây học gộp (≤ 1 lần/5 phút + lúc rời trang).
 * "Học" = App.reward (mọi câu/bài được chấm đều qua đây); giây học = tổng khoảng giữa hai lần chấm liền nhau ≤ 90 s (nghỉ lâu hơn không tính).
 * Cờ của nhóm (fc) chốt lúc gửi r – sau khi cấu hình cờ đã về (lk.cfg) hoặc tối đa 15 giây. Ngày = ngày địa phương (Core.todayKey). Không gửi vid hay nội dung trả lời. */
(function () {
  const App = window.App, L = localStorage;
  if (!App || !App.reward || App.d0) return;
  try {
    if (/[?&](sandbox|demo)=/.test(location.search) || navigator.webdriver || L.getItem('lk.noTrack') === '1') return;
    const vid = L.getItem('lk.vid') || '', rate = Math.min(1, Math.max(0.01, +L.getItem('lk.hr') || 1));
    if (!vid || (parseInt(vid.slice(0, 6), 36) % 1000) >= rate * 1000) return;
  } catch (e) { return; }
  const K = () => Core.todayKey(), GAP = 90e3, EVERY = 5 * 60e3;
  const BASE = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) ? '' : 'https://lexkite.com';
  const cap = window.Capacitor, capP = cap && cap.getPlatform ? cap.getPlatform() : '';
  const plat = /^chrome-extension:/.test(location.protocol) ? 'ext' : capP === 'ios' || capP === 'android' ? capP : /^capacitor:/.test(location.protocol) || cap ? 'app' : matchMedia('(display-mode: standalone)').matches ? 'pwa' : 'web';
  // Nhóm cờ đang thử (bật/đối chứng cùng cỡ): thêm cờ mới = thêm một dòng [tên, App.<cờ>Arm]
  const flags = () => [['ret', App.retArm], ['ux1', App.ux1Arm], ['wk5', App.wk5Arm], ['tphoto', () => window.TPhoto && TPhoto.arm()], ['wi', App.wiArm], ['tmem', App.tmemArm], ['sw', App.swArm], ['getapp', () => App.getappArm && App.getappArm()], ['fl60', App.fl60Arm]].map(([n, f]) => { try { const a = f && f(); return a ? n + '_' + a : ''; } catch (e) { return ''; } }).filter(Boolean);
  const fc = () => { try { return JSON.parse(L.getItem('lk.d0f') || '[]'); } catch (e) { return []; } };
  const body = x => JSON.stringify({ t: 'd0', p: plat, l: window.I18N ? I18N.lang() : '', f: flags(), fc: fc(), ...x });
  const send = x => { try { const b = body(x); navigator.sendBeacon ? navigator.sendBeacon(BASE + '/api/hit', b) : fetch(BASE + '/api/hit', { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(() => {}); } catch (e) { /* thống kê không làm hỏng app */ } };
  // Ngày nhóm: lần đầu chạy D0. Máy đã có ngày học trước hôm nay (có từ trước D0) → 'old' (không vào nhóm D1/D7, vẫn tính phút/phiên)
  const cohort = () => {
    let c = L.getItem('lk.d0c'); if (c) return c;
    const s = App.state || {}, past = Object.keys((s.game && s.game.days) || {}).concat(Object.keys((s.stats && s.stats.days) || {})).some(k => k < K());
    c = past ? 'old' : K(); L.setItem('lk.d0c', c);
    return c;
  };
  // r: chốt cờ nhóm rồi gửi; máy chủ trả lời → lk.d0r = ok. Chưa xác nhận thì a0 cùng ngày mang r:1 để máy chủ ghi r0 thay (mất mạng / bị giới hạn)
  const reg = () => {
    const c = cohort(); if (c === 'old' || L.getItem('lk.d0f') !== null || c !== K()) return;
    L.setItem('lk.d0f', JSON.stringify(flags()));
    try { fetch(BASE + '/api/hit', { method: 'POST', body: body({ e: 'r', c, d: c }), keepalive: true, mode: BASE ? 'no-cors' : 'same-origin' }).then(() => L.setItem('lk.d0r', 'ok')).catch(() => {}); } catch (e) { /* bỏ qua */ }
  };
  let last = 0, sec = 0, sentS = 0, sd = '', lastS = 0;
  const graded = () => {
    try {
      const now = Date.now(), d = K(), c = cohort(); reg();
      if (d !== sd) { flush(1); sd = d; last = 0; sentS = 0; } // qua nửa đêm: giây học thuộc ngày mới
      if (last && now - last <= GAP) sec += (now - last) / 1000;
      last = now;
      if (L.getItem('lk.d0a') !== d) { L.setItem('lk.d0a', d); send({ e: 'a', c, d, ...(c === d && L.getItem('lk.d0r') !== 'ok' ? { r: 1 } : {}) }); }
    } catch (e) { /* bỏ qua */ }
  };
  // Giây học gộp: ẩn tab → gửi nếu đã ≥ 5 phút từ lần gửi trước; rời trang / sang ngày → gửi luôn. 's' đếm 1 phiên cho mỗi ngày của phiên (n:1 lần đầu)
  const flush = force => { const m = Math.round(sec); if (!sd || m < 1 || (!force && Date.now() - lastS < EVERY)) return; send({ e: 's', c: L.getItem('lk.d0c') || 'old', d: sd, m, n: sentS ? 0 : 1 }); sentS = 1; sec = 0; lastS = Date.now(); };
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(0); });
  addEventListener('pagehide', () => flush(1));
  const reward = App.reward;
  App.reward = function (delta) { const r = reward.apply(this, arguments); if (delta && (delta.xp || delta.quizzes || delta.spoken || delta.writes)) graded(); return r; };
  App.d0 = { flags, cohort, flush };
  cohort();
  const wait = (t0 = Date.now()) => { try { if (L.getItem('lk.cfg') || Date.now() - t0 > 15e3) return reg(); } catch (e) { return; } setTimeout(() => wait(t0), 1000); };
  wait();
})();
