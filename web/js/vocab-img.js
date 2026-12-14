/* Ảnh minh họa từ vựng theo NGHĨA (dual coding) – tải lười, KHÔNG nằm trong khung app (shell +0 byte).
 * Nguồn: kho từ vựng một nguồn → content/lexicon/img.json → build-lexicon → js/lexicon-img.json v3 (đầu) + js/vimg/NN.json (mảnh theo từ, tải theo nhu cầu – VImg.need/ready(list))
 * (bản chép add-on: extension/app/js/). Mọi bề mặt (thẻ từ, SRS, câu đố, tra từ, thẻ tab mới add-on, trang tĩnh /words/) gọi VImg.* – không tự giữ bản sao.
 * Cờ: config công khai `vocab_img` (Quản trị › Cài đặt, mặc định TẮT) hoặc localStorage 'lk.vimg' = '1' (thử). Tắt → mọi hàm trả rỗng, không tải gì.
 * Ảnh: media.lexkite.com/vimg/<h>.avif + <h>.webp (384 px, ≤ 6 KB, immutable); <h>@2x.* (768 px) chỉ khi mục img.json có x2 = true
 * VÀ bề mặt hiển thị rộng hơn 192 px CSS. <picture> AVIF → WebP, <img lazy async crossorigin> trong hộp CỐ ĐỊNH (vuông, rộng theo bề mặt) → CLS = 0.
 * Hộp chỉ được chèn khi chỉ mục ĐÃ về (VImg.ready()) và nghĩa có ảnh – slot() đồng bộ, không bao giờ chèn hộp rỗng rồi đổi cỡ.
 * Quy tắc tích hợp (docs/LEXICON.md § Quy tắc tích hợp hình): cỡ theo VAI bề mặt (SIZE), hiện sau decode() + mờ dần 150 ms (giảm chuyển động → không mờ),
 * tệp CDN thiếu → hộp ẩn (giữ chỗ: CLS 0, không icon vỡ), chế độ tối chỉ hiện ảnh nền trong suốt (a) hoặc ảnh chụp (ảnh ẩn/lỗi → câu chú thích ẩn theo, không để câu lạc lõng; mọi bề mặt có chú thích đều có khối ví dụ riêng), ảnh CẢNH luôn kèm câu ví dụ (s), tiết kiệm dữ liệu/2g → tắt,
 * máy yếu (≤ 2 GB) → không @2x, tải trước ảnh 3 thẻ kế lúc rảnh (prefetch). SW lưu khi xem (lk-vimg, LRU 800). alt = từ + nghĩa theo ngôn ngữ giao diện (người gọi truyền gloss đã dịch – từ gói nghĩa 15 ngôn ngữ). */
