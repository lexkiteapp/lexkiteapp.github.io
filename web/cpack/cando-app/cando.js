/* 🏅 #/cando – Bài Can-do hằng tháng (docs/specs/cando-monthly.md PR-B). Tải lười: BUNDLES.cando.
 *   #/cando     trang: kết quả gần nhất (x/10, Can-do đã làm được bằng ngôn ngữ giao diện, lời nhận xét), đến hạn 30 ngày, lịch sử
 *   #/cando/go  10 câu ≈ 6' ở cấp hiện tại (đọc · nghe giọng máy · chọn câu đáp · sắp xếp câu · truyền đạt lại), mỗi tháng 1 đề khác
 * Nội dung: cpack/cando/index.js (CANDO_LEVELS = cấp đã có) + cpack/cando/<LV>.js (CANDO_FORMS[LV]) – build từ content/cando/monthly (scripts/build-cando.mjs).
 *   Chưa có cấp nào → trang "đang chuẩn bị", không có lối vào (Tiến độ chỉ hiện ô Can-do khi đã có lượt).
 * Lưu: settings.cando[] = { at, lv, form, ok: [cando id], score } (đồng bộ sẵn có, gộp theo at) – PR-A (Tiến độ) đọc đúng dạng này.
 * Câu sai → sổ lỗi (App.logMistake) → ôn lại. Kill switch: lk.cfg.v.cando = '0' · máy: vb.flag.cando. Không gọi t() lúc nạp module. */
