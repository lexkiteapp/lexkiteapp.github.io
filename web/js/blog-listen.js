/* 🎧 Nghe bài viết (blog) – trình phát, chỉ nạp khi bấm nút (loader trong scripts/build-blog.mjs). Đặc tả: docs/specs/blog-listen.md.
 * Tệp .m4a liền mạch (Kokoro, một giọng) từ GitHub Release; mốc câu listen.json (cùng gốc) tải song song – chưa có mốc vẫn phát.
 * Tô sáng câu (CSS Custom Highlight, không sửa DOM; trình duyệt cũ → tô cả khối), nhớ vị trí (localStorage), tốc độ giữ cao độ.
 * Tệp lỗi → CHỈ giọng tự nhiên của máy (Natural/Neural/Premium/Enhanced); không có → "Sắp có bản nghe". Không bao giờ giọng máy mặc định. */
(function () {
  'use strict';
  var NAT = /natural|neural|premium|enhanced/i, STORE = 'lk.listen:' + location.pathname;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  var norm = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var key = function (s) { return norm(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24); };
  var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };

  // vị trí ký tự trong norm(textContent) → Range trên các nút chữ thật
  function rangeOf(el, a, b) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, i = 0, sp = true, st = null, r = document.createRange();
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      for (var j = 0; j < t.length; j++) {
        var ws = /\s/.test(t[j]);
        if (ws) { if (sp) continue; sp = true; } else sp = false;
        if (i === a && !st) { r.setStart(n, j); st = 1; }
        i++;
        if (i === b && st) { r.setEnd(n, j + 1); return r; }
      }
    }
    return st ? (r.setEnd(el, el.childNodes.length), r) : null;
  }

  window.LKListen = function (btn) {
    if (btn._lk) return btn._lk.toggle();
    var L = JSON.parse(btn.getAttribute('data-l') || '{}'), lang = btn.getAttribute('data-lang') || 'en';
    var nodes = [].slice.call(document.querySelectorAll(btn.getAttribute('data-sel'))).filter(function (n) { return norm(n.textContent); });
    var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var ICON = { restart: 'M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z', play: 'M8 5v14l11-7z', pause: 'M6 5h4v14H6zm8 0h4v14h-4z', prev: 'M6 6h2v12H6zm3.5 6 8.5 6V6z', next: 'M6 18l8.5-6L6 6zM16 6h2v12h-2z', close: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z' };
    var ctl = function (cls, name, text) { return '<button type="button" class="' + cls + '" aria-label="' + text + '" title="' + text + '">' + svg(ICON[name]) + '</button>'; };
    var voice = btn.getAttribute('data-voice');
    var bar = document.createElement('div'); bar.className = 'lk-listen-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', L.listen);
    bar.innerHTML = '<input type="range" min="0" max="1000" value="0" aria-label="' + L.listen + '">' +
      '<div class="lk-info"><span class="lk-voice">' + (voice ? L.voice.replace('{n}', voice) : '') + '</span><span class="lk-lt"></span></div>' +
      '<div class="lk-ctl">' + '<select aria-label="' + L.speed + '">' + [0.8, 1, 1.15, 1.3, 1.5].map(function (v) { return '<option value="' + v + '"' + (v === 1 ? ' selected' : '') + '>' + v + '×</option>'; }).join('') + '</select>' +
      ctl('lk-restart', 'restart', L.restart) + ctl('lk-prev', 'prev', L.prev) + ctl('lk-pp', 'play', L.play) + ctl('lk-next', 'next', L.next) + ctl('lk-x', 'close', L.close) + '</div>';
    var seek = bar.querySelector('input'), tl = bar.querySelector('.lk-lt'), sel = bar.querySelector('select'), pp = bar.querySelector('.lk-pp'), pad = '';
    // thanh cố định dưới màn hình; chừa chỗ cuối trang để không che chữ
    function show() { if (bar.isConnected) return; pad = document.body.style.paddingBottom; document.body.appendChild(bar); document.body.style.paddingBottom = bar.offsetHeight + 'px'; }
    function hide() { if (!bar.isConnected) return; bar.remove(); document.body.style.paddingBottom = pad; }
    show();
    // phần tử do loader tạo + play() NGAY trong cú chạm (iOS chỉ cho phát trong cử chỉ người dùng; script này nạp sau đó)
    var a = btn._a || new Audio(); a.preload = 'auto'; a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true;
    var sents = [], hl = window.CSS && CSS.highlights && window.Highlight ? new Highlight() : null, curS = -1, curEl = null, failed = false;
    if (hl) CSS.highlights.set('lk-listen', hl);
    var label = function (on) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); var t = on ? L.pause : L.play; pp.innerHTML = svg(ICON[on ? 'pause' : 'play']); pp.setAttribute('aria-label', t); pp.title = t; };
    var api = window.__lkListen = { audio: a, get firstPlayMs() { return btn._first == null ? null : btn._first; }, toggle: function () { if (failed) return; show(); if (a.ended) a.currentTime = 0; if (a.paused) a.play().catch(fail); else a.pause(); } };
    btn._lk = api;

    fetch(btn.getAttribute('data-json')).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.b || j.b.length !== nodes.length) return; // bài đã sửa mà tiếng chưa dựng lại → phát, không tô (CI băm sẽ dựng lại)
      j.b.forEach(function (b, i) { if (b[0] !== key(nodes[i].textContent)) return; b[1].forEach(function (s) { sents.push({ el: nodes[i], a: s[0], b: s[1], t0: s[2] / 100, t1: s[3] / 100 }); }); });
    }).catch(function () { /* không mốc: vẫn phát */ });

    function mark() {
      var t = a.currentTime, lo = 0, hi = sents.length - 1, k = -1;
      while (lo <= hi) { var m = (lo + hi) >> 1; if (sents[m].t0 <= t) { k = m; lo = m + 1; } else hi = m - 1; }
      if (k === curS) return; curS = k; var s = sents[k];
      if (curEl) curEl.classList.remove('lk-reading');
      if (!s) { if (hl) hl.clear(); curEl = null; return; }
      if (hl) { var r = rangeOf(s.el, s.a, s.b); hl.clear(); if (r) hl.add(r); } else { curEl = s.el; curEl.classList.add('lk-reading'); }
      var rc = s.el.getBoundingClientRect(); if (rc.top < 60 || rc.bottom > innerHeight - (bar.offsetHeight + 12)) s.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    var saveT = 0;
    a.addEventListener('playing', function () { label(true); });
    a.addEventListener('pause', function () { label(false); ls(STORE, a.currentTime.toFixed(1)); });
    a.addEventListener('ended', function () { label(false); ls(STORE, null); if (hl) hl.clear(); if (curEl) curEl.classList.remove('lk-reading'); curS = -1; });
    a.addEventListener('timeupdate', function () {
      if (a.duration) { seek.value = Math.round(a.currentTime / a.duration * 1000); tl.textContent = L.left.replace('{t}', fmt(a.duration - a.currentTime)); }
      if (sents.length) mark();
      if (Date.now() - saveT > 5000) { saveT = Date.now(); ls(STORE, a.currentTime.toFixed(1)); }
    });
    a.addEventListener('loadedmetadata', function () { var p = +ls(STORE); if (p > 5 && p < a.duration - 10) a.currentTime = p; });
    a.addEventListener('error', fail);
    seek.addEventListener('input', function () { if (a.duration) a.currentTime = seek.value / 1000 * a.duration; });
    sel.addEventListener('change', function () { a.playbackRate = +sel.value; });
    // lùi/tới theo câu (lùi khi đã qua >2 s đầu câu → về đầu câu); chưa có mốc → ±10 s
    function step(d) {
      var t = a.currentTime, to = t + d * 10, s = sents[curS];
      if (s) { var i = d < 0 && t - s.t0 > 2 ? curS : curS + d; to = sents[Math.max(0, Math.min(sents.length - 1, i))].t0; }
      a.currentTime = Math.max(0, Math.min(a.duration || to, to));
    }
    bar.querySelector('.lk-restart').addEventListener('click', function () { ls(STORE, null); a.currentTime = 0; a.play().catch(fail); });
    pp.addEventListener('click', function () { api.toggle(); });
    bar.querySelector('.lk-prev').addEventListener('click', function () { step(-1); });
    bar.querySelector('.lk-next').addEventListener('click', function () { step(1); });
    bar.querySelector('.lk-x').addEventListener('click', function () { a.pause(); if (hl) hl.clear(); if (curEl) curEl.classList.remove('lk-reading'); curS = -1; hide(); btn.focus({ preventScroll: true }); });

    function fail() { // tệp không tải được → giọng tự nhiên của máy, hoặc báo sắp có
      if (failed || api.firstPlayMs != null) return; failed = true; hide();
      var S = window.speechSynthesis, vs = S ? S.getVoices().filter(function (v) { return v.lang && v.lang.slice(0, 2) === lang && NAT.test(v.name); }) : [];
      if (!vs.length) { btn.disabled = true; btn.querySelector('.lk-lbl').textContent = L.soon; return; }
      var q = []; nodes.forEach(function (n) { (norm(n.textContent).match(/[^.!?…]+[.!?…]*/g) || []).forEach(function (s) { if (s.trim()) q.push(s.trim()); }); });
      var i = 0, on = false, utt = null; // giữ tham chiếu utterance (Chrome thu gom → mất onend)
      var spoken = function (v) { btn.setAttribute('aria-pressed', v ? 'true' : 'false'); btn.querySelector('.lk-lbl').textContent = v ? L.pause : L.listen; };
      var next = function () { if (!on || i >= q.length) { on = false; spoken(false); return; } utt = new SpeechSynthesisUtterance(q[i++]); utt.voice = vs[0]; utt.lang = vs[0].lang; utt.onend = next; utt.onerror = function () { on = false; spoken(false); }; S.speak(utt); };
      api.toggle = function () { if (on) { on = false; S.cancel(); spoken(false); } else { on = true; spoken(true); next(); } };
      api.toggle();
    }
    if (!btn._a) { a.src = btn.getAttribute('data-src'); a.play().catch(function (e) { if (e && e.name === 'NotAllowedError') label(false); }); }
    if (a.error) fail(); else label(!a.paused || !btn._a);
    if (a.readyState >= 1) { var p0 = +ls(STORE); if (p0 > 5 && p0 < a.duration - 10) a.currentTime = p0; }
    return api;
  };
})();
