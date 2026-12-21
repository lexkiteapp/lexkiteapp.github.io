/* 🔊 LKAudio – một kênh giọng đọc, mở khóa iOS, play(urls) qua từng gốc CDN, đếm nguồn giọng – docs/specs/kokoro-on-device.md §Chuỗi phát.
 * Test: scripts/test/audio-voice.mjs · audio-play.mjs · voice-source.mjs */
(function (g) {
  'use strict';
  const FEM = /\b(Female|Samantha|Ava|Allison|Susan|Zoe|Serena|Kate|Martha|Libby|Sonia|Jenny|Aria|Ana|Karen|Moira|Tessa|Fiona|Victoria|Joanna|Salli|Kimberly|Ivy|Kendra|Emma|Amy|Hazel|Zira|Catherine|Nicky|Stephanie|Michelle|Emily|Olivia|Sara|Nancy|Heather|Jane|Ashley|Cora|Elizabeth|Maisie|Bella|Abbi|Hollie|Shelley|Sandy|Flo|Grandma|Kathy|Vicki)\b/i;
  const MALE = /\b(Male|Daniel|Oliver|Arthur|Tom|Evan|Alex|Fred|Ryan|Guy|Davis|Christopher|Eric|Brian|Matthew|Joey|Justin|George|David|Mark|James|Aaron|Rishi|Reed|Rocko|Eddy|Gordon|Lee|Nathan|Thomas|Andrew|Roger|Steffan|Tony|Jason|Ralph|Albert|Junior|Grandpa|Alfie|Elliot|Noah|Ethan|William|Jacob|Bruce)\b/i;
  /** 'f' | 'm' | '' theo tên giọng hệ điều hành/trình duyệt */
  const genderOf = name => { const n = String(name || ''); const f = FEM.test(n), m = MALE.test(n); return f && !m ? 'f' : m && !f ? 'm' : /Female/i.test(n) ? 'f' : /Male/i.test(n) ? 'm' : ''; };
  /** Mã giọng Kokoro (af_heart, am_michael, bf_emma, bm_george) → { accent, gender } */
  const kokoro = id => { const m = /^([ab])([fm])_/.exec(String(id || '')); return m ? { accent: m[1] === 'a' ? 'en-US' : 'en-GB', gender: m[2] } : null; };
  /** Người nói (ama/carlos, mã Kokoro hoặc 'f'/'m') → giới tính mong muốn */
  const genderFor = who => { if (who === 'f' || who === 'm') return who; const k = kokoro(who); if (k) return k.gender; const v = g.Chars && g.Chars.voice && /^(ama|carlos)$/.test(who) ? kokoro(g.Chars.voice(who)) : null; return v ? v.gender : who === 'carlos' ? 'm' : who === 'ama' ? 'f' : ''; };
  // Xếp hạng: đúng accent trước, giọng neural/tự nhiên, giọng chất lượng cao; có yêu cầu giới tính → đúng giới tính được cộng lớn (nhân vật giữ đúng người)
  function voiceScore(v, accent, gender) {
    let s = 0;
    const n = v.name || '', lang = String(v.lang || '').replace('_', '-');
    const fb = g.Target && g.Target.speechLangs ? g.Target.speechLangs(g.Target.tlOfAccent(accent)) : [], fi = fb.indexOf(lang); // dự phòng của bảng (es-419 → es-MX → es-US); tiếng Anh = [] như cũ
    if (lang === accent) s += 100; else if (fi > 0) s += 60 - 10 * fi; else if (lang.startsWith(g.Target ? g.Target.prefixFor(accent) : 'en')) s += 10; else return -1; // tiền tố theo ngôn ngữ đích (web/js/target.js); accent tiếng Anh → 'en' như cũ
    if (/Natural|Neural|Online/i.test(n)) s += 60;                       // Edge: Microsoft Sonia/Ryan/Libby Online (Natural)
    if (/^Google (UK|US) English/i.test(n)) s += 50;                       // Chrome
    if (/Premium|Enhanced|Siri/i.test(n)) s += 45;                         // macOS/iOS giọng tải thêm
    if (/Daniel|Serena|Kate|Oliver|Arthur|Martha|Samantha|Ava|Evan|Zoe|Allison|Tom|Susan/i.test(n)) s += 20;
    if (/Fred|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Zarvox|Trinoids|Whisper|Junior|Ralph|Kathy|Jester|Organ|Superstar|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley/i.test(n)) s -= 200; // giọng hiệu ứng
    if (v.localService === false) s += 5;
    if (gender) { const gv = genderOf(n); if (gv === gender) s += 150; else if (gv) s -= 150; } // Carlos không bao giờ đọc bằng giọng nữ khi máy có giọng nam (và ngược lại)
    return s;
  }
  const rank = (voices, accent, gender) => (voices || []).map(v => ({ v, s: voiceScore(v, accent, gender) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.v);
  /** Chọn giọng: giọng người dùng chọn (Cài đặt) nếu đúng giới tính yêu cầu, không thì giọng điểm cao nhất */
  function pickVoice(voices, accent, gender, want) {
    const list = rank(voices, accent, gender), mine = want && list.find(v => v.name === want);
    return (mine && (!gender || !genderOf(mine.name) || genderOf(mine.name) === gender) ? mine : list[0]) || null;
  }

  // Nhật ký dự phòng: console + đếm theo ngày trong localStorage
  const stats = { cdn: 0, tts: 0, timeout: 0, last: '' };
  function note(kind, info) {
    stats[kind] = (stats[kind] || 0) + 1; stats.last = kind + ':' + (info || '');
    try { console.info('[audio] dự phòng', kind, info || ''); } catch (e) { /* bỏ qua */ }
    try { const d = new Date().toISOString().slice(0, 10), o = JSON.parse(localStorage.getItem('lk.audio.fb') || '{}'); const x = o.d === d ? o : { d }; x[kind] = (x[kind] || 0) + 1; localStorage.setItem('lk.audio.fb', JSON.stringify(x)); } catch (e) { /* bỏ qua */ }
  }

  // Nguồn giọng thực phát f/k/s + lý do (docs/specs/kokoro-on-device.md §Số đo)
  const VO_SUB = ['user', 'probe', 'ios', 'mem', 'cores', 'remote', 'state'], VO_WHY = ['off', 'wait', 'load', 'fail', 'lang', 'pref', 'part', ...VO_SUB.map(x => 'off_' + x)], vo = {}, inc = k => { vo[k] = (vo[k] || 0) + 1; };
  // w = lý do; sub = nhãn con của 'off' (máy/cờ nào); part = true khi một PHẦN câu đã có file Kokoro nhưng cả đoạn vẫn rơi về giọng máy
  // 'p' = một lượt đo thử Kokoro trên máy, w = nhóm RTF (klocal.js P.rtfBucket) – chỉ đếm phân bố, không vào f/k/s
  // 'm' = một lượt bấm micro nhận dạng: kết quả/lỗi THẬT (ok, nospeech, silent, srfail, notallowed, audiocapture, svcblocked, network, other) – P0 23/11
  const MKM = { 'not-allowed': 'notallowed', 'audio-capture': 'audiocapture', 'service-not-allowed': 'svcblocked', 'sr-fail': 'srfail', 'no-speech': 'nospeech' }, MK = ['ok', 'nospeech', 'silent', 'srfail', 'notallowed', 'audiocapture', 'svcblocked', 'network', 'other'];
  const KP = ['r06', 'r10', 'r15', 'r25', 'rhi', 'to', 'g06', 'g10', 'gto']; // g* = lần đo WebGPU fp16 (klocal.js P.gpuBucket)
  const src = (k, w, sub, part) => { if (k === 'm') { w = MKM[w] || w; inc('mic_' + (MK.includes(w) ? w : 'other')); return; } if (k === 'p') { if (KP.includes(w)) inc('kp_' + w); return; } if (!/^[fks]$/.test(k)) return; inc(k); stats['src_' + k] = vo[k]; if (k !== 's') return; if (VO_WHY.includes(w)) inc('s_' + w); if (w === 'off' && VO_SUB.includes(sub)) inc('s_off_' + sub); if (part) inc('s_part'); };
  // Câu rơi về giọng máy: chỉ KHÓA băm KVoice.lineKey (giọng|câu → FNV 32-bit base36, không văn bản) + trang (#/route) → CI ghép khóa với
  // nội dung tĩnh trong repo và dựng sẵn file Kokoro cho câu hay rơi nhất (scripts/sentence-audio/misses.mjs). Trần 300 khóa/phiên.
  const vm = {}, vr = {}, KEY_RE = /^[0-9a-z]{1,8}$/, RT_RE = /^[a-z][a-z0-9-]{0,23}$/;
  const miss = (key, route) => { if (!KEY_RE.test(key || '')) return; if (vm[key] || Object.keys(vm).length < 300) vm[key] = (vm[key] || 0) + 1; const r = RT_RE.test(route || '') ? route : 'other'; vr[r] = (vr[r] || 0) + 1; };
  const top = (o, n) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n));
  const sysRate = c => (c.s || 0) / Math.max(1, (c.f || 0) + (c.k || 0) + (c.s || 0));
  const fnv36 = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }; // = khóa audio/w (ui.js, sw.js)
  const api = { fnv36, genderOf, kokoro, genderFor, voiceScore, rank, pickVoice, stats, note, src, vo, vm, vr, miss, top, sysRate, VO_WHY, KP, MK };
  if (typeof module !== 'undefined' && module.exports && !g.document) { module.exports = api; return; }

  // Mở khóa (iOS Safari/WebKit): AudioContext + WAV im lặng 1 mẫu (data: có trong CSP media-src)
  const SILENT = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  let ctx = null, unlocked = false, rr = 0; const POOL_N = 4, pool = [];
  function borrow() {
    for (let i = pool.length - 1; i >= 0; i--) if (pool[i]._lkWA) pool.splice(i, 1);
    if (!pool.length) return new Audio();
    let a = pool.find(x => x.paused && x !== cur) || pool[rr++ % pool.length];
    try { a._lkPrime = 0; a.onplaying = a.onended = a.onerror = a.onpause = a.ontimeupdate = null; a.pause(); a._lkDone = 0; a.volume = 1; a.muted = false; a.playbackRate = 1; a.removeAttribute('crossorigin'); delete a.dataset.lkMix; } catch (e) { a = new Audio(); }
    return a;
  }
  function blocked(where) { stats.blocked = (stats.blocked || 0) + 1; note('blocked', where || ''); try { g.dispatchEvent(new CustomEvent('lk-audio-blocked', { detail: { where } })); } catch (e) { /* bỏ qua */ } }
  function unlock() {
    if (unlocked) return true;
    try {
      const AC = g.AudioContext || g.webkitAudioContext;
      if (AC) { ctx = ctx || new AC(); if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(() => {}); const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); (s.start || s.noteOn).call(s, 0); }
    } catch (e) { /* bỏ qua */ }
    for (let i = 0; i < POOL_N; i++) { try { const a = new Audio(); a.preload = 'auto'; a.src = SILENT; a.volume = 0; const p = a.play(); a._lkPrime = 1; if (p && p.then) p.then(() => { if (a._lkPrime) { a.pause(); a.volume = 1; } }, () => { if (a._lkPrime) a.volume = 1; }); pool.push(a); } catch (e) { /* bỏ qua */ } }
    try { if ('speechSynthesis' in g && /iP(hone|ad|od)|Macintosh.*Mobile|Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { /* Safari: giọng máy cũng cần 1 lần nói trong cử chỉ người dùng */ }
    unlocked = true; stats.unlocked = Date.now();
    ['pointerdown', 'touchend', 'keydown', 'click'].forEach(t => g.removeEventListener(t, unlock, true));
    return true;
  }
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(t => g.addEventListener(t, unlock, true));

  const VOICE_RE = /\/audio\/[lw]\/[^/?#]+\.mp3(\?|#|$)/; // file giọng Kokoro (mọi gốc CDN); sfx/ / video không tính
  const isVoice = el => !!el && el.tagName === 'AUDIO' && !(el.dataset && el.dataset.lkMix) && VOICE_RE.test(el.currentSrc || el.src || '');
  let cur = null;
  const quiet = el => { if (cur && cur !== el) { try { cur.pause(); } catch (e) { /* bỏ qua */ } } cur = el || null; };
  try {
    const P = g.HTMLMediaElement && g.HTMLMediaElement.prototype, play0 = P && P.play;
    if (play0 && !play0.__lk) {
      P.play = function () { if (isVoice(this)) { quiet(this); try { if ('speechSynthesis' in g && speechSynthesis.speaking) speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } } return play0.apply(this, arguments); };
      P.play.__lk = true;
    }
    const SS = g.speechSynthesis, speak0 = SS && SS.speak;
    if (speak0 && !speak0.__lk) { const f = function (u) { if (u && u.text && u.text.trim()) quiet(null); return speak0.call(SS, u); }; f.__lk = true; try { SS.speak = f; } catch (e) { /* đối tượng gốc không cho ghi */ } }
  } catch (e) { /* bỏ qua */ }

  const TIMEOUT = 7000; // ms tới khi bắt đầu phát; mạng chậm 3G vẫn đủ cho file 4–40 KB
  let seq = 0, pre = null;
  /** play(urls, { rate, cross, onEl(el), onStart(url, i), onEnd(), onFail(reason), onBase(i) }) → { el, stop() } · urls: chuỗi hoặc mảng (thứ tự gốc CDN) */
  function play(urls, o = {}) {
    urls = [].concat(urls).filter(Boolean);
    const my = ++seq, h = { el: null, stop() { if (my === seq) seq++; if (h.el) { h.el.onended = h.el.onerror = null; try { h.el.pause(); } catch (e) { /* bỏ qua */ } } } };
    const fail = why => { if (my !== seq) return; h.el = null; if (o.onFail) o.onFail(why); };
    const tryAt = i => {
      if (my !== seq) return;
      if (i >= urls.length) return fail('all');
      const el = h.el = borrow(); let ok = false, timer = 0, fin = false; // fin: lượt thử NÀY đã xong → không đụng phần tử nữa (borrow() có thể đã cho lượt khác mượn lại)
      const next = why => { if (ok || fin || el._lkDone) return; fin = true; clearTimeout(timer); if (my !== seq) return; /* đã stop()/bị lượt mới thay: không ghi lỗi giả, không tắt phần tử đang phát lượt khác */ el._lkDone = 1; el.onerror = el.onended = el.onplaying = null; try { el.pause(); el.removeAttribute('src'); el.load(); } catch (e) { /* bỏ qua */ } if (why === 'timeout') note('timeout', urls[i]); if (o.onBase) o.onBase(i, why); if (i + 1 < urls.length) note('cdn', why + ' ' + urls[i]); tryAt(i + 1); };
      el.preload = 'auto'; el.preservesPitch = true; if (o.cross) el.crossOrigin = 'anonymous'; el.src = urls[i]; if (o.onEl) o.onEl(el); el.playbackRate = o.rate || 1; // cross: Web Audio đo tiếng (mặt vẽ live) · onEl: mặt vẽ bám phần tử đang thử
      el.onerror = () => { if (fin) return; if (!ok) return next('error'); fin = true; el.onerror = el.onended = null; if (my !== seq) return; note('midplay', urls[i]); fail('error'); }; // mạng rớt GIỮA CHỪNG: báo onFail (nơi gọi rơi về giọng máy) – im lặng thì bài học chờ onEnd mãi
      el.onplaying = () => { el.onplaying = null; if (ok || fin || my !== seq) return; ok = true; clearTimeout(timer); if (o.onStart) o.onStart(urls[i], i); };
      el.onended = () => { el.onended = null; if (fin) return; fin = true; el.onerror = null; if (my === seq && o.onEnd) o.onEnd(); };
      timer = setTimeout(() => next('timeout'), o.timeout || TIMEOUT);
      try {
        const p = el.play();
        if (p && p.catch) p.catch(err => { if (ok || fin || el._lkDone) return; if (my !== seq) { fin = true; clearTimeout(timer); return; } if (err && err.name === 'NotAllowedError') { fin = true; el._lkDone = 1; clearTimeout(timer); blocked('play'); return fail('blocked'); } if (err && err.name === 'AbortError') { fin = true; clearTimeout(timer); return; } /* bị giọng khác dừng – không thử gốc khác; tắt luôn đồng hồ quá giờ (không thì 7 giây sau tự phát lại đè lên giọng mới) */ next('reject'); });
      } catch (e) { next('throw'); }
    };
    tryAt(0);
    return h;
  }
  /** Tải trước mục kế tiếp (1 khe – mục mới thay mục cũ) */
  function preload(url) { if (!url || (pre && pre.src === url)) return; try { pre = new Audio(); pre.preload = 'auto'; pre.dataset.lkMix = '1'; pre.src = url; } catch (e) { pre = null; } }

  // Gói offline (mặc định tắt): phần nặng ở js/audio-offline.js, chỉ nạp khi người dùng bật/xem – không phình khung app
  const OFF_KEY = 'lk.offline';
  const offOn = () => { try { return localStorage.getItem(OFF_KEY) === '1'; } catch (e) { return false; } };
  let offP = null;
  const mod = () => g.LKOffline ? Promise.resolve(g.LKOffline) : (offP = offP || new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/audio-offline.js'; s.onload = () => (g.LKOffline ? res(g.LKOffline) : rej(new Error('LKOffline'))); s.onerror = e => { offP = null; rej(e); }; document.head.appendChild(s); }));
  const call = (f, ...a) => mod().then(m => m[f](...a)).catch(() => null);
  const offline = {
    N: 3000, EST_MB: 15, MAX_MB: 40, // ~3000 từ × ~5 KB (đo 31/10/2026) + bài đang học; trần = OFF_MAX_MB trong web/sw.js
    supported: () => !!(g.navigator && navigator.serviceWorker && 'caches' in g) && !(g.Store && g.Store.isExtension),
    on: offOn,
    // Nút trong Cài đặt sau cờ offline_pack (config công khai lk.cfg, chờ anh duyệt giao diện); thử: localStorage lk.offpack=1
    flag: () => { try { const f = localStorage.getItem('lk.offpack'); if (f === '1' || f === '0') return f === '1'; const c = JSON.parse(localStorage.getItem('lk.cfg') || 'null'), v = c && c.v && c.v.offline_pack; return v === true || v === '1' || v === 'true' || offOn(); } catch (e) { return false; } },
    enable: accent => call('enable', accent), disable: () => call('disable'), status: () => call('status'),
    lesson: (items, accent) => (offOn() && items ? call('lesson', items, accent) : Promise.resolve(null)), // bài đang học → cất audio câu/từ của bài
  };
  // Gửi số đếm khi ẩn tab → /api/hit t:'vo' (không văn bản/định danh; bỏ qua CI, localhost, lk.noTrack)
  function flushVo() {
    const h = location.hostname; let skip = navigator.webdriver || /^(localhost|127\.|\[::1\])|\.(localhost|test)$/.test(h);
    try { skip = skip || localStorage.getItem('lk.noTrack') === '1'; } catch (e) { /* bỏ qua */ }
    if (!Object.keys(vo).length) return;
    const p = (g.Store && g.Store.isExtension) || /-extension:$/.test(location.protocol) ? 'ext' : g.Capacitor && g.Capacitor.isNativePlatform && g.Capacitor.isNativePlatform() ? 'app' : 'web';
    try { if (skip || navigator.sendBeacon((/(^|\.)lexkite\.(com|pages\.dev)$/.test(h) ? '' : 'https://lexkite.com') + '/api/hit', JSON.stringify({ t: 'vo', c: vo, p, m: top(vm, 20), r: top(vr, 8) }))) [vo, vm, vr].forEach(o => Object.keys(o).forEach(k => delete o[k])); } catch (e) { /* bỏ qua */ }
  }
  g.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flushVo());
  g.addEventListener('pagehide', flushVo);
  if (offOn()) setTimeout(() => call('resume'), 15000); // lần trước chưa tải xong → tiếp tục âm thầm
  // 🌙 Phiên ngoại tuyến (D13): 1 lần/ngày, 25 s sau khi mở, cất sẵn phiên hôm nay + ngày mai (≤ 6 MB, js/audio-offline.js session). KHÔNG chạy: mạng di động/tiết kiệm dữ liệu/2g, ngoại tuyến, add-on;
  // tắt: localStorage lk.sess = '0' hoặc config sess_pre = false. Ghi ngày chỉ khi SW trả kết quả (lỗi → lần mở sau thử lại). Test: scripts/test/sw-session.mjs
  const sessDay = () => new Date().toDateString(), cn = (g.navigator && navigator.connection) || {};
  const sessOk = () => { try { if (localStorage.getItem('lk.sess') === '0' || localStorage.getItem('lk.sessDay') === sessDay()) return false; const c = JSON.parse(localStorage.getItem('lk.cfg') || 'null'); if (c && c.v && (c.v.sess_pre === false || c.v.sess_pre === 'false')) return false; } catch (e) { return false; } return offline.supported() && navigator.onLine !== false && !cn.saveData && cn.type !== 'cellular' && !/2g$/.test(String(cn.effectiveType || '')); };
  if (g.document && sessOk()) setTimeout(() => sessOk() && call('session').then(r => { if (r && r.n >= 0) try { localStorage.setItem('lk.sessDay', sessDay()); if (r.n && g.App && App.habTrack) App.habTrack('off_pre'); } catch (e) { /* bỏ qua */ } }), 25000);
  Object.assign(api, { flushVo, unlock, play, preload, isVoice, offline, silent: SILENT, isUnlocked: () => unlocked, el: borrow, blocked, poolSize: () => pool.length });
  g.LKAudio = api;
})(typeof self !== 'undefined' ? self : globalThis);
