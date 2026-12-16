/* TPhoto – giáo viên ẢNH (hình minh họa do AI tạo: Emma Carter, James Miller) thay giáo viên 2D ở MỌI màn (docs/CHARACTERS.md §Giáo viên ảnh).
 * MẶC ĐỊNH NẰM Ở ĐÂY: nạp xong là Chars.slot/img/still/poster/avatar/name trả ảnh + tên Emma/James, nơi gọi không phải xin. Cờ tắt → nguyên bản 2D.
 * Gói lười: web/js/bundles.js (danh sách TEACH) đặt tệp này ĐẦU mọi gói có giáo viên; cổng scripts/test/tphoto.mjs đỏ khi màn gọi Chars.* mà gói thiếu nó. Bài học + Call: thêm cpack/teacher/live.js.
 * Ảnh WebP 320/640 w, nền trong suốt, 13 biểu cảm/người (scripts/teach/photo-build.sh) + avatar 192/384 vuông (photo-avatar.sh).
 * Cờ: cfg tphoto='0' tắt khẩn (về 2D ngay) · '1' mọi người · trống (chưa tải cấu hình, khách mới) = BẬT; chỉ đặt tphoto_pct (≤ 50) mới chia nhóm thử (lk.tphotob) · lk.tphoto / ?tphoto=0|1 ép tay. Demo / sandbox / trình duyệt tự động = 2D trừ khi ép.
 * Người: vai cố định ama = Emma, carlos = James (Call, thẻ nói: lời + giọng thu sẵn theo vai). Giáo viên DẪN (Chars.slot, bài học) theo lựa chọn ở Cài đặt (lk.tpw). */
