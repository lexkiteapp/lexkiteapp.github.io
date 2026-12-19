/* 🎧 Luyện Duolingo English Test (#/det) – cờ tắt mặc định (lk.det = '1' hoặc cfg.v.det; thử: #/det?det=1). Spec: docs/specs/det-practice.md.
 * Bước 1: khung + 2 loại câu thích ứng (Read and Select, Listen and Type). Đề TỰ SOẠN (cpack/det/*.js), không chép đề thật; điểm chỉ là ước tính.
 * Lõi thuần (pick/next/estimate/lcs/score) xuất ra App.det để test bằng node. Không gọi t() lúc nạp module. */
(function () {
  const { $, $$, esc, toast } = UI, App = window.App, { state, routes } = App, view = App.view;
  // ---------- Lõi thích ứng (thuần) ----------
  const clamp = x => Math.max(1, Math.min(5, x)), rnd = n => Math.floor(Math.random() * n);
  /** n mục chưa dùng, độ khó gần năng lực th nhất (hòa → ngẫu nhiên) */
  const pick = (bank, th, n, used = new Set()) => bank.filter(x => !used.has(x)).map(x => [Math.abs(x.lv - th) + Math.random() * 0.5, x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]);
  /** năng lực mới theo độ chính xác 0..1 của một vòng (đúng ≥70% → lên) */
  const next = (th, acc) => clamp(th + (acc - 0.7) * 1.5);
  const estimate = th => Math.round(10 + (clamp(th) - 1) / 4 * 150); // thang DET 10–160 – chỉ ƯỚC TÍNH
  const words = s => String(s).toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
  /** tỉ lệ từ khớp theo dãy con chung dài nhất (LCS) / số từ của câu gốc */
  const lcs = (a, b) => { const A = words(a), B = words(b); if (!A.length) return 0; const m = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0)); for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) m[i][j] = A[i - 1] === B[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]); return m[A.length][B.length] / A.length; };
  /** vòng Read and Select: sel = tập từ được chọn; đúng = chọn từ thật, bỏ từ giả */
  const scoreRS = (items, sel) => { const ok = items.map(x => !!sel.has(x.w) === !!x.real); return { acc: ok.filter(Boolean).length / items.length, ok }; };
  const on = () => { try { const m = /[?&]det=([01])/.exec(location.hash + location.search); if (m) localStorage.setItem('lk.det', m[1]); const f = localStorage.getItem('lk.det'); if (f === '1' || f === '0') return f === '1'; const c = JSON.parse(localStorage.getItem('lk.cfg') || 'null'), v = c && c.v && c.v.det; return v === true || v === '1' || v === 'true'; } catch (e) { return false; } };

  const css = () => { if (document.getElementById('detCss')) return; const s = document.createElement('style'); s.id = 'detCss';
    s.textContent = '.det-w{display:flex;flex-wrap:wrap;gap:.5rem;margin:1rem 0}.det-w button{min-height:44px;padding:.5rem .9rem;border-radius:12px;border:1px solid var(--line);background:var(--surface,transparent);color:var(--text);font:inherit;cursor:pointer}.det-w button[aria-pressed=true]{border-color:var(--primary);background:var(--primary-soft,var(--surface-2,transparent));font-weight:700}.det-w button.ok{border-color:var(--good)}.det-w button.no{border-color:var(--again,var(--line))}.det-in{width:100%;min-height:96px;font:inherit;padding:.7rem;border:1px solid var(--line);border-radius:12px;background:var(--surface,transparent);color:var(--text)}'; document.head.appendChild(s); };
  const save = (k, est) => Game.mutate(gs => { const d = (gs.det = gs.det || {}), o = d[k] || {}; d[k] = { best: Math.max(o.best || 0, est), last: est, n: (o.n || 0) + 1, at: Date.now() }; }).then(g => { state.game = g; }).catch(() => { /* bỏ qua */ });
  const head = (title, sub) => `<a href="#/det" class="small">← ${t('Luyện Duolingo English Test')}</a><div class="page-head"><div><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div></div>`;
  const result = (k, th, right, total, extra) => { const est = estimate(th); save(k, est); App.reward({ quizzes: 1, xp: Game.xpFor('set', { right, total }) });
    view.innerHTML = `<div class="study-wrap"><div class="card celebrate"><div class="em">🏁</div><h2>${t('Điểm ước tính: {s}/160', { s: est })}</h2><p class="muted small">${t('Đề tự soạn, thích ứng theo năng lực – chỉ để tham khảo, không phải điểm chính thức của Duolingo.')}</p>${extra || ''}
      <div class="row center"><a class="btn primary" href="#/det/${k}">${t('Làm lại')}</a><a class="btn" href="#/det">${t('Về trang Luyện DET')}</a><a class="btn" href="#/mistakes">📕 ${t('Sổ lỗi sai')}</a></div></div></div>`; };

  // ---------- Read and Select: 3 vòng × 12 từ ----------
  function runRS() {
    const bank = window.DET_RS || [], used = new Set(); let th = 2.5, round = 0, right = 0, total = 0; const miss = [];
    const show = () => {
      const real = pick(bank.filter(x => x.real), th, 7, used), fake = pick(bank.filter(x => !x.real), th, 5, used), items = [...real, ...fake].sort(() => Math.random() - 0.5); items.forEach(x => used.add(x));
      view.innerHTML = `<div class="study-wrap">${head('Read and Select', t('Chọn tất cả những từ là từ tiếng Anh thật. Từ giả nhìn giống tiếng Anh nhưng không có nghĩa.'))}
        <div class="card"><div class="row between"><span class="chip">${t('Vòng {i}/{n}', { i: round + 1, n: 3 })}</span></div><div class="det-w" id="dW">${items.map((x, k) => `<button type="button" data-k="${k}" aria-pressed="false" lang="en" translate="no">${esc(x.w)}</button>`).join('')}</div>
        <div class="row"><button class="btn primary" id="dGo">${t('Kiểm tra')}</button></div></div></div>`;
      $$('#dW button').forEach(b => { b.onclick = () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
      $('#dGo').onclick = () => {
        const sel = new Set($$('#dW button[aria-pressed=true]').map(b => items[+b.dataset.k].w)), r = scoreRS(items, sel);
        right += r.ok.filter(Boolean).length; total += items.length; th = next(th, r.acc); round++;
        items.forEach((x, k) => { if (!r.ok[k]) miss.push(x); });
        if (round >= 3) { miss.forEach(x => App.logMistake && App.logMistake({ kind: 'vocab', q: I18N.tk('DET – từ này có thật không: {w}', { w: x.w }), answer: x.real ? I18N.tk('Từ thật') : I18N.tk('Từ giả (không có trong tiếng Anh)'), given: x.real ? I18N.tk('Từ giả (không có trong tiếng Anh)') : I18N.tk('Từ thật'), explain: '', ref: '' }));
          return result('rs', th, right, total, `<p class="small">${t('{r}/{n} từ phân loại đúng', { r: right, n: total })}</p>`); }
        toast(r.acc >= 0.7 ? '✓ ' + t('Tốt – vòng sau khó hơn') : t('Vòng sau sẽ dễ hơn một chút')); show(); window.scrollTo({ top: 0 });
      };
    };
    show();
  }
  // ---------- Listen and Type: 5 câu, nghe tối đa 3 lần ----------
  function runLT() {
    const bank = window.DET_LT || [], used = new Set(); let th = 2.5, i = 0, right = 0;
    const show = () => {
      const q = pick(bank, th, 1, used)[0]; used.add(q); let plays = 0;
      view.innerHTML = `<div class="study-wrap">${head('Listen and Type', t('Nghe câu rồi gõ lại đúng những gì bạn nghe được.'))}
        <div class="card"><div class="row between"><span class="chip">${t('Câu {i}/{n}', { i: i + 1, n: 5 })}</span><button class="btn" id="dPlay">🔊 <span id="dPl">${t('Nghe câu')}</span></button></div>
        <textarea class="det-in" id="dIn" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t('Gõ câu bạn nghe được…'))}" style="margin-top:.8rem"></textarea><div id="dFb" aria-live="polite"></div>
        <div class="row" style="margin-top:.8rem"><button class="btn primary" id="dGo">${t('Kiểm tra')}</button></div></div></div>`;
      const play = () => { if (plays >= 3) return; plays++; UI.tts(q.s, 'en-US', 0.95); $('#dPl').textContent = plays < 3 ? t('Nghe lại ({n})', { n: 3 - plays }) : t('Hết lượt nghe'); if (plays >= 3) $('#dPlay').disabled = true; };
      $('#dPlay').onclick = play; setTimeout(play, 250);
      $('#dGo').onclick = () => {
        const typed = $('#dIn').value, sc = lcs(q.s, typed), ok = sc >= 0.8; if (ok) right++; th = next(th, sc); i++;
        if (!ok && App.logMistake) App.logMistake({ kind: 'listening', q: I18N.tk('DET – nghe và gõ lại câu'), answer: q.s, given: typed || I18N.tk('(bỏ trống)'), explain: '', ref: '' });
        $('#dFb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}" style="position:static;margin-top:.6rem">${ok ? '✓ ' : '✗ '}<span lang="en" translate="no">${esc(q.s)}</span></div>`; $('#dGo').textContent = i >= 5 ? t('Xem kết quả') : t('Tiếp tục'); $('#dGo').onclick = () => { if (i >= 5) return result('lt', th, right, 5, `<p class="small">${t('{r}/{n} câu đúng', { r: right, n: 5 })}</p>`); show(); window.scrollTo({ top: 0 }); }; $('#dIn').readOnly = true; $('#dPlay').disabled = true;
      };
    };
    show();
  }
  routes.det = function (arg) {
    css();
    if (!on()) { view.innerHTML = `<div class="study-wrap"><div class="card empty"><div class="em">🎧</div><h2>${t('Luyện Duolingo English Test')}</h2><p class="muted">${t('Tính năng đang thử nghiệm, chưa mở cho mọi người.')}</p><a class="btn primary" href="#/tests">${t('Về trang Luyện thi')}</a></div></div>`; return; }
    if (arg === 'rs') return runRS();
    if (arg === 'lt') return runLT();
    const d = (state.game || {}).det || {}, card = (k, name, desc) => `<a class="card hover" href="#/det/${k}" style="color:var(--text)"><h3 style="margin:0" lang="en" translate="no">${name}</h3><p class="small muted">${desc}</p>${d[k] ? `<span class="chip ok">${t('Cao nhất: {s}/160', { s: d[k].best })}</span>` : `<span class="chip">${t('Chưa làm')}</span>`}</a>`;
    view.innerHTML = `<div class="page-head"><div><h1>🎧 ${t('Luyện Duolingo English Test')}</h1><p class="muted">${t('Đề tự soạn, thích ứng theo năng lực – chỉ để tham khảo, không phải điểm chính thức của Duolingo.')}</p></div></div>
      <div class="grid auto">${card('rs', 'Read and Select', t('Phân biệt từ tiếng Anh thật và từ giả – 3 vòng, độ khó tự điều chỉnh.'))}${card('lt', 'Listen and Type', t('Nghe câu rồi gõ lại – 5 câu, độ khó tự điều chỉnh.'))}</div>
      <p class="small muted" style="margin-top:1rem">${t('Các loại câu còn lại sẽ được thêm dần.')}</p>`;
  };
  App.det = { pick, next, estimate, lcs, scoreRS, words };
})();
