/* ✉️ Viết thư IELTS General Task 1 – #/letters (danh sách theo giọng văn) + #/letters/<đề> (luyện viết) theo Stitch brand/stitch/v2/letters-{light,dark}.html,
 * port tay (khung App.LK2 – web/cpack/learn/kit.js, CSS css/st-v2-learn-letters.css). Gói lười 'learnv2' (cờ ux1 + lv2_kill): letters.js gọi App.lettersV2 khi gói có mặt.
 * Dữ liệu (đề, bài nháp) + bộ gắn (đếm từ, lưu nháp, đồng hồ 20 phút, Kiểm tra lời chào/kết thư/đoạn/viết tắt, bước tiếp, chấm AI) dùng chung bản cũ qua App.lettersKit.
 * Mẫu có mà không vẽ (không bịa): bài mẫu chép sẵn trong thẻ (giữ nút "Bài mẫu" mở #/model/gt-<đề> có chú thích), chữ ký tên người học.
 * @icons timer tips_and_updates edit_note verified chevron_right description check_circle schedule */
(function (g) {
  'use strict';
  const App = g.App, K = App && App.LK2; if (!K) return;
  let D = null; // App.lettersKit (letters.js) – gói learnv2 có thể nạp trước gói writing (từ #/usage, #/path) → lấy lúc vẽ
  const { esc, ms, EN } = K;
  const back0 = () => '#/' + ((App.navOf && App.navOf('letters')[0]) || 'skills');
  const title = x => (x.titleVi ? (I18N.lang() === 'vi' ? x.titleVi : t(x.titleVi)) : x.topic);
  const SKIN = '[&_#ltRes_.small]:flex [&_#ltRes_.small]:gap-2 [&_#ltRes_.small]:items-start [&_#ltRes_.small]:text-[13px] [&_#ltRes_.small]:leading-snug [&_#ltRes_.small]:py-2 [&_#ltRes_.small]:px-3 [&_#ltRes_.small]:rounded-xl lt:[&_#ltRes_.small]:bg-[#FBF7F1] dk:[&_#ltRes_.small]:bg-[#0E1E22] [&_#ltRes_.stack]:flex [&_#ltRes_.stack]:flex-col [&_#ltRes_.stack]:gap-1.5 ' + K.LEGACY;

  async function landing(view, query) {
    let tone = (query && query.get && query.get('tone')) || 'all';
    const TONE = D.TONE(), all = D.L();
    if (tone !== 'all' && !TONE[tone]) tone = 'all';
    const list = all.filter(x => tone === 'all' || x.tone === tone), drafts = await D.drafts();
    const tab = (k, label, n) => `<a href="#/letters?tone=${k}" class="${k === tone ? K.TAB_ON : K.TAB_OFF}"${k === tone ? ' aria-current="page"' : ''}>${esc(label)} <span class="${K.CNT}">${n}</span></a>`;
    const card = x => {
      const dr = drafts[x.id] && drafts[x.id].trim();
      return `<section class="${K.CARD} p-4 relative overflow-hidden flex flex-col min-w-0" data-lt-card="${esc(x.id)}">
        <div class="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2BA39A] to-[#0F3D3E]" aria-hidden="true"></div>
        <div class="flex flex-wrap items-center gap-1.5 mb-2"><span class="${K.TAG}">${esc(TONE[x.tone] || '')}</span><span class="${K.TAG_N}">IELTS General · Task 1</span>${dr ? `<span class="${K.TAG_W} ms-auto">✍️ ${esc(t('{n} từ', { n: D.wc(drafts[x.id]) }))}</span>` : ''}</div>
        <h2 class="tk-display text-base font-black leading-snug m-0 ${K.INK}">${esc(title(x))}</h2>
        <p class="mt-2 mb-3.5 text-[13px] leading-relaxed ${K.MUTED}" lang="en" translate="no">${esc(x.situation.length > 140 ? x.situation.slice(0, 137) + '…' : x.situation)}</p>
        <div class="mt-auto pt-3 border-t border-[var(--line)] flex items-center gap-2.5 [&>*]:flex-1 [&>*]:basis-0 [&>*]:min-w-0">
          <a class="${K.PRI}" href="#/letters/${esc(x.id)}">${ms('edit_note', 'text-[18px]')}<span>${esc(t('Luyện viết'))}</span></a>
          <a class="${K.SEC}" href="#/model/gt-${esc(x.id)}">${ms('verified', 'text-[18px] ' + K.AMBER)}<span>${esc(t('Bài mẫu'))}</span></a></div></section>`;
    };
    K.mount(view, K.frame({ css: 'letters', id: 'letters', back: back0(), title: t('Viết thư – IELTS General Task 1'), skin: SKIN,
      sub: esc(t('Viết thư ít nhất 150 từ trong 20 phút. Chọn đề theo giọng văn, viết có đếm từ, tự kiểm lời chào – kết thư và xem bài mẫu band 8 có chú thích.')),
      body: `<nav class="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 [scrollbar-width:none]" aria-label="${esc(t('Giọng văn & lời chào – kết thư'))}">${tab('all', t('Tất cả'), all.length)}${Object.keys(TONE).map(k => tab(k, TONE[k], all.filter(x => x.tone === k).length)).join('')}</nav>
        ${tone !== 'all' ? `<div class="${K.SOFT} px-3.5 py-2.5 flex items-start gap-2.5" data-lt-tip>${ms('tips_and_updates', 'text-[20px] shrink-0 mt-0.5 ' + K.TEAL)}<p class="m-0 text-[13px] leading-relaxed"><b class="font-extrabold ${K.INK}">${esc(TONE[tone])}:</b> ${esc(D.TONE_TIP()[tone])}</p></div>` : ''}
        <div class="flex flex-col gap-4">${list.map(card).join('') || `<div class="${K.CARD} p-4 ${K.MUTED}">${esc(t('Đang cập nhật.'))}</div>`}</div>` }));
  }

  async function practice(view, id, query) {
    const x = D.L().find(y => y.id === id);
    if (!x) return landing(view, query);
    const drafts = await D.drafts(), TONE = D.TONE();
    const timer = `<button type="button" id="ltTimer" aria-pressed="false" class="min-h-[44px] px-3.5 shrink-0 inline-flex items-center gap-1.5 rounded-2xl border-2 font-bold active:translate-y-[2px] transition-all lt:bg-[#ffffff] lt:border-[#EDE3D8] lt:shadow-[0_3px_0_0_#E2D5C7] lt:text-[#0F3D3E] dk:bg-[#10252B] dk:border-[var(--line-2)] dk:shadow-[0_3px_0_0_#051013] dk:text-[#E2E8F0]">${ms('timer', 'text-[18px] ' + K.TEAL)}<span data-tm class="font-mono text-[13px] tabular-nums">20:00</span></button>`;
    const li = b => `<li class="flex items-start gap-2">${ms('chevron_right', 'text-[18px] shrink-0 mt-0.5 rtl:-scale-x-100 ' + K.TEAL)}<span>${esc(b)}</span></li>`;
    K.mount(view, K.frame({ css: 'letters', id: 'letter', back: '#/letters?tone=' + x.tone, title: title(x), skin: SKIN, right: timer,
      body: `<section class="${K.CARD} p-4 relative overflow-hidden" data-lt-task>
          <div class="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2BA39A] to-[#0F3D3E]" aria-hidden="true"></div>
          <div class="flex flex-wrap items-center gap-1.5 mb-3"><span class="${K.TAG}">${esc(TONE[x.tone] || '')}</span><span class="${K.TAG_N}">${ms('schedule', 'text-[14px]')}IELTS General · Task 1 · 20′</span></div>
          <div class="${K.SOFT} p-3 text-[13.5px] leading-relaxed" lang="en" translate="no">
            <p class="m-0 font-semibold">${esc(x.situation)}</p>
            <p class="mt-2 mb-1.5">Write a letter to ${esc(x.to || 'the person')}. In your letter:</p>
            <ul class="m-0 p-0 list-none flex flex-col gap-1.5">${x.bullets.map(li).join('')}</ul>
            <p class="mt-2.5 mb-0 text-[12.5px] ${K.MUTED}">Write at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: <b class="${K.INK}">${esc(x.open)}</b></p></div>
          <details class="mt-3 group"><summary class="min-h-[44px] flex items-center gap-2 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-[13px] font-extrabold ${K.INK}">${ms('tips_and_updates', 'text-[20px] ' + K.TEAL)}<span class="flex-1">${esc(t('Giọng văn & lời chào – kết thư'))}</span>${ms('expand_more', 'text-[20px] transition-transform group-open:rotate-180')}</summary>
            <p class="mt-1 mb-0 text-[13px] leading-relaxed ${K.MUTED}">${esc(D.TONE_TIP()[x.tone] || '')}</p></details></section>
        <section class="${K.CARD} p-4 flex flex-col gap-3" data-lt-desk>
          <div class="flex items-center justify-between gap-2"><span class="flex items-center gap-2 text-sm font-black ${K.INK}">${ms('edit_note', 'text-[20px]')}${esc(t('Luyện viết'))}</span>
            <span id="ltWc" role="status" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold tabular-nums lt:bg-[#F1ECE4] lt:text-[#5A4E45] dk:bg-[#1A2E33] dk:text-[#CBD5E1] [&.ok]:lt:bg-[#DCFCE7] [&.ok]:lt:text-[#166534] [&.ok]:dk:bg-[#14352A] [&.ok]:dk:text-[#86EFAC]"></span></div>
          <div class="progress" role="progressbar" data-lt-bar aria-label="${esc(t('Luyện viết'))}" aria-valuemin="0" aria-valuemax="150" aria-valuenow="0"><i style="width:0%"></i></div>
          <textarea id="lt" rows="14" lang="en" spellcheck="true" aria-label="${esc(t('Luyện viết'))}" placeholder="${esc(x.open)}" class="w-full rounded-xl border-2 p-3 text-base leading-[1.7] resize-y min-h-[280px] focus:outline-none lt:bg-[#FFFDF9] lt:border-[#EDE3D8] lt:text-[#141819] lt:focus:border-[#2BA39A] dk:bg-[#0E1E22] dk:border-[var(--line-2)] dk:text-[#F0FDFA] dk:focus:border-[#5EEAD4]">${esc(drafts[id] || '')}</textarea>
          <div class="flex items-center gap-2.5 [&>*]:flex-1 [&>*]:basis-0 [&>*]:min-w-0">
            <a class="${K.SEC}" href="#/model/gt-${esc(x.id)}">${ms('description', 'text-[18px] ' + K.AMBER)}<span>${esc(t('Xem bài mẫu'))}</span></a>
            <button type="button" class="${K.PRI}" id="ltCheck" data-lk-primary>${ms('check_circle', 'text-[18px]')}<span>${esc(t('Kiểm tra'))}</span></button></div>
          <div id="ltRes" aria-live="polite"></div></section>` }));
    D.wire(x, id);
  }

  App.lettersV2 = async (arg, query) => {
    D = App.lettersKit; const view = App.view; if (!D || !await K.css('letters')) return;
    return arg ? practice(view, arg, query) : landing(view, query);
  };
})(self);
