/* 📚 Trang Thư viện (#/library) + Chủ đề (#/topic/<id>, kể cả chủ đề sâu 'topicx-*'): nhóm bộ từ, lọc CEFR, bộ từ đang học, thêm cả bộ vào flashcard.
 * Tách khỏi app.js (khung app) – chỉ nạp khi mở trang: gói 'libp' (ROUTE_BUNDLE.library/topic trong app.js). Khóa test: scripts/test/shell-lazy.mjs */
(function () {
  const { SRS, endOfToday } = Core;
  const { TOPICS, INDEX, GROUPS } = IELTS_DATA;
  const { $, $$, esc, highlight, toast, posChip, levelChip, ring } = UI;
  const App = window.App;
  const { state, routes, view, inDeck, addWord, origin, ORIGINS, topicOf } = App;
  const bindCommon = after => App.bindCommon(after), { ankiAll } = App.settingsDeps;

  function topicCard(tp, lvf) {
    const n = tp.words.filter(w => inDeck(w.word)).length;
    const pct = n / tp.words.length * 100;
    const lv = [...new Set(tp.words.map(w => w.level).filter(Boolean))].sort().join(' · ');
    return `<a class="card hover topic-card" href="#/topic/${tp.id}${typeof lvf === 'string' && lvf ? '?lv=' + lvf : ''}" style="color:var(--text)">
      <div class="row between nowrap"><span class="em">${tp.emoji}</span>${ring(pct, `${n}/${tp.words.length}`, pct === 100 ? 'var(--good)' : '')}</div>
      <h3>${esc(tp.name)}</h3>
      <div class="muted small clamp2">${esc(tp.desc)}</div>
      <div class="tiny muted topic-meta">${t('{n} từ', { n: tp.words.length })}${lv ? ' · ' + esc(lv) : ''}</div>
    </a>`;
  }
  App.topicCard = topicCard;

  // ================= THƯ VIỆN =================
  routes.library = function (arg, query) {
    // Mặc định mở đúng nhóm theo kỳ thi; người đang học dở → "Đang học"
    const ex = App.exam ? App.exam() : 'ielts';
    const tab = query.get('g') || (Object.keys(state.cards).length >= 10 ? 'mine' : ({ toeic: 'toeic', toefl: 'exam', general: 'core' })[ex] || 'topics');
    const total = Object.keys(INDEX).length;
    const LV0 = /^[ABC][12]$/.test(query.get('lv') || '') ? query.get('lv') : '';
    view.innerHTML = `
      <div class="page-head"><div><h1>${t('Thư viện từ vựng')}</h1><p class="muted">${t('{n} từ & cụm từ trong {k} bộ – phiên âm Anh–Anh, cấp độ CEFR, collocation và câu ví dụ IELTS.', { n: total.toLocaleString(I18N.lang()), k: TOPICS.length })}</p></div>
        <div class="row"><input class="input" id="libQ" placeholder="${t('Lọc bộ từ…')}" style="max-width:240px"><button class="btn sm" id="libAnkiOut">🃏 ${t('Xuất sang Anki')}</button><button class="btn sm" id="libAnkiIn">🃏 ${t('Nhập từ Anki')}</button></div></div>
      <div class="tabs" id="libTabs">
        <button data-g="all" class="${tab === 'all' ? 'on' : ''}">${t('Tất cả')}</button>
        ${GROUPS.map(g => `<button data-g="${g.id}" class="${tab === g.id ? 'on' : ''}">${g.emoji} ${esc(g.name)}</button>`).join('')}
        <button data-g="mine" class="${tab === 'mine' ? 'on' : ''}">📌 ${t('Đang học')}</button>
      </div>
      <div class="lv-filter" role="group" aria-label="${t('Cấp độ CEFR')}"><span class="small muted">📶 ${t('Cấp độ CEFR')}</span>${['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(l => `<button type="button" class="chip${l === LV0 ? ' on' : ''}" data-lvf="${l}" aria-pressed="${l === LV0}">${l || t('Tất cả')}</button>`).join('')}</div>
      <div id="libBody" style="margin-top:1rem"></div>`;
    let lvf = LV0;
    // ≥5 từ (hoặc ≥30%) ở cấp đó
    const hasLv = tp => { if (!lvf) return true; const n = tp.words.filter(w => w.level === lvf).length; return n >= 5 || n >= tp.words.length * 0.3 && n > 0; };
    const draw = () => {
      const q = $('#libQ').value.trim().toLowerCase();
      const g = $('#libTabs .on').dataset.g;
      const match = t => hasLv(t) && (!q || t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.words.some(w => w.word.toLowerCase() === q));
      const topicCard = tp => App.topicCard(tp, lvf);
      const groups = g === 'all' ? GROUPS : g === 'mine' ? [{ id: 'mine', name: t('Bộ từ đang học'), emoji: '📌', desc: '' }] : GROUPS.filter(x => x.id === g);
      $('#libBody').innerHTML = groups.map(gr => {
        const ts = TOPICS.filter(t => (gr.id === 'mine' ? t.words.some(w => inDeck(w.word)) : t.group === gr.id) && match(t));
        const mineHtml = gr.id === 'mine' ? personalCollections() : '';
        if (!ts.length) return gr.id === 'mine' ? (mineHtml || `<div class="card empty"><div class="em">📌</div>${t('Bạn chưa lưu từ nào. Tra từ, đọc bài hoặc dùng add-on khi xem YouTube để bắt đầu.')}</div>`) : '';
        if (mineHtml) return mineHtml + `<div class="section-title"><h2>📚 ${t('Bộ từ IELTS đang học')}</h2></div><div class="grid auto">${ts.map(topicCard).join('')}</div>`;
        // Tab "Tất cả": mỗi nhóm chỉ 6 bộ đầu + nút xem hết → không bị ngợp
        const cut = g === 'all' && !q && ts.length > 6;
        return `<div class="section-title" style="margin-top:${g === 'all' ? '1.6rem' : '0'}"><h2>${gr.emoji} ${esc(gr.name)}</h2>${cut ? `<a href="#/library?g=${gr.id}" data-go-g="${gr.id}">${t('Xem cả {n} bộ', { n: ts.length })} →</a>` : `<span class="muted small">${esc(gr.desc)}</span>`}</div>
          <div class="grid auto">${(cut ? ts.slice(0, 6) : ts).map(topicCard).join('')}</div>`;
      }).join('') || `<div class="card empty"><div class="em">🔍</div>${t('Không tìm thấy bộ từ phù hợp.')}</div>`;
    };
    const syncUrl = () => history.replaceState(history.state, '', location.pathname + location.search + `#/library?g=${$('#libTabs .on').dataset.g}${lvf ? '&lv=' + lvf : ''}`);
    $$('#libTabs button').forEach(b => b.onclick = () => { $$('#libTabs button').forEach(x => x.classList.toggle('on', x === b)); syncUrl(); draw(); });
    $$('[data-lvf]').forEach(b => b.onclick = () => { lvf = b.dataset.lvf; $$('[data-lvf]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); syncUrl(); draw(); });
    $('#libQ').oninput = draw;
    $('#libAnkiOut').onclick = () => App.anki('export', ankiAll());
    $('#libAnkiIn').onclick = () => App.anki('import');
    $('#libBody').onclick = e => { const a = e.target.closest('[data-go-g]'); if (!a) return; e.preventDefault(); const b = $(`#libTabs [data-g="${a.dataset.goG}"]`); if (b) { b.click(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); window.scrollTo(0, 0); } };
    if (!$('#libTabs .on')) { const b = $('#libTabs [data-g="topics"]') || $('#libTabs button'); b.classList.add('on'); }
    draw();
  };

  function personalCollections() {
    const groups = {};
    Object.values(state.cards).forEach(c => { const o = origin(c); (groups[o] = groups[o] || []).push(c); });
    const keys = Object.keys(ORIGINS).filter(k => groups[k]);
    if (!keys.length) return '';
    return `<div class="section-title" style="margin-top:0"><h2>📌 ${t('Thư viện của tôi')}</h2><span class="muted small">${t('Tự động phân loại theo nơi bạn gặp từ')}</span></div>
      <div class="grid auto">${keys.map(k => { const list = groups[k]; const m = list.filter(c => SRS.mastery(c.srs) === 3).length; const due = list.filter(c => (c.srs.reps > 0 || c.srs.last) && c.srs.due <= endOfToday()).length; return `
        <a class="card hover topic-card" href="#/deck?from=${k}" style="color:var(--text)">
          <div class="row between nowrap"><span class="em">${ORIGINS[k].emoji}</span>${ring(m / list.length * 100, `${m}/${list.length}`, 'var(--good)')}</div>
          <h3>${ORIGINS[k].name}</h3><div class="muted small">${ORIGINS[k].desc}</div>
          <div class="row"><span class="chip">${t('{n} từ', { n: list.length })}</span>${due ? `<span class="chip lv">🔁 ${t('{n} cần ôn', { n: due })}</span>` : ''}</div></a>`; }).join('')}</div>`;
  }
  App.personalCollections = personalCollections;

  routes.topic = function (id, query, noX) {
    const tp = topicOf(id);
    if (!tp) return routes.library('', new URLSearchParams());
    const xb = ['topicx', id].join('-'); if (!noX && typeof LK_BUNDLES !== 'undefined' && LK_BUNDLES[xb]) return App.need('topicx', xb).then(() => (window.LK_TOPICX && LK_TOPICX[id] ? LK_TOPICX_UI.draw(tp, LK_TOPICX[id]) : routes.topic(id, query, true)), () => routes.topic(id, query, true)); // chủ đề sâu (docs/specs/topic-depth.md): gói lười; lỗi tải → trang cũ
    const levels = [...new Set(tp.words.map(w => w.level).filter(Boolean))].sort();
    const missing = () => tp.words.filter(w => !inDeck(w.word));
    const gname = (GROUPS.find(g => g.id === tp.group) || {}).name || '';
    const q0 = query && query.get && query.get('lv');
    let lv = levels.length > 1 && levels.includes(q0) ? q0 : '';
    view.innerHTML = `
      <a href="#/library?g=${tp.group}" class="small">← ${esc(gname)}</a>
      <div class="card" style="margin:.7rem 0 1rem;display:flex;gap:1.2rem;align-items:center;flex-wrap:wrap">
        <div style="font-size:3rem;width:80px;height:80px;border-radius:22px;display:grid;place-items:center;background:var(--surface-2)">${tp.emoji}</div>
        <div class="grow"><h1 style="margin:0">${esc(tp.name)}</h1><div class="muted">${esc(tp.desc)}</div>
          <div class="row" style="margin-top:.5rem"><span class="chip">${t('{n} từ', { n: tp.words.length })}</span><span class="chip ok" id="tCount"></span></div></div>
        <div class="row">
          <button class="btn primary" id="addAll"></button>
          <a class="btn" href="#/practice/learn?src=topic:${tp.id}">🧠 ${t('Học')}</a>
          <a class="btn" href="#/practice/match?src=topic:${tp.id}">⚡ ${t('Ghép thẻ')}</a>
          <a class="btn" href="#/practice/test?src=topic:${tp.id}">📝 ${t('Kiểm tra')}</a>
          <a class="btn" href="#/handsfree/${tp.id}">🎧 ${t('Nghe rảnh tay')}</a>
          <button class="btn" id="tpAnki">🃏 ${t('Xuất sang Anki')}</button>
        </div>
      </div>
      ${levels.length > 1 ? `<div class="tabs" id="lvTabs" role="group" aria-label="${t('Cấp độ CEFR')}" style="margin-bottom:1rem;display:inline-flex"><button class="${lv ? '' : 'on'}" data-lv="">${t('Tất cả')}</button>${levels.map(l => `<button class="${l === lv ? 'on' : ''}" data-lv="${l}">${l} <span class="muted tiny">${tp.words.filter(w => w.level === l).length}</span></button>`).join('')}</div>` : ''}
      <div class="card" id="wordList"></div>`;
    const header = () => {
      const m = missing().length, tc = $('#tCount'), b = $('#addAll');
      if (!tc || !b) return; // đã rời trang (thêm hàng loạt chạy nền xong sau khi người dùng/E2E sang trang khác) → không còn khung để vẽ; 26/11 #1625: "Cannot set properties of null (setting 'textContent')"
      tc.textContent = t('{n} đã thêm', { n: tp.words.length - m });
      b.textContent = m ? `+ ${t('Thêm {n} từ vào flashcard', { n: m })}` : `✓ ${t('Đã thêm toàn bộ')}`;
      b.disabled = !m;
    };
    const draw = () => {
      $('#wordList').innerHTML = tp.words.filter(w => !lv || w.level === lv).map(w => `
        <div class="word-row">
          <div class="em">${esc(w.emoji || '📘')}</div>
          <div style="min-width:0">
            <div class="row"><a class="w" href="#/dict/${encodeURIComponent(w.word)}">${esc(w.word)}</a>${posChip(w.pos)}${levelChip(w.level)}
              ${UI.ipaHtml(w, null, { cls: 'ipa small' })}<button class="icon-btn sm" data-speak="${esc(w.word)}" aria-label="${t('Phát âm')}">🔊</button></div>
            <div><b class="vi" style="font-size:1rem">${esc(App.meanOf(w))}</b>${w.def && App.meanOf(w) !== w.def ? ` <span class="muted small">— ${esc(w.def)}</span>` : ''}</div>
            ${w.ex ? `<div class="ex small">“${highlight(w.ex, w.word)}”</div>` : ''}
            ${(typeof ColX !== 'undefined' ? ColX.of(w) : w.col || []).length ? `<div class="small" style="margin-top:.2rem">🔗 ${(typeof ColX !== 'undefined' ? ColX.of(w) : w.col || []).map(esc).join(' · ')}</div>` : ''}
          </div>
          <div>${inDeck(w.word) ? `<span class="chip ok">✓ ${t('Đã thêm')}</span>` : `<button class="btn sm" data-add-seed="${esc(w.word)}" data-topic="${tp.id}">+ ${t('Thêm')}</button>`}</div>
        </div>`).join('');
      bindCommon(header);
    };
    header(); draw();
    $$('#lvTabs button').forEach(b => b.onclick = () => { $$('#lvTabs button').forEach(x => x.classList.toggle('on', x === b)); lv = b.dataset.lv; draw(); });
    $('#tpAnki').onclick = () => App.anki('export', { cards: tp.words.map(w => state.cards[w.word.toLowerCase()] || w), name: tp.name, progress: false });
    $('#addAll').onclick = async () => {
      const list = missing(), ab = $('#addAll');
      if (ab) ab.disabled = true;
      for (const w of list) await addWord(w, null, { silent: true });
      Sfx.win(); toast(t('Đã thêm {n} từ – vào Ôn tập hoặc Học thông minh để bắt đầu!', { n: list.length }));
      if ($('#wordList')) { header(); draw(); } // rời trang giữa chừng → bỏ qua vẽ lại (header/draw cùng cần khung của trang này)
    };
  };
})();
