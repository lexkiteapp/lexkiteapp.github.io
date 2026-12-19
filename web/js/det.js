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
  /** Write About the Photo: chấm theo số từ, số câu, chi tiết (nhóm từ khóa) nhắc tới, độ đa dạng từ → { sc 0..1, hit: [nhóm đã nhắc], miss: [nhóm chưa], n, sents } */
  const scoreWP = (text, item) => { const w = words(text), n = w.length, sents = (String(text).match(/[.!?]+(\s|$)/g) || []).length || (n ? 1 : 0), set = new Set(w),
    hit = item.kw.filter(g => g.some(k => set.has(k))), miss = item.kw.filter(g => !g.some(k => set.has(k))), div = n ? set.size / n : 0;
    return { sc: n ? Math.min(n / 30, 1) * 0.35 + Math.min(sents / 2, 1) * 0.15 + hit.length / item.kw.length * 0.35 + Math.min(div / 0.7, 1) * 0.15 : 0, hit, miss, n, sents }; };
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
  // ---------- Read Aloud: 4 câu, ghi âm → nhận dạng → so khớp ----------
  function runRA() {
    const bank = window.DET_LT || [], used = new Set(); let th = 2.5, i = 0, right = 0;
    const show = () => {
      const q = pick(bank, th, 1, used)[0]; used.add(q); let rec = null;
      view.innerHTML = `<div class="study-wrap">${head('Read Aloud', t('Đọc to câu sau bằng giọng tự nhiên, rõ từng từ.'))}
        <div class="card"><div class="row between"><span class="chip">${t('Câu {i}/{n}', { i: i + 1, n: 4 })}</span><button class="btn" id="dHear">🔊 ${t('Nghe mẫu')}</button></div>
        <p style="font-size:1.25rem;margin:1rem 0" lang="en" translate="no">${esc(q.s)}</p><div class="small muted" id="dLive" style="min-height:2.6em" aria-live="polite"></div><div id="dFb" aria-live="polite"></div>
        <div class="row"><button class="btn primary" id="dRec">🎙️ ${t('Bắt đầu ghi âm')}</button></div></div></div>`;
      $('#dHear').onclick = () => UI.tts(q.s, 'en-US', 0.95);
      $('#dRec').onclick = async function () {
        if (!rec) { this.disabled = true; const s = await UI.speechSession({ lang: 'en-US', slot: 'det', onText: x => { const l = $('#dLive'); if (l) l.textContent = x.slice(-200); }, onError: c => toast(UI.recErrorText(c)) });
          this.disabled = false; if (!s) { $('#dFb').innerHTML = `<div class="tip small">${t('Không dùng được micro hoặc nhận dạng giọng nói trên máy này.')}</div>`; return; } rec = s; this.textContent = '⏹ ' + t('Dừng và chấm'); return; }
        const out = await rec.stop(), sc = lcs(q.s, out.text || ''), ok = sc >= 0.7; rec = null; if (ok) right++; th = next(th, sc); i++;
        $('#dFb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}" style="position:static;margin-top:.6rem">${ok ? '✓ ' : '✗ '}${t('Khớp {p}%', { p: Math.round(sc * 100) })} · <span lang="en" translate="no">${esc(out.text || '…')}</span></div>`;
        this.textContent = i >= 4 ? t('Xem kết quả') : t('Tiếp tục'); this.onclick = () => { if (i >= 4) return result('ra', th, right, 4, `<p class="small">${t('{r}/{n} câu đúng', { r: right, n: 4 })}</p>`); show(); window.scrollTo({ top: 0 }); };
      };
    };
    show();
  }
  // ---------- Write About the Photo: 3 ảnh ----------
  function runWP() {
    const bank = window.DET_WP || [], used = new Set(); let th = 2.5, i = 0, sum = 0;
    const show = () => {
      const q = pick(bank, th, 1, used)[0]; used.add(q);
      view.innerHTML = `<div class="study-wrap">${head('Write About the Photo', t('Viết 1–3 câu mô tả bức ảnh: có gì, ai đang làm gì, ở đâu.'))}
        <div class="card"><div class="row between"><span class="chip">${t('Ảnh {i}/{n}', { i: i + 1, n: 3 })}</span></div>
        ${q.img ? `<img src="${esc(q.img)}" alt="${esc(q.alt)}" style="max-width:100%;border-radius:12px;margin:.8rem 0">` : `<div class="tip" style="margin:.8rem 0">📷 ${t('Ảnh minh họa sẽ được thêm sau – hãy hình dung cảnh này:')} <b lang="en" translate="no">${esc(q.alt)}</b></div>`}
        <textarea class="det-in" id="dIn" lang="en" spellcheck="true" placeholder="${esc(t('Viết mô tả của bạn…'))}"></textarea><div id="dFb" aria-live="polite"></div>
        <div class="row" style="margin-top:.8rem"><button class="btn primary" id="dGo">${t('Kiểm tra')}</button></div></div></div>`;
      $('#dGo').onclick = () => {
        const text = $('#dIn').value, r = scoreWP(text, q); if (r.n < 8) { $('#dFb').innerHTML = `<div class="tip small">${t('Bài viết ngắn quá – hãy viết ít nhất {n} từ.', { n: 8 })}</div>`; return; }
        sum += r.sc; th = next(th, r.sc); i++;
        $('#dFb').innerHTML = `<div class="feedback ${r.sc >= 0.7 ? 'ok' : 'no'}" style="position:static;margin-top:.6rem">${t('{n} từ · {k}/{m} chi tiết', { n: r.n, k: r.hit.length, m: q.kw.length })}${r.miss.length ? `<br><span class="small">${t('Chi tiết có thể thêm: {w}', { w: esc(r.miss.map(g => g[0]).join(', ')) })}</span>` : ''}</div>`;
        $('#dIn').readOnly = true; $('#dGo').textContent = i >= 3 ? t('Xem kết quả') : t('Tiếp tục'); $('#dGo').onclick = () => { if (i >= 3) return result('wp', th, Math.round(sum / 3 * 100), 100, `<p class="small">${t('Chấm theo số từ, số câu, chi tiết nhắc tới và độ đa dạng từ – chỉ là gợi ý.')}</p>`); show(); window.scrollTo({ top: 0 }); };
      };
    };
    show();
  }
  // ---------- Speak About the Photo: 3 ảnh, nói ≥10 từ, chấm như scoreWP ----------
  function runSP() {
    const bank = window.DET_WP || [], used = new Set(); let th = 2.5, i = 0, sum = 0;
    const show = () => {
      const q = pick(bank, th, 1, used)[0]; used.add(q); let rec = null;
      view.innerHTML = `<div class="study-wrap">${head('Speak About the Photo', t('Nói 20–60 giây về bức ảnh: có gì, ai đang làm gì, ở đâu.'))}
        <div class="card"><div class="row between"><span class="chip">${t('Ảnh {i}/{n}', { i: i + 1, n: 3 })}</span></div>
        ${q.img ? `<img src="${esc(q.img)}" alt="${esc(q.alt)}" style="max-width:100%;border-radius:12px;margin:.8rem 0">` : `<div class="tip" style="margin:.8rem 0">📷 ${t('Ảnh minh họa sẽ được thêm sau – hãy hình dung cảnh này:')} <b lang="en" translate="no">${esc(q.alt)}</b></div>`}
        <div class="small muted" id="dLive" style="min-height:2.6em" aria-live="polite"></div><div id="dFb" aria-live="polite"></div>
        <div class="row"><button class="btn primary" id="dRec">🎙️ ${t('Bắt đầu ghi âm')}</button></div></div></div>`;
      $('#dRec').onclick = async function () {
        if (!rec) { this.disabled = true; const s = await UI.speechSession({ lang: 'en-US', slot: 'det', onText: x => { const l = $('#dLive'); if (l) l.textContent = x.slice(-220); }, onError: c => toast(UI.recErrorText(c)) });
          this.disabled = false; if (!s) { $('#dFb').innerHTML = `<div class="tip small">${t('Không dùng được micro hoặc nhận dạng giọng nói trên máy này.')}</div>`; return; } rec = s; this.textContent = '⏹ ' + t('Dừng và chấm'); return; }
        const out = await rec.stop(), r = scoreWP(out.text || '', q); rec = null;
        if (r.n < 10) { $('#dFb').innerHTML = `<div class="tip small">${t('Bạn nói quá ngắn – hãy nói ít nhất {n} từ.', { n: 10 })}</div>`; this.textContent = '🎙️ ' + t('Bắt đầu ghi âm'); return; }
        sum += r.sc; th = next(th, r.sc); i++;
        $('#dFb').innerHTML = `<div class="feedback ${r.sc >= 0.7 ? 'ok' : 'no'}" style="position:static;margin-top:.6rem">${t('{n} từ · {k}/{m} chi tiết', { n: r.n, k: r.hit.length, m: q.kw.length })}${r.miss.length ? `<br><span class="small">${t('Chi tiết có thể thêm: {w}', { w: esc(r.miss.map(g => g[0]).join(', ')) })}</span>` : ''}</div>`;
        this.textContent = i >= 3 ? t('Xem kết quả') : t('Tiếp tục'); this.onclick = () => { if (i >= 3) return result('sp', th, Math.round(sum / 3 * 100), 100, `<p class="small">${t('Chấm theo số từ, số câu, chi tiết nhắc tới và độ đa dạng từ – chỉ là gợi ý.')}</p>`); show(); window.scrollTo({ top: 0 }); };
      };
    };
    show();
  }
  // ---------- Interactive Reading / Listening: 2 bài × 3 câu trắc nghiệm, chọn bài theo năng lực ----------
  function runMCQ(kind) {
    const L = kind === 'il', bank = (L ? window.DET_IL : window.DET_IR) || [], used = new Set(); let th = 2.5, i = 0, right = 0, total = 0;
    const show = () => {
      const q = pick(bank, th, 1, used)[0]; used.add(q); let plays = 0;
      view.innerHTML = `<div class="study-wrap">${head(L ? 'Interactive Listening' : 'Interactive Reading', L ? t('Nghe đoạn ngắn rồi trả lời các câu hỏi.') : t('Đọc đoạn văn rồi trả lời các câu hỏi.'))}
        <div class="card"><div class="row between"><span class="chip">${t('Bài {i}/{n}', { i: i + 1, n: 2 })}</span>${L ? `<button class="btn" id="dPlay">🔊 <span id="dPl">${t('Nghe đoạn')}</span></button>` : ''}</div>
        ${L ? '' : `<h3 style="margin:.8rem 0 .3rem" lang="en" translate="no">${esc(q.title)}</h3><p lang="en" translate="no">${esc(q.text)}</p>`}
        ${q.qs.map((x, k) => `<fieldset style="border:0;padding:0;margin:1rem 0"><legend><b lang="en" translate="no">${k + 1}. ${esc(x.q)}</b></legend>${x.o.map((o, j) => `<label style="display:block;padding:.35rem 0"><input type="radio" name="dq${k}" value="${j}"> <span lang="en" translate="no">${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}
        <div id="dFb" aria-live="polite"></div><div class="row"><button class="btn primary" id="dGo">${t('Kiểm tra')}</button></div></div></div>`;
      if (L) { const say = (k = 0) => { if (k < q.say.length) UI.tts(q.say[k], 'en-US', 0.95, { onEnd: () => say(k + 1) }); }; const play = () => { if (plays >= 2) return; plays++; say(); $('#dPl').textContent = plays < 2 ? t('Nghe lại ({n})', { n: 1 }) : t('Hết lượt nghe'); if (plays >= 2) $('#dPlay').disabled = true; }; $('#dPlay').onclick = play; setTimeout(play, 250); }
      $('#dGo').onclick = () => {
        const sel = q.qs.map((x, k) => { const c = $$(`input[name=dq${k}]:checked`)[0]; return c ? +c.value : -1; }); if (sel.includes(-1)) { toast(t('Hãy chọn đáp án cho mọi câu.')); return; }
        const ok = sel.map((s, k) => s === q.qs[k].a), r = ok.filter(Boolean).length; right += r; total += q.qs.length; th = next(th, r / q.qs.length); i++;
        q.qs.forEach((x, k) => { if (!ok[k] && App.logMistake) App.logMistake({ kind: L ? 'listening' : 'reading', q: I18N.tk('DET – {q}', { q: x.q }), answer: x.o[x.a], given: x.o[sel[k]], explain: '', ref: '' }); });
        $('#dFb').innerHTML = `<div class="feedback ${r === q.qs.length ? 'ok' : 'no'}" style="position:static;margin-top:.6rem">${t('{r}/{n} câu đúng', { r, n: q.qs.length })}${q.qs.map((x, k) => ok[k] ? '' : `<br><span class="small" lang="en" translate="no">${k + 1}. ${esc(x.o[x.a])}</span>`).join('')}</div>`;
        $('#dGo').textContent = i >= 2 ? t('Xem kết quả') : t('Tiếp tục'); $('#dGo').onclick = () => { if (i >= 2) return result(kind, th, right, total, `<p class="small">${t('{r}/{n} câu đúng', { r: right, n: total })}</p>`); show(); window.scrollTo({ top: 0 }); };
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
    if (arg === 'ra') return runRA();
    if (arg === 'wp') return runWP();
    if (arg === 'sp') return runSP();
    if (arg === 'ir' || arg === 'il') return runMCQ(arg);
    const d = (state.game || {}).det || {}, card = (k, name, desc) => `<a class="card hover" href="#/det/${k}" style="color:var(--text)"><h3 style="margin:0" lang="en" translate="no">${name}</h3><p class="small muted">${desc}</p>${d[k] ? `<span class="chip ok">${t('Cao nhất: {s}/160', { s: d[k].best })}</span>` : `<span class="chip">${t('Chưa làm')}</span>`}</a>`;
    view.innerHTML = `<div class="page-head"><div><h1>🎧 ${t('Luyện Duolingo English Test')}</h1><p class="muted">${t('Đề tự soạn, thích ứng theo năng lực – chỉ để tham khảo, không phải điểm chính thức của Duolingo.')}</p></div></div>
      <div class="grid auto">${card('rs', 'Read and Select', t('Phân biệt từ tiếng Anh thật và từ giả – 3 vòng, độ khó tự điều chỉnh.'))}${card('lt', 'Listen and Type', t('Nghe câu rồi gõ lại – 5 câu, độ khó tự điều chỉnh.'))}${card('ra', 'Read Aloud', t('Đọc to câu và được chấm theo độ khớp – 4 câu, độ khó tự điều chỉnh.'))}${card('wp', 'Write About the Photo', t('Mô tả bức ảnh bằng văn bản – 3 ảnh, chấm theo độ dài, chi tiết và từ vựng.'))}${card('sp', 'Speak About the Photo', t('Nói về một bức ảnh – 3 ảnh, chấm theo độ dài, chi tiết và từ vựng.'))}${card('ir', 'Interactive Reading', t('Đọc đoạn văn và trả lời câu hỏi – 2 bài, độ khó tự điều chỉnh.'))}${card('il', 'Interactive Listening', t('Nghe đoạn ngắn và trả lời câu hỏi – 2 bài, độ khó tự điều chỉnh.'))}</div>`;
  };
  App.det = { pick, next, estimate, lcs, scoreRS, scoreWP, words };
})();
