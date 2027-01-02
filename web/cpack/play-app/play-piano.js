/* 🎹 Đàn trọng âm (gói lười ppn): chơi giai điệu của câu tiếng Anh – mỗi từ một phím: NHẤN (cao, to) hoặc YẾU (thấp, nhỏ).
 * Nguồn nhấn/yếu = PronCoach.plan (cùng nguồn bài Nhịp câu + game Nhịp điệu, không chép luật). Câu ưu tiên ví dụ của từ ĐẾN HẠN (PlayRhythm.core.pick).
 * Ngữ điệu: từ nhấn cuối hạ giọng (câu kể) hoặc lên giọng (câu hỏi Yes/No) → nghe cả câu thành giai điệu sau khi chơi xong.
 * SRS: từ đích đến hạn + cả câu đúng ≥ 90 % → Good (không đụng FSRS, sai không phạt). Âm: WebAudio dao động; có nút tắt; ✓/✕ chứ không chỉ màu.
 * Cờ: vb.flag.piano='0' / lk.cfg.v.piano='0'. Test: scripts/test/play-piano.mjs. */
(function (g) {
  const N_SENT = 5, MKEY = 'lk.rhythm.mute', BKEY = 'lk.piano.best', key = w => String(w || '').toLowerCase().trim();
  const AUX = /^(do|does|did|is|are|am|was|were|can|could|will|would|shall|should|may|might|must|have|has|had)$/i;
  const isQuestion = s => /\?\s*$/.test(s) && AUX.test(String(s).trim().split(/\s+/)[0]);
  /** Giai điệu: nhấn = E5, yếu = G4 (nhỏ, ngắn); từ cuối: câu kể hạ giọng (nhấn C5 / yếu F4), câu hỏi lên (G5 / C5). */
  function melody(plan, q) {
    const last = plan.length - 1;
    return plan.map((w, i) => {
      const end = i === last; let f = w.stress ? 659.25 : 392;
      if (end) f = w.stress ? (q ? 783.99 : 523.25) : (q ? 523.25 : 349.23);
      return { f, dur: w.stress ? 0.34 : 0.16, vel: w.stress ? 0.3 : 0.1 };
    });
  }
  /** answers[i] = true (nhấn) | false (yếu) | undefined → { words:['ok'|'bad'], hits, total, acc, missed:[từ nhấn bị chọn yếu] } */
  function judge(plan, answers) {
    const words = plan.map((w, i) => (answers[i] === !!w.stress ? 'ok' : 'bad')), hits = words.filter(x => x === 'ok').length;
    return { words, hits, total: plan.length, acc: plan.length ? Math.round(hits / plan.length * 100) : 0, missed: plan.filter((w, i) => w.stress && words[i] === 'bad').map(w => w.w) };
  }
  const srsGrade = (res, k) => (k >= 0 && res.words[k] === 'ok' && res.acc >= 90 ? 2 : null);
  const core = { isQuestion, melody, judge, srsGrade };
  const no = v => v === '0' || v === 0 || v === false || v === 'false';
  const on = () => { try { const f = g.localStorage.getItem('vb.flag.piano'); if (f === '0') return false; if (f === '1') return true; const c = JSON.parse(g.localStorage.getItem('lk.cfg') || '{}'); return !no(c.v && c.v.piano); } catch (e) { return true; } };

  const CSS = `
.pn { max-width: 560px; margin: 0 auto; }
.pn-top { display: flex; align-items: center; gap: .75rem; }
.pn-top .progress { flex: 1; }
.pn-bar { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin: .5rem 0; font-weight: 800; color: var(--heading); }
.pn-s { display: flex; flex-wrap: wrap; gap: .9rem .5rem; justify-content: center; margin: 1.1rem 0; direction: ltr; }
.pn-w { position: relative; display: inline-flex; flex-direction: column; align-items: center; min-width: 2.4rem; padding: .45rem .65rem .3rem; border-radius: .8rem; background: var(--surface-2); border: 2px solid transparent; font-size: 1.15rem; color: var(--heading); }
.pn-w i { font-style: normal; font-size: .8rem; min-height: .9rem; line-height: 1; font-weight: 900; }
.pn-w.cur { border-color: var(--primary); background: var(--primary-soft); }
.pn-w.cur::before { content: '▼'; position: absolute; top: -1rem; inset-inline-start: 50%; transform: translateX(-50%); font-size: .7rem; line-height: 1; color: var(--primary); }
.pn-w.ok { background: var(--good-soft); color: var(--good-text); border-color: var(--good-text); }
.pn-w.bad { background: var(--again-soft); color: var(--again-text); border-color: var(--again-text); border-style: dashed; }
.pn-w.play { transform: translateY(-4px); box-shadow: 0 4px 0 var(--ledge); }
.pn-cue { min-height: 1.6rem; text-align: center; font-weight: 700; }
.pn-keys { display: flex; gap: .6rem; align-items: flex-end; margin-top: .6rem; }
.pn-k { flex: 1; border-radius: .4rem .4rem 1rem 1rem; border: 2px solid var(--line); box-shadow: 0 4px 0 var(--ledge); font: inherit; font-weight: 900; font-size: 1.1rem; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; display: grid; place-items: end center; padding-bottom: .7rem; }
.pn-k.hi { min-height: 8.5rem; background: var(--surface); color: var(--heading); }
.pn-k.lo { min-height: 6rem; background: var(--surface-3); color: var(--heading); }
.pn-k:disabled { opacity: .55; cursor: default; }
.pn-k:active:not(:disabled), .pn-k.hit { transform: translateY(3px); box-shadow: 0 1px 0 var(--ledge); }
.pn-k:focus-visible, .pn-btn:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
.pn-k small { display: block; font-size: .7rem; font-weight: 700; color: var(--muted); }
.pn-btn { min-height: 2.75rem; min-width: 2.75rem; padding: 0 .9rem; border-radius: .9rem; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; font-weight: 800; box-shadow: 0 3px 0 var(--ledge); cursor: pointer; }
.pn-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .pn-w.play, .pn-k:active:not(:disabled), .pn-k.hit { transform: none; } }`;
  const css = () => { const d = g.document; if (d && !d.getElementById('pnCss')) { const s = d.createElement('style'); s.id = 'pnCss'; s.textContent = CSS; d.head.appendChild(s); } };

  function run(H, src) {
    const { Cards, SRS, Stats, endOfToday } = g.Core, App = g.App, { state } = App, view = App.view, { esc, speak } = g.UI, t = g.t, Coach = g.PronCoach, B = g.PlayBlitz.core, R = g.PlayRhythm.core;
    const { accent, emptySource, norm, pool, practiceDone } = H, hash0 = location.hash;
    if (!on()) { try { g.UI.toast(t('Chế độ khác')); } catch (e) { /* bỏ qua */ } location.hash = '#/practice'; return; }
    css();
    const list = (!src || src === 'deck' ? [...pool('due'), ...pool('weak'), ...pool('deck')] : pool(src)).filter(w => w && w.word && w.ex);
    const nSent = N_SENT + 2 * (g.GameAdapt ? g.GameAdapt.level('piano', 0.6, 0.9) : 0);   // dễ: 3 câu · thường: 5 · khó: 7 (độ khó thích ứng – cpack/game/adapt.js)
    const sents = R.pick(B.order(list.map(norm), state.cards, endOfToday(), Math.random), Coach, accent(), g.UI.WEAK, nSent, [...Coach.SENTENCES].sort(() => Math.random() - 0.5));
    if (sents.length < 3) return emptySource(src);
    let muted = false, best = 0; try { muted = g.localStorage.getItem(MKEY) === '1'; best = +g.localStorage.getItem(BKEY) || 0; } catch (e) { /* riêng tư */ }
    const reduce = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const S = { i: 0, hits: 0, total: 0, missed: [], plan: [], ans: [], k: 0, over: false, busy: false, timers: [], graded: new Set() };
    let ctx = null; const ac = () => { if (ctx) return ctx; try { ctx = new (g.AudioContext || g.webkitAudioContext)(); } catch (e) { ctx = null; } return ctx; };
    const tone = (n, at = 0) => { if (muted) return; const c = ac(); if (!c) return; try { const o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime + at; o.type = 'triangle'; o.frequency.value = n.f; v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(n.vel, t0 + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur); o.connect(v); v.connect(c.destination); o.start(t0); o.stop(t0 + n.dur + 0.05); } catch (e) { /* không có âm */ } };
    const later = (f, ms) => { const id = setTimeout(f, ms); S.timers.push(id); return id; };
    const live = m => { const e = view.querySelector('#pnLive'); if (e) e.textContent = m || ''; };
    const $ = s => view.querySelector(s);
    function sentence() {
      const x = sents[S.i]; S.plan = Coach.plan(x.s, accent(), g.UI.WEAK); S.ans = []; S.k = 0; S.busy = false; S.q = isQuestion(x.s);
      view.innerHTML = `<div class="study-wrap pn"><div class="pn-top"><a class="icon-btn" href="${App.backHref()}" title="${esc(t('Thoát'))}" aria-label="${esc(t('Thoát'))}">✕</a><div class="progress"><i style="width:${S.i / sents.length * 100}%"></i></div><span class="small muted">${S.i + 1}/${sents.length}</span></div>
        <div class="pn-bar"><span>🎹 ${esc(t('Đàn trọng âm'))}</span><span><button type="button" class="pn-btn" id="pnHear" aria-label="${esc(t('Nghe câu'))}">🔊 ${esc(t('Nghe câu'))}</button> <button type="button" class="pn-btn" id="pnMute" aria-pressed="${muted}" aria-label="${esc(t('Bật/tắt âm'))}">${muted ? '🔇' : '🔈'}</button></span></div>
        <div class="pn-s" id="pnW" role="list">${S.plan.map((w, i) => `<span class="pn-w${i === 0 ? ' cur' : ''}" role="listitem" lang="en"><b>${esc(w.w)}</b><i aria-hidden="true"></i></span>`).join('')}</div>
        <div class="pn-cue" id="pnCue">${esc(t('Từ {i}/{n}: nhấn hay yếu?', { i: 1, n: S.plan.length }))}</div>
        <div class="pn-keys"><button type="button" class="pn-k lo" id="pnLo" aria-keyshortcuts="ArrowDown 2">▽ ${esc(t('Yếu'))}<small>2 ↓</small></button><button type="button" class="pn-k hi" id="pnHi" aria-keyshortcuts="ArrowUp 1">△ ${esc(t('Nhấn'))}<small>1 ↑</small></button></div>
        <div class="pn-live" id="pnLive" role="status" aria-live="polite"></div></div>`;
      $('#pnHi').onclick = () => press(true); $('#pnLo').onclick = () => press(false);
      $('#pnHear').onclick = () => speak(x.s, accent());
      $('#pnMute').onclick = e => { muted = !muted; try { g.localStorage.setItem(MKEY, muted ? '1' : '0'); } catch (er) { /* bỏ qua */ } e.currentTarget.textContent = muted ? '🔇' : '🔈'; e.currentTarget.setAttribute('aria-pressed', String(muted)); };
    }
    function press(hi) {
      if (S.busy || S.over) return;
      const w = S.plan[S.k], els = view.querySelectorAll('#pnW .pn-w'), el = els[S.k], ok = hi === !!w.stress; S.ans[S.k] = hi;
      el.classList.remove('cur'); el.classList.add(ok ? 'ok' : 'bad'); el.querySelector('i').textContent = ok ? '✓' : '✕';
      el.setAttribute('aria-label', w.w + ' – ' + (ok ? t('Đúng') : (w.stress ? t('Sai – đây là từ nhấn') : t('Sai – đây là từ yếu'))));
      tone(melody([w], false)[0]); // phím vừa chơi kêu đúng cao độ của TỪ (nhấn cao / yếu thấp), kể cả khi chọn sai → nghe ra khác biệt
      try { (ok ? g.Sfx.correct : g.Sfx.wrong) && (ok ? g.Sfx.correct() : g.Sfx.wrong()); } catch (e) { /* bỏ qua */ }
      live(w.w + ': ' + (ok ? t('Đúng') : (w.stress ? t('Sai – đây là từ nhấn') : t('Sai – đây là từ yếu'))));
      S.k++;
      if (S.k < S.plan.length) { els[S.k].classList.add('cur'); $('#pnCue').textContent = t('Từ {i}/{n}: nhấn hay yếu?', { i: S.k + 1, n: S.plan.length }); return; }
      S.busy = true; finish();
    }
    async function grade(x, res) {
      const gr = srsGrade(res, x.k), k = key(x.word), c = k && state.cards[k];
      if (gr === null || !c || !c.srs || !(c.srs.reps > 0 || c.srs.last) || c.srs.due > endOfToday() || S.graded.has(k)) return;
      S.graded.add(k); const old = c.srs; c.srs = SRS.review(old, gr); state.cards[k] = c;
      try { await Cards.update(c); state.stats = await Stats.logReview(false); } catch (e) { c.srs = old; S.graded.delete(k); }
    }
    function finish() {
      const x = sents[S.i], res = judge(S.plan, S.ans); S.hits += res.hits; S.total += res.total; S.missed.push(...res.missed);
      $('#pnCue').textContent = t('Đúng {a}/{b} từ', { a: res.hits, b: res.total }) + ' · ' + t('Giai điệu của câu') + ' · ' + (S.q ? t('Câu lên giọng ở cuối') : t('Câu xuống giọng ở cuối'));
      live($('#pnCue').textContent); $('#pnHi').disabled = $('#pnLo').disabled = true;
      grade(x, res);
      const m = melody(S.plan, S.q), els = view.querySelectorAll('#pnW .pn-w');
      m.forEach((n, i) => { later(() => { tone(n); els.forEach(e => e.classList.remove('play')); if (!reduce) els[i].classList.add('play'); }, 350 + i * 330); }); // phát lại cả câu thành giai điệu (có ngữ điệu cuối câu)
      later(() => { els.forEach(e => e.classList.remove('play')); if (!muted) speak(x.s, accent()); }, 350 + m.length * 330);
      later(() => { S.i++; S.i < sents.length ? sentence() : end(); }, 650 + m.length * 330 + 1500);
    }
    async function end() {
      S.over = true; App.cleanup();
      const acc = S.total ? Math.round(S.hits / S.total * 100) : 0, xp = g.Game.xpFor('game', { right: S.hits, total: S.total }), isBest = S.hits > best;
      if (g.GameAdapt) g.GameAdapt.record('piano', acc / 100);
      await App.reward({ quizzes: 1, piano: 1, perfect: acc === 100 ? 1 : 0, xp });
      if (location.hash !== hash0) return;
      if (isBest) try { g.localStorage.setItem(BKEY, String(S.hits)); } catch (e) { /* bỏ qua */ }
      const missed = [...new Set(S.missed.map(key))].slice(0, 8);
      await App.need('gend').catch(() => {});
      if (location.hash === hash0 && g.GameEnd) g.GameEnd.show(view, { icon: '🎹', chip: t('Đàn trọng âm'), head: isBest ? '🏅 ' + t('Kỷ lục mới!') : t('Kỷ lục của bạn: {best}', { best }), acc, xp,
        tiles: [[S.hits + '/' + S.total, t('Đúng')], [Math.max(best, S.hits), t('Kỷ lục')]], words: missed,
        more: missed.length ? g.GameEnd.row('graphic_eq', t('Từ nhấn bị lỡ') + ':', missed.map(w => `<span lang="en">${esc(w)}</span>`).join(', ')) : '',
        again: { label: t('Chơi lại'), fn: () => run(H, src) }, rev: { label: t('Chế độ khác'), href: '#/practice?src=' + encodeURIComponent(src || 'deck') } });
      practiceDone({ mode: 'piano', src, pct: acc });
    }
    const keys = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const k = ev.key; if (k === 'ArrowUp' || k === '1') { ev.preventDefault(); press(true); } else if (k === 'ArrowDown' || k === '2') { ev.preventDefault(); press(false); } };
    g.document.addEventListener('keydown', keys);
    App.cleanup = () => { g.document.removeEventListener('keydown', keys); S.timers.forEach(clearTimeout); try { ctx && ctx.close && ctx.close(); } catch (e) { /* bỏ qua */ } };
    sentence();
  }
  g.PlayPiano = { run, core, on };
})(typeof self !== 'undefined' ? self : this);
