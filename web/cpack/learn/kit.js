/* 🧩 Màn học → Stitch Kit (lô A2): bộ khung chung cho các màn port tay #/usage · #/letters · #/path · #/tracks (cờ ux1 + công tắc khẩn lv2_kill,
 * xem window.LK_LV2 trong js/bundles.js). Class Tailwind lt:/dk: theo mẫu brand/stitch/v2/{usage,letters,path}-*.html + v2q gap-vpath/gap-usage,
 * biên dịch sẵn vào css/st-v2-learn-<màn>.css (nhóm v2-learn-<màn> của scripts/build-stitch-css.mjs, phạm vi .v2s-learn-<màn>; khung frame({ css: '<màn>' })). Không chứa chữ học – nhãn qua t().
 * Bài học từ #3736: KHÔNG dùng class `grid` nhiều cột (style.css:468 ép 1 cột ở mobile) → flex; #view của trang Stitch không có lề → cột tự px-4;
 * hàng "Ngày n a/b" (path-day.js chèn sau) đưa vào cột; móc bằng data-*, không trùng class CSS cũ.
 * @icons arrow_back chevron_right expand_more */
(function (g) {
  'use strict';
  const App = g.App; if (!App || App.LK2) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Màu: biến vai trò của app (--surface/--line/--text… tự đổi sáng/tối, cùng bảng Lexkite Kit) → 1 rule cho cả 2 giao diện, CSS màn ≤ 10 KB gz
  const K = {
    BTN: 'w-11 h-11 shrink-0 rounded-2xl border-2 flex items-center justify-center active:translate-y-[2px] transition-all bg-[var(--surface)] border-[var(--line)] shadow-[0_3px_0_0_var(--line-2)] text-[var(--heading)]',
    CARD: 'rounded-2xl border-2 bg-[var(--surface)] border-[var(--line)] shadow-[0_3px_0_0_var(--line-2)]',
    SOFT: 'rounded-xl border bg-[var(--bg)] border-[var(--line)]',
    CHIP: 'min-h-[44px] shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-[1.5px] font-bold text-[13px] active:translate-y-[1px] transition-transform bg-[var(--surface)] border-[var(--line-2)] text-[var(--text)] shadow-[0_2px_0_0_var(--line-2)] hover:bg-[var(--surface-2)]',
    TAB_ON: 'min-h-[44px] shrink-0 px-3.5 py-2 rounded-xl text-[13px] font-extrabold inline-flex items-center gap-1.5 border-2 bg-[var(--accent-soft)] border-[#2BA39A] text-[var(--heading)] shadow-[0_2px_0_0_var(--line-2)]',
    TAB_OFF: 'min-h-[44px] shrink-0 px-3.5 py-2 rounded-xl text-[13px] font-bold inline-flex items-center gap-1.5 border bg-[var(--surface)] border-[var(--line)] text-[var(--muted)] hover:bg-[var(--surface-2)]',
    CNT: 'text-[11px] px-1.5 py-0.5 rounded-md font-extrabold bg-[var(--surface-2)] text-[var(--muted)]',
    PRI: 'min-h-[48px] px-4 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-1.5 text-center active:translate-y-[2px] transition-all bg-[var(--heading)] text-[var(--bg)] shadow-[0_3px_0_0_#082425] lt:bg-[#0F3D3E] lt:text-[#ffffff] dk:bg-[var(--teal-1)] dk:text-[#ffffff]',
    CTA: 'min-h-[52px] px-5 rounded-2xl font-extrabold text-base inline-flex items-center justify-center gap-2 text-center active:translate-y-[2px] transition-all bg-[#F59E0B] text-[#1A0E0B] shadow-[0_4px_0_0_#B45309]',
    SEC: 'min-h-[48px] px-4 rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-1.5 text-center border-2 active:translate-y-[2px] transition-all bg-[var(--surface)] border-[var(--line)] text-[var(--heading)] shadow-[0_3px_0_0_var(--line-2)]',
    TAG: 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-extrabold text-[11px] border bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--line-2)]',
    TAG_N: 'inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold text-[11px] bg-[var(--surface-2)] text-[var(--muted)]',
    TAG_W: 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] bg-[var(--gold-soft)] text-[var(--text)]',
    MUTED: 'text-[var(--muted)]', TEAL: 'text-[var(--accent-text)]', INK: 'text-[var(--heading)]', BODY: 'text-[var(--text)]',
    RED: 'text-[var(--again-text)]', GOOD: 'text-[var(--good-text)]', AMBER: 'lt:text-[#8A4B00] dk:text-[#FCD34D]',
    H3: 'text-xs font-black uppercase tracking-wider flex items-center gap-1.5 text-[var(--heading)]',
    // Lớp khung cũ còn nằm trong màn "khoác áo" (chữ/logic giữ nguyên ở file gốc): thẻ, nút, chip, ô nhập, gợi ý, thanh tiến độ → kiểu Kit
    LEGACY: '[&_.card]:rounded-2xl [&_.card]:border-2 [&_.card]:bg-[var(--surface)] [&_.card]:border-[var(--line)] [&_.card]:shadow-[0_3px_0_0_var(--line-2)]'
      + ' [&_.btn]:min-h-[44px] [&_.btn]:rounded-2xl [&_.btn]:font-extrabold [&_.btn]:border-2 [&_.btn]:bg-[var(--surface)] [&_.btn]:border-[var(--line)] [&_.btn]:text-[var(--heading)] [&_.btn]:shadow-[0_3px_0_0_var(--line-2)]'
      + ' [&_.btn.primary]:bg-none [&_.btn.primary]:border-transparent [&_.btn.primary]:text-[#ffffff] [&_.btn.primary]:shadow-[0_3px_0_0_#082425] lt:[&_.btn.primary]:bg-[#0F3D3E] dk:[&_.btn.primary]:bg-[var(--teal-1)]'
      + ' [&_.btn.ghost]:shadow-none [&_.btn.ghost]:border-transparent [&_.btn.ghost]:bg-[var(--accent-soft)] [&_.btn.ghost]:text-[var(--accent-text)]'
      + ' [&_.chip]:rounded-full [&_.chip]:font-bold [&_.chip]:bg-[var(--surface-2)] [&_.chip]:text-[var(--muted)] [&_.chip.ok]:bg-[var(--good-soft)] [&_.chip.ok]:text-[var(--good-text)]'
      + ' [&_.input]:rounded-xl [&_.input]:border-2 [&_.input]:bg-[var(--surface)] [&_.input]:border-[var(--line)] [&_.tip]:rounded-xl [&_.tip]:bg-[var(--gold-soft)]'
      + ' [&_.progress]:rounded-full [&_.progress]:bg-[var(--surface-2)] [&_.progress>i]:rounded-full [&_.progress>i]:bg-[#2BA39A] [&_.muted]:text-[var(--muted)] [&_h2]:text-[var(--heading)] [&_h3]:text-[var(--heading)]',
  };
  K.ROOT = 'st v2 v2-learn antialiased';
  K.COL = 'w-full flex flex-col relative px-4 pb-10 lg:max-w-3xl lg:mx-auto ' + K.BODY;
  K.esc = esc;
  K.ms = (n, c) => `<span class="material-symbols-rounded${c ? ' ' + c : ''}" aria-hidden="true">${n}</span>`;
  K.EN = (s, c) => `<span lang="en" translate="no"${c ? ` class="${c}"` : ''}>${esc(s)}</span>`;
  // Đầu trang: nút Quay lại + dòng nhỏ (kicker) + tiêu đề + vùng phải (đồng hồ, UK/US…)
  K.header = o => `<header class="w-full min-h-14 py-2 flex items-center justify-between gap-2 border-b border-[var(--line)]">
      <button type="button" data-href="${esc(o.back || '#/home')}" aria-label="${esc(t('Quay lại'))}" class="${K.BTN}">${K.ms('arrow_back', 'text-[22px] rtl:-scale-x-100')}</button>
      <div class="flex-1 min-w-0 flex flex-col">${o.kicker ? `<span class="text-[11px] font-bold uppercase tracking-wider ${K.MUTED}">${esc(o.kicker)}</span>` : ''}<h1 class="tk-display text-lg lg:text-[22px] font-extrabold leading-tight break-words line-clamp-2 m-0 ${K.INK}" title="${esc(o.title)}">${esc(o.title)}</h1>${o.subtitle ? `<span class="text-[11px] font-bold uppercase tracking-wider ${K.MUTED}">${esc(o.subtitle)}</span>` : ''}</div>
      ${o.right || ''}</header>`;
  // Khung trang: o.css = tên file CSS màn (usage|letters|path); data-lv2="<màn>" là móc cho test/ảnh; skin = lớp áo cho phần khung cũ còn lại bên trong
  K.frame = o => `<div class="v2s-learn-${o.css}"><div class="${K.ROOT}" data-lv2="${esc(o.id)}"><div class="${K.COL} ${o.skin || ''}">${K.header(o)}${o.sub ? `<p class="mt-2 mb-0 text-[13px] leading-snug ${K.MUTED}">${o.sub}</p>` : ''}<div class="pt-3 flex flex-col gap-4 min-w-0">${o.body}</div></div></div></div>`;
  K.bodyOn = () => { document.body.classList.add('st', 'v2on'); App.onCleanup && App.onCleanup(() => document.body.classList.remove('st', 'v2on')); };
  // Hàng "Ngày n a/b" (path-day.js chèn vào đầu #view, có thể sau khi trang vẽ) → vào cột có lề 16 px
  K.dayRow = view => {
    const fit = () => { const row = view.querySelector(':scope > .day-bar:not(.day-chip)'), col = view.querySelector('[data-lv2] > div'); if (row && col) col.insertBefore(row, col.children[1] || null); };
    fit(); if (!g.MutationObserver) return; const mo = new MutationObserver(fit); mo.observe(view, { childList: true });
    const stop = () => mo.disconnect(); setTimeout(stop, 8000); App.onCleanup && App.onCleanup(stop);
  };
  K.mount = (view, html) => { view.innerHTML = html; K.bodyOn(); K.dayRow(view); return view.querySelector('[data-lv2]'); };
  // CSS màn (≤ 10 KB gz) về rồi mới dựng: không nháy khung trần. Trả false nếu người học đã rời trang trong lúc chờ.
  K.css = async n => { const tok = location.hash; if (App.loadCss) await App.loadCss(`css/st-v2-learn-${n}.css`); return location.hash === tok; };
  App.LK2 = K;
})(self);
