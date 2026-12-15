/* TeacherHello – giáo viên ảnh (Emma/James) vẫy chào MỘT LẦN trên thẻ Hôm nay (footage Muse FT009/FT029, docs/CHARACTERS.md §Clip chào Hôm nay).
 * Nạp lười sau khi bong bóng chào gắn xong (ux1.js sayIn). Clip MP4 opaque ghép sẵn trên nền thẻ (sáng #FFFFFF / tối #162528), căn đúng khung ảnh `warm`
 * của ô giáo viên → ảnh ↔ clip không nhảy. Điều kiện = như clip trong bài học (cpack/teacher/live.js): cờ tphoto bật + cfg tmotion≠'0' (lk.tmotion '0'/'1' ép)
 * + không tiết kiệm dữ liệu/2g + không giảm chuyển động + tab đang hiện. Tối đa 1 lần / ngày (lk.thello); ?thello=1 ép để thử.
 * Thiếu clip / chưa phát được sau LATE ms / lỗi → bỏ lượt, ảnh tĩnh giữ nguyên (không đánh dấu đã chào). */
(function (g) {
  const D = g.document, LATE = 900;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const saveData = () => { try { const c = navigator.connection; return !!(c && (c.saveData || /2g/.test(c.effectiveType || ''))); } catch (e) { return false; } };
  const calm = () => { try { return g.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const dark = () => { const t = D.documentElement.getAttribute('data-theme'); try { return t === 'dark' || (!t && g.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return t === 'dark'; } };
  const CDN = () => { try { return g.Capacitor && g.Capacitor.isNativePlatform && g.Capacitor.isNativePlatform() ? 'https://lexkite.com/' : ''; } catch (e) { return ''; } };
  const day = () => new Date().toISOString().slice(0, 10);
  const DD = 'lk.thello.dd';   // dấu riêng cho clip 'xong kế hoạch hôm nay' (độc lập clip chào đã phát sáng nay)
  const forced = () => /[?&]thello=(1|hello|fist|thumbs|try)\b/.test(location.search + location.hash);
  const KINDS = ['hello', 'fist', 'thumbs', 'try'];
  /** Clip theo trạng thái thật: mốc chuỗi hôm nay = fist (ăn mừng) · chuỗi ≥ 3 = thumbs · còn lại = vẫy chào. ?thello=fist|thumbs|hello ép để thử. */
  const pick = () => {
    const m = /[?&]thello=(hello|fist|thumbs|try)\b/.exec(location.search + location.hash); if (m) return m[1];
    try { const A = g.App, n = A && A.streak ? A.streak() : 0, MS = (g.Core && g.Core.MILESTONES) || []; return n >= 3 && MS.indexOf(n) >= 0 ? 'fist' : n >= 3 ? 'thumbs' : 'hello'; } catch (e) { return 'hello'; }
  };
  const allowed = key => {
    const T = g.TPhoto; if (!T || !T.on()) return false;
    const f = ls.get('lk.tmotion'); if (f === '0' || saveData() || calm() || D.hidden) return false;
    if (!(f === '1' || (!T.OFF() && T.cfg().tmotion !== '0'))) return false;
    return forced() || ls.get(key || 'lk.thello') !== day();
  };
  let live = null;
  function play(slot, kind, key, o) {
    if (live || !slot || !slot.isConnected || !allowed(key)) return;
    const im = slot.querySelector('img.tslot-img.tph') || (o && o.contain && slot.querySelector('img.tph')), fig = im && im.parentElement; if (!im || !fig) return;
    const p = im.classList.contains('tph-j') ? 'james' : 'emma', k = KINDS.indexOf(kind) >= 0 ? kind : 'hello', base = `${CDN()}cpack/teacher/motion/${p}-${k}-${o && o.dk && dark() ? o.dk : 'today'}-${dark() ? 'dark' : 'light'}`;
    const v = D.createElement('video'); live = v; v.className = 'tph-vid tph-today'; v.muted = v.defaultMuted = v.playsInline = true; v.loop = false; v.preload = 'auto'; v.disablePictureInPicture = true;
    v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.poster = base + '.webp';
    let ro = null, lt = 0, done = false;
    // hình học = đúng ảnh tĩnh trong khung (ô giáo viên: left 50 % + translateX, bottom theo --fb, cao --fh) → clip trùng khít ảnh
    const fit = () => { const r0 = im.getBoundingClientRect(), f = fig.getBoundingClientRect(); if (!r0.width) return; let r = r0;
      if (o && o.contain) { const s = Math.min(r0.width / im.width, r0.height / im.height), w = im.width * s, h = im.height * s; r = { left: r0.left + (r0.width - w) / 2, top: r0.top + r0.height - h, width: w, height: h }; } // ảnh object-contain + object-bottom (Speak): clip = đúng vùng ảnh hiển thị
      Object.assign(v.style, { position: 'absolute', left: (r.left - f.left) + 'px', top: (r.top - f.top) + 'px', width: r.width + 'px', height: r.height + 'px', objectFit: 'fill', opacity: '0', transition: 'opacity .25s', pointerEvents: 'none', transform: 'none', margin: '0' }); };
    const end = ok => { if (done) return; done = true; clearTimeout(lt); if (ro) ro.disconnect(); D.removeEventListener('visibilitychange', vis); if (ok) { v.style.opacity = '0'; setTimeout(() => { v.remove(); }, 300); } else { v.pause(); v.remove(); } live = null; };
    const vis = () => { if (D.hidden) end(false); };
    D.addEventListener('visibilitychange', vis);
    v.addEventListener('error', () => end(false));
    v.addEventListener('playing', () => { clearTimeout(lt); ls.set(key || 'lk.thello', day()); fit(); v.style.opacity = '1'; });
    v.addEventListener('ended', () => setTimeout(() => end(true), 350)); // giữ khung cuối (mắt mở, trùng ảnh warm) rồi mờ về ảnh tĩnh
    if (o && o.contain && g.getComputedStyle(fig).position === 'static') fig.style.position = 'relative';
    fig.appendChild(v); fit(); if (g.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(fig); }
    lt = setTimeout(() => { if (!done && v.paused) end(false); }, LATE + 1500); // chưa phát được (mạng chậm) → bỏ lượt
    v.src = base + '.mp4'; const pr = v.play(); if (pr && pr.catch) pr.catch(() => end(false));
  }
  // auto: một chỗ quyết định clip trên thẻ Hôm nay. Mất chuỗi/vắng (try, thay chào) > mốc streak (fist) > xong kế hoạch hôm nay (thumbs, MỘT lần/ngày, dấu riêng) > chào/thumbs theo chuỗi (một lần/ngày). Trả về loại đã thử ('' = không).
  function auto(slot, o) {
    if (o && o.lost && allowed()) { play(slot, 'try'); return 'try'; }   // mất chuỗi / vắng: thân thiện (mỉm cười, lòng bàn tay mở), thay clip chào, một lần/ngày
    const kind = pick();
    if (kind === 'fist' && allowed()) { play(slot, 'fist'); return 'fist'; }
    if (o && o.dayDone && allowed(DD)) { play(slot, 'thumbs', DD); return 'thumbs'; }
    if (allowed()) { play(slot, kind); return kind; }
    return '';
  }
  // speak: thẻ Nói (say.js) – nền thẻ = nền thẻ Hôm nay (#FFFFFF / #162528) sáng dùng lại clip `-today-`, tối (#162528 ≠ nền Hôm nay) dùng `thumbs-speak-dark`; MỘT lần/ngày (dấu riêng lk.thello.sp), ngón cái giơ lên = động viên
  const SP = 'lk.thello.sp';
  // Phát SAU lần chạm/phím ĐẦU của người dùng: LCP ngừng ghi từ tương tác đầu → clip (poster lớn hơn ảnh nhỏ của thẻ) không bao giờ thành phần tử LCP làm xấu số đo.
  function speak(slot) {
    if (!allowed(SP)) return '';
    let fired = false; const go = () => { if (fired) return; fired = true; D.removeEventListener('pointerdown', go, true); D.removeEventListener('keydown', go, true); setTimeout(() => play(slot, 'thumbs', SP, { contain: true, dk: 'speak' }), 350); };
    D.addEventListener('pointerdown', go, { capture: true, passive: true }); D.addEventListener('keydown', go, { capture: true, passive: true }); return 'thumbs';
  }
  g.TeacherHello = { play, allowed, pick, auto, speak };
})(typeof self !== 'undefined' ? self : this);