(function (g) {
  if (g.TPhoto) return;
  const D = g.document, ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const OFF = () => /[?&](sandbox|demo)=/.test(location.search + location.hash) || !!(navigator && (navigator.webdriver || /jsdom/i.test(navigator.userAgent || '')));
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || '{}') || {}).v || {}; } catch (e) { return {}; } };
  /** Nhóm thử: 'on' | 'off' (đối chứng) | '' (ngoài thử nghiệm). */
  const arm = () => { try { if (OFF()) return ''; const c = cfg(), p = c.tphoto_pct == null ? 50 : +c.tphoto_pct; if (c.tphoto === '0' || c.tphoto === '1' || !(p > 0 && p <= 50)) return ''; let b = ls.get('lk.tphotob'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.tphotob', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const q = /[?&]tphoto=([01])\b/.exec(location.search + location.hash); if (q) ls.set('lk.tphoto', q[1]); const f = ls.get('lk.tphoto'); if (f === '1' || f === '0') return f === '1'; const c = cfg(); return OFF() || c.tphoto === '0' ? false : c.tphoto === '1' || c.tphoto_pct == null || arm() === 'on'; } catch (e) { return false; } };
  const who = () => (ls.get('lk.tpw') === 'james' ? 'james' : 'emma');
  const setWho = w => { ls.set('lk.tpw', w === 'james' ? 'james' : 'emma'); try { g.dispatchEvent(new Event('lexkite:tpw')); } catch (e) { /* bỏ qua */ } };
  // Vai (ama/carlos của mã cũ) → người ảnh: người học chọn Emma → ama = Emma, carlos = James; chọn James → đổi chỗ (truyện hai người vẫn đủ hai người, giọng theo người)
  const person = w => ((g.Chars ? g.Chars.id(w) : w) === 'carlos') === (who() === 'emma') ? 'james' : 'emma';
  const role = w => ((g.Chars ? g.Chars.id(w) : w) === 'carlos' ? 'james' : 'emma'); // vai cố định (không theo lựa chọn)
  const voiceOf = p => (p === 'james' ? 'carlos' : 'ama');
  const NAME = { emma: 'Emma Carter', james: 'James Miller' }, SIZE = { emma: [1080, 1397], james: [1122, 1397] }; // cỡ gốc (cắt chung mỗi người – photo-build.sh)
  const FALLBACK = {}; // chỗ cho biểu cảm một người chưa có ảnh (hiện đủ 13/13 cả hai)
  const EXPR = ['neutral', 'attentive', 'speak', 'warm', 'radiant', 'think', 'surprise', 'thumbs', 'fist', 'concern', 'clap', 'laugh'];
  // tư thế 2D cũ → biểu cảm ảnh. Đang học = neutral/attentive · chào/đúng = warm · đúng liên tiếp/hoàn thành = thumbs/fist · kỷ lục = surprise · sai/giải thích = think · đồng cảm = concern · vỗ tay = clap · cười vui = laugh
  const POSE = { talk: 'warm', wave: 'warm', happy: 'warm', listen: 'attentive', point: 'attentive', explain: 'speak', encourage: 'radiant', laugh: 'laugh', cheer: 'warm', clap: 'clap', thumbs_up: 'thumbs', concern: 'concern', thinking: 'think', empathy: 'concern', surprise: 'surprise', hold_card: 'neutral', count: 'neutral' };
  const ex = (p, e) => { e = (FALLBACK[p] && FALLBACK[p][e]) || e; return EXPR.includes(e) ? e : 'neutral'; };
  const url = (p, e, w) => `cpack/teacher/${p}/${ex(p, e)}-${w}.webp`;
  const alt = p => { try { return g.t('{n}, giáo viên tiếng Anh (hình minh họa do AI tạo)', { n: NAME[p] }); } catch (e) { return NAME[p]; } };
  /** <img> ảnh giáo viên; o.w = bề ngang CSS thật (px): ≤ 160 chỉ cần bản 320 (đủ 2×), lớn hơn thêm bản 640; lỗi tải → o.fb (ảnh 2D) nếu có. */
  const img = (p, e, o = {}) => { const [w, h] = SIZE[p], s = url(p, e, 320); return `<img class="${o.cls || ''} tph tph-${p === 'james' ? 'j' : 'e'}" src="${s}"${o.w <= 160 ? '' : ` srcset="${s} 1x, ${url(p, e, 640)} 2x"`} alt="${o.alt == null ? alt(p) : o.alt}" width="${o.w || w}" height="${o.w ? Math.round(o.w * h / w) : h}" decoding="async"${o.lazy ? ' loading="lazy"' : ''}${o.fb ? ` data-fb="${o.fb}" onerror="if(this.dataset.fb){this.removeAttribute('srcset');this.src=this.dataset.fb;this.removeAttribute('data-fb')}"` : ''}>`; };
  const CSS = 'img.tslot-img.tph-e{aspect-ratio:1080/1397}img.tslot-img.tph-j{aspect-ratio:1122/1397}';
  let css = 0;
  const init = () => { if (!css && D && D.head) { css = 1; D.head.insertAdjacentHTML('beforeend', `<style id="tph-css">${CSS}</style>`); } };

  // ── Chars.*: bọc MỘT chỗ. R = bản 2D gốc (dự phòng khi ảnh lỗi + khi tắt cờ) ──
  const R = {}, H = { xs: 48, s: 72, m: 112, l: 152, xl: 208 }, pose = (p, d) => POSE[p] || d || 'warm';
  const NEW = {
    slot: (w, o = {}) => { // khung/bệ/hình học của teacher-slot.js giữ nguyên, chỉ đổi ruột ảnh
      init(); const p = person(w), sz = H[o.size] ? o.size : 'm', a = o.alt != null ? o.alt : /^(m|l|xl)$/.test(sz) ? alt(p) : '', html = R.slot(w, Object.assign({}, o, { clip: false, idle: false, loop: false, alt: a }));
      return html.replace(/<img [^>]*>/, () => img(p, pose(o.pose), { cls: 'tslot-img', alt: a, lazy: o.lazy !== false, w: Math.round(H[sz] * 1.2 * SIZE[p][0] / SIZE[p][1]), fb: R.still(w, o.pose) }));
    },
    img: (w, o = {}) => {
      const p = role(w), k = o.kind || (o.pose ? 'still' : 'avatar'), n = o.size || 48, a = o.alt == null ? alt(p) : o.alt;
      if (k === 'avatar') return `<img class="${o.cls || 'chr'}" src="${NEW.avatar(w)}" srcset="${NEW.avatar(w)} 1x, cpack/teacher/${p}/avatar-384.webp 2x" alt="${a}" width="${n}" height="${n}" decoding="async"${o.lazy ? ' loading="lazy"' : ''}>`;
      return img(p, pose(o.pose), { cls: o.cls || 'chr', alt: a, lazy: o.lazy, w: n, fb: k === 'still' ? R.still(w, o.pose) : R.poster(w) });
    },
    still: (w, ps) => url(role(w), pose(ps), 640), // ảnh rời cho canvas (thẻ chia sẻ, video nhật ký)
    poster: w => url(role(w), 'warm', 320),
    avatar: w => `cpack/teacher/${role(w)}/avatar-192.webp`,
    clip: () => '', // không có clip 2D khi ảnh bật (clip trạng thái của ảnh: live.js)
    name: (w, guide) => NAME[guide ? person(w) : role(w)].split(' ')[0], // guide = giáo viên dẫn (đúng người Chars.slot đang vẽ)
  };
  const hook = () => { // gọi lại được: characters.js nạp lần hai (gói 'pas') gán đè → nó tự gọi TPhoto.hook()
    const C = g.Chars; if (!C) return;
    for (const k of Object.keys(NEW)) { const f = C[k]; if (!f || f.__tph) continue; R[k] = f; C[k] = (...a) => (on() ? NEW[k] : R[k])(...a); C[k].__tph = 1; }
  };
  hook(); if (!g.Chars && g.addEventListener) g.addEventListener('DOMContentLoaded', hook);
  if (g.App) g.App.tpArm = arm;
  g.TPhoto = { on, arm, who, setWho, person, role, voiceOf, EXPR, POSE, NAME, url, ex, img, cfg, OFF, ls, init, hook, expr: p => POSE[p] || 'neutral' };
})(typeof self !== 'undefined' ? self : this);
