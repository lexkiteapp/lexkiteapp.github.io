/* 📲 Băng rôn "Tải app / Thêm vào Chrome" mỏng ở đầu trang – docs/specs/getapp-bar.md. Gói lười 'getapp' (js/bundles.js), idle-page.js nạp lúc rảnh sau js/get-app.js.
 * Đích theo thiết bị = W.LKGetApp.kind() (get-app.js, một nguồn): iPhone/iPad (cả iPadOS giả Mac) → App Store · Android → Google Play · Chrome/Edge/Brave máy tính → Chrome Web Store.
 *   Firefox/Safari máy tính (web/dock), app gốc, add-on, PWA đã cài, add-on đã cài (LKExt) → kind khác → không hiện. Link + utm/referrer/ct do get-app.js gắn ([data-get-app="bar"]).
 * CLS 0: dải 32 px là con đầu của .main, CHỈ chèn/gỡ ngay sau thao tác của người dùng (bấm/phím ≤ 400 ms trước khi đổi trang hoặc bấm ✕) – Chrome không tính dịch bố cục có input gần đó.
 *   Lần mở đầu (chưa thao tác) không chèn → không đẩy nội dung đang vẽ. Không phủ lên nội dung/nút (nằm trong dòng chảy, cuộn đi cùng trang).
 * Chạm: nút cài cao bằng dải (32 px), nút cài cao 44 px + ✕ 44×44 px, lề âm 6 px nên dải vẫn 32 px; tĩnh (không position) → không 'đè' chữ anh em. Chữ nút màu --primary-text (tương phản ≥ 4,5).
 * Ẩn ở: chưa xong onboarding, màn học/bài thi/thi thử (HIDE, html.lk-f; CSS body.focus/.bare), hộp thoại đang mở. ✕ → ẩn 14 ngày, lần sau 60 ngày (localStorage lk.gab).
 * Cờ vb.flag.getapp ('0' tắt máy này) · kill switch lk.cfg.v.getapp = '0' · đo /api/hit t:'q' ga_<v|c|x>_<ios|play|cws> (v ≤ 1/ngày) + nhóm d0 'getapp_on|off' (d0.js).
 * Chữ chạy: 2–3 câu đổi nhẹ mỗi 4,5 s (mờ dần, không marquee), dừng khi rê chuột/focus/tab ẩn; prefers-reduced-motion → đứng yên câu đầu. Test: scripts/test/getapp-bar.mjs */
