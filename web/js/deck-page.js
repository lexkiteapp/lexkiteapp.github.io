/* 📒 Trang Sổ từ (#/deck, #/deck?share=…): lọc/sửa thẻ, chia sẻ bộ thẻ qua link, xuất/nhập (Anki), hộp Sửa thẻ.
 * Tách khỏi app.js (khung app) – chỉ nạp khi mở trang: gói 'deckp' (ROUTE_BUNDLE.deck trong app.js). Khóa test: scripts/test/shell-lazy.mjs */
(function () {
  const { SRS, Cards } = Core;
  const { TOPICS } = IELTS_DATA;
  const { $, $$, esc, highlight, toast, modal, closeModal } = UI;
  const App = window.App;
  const { state, routes, view, inDeck, masteryDots, masteredCount, addWord, origin, forgetting, ORIGINS, updateChrome } = App;
  const bindCommon = after => App.bindCommon(after), { ankiAll, importData } = App.settingsDeps;

  // ================= SỔ TỪ =================
  // 🔗 Chia sẻ bộ thẻ: nén danh sách từ vào chính đường link (không máy chủ, không giới hạn). Chỉ gồm nội dung từ – không có ngữ cảnh cá nhân/tiến độ.
  const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s2 => Uint8Array.from(atob(s2.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function packDeck(name, cards) {
    const data = JSON.stringify({ v: 1, n: String(name).slice(0, 80), w: cards.slice(0, 300).map(c => [c.word, c.ipa || '', c.pos || '', c.vi || '', c.def || '', (c.ex || '').slice(0, 160)]) });
    const buf = await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    return 'https://lexkite.com/app/#/deck?share=' + b64u(buf);
  }
  async function unpackDeck(code) {
    const txt = await new Response(new Blob([unb64u(code)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    const d = JSON.parse(txt); if (!d || !Array.isArray(d.w)) throw new Error('bad');
    return { name: String(d.n || 'Lexkite'), words: d.w.filter(r => Array.isArray(r) && r[0]).map(r => ({ word: String(r[0]).slice(0, 60), ipa: r[1] || '', pos: r[2] || '', vi: r[3] || '', def: r[4] || '', ex: r[5] || '' })) };
  }
  async function shareDeck(name, cards) {
    if (!cards.length) return toast(t('Chưa có từ nào để chia sẻ'));
    if (typeof CompressionStream === 'undefined') return toast(t('Trình duyệt chưa hỗ trợ – hãy cập nhật trình duyệt'));
    const url = await packDeck(name, cards);
    if (navigator.share) { try { await navigator.share({ title: name, text: t('Bộ thẻ từ vựng trên Lexkite: {n}', { n: name }), url }); return; } catch (e) { /* người dùng hủy → hiện link */ } }
    const box = modal(`<h2>🔗 ${t('Chia sẻ bộ thẻ')}</h2><p class="muted small">${t('{n} từ · người nhận mở link là xem trước và thêm vào lịch ôn của họ.', { n: Math.min(300, cards.length) })}</p><input class="input" id="shUrl" readonly value="${esc(url)}"><div class="row" style="margin-top:.8rem"><button class="btn primary" id="shCopy">📋 ${t('Sao chép link')}</button><button class="btn ghost" data-close>${t('Đóng')}</button></div>`);
    $('#shCopy', box).onclick = async () => { try { await navigator.clipboard.writeText(url); toast('✓ ' + t('Đã sao chép link')); } catch (e) { $('#shUrl', box).select(); } };
  }
  async function sharedPreview(code) {
    view.innerHTML = `<p class="muted">${t('Đang mở bộ thẻ…')}</p>`;
    let d; try { d = await unpackDeck(code); } catch (e) { view.innerHTML = `<div class="card center"><h2>${t('Link bộ thẻ không hợp lệ')}</h2><a class="btn" href="#/deck">${t('Về Sổ từ')}</a></div>`; return; }
    const fresh = d.words.filter(w => !inDeck(w.word));
    view.innerHTML = `<div class="page-head"><div><div class="muted small">🔗 ${t('Bộ thẻ được chia sẻ')}</div><h1>${esc(d.name)}</h1><p class="muted">${t('{n} từ · {k} từ mới với bạn', { n: d.words.length, k: fresh.length })}</p></div></div>
      <button class="btn primary lg block" id="shAdd" ${fresh.length ? '' : 'disabled'}>＋ ${t('Thêm vào lộ trình ôn FSRS của tôi')}</button>
      <div class="card" style="margin-top:1rem">${d.words.map(w => `<div class="word-row"><div style="min-width:0"><b>${esc(w.word)}</b> <span class="ipa small">${esc(w.ipa)}</span>${inDeck(w.word) ? ' <span class="chip">✓</span>' : ''}<div class="small vi">${esc(App.meanOf(w))}</div></div></div>`).join('')}</div>`;
    $('#shAdd').onclick = async () => {
      const b = $('#shAdd'); b.disabled = true; b.textContent = t('Đang thêm…');
      for (const w of fresh) await addWord({ ...w, topic: 'shared' }, null, { silent: true });
      Sfx.win(); confetti(100); toast(t('Đã thêm {n} từ vào lịch ôn', { n: fresh.length }));
      location.hash = '#/deck';
    };
  }
  routes.deck = function (arg, query) {
    if (query && query.get('share')) return sharedPreview(query.get('share'));
    const from = query && query.get('from') || '';
    const list = Object.values(state.cards);
    view.innerHTML = `
      <div class="page-head"><div><h1>${t('Sổ từ của bạn')}</h1>${list.length ? `<p class="muted">${t('{n} từ · {k} đã thuộc', { n: list.length, k: masteredCount() })}</p>` : ''}</div>
        <div class="row"><a class="btn primary" href="#/practice/learn?src=deck">🧠 ${t('Học')}</a><a class="btn" href="#/practice/test?src=deck">📝 ${t('Kiểm tra')}</a><details class="deck-more"><summary class="btn">⋯ ${t('Thêm')}</summary><div class="row"><button class="btn sm" id="shareBtn">🔗 ${t('Chia sẻ bộ thẻ')}</button><button class="btn sm" id="exportBtn">⬇️ ${t('Xuất')}</button><label class="btn sm">⬆️ ${t('Nhập')}<input type="file" id="importFile" accept="application/json" hidden></label><button class="btn sm" id="ankiOut">🃏 ${t('Xuất sang Anki')}</button><button class="btn sm" id="ankiIn">🃏 ${t('Nhập từ Anki')}</button></div></details></div></div>
      <div class="grid g4" style="margin-bottom:1rem">
        <input class="input" id="filterQ" placeholder="${t('Tìm từ hoặc nghĩa…')}" aria-label="${t('Tìm từ hoặc nghĩa…')}">
        <select class="input" id="filterTopic" aria-label="${t('Chọn bộ từ')}"><option value="">${t('Tất cả bộ từ')}</option>${TOPICS.map(t => `<option value="${t.id}">${t.emoji} ${esc(t.name)}</option>`).join('')}<option value="mine">📌 ${t('Từ tự thêm')}</option>${[...new Set(list.map(c => c.deck).filter(Boolean))].sort().map(d => `<option value="deck:${esc(d)}">🃏 ${esc(d)}</option>`).join('')}</select>
        <select class="input" id="filterFrom" aria-label="${t('Mọi nguồn')}"><option value="">${t('Mọi nguồn')}</option>${Object.entries(ORIGINS).map(([k, o]) => `<option value="${k}" ${from === k ? 'selected' : ''}>${o.emoji} ${o.name}</option>`).join('')}<option value="forget" ${from === 'forget' ? 'selected' : ''}>⚠️ ${t('Sắp quên')}</option></select>
        <select class="input" id="filterM" aria-label="${t('Mọi mức độ')}"><option value="">${t('Mọi mức độ')}</option><option value="0">${t('Chưa học')}</option><option value="12">${t('Đang luyện')}</option><option value="1">${t('Đang học')}</option><option value="2">${t('Quen')}</option><option value="3">${t('Đã thuộc')}</option></select>
      </div>
      <div class="card" id="deckList"></div>`;
    let shownRows = list;
    const draw = () => {
      const q = $('#filterQ').value.trim().toLowerCase(), tp = $('#filterTopic').value, m = $('#filterM').value, fr = $('#filterFrom').value;
      const forgetSet = new Set(forgetting().map(c => c.word));
      const rows = list.filter(c => (!q || c.word.includes(q) || (c.vi || '').toLowerCase().includes(q)) && (!tp || (tp.startsWith('deck:') ? c.deck === tp.slice(5) : c.topic === tp)) && (m === '' || (m === '12' ? c.srs && (c.srs.reps > 0 || c.srs.last) && SRS.mastery(c.srs) < 3 : SRS.mastery(c.srs) === +m))
        && (!fr || (fr === 'forget' ? forgetSet.has(c.word) : origin(c) === fr))).sort((a, b) => fr === 'forget' ? SRS.retention(a.srs) - SRS.retention(b.srs) : b.added - a.added);
      shownRows = rows;
      $('#deckList').innerHTML = rows.length ? rows.slice(0, 400).map(c => `
        <div class="deck-row">
          <div class="em">${c.image ? `<img decoding="async" src="${esc(c.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : esc(c.emoji)}</div>
          <div style="min-width:0"><a href="#/dict/${encodeURIComponent(c.word)}"><b>${esc(c.word)}</b></a> <span class="ipa small">${esc(c.ipa)}</span><div class="small">${esc(App.meanOf(c))}</div></div>
          <div class="small muted hide-sm">${c.contexts[0] ? `📌 “${highlight(c.contexts[0].text.slice(0, 110), c.word)}${c.contexts[0].text.length > 110 ? '…' : ''}”` : esc((c.def || '').slice(0, 110))}</div>
          <div class="hide-sm small muted" style="text-align:right" title="${t('Đến hạn {date}', { date: new Date(c.srs.due).toLocaleDateString(I18N.lang()) })}">${masteryDots(c.srs)}${SRS.retention(c.srs) != null ? `<div class="tiny">🧠 ${Math.round(SRS.retention(c.srs) * 100)}%</div>` : ''}</div>
          <div class="row nowrap" style="gap:.3rem"><button class="icon-btn sm" data-speak="${esc(c.word)}" data-url="${esc(UI.audioFor(c))}">🔊</button><button class="icon-btn sm" data-edit="${esc(c.word)}" title="${t('Sửa')}">✏️</button></div>
        </div>`).join('') + (rows.length > 400 ? `<p class="muted small center">${t('Hiển thị 400/{n} từ – dùng bộ lọc để thu hẹp.', { n: rows.length })}</p>` : '')
        : `<div class="empty"><div class="em" data-kit="empty-wordbook">📒</div>${list.length ? t('Không có từ phù hợp bộ lọc.') : t('Sổ từ đang trống. Hãy thêm từ từ <a href="#/library">thư viện</a> hoặc <a href="#/dict">tra từ</a>.')}</div>`;
      bindCommon();
      $$('[data-edit]').forEach(b => b.onclick = () => editCard(b.dataset.edit, draw));
    };
    ['filterQ', 'filterTopic', 'filterM', 'filterFrom'].forEach(id => $('#' + id).addEventListener('input', draw));
    const qm = query && query.get('m'); if (qm && [...$('#filterM').options].some(o => o.value === qm)) $('#filterM').value = qm; // #/deck?m=12|3 từ ô số liệu màn Ôn
    draw();
    const dn = () => { const tp = $('#filterTopic').value, T = TOPICS.find(x => x.id === tp); return T ? T.name : tp.startsWith('deck:') ? tp.slice(5) : t('Sổ từ'); };
    $('#exportBtn').onclick = () => App.xport({ shown: shownRows, name: dn() });
    $('#shareBtn').onclick = () => { const tp = $('#filterTopic').value, T = TOPICS.find(x => x.id === tp); shareDeck(T ? T.name : t('Bộ từ của {n}', { n: (state.user && state.user.displayName) || 'Lexkite' }), shownRows); };
    $('#importFile').onchange = importData;
    $('#ankiOut').onclick = () => App.anki('export', { ...ankiAll(), shown: shownRows, name: dn() });
    $('#ankiIn').onclick = () => App.anki('import');
  };

  function editCard(word, after) {
    const c = state.cards[word.toLowerCase()];
    if (!c) return;
    modal(`<h2>${t('Sửa “{w}”', { w: esc(c.word) })}</h2>
      <div class="stack">
        <label class="field"><span>${t('Nghĩa tiếng Việt')}</span><input class="input" id="eVi" value="${esc(c.vi)}"></label>
        <label class="field"><span>${t('Phiên âm')}</span><input class="input" id="eIpa" value="${esc(c.ipa)}"></label>
        <label class="field"><span>${t('Câu ví dụ')}</span><textarea class="input" id="eEx">${esc(c.ex)}</textarea></label>
        <label class="field"><span>${t('Ghi chú / mẹo nhớ')}</span><textarea class="input" id="eNote" placeholder="${t('VD: liên tưởng, từ gốc, cách dùng trong Writing…')}">${esc(c.note)}</textarea></label>
        <label class="field"><span>${t('URL hình minh họa (để trống để dùng emoji {e})', { e: esc(c.emoji) })}</span><input class="input" id="eImg" value="${esc(c.image)}"></label>
      </div>
      <div class="row between" style="margin-top:1.2rem">
        <button class="btn danger" id="eDel">🗑 ${t('Xóa')}</button>
        <div class="row"><button class="btn" id="eReset" title="${t('Học lại từ đầu')}">↺ ${t('Học lại')}</button><button class="btn" data-close>${t('Hủy')}</button><button class="btn primary" id="eSave">${t('Lưu')}</button></div>
      </div>`);
    $('#eSave').onclick = async () => {
      Object.assign(c, { vi: $('#eVi').value.trim(), ipa: $('#eIpa').value.trim(), ex: $('#eEx').value.trim(), note: $('#eNote').value.trim(), image: $('#eImg').value.trim() });
      await Cards.update(c); closeModal(); toast(t('Đã lưu')); if (window.Sync) Sync.schedule(); after && after();
    };
    $('#eReset').onclick = async () => { c.srs = SRS.newState(); await Cards.update(c); closeModal(); updateChrome(); toast(t('Thẻ sẽ được học lại như từ mới')); after && after(); };
    $('#eDel').onclick = async () => {
      if (!await LXDialog.confirm(t('Xóa “{w}” khỏi sổ từ?', { w: c.word }))) return;
      await Cards.remove(c.word); delete state.cards[c.word.toLowerCase()]; closeModal(); updateChrome(); if (window.Sync) Sync.schedule(); routes.deck(new URLSearchParams());
    };
  }
  App.shareDeck = shareDeck; App.editCard = editCard;
})();
