/* Hội thoại nghe-hiểu + nói trong luồng ngày (#/dlg[/<id>], ROADMAP-17-12 #13): 1 tình huống 6 lượt – NGHE câu của AI (chữ ẩn, bấm để xem) → CHỌN câu đáp hợp lý (hiểu) → NÓI lại câu đúng (mic, bỏ qua được).
 * Dữ liệu: gói web/cpack/dialog/<cấp>.js dựng từ content/muse-text/hoi-thoai (scripts/dialog/build-pack.mjs). Không gọi AI (0 hạn mức /api/ai). Chấm nói: Speak.score (speak/score.js).
 * Phần thuần (scripts/test/dlg-core.mjs): idFor · parse · grade · band. Cờ bật trong luồng ngày: vb.flag.dlg (tracks.js) – màn này luôn mở được bằng đường dẫn. */
(function (g) {
  const LV = ['A2', 'B1', 'B2', 'C1'], PER = 30, N = 6;
  // đường dẫn viết ĐỦ chữ để build-cpack băm tên + sửa tham chiếu (gói không nêu ở đây = mồ côi → đỏ)
  const PACK = { A2: 'cpack/dialog/A2.js', B1: 'cpack/dialog/B1.js', B2: 'cpack/dialog/B2.js', C1: 'cpack/dialog/C1.js' };

  /** idFor(cấp, ngày n ≥ 1) → 'RP-A2-004' – xoay vòng 30 hội thoại/cấp; cấp lạ → A2 */
  function idFor(lv, n) { const l = LV.includes(lv) ? lv : 'A2', k = ((((Math.floor(+n) || 1) - 1) % PER) + PER) % PER + 1; return 'RP-' + l + '-' + (k < 10 ? '00' : '0') + k; }
  /** parse(mục gói) → { id, level, title, setting, settingVi, name, role, turns:[{ ai, opts:[a,b], best, why:[a,b] }] } */
  function parse(r) { return { id: r[0], level: r[0].slice(3, 5), title: r[1], setting: r[2], settingVi: r[3], name: r[4], role: r[5], turns: r[6].map(u => ({ ai: u[0], opts: u[1], best: u[2], why: u[3] })) }; }
  /** grade(picks:[0|1|null], turns) → { right, total, pct } – lượt chưa chọn tính sai */
  function grade(picks, turns) { const total = turns.length, right = turns.filter((u, i) => picks[i] === u.best).length; return { right, total, pct: total ? Math.round(right / total * 100) : 0 }; }
  /** band(điểm nói 0–100) → 'great' | 'close' | 'again' – lời tử tế, không bao giờ "sai" (cùng ngưỡng pron/coach.js) */
  const band = s => (s >= 85 ? 'great' : s >= 65 ? 'close' : 'again');

  // ---------- giao diện ----------
  const lang = () => (g.I18N && I18N.lang && I18N.lang()) || 'en';
  const loaded = {};
  const loadPack = lv => g.DLG && g.DLG[lv] ? Promise.resolve(g.DLG[lv]) : loaded[lv] || (loaded[lv] = new Promise(res => { const s = document.createElement('script'); s.src = PACK[lv]; s.onload = () => res((g.DLG && g.DLG[lv]) || null); s.onerror = () => { delete loaded[lv]; res(null); }; document.head.appendChild(s); }));

  function css() {
    if (document.getElementById('dlgCss')) return;
    const st = document.createElement('style'); st.id = 'dlgCss';
    st.textContent = `.dlg-ai{display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;margin:.6rem 0}.dlg-line{padding:.6rem .8rem;border:1px dashed var(--line);border-radius:var(--radius-sm);background:var(--surface);min-height:2.6rem}
.dlg-opts{display:grid;gap:.5rem;margin:.6rem 0}.dlg-opt{text-align:left;min-height:44px;padding:.6rem .8rem;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--surface);color:var(--text);font:inherit;cursor:pointer}
.dlg-opt:focus-visible{outline:2px solid var(--primary);outline-offset:2px}.dlg-opt.good{border-color:var(--good-text);color:var(--good-text)}.dlg-opt.bad{border-color:var(--again-text);color:var(--again-text)}
.dlg-bar{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin:.6rem 0}.dlg-bar .btn{min-height:44px}.dlg-dots{display:flex;gap:.3rem}.dlg-dots i{width:10px;height:10px;border-radius:50%;background:var(--line)}.dlg-dots i.on{background:var(--primary)}`;
    document.head.appendChild(st);
  }

  function run(box, d, o = {}) {
    const esc = s => g.UI.esc(s), ic = n => g.UI.icon(n), App = g.App, acc = App && App.state && App.state.settings && App.state.settings.accent === 'en-US' ? 'en-US' : 'en-GB', vi = lang() === 'vi';
    const picks = [], said = []; let i = 0, phase = 'ask', showTxt = false, noMic = !(g.Speak && g.Speak.score), tok = 0, rewarded = false, auto = false;
    const track = e => { try { if (App && App.habTrack) App.habTrack(e); } catch (x) { /* bỏ qua */ } };
    const stop = () => { tok++; if (g.Speak && g.Speak.stop) try { g.Speak.stop(); } catch (e) { /* bỏ qua */ } if (g.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } };
    const hear = (slow) => g.UI.tts(d.turns[i].ai, acc, slow ? 0.6 : 0.9);
    const head = () => `<div class="page-head"><div><h1>🎭 <span lang="en" translate="no">${esc(d.title)}</span></h1><p class="muted small" ${vi ? '' : 'lang="en" translate="no"'}>${esc(vi ? d.settingVi : d.setting)}</p></div></div>`;
    const dots = () => `<div class="dlg-dots" role="img" aria-label="${esc(t('Lượt {n}/{m}', { n: Math.min(i + 1, d.turns.length), m: d.turns.length }))}">${d.turns.map((u, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`;

    function render() {
      if (i >= d.turns.length) return finish();
      const u = d.turns[i], p = picks[i], ans = phase !== 'ask';
      box.innerHTML = `${head()}<div class="card">${dots()}
        <div class="dlg-ai"><b lang="en" translate="no">${esc(d.name)}</b><span class="muted small" lang="en" translate="no">${esc(d.role)}</span>
          <button type="button" class="btn sm" id="dlgHear">${ic('volume-2')} ${t('Nghe')}</button><button type="button" class="btn sm" id="dlgSlow">${ic('turtle')} ${t('Nghe chậm')}</button>
          <button type="button" class="btn sm" id="dlgTxt" aria-pressed="${showTxt || ans}">${showTxt || ans ? t('Ẩn chữ') : t('Hiện chữ')}</button></div>
        <div class="dlg-line" lang="en" translate="no" aria-live="polite">${showTxt || ans ? esc(u.ai) : '…'}</div>
        <p class="small muted" style="margin:.6rem 0 0">${ans ? '' : t('Nghe rồi chọn câu đáp hợp lý nhất.')}</p>
        <div class="dlg-opts" role="group" aria-label="${esc(t('Chọn câu đáp'))}">${u.opts.map((x, k) => `<button type="button" class="dlg-opt ${ans && k === u.best ? 'good' : ans && k === p ? 'bad' : ''}" data-k="${k}" lang="en" translate="no" ${ans ? 'disabled' : ''}>${ans && k === u.best ? '✓ ' : ans && k === p ? '✗ ' : ''}${esc(x)}</button>`).join('')}</div>
        <div id="dlgMsg" role="status" aria-live="polite" class="small">${msg(u, p)}</div>
        <div class="dlg-bar">${phase === 'say' ? `<button type="button" class="btn primary" id="dlgSay">${ic('mic')} ${t('Nói câu đúng')}</button>` : ''}${ans ? `<button type="button" class="btn ${phase === 'say' ? '' : 'primary'}" id="dlgNext">${phase === 'say' ? t('Bỏ qua phần nói') : t('Tiếp tục')}</button>` : ''}</div></div>`;
      const q = s => box.querySelector(s);
      q('#dlgHear').onclick = () => hear(false); q('#dlgSlow').onclick = () => hear(true);
      q('#dlgTxt').onclick = () => { showTxt = !showTxt; render(); };
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { picks[i] = +b.dataset.k; phase = noMic ? 'done' : 'say'; if (g.UI.sfx) try { g.UI.sfx(picks[i] === u.best ? 'correct' : 'wrong'); } catch (e) { /* bỏ qua */ } render(); });
      if (q('#dlgSay')) q('#dlgSay').onclick = speak;
      if (q('#dlgNext')) q('#dlgNext').onclick = () => { stop(); next(); };
      if (!ans && !auto) { auto = true; hear(false); }
    }
    const msg = (u, p) => {
      if (phase === 'ask') return '';
      const right = p === u.best, why = vi ? (u.why[p] || '') : '';
      return `<b>${right ? ic('check') + ' ' + t('Đúng rồi!') : t('Chưa đúng – câu hợp lý hơn được tô xanh.')}</b>${why ? `<div class="muted">${esc(why)}</div>` : ''}${said[i] != null ? `<div>${t('Bạn nói')}: <b>${said[i]}/100</b></div>` : ''}`;
    };
    async function speak() {
      const my = ++tok, u = d.turns[i], b = box.querySelector('#dlgSay'); if (b) b.disabled = true;
      box.querySelector('#dlgMsg').textContent = t('Nói theo ngay bây giờ…');
      const r = await g.Speak.score({ target: u.opts[u.best], mode: 'drill', accent: acc }); if (my !== tok || !box.isConnected) return;
      if (r.error === 'not-allowed' || r.error === 'unsupported' || r.error === 'service-not-allowed') { noMic = true; phase = 'done'; render(); box.querySelector('#dlgMsg').textContent = t('Không dùng được mic – chuyển sang nghe và đọc theo.'); return; }
      if (r.unclear) { if (b) b.disabled = false; box.querySelector('#dlgMsg').textContent = t('Chưa nghe rõ – thử lại gần mic hơn.'); return; }
      said[i] = Math.round((r.text || 0) * 100); phase = 'done'; render();
      box.querySelector('#dlgMsg').insertAdjacentHTML('beforeend', `<div>${{ great: t('Rất tốt – nghe tự nhiên!'), close: t('Gần rồi! Nghe lại mẫu rồi thử thêm lần nữa.'), again: t('Chưa sao – nghe chậm rồi nói lại nhé.') }[band(said[i])]}</div>`);
    }
    function next() { i++; phase = 'ask'; showTxt = false; auto = false; render(); }
    function finish() {
      const gr = grade(picks, d.turns), spoken = said.filter(x => x != null).length;
      box.innerHTML = `${head()}<div class="card"><h2 class="set-h">${t('Xong hội thoại!')}</h2><p><b>${t('Bạn hiểu đúng {n}/{m} lượt', { n: gr.right, m: gr.total })}</b>${spoken ? ` · ${t('Đã nói {n} câu', { n: spoken })}` : ''}</p>
        <div class="dlg-bar"><button type="button" class="btn primary" id="dlgDone" data-lk-primary>${t('Tiếp tục')}</button><button type="button" class="btn" id="dlgAgain">${t('Làm lại')}</button></div></div>`;
      if (!rewarded) { rewarded = true; track('dlg_done'); try { if (App && App.reward) App.reward({ spoken: spoken || 1, xp: g.Game && Game.xpFor ? Game.xpFor('talk', { right: Math.max(1, spoken || gr.right), hints: 0 }) : 0 }); } catch (e) { /* bỏ qua */ } }
      box.querySelector('#dlgDone').onclick = () => { if (o.onDone) o.onDone(); else location.hash = '#/'; };
      box.querySelector('#dlgAgain').onclick = () => { picks.length = 0; said.length = 0; i = 0; phase = 'ask'; rewarded = false; auto = false; render(); };
    }
    track('dlg_start'); render();
    if (App && App.onCleanup) App.onCleanup(stop);
  }

  g.Dlg = { idFor, parse, grade, band, run, LV, N };

  if (g.App && g.App.routes) g.App.routes.dlg = function (arg) {
    const App = g.App, view = App.view; css();
    const want = /^RP-(A2|B1|B2|C1)-\d{3}$/.test(arg || '') ? arg : idFor('A2', Math.floor(Date.now() / 864e5)), lv = want.slice(3, 5);
    view.innerHTML = `<div class="card"><p>${t('Đang tải…')}</p></div>`;
    loadPack(lv).then(pack => {
      const r = pack && pack.find(x => x[0] === want);
      if (!r) { view.innerHTML = `<div class="card"><p>${t('Không tải được hội thoại. Thử lại sau.')}</p><a class="btn" href="#/roleplay">${t('Chọn tình huống khác')}</a></div>`; return; }
      run(view, parse(r));
    });
  };
})(typeof self !== 'undefined' ? self : this);