(function () {
  const App = window.App, W = window, D = document, L = localStorage;
  if (!App || App.getappBar) return;
  const t = (s, p) => (W.I18N && W.I18N.t ? W.I18N.t(s, p) : s);
  const K = 'lk.gab', DAY = 864e5;
  const rd = () => { try { return JSON.parse(L.getItem(K) || '{}') || {}; } catch (e) { return {}; } };
  const wr = o => { try { L.setItem(K, JSON.stringify(o)); } catch (e) { /* bỏ qua */ } };
  const cfg = () => { try { return JSON.parse(L.getItem('lk.cfg') || '{}').v || {}; } catch (e) { return {}; } };
  const no = v => v === false || v === '0' || v === 'false';
  const flagOn = () => { let f = null; try { f = L.getItem('vb.flag.getapp'); } catch (e) { /* bỏ qua */ } return f === '1' || f !== '0' && !no(cfg().getapp); };
  const KINDS = { ios: 'App Store', play: 'Google Play', cws: 'Chrome Web Store' };
  const kind = () => { const k = W.LKGetApp && W.LKGetApp.kind(); return KINDS[k] ? k : ''; };
  // màn KHÔNG hiện: onboarding/bài đầu, bài học, luyện, bài thi, thi thử (cùng họ với script data-lkf của app/index.html + exit-guard)
  const HIDE = /^#\/(welcome|onboard|firstlesson|lesson|quick|reflex|paraphrase|placement|handsfree|review|rtype|cbt|call|task1|write|speaking|practice|listen-test|dictation|grammar\/|read\/|mock|cando\/go|test|exam|toefl|toeic|ielts\/|irregular\/practice|quiz|game\/)/;
  const hidden = () => { const s = App.state && App.state.settings; return !s || !s.onboarded || HIDE.test(location.hash) || D.documentElement.classList.contains('lk-f') || !!D.querySelector('#modal:not([hidden]),dialog[open]'); };
  const snoozed = () => (rd().u || 0) > Date.now();
  let installed = false; // Android: app Play đã cài (manifest related_applications + assetlinks) → không mời
  try { if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(a => { installed = !!(a && a.length); if (installed) drop(); }).catch(() => {}); } catch (e) { /* bỏ qua */ }
  const eligible = () => flagOn() && !installed && !snoozed() && !!kind();
  App.getappArm = () => (kind() ? (eligible() ? 'on' : 'off') : ''); // nhóm d0: máy hợp lệ thấy băng rôn (on) hay đã tắt/đóng (off); máy không hợp lệ không gắn nhóm
  const ev = (a, k) => { try { if (/[?&](sandbox|demo)=/.test(location.search) || navigator.webdriver || L.getItem('lk.noTrack') === '1') return; navigator.sendBeacon('/api/hit', JSON.stringify({ t: 'q', ev: 'ga_' + a + '_' + k })); } catch (e) { /* bỏ qua */ } };

  const msgs = k => k === 'cws'
    ? [t('Tra nghĩa ngay trên mọi trang web với Lexkite'), t('Lưu từ mới chỉ một chạm khi đọc web'), t('Miễn phí trên {s}', { s: KINDS[k] })]
    : [t('Học mọi lúc trên điện thoại với app Lexkite'), t('Nhắc học mỗi ngày ngay trên điện thoại'), t('Miễn phí trên {s}', { s: KINDS[k] })];
  const cta = k => k !== 'cws' ? t('Tải app') : /Edg\//.test(navigator.userAgent) || !/Chrome\//.test(navigator.userAgent) ? t('Thêm vào trình duyệt') : t('Thêm vào Chrome');
  // Phông: dải dùng Plus Jakarta Sans 600/800 (biến thiên, tách theo unicode-range). Trang điện thoại có thể chưa nạp mảnh tiếng Việt → chèn rồi đổi phông làm nút xô ngang (CLS ~0,002).
  // Nạp ở thao tác đầu tiên (bấm/phím) ngoài màn học, đúng chữ sẽ hiện – KHÔNG nạp lúc rảnh (phông về giữa lúc cuộn → trình duyệt tính lại bố cục, scroll-perf đỏ);
  // chưa sẵn lúc đổi trang (kể cả trang mới vừa khai báo thêm mặt phông cùng họ) → chờ load(), chèn nếu còn ≤ 400 ms sau thao tác; quá thì lần sau → không bao giờ đổi phông sau khi đã chèn.
  const FW = ['600', '800'].map(w => w + ' 12px "Plus Jakarta Sans"'), sample = k => msgs(k).join(' ') + ' ' + cta(k);
  const fontLoad = k => { try { if (k && D.fonts) FW.forEach(f => D.fonts.load(f, sample(k)).catch(() => {})); } catch (e) { /* bỏ qua */ } };
  const fontReady = k => { try { return !D.fonts || FW.every(f => D.fonts.check(f, sample(k))); } catch (e) { return true; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  function css() {
    if (D.getElementById('gabCss')) return;
    const s = D.createElement('style'); s.id = 'gabCss';
    s.textContent = '.gab{display:flex;align-items:center;justify-content:center;height:32px;box-sizing:border-box;background:var(--surface-2);color:var(--text);border-bottom:1px solid color-mix(in srgb,var(--text) 12%,transparent);font:600 var(--fs-xs)/1.2 "Plus Jakarta Sans","Plus Jakarta Sans Fallback",system-ui,sans-serif}'
      + '.gab-in{display:flex;align-items:center;align-self:stretch;gap:var(--sp-2);width:100%;max-width:1080px;min-width:0;padding-inline:var(--sp-3) 0}'
      + '.gab .i{width:16px;height:16px;flex:none}.gab-m{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .35s ease}.gab-m.fade{opacity:0}'
      + '.gab-go{flex:none;height:44px;margin-block:-6px;display:flex;align-items:center;color:var(--primary-text);font-weight:800;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}'
      + '.gab-x{flex:none;width:44px;height:44px;margin-block:-6px;display:grid;place-items:center;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;opacity:.75}.gab-x:hover,.gab-x:focus-visible{opacity:1}'
      + 'body.focus .gab,body.bare .gab{display:none}@media (prefers-reduced-motion:reduce){.gab-m{transition:none}}'; // màn học tự vào chế độ focus (exit-guard) mà HIDE chưa liệt kê → vẫn ẩn
    D.head.appendChild(s);
  }

  let bar = null, timer = 0, paused = false, idx = 0, cur = '';
  function rotate() {
    clearInterval(timer); timer = 0;
    if (!bar || matchMedia('(prefers-reduced-motion: reduce)').matches) return; // đứng yên câu đầu
    const m = bar.querySelector('.gab-m'), list = msgs(cur);
    timer = setInterval(() => {
      if (paused || D.hidden || !bar) return;
      m.classList.add('fade');
      setTimeout(() => { if (!bar) return; idx = (idx + 1) % list.length; m.textContent = list[idx]; m.classList.remove('fade'); }, 350);
    }, 4500);
  }
  function make(k) {
    css(); cur = k; idx = 0;
    const el = D.createElement('div');
    el.className = 'gab'; el.id = 'gab'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Lexkite');
    el.innerHTML = `<div class="gab-in">${ico(k === 'cws' ? 'puzzle' : 'smartphone')}<span class="gab-m">${esc(msgs(k)[0])}</span><a class="gab-go" data-get-app="bar" hidden href="#/me">${esc(cta(k))}</a><button type="button" class="gab-x" aria-label="${esc(t('Đóng'))}">${ico('x')}</button></div>`;
    el.addEventListener('mouseenter', () => { paused = true; }); el.addEventListener('mouseleave', () => { paused = false; });
    el.addEventListener('focusin', () => { paused = true; }); el.addEventListener('focusout', () => { paused = false; });
    el.querySelector('.gab-go').addEventListener('click', () => ev('c', k));
    el.querySelector('.gab-x').addEventListener('click', () => { const r = rd(), n = (r.n || 0) + 1; wr({ n, u: Date.now() + (n > 1 ? 60 : 14) * DAY }); ev('x', k); drop(); });
    return el;
  }
  function drop() { clearInterval(timer); timer = 0; if (bar) { bar.remove(); bar = null; } }
  let why = ''; // lý do lần sync gần nhất (chẩn đoán: App.getappBar.why())
  function show() {
    const main = D.querySelector('.main'), k = kind();
    if (!main || !k) { why = main ? 'kind' : 'main'; return; }
    if (!bar && !fontReady(k)) { // phông chưa sẵn (hoặc trang mới vừa khai báo thêm mặt phông cùng họ → check() tạm false): chờ nạp, chèn nếu còn trong cửa sổ thao tác; quá thì lần sau
      why = 'font'; const at = lastInput;
      try { Promise.all(FW.map(f => D.fonts.load(f, sample(k)))).then(() => { if (!bar && lastInput === at && Date.now() - at <= 400 && eligible() && !hidden() && fontReady(k)) show(); }, () => {}); } catch (e) { /* bỏ qua */ }
      return;
    }
    if (!bar) {
      bar = make(k); main.insertBefore(bar, main.firstChild); if (W.LKGetApp) W.LKGetApp.scan(bar);
      if (bar.querySelector('.gab-go').hidden) { why = 'link'; drop(); return; } // Chrome máy tính: get-app.js chưa biết add-on đã cài chưa (~1 s) → chưa có link: bỏ (cùng khung hình, không vẽ), lần đổi trang sau thử lại
      rotate();
    }
    why = 'on'; const today = new Date().toDateString(), r = rd();
    if (r.v !== today) { r.v = today; wr(r); ev('v', k); } // xem: ≤ 1 lượt/máy/ngày
  }
  // Chèn/gỡ chỉ khi vừa có thao tác (≤ 400 ms) → không tính vào CLS. Đổi trang không do thao tác (nút Back trình duyệt) chỉ được GỠ khi vào màn cấm.
  let lastInput = 0;
  let asked = false;
  const mark = () => { lastInput = Date.now(); if (!asked && eligible() && !hidden()) { asked = true; fontLoad(kind()); } };
  ['pointerdown', 'keydown'].forEach(e => D.addEventListener(e, mark, { capture: true, passive: true }));
  function sync() {
    const want = eligible() && !hidden();
    if (!want) { why = 'off'; if (bar) drop(); return; }
    if (bar || Date.now() - lastInput <= 400) show(); else why = 'input ' + (Date.now() - lastInput);
  }
  W.addEventListener('hashchange', () => setTimeout(sync, 0));
  App.getappBar = { sync, drop, eligible, hidden, kind, msgs, fontReady: () => fontReady(kind()), why: () => why };
})();