(function (g) {
  // cùng quy tắc normPos của scripts/lexicon/lib.mjs (+ tên loại từ tiếng Việt của thẻ người dùng)
  const POS = p => { p = String(p || '').toLowerCase().trim(); return /^(n|noun)\b|^danh/.test(p) ? 'n' : /^(phr ?v|phrasal)|^cụm động/.test(p) ? 'phrv' : /^(v|verb)\b|^động/.test(p) ? 'v' : /^adj|^tính/.test(p) ? 'adj' : /^adv|^trạng/.test(p) ? 'adv' : p; };
  const KEY = (w, pos) => String(w || '').trim().toLowerCase() + '#' + POS(pos);
  let idx = null, loading = null;
  // 1 = bật, 0 = tắt, -1 = TỰ ĐỘNG theo chỉ mục (on = đủ ≥ 150 ảnh đã qua giám khảo – build-lexicon). Ghi đè: localStorage lk.vimg, rồi config vocab_img true/false.
  const nav = (typeof navigator !== 'undefined' && navigator) || {};
  const conn = nav.connection || {};
  const lean = () => !!conn.saveData || /(^|-)2g$/.test(String(conn.effectiveType || ''));   // tiết kiệm dữ liệu / mạng 2g → tắt ảnh
  const low = () => +nav.deviceMemory > 0 && +nav.deviceMemory <= 2;                       // máy yếu → ảnh nhỏ (không @2x)
  // VAI bề mặt → cỡ CSS cố định (một nguồn): thẻ học 120 · mặt sau ôn 128 · phản hồi câu đố 64 · tra từ 160 · trang /words/ 256
  const SIZE = { card: 120, back: 128, quiz: 64, dict: 160, words: 256 };
  // BẬT DẦN (chủ 24/10): config vocab_img_pct (mặc định PCT = 10 %) theo nhóm thiết bị CỐ ĐỊNH lk.vb (0–99, ngẫu nhiên 1 lần); quản trị (lk.vimg.adm) và người thử (lk.vimg=1) luôn bật.
  // Chỉ nâng lên 100 % sau khi journey-e2e "ảnh BẬT" đạt + 3 ngày không lỗi, giữ chân ổn định (docs/LEXICON.md § Quy tắc tích hợp hình).
  const PCT = 10;
  const on1 = v => v === true || v === 1 || v === '1' || v === 'true', off1 = v => v === false || v === 0 || v === '0' || v === 'false';
  function bucket() { try { let b = localStorage.getItem('lk.vb'); if (b == null || isNaN(+b)) { b = String(Math.floor(Math.random() * 100)); localStorage.setItem('lk.vb', b); } return +b; } catch (e) { return 99; } }
  function mode() {
    try { const f = localStorage.getItem('lk.vimg'); if (f === '1') return 1; if (f === '0') return 0; } catch (e) { /* bỏ qua */ }
    if (lean()) return 0;
    let v, pct = PCT;
    try { const c = JSON.parse(localStorage.getItem('lk.cfg') || 'null'); v = c && c.v && c.v.vocab_img; const p = c && c.v && c.v.vocab_img_pct; if (p !== undefined && p !== null && p !== '' && !isNaN(+p)) pct = Math.max(0, Math.min(100, +p)); } catch (e) { /* bỏ qua */ }
    if (off1(v)) return 0;
    if (api.forced) return 1;   // màn cần ảnh (cpack/turbo) bật trong phiên; vẫn tôn trọng lk.vimg=0, cfg false, tiết kiệm dữ liệu
    try { if (localStorage.getItem('lk.vimg.adm') === '1') return 1; } catch (e) { /* bỏ qua */ }
    if (on1(v)) return 1;
    return bucket() < pct ? -1 : 0;   // trong nhóm bật dần → TỰ ĐỘNG theo chỉ mục (on ≥ 150 ảnh đã chấm)
  }
  function enabled() { const m = mode(); return m === 1 || (m === -1 && !!(idx && idx.on)); }
  const src = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  // v3 (28/10): chỉ mục = ĐẦU nhỏ {v:3, base, sv, on, n} + n mảnh js/vimg/NN.json theo SH(từ) – chỉ tải mảnh của từ đang học (một tệp đủ 20k ảnh ~290 KB br).
  // v2 (một tệp có m) vẫn đọc được (fixture test/bản cũ) → coi như mọi mảnh đã có. SH PHẢI trùng scripts/build-lexicon.mjs imgSh().
  const SH = (w, n) => { let h = 0x811c9dc5; for (const ch of String(w).toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h % n; };
  let ixUrl = '';
  function merge(j) {
    if (!j) return; Object.assign(idx.m, j.m || {}); Object.assign(idx.p, j.p || {});
    for (const f of ['x', 'w', 'a', 's', 'pw']) for (const k of j[f] || []) idx[f].add(k);
  }
  function load() {
    if (idx) return Promise.resolve(idx);
    if (!loading) {
      const base = src || (g.location && g.location.href) || '';
      const u = ixUrl = new URL('lexicon-img.json', /\/js\//.test(base) ? base : new URL('js/', base)).href;
      loading = fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => {
        idx = { on: !!(j && j.on), base: (j && j.base) || '', n: (j && j.v >= 3 && +j.n) || 0, got: new Map(), m: {}, x: new Set(), w: new Set(), a: new Set(), s: new Set(), p: {}, pw: new Set() };
        if (!idx.n) merge(j);   // v2: tệp đủ
        return idx;
      });
    }
    return loading;
  }
  const word0 = x => String(Array.isArray(x) ? x[0] : x || '').trim();
  /** đã có mảnh chứa từ này (hoặc không cần: tắt / v2 / chưa có đầu) */
  const loaded = x => !idx || !idx.n || !enabled() || idx.got.get(SH(word0(x), idx.n)) === true;
  /** tải mảnh của các từ (list = từ | [từ, loại]) → Promise; lỗi mạng = mảnh rỗng (không thử lại vô hạn, không chặn vẽ) */
  function need(list) {
    if (mode() === 0) return Promise.resolve();
    return load().then(() => {
      if (!idx.n) return;
      const ids = [...new Set([].concat(list || []).map(x => SH(word0(x), idx.n)))];
      return Promise.all(ids.map(i => {
        if (!idx.got.has(i)) idx.got.set(i, fetch(new URL(`vimg/${String(i).padStart(2, '0')}.json`, ixUrl).href).then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => { merge(j); idx.got.set(i, true); }));
        const v = idx.got.get(i); return v === true ? null : v;
      }));
    });
  }
  /** Tải trước chỉ mục (cờ bật) → Promise<VImg | null>. Bề mặt chờ ready() rồi mới vẽ để slot() có hộp ngay từ lần vẽ đầu. */
  /** list (tùy chọn) = từ sắp hiện → tải luôn mảnh của chúng trước khi bề mặt vẽ */
  const ready = list => (mode() === 0 ? Promise.resolve(null) : need(list || []).then(() => (enabled() ? api : null)));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /** Markup thuần (dùng chung app/add-on/trang tĩnh build-seo-pages): hộp vuông rộng w px CSS cố định (số hoặc vai SIZE), 2x chỉ khi x2 và w > 192 (máy yếu: không);
   *  noAvif → chỉ WebP (AVIF 404 sẽ không tự lùi về <img>); o.a = nền trong suốt/ảnh chụp (hiện cả ở chế độ tối); o.ex = câu ví dụ hiện NGAY DƯỚI ảnh cảnh. */
  function pic(base, h, x2, alt, w, noAvif, o) {
    o = o || {}; w = SIZE[w] || w;
    const W = Math.max(32, Math.round(+w || 160)), u = esc(base + h), two = !!x2 && W > 192 && !low();
    return `<span class="vimg" style="display:block;width:${W}px;max-width:100%;aspect-ratio:1/1;margin:0 auto;flex:none;border-radius:var(--radius-sm,12px);overflow:hidden"${o.a ? ' data-a="1"' : ''}><picture>`
      + (noAvif ? '' : `<source type="image/avif" srcset="${u}.avif${two ? `, ${u}@2x.avif 2x` : ''}">`)
      + `<img src="${u}.webp"${two ? ` srcset="${u}.webp 1x, ${u}@2x.webp 2x"` : ''} width="${W}" height="${W}" alt="${esc(alt || '')}" loading="lazy" decoding="async" crossorigin="anonymous" style="display:block;width:100%;height:100%;object-fit:contain">`
      + '</picture></span>' + (o.ex ? `<span class="vimg-ex" style="display:block;max-width:${Math.max(W, 220)}px;margin:.35rem auto 0;font-size:.85em;line-height:1.35;text-align:center;opacity:.85">${esc(o.ex)}</span>` : '');
  }
  const altOf = (word, gloss) => (gloss ? `${word} – ${gloss}` : String(word));
  /** Đồng bộ: '' khi cờ tắt / chỉ mục chưa về / nghĩa không có ảnh (đúng từ#loại – không lấy ảnh của loại từ khác).
   *  w = px CSS, vai (SIZE) hoặc {w, photo}: photo = true CHỈ ở trang từ điển (tra từ) – ưu tiên ảnh Wikimedia (p) rồi mới tới icon/minh họa (m); thẻ học không bao giờ lấy p.
   *  ex = câu ví dụ của NGHĨA đang dạy: ảnh CẢNH (khóa trong s) chỉ hiện khi có câu (hiện câu dưới ảnh), không có câu → không hộp; o.capt = false: bề mặt tự hiện câu trong cột nội dung (trang từ điển), không chép dưới ảnh. */
  function slot(word, pos, gloss, w, ex) {
    if (!idx || !enabled()) return '';
    if (!loaded(word)) { need([word]); return ''; }   // mảnh chưa về: không chèn hộp rỗng (CLS 0); lần vẽ sau có ảnh
    const o = typeof w === 'object' && w ? w : { w }, k = KEY(word, pos), ph = o.photo ? idx.p[k] : '';
    if (ph) return pic(idx.base, ph, false, altOf(word, gloss), o.w, idx.pw.has(k), { a: true });
    const h = idx.m[k]; if (!h) return '';
    const scene = idx.s.has(k); if (scene && !ex) return '';
    return pic(idx.base, h, idx.x.has(k), altOf(word, gloss), o.w, idx.w.has(k), { a: idx.a.has(k), ex: scene && o.capt !== false ? String(ex) : '' });
  }
  /** tải trước ảnh của vài thẻ kế tiếp lúc RẢNH (không chặn tương tác): list = [[từ, loại], …] (≤ 3) */
  function prefetch(list) {
    if (!idx || !enabled() || typeof Image === 'undefined') return;
    const run = () => (list || []).slice(0, 3).forEach(([wd, ps]) => { const h = idx.m[KEY(wd, ps)]; if (h) { const im = new Image(); im.decoding = 'async'; im.crossOrigin = 'anonymous'; im.src = idx.base + h + '.webp'; } });
    need(list || []).then(() => (g.requestIdleCallback ? g.requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 300)));   // mảnh của các thẻ kế tiếp về trước khi thẻ hiện
  }
  // hiện sau decode() + mờ 150 ms; lỗi tải (CDN thiếu tệp / mạng) → ẨN hộp, GIỮ chỗ (không icon vỡ, CLS 0 – gỡ hộp sẽ làm xê dịch bố cục).
  // Chế độ tối: ảnh nền kem (không data-a) không hiện (display:none áp từ đầu → không xê dịch; !important vì hộp mang display:block nội tuyến).
  const D = g.document && g.document.documentElement ? g.document : null;
  if (D && D.addEventListener && !D.__vimg) {
    D.__vimg = 1;
    try {
      const st = D.createElement('style');
      st.textContent = '.vimg-js .vimg img{opacity:0;transition:opacity .15s ease}.vimg-js .vimg img.on{opacity:1}.vimg.gone{visibility:hidden}.vimg.gone+.vimg-ex{display:none!important}'
        + '@media (prefers-reduced-motion:reduce){.vimg-js .vimg img{transition:none}}'
        + ':root[data-theme="dark"] .vimg:not([data-a]),:root[data-theme="dark"] .vimg:not([data-a])+.vimg-ex{display:none!important}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .vimg:not([data-a]),:root:not([data-theme="light"]) .vimg:not([data-a])+.vimg-ex{display:none!important}}';
      (D.head || D.documentElement).appendChild(st); D.documentElement.classList.add('vimg-js');
    } catch (e) { /* bỏ qua */ }
    const show = i => { i.classList.add('on'); };
    D.addEventListener('load', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.closest && i.closest('.vimg')) (i.decode ? i.decode().then(() => show(i), () => show(i)) : show(i)); }, true);
    D.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.closest) { const b = t.closest('.vimg'); if (b) b.classList.add('gone'); } }, true);
  }
  const darkNow = () => { const D = g.document && g.document.documentElement, t = D && D.getAttribute('data-theme'); return t ? t === 'dark' : !!(g.matchMedia && g.matchMedia('(prefers-color-scheme: dark)').matches); };
  /** URL ảnh cho câu "nhìn ảnh" của bài học (đồng bộ, sau ready): '' khi cờ tắt / mảnh chưa về / không có đúng từ#loại / ảnh cảnh (cần câu ví dụ) / nền kem ở chế độ tối. */
  function quizUrl(word, pos) { if (!idx || !enabled() || !loaded(word)) return ''; const k = KEY(word, pos), h = idx.m[k]; return h && !idx.s.has(k) && (idx.a.has(k) || !darkNow()) ? idx.base + h + '.webp' : ''; }
  const has = (word, pos) => !!(idx && enabled() && idx.m[KEY(word, pos)]);
  /** → Promise<{ url (webp), avif, url2x?, alt, key, x2 } | null> */
  function get(word, pos, gloss) {
    if (mode() === 0) return Promise.resolve(null);
    const k = KEY(word, pos);
    return need([word]).then(() => idx).then(j => { if (!enabled()) return null; const h = j.m[k]; if (!h) return null; const u = j.base + h, x2 = j.x.has(k); return { url: u + '.webp', avif: j.w.has(k) ? '' : u + '.avif', url2x: x2 ? u + '@2x.webp' : '', alt: altOf(word, gloss), key: k, x2 }; });
  }
  const api = { enabled, mode, ready, need, loaded, get, slot, has, quizUrl, pic, prefetch, SIZE, key: KEY, pos: POS, _reset: () => { idx = null; loading = null; } };
  g.VImg = api;
})(typeof self !== 'undefined' ? self : this);
