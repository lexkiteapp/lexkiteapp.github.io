/* 📘 Cách dùng từ – #/usage (trang chính · chuyên mục ?c= · trang từ · dự phòng · luyện nhanh) theo Stitch brand/stitch/v2/usage-{light,dark}.html + v2q gap-usage.
 * Khung App.LK2 (web/cpack/learn/kit.js): đầu trang Back + tiêu đề, hàng tab chuyên mục, rồi NỘI DUNG CŨ của usage.js (một nguồn: dữ liệu, chữ, combobox,
 * lưu sổ, nghe, quiz ChoiceKit, thẻ giải thích) được "khoác áo" Kit bằng lớp [&_.us-*] → css/st-v2-learn-usage.css. Gói lười 'learnv2' (cờ ux1 + lv2_kill).
 * Mẫu có mà không vẽ (không bịa): "85% lỗi thi", "Band 7.0+", số câu/tần suất tự đặt – chỉ hiện dữ liệu thật của LK_USAGE.
 * @icons link tune bolt schema shuffle */
(function (g) {
  'use strict';
  const App = g.App, K = App && App.LK2; if (!K) return;
  const { esc, ms } = K;
  const IC = { prep: 'link', verb: 'tune', adv: 'bolt', struct: 'schema', pair: 'shuffle' };
  const SKIN = K.LEGACY
    + ' [&_.us-search]:max-w-none [&_#usForm]:flex [&_#usForm]:flex-row [&_#usForm]:items-center [&_#usForm]:gap-2 [&_#usForm]:m-0 [&_#usForm]:p-1 [&_#usForm]:ps-3 [&_#usForm]:rounded-2xl [&_#usForm]:border-2 [&_#usForm]:bg-[var(--surface)] [&_#usForm]:border-[var(--line)] [&_#usForm]:shadow-[0_3px_0_0_var(--line-2)] [&_#usForm:focus-within]:border-[#2BA39A]'
    + ' [&_#usQ]:flex-1 [&_#usQ]:min-w-0 [&_#usQ]:min-h-[44px] [&_#usQ]:border-0 [&_#usQ]:bg-transparent [&_#usQ]:shadow-none [&_#usQ]:outline-none [&_#usQ]:p-0 [&_#usForm_.btn]:shrink-0'
    + ' [&_.us-list]:rounded-2xl [&_.us-list]:border-2 [&_.us-list]:border-[var(--line)] [&_.us-opt]:min-h-[44px] [&_.us-opt]:rounded-xl'
    + ' [&_.us-hero]:mt-0 [&_.us-hero]:p-4 [&_.us-hero]:bg-none [&_.us-word]:font-extrabold [&_.us-word]:text-[var(--heading)] [&_.us-mean]:text-[15px] [&_.us-mean]:leading-snug'
    + ' [&_.us-b]:rounded-lg [&_.us-b]:text-[11px] [&_.us-b]:font-extrabold [&_.us-b]:uppercase [&_.us-b]:tracking-wide'
    + ' [&_.us-jump_a]:min-h-[44px] [&_.us-jump_a]:px-3.5 [&_.us-jump_a]:rounded-full [&_.us-jump_a]:border-[1.5px] [&_.us-jump_a]:border-[var(--line-2)] [&_.us-jump_a]:shadow-[0_2px_0_0_var(--line-2)]'
    + ' [&_.us-sec]:mt-0 [&_.us-sec.card]:p-4 [&_.us-sec>h2]:text-[13px] [&_.us-sec>h2]:font-black [&_.us-sec>h2]:uppercase [&_.us-sec>h2]:tracking-wider [&_.us-sub]:text-[13px]'
    + ' [&_.us-it]:rounded-xl [&_.us-it]:bg-[var(--bg)] [&_.us-ph]:text-[var(--heading)] [&_.us-f]:rounded-lg [&_.us-ex]:rounded-e-xl [&_.us-ex]:border-[#2BA39A] [&_.us-tip]:rounded-xl [&_.us-tip]:border [&_.us-tip]:border-[var(--line-2)]'
    + ' [&_.us-mis>div]:rounded-e-xl [&_.us-mis>div]:border-2 [&_.us-mis>div]:border-s-4 [&_.us-mis>div]:border-[var(--line)] [&_.us-mis>div]:border-s-[var(--again-text)] [&_.us-mis>div]:bg-[var(--again-soft)]'
    + ' [&_.us-tw]:rounded-xl [&_.us-tw]:border-2 [&_.us-formula]:rounded-xl [&_.us-formula]:border-2 [&_.us-formula]:border-[var(--line-2)] [&_.us-formula]:text-[var(--accent-text)] [&_.us-pos_span]:rounded-lg'
    + ' [&_.us-chips_a]:min-h-[44px] [&_.us-chips_a]:px-3.5 [&_.us-chips_a]:rounded-full [&_.us-chips_a]:border-[1.5px] [&_.us-chips_a]:border-[var(--line-2)] [&_.us-chips_a]:font-bold [&_.us-chips_a]:shadow-[0_2px_0_0_var(--line-2)]'
    + ' [&_.us-chips_button]:min-h-[44px] [&_.us-chips_button]:px-3.5 [&_.us-chips_button]:rounded-full [&_.us-chips_button]:border-[1.5px] [&_.us-chips_button]:border-[var(--line-2)] [&_.us-chips_button]:font-bold [&_.us-chips_button]:shadow-[0_2px_0_0_var(--line-2)] [&_.us-chips_[aria-pressed=true]]:bg-[var(--accent-soft)] [&_.us-chips_[aria-pressed=true]]:border-[#2BA39A]'
    + ' [&_.us-cats]:mt-0 [&_.us-cat]:rounded-2xl [&_.us-cat]:border-2 [&_.us-cat]:shadow-[0_3px_0_0_var(--line-2)] [&_.us-cat_b]:text-[var(--heading)] [&_.us-row]:rounded-xl [&_.us-row]:border-2 [&_.us-row]:min-h-[56px] [&_.us-row]:shadow-[0_2px_0_0_var(--line-2)]'
    + ' [&_.us-bar]:mt-0 [&_.us-seg]:rounded-2xl [&_.us-seg]:p-1 [&_.us-seg]:border [&_.us-seg]:border-[var(--line)] [&_.us-seg_button]:min-h-[44px] [&_.us-seg_button]:rounded-xl [&_.us-seg_[aria-pressed=true]]:text-[var(--accent-text)] [&_.us-seg_[aria-pressed=true]]:shadow-[0_2px_0_0_var(--line-2)]'
    + ' [&_.us-q]:rounded-2xl [&_.us-q]:border-2 [&_.us-q]:bg-[var(--bg)] [&_.us-opts_label]:rounded-xl [&_.us-opts_label]:border-2 [&_.us-opts_label]:font-semibold [&_.us-opts_label]:shadow-[0_2px_0_0_var(--line-2)] [&_.us-score]:rounded-2xl [&_.us-score]:border-2 [&_.us-score]:border-[var(--line)]'
    + ' [&_.icon-btn]:min-w-[44px] [&_.icon-btn]:min-h-[44px] [&_.icon-btn]:rounded-xl [&_.icon-btn]:border [&_.icon-btn]:border-[var(--line-2)] [&_.icon-btn]:bg-[var(--accent-soft)]'
    + ' [&_.set-h]:m-0 [&_.set-h]:text-xs [&_.set-h]:font-black [&_.set-h]:uppercase [&_.set-h]:tracking-wider';

  // cats: [[id, emoji, tên]…] của usage.js (một nguồn); o.cat = chuyên mục đang mở; o.word = trang từ/dự phòng; o.sub = mô tả (trang chính)
  function put(view, html, o) {
    const tabs = `<nav class="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 [scrollbar-width:none]" aria-label="${esc(t('Chuyên mục'))}" data-us-tabs>${o.cats.map(([id, , n]) => `<a href="#/usage?c=${id}" class="${id === o.cat ? K.TAB_ON : K.TAB_OFF}"${id === o.cat ? ' aria-current="page"' : ''}>${ms(IC[id] || 'link', 'text-[18px]')}${esc(n)}</a>`).join('')}</nav>`;
    const back = o.cat || o.word ? '#/usage' : '#/' + ((App.navOf && App.navOf('usage')[0]) || 'vocab');
    const root = K.mount(view, K.frame({ css: 'usage', id: o.word ? 'usage-word' : o.cat ? 'usage-cat' : 'usage', back, title: t('Cách dùng từ'), sub: o.sub ? esc(o.sub) : '', skin: SKIN, subtitle: o.word ? t('Tra cứu thực hành') : '', right: o.mark ? `<button type="button" class="us-bm" data-bm aria-label="${esc(t('Lưu vào sổ'))}">${ms('bookmark', 'text-[22px]')}</button><button type="button" class="us-bm" data-share aria-label="${esc(t('Chia sẻ'))}">${ms('share', 'text-[22px]')}</button>` : '', body: o.word && html.includes('<!--ustabs-->') ? html.replace('<!--ustabs-->', tabs) : tabs + html }));
    const cur = root && root.querySelector('[aria-current="page"]'); if (cur && cur.scrollIntoView && !o.word) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  App.usageV2 = { put, ready: false, load: () => K.css('usage').then(ok => (App.usageV2.ready = true, ok)) };
})(self);
