/* TPhoto – giáo viên ẢNH THẬT (hình minh họa do AI tạo: Emma Carter, James Miller) thay giáo viên 2D ở các màn BÀI HỌC (docs/CHARACTERS.md §Giáo viên ảnh).
 * Gói lười (web/cpack/teacher): KHÔNG nằm trong khung app. Ảnh WebP 320/640 w, nền trong suốt, 9 biểu cảm/người: web/cpack/teacher/<emma|james>/<biểu cảm>-<320|640>.webp (scripts/teach/photo-build.sh).
 * Nhóm thử 50/50 như D2/D4: lk.tphotob ∈ [0,100): [0,p) = on, [50,50+p) = đối chứng (p = cfg tphoto_pct, mặc định 50); cfg tphoto='0' tắt khẩn (về 2D ngay) · '1' bật cho mọi người (không đo)
 * · lk.tphoto / ?tphoto=0|1 ép tay. Demo / sandbox / trình duyệt tự động không bao giờ vào nhóm. Đo D1/D7 theo nhóm: App.tpArm() → web/js/d0.js flags() (cờ "tphoto_on|off").
 * Người học chọn Emma/James trong Cài đặt (lk.tpw, cục bộ, mặc định Emma). Giọng đọc đi theo người: Emma = giọng Ama, James = giọng Carlos (Chars.voice).
 * Gắn vào: Chars.slot(w, { tp: 1 }) (Hôm nay, lộ trình, ST.tStill/tFace của bài học) + LessonTeacher.mount khi hộp nằm trong #lsn (bài học, kết bài). Màn khác (Call, hub, nhắc) giữ 2D. */
