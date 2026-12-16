/* 🎧 LKBg – trình phát nền dùng chung (Hội thoại · Truyện · Nghe): MỘT thẻ <audio> thật, hàng đợi URL, chuyển câu bằng sự kiện `ended`
 * (không setTimeout → không bị trình duyệt bóp khi tab ẩn/khóa màn hình), Media Session (khóa màn hình · tai nghe · Control Center),
 * hẹn giờ tắt 15/30/60 (so mốc thời gian ở sự kiện audio, không đặt đồng hồ), tốc độ 0.75–1.25, nhớ vị trí, nạp trước ≤1 tệp kế (1 phần tử dùng lại).
 * Không Wake Lock, không Web Audio, không polling. Ở nền: thêm lớp `lk-bg` lên <body> (CSS tạm dừng hoạt ảnh/canvas/lip-sync).
 * Cờ: bgaudio mặc định BẬT; tắt = lk.cfg {"bgaudio":0} → enabled() false, nơi gọi giữ hành vi cũ. Đặc tả: docs/specs/bg-audio.md.
 * API: LKBg.start({id,items:[{url,title,artist,art}],album,rate,from,onIndex,onEnd,onState}) · play/pause/toggle/next/prev/seek(s) · setRate · setSleep(min|0) · stop() · state() */
