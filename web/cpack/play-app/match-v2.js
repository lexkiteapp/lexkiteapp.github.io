/* ⚡ Ghép thẻ v2 (gói lười 'pgames', cùng study-games.js) – màn Stitch "Lexkite - Word Match" (project Lexkite Games, design system Lexkite Kit).
 * Logic thuần (test được bằng node: scripts/test/match-v2.mjs): shortMean (nghĩa NGẮN nhất, cắt có kiểm soát) · build (đúng n cặp, không trùng nghĩa,
 *   tránh từ của ván trước, hai cột trộn riêng, không để cặp đúng nằm ngang hàng) · tally (thời gian + phạt) · comboOf (chuỗi đúng liên tiếp).
 * Giao diện: hai cột "Tiếng Anh" | "Nghĩa" (ô đồng cỡ ≥ 44 px, chạm cùng cột = đổi ý, không tính sai), thanh tiến độ, đồng hồ + chip phạt + combo,
 *   đúng = ✓ nảy rồi mờ (không biến mất → không nhảy bố cục), sai = ✕ + rung (không chỉ màu), Esc bỏ chọn, phím 1–6 (từ) / A–F (nghĩa),
 *   vùng aria-live đọc kết quả, đồng hồ tạm dừng khi tab ẩn, prefers-reduced-motion → không chuyển động.
 * Cờ: vb.flag.matchv2 '0' tắt máy này · kill switch lk.cfg.v.matchv2 = '0' · mặc định BẬT 100% (v1 còn nguyên trong study-games.js làm đường lùi). CSS nhúng ngay dưới (tiêm một lần khi mở ván; nguồn Stitch → token app, không đụng khung app ≤ 278 KB). */
