/* Bài mẫu band 8 có chú thích (#/model/<id>), thư viện bài mẫu (#/models), bài tập sinh tự động từ bài mẫu và Sổ cụm từ (#/phrases).
 * Tách khỏi phrases.js (khung app) 01/11: chỉ nạp khi mở các trang này – gói 'writing' (ROUTE_BUNDLE model/models/phrases trong app.js).
 * Phần dùng ở mọi trang (bôi đen → lưu cụm, hộp thoại lưu, App.lemma, App.isPhrase) vẫn ở phrases.js. Khóa test: scripts/test/shell-lazy.mjs */
(function () {
  const { $, $$, esc, toast, modal, closeModal } = UI;
  const App = window.App;
  const { state, routes } = App;
  const view = App.view;
  const { PAST, BASE, KNOWN } = App.lemmaT, lemma = App.lemma, cleanText = App.cleanText;
  const phrasePop = (el, info) => App.phrasePop(el, info), savePhraseDialog = o => App.savePhraseDialog(o), isPhrase = c => App.isPhrase(c);

  // ---------- Hiển thị bài mẫu có chú thích ----------
  // [[cụm|nghĩa]]  {{từ nối}}  <<Nhãn vai trò>>
  const roleT = r => t(String(r).trim()); // Mở bài, Thân bài 1… → bản dịch tay (scripts/i18n-fixed.json)
  function renderAnnotated(text) {
    const vw = I18N.learnLang() === 'vi'; // nghĩa dưới cụm soạn tiếng Việt: ngôn ngữ khác → ẩn chờ dịch (App.viHtml), không lộ tiếng Việt
    return text.split(/\n\s*\n/).map(p => {
      let h = esc(p.trim());
      // Vai trò ở đầu đoạn → nhãn phía trên đoạn; giữa đoạn → nhãn nhỏ trong dòng
      let head = '';
      h = h.replace(/^&lt;&lt;([^&]+?)&gt;&gt;\s*/, (m, r) => { head = `<div class="an-ptag"><span class="an-role" translate="no">${esc(roleT(r))}</span></div>`; return ''; });
      h = h.replace(/&lt;&lt;([^&]+?)&gt;&gt;\s*/g, (m, r) => `<span class="an-role an-inl" translate="no">${esc(roleT(r))}</span> `)
        .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (m, en, vi) => `<span class="an-ch" data-ph="${en}" data-vi="${vi}"${vw ? ` data-gl="${vi}"` : ''} tabindex="0"><span class="an-en">${en}</span><span class="an-gl${vw ? '' : ' tr-wait'}">${vi}</span></span>`)
        .replace(/\{\{([^}]+)\}\}/g, '<span class="an-lk">$1</span>');
      return head + '<p>' + h + '</p>';
    }).join('');
  }
  App.renderAnnotated = renderAnnotated;
  const plain = t => t.replace(/<<[^>]*>>/g, '').replace(/\[\[([^|\]]*)\|[^\]]*\]\]/g, '$1').replace(/\{\{([^}]*)\}\}/g, '$1');
  const sentenceOf = (el) => {
    // câu chứa phần tử (để làm ngữ cảnh khi lưu)
    const p = el.closest('p'); if (!p) return '';
    const text = p.innerText.replace(/\n/g, ' ');
    const t = cleanText(p);
    const sents = t.match(/[^.!?]+[.!?]+/g) || [t];
    const ph = el.dataset.ph || el.textContent;
    return (sents.find(s => s.includes(ph)) || text).trim();
  };

  routes.model = function (id) {
    const m = (window.MODELS || []).find(x => x.id === id);
    if (!m) { view.innerHTML = `<div class="card empty"><div class="em">${UI.icon('file-text')}</div>${t('Chưa có bài mẫu này.')}</div>`; return; }
    const p2 = m.task === 2 ? (window.WRITE_PROMPTS || []).find(p => p.id === m.ref) : null;
    const d1 = m.task === 1 && App.task1 ? App.task1.SETS.find(x => x.id === m.ref) : null;
    const gl = m.task === 'gt' ? (window.GT_LETTERS || []).find(x => x.id === m.ref) : null; // IELTS General – viết thư
    const TYPE_VI = { line: t('Biểu đồ đường'), bar: t('Biểu đồ cột'), pie: t('Biểu đồ tròn'), table: t('Bảng số liệu'), process: t('Quy trình'), map: t('Bản đồ') };
    const kind = gl ? ({ formal: t('Trang trọng'), 'semi-formal': t('Bán trang trọng'), informal: t('Thân mật') })[gl.tone] || gl.tone : m.task === 1 ? (d1 ? TYPE_VI[d1.type] : 'Task 1') : (p2 ? p2.type : 'Task 2');
    const hl = state.settings.annot2 || 'ch lk role';
    const on = k => hl.split(' ').includes(k);
    const chunks = [...m.text.matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)].map(x => ({ en: x[1], vi: x[2] }));
    const links = [...new Set([...m.text.matchAll(/\{\{([^}]+)\}\}/g)].map(x => x[1]))];
    const back = `#/${gl ? 'letters/' + m.ref : m.task === 1 ? 'task1/' + m.ref : 'write/' + m.ref}`;
    view.innerHTML = `
      <a href="${back}" class="small">← ${t('Về đề bài')}</a>
      <div class="md-head card">
        <div class="row between" style="align-items:flex-start">
          <div><div class="row" style="gap:.35rem"><span class="md-badge" lang="en" translate="no">${gl ? 'General · Task 1' : 'Writing Task ' + m.task}</span><span class="md-badge soft">${esc(kind)}</span><span class="md-badge band">Band ${esc(m.band)}</span></div>
            <h1 class="md-title">${t('Bài mẫu có phân tích')}</h1></div>
          <div class="row"><span class="chip">${t('{n} từ', { n: m.words })}</span><button class="btn sm" id="readM">🔊 ${t('Nghe bài')}</button><a class="btn sm ghost" href="${back}">${UI.icon('pen-line')} ${t('Tự viết đề này')}</a></div>
        </div>
        <div class="md-prompt">${gl ? `<div class="small muted" style="margin-bottom:.4rem">${t('ĐỀ BÀI')}</div><div>${esc(gl.situation)}</div><ul style="margin:.4rem 0 0;padding-left:1.2rem">${gl.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : m.task === 1 ? `<div class="small muted" style="margin-bottom:.4rem">${t('ĐỀ BÀI')}</div><div>${esc(d1 ? d1.title : 'Task 1 · ' + m.ref)} Summarise the information by selecting and reporting the main features, and make comparisons where relevant.</div>${d1 ? `<details class="md-chart"><summary class="small">${UI.icon('chart-column')} ${t('Xem biểu đồ')}</summary><div class="t1chart">${App.task1.draw(d1)}</div></details>` : ''}`
          : `<div class="small muted" style="margin-bottom:.4rem">${t('ĐỀ BÀI')}</div><div>${esc(p2 ? p2.text : 'Task 2 · ' + m.ref)}</div>`}</div>
      </div>
      <div class="tabs" id="mTabs" style="margin:1rem 0">${[['read', `${UI.icon('file-text')} ${t('Đọc bài mẫu')}`], ['vocab', `${UI.icon('puzzle')} ${t('Điền cụm từ')}`], ['gram', `🛠️ ${t('Sửa lỗi ngữ pháp')}`], ['link', `🔗 ${t('Từ nối')}`], ['copy', `${UI.icon('keyboard')} ${t('Chép cả bài')}`], ['write', `${UI.icon('pen-line')} ${t('Viết từ từ gốc')}`]].map(([k, l], i) => `<button class="${i ? '' : 'on'}" data-mt="${k}">${l}</button>`).join('')}</div>
      <div id="mPane" hidden></div>
      <div id="mRead" class="md-grid">
        <div>
          <div class="md-tools" id="anBar">
            ${[['ch', t('Cụm từ hay')], ['gl', t('Nghĩa dưới cụm')], ['lk', t('Từ nối')], ['role', t('Vai trò câu')]].map(([k, l]) => `<label class="md-sw"><input type="checkbox" data-an="${k}" ${on(k) ? 'checked' : ''}><span></span>${l}</label>`).join('')}
            <button class="btn sm ghost" id="hlMode" title="${t('Bôi đen chữ trong bài để tô màu – tự lưu')}">🖍 ${t('Tô sáng')}</button><button class="btn sm ghost" id="hlClear" title="${t('Xóa mọi chỗ tô sáng của bạn')}">↺</button>
          </div>
          <article class="card annot md-paper ${['ch', 'gl', 'lk', 'role'].filter(on).map(k => 'an-' + k).join(' ')}" id="annot">${renderAnnotated(m.text)}</article>
          <p class="tiny muted" style="margin-top:.5rem">${UI.icon('lightbulb')} ${t('Di chuột / chạm vào cụm tô màu để xem nghĩa, bấm để lưu. Bôi đen bất kỳ chữ nào để tra nghĩa hoặc lưu cấu trúc của riêng bạn.')}</p>
        </div>
        <aside class="md-side">
          <div class="card">
            <div class="row between"><h3 style="margin:0">${UI.icon('puzzle')} ${t('Cụm từ hay')} <span class="muted small">(${chunks.length})</span></h3><button class="btn sm primary" id="saveAll">${t('Lưu tất cả')}</button></div>
            <div class="md-list">${chunks.map((c, i) => `<div class="md-item"><div><b>${esc(c.en)}</b><div class="small muted">${App.viHtml(c.vi)}</div></div><button class="icon-btn sm" data-sv="${i}" title="${t('Lưu vào Sổ cụm từ')}">${App.inDeck(c.en) ? '✓' : '+'}</button></div>`).join('')}</div>
          </div>
          ${links.length ? `<div class="card" style="margin-top:1rem"><h3 style="margin:0 0 .5rem">🔗 ${t('Từ nối & liên kết')}</h3><div class="row">${links.map(l => `<span class="md-lchip">${esc(l)}</span>`).join('')}</div></div>` : ''}
        </aside>
      </div>
      ${m.band6 || m.band7 || m.outline || m.vocab || m.pitfalls ? `<div id="mExtra" class="grid g2" style="align-items:start;margin-top:1rem">
        ${m.outline ? `<div class="card" style="margin:0"><h3 style="margin-top:0">${UI.icon('compass')} ${t('Dàn ý')}</h3><ol class="small" style="margin:0;padding-left:1.3rem;line-height:1.7">${m.outline.map(o => `<li>${esc(o)}</li>`).join('')}</ol></div>` : ''}
        ${m.vocab ? `<div class="card" style="margin:0"><h3 style="margin-top:0">${UI.icon('a-large-small')} ${t('Từ vựng chủ đề')}</h3><div class="md-list">${m.vocab.map(([en, vi]) => `<div class="md-item"><div><b>${esc(en)}</b><div class="small muted">${esc(vi)}</div></div></div>`).join('')}</div></div>` : ''}
        ${m.pitfalls ? `<div class="card" style="margin:0"><h3 style="margin-top:0">⚠️ ${t('Lỗi hay gặp')}</h3><ul class="small" style="margin:0;padding-left:1.2rem;line-height:1.7">${m.pitfalls.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${m.band7 ? `<details class="card" style="margin:0;grid-column:1/-1"><summary style="cursor:pointer;font-weight:700">📈 ${t('Bài band 7 để so sánh')} <span class="md-badge band">Band 7.0</span></summary>
          <div style="white-space:pre-wrap;line-height:1.7;margin-top:.8rem">${esc(m.band7.text)}</div>
          <h4 style="margin:1rem 0 .4rem">${UI.icon('search')} ${t('Vì sao chưa lên band trên')}</h4>
          ${[['TA', 'Task Achievement'], ['TR', 'Task Response'], ['CC', 'Coherence & Cohesion'], ['LR', 'Lexical Resource'], ['GRA', 'Grammatical Range & Accuracy']].filter(([k]) => m.band7.notes && m.band7.notes[k]).map(([k, n]) => `<div class="tip small" style="margin:.4rem 0"><b>${k} · ${n}:</b> ${App.viHtml(m.band7.notes[k])}</div>`).join('')}</details>` : ''}
        ${m.band6 ? `<details class="card" style="margin:0;grid-column:1/-1"><summary style="cursor:pointer;font-weight:700">📉 ${t('Bài band 6 để so sánh')} <span class="md-badge band">Band 6.0</span></summary>
          <div style="white-space:pre-wrap;line-height:1.7;margin-top:.8rem">${esc(m.band6.text)}</div>
          <h4 style="margin:1rem 0 .4rem">${UI.icon('search')} ${t('Vì sao chỉ đạt band 6')}</h4>
          ${[['TA', 'Task Achievement'], ['TR', 'Task Response'], ['CC', 'Coherence & Cohesion'], ['LR', 'Lexical Resource'], ['GRA', 'Grammatical Range & Accuracy']].filter(([k]) => m.band6.notes && m.band6.notes[k]).map(([k, n]) => `<div class="tip small" style="margin:.4rem 0"><b>${k} · ${n}:</b> ${App.viHtml(m.band6.notes[k])}</div>`).join('')}</details>` : ''}
      </div>` : ''}`;
    $$('[data-sv]').forEach(b => b.onclick = async () => {
      const c = chunks[+b.dataset.sv]; if (App.inDeck(c.en)) return;
      const sent = (plain(m.text).match(/[^.!?]+[.!?]+/g) || []).find(s => s.includes(c.en)) || '';
      await App.addWord({ word: c.en, vi: c.vi, pos: 'phrase', ex: sent.trim(), emoji: '🧩', topic: 'phrases' }, sent ? { text: sent.trim(), title: 'Bài mẫu Task ' + m.task } : null, { silent: true });
      b.textContent = '✓'; Sfx.correct();
    });
    Core.Store.get('mdone:' + m.id, []).then(markDone);
    $$('#mTabs button').forEach(b => b.onclick = () => {
      $$('#mTabs button').forEach(x => x.classList.toggle('on', x === b));
      const k = b.dataset.mt; $('#mRead').hidden = k !== 'read'; $('#mPane').hidden = k === 'read'; if ($('#mExtra')) $('#mExtra').hidden = k !== 'read';
      if (k !== 'read') EX[k](m, $('#mPane'));
    });
    $$('[data-an]').forEach(b => b.onchange = () => {
      $('#annot').classList.toggle('an-' + b.dataset.an, b.checked);
      state.settings.annot2 = $$('[data-an]:checked').map(x => x.dataset.an).join(' '); App.saveSettings();
    });
    $('#annot').addEventListener('click', e => {
      if ($('#annot').classList.contains('hl-mode') || String(getSelection()).trim()) return; // đang tô sáng / bôi đen → để thanh công cụ xử lý
      const ch = e.target.closest('.an-ch, .an-lk'); if (!ch) return;
      const phrase = ch.dataset.ph || ch.textContent.trim();
      phrasePop(ch, { phrase, vi: I18N.learnLang() === 'vi' ? ch.dataset.vi || '' : '', sentence: sentenceOf(ch), title: 'Bài mẫu Task ' + m.task });
    });
    $('#saveAll').onclick = async () => {
      const ps = [...m.text.matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)];
      let n = 0;
      for (const [, en, vi] of ps) if (!App.inDeck(en)) {
        const sent = (plain(m.text).match(/[^.!?]+[.!?]+/g) || []).find(s => s.includes(en)) || '';
        await App.addWord({ word: en, vi, pos: 'phrase', ex: sent.trim(), emoji: '🧩', topic: 'phrases' }, sent ? { text: sent.trim(), title: 'Bài mẫu Task ' + m.task } : null, { silent: true }); n++;
      }
      Sfx.win(); toast(t('Đã lưu {n} cụm từ vào Sổ cụm từ', { n })); $('#saveAll').disabled = true;
    };
    // Tô sáng tự do (lưu theo từng bài mẫu, chỉ trên máy)
    const hlKey = 'uhl:' + m.id, hlVer = String(m.text.length);
    Core.Store.get(hlKey, null).then(sv => { if (sv && sv.v === hlVer && $('#annot')) $('#annot').innerHTML = sv.h; });
    let hlOn = false;
    $('#hlMode').onclick = () => { hlOn = !hlOn; $('#hlMode').classList.toggle('primary', hlOn); $('#annot').classList.toggle('hl-mode', hlOn); toast(hlOn ? `🖍 ${t('Bôi đen chữ trong bài để tô sáng')}` : t('Đã tắt tô sáng')); };
    $('#hlClear').onclick = async () => { await Core.Store.remove(hlKey); $('#annot').innerHTML = renderAnnotated(m.text); toast(t('Đã xóa tô sáng')); };
    $('#annot').addEventListener('mouseup', () => setTimeout(async () => {
      if (!hlOn) return; const sel = getSelection(); if (!sel.rangeCount || sel.isCollapsed || !$('#annot').contains(sel.anchorNode)) return;
      const r = sel.getRangeAt(0), mk = document.createElement('mark'); mk.className = 'uhl';
      try { r.surroundContents(mk); } catch (e) { mk.appendChild(r.extractContents()); r.insertNode(mk); }
      sel.removeAllRanges(); await Core.Store.set(hlKey, { v: hlVer, h: $('#annot').innerHTML });
    }, 10));
    let reading = false;
    $('#readM').onclick = () => { if (reading) { UI.stopSpeak(); reading = false; return; } reading = true; UI.tts(plain(m.text), state.settings.accent, null, { onEnd: () => { reading = false; } }); };
  };


  // ================= BÀI TẬP SINH TỰ ĐỘNG TỪ BÀI MẪU =================
  const paras = t => t.split(/\n\s*\n/);
  const stripRole = p => p.replace(/<<[^>]*>>\s*/g, '');
  const roleOf = p => (p.match(/<<([^>]*)>>/) || [])[1] || '';
  const norm = x => x.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  // ✓ trên các chế độ luyện đã đạt ≥ 70% (lưu theo từng bài mẫu)
  function markDone(d) { document.querySelectorAll('#mTabs button[data-mt]').forEach(b => { const ok = d.includes(b.dataset.mt); b.classList.toggle('done', ok); if (ok && !b.querySelector('.mdone')) b.insertAdjacentHTML('beforeend', ' <span class="mdone" aria-label="' + t('Đã hoàn thành') + '">✓</span>'); }); }
  function finish(m, kind, right, total, box) {
    const pct = Math.round(right / Math.max(1, total) * 100);
    if (pct >= 70) Core.Store.get('mdone:' + m.id, []).then(d => { if (!d.includes(kind)) { d.push(kind); Core.Store.set('mdone:' + m.id, d); } markDone(d); });
    App.reward({ quizzes: 1, perfect: pct === 100 ? 1 : 0, xp: Game.xpFor('set', { right, total }) }); if (pct < 80) Sfx.correct();
    const tabs = [...document.querySelectorAll('#mTabs button[data-mt]')], cur = tabs.findIndex(b => b.dataset.mt === kind), nx = tabs[cur + 1];
    box.insertAdjacentHTML('beforeend', `<div class="feedback ${pct >= 70 ? 'ok' : 'no'}" style="position:static;margin-top:1rem"><b>${t('{right}/{total} đúng ({pct}%)', { right, total, pct })}</b> · +${Game.xpFor('set', { right, total })} XP${pct >= 70 && nx ? ` <button class="btn sm primary" id="mNext" style="margin-left:.6rem">${t('Chế độ tiếp theo')} → ${esc(nx.textContent.replace(/✓/g, '').trim())}</button>` : ''}</div>`);
    Sfx.finish({ pct, xp: Game.xpFor('set', { right, total }), good: 80, el: box });
    const nb = box.querySelector('#mNext'); if (nb) nb.onclick = () => { nx.click(); nx.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  }
  // Ô điền + ngân hàng từ (dùng cho từ vựng & liên kết)
  function gapExercise(m, box, kind) {
    const re = kind === 'vocab' ? /\[\[([^|\]]+)\|[^\]]+\]\]/g : /\{\{([^}]+)\}\}/g;
    const answers = [];
    const html = paras(m.text).map(p => '<p>' + esc(stripRole(p)).replace(kind === 'vocab' ? /\[\[([^|\]]+)\|([^\]]+)\]\]/g : /\{\{([^}]+)\}\}/g, (x, a, vi) => { const raw = a.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); const i = answers.push(raw) - 1; return `<input class="gap" data-i="${i}" aria-label="${t('Điền từ')} ${i + 1}" size="${Math.max(6, raw.length)}" autocomplete="off" spellcheck="false">${kind === 'vocab' && vi ? `<span class="gap-vi" data-gi="${i}">${I18N.learnLang() === 'vi' ? vi : '…'}</span>` : ''}`; })
      .replace(kind === 'vocab' ? /\{\{([^}]+)\}\}/g : /\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1') + '</p>').join('');
    const bank = UI.shuffle([...new Set(answers)]);
    box.innerHTML = `<div class="card"><p class="small muted">${kind === 'vocab' ? t('Điền các <b>cụm từ</b> vào chỗ trống. Bấm vào cụm trong ngân hàng để điền vào ô đang chọn.') : t('Điền <b>từ nối / cụm liên kết</b> phù hợp vào chỗ trống.')}</p>
      ${kind === 'vocab' ? `<label class="md-sw" style="margin:.2rem 0 .6rem"><input type="checkbox" id="viHint" checked><span></span>${t('Hiện gợi ý nghĩa cạnh ô trống')}</label>` : ''}
      <div class="bank">${bank.map(w => `<button class="chip bankw" style="border:2px solid var(--line);cursor:pointer">${esc(w)}</button>`).join('')}</div>
      <div class="annot" style="font-size:1rem;line-height:2.3;margin-top:1rem">${html}</div>
      <div class="row" style="margin-top:1rem"><button class="btn primary" id="chk">${t('Kiểm tra')}</button><button class="btn" id="show">${t('Xem đáp án')}</button><button class="btn ghost" id="clr">${t('Xóa hết')}</button></div></div>`;
    const vh = $('#viHint', box); if (vh) vh.onchange = () => box.classList.toggle('no-vi', !vh.checked);
    if (kind === 'vocab' && I18N.learnLang() !== 'vi') { // không bao giờ hiện gợi ý tiếng Việt cho người học ngôn ngữ khác
      const L = I18N.learnLang(), spans = [...box.querySelectorAll('.gap-vi[data-gi]')];
      const fill = arr => spans.forEach(sp => { const v = arr[+sp.dataset.gi]; sp.textContent = v || ''; sp.hidden = !v; });
      if (L === 'en') fill([]); else {
        const pre = answers.map(a => (App.nativeGloss && App.nativeGloss(a)) || '');
        const miss = answers.map((a, k) => (pre[k] ? null : a)).filter(Boolean);
        (miss.length ? Dict.translateTo(miss.join('\n'), L).catch(() => '') : Promise.resolve('')).then(r => { const tr = String(r || '').split('\n'); let j = 0; fill(pre.map(v => v || (tr[j++] || '').trim())); });
      }
    }
    let focus = box.querySelector('.gap');
    $$('.gap', box).forEach(g => g.onfocus = () => { focus = g; });
    // Mờ các cụm đã dùng trong ngân hàng
    const syncBank = () => { const used = new Set($$('.gap', box).map(g => norm(g.value)).filter(Boolean)); $$('.bankw', box).forEach(b => b.classList.toggle('used', used.has(norm(b.textContent)))); };
    $$('.gap', box).forEach(g => g.addEventListener('input', syncBank));
    $$('.bankw', box).forEach(b => b.onclick = () => { if (!focus) return; focus.value = b.textContent; focus.classList.remove('ok', 'no'); syncBank(); const nx = [...box.querySelectorAll('.gap')].find(x => !x.value); if (nx) nx.focus(); });
    $('#chk', box).onclick = () => { let r = 0; $$('.gap', box).forEach(g => { const ok = norm(g.value) === norm(answers[+g.dataset.i]); g.classList.toggle('ok', ok); g.classList.toggle('no', !ok); if (ok) r++; }); finish(m, kind, r, answers.length, box.firstElementChild); };
    $('#show', box).onclick = () => $$('.gap', box).forEach(g => { g.value = answers[+g.dataset.i]; g.classList.remove('no'); }) || syncBank();
    $('#clr', box).onclick = () => $$('.gap', box).forEach(g => { g.value = ''; g.className = 'gap'; }) || syncBank();
  }
  // Luyện ngữ pháp: chọn dạng đúng của từ tại các vị trí trong bài
  const FORMS = [['rise', 'rose', 'risen', 'rising', 'rises'], ['fall', 'fell', 'fallen', 'falling', 'falls'], ['increase', 'increased', 'increasing', 'increases'], ['decrease', 'decreased', 'decreasing', 'decreases'], ['decline', 'declined', 'declining', 'declines'], ['grow', 'grew', 'grown', 'growing', 'grows'], ['remain', 'remained', 'remaining', 'remains'], ['show', 'shows', 'showed', 'shown'], ['see', 'saw', 'seen', 'sees'], ['have', 'has', 'had', 'having'], ['is', 'are', 'was', 'were', 'be', 'been'], ['reach', 'reached', 'reaches', 'reaching'], ['become', 'became', 'becomes', 'becoming'], ['spend', 'spent', 'spends', 'spending'], ['lead', 'led', 'leads', 'leading'], ['make', 'made', 'makes', 'making'], ['take', 'took', 'taken', 'takes', 'taking'], ['give', 'gave', 'given', 'gives'], ['believe', 'believes', 'believed', 'believing'], ['argue', 'argues', 'argued', 'arguing'], ['provide', 'provides', 'provided', 'providing'], ['encourage', 'encourages', 'encouraged', 'encouraging'], ['reduce', 'reduces', 'reduced', 'reducing'], ['country', 'countries'], ['student', 'students'], ['household', 'households'], ['figure', 'figures'], ['people', 'person'], ['a', 'an', 'the'], ['much', 'many'], ['less', 'fewer'], ['high', 'higher', 'highest'], ['low', 'lower', 'lowest'], ['large', 'larger', 'largest'], ['significant', 'significantly'], ['dramatic', 'dramatically'], ['steady', 'steadily'], ['sharp', 'sharply'], ['slight', 'slightly']];
  const formOf = w => FORMS.find(f => f.includes(w.toLowerCase()));
  function gramExercise(m, box) {
    const text = paras(plain(m.text)).join('\n\n');
    let picked = 0; const answers = [];
    const html = text.split(/\n\n/).map(p => '<p>' + p.split(/(\s+)/).map(tok => {
      const mm = tok.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
      const f = mm && formOf(mm[2]);
      if (!f || picked >= 12 || Math.random() < 0.45) return esc(tok);
      picked++; const i = answers.push(mm[2]) - 1;
      const opts = UI.shuffle(f.slice()).map(o => mm[2][0] === mm[2][0].toUpperCase() ? o[0].toUpperCase() + o.slice(1) : o);
      return `${esc(mm[1])}<select class="gap gsel" data-i="${i}" aria-label="${t('Điền từ')} ${i + 1}"><option value="">…</option>${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>${esc(mm[3])}`;
    }).join('') + '</p>').join('');
    box.innerHTML = `<div class="card"><p class="small muted">${t('Chọn <b>dạng đúng</b> của từ ở mỗi ô (thì, số ít/số nhiều, so sánh, tính từ/trạng từ, mạo từ) cho phù hợp ngữ pháp.')}</p>
      <div class="annot" style="font-size:1rem;line-height:2.4">${html}</div>
      <div class="row" style="margin-top:1rem"><button class="btn primary" id="chk">${t('Kiểm tra')}</button><button class="btn" id="redo">🔀 ${t('Đổi vị trí khác')}</button></div></div>`;
    $('#chk', box).onclick = () => { let r = 0; $$('.gsel', box).forEach(g => { const ok = g.value.toLowerCase() === answers[+g.dataset.i].toLowerCase(); g.classList.toggle('ok', ok); g.classList.toggle('no', !ok); if (ok) r++; else g.title = t('Đáp án: {ans}', { ans: answers[+g.dataset.i] }); }); finish(m, 'gram', r, answers.length, box.firstElementChild); };
    $('#redo', box).onclick = () => gramExercise(m, box);
  }
  // Chép câu: chỉ hiện chữ cái đầu, gõ lại cả câu từ trí nhớ
  const sentencesOf = m => paras(m.text).flatMap(p => { const role = roleOf(p); return (plain(stripRole(p)).match(/[^.!?]+[.!?]+/g) || []).map((s, i) => ({ s: s.trim(), role: i === 0 ? role : '' })); });
  const hint = s => s.split(/\s+/).map(w => w.replace(/^([^A-Za-z]*)([A-Za-z])[A-Za-z'’-]*/, '$1$2…')).join(' ');
  function diffHtml(a, b) {
    // tô màu từ sai/thiếu so với câu mẫu
    const A = norm(a).split(' '), B = b.split(/\s+/);
    return B.map(w => A.includes(norm(w).split(' ')[0]) ? `<span style="color:var(--good-text)">${esc(w)}</span>` : `<b style="color:var(--again-text)">${esc(w)}</b>`).join(' ');
  }
  function lineExercise(m, box, mode) {
    const sents = sentencesOf(m);
    box.innerHTML = `<div class="card"><p class="small muted">${mode === 'copy' ? t('Mỗi câu chỉ hiện <b>chữ cái đầu</b> của từng từ. Nhớ lại và gõ cả câu – luyện ghi nhớ cấu trúc câu band 8.') : t('Dịch <b>câu tiếng Việt</b> sang tiếng Anh theo cách diễn đạt học thuật, rồi so với bài mẫu.')}</p>
      <div id="lines">${sents.map((x, i) => `<div class="line" data-i="${i}">${x.role ? `<span class="an-role" translate="no" style="display:inline-block;background:var(--good);color:#fff;border-radius:6px;padding:.05rem .5rem;font-size:.75rem;font-weight:700">${esc(x.role)}</span> ` : ''}<span class="lhint">${mode === 'copy' ? esc(hint(x.s)) : `<i class="muted">${UI.icon('hourglass')} ${t('đang dịch…')}</i>`}</span>
        <textarea class="input lin" rows="2" placeholder="${t('Gõ câu tiếng Anh…')}" spellcheck="false"></textarea><div class="lres small"></div></div>`).join('')}</div>
      <div class="row" style="margin-top:1rem"><button class="btn primary" id="chk">${t('Kiểm tra tất cả')}</button><button class="btn" id="show">${t('Xem bài mẫu')}</button></div></div>`;
    if (mode === 'write') {
      const L = (I18N && I18N.lang && I18N.lang()) || 'vi';
      const flg = (I18N && I18N.flag ? I18N.flag(L) : (L === 'vi' ? '🇻🇳' : UI.icon('globe')));
      sents.forEach(async (x, i) => {
        const v = await App.translateSafe(x.s, L); // kho dịch sẵn → bộ đệm → mạng song song (một đường cho mọi điểm dịch, #320)
        const el = box.querySelector(`.line[data-i="${i}"] .lhint`);
        if (el) el.innerHTML = `${flg} <b>${esc(v || t('(không dịch được)'))}</b>`;
      });
    }
    $('#chk', box).onclick = () => {
      let r = 0;
      $$('.line', box).forEach(l => {
        const s = sents[+l.dataset.i].s, v = l.querySelector('.lin').value.trim();
        if (!v) return;
        const sc = Math.round(UI.similarity(norm(v), norm(s)) * 100);
        if (sc >= (mode === 'copy' ? 90 : 60)) r++;
        l.querySelector('.lres').innerHTML = `<b style="color:${sc >= 85 ? 'var(--good)' : sc >= 60 ? 'var(--hard)' : 'var(--again)'}">${t('{n}% giống bài mẫu', { n: sc })}</b> · ${diffHtml(v, s)}`;
      });
      finish(m, mode, r, sents.length, box.firstElementChild);
    };
    $('#show', box).onclick = () => $$('.line', box).forEach(l => { l.querySelector('.lres').innerHTML = `<span class="muted">${t('Bài mẫu:')}</span> ${esc(sents[+l.dataset.i].s)}`; });
  }
  // ================= Dạng bài kiểu Study4: sửa lỗi sai · chép cả bài · viết câu từ “từ gốc” =================
  const tokens = str => str.match(/[A-Za-z][A-Za-z'’-]*|\d+(?:[.,]\d+)*%?|[^\sA-Za-z\d]/g) || [];

  // 2) Sửa lỗi sai: app tự “gài” lỗi thật vào bài mẫu, người học sửa lại
  function errExercise(m, box) {
    const text = paras(plain(stripRole(m.text))).join('\n\n');
    const cand = [];
    const toks = text.split(/(\s+)/);
    toks.forEach((tok, i) => {
      const mm = tok.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/); if (!mm) return;
      const w = mm[2], l = w.toLowerCase(), e = IELTS_DATA.INDEX[lemma(l)];
      let wrong = null, why = '';
      if (/^(the|a|an)$/.test(l) && Math.random() < .5) { wrong = ''; why = t('Thiếu mạo từ'); }
      else if (BASE[l] && PAST[BASE[l]] === l && !/^(was|were|had|did)$/.test(l)) { wrong = BASE[l]; why = t('Sai thì (cần quá khứ)'); }
      else if (/^(was|were)$/.test(l)) { wrong = l === 'was' ? 'were' : 'was'; why = t('Sai hòa hợp chủ – vị'); }
      else if (/ed$/.test(l) && lemma(l) !== l && e && /v/.test(e.pos || 'v')) { wrong = lemma(l); why = t('Sai thì / thiếu -ed'); }
      else if (/ly$/.test(l) && KNOWN(l.slice(0, -2)) && l.length > 5) { wrong = l.replace(/ily$/, 'y').replace(/ally$/, 'al').replace(/ly$/, ''); if (!KNOWN(wrong)) wrong = null; else why = t('Cần trạng từ (-ly)'); }
      else if (/[^s]s$/.test(l) && lemma(l) !== l && e && /^n/.test(e.pos || '')) { wrong = lemma(l); why = t('Danh từ số nhiều'); }
      else if (/(er|est)$/.test(l) && lemma(l) !== l && !KNOWN(l)) { wrong = lemma(l); why = t('Thiếu so sánh hơn/nhất'); }
      if (wrong != null && wrong !== l) cand.push({ i, pre: mm[1], post: mm[3], ans: w, wrong: w[0] === w[0].toUpperCase() && wrong ? wrong[0].toUpperCase() + wrong.slice(1) : wrong, why });
    });
    // chọn tối đa 12 lỗi, rải đều, không sát nhau
    const pick = []; UI.shuffle(cand).forEach(c => { if (pick.length < 12 && !pick.some(p2 => Math.abs(p2.i - c.i) < 6)) pick.push(c); });
    if (pick.length < 5) return gramExercise(m, box);
    const at = new Map(pick.map((c, k) => [c.i, { ...c, k }]));
    const html = toks.map((tok, i) => { const c = at.get(i); if (!c) return tok === '\n\n' ? '</p><p>' : /\n\n/.test(tok) ? '</p><p>' : esc(tok);
      return c.wrong === '' ? `${esc(c.pre)}<input class="gap err-miss" data-k="${c.k}" aria-label="${t('Điền từ')} ${c.k + 1}" size="4" placeholder="+" autocomplete="off" spellcheck="false">${esc(c.post)} ` + esc(c.post ? '' : '')
        : `${esc(c.pre)}<u class="err-w">${esc(c.wrong)}</u><input class="gap" data-k="${c.k}" aria-label="${t('Điền từ')} ${c.k + 1}" size="${Math.max(5, c.ans.length)}" autocomplete="off" spellcheck="false">${esc(c.post)}`; }).join('');
    box.innerHTML = `<div class="card"><p class="small muted">${t('Bài mẫu đã bị <b>gài {n} lỗi ngữ pháp</b>. Từ <u class="err-w">gạch chân</u> có thể sai dạng – gõ dạng đúng vào ô bên cạnh; ô trống không gạch chân là chỗ <b>thiếu từ</b> (thường là mạo từ).', { n: pick.length })}</p>
      <div class="annot" style="font-size:1rem;line-height:2.4"><p>${html}</p></div>
      <div class="row" style="margin-top:1rem"><button class="btn primary" id="chk">${t('Kiểm tra')}</button><button class="btn" id="show">${t('Đáp án')}</button><button class="btn ghost" id="redo">🔀 ${t('Bộ lỗi khác')}</button></div></div>`;
    const ans = k => pick[k];
    $('#chk', box).onclick = () => { let r = 0; $$('.gap', box).forEach(g => { const c = ans(+g.dataset.k), ok = norm(g.value) === norm(c.ans); g.classList.toggle('ok', ok); g.classList.toggle('no', !ok); g.title = ok ? '' : `${c.why}: ${c.ans}`; if (ok) r++; }); finish(m, 'gram', r, pick.length, box.firstElementChild); };
    $('#show', box).onclick = () => $$('.gap', box).forEach(g => { const c = ans(+g.dataset.k); g.value = c.ans; g.classList.remove('no'); g.title = c.why; });
    $('#redo', box).onclick = () => errExercise(m, box);
    $$('.gap', box).forEach((g, k, arr) => g.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (arr[k + 1] || $('#chk', box)).focus(); } }));
  }

  // 3) Chép cả bài: mỗi từ một ô (độ dài bằng từ), dấu câu & nhãn vai trò giữ nguyên; gõ xong tự nhảy ô
  function slotExercise(m, box) {
    const blocks = paras(m.text).map(p => { const role = roleOf(p); return { role, toks: tokens(plain(stripRole(p))) }; });
    let n = 0; const answers = [];
    const html = blocks.map(b => `<p class="slot-p">${b.role ? `<span class="an-role slot-role" translate="no">${esc(roleT(b.role))}</span> ` : ''}${b.toks.map(t => {
      if (/^[^A-Za-z\d]$/.test(t)) return `<span class="slot-pun">${esc(t)}</span>`;
      const i = answers.push(t) - 1; n++;
      return `<input class="slot" data-i="${i}" size="${Math.max(2, t.length)}" maxlength="${t.length + 4}" autocomplete="off" spellcheck="false" autocapitalize="off">`;
    }).join(' ')}</p>`).join('');
    box.innerHTML = `<div class="card"><div class="row between"><p class="small muted" style="margin:0">${t('Gõ lại <b>cả bài mẫu</b> – mỗi ô là một từ (độ dài ô = độ dài từ). Gõ xong bấm <kbd>Space</kbd> để sang ô tiếp theo.')}</p>
      <label class="md-sw"><input type="checkbox" id="slotHint"><span></span>${t('Gợi ý chữ đầu')}</label></div>
      <div class="slot-wrap">${html}</div>
      <div class="row" style="margin-top:1rem"><button class="btn primary" id="chk">${t('Kiểm tra')}</button><button class="btn ghost" id="clr">${t('Xóa hết')}</button><span class="small muted" id="slotProg">${t('{done}/{n} từ', { done: 0, n })}</span></div></div>`;
    const ins = $$('.slot', box);
    const prog = () => { $('#slotProg', box).textContent = t('{done}/{n} từ', { done: ins.filter(x => x.value.trim()).length, n }); };
    ins.forEach((inp, k) => inp.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && inp.value.trim()) { e.preventDefault(); if (ins[k + 1]) ins[k + 1].focus(); prog(); }
      else if (e.key === 'Backspace' && !inp.value && ins[k - 1]) { e.preventDefault(); ins[k - 1].focus(); }
    }));
    ins.forEach(inp => inp.addEventListener('input', () => { if (/\s/.test(inp.value)) inp.value = inp.value.trim(); }));
    $('#slotHint', box).onchange = e => ins.forEach(inp => { inp.placeholder = e.target.checked ? answers[+inp.dataset.i][0] : ''; });
    $('#chk', box).onclick = () => { let r = 0; ins.forEach(inp => { const a = answers[+inp.dataset.i], ok = norm(inp.value) === norm(a); inp.classList.toggle('ok', ok); inp.classList.toggle('no', !!inp.value && !ok); inp.title = ok ? '' : a; if (ok) r++; }); prog(); finish(m, 'copy', r, n, box.firstElementChild); };
    $('#clr', box).onclick = () => { ins.forEach(inp => { inp.value = ''; inp.className = 'slot'; }); prog(); ins[0] && ins[0].focus(); };
  }

  // 4) Viết câu từ “từ gốc”: the / table / show / … → tự chia thì, số nhiều, so sánh để viết lại câu đúng
  function lemmaExercise(m, box) {
    const sents = sentencesOf(m);
    const prompt = s => { const ts = tokens(s); return ts.map((t, k) => /^[A-Za-z]/.test(t) ? (t[0] === t[0].toUpperCase() && k > 0 && !/^I$/.test(t) ? t : (t.includes("'") ? t.split(/['’]/).map((x, j) => j ? "'" + x : lemma(x)).join(' / ') : lemma(t))) : t).join(' / '); };
    box.innerHTML = `<div class="card"><p class="small muted">${t('Mỗi câu được cho dưới dạng <b>từ gốc</b> (chưa chia thì, chưa thêm số nhiều/so sánh). Hãy viết lại thành câu hoàn chỉnh, đúng ngữ pháp – luyện “ngữ pháp chủ động” giống khi tự viết bài.')}</p>
      <ol class="lem-list">${sents.map((x, i) => `<li class="line" data-i="${i}">${x.role ? `<span class="an-role slot-role" translate="no">${esc(roleT(x.role))}</span> ` : ''}<div class="lem-q">${esc(prompt(x.s))}</div><textarea class="input lin" rows="2" placeholder="${t('Viết câu hoàn chỉnh…')}" spellcheck="false"></textarea><div class="lres small"></div></li>`).join('')}</ol>
      <div class="row" style="margin-top:1rem"><button class="btn primary" id="chk">${t('Kiểm tra tất cả')}</button><button class="btn" id="show">${t('Xem câu mẫu')}</button></div></div>`;
    $('#chk', box).onclick = () => {
      let r = 0;
      $$('.line', box).forEach(l => {
        const s = sents[+l.dataset.i].s, v = l.querySelector('.lin').value.trim(); if (!v) return;
        const exact = norm(v) === norm(s), sc = Math.round(UI.similarity(norm(v), norm(s)) * 100);
        if (exact || sc >= 95) r++;
        l.querySelector('.lres').innerHTML = exact ? `<b style="color:var(--good-text)">${UI.icon('circle-check')} ${t('Chính xác!')}</b>` : `<b style="color:${sc >= 85 ? 'var(--hard)' : 'var(--again)'}">${t('{n}% khớp', { n: sc })}</b> · ${diffHtml(v, s)}`;
      });
      finish(m, 'write', r, sents.length, box.firstElementChild);
    };
    $('#show', box).onclick = () => $$('.line', box).forEach(l => { l.querySelector('.lres').innerHTML = `<span class="muted">${t('Câu mẫu:')}</span> ${esc(sents[+l.dataset.i].s)}`; });
  }

  const EX = { vocab: (m, b) => gapExercise(m, b, 'vocab'), link: (m, b) => gapExercise(m, b, 'link'), gram: errExercise, copy: slotExercise, write: lemmaExercise };

  // ================= THƯ VIỆN BÀI MẪU: theo Task, có tên đề, dạng bài, chủ đề, tìm kiếm =================
  routes.models = function (arg, query) {
    const M = window.MODELS || [];
    const TYPE_VI = { line: t('Biểu đồ đường'), bar: t('Biểu đồ cột'), pie: t('Biểu đồ tròn'), table: t('Bảng số liệu'), process: t('Quy trình'), map: t('Bản đồ') };
    const TONE = { formal: t('Trang trọng'), 'semi-formal': t('Bán trang trọng'), informal: t('Thân mật') };
    const info = m => {
      if (m.task === 1) { const d = App.task1 && App.task1.SETS.find(x => x.id === m.ref); return { title: d ? d.title : m.ref, kind: d ? TYPE_VI[d.type] || d.type : 'Task 1', topic: '' }; }
      if (m.task === 'gt') { const l = (window.GT_LETTERS || []).find(x => x.id === m.ref); return { title: l ? (I18N.lang() === 'vi' ? l.titleVi : t(l.titleVi)) : m.ref, kind: l ? TONE[l.tone] || l.tone : t('Viết thư'), topic: '' }; }
      const p = (window.WRITE_PROMPTS || []).find(x => x.id === m.ref); return { title: p ? p.text : m.ref, kind: p ? p.type : 'Task 2', topic: p ? p.topic : '' };
    };
    const TABS = [['2', 'Task 2'], ['1', t('Task 1 – Biểu đồ')], ['gt', t('Task 1 – Viết thư')]];
    const ex = App.exam ? App.exam() : 'ielts';
    let tab = (query && query.get && query.get('t')) || (ex === 'ieltsgt' ? 'gt' : '2');
    const rows = M.map(m => ({ m, ...info(m) }));
    const draw = () => {
      const q = ($('#mq') && $('#mq').value.trim().toLowerCase()) || '';
      const list = rows.filter(r => String(r.m.task) === tab && (!q || (r.title + ' ' + r.kind + ' ' + r.topic).toLowerCase().includes(q)))
        .sort((a, b) => a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title));
      $('#mList').innerHTML = list.length ? list.map(r => `<a class="card hover model-row" href="#/model/${r.m.id}"><span class="model-tx"><b>${esc(r.title)}</b><small>${esc(r.kind)}${r.topic && App.topicOf(r.topic) ? ' · ' + esc(App.topicOf(r.topic).name) : ''} · ${t('{n} từ', { n: r.m.words || '–' })}</small></span><span class="chip ok">Band ${esc(r.m.band)}</span></a>`).join('')
        : `<div class="card empty-note"><p class="muted" style="margin:0">${t('Không có bài mẫu phù hợp.')}</p></div>`;
      $$('#mTabs button').forEach(b => b.classList.toggle('on', b.dataset.v === tab));
    };
    view.innerHTML = `<div class="page-head"><div><h1>${UI.icon('file-text')} ${t('Bài mẫu band 8')}</h1><p class="muted">${t('Bài mẫu tự biên soạn, có đánh dấu cụm từ hay, từ nối và vai trò từng câu. Bấm vào cụm để lưu vào sổ.')}</p></div></div>
      <div class="row between" style="gap:.6rem;margin-bottom:.8rem"><div class="tabs seg" id="mTabs">${TABS.map(([v, l]) => `<button type="button" data-v="${v}">${l} <span class="muted small">${rows.filter(r => String(r.m.task) === v).length}</span></button>`).join('')}</div>
      <input class="input" id="mq" type="search" placeholder="${t('Tìm theo chủ đề, dạng bài…')}" style="max-width:280px"></div>
      <div class="model-list" id="mList"></div>`;
    $$('#mTabs button').forEach(b => b.onclick = () => { tab = b.dataset.v; draw(); });
    $('#mq').oninput = draw;
    draw();
  };

  // Thêm nhanh 20 cụm hay từ bài mẫu (dùng chung trang cũ + Stitch v2: st = nút, again = vẽ lại trang)
  App.phrasesStarter = (st, again) => { if (st) st.onclick = async () => {
      st.disabled = true;
      const seen = new Map(), models = window.MODELS || [];
      for (const m of models) for (const x of m.text.matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)) {
        const en = x[1].trim(), k = en.toLowerCase(); if (en.split(' ').length < 2 || en.length > 48) continue;
        const sent = (m.text.replace(/<<[^>]+>>/g, '').replace(/\{\{([^}]+)\}\}/g, '$1').split(/(?<=[.!?])\s+/).find(z => z.includes('[[' + x[1])) || '').replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1');
        const e = seen.get(k) || { en, vi: x[2].trim(), n: 0, sent, task: m.task }; e.n++; seen.set(k, e);
      }
      const top = [...seen.values()].filter(e => !App.inDeck(e.en)).sort((a, b) => b.n - a.n).slice(0, 20);
      for (const e of top) await App.addWord({ word: e.en, vi: e.vi, pos: 'phrase', ex: e.sent.trim(), emoji: '🧩', topic: 'phrases' }, e.sent ? { text: e.sent.trim(), title: 'Bài mẫu Task ' + e.task } : null, { silent: true });
      toast('🧩 ' + t('Đã thêm {n} cụm vào sổ', { n: top.length }));
      again();
    }; };
  routes.phrases = function () {
    if (App.ux1On && App.ux1On()) { if (App.phrasesV2 && self.ST2 && ST2.phrases) return App.phrasesV2({ models: window.MODELS || [] }); if (!App.phrasesTry) { App.phrasesTry = 1; return App.need('phrasesv2').catch(() => 0).then(() => routes.phrases()); } } // Stitch v2: gói lười 'phrasesv2' nạp theo App.need (route vẫn chỉ nạp 'writing'); lỗi tải → trang cũ
    const list = Object.values(state.cards).filter(isPhrase).sort((a, b) => b.added - a.added);
    const models = window.MODELS || [];
    view.innerHTML = `
      <div class="page-head"><div><h1>${UI.icon('puzzle')} ${t('Sổ cụm từ & cấu trúc')}</h1><p class="muted">${t('Học theo <b>cụm</b> (chunk) giúp nói và viết tự nhiên hơn học từng từ rời. Lưu cụm từ, cấu trúc câu kèm nghĩa theo cụm, cách dùng và câu ví dụ – ôn đúng thời điểm vàng như từ vựng.')}</p></div>
        <div class="row"><button class="btn primary" id="addP">＋ ${t('Thêm cụm / cấu trúc')}</button>${list.length >= 4 ? `<a class="btn" href="#/practice/learn?src=phrases">🧠 ${t('Học các cụm')}</a>` : ''}</div></div>
      <a class="card hover hub-card" href="#/models" style="margin-bottom:1rem"><span class="hub-ic" aria-hidden="true">${UI.icon('file-text')}</span><span class="hub-tx"><b>${t('Bài mẫu band 8 có đánh dấu cụm từ')}</b><small>${t('Đọc bài mẫu, bấm vào cụm hay để lưu vào sổ này')}</small></span><span class="hub-meta">${models.length ? t('{n} bài', { n: models.length }) : ''} ›</span></a>
      <details class="card" id="pbook" style="margin-top:1rem"><summary><b>🗣️ ${t('Sổ mẫu câu theo chức năng')}</b><div class="muted small">${t('Biết nói gì khi gọi điện, nhờ giúp, xin lỗi… – 3 mức trang trọng, câu đáp, hội thoại mẫu.')}</div></summary><div id="pbHost" style="margin-top:.8rem"></div></details>
      <div class="card" style="margin-top:1rem" id="pList">${list.length ? list.map(c => `<div class="deck-row" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1.6fr) auto">
          <div style="min-width:0"><b>${esc(c.word)}</b><div class="small" style="color:var(--accent-text);font-weight:700">${esc(App.meanOf(c))}</div>${c.note ? `<div class="tiny muted">${UI.icon('ruler')} ${esc(c.note)}</div>` : ''}</div>
          <div class="small muted hide-sm">${c.contexts[0] ? `“${UI.highlight(c.contexts[0].text.slice(0, 140), c.word)}”` : esc(c.ex || '')}</div>
          <div class="row nowrap" style="gap:.3rem"><button class="icon-btn sm" data-speak="${esc(c.word)}">🔊</button>${App.masteryDots(c.srs)}</div></div>`).join('')
        : `<div class="empty"><div class="em">🧩</div>${t('Chưa có cụm từ nào. Bôi đen một cụm trong bài đọc, bài mẫu hay ví dụ từ điển rồi bấm “🧩 Lưu cụm này”, hoặc thêm thủ công.')}${models.length ? `<div style="margin-top:1rem"><button class="btn primary" id="starter">✨ ${t('Thêm nhanh 20 cụm hay từ bài mẫu')}</button></div>` : ''}</div>`}</div>`;
    App.bindCommon();
    $('#addP').onclick = () => savePhraseDialog({ phrase: '' });
    // Sổ mẫu câu theo chức năng: dữ liệu + mã vẽ ở gói lười 'pbook', chỉ nạp khi mở mục lần đầu
    $('#pbook').addEventListener('toggle', async e => { const d = e.target; if (!d.open || d.dataset.ready) return; d.dataset.ready = '1'; await App.need('pbook'); if (!(await App.phraseBook($('#pbHost')))) delete d.dataset.ready; });
    // Gói khởi đầu: 20 cụm học thuật hay gặp nhất trong các bài mẫu (kèm câu gốc làm ngữ cảnh) → sổ không bao giờ trống
    App.phrasesStarter($('#starter'), routes.phrases);
  };
})();