(function (g) {
  'use strict';
  const D = g.document, nav = g.navigator || {}, LSK = 'lk.bg:';
  const RATES = [0.75, 0.85, 1, 1.15, 1.25], SLEEP = [0, 15, 30, 60];
  const ls = (k, v) => { try { if (v === undefined) return g.localStorage.getItem(k); if (v === null) g.localStorage.removeItem(k); else g.localStorage.setItem(k, v); } catch (e) { return null; } };
  const enabled = () => !/"bgaudio":\s*"?0/.test(ls('lk.cfg') || '') && ls('lk.bgaudio') !== '0';
  const clampRate = r => Math.min(1.25, Math.max(0.75, +r || 1));

  let lastT = 0, a = null, pre = null, q = [], i = 0, id = '', opt = {}, playing = false, rate = 1, until = 0, seq = 0, bg = false, preUrl = '';
  const ART = [{ src: 'icons/icon-128.png', sizes: '128x128', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }];
  const cb = (n, ...x) => { try { opt[n] && opt[n](...x); } catch (e) { /* lỗi ở nơi gọi không được làm dừng trình phát */ } };
  const ms = () => ('mediaSession' in nav ? nav.mediaSession : null);

  function el() { // MỘT phần tử, tạo trong cú chạm đầu (iOS chỉ cho phát từ cử chỉ người dùng) và giữ nguyên mọi câu
    if (a) return a;
    a = new g.Audio(); a.preload = 'auto'; a.setAttribute && a.setAttribute('playsinline', '');
    a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true;
    a.addEventListener('ended', onEnded); a.addEventListener('error', onError); a.addEventListener('timeupdate', onTime);
    a.addEventListener('play', () => sync(true)); a.addEventListener('pause', () => { if (!a.ended) sync(false); });
    return a;
  }
  function sync(on) { if (playing === on) return; playing = on; const m = ms(); if (m) m.playbackState = on ? 'playing' : 'paused'; cb('onState', on); }
  const sleepDue = () => until && Date.now() >= until;
  function save() { if (id) ls(LSK + id, JSON.stringify({ i, t: a ? Math.floor(a.currentTime || 0) : 0 })); }
  function meta() {
    const it = q[i], m = ms(); if (!it || !m || !g.MediaMetadata) return;
    m.metadata = new g.MediaMetadata({ title: it.title || opt.album || 'Lexkite', artist: it.artist || '', album: opt.album || 'Lexkite', artwork: it.art ? [{ src: it.art }] : ART });
  }
  function posState() { const m = ms(); if (!m || !m.setPositionState || !a || !isFinite(a.duration) || !a.duration) return; try { m.setPositionState({ duration: a.duration, playbackRate: a.playbackRate || 1, position: Math.min(a.currentTime || 0, a.duration) }); } catch (e) { /* giá trị ngoài miền */ } }
  function warm() { // nạp trước ĐÚNG 1 tệp kế bằng một phần tử dùng lại (không new Audio mỗi câu)
    const n = q[i + 1]; if (!n || !n.url || n.url === preUrl) return;
    try { pre = pre || new g.Audio(); pre.preload = 'auto'; pre.src = preUrl = n.url; } catch (e) { /* bỏ qua */ }
  }
  function load(k, t) {
    i = k; const it = q[i], x = el(), my = ++seq; if (!it) return finish();
    x.src = it.url; x.playbackRate = rate; if (t > 0) { const go = () => { try { x.currentTime = t; } catch (e) { /* chưa tìm được */ } }; x.addEventListener('loadedmetadata', go, { once: true }); }
    meta(); cb('onIndex', i, it);
    const p = x.play(); if (p && p.catch) p.catch(e => { if (my === seq && !(e && e.name === 'AbortError')) { sync(false); cb('onBlocked', e); } });
    warm(); save();
  }
  function onEnded() {
    if (sleepDue()) return stop(true);
    if (i + 1 >= q.length) return finish();
    load(i + 1, 0);
  }
  function onError() { if (i + 1 >= q.length) return finish(); load(i + 1, 0); } // tệp hỏng → câu kế, không đứng im
  function onTime() { if (sleepDue()) { stop(true); return; } const n = Date.now(); if (n - lastT > 5000) { lastT = n; posState(); save(); } }
  function finish() { ls(LSK + id, null); sync(false); cb('onEnd'); teardown(); }
  function stop(keep) { if (a) { try { a.pause(); } catch (e) { /* bỏ qua */ } } if (keep) save(); sync(false); cb('onSleep'); }
  function teardown() { const m = ms(); if (m) { m.metadata = null; ['play', 'pause', 'nexttrack', 'previoustrack', 'seekto', 'seekbackward', 'seekforward', 'stop'].forEach(n => { try { m.setActionHandler(n, null); } catch (e) { /* bỏ qua */ } }); } }
  function handlers() {
    const m = ms(); if (!m) return; const set = (n, f) => { try { m.setActionHandler(n, f); } catch (e) { /* chưa hỗ trợ */ } };
    set('play', () => api.play()); set('pause', () => api.pause()); set('stop', () => api.stop());
    set('nexttrack', () => api.next()); set('previoustrack', () => api.prev());
    set('seekbackward', d => api.seek((a ? a.currentTime : 0) - ((d && d.seekOffset) || 10)));
    set('seekforward', d => api.seek((a ? a.currentTime : 0) + ((d && d.seekOffset) || 10)));
    set('seekto', d => d && d.seekTime != null && api.seek(d.seekTime));
  }
  function onVis() { // nền: tạm dừng hoạt ảnh (CSS .lk-bg) – không đụng âm thanh
    bg = D.visibilityState === 'hidden'; if (D.body) D.body.classList.toggle('lk-bg', bg && playing);
    try { g.dispatchEvent(new g.CustomEvent('lk-bg', { detail: { bg, playing } })); } catch (e) { /* bỏ qua */ }
  }
  if (D && D.addEventListener) {
    D.addEventListener('visibilitychange', onVis);
    if (D.head && D.createElement) { const st = D.createElement('style'); st.textContent = 'body.lk-bg *,body.lk-bg *::before,body.lk-bg *::after{animation-play-state:paused!important}'; D.head.appendChild(st); } // nền: tạm dừng hoạt ảnh cho nhẹ pin
  }

  const api = {
    RATES, SLEEP, enabled,
    start(o) {
      opt = o || {}; q = (opt.items || []).filter(x => x && x.url); id = opt.id || ''; rate = clampRate(opt.rate || ls('lk.bg.rate') || 1); until = 0;
      if (!q.length) return false;
      let from = opt.from, t = 0;
      if (from == null && id) { try { const s = JSON.parse(ls(LSK + id) || 'null'); if (s && s.i < q.length) { from = s.i; t = s.t || 0; } } catch (e) { /* hỏng → từ đầu */ } }
      handlers(); load(Math.max(0, Math.min(q.length - 1, from | 0)), t); return true;
    },
    play() { if (!a || !q.length) return; if (a.ended || !a.src) return load(i, 0); const p = a.play(); if (p && p.catch) p.catch(() => sync(false)); },
    pause() { if (a) { a.pause(); save(); } },
    toggle() { playing ? api.pause() : api.play(); },
    next() { if (i + 1 < q.length) load(i + 1, 0); else finish(); },
    prev() { if (a && a.currentTime > 3) { a.currentTime = 0; return; } if (i > 0) load(i - 1, 0); },
    seek(s) { if (a && isFinite(s)) { a.currentTime = Math.max(0, Math.min(a.duration || s, s)); posState(); } },
    setRate(r) { rate = clampRate(r); ls('lk.bg.rate', String(rate)); if (a) a.playbackRate = rate; },
    setSleep(min) { until = SLEEP.includes(min) && min ? Date.now() + min * 60000 : 0; return until; },
    stop() { if (a) { try { a.pause(); a.removeAttribute('src'); a.load && a.load(); } catch (e) { /* bỏ qua */ } } seq++; q = []; sync(false); teardown(); if (D && D.body) D.body.classList.remove('lk-bg'); },
    state() { return { playing, i, n: q.length, rate, until, id, bg }; },
    _reset() { a = pre = null; q = []; i = 0; id = ''; opt = {}; playing = false; rate = 1; until = 0; seq++; preUrl = ''; }
  };
  // Nút "Nghe liên tục" + hẹn giờ cho trang Nghe (listening.js gọi sau khi nạp gói lười 'bgaudio'): chỉ các câu đã có tệp giọng tự nhiên
  api.mountListen = function (c) {
    const { p, player, aUrl, t, $ } = c, kv = g.KVoice && g.KVoice.voices ? g.KVoice.voices(p) : null, host = $('#lPlayer');
    if (!api.enabled() || !host || !kv || !g.LISTEN_AUDIO) return;
    const items = p.script.map(l => {
      if (l.pause != null || !(l.t || l.say)) return null;
      const k = g.KVoice.lineKey(l.say ? kv._narrator : (kv[l.s] || kv._narrator), l.say || l.t);
      return g.LISTEN_AUDIO.has(k) ? { url: aUrl(k), title: l.say ? t('Lời dẫn') : ((p.speakers[l.s] || {}).name || l.s), artist: p.title } : null;
    }).filter(Boolean);
    if (!items.length || $('#lBg')) return;
    const b = D.createElement('button'), sl = D.createElement('select'), lab = '🎧 ' + t('Nghe liên tục');
    b.className = 'btn ghost'; b.id = 'lBg'; b.textContent = lab; sl.id = 'lSleep'; sl.hidden = true; sl.setAttribute('aria-label', t('Hẹn giờ tắt'));
    sl.innerHTML = '<option value="0">' + t('Hẹn giờ tắt') + '</option>' + SLEEP.slice(1).map(m => '<option value="' + m + '">' + t('{n} phút', { n: m }) + '</option>').join('');
    host.appendChild(b); host.appendChild(sl);
    b.onclick = () => {
      if (api.state().n && api.state().playing) { api.pause(); b.textContent = lab; return; }
      player.stop(); api.start({ id: 'listen:' + p.id, items, album: p.title, onEnd: () => { b.textContent = lab; } }); b.textContent = '⏸ ' + t('Tạm dừng'); sl.hidden = false;
    };
    sl.onchange = () => api.setSleep(+sl.value);
  };
  g.LKBg = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
