/* TPhoto – phần SỐNG của giáo viên ảnh: LessonTeacher.mount (bài học, kết bài, Call) đổi biểu cảm theo trạng thái + clip trạng thái trong bài học.
 * Nạp ngay sau cpack/teacher/photo.js (cờ, ảnh, Chars.*) trong gói 'lesson' và 'call'; màn khác không tải tệp này. docs/CHARACTERS.md §Giáo viên ảnh. */
(function (g) {
  const T = g.TPhoto; if (!T || T.mount) return;
  const D = g.document, { on, person, role, voiceOf, POSE, url, ex, img, cfg, OFF, ls, init } = T;
  // tải trước đúng 1 ảnh (neutral nhỏ của người đang chọn); biểu cảm khác tải lười khi cần (đệm trong bộ nhớ, giải mã xong mới đổi → không nháy)
  const saveData = () => { try { const c = navigator.connection; return !!(c && (c.saveData || /2g/.test(c.effectiveType || ''))); } catch (e) { return false; } };
  const cache = {}, fetchImg = (p, e) => { const k = p + '/' + ex(p, e); if (cache[k]) return cache[k]; const n = new Image(); n.decoding = 'async'; n.srcset = `${url(p, e, 320)} 1x, ${url(p, e, 640)} 2x`; n.src = url(p, e, 320); return (cache[k] = new Promise(r => { n.onload = n.onerror = () => r(n); if (n.decode) n.decode().then(() => r(n), () => {}); })); };
  // ── clip trạng thái (CI ft-pilot, footage Muse): MP4 opaque ghép sẵn trên nền bài học sáng/tối, căn đúng khung ảnh tĩnh CÙNG biểu cảm → đổi ảnh ↔ clip không nhảy.
  //    neutral = idle (FT001/FT021) · attentive = đang nghe (Emma FT002; James FT022 không đạt – mở đầu mắt nhắm – giữ ảnh tĩnh) · think = suy nghĩ/giải thích (FT006/FT026);
  //    lô 2B – clip MỘT LẦN (ONCE): warm = trả lời đúng (FT004/FT024) · radiant = khích lệ thử lại khi sai liền ≥ 2 (FT005/FT025): phát một lần rồi GIỮ khung cuối
  //    (mắt mở) tới khi trạng thái đổi; không bắt đầu được trong 0,7 s (chưa tải) → lần này giữ ảnh tĩnh, file vẫn vào bộ đệm cho lần sau; biểu cảm khác = ảnh tĩnh.
  //    lô chào – hello = vẫy chào MỘT LẦN khi vào bài (FT009 Emma greeting / FT029 James wave): thay idle/nói/nghe lúc mở bài; hết clip, trễ 0,7 s
  //    hoặc có phản hồi đúng/sai → về trạng thái thường; ≤ 1 lần / 10 phút; không ở màn mốc/kết bài.
  //    lô 3 – speak = đang nói (LOOP, FT003/FT023) · attentive James = đang nghe (LOOP, FT034 gật đầu nghe; thay FT022) · ONCE: surprise = mốc (FT007/FT027),
  //    thumbs = đúng liền ≥ 3 / vỗ tay (FT019/FT039), fist = kết bài (FT020/FT040 vỗ tay khen; FT008/FT028 cười nhắm mắt tới hết – không đạt).
  //    Mọi khung của clip lặp + khung đầu/cuối của clip một lần đều mở mắt (cắt/ping-pong đoạn mở mắt).
  //    Chỉ khi: cờ tphoto on + cfg tmotion≠'0' (tắt khẩn; lk.tmotion '0'/'1' ép) + không tiết kiệm dữ liệu/2g + không giảm chuyển động.
  //    Nạp lười (thấy + rảnh), MỘT <video>/trang (đổi src theo trạng thái), clip chỉ tải khi trạng thái đó xuất hiện + tối đa 1 clip đoán trước (attentive) khi mạng 4g; dừng khi ẩn tab.
  const MOT = { // mỗi người một khối, nhóm trạng thái theo lô (gen-guard: không nối dài registry một dòng)
    emma: {
      neutral: 'idle', attentive: 'attentive', think: 'think', warm: 'correct', radiant: 'try', hello: 'hello',
      speak: 'speak', surprise: 'surprise', thumbs: 'thumbs', fist: 'fist',
    },
    james: {
      neutral: 'idle', think: 'think', warm: 'correct', radiant: 'try', hello: 'hello',
      attentive: 'attentive', speak: 'speak', surprise: 'surprise', thumbs: 'thumbs', fist: 'fist',
    },
  };
  const ONCE = { correct: 1, try: 1, hello: 1, surprise: 1, thumbs: 1, fist: 1 }, LATE = 700, HI_GAP = 6e5; // chào: tối đa 1 lần / 10 phút (khung bài dựng lại theo dạng câu → không chào lại)
  let hiAt = -1e9;
  const fast = () => { try { const c = navigator.connection; return !!(c && c.effectiveType === '4g' && !c.saveData); } catch (e) { return false; } };
  const calm = () => { try { return g.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const dark = () => { const t = D.documentElement.getAttribute('data-theme'); try { return t === 'dark' || (!t && g.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return t === 'dark'; } };
  const CDN = () => { try { return g.Capacitor && g.Capacitor.isNativePlatform && g.Capacitor.isNativePlatform() ? 'https://lexkite.com/' : ''; } catch (e) { return ''; } }; // app gốc: clip không đóng trong .aab/.ipa (build-mobile.sh) → tải từ web; lỗi → drop() giữ ảnh tĩnh
  const motion = p => { try { const f = ls.get('lk.tmotion'); if (f === '0' || !MOT[p] || saveData() || calm()) return false; return f === '1' || (!OFF() && cfg().tmotion !== '0'); } catch (e) { return false; } };
  let live = null;
  const stateVid = (el, rig, p, im, done) => { // done(): clip chào hết/trễ → người gắn bỏ yêu cầu chào
    let v = null, st = 'idle', want = true, ready = false, th = '', io = null, mo = null, mq = null, ro = null, pre = 0, armed = false, pok = false, last = '', fin = false, late = false, go1 = false, lt = 0;
    // hình học = đúng ảnh tĩnh của ngữ cảnh (sân khấu: contain đáy · .lsn-ask/.lsn-duo: rộng 172 %, top -2 %…) → clip trùng khít ảnh, không phải chép từng bộ chọn CSS
    const fit = () => { if (!v) return; const c = g.getComputedStyle(im); for (const k of ['left', 'top', 'width', 'height', 'objectFit', 'objectPosition', 'transform']) v.style[k] = c[k]; v.style.right = v.style.bottom = 'auto'; };
    const base = () => `${CDN()}cpack/teacher/motion/${p}-${st}-${(th = dark() ? 'dark' : 'light')}`;
    const show = () => { const s = want && !late && (ready || pok) && !D.hidden; if (s) fit(); rig.classList.toggle('mv', s); if (!v) return; if (!s) { v.pause(); return; } if (fin) return; const pr = v.play(); if (pr && pr.catch) pr.catch(() => { ready = pok = false; rig.classList.remove('mv'); }); }; // tự phát bị chặn → giữ ảnh tĩnh
    const drop = () => { rig.classList.remove('mv'); ready = pok = false; if (!v) return; v.pause(); v.removeAttribute('src'); try { v.load(); } catch (e) { /* bỏ qua */ } v.remove(); if (live === v) live = null; v = null; };
    // đoán trước đúng 1 clip (attentive – trạng thái kế hay gặp nhất sau idle) khi mạng 4g: <link rel=prefetch> ưu tiên thấp, bộ đệm HTTP; không bao giờ khi tiết kiệm dữ liệu
    const guess = () => { if (pre || st !== 'idle' || !MOT[p].attentive || !fast()) return; pre = 1; try { const l = D.createElement('link'); l.rel = 'prefetch'; l.as = 'video'; l.href = `${CDN()}cpack/teacher/motion/${p}-attentive-${th}.mp4`; D.head.appendChild(l); } catch (e) { /* bỏ qua */ } };
    // poster (khung 0 của clip, căn theo ảnh neutral) hiện NGAY khi giải mã xong → trạng thái có clip không bao giờ lộ ảnh tĩnh khác tư thế (think tĩnh có tay, clip thì không)
    const src = () => { const b = base(), my = v; ready = pok = false; v.loop = !ONCE[st]; const pi = new Image(); pi.onload = () => { if (v === my && v.poster.endsWith(b + '.webp')) { pok = true; show(); } }; pi.src = b + '.webp'; v.poster = b + '.webp'; v.src = b + '.mp4'; v.addEventListener('canplaythrough', () => { if (v !== my || !v.src.endsWith(b + '.mp4')) return; ready = true; show(); guess(); }, { once: true }); };
    const load = () => {
      armed = true; if (v || live || !want || !el.isConnected) return; // trạng thái hiện tại không có clip → chưa tạo decoder, chờ want()
      live = v = D.createElement('video'); v.className = 'tph-vid'; v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true;
      v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.addEventListener('error', drop);
      v.addEventListener('playing', () => { if (v && v.currentSrc.indexOf(`-${st}-`) > 0) go1 = true; }); v.addEventListener('ended', () => { if (!ONCE[st]) return; fin = true; if (st === 'hello' && done) done(); }); // ONCE: hết clip → khung cuối đứng yên, không phát lại
      rig.appendChild(v); fit(); src();
      if (g.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(rig); }
    };
    const re = () => { if (v && th !== (dark() ? 'dark' : 'light')) { rig.classList.remove('mv'); src(); } };
    D.addEventListener('visibilitychange', show);
    try { mo = new MutationObserver(re); mo.observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); mq = g.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', re); else if (mq.addListener) mq.addListener(re); } catch (e) { /* bỏ qua */ }
    const go = () => (g.requestIdleCallback ? g.requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 300));
    if (g.IntersectionObserver) { io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); go(); } }); io.observe(el); } else go();
    // want(biểu cảm đang vẽ): có clip cho biểu cảm đó → phát (đổi src nếu khác, ảnh tĩnh giữ chỗ tới khi clip sẵn sàng); không có → ẩn clip, về ảnh tĩnh
    // ONCE: mỗi lần VÀO trạng thái (biểu cảm đổi) → phát lại từ đầu; chưa phát được sau LATE ms → bỏ lượt này (ảnh tĩnh), không giật giữa chừng
    const once = s => { fin = late = go1 = false; clearTimeout(lt); if (v && st === s) { try { v.currentTime = 0; } catch (e) { /* chưa có dữ liệu */ } } lt = setTimeout(() => { if (ONCE[st] && !go1) { late = true; show(); if (st === 'hello' && done) done(); } }, LATE); };
    return { want(n) { const s = MOT[p][n], fresh = n !== last; last = n; want = !!s; if (fresh) { clearTimeout(lt); fin = late = false; if (s && ONCE[s]) once(s); } if (s && s !== st) { st = s; rig.classList.remove('mv'); if (v) src(); } if (s && !v && armed) load(); show(); }, kill() { clearTimeout(lt); drop(); if (ro) ro.disconnect(); if (io) io.disconnect(); if (mo) mo.disconnect(); if (mq) { try { if (mq.removeEventListener) mq.removeEventListener('change', re); else if (mq.removeListener) mq.removeListener(re); } catch (e) { /* Safari cũ */ } } D.removeEventListener('visibilitychange', show); } };
  };
  const warm = p => { if (!saveData()) (g.requestIdleCallback || setTimeout)(() => ['warm', 'think'].forEach(e => fetchImg(p, e))); };
  const CSS = '.tph-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;opacity:0;transition:opacity .25s;pointer-events:none;-webkit-mask:linear-gradient(90deg,#0000,#000 9%,#000 91%,#0000),linear-gradient(#0000,#000 7%);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,#0000,#000 9%,#000 91%,#0000),linear-gradient(#0000,#000 7%);mask-composite:intersect}.tph-rig.mv .tph-vid{opacity:1}.tph-rig>img.tch-poster{transition:opacity .25s}.tph-rig.mv>img.tch-poster{opacity:0}.tph-rig.mv{filter:none}'; // mép clip mờ dần → lệch màu nền ±2 của bộ giải mã không thành khung
  let cs = 0, pre = 0;
  const css = () => { if (!cs && D && D.head) { cs = 1; D.head.insertAdjacentHTML('beforeend', `<style id="tph-live-css">${CSS}</style>`); } };
  const preload = p => { if (pre || !D || !D.head) return; pre = 1; D.head.insertAdjacentHTML('beforeend', `<link rel="preload" as="image" href="${url(p, 'neutral', 320)}" imagesrcset="${url(p, 'neutral', 320)} 1x, ${url(p, 'neutral', 640)} 2x">`); };
  const swap = (im, p, e, tok) => fetchImg(p, e).then(n => { if (!im.isConnected || im.dataset.tok !== tok) return; im.srcset = n.srcset; im.src = n.src; });

  // ── LessonTeacher.mount (bài học, kết bài, Call): ảnh đổi biểu cảm theo tư thế/trạng thái, tiếng nói vẫn chạy (Kokoro CI → giọng máy), không clip/khớp miệng ──
  const mountPhoto = (el, who0, mo) => {
    const C = g.Chars, less = !!el.closest('#lsn'), p = less && !(mo && mo.cast) ? person(who0) : role(who0), vw = voiceOf(p), V = g.LessonTeacher.VOICE[vw], kind = el.closest('.lsn-lvl') ? 'lvl' : el.closest('.lsn-end') ? 'end' : '';
    init(); css(); preload(p); warm(p);
    el.classList.add('tch'); el.innerHTML = `<div class="tch-rig tph-rig">${img(p, 'neutral', { cls: 'tch-poster' })}</div>`;
    const rig = el.firstChild, im = rig.firstChild; im.onerror = () => { el.style.display = 'none'; }; // thiếu tài sản → ẩn giáo viên, bài vẫn chạy (như bản 2D)
    let hi = less && !kind && !!MOT[p] && Date.now() - hiAt > HI_GAP; // chào khi vào bài (sân khấu bài học, không phải mốc/kết bài)
    const mv = less && motion(p) ? stateVid(el, rig, p, im, () => { hi = false; draw(); }) : null; // clip ghép sẵn trên NỀN BÀI HỌC → chỉ trong #lsn; Call = ảnh đổi biểu cảm. Biểu cảm không có clip = ảnh tĩnh
    if (!mv) hi = false; else if (hi) hiAt = Date.now();
    const sg = el.parentElement && el.parentElement.classList.contains('tstage') ? el.parentElement : null, bub = sg && sg.querySelector('.tstage-bub'), btx = bub && bub.firstChild;
    if (sg) sg.dataset.who = vw;
    const line = s => { if (!bub) return null; const v = String(s == null ? '' : s); if (btx.textContent === v && !bub.hidden) return btx; btx.textContent = v; bub.hidden = !/[\p{L}\p{N}]/u.test(v); bub.classList.remove('in'); void bub.offsetWidth; bub.classList.add('in'); return btx; };
    let held = '', tmp = '', talk = false, hear = false, cur = 'neutral', run = 0, dead = false, hq = null, capNow = null, streak = 0, tm = 0, tok = 0;
    // draw: clip theo biểu cảm GỐC khi có (James ngón cái: ảnh tĩnh dự phòng nắm tay, clip FT039 ngón cái)
    const draw = () => { if (dead) return; const e = tmp || held || (talk && !calm() ? 'speak' : hear ? 'attentive' : 'neutral'), n = ex(p, e); if (hi && !/^(neutral|speak|attentive)$/.test(n)) hi = false; if (mv) mv.want(hi ? 'hello' : MOT[p] && MOT[p][e] ? e : n); if (n === cur) return; cur = n; im.dataset.tok = String(++tok); swap(im, p, n, im.dataset.tok); rig.dataset.pose = n; };
    const flash = (e, ms) => { clearTimeout(tm); tmp = e; draw(); tm = setTimeout(() => { tmp = ''; draw(); }, ms); };
    const talking = on_ => { if (dead) return; talk = on_; el.classList.toggle('speaking', on_); draw(); };
    const PM = c => { if (c === 'cheer') { streak++; return kind === 'lvl' ? 'surprise' : kind === 'end' ? 'fist' : streak >= 3 ? 'thumbs' : 'warm'; } streak = 0; return c === 'laugh' ? 'thumbs' : POSE[c] || 'neutral'; }; // đúng liền ≥ 3 → ngón cái · kết bài → nắm tay · mốc → ngạc nhiên · sai/giải thích → băn khoăn
    const api = {
      who: C.id(who0), lip: () => null, line,
      listen(v) { hear = !!v; draw(); },
      gesture(nm) { if (/^(thumbs_up|clap)$/.test(nm)) flash('thumbs', 1600); return null; },
      react(emo, ms) { const e = /^(happy|praise)$/.test(emo) ? 'warm' : /^(sad|thinking)$/.test(emo) ? 'think' : emo === 'encourage' ? 'radiant' : ''; if (e) flash(e, ms || 1800); },
      pose(c) { clearTimeout(tm); tmp = ''; held = c ? PM(c) : ''; draw(); },
      say(text, o = {}) {
        const my = ++run, rate = o.rate || 0.95; let back = null;
        if (bub && o.show !== false) { back = o.show != null ? btx.textContent : null; const tx = line(o.show != null ? o.show : text); if (!o.caption && o.show == null && g.SayText && g.SayText.prep) o = Object.assign({}, o, { caption: g.SayText.prep(tx) }); }
        if (capNow && capNow !== o.caption) capNow.all(); const cap = capNow = o.caption || null;
        let ended = false; const end = () => { if (ended) return; ended = true; if (cap) cap.all(); if (back !== null && btx.textContent === o.show) line(back); if (my === run) { run++; talking(false); } if (o.onEnd) o.onEnd(); };
        talking(true);
        const voice = less ? V || o.voice : o.voice || V; // bài học: giọng theo NGƯỜI trên ảnh; Call: giọng của cuộc gọi (vai cố định, ngôn ngữ khác có giọng riêng)
        const tts = () => {
          if (my !== run) return; const dur = o.dur || Math.max(0.6, String(text || '').length * 0.065 / rate); if (cap) cap.clock(dur * 1000);
          const kv = g.LKAudio && g.LKAudio.kokoro(voice);
          if (g.UI && g.UI.tts) { const t0 = Date.now(); g.UI.tts(text, o.accent || (kv && kv.accent) || 'en-US', rate, { voice, onEnd: () => { const used = Date.now() - t0; if (used < 300 && my === run) setTimeout(end, Math.max(0, dur * 1000 - used)); else end(); } }); } else setTimeout(end, dur * 1000);
        };
        if (hq) { hq.stop(); hq = null; }
        const key = voice && g.KVoice ? g.KVoice.lineKey(voice, text) : '';
        if (!key || !g.audioUrls || !g.LKAudio || (g.LISTEN_AUDIO && !g.LISTEN_AUDIO.has(key))) return tts();
        let h = null;
        h = hq = g.LKAudio.play(g.audioUrls(key), { rate: rate < 0.9 ? 0.75 : 1, onEl: a => { if (h !== null && hq !== h) return; if (cap) cap.audio(a, null); }, onBase: () => g.audioFail && g.audioFail(), onEnd: end,
          onFail: why => { if (hq !== h) return; hq = null; g.LKAudio.note('tts', why + ' ' + voice); tts(); } });
      },
      stop() { if (capNow) capNow.all(); run++; talking(false); if (hq) { hq.stop(); hq = null; } try { if (g.UI && g.UI.stopSpeak) g.UI.stopSpeak(); } catch (e) { /* bỏ qua */ } },
      destroy() { if (mv) mv.kill(); if (capNow) capNow.all(); dead = true; run++; clearTimeout(tm); if (hq) { hq.stop(); hq = null; } el.innerHTML = ''; },
    };
    return api;
  };
  // LessonTeacher có thể nạp TRƯỚC hoặc SAU gói này (gói 'call' / 'lesson') → bọc lúc gán, không phụ thuộc thứ tự nạp
  const wrapLT = lt => {
    if (!lt || !lt.mount || lt.mount.__tph) return lt; const m0 = lt.mount;
    lt.mount = (el, w, mo) => (on() && el && el.closest ? mountPhoto(el, w, mo) : m0(el, w, mo)); lt.mount.__tph = 1;
    const pr0 = lt.prep; if (pr0) lt.prep = f => (on() ? undefined : pr0(f)); // ảnh không dùng mặt vẽ 2D → không nạp trước
    return lt;
  };
  let LT = g.LessonTeacher;
  try { Object.defineProperty(g, 'LessonTeacher', { configurable: true, get: () => LT, set: v => { LT = wrapLT(v); } }); wrapLT(LT); } catch (e) { /* trình duyệt không cho: bài học giữ 2D */ }
  T.mount = mountPhoto; T.motion = motion;
})(typeof self !== 'undefined' ? self : this);
