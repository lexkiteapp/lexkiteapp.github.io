/* ⚡ Học từ siêu tốc (#/vocab?fast=1, docs/specs/lesson-types-more.md): 10 từ có ảnh đúng nghĩa → ảnh + giọng mẫu → nói lại (bỏ qua được) → chọn đúng tranh trong 4 → tổng kết, đưa vào lịch ôn FSRS (hạn ≥ sáng mai).
 * Gói lười 'turbo' (sau 'words', 'voice', 'vimg'). Dùng lại UI.speak / UI.recognize / VImg / Cards / Core.SRS – không TTS/SRS mới.
 * Cờ + công tắc tắt nằm ở lối vào (js/vocab-hub.js): cfg turbo='0' tắt khẩn · lk.turbo / ?turbo=0|1 ép máy. */
(function (g) {
  const App = g.App, { state } = App;
  const N = 10, MASTERED = 21, BATCH = 24, POOL = 24, LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const nrm = s => String(s || '').toLowerCase().trim();
  const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const level = () => { const p = (state.settings || {}).placement, c = p && (p.vCefr || p.gCefr); return Math.max(0, LV.indexOf(String(c || 'A2').toUpperCase().slice(0, 2))); };
  const tomorrow = now => { const d = new Date(now); d.setHours(4, 0, 0, 0); return d.getTime() + (d.getTime() <= now ? 864e5 : 0); };

  /** Thứ tự chọn (thuần): bỏ từ đã thuộc; đúng bậc/bậc trên trước, rồi bậc dưới, rồi cao hơn; trong cùng bậc từ chưa có thẻ trước. */
  function order(words, cards, lv, rnd = Math.random) {
    const seen = new Set(), tier = w => { const d = LV.indexOf(w.level) - lv; return d === 0 || d === 1 ? 0 : d < 0 ? 1 : 2; };
    return shuffle(words, rnd).filter(w => { const k = nrm(w.word), c = cards[k]; if (seen.has(k) || (c && c.srs && c.srs.interval >= MASTERED)) return false; seen.add(k); return true; })
      .sort((a, b) => tier(a) - tier(b) || (cards[nrm(a.word)] ? 1 : 0) - (cards[nrm(b.word)] ? 1 : 0));
  }
  /** 4 lựa chọn: đáp án + 3 từ có ảnh, khác nghĩa, ưu tiên cùng loại từ (thuần). */
  function choices(target, pool, meanOf, rnd = Math.random) {
    const mean = nrm(meanOf(target)), used = new Set([nrm(target.word)]), out = [target];
    for (const w of shuffle(pool, rnd).sort((a, b) => (b.pos === target.pos) - (a.pos === target.pos))) {
      if (out.length === 4) break;
      if (used.has(nrm(w.word)) || (mean && nrm(meanOf(w)) === mean) || (g.Distract && g.Distract.nearSynonym(target, w, meanOf))) continue;
      used.add(nrm(w.word)); out.push(w);
    }
    return out.length === 4 ? shuffle(out, rnd) : [];
  }
  /** Đưa một từ vào lịch ôn: chỉ thẻ mới hoặc đến hạn được chấm (sai → Quên, đúng → Nhớ); hạn ≥ sáng mai. */
  async function schedule(w, ok, now = Date.now()) {
    const k = nrm(w.word), { SRS, Cards } = g.Core;
    let c = state.cards[k]; const fresh = !c;
    if (fresh) c = await App.addWord(w, null, { silent: true });
    if (!c || !c.srs) return false;
    if (!fresh && (c.srs.due > now || c.srs.interval >= MASTERED)) return false;
    c.srs = SRS.review(c.srs, ok ? 2 : 0, now); c.srs.due = Math.max(c.srs.due, tomorrow(now));
    SRS.log(c, ok ? 2 : 0); state.cards[k] = c; await Cards.update(c); return true;
  }

  // ảnh của thẻ đang hiện tải ngay (eager); ô ảnh cỡ cố định do VImg dựng (không nhảy bố cục)
  const pic = (w, size) => g.VImg.slot(w.word, w.pos, App.meanOf(w), size).replace('loading="lazy"', 'loading="eager"');
  /** Tải trước ảnh của ĐÚNG thẻ kế tiếp: dựng <picture> rời (trình duyệt tự chọn AVIF/WebP như lúc hiện, không tải đúp). */
  const preload = w => { if (!w) return null; const d = document.createElement('div'); d.innerHTML = pic(w, 280); return d; };
  /** Nạp chỉ mục ảnh theo đợt, dừng khi đủ nhóm (không tải mọi mảnh). */
  async function withPics(V, cand, enough = POOL) {
    const out = [];
    for (let i = 0; i < cand.length && out.length < enough; i += BATCH) {
      const part = cand.slice(i, i + BATCH); await V.ready(part.map(w => [w.word, w.pos]));
      out.push(...part.filter(w => V.has(w.word, w.pos) && pic(w, 128)));
    }
    return out;
  }
  const speak = word => UI.speak(word, state.settings && state.settings.accent);

  async function run() {
    const view = App.view, tok = App.routeToken(), esc = UI.esc, ic = n => UI.icon(n);
    const stale = () => App.routeStale(tok);
    const fail = () => { view.innerHTML = `<div class="study-wrap"><div class="card empty"><p>${t('Chưa đủ từ có ảnh – thử lại sau.')}</p><a class="btn primary" href="#/vocab">${t('Từ vựng')}</a></div></div>`; };
    const V = g.VImg; if (!V) return fail();
    V.forced = true; // màn này cần ảnh: bật trong phiên dù ngoài nhóm bật dần (lk.vimg=0 / cfg false / tiết kiệm dữ liệu vẫn tắt)
    const lv = level(), all = App.allWords().filter(w => w.word && w.pos && App.meanOf(w));
    const pool = await withPics(V, order(all, state.cards, lv).slice(0, 144));
    if (stale()) return;
    const list = pool.slice(0, N);
    if (list.length < 4 || pool.length < 4) return fail();
    const t0 = Date.now(), res = [];
    let i = 0, ctl = null, next = null;
    const stop = () => { if (ctl) { ctl.stop(); ctl = null; } };
    // điện thoại: màn thẻ cao đúng phần còn lại để cụm nút neo đáy, ngay trên thanh tab
    const fit = () => { const w = view.querySelector('.study-wrap'); if (!w || !matchMedia('(max-width: 1023px)').matches) return; const nav = document.getElementById('bnav'), pad = Math.max(parseFloat(getComputedStyle(view).paddingBottom) || 0, ((nav && nav.offsetHeight) || 0) + 12);
      w.style.minHeight = `${Math.max(0, innerHeight - w.getBoundingClientRect().top - scrollY - pad)}px`; };
    const head = () => `<div class="study-top"><a class="icon-btn" href="#/vocab" aria-label="${t('Đóng')}">✕</a><div class="progress"><i style="width:${i / list.length * 100}%"></i></div><span class="small muted">${i + 1}/${list.length}</span></div>`;

    const show = () => {
      const w = list[i]; let done = false;
      UI.clearRecs(); // bản ghi giọng chỉ ở bộ nhớ, bỏ khi sang từ mới
      view.innerHTML = `<div class="study-wrap" data-turbo="show" style="display:flex;flex-direction:column">${head()}<div class="card q-card" style="text-align:center">${pic(w, 280)}
        <div lang="en" style="font-size:2rem;font-weight:800;margin-top:.5rem">${esc(w.word)}</div><div class="ipa" lang="en">${esc(w.ipa || '')}</div><div class="muted">${esc(App.meanOf(w))}</div></div>
        <div id="fb" role="status" aria-live="polite" style="text-align:center;margin-top:12px"></div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;padding-top:12px"><button class="btn" data-play style="min-height:48px">${ic('volume-2')} ${t('Nghe mẫu')}</button><button class="btn primary" data-mic style="min-height:56px">${ic('mic')} ${t('Nói lại từ này')}</button><button class="btn ghost" data-skip style="min-height:44px">${t('Bỏ qua phần nói')}</button></div></div>`;
      fit();
      speak(w.word); next = preload(list[i + 1]);
      const fb = view.querySelector('#fb'), go = () => { if (done) return; done = true; stop(); pickStage(); };
      view.querySelector('[data-play]').onclick = () => speak(w.word);
      view.querySelector('[data-skip]').onclick = go;
      view.querySelector('[data-mic]').onclick = e => {
        const btn = e.currentTarget; stop(); btn.disabled = true; fb.textContent = t('Đang nghe…');
        ctl = UI.recognize(w.word, 'en-US', {
          result: r => {
            if (done || stale()) return;
            fb.innerHTML = `<div class="card ${r.score >= 60 ? 'ok' : 'no'}"><p>${t('Máy nghe được: {heard} ({score}%)', { heard: esc(r.heard || '…'), score: r.score })}</p><div class="row" style="justify-content:center;gap:.5rem">
              <button class="btn sm" data-m>${ic('volume-2')} ${t('Nghe mẫu')}</button>${r.audio ? `<button class="btn sm" data-me>${ic('mic')} ${t('Nghe giọng bạn')}</button>` : ''}<button class="btn sm primary" data-next>${t('Tiếp tục')}</button></div></div>`;
            fb.querySelector('[data-m]').onclick = () => speak(w.word);
            const me = fb.querySelector('[data-me]'); if (me) me.onclick = () => { UI.stopSpeak(); new Audio(r.audio).play().catch(() => {}); };
            fb.querySelector('[data-next]').onclick = go;
          },
          error: () => { if (!done) fb.textContent = t('Chưa nghe được – thử lại hoặc bỏ qua.'); },
          end: () => { btn.disabled = false; },
        });
        if (!ctl) { btn.disabled = false; }
      };
    };

    const pickStage = () => {
      if (stale()) return;
      const w = list[i], opts = choices(w, pool, App.meanOf);
      if (!opts.length) { res.push({ w, ok: true }); return advance(); }
      let picked = false;
      view.innerHTML = `<div class="study-wrap" data-turbo="pick">${head()}<div class="card q-card" style="text-align:center"><div class="tiny muted">${t('Chọn đúng tranh')}</div><div lang="en" style="font-size:1.8rem;font-weight:800">${esc(w.word)}</div><button class="btn sm" data-play>${ic('volume-2')} ${t('Nghe mẫu')}</button></div>
        <div class="options" style="grid-template-columns:1fr 1fr">${opts.map((o, k) => `<button class="option" data-k="${k}" aria-label="${k + 1}" style="justify-content:center">${pic(o, 128)}</button>`).join('')}</div><div id="fb" role="status" aria-live="polite"></div></div>`;
      speak(w.word);
      view.querySelector('[data-play]').onclick = () => speak(w.word);
      view.querySelectorAll('.option').forEach(b => b.onclick = () => {
        if (picked) return; picked = true;
        const k = +b.dataset.k, ok = opts[k] === w; res.push({ w, ok });
        view.querySelectorAll('.option')[opts.indexOf(w)].classList.add('right'); if (!ok) b.classList.add('wrong');
        Sfx.answer(ok, { el: b, answer: w.word });
        view.querySelector('#fb').innerHTML = `<div class="card ${ok ? 'ok' : 'no'}" style="text-align:center"><p>${ok ? t('Chính xác!') : t('Chưa đúng · Đáp án: {answer}', { answer: esc(w.word) })}</p><button class="btn primary" data-next>${t('Tiếp tục')}</button></div>`;
        const nx = view.querySelector('[data-next]'); nx.onclick = advance; nx.focus();
      });
    };

    async function finish() {
      UI.clearRecs(); next = null;
      const secs = Math.round((Date.now() - t0) / 1000), right = res.filter(r => r.ok).length;
      for (const r of res) await schedule(r.w, r.ok).catch(() => false);
      if (window.Sync) Sync.schedule();
      if (stale()) return;
      App.reward({ quizzes: 1, xp: Game.xpFor('set', { right, total: res.length }) });
      view.innerHTML = `<div class="study-wrap" data-turbo="done"><div class="card empty celebrate"><div class="em">${ic('party-popper')}</div><h2>${t('Bạn đã học {n} từ trong {time}', { n: res.length, time: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` })}</h2>
        <p class="muted">${t('Đúng {ok}/{n} lượt chọn tranh', { ok: right, n: res.length })}</p><p>${t('Các từ này sẽ được ôn lại vào ngày mai.')}</p>
        <div style="display:flex;flex-direction:column;gap:12px;width:100%;margin-top:20px"><button class="btn primary" data-again style="min-height:52px">${t('Học thêm {n} từ', { n: N })}</button><a class="btn" href="#/vocab" style="min-height:48px">${t('Từ vựng')}</a></div></div></div>`;
      view.querySelector('[data-again]').onclick = run;
    }
    let ended = false; // finish() chờ lưu từng thẻ: bấm đúp "Tiếp tục" ở từ cuối không được thưởng 2 lần
    const advance = () => { if (ended) return; stop(); i++; if (i >= list.length) { ended = true; finish(); } else show(); };
    show();
  }

  g.Turbo = { N, run, withPics, order, choices, schedule, level, tomorrow };
})(typeof self !== 'undefined' ? self : this);
