/* Trang Sổ lỗi sai bản cổ điển (#/mistakes): tải lười – dữ liệu + thao tác (App.logMistake/mistakesOpen/…) vẫn ở js/plan.js trong khung app. */
(function () {
  const { $, $$, esc, toast } = UI;
  const App = window.App;
  const view = App.view;
  const KIND = () => ({ vocab: [UI.icon('a-large-small'), t('Từ vựng')], grammar: [UI.icon('ruler'), t('Ngữ pháp')], reading: [UI.icon('book-open'), t('Đọc hiểu')], listening: [UI.icon('headphones'), t('Nghe')] });
  App.mistakesPage = async function (arg, query) {
    const w = App.W;
    const retry = !!(query && query.get && query.get('retry'));
    if (query && query.get && query.get('variant')) return App.lazy('mvar').then(() => MVar.run());
    const open = await App.mistakesOpen(w);
    view.innerHTML = `
      <div class="page-head"><div><h1>${UI.icon('book-x')} ${t('Sổ lỗi sai')}</h1><p class="muted">${t('Mọi câu bạn làm sai đều được ghi lại tự động. Ôn lại lỗi sai là cách tăng điểm nhanh nhất – xem lại vì sao sai rồi đánh dấu “Đã hiểu”.')}</p></div>
        <div class="row">${open.length ? (retry ? `<a class="btn" href="#/mistakes">${UI.icon('clipboard-list')} ${t('Xem danh sách')}</a>` : `<a class="btn primary" href="#/mistakes?retry=1">${UI.icon('repeat')} ${t('Làm lại lỗi sai')}</a>`) : ''}${open.length ? `<a class="btn" href="#/mistakes?variant=1">${UI.icon('puzzle')} ${t('Mini-test biến thể')}</a>` : ''}${open.length ? `<a class="btn" href="#/practice/learn?src=forgetting">🧠 ${t('Ôn từ sắp quên')}</a>` : ''}<button class="btn sm" id="clearFixed">${t('Dọn lỗi đã sửa')}</button></div></div>
      <div class="tabs" style="display:inline-flex;margin-bottom:1rem" id="mTabs"><button class="on" data-k="">${t('Tất cả ({n})', { n: open.length })}</button>${Object.entries(KIND()).map(([k, [e, n]]) => `<button data-k="${k}">${e} ${n} (${open.filter(x => x.kind === k).length})</button>`).join('')}</div>
      <div id="mList"></div>`;
    const draw = k => {
      const rows = open.filter(x => !k || x.kind === k);
      if (retry) rows.sort((a, b) => (b.n || 1) - (a.n || 1)); // làm lại: câu sai nhiều lần nhất lên trước
      $('#mList').innerHTML = rows.length ? rows.map(x => { const v = App.mistakeView(x); return `<div class="card mb">
        <div class="mb-top"><span class="chip">${KIND()[x.kind] ? KIND()[x.kind][0] + ' ' + KIND()[x.kind][1] : esc(x.kind)}</span><span class="tiny muted">${t('sai {n} lần', { n: x.n })} · ${new Date(x.at).toLocaleDateString(I18N.lang())}</span></div>
        <div class="mb-q"><span class="mb-qt">${esc(v.q)}</span>${v.qIpa || v.qSay ? `<span class="mb-pron" lang="en" dir="ltr">${v.qIpa ? UI.ipaTag(v.qIpa) : ''}${UI.sayBtn(v.qSay)}</span>` : ''}</div>
        ${retry ? `<div class="mb-rt" data-rt="${esc(x.key)}">${String(x.answer || '').split(/\s+/).length <= 4 ? `<input class="input" placeholder="${t('Gõ đáp án của bạn')}" aria-label="${t('Gõ đáp án của bạn')}" data-in><button class="btn sm primary" data-chk>${t('Kiểm tra')}</button>` : `<button class="btn sm primary" data-show>${t('Hiện đáp án')}</button>`}</div><div class="mb-body" data-ans hidden>` : '<div class="mb-body">'}
        <dl class="mb-rows">${v.given ? `<div class="mb-row no"><dt>${t('Câu trả lời của bạn')}</dt><dd><span class="mb-ic" aria-hidden="true">✗</span><span class="mb-v">${esc(v.given)}</span></dd></div>` : ''}
          <div class="mb-row ok"><dt>${t('Đáp án')}</dt><dd><span class="mb-ic" aria-hidden="true">✓</span><span class="mb-v"${v.ansIpa || v.ansSay ? ' lang="en" dir="ltr"' : ''}>${esc(v.ans)}</span>${v.ansIpa || v.ansSay ? `<span class="mb-pron" lang="en" dir="ltr">${v.ansIpa ? UI.ipaTag(v.ansIpa) : ''}${UI.sayBtn(v.ansSay)}</span>` : ''}</dd></div></dl>
        ${v.tip ? `<p class="mb-tip">${UI.icon('lightbulb')}<span>${esc(v.tip)}</span></p>` : ''}
        ${retry ? `<div class="mb-acts" data-self><button class="btn sm" data-ok>${UI.icon('circle-check')} ${t('Mình làm đúng')}</button><button class="btn sm ghost" data-no>✗ ${t('Vẫn sai')}</button></div>` : ''}</div>
        <div class="mb-acts"><button class="btn sm" data-fix="${esc(x.key)}">✓ ${t('Đã hiểu')}</button>
          ${x.kind === 'grammar' && x.ref ? `<a class="btn sm ghost" href="#/grammar/${esc(x.ref)}">${UI.icon('ruler')} ${t('Xem lại bài')}</a>` : ''}
          ${x.kind === 'vocab' && x.ref ? `<a class="btn sm ghost" href="#/dict/${encodeURIComponent(x.ref)}">${UI.icon('search')} ${t('Tra lại từ')}</a>${App.inDeck(x.ref) ? '' : `<button class="btn sm ghost" data-add-seed="${esc(x.ref)}">+ Flashcard</button>`}` : ''}
          ${x.kind === 'reading' && x.ref ? `<a class="btn sm ghost" href="#/read/${esc(x.ref)}">${UI.icon('book-open')} ${t('Đọc lại bài')}</a>` : ''}
          ${x.kind === 'listening' && x.ref ? `<a class="btn sm ghost" href="#/listen/${esc(x.ref)}">${UI.icon('headphones')} ${t('Nghe lại phần này')}</a>` : ''}</div></div>`; }).join('')
        : `<div class="card empty"><div class="em" data-kit="empty-no-mistakes">${UI.icon('party-popper')}</div>${t('Không có lỗi sai nào cần xem lại.')}</div>`;
      App.bindCommon(); UI.fillIpa($('#mList'));
      // Làm lại: tự nhớ đáp án trước khi xem (active recall) → đúng thì gỡ khỏi sổ, sai thì tăng số lần sai
      const settle = async (card, key, ok) => {
        await App.mistakeSettle(key, ok);
        if (ok) { App.reward({ xp: Game.xpFor('answer', { mode: 'type' }) }, card); Sfx.correct(); card.style.opacity = '.5'; setTimeout(() => card.remove(), 600); } else Sfx.wrong();
      };
      $$('[data-rt]').forEach(box => {
        const card = box.closest('.card'), key = box.dataset.rt, ans = $('[data-ans]', card), it = rows.find(x => x.key === key);
        const reveal = () => { ans.hidden = false; box.hidden = true; };
        const show = $('[data-show]', box); if (show) show.onclick = reveal;
        const chk = $('[data-chk]', box), inp = $('[data-in]', box);
        if (chk) { const go = () => { const ok = App.mistakeCheck(inp.value, it.answer); reveal(); const self = $('[data-self]', card); if (self) self.hidden = true; settle(card, key, ok); }; chk.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; }
        const okB = $('[data-ok]', card), noB = $('[data-no]', card);
        if (okB) okB.onclick = () => settle(card, key, true);
        if (noB) noB.onclick = () => { settle(card, key, false); $('[data-self]', card).hidden = true; };
      });
      $$('[data-fix]').forEach(b => b.onclick = async () => {
        await App.mistakeSettle(b.dataset.fix, true); App.reward({ xp: Game.xpFor('step') }, b); b.closest('.card').remove();
      });
    };
    draw('');
    $$('#mTabs button').forEach(b => b.onclick = () => { $$('#mTabs button').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.k); });
    $('#clearFixed').onclick = async () => { await App.mistakeClearFixed(); toast(t('Đã dọn')); };
  };
})();
