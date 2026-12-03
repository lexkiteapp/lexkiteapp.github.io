/* 🇯🇵 Chữ cái tiếng Nhật (#/practice/jak, japanese-course.md W1a): hiragana + katakana theo hàng, 3 bài mỗi hàng – nhìn chữ chọn cách đọc (rk), nghe chọn chữ (lk), viết theo thứ tự nét (wr) – và bài cặp dễ lẫn (cf).
 * Khung Stitch CÓ SẴN của bài học – dùng chung js/espr.js qua App.esQ / esFoot / esEnd, không CSS mới; danh sách hàng dùng lớp card/chip/btn có sẵn.
 * Chấm nét (trên máy, không gửi gì đi): mỗi nét vẽ so điểm đầu/cuối với nét KanjiVG cùng thứ tự (khung 109 đơn vị, sai số ≤ 22); đạt khi đủ số nét và ≥ 80 % nét khớp.
 * Dữ liệu tải lười: packs/tl/ja/kana.js (nét KanjiVG CC BY-SA 3.0 + romaji/IPA sinh bằng scripts/target/ja-kanji.mjs). Gói này ngoài cpack (bundle jakana). */
(function () {
  const { $, esc } = UI, App = window.App, view = App.view, N = 8, TOL = 22, SV = 'http://www.w3.org/2000/svg';
  const ROWS = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わをん', 'がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'];
  const KEY = 'lk.ja.kana', kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* riêng tư */ } return null; };
  const stats = () => { try { return JSON.parse(ls(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const bump = (c, ok) => { const s = stats(), r = s[c] = s[c] || [0, 0]; r[1]++; if (ok) r[0]++; ls(KEY, JSON.stringify(s)); };
  const rnd = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const speak = (x, rate) => { try { UI.tts(x, 'ja-JP', rate || 0.8); } catch (e) { /* không có giọng */ } };
  const K = () => (self.JAX || {}).kana, E = c => K().hira[c] || K().kata[c];
  const chars = (sc, r) => [...ROWS[r]].map(c => (sc === 'k' ? kata(c) : c));
  const href = (sc, r, m) => `#/practice/jak?sc=${sc}&r=${r}&m=${m}`;
  const KIND = () => ({ rk: t('Nhìn chữ, chọn cách đọc'), lk: t('Nghe, chọn chữ'), wr: t('Viết theo thứ tự nét'), cf: t('Cặp dễ lẫn') });
  let S = null;

  function hub(sc) {
    const st = stats(), tab = (v, l) => `<a class="btn ${sc === v ? 'primary' : ''}" href="#/practice/jak?sc=${v}">${l}</a>`;
    view.innerHTML = `<div class="page-head"><div><h1>${esc(t('Chữ cái tiếng Nhật'))}</h1><p class="muted">${esc(t('Hiragana và katakana: nhận diện, nghe, viết nét'))}</p></div></div>
      <div class="row" style="margin-bottom:.8rem">${tab('h', 'ひらがな')}${tab('k', 'カタカナ')}<a class="btn" href="${href(sc, -1, 'cf')}">${esc(KIND().cf)}</a></div>` + ROWS.map((_, r) => {
      const cs = chars(sc, r);
      return `<section class="card"><div class="row">${cs.map(c => { const s = st[c], p = s && s[1] ? Math.round(s[0] / s[1] * 100) : null;
        return `<button type="button" class="btn sm" data-k="${c}" lang="ja"><b style="font-size:1.3rem">${c}</b> <span class="small muted">${esc(E(c).r || '')}</span>${p == null ? '' : ` <span class="chip ${p >= 80 ? 'ok' : ''}">${p}%</span>`}</button>`; }).join('')}</div>
        <div class="row" style="margin-top:.6rem"><a class="btn" href="${href(sc, r, 'rk')}">${esc(KIND().rk)}</a><a class="btn" href="${href(sc, r, 'lk')}">${esc(KIND().lk)}</a><a class="btn primary" href="${href(sc, r, 'wr')}">${esc(KIND().wr)}</a></div></section>`;
    }).join('');
    view.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => speak(b.dataset.k); });
  }

  // Câu hỏi: rk/lk = 4 phương án (bẫy ưu tiên cùng hàng + cặp dễ lẫn); wr = vẽ; cf = cặp dễ lẫn (nghe → chọn 1 trong 2)
  function pick(sc, r, m) {
    if (m === 'cf') return rnd(K().confuse.flatMap(p => p.map(a => ({ m, a, o: rnd(p) })))).slice(0, N);
    const cs = chars(sc, r), pool = Object.keys(sc === 'k' ? K().kata : K().hira).filter(c => E(c).r), out = [];
    for (const a of rnd(cs)) {
      const near = K().confuse.filter(p => p.includes(a)).flat().filter(c => c !== a && E(c).r), ds = rnd([...new Set([...near, ...rnd(cs.filter(c => c !== a)), ...rnd(pool)])].filter(c => c !== a && E(c).r !== E(a).r)).slice(0, 3);
      out.push({ m, a, o: rnd([a, ...ds]) });
    }
    return m === 'wr' ? out : rnd([...out, ...out]).slice(0, N);
  }

  App.jakana = async function (sc, r, m) {
    sc = sc === 'k' ? 'k' : 'h'; r = +r; const tok = App.routeToken();
    view.innerHTML = `<div class="card" role="status">${esc(t('Đang tải…'))}</div>`;
    const bad = () => { view.innerHTML = `<div class="card">${esc(t('Không tải được bài. Kiểm tra mạng rồi thử lại.'))}</div>`; };
    try { await Promise.all([App.need('espr'), App.loadScript(App.jaKana)]); } catch (e) { if (!App.routeStale(tok)) bad(); return; }
    if (App.routeStale(tok)) return;
    if (!K()) return bad();
    if (!['rk', 'lk', 'wr', 'cf'].includes(m) || (m !== 'cf' && !(r >= 0 && r < ROWS.length))) return hub(sc);
    if (!(window.ST2 && ST2['lesson-question'] && ST2['feedback-correct'] && ST2['feedback-wrong'] && ST2['lesson-complete'] && App.esQ)) return bad();
    S = { sc, r, m, items: pick(sc, r, m), i: 0, ok: 0, best: 0, run: 0 };
    ask();
  };

  function ask() {
    const it = S.items[S.i], e = E(it.a);
    S.pick = null; S.checked = false;
    const d = { close: '#/practice/jak?sc=' + S.sc, title: t('Chữ cái tiếng Nhật'), pct: Math.round(S.i / S.items.length * 100), combo: '', chip: S.m === 'cf' ? KIND().cf : chars(S.sc, S.r).join(' '), play: t('Nghe lại'), who: '', teacher: '', slow: '',
      opts: ['off', 'on', 'off', 'off'].map((v, i) => ({ v, o: '', k: 'ABCD'[i], t: '' })) };
    const body = App.esQ.frame(d), chk = $('#lsnCheck'), play = $('#lsnPlay'), sl = $('#lsnSlow'), sk = $('.lsn-skipb');
    chk.disabled = true; if (sl) sl.hidden = true; if (sk) sk.hidden = true;
    play.hidden = S.m === 'rk'; play.onclick = () => speak(it.a);
    const big = `<span lang="ja" style="font-size:3.2rem;line-height:1.1">${esc(it.a)}</span>`;
    $('#lsnBub').innerHTML = ST.lsnTag(KIND()[S.m], false) + (S.m === 'rk' ? ST.lsnSent(big, true) : S.m === 'wr' ? ST.lsnSent(`<b>${esc(e.r)}</b>`, true) + ST.lsnSub('/' + e.i + '/', 'ja') : ST.lsnSent('🔊', true));
    if (S.m === 'wr') return draw(body, it);
    const lab = o => (S.m === 'rk' ? E(o).r : o);
    chk.onclick = check;
    const paint = () => App.esQ.opts(it.o.map(lab), S.pick == null ? null : lab(S.pick), v => { S.pick = it.o.find(o => lab(o) === v); chk.disabled = false; paint(); }, () => S.checked, S.m === 'rk' ? 'en' : 'ja');
    paint();
    $('#lsnRep').onclick = () => window.open('#/report/new', '_blank');
    if (S.m !== 'rk') setTimeout(() => { if (S && S.items[S.i] === it) speak(it.a); }, 250);
  }

  // Bài viết: khung 109×109 (hệ toạ độ KanjiVG), chữ mờ làm nền, vẽ bằng con trỏ/ngón tay; "Thứ tự nét" chạy hoạt hình từng nét
  function draw(body, it) {
    const e = E(it.a), chk = $('#lsnCheck');
    body.className = 'flex flex-col items-center gap-3 mb-[1rem]';
    body.innerHTML = `<svg id="jkSvg" viewBox="0 0 109 109" width="260" height="260" role="img" aria-label="${esc(it.a)}" style="touch-action:none;border:2px solid var(--line,#ccc);border-radius:16px;background:var(--card,transparent);color:var(--text,currentColor)">
      <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="3 3"/><line x1="0" y1="54.5" x2="109" y2="54.5" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="3 3"/>
      <g id="jkGuide" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${e.s.map(p => `<path d="${p}"/>`).join('')}</g>
      <g id="jkAnim" fill="none" stroke="var(--primary,#2563eb)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></g><g id="jkInk" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"></g></svg>
      <div class="row"><button type="button" class="btn" id="jkShow">${esc(t('Thứ tự nét'))}</button><button type="button" class="btn" id="jkClr">${esc(t('Viết lại'))}</button></div><p class="small muted" id="jkN" aria-live="polite"></p>`;
    const svg = $('#jkSvg'), ink = $('#jkInk'), strokes = [], pt = ev => { const b = svg.getBoundingClientRect(); return [(ev.clientX - b.left) * 109 / b.width, (ev.clientY - b.top) * 109 / b.height]; };
    const cnt = () => { $('#jkN').textContent = `${strokes.length} / ${e.s.length}`; chk.disabled = !strokes.length; };
    let cur = null, path = null;
    svg.onpointerdown = ev => { if (S.checked) return; svg.setPointerCapture(ev.pointerId); cur = [pt(ev)]; path = document.createElementNS(SV, 'path'); ink.appendChild(path); };
    svg.onpointermove = ev => { if (!cur) return; cur.push(pt(ev)); path.setAttribute('d', 'M' + cur.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L')); };
    svg.onpointerup = svg.onpointercancel = () => { if (!cur) return; if (cur.length > 1) strokes.push(cur); else path.remove(); cur = null; cnt(); };
    $('#jkClr').onclick = () => { if (S.checked) return; strokes.length = 0; ink.textContent = ''; cnt(); };
    $('#jkShow').onclick = () => anim(e.s);
    chk.onclick = () => grade(score(e.s, strokes));
    $('#lsnRep').onclick = () => window.open('#/report/new', '_blank');
    cnt(); setTimeout(() => speak(it.a), 250);
  }
  function anim(paths) {
    const g = $('#jkAnim'); if (!g) return; g.textContent = '';
    paths.forEach((d, i) => { const p = document.createElementNS(SV, 'path'); p.setAttribute('d', d); g.appendChild(p); const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 600, delay: i * 700, fill: 'forwards' }); });
  }
  // Điểm nét: so điểm đầu/cuối nét người vẽ với nét mẫu cùng thứ tự
  function score(ref, mine) {
    const tmp = document.createElementNS(SV, 'path'); $('#jkAnim').appendChild(tmp); let hit = 0;
    ref.forEach((d, i) => { const m = mine[i]; if (!m) return; tmp.setAttribute('d', d); const L = tmp.getTotalLength(), a = tmp.getPointAtLength(0), b = tmp.getPointAtLength(L), s = m[0], z = m[m.length - 1];
      const near = (p, q) => Math.hypot(p.x - q[0], p.y - q[1]) <= TOL; if (near(a, s) && (L < 12 || near(b, z))) hit++; });
    tmp.remove(); return { hit, n: ref.length, ok: mine.length === ref.length && hit >= Math.ceil(ref.length * 0.8) };
  }

  function check() { if (S.checked || S.pick == null) return; grade(S.pick === S.items[S.i].a); }
  function grade(res) {
    if (S.checked) return; const it = S.items[S.i], e = E(it.a), ok = typeof res === 'object' ? res.ok : res;
    S.checked = true; S.run = ok ? S.run + 1 : 0; S.best = Math.max(S.best, S.run); if (ok) S.ok++; bump(it.a, ok);
    document.querySelectorAll('#lsnBody button').forEach(x => { x.disabled = true; });
    try { if (window.Sfx) (ok ? Sfx.correct : Sfx.wrong)(); } catch (er) { /* bỏ qua */ }
    const extra = `<span lang="ja" class="text-[13px]">${esc(it.a)} · ${esc(e.r)} /${esc(e.i)}/${e.ex ? ' · ' + esc(e.ex) : ''}</span>` + (typeof res === 'object' ? `<span class="text-[13px]">${esc(t('Đúng {n}/{m} nét', { n: res.hit, m: res.n }))}</span>` : '');
    const dd = { head: ok ? t('Tuyệt!') : t('Chưa đúng'), xp: '', answer: ok ? '' : (S.m === 'rk' ? e.r : it.a), tlabel: '', word: '', ipa: '', mean: '', a1: '', a2: '', acc1: '', acc2: '', url1: '', url2: '', ar1: '', ar2: '', say: '',
      qkind: KIND()[S.m], qpre: '', qpick: S.m === 'rk' ? E(S.pick || it.a).r : (S.pick || it.a), qpost: '', extra, boxes: '' };
    App.esFoot(ok, dd, '', next);
    if (S.m === 'wr' && !ok) anim(e.s);
    setTimeout(() => speak(it.a), 150);
  }
  function next() {
    const f = $('#lsnFoot'); if (f) f.remove();
    if (++S.i < S.items.length) return ask();
    App.esEnd({ tl: 'ja', n: S.items.length, ok: S.ok, first: S.ok, best: S.best, chip: KIND()[S.m], title: t('Chữ cái tiếng Nhật'), rev: t('Chữ cái tiếng Nhật'), revHref: '#/practice/jak?sc=' + S.sc, again: () => App.jakana(S.sc, S.r, S.m) });
  }
})();
