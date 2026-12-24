/* Tiện ích giao diện dùng chung. */
(function (g) {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Bắt cả dạng biến đổi: recruit → recruited/recruiting; cụm từ: so khớp nguyên cụm
  function wordRegex(word) {
    const w = word.toLowerCase().trim();
    if (/[\s-]/.test(w)) {
      // cụm động từ/thành ngữ: cho phép biến đổi ở từ đầu (cut down on → cutting down on)
      const parts = w.split(/\s+/);
      const first = parts[0].length > 3 ? reEsc(parts[0].replace(/(e|y)$/, '')) + '[a-z]*' : reEsc(parts[0]);
      return new RegExp(`\\b(${[first, ...parts.slice(1).map(reEsc)].join('\\s+')})\\b`, 'gi');
    }
    const stem = w.length > 4 ? w.replace(/(e|y|s)$/, '') : w;
    return new RegExp(`\\b(${reEsc(stem)}[a-z]*)\\b`, 'gi');
  }
  // So khớp trên văn bản gốc rồi mới mã hóa từng đoạn (tránh khớp nhầm vào &quot; / &#39;)
  function wrapMatches(text, word, fn) {
    const t = String(text || '');
    let out = '', i = 0;
    for (const m of t.matchAll(wordRegex(word))) { out += esc(t.slice(i, m.index)) + fn(esc(m[0])); i = m.index + m[0].length; }
    return out + esc(t.slice(i));
  }
  const highlight = (text, word) => wrapMatches(text, word, s => `<mark>${s}</mark>`);
  const cloze = (text, word) => wrapMatches(text, word, () => '<span class="blank"></span>');
  const clozeAnswer = (text, word) => ((text || '').match(wordRegex(word)) || [word])[0];

  // Độ giống nhau 0..1 (Levenshtein)
  function similarity(a, b) {
    a = a.toLowerCase().replace(/[^a-z ]/g, '').trim(); b = b.toLowerCase().replace(/[^a-z ]/g, '').trim();
    if (!a.length && !b.length) return 1;
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - m[a.length][b.length] / Math.max(a.length, b.length);
  }

  // Toast dùng chung mọi màn: (1) hộp thoại #modal đang mở → xếp hàng, hiện lần lượt sau khi đóng (không chồng lên modal, không che nút);
  // (2) né nút/thanh cố định ở đáy → đặt ngay phía trên (CSS gốc đã tính safe-area)
  const toastQ = [];
  const modalOpen = () => { const m = document.getElementById('modal'); return !!(m && !m.hidden); };
  const AVOID = '.bottom-nav, .learn-bar, .sheet, .install-nudge, [data-toast-avoid], header button, header a, .topbar button, .topbar a, #view button, #view a.btn, #view a.chip, #view [role="button"], #view .option';
  // Chỗ đặt toast không đè vật cản: gốc CSS → ngay trên vật cản (≤ 55 % màn) → mép trên → khoảng hở bất kỳ → hoãn
  function toastLift(t) {
    t.style.removeProperty('--ty'); delete t.dataset.at; const H = g.innerHeight || document.documentElement.clientHeight || 0, W = g.innerWidth || document.documentElement.clientWidth || 0; if (!H) return true;
    // đo theo bố cục (offset*): rect lệch khi transform đang chạy
    const tr = t.getBoundingClientRect(), lay = t.offsetHeight ? { h: t.offsetHeight, w: t.offsetWidth, b: H - t.offsetTop - t.offsetHeight } : null;
    const h = lay ? lay.h : tr.height || 48, tw = Math.min(lay ? lay.w : tr.width || W, W), x0 = (W - tw) / 2, x1 = x0 + tw;
    const base = lay ? lay.b : tr.height ? H - tr.bottom + (t.classList.contains('show') ? 0 : 20) : 28; // chưa .show: translateY(20px)
    const obs = [...document.querySelectorAll(AVOID)].map(el => el.getBoundingClientRect()).filter(r => r.height && r.width && r.top < H && r.bottom > 0 && (!W || (r.left < x1 && r.right > x0)));
    const free = (top, bot) => !obs.some(r => r.top < bot && r.bottom > top);
    if (free(H - base - h, H - base)) return true;
    const cands = obs.filter(r => r.top > H * .45).map(r => H - r.top + 10).filter(b => b > base && b <= H * .55).sort((a, b) => a - b);
    // dời bằng transform (--ty) → 0 CLS
    const at = b => { t.dataset.at = b; t.style.setProperty('--ty', (base - b) + 'px'); };
    for (const b of cands) if (free(H - b - h, H - b)) { at(b); return true; }
    const top = 12;
    if (free(top, top + h)) { t.dataset.at = 'top'; t.style.setProperty('--ty', 'calc(' + top + 'px + env(safe-area-inset-top, 0px) - ' + (H - base - h) + 'px)'); return; }
    // khoảng hở bất kỳ giữa các vật cản; không có → false = hoãn, KHÔNG đè nút
    for (const b of obs.flatMap(r => [H - r.top + 10, H - r.bottom - h - 10]).filter(b => b >= 8 && b <= H - h - 12).sort((a, b) => Math.abs(a - base) - Math.abs(b - base))) if (free(H - b - h, H - b)) { at(b); return true; }
    return false;
  }
  // hoãn: thử lại mỗi 1,2 s, bỏ sau 30 s
  function toastDefer(e) {
    e.at = e.at || Date.now(); toast._last = null; if (!toastQ.some(q => q[0] === e[0])) toastQ.push(e);
    toast._di = toast._di || setInterval(() => { const t = $('#toast'); while (toastQ[0] && Date.now() - toastQ[0].at > 3e4) toastQ.shift(); if (!toastQ.length) toast._di = clearInterval(toast._di); else if (t && !t._msg && !toast._sw && !modalOpen()) toastShow(...toastQ.shift()); }, 1200);
  }
  function toastShow(msg, ms, o) {
    const t = $('#toast'); if (!t) return;
    if (t.classList.contains('show') || toast._sw || toast._fd) { // đổi chữ khi đang hiện/đang mờ dần (_fd) → mờ rồi mới đổi (0 CLS), dồn câu giữ câu cuối
      toast._sa = t._msg = [msg, ms, o]; clearTimeout(toast._t);
      if (!toast._sw) { t.classList.remove('show', 'act'); toast._sw = setTimeout(() => { toast._sw = 0; const a = toast._sa; if (a && t._msg === a) { t._msg = null; toastShow(...a); } }, 230); }
      return;
    }
    t.textContent = msg; t._msg = [msg, ms, o]; t._at = Date.now(); toast._last = [msg, t._at];
    // chỉ toast có nút hành động mới nhận chạm (.act)
    t.classList.toggle('act', !!(o && o.action));
    if (o && o.action) { const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-act'; b.textContent = o.action; b.onclick = () => { if (!t._msg || t._msg[2] !== o) return; toastHide(t); try { o.onAction && o.onAction(); } catch (e) { /* bỏ qua */ } }; t.append(' ', b); }
    if (!toastLift(t)) { t.textContent = ''; t._msg = null; t.classList.remove('act'); toastDefer([msg, ms, o]); return; }
    t.classList.add('show');
    // đặt lại chỗ khi màn vẽ lại/cuộn/đổi cỡ; hết chỗ thì hoãn (toast không đè nút)
    const relift = () => { if (t._msg && t.classList.contains('show') && !toastLift(t)) { const m = t._msg; toastHide(t); toastDefer(m); } };
    if (!toast._mo) {
      let q = 0; const sched = () => { if (q) return; q = 1; (g.requestAnimationFrame || setTimeout)(() => { q = 0; relift(); }); };
      const v = document.getElementById('view'); if (v && g.MutationObserver) { toast._mo = new MutationObserver(sched); toast._mo.observe(v, { childList: true, subtree: true }); }
      else toast._mo = 1;
      ['scroll', 'resize', 'animationend', 'transitionend'].forEach(ev => g.addEventListener(ev, sched, { capture: true, passive: true }));
    }
    // bố cục còn dịch mà DOM không đổi → soát lại sau 0,5 s
    clearTimeout(toast._rc); toast._rc = setTimeout(relift, 5e2);
    toastTimer(t, ms);
  }
  // gỡ .show xong toast còn mờ 0,2 s (.toast transition) → cờ _fd 230 ms: toastShow chờ hết mờ mới đổi chữ (như đường _sw)
  const fading = () => { clearTimeout(toast._fd); toast._fd = setTimeout(() => { toast._fd = 0; }, 230); };
  const toastTimer = (t, ms) => { clearTimeout(toast._t); toast._t = setTimeout(() => toastHide(t), ms); };
  function toastHide(t) {
    clearTimeout(toast._t); t.classList.remove('show', 'act'); t._msg = null; fading(); if (toast._mo) { toast._mo.disconnect(); toast._mo = null; }
    if (toastQ.length && !modalOpen()) toastShow(...toastQ.shift());
  }
  /** UI.toast(msg, ms?, { action, onAction }?) – MỘT toast mỗi lúc, tự ẩn, aria-live polite; cùng câu → chỉ gia hạn; cùng câu vừa ẩn < 3 s → bỏ. */
  function toast(msg, ms = 2400, o) {
    if (ms && typeof ms === 'object') { o = ms; ms = 2400; }
    msg = String(msg); ms = Math.max(ms, Math.min(7000, 1400 + msg.length * 55)); // đủ thời gian đọc (WCAG 2.2.1)
    if (o && o.action) ms = Math.max(ms, 6000); // có nút → đủ lâu để kịp chạm
    if (modalOpen()) { if (!toastQ.some(q => q[0] === msg)) toastQ.push([msg, ms, o]); return; }
    const t = $('#toast'), L = toast._last;
    if (t && t._msg && t._msg[0] === msg && !(o && o.action)) { toastTimer(t, ms); return; }
    if (t && !t._msg && L && L[0] === msg && Date.now() - L[1] < 3000) return;
    toastShow(msg, ms, o);
  }
  // Theo dõi #modal: mở khi toast đang hiện → cất vào hàng; đóng → hiện lại
  function watchModal() {
    const m = document.getElementById('modal'); if (!m || !g.MutationObserver) return;
    new MutationObserver(() => {
      const t = $('#toast'); if (!t) return;
      if (!m.hidden) { if (t._msg) { toastQ.unshift(t._msg); t._msg = null; clearTimeout(toast._t); t.classList.remove('show', 'act'); fading(); if (toast._mo) { toast._mo.disconnect(); toast._mo = null; } } }
      else if (toastQ.length && !t._msg) setTimeout(() => { if (!modalOpen() && toastQ.length && !t._msg) toastShow(...toastQ.shift()); }, 250);
    }).observe(m, { attributes: true, attributeFilter: ['hidden'] });
  }
  // Toast có nút: con trỏ/focus ở trên → không tự ẩn (WCAG 2.2.1)
  function watchToast() { const t = $('#toast'); if (!t) return; const hold = () => { if (t._msg && t._msg[2] && t._msg[2].action) clearTimeout(toast._t); }, go = () => { if (t._msg && t._msg[2] && t._msg[2].action) toastTimer(t, t._msg[1]); }; t.addEventListener('pointerenter', hold); t.addEventListener('focusin', hold); t.addEventListener('pointerleave', go); t.addEventListener('focusout', go); }
  // Cờ trạng thái trên <html> thay `html/body:has(.x)` (:has() bị tính lại mỗi lần DOM đổi): 1 observer, chỉ ghi khi cờ đổi.
  // .sel-bar chỉ tính khi đang HIỆN (:not([hidden])) – thiếu thì nút ⚑ ẩn vĩnh viễn trên di động
  const FLAGS = { learn: '.learn-bar', grade: '.grade-bar', sheet: '.sheet-up', overlay: '.sel-bar:not([hidden]),.install-nudge,#modal:not([hidden]),dialog[open],.acct-pop' };
  function watchFlags() {
    const R = document.documentElement;
    const sync = () => { for (const k in FLAGS) { const on = !!document.querySelector(FLAGS[k]); if (R.hasAttribute('data-has-' + k) !== on) R.toggleAttribute('data-has-' + k, on); } };
    try { new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] }); sync(); } catch (e) { /* bỏ qua */ }
  }
  (document.readyState === 'loading' ? document.addEventListener.bind(document, 'DOMContentLoaded') : f => f())(watchFlags);
  const onReady = f => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f());
  if (document.getElementById('modal')) watchModal(); else document.addEventListener('DOMContentLoaded', watchModal);
  onReady(watchToast);

  let lastFocus = null;
  function modal(html, opts) {
    lastFocus = document.activeElement;
    const box = $('#modalBox');
    box.innerHTML = html;
    $('#modal').dataset.v = (opts && opts.v) || ''; // dạng hộp: 'sheet' = tấm dưới (css/path-sheet.css)
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.tabIndex = -1;
    $('#modal').hidden = false;
    trapFocus(true); requestAnimationFrame(() => trapFocus()); setTimeout(trapFocus, 120); // WebView (iOS/Android) có thể bỏ qua focus() lần đầu
    return box;
  }
  // Bẫy focus mọi nền tảng: #modal mở thì focus ở trong hộp; focus() vào ô nhập có thể bị WKWebView từ chối → thử nút, rồi chính hộp
  function trapFocus(first) {
    const m = $('#modal'), box = $('#modalBox'); if (!m || m.hidden || !box) return;
    const a = document.activeElement; if (!first && a && a !== document.body && box.contains(a)) return;
    const tryF = el => { if (!el) return false; try { el.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ } return box.contains(document.activeElement); };
    if (tryF(box.querySelector('input:not([disabled]), textarea')) || tryF(box.querySelector('button.primary, button:not([disabled]), a[href]'))) return;
    box.tabIndex = -1; tryF(box);
  }
  // Trang bên dưới (vd. ôn tập tự focus #typeIn, vẽ lại nút) giành focus khi hộp thoại đang mở → kéo về hộp thoại
  document.addEventListener('focusin', e => { const m = $('#modal'); if (m && !m.hidden && !$('#modalBox').contains(e.target)) trapFocus(); });
  document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!a || a === document.body) trapFocus(); }, 0));
  try { const mo = new MutationObserver(() => { const a = document.activeElement; if (!a || a === document.body || !a.isConnected) trapFocus(); }); const b = document.getElementById('modalBox'); if (b) mo.observe(b, { childList: true, subtree: true }); else document.addEventListener('DOMContentLoaded', () => { const x = document.getElementById('modalBox'); x && mo.observe(x, { childList: true, subtree: true }); }); } catch (e) { /* bỏ qua */ }
  // Trả focus: phần tử cũ đã bị vẽ lại (vd. nút cuối bài học) → tiêu đề/nút chính của trang thay vì rơi về <body> (journey-e2e)
  const closeModal = () => { if ($('#modal').hidden) return; $('#modal').hidden = true; const f = lastFocus && lastFocus.isConnected && lastFocus !== document.body ? lastFocus : $('#view .btn.primary, #view h1, #view h2'); const put = el => { if (!el || !el.focus) return false; if (!el.matches('a[href],button,input,select,textarea,[tabindex]')) el.tabIndex = -1; try { el.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ } return document.activeElement === el; };
    if (!put(f)) put($('#view h1, #view h2') || $('#view')); };
  // Vuốt xuống từ mép trên hộp thoại (bottom sheet trên điện thoại) → đóng; thả giữa chừng thì trượt về chỗ cũ
  { let y0 = null, dy = 0; const box = () => document.getElementById('modalBox');
    document.addEventListener('touchstart', e => { const m = box(); y0 = null; if (!m || !m.contains(e.target) || innerWidth > 640 || m.scrollTop > 0) return; const y = e.touches[0].clientY; if (y - m.getBoundingClientRect().top < 44) { y0 = y; dy = 0; } }, { passive: true });
    document.addEventListener('touchmove', e => { const m = box(); if (y0 == null || !m) return; dy = Math.max(0, e.touches[0].clientY - y0); m.classList.add('drag'); m.style.transform = `translateY(${dy}px)`; }, { passive: true });
    document.addEventListener('touchend', () => { const m = box(); if (y0 == null || !m) return; y0 = null; m.classList.remove('drag'); m.classList.add('back'); m.style.transform = ''; setTimeout(() => m.classList.remove('back'), 240); if (dy > 90) closeModal(); }); }
  document.addEventListener('keydown', e => {
    if ($('#modal').hidden) return;
    if (e.key === 'Escape') return closeModal();
    if (e.key !== 'Tab') return; // bẫy focus trong hộp thoại (a11y – hộp mời xem quảng cáo có thưởng, xác nhận…)
    const f = [...$('#modalBox').querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null || x === document.activeElement);
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey ? document.activeElement === a || !$('#modalBox').contains(document.activeElement) : document.activeElement === z) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
  });
  document.addEventListener('click', e => {
    if (e.target.id === 'modal' || (e.target.closest && e.target.closest('[data-close]'))) closeModal();
  });

  // +XP bay lên tại vị trí phần tử
  function xpFloat(n, el) {
    if (!n) return;
    const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    const d = document.createElement('div');
    d.className = 'xp-float'; d.setAttribute('aria-hidden', 'true'); d.textContent = `+${n} XP`;
    d.style.left = (r.left + r.width / 2 - 30) + 'px'; d.style.top = (r.top - 10) + 'px';
    document.body.appendChild(d); setTimeout(() => d.remove(), 1000);
  }

  // ---------- Phát âm ----------
  // Xếp hạng giọng đọc (LKAudio.voiceScore – web/js/audio.js): đúng accent, neural; gender 'f'/'m' → đúng người nói (Ama nữ, Carlos nam)
  const LA = () => g.LKAudio || null;
  function voicesFor(accent, gender) {
    if (!('speechSynthesis' in g) || !LA()) return [];
    return LA().rank(speechSynthesis.getVoices(), accent, gender);
  }
  const prefs = () => (g.App && g.App.state && g.App.state.settings) || {};
  // Micro: bật tự tăng âm + lọc ồn + khử vọng của trình duyệt (giọng nhỏ, văn phòng/xe bus vẫn thu rõ)
  const MIC = { audio: { autoGainControl: true, noiseSuppression: true, echoCancellation: true, channelCount: 1 } };
  const MIC_RAW = { audio: { autoGainControl: false, noiseSuppression: false, echoCancellation: false, channelCount: 1 } };
  // 🤫 Chế độ thì thầm: chuẩn hóa âm lượng trước khi nhận dạng (khuếch đại tới đỉnh 0,9, tối đa 8×)
  const boost = ch => { let pk = 0; for (let i = 0; i < ch.length; i++) { const a = Math.abs(ch[i]); if (a > pk) pk = a; } const gain = pk > 0 ? Math.min(8, 0.9 / pk) : 1; if (gain > 1.05) for (let i = 0; i < ch.length; i++) ch[i] *= gain; return ch; };
  function pickVoice(accent, gender) {
    const want = prefs().voice && prefs().voice[accent];
    if (!('speechSynthesis' in g) || !LA()) return null;
    return LA().pickVoice(speechSynthesis.getVoices(), accent, gender, want);
  }
  // Tách đoạn dài thành câu (giữ ngữ điệu tự nhiên, tránh Chrome cắt khi > ~15 giây)
  function splitSentences(text) {
    const parts = String(text).replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]+["”’)]*|[^.!?;:]+$/g) || [text];
    const out = [];
    for (let p of parts) {
      p = p.trim(); if (!p) continue;
      while (p.length > 220) { const cut = p.lastIndexOf(',', 200) > 60 ? p.lastIndexOf(',', 200) + 1 : p.lastIndexOf(' ', 200); out.push(p.slice(0, cut).trim()); p = p.slice(cut).trim(); }
      out.push(p);
    }
    return out;
  }
  let speakSeq = 0;
  const nativeTTS = () => (g.VBNative && g.VBNative.is && g.Capacitor && g.Capacitor.Plugins && g.Capacitor.Plugins.TextToSpeech) || null;
  let hqEl = null;
  const stopHq = () => { if (hqEl) { hqEl.stop(); hqEl = null; } };
  // Gốc CDN âm thanh + chuỗi dự phòng: docs/specs/kokoro-on-device.md §Chuỗi phát
  let cdnFail = 0, cdnAt = 0; // tự hồi sau 60 s yên (không setTimeout: vector native)
  const AUDIO_BASES = g.AUDIO_BASES = ['https://audio.lexkite.com/audio/l/', 'https://lexkiteapp.github.io/lexkite-media-2/audio/l/', 'https://lexkiteapp.github.io/audio/l/'];
  const baseAt = () => Math.min(AUDIO_BASES.length - 1, (cdnFail && Date.now() - cdnAt > 60000 ? (cdnFail = 0) : cdnFail) >> 1);
  const on3 = () => { try { return !/"audio_v3":\s*"?0/.test(localStorage.getItem('lk.cfg')) && localStorage.getItem('lk.v3') !== '0'; } catch (e) { return true; } };
  const lk = (k, old) => k + (!old && on3() && g.LISTEN_AUDIO_S3 && g.LISTEN_AUDIO_S3.has(k) ? '-s3' : g.LISTEN_AUDIO_S2 && g.LISTEN_AUDIO_S2.has(k) ? '-s2' : ''); // -s3 giọng tự nhiên (TTS-BENCH.md) · -s2 qua cổng ASR; khóa mới, không ghi đè; tắt s3: lk.cfg.v.audio_v3=0 | lk.v3=0
  g.audioUrl = k => AUDIO_BASES[Math.min(AUDIO_BASES.length - 1, (cdnFail && Date.now() - cdnAt > 60000 ? (cdnFail = 0) : cdnFail) >> 1)] + lk(k) + '.mp3'; // dòng tự đủ cùng dòng `const lk` (scripts/test/sentence-asr.mjs chạy riêng)
  g.audioUrls = (k, kind = 'l') => { const u = (b, o) => b.replace(/l\/$/, kind + '/') + (kind === 'l' ? lk(k, o) : k) + '.mp3', bs = AUDIO_BASES.slice(baseAt()); return kind === 'l' && /-s3$/.test(lk(k)) ? [u(bs[0]), ...bs.map(b => u(b, 1))] : bs.map(b => u(b)); }; // -s3 lỗi → bản cũ
  g.audioFail = () => { cdnFail++; cdnAt = Date.now(); };
  g.audioHas = k => !g.LISTEN_AUDIO || g.LISTEN_AUDIO.has(k); // chỉ phát câu đã có giọng đọc (tránh 404)
  // Làm sạch chuỗi trước khi đọc (mọi chỗ gọi tts/speak): bỏ emoji, phiên âm /…/, nhãn UK/US, từ loại, nhãn mục ("💬 Ví dụ") –
  // chuỗi lỡ cào từ giao diện ("📚 curriculum /kəˈrɪkjələm/ UK US n 💬 Ví dụ Many people…") → chỉ giữ câu tiếng Anh. Câu thường giữ nguyên.
  const EMO = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0E\uFE0F\u200D\u20E3]+/gu, IPA = /(^|\s)\/[^\s/](?:[^/\n]{0,78}[^\s/])?\/(?=[\s,.;:!?)]|$)/g;
  const POS = 'n|v|adj|adv|det|prep|pron|conj|int|num|aux|modal|phr\\.? ?v|noun|verb|adjective|adverb|determiner|preposition|pronoun|conjunction|phrasal verb|idiom';
  const LBL = ['Ví dụ', 'Example', 'Câu ví dụ', 'Câu của bạn', 'Your sentence', 'Ngữ cảnh của bạn', 'Định nghĩa', 'Definition'];
  const reL = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), tr = x => (typeof t === 'function' ? t(x) : x);
  function ttsClean(text) {
    let s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!s || !(new RegExp(EMO.source, 'u').test(s) || new RegExp(IPA.source).test(s))) return s; // câu thường → giữ nguyên, kể cả "the US economy"
    const M = '\u0001', lb = list => [...new Set(list.concat(list.map(tr)))].filter(Boolean).map(reL).join('|');
    s = s.replace(EMO, ' ' + M + ' ').replace(IPA, '$1' + M + ' ');
    // nhãn mục (💬 Ví dụ / ✍️ Câu của bạn…) → chỉ đọc phần sau nhãn cuối (phần trước là tiêu đề thẻ)
    const parts = s.split(new RegExp(`${M}\\s*(?:${lb(LBL.slice(0, 5))})\\s*:?`, 'i'));
    if (parts.length > 1 && /[A-Za-z]/.test(parts[parts.length - 1])) s = parts[parts.length - 1];
    const tag = new RegExp(`${M}\\s*(?:UK|US|BrE|AmE|(?:${POS})\\.?|${lb(LBL)})(?=[\\s:.,${M}]|$)\\s*:?`, 'i');
    for (let i = 0; i < 16 && tag.test(s); i++) s = s.replace(tag, M); // "/…/ UK US n" → bỏ lần lượt từng nhãn ngay sau biểu tượng/phiên âm
    return s.split(M).join(' ').replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').replace(/^[\s,.;:·•|–—-]+|[\s,;:·•|–—-]+$/g, '').trim();
  }
  // tts(text, accent, rate, opts) – opts/giọng/chuỗi dự phòng: docs/specs/kokoro-on-device.md §Chuỗi phát
  const SENT_GAP = 280;
  // nạp klocal.js ở lần chạm đầu (lười, 28 KB) – giảm lượt giọng máy "load"
  if (g.addEventListener && !g.__klPre) { g.__klPre = 1; g.addEventListener('pointerdown', () => { if (!g.KLocal && g.App && g.App.need) g.App.need('klocal').catch(() => {}); }, { once: true, passive: true }); }
  const kvOf = a => (g.Target ? g.Target.kokoroVoice(a) : a === 'en-US' ? 'af_heart' : 'bf_emma');
  function tts(text, accent = 'en-GB', rate, opts = {}) {
    text = ttsClean(text);
    if (!text) return;
    stopHq(); if (g.KLocal) g.KLocal.stop();
    const kv = LA() && LA().kokoro(opts.voice || (opts.who && g.Chars && g.Chars.voice ? g.Chars.voice(opts.who) : ''));
    const gender = opts.gender || (kv ? kv.gender : LA() && opts.who ? LA().genderFor(opts.who) : '');
    const kvoice = kv && kv.accent === accent ? (opts.voice || g.Chars.voice(opts.who)) : kvOf(accent);
    if (g.KVoice && g.LISTEN_AUDIO && prefs().hqVoice !== false && !opts.noHq && LA()) {
      const v = g.KVoice.vOf(accent, kvoice, text), whole = g.KVoice.lineKey(v, text);
      const hq = k => g.LISTEN_AUDIO.has(k) || (on3() && !!g.LISTEN_AUDIO_S3 && g.LISTEN_AUDIO_S3.has(k)); // có bản trong kho cũ HOẶC chỉ có bản -s3 (lời giáo viên Muse: docs/MUSE.md)
      const segs = hq(whole) ? [[whole, text]] : splitSentences(text).map(p => [g.KVoice.lineKey(v, p), p]);
      const lead = []; for (const sg of segs) { if (!hq(sg[0])) break; lead.push(sg); }
      const rest = segs.slice(lead.length).map(x => x[1]).join(' '); // phần sau câu đầu tiên chưa có file → giọng còn lại; câu đã có file vẫn đọc bằng Kokoro (part)
      if (lead.length) {
        const segs = lead, my = ++speakSeq; if ('speechSynthesis' in g) speechSynthesis.cancel();
        const pr = Math.min(1.3, Math.max(0.55, (rate || prefs().ttsRate || 0.92) / 0.95));
        const play = i => {
          if (my !== speakSeq) return;
          if (i >= segs.length) { hqEl = null; if (rest) tts(rest, accent, rate, { ...opts, noHq: true, gender }); else if (opts.onEnd) opts.onEnd(); return; }
          if (opts.onSentence) opts.onSentence(i, segs[i][1]);
          hqEl = LA().play(g.audioUrls(segs[i][0]), {
            rate: pr,
            onBase: () => g.audioFail(),
            onStart: () => { if (!i) LA().src('f'); if (segs[i + 1]) LA().preload(g.audioUrls(segs[i + 1][0])[0]); }, // tải trước câu kế tiếp
            onEnd: () => (i + 1 < segs.length ? setTimeout(() => play(i + 1), Math.round(SENT_GAP / pr)) : play(i + 1)), // nghỉ giữa câu như bài nghe; dừng/giọng mới → play() tự bỏ (speakSeq)
            onFail: why => { if (my !== speakSeq) return; hqEl = null; LA().note('tts', why + ' ' + segs[i][0]); tts(segs.slice(i).map(x => x[1]).concat(rest ? [rest] : []).join(' '), accent, rate, { ...opts, noHq: true, gender }); },
          });
        };
        play(0);
        return;
      }
    }
    let why = opts.noKl ? 'fail' : !/^en-/.test(accent) ? 'lang' : prefs().hqVoice === false ? 'pref' : '';
    if (!opts.noKl && /^en-/.test(accent) && prefs().hqVoice !== false && LA()) {
      const K = g.KLocal;
      why = !K ? 'load' : K.allowed && !K.allowed() ? 'off' : 'wait';
      // Kokoro trên máy: sinh trực tiếp (máy đủ nhanh) HOẶC mọi câu đã sinh sẵn trong cache (tầng sinh nền của máy chậm – klocal.js later)
      if (K && (K.ready() || (K.hasAll && K.hasAll(splitSentences(text), kvoice)))) {
        const my = ++speakSeq, pr = Math.min(1.3, Math.max(0.55, (rate || prefs().ttsRate || 0.92) / 0.95));
        if ('speechSynthesis' in g) speechSynthesis.cancel();
        const ok = K.speak(splitSentences(text), { voice: kvoice, rate: pr, gap: Math.round(SENT_GAP / pr), onSentence: opts.onSentence,
          onEnd: () => { if (my === speakSeq && opts.onEnd) opts.onEnd(); },
          onFail: rest => { if (my === speakSeq) tts(rest.join(' '), accent, rate, { ...opts, noHq: true, noKl: true, gender }); } });
        if (ok) return;
        why = 'fail';
      } else {
        LA().stats.kl_wait = (LA().stats.kl_wait || 0) + 1;
        if (K) K.want('dynamic'); else if (g.App && App.need) App.need('klocal').then(() => g.KLocal && g.KLocal.want('dynamic')).catch(() => {});
      }
    }
    if (LA()) { // đếm lý do giọng máy; 'off' kèm nhãn con (máy/cờ nào) + 'part' = một phần câu ĐÃ có file Kokoro (LX-1004: đo trước khi dựng file/phát từng phần)
      const K = g.KLocal, part = !!(g.KVoice && g.LISTEN_AUDIO && /^en-/.test(accent) && splitSentences(text).some(p => g.LISTEN_AUDIO.has(g.KVoice.lineKey(kvoice, p))));
      LA().src('s', why, why === 'off' && K && K.offWhy ? K.offWhy() : '', part);
      // khóa câu chưa có file (băm, không văn bản) + trang → CI dựng sẵn file Kokoro cho câu hay rơi nhất (scripts/sentence-audio/misses.mjs)
      if (LA().miss && g.KVoice && /^en-/.test(accent) && why !== 'pref') { const rt = (/^#\/([a-z][a-z0-9-]*)/.exec(location.hash || '') || [])[1] || (g.Store && g.Store.isExtension ? 'ext' : 'home');
        for (const p of splitSentences(text)) { const k = g.KVoice.lineKey(kvoice, p); if (!g.LISTEN_AUDIO || !g.LISTEN_AUDIO.has(k)) LA().miss(k, rt); } }
      if (why === 'off' && K && K.later && /^en-/.test(accent)) K.later(splitSentences(text), kvoice); // máy chậm: sinh sẵn lúc rảnh → lần sau Kokoro
    }
    const NT = nativeTTS();
    if (NT) {
      const my = ++speakSeq, parts = splitSentences(text), r = rate || prefs().ttsRate || 0.92;
      NT.stop().catch(() => {});
      (async () => {
        for (let i = 0; i < parts.length; i++) {
          if (my !== speakSeq) return;
          if (opts.onSentence) opts.onSentence(i, parts[i]);
          try { await NT.speak({ text: parts[i], lang: accent, rate: r, pitch: 1, volume: 1, category: 'playback' }); } catch (e) { if (my === speakSeq && opts.onErr) opts.onErr(); break; }
        }
        if (my === speakSeq && opts.onEnd) opts.onEnd();
      })();
      return;
    }
    if (!('speechSynthesis' in g)) { // không có giọng máy: từ đơn → thử bản ghi giọng người thật từ từ điển
      const no = () => opts.onErr && opts.onErr();
      if (!/\s/.test(text.trim()) && (!g.Target || g.Target.isEn(accent)) && g.Dict && g.Dict.quick) g.Dict.quick(text.trim()).then(d => { if (d && d.audio) speak(text, accent, d.audio, 0, opts.on); else no(); }).catch(no); else no();
      if (opts.onEnd) opts.onEnd();
      return;
    }
    const my = ++speakSeq;
    speechSynthesis.cancel();
    if (speechSynthesis.paused) speechSynthesis.resume(); // Chrome đôi khi kẹt ở trạng thái tạm dừng → không đọc nữa
    const voice = pickVoice(accent, gender);
    const base = rate || prefs().ttsRate || 0.92;
    const parts = splitSentences(text);
    // Chrome đôi khi "treo" sau cancel → resume định kỳ khi đọc đoạn dài
    const keep = parts.length > 1 ? setInterval(() => { if (speechSynthesis.speaking) { speechSynthesis.pause(); speechSynthesis.resume(); } }, 10000) : null;
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = accent; u.rate = base; u.pitch = 1;
      if (voice) u.voice = voice;
      u.onstart = () => { if (my === speakSeq && opts.onSentence) opts.onSentence(i, p); };
      const err = e => { if (my === speakSeq && opts.onErr && !/interrupted|canceled/.test(e && e.error)) opts.onErr(); };
      u.onerror = err;
      if (i === parts.length - 1) { u.onend = () => { if (keep) clearInterval(keep); if (my === speakSeq && opts.onEnd) opts.onEnd(); }; u.onerror = e => { err(e); u.onend(); }; }
      speechSynthesis.speak(u);
    });
  }
  const stopSpeak = () => { speakSeq++; stopHq(); if (g.KLocal) g.KLocal.stop(); if (wordEl) { wordEl.stop(); wordEl = null; } const NT = nativeTTS(); if (NT) NT.stop().catch(() => {}); if ('speechSynthesis' in g) speechSynthesis.cancel(); if (audioEl) audioEl.pause(); };
  let audioEl = null, wordEl = null;
  // Bộ nhớ đệm bản ghi giọng người thật (Cache Storage, tối đa 400 file gần nhất): lần sau phát tức thì, nghe được cả khi offline
  const AUDIO_CACHE = 'vb-audio-v1';
  async function audioSrc(url) {
    if (!('caches' in g) || !/^https:\/\/(upload\.wikimedia\.org|api\.dictionaryapi\.dev|ssl\.gstatic\.com)\//.test(url)) return url;
    try {
      const c = await caches.open(AUDIO_CACHE);
      let r = await c.match(url);
      if (!r) {
        r = await fetch(url, { mode: 'cors' }); if (!r.ok) return url;
        await c.put(url, r.clone());
        c.keys().then(ks => { if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(k => c.delete(k).catch(() => {})); }).catch(() => {}); // Safari/WebKit: "Cache API operation failed" → bỏ qua, không thành lỗi trang
      }
      return URL.createObjectURL(await r.blob());
    } catch (e) { return url; } // máy chủ không cho tải (CORS) → phát trực tiếp
  }
  // speak(text, accent, url, slow, on): slow → bản ghi người thật chậm 0,7×, không có → giọng máy chậm · on(1) bắt đầu / on(0) mọi nguồn hỏng
  const wordMiss = new Set(), fnv36 = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  const WAV = '|s3'; // hậu tố khóa giọng từ đơn audio/w (scripts/word-audio-strong.mjs WAV) – mọi từ; bản s3 đã qua Whisper
  function speak(text, accent, url, slow, on) {
    text = ttsClean(text);
    accent = accent || prefs().accent || 'en-GB';
    const fb = () => tts(text, accent, slow ? 0.55 : undefined, on ? { on, onSentence: i => i || on(1), onErr: () => on(0) } : undefined);
    // Một giọng: chỉ giữ file âm thanh của Lexkite (bỏ bản ghi tình nguyện viên) – §Chuỗi phát
    if (url && !/lexkite/.test(url) && 'speechSynthesis' in g) url = '';
    const wk = String(text || '').trim(), au = g.Lex && g.Lex.peekAu ? g.Lex.peekAu(wk) : undefined; // Lex biết từ không có file → không tải 404
    const lx = au && g.Lex.peek(wk), we = !url && au !== false && g.navigator && navigator.onLine && ((g.IELTS_DATA && g.IELTS_DATA.INDEX[wk.toLowerCase()]) || (lx && lx.word.toLowerCase() === wk.toLowerCase() ? lx : null));
    const wv = g.Target ? g.Target.wordVoice(accent) : accent === 'en-US' ? 'af_heart' : 'bf_emma'; // '' = ngôn ngữ đích chưa có file từ dựng sẵn → giọng máy
    if (we && wv && !wordMiss.has(accent + wk) && LA()) {
      const v = wv;
      stopSpeak();
      const my = speakSeq;
      // Gốc CDN lần lượt (lỗi/404/quá giờ → gốc kế); hết → giọng máy. Bị chặn tự phát → giọng máy, không đánh dấu thiếu file.
      wordEl = LA().play(g.audioUrls(fnv36(v + '|' + we.word.trim() + WAV), 'w'), { rate: slow ? 0.7 : 1, onBase: () => g.audioFail(), onStart: () => { LA().src('f'); if (on) on(1); },
        onFail: why => { wordEl = null; if (why !== 'blocked') wordMiss.add(accent + wk); LA().note('tts', why + ' w:' + wk); if (my === speakSeq) fb(); } });
      return;
    }
    if (url) {
      stopSpeak();
      const my = speakSeq;
      audioSrc(url).then(src => {
        if (my !== speakSeq) return; // người dùng đã bấm nghe từ khác
        try {
          audioEl = g.LKAudio && LKAudio.el ? LKAudio.el() : new Audio(); audioEl.src = src; audioEl.preservesPitch = true; audioEl.playbackRate = slow ? 0.7 : 1; if (on) audioEl.onplaying = () => on(1);
          if (src.startsWith('blob:')) audioEl.onended = () => URL.revokeObjectURL(src);
          audioEl.play().catch(fb);
        } catch (e) { fb(); }
      });
      return;
    }
    fb();
  }
  if ('speechSynthesis' in g) { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => speechSynthesis.getVoices()); }

  // ---------- Nhận dạng & chấm phát âm (dùng chung) ----------
  let activeRec = null;
  const REC_ERR = {
    'not-allowed': () => '⚠️ ' + t('Cần cho phép dùng micro – bấm biểu tượng 🎙️/🔒 trên thanh địa chỉ và chọn “Cho phép”.'),
    'service-not-allowed': () => '⚠️ ' + t('Trình duyệt đang chặn nhận dạng giọng nói trên trang này.'),
    'no-speech': () => '🤫 ' + t('Không nghe thấy gì – bấm micro rồi đọc to, rõ ràng nhé.'),
    'audio-capture': () => '🎙️ ' + t('Không tìm thấy micro – kiểm tra tai nghe/micro của máy.'),
    network: () => '📶 ' + t('Không kết nối được dịch vụ nhận dạng giọng nói (cần Internet).'),
    unsupported: () => t('Trình duyệt không hỗ trợ nhận dạng giọng nói – hãy dùng Chrome hoặc Edge.'),
    busy: () => t('Micro đang bận – thử lại sau 1 giây.'),
    'language-not-supported': () => '📶 ' + t('Không kết nối được dịch vụ nhận dạng giọng nói (cần Internet).'),
    whisper: () => '⚠️ ' + t('Chưa chạy được nhận dạng giọng nói trên máy – kiểm tra Internet rồi bấm micro thử lại.'),
  };
  const recErrorText = err => Object.prototype.hasOwnProperty.call(REC_ERR, err) ? REC_ERR[err]() : (g.MicDiag && g.MicDiag.text(err)) || t('Lỗi nhận dạng: {err}', { err });
  /* recognize(target, accent, { start, result({heard, score, audio, alts}), error(code), end }) → { stop } */
  // Bản ghi giọng nói: chỉ giữ tạm trong RAM (không lưu ổ đĩa, không gửi lên cloud).
  // Mỗi "ô" chỉ giữ bản mới nhất – bản cũ được giải phóng ngay; rời trang thì xóa hết.
  const recUrls = {};
  function recUrl(blob, slot = 'rec') { if (recUrls[slot]) URL.revokeObjectURL(recUrls[slot]); return (recUrls[slot] = URL.createObjectURL(blob)); }
  function clearRecs() { Object.keys(recUrls).forEach(k => { URL.revokeObjectURL(recUrls[k]); delete recUrls[k]; }); }
  // ---------- Whisper trên máy (dự phòng khi trình duyệt không có nhận dạng giọng nói: Firefox, app Android…) ----------
  // Mô hình mã nguồn mở whisper-tiny.en (~40 MB, tải 1 lần khi người dùng đồng ý), chạy bằng WebAssembly – âm thanh không gửi đi đâu.
  // en: whisper-tiny.en; ngôn ngữ khác: Whisper đa ngôn ngữ trên máy (≥4 GB RAM → base, còn lại tiny), tải khi người dùng đồng ý
  const whisperP = {}, WLANG = { es: 'spanish', pt: 'portuguese', fr: 'french' };
  const whisperTl = accent => (g.Target && !g.Target.isEn(accent) && g.Target.tlOfAccent(accent)) || 'en';
  const whisperModel = tl => tl === 'en' ? 'onnx-community/whisper-tiny.en' : (navigator.deviceMemory >= 4 ? 'onnx-community/whisper-base' : 'onnx-community/whisper-tiny');
  const whisperOK = () => { try { return localStorage.getItem('vb.whisper') === '1'; } catch (e) { return false; } };
  async function whisper(onProgress, tl = 'en') {
    const id = whisperModel(tl);
    if (!whisperP[id]) whisperP[id] = import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5/dist/transformers.min.js')
      .then(m => m.pipeline('automatic-speech-recognition', id, { dtype: 'q8', device: 'wasm', progress_callback: p => { if (p && p.status === 'progress' && onProgress) onProgress(p.progress); } }))
      .catch(e => { delete whisperP[id]; throw e; });
    return whisperP[id];
  }
  function recognizeWhisper(target, cb, tl = 'en') {
    const run = () => {
      const words = String(target).split(/\s+/).length, ms = cb.maxMs || Math.min(12000, Math.max(2500, 1500 + words * 600));
      let stream = null, media = null, chunks = [], stopped = false;
      const ctl = { _whisper: true, stop: () => finish(), abort: () => { stopped = true; if (media && media.state !== 'inactive') media.stop(); if (stream) stream.getTracks().forEach(t => t.stop()); } };
      const finish = () => { if (media && media.state !== 'inactive') media.stop(); };
      navigator.mediaDevices.getUserMedia(MIC).then(st => {
        stream = st; media = new MediaRecorder(st); media.ondataavailable = e => e.data.size && chunks.push(e.data);
        media.onstop = async () => {
          st.getTracks().forEach(t => t.stop()); if (stopped) return;
          const blob = new Blob(chunks, { type: media.mimeType || 'audio/webm' }), audio = recUrl(blob);
          try {
            const ac = new (g.AudioContext || g.webkitAudioContext)({ sampleRate: 16000 }), buf = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close && ac.close();
            const asr = await whisper(p => toast(t('Đang tải mô hình nhận dạng giọng nói… {p}%', { p: Math.round(p) })), tl);
            const out = await asr(boost(buf.getChannelData(0)), tl === 'en' ? undefined : { language: WLANG[tl] || tl, task: 'transcribe' }), heard = String((out && out.text) || '').replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(); // bỏ nhãn [BLANK_AUDIO], (music)…
            cb.result && cb.result({ heard, score: Math.round(similarity(heard, target) * 100), audio, alts: [heard] });
          } catch (e) { cb.error && cb.error('whisper'); }
          cb.end && cb.end();
        };
        media.start(); setTimeout(finish, ms); activeRec = ctl;
      }).catch(() => { cb.error && cb.error('not-allowed'); cb.end && cb.end(); });
      return ctl;
    };
    if (whisperOK()) return run();
    modal(`<h2 style="margin-top:0">🎙️ ${t('Bật nhận dạng giọng nói trên máy')}</h2><p class="small">${t('Trình duyệt này chưa có nhận dạng giọng nói. Lexkite có thể dùng <b>Whisper</b> (mã nguồn mở) chạy ngay trên máy của bạn: miễn phí, riêng tư – âm thanh không gửi đi đâu.')}</p><p class="small muted">${t('Cần tải mô hình khoảng 40 MB một lần (nên dùng Wi-Fi).')}</p><div class="row"><button class="btn primary" id="wOk">${t('Tải & bật')}</button><button class="btn ghost" data-close>${t('Để sau')}</button></div>`);
    const b = document.getElementById('wOk'); if (b) b.onclick = () => { try { localStorage.setItem('vb.whisper', '1'); } catch (e) { /* bỏ qua */ } closeModal(); whisper(null, tl).catch(() => {}); toast(t('Đang chuẩn bị… bấm micro lần nữa để nói')); };
    cb.end && cb.end();
    return null;
  }
  // Dịch vụ nhận dạng của trình duyệt có API nhưng không dùng được (Edge/Chromium không tới máy chủ giọng nói, chính sách chặn…)
  // → cả phiên chuyển sang Whisper trên máy (ghi âm MediaRecorder, chấm cục bộ) thay vì để nút micro báo lỗi mãi.
  const SR_DOWN = { network: 1, 'service-not-allowed': 1, 'language-not-supported': 1 };
  // Chẩn đoán "không nghe thấy": gói lười micdiag (cpack/lesson/micdiag.js), chỉ nạp khi nhận dạng kết thúc không kết quả
  const micDiag = (e, bp) => (g.MicDiag ? Promise.resolve() : g.App && App.need ? App.need('micdiag') : Promise.reject()).then(() => g.MicDiag.diag(e, bp)).catch(() => 'no-speech');
  const micStat = (c, i) => { const A = g.LKAudio; if (A && A.src) { A.src('m', c); if (c !== 'ok') A.note('mic', c + (i ? ' ' + i : '')); } }; // đếm lỗi thật → beacon vo mic_*
  let srDown = false;
  function recognize(target, accent, cb = {}) {
    const SR = g.SpeechRecognition || g.webkitSpeechRecognition, en = !g.Target || g.Target.isEn(accent), tl = whisperTl(accent), wl = en || !!WLANG[tl]; // Whisper trên máy: tiếng Anh (tiny.en) hoặc ngôn ngữ đích có trong WLANG (mô hình đa ngôn ngữ)
    const canWhisper = wl && !(g.Core && g.Core.Store.isExtension) && navigator.mediaDevices && g.MediaRecorder; // add-on: CSP không cho tải mô hình
    if (cb.whisper && en && navigator.mediaDevices && g.MediaRecorder) return recognizeWhisper(target, cb, tl); // gọi viên chọn "trên máy" (call.js)
    if (SR && en && prefs().whisperMode && whisperOK() && navigator.mediaDevices && g.MediaRecorder) return recognizeWhisper(target, cb, tl);
    if (SR && srDown && canWhisper) return recognizeWhisper(target, cb, tl);
    if (!SR) { if (!wl || g.Core && g.Core.Store.isExtension || !(navigator.mediaDevices && g.MediaRecorder)) { cb.error && cb.error('unsupported'); return null; } return recognizeWhisper(target, cb, tl); }
    if (activeRec) { const old = activeRec; activeRec = null; old._stale = true; try { old.abort(); } catch (e) { /* đã dừng */ } }
    stopSpeak();
    const r = new SR();
    activeRec = r;
    r.lang = g.Target ? g.Target.recLang(g.Target.tlOfAccent(accent), accent) : accent || 'en-GB'; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
    if (cb.setup) try { cb.setup(r); } catch (e) { /* thuộc tính mới (processLocally, phrases) chưa có */ }
    // Ghi âm giọng người học song song để nghe lại so với giọng mẫu
    // Bản ghi song song dùng micro THÔ: khử ồn/echo của HĐH mở cùng lúc có thể làm nhận dạng Chrome nghe im lặng
    let media = null, chunks = [], stream = null, audioP = null, gumErr = '', par = false;
    if (navigator.mediaDevices && g.MediaRecorder && micParallel(SR)) {
      par = true;
      navigator.mediaDevices.getUserMedia(MIC_RAW).then(st => {
        if (r._stale || r._ended) { st.getTracks().forEach(t => t.stop()); return; }
        stream = st;
        try { media = new MediaRecorder(st); media.ondataavailable = e => e.data.size && chunks.push(e.data); media.start(); } catch (e) { media = null; gumErr = 'recorder'; }
      }).catch(e => { gumErr = (e && e.name) || 'gum'; });
    }
    const finishAudio = () => audioP || (audioP = new Promise(res => {
      const done = () => { if (stream) stream.getTracks().forEach(t => t.stop()); res(chunks.length ? recUrl(new Blob(chunks, { type: (media && media.mimeType) || 'audio/webm' })) : ''); };
      if (media && media.state !== 'inactive') { media.onstop = done; try { media.stop(); } catch (e) { done(); } } else done();
    }));
    // Luôn kết thúc bằng đúng 1 tín hiệu result/error trước end: Edge kết thúc phiên nghe không báo → nút micro "chết" im lặng.
    const guard = r.continuous ? 0 : setTimeout(() => { try { r.abort(); } catch (e) { /* đã dừng */ } }, cb.maxMs || 20000);
    r.onresult = e => {
      if (r._stale) return;
      r._fin = true; micStat('ok');
      const alts = [...e.results[0]].map(a => a.transcript.trim()).filter(Boolean);
      const best = alts.map(a => ({ a, s: similarity(a, target) })).sort((x, y) => y.s - x.s)[0] || { a: '', s: 0 };
      r._resP = finishAudio().then(audio => { cb.result && cb.result({ heard: best.a, score: Math.round(best.s * 100), audio, alts }); }); // end chờ result (thứ tự result → end)
    };
    r.onerror = e => {
      if (r._stale || e.error === 'aborted' || r._fin) return;
      r._fin = true; if (e.error !== 'no-speech') micStat(e.error || 'other', e.message || '');
      if (SR_DOWN[e.error] && canWhisper) { srDown = true; r._fell = true; recognizeWhisper(target, cb, tl); return; } // Whisper tự gọi result/error/end
      if (e.error === 'no-speech') { r._fin = false; return; } // onend chẩn đoán
      cb.error && cb.error(e.error);
    };
    r.onend = () => {
      r._ended = true; clearTimeout(guard); if (activeRec === r) activeRec = null; finishAudio();
      if (r._stale || r._fell) return;
      const end = () => cb.end && cb.end();
      if (!r._fin) { // không result/error: chẩn đoán đúng nguyên nhân
        r._fin = true;
        (async () => {
          let code = gumErr || par ? await micDiag(gumErr, par && chunks.length ? finishAudio().then(() => new Blob(chunks, { type: (media && media.mimeType) || 'audio/webm' })) : null) : 'no-speech';
          if (code === 'sr-fail') { if (canWhisper) srDown = true; else code = 'no-speech'; } // lần sau sang Whisper trên máy
          micStat(code, gumErr);
          cb.error && cb.error(code);
        })().then(end, end);
        return;
      }
      if (r._resP) r._resP.then(end, end); else end();
    };
    try { r.start(); } catch (e) { clearTimeout(guard); cb.error && cb.error('busy'); return null; }
    cb.start && cb.start();
    return { stop: () => { try { r.stop(); } catch (e) { /* đã dừng */ } } };
  }
  // LX-1003: Android/iOS cấp mic cho 1 bên → không ghi âm song song với SpeechRecognition (nhận dạng chỉ nghe im lặng)
  const micParallel = SR => !(SR && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)));
  const stopRecognize = () => { if (activeRec) { activeRec._stale = true; try { activeRec.abort(); } catch (e) { /* đã dừng */ } activeRec = null; } };

  // Ảnh minh họa kèm ghi nguồn theo giấy phép Creative Commons
  // Không onclick nội tuyến (CSP add-on chặn): bấm ⓘ ghi nguồn ảnh không lật thẻ; [data-confirm] hỏi lại trước khi đi tiếp
  if (g.document && !g.__lkDeleg) {
    g.__lkDeleg = true;
    document.addEventListener('click', e => {
      if (e.target.closest && e.target.closest('.pcredit')) { e.stopPropagation(); return; }
      // "Bỏ qua tới nội dung chính": <base href="/"> làm href="#view" rời /app/ → chặn, đưa tiêu điểm vào #view (CSP: không onclick= nội tuyến)
      const sk = e.target.closest && e.target.closest('a.skip-link[href="#view"]');
      if (sk) { const v = document.getElementById('view'); if (v) { e.preventDefault(); v.focus(); } return; }
      const c = e.target.closest && e.target.closest('[data-confirm]');
      if (c && !c.__lkOk) { e.preventDefault(); e.stopPropagation(); LXDialog.confirm(c.dataset.confirm).then(ok => { if (ok) { c.__lkOk = true; try { c.click(); } finally { c.__lkOk = false; } } }); } // hộp thoại bất đồng bộ: chặn lần bấm đầu, đồng ý mới bấm lại
    }, true);
  }
  const pic = (c, cls = 'pic') => `<div class="${cls}">${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.word)}" loading="lazy" referrerpolicy="no-referrer">${c.imageCredit ? `<a class="pcredit" href="${esc(/^https?:\/\//i.test(String(c.imageCredit.link || '')) ? c.imageCredit.link : '#')}" target="_blank" rel="noopener" title="${esc(c.imageCredit.text)}">ⓘ</a>` : ''}` : esc(c.emoji || '📘')}</div>`;
  const levelChip = l => l ? `<span class="chip lv ${esc(l)}">${esc(l)}</span>` : '';
  // Từ loại lưu tiếng Việt (vd. "danh từ") → ngôn ngữ khác hiện thuật ngữ Anh chuẩn (noun, verb…)
  const VI_POS = { 'danh từ': 'noun', 'động từ': 'verb', 'tính từ': 'adjective', 'trạng từ': 'adverb', 'giới từ': 'preposition', 'liên từ': 'conjunction', 'đại từ': 'pronoun', 'thán từ': 'interjection', 'từ hạn định': 'determiner', 'cụm động từ': 'phrasal verb', 'cụm từ': 'phrase', 'thành ngữ': 'idiom', 'trợ động từ': 'auxiliary verb', 'số từ': 'number', 'mạo từ': 'article' };
  const posLabel = p => { const k = String(p || '').trim().toLowerCase(); if (!g.I18N || I18N.lang() === 'vi') return p; const x = VI_POS[k] ? I18N.t(k) : ''; return x && x !== k ? x : VI_POS[k] || p; }; // có bản dịch trong ngôn ngữ giao diện thì dùng (Adjektiv, 形容詞…), chưa có → thuật ngữ tiếng Anh
  const posChip = p => p ? `<span class="chip pos">${esc(posLabel(p))}</span>` : '';
  const masteryDots = (s, SRS) => { const m = SRS.mastery(s); return `<span class="mastery" title="${t('Mức thuộc')}">${[1, 2, 3].map(i => `<i class="${i <= m ? 'on' : ''}"></i>`).join('')}</span>`; };
  const ring = (pct, label, color) => `<div class="ring" style="--p:${Math.round(pct)};${color ? `--c:${color}` : ''}"><b>${label}</b></div>`;

  function download(blob, name) {
    if (g.VBNative && VBNative.is) return (g.LKFile ? Promise.resolve() : App.need('file')).then(() => LKFile.save(blob, name)).catch(() => { toast(t('Không tải được – thử lại sau')); return 'error'; }); // app gốc → js/lib/save-file.js
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // Ô ngữ cảnh có nút nghe cả câu (🔊 tốc độ chuẩn · 🐢 chậm) – dùng chung cho mọi bảng tra
  function ctxBox(sentence, word, extra = '') {
    if (!sentence) return '';
    return `<div class="ctx-box ${extra}"><div class="ctx-tx" data-sent="${esc(sentence)}">📌 ${highlight(sentence, word)}</div><div class="ctx-act"><button class="ctx-say" data-saysent="${esc(sentence)}" title="${t('Nghe cả câu')}" aria-label="${t('Nghe cả câu')}">🔊</button><button class="ctx-say" data-saysent="${esc(sentence)}" data-slow="1" title="${t('Nghe chậm')}" aria-label="${t('Nghe chậm')}">🐢</button></div></div>`;
  }
  if (typeof document !== 'undefined') document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-saysent]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const playing = b.classList.contains('on');
    document.querySelectorAll('.ctx-say.on').forEach(x => x.classList.remove('on'));
    if (playing) return stopSpeak();
    b.classList.add('on');
    const st = (g.App && g.App.state && g.App.state.settings) || {};
    tts(b.dataset.saysent, st.accent || 'en-GB', (b.dataset.slow || e.shiftKey) ? 0.7 : undefined, { onEnd: () => b.classList.remove('on') });
  }, true);
  // Hạn mức máy chủ (functions/api/_quota.js): mã thiết bị ngẫu nhiên (X-Lexkite-Device) · 429 { error:'quota', msg, resetAt, signIn } → câu báo
  const dev = () => { try { let d = localStorage.getItem('lk.dev'); if (!d) localStorage.setItem('lk.dev', d = [...crypto.getRandomValues(new Uint8Array(20))].map(b => (b % 36).toString(36)).join('')); return d; } catch (e) { return ''; } };
  let humanP; const human = () => humanP || (humanP = window.Human ? Promise.resolve(window.Human) : new Promise(r => { const s = document.createElement('script'); s.src = 'js/human.js'; const fin = () => { clearTimeout(to); if (!window.Human) humanP = null; r(window.Human || null); }, to = setTimeout(fin, 4000); s.onload = s.onerror = fin; document.head.appendChild(s); }));
  const quotaText = (j = {}) => { const r = j.resetAt, at = r && new Date(r).toLocaleString([], r - Date.now() > 864e5 ? { dateStyle: 'short', timeStyle: 'short' } : { timeStyle: 'short' }); return (j.msg === 'quota.daily' && at ? t('Đã hết lượt miễn phí hôm nay – mở lại lúc {time}.', { time: at }) : t('Máy chủ đang bận – thử lại sau ít phút.')) + (j.signIn ? ' ' + t('Đăng nhập để có thêm lượt.') : ''); };
  // Icon UI: 1 bộ Lucide, sprite #lk-sprite (docs/DESIGN-SYSTEM.md)
  const DIRI = /^((keyboard_)?(arrow|chevrons?|move|skip|step|navigate|corner_(up|down))_(\w*_)?(left|right|back|forward|next|before)(_ios)?|undo_?2?|redo_?2?|reply|forward|send|log_?(in|out)|(first|last)_page)$/;
  const icon = (n, cls) => { if (DIRI.test(n.replace(/-/g, '_')) && !/\bi-dir\b/.test(cls || '')) cls = ((cls || '') + ' i-dir').trim(); return `<svg class="i${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`; };
  const SKIP = '[dir=ltr],bdi,svg,script,style,textarea,input,select,pre,code,kbd,[contenteditable],[data-noicon],.material-symbols-outlined,.material-symbols-rounded,.i,.ipa,.ex,.entry-word,.ctx,.lq-item';
  const VIL = /[ăâđêôơưĂÂĐÊÔƠƯ\u1EA0-\u1EF9]/, AN = /[A-Za-z0-9]/;
  const LC = 'A-Za-z0-9\u00C0-\u024F', LAT = new RegExp(`[“"‘']?[+\\-−]?[${LC}][${LC}+\\-–−.,:;/%()&·!?~=×…'’“” ]*[${LC}%)?!.\\-”"’']`, 'g');
  const rtlFix = root => {
    const d = document; if (d.documentElement.dir !== 'rtl') return;
    root.querySelectorAll('.material-symbols-outlined:not(.i-dir),.material-symbols-rounded:not(.i-dir)').forEach(e => DIRI.test(e.textContent.trim()) && e.classList.add('i-dir'));
    const w = d.createTreeWalker(root, 4), hits = []; let n;
    while ((n = w.nextNode())) AN.test(n.nodeValue) && hits.push(n);
    for (const x of hits) {
      if (!x.parentElement || x.parentElement.closest(SKIP)) continue;
      let v = x.nodeValue; if (VIL.test(v)) continue;
      if (v.length < 60 && /\s→\s*$/.test(v)) x.nodeValue = v = v.replace(/→(\s*)$/, '←$1');
      LAT.lastIndex = 0; const m = LAT.exec(v); if (!m) continue;
      let t = x; if (m.index) t = x.splitText(m.index); if (m[0].length < t.nodeValue.length) t.splitText(m[0].length);
      const b = d.createElement('bdi'); b.dir = 'ltr'; t.before(b); b.append(t);
      const q = b.nextSibling; q && q.nodeType === 3 && AN.test(q.nodeValue) && hits.push(q);
    }
  };
  // Emoji lưu trong dữ liệu (nhiệm vụ, kế hoạch…) → icon Lucide; emoji lạ giữ nguyên. CHỈ dùng trong HTML (không toast/title/thuộc tính).
  const EMI = { '🎧': 'headphones', '📰': 'newspaper', '✍': 'pen-line', '🗣': 'message-circle', '💬': 'message-circle', '🎙': 'mic', '⚡': 'zap', '🧠': 'brain', '🧩': 'puzzle', '📝': 'file-pen', '🎯': 'target', '🔥': 'flame', '✨': 'sparkles', '🔁': 'repeat', '📅': 'calendar', '📚': 'library', '📖': 'book-open', '🏅': 'medal', '🏆': 'trophy', '⏰': 'alarm-clock', '⏳': 'hourglass', '⏱': 'timer', '🌱': 'sprout', '📶': 'signal', '✅': 'circle-check', '📈': 'trending-up', '✉': 'mail', '📐': 'ruler', '🏛': 'landmark', '💼': 'briefcase', '📄': 'file-text', '🔤': 'a-large-small', '🖥': 'monitor', '💡': 'lightbulb', '🃏': 'layers', '⭐': 'star', '🔊': 'volume-2', '🎓': 'graduation-cap', '🧳': 'luggage', '📢': 'megaphone', '📌': 'pin', '🔑': 'key-round', '🧬': 'dna', '🧷': 'paperclip', '📴': 'wifi-off', '⬇': 'download', '❌': 'circle-x', '🔒': 'lock', '🔔': 'bell', '⚙': 'settings', '🌍': 'globe', '📊': 'chart-column', '🗺': 'map', '🏁': 'flag', '🎮': 'puzzle', '🐣': 'egg', '📗': 'book-marked', '🌋': 'mountain', '💎': 'gem', '🚀': 'rocket', '💯': 'badge-check', '🦉': 'moon', '🐦': 'bird', '🏹': 'crosshair', '🎖': 'medal', '👑': 'crown', '🔎': 'search', '🧰': 'briefcase', '🧭': 'compass', '📕': 'book-x', '✏': 'pencil', '🎭': 'smile', '🚩': 'flag' };
  const glyph = (e, cls) => { e = String(e == null ? '' : e); const n = /^[a-z][a-z0-9-]*$/.test(e) ? e : EMI[e.replace(/\uFE0F/g, '')]; return n ? icon(n, cls) : e; };
  const addIcons = h => { const s = document.getElementById('lk-sprite'); if (s && h) s.insertAdjacentHTML('beforeend', h); };
  const GLYPH = { '🔊': ['volume-2', 'Nghe'], '🔉': ['volume-2', 'Nghe'], '🐢': ['turtle', 'Nghe chậm'], '⚙️': ['settings', 'Cài đặt'], '⚙': ['settings', 'Cài đặt'], '🔎': ['search', 'Tra từ'], '🔍': ['search', 'Tra từ'], '🔔': ['bell', 'Thông báo'], '🎙️': ['mic'], '🎙': ['mic'], '✕': ['x', 'Đóng', 1], '×': ['x', 'Đóng', 1], '✖': ['x', 'Đóng', 1], '←': ['arrow-left', 0, 0, 1], '‹': ['chevron-left', 0, 1, 1], '›': ['chevron-right', 0, 1, 1] }; // [icon, nhãn, chỉ khi đứng 1 mình, lật RTL]
  for (const k in EMI) { if (!GLYPH[k]) GLYPH[k] = [EMI[k]]; if (!GLYPH[k + '\uFE0F']) GLYPH[k + '\uFE0F'] = [EMI[k]]; } // emoji đầu nút/liên kết/tiêu đề → icon Lucide (tự vẽ lại khi DOM đổi)
  const GRE = new RegExp('^(\\s*)(' + Object.keys(GLYPH).sort((a, b) => b.length - a.length).join('|') + ')(?=\\s|$)\\s*', 'u');
  const PAINT = 'button, a, .ctx-say, .fi-btn, summary, h1, h2, h3, .set-h';
  const ICON_NODE = Object.create(null);
  const paintEl = el => {
    if (el.closest('[data-noicon], #lk-sprite, svg')) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, hit;
    while ((n = w.nextNode())) { if (/\S/.test(n.nodeValue)) { hit = n; break; } }
    if (!hit) return;
    const m = hit.nodeValue.match(GRE); if (!m) return;
    const [ic, lab, solo, dir] = GLYPH[m[2]], rest = hit.nodeValue.slice(m[0].length);
    if (solo && (rest.trim() || el.textContent.trim() !== m[2])) return;
    const only = !el.textContent.replace(m[2], '').trim();
    const name = el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('aria-labelledby');
    if (only && !name) { if (!lab) return; el.setAttribute('aria-label', g.t ? g.t(lab) : lab); }
    const k = ic + (dir ? '|d' : ''); let proto = ICON_NODE[k];
    if (!proto) { const t0 = document.createElement('template'); t0.innerHTML = icon(ic, dir ? 'i-dir' : ''); proto = ICON_NODE[k] = t0.content.firstChild; } // phân tích HTML 1 lần/icon rồi nhân bản (mỗi lần innerHTML = 1 lượt parser → tác vụ dài khi vẽ bản đồ #/path, TBT mobile)
    hit.nodeValue = m[1] + (rest && !/^\s/.test(rest) ? ' ' : '') + rest;
    if (!hit.nodeValue.trim()) hit.nodeValue = '';
    hit.parentNode.insertBefore(proto.cloneNode(true), hit);
    el.classList.add('has-i');
  };
  const paint = root => {
    if (!root || root.nodeType !== 1 || !document.getElementById('lk-sprite')) return;
    rtlFix(root);
    if (root.matches(PAINT)) paintEl(root);
    root.querySelectorAll(PAINT).forEach(paintEl);
  };
  if (typeof document !== 'undefined' && g.MutationObserver) {
    const start = () => {
      if (!document.getElementById('lk-sprite')) return;
      paint(document.body);
      new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') { const p = m.target.parentElement, b = p && p.closest(PAINT); if (b) paintEl(b); continue; } for (const n of m.addedNodes) { if (n.nodeType === 1) { if (n.tagName !== 'svg') { paint(n); const b = n.parentElement && n.parentElement.closest(PAINT); if (b) paintEl(b); } } else if (n.nodeType === 3 && n.parentElement) { const b = n.parentElement.closest(PAINT); if (b) paintEl(b); } } } }).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
  // Khung chờ dùng chung (thay chữ "Đang tải…" trơn): giữ bố cục → không nhảy trang khi nội dung về; trình đọc màn hình nghe nhãn
  const skel = (label, n = 3) => `<div class="card skel-block" role="status" aria-busy="true"><span class="sr-only">${label}</span><div class="skel skel-h"></div>${'<div class="skel skel-l"></div>'.repeat(n)}</div>`;
  const skelPage = (label, n = 4) => `<div class="skel-page" role="status" aria-busy="true"><span class="sr-only">${label}</span><div class="skel skel-h"></div><div class="skel skel-l"></div><div class="skel-grid">${'<div class="skel skel-card"></div>'.repeat(n)}</div></div>`;
  // Nút loa + IPA dùng chung cho mọi nội dung tiếng Anh (cùng mẫu nút với study/phrases/app: .icon-btn.sm 🔊).
  // Từ/cụm ngắn → data-speak (giọng người thật/Kokoro, rồi giọng máy) · câu → data-speak-text. Nhãn đọc màn hình: app.js tự gắn.
  const sayBtn = (text, o = {}) => { const s = String(text || '').trim(); if (!s) return ''; return `<button type="button" class="icon-btn sm${o.cls ? ' ' + o.cls : ''}" ${s.split(/\s+/).length > 3 || /[.!?]$/.test(s) ? 'data-speak-text' : 'data-speak'}="${esc(s)}">🔊</button>`; };
  // Hư từ: dạng YẾU (cách nói thật trong câu) trước, dạng MẠNH (đọc riêng/nhấn mạnh – bản ghi từ đơn đọc dạng này) sau.
  // [yếu UK, yếu US, câu mẫu nghe dạng yếu, từ loại KHÔNG dùng dạng yếu]. Nguồn: Cambridge Dictionary, Longman Pronunciation Dictionary (Wells),
  // Wikipedia "Weak and strong forms in English" (CC BY-SA). CI: scripts/lexicon/ipa-audit.mjs – docs/LEXICON.md § Kiểm IPA.
  /* LK_WEAK-START */
  const WEAK = {
    a: ['ə', 'ə', 'I have a cat.'], an: ['ən', 'ən', 'I ate an egg.'], the: ['ðə', 'ðə', 'Close the door.'], and: ['ənd', 'ənd', 'Fish and chips.'],
    but: ['bət', 'bət', 'Small but nice.'], or: ['ə', 'ər', 'Tea or coffee?'], as: ['əz', 'əz', 'As soon as possible.'], than: ['ðən', 'ðən', 'Older than me.'],
    that: ['ðət', 'ðət', 'I know that you are right.', 'det|pron|adv'], of: ['əv', 'əv', 'A cup of tea.'], to: ['tə', 'tə', 'I want to go.'], for: ['fə', 'fər', 'This is for you.'],
    from: ['frəm', 'frəm', 'I am from Hanoi.'], at: ['ət', 'ət', 'Meet me at noon.'], can: ['kən', 'kən', 'I can swim.', 'n'], could: ['kəd', 'kəd', 'Could you help me?'],
    would: ['wəd', 'wəd', 'I would like some tea.'], should: ['ʃəd', 'ʃəd', 'You should go.'], must: ['məst', 'məst', 'You must try it.', 'n'], shall: ['ʃəl', 'ʃəl', 'Shall we go?'],
    will: ['wəl', 'wəl', 'It will rain.', 'n'], am: ['əm', 'əm', 'I am fine.'], are: ['ə', 'ər', 'They are here.'], was: ['wəz', 'wəz', 'It was late.'], were: ['wə', 'wər', 'They were tired.'],
    been: ['bɪn', 'bɪn', 'Where have you been?'], have: ['həv', 'həv', 'What have you done?'], has: ['həz', 'həz', 'She has gone home.'], had: ['həd', 'həd', 'We had left.'],
    do: ['də', 'də', 'Do you like it?'], does: ['dəz', 'dəz', 'Does he know?'], some: ['səm', 'səm', 'Have some tea.', 'pron'], them: ['ðəm', 'ðəm', 'Call them now.'],
    us: ['əs', 'əs', 'Tell us more.'], him: ['ɪm', 'ɪm', 'Ask him later.'], her: ['hə', 'hər', 'Give her the key.'], his: ['ɪz', 'ɪz', 'I like his car.'],
    you: ['jə', 'jə', 'See you later.'], your: ['jə', 'jər', 'Wash your hands.']
  };
  /* LK_WEAK-END */
  const accOf = a => (a === 'en-US' || a === 'US' ? 'en-US' : a === 'en-GB' || a === 'UK' ? 'en-GB' : prefs().accent === 'en-US' ? 'en-US' : 'en-GB');
  const bare = s => String(s || '').trim().replace(/^\/|\/$/g, '');
  // IPA từ dữ liệu trong máy (kho từ → thẻ người học → Lex) THEO GIỌNG đang phát (en-US → ipaUS, trống = Anh); thiếu → ''
  function ipaOf(word, accent) {
    const k = String(word || '').trim().toLowerCase(); if (!k) return '';
    const pick = x => (x && x.ipa ? (accOf(accent) === 'en-US' && x.ipaUS ? x.ipaUS : x.ipa) : '');
    const D = g.IELTS_DATA && g.IELTS_DATA.INDEX && g.IELTS_DATA.INDEX[k]; if (D && D.ipa) return pick(D);
    const c = g.App && g.App.state && g.App.state.cards && g.App.state.cards[k]; if (c && c.ipa) return pick(c);
    try { const lx = g.Lex && g.Lex.peek && g.Lex.peek(k); if (lx && lx.ipa && String(lx.word || k).toLowerCase() === k) return pick(lx); } catch (e) { /* Lex chưa tải */ }
    return '';
  }
  // Dạng yếu của hư từ theo giọng: { weak, strong, ex } hoặc null (không phải hư từ / từ loại không có dạng yếu / yếu = mạnh)
  function weakOf(word, strong, accent, pos) {
    const w = String(word || '').trim(), x = Object.prototype.hasOwnProperty.call(WEAK, w) ? WEAK[w] : null; if (!x) return null; // phân biệt hoa/thường: "US" ≠ "us"
    if (pos && x[3] && x[3].split('|').includes(String(pos).toLowerCase().replace(/^(noun)$/, 'n').replace(/^(pronoun)$/, 'pron').replace(/^(determiner)$/, 'det').replace(/^(adverb)$/, 'adv'))) return null;
    const wk = x[accOf(accent) === 'en-US' ? 1 : 0], st = bare(strong);
    return st && st.replace(/[ˈˌː]/g, '') === wk.replace(/ː/g, '') ? null : { weak: '/' + wk + '/', strong: st ? '/' + st + '/' : '', ex: x[2] };
  }
  // Markup IPA cho MỘT giọng (khớp nút loa). e = {word, ipa, ipaUS, pos} hoặc chữ (tra ipaOf). Hư từ: "/əv/ dạng yếu 🔊 · dạng mạnh /ɒv/"
  function ipaHtml(e, accent, o = {}) {
    const ent = typeof e === 'string' ? { word: e } : (e || {}), w = String(ent.word || '').trim(); if (!w) return '';
    const acc = accOf(accent), p = ent.ipa ? (acc === 'en-US' && ent.ipaUS ? ent.ipaUS : ent.ipa) : ipaOf(w, acc), cls = o.cls || 'ipa';
    const wk = weakOf(w, p, acc, ent.pos);
    if (!wk) return p ? `<span class="${cls}" translate="no">${esc(p)}</span>` : '';
    const T = g.t || (s => s);
    return `<span class="${cls}" translate="no">${esc(wk.weak)}</span> <span class="small muted ipa-wk">${T('dạng yếu')}</span>${o.noEx ? '' : ` <button type="button" class="icon-btn sm" data-speak-text="${esc(wk.ex)}" title="${esc(wk.ex)}" aria-label="${esc(T('Nghe dạng yếu trong câu: {s}', { s: wk.ex }))}">🔊</button>`}${wk.strong ? ` <span class="small muted ipa-st">· ${T('dạng mạnh')} <span class="ipa" translate="no">${esc(wk.strong)}</span></span>` : ''}`;
  }
  // Thứ tự 2 giọng: giọng đã chọn (Cài đặt) trước; chưa chọn → theo kỳ thi (IELTS → UK; TOEIC/TOEFL/giao tiếp → US)
  const accOrder = () => { const s = prefs(), ex = String(s.exam || (s.goal && s.goal.exam) || ''); const us = s.accentPicked ? s.accent === 'en-US' : /^ielts/.test(ex) ? false : true; return us ? ['en-US', 'en-GB'] : ['en-GB', 'en-US']; };
  // Khối phát âm 2 giọng kiểu Cambridge/Oxford: "UK /ɒv/ 🔊 · US /ʌv/ 🔊" – mỗi loa phát ĐÚNG giọng của nhãn, IPA khớp bản ghi.
  // Hai giọng cùng IPA → 1 IPA + 2 loa. Hư từ: dạng yếu trước trong từng giọng "UK /əv/ (dạng mạnh /ɒv/)" + 1 nút câu mẫu cuối khối.
  function pronHtml(e, o = {}) {
    const ent = typeof e === 'string' ? { word: e } : (e || {}), w = String(ent.word || '').trim(); if (!w) return '';
    const T = g.t || (s => s), ord = o.order || accOrder(), LB = { 'en-GB': 'UK', 'en-US': 'US' }, AR = { 'en-GB': 'Nghe giọng Anh–Anh', 'en-US': 'Nghe giọng Anh–Mỹ' };
    const ipa = a => (ent.ipa ? (a === 'en-US' && ent.ipaUS ? ent.ipaUS : ent.ipa) : ipaOf(w, a));
    const one = a => { const p = ipa(a); if (!p) return ''; const wk = weakOf(w, p, a, ent.pos); return wk ? `<span class="ipa" translate="no">${esc(wk.weak)}</span>${wk.strong ? ` <span class="small muted ipa-st">(${T('dạng mạnh')} <span class="ipa" translate="no">${esc(wk.strong)}</span>)</span>` : ''}` : `<span class="ipa" translate="no">${esc(p)}</span>`; };
    const btn = a => `<button type="button" class="icon-btn sm" data-speak="${esc(w)}" data-accent="${a}" data-url="${esc(audioFor(ent, a))}" aria-label="${esc(T(AR[a]))}">🔊</button>`;
    const lab = a => `<b class="small pron-lb">${LB[a]}</b>`;
    const [a1, a2] = ord, h1 = one(a1), h2 = one(a2); if (!h1 && !h2) return `<span class="pron2">${lab(a1)} ${btn(a1)} ${lab(a2)} ${btn(a2)}</span>`; // chưa có IPA (đang tra) → vẫn nghe được 2 giọng
    const wk = weakOf(w, ipa(ord[0]), ord[0], ent.pos);
    const ex = wk && !o.noEx ? ` <span class="small muted ipa-wk">· ${T('dạng yếu')}</span> <button type="button" class="icon-btn sm" data-speak-text="${esc(wk.ex)}" title="${esc(wk.ex)}" aria-label="${esc(T('Nghe dạng yếu trong câu: {s}', { s: wk.ex }))}">🔊</button>` : '';
    const same = !h1 || !h2 || h1 === h2;
    // o.pills: mỗi giọng là 1 span con (viên .pron của trang từ điển), không bọc ngoài
    if (o.pills) return same ? `<span>${h1 || h2} ${lab(a1)} ${btn(a1)} ${lab(a2)} ${btn(a2)}</span>${ex ? `<span>${ex}</span>` : ''}` : `<span>${lab(a1)} ${h1} ${btn(a1)}</span><span>${lab(a2)} ${h2} ${btn(a2)}</span>${ex ? `<span>${ex}</span>` : ''}`;
    const body = same ? `${h1 || h2} ${lab(a1)} ${btn(a1)} ${lab(a2)} ${btn(a2)}` : `<span class="pron-acc">${lab(a1)} ${h1} ${btn(a1)}</span> <span class="pron-acc">${lab(a2)} ${h2} ${btn(a2)}</span>`;
    return `<span class="pron2">${body}${ex}</span>`;
  }
  // Bản ghi người thật ĐÚNG giọng (audio có thể là bản -us khi thiếu bản Anh) – sai giọng → '' (speak dùng Kokoro/máy)
  const audioFor = (e, accent) => { const a = (e && e.audio) || '', us = /-us\.mp3$/i.test(a); return accOf(accent) === 'en-US' ? (e && e.audioUS) || (us ? a : '') : us ? '' : a; };
  const ipaTag = (word, accent) => { const w = String(word || '').trim(); if (!w || w.split(/\s+/).length > 3) return ''; const p = ipaOf(w, accent); return p ? ipaHtml({ word: w, ipa: p }, accent, { cls: 'ipa small', noEx: true }) : `<span class="ipa small" translate="no" data-ipa-lazy="${esc(w)}"></span>`; };
  // Điền IPA còn thiếu: chỉ khi trang đã có Dict (không tự tải gói từ điển), mỗi từ 1 lần (Dict.quick có bộ nhớ đệm)
  function fillIpa(root = document) {
    const els = [...root.querySelectorAll('[data-ipa-lazy]')]; if (!els.length || !(g.Dict && g.Dict.quick)) return;
    for (const el of els) { const w = el.dataset.ipaLazy; el.removeAttribute('data-ipa-lazy'); g.Dict.quick(w).then(e => { if (g.Dict.asForm) e = g.Dict.asForm(e, w); if (e && e.ipa) el.textContent = accOf() === 'en-US' && e.ipaUS ? e.ipaUS : e.ipa; }).catch(() => {}); }
  }
  // Dự phòng: nút loa sinh sau (phản hồi bài tập, khung bật lên…) chưa được App.bindCommon gắn onclick → vẫn đọc được
  if (typeof document !== 'undefined') document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-speak],[data-speak-text]'); if (!b || b.onclick || e.defaultPrevented) return;
    e.preventDefault(); const st = prefs();
    if (b.dataset.speak != null) speak(b.dataset.speak, b.dataset.accent || st.accent, b.dataset.url || ''); else speak(b.dataset.speakText, st.accent);
  });
  // Vé người thật (docs/HUMAN.md): lượt thường không chờ; again (403 human) → chờ vé rồi thử lại
  async function humanHdr(h, again) {
    const H = window.Human;
    if (again) { const X = await human(); if (X) { await X.ticket(true); X.headers(h); } } else if (H) { if (!H.headers(h)['X-Lexkite-Human']) H.ticket().catch(() => {}); } else human().then(x => x && x.ticket()).catch(() => {});
    return h;
  }

  // ♿ prefers-reduced-motion: cuộn "mượt" do JS gọi (scrollIntoView/scrollTo/scrollBy với behavior:'smooth') → nhảy thẳng.
  // CSS không chặn được behavior:'smooth' truyền từ JS và trình duyệt không tự bỏ; chặn ở MỘT chỗ thay vì sửa từng lời gọi (kể cả gói tải lười sau này).
  function calmScroll(w) {
    let mq = null; try { mq = w.matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { return false; }
    const fix = o => (o && typeof o === 'object' && o.behavior === 'smooth' && mq && mq.matches ? { ...o, behavior: 'auto' } : o);
    const EP = w.Element && w.Element.prototype;
    for (const [P, k] of [[EP, 'scrollIntoView'], [EP, 'scrollTo'], [EP, 'scrollBy'], [w, 'scrollTo'], [w, 'scrollBy']]) {
      const f = P && P[k]; if (typeof f !== 'function' || f.lkCalm) continue;
      P[k] = function (a, ...r) { return f.call(this, fix(a), ...r); }; P[k].lkCalm = true;
    }
    return true;
  }
  if (g.document && g.matchMedia) calmScroll(g);

  g.UI = { confirm: (m, o) => g.LXDialog.confirm(m, o), prompt: (m, d, o) => g.LXDialog.prompt(m, d, o), alert: (m, o) => g.LXDialog.alert(m, o), calmScroll, whisperModel, sayBtn, ipaOf, ipaTag, ipaHtml, pronHtml, accOrder, weakOf, WEAK, audioFor, fillIpa, icon, glyph, addIcons, paintIcons: paint, skel, skelPage, dev, human, humanHdr, quotaText, quota: j => { toast(quotaText(j), 6000); if (g.Ads && g.Ads.quota) g.Ads.quota(j); }, ctxBox, recUrl, clearRecs, $, $$, esc, shuffle, wordRegex, highlight, cloze, clozeAnswer, similarity, toast, modal, closeModal, xpFloat, speak, tts, ttsClean, stopSpeak, recognize, micParallel, MIC, stopRecognize, recErrorText, whisperWarm: p => whisper(p), voicesFor, pickVoice, splitSentences, pic, levelChip, posChip, posLabel, masteryDots, ring, download };
})(typeof self !== 'undefined' ? self : this);
