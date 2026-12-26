/* 🔤 Đoán từ mỗi ngày (gói lười pwd): kiểu Wordle trên TỪ CỦA NGƯỜI HỌC – gợi ý = nghĩa, 6 lượt, cùng ngày cùng từ.
 * Lõi thuần (score/pick/share/stats) + giao diện; CSS nhúng (token app, sáng/tối), chỉ transform/opacity, tắt khi prefers-reduced-motion.
 * SRS: từ đến hạn → Good (≤ 4 lượt, không gợi ý) / Hard / Again; thua → vào sổ lỗi + hàng ôn. XP/nhiệm vụ ngày: App.reward 1 lần/ngày/nguồn.
 * Cờ: vb.flag.wordle='0' tắt máy này; lk.cfg.v.wordle='0' kill switch. Test: scripts/test/play-wordle.mjs. */
(function (g) {
  const TRIES = 6, key = w => String(w || '').toLowerCase().trim();
  const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const day = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hash = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return a; };

  /** 'g' đúng chỗ · 'y' có nhưng sai chỗ · 'x' không có (xử lý chữ lặp đúng chuẩn: hai lượt). */
  function score(guess, ans) {
    const n = ans.length, out = Array(n).fill('x'), left = {};
    for (let i = 0; i < n; i++) { if (guess[i] === ans[i]) out[i] = 'g'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
    for (let i = 0; i < n; i++) if (out[i] === 'x' && left[guess[i]]) { out[i] = 'y'; left[guess[i]]--; }
    return out;
  }
  /** Từ của hôm nay: ưu tiên 5 chữ, rồi 4, 6; chọn theo (ngày|nguồn) trên danh sách đã sắp → ổn định trong ngày. */
  function pick(list, seed, lvl = 0) {   // lvl: -1 = từ ngắn (4 chữ) trước, +1 = từ dài (6 chữ) trước, 0 = 5 chữ như cũ (độ khó thích ứng – cpack/game/adapt.js)
    const uniq = [...new Map(list.map(w => [key(w.word), w])).values()].filter(w => /^[a-z]{4,6}$/.test(key(w.word)));
    for (const L of lvl < 0 ? [4, 5, 6] : lvl > 0 ? [6, 5, 4] : [5, 4, 6]) {
      const c = uniq.filter(w => key(w.word).length === L).sort((a, b) => (key(a.word) < key(b.word) ? -1 : 1));
      if (c.length) return c[hash(seed) % c.length];
    }
    return null;
  }
  const share = (rows, ans, win) => rows.map(r => score(r, ans).map(s => (s === 'g' ? '🟩' : s === 'y' ? '🟨' : '⬜')).join('')).join('\n');
  /** Trạng thái tốt nhất từng chữ cho bàn phím (g > y > x). */
  function keyStates(rows, ans) {
    const rank = { x: 1, y: 2, g: 3 }, st = {};
    for (const r of rows) score(r, ans).forEach((s, i) => { if (!st[r[i]] || rank[s] > rank[st[r[i]]]) st[r[i]] = s; });
    return st;
  }
  function bump(s, day0, win, tries) {
    s = Object.assign({ played: 0, wins: 0, streak: 0, best: 0, last: '', dist: [0, 0, 0, 0, 0, 0] }, s || {});
    const prev = new Date(); prev.setDate(prev.getDate() - 1);
    s.played++; if (win) { s.wins++; s.dist[Math.min(tries, TRIES) - 1]++; s.streak = s.last === day(prev) || s.last === day0 ? s.streak + 1 : 1; s.last = day0; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    return s;
  }
  const core = { score, pick, share, keyStates, bump, day };

  const no = v => v === '0' || v === 0 || v === false || v === 'false';
  const on = () => { try { const f = g.localStorage.getItem('vb.flag.wordle'); if (f === '0') return false; if (f === '1') return true; const c = JSON.parse(g.localStorage.getItem('lk.cfg') || '{}'); return !no(c.v && c.v.wordle); } catch (e) { return true; } };

  const CSS = `
.wg { max-width: 460px; margin: 0 auto; padding-bottom: 1rem; }
.wg-top { display: flex; align-items: center; gap: .75rem; margin-bottom: .4rem; }
.wg-top h1 { margin: 0; font-size: 1.15rem; flex: 1; color: var(--heading); }
.wg-chip { display: inline-flex; align-items: center; gap: .3rem; min-height: 2rem; padding: .1rem .7rem; border-radius: 99px; background: var(--surface-2); color: var(--text); font-weight: 700; font-size: .85rem; }
.wg-clue { margin: .4rem 0 .8rem; padding: .7rem .9rem; border-radius: 1rem; border: 2px solid var(--line); background: var(--surface); box-shadow: 0 2px 0 var(--ledge); display: flex; align-items: center; gap: .6rem; }
.wg-clue b { flex: 1; font-size: 1.05rem; color: var(--heading); overflow-wrap: anywhere; }
.wg-btn { min-height: 2.75rem; min-width: 2.75rem; padding: 0 .9rem; border-radius: .9rem; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; font-weight: 800; box-shadow: 0 3px 0 var(--ledge); cursor: pointer; }
.wg-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 1px 0 var(--ledge); }
.wg-btn:disabled { opacity: .5; cursor: default; }
.wg-btn:focus-visible, .wg-k:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
.wg-grid { display: grid; gap: .4rem; margin: .4rem auto .9rem; width: min(100%, calc(var(--wl) * 3.7rem)); }
.wg-row { display: grid; grid-template-columns: repeat(var(--wl), 1fr); gap: .4rem; }
.wg-c { position: relative; aspect-ratio: 1; display: grid; place-items: center; border-radius: .8rem; border: 2px solid var(--line); background: var(--surface); color: var(--heading); font-weight: 900; font-size: clamp(1.3rem, 6vw, 1.9rem); text-transform: uppercase; }
.wg-c.f { border-color: var(--primary); }
.wg-c.g { background: var(--done); border-color: var(--done); color: var(--on-done); }
.wg-c.y { background: var(--gold-soft); border-color: var(--gold-text); color: var(--gold-text); }
.wg-c.x { background: var(--surface-3); border-color: var(--surface-3); color: var(--muted); }
.wg-c.h { border-style: dashed; border-color: var(--accent); }
.wg-c i { position: absolute; inset-inline-end: .25rem; top: .1rem; font-size: .7rem; font-style: normal; font-weight: 900; line-height: 1; }
.wg-kb { display: grid; gap: .4rem; }
.wg-kr { display: flex; justify-content: center; gap: .3rem; }
.wg-k { flex: 1 1 0; max-width: 2.9rem; min-width: 0; min-height: 3rem; padding: 0; border-radius: .7rem; border: 0; background: var(--surface-2); color: var(--heading); font: inherit; font-weight: 800; font-size: 1rem; text-transform: uppercase; cursor: pointer; box-shadow: 0 3px 0 var(--ledge); }
.wg-k.w { flex: 1.6 1 0; max-width: 4.6rem; font-size: .8rem; }
.wg-k.g { background: var(--done); color: var(--on-done); } .wg-k.y { background: var(--gold-soft); color: var(--gold-text); } .wg-k.x { background: var(--surface-3); color: var(--faint); }
.wg-k:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--ledge); }
.wg-live { min-height: 1.4rem; text-align: center; font-weight: 700; color: var(--muted); margin: .3rem 0; }
.wg-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; margin: .5rem 0; text-align: center; }
.wg-stats b { display: block; font-size: 1.3rem; color: var(--heading); } .wg-stats span { font-size: .78rem; color: var(--muted); }
@media (prefers-reduced-motion: no-preference) {
  .wg-c.g, .wg-c.y, .wg-c.x { animation: wgFlip .5s ease both; animation-delay: calc(var(--i) * .12s); }
  .wg-row.bad { animation: wgShake .4s ease-in-out; }
  .wg-c.p { animation: wgPop .12s ease-out; }
}
@keyframes wgFlip { 0% { transform: rotateX(0); } 50% { transform: rotateX(90deg); } 100% { transform: rotateX(0); } }
@keyframes wgShake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
@keyframes wgPop { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }`;
  const css = () => { const d = g.document; if (d && !d.getElementById('wgCss')) { const s = d.createElement('style'); s.id = 'wgCss'; s.textContent = CSS; d.head.appendChild(s); } };

  async function known(w, H, list) {
    const k = key(w);
    if (list.some(x => key(x.word) === k) || (g.IELTS_DATA && g.IELTS_DATA.INDEX && g.IELTS_DATA.INDEX[k])) return true;
    if (!g.Lex || !g.Lex.get) return true; // không có từ điển → không chặn
    try { const r = await Promise.race([g.Lex.get(k), new Promise(res => setTimeout(() => res('slow'), 1500))]); return r === 'slow' || !!(r && r.entry); } catch (e) { return true; }
  }

  async function run(H, src) {
    const App = g.App, { state } = App, view = App.view, { Cards, SRS, Stats, endOfToday } = g.Core, { esc } = g.UI, t = g.t, B = g.PlayBlitz && g.PlayBlitz.core;
    const { emptySource, mean, pool, practiceDone, accent } = H, hash0 = location.hash;
    if (!on()) { try { g.UI.toast(t('Chế độ khác')); } catch (e) { /* bỏ qua */ } location.hash = '#/practice'; return; }
    css();
    const list = (!src || src === 'deck' ? [...pool('due'), ...pool('weak'), ...pool('deck')] : pool(src)).filter(w => mean(w));
    const d0 = day(), sk = 'lk.wd.' + d0 + '.' + (src || 'deck'), ls = g.localStorage;
    let S = null; try { S = JSON.parse(ls.getItem(sk) || 'null'); } catch (e) { /* bỏ qua */ }
    try { for (let i = ls.length - 1; i >= 0; i--) { const k = ls.key(i); if (k && k.indexOf('lk.wd.') === 0 && k.indexOf('lk.wd.' + d0 + '.') !== 0 && k !== 'lk.wd.stats') ls.removeItem(k); } } catch (e) { /* bỏ qua */ }
    if (!S) { const w = pick(list, d0 + '|' + (src || 'deck'), g.GameAdapt ? g.GameAdapt.level('wordle', 0.4, 0.8) : 0); if (!w) return emptySource(src); S = { ans: key(w.word), rows: [], hint: 0, over: 0, rewarded: 0 }; }
    const ans = S.ans, L = ans.length, card = list.find(w => key(w.word) === ans) || { word: ans };
    const save = () => { try { ls.setItem(sk, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } };
    let cur = '', busy = false, root, flipRow = -1;
    const reduce = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const hintAt = () => (S.hint ? S.hint - 1 : -1);
    const live = m => { const e = view.querySelector('#wgLive'); if (e) e.textContent = m || ''; };
    const lab = (c, s) => c.toUpperCase() + (s === 'g' ? ' – ' + t('đúng chỗ') : s === 'y' ? ' – ' + t('sai chỗ') : s === 'x' ? ' – ' + t('không có') : '');
    function paint() {
      const st = keyStates(S.rows, ans), done = S.over;
      const grid = Array.from({ length: TRIES }, (_, r) => {
        const row = S.rows[r], act = r === S.rows.length && !done, sc = row ? score(row, ans) : null;
        return `<div class="wg-row" role="row" id="wgRow${r}">${Array.from({ length: L }, (_, i) => {
          const ch = row ? row[i] : act ? cur[i] || (hintAt() === i ? ans[i] : '') : '', cls = row ? sc[i] + (r === flipRow ? '' : '') : (act && cur[i] ? 'f' : act && hintAt() === i && !cur[i] ? 'h' : '');
          const mark = row ? (sc[i] === 'g' ? '✓' : sc[i] === 'y' ? '~' : '') : '';
          return `<div class="wg-c ${cls}" role="gridcell" ${row ? `aria-label="${esc(lab(ch, sc[i]))}"` : ''} style="--i:${i}" lang="en">${esc(ch)}${mark ? `<i aria-hidden="true">${mark}</i>` : ''}</div>`;
        }).join('')}</div>`;
      }).join('');
      view.querySelector('#wgGrid').innerHTML = grid;
      view.querySelector('#wgKb').innerHTML = ROWS.map((r, ri) => `<div class="wg-kr">${ri === 2 ? `<button type="button" class="wg-k w" data-k="Enter" aria-label="${esc(t('Gửi đoán'))}">⏎</button>` : ''}${[...r].map(c => `<button type="button" class="wg-k ${st[c] || ''}" data-k="${c}" aria-label="${esc(st[c] ? lab(c, st[c]) : c.toUpperCase())}">${c}</button>`).join('')}${ri === 2 ? `<button type="button" class="wg-k w" data-k="Backspace" aria-label="${esc(t('Xóa chữ'))}">⌫</button>` : ''}</div>`).join('');
      const h = view.querySelector('#wgHint'); if (h) h.disabled = !!(S.hint || done);
    }
    function mount() {
      view.innerHTML = `<div class="study-wrap wg"><div class="wg-top"><a class="icon-btn" href="${App.backHref()}" title="${esc(t('Thoát'))}" aria-label="${esc(t('Thoát'))}">✕</a><h1>${esc(t('Đoán từ mỗi ngày'))}</h1><span class="wg-chip">${esc(t('{n} chữ', { n: L }))}</span></div>
        <div class="wg-clue"><b>${esc(mean(card) || '')}</b><button type="button" class="wg-btn" id="wgHint" aria-label="${esc(t('Gợi ý một chữ'))}" title="${esc(t('Gợi ý một chữ'))}">💡</button></div>
        <div class="wg-grid" id="wgGrid" role="grid" style="--wl:${L}" aria-label="${esc(t('Đoán từ mỗi ngày'))}"></div>
        <div class="wg-live" id="wgLive" role="status" aria-live="polite"></div>
        <div class="wg-kb" id="wgKb"></div><div id="wgEnd"></div></div>`;
      root = view.querySelector('.wg');
      root.addEventListener('click', ev => { const b = ev.target.closest('[data-k]'); if (b) press(b.dataset.k); });
      view.querySelector('#wgHint').onclick = hint;
      paint();
    }
    function hint() {
      if (S.over || S.hint) return;
      const known0 = new Set(); for (const r of S.rows) score(r, ans).forEach((s, i) => { if (s === 'g') known0.add(i); });
      const open = [...ans].map((_, i) => i).filter(i => !known0.has(i)); if (!open.length) return;
      const i = open[hash(ans + d0) % open.length]; S.hint = i + 1; save(); paint(); live(t('Chữ thứ {n} là {l}', { n: i + 1, l: ans[i].toUpperCase() }));
    }
    function shake(msg) { const r = view.querySelector('#wgRow' + S.rows.length); if (r && !reduce) { r.classList.remove('bad'); void r.offsetWidth; r.classList.add('bad'); } live(msg); try { g.Sfx.answer && g.Sfx.answer(false, { el: view.querySelector('#wgGrid'), answer: '', badge: false }); } catch (e) { /* bỏ qua */ } }
    async function press(k) {
      if (S.over || busy) return;
      if (k === 'Backspace') { cur = cur.slice(0, -1); paint(); return; }
      if (k === 'Enter') {
        if (cur.length < L) return shake(t('Cần đủ {n} chữ', { n: L }));
        busy = true; const ok = await known(cur, H, list); busy = false;
        if (location.hash !== hash0) return;
        if (!ok) return shake(t('Chưa phải từ tiếng Anh'));
        S.rows.push(cur); cur = ''; flipRow = S.rows.length - 1;
        const win = S.rows[S.rows.length - 1] === ans;
        if (win || S.rows.length >= TRIES) S.over = win ? 'w' : 'l';
        save(); paint(); try { g.Sfx.pop && g.Sfx.pop(); } catch (e) { /* bỏ qua */ }
        live(score(S.rows[S.rows.length - 1], ans).map((s, i) => lab(S.rows[S.rows.length - 1][i], s)).join(', '));
        if (S.over) setTimeout(() => finish(), reduce ? 0 : L * 120 + 450);
        return;
      }
      if (/^[a-z]$/.test(k) && cur.length < L) { cur += k; paint(); const c = view.querySelectorAll('#wgRow' + S.rows.length + ' .wg-c')[cur.length - 1]; if (c && !reduce) c.classList.add('p'); }
    }
    const keys = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target || {}).tagName || '')) return; const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; if (/^[a-z]$/.test(k) || k === 'Backspace' || k === 'Enter') { if (k === 'Enter' && ev.target && ev.target.closest && ev.target.closest('button,a')) return; ev.preventDefault(); press(k); } };
    g.document.addEventListener('keydown', keys);
    App.cleanup = () => g.document.removeEventListener('keydown', keys);

    async function grade(win) {
      const k = ans, c = state.cards[k], tries = S.rows.length;
      if (!win) { try { g.PlayBlitz && g.PlayBlitz.miss && g.PlayBlitz.miss(card); } catch (e) { /* bỏ qua */ } }
      if (B && B.isDue(c, endOfToday())) {
        c.srs = SRS.review(c.srs, win ? (S.hint || tries > 4 ? 1 : 2) : 0); state.cards[k] = c;
        try { await Cards.update(c); state.stats = await Stats.logReview(false); } catch (e) { /* lần sau chấm lại */ }
      } else if (!win) { // thua: từ vào hàng ôn (thẻ có sẵn → đến hạn ngay; chưa có → thêm thẻ mới)
        try { if (App.inDeck(card.word)) await Cards.patch(card.word, x => { if (x.srs && (x.srs.due || 0) > Date.now()) x.srs.due = Date.now(); }); else await App.addWord((g.IELTS_DATA && g.IELTS_DATA.INDEX[k]) || card, null, { silent: true }); } catch (e) { /* bỏ qua */ }
      }
    }
    async function finish() {
      const win = S.over === 'w', tries = S.rows.length;
      let stats; try { stats = JSON.parse(ls.getItem('lk.wd.stats') || 'null'); } catch (e) { /* bỏ qua */ }
      if (!S.rewarded) {
        S.rewarded = 1; if (g.GameAdapt) g.GameAdapt.record('wordle', win ? 1 : 0); stats = bump(stats, d0, win, tries); try { ls.setItem('lk.wd.stats', JSON.stringify(stats)); } catch (e) { /* bỏ qua */ } save();
        const xp = win ? g.Game.xpFor('game', { right: TRIES - tries + 1, total: TRIES, hints: S.hint ? 1 : 0 }) : g.Game.xpFor('game', { right: 0, total: TRIES });
        await App.reward({ quizzes: 1, wordle: 1, perfect: win && tries <= 2 ? 1 : 0, xp }); await grade(win);
        S.xp = xp; save();
      }
      stats = stats || {}; const grid = share(S.rows, ans, win), head = win ? t('Đúng ở lượt {n}/6!', { n: tries }) : t('Đáp án: {w}', { w: ans });
      await App.need('gend').catch(() => {});
      if (location.hash === hash0 && g.GameEnd) g.GameEnd.show(view, { icon: '🔤', chip: t('Đoán từ mỗi ngày'), head, sub: grid, acc: win ? Math.round((TRIES - tries + 1) / TRIES * 100) : 0, xp: S.xp || 0,
        tiles: [[win ? tries + '/6' : '✕', t('Đúng')], [stats.streak || 0, t('Chuỗi thắng')], [stats.played ? Math.round(stats.wins / stats.played * 100) + '%' : '–', t('Tỉ lệ thắng')]], words: [ans],
        more: win ? '' : g.GameEnd.row('edit_note', t('Từ cần ôn lại') + ':', `<span lang="en">${esc(ans)}</span> = ${esc(mean(card) || '')}`),
        again: { label: t('Chế độ khác'), fn: () => { location.hash = '#/practice'; } }, rev: { label: t('Ôn lại'), href: '#/review', icon: 'replay' },
        share: { label: t('Chia sẻ kết quả'), fn: async () => { const text = t('Mình đoán từ Lexkite hôm nay {n}/6: {g}', { n: win ? tries : 'X', g: '\n' + grid }); try { if (navigator.share) await navigator.share({ title: 'Lexkite', text, url: 'https://lexkite.com/' + ((g.I18N && g.I18N.lang && g.I18N.lang()) || 'en') + '/?utm_source=app&utm_medium=share&utm_campaign=wordle' }); else { await navigator.clipboard.writeText(text); g.UI.toast(t('Đã sao chép')); } } catch (e) { /* hủy chia sẻ */ } } } });
      practiceDone({ mode: 'wordle', src, pct: win ? 100 : 0 });
    }
    mount();
    if (S.over) finish();
  }
  g.PlayWordle = { run, core, on };
})(typeof self !== 'undefined' ? self : this);
