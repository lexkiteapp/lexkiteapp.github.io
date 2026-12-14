/* 📥 Gói nghe offline – phần tải lười của LKAudio.offline (web/js/audio.js), chỉ nạp khi người dùng bật/xem trong Cài đặt hoặc gói đang bật.
 * Service worker (web/sw.js, cache 'lk-offline') làm việc tải: ~3000 từ thông dụng (/data/offline-pack.json) + audio bài đang học. */
(function (g) {
  'use strict';
  const KEY = 'lk.offline';
  const post = (msg, ms = 4000) => new Promise(res => {
    const sw = navigator.serviceWorker; if (!sw || !sw.controller) return res(null);
    const ch = new MessageChannel(), t = setTimeout(() => res(null), ms); ch.port1.onmessage = e => { clearTimeout(t); res(e.data); };
    try { sw.controller.postMessage(Object.assign({ type: 'lk-offline' }, msg), [ch.port2]); } catch (e) { clearTimeout(t); res(null); }
  });
  const voiceOf = accent => (accent === 'en-US' ? 'af_heart' : 'bf_emma');
  const accentNow = () => ((g.App && g.App.state && g.App.state.settings) || {}).accent;
  /** URL audio của 1 bài (mục bài học/truyện): khóa 'word' → audio/w giọng người học; câu → audio/l các giọng đã có file (LISTEN_AUDIO) */
  function urlsFor(items, accent) {
    const out = new Set(), wv = voiceOf(accent), lv = new Set([wv, 'af_heart', 'bf_emma'].concat(g.Chars ? g.Chars.ids.map(g.Chars.voice) : []));
    const W = k => g.audioUrls(k, 'w')[0], L = k => g.audioUrls(k)[0];
    const walk = (x, key, d) => {
      if (d > 6 || out.size > 400 || x == null) return;
      if (typeof x === 'string') {
        const s = x.trim();
        if (key === 'word' && /^[a-z][a-z' -]{0,40}$/i.test(s)) out.add(W(g.LKAudio.fnv36(wv + '|' + s + '|s3')));
        else if (/\s/.test(s) && s.length <= 220 && g.KVoice && g.LISTEN_AUDIO) for (const v of lv) { const k = g.KVoice.lineKey(v, s); if (g.LISTEN_AUDIO.has(k)) out.add(L(k)); }
        return;
      }
      if (Array.isArray(x)) x.forEach(y => walk(y, key, d + 1));
      else if (typeof x === 'object') for (const k of Object.keys(x)) walk(x[k], k, d + 1);
    };
    if (g.audioUrls) walk(items, '', 0);
    return [...out];
  }
  // 🌙 Phiên ngoại tuyến (D13, docs/plans/dispatch-queue.md): file của phiên HÔM NAY + NGÀY MAI → SW cất vào 'lk-sess' (web/sw.js sessRun, ≤ 6 MB).
  // Gọi từ audio.js 1 lần/ngày khi có mạng không phải di động/tiết kiệm dữ liệu; ở đây chặn thêm: còn < 50 MB chỗ lưu → bỏ (không vượt hạn mức).
  const DAY = 864e5, FREE_MIN = 50 * 1048576;
  async function sessionUrls(accent) {
    const A = g.App, st = A && A.state, C = g.Core && g.Core.Cards; if (!st || !st.cards || !C || !A.sessFiles) return [];
    const end = new Date(); end.setHours(23, 59, 59, 999); const until = +end + DAY;
    const due = Object.values(st.cards).filter(c => c && c.srs && (c.srs.reps > 0 || c.srs.last) && c.srs.due <= until && c.vi).sort((a, b) => a.srs.due - b.srs.due).slice(0, 300);
    const fresh = C.newToday(st.cards, Object.assign({}, st.settings, { dailyNew: 2 * ((st.settings && st.settings.dailyNew) || 10) }), {});
    const cards = due.concat(fresh), files = await A.sessFiles().catch(() => []);
    const audio = urlsFor(cards.map(c => ({ word: c.word })), accent);
    const V = g.VImg, imgs = V && V.enabled && V.enabled() ? (await Promise.all(cards.slice(0, 120).map(c => V.get(c.word, c.pos).catch(() => null)))).filter(Boolean).map(x => x.avif || x.url) : [];
    const base = (g.document && document.baseURI) || location.href; // <base href> = gốc site (app ở /app/, tài nguyên ở /)
    return files.map(f => new URL(f, base).href).concat(audio, imgs);
  }
  async function session(accent) {
    try { const e = navigator.storage && navigator.storage.estimate && await navigator.storage.estimate(); if (e && e.quota && e.quota - (e.usage || 0) < FREE_MIN) return { skip: 'quota' }; } catch (e) { /* bỏ qua */ }
    const urls = await sessionUrls(accent || accentNow()); if (!urls.length) return null;
    return post({ op: 'session', urls }, 120000);
  }
  const M = g.LKOffline = {
    urlsFor, session, sessionUrls,
    async enable(accent) {
      try { localStorage.setItem(KEY, '1'); } catch (e) { /* bỏ qua */ }
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* bỏ qua */ } // xin giữ dữ liệu (không bị trình duyệt dọn khi đầy)
      return post({ op: 'start', voice: voiceOf(accent || accentNow()), base: (g.AUDIO_BASES || [])[0] });
    },
    async disable() { try { localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ } return post({ op: 'clear' }); },
    status: () => post({ op: 'status' }),
    lesson: (items, accent) => { const u = urlsFor(items, accent || accentNow()); return u.length ? post({ op: 'add', urls: u }) : Promise.resolve(null); },
    resume: () => M.status().then(st => (st && !st.complete && !st.full && !st.running ? M.enable() : st)),
  };
})(self);
