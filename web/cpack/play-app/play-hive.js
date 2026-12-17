/* 🐝 Tổ ong chữ (gói lười phv): 7 chữ quanh một chữ giữa – tìm TỪ CỦA BẠN (≥ 4 chữ, có chữ giữa, dùng lại chữ tuỳ ý). Dùng đủ 7 chữ = "ong chúa" (+3).
 * Bảng dựng từ kho người học (cùng ngày/nguồn → cùng bảng); từ hợp lệ ngoài kho (IELTS_DATA.INDEX) tính thưởng nhẹ, không chấm SRS.
 * SRS: từ ĐẾN HẠN tìm được → Good (không phạt từ bỏ sót); gợi ý = nghĩa + số chữ của một từ chưa tìm (tối đa 2) → từ đó chấm Hard.
 * Cờ: vb.flag.hive='0' / lk.cfg.v.hive='0'. Test: scripts/test/play-hive.mjs. CSS nhúng (token app), tắt chuyển động khi reduced-motion. */
(function (g) {
  const MIN = 4, key = w => String(w || '').toLowerCase().trim(), FILL = 'esatrinolcdupm';
  const day = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hash = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return a; };
  const letters = w => new Set(w);
  const fits = (w, set, c) => w.length >= MIN && w.includes(c) && [...w].every(ch => set.has(ch));

  /** Dựng bảng: words = từ của người học (chữ thường a–z); extra = từ hợp lệ khác (thưởng). → null nếu < 3 từ. */
  function board(words, seed, extra = []) {
    const pool = [...new Set(words.map(key).filter(w => /^[a-z]+$/.test(w)))], big = pool.filter(w => w.length >= 5 && letters(w).size >= 4 && letters(w).size <= 7).sort();
    if (!big.length) return null;
    const off = hash(seed) % big.length; let best = null;
    for (let n = 0; n < Math.min(big.length, 40); n++) {
      const P = big[(off + n) % big.length], set = letters(P); for (const ch of FILL) { if (set.size >= 7) break; set.add(ch); }
      const cs = [...letters(P)].sort(), c0 = hash(seed + P) % cs.length;
      for (let j = 0; j < cs.length; j++) {
        const c = cs[(c0 + j) % cs.length], ans = pool.filter(w => fits(w, set, c));
        if (!best || ans.length > best.ans.length) best = { P, set, c, ans };
        if (ans.length >= 6) break;
      }
      if (best && best.ans.length >= 6) break;
    }
    if (!best || best.ans.length < 3) return null;
    const outer = [...best.set].filter(x => x !== best.c).sort((a, b) => hash(seed + a) - hash(seed + b)), all = [best.c, ...outer], A = new Set(best.ans);
    const bonus = new Set(extra.map(key).filter(w => /^[a-z]+$/.test(w) && !A.has(w) && fits(w, best.set, best.c)));
    return { centre: best.c, outer, all, set: best.set, answers: A, bonus, pangrams: new Set(best.ans.filter(w => letters(w).size >= 7)), seedWord: best.P };
  }
  /** → { ok, why: 'short'|'centre'|'letters'|'dup'|'no', kind: 'word'|'bonus', pan } */
  function check(w, b, found) {
    w = key(w);
    if (w.length < MIN) return { ok: false, why: 'short' };
    if (![...w].every(ch => b.set.has(ch))) return { ok: false, why: 'letters' };
    if (!w.includes(b.centre)) return { ok: false, why: 'centre' };
    if (found.has(w)) return { ok: false, why: 'dup' };
    const pan = letters(w).size >= 7;
    if (b.answers.has(w)) return { ok: true, kind: 'word', pan };
    if (b.bonus.has(w)) return { ok: true, kind: 'bonus', pan };
    return { ok: false, why: 'no' };
  }
  const points = (kind, pan) => (kind === 'word' ? 2 : 1) + (pan ? 3 : 0);
  const rank = pct => (pct >= 100 ? 5 : pct >= 70 ? 4 : pct >= 40 ? 3 : pct >= 15 ? 2 : 1); // 1–5 bậc "ong"
  const core = { board, check, points, rank, day, hash };

  const no = v => v === '0' || v === 0 || v === false || v === 'false';
  const on = () => { try { const f = g.localStorage.getItem('vb.flag.hive'); if (f === '0') return false; if (f === '1') return true; const c = JSON.parse(g.localStorage.getItem('lk.cfg') || '{}'); return !no(c.v && c.v.hive); } catch (e) { return true; } };

  const CSS = `
.hv { max-width: 480px; margin: 0 auto; }
.hv-top { display: flex; align-items: center; gap: .75rem; }
.hv-top h1 { margin: 0; font-size: 1.15rem; flex: 1; color: var(--heading); }
.hv-chip { display: inline-flex; align-items: center; gap: .3rem; min-height: 2rem; padding: .1rem .7rem; border-radius: 99px; background: var(--surface-2); color: var(--text); font-weight: 700; font-size: .85rem; }
.hv-in { min-height: 3.2rem; display: flex; align-items: center; justify-content: center; margin: .8rem 0 .2rem; font-size: 1.9rem; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; color: var(--heading); direction: ltr; }
.hv-in b { color: var(--primary); font-weight: 900; }
.hv-in.bad { animation: hvShake .35s ease-in-out; }
.hv-msg { min-height: 1.5rem; text-align: center; font-weight: 700; color: var(--muted); }
.hv-fl { position: relative; width: 17rem; height: 16rem; margin: .4rem auto; }
.hv-h { position: absolute; width: 4.2rem; height: 4.2rem; margin: -2.1rem 0 0 -2.1rem; border-radius: 50%; border: 2px solid var(--line); background: var(--surface); color: var(--heading); font: inherit; font-weight: 900; font-size: 1.5rem; text-transform: uppercase; box-shadow: 0 4px 0 var(--ledge); cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
.hv-h.c { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
.hv-h:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--ledge); }
.hv-ctl { display: flex; justify-content: center; flex-wrap: wrap; gap: .5rem; margin: .5rem 0; }
.hv-btn { min-height: 2.75rem; min-width: 2.75rem; padding: 0 1rem; border-radius: .9rem; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; font-weight: 800; box-shadow: 0 3px 0 var(--ledge); cursor: pointer; }
.hv-btn.go { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
.hv-btn:disabled { opacity: .5; cursor: default; }
.hv-btn:focus-visible, .hv-h:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
.hv-found { display: flex; flex-wrap: wrap; gap: .4rem; margin: .6rem 0; justify-content: center; }
.hv-f { padding: .25rem .7rem; border-radius: 99px; background: var(--good-soft); color: var(--good-text); font-weight: 800; }
.hv-f.pan { background: var(--gold-soft); color: var(--gold-text); }
.hv-f.b { background: var(--surface-2); color: var(--muted); }
.hv-clue { text-align: center; padding: .5rem .8rem; border-radius: .9rem; border: 2px dashed var(--accent); margin: .4rem 0; font-weight: 700; color: var(--heading); }
.hv-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@keyframes hvShake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@media (prefers-reduced-motion: reduce) { .hv-in.bad { animation: none; } .hv-h:active { transform: none; } }`;
  const css = () => { const d = g.document; if (d && !d.getElementById('hvCss')) { const s = d.createElement('style'); s.id = 'hvCss'; s.textContent = CSS; d.head.appendChild(s); } };

  async function run(H, src) {
    const App = g.App, { state } = App, view = App.view, { Cards, SRS, Stats, endOfToday } = g.Core, { esc } = g.UI, t = g.t, B = g.PlayBlitz && g.PlayBlitz.core;
    const { emptySource, mean, pool, practiceDone, accent } = H, hash0 = location.hash;
    if (!on()) { try { g.UI.toast(t('Chế độ khác')); } catch (e) { /* bỏ qua */ } location.hash = '#/practice'; return; }
    css();
    const list = (!src || src === 'deck' ? [...pool('due'), ...pool('weak'), ...pool('deck')] : pool(src)).filter(w => w && w.word && mean(w)), byWord = new Map(list.map(w => [key(w.word), w]));
    const d0 = day(), sk = 'lk.hv.' + d0 + '.' + (src || 'deck'), ls = g.localStorage, seed = d0 + '|' + (src || 'deck');
    const extra = g.IELTS_DATA && g.IELTS_DATA.INDEX ? Object.keys(g.IELTS_DATA.INDEX) : [];
    const b = board(list.map(w => w.word), seed, extra);
    if (!b) return emptySource(src);
    let S = null; try { S = JSON.parse(ls.getItem(sk) || 'null'); } catch (e) { /* bỏ qua */ }
    try { for (let i = ls.length - 1; i >= 0; i--) { const k = ls.key(i); if (k && k.indexOf('lk.hv.') === 0 && k.indexOf('lk.hv.' + d0 + '.') !== 0) ls.removeItem(k); } } catch (e) { /* bỏ qua */ }
    if (!S || S.c !== b.centre) S = { c: b.centre, found: [], hints: [], over: 0, rewarded: 0 };
    const found = new Set(S.found), save = () => { S.found = [...found]; try { ls.setItem(sk, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } };
    let cur = '', outer = b.outer.slice(), pts = 0;
    for (const w of found) pts += points(b.answers.has(w) ? 'word' : 'bonus', b.pangrams.has(w));
    const live = m => { const e = view.querySelector('#hvLive'); if (e) e.textContent = m || ''; }, $ = s => view.querySelector(s);
    const msg = m => { $('#hvMsg').textContent = m; live(m); };
    const pos = [[50, 50], ...[0, 1, 2, 3, 4, 5].map(i => [50 + 36 * Math.sin(i * Math.PI / 3), 50 - 36 * Math.cos(i * Math.PI / 3)])];
    const total = b.answers.size, nWord = () => [...found].filter(w => b.answers.has(w)).length;
    function paint() {
      const set = [b.centre, ...outer];
      $('#hvFl').innerHTML = set.map((ch, i) => `<button type="button" class="hv-h${i ? '' : ' c'}" data-l="${ch}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" aria-label="${esc(ch.toUpperCase() + (i ? '' : ' – ' + t('Chữ ở giữa')))}">${ch}</button>`).join('');
      $('#hvIn').innerHTML = [...cur].map(ch => ch === b.centre ? `<b>${esc(ch)}</b>` : esc(ch)).join('') || '<span aria-hidden="true" style="opacity:.3">…</span>';
      $('#hvFound').innerHTML = [...found].map(w => `<span class="hv-f${b.pangrams.has(w) ? ' pan' : b.answers.has(w) ? '' : ' b'}" lang="en"${b.answers.has(w) && byWord.get(w) ? ` title="${esc(mean(byWord.get(w)))}"` : ''}>${esc(w)}${b.pangrams.has(w) ? ' ⭐' : ''}</span>`).join('');
      $('#hvCnt').textContent = t('Đã tìm {a}/{b} từ của bạn', { a: nWord(), b: total });
      $('#hvPts').textContent = pts + ' ' + t('điểm');
    }
    function mount() {
      view.innerHTML = `<div class="study-wrap hv"><div class="hv-top"><a class="icon-btn" href="${App.backHref()}" title="${esc(t('Thoát'))}" aria-label="${esc(t('Thoát'))}">✕</a><h1>${esc(t('Tổ ong chữ'))}</h1><span class="hv-chip" id="hvPts"></span></div>
        <p class="muted small center" style="margin:.3rem 0 0">${esc(t('Tìm từ của bạn từ 4 chữ trở lên, luôn có chữ ở giữa'))}</p>
        <div class="hv-in" id="hvIn" dir="ltr" role="textbox" aria-readonly="true" aria-label="${esc(t('Tổ ong chữ'))}"></div><div class="hv-msg" id="hvMsg"></div>
        <div class="hv-fl" id="hvFl"></div>
        <div class="hv-ctl"><button type="button" class="hv-btn" id="hvDel" aria-label="${esc(t('Xóa chữ'))}">⌫</button><button type="button" class="hv-btn" id="hvMix" aria-label="${esc(t('Trộn chữ'))}">🔀</button><button type="button" class="hv-btn go" id="hvGo">${esc(t('Gửi đoán'))}</button><button type="button" class="hv-btn" id="hvHint" aria-label="${esc(t('Gợi ý một từ'))}">💡</button><button type="button" class="hv-btn" id="hvDone">${esc(t('Xong'))}</button></div>
        <div id="hvClue"></div><div class="small muted center" id="hvCnt"></div><div class="hv-found" id="hvFound"></div><div class="hv-live" id="hvLive" role="status" aria-live="polite"></div><div id="hvEnd"></div></div>`;
      view.querySelector('.hv').addEventListener('click', ev => { const h = ev.target.closest('[data-l]'); if (h && cur.length < 24) { cur += h.dataset.l; paint(); } });
      $('#hvDel').onclick = () => { cur = cur.slice(0, -1); paint(); };
      $('#hvMix').onclick = () => { outer = outer.map(x => [Math.random(), x]).sort((a, c) => a[0] - c[0]).map(x => x[1]); paint(); };
      $('#hvGo').onclick = submit; $('#hvHint').onclick = hint; $('#hvDone').onclick = () => finish();
      paint();
    }
    const WHY = { short: () => t('Cần ít nhất 4 chữ'), centre: () => t('Thiếu chữ ở giữa'), letters: () => t('Có chữ không nằm trong tổ'), dup: () => t('Đã tìm rồi'), no: () => t('Chưa có trong từ của bạn') };
    function submit() {
      if (S.over) return; const w = cur, r = check(w, b, found);
      if (!r.ok) { const e = $('#hvIn'); e.classList.remove('bad'); void e.offsetWidth; e.classList.add('bad'); msg(WHY[r.why]()); try { g.Sfx.wrong && g.Sfx.wrong(); } catch (e2) { /* bỏ qua */ } cur = ''; paint(); return; }
      found.add(w); pts += points(r.kind, r.pan); cur = ''; save(); paint();
      msg(r.pan ? t('Dùng đủ 7 chữ! +3') : r.kind === 'word' ? t('Đúng! Từ của bạn') : t('Từ hợp lệ, thưởng nhẹ'));
      try { g.Sfx.correct && g.Sfx.correct(); } catch (e) { /* bỏ qua */ }
      if (r.kind === 'word' && byWord.get(w)) try { g.UI.speak(w, accent()); } catch (e) { /* bỏ qua */ }
      if (nWord() >= total) finish();
    }
    function hint() {
      if (S.over || S.hints.length >= 2) return;
      const left = [...b.answers].filter(w => !found.has(w) && !S.hints.includes(w)).sort(); if (!left.length) return;
      const w = left[hash(seed + S.hints.length) % left.length]; S.hints.push(w); save();
      $('#hvClue').innerHTML = S.hints.map(x => `<div class="hv-clue">${esc(mean(byWord.get(x)))} · ${esc(t('{n} chữ', { n: x.length }))} · ${esc(x[0].toUpperCase())}…</div>`).join('');
      live(t('Gợi ý một từ')); if (S.hints.length >= 2) $('#hvHint').disabled = true;
    }
    const keys = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return; const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
      if (/^[a-z]$/.test(k) && cur.length < 24) { ev.preventDefault(); cur += k; paint(); } else if (k === 'Backspace') { ev.preventDefault(); cur = cur.slice(0, -1); paint(); } else if (k === 'Enter' && !(ev.target && ev.target.closest && ev.target.closest('button,a'))) { ev.preventDefault(); submit(); } };
    g.document.addEventListener('keydown', keys); App.cleanup = () => g.document.removeEventListener('keydown', keys);

    async function grade() {
      for (const w of found) {
        if (!b.answers.has(w) || !B) continue; const c = state.cards[w]; if (!c || !B.isDue(c, endOfToday())) continue;
        c.srs = SRS.review(c.srs, S.hints.includes(w) ? 1 : 2); state.cards[w] = c;
        try { await Cards.update(c); state.stats = await Stats.logReview(false); } catch (e) { /* lần sau chấm lại */ }
      }
    }
    async function finish() {
      S.over = 1; App.cleanup();
      const n = nWord(), pct = Math.round(n / total * 100), rk = rank(pct);
      if (!S.rewarded) {
        S.rewarded = 1; save(); const xp = n ? g.Game.xpFor('game', { right: n, total, hints: S.hints.length }) : 0; S.xp = xp; save();
        await App.reward({ quizzes: 1, hive: 1, perfect: pct >= 100 ? 1 : 0, xp }); await grade();
      }
      const missed = [...b.answers].filter(w => !found.has(w)).sort().slice(0, 8), RK = [t('Ong mới'), t('Ong thợ'), t('Ong chúa')];
      await App.need('gend').catch(() => {});
      if (location.hash === hash0 && g.GameEnd) g.GameEnd.show(view, { icon: '🐝', chip: t('Tổ ong chữ'), head: RK[rk >= 5 ? 2 : rk >= 3 ? 1 : 0], acc: pct, xp: S.xp || 0,
        tiles: [[n + '/' + total, t('Đúng')], [pts, t('Điểm')], [[...found].filter(w => b.pangrams.has(w)).length, '⭐']], words: [...found].filter(w => b.answers.has(w)),
        more: missed.length ? g.GameEnd.row('edit_note', t('Từ cần ôn lại') + ':', missed.map(w => `<span lang="en">${esc(w)}</span> = ${esc(mean(byWord.get(w)) || '')}`).join(' · ')) : '',
        again: { label: t('Chế độ khác'), fn: () => { location.hash = '#/practice'; } }, rev: { label: t('Ôn lại'), href: '#/review', icon: 'replay' } });
      practiceDone({ mode: 'hive', src, pct });
    }
    mount(); if (S.hints.length) { $('#hvClue').innerHTML = S.hints.map(x => `<div class="hv-clue">${esc(mean(byWord.get(x)))} · ${esc(t('{n} chữ', { n: x.length }))} · ${esc(x[0].toUpperCase())}…</div>`).join(''); }
    if (S.over) finish();
  }
  g.PlayHive = { run, core, on };
})(typeof self !== 'undefined' ? self : this);
