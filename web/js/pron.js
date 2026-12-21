/* Thư viện phát âm (kiểu ELSA): bảng 44 âm IPA, khẩu hình, cặp từ dễ nhầm (nghe – chọn), luyện nói có chấm điểm,
 * chuyên đề cho người Việt: âm cuối, -ed/-s, trọng âm, ngữ điệu, nối âm. */
(function () {
  const { $, $$, esc, speak, tts, shuffle } = UI;
  const App = window.App;
  const { state, routes } = App;
  const view = App.view;
  const P = () => window.PRON || [];
  const GROUPS = [
    { id: 'vowels', name: 'Nguyên âm đơn', desc: '12 nguyên âm – phân biệt âm dài/ngắn (ship – sheep)' },
    { id: 'diphthongs', name: 'Nguyên âm đôi', desc: '8 nguyên âm đôi – trượt từ âm này sang âm kia' },
    { id: 'consonants', name: 'Phụ âm', desc: '24 phụ âm – vô thanh/hữu thanh, vị trí cấu âm' },
    { id: 'vn', name: 'Sửa lỗi người Việt', desc: 'Âm cuối, đuôi -ed/-s, /θ ð/, /ʃ s/, cụm phụ âm' },
    { id: 'stress', name: 'Trọng âm & ngữ điệu', desc: 'Trọng âm từ, câu, ngữ điệu, nối âm – điểm Pronunciation band 7+' },
  ];
  const done = () => state.game.pronDone || {};
  const accent = () => state.settings.accent;
  const RHYTHM = ['weak-forms', 'word-stress', 'stress-shift', 'connected-speech', 'chunking', 'intonation'];

  // Khung Stitch v2 pron-hub (brand/stitch/v2/bind/pron-hub.json): d = dữ liệu thật; nhóm lưới (nguyên âm/phụ âm) và nhóm hàng (lỗi người Việt, trọng âm) cùng một danh sách d.groups
  const ICON = { vn: 'tips_and_updates', stress: 'graphic_eq' };
  const CHART = ['vowels', 'diphthongs', 'consonants'];
  const L = (x, k) => (window.I18N && I18N.lang() === 'en' && x[k + 'En']) || x[k]; // giao diện English: chuyên đề có sẵn bản tiếng Anh (titleEn/howEn) thì dùng, khỏi lộ tiếng Việt
  routes.pron = function (id) {
    if (id) return lesson(decodeURIComponent(id));
    const d = done(), all = P(), nx = all.find(x => d[x.id] == null), n = Object.keys(d).length, href = x => '#/pron/' + encodeURIComponent(x.id), word = x => (x.words || []).slice(0, 3).map(v => v.w).filter(Boolean).sort((a, b) => a.length - b.length)[0] || '';
    const groups = GROUPS.map(gr => {
      const ls = all.filter(x => x.group === gr.id);
      if (!ls.length) return null;
      const chart = CHART.includes(gr.id);
      return { v: !chart ? 'rows' : gr.id === 'consonants' ? 'c5' : 'v4', name: t(gr.name), desc: t(gr.desc), note: t('Viền nét đứt = phụ âm vô thanh'), count: `${ls.filter(x => d[x.id]).length}/${ls.length}`,
        items: ls.map(x => chart ? { id: x.id, href: href(x), ipa: x.ipa, w: word(x), done: d[x.id] || 0, next: x === nx, unv: !!(x.mouth && x.mouth.voiced === false), label: `${x.ipa} · ${word(x)}${d[x.id] ? ' · ' + t('Đã xong') + ' ' + d[x.id] + '%' : x === nx ? ' · ' + t('Âm tiếp theo') : ''}` }
          : { id: x.id, href: href(x), icon: ICON[x.group] || 'graphic_eq', title: L(x, 'title'), done: d[x.id] || 0, sub: `${d[x.id] ? '✓ ' + d[x.id] + '% · ' : ''}${(L(x, 'how') || '').slice(0, 110)}${(L(x, 'how') || '').length > 110 ? '…' : ''}`, end: d[x.id] ? 'check_circle' : 'chevron_right' }) };
    }).filter(Boolean);
    ST2.mount(view, 'pron-hub', {
      back: '#/skills', backL: t('Quay lại'), title: t('Thư viện phát âm'), intro: t('Luyện như ELSA: học khẩu hình từng âm IPA, nghe – phân biệt cặp từ dễ nhầm, nói và được chấm điểm, rồi sửa các lỗi người Việt hay mắc.'),
      count: `${n}/${all.length}`, pct: all.length ? n / all.length * 100 : 0, doneL: t('Đã xong'), groups, next: nx, nextHref: nx ? href(nx) : '#/pron',
      nextL: nx ? t('Âm tiếp theo') : t('Đã xong'), nextS: nx ? (nx.ipa ? `${nx.ipa} · ${(nx.words[0] || {}).w || ''}` : L(nx, 'title')) : `${n}/${all.length}`, cta: nx ? `${t('Học tiếp')}: ${nx.ipa || nx.title}` : '',
      teacher: Chars.slot('ama', { pose: nx ? 'point' : 'cheer', size: 'xs', lazy: false }),
      empty: all.length ? '' : `<div class="rounded-2xl border-2 p-4 text-center"><p>${t('Đang cập nhật bài học…')}</p></div>`,
    }, null);
    const dc = typeof document !== 'undefined' && document.body; if (dc) dc.classList.remove('st', 'v2on'); // khung chung inner: giữ thanh trên (Back) + thanh 5 tab + lề #view của app (như tab Từ vựng)
  };

  // Hình khẩu hình đơn giản (SVG) cho nguyên âm – số liệu từ mouth (scripts/pron/features.mjs là bảng chuẩn); nguyên âm đôi: điểm đầu → điểm cuối
  const lipsVi = k => ({ spread: t('môi hơi kéo sang hai bên'), neutral: t('môi tự nhiên'), round: t('môi tròn') })[k] || '';
  const jawVi = k => ({ close: t('hàm gần khép'), 'near-close': t('hàm hé'), mid: t('hàm mở vừa'), 'open-mid': t('hàm mở khá rộng'), open: t('hàm mở rộng') })[k] || '';
  function mouthSvg(m) {
    if (!m || !m.lips || !m.jaw) return '';
    const open = { close: 4, 'near-close': 8, mid: 14, 'open-mid': 20, open: 28 }[m.jaw] || 14;
    const wide = { spread: 70, neutral: 56, round: 34 }[m.lips] || 56;
    const tx = { front: 90, 'near-front': 94, central: 100, 'near-back': 106, back: 110 }[m.back] || 100;
    const ty = 108 - ({ close: 14, 'near-close': 12, mid: 8, 'open-mid': 5, open: 2 }[m.jaw] || 8);
    const cap = x => `${lipsVi(x.lips)} · ${jawVi(x.jaw)}`;
    // Chú thích nằm DƯỚI hình tròn (đáy tròn y = 154), không đè lên mép
    const lines = m.to ? [cap(m), '→ ' + cap(m.to)] : [cap(m)];
    return `<svg viewBox="0 0 200 ${162 + lines.length * 14}" class="mouth" role="img" aria-label="${t('Khẩu hình')}">
      <circle cx="100" cy="80" r="74" fill="var(--surface-2)"/>
      <ellipse cx="100" cy="98" rx="${wide / 2 + 10}" ry="${open / 2 + 12}" fill="#f9a8b8"/>
      <ellipse cx="100" cy="98" rx="${wide / 2}" ry="${open / 2 + 2}" fill="#7f1d1d"/>
      <ellipse cx="${tx}" cy="${ty + open / 3}" rx="18" ry="6" fill="#fb7185" opacity=".9"/>
      ${lines.map((l, i) => `<text x="100" y="${170 + i * 14}" text-anchor="middle" class="tl-ax">${esc(l)}</text>`).join('')}</svg>`;
  }
  // Ảnh mặt cắt khoang miệng 44 âm (owner giao 13/12): WebP 480 px ở kho media (kind img → lexkite-media-4), gốc 1024 px ở lexkite-native-snapshots/pron-mouth. Không vào repo chính (size-guard); tải lười, lỗi → hình vẽ bằng mã.
  // Số thứ tự theo bản prompt gốc (khác thứ tự sounds.js ở aʊ/əʊ và h/tʃ/dʒ) → tra theo id âm.
  const MOUTH_NN = { 'iː': 1, 'ɪ': 2, e: 3, 'æ': 4, 'ɑː': 5, 'ɒ': 6, 'ɔː': 7, 'ʊ': 8, 'uː': 9, 'ʌ': 10, 'ɜː': 11, 'ə': 12, 'eɪ': 13, 'aɪ': 14, 'ɔɪ': 15, 'aʊ': 16, 'əʊ': 17, 'ɪə': 18, 'eə': 19, 'ʊə': 20, p: 21, b: 22, t: 23, d: 24, k: 25, 'ɡ': 26, f: 27, v: 28, 'θ': 29, 'ð': 30, s: 31, z: 32, 'ʃ': 33, 'ʒ': 34, h: 35, 'tʃ': 36, 'dʒ': 37, m: 38, n: 39, 'ŋ': 40, l: 41, r: 42, w: 43, j: 44 };
  const MOUTH_CDN = 'https://lexkiteapp.github.io/lexkite-media-4/pron/mouth/';
  const mouthPic = (x, m) => {
    const n = MOUTH_NN[x.id], fb = mouthSvg(m) || `<div style="font-size:3.5rem">${x.emoji}</div>`;
    return n ? `<div class="mouth-pic" data-fb="${esc(fb)}"><img class="mouth-img" style="display:block;width:100%;max-width:220px;height:auto;margin:0 auto;border-radius:16px;background:#fcf3e8" src="${MOUTH_CDN}${String(n).padStart(2, '0')}.webp" width="480" height="480" loading="lazy" decoding="async" alt="${esc(t('Khẩu hình') + ' ' + x.ipa)}"></div>` : fb;
  };
  const mouthFallback = root => $$('.mouth-pic img', root).forEach(im => { const f = () => { const b = im.parentNode; if (b && b.dataset.fb != null) b.outerHTML = b.dataset.fb; }; im.addEventListener('error', f, { once: true }); if (im.complete && !im.naturalWidth) f(); });
  const placeVi = k => ({ lips: t('hai môi'), teeth: t('môi – răng'), 'tongue-teeth': t('lưỡi – răng'), ridge: t('lợi trên'), 'post-ridge': t('sau lợi'), palate: t('vòm miệng'), back: t('cuống lưỡi'), throat: t('thanh hầu'), 'lips-back': t('môi + ngạc mềm') })[k];
  const mannerVi = (k, lat) => lat ? t('âm tiếp cận bên') : ({ stop: t('âm tắc'), fricative: t('âm xát'), affricate: t('âm tắc – xát'), nasal: t('âm mũi'), approximant: t('âm tiếp cận') })[k];

  function lesson(id) {
    const all = P(), i = all.findIndex(x => x.id === id), x = all[i];
    if (!x) return routes.pron();
    const m = x.mouth || {};
    const next = all[i + 1], prev = all[i - 1];
    let scores = {};
    App.cleanup = () => UI.stopRecognize();
    view.innerHTML = `
      <a href="#/pron" class="small">← ${t('Thư viện phát âm')}</a>
      <div class="grid" style="grid-template-columns:minmax(0,1fr) 220px;align-items:center;margin:.7rem 0 1rem" id="pHead">
        <div class="card hero-main" style="min-height:100%">
          <div class="row nowrap"><div class="ipa-big">${esc(x.ipa)}</div><div><h1 style="margin:0;color:#fff">${esc(L(x, 'title'))}</h1>
            <div class="row" style="margin-top:.4rem">${m.voiced != null ? `<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${m.voiced ? t('hữu thanh (rung cổ)') : t('vô thanh (không rung)')}</span>` : ''}${m.long && !m.to ? `<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${t('âm dài ː')}</span>` : ''}${m.to ? `<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${t('nguyên âm đôi')}</span>` : ''}${m.place ? `<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${placeVi(m.place) || m.place}</span><span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${mannerVi(m.manner, m.lateral) || m.manner || ''}</span>${m.aspirated ? `<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${t('bật hơi đầu từ')}</span>` : ''}` : ''}</div></div></div>
          <p style="margin:.8rem 0 0;opacity:.95">${esc(L(x, 'how'))}</p>
        </div>
        <div class="card" style="text-align:center">${mouthPic(x, m)}</div>
      </div>
      ${x.rules ? `<div class="card"><h3>📋 ${t('Quy tắc')}</h3><div class="grid g3">${x.rules.map(r => `<div class="sortbox"><b style="font-size:1.2rem">${esc(r.label)}</b><div class="small muted">${esc(r.when)}</div><div class="row center" style="margin-top:.4rem">${(r.ex || []).map(w => `<button class="chip" data-speak="${esc(w)}" style="border:0;cursor:pointer">🔊 ${esc(w)}</button>`).join('')}</div></div>`).join('')}</div></div>` : ''}
      <div class="grid g2" style="margin-top:1rem">
        <div class="g-mistake"><b>🇻🇳 ${t('Lỗi hay gặp')}</b><div class="small" style="margin-top:.3rem">${esc(x.vn)}</div></div>
        <div class="g-tip">💡 ${esc(L(x, 'tip'))}</div>
      </div>

      <div class="card" style="margin-top:1rem"><div class="row between"><h3 style="margin:0">🗣️ ${t('Luyện từ ({n})', { n: x.words.length })}</h3><span class="small muted">${t('Bấm 🔊 nghe mẫu → 🎙️ nói → xem điểm')}</span><button class="btn sm ghost" id="pNoS" data-lk-skip>${t('Bỏ qua')}</button></div>
        <div id="wList">${x.words.map((w, k) => `<div class="prow" data-k="${k}">
          <div class="grow"><b style="font-size:1.1rem">${esc(w.w)}</b> <span class="ipa">${esc(w.ipa)}</span>${w.note ? ` <span class="chip">${esc(w.note)}</span>` : ''}</div>
          <button class="icon-btn sm" data-speak="${esc(w.w)}">🔊</button><button class="icon-btn sm" data-slow="${esc(w.w)}">🐢</button>
          <button class="icon-btn sm pmic" data-k="${k}" title="${t('Nói & chấm điểm')}">🎙️</button><span class="pscore" data-s="${k}"></span></div>`).join('')}</div>
        <div class="small muted" id="pHint" style="margin-top:.5rem"></div></div>

      ${window.PronPairs && PronPairs.forSkill(x.id).length ? `<div class="card" style="margin-top:1rem" id="sayIt"></div>` : ''}
      ${window.PronRhythm && RHYTHM.includes(x.id) ? `<div class="card" style="margin-top:1rem" id="pRhythm"></div>` : ''}

      ${(x.pairs || []).length ? `<div class="card" style="margin-top:1rem"><h3>👂 ${t('Nghe & phân biệt cặp từ')}</h3><p class="small muted">${t('Nghe một từ trong cặp rồi chọn đúng từ bạn nghe được. Luyện tai trước, miệng sẽ chuẩn theo.')}</p>
        <div class="row">${x.pairs.map(p => `<span class="chip">${esc(p[0])} ↔ ${esc(p[1])}</span>`).join('')}</div>
        <div id="pairGame" style="margin-top:.8rem"><button class="btn primary" id="startPairs">▶️ ${t('Bắt đầu ({n} lượt)', { n: 8 })}</button></div></div>` : ''}

      ${(x.sentences || []).length ? `<div class="card" style="margin-top:1rem"><h3>📢 ${t('Luyện câu')}</h3>${x.sentences.map((s, k) => `<div class="prow"><div class="grow">${esc(s)}</div>
        <button class="icon-btn sm" data-speak-text="${esc(s.replace(/[↗↘‿]|\s\/\s/g, ' ').replace(/\s+/g, ' ').trim())}">🔊</button><button class="icon-btn sm smic" data-k="${k}" aria-label="${t('Nói')}">🎙️</button><span class="pscore" data-ss="${k}"></span></div>`).join('')}</div>` : ''}

      ${(x.quiz || []).length ? `<div class="card" style="margin-top:1rem"><h3>✏️ ${t('Kiểm tra nhanh')}</h3>${x.quiz.map((q, k) => `<div class="q-item" data-q="${k}"><b>${k + 1}. ${esc(q.q)}</b><div class="opts">${q.options.map((o, j) => `<button data-v="${j}">${esc(o)}</button>`).join('')}</div><div class="small" data-explain hidden></div></div>`).join('')}</div>` : ''}

      <div id="pDone" style="margin-top:1rem"></div>
      <div class="row center" style="margin-top:1rem"><button class="btn primary" id="pFin" data-lk-primary>${t('Xong')}</button></div>
      <div class="row between" style="margin-top:1rem">${prev ? `<a class="btn" href="#/pron/${encodeURIComponent(prev.id)}">← ${esc(prev.ipa)}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/pron/${encodeURIComponent(next.id)}">${esc(next.ipa)} →</a>` : `<a class="btn primary" href="#/pron">${t('Về thư viện')}</a>`}</div>`;
    if (innerWidth < 700) $('#pHead').style.gridTemplateColumns = '1fr';
    App.bindCommon();
    mouthFallback(view);
    $$('[data-slow]').forEach(b => b.onclick = () => tts(b.dataset.slow, accent(), 0.55));
    // Tự đọc từ đầu sau 300 ms – HỦY khi người học đã chạm/bấm phím trước đó: nếu không, nó chen vào giọng mẫu của nút vừa bấm (Shadowing…) làm onEnd không bao giờ chạy → kẹt 'Nghe mẫu…'
    const auto = setTimeout(() => speak(x.words[0].w, accent()), 300), noAuto = () => clearTimeout(auto);
    view.addEventListener('pointerdown', noAuto, { once: true, capture: true }); view.addEventListener('keydown', noAuto, { once: true, capture: true });

    const save = async () => {
      const vals = Object.values(scores);
      if (vals.length < Math.min(5, x.words.length)) return;
      const pct = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      state.game = await Game.mutate(g => { g.pronDone = { ...(g.pronDone || {}), [x.id]: Math.max(pct, (g.pronDone || {})[x.id] || 0) }; });
    };
    // Xong bài (Enter): lưu điểm đã nói, hiện màn kết + bước tiếp. "Bỏ qua" = không nói được lúc này → bài vào Sổ lỗi sai, chuyển sang phần nghe
    const pFin = $('#pFin'); if (pFin) pFin.onclick = () => {
      save(); $('#pFin').disabled = true;
      $('#pDone').innerHTML = `<div class="feedback ok" style="position:static" data-lesson-done><b>${t('Tuyệt vời!')}</b></div>`;
      App.lazy('nxs').then(() => NextStep.render($('#pDone .feedback'), 'speak', x.id)).catch(() => {});
      $('#pDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    const pNoS = $('#pNoS'); if (pNoS) pNoS.onclick = () => {
      App.skipReview && App.skipReview('vocab', x.ipa + ' · ' + x.title, 'pron/' + x.id);
      const pg = $('#startPairs'); if (pg) { pg.scrollIntoView({ behavior: 'smooth', block: 'center' }); pg.focus(); }
    };
    const mic = (btn, target, out, onScore) => {
      btn.onclick = () => {
        btn.classList.add('rec');
        UI.recognize(target.replace(/[↗↘‿]|\s\/\s/g, ' ').replace(/\s+/g, ' ').trim(), accent(), {
          result: ({ score, heard, audio }) => {
            const c = score >= 85 ? 'var(--good)' : score >= 65 ? 'var(--hard)' : 'var(--again)';
            out.innerHTML = `<b style="color:${c}">${score}</b>${audio ? ` <button class="icon-btn sm" title="${t('Nghe lại giọng bạn')}">▶️</button>` : ''}`;
            out.title = t('Máy nghe: “{heard}”', { heard });
            const pb = out.querySelector('button'); if (pb) { const a = new Audio(audio); pb.onclick = () => a.play(); }
            score >= 85 ? Sfx.correct() : score < 65 && Sfx.wrong();
            $('#pHint').textContent = t('Máy nghe được: “{heard}”', { heard });
            onScore && onScore(score);
          },
          error: code => { $('#pHint').textContent = UI.recErrorText(code); },
          end: () => btn.classList.remove('rec'),
        });
      };
    };
    $$('.pmic').forEach(b => mic(b, x.words[+b.dataset.k].w, $(`[data-s="${b.dataset.k}"]`), s => { scores[b.dataset.k] = Math.max(scores[b.dataset.k] || 0, s); if (s >= Game.XPR.pass) App.reward({ spoken: 1, xp: Game.xpFor('say', { score: s }) }); save(); }));
    $$('.smic').forEach(b => mic(b, x.sentences[+b.dataset.k], $(`[data-ss="${b.dataset.k}"]`), s => { if (s >= 70) App.reward({ spoken: 2, xp: Game.xpFor('say', { score: s }) }); }));

    // Trò chơi nghe – phân biệt cặp từ
    const sp = $('#startPairs');
    // Luyện NÓI cặp từ (pron/sayit.js) – micro bị chặn → chuyển sang trò nghe ở trên
    if (window.PronRhythm && $('#pRhythm')) PronRhythm.mount($('#pRhythm'), x); // nhịp câu, dạng yếu, shadowing (pron/rhythm.js)
    if (window.PronSay) PronSay.mount($('#sayIt'), x, { fallback: () => { const pg = $('#pairGame'); if (pg) { pg.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (sp) sp.click(); } } });
    if (sp) sp.onclick = () => {
      const rounds = shuffle(Array.from({ length: 8 }, (_, k) => x.pairs[k % x.pairs.length])).map(p => ({ p, ans: Math.random() < .5 ? 0 : 1 }));
      let r = 0, ok = 0;
      const box = $('#pairGame');
      const step = () => {
        if (r >= rounds.length) {
          const pct = Math.round(ok / rounds.length * 100);
          box.innerHTML = `<div class="feedback ${pct >= 75 ? 'ok' : 'no'}" style="position:static" data-lesson-done><b>${t('Nghe đúng {ok}/{n}', { ok, n: rounds.length })}</b> – ${pct >= 75 ? t('tai bạn đã phân biệt tốt!') : t('nghe chậm lại từng cặp và thử lần nữa.')} <button class="btn sm" id="startPairs2">↺ ${t('Chơi lại')}</button></div>`;
          App.reward({ quizzes: 1, pron: 1, xp: Game.xpFor('set', { right: ok, total: rounds.length }) });
          $('#startPairs2').onclick = sp.onclick;
          Sfx.finish({ pct, xp: Game.xpFor('set', { right: ok, total: rounds.length }), good: 75, el: box });
          return;
        }
        const { p, ans } = rounds[r];
        box.innerHTML = `<div class="row"><button class="btn" id="replay">🔊 ${t('Nghe lại ({i}/{n})', { i: r + 1, n: rounds.length })}</button></div>
          <div class="options two" style="margin-top:.6rem">${p.map((w, k) => `<button class="option" data-k="${k}">${esc(w)}</button>`).join('')}</div>`;
        const play = () => tts(p[ans], accent(), 0.85);
        $('#replay').onclick = play; setTimeout(play, 200);
        $$('#pairGame .option').forEach(b => b.onclick = () => {
          const right = +b.dataset.k === ans;
          b.classList.add(right ? 'right' : 'wrong'); if (!right) $$('#pairGame .option')[ans].classList.add('right');
          right ? (ok++, Sfx.correct()) : Sfx.wrong();
          r++; setTimeout(step, 900);
        });
      };
      step();
    };

    // Kiểm tra nhanh (chuyên đề)
    let qa = 0, qr = 0;
    $$('.q-item').forEach(item => $$('.opts button', item).forEach(btn => btn.onclick = async () => {
      if (item.dataset.locked) return; item.dataset.locked = 1;
      const q = x.quiz[+item.dataset.q], okk = +btn.dataset.v === q.answer;
      qa++; if (okk) qr++;
      $$('.opts button', item).forEach(b2 => { if (+b2.dataset.v === q.answer) b2.classList.add('right'); });
      if (!okk) btn.classList.add('wrong');
      Sfx.answer(okk);
      const ex = $('[data-explain]', item); ex.hidden = false; ex.innerHTML = `${okk ? '✅' : '❌'} ${esc(q.explain)}`;
      if (qa === x.quiz.length) {
        const pct = Math.round(qr / qa * 100);
        await App.reward({ quizzes: 1, pron: 1, perfect: pct === 100 ? 1 : 0, xp: Game.xpFor('set', { right: qr, total: qa, mode: 'type' }) });
        state.game = await Game.mutate(g => { g.pronDone = { ...(g.pronDone || {}), [x.id]: Math.max(pct, (g.pronDone || {})[x.id] || 0) }; });
        Sfx.finish({ pct, xp: Game.xpFor('set', { right: qr, total: qa, mode: 'type' }), el: item.parentNode });
      }
    }));
  }
})();
