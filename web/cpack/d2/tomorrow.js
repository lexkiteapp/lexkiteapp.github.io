/* 🌙 D2 · Kết bài có lý do quay lại (docs/plans/dispatch-queue.md D2; gói lười 'd2', chỉ nạp từ js/remind.js khi nhóm thử D2 = on).
 * Dưới màn "Hoàn thành bài học" chèn MỘT khối: "Hôm nay bạn đã" (3 việc đã xong, đọc từ chính màn kết) + "Ngày mai" (tên tình huống + 3 từ sẽ gặp)
 * + xin quyền nhắc ngay lúc này (một lần; "Để sau" → luật askDue trong remind.js: ≥ 7 ngày + ≥ 3 ngày học mới; không bao giờ > 2 lần đời).
 * Dữ liệu ngày mai = đúng cái bài kế tiếp sẽ chọn (Ux1.plan/unitAt/words, chỉ đọc); không có → bài chưa xong kế tiếp trên lộ trình (App.pathNext); không có nữa → không dựng khối (không bịa).
 * Chỉ dùng token Lexkite Kit (biến CSS style.css :root), chữ qua t() (nhóm i18n 'remind'). Không đụng lịch nhắc đã có, không thêm lời nhắc nào (≤ 1/ngày giữ nguyên ở remind.js). */
