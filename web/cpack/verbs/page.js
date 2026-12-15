/* 🔤 Chia động từ – #/verb, #/verb/<động từ> theo Stitch v2 brand/stitch/v2/verb-{light,dark}.html (port tay lt:/dk: như cpack/irregular/table.js
 * → css/st-v2-verb.css, nhóm v2-verb trong scripts/build-stitch-css.mjs). Gói lười 'verbv2' (cờ ux1): verbs.js gọi App.verbV2 khi gói có mặt,
 * thiếu thì vẽ bản cũ. Dữ liệu + chữ dùng chung với bản cũ qua App.verbKit (một nguồn). IPA/CEFR/mẫu A-B-C của động từ bất quy tắc: js/irv/core.json.
 * Mẫu không vẽ mà bản cũ có (không cắt): UK/US → đầu trang; nhận diện dạng đã chia → dòng dưới ô tìm; cách đọc -ed/-s + quy tắc chính tả → thẻ
 * "Tense notes"; Chủ động/Bị động + Khẳng định/Phủ định/Nghi vấn → dưới hàng tab nhóm thì; modal can/must… + trang chính dùng cùng khối.
 * Bỏ chữ mẫu bịa: nguồn gốc từ (Middle English), "IELTS Band 5–7 traps", giải thích go/come tự viết – thay bằng nghĩa thật của 2 từ.
 * @icons arrow_back search close info volume_up lightbulb route arrow_forward schema check grid_view play_arrow expand_more cancel cancel check_circle quiz bolt bookmark_add edit_note trending_up psychology menu_book block */
