/* 🧩 Sổ cụm từ (Stitch v2 "phrases", khung tự sinh web/js/st/v2/phrases.js · bind/phrases.json): danh sách cụm đã lưu (loa, nghĩa, ví dụ, mức thuộc, số bài mẫu chứa cụm),
 * sắp xếp, Thêm cụm / Học các cụm, Thêm nhanh 20 cụm, bài mẫu band 8 và Sổ mẫu câu theo chức năng. Tải lười (gói phrasesv2): phrases-model.js chỉ gọi App.phrasesV2 khi gói có mặt.
 * @icons school add_circle volume_up arrow_forward auto_awesome add_circle */
(function () {
  const { $, esc, toast } = UI;
  if (!window.App) return;
  const { state } = App;
  let sort = 'new';
  const rel = at => { if (!at) return ''; const n = Math.floor((Date.now() - at) / 864e5); return n <= 0 ? t('Hôm nay') : n === 1 ? t('Hôm qua') : n < 7 ? t('{n} ngày trước', { n }) : new Date(at).toLocaleDateString(I18N.lang()); };
  const hit = (txt, w) => { const i = txt.toLowerCase().indexOf(w.toLowerCase()); return i < 0 ? { pre: '“' + txt + '”', mid: '', post: '' } : { pre: '“' + txt.slice(0, i), mid: txt.slice(i, i + w.length), post: txt.slice(i + w.length) + '”' }; };
  // nhãn nguồn lưu bằng khóa tiếng Việt → dịch lúc vẽ (cùng quy ước study.js ctxTitle)
  const srcLabel = s => { const m = /^Bài mẫu Task (\d+)$/.exec(s), r = /^Bài đọc: ([\s\S]*)$/.exec(s); return m ? t('Bài mẫu Task {n}', { n: m[1] }) : r ? t('Bài đọc: {title}', { title: r[1] }) : s; };
  App.phrasesV2 = async ({ models }) => {
    const tok = location.hash; if (App.loadCss) await App.loadCss('css/st-v2-phrases.css'); if (location.hash !== tok) return; // CSS riêng của màn (≤ 10 KB gz) về rồi mới dựng: không nháy khung trần
    const all = Object.values(state.cards).filter(c => App.isPhrase(c));
    const low = models.map(m => m.text.replace(/<<[^>]+>>/g, '').replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1').replace(/\{\{([^}]+)\}\}/g, '$1').toLowerCase());
    const use = c => { const w = c.word.trim().toLowerCase(); return low.reduce((n, x) => n + (x.includes(w) ? 1 : 0), 0); };
    const mas = c => (self.SRS && SRS.mastery ? SRS.mastery(c.srs) : 0);
    const rows = all.map(c => ({ c, u: use(c) }));
    rows.sort(sort === 'used' ? (a, b) => b.u - a.u || b.c.added - a.c.added : sort === 'need' ? (a, b) => mas(a.c) - mas(b.c) || b.c.added - a.c.added : (a, b) => b.c.added - a.c.added);
    const cards = rows.map(({ c, u }) => {
      const ctx = c.contexts && c.contexts[0], ex = hit(ctx ? ctx.text.slice(0, 140) : c.ex || '', c.word);
      return { coral: !!(ctx && ctx.title), badge: ctx && ctx.title ? srcLabel(ctx.title) : t('Cụm từ'), when: rel(c.added), word: c.word, mean: App.meanOf(c), pre: ex.pre, hit: ex.mid || c.word, post: ex.post,
        note: c.note || t('Cụm từ'), essays: u ? t('Dùng trong {n} bài mẫu', { n: u }) : t('Xem bài mẫu band 8'), dots: App.masteryDots(c.srs), listen: t('Phát âm') + ' ' + c.word };
    });
    const SORTS = [['new', t('Mới lưu gần đây')], ['used', t('Dùng nhiều trong bài mẫu')], ['need', t('Cần luyện thêm')]];
    const empty = all.length ? '' : `<div class="empty" style="margin-top:1rem;color:var(--muted)"><div class="em" data-kit="empty-phrases">🧩</div>${t('Chưa có cụm từ nào. Bôi đen một cụm trong bài đọc, bài mẫu hay ví dụ từ điển rồi bấm “🧩 Lưu cụm này”, hoặc thêm thủ công.')}</div>`;
    const extra = `<a class="card hover hub-card" href="#/models" style="margin-top:1rem"><span class="hub-ic" aria-hidden="true">${UI.icon('file-text')}</span><span class="hub-tx"><b>${t('Bài mẫu band 8 có đánh dấu cụm từ')}</b><small>${t('Đọc bài mẫu, bấm vào cụm hay để lưu vào sổ này')}</small></span><span class="hub-meta">${models.length ? t('{n} bài', { n: models.length }) : ''} ›</span></a>`
      + `<details class="card" id="pbook" style="margin-top:1rem"><summary><b>🗣️ ${t('Sổ mẫu câu theo chức năng')}</b><div class="muted small">${t('Biết nói gì khi gọi điện, nhờ giúp, xin lỗi… – 3 mức trang trọng, câu đáp, hội thoại mẫu.')}</div></summary><div id="pbHost" style="margin-top:.8rem"></div></details>`;
    const root = ST2.mount(App.view, 'phrases', {
      title: t('Sổ cụm từ'), saved: t('{n} cụm từ đã lưu', { n: all.length }), sub: t('Học theo <b>cụm</b> (chunk) giúp nói và viết tự nhiên hơn học từng từ rời. Lưu cụm từ, cấu trúc câu kèm nghĩa theo cụm, cách dùng và câu ví dụ – ôn đúng thời điểm vàng như từ vựng.').replace(/<\/?b>/g, ''),
      learnL: t('Học các cụm'), addL: t('Thêm cụm / cấu trúc'), sortL: t('Sắp xếp') + ':', sorts: SORTS.map(([k, name]) => ({ k, name, on: k === sort })), cards, n: all.length, models: models.length, extra, empty,
      meanL: t('Nghĩa') + ':', exL: t('Ví dụ') + ':', puzzleL: t('Cụm từ'), qaTitle: '✨ ' + t('Thêm nhanh 20 cụm hay từ bài mẫu'), qaPill: t('Bài mẫu'), qaDesc: t('Gom các cụm hay gặp nhất trong bài mẫu band 8, tự bỏ cụm bạn đã lưu.'), qaCta: t('Thêm vào sổ'),
      drillT: t('Sẵn sàng ôn 2 phút?'), drillS: t('Nhớ lại các cụm đã lưu theo nhịp 3 bước'), drillCta: t('Học các cụm'),
    }, 'vocab');
    App.bindCommon();
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-sort]'); if (b) { sort = b.getAttribute('data-sort'); App.phrasesV2({ models }); return; }
      if (e.target.closest('#addP')) App.savePhraseDialog({ phrase: '' });
    });
    App.phrasesStarter($('#starter'), () => App.phrasesV2({ models }));
    const pb = $('#pbook'); if (pb) pb.addEventListener('toggle', async ev => { const d = ev.target; if (!d.open || d.dataset.ready) return; d.dataset.ready = '1'; await App.need('pbook'); if (!(await App.phraseBook($('#pbHost')))) delete d.dataset.ready; });
  };
})();