(function (g) {
  'use strict';
  const App = g.App; if (!App || g.D2) return;
  const t = (k, v) => (typeof g.t === 'function' ? g.t(k, v) : k), esc = s => (g.UI && g.UI.esc ? g.UI.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'));
  const key = w => String(w || '').toLowerCase().trim();
  const num = (k, d) => { try { return parseInt(localStorage.getItem(k) || '', 10) || d; } catch (e) { return d; } };

  /** Thuần (test): gộp danh sách từ → tối đa 3 từ khác nhau, ưu tiên từ CHƯA có trong sổ. */
  const pick3 = (lists, cards) => { const seen = new Set(), out = []; for (const l of lists) for (const w of (l || [])) { const k = w && key(w.word); if (k && !seen.has(k) && !(cards || {})[k]) { seen.add(k); out.push(String(w.word)); } } return out.slice(0, 3); };

  /** Tình huống + 3 từ của bài kế tiếp. null = không xác định được (khối không hiện). */
  async function tomorrow() {
    const cards = (App.state && App.state.cards) || {};
    try {
      const U = g.Ux1, E = g.LessonEngine;
      if (U && U.plan && U.unitAt && U.words && E) {
        const n = Math.max(0, num('lk.lsn.path', 0)), L = g.LESSON_STORIES || [], has = { story: L.filter(s => s.kind === 'story').length, radio: L.filter(s => s.kind === 'radio').length };
        const plan = U.plan(E, Object.values(cards), has, n), node = plan[n % plan.length], u = U.unitAt(n, plan.length), words = pick3([U.words(n, plan.length, node.kind), u.words], cards);
        if (u.name && words.length) return { name: String(u.name), words };
      }
    } catch (e) { /* rơi về lộ trình */ }
    try {
      const pn = App.pathNext ? await App.pathNext() : null, tp = pn && pn.unit && pn.unit.topic, words = tp ? pick3([tp.words], cards) : [];
      if (tp && tp.name && words.length) return { name: String(tp.name), words };
    } catch (e) { /* không có dữ liệu thật → không hiện */ }
    return null;
  }

  // Màn kết có thể đến sau màn "Lên cấp" → chờ tới 5 phút
  const endRoot = () => document.querySelector('#lsn[data-lesson-done]');
  const whenEnd = () => new Promise(res => { const r = endRoot(); if (r) return res(r); const mo = new MutationObserver(() => { const x = endRoot(); if (x) { mo.disconnect(); res(x); } }); mo.observe(App.view || document.body, { childList: true, subtree: true }); setTimeout(() => { mo.disconnect(); res(null); }, 300e3); });

  // Gọn (≤ ~⅓ chiều cao cũ): 3 việc đã xong = 3 chip một hàng (xuống dòng khi hẹp), "Ngày mai" = tên + 3 từ cùng một hàng, hỏi quyền = 1 dòng + 2 nút
  const S = {
    card: 'display:flex;flex-direction:column;gap:var(--sp-2,.5rem);padding:var(--sp-3,.75rem);border:2px solid var(--line);border-radius:var(--r-lg);background:var(--surface);box-shadow:0 3px 0 0 var(--ledge);color:var(--text)',
    h: 'margin:0;font-size:11px;line-height:14px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)',
    row: 'display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .375rem;margin:0;padding:0;list-style:none',
    li: 'display:inline-flex;align-items:center;gap:.25rem;min-height:28px;padding-inline:.5rem .625rem;border:1px solid var(--line-2);border-radius:var(--r-pill);font-size:13px;line-height:16px;font-weight:700;color:var(--heading)',
    ic: 'font-size:16px;color:var(--done)',
    chip: 'display:inline-flex;align-items:center;min-height:28px;padding:0 .625rem;border:1px solid var(--line-2);border-radius:var(--r-pill);background:var(--chip);font-size:13px;font-weight:700;color:var(--done-ink)',
    btn: 'flex:1;min-height:44px;padding:0 .75rem;border-radius:var(--r-md);font:inherit;font-size:15px;font-weight:800;cursor:pointer',
  };
  const BTN_Y = S.btn + ';border:0;background:linear-gradient(90deg,var(--cta-2),var(--cta-1));color:var(--cta-ink);box-shadow:0 3px 0 0 var(--cta-lip)', BTN_N = S.btn + ';border:2px solid var(--line-2);background:transparent;color:var(--heading)';
  const iso = v => '\u2068' + v + '\u2069'; // cô lập hướng chữ (như <bdi>): số/đơn vị không đảo dấu ":" trong câu RTL

  // 3 việc đã xong – đọc từ chính màn kết (cùng số, cùng định dạng theo ngôn ngữ)
  const done3 = root => {
    const tile = i => { const e = root.querySelector('.lsn-tiles > div:nth-child(' + i + ')'); return e && !e.hidden ? (e.firstElementChild && e.firstElementChild.textContent || '').trim() : ''; };
    const w = parseInt(tile(4), 10), acc = num('lk.lsn.acc', -1), mins = tile(3), out = [];
    out.push(w > 0 ? t('Từ mới đã học: {n}', { n: iso(w) }) : t('Hoàn thành một bài học'));
    if (acc >= 0 && acc <= 100) out.push(t('Trả lời đúng: {a}%', { a: iso(acc) }));
    if (mins) out.push(t('Thời gian học: {m}', { m: iso(mins) }));
    return out;
  };

  /** Dựng khối dưới màn kết. h.ask() (remind.js d2Ask) → null (không hỏi được: đã cho phép/chặn/chưa đến hạn) | { yes, no }. true = đã dựng. */
  async function mount(h) {
    const tok = App.routeToken ? App.routeToken() : 0;
    const root = await whenEnd(); if (!root || (App.routeStale && App.routeStale(tok))) return false;
    if (root.querySelector('.lsn-d2')) return true; // đã dựng (nạp lại gói)
    const T = await tomorrow(); if (!T || !root.isConnected || (App.routeStale && App.routeStale(tok))) return false;
    const cta = root.querySelector('.lsn-cta'); if (!cta || !cta.parentNode) return false;
    const ic = '<span class="material-symbols-outlined" style="' + S.ic + '" aria-hidden="true">check_circle</span>';
    const sec = document.createElement('section'); sec.className = 'lsn-d2'; sec.setAttribute('aria-labelledby', 'd2Tm'); sec.style.cssText = S.card;
    sec.innerHTML = '<h2 style="' + S.h + '">' + esc(t('Hôm nay bạn đã làm được')) + '</h2><ul style="' + S.row + '">' + done3(root).map(x => '<li style="' + S.li + '">' + ic + '<span dir="auto">' + esc(x) + '</span></li>').join('') + '</ul>' +
      '<div style="border-top:1px solid var(--line);padding-top:var(--sp-2,.5rem);display:grid;gap:.25rem"><h2 id="d2Tm" style="' + S.h + '">' + esc(t('Ngày mai')) + '</h2><div style="display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .5rem"><span style="font-size:16px;line-height:24px;font-weight:800;color:var(--heading)">' + esc(T.name) + '</span>' +
      '<span style="display:flex;flex-wrap:wrap;gap:.25rem" lang="en" role="group" aria-label="' + esc(t('Bạn sẽ gặp các từ:')) + '">' + T.words.map(w => '<span style="' + S.chip + '">' + esc(w) + '</span>').join('') + '</span></div></div>';
    cta.parentNode.insertBefore(sec, cta);
    // Xin quyền SAU khi khối đã hiện (đếm ask_show đúng lúc người học thấy): null = không hỏi (đã cho phép/chặn, hoặc chưa đến hạn hỏi lại)
    const ask = h && h.ask ? await h.ask().catch(() => null) : null;
    if (ask && sec.isConnected) {
      const box = document.createElement('div'); box.className = 'lsn-d2a'; box.style.cssText = 'border-top:1px solid var(--line);padding-top:var(--sp-2,.5rem);display:grid;gap:.375rem';
      box.innerHTML = '<div style="font-size:15px;line-height:20px;font-weight:700;color:var(--heading)">' + esc(t('Nhắc bạn quay lại vào ngày mai?')) + ' <span style="font-size:12px;font-weight:600;color:var(--muted)">' + esc(t('Tối đa 1 lần mỗi ngày, tắt bất cứ lúc nào.')) + '</span></div>' +
        '<div style="display:flex;gap:.5rem"><button type="button" id="d2Y" style="' + BTN_Y + '">' + esc(t('Có, nhắc mình')) + '</button><button type="button" id="d2N" style="' + BTN_N + '">' + esc(t('Để sau')) + '</button></div>';
      sec.appendChild(box);
      const close = () => { if (box.isConnected) box.remove(); };
      box.querySelector('#d2N').onclick = () => { ask.no(); close(); };
      box.querySelector('#d2Y').onclick = async () => { close(); try { await ask.yes(); } catch (e) { /* quyền bị từ chối: đã ghi nhận ở remind.js */ } };
    }
    return true;
  }
  g.D2 = { mount, tomorrow, pick3 };
})(typeof self !== 'undefined' ? self : this);
