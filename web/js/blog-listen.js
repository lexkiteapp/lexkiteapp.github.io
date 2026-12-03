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
    var bar = document.createElement('div'); bar.className = 'lk-listen-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', L.listen);
    bar.innerHTML = '<input type="range" min="0" max="1000" value="0" aria-label="' + L.listen + '"><span class="lk-lt">0:00</span>' +
      '<label><span class="sr">' + L.speed + '</span><select aria-label="' + L.speed + '">' + [0.8, 1, 1.15, 1.3, 1.5].map(function (v) { return '<option value="' + v + '"' + (v === 1 ? ' selected' : '') + '>' + v + '×</option>'; }).join('') + '</select></label>';
    btn.insertAdjacentElement('afterend', bar);
    var seek = bar.querySelector('input'), tl = bar.querySelector('.lk-lt'), sel = bar.querySelector('select');
    // phần tử do loader tạo + play() NGAY trong cú chạm (iOS chỉ cho phát trong cử chỉ người dùng; script này nạp sau đó)
    var a = btn._a || new Audio(); a.preload = 'auto'; a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true;
    var sents = [], hl = window.CSS && CSS.highlights && window.Highlight ? new Highlight() : null, curS = -1, curEl = null, failed = false;
    if (hl) CSS.highlights.set('lk-listen', hl);
    var label = function (on) { btn.classList.toggle('on', on); btn.querySelector('.lk-lbl').textContent = on ? L.pause : L.listen; btn.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    var api = window.__lkListen = { audio: a, get firstPlayMs() { return btn._first == null ? null : btn._first; }, toggle: function () { if (failed) return; if (a.paused) a.play().catch(fail); else a.pause(); } };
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
      var rc = s.el.getBoundingClientRect(); if (rc.top < 60 || rc.bottom > innerHeight - 40) s.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    var saveT = 0;
    a.addEventListener('playing', function () { label(true); });
    a.addEventListener('pause', function () { label(false); ls(STORE, a.currentTime.toFixed(1)); });
    a.addEventListener('ended', function () { label(false); ls(STORE, null); if (hl) hl.clear(); if (curEl) curEl.classList.remove('lk-reading'); curS = -1; });
    a.addEventListener('timeupdate', function () {
      if (a.duration) { seek.value = Math.round(a.currentTime / a.duration * 1000); tl.textContent = fmt(a.currentTime) + ' / ' + fmt(a.duration); }
      if (sents.length) mark();
      if (Date.now() - saveT > 5000) { saveT = Date.now(); ls(STORE, a.currentTime.toFixed(1)); }
    });
    a.addEventListener('loadedmetadata', function () { var p = +ls(STORE); if (p > 5 && p < a.duration - 10) a.currentTime = p; });
    a.addEventListener('error', fail);
    seek.addEventListener('input', function () { if (a.duration) a.currentTime = seek.value / 1000 * a.duration; });
    sel.addEventListener('change', function () { a.playbackRate = +sel.value; });

    function fail() { // tệp không tải được → giọng tự nhiên của máy, hoặc báo sắp có
      if (failed || api.firstPlayMs != null) return; failed = true; bar.remove();
      var S = window.speechSynthesis, vs = S ? S.getVoices().filter(function (v) { return v.lang && v.lang.slice(0, 2) === lang && NAT.test(v.name); }) : [];
      if (!vs.length) { btn.disabled = true; btn.querySelector('.lk-lbl').textContent = L.soon; return; }
      var q = []; nodes.forEach(function (n) { (norm(n.textContent).match(/[^.!?…]+[.!?…]*/g) || []).forEach(function (s) { if (s.trim()) q.push(s.trim()); }); });
      var i = 0, on = false, utt = null; // giữ tham chiếu utterance (Chrome thu gom → mất onend)
      var next = function () { if (!on || i >= q.length) { on = false; label(false); return; } utt = new SpeechSynthesisUtterance(q[i++]); utt.voice = vs[0]; utt.lang = vs[0].lang; utt.onend = next; utt.onerror = function () { on = false; label(false); }; S.speak(utt); };
      api.toggle = function () { if (on) { on = false; S.cancel(); label(false); } else { on = true; label(true); next(); } };
      api.toggle();
    }
    if (!btn._a) { a.src = btn.getAttribute('data-src'); a.play().catch(function (e) { if (e && e.name === 'NotAllowedError') label(false); }); }
    if (a.error) fail(); else label(!a.paused || !btn._a);
    if (a.readyState >= 1) { var p0 = +ls(STORE); if (p0 > 5 && p0 < a.duration - 10) a.currentTime = p0; }
    return api;
  };
})();