(function (g) {
  if (g.TPhoto) return;
  const D = g.document, ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const OFF = () => /[?&](sandbox|demo)=/.test(location.search + location.hash) || !!(navigator && (navigator.webdriver || /jsdom/i.test(navigator.userAgent || '')));
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || '{}') || {}).v || {}; } catch (e) { return {}; } };
  /** Nhóm thử: 'on' | 'off' (đối chứng) | '' (ngoài thử nghiệm). */
  const arm = () => { try { if (OFF()) return ''; const c = cfg(), p = c.tphoto_pct == null ? 50 : +c.tphoto_pct; if (c.tphoto === '0' || c.tphoto === '1' || !(p > 0 && p <= 50)) return ''; let b = ls.get('lk.tphotob'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.tphotob', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const q = /[?&]tphoto=([01])\b/.exec(location.search + location.hash); if (q) ls.set('lk.tphoto', q[1]); const f = ls.get('lk.tphoto'); if (f === '1' || f === '0') return f === '1'; const c = cfg(); return OFF() || c.tphoto === '0' ? false : c.tphoto === '1' || arm() === 'on'; } catch (e) { return false; } };
  const who = () => (ls.get('lk.tpw') === 'james' ? 'james' : 'emma');
  const setWho = w => { ls.set('lk.tpw', w === 'james' ? 'james' : 'emma'); try { g.dispatchEvent(new Event('lexkite:tpw')); } catch (e) { /* bỏ qua */ } };
  // Vai (ama/carlos của mã cũ) → người ảnh: người học chọn Emma → ama = Emma, carlos = James; chọn James → đổi chỗ (truyện hai người vẫn đủ hai người, giọng theo người)
  const person = w => ((g.Chars ? g.Chars.id(w) : w) === 'carlos') === (who() === 'emma') ? 'james' : 'emma';
  const voiceOf = p => (p === 'james' ? 'carlos' : 'ama');
  const NAME = { emma: 'Emma Carter', james: 'James Miller' }, SIZE = { emma: [1080, 1397], james: [1122, 1397] }; // cỡ gốc (cắt chung mỗi người – photo-build.sh)
  const FALLBACK = { james: { thumbs: 'fist' } }; // James không có ảnh ngón cái → nắm tay vui
  const EXPR = ['neutral', 'attentive', 'speak', 'warm', 'radiant', 'think', 'surprise', 'thumbs', 'fist'];
  // tư thế 2D cũ → biểu cảm ảnh. Đang học = neutral/attentive · chào/đúng = warm · đúng liên tiếp/hoàn thành = thumbs/fist · kỷ lục = surprise · sai/giải thích = think
  const POSE = { talk: 'warm', wave: 'warm', happy: 'warm', listen: 'attentive', point: 'attentive', explain: 'speak', encourage: 'radiant', laugh: 'radiant', cheer: 'warm', clap: 'thumbs', thumbs_up: 'thumbs', concern: 'think', thinking: 'think', empathy: 'attentive', surprise: 'surprise', hold_card: 'neutral', count: 'neutral' };
  const ex = (p, e) => { e = (FALLBACK[p] && FALLBACK[p][e]) || e; return EXPR.includes(e) ? e : 'neutral'; };
  const url = (p, e, w) => `cpack/teacher/${p}/${ex(p, e)}-${w}.webp`;
  const alt = p => { try { return g.t('{n}, giáo viên tiếng Anh (hình minh họa do AI tạo)', { n: NAME[p] }); } catch (e) { return NAME[p]; } };
  /** <img> ảnh giáo viên: 320 w (1×) + 640 w (2×); lỗi tải → ảnh dự phòng (src gốc 2D) nếu có. */
  const img = (p, e, o = {}) => { const [w, h] = SIZE[p]; return `<img class="${o.cls || ''} tph tph-${p === 'james' ? 'j' : 'e'}" src="${url(p, e, 320)}" srcset="${url(p, e, 320)} 1x, ${url(p, e, 640)} 2x" alt="${o.alt == null ? alt(p) : o.alt}" width="${w}" height="${h}" decoding="async"${o.lazy ? ' loading="lazy"' : ''}${o.fb ? ` data-fb="${o.fb}" onerror="if(this.dataset.fb){this.removeAttribute('srcset');this.src=this.dataset.fb;this.removeAttribute('data-fb')}"` : ''}>`; };
  // tải trước đúng 1 ảnh (màn đầu: neutral nhỏ của người đang chọn); biểu cảm khác tải lười khi cần (đệm trong bộ nhớ, giải mã xong mới đổi → không nháy)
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
  const CSS = 'img.tslot-img.tph-e{aspect-ratio:1080/1397}img.tslot-img.tph-j{aspect-ratio:1122/1397}' +
    '.tph-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;opacity:0;transition:opacity .25s;pointer-events:none;-webkit-mask:linear-gradient(90deg,#0000,#000 9%,#000 91%,#0000),linear-gradient(#0000,#000 7%);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,#0000,#000 9%,#000 91%,#0000),linear-gradient(#0000,#000 7%);mask-composite:intersect}.tph-rig.mv .tph-vid{opacity:1}.tph-rig>img.tch-poster{transition:opacity .25s}.tph-rig.mv>img.tch-poster{opacity:0}.tph-rig.mv{filter:none}'; // mép clip mờ dần → lệch màu nền ±2 của bộ giải mã không thành khung
  let css = 0, pre = 0;
  const init = () => { if (!css && D && D.head) { css = 1; D.head.insertAdjacentHTML('beforeend', `<style id="tph-css">${CSS}</style>`); } };
  const preload = p => { if (pre || !D || !D.head) return; pre = 1; D.head.insertAdjacentHTML('beforeend', `<link rel="preload" as="image" href="${url(p, 'neutral', 320)}" imagesrcset="${url(p, 'neutral', 320)} 1x, ${url(p, 'neutral', 640)} 2x">`); };
  const swap = (im, p, e, tok) => fetchImg(p, e).then(n => { if (!im.isConnected || im.dataset.tok !== tok) return; im.srcset = n.srcset; im.src = n.src; });

  // ── Chars.slot (khoảng đứng sau bệ – teacher-slot.js): chỉ khi nơi gọi xin tp:1 và đang trong nhóm on ──
  const hookSlot = () => {
    const C = g.Chars; if (!C || !C.slot || C.slot.__tph) return; const slot0 = C.slot;
    C.slot = (w, o = {}) => {
      if (!o.tp || !on()) return slot0(w, o);
      init(); const p = person(w), big = /^(m|l|xl)$/.test(o.size || 'm'), a = o.alt != null ? o.alt : big ? alt(p) : '';
      preload(p); if (big) warm(p);
      const html = slot0(w, Object.assign({}, o, { clip: false, idle: false, loop: false, alt: a })); // khung/bệ/hình học giữ nguyên, chỉ đổi ruột ảnh
      return html.replace(/<img [^>]*>/, m => img(p, POSE[o.pose] || 'warm', { cls: 'tslot-img', alt: a, lazy: o.lazy !== false, fb: (/ src="([^"]+)"/.exec(m) || [])[1] }));
    };
    C.slot.__tph = 1;
  };

  // ── LessonTeacher.mount (bài học, kết bài): ảnh đổi biểu cảm theo tư thế/trạng thái, tiếng nói vẫn chạy (Kokoro CI → giọng máy), không clip/khớp miệng ──
  const mountPhoto = (el, who0, mo) => {
    const C = g.Chars, p = person(who0), vw = voiceOf(p), V = g.LessonTeacher.VOICE[vw], kind = el.closest('.lsn-lvl') ? 'lvl' : el.closest('.lsn-end') ? 'end' : '';
    init(); preload(p); warm(p);
    el.classList.add('tch'); el.innerHTML = `<div class="tch-rig tph-rig">${img(p, 'neutral', { cls: 'tch-poster' })}</div>`;
    const rig = el.firstChild, im = rig.firstChild; im.onerror = () => { el.style.display = 'none'; }; // thiếu tài sản → ẩn giáo viên, bài vẫn chạy (như bản 2D)
    let hi = !kind && !!MOT[p] && Date.now() - hiAt > HI_GAP; // chào khi vào bài (sân khấu bài học, không phải mốc/kết bài)
    const mv = motion(p) ? stateVid(el, rig, p, im, () => { hi = false; draw(); }) : null; // clip theo trạng thái; biểu cảm không có clip = ảnh tĩnh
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
        const voice = V || o.voice; // giọng theo NGƯỜI trên ảnh (Emma = Ama, James = Carlos), không theo lời gọi cũ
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
    lt.mount = (el, w, mo) => (on() && el && el.closest && el.closest('#lsn') ? mountPhoto(el, w, mo) : m0(el, w, mo)); lt.mount.__tph = 1; return lt;
  };
  let LT = g.LessonTeacher;
  try { Object.defineProperty(g, 'LessonTeacher', { configurable: true, get: () => LT, set: v => { LT = wrapLT(v); } }); wrapLT(LT); } catch (e) { /* trình duyệt không cho: bài học giữ 2D */ }
  hookSlot(); if (!g.Chars) addEventListener('DOMContentLoaded', hookSlot);
  if (g.App) g.App.tpArm = arm;
  g.TPhoto = { on, arm, who, setWho, person, EXPR, url, NAME, motion, expr: p => POSE[p] || 'neutral' };
})(typeof self !== 'undefined' ? self : this);