(function (g) {
  'use strict';
  const App = g.App, K = App && App.verbKit; if (!K) return;
  const { $, $$, esc } = UI, V = K.V;
  const ROOT = 'st v2 v2-verb antialiased', COL = 'w-full flex flex-col relative px-4 pb-8 lg:max-w-3xl lg:mx-auto';
  const BTN = 'w-11 h-11 shrink-0 rounded-2xl border-2 flex items-center justify-center active:translate-y-[2px] transition-all lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:shadow-[0_3px_0_0_#E2D5C7] lt:text-[#141819] dk:bg-[#10252B] dk:border-[var(--line-2)] dk:shadow-[0_3px_0_0_#051013] dk:text-[#E2E8F0]';
  const CARD = 'rounded-2xl border-2 lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:shadow-[0_3px_0_0_#E2D5C7] dk:bg-[#10252B] dk:border-[var(--line)] dk:shadow-[0_3px_0_0_#051013]';
  const SOFT = 'rounded-xl border lt:bg-[#FBF7F1] lt:border-[#EDE3D8] dk:bg-[#0E1E22] dk:border-[var(--line)]';
  const CHIP = 'min-h-[44px] shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-[1.5px] font-bold text-[13px] active:translate-y-[1px] transition-transform lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:text-[var(--text)] lt:shadow-[0_2px_0_0_#E2D5C7] lt:hover:bg-[#FAF3EB] dk:bg-[#10252B] dk:border-[var(--line-2)] dk:text-[#E2E8F0] dk:shadow-[0_2px_0_0_#051013]';
  const SEG_ON = 'min-h-[44px] px-3 rounded-xl font-extrabold text-xs flex items-center justify-center text-center transition-all lt:bg-[#ffffff] lt:text-[var(--accent-text)] lt:shadow-[0_2px_0_0_#D5C4B2] dk:bg-[#142E35] dk:text-[var(--accent-text)] dk:border dk:border-[var(--line-2)] dk:shadow-[0_2px_0_0_#051013]';
  const SEG_OFF = 'min-h-[44px] px-3 rounded-xl font-bold text-xs flex items-center justify-center text-center transition-all lt:text-[#5A4E45] dk:text-[#A5B4C0]';
  const SEGBOX = 'p-1 rounded-2xl inline-flex gap-1 border lt:bg-[#EFE5D8] lt:border-[#E2D5C7] dk:bg-[#0B191D] dk:border-[var(--line)]';
  const TAB_ON = 'min-h-[44px] px-2 rounded-xl flex flex-col items-center justify-center text-center font-extrabold transition-all lt:bg-[#0F3D3E] lt:text-[#ffffff] lt:shadow-[0_3px_0_0_#082425] dk:bg-[var(--teal-1)] dk:text-[#ffffff] dk:shadow-[0_3px_0_0_#051013]';
  const TAB_OFF = 'min-h-[44px] px-2 rounded-xl border flex flex-col items-center justify-center text-center font-bold transition-all lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:text-[#0F3D3E] dk:bg-[#10252B] dk:border-[var(--line-2)] dk:text-[#E2E8F0]';
  const SPK = 'w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center active:scale-95 transition-all lt:bg-[var(--accent-soft)] lt:border-[var(--line-2)] lt:text-[var(--accent-text)] dk:bg-[var(--accent-soft)] dk:border-[var(--line-2)] dk:text-[var(--accent-text)]';
  const MUTED = 'lt:text-[#5A4E45] dk:text-[#A5B4C0]', TEAL = 'lt:text-[var(--accent-text)] dk:text-[var(--accent-text)]', INK = 'lt:text-[#0F3D3E] dk:text-[#F0FDFA]';
  const RED = 'lt:text-[#B4232A] dk:text-[#FCA5A5]', GOOD = 'lt:text-[#166534] dk:text-[#86EFAC]', AMBER = 'lt:text-[#8A4B00] dk:text-[#FCD34D]';
  const TAG = 'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold';
  const TAG_IRR = TAG + ' lt:bg-[#FDF1EE] lt:text-[#B4232A] dk:bg-[#3A1A17] dk:text-[#FCA5A5]', TAG_REG = TAG + ' lt:bg-[#E6F4F2] lt:text-[#136A63] dk:bg-[#123A3A] dk:text-[#5EEAD4]';
  const TAG_N = TAG + ' lt:bg-[#F1ECE4] lt:text-[#5A4E45] dk:bg-[#1A2E33] dk:text-[#CBD5E1]', TAG_W = TAG + ' lt:bg-[#FFF4D6] lt:text-[#8A4B00] dk:bg-[#3A2E10] dk:text-[#FCD34D]';
  const H3 = 'text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ' + INK;
  const LINK = 'min-h-[44px] inline-flex items-center gap-1.5 text-[13px] font-bold underline-offset-2 hover:underline ' + TEAL;
  const ms = (n, c) => `<span class="material-symbols-rounded${c ? ' ' + c : ''}" aria-hidden="true">${n}</span>`;
  const EN = (s, c) => `<span lang="en" translate="no"${c ? ` class="${c}"` : ''}>${esc(s)}</span>`;
  const vsay = (txt, label, cls) => `<button type="button" class="${cls || SPK}" data-vsay="${esc(txt)}" aria-label="${esc((label || t('Nghe')) + ': ' + String(txt).slice(0, 80))}">${ms('volume_up', 'text-[20px]')}</button>`;
  const bodyOn = () => { document.body.classList.add('st', 'v2on'); App.onCleanup && App.onCleanup(() => document.body.classList.remove('st', 'v2on')); };
  const back = arg => '#/' + ((App.navOf && App.navOf('verb', arg)[0]) || 'vocab');
  // dữ liệu phụ động từ bất quy tắc (IPA UK/US, CEFR, mẫu) – cùng file với #/irregular, nạp 1 lần
  let irvP = null; const irv = () => irvP || (irvP = fetch('js/irv/core.json').then(r => r.ok ? r.json() : { rows: [] }).then(d => { const m = {}; for (const c of d.rows || []) m[c[0]] = { cef: c[1], pat: c[3], ipa: c[4] }; return m; }).catch(() => ({})));
  const PATS = [['AAA', 'cut/cut/cut'], ['ABB', 'buy/bought/bought'], ['ABA', 'run/ran/run'], ['ABC', 'go/went/gone']];
  const slash = x => esc(x).replace(/\//g, '/<wbr>');
  const patOf = (b, p, q) => (p === b && q === b ? 'AAA' : p === q ? 'ABB' : q === b ? 'ABA' : 'ABC');

  // ---- khung chung: đầu trang (Back + tên + UK/US) + ô tìm ----
  function shell(arg, o) {
    const reg = K.region();
    return `<div class="v2s-verb"><div class="${ROOT}" data-vb2><div class="${COL}">
      <header class="w-full h-14 flex items-center justify-between gap-2 border-b border-[var(--line)]">
        <button type="button" data-href="${esc(back(arg))}" aria-label="${esc(t('Quay lại'))}" class="${BTN}">${ms('arrow_back', 'text-[22px] rtl:-scale-x-100')}</button>
        <div class="flex-1 min-w-0 flex flex-col"><span class="text-[11px] font-bold uppercase tracking-wider ${MUTED}">${esc(t('Chia động từ'))}</span><h1 class="tk-display text-lg lg:text-[22px] font-extrabold leading-tight break-words ${INK}">${esc(o.title)}</h1></div>
        ${o.reg === false ? '' : `<div class="${SEGBOX} shrink-0" role="group" aria-label="${esc(t('Giọng Anh – Anh hay Anh – Mỹ'))}" id="vbReg">${['UK', 'US'].map(k => `<button type="button" data-r="${k}" aria-pressed="${reg === k}" class="${reg === k ? SEG_ON : SEG_OFF} min-w-[44px] px-2.5">${k}</button>`).join('')}</div>`}</header>
      <section class="pt-3 pb-1"><form id="vbForm" role="search" autocomplete="off" class="relative">
        <div class="relative flex items-center rounded-2xl border-2 ps-3.5 pe-1 py-1 transition-all lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:shadow-[0_3px_0_0_#E2D5C7] lt:focus-within:border-[var(--accent)] dk:bg-[#0E1E22] dk:border-[var(--line-2)] dk:shadow-[0_3px_0_0_#051013] dk:focus-within:border-[var(--accent-text)]">
          ${ms('search', 'me-2 text-[22px] ' + TEAL)}<input id="vbQ" value="${esc(o.q || '')}" placeholder="${esc(t('Gõ động từ, ví dụ: go, went, studies'))}" aria-label="${esc(t('Tìm động từ'))}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="vbList" spellcheck="false" autocapitalize="off" autocorrect="off" class="w-full bg-transparent border-none font-medium text-sm focus:ring-0 focus:outline-none p-0 h-11 min-w-0 lt:text-[#141819] lt:placeholder:text-[#6b6159] dk:text-[#F0FDFA] dk:placeholder:text-[#94A3B8]">
          ${o.badge || ''}<button class="min-h-[44px] shrink-0 px-4 rounded-xl font-extrabold text-sm ms-1 active:translate-y-[1px] lt:bg-[#0F3D3E] lt:text-[#ffffff] dk:bg-[var(--teal-1)] dk:text-[#ffffff]">${esc(t('Chia'))}</button></div>
        <ul id="vbList" role="listbox" aria-label="${esc(t('Gợi ý động từ'))}" hidden class="absolute z-30 start-0 end-0 top-[calc(100%+6px)] m-0 p-1.5 list-none rounded-2xl border-2 max-h-[min(340px,60vh)] overflow-auto lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:shadow-[0_8px_24px_rgba(15,61,62,.12)] dk:bg-[#10252B] dk:border-[var(--line-2)] dk:shadow-[0_8px_24px_rgba(0,0,0,.5)] [&_.vb-opt]:flex [&_.vb-opt]:gap-2.5 [&_.vb-opt]:items-baseline [&_.vb-opt]:min-h-[44px] [&_.vb-opt]:px-3 [&_.vb-opt]:py-2.5 [&_.vb-opt]:rounded-xl [&_.vb-opt]:cursor-pointer [&_.vb-opt_small]:truncate [&_.vb-opt_small]:text-xs [&_.vb-opt[aria-selected=true]]:bg-[var(--accent-soft)] [&_.vb-opt:hover]:bg-[var(--accent-soft)] [&_.vb-b]:text-[11px] [&_.vb-b]:font-bold"></ul></form>
        ${o.notice || ''}</section>
      <div class="pt-2 space-y-4">${o.body}</div></div></div></div>`;
  }
  // Hàng "Ngày n a/b" (path-day.js chèn vào đầu #view, có thể sau khi trang vẽ): #view của trang Stitch không có lề → đưa vào cột có lề 16 px
  function dayRow(view) {
    const fit = () => { const row = view.querySelector(':scope > .day-bar:not(.day-chip)'), col = view.querySelector('[data-vb2] > div'); if (row && col) col.insertBefore(row, col.children[1] || null); };
    fit(); if (!g.MutationObserver) return; const mo = new MutationObserver(fit); mo.observe(view, { childList: true });
    const stop = () => mo.disconnect(); setTimeout(stop, 8000); App.onCleanup && App.onCleanup(stop);
  }
  function mount(view, html, arg, query, after) {
    view.innerHTML = html; bodyOn(); K.bindSearch(); K.bindSay(); dayRow(view);
    $$('#vbReg button').forEach(b => b.onclick = () => { K.setRegion(b.dataset.r); App.verbV2(arg, query); });
    if (after) after();
  }

  // ---- trang chính ----
  function landing(view) {
    const list = V.irregularList(), chip = w => `<a href="#/verb/${encodeURIComponent(w)}" class="${CHIP}" lang="en" translate="no">${esc(w)}</a>`;
    const sec = (ic, title, words) => `<section class="${CARD} p-4"><h2 class="${H3} mb-3">${ms(ic, 'text-lg ' + TEAL)}${esc(title)}</h2><div class="flex flex-wrap gap-2">${words.split(' ').map(chip).join('')}</div></section>`;
    mount(view, shell('', { title: t('Chia động từ tiếng Anh'), reg: false, notice: `<p class="mt-2 text-[13px] leading-snug ${MUTED}">${esc(t('5 dạng của động từ, quy tắc chính tả, cách đọc -ed/-s và bảng chia mọi thì – kể cả bị động.'))}</p>`,
      body: sec('trending_up', t('Hay tra nhất'), 'be have do go get make take come see know think say give find tell') + sec('psychology', t('Dễ nhầm'), 'lie lay rise raise learn dream can must study stop panic travel')
        + `<a id="vbIrrCard" href="#/irregular" class="${CARD} p-4 flex items-center gap-3 min-h-[64px] active:translate-y-[2px] transition-all"><span class="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center lt:bg-[#E6F4F2] dk:bg-[#123A3A] ${TEAL}">${ms('schema', 'text-[22px]')}</span><span class="flex-1 min-w-0"><b class="block text-sm font-extrabold ${INK}">${esc(t('Động từ bất quy tắc'))}</b><small class="block text-xs ${MUTED}">${esc(t('Mở bảng động từ bất quy tắc'))} · ${esc(t('{n} động từ', { n: list.length }))}</small></span>${ms('arrow_forward', 'text-[20px] rtl:-scale-x-100 ' + TEAL)}</a>` }), '', null);
    $('#vbQ').focus();
  }

  // ---- động từ khuyết thiếu ----
  function modalPage(view, base, arg, query) {
    const m = V.modal(base), ex = base === 'ought to' ? 'You ought to rest.' : `You ${base} go.`, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const row = (lb, v, c) => `<div class="flex flex-wrap items-center justify-between gap-2 p-3 ${SOFT}"><b class="text-xs font-black uppercase tracking-wider ${c || MUTED}">${esc(lb)}</b>${EN(v, 'text-sm font-bold ' + INK)}</div>`;
    mount(view, shell(arg, { title: base, q: base, body: `<section class="${CARD} p-4 relative overflow-hidden" aria-labelledby="vbW"><div class="absolute top-0 inset-x-0 h-1 lt:bg-[#2BA39A] dk:bg-[#5EEAD4]"></div>
      <div class="flex items-start justify-between gap-3 mb-3"><div class="min-w-0"><div class="flex flex-wrap gap-1.5"><span class="vb-b irr ${TAG_IRR}">${esc(t('Động từ khuyết thiếu'))}</span></div>
        <h2 id="vbW" class="text-[28px] font-black tracking-tight mt-1 break-words ${INK}" lang="en" translate="no">${esc(base)}</h2></div>${vsay(base)}</div>
      <p class="flex gap-2 p-3 text-[13px] leading-snug ${SOFT} ${INK}">${ms('lightbulb', 'text-base shrink-0 lt:text-[#B76E00] dk:text-[#FCD34D]')}<span>${esc(t('Động từ khuyết thiếu không chia theo ngôi (he can, không có “cans”), không có dạng to V hay V-ing, luôn đi với V nguyên mẫu không “to”.'))}</span></p>
      <div class="vb-modal flex flex-col gap-2 mt-3">${row(t('Khẳng định'), ex, GOOD)}${row(t('Phủ định'), m[0] + (m[1] ? ' / ' + m[1] : ''), RED)}${row(t('Nghi vấn'), cap(base.split(' ')[0]) + ' I …?', TEAL)}${m[2] ? row(t('Quá khứ / điều kiện'), m[2]) : ''}${m[3] ? row(t('Thay thế ở các thì khác'), m[3]) : ''}</div></section>` + mistakes(base) }), arg, query);
  }

  // ---- lỗi hay gặp (dùng chung) ----
  function mistakes(base) {
    const list = V.mistakes(base), W = K.MIS(); if (!list.length) return '';
    return `<section class="${CARD} p-4"><h2 class="${H3} mb-2.5">${ms('cancel', 'text-lg ' + RED)}${esc(t('Lỗi người học hay mắc'))}</h2><div class="vb-mis space-y-2 text-[13px]">${list.map(x => `<div class="p-3 ${SOFT}">
      <div class="flex items-center gap-2">${ms('cancel', 'text-base shrink-0 ' + RED)}<s class="font-medium ${MUTED}" lang="en" translate="no">${esc(x.wrong)}</s></div>
      <div class="flex items-center gap-2 mt-1">${ms('check_circle', 'text-base shrink-0 ' + GOOD)}<b class="font-extrabold ${INK}" lang="en" translate="no">${esc(x.right)}</b></div>
      ${W[/^sp-/.test(x.code) ? 'sp' : x.code] ? `<p class="text-xs mt-1 ps-6 ${MUTED}">${esc(W[/^sp-/.test(x.code) ? 'sp' : x.code])}</p>` : ''}</div>`).join('')}</div></section>`;
  }

  // ---- trang động từ ----
  async function verbPage(view, arg, query) {
    const r = V.resolve(arg); if (!r) return landing(view);
    if (r.modal) return modalPage(view, r.base, arg, query);
    const tok = location.hash, IRV = await irv(); if (location.hash !== tok) return;
    const full = r.base + (r.tail ? ' ' + r.tail : ''), reg = K.region(), f = V.forms(r.base, { region: reg }), tl = r.tail ? ' ' + r.tail : '', R = K.RULE(), FR = K.FROM();
    const iv = !r.tail && IRV[r.base], ai = reg === 'US' ? 1 : 0, ipa = w => (iv && iv.ipa[w] ? iv.ipa[w][ai] || iv.ipa[w][0] : '');
    const dw = g.IELTS_DATA && IELTS_DATA.INDEX[r.base], ipaB = ipa(r.base) || (dw && dw.ipa) || '', m = K.meaning(r.base);
    const alts = (r.alts || []).filter(a => a.base !== r.base);
    const notice = r.from !== 'base' && r.input && r.input.split(' ')[0] !== r.base ? `<div class="vb-note mt-2 flex items-start gap-1.5 text-[13px] leading-snug ${MUTED}" role="status">${ms('info', 'text-base shrink-0 ' + TEAL)}<span>${esc(t('“{w}” là {form} của “{b}”.', { w: r.input.split(' ')[0], form: FR[r.from] || FR.present, b: r.base }))}</span></div>` : '';
    // 5 dạng: nhãn · chữ (+ UK/US) + loa · IPA (bất quy tắc) hoặc cách đọc đuôi · quy tắc chính tả
    const ending = { ed: f.ed ? f.ed.ipa : '', s: f.sz ? f.sz.ipa : '' };
    const rows = [[t('V1 · Nguyên mẫu'), [{ w: r.base }], '', ipaB, false], [t('V2 · Quá khứ'), f.past, f.rules.ed, f.past.map(x => ipa(x.w)).filter(Boolean).join(' · ') || ending.ed, f.irregular],
      [t('V3 · Quá khứ phân từ'), f.pp, f.rules.ed, f.pp.map(x => ipa(x.w)).filter(Boolean).join(' · ') || ending.ed, f.irregular], ['V-ing', f.ing, f.rules.ing, '', false], [t('V-s/es · Ngôi 3 số ít'), f.s, f.rules.s, ending.s, false]];
    const formRow = ([lb, list, rule, ip, hot]) => `<div data-form class="flex items-center gap-2 ps-3 pe-1 py-1">
      <div class="flex-1 min-w-0 flex items-center gap-2"><div class="w-[6.25rem] shrink-0 text-[12px] font-bold leading-tight ${hot ? RED : MUTED}">${esc(lb)}</div>
      <div class="flex-1 min-w-0"><span class="block text-sm font-black leading-snug break-words ${hot ? RED : INK}">${list.map(x => `${EN(x.w + tl)}${x.tag ? ` <small class="text-[10px] font-bold ${MUTED}">${esc(x.tag)}</small>` : ''}`).join('<br>')}</span>${ip ? `<span class="block text-[11px] ${MUTED}" dir="ltr" translate="no">${esc(ip)}</span>` : ''}${rule && R[rule] ? `<span class="vb-rc ${TAG_N} text-[10px] mt-0.5" title="${esc(R[rule][1])}">${esc(R[rule][0])}</span>` : ''}</div></div>
      ${vsay(list.map(x => x.w + tl).join(', '), t('Nghe'), 'w-11 h-11 shrink-0 rounded-full flex items-center justify-center ' + TEAL)}</div>`;
    const badges = [f.irregular ? `<span class="vb-b irr ${TAG_IRR}">${esc(t('Bất quy tắc'))}</span>` : `<span class="vb-b reg ${TAG_REG}">${esc(t('Có quy tắc'))}</span>`, f.partial ? `<span class="vb-b ${TAG_N}">${esc(t('Có cả dạng -ed'))}</span>` : '',
      f.stative ? `<span class="vb-b ${TAG_N}">${esc(t('Động từ trạng thái'))}</span>` : '', f.transitive ? '' : `<span class="vb-b ${TAG_N}">${esc(t('Nội động từ'))}</span>`, iv && iv.cef ? `<span class="vb-b ${TAG_N}">CEFR ${esc(iv.cef)}</span>` : '',
      r.unknown || r.guess ? `<span class="vb-b warn ${TAG_W}">${esc(t('Chưa có trong danh sách – chia theo quy tắc'))}</span>` : ''].join('');
    const tags = [...f.past, ...f.pp].filter(x => x.tag), usage = g.LK_USAGE_IDX && LK_USAGE_IDX.w[full];
    const saveOk = !!dw && !App.inDeck(r.base);
    const hero = `<section class="${CARD} p-4 relative overflow-hidden" aria-labelledby="vbW"><div class="absolute top-0 inset-x-0 h-1 ${f.irregular ? 'lt:bg-[#F2553B] dk:bg-[#FCA5A5]' : 'lt:bg-[#2BA39A] dk:bg-[#5EEAD4]'}"></div>
      <div class="flex items-start justify-between gap-3 mb-3"><div class="min-w-0"><div class="flex flex-wrap gap-1.5">${badges}</div>
        <h2 class="text-[28px] font-black tracking-tight mt-1 leading-tight break-words ${INK}"><span id="vbW" lang="en" translate="no">${esc(full)}</span>${ipaB ? ` <span class="text-sm font-normal ${MUTED}" dir="ltr" translate="no">${esc(ipaB)}</span>` : ''}</h2>
        ${m ? `<p class="vb-mean text-[13px] mt-0.5 leading-snug ${MUTED}">${esc(m)}</p>` : ''}</div>
        <button type="button" data-vsay="${esc(full)}" aria-label="${esc(t('Nghe') + ': ' + full)}" class="min-h-[52px] min-w-[52px] shrink-0 rounded-xl flex flex-col items-center justify-center lt:bg-[#E6F4F2] dk:bg-[#123A3A] ${TEAL}">${ms('volume_up', 'text-xl')}<span class="text-[9px] font-bold">${reg}</span></button></div>
      ${alts.length ? `<div class="p-2.5 mb-3 ${SOFT}"><div class="flex items-center gap-1 text-[11px] font-bold ${INK}">${ms('lightbulb', 'text-sm lt:text-[#B76E00] dk:text-[#FCD34D]')}${esc(t('Hoặc ý bạn là:'))}</div><div class="flex flex-wrap items-center gap-x-3">${alts.map(a => `<a data-alt href="#/verb/${encodeURIComponent(a.base)}" class="${LINK}" lang="en" translate="no">${esc(a.base)}</a>`).join('')}</div></div>` : ''}
      <div class="vb-forms block rounded-xl border divide-y overflow-hidden lt:border-[#EDE3D8] lt:divide-[#EDE3D8] dk:border-[var(--line)] dk:divide-[var(--line)]">${rows.map(formRow).join('')}</div>
      ${tags.length ? `<p class="text-[11px] mt-2 ${MUTED}">${esc(t('UK = cách dùng Anh – Anh, US = Anh – Mỹ. Bảng chia bên dưới theo giọng bạn chọn.'))}</p>` : ''}
      <div class="mt-3 pt-2 border-t flex flex-wrap items-center justify-between gap-x-4 lt:border-[#EDE3D8] dk:border-[var(--line)]"><a href="#/dict/${encodeURIComponent(full)}" class="${LINK}">${ms('menu_book', 'text-base')}${esc(t('Tra nghĩa'))}</a>${usage ? `<a href="#/usage/${encodeURIComponent(full)}" class="${LINK}">${ms('route', 'text-base')}${esc(t('Cách dùng & mẫu câu'))}${ms('arrow_forward', 'text-sm rtl:-scale-x-100')}</a>` : ''}</div></section>`;
    // mẫu A-B-C (chỉ bất quy tắc)
    const pat = f.irregular && f.past[0] && f.pp[0] ? (iv && iv.pat) || patOf(r.base, f.past[0].w, f.pp[0].w) : '';
    const patH = pat ? `<section class="${CARD} p-4"><div class="flex items-center justify-between gap-2 mb-2.5"><h2 class="${H3}">${ms('schema', 'text-lg ' + TEAL)}<span lang="en" translate="no">A-B-C</span> · ${esc(t('Động từ bất quy tắc'))}</h2><span class="${TAG_IRR}" lang="en" translate="no">${pat}</span></div>
      <div class="flex gap-1.5 text-center [&>*]:flex-1 [&>*]:basis-0 [&>*]:min-w-0">${PATS.map(([k, ex]) => k === pat ? `<a href="#/irregular" class="p-2 rounded-xl border-2 min-h-[44px] lt:bg-[#E6F4F2] lt:border-[#2BA39A] dk:bg-[#123A3A] dk:border-[#5EEAD4]"><span class="flex items-center justify-center gap-0.5 font-black text-[11px] ${TEAL}" lang="en" translate="no">${k}${ms('check', 'text-xs')}</span><span class="block text-[10px] font-semibold break-normal ${TEAL}" lang="en" translate="no">${slash(r.base + '/' + f.past[0].w + '/' + f.pp[0].w)}</span></a>`
        : `<a href="#/irregular" class="p-2 rounded-xl border min-h-[44px] lt:border-[#EDE3D8] dk:border-[var(--line)]"><span class="block font-extrabold text-[11px] ${MUTED}" lang="en" translate="no">${k}</span><span class="block text-[10px] break-normal ${MUTED}" lang="en" translate="no">${slash(ex)}</span></a>`).join('')}</div></section>` : '';
    // quy tắc chính tả + cách đọc đuôi (thẻ "Tense notes" của mẫu)
    const rules = [...new Set([f.rules.ed, f.rules.ing, f.rules.s].filter(k => R[k]))];
    const notes = `<section class="vb-grid2 ${CARD} p-4 space-y-3"><div><h2 class="${H3} mb-1.5">${ms('edit_note', 'text-lg ' + TEAL)}${esc(t('Quy tắc chính tả'))}</h2>${rules.length ? `<ul class="space-y-1 text-[13px] leading-snug ${INK}">${rules.map(k => `<li><b>${esc(R[k][0])}:</b> ${esc(R[k][1])}</li>`).join('')}</ul>` : `<p class="text-[13px] leading-snug ${INK}">${esc(f.irregular && !f.partial ? t('Động từ bất quy tắc: V2 và V3 cần học thuộc. Dạng -ing và -s vẫn theo quy tắc chung.') : t('Thêm -ed, -ing, -s bình thường – không đổi chính tả.'))}</p>`}</div>
      <div class="pt-3 border-t lt:border-[#EDE3D8] dk:border-[var(--line)]"><h2 class="${H3} mb-1.5">${ms('volume_up', 'text-lg ' + TEAL)}${esc(t('Cách đọc đuôi'))}</h2>
        <p class="text-[13px] leading-snug ${INK}"><b>-ed</b> ${f.ed ? `<span dir="ltr" translate="no" class="${TEAL} font-bold">${f.ed.ipa}</span> · ${esc(K.ED_WHY()[f.ed.why])}${V.endIpa(f.ed.end) ? ` <span class="${MUTED}">(${esc(t('âm cuối {s}', { s: V.endIpa(f.ed.end) }))})</span>` : ''}` : '· ' + esc(t('Không có đuôi -ed (dạng bất quy tắc).'))}</p>
        <p class="text-[13px] leading-snug mt-1 ${INK}"><b>-s</b> <span dir="ltr" translate="no" class="${TEAL} font-bold">${f.sz.ipa}</span> · ${esc(K.S_WHY()[f.sz.why])}</p>
        <a class="${LINK}" href="#/grammar/ed-s-endings">${esc(t('Bài học: cách đọc -ed và -s'))}${ms('arrow_forward', 'text-sm rtl:-scale-x-100')}</a></div></section>`;
    const pair = K.PAIRS[r.base], pm = pair ? K.meaning(pair) : '';
    const pairH = pair ? `<section class="${CARD} p-4"><h2 class="${H3} mb-2.5">${ms('quiz', 'text-lg lt:text-[#B76E00] dk:text-[#FCD34D]')}${esc(t('Hay nhầm với'))}</h2>
      <a data-alt href="#/verb/${encodeURIComponent(pair)}" class="vb-pair block p-3 min-h-[44px] ${SOFT}"><span class="flex items-center justify-between font-bold"><span class="text-base font-extrabold ${TEAL}" lang="en" translate="no">${esc(r.base)}</span><span class="${MUTED}">vs</span><span class="text-base font-extrabold ${RED}" lang="en" translate="no">${esc(pair)}</span></span>
        ${m ? `<span class="block text-xs mt-1.5 leading-snug ${MUTED}"><b lang="en" translate="no">${esc(r.base)}:</b> ${esc(m)}</span>` : ''}${pm ? `<span class="block text-xs mt-1 leading-snug ${MUTED}"><b lang="en" translate="no">${esc(pair)}:</b> ${esc(pm)}</span>` : ''}</a></section>` : '';
    const cta = `<section class="rounded-2xl border-2 p-4 bg-gradient-to-br lt:from-[#E6F4F2] lt:to-[#ffffff] lt:border-[#2BA39A] dk:from-[#123A3A] dk:to-[#10252B] dk:border-[#2BA39A]">
      <h2 class="text-sm font-black ${INK}">${esc(f.irregular ? t('Động từ bất quy tắc') : t('Bảng chia theo thì'))}</h2><p class="text-xs mt-0.5 mb-3 ${MUTED}">${esc(f.irregular ? t('Mở bảng động từ bất quy tắc') + ' · ' + t('{n} động từ', { n: V.irregularList().length }) : t('5 dạng của động từ, quy tắc chính tả, cách đọc -ed/-s và bảng chia mọi thì – kể cả bị động.'))}</p>
      <div class="flex items-center gap-2"><a href="${f.irregular ? '#/irregular/practice' : '#/irregular'}" class="flex-1 min-h-[48px] px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 text-center active:translate-y-[2px] lt:bg-[#F59E0B] lt:text-[#1A1206] lt:shadow-[0_3px_0_0_#B45309] dk:bg-[#F59E0B] dk:text-[#1A1206] dk:shadow-[0_3px_0_0_#92400E]">${ms('bolt', 'text-base')}${esc(f.irregular ? t('Luyện tập') : t('Động từ bất quy tắc'))}</a>
        ${saveOk ? `<button type="button" id="vbSave" aria-label="${esc(t('Lưu vào ôn tập'))}" class="${BTN} w-12 h-12">${ms('bookmark_add', 'text-[20px]')}</button>` : ''}</div></section>`;
    const tenses = `<section class="${CARD} p-4"><div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b lt:border-[#EDE3D8] dk:border-[var(--line)]"><h2 class="text-sm font-black flex items-center gap-1.5 ${INK}">${ms('grid_view', 'text-lg w-6 -mx-[3px] h-5 shrink-0 flex items-center justify-center ' + TEAL)}${esc(t('Bảng chia theo thì'))}</h2><div id="vbVoiceW"></div></div>
      <div class="flex gap-1 pt-3 [&>*]:flex-1 [&>*]:basis-0 [&>*]:min-w-0" role="tablist" id="vbTabs" aria-label="${esc(t('Nhóm thì'))}"></div>
      <div class="mt-2 ${SEGBOX} w-full [&>button]:flex-1" role="group" aria-label="${esc(t('Dạng câu'))}" id="vbPol"></div>
      <div class="vb-ts mt-2 space-y-2.5" id="vbTs" role="tabpanel"></div></section>`;
    mount(view, shell(arg, { title: full, q: full, notice, badge: `<span class="${f.irregular ? TAG_IRR : TAG_REG} me-1 hidden min-[380px]:inline-flex">${esc(f.irregular ? t('Bất quy tắc') : t('Có quy tắc'))}</span>`,
      body: hero + patH + tenses + notes + mistakes(r.base) + pairH + cta }), arg, query, () => tensesBind(r, f, reg, query));
    const sv = $('#vbSave'); if (sv) sv.onclick = async () => { sv.disabled = true; await App.addWord({ word: r.base, vi: dw.vi, def: dw.def, ipa: dw.ipa || ipaB, ex: dw.ex, pos: 'verb', emoji: '🔤', topic: dw.topic || 'verbs' }); UI.toast(t('Đã lưu vào ôn tập')); sv.remove(); };
  }

  // ---- bảng thì: tab nhóm (bàn phím ←/→) · Chủ động/Bị động · Khẳng định/Phủ định/Nghi vấn · mỗi thì một thẻ mở/gập ----
  function tensesBind(r, f, reg, query) {
    const G = K.GN(), N = K.TN(), U = K.USE(), groups = V.table(r, { region: reg }), vi = I18N.lang() === 'vi';
    const want = query && query.get('t'), wantG = want && (groups.find(x => x.tenses.some(y => y.id === want)) || {}).id;
    let grp = wantG || K.ss('vb.g') || 'present', voice = 'act', pol = K.ss('vb.pol') || 'aff';
    if (!groups.some(x => x.id === grp)) grp = 'present';
    const open = new Set([want || '', 'ps', 'pas', 'fs', 'm-should']), canPas = f.passive && !r.tail;
    const POL = [['aff', t('Khẳng định'), GOOD], ['neg', t('Phủ định'), RED], ['q', t('Nghi vấn'), TEAL]];
    const cell = (x, k) => { const a = x[k], c = k === 'neg' ? x.negC : k === 'aff' ? x.affC : ''; return a ? `<span data-cell lang="en" translate="no" class="block font-bold text-[13px] leading-snug break-words ${INK}">${esc(a)}</span>${c ? `<span class="vb-c block text-[11px] ${MUTED}" lang="en" translate="no">${esc(c)}</span>` : ''}` : `<span class="${MUTED}">—</span>`; };
    const note = (s, ic) => `<p class="vb-note flex gap-2 p-2.5 text-xs leading-snug ${SOFT} ${INK}">${ms(ic || 'info', 'text-base shrink-0 lt:text-[#B76E00] dk:text-[#FCD34D]')}<span>${esc(s)}</span></p>`;
    const draw = () => {
      const tabs = $('#vbTabs'), ts = $('#vbTs'); if (!tabs || !ts) return;
      tabs.innerHTML = groups.map(x => `<button type="button" role="tab" id="vbt-${x.id}" aria-controls="vbTs" aria-selected="${x.id === grp}" tabindex="${x.id === grp ? 0 : -1}" data-g="${x.id}" class="${x.id === grp ? TAB_ON : TAB_OFF}"><span class="text-[11px] leading-tight break-words">${esc(G[x.id])}</span><span class="text-[9px] mt-0.5 font-normal">${x.tenses.length}</span></button>`).join('');
      ts.setAttribute('aria-labelledby', 'vbt-' + grp); ts.dataset.pol = pol;
      $('#vbVoiceW').innerHTML = canPas ? `<div class="${SEGBOX}" role="group" aria-label="${esc(t('Thể'))}" id="vbVoice">${[['act', t('Chủ động')], ['pas', t('Bị động')]].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${voice === k}" class="${voice === k ? SEG_ON : SEG_OFF}">${esc(l)}</button>`).join('')}</div>` : '';
      $('#vbPol').innerHTML = POL.map(([k, l]) => `<button type="button" data-p="${k}" aria-pressed="${pol === k}" class="${pol === k ? SEG_ON : SEG_OFF}">${esc(l)}</button>`).join('');
      const gr = groups.find(x => x.id === grp);
      ts.innerHTML = gr.tenses.map(x => {
        const pas = voice === 'pas', rows = pas ? x.passive : x.rows, ex = pas ? x.example.passive : x.example.en, name = N[x.id], sub = vi || name !== x.en ? x.en : '';
        let body;
        if (x.rare) body = note(t('Hầu như không dùng trong tiếng Anh thực tế.'));
        else if (pas && !Array.isArray(rows)) body = note(t('Bị động ở thì này hiếm dùng – nên chuyển sang thì khác.'), 'block');
        else {
          const one = rows.find(y => y.p === '1s') || rows[0], he = rows.find(y => y.p === '3s') || rows[2] || one;
          body = `<div class="rounded-lg p-2 border lt:border-[#EDE3D8] dk:border-[var(--line)]"><div class="flex gap-1 text-center [&>*]:flex-1 [&>*]:basis-0 [&>*]:min-w-0">${rows.map(y => `<div class="p-1 rounded border min-w-0 ${y.p === '3s' ? 'lt:border-[#E59819]/50 lt:bg-[#FFF8EA] dk:border-[#FCD34D]/40 dk:bg-[#2A2410]' : 'lt:border-[#EDE3D8] dk:border-[var(--line)]'}"><span class="text-[9px] block font-bold ${y.p === '3s' ? AMBER : MUTED}" lang="en" translate="no">${esc(y.subj)}</span>${POL.map(([k]) => `<div data-pol="${k}"${k === pol ? '' : ' hidden'}>${cell(y, k)}</div>`).join('')}</div>`).join('')}</div></div>
            <div class="space-y-1.5">${POL.map(([k, l, c]) => `<div class="flex items-start justify-between gap-2 p-2 ${SOFT}"><div class="flex items-start gap-2 min-w-0"><span class="text-[10px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${c} lt:bg-[#ffffff] dk:bg-[#10252B]">${esc(l)}</span><div class="min-w-0">${cell(one, k)}${he !== one ? cell(he, k) : ''}</div></div>${vsay([one[k], he[k]].filter(Boolean).join('. '), l, 'min-h-[44px] min-w-[44px] shrink-0 rounded-lg flex items-center justify-center ' + TEAL)}</div>`).join('')}</div>`
            + (ex ? `<p class="vb-ex flex items-center gap-2 p-2.5 rounded-e-xl border-s-4 text-[13px] font-semibold lt:border-[#2BA39A] lt:bg-[#E6F4F2] dk:border-[#5EEAD4] dk:bg-[#123A3A] ${INK}">${EN(ex, 'flex-1')}${vsay(ex, t('Nghe câu ví dụ'), 'w-11 h-11 shrink-0 rounded-full flex items-center justify-center ' + TEAL)}</p>` : '')
            + (x.stative && !pas ? note(t('Động từ trạng thái: thường không dùng ở thì tiếp diễn (I know, không phải I am knowing).'), 'block') : '')
            + (x.dual && !pas ? note(t('Dùng tiếp diễn được khi mang nghĩa hành động (I’m thinking about it), không dùng khi chỉ ý kiến/trạng thái (I think so).'), 'lightbulb') : '')
            + (x.mustNote ? note(t('Phủ định của suy luận “must have” là can’t have / couldn’t have; hầu như không dùng ở câu hỏi.'), 'lightbulb') : '');
        }
        const listen = Array.isArray(rows) ? rows.map(y => y.aff).join('. ') : '', on = open.has(x.id);
        return `<details class="vb-t group rounded-xl overflow-hidden ${on ? 'border-2 lt:border-[#2BA39A] dk:border-[#5EEAD4]' : 'border lt:border-[#EDE3D8] dk:border-[var(--line)]'}" data-id="${x.id}" ${on ? 'open' : ''}>
          <summary class="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-[48px] px-3 py-2.5 flex items-center justify-between gap-2 lt:group-open:bg-[#E6F4F2]/50 dk:group-open:bg-[#123A3A]/50"><span class="flex items-center gap-2 min-w-0 flex-wrap"><span class="h-2 w-2 rounded-full shrink-0 lt:bg-[#A3B8B8] dk:bg-[#5B7B80] group-open:bg-[#2BA39A]"></span><span class="vb-tn"><b class="font-extrabold text-xs ${INK}">${esc(name)}</b>${sub ? ` <small class="text-[10px] ${MUTED}" lang="en" translate="no">${esc(sub)}</small>` : ''}</span><code class="vb-f text-[10px] px-1.5 py-0.5 rounded lt:bg-[#F1ECE4] dk:bg-[#1A2E33] ${MUTED}" translate="no">${esc(pas && x.formulaP ? x.formulaP : x.formula)}</code></span>${ms('expand_more', 'text-lg shrink-0 transition-transform group-open:rotate-180 ' + MUTED)}</summary>
          <div class="vb-tb p-2.5 space-y-2.5 text-xs"><p class="vb-use text-[13px] leading-snug ${MUTED}">${esc(U[x.id])}</p>${body}
            <div class="vb-acts flex flex-wrap gap-x-4">${listen ? `<button type="button" class="${LINK}" data-vsay="${esc(listen)}">${ms('play_arrow', 'text-base')}${esc(t('Nghe cả bảng'))}</button>` : ''}<a class="${LINK}" href="#/grammar/${x.lesson}">${ms('menu_book', 'text-base')}${esc(t('Học bài về thì này'))}</a></div></div></details>`;
      }).join('');
      $$('#vbTs details').forEach(d => d.ontoggle = () => { d.open ? open.add(d.dataset.id) : open.delete(d.dataset.id); });
      const tb = $$('#vbTabs [role=tab]');
      tb.forEach((b, i) => {
        b.onclick = () => { grp = b.dataset.g; K.ss('vb.g', grp); draw(); $('#vbt-' + grp).focus(); };
        b.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); tb[(i + k + tb.length) % tb.length].click(); };
      });
      $$('#vbVoice button').forEach(b => b.onclick = () => { voice = b.dataset.v; draw(); });
      $$('#vbPol button').forEach(b => b.onclick = () => { pol = b.dataset.p; K.ss('vb.pol', pol); draw(); });
      if (want && open.has(want)) { const d = $(`#vbTs details[data-id="${want}"]`); if (d && d.scrollIntoView) setTimeout(() => d.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60); }
    };
    draw();
  }

  App.verbV2 = async (arg, query) => {
    const view = App.view, tok = location.hash; if (App.loadCss) await App.loadCss('css/st-v2-verb.css'); if (location.hash !== tok) return;
    return arg ? verbPage(view, arg, query) : landing(view);
  };
})(window);