(function () {
  const g = window, App = g.App; if (!App || !App.routes) return;
  const C = g.CandoCore, { $, esc } = UI, { state, routes } = App;
  const on = () => { try { const f = localStorage.getItem('vb.flag.cando'); if (f === '0' || f === '1') return f === '1'; const v = (JSON.parse(localStorage.getItem('lk.cfg') || '{}') || {}).v || {}; return !(v.cando === 0 || v.cando === '0' || v.cando === false); } catch (e) { return true; } };
  const levels = () => (Array.isArray(g.CANDO_LEVELS) ? g.CANDO_LEVELS : []);
  const ul = () => (g.I18N && I18N.lang ? I18N.lang() : 'vi');
  const tr = o => (o && (o[ul()] || o.en)) || '';
  const fmtDate = ts => new Date(ts).toLocaleDateString(ul(), { day: 'numeric', month: 'long', year: 'numeric' });
  const KIND = { read: 'reading', mediate: 'reading', reply: 'reading', listen: 'listening', order: 'grammar' };
  const FILES = { A1: "cpack/cando/A1.js", A2: "cpack/cando/A2.js", B1: "cpack/cando/B1.js", B2: "cpack/cando/B2.js", C1: "cpack/cando/C1.js" }; // đường dẫn viết rõ: gói không mồ côi (scripts/test/cpack.mjs), build-cpack băm đúng tệp
  const load = lv => (g.CANDO_FORMS && g.CANDO_FORMS[lv] ? Promise.resolve(g.CANDO_FORMS[lv]) : App.loadScript(FILES[lv]).then(() => g.CANDO_FORMS && g.CANDO_FORMS[lv]));
  const hist = () => C.hist(state.settings);
  async function save(entry) {
    state.settings.cando = C.merge(hist(), [entry]);
    await App.saveSettings();
    if (g.Sync && Sync.schedule) Sync.schedule();
  }
  const head = title => `<div class="page-head"><div><h1>${esc(title)}</h1><p class="muted small">${esc(t('Mỗi tháng 10 câu ngắn: xem bạn đã làm được những gì bằng tiếng Anh.'))}</p></div></div>`;
  const note = (pack, lv, score, at) => { const b = C.band(score), list = ((pack && pack.notes) || []).filter(x => x.lv === lv && x.band === b), x = list.length ? list[(Math.floor(at / 864e5)) % list.length] : null; return x ? tr(x.tr) : ''; };
  const candoList = (pack, ids) => `<ul class="cd-list">${ids.map(id => `<li>✅ ${esc(tr(pack && pack.candoTr && pack.candoTr[id]) || id)}</li>`).join('')}</ul>`;
  const certBtn = r => (C.cert(r.score) ? `<button type="button" class="btn" id="cdCert">🏅 ${esc(t('Chia sẻ chứng nhận'))}</button>` : '');
  function bindCert(r, pack) {
    const b = $('#cdCert'); if (!b) return;
    b.onclick = () => App.need('share').then(() => { if (g.ShareCard && ShareCard.cando) ShareCard.cando({ ...r, can: r.ok.slice(0, 3).map(id => tr(pack && pack.candoTr && pack.candoTr[id]) || id) }); }).catch(() => UI.toast(t('Chưa mở được, thử lại sau nhé')));
  }

  async function hub(view) {
    if (!on() || !levels().length) { view.innerHTML = `<div class="cd-wrap">${head(t('Can-do hằng tháng'))}<div class="card"><p>${esc(t('Bài Can-do hằng tháng đang được chuẩn bị. Trong lúc chờ, hãy đo nói + viết.'))}</p><a class="btn primary block" href="#/outcome">${esc(t('Đo nói + viết'))}</a></div></div>`; return; }
    const h = hist(), last = h[h.length - 1], d = C.due(h, Date.now()), lv = C.level(state.settings, levels());
    let lastH = '';
    if (last) {
      const pack = await load(last.lv).catch(() => null);
      lastH = `<div class="card" id="cdLast"><div class="row between"><b>${esc(t('Lần gần nhất: {date}', { date: fmtDate(last.at) }))}</b><span class="chip">${esc(last.lv)}</span></div>
        <p class="cd-score"><b>${last.score}/10</b> ${esc(t('điều bạn làm được'))}</p>${candoList(pack, last.ok)}<p class="small">${esc(note(pack, last.lv, last.score, last.at))}</p>${certBtn(last)}</div>`;
      setTimeout(() => bindCert(last, pack), 0);
    }
    view.innerHTML = `<div class="cd-wrap">${head(t('Can-do hằng tháng'))}${lastH}
      <div class="card">${d.due ? `<p>${esc(t('Đề tháng này · cấp {lv} · 10 câu ≈ 6 phút', { lv }))}</p><a class="btn primary lg block" href="#/cando/go">${esc(t('Làm bài Can-do tháng này'))}</a>`
        : `<p><b>${esc(t('Bài tiếp theo: còn {n} ngày', { n: d.days }))}</b></p><a class="btn block" href="#/cando/go">${esc(t('Làm lại ngay'))}</a>`}
        <p class="small muted">${esc(t('Tự đánh giá theo khung Can-do của Lexkite, không phải chứng chỉ.'))}</p></div>
      ${h.length > 1 ? `<div class="card"><h2>${esc(t('Các tháng trước'))}</h2><ul class="cd-hist">${h.slice(0, -1).reverse().map(x => `<li><span>${esc(fmtDate(x.at))}</span><b>${esc(x.lv)} · ${x.score}/10</b></li>`).join('')}</ul></div>` : ''}</div>`;
  }

  async function run(view) {
    if (!on() || !levels().length) return hub(view);
    const lv = C.level(state.settings, levels()), pack = await load(lv).catch(() => null);
    if (!pack) { view.innerHTML = `<div class="cd-wrap">${head(t('Can-do hằng tháng'))}<div class="card"><p>${esc(t('Chưa tải được đề, kiểm tra mạng rồi thử lại.'))}</p><a class="btn block" href="#/cando">${esc(t('Quay lại'))}</a></div></div>`; return; }
    const f = C.form(hist(), lv), items = pack.items.filter(x => x.form === f).sort((a, b) => a.n - b.n), ans = [], at = Date.now();
    let i = 0;
    const step = () => {
      const it = items[i], tot = items.length;
      const text = it.type === 'order' ? '' : it.type === 'listen'
        ? `<button type="button" class="btn" id="cdPlay">🔊 ${esc(t('Nghe'))}</button>`
        : `<blockquote class="cd-text" lang="en" dir="ltr">${esc(it.text)}</blockquote>`;
      const pick = it.type === 'order'
        ? `<div class="cd-built" id="cdBuilt" lang="en" dir="ltr" aria-live="polite"></div><div class="cd-chips" lang="en" dir="ltr">${C.tokens(it.answer, C.seedOf(it.id + at)).map((w, k) => `<button type="button" class="chip" data-w="${k}">${esc(w)}</button>`).join('')}</div>
           <div class="row"><button type="button" class="btn ghost" id="cdUndo">${esc(t('Xóa từ cuối'))}</button><button type="button" class="btn primary" id="cdCheck" disabled>${esc(t('Kiểm tra'))}</button></div>`
        : `<div class="cd-opts" lang="en" dir="ltr">${it.options.map((o, k) => `<button type="button" class="btn block" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
      view.innerHTML = `<div class="cd-wrap cd-run"><div class="row between"><span class="chip">${esc(lv)}</span><span class="small muted">${esc(t('Câu {i}/{n}', { i: i + 1, n: tot }))}</span></div>
        <div class="progress" aria-hidden="true"><i style="width:${Math.round(i / tot * 100)}%"></i></div>
        <div class="card"><p><b>${esc(tr(it.qTr) || it.q)}</b></p>${text}${pick}<div id="cdFb" class="small" aria-live="polite"></div><button type="button" class="btn primary block" id="cdNext" hidden>${esc(i + 1 < tot ? t('Câu tiếp') : t('Xem kết quả tháng này'))}</button></div></div>`;
      const fb = $('#cdFb'), next = $('#cdNext');
      const done = (given, right) => {
        ans[i] = given;
        const ok = it.type === 'order' ? C.same(given, it.answer) : given === it.answer;
        fb.innerHTML = ok ? `✅ ${esc(t('Đúng rồi!'))}` : `❌ ${esc(t('Đáp án: {a}', { a: right }))}${it.why ? `<div class="muted" lang="en" dir="ltr">💡 ${esc(it.why)}</div>` : ''}`;
        if (!ok && App.logMistake) App.logMistake({ kind: KIND[it.type] || 'reading', q: it.q + (it.text ? ' – ' + it.text : ''), answer: right, given: String(given), explain: it.why || '', ref: 'cando:' + it.id });
        next.hidden = false; next.focus();
      };
      if (it.type === 'listen') { const p = $('#cdPlay'); p.onclick = () => UI.speak(it.text.replace(/\b(Man|Woman|Boy|Girl|[A-Z][a-z]+):\s*/g, ''), 'en-US'); }
      if (it.type === 'order') {
        const built = [], box = $('#cdBuilt'), chk = $('#cdCheck'), chips = [...view.querySelectorAll('.cd-chips [data-w]')];
        const draw = () => { box.textContent = built.map(k => chips[k].textContent).join(' '); chips.forEach((c, k) => { c.disabled = built.includes(k); }); chk.disabled = built.length !== chips.length; };
        chips.forEach((c, k) => { c.onclick = () => { built.push(k); draw(); }; });
        $('#cdUndo').onclick = () => { built.pop(); draw(); };
        chk.onclick = () => { chips.forEach(c => { c.disabled = true; }); chk.disabled = true; $('#cdUndo').disabled = true; done(box.textContent, it.answer); };
      } else {
        view.querySelectorAll('.cd-opts [data-k]').forEach(b => { b.onclick = () => { view.querySelectorAll('.cd-opts [data-k]').forEach(x => { x.disabled = true; x.classList.toggle('good', +x.dataset.k === it.answer); }); b.classList.add(+b.dataset.k === it.answer ? 'good' : 'bad'); done(+b.dataset.k, it.options[it.answer]); }; });
      }
      next.onclick = () => { if (++i < tot) step(); else finish(); };
    };
    const finish = async () => {
      const r = C.grade(items, ans), entry = { at, lv, form: f, ok: r.ok, score: r.score };
      await save(entry);
      try { navigator.sendBeacon('/api/hit', JSON.stringify({ t: 'q', ev: 'cando_done_' + lv })); } catch (e) { /* bỏ qua */ }
      view.innerHTML = `<div class="cd-wrap">${head(t('Kết quả Can-do tháng này'))}<div class="card"><div class="row between"><b class="cd-score">${r.score}/10</b><span class="chip">${esc(lv)}</span></div>
        ${r.ok.length ? `<p>${esc(t('Bạn đã làm được:'))}</p>${candoList(pack, r.ok)}` : ''}<p>${esc(note(pack, lv, r.score, at))}</p>
        ${r.bad.length ? `<p class="small muted">${esc(t('{n} câu sai đã vào sổ lỗi để ôn lại.', { n: r.bad.length }))}</p>` : ''}${certBtn(entry)}
        <a class="btn primary block" href="#/cando">${esc(t('Xong'))}</a><a class="btn block" href="#/mistakes">${esc(t('Ôn câu sai'))}</a></div></div>`;
      bindCert(entry, pack);
    };
    step();
  }

  routes.cando = App.guard(async function (arg) { const view = document.getElementById('view'); return arg === 'go' ? run(view) : hub(view); });
})();
