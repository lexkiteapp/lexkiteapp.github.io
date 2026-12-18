/* 🎯 Luyện nhanh 2 phút (gói lười ex480): 6 bài tập ngắn từ kho 480 bài Muse – nghe–chọn, ghép câu, sửa lỗi, hội thoại chọn lời.
 * Phản hồi tức thì (đúng/sai + Sfx/haptic), giải thích ngắn + 3 lỗi người Việt hay gặp, XP 1 lần/phiên (App.reward), màn kết chung (GameEnd).
 * Dữ liệu tách 4 gói lười cpack/ex480/ex-<loại>.js (self.EX480.<loại>), chỉ tải khi chơi. Cờ: vb.flag.ex480='0' tắt máy này; lk.cfg.v.ex480='0' kill switch.
 * Lõi thuần (core) kiểm bởi scripts/test/play-ex480.mjs. */
(function (g) {
  const KINDS = ['listen', 'build', 'fix', 'branch'], PICK = { best: 2, ok: 1, bad: 0 }, SEEN = 'lk.ex480.seen';
  const hash = s => { let a = 2166136261; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return a; };
  const rng = seed => { let a = hash(seed) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => String(s || '').toLowerCase().replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ').trim();
  /** CEFR của người học → mức bài (A2/B1/B2): A1–A2 → A2, B1 → B1, B2 trở lên → B2. */
  const levelOf = c => { const v = String(c || '').toUpperCase(); return /^A/.test(v) ? 'A2' : /^B1/.test(v) ? 'B1' : /^[BC]/.test(v) ? 'B2' : 'B1'; };
  /** 6 bài: mỗi loại 1 + 2 bài từ nghe/ghép/sửa; ưu tiên đúng mức, chưa làm (seen); hết thì làm lại. Thứ tự dễ → khó: nghe, ghép, sửa, ghép/sửa, hội thoại. */
  function pickSession(data, seen, level, seed) {
    const r = rng(seed), S = new Set(seen || []), out = [];
    const take = k => { const all = data[k] || [], fresh = all.filter(x => !S.has(x.id)), pool = (fresh.length ? fresh : all), lv = pool.filter(x => x.level === level), c = lv.length ? lv : pool; if (!c.length) return null; const it = c[Math.floor(r() * c.length)]; S.add(it.id); return { kind: k, it }; };
    for (const k of ['listen', 'build', 'fix', 'build', 'fix', 'branch']) { const x = take(k); if (x) out.push(x); }
    return out;
  }
  /** Hội thoại: tổng điểm best=2/ok=1/bad=0 trên 3 lượt; đạt ≥ 4/6. */
  const branchScore = picks => { const pts = picks.reduce((s, q) => s + (PICK[q] || 0), 0); return { pts, max: picks.length * 2, pass: pts >= picks.length * 4 / 3 }; };
  /** Ghép câu: so theo chữ thường, bỏ dấu câu → "We have lived in this city for five years." trùng mọi cách xếp đúng. */
  const buildOk = (tiles, target) => norm(tiles.join(' ')) === norm(target);
  const xpOf = (right, total) => (g.Game && g.Game.xpFor ? g.Game.xpFor('game', { right, total }) : right * 3);

  const on = () => { try { const f = g.localStorage.getItem('vb.flag.ex480'); if (f === '0') return false; if (f === '1') return true; const c = JSON.parse(g.localStorage.getItem('lk.cfg') || '{}'); return !(c.v && [false, 0, '0', 'false'].includes(c.v.ex480)); } catch (e) { return true; } };
  const CSS = `.ex4{max-width:34rem;margin:0 auto;padding:.5rem .25rem 6rem;display:flex;flex-direction:column;gap:.75rem}.ex4-top{display:flex;align-items:center;gap:.6rem}.ex4-bar{flex:1;height:.5rem;border-radius:9999px;background:var(--line);overflow:hidden}.ex4-bar>i{display:block;height:100%;background:var(--accent,#0D6964);border-radius:inherit;transition:width .3s ease}
.ex4-h{font-size:1.1rem;font-weight:700;margin:0}.ex4-q{font-size:1rem;margin:0}.ex4-box{border:1px solid var(--line);border-radius:.75rem;background:var(--surface);padding:.75rem}.ex4-opt{display:block;width:100%;text-align:left;min-height:48px;padding:.65rem .8rem;margin-top:.5rem;border-radius:.75rem;border:2px solid var(--line);background:var(--surface);color:inherit;font:inherit;cursor:pointer}.ex4-opt:focus-visible,.ex4-chip:focus-visible,.ex4-go:focus-visible{outline:3px solid var(--accent,#0D6964);outline-offset:2px}
.ex4-opt.ok,.ex4-chip.ok{border-color:var(--good,#2FBF71);background:var(--good-soft,#e5f7ee)}.ex4-opt.bad{border-color:var(--again,#E5502F);background:var(--again-soft,#fdebe6)}.ex4-opt.mid{border-color:var(--gold,#FFB054);background:var(--gold-soft,#fff3e0)}.ex4-opt[disabled]{cursor:default}
.ex4-tiles{display:flex;flex-wrap:wrap;gap:.45rem;min-height:3rem;padding:.5rem;border-bottom:2px solid var(--line)}.ex4-chip{min-height:44px;padding:.4rem .75rem;border-radius:.65rem;border:2px solid var(--line);background:var(--surface);color:inherit;font:inherit;cursor:pointer}.ex4-chip[disabled]{opacity:.35}
.ex4-sheet{border-radius:.9rem;padding:.8rem;border:2px solid}.ex4-sheet.ok{border-color:var(--good,#2FBF71);background:var(--good-soft,#e5f7ee)}.ex4-sheet.bad{border-color:var(--again,#E5502F);background:var(--again-soft,#fdebe6)}.ex4-sheet p{margin:.25rem 0}.ex4-sheet details{margin-top:.4rem}.ex4-sheet summary{cursor:pointer;font-weight:700}
.ex4-go{min-height:48px;padding:.7rem 1rem;border-radius:.8rem;border:0;background:var(--accent,#0D6964);color:#fff;font:inherit;font-weight:700;cursor:pointer;width:100%}.ex4-go[disabled]{opacity:.4;cursor:default}.ex4-ear{align-self:flex-start;min-height:44px;padding:.5rem .9rem;border-radius:9999px;border:2px solid var(--line);background:var(--surface);color:inherit;font:inherit;cursor:pointer}
@media (prefers-reduced-motion:no-preference){.ex4-sheet{animation:ex4in .18s ease-out}@keyframes ex4in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}`;
  const css = () => { const d = g.document; if (d && !d.getElementById('ex4Css')) { const s = d.createElement('style'); s.id = 'ex4Css'; s.textContent = CSS; d.head.appendChild(s); } };
  const lazyData = () => g.EX480 && KINDS.every(k => g.EX480[k]) ? Promise.resolve() : g.App.need('ex480').catch(() => {});

  async function run(H) {
    const App = g.App, view = App.view, esc = g.UI.esc, t = g.t, hash0 = g.location.hash, ls = g.localStorage, SR = (a, ...x) => { try { return a && a(...x); } catch (e) { /* bỏ qua */ } };
    if (!on()) { SR(g.UI.toast, t('Chế độ khác')); g.location.hash = '#/practice'; return; }
    css(); view.innerHTML = '<div class="ex4" aria-busy="true"></div>';
    await lazyData();
    if (g.location.hash !== hash0) return;
    if (!g.EX480 || !KINDS.every(k => g.EX480[k])) { SR(g.UI.toast, t('Không tải được – thử lại sau')); g.location.hash = '#/practice'; return; }
    let seen = []; try { seen = JSON.parse(ls.getItem(SEEN) || '[]'); } catch (e) { /* bỏ qua */ }
    const p = ((App.state && App.state.settings) || {}).placement || {}, level = levelOf(p.vCefr || p.gCefr || (App.state && App.state.settings && App.state.settings.cefr));
    const items = pickSession(g.EX480, seen, level, Date.now() + '|' + level), N = items.length;
    let i = 0, right = 0, xpGot = 0; const wrong = [];
    const live = (ok, ans) => SR(g.Sfx && g.Sfx.verdict, ok, ans);
    const sheet = (ok, it, head, extra) => {
      const ve = (it.viet_errors || []).map(v => `<li><span lang="en"><s>${esc(v.wrong_en)}</s> → <b>${esc(v.right_en)}</b></span><br><small lang="en">${esc(v.note_en)}</small></li>`).join('');
      return `<div class="ex4-sheet ${ok ? 'ok' : 'bad'}" role="status"><p><b>${ok ? '✓ ' : '✗ '}${esc(head)}</b></p>${extra || ''}<p lang="en">${esc(it.explain_en || '')}</p>${ve ? `<details><summary>${esc(t('Lỗi người Việt hay gặp'))}</summary><ul>${ve}</ul></details>` : ''}<button type="button" class="ex4-go" id="ex4Next" style="margin-top:.6rem">${esc(t('Tiếp tục'))}</button></div>`;
    };
    const frame = (title, body) => { view.innerHTML = `<div class="ex4"><div class="ex4-top"><a class="icon-btn" href="#/practice" aria-label="${esc(t('Chế độ khác'))}">✕</a><div class="ex4-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${i}"><i style="width:${Math.round(i / N * 100)}%"></i></div><span class="muted">${esc(t('Câu {a}/{b}', { a: i + 1, b: N }))}</span></div><h2 class="ex4-h">${esc(title)}</h2>${body}<div id="ex4Fb"></div></div>`; return view.querySelector('.ex4'); };
    const verdict = (ok, el, ans) => { if (ok) right++; else wrong.push(items[i].it.id); SR(g.Sfx && g.Sfx.answer, ok, { el, answer: ans }); };
    const done = () => { i++; i < N ? show() : finish(); };
    const wireNext = () => { const b = view.querySelector('#ex4Next'); if (b) { b.onclick = done; b.focus({ preventScroll: false }); } };
    const speakLines = it => { const text = it.script.map(s => s.text).join(' ... '); SR(g.UI.speak, text, H && H.accent ? H.accent() : 'en-US'); };

    function pickOne(title, it, stem, opts, ok0, kindExtra) { // nghe–chọn · sửa lỗi: 3 đáp án, chấm ngay
      const root = frame(title, `${stem}<div>${opts.map((o, k) => `<button type="button" class="ex4-opt" data-k="${k}" lang="en">${esc(o)}</button>`).join('')}</div>`);
      if (kindExtra) kindExtra(root);
      root.querySelectorAll('.ex4-opt').forEach(b => { b.onclick = () => {
        const k = +b.dataset.k, ok = k === ok0; root.querySelectorAll('.ex4-opt').forEach(x => { x.disabled = true; if (+x.dataset.k === ok0) x.classList.add('ok'); });
        if (!ok) b.classList.add('bad'); verdict(ok, b, opts[ok0]);
        root.querySelector('#ex4Fb').innerHTML = sheet(ok, it, ok ? t('Đúng rồi!') : t('Chưa đúng'), kindExtra && it.script ? `<p lang="en" class="muted">${it.script.map(s => `<b>${esc(s.spk)}:</b> ${esc(s.text)}`).join('<br>')}</p>` : ''); wireNext();
      }; });
    }
    function showListen(it) {
      pickOne(t('Nghe và chọn đáp án'), it, `<button type="button" class="ex4-ear" id="ex4Ear" aria-label="${esc(t('Nghe lại'))}">🔊 ${esc(t('Nghe lại'))}</button><p class="ex4-q" lang="en">${esc(it.question_en)}</p>`, it.options, it.answer, root => { const e = root.querySelector('#ex4Ear'); e.onclick = () => speakLines(it); setTimeout(() => speakLines(it), 250); });
    }
    function showFix(it) { pickOne(t('Chọn câu đúng'), it, `<div class="ex4-box"><p class="ex4-q" lang="en"><s>${esc(it.wrong_en)}</s></p></div>`, it.options, it.answer); }
    function showBuild(it) {
      const r = rng(it.id), all = shuffle([...it.chunks, ...(it.distractors || [])].map((c, k) => ({ c, k })), r), put = [];
      const root = frame(t('Ghép câu tiếng Anh'), `<p class="ex4-q">${esc(it.prompt_vi)}</p><div class="ex4-tiles" id="ex4Ans" lang="en" aria-live="polite"></div><div class="ex4-tiles" id="ex4Bank" lang="en" style="border:0"></div><button type="button" class="ex4-go" id="ex4Chk" disabled>${esc(t('Kiểm tra đáp án'))}</button>`);
      const paint = () => {
        root.querySelector('#ex4Ans').innerHTML = put.map(k => `<button type="button" class="ex4-chip" data-u="${k}">${esc(all.find(x => x.k === k).c)}</button>`).join('');
        root.querySelector('#ex4Bank').innerHTML = all.map(x => `<button type="button" class="ex4-chip" data-a="${x.k}"${put.includes(x.k) ? ' disabled' : ''}>${esc(x.c)}</button>`).join('');
        root.querySelector('#ex4Chk').disabled = !put.length; SR(g.Sfx && g.Sfx.pop);
        root.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { put.push(+b.dataset.a); paint(); }; });
        root.querySelectorAll('[data-u]').forEach(b => { b.onclick = () => { put.splice(put.indexOf(+b.dataset.u), 1); paint(); }; });
      };
      paint();
      root.querySelector('#ex4Chk').onclick = e => {
        const tiles = put.map(k => all.find(x => x.k === k).c), ok = buildOk(tiles, it.target_en);
        root.querySelectorAll('.ex4-chip').forEach(b => { b.disabled = true; }); e.target.hidden = true; root.querySelector('#ex4Ans').classList.add(ok ? 'ok' : 'bad'); verdict(ok, root.querySelector('#ex4Ans'), it.target_en);
        root.querySelector('#ex4Fb').innerHTML = sheet(ok, it, ok ? t('Đúng rồi!') : t('Chưa đúng'), `<p lang="en"><b>${esc(it.target_en)}</b></p>`); wireNext();
      };
    }
    function showBranch(it) {
      const r = rng(it.id), picks = []; let n = 0;
      const turn = () => {
        const tu = it.turns[n], ch = shuffle(tu.choices, r);
        const root = frame(t('Hội thoại: chọn lời hay nhất'), `${n ? '' : `<div class="ex4-box"><p lang="en" class="muted">${esc(it.setting_en)}</p></div>`}<div class="ex4-box"><p lang="en"><b>${esc(it.npc)}:</b> ${esc(tu.npc_en)}</p></div><div>${ch.map((c, k) => `<button type="button" class="ex4-opt" data-k="${k}" lang="en">${esc(c.text_en)}</button>`).join('')}</div>`);
        root.querySelectorAll('.ex4-opt').forEach(b => { b.onclick = () => {
          const c = ch[+b.dataset.k]; picks.push(c.quality); root.querySelectorAll('.ex4-opt').forEach(x => { x.disabled = true; const q = ch[+x.dataset.k].quality; if (q === 'best') x.classList.add('ok'); });
          b.classList.add(c.quality === 'best' ? 'ok' : c.quality === 'ok' ? 'mid' : 'bad'); SR(g.Sfx && g.Sfx.answer, c.quality !== 'bad', { el: b, answer: '' });
          const last = n + 1 >= it.turns.length;
          root.querySelector('#ex4Fb').innerHTML = `<div class="ex4-sheet ${c.quality === 'bad' ? 'bad' : 'ok'}" role="status"><p lang="en"><b>${esc(it.npc)}:</b> ${esc(c.reply_en)}</p><p lang="en">${esc(c.feedback_en)}</p><button type="button" class="ex4-go" id="ex4Step" style="margin-top:.6rem">${esc(t('Tiếp tục'))}</button></div>`;
          const s = root.querySelector('#ex4Step'); s.focus(); s.onclick = () => { n++; if (!last) return turn(); const sc = branchScore(picks); if (sc.pass) right++; else wrong.push(it.id); live(sc.pass); frame(t('Hội thoại: chọn lời hay nhất'), '').querySelector('#ex4Fb').innerHTML = sheet(sc.pass, it, `${sc.pts}/${sc.max}`, ''); wireNext(); };
        }; });
      };
      turn();
    }
    function show() { const { kind, it } = items[i]; ({ listen: showListen, build: showBuild, fix: showFix, branch: showBranch })[kind](it); }
    async function finish() {
      const ids = new Set(seen); items.forEach(x => ids.add(x.it.id)); try { ls.setItem(SEEN, JSON.stringify([...ids].slice(-480))); } catch (e) { /* bỏ qua */ }
      xpGot = xpOf(right, N); try { await App.reward({ quizzes: 1, ex480: 1, perfect: right === N ? 1 : 0, xp: xpGot }); } catch (e) { /* bỏ qua */ }
      await App.need('gend').catch(() => {});
      if (g.location.hash === hash0 && g.GameEnd) g.GameEnd.show(view, { icon: '🎯', chip: t('Luyện nhanh 2 phút'), head: t('Đúng {a}/{b} câu', { a: right, b: N }), acc: Math.round(right / N * 100), xp: xpGot, tiles: [[right + '/' + N, t('Đúng')]],
        again: { label: t('Luyện tiếp'), fn: () => run(H) }, rev: { label: t('Chế độ khác'), href: '#/practice' } });
      SR(H && H.practiceDone, { mode: 'ex480', src: '', pct: Math.round(right / N * 100) });
    }
    if (!N) { g.location.hash = '#/practice'; return; }
    show();
  }
  g.PlayEx480 = { run, core: { pickSession, branchScore, buildOk, levelOf, norm } };
})(typeof self !== 'undefined' ? self : this);