(function (g) {
  // CSS Ghép thẻ v2 (Stitch "Lexkite - Word Match" → token app; sáng Bright Day / tối Tactile Night). Chỉ transform/opacity, tắt khi prefers-reduced-motion.
  const CSS = `
.mv2 { padding-block-end: 1.5rem; }
.mv2-top { display: flex; align-items: center; gap: .75rem; padding-block: .25rem; }
.mv2-prog { flex: 1; height: .5rem; border-radius: 99px; background: var(--surface-3); overflow: hidden; }
.mv2-prog i { display: block; height: 100%; border-radius: inherit; background: var(--done); transform-origin: left; transition: width .35s var(--ease-std, ease); }
[dir="rtl"] .mv2-prog i { margin-inline-start: auto; }
.mv2-count { font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; min-width: 2.2rem; text-align: end; }
.mv2-hud { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .5rem .6rem; margin: .6rem 0 .2rem; }
.mv2-timer { display: inline-flex; align-items: center; gap: .45rem; min-height: 2.75rem; padding: 0 1.1rem; border-radius: 99px; background: var(--surface); border: 2px solid var(--line); box-shadow: 0 2px 0 var(--ledge); font-size: 1.5rem; font-weight: 800; color: var(--heading); font-variant-numeric: tabular-nums; }
.mv2-chip { display: inline-flex; align-items: center; gap: .35rem; min-height: 2rem; padding: .1rem .75rem; border-radius: 99px; background: var(--surface-2); color: var(--text); font-weight: 700; font-size: .85rem; }
.mv2-chip .mv2-sub { font-weight: 600; color: var(--muted); }
.mv2-combo { background: var(--gold-soft); color: var(--gold-text); }
.mv2-combo[hidden] { display: none; }
.mv2-h { margin: .7rem 0 .9rem; font-size: 1.2rem; line-height: 1.3; text-align: center; color: var(--heading); font-weight: 800; }
.mv2-cols { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem 1rem; align-items: start; }
.mv2-col { display: grid; grid-template-rows: auto; grid-auto-rows: var(--mv2-h, 4.5rem); gap: .65rem; min-width: 0; }
.mv2-lab { font-weight: 800; font-size: .85rem; color: var(--muted); letter-spacing: .02em; padding-inline: .3rem; height: auto !important; }
.mv2-tile { position: relative; display: flex; align-items: center; justify-content: center; gap: .4rem; min-height: 2.75rem; height: 100%; padding: .4rem 2rem; border-radius: 1rem; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; font-weight: 700; font-size: .98rem; line-height: 1.2; text-align: center; cursor: pointer; box-shadow: 0 4px 0 var(--ledge); transition: transform .12s var(--ease-std, ease), box-shadow .12s, border-color .12s, background-color .12s, opacity .25s; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.mv2-tile[data-k="en"] { font-size: 1.05rem; font-weight: 800; color: var(--heading); }
.mv2-txt { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; hyphens: auto; min-width: 0; }
.mv2-key { position: absolute; inset-inline-start: .55rem; top: 50%; transform: translateY(-50%); width: 1.15rem; height: 1.15rem; border-radius: .35rem; background: var(--surface-2); color: var(--faint); font-size: .68rem; font-weight: 800; display: none; place-items: center; }
@media (hover: hover) and (pointer: fine) { .mv2-key { display: grid; } .mv2-tile:hover:not(:disabled):not(.sel) { border-color: var(--accent); transform: translateY(-1px); } }
.mv2-ic { position: absolute; inset-inline-end: .6rem; top: 50%; transform: translateY(-50%); font-size: 1.1rem; font-weight: 900; line-height: 1; }
.mv2-tile:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 1px 0 var(--ledge); }
.mv2-tile:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
.mv2-tile.sel { border-color: var(--primary); background: var(--primary-soft); box-shadow: 0 4px 0 color-mix(in srgb, var(--primary) 55%, transparent), 0 8px 18px color-mix(in srgb, var(--primary) 22%, transparent); transform: translateY(-2px); color: var(--primary-text); }
.mv2-tile.bad { border-color: var(--again); background: var(--again-soft); color: var(--again-text); box-shadow: 0 4px 0 color-mix(in srgb, var(--again) 60%, black); }
.mv2-tile.bad .mv2-ic { color: var(--again-text); }
.mv2-tile.ok { border-color: var(--line); background: var(--surface-2); color: var(--faint); box-shadow: none; transform: none; cursor: default; }
.mv2-tile.ok .mv2-txt { text-decoration: line-through; text-decoration-thickness: 1px; }
.mv2-tile.ok .mv2-ic { color: var(--done); }
.mv2-hint { margin-top: 1rem; }
.mv2-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (min-width: 900px) { .mv2 { --mv2-h: 5rem; } .mv2-tile { font-size: 1.05rem; } .mv2-tile[data-k="en"] { font-size: 1.15rem; } .mv2-h { font-size: 1.4rem; } }
@media (max-width: 380px) { .mv2-tile { padding-inline: 1.7rem; font-size: .9rem; } .mv2-tile[data-k="en"] { font-size: .98rem; } }
@media (prefers-reduced-motion: no-preference) {
  .mv2-tile.bad { animation: mv2Shake .4s ease-in-out; }
  .mv2-tile.ok { animation: mv2Pop .38s cubic-bezier(.34, 1.56, .64, 1); }
  .mv2-combo.pop { animation: mv2Pop .38s cubic-bezier(.34, 1.56, .64, 1); }
  .mv2-chip.hit { animation: mv2Shake .4s ease-in-out; }
}
@keyframes mv2Shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-3px); } 80% { transform: translateX(3px); } }
@keyframes mv2Pop { 0% { transform: scale(1); } 45% { transform: scale(1.07); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .mv2-tile, .mv2-prog i { transition: none; } .mv2-tile.sel { transform: none; } }
`;
  const css = () => { const d = g.document; if (d && !d.getElementById('mv2Css')) { const s = d.createElement('style'); s.id = 'mv2Css'; s.textContent = CSS; d.head.appendChild(s); } };
  const fold = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const no = v => v === false || v === '0' || v === 'false';
  const cfgV = () => { try { return JSON.parse(g.localStorage.getItem('lk.cfg') || '{}').v || {}; } catch (e) { return {}; } };
  const on = () => { try { const f = g.localStorage.getItem('vb.flag.matchv2'); if (f === '0') return false; if (f === '1') return true; } catch (e) { /* bỏ qua */ } return !no(cfgV().matchv2); };

  // độ rộng hiển thị: chữ CJK/Hàn/Thái ≈ 2 ô
  const wide = c => (c >= 0x2E80 && c <= 0xA4CF) || (c >= 0xAC00 && c <= 0xD7A3) || (c >= 0xF900 && c <= 0xFAFF) || (c >= 0xFF00 && c <= 0xFFEF);
  const wOf = s => { let n = 0; for (const ch of s) n += wide(ch.codePointAt(0)) ? 2 : 1; return n; };
  // Nghĩa NGẮN nhất = nghĩa đầu (đã xếp theo độ phổ biến): bỏ chú thích trong ngoặc, cắt ở ; , / |, nếu vẫn dài thì cắt ở ranh giới từ + "…"
  function shortMean(s, max = 28) {
    s = String(s == null ? '' : s).replace(/\([^)]*\)|（[^）]*）|\[[^\]]*\]|【[^】]*】/g, ' ').replace(/\s+/g, ' ').trim();
    const segs = s.split(/\s*[;；,，、]\s*|\s+\/\s+|\s*\|\s*|\s+[-–—]\s+/).map(x => x.replace(/^(?:n|v|adj|adv|prep|conj|pron|danh từ|động từ|tính từ)\.\s*/i, '').trim()).filter(Boolean);
    let out = segs[0] || s;
    if (out && wOf(out) <= 3 && segs[1] && wOf(out + ', ' + segs[1]) <= max) out = out + ', ' + segs[1]; // nghĩa đầu quá cụt ("sự") → ghép thêm nghĩa kế
    if (wOf(out) > max) {
      let acc = '', w = 0;
      const toks = /\s/.test(out) ? out.split(' ') : Array.from(out);
      const glue = /\s/.test(out) ? ' ' : '';
      for (const tk of toks) { const add = wOf(tk) + (acc && glue ? 1 : 0); if (w + add > max - 1) break; acc += (acc && glue ? glue : '') + tk; w += add; }
      out = (acc || Array.from(out).slice(0, max - 1).join('')).replace(/[\s,;:.\-–—]+$/, '') + '…';
    }
    return out.replace(/[\s,;:.]+$/, '');
  }

  const GRAM = new Set('a an the and or but of to in on at by for from with as be am is are was were will would shall that than'.split(' '));
  const isFunc = w => (g.Distract && g.Distract.isFunc) ? g.Distract.isFunc(w) : GRAM.has(fold(w && w.word));
  const defShuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let LAST = new Set(); // từ của ván trước (cùng phiên): ván sau không lặp nếu kho đủ lớn
  const resetLast = () => { LAST = new Set(); };

  /* build(list, { n, mean, avoid, shuffle, max }) → { items, left, right, labels }
   * - đúng n cặp (hoặc ít hơn nếu kho thiếu từ khác nghĩa; < 3 → items rỗng-ish, nơi gọi xử lý)
   * - không hai ô nghĩa trùng/đồng nghĩa gần (Distract.distinct) và không hai từ trùng; nhãn đã rút gọn là thứ được so
   * - ưu tiên từ CHƯA có ở ván trước (avoid) rồi mới bù bằng từ cũ */
  function build(list, o = {}) {
    const n = o.n || 6, shuf = o.shuffle || defShuffle, meanFn = o.mean || (x => x.vi || x.def || ''), max = o.max || 28;
    const avoid = o.avoid || LAST, memo = new Map();
    const lab = w => { if (!memo.has(w)) memo.set(w, shortMean(meanFn(w), max)); return memo.get(w); };
    const seen = new Set();
    let pool = (list || []).filter(w => w && w.word && lab(w) && !seen.has(fold(w.word)) && seen.add(fold(w.word)));
    const real = pool.filter(w => !isFunc(w)); if (real.length >= n) pool = real;
    const fresh = pool.filter(w => !avoid.has(fold(w.word))), stale = pool.filter(w => avoid.has(fold(w.word)));
    const ordered = fresh.length >= n ? shuf(fresh) : shuf(fresh).concat(shuf(stale));
    let items = g.Distract && g.Distract.distinct ? g.Distract.distinct(ordered, n, { mean: lab }) : [];
    if (items.length < Math.min(n, ordered.length) && !(g.Distract && g.Distract.distinct)) { // dự phòng khi chưa có Distract: chỉ bắt nhãn khác nhau
      const used = new Set(); items = [];
      for (const w of ordered) { const k = fold(lab(w)); if (items.length < n && !used.has(k)) { used.add(k); items.push(w); } }
    }
    const left = shuf(items.map((w, i) => i)), derange = a => { // hai cột trộn riêng; tránh cặp đúng nằm ngang hàng (dễ đoán)
      let best = a, bf = 99;
      for (let k = 0; k < 24; k++) { const b = shuf(a); const f = b.filter((v, i) => v === left[i]).length; if (f < bf) { bf = f; best = b; if (f === 0) break; } }
      return best;
    };
    const right = items.length > 2 ? derange(items.map((w, i) => i)) : shuf(items.map((w, i) => i));
    return { items, left, right, labels: items.map(lab), full: items.map(meanFn) };
  }
  const remember = items => { LAST = new Set((items || []).map(w => fold(w.word))); };

  // thời gian tính điểm = thời gian chơi + 1 giây mỗi lần sai (một công thức cho đồng hồ, tổng kết, kỷ lục)
  const tally = (ms, misses) => +(Math.max(0, ms) / 1000 + (misses | 0)).toFixed(1);
  const comboOf = (streak) => streak >= 2 ? streak : 0;

  /* play(ctx) – vẽ và chạy ván. ctx = { view, t, UI, App, Sfx, items, left, right, labels, title, backHref, speak, onDone(res) }
   * onDone({ items, misses, time, wrongW:Set(word), lat:{word:ms}, perfect }) */
  function play(ctx) {
    css();
    const { view, UI, App } = ctx, t = ctx.t, esc = UI.esc, Sfx = g.Sfx, doc = g.document;
    const items = ctx.items, labels = ctx.labels, N = items.length;
    const reduce = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const side = (idxs, kind) => idxs.map((id, pos) => `<button type="button" class="mv2-tile" data-k="${kind}" data-id="${id}" aria-keyshortcuts="${kind === 'en' ? pos + 1 : 'ABCDEFGH'[pos]}" aria-pressed="false"${kind === 'en' ? ' lang="en" dir="ltr"' : ''}${kind === 'vi' && labels[id] !== ctx.full[id] ? ` title="${esc(ctx.full[id])}"` : ''}><span class="mv2-key" aria-hidden="true">${kind === 'en' ? pos + 1 : 'ABCDEFGH'[pos]}</span><span class="mv2-txt">${esc(kind === 'en' ? items[id].word : labels[id])}</span><span class="mv2-ic" aria-hidden="true"></span></button>`).join('');
    view.innerHTML = `<div class="study-wrap mv2" style="max-width:760px">
      <div class="mv2-top"><a class="icon-btn" href="${ctx.backHref}" title="${esc(t('Thoát'))}" aria-label="${esc(t('Thoát'))}">✕</a>
        <div class="mv2-prog" role="progressbar" aria-label="${esc(t('Ghép từ với nghĩa đúng'))}" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="0"><i id="mv2Bar" style="width:0%"></i></div>
        <span class="mv2-count" id="mv2Cnt" aria-hidden="true">0/${N}</span></div>
      <div class="mv2-hud"><span class="mv2-timer" id="mv2Timer" role="timer" aria-label="${esc(t('Thời gian'))}"><span aria-hidden="true">⏱</span> <b id="timer">0.0s</b></span>
        <span class="mv2-chip" id="mv2Pen" title="${esc(t('Mỗi lần ghép sai +1 giây phạt'))}"><span aria-hidden="true">✕</span> <b id="mv2Miss">0</b> <span class="mv2-sub">${esc(t('Mỗi lần ghép sai +1 giây phạt'))}</span></span>
        <span class="mv2-chip mv2-combo" id="mv2Combo" hidden aria-label="${esc(t('Đúng liên tiếp'))}"><span aria-hidden="true">🔥</span> <b id="mv2Cx">x2</b></span></div>
      <h1 class="mv2-h">${esc(ctx.title)}</h1>
      <div class="mv2-cols" style="--n:${N}">
        <div class="mv2-col" role="group" aria-label="${esc(t('Tiếng Anh'))}"><div class="mv2-lab" aria-hidden="true">${esc(t('Tiếng Anh'))}</div>${side(ctx.left, 'en')}</div>
        <div class="mv2-col" role="group" aria-label="${esc(t('Nghĩa'))}"><div class="mv2-lab" aria-hidden="true">${esc(t('Nghĩa'))}</div>${side(ctx.right, 'vi')}</div>
      </div>
      <p class="mv2-hint small muted center">${esc(t('Chạm một từ, rồi chạm nghĩa tương ứng'))}</p>
      <div class="mv2-live" id="mv2Live" role="status" aria-live="polite"></div></div>`;
    const $ = s => view.querySelector(s), tiles = Array.from(view.querySelectorAll('.mv2-tile'));
    const by = {}; tiles.forEach(b => { by[b.dataset.k + b.dataset.id] = b; });
    let sel = null, left = N, misses = 0, streak = 0, acc = 0, last = doc.hidden ? 0 : performance.now(), done = false;
    const wrongW = new Set(), lat = {}; let tPair = 0;
    const tick = () => { const now = performance.now(); if (last) acc += now - last; last = doc.hidden ? 0 : now; };
    const paint = () => { const el = $('#timer'); if (el) el.textContent = tally(acc + (last ? performance.now() - last : 0), misses).toFixed(1) + 's'; };
    const iv = setInterval(() => { if (!done) { tick(); paint(); } }, 100);
    const vis = () => { if (doc.hidden) { tick(); last = 0; } else if (!done) last = performance.now(); };
    doc.addEventListener('visibilitychange', vis);
    const live = m => { const e = $('#mv2Live'); if (e) e.textContent = m; };
    const unsel = () => { if (sel) { sel.classList.remove('sel'); sel.setAttribute('aria-pressed', 'false'); sel = null; } };
    const setSel = b => { unsel(); sel = b; b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); };
    const pick = b => {
      if (done || b.disabled || b.classList.contains('ok')) return;
      if (b.dataset.k === 'en' && ctx.speak) ctx.speak(items[+b.dataset.id].word);
      if (!sel) { setSel(b); if (Sfx && Sfx.pop) Sfx.pop(); return; }
      if (sel === b) { unsel(); return; }
      if (sel.dataset.k === b.dataset.k) { setSel(b); if (Sfx && Sfx.pop) Sfx.pop(); return; } // cùng cột = đổi ý, không phải ghép sai
      const a = sel, same = a.dataset.id === b.dataset.id, w = items[+b.dataset.id];
      unsel();
      if (same) {
        tick(); lat[w.word] = Math.round(acc - tPair); tPair = acc;
        [a, b].forEach(x => { x.classList.add('ok'); x.disabled = true; x.setAttribute('aria-disabled', 'true'); x.querySelector('.mv2-ic').textContent = '✓'; });
        if (Sfx && Sfx.answer) Sfx.answer(true, { el: b });
        left--; streak++; const done0 = N - left;
        $('#mv2Bar').style.width = done0 / N * 100 + '%'; $('#mv2Cnt').textContent = done0 + '/' + N; $('.mv2-prog').setAttribute('aria-valuenow', done0);
        const cb = comboOf(streak), ce = $('#mv2Combo'); if (ce) { ce.hidden = !cb; $('#mv2Cx').textContent = 'x' + cb; if (cb && !reduce) { ce.classList.remove('pop'); void ce.offsetWidth; ce.classList.add('pop'); } }
        live(t('Đúng') + ' · ' + t('Đã ghép {n}/{total} cặp', { n: done0, total: N }));
        if (!left) finish();
      } else {
        wrongW.add(items[+a.dataset.id].word); wrongW.add(w.word); misses++; streak = 0;
        const ce = $('#mv2Combo'); if (ce) ce.hidden = true;
        $('#mv2Miss').textContent = misses; const pe = $('#mv2Pen'); if (pe && !reduce) { pe.classList.remove('hit'); void pe.offsetWidth; pe.classList.add('hit'); }
        if (Sfx && Sfx.answer) Sfx.answer(false, { el: b });
        [a, b].forEach(x => { x.classList.add('bad'); x.querySelector('.mv2-ic').textContent = '✕'; });
        live(t('Sai, +1 giây'));
        setTimeout(() => [a, b].forEach(x => { x.classList.remove('bad'); const i = x.querySelector('.mv2-ic'); if (i && !x.classList.contains('ok')) i.textContent = ''; }), 650);
        paint();
      }
    };
    tiles.forEach(b => { b.onclick = () => pick(b); });
    const key = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') { if (sel) { e.preventDefault(); unsel(); } return; }
      const k = e.key.length === 1 ? e.key : '', d = /^[1-9]$/.test(k) ? +k - 1 : -1, l = /^[a-hA-H]$/.test(k) ? k.toLowerCase().charCodeAt(0) - 97 : -1;
      const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      const col = d >= 0 ? view.querySelectorAll('.mv2-col')[0] : l >= 0 ? view.querySelectorAll('.mv2-col')[1] : null, i = d >= 0 ? d : l;
      const b = col && col.querySelectorAll('.mv2-tile')[i]; if (b) { e.preventDefault(); pick(b); }
    };
    doc.addEventListener('keydown', key);
    const stop = () => { clearInterval(iv); doc.removeEventListener('visibilitychange', vis); doc.removeEventListener('keydown', key); };
    App.cleanup = stop;
    function finish() {
      done = true; tick(); stop(); paint();
      remember(items);
      setTimeout(() => ctx.onDone({ items, misses, time: tally(acc, misses), wrongW, lat, perfect: !misses }), reduce ? 0 : 380);
    }
    const first = tiles[0]; if (first && g.matchMedia && !g.matchMedia('(pointer: coarse)').matches) try { first.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ }
    return { stop };
  }

  g.MatchV2 = { on, shortMean, build, tally, comboOf, play, remember, resetLast, fold };
})(typeof window !== 'undefined' ? window : globalThis);
