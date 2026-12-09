/* D5 – Lỗi sai quay lại đúng lúc (docs/plans/dispatch-queue.md): lỗi vào Sổ lỗi sai kèm LOẠI lỗi; phiên kế có ≤ 2 câu biến thể, mỗi câu một dòng "Vì sao" bằng tiếng người học;
 * lỗi đóng khi đúng 2 lần, cách nhau ≥ 1 ngày (sai thì đếm lại từ đầu). Gói lười 'd5' (nạp từ js/mistake-variant.js); KHÔNG gọi AI máy chủ, không đụng công thức SRS.
 * Nhóm thử 50/50 như D2/D4: lk.d5b ∈ [0,100): [0,p) = on, [50,50+p) = đối chứng (p = cfg d5_pct, mặc định 50);
 * cfg d5='0' tắt khẩn · '1' bật cho mọi người (không đo) · lk.d5 / ?d5=0|1 ép tay. Demo / sandbox / trình duyệt tự động không bao giờ vào nhóm.
 * Đo (App.habTrack, 1 lượt/máy/ngày/sự kiện): d5_<on|c>_seen (có lỗi cũ đến hạn) · _done (xong một lượt) · _close (đóng ≥ 1 lỗi) · _c7 (đóng trong 7 ngày kể từ lần đầu thấy). */
(function (g) {
  const App = g.App, DAY = 864e5, CAP = 2;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const OFF = () => /[?&](sandbox|demo)=/.test(location.search + location.hash) || !!(navigator && navigator.webdriver);
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || '{}') || {}).v || {}; } catch (e) { return {}; } };
  /** Nhóm thử: 'on' | 'off' (đối chứng) | '' (ngoài thử nghiệm). */
  const arm = () => { try { if (OFF()) return ''; const c = cfg(), p = c.d5_pct == null ? 50 : +c.d5_pct; if (c.d5 === '0' || c.d5 === '1' || !(p > 0 && p <= 50)) return ''; let b = ls.get('lk.d5b'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.d5b', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const q = /[?&]d5=([01])\b/.exec(location.search + location.hash); if (q) ls.set('lk.d5', q[1]); const f = ls.get('lk.d5'); if (f === '1' || f === '0') return f === '1'; const c = cfg(); return OFF() || c.d5 === '0' ? false : c.d5 === '1' || arm() === 'on'; } catch (e) { return false; } };
  const tag = () => { const a = arm(); return a === 'on' ? 'on' : a === 'off' ? 'c' : ''; };
  const track = e => { const a = tag(); if (a && App.habTrack) App.habTrack('d5_' + a + '_' + e); };

  const nrm = s => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
  /** Loại lỗi (thuần, từ bản ghi): skip bỏ trống · hear nghe sai · spell gần đúng chỉ lệch chữ · cloze điền từ · meaning nhầm nghĩa · rule ngữ pháp · detail đọc hiểu · '' chưa rõ. */
  function type(x) {
    if (!x) return '';
    const k = f => (x[f + 'K'] && x[f + 'K'].k) || '';
    if (k('given') === '(bỏ trống)' || x.given === '(bỏ trống)') return 'skip';
    if (x.kind === 'listening' || k('q') === 'Gõ lại từ bạn nghe được') return 'hear';
    if (x.kind === 'grammar') return 'rule';
    if (x.kind === 'reading') return 'detail';
    if (x.kind === 'vocab') {
      const a = nrm(x.answer), gv = nrm(x.given);
      if (a && gv && a !== gv && /^[a-z' -]+$/.test(a) && /^[a-z' -]+$/.test(gv) && lev(a, gv) <= 2) return 'spell';
      return k('q') === 'Điền từ: {sentence}' ? 'cloze' : 'meaning';
    }
    return '';
  }
  /** Một dòng "vì sao" bằng tiếng người học (t() → 15 ngôn ngữ). */
  function why(ty) {
    const t = g.t || (s => s);
    return ({
      skip: t('Bạn đã bỏ qua câu này – cứ thử trả lời, sai cũng không sao: tự nhớ lại giúp nhớ lâu hơn.'),
      hear: t('Tai chưa quen âm này – nghe lại chậm rồi gõ từng âm.'),
      spell: t('Gần đúng rồi – chỉ lệch vài chữ cái, nhìn kỹ cách viết.'),
      cloze: t('Từ này đúng nghĩa nhưng chưa đúng chỗ – xem từ đi cùng với nó trong câu.'),
      meaning: t('Dễ nhầm với từ có nghĩa gần – so hai nghĩa rồi chọn lại.'),
      rule: t('Quy tắc chưa chắc – nhìn dấu hiệu trong câu (thì, chủ ngữ) trước khi chọn.'),
      detail: t('Đáp án nằm ngay trong bài – tìm câu chứa nó rồi mới chọn.'),
    })[ty] || '';
  }
  /** Dòng giải thích hiện sau khi trả lời: giải thích có sẵn của câu (câu đầu, ngắn) nếu là ngữ pháp, còn lại theo loại lỗi. */
  function line(x, explain) {
    const e = x && x.kind === 'grammar' ? String(explain || '').trim().split(/(?<=[.!?。])\s/)[0] : '';
    return e && e.length <= 140 ? e : why(x && (x.et || type(x)));
  }
  /** Gắn loại lỗi + mốc thấy đầu tiên vào mọi lỗi chưa có. → true nếu có đổi (để lưu). */
  function stamp(list, now) { let ch = false; for (const x of list) { if (x.et == null) { x.et = type(x); ch = true; } if (!x.t0) { x.t0 = x.at || now || Date.now(); ch = true; } } return ch; }
  /** Một bước chấm: đúng 2 lần, cách nhau ≥ 1 ngày, mới đóng; sai → đếm lại; lỗi ghi lại sau lần đúng cuối → đếm lại. → { fixed, due }. */
  function step(x, ok, now) {
    const z = x.d5 || (x.d5 = { n: 0, at: 0 });
    if ((x.at || 0) > z.at) z.n = 0;
    if (!ok) { z.n = 0; return { fixed: false, due: 0 }; }
    if (z.n === 0) { z.n = 1; z.at = now; return { fixed: false, due: now + DAY }; }
    if (now - z.at >= DAY) { z.n = 2; return { fixed: true, due: 0 }; }
    return { fixed: false, due: z.at + DAY };
  }
  const closed = x => { track('close'); if (x && x.t0 && Date.now() - x.t0 <= 7 * DAY) track('c7'); };
  App.d5Arm = arm; App.d5On = on;
  g.D5 = { CAP, DAY, arm, on, type, why, line, stamp, step, closed, track };
})(typeof self !== 'undefined' ? self : this);
