/* 🗺️ Lộ trình từ vựng #/path (chặng → bài → Ngày n) + 🧭 Gói học #/tracks theo Stitch v2q gap-vpath-{light,dark} (+ brand/stitch/v2/path-*.html),
 * port tay (khung App.LK2 – web/cpack/learn/kit.js, CSS css/st-v2-learn-path.css). Gói lười 'learnv2' (cờ ux1 + lv2_kill): path-day.js map() và
 * tracks.js page() dùng App.pathV2 khi gói có mặt. Dữ liệu ngày/bài/chặng, vẽ theo lô (TBT mobile), bấm Ngày → #/day/n hoặc hộp "Đang khóa",
 * kiểm tra vượt, đổi gói – tất cả GIỮ ở path-day.js/tracks.js (một nguồn); ở đây chỉ dựng HTML. Móc giữ nguyên: .dp-stage[data-st] · .dp-body · [data-day].
 * Mẫu có mà không vẽ (không bịa): lời giáo viên "8 new words today", rương mốc +50 XP/1 Freeze (chưa có luật thưởng theo bài), tab Academic/Everyday/Exam.
 * @icons check play_arrow lock fast_forward route emoji_events */
(function (g) {
  'use strict';
  const App = g.App, K = App && App.LK2; if (!K) return;
  const { esc, ms } = K;
  // Lớp áo cho phần khung cũ còn lại: thanh đổi gói (.trk-sw), thẻ gói (.trk-card), nút biến thể/trình độ, hộp "hết lộ trình" (.path-next)
  const SKIN = K.LEGACY
    + ' [&_.trk-sw]:flex-nowrap [&_.trk-sw]:overflow-x-auto [&_.trk-sw]:-mx-4 [&_.trk-sw]:px-4 [&_.trk-sw]:pb-1 [&_.trk-sw]:m-0 [&_.trk-sw]:[scrollbar-width:none] [&_.trk-sw_a]:shrink-0 [&_.trk-sw_a]:rounded-xl [&_.trk-sw_a]:border-[1.5px] [&_.trk-sw_a]:font-bold [&_.trk-sw_a]:shadow-[0_2px_0_0_var(--line-2)] [&_.trk-sw_a[aria-current]]:border-[#2BA39A] [&_.trk-sw_a[aria-current]]:shadow-[0_2px_0_0_var(--line-2)]'
    + ' [&_.trk-list]:mt-0 [&_.trk-card]:rounded-2xl [&_.trk-card]:p-4 [&_.trk-card]:shadow-[0_3px_0_0_var(--line-2)] [&_.trk-card.on]:border-[#2BA39A] [&_.trk-card_b]:text-[var(--heading)] [&_.trk-card_b]:text-base [&_.trk-card_b]:font-extrabold [&_.trk-card_select]:rounded-xl [&_.trk-card_select]:border-2 [&_.trk-card_select]:mt-1'
    + ' [&_.trk-vs_button]:rounded-xl [&_.trk-vs_button]:border-[1.5px] [&_.trk-vs_button]:font-bold [&_.trk-vs_button[aria-pressed=true]]:border-[#2BA39A] [&_.path-next]:p-5';
  App.pathV2 = { ready: false, load: () => K.css('path').then(ok => (App.pathV2.ready = true, ok)) };
  const P = App.pathV2;
  P.SKIN = SKIN;

  // Trang #/path: đầu trang + đổi gói + các chặng; o.cta = { href, label } nút bắt đầu ngày (dính đáy như mẫu), o.next = hộp hết lộ trình (khung cũ)
  P.page = (view, o) => K.mount(view, K.frame({ css: 'path', id: 'path', back: '#/vocab', title: o.title, skin: SKIN,
    sub: esc(o.sub), right: `<div class="shrink-0 w-12 h-12 [&_svg]:w-12 [&_svg]:h-12" aria-hidden="true">${o.ring || ''}</div>`,
    body: `${o.switcher || ''}${o.next || ''}<div class="flex flex-col gap-4" data-path>${o.stages}</div>${o.cta ? `<div class="sticky bottom-3 z-10 pt-1"><a class="${K.CTA} w-full" href="${esc(o.cta.href)}" data-path-cta>${ms('play_arrow', 'text-[22px]')}<span class="min-w-0 truncate">${esc(o.cta.label)}</span></a></div>` : ''}` }));

  // Chặng: <details> (gập/mở, chặng hiện tại mở) – băng màu chặng (--sc, chữ trắng AA) + nội dung lười .dp-body
  P.stage = (st, o) => `<details class="dp-stage group ${K.CARD} overflow-hidden" data-st="${esc(st.id)}"${o.open ? ' open' : ''}>
    <summary class="list-none [&::-webkit-details-marker]:hidden cursor-pointer p-4 flex items-start gap-3 text-[#ffffff] bg-[var(--sc)]" style="--sc:${st.color}">
      <div class="flex-1 min-w-0"><div class="text-[11px] font-extrabold uppercase tracking-wider opacity-90">${esc(o.lv)}</div><h2 class="tk-display text-lg font-extrabold leading-tight my-0.5 !text-[#ffffff]">${st.name}</h2>
        <div class="text-[13px] leading-snug opacity-95">${st.desc}</div><div class="mt-1.5 text-[12.5px] leading-snug font-semibold opacity-95">🎯 ${st.cando}</div></div>
      <div class="shrink-0 flex flex-col items-end gap-1"><span class="px-2.5 py-1 rounded-lg text-xs font-extrabold tabular-nums bg-[rgba(0,0,0,.18)]">${o.k}/${o.n}</span>${ms('expand_more', 'text-[22px] transition-transform group-open:rotate-180')}</div></summary>
    ${o.rp ? `<a class="${K.CHIP} mx-4 mt-3 stage-rp" href="#/roleplay">🎭 ${esc(t('Luyện nói: tình huống hằng ngày'))}</a>` : ''}<div class="dp-body px-3 pb-4 flex flex-col"></div></details>`;

  // Bài (bộ từ): thẻ "đang học" – emoji, tên, x/y ngày, thanh tiến độ, kiểm tra vượt
  P.unit = (u, k, n, testHref) => `<div class="mt-4 mb-2 mx-1 flex flex-wrap items-center gap-x-3 gap-y-2" data-unit="${esc(u.topic.id)}">
    <span class="text-2xl leading-none" aria-hidden="true">${u.topic.emoji || ''}</span>
    <h3 class="flex-1 min-w-0 m-0 text-[15px] font-extrabold leading-snug ${K.INK}">${esc(u.topic.name)} <span class="text-xs font-bold ${K.MUTED}">· ${esc(t('{a}/{b} ngày', { a: k, b: n }))}</span></h3>
    ${testHref ? `<a class="${K.CHIP} !min-h-[40px] !text-xs" href="${esc(testHref)}" title="${esc(t('Đã biết các từ này? Đạt ≥ 80% ở bài kiểm tra cuối bài là qua cả bài.'))}">${ms('fast_forward', 'text-[16px]')}${esc(t('Kiểm tra vượt'))}</a>` : ''}
    <div class="basis-full h-2 rounded-full overflow-hidden bg-[var(--surface-2)]" aria-hidden="true"><i class="block h-full rounded-full bg-[#2BA39A]" style="width:${n ? Math.round(k / n * 100) : 0}%"></i></div></div>`;
  P.listOpen = '<ol class="list-none m-0 p-0 flex flex-col" data-days>'; P.listClose = '</ol>';

  // Ngày: nút trạng thái (xong = teal ✓ · hôm nay = cam ▶ · nhảy qua = số · khóa = 🔒) nối bằng đường dọc + thẻ ngày
  const NODE = {
    done: 'bg-[#0F3D3E] text-[#ffffff] shadow-[0_4px_0_0_#082425] dk:bg-[var(--teal-1)]',
    current: 'bg-[#F59E0B] text-[#1A0E0B] shadow-[0_4px_0_0_#B45309] ring-4 ring-[rgba(245,158,11,.25)]',
    skip: 'bg-[var(--accent-soft)] text-[var(--accent-text)] border-2 border-[var(--line-2)] shadow-[0_3px_0_0_var(--line-2)]',
    locked: 'bg-[var(--surface-2)] text-[var(--muted)] border-2 border-[var(--line)] shadow-[0_3px_0_0_var(--line-2)]',
  };
  P.day = (u, d, o) => {
    const cur = d.status === 'current', icon = d.status === 'locked' ? ms('lock', 'text-[22px]') : d.done ? ms('check', 'text-[26px] font-bold') : cur ? ms('play_arrow', 'text-[28px]') : `<b class="text-lg font-extrabold">${d.n}</b>`;
    const kick = `${esc(t('Ngày {n}', { n: d.n }))} · ${esc(o.label)}`, words = (d.topic.words || []).slice(0, 4).map(w => w.word).join(' · ');
    return `<li class="relative flex items-stretch gap-3 pb-3 group/d">
      <span class="absolute start-[27px] top-14 bottom-0 w-1 rounded-full ${d.done ? 'bg-[#2BA39A]' : 'bg-[var(--line)]'} group-last/d:hidden" aria-hidden="true"></span>
      <button type="button" data-day="${d.n}" aria-label="${esc(t('Ngày {n}', { n: d.n }) + ' · ' + u.topic.name + ' – ' + o.label)}"${cur ? ' aria-current="step"' : ''}
        class="relative z-[1] shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center active:translate-y-[2px] transition-all ${NODE[d.status] || NODE.locked}">${icon}</button>
      <div data-day="${d.n}" aria-hidden="true" class="flex-1 min-w-0 cursor-pointer rounded-2xl border-2 px-3.5 py-2.5 flex flex-col justify-center min-h-[56px] transition-all ${cur ? 'bg-[var(--surface)] border-[#F59E0B] shadow-[0_4px_0_0_#F59E0B]' : 'bg-[var(--surface)] border-[var(--line)] shadow-[0_3px_0_0_var(--line-2)]'}">
        <span class="text-[11px] font-extrabold uppercase tracking-wider ${cur ? K.AMBER : d.done ? K.TEAL : K.MUTED}">${kick}</span>
        <span class="text-[14px] font-extrabold leading-snug truncate ${K.INK}">${esc(d.topic.name)}</span>
        ${words ? `<span class="text-[12.5px] truncate ${K.MUTED}" lang="en" translate="no">${esc(words)}</span>` : ''}</div></li>`;
  };

  // Trang #/tracks: khung Kit + nội dung cũ (thẻ gói, chọn biến thể/trình độ, bỏ theo dõi) khoác áo
  P.tracks = (view, html) => K.mount(view, K.frame({ css: 'path', id: 'tracks', back: '#/path', title: t('Gói học'), sub: esc(t('Mỗi gói giữ tiến độ riêng – XP và chuỗi ngày dùng chung.')), skin: SKIN, body: html }));
})(self);
