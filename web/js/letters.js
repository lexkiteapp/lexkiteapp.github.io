/* IELTS General Training – Writing Task 1 (viết thư): chọn đề theo giọng văn, viết có đếm từ & đồng hồ,
 * tự kiểm lời chào/kết thư đúng giọng, đủ 3 ý, xem bài mẫu có chú thích, chấm AI (nếu có). Đề & bài mẫu: cpack/write/gt-letters.js */
(function () {
  const { $, $$, esc, toast } = UI;
  const App = window.App, { routes } = App, view = App.view, Store = Core.Store;
  const L = () => window.GT_LETTERS || [];
  const TONE = () => ({ formal: t('Trang trọng'), 'semi-formal': t('Bán trang trọng'), informal: t('Thân mật') });
  const TONE_TIP = () => ({
    formal: t('Không biết tên người nhận: Dear Sir or Madam → Yours faithfully. Biết tên: Dear Mr/Ms + họ → Yours sincerely. Không viết tắt, không dùng từ lóng.'),
    'semi-formal': t('Người quen nhưng không thân (hàng xóm, chủ nhà, đồng nghiệp): Dear Mr/Ms + họ → Kind regards / Best regards. Lịch sự nhưng tự nhiên.'),
    informal: t('Bạn bè, người thân: Dear/Hi + tên → Best wishes / Love / See you soon. Được dùng viết tắt (I\'m, can\'t) và câu cảm thán.'),
  });
  const wc = s => (s.trim().match(/[A-Za-z0-9'’-]+/g) || []).length;
  const tab = (k, label, cur, n) => `<a class="${k === cur ? 'on' : ''}" href="#/letters?tone=${k}" style="padding:.45rem .8rem;border-radius:10px;font-weight:700;text-decoration:none;color:inherit;${k === cur ? 'background:var(--surface);box-shadow:var(--shadow-sm)' : ''}">${label} <span class="tiny muted">${n}</span></a>`;

  routes.letters = App.guard(async function (arg, query) {
    // Stitch Kit (cờ ux1 + công tắc khẩn lv2_kill: window.LK_LV2 ở js/bundles.js; gói lười learnv2 = web/cpack/learn/letters.js): cùng dữ liệu + bộ gắn qua App.lettersKit; thiếu gói → bản cũ
    if (window.LK_LV2 && LK_LV2()) { if (App.lettersV2) return App.lettersV2(arg, query); if (!App.lettersTry) { App.lettersTry = 1; return App.need('learnv2').catch(() => 0).then(() => routes.letters(arg, query)); } }
    const w = App.W;
    if (arg) return practice(arg);
    let tone = (query && query.get && query.get('tone')) || 'all';
    if (tone !== 'all' && !TONE()[tone]) tone = 'all';
    const list = L().filter(x => tone === 'all' || x.tone === tone), drafts = await w(Store.get('letterDrafts', {}));
    view.innerHTML = `
      <div class="page-head"><div><h1>✉️ ${t('Viết thư – IELTS General Task 1')}</h1><p class="muted">${t('Viết thư ít nhất 150 từ trong 20 phút. Chọn đề theo giọng văn, viết có đếm từ, tự kiểm lời chào – kết thư và xem bài mẫu band 8 có chú thích.')}</p></div></div>
      <div class="tabs" style="display:inline-flex;flex-wrap:wrap;margin-bottom:1rem">${tab('all', t('Tất cả'), tone, L().length)}${Object.keys(TONE()).map(k => tab(k, TONE()[k], tone, L().filter(x => x.tone === k).length)).join('')}</div>
      ${tone !== 'all' ? `<div class="tip small" style="margin-bottom:1rem">💡 ${TONE_TIP()[tone]}</div>` : ''}
      <div class="grid auto">${list.map((x, i) => `<div class="card">
        <div class="row between"><span class="chip">${TONE()[x.tone] || ''}</span>${drafts[x.id] && drafts[x.id].trim() ? `<span class="chip ok">✍️ ${t('{n} từ', { n: wc(drafts[x.id]) })}</span>` : ''}</div>
        <h3 style="margin:.5rem 0 .2rem">${esc(x.titleVi ? (I18N.lang() === "vi" ? x.titleVi : t(x.titleVi)) : x.topic)}</h3><div class="small muted">${esc(x.situation.length > 140 ? x.situation.slice(0, 137) + '…' : x.situation)}</div>
        <div class="row" style="margin-top:.7rem"><a class="btn sm${i ? '' : ' primary'}" href="#/letters/${x.id}">✍️ ${t('Luyện viết')}</a><a class="btn sm" href="#/model/gt-${x.id}">📄 ${t('Bài mẫu')}</a></div></div>`).join('') || `<div class="card muted">${t('Đang cập nhật.')}</div>`}</div>`;
  });

  async function practice(id) {
    const w = App.W;
    const x = L().find(y => y.id === id);
    if (!x) return routes.letters();
    const drafts = await w(Store.get('letterDrafts', {}));
    view.innerHTML = `
      <a href="#/letters?tone=${x.tone}" class="small">← ${t('Tất cả đề viết thư')}</a>
      <div class="card" style="margin-top:.6rem">
        <div class="row between"><span class="chip lv">${TONE()[x.tone] || ''}</span><span class="chip">IELTS General · Task 1</span></div>
        <p style="font-weight:600;margin:.8rem 0 .4rem">${esc(x.situation)}</p>
        <p class="small" style="margin:.2rem 0">Write a letter to ${esc(x.to || 'the person')}. In your letter:</p>
        <ul style="margin:.2rem 0 .6rem;padding-inline-start:1.2rem">${x.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
        <p class="small muted" style="margin:0">Write at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: <b>${esc(x.open)}</b></p>
        <details style="margin-top:.6rem"><summary class="small"><b>💡 ${t('Giọng văn & lời chào – kết thư')}</b></summary><p class="small" style="margin:.4rem 0 0">${TONE_TIP()[x.tone] || ''}</p></details>
      </div>
      <div class="card">
        <textarea class="input" id="lt" rows="14" style="font-size:1rem;line-height:1.7" placeholder="${esc(x.open)}">${esc(drafts[id] || '')}</textarea>
        <div class="progress" role="progressbar" data-lt-bar aria-label="${t('Luyện viết')}" aria-valuemin="0" aria-valuemax="150" aria-valuenow="0" style="margin-top:.5rem"><i style="width:0%"></i></div>
        <div class="row between" style="margin-top:.5rem"><div class="row"><span class="chip" id="ltWc"></span><button class="btn sm" id="ltTimer">⏱ 20:00</button></div>
          <div class="row"><a class="btn sm" href="#/model/gt-${x.id}">📄 ${t('Xem bài mẫu')}</a><button class="btn sm primary" id="ltCheck" data-lk-primary>✅ ${t('Kiểm tra')}</button></div></div>
        <div id="ltRes" style="margin-top:.8rem"></div>
      </div>`;
    wire(x, id);
  }

  // Gắn đếm từ · lưu nháp · đồng hồ 20 phút · Kiểm tra (dùng chung bản cũ và bản Stitch – cùng id #lt/#ltWc/#ltTimer/#ltCheck/#ltRes)
  function wire(x, id) {
    const ta = $('#lt');
    App.lazy('nxs').catch(() => {}); // tải sẵn: màn kết có bước tiếp ngay khi bấm Kiểm tra
    let saveT = null, timer = null;
    const count = () => { const n = wc(ta.value); $('#ltWc').textContent = t('{n} từ', { n }); $('#ltWc').classList.toggle('ok', n >= 150); const b = $('[data-lt-bar]'); if (b && b.firstElementChild) { b.setAttribute('aria-valuenow', Math.min(n, 150)); b.firstElementChild.style.width = Math.min(100, Math.round(n / 1.5)) + '%'; } };
    ta.oninput = () => { count(); clearTimeout(saveT); saveT = setTimeout(async () => { const d = await Store.get('letterDrafts', {}); d[id] = ta.value; Store.set('letterDrafts', d); }, 600); };
    count();
    const tm = v => { const b = $('#ltTimer'); if (!b) return false; const d = b.querySelector('[data-tm]'); if (d) d.textContent = v; else b.textContent = '⏱ ' + v; b.setAttribute('aria-pressed', String(!!timer)); return true; }; // bản Stitch: icon riêng, chữ số ở [data-tm]
    $('#ltTimer').onclick = () => {
      if (timer) { clearInterval(timer); timer = null; tm('20:00'); return; }
      const end = Date.now() + 20 * 60e3;
      timer = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); if (!tm(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`)) return clearInterval(timer); if (!s) { clearInterval(timer); toast(t('Hết giờ!')); } }, 1000);
      tm('20:00');
    };
    $('#ltCheck').onclick = () => {
      const s = ta.value.trim(), n = wc(s), first = s.split('\n')[0] || '', low = s.toLowerCase();
      const closeWord = (x.close || '').toLowerCase().replace(/,$/, '');
      const contractions = (s.match(/\b\w+'(m|re|s|t|ll|ve|d)\b/gi) || []).length;
      const rows = [
        [n >= 150, n >= 150 ? t('Đủ độ dài: {n} từ.', { n }) : t('Mới {n} từ – cần ít nhất 150 từ.', { n })],
        [first.trim().toLowerCase().startsWith((x.open || '').toLowerCase().split(/\s+/)[0]), t('Lời chào nên mở đầu đúng như đề: “{o}”.', { o: x.open })],
        [!closeWord || low.includes(closeWord), t('Kết thư phù hợp giọng văn: “{c}”.', { c: x.close })],
        [(s.split(/\n\s*\n/).filter(p => p.trim()).length) >= 4, t('Chia đoạn rõ: lời chào – mục đích – 3 ý – kết thư (ít nhất 4 đoạn).')],
      ];
      if (x.tone === 'formal') rows.push([contractions === 0, contractions ? t('Thư trang trọng nên tránh viết tắt (có {n} chỗ như I\'m, can\'t).', { n: contractions }) : t('Không dùng viết tắt – đúng văn phong trang trọng.')]);
      $('#ltRes').innerHTML = `<div class="stack">${rows.map(([ok, msg]) => `<div class="small">${ok ? '✅' : '⚠️'} ${msg}</div>`).join('')}</div><div id="ltAi" style="margin-top:.8rem"></div>`;
      if (window.NextStep) NextStep.render($('#ltRes'), 'write');
      if (window.AI && n >= 50) AI.attach($('#ltAi'), () => ({ kind: 'task1', task: `IELTS General Training Task 1 letter (${x.tone}). ${x.situation} Bullet points: ${x.bullets.join('; ')}`, text: s }));
    };
  }
  App.lettersKit = { L, TONE, TONE_TIP, wc, wire, drafts: () => App.W(Store.get('letterDrafts', {})) };
})();
