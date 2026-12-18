/* ⚑ Báo lỗi – phần LƯỜI của nút (js/report-pill.js nạp sau DOMContentLoaded): ẩn khi cuộn xuống/gõ phím, chân thanh bên gọn "⋯ Xem thêm",
 * hỏi trạng thái phiếu đã gửi (còn phiếu mở ≤ 1 lần/4 giờ, đã đóng hết ≤ 1 lần/ngày, hoặc ngay sau báo đẩy "đã sửa"). Kiểu: css/style.css § report-pill. docs/REPORTS.md */
(function (w, d) {
  var p = w.LexPill; if (!p || p.ui) return; p.ui = 1;
  var b = p.b, load = w.LexReportLoad;
  // Chân thanh bên GỌN (05/11, chủ: như Linear/Notion): 1 hàng hồ sơ (#sideLevel: avatar + tên + chip cấp, vạch XP mảnh) + nút "⋯" ở cuối hàng
  // mở menu: Tôi · Cài đặt | Blog · Giới thiệu · Từ vựng · Bài mẫu · Liên hệ · pháp lý | Báo lỗi. Không bỏ link nào (no-cuts).
  // A11y: <details>/<summary> (Enter/Space, aria-expanded gốc), mũi tên ↑↓/Home/End giữa mục, Esc đóng + trả focus về ⋯, Tab ra ngoài → đóng.
  // style.css (§ side-menu) giữ sẵn ô ⋯ trong hàng hồ sơ → không xô bố cục (CLS 0). Lỗi tải file này → report-pill.js thêm .sf-ok → hiện lại chân cũ.
  var f = d.querySelector('.side-foot');
  if (f && !f.querySelector('.sf-more')) {
    var dt = d.createElement('details'), T = function (k, en) { return w.t ? t(k) : en; }, L = T('Xem thêm', 'More'); dt.className = 'sf-more';
    dt.innerHTML = '<summary aria-haspopup="true" aria-label="' + L + '" title="' + L + '" data-i18n-title="Xem thêm"><span class="ic"><svg class="i" aria-hidden="true"><use href="#i-ellipsis"/></svg></span><span class="sf-l" data-i18n="Xem thêm">' + L + '</span></summary><div class="sf-m"></div>';
    var m = dt.lastChild, ic = function (i) { return '<span class="ic"><svg class="i" aria-hidden="true"><use href="#i-' + i + '"/></svg></span>'; };
    m.innerHTML = '<a href="#/me">' + ic('user') + '<bdi data-i18n="Tôi">' + T('Tôi', 'Me') + '</bdi></a><a href="#/settings">' + ic('settings') + '<bdi data-i18n="Cài đặt">' + T('Cài đặt', 'Settings') + '</bdi></a><hr>';
    [].slice.call(f.querySelectorAll(':scope>a')).forEach(function (a) { m.appendChild(a); }); // Blog, Từ vựng, Bài mẫu, Liên hệ, pháp lý, Giới thiệu (hubs.js vẫn bắt click .side-foot a[data-l])
    var ab = m.querySelector('a[data-l=about]'), bl = m.querySelector('a[data-blog]'); if (ab && bl) m.insertBefore(ab, bl.nextSibling); // Blog · Giới thiệu đứng đầu nhóm
    m.appendChild(d.createElement('hr'));
    f.insertBefore(dt, f.firstChild); f.classList.add('sf-ok', 'sp-on');
    var sl = d.getElementById('sideLevel'); if (sl && sl.parentNode === f.parentNode) { var row = d.createElement('div'); row.className = 'sp-row'; sl.parentNode.insertBefore(row, sl); row.appendChild(sl); row.appendChild(f); } // hàng hồ sơ = #sideLevel + ⋯ (ô ⋯ đã chừa sẵn bằng padding)
    var rep = function () { if (b.parentNode === f) m.appendChild(b); }; rep(); p.inMenu = m; // nút Báo lỗi vào cuối menu (report-pill.js place() giữ nguyên chỗ nếu đã ở trong f)
    var items = function () { return [].slice.call(m.querySelectorAll('a,button')).filter(function (x) { return !x.hidden && !x.disabled; }); };
    var close = function (fx) { if (!dt.open) return; dt.open = false; if (fx) dt.firstChild.focus(); };
    dt.addEventListener('toggle', function () { if (dt.open) { var it = items()[0]; if (it && d.activeElement === dt.firstChild && dt._kb) it.focus(); } dt._kb = 0; });
    dt.firstChild.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') dt._kb = 1; if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); dt._kb = 1; if (!dt.open) dt.open = true; else { var it = items(); (e.key === 'ArrowUp' ? it[it.length - 1] : it[0]).focus(); } } });
    m.addEventListener('keydown', function (e) { var it = items(), i = it.indexOf(d.activeElement), n = it.length; if (!n) return;
      var j = e.key === 'ArrowDown' ? (i + 1) % n : e.key === 'ArrowUp' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1; if (j >= 0) { e.preventDefault(); it[j].focus(); } });
    m.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a,button')) setTimeout(function () { close(); }, 0); }); // chọn mục → đóng
    dt.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(true); } });
    d.addEventListener('click', function (e) { if (!dt.contains(e.target)) close(); });
    dt.addEventListener('focusout', function (e) { if (e.relatedTarget && !dt.contains(e.relatedTarget)) close(); });
    // Hộp thoại (hỏi nhắc học, xác nhận…) mở → đóng popover, không để 2 lớp nổi chồng nhau (journey-e2e)
    var mo = d.getElementById('modal'); if (mo && w.MutationObserver) new MutationObserver(function () { if (!mo.hidden) close(); }).observe(mo, { attributes: true, attributeFilter: ['hidden'] });
  } else if (f) f.classList.add('sf-ok');
  // Cuộn xuống → ẩn (nhường chỗ đọc), cuộn lên/về đầu trang → hiện lại; đổi trang → mốc cuộn mới
  var off = false, cov = false, lastY = w.scrollY || 0;
  var paint = function () { b.classList.toggle('off', off || cov); };
  var setOff = function (v) { if (v !== off) { off = v; paint(); } };
  // Né nút của trang (05/12, journey-matrix #3050: ⚑ đè "Học tiếp →"): nút nổi không bao giờ che nút bấm – có nút dưới chỗ ⚑ thì ẩn, chỗ trống lại thì hiện.
  // Đo bằng elementsFromPoint 9 điểm trên hộp gốc (offset*, bỏ qua transform .off) – chỉ lúc vẽ xong / dừng cuộn / đổi cỡ, không đo trong lúc cuộn.
  var CT = 'button,a.btn,a.chip,[role=button],.option,input[type=submit]', F = [0.04, 0.5, 0.96];
  var covers = function () {
    if (b.hidden || b.classList.contains('in-side') || !b.offsetWidth || !d.elementsFromPoint) return false;
    var x = b.offsetLeft, y = b.offsetTop, W = b.offsetWidth, H = b.offsetHeight;
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (d.elementsFromPoint(x + W * F[i], y + H * F[j]).some(function (e) { return e !== b && !b.contains(e) && e.closest && e.closest('#view') && e.closest(CT); })) return true;
    return false;
  };
  var check = function () { var c = covers(); if (c !== cov) { cov = c; paint(); } }, st = 0, soon = function () { clearTimeout(st); st = setTimeout(check, 150); };
  var later = function () { cov = false; [80, 700, 2000].forEach(function (ms) { setTimeout(check, ms); }); };
  w.addEventListener('lk:drawn', later); w.addEventListener('hashchange', later); w.addEventListener('resize', soon); w.addEventListener('scroll', soon, { passive: true }); later();
  // Đổi trang: mốc cuộn về 0 ngay (route() cuộn lên đầu); không đọc scrollY trong rAF (buộc bố cục 51 ms, hồ sơ CPU quality-sweep #53)
  w.addEventListener('hashchange', function () { off = false; lastY = 0; });
  // Đọc scrollY SAU khung (rAF → setTimeout 0): style đã sạch nên không ép tính lại style toàn trang trong sự kiện cuộn (scroll-perf reading: 50–90 ms/lần); ≤ 1 lần đọc/khung
  var rd = 0, dir = function () { rd = 0; var y = w.scrollY || 0, dy = y - lastY; if (Math.abs(dy) < 8) return; setOff(dy > 0 && y > 80); lastY = y; };
  w.addEventListener('scroll', function () { if (!rd) { rd = 1; requestAnimationFrame(function () { setTimeout(dir, 0); }); } }, { passive: true });
  b.addEventListener('focus', function () { cov = false; setOff(false); paint(); }); // phím Tab tới nút → luôn hiện
  // Đang gõ (bàn phím ảo che nửa màn hình) → ẩn, không đè ô nhập
  var typing = function (el) { return !!(el && el !== b && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,select,[contenteditable=""],[contenteditable=true]')); };
  d.addEventListener('focusin', function (e) { b.classList.toggle('kb', typing(e.target)); });
  d.addEventListener('focusout', function () { setTimeout(function () { b.classList.toggle('kb', typing(d.activeElement)); }, 0); });
  b.classList.toggle('kb', typing(d.activeElement));
  // Đã từng gửi báo lỗi → lúc rảnh hỏi trạng thái mới để báo trong app (giãn theo số phiếu còn mở, tiết kiệm D1); vừa có báo đẩy "đã sửa" (sw.js đặt chk) → hỏi ngay
  var poll = function (ms) { setTimeout(function () { load().then(function (R) { R.poll(); }, function () {}); }, ms); };
  try {
    var rp = JSON.parse(localStorage.getItem('lk.rp') || '[]'), gap = Array.isArray(rp) && rp.some(function (x) { return !/^(fixed|wontfix|dup)$/.test(x && x.st); }) ? 144e5 : 864e5;
    if (localStorage.getItem('lk.rp') && Date.now() - (+localStorage.getItem('lk.rpc') || 0) > gap) poll(9000);
    else if (localStorage.getItem('lk.rp') && w.caches) caches.open('lk-meta').then(function (c) { return c.match('/__rep'); }).then(function (r) { return r && r.json(); }).then(function (x) { if (x && x.chk) poll(1500); }, function () {});
  } catch (x) { /* bỏ qua */ }
})(window, document);
