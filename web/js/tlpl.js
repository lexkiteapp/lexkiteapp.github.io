/* 🧭 Xếp lớp khóa ngôn ngữ đích (#/practice/esl · frl · ptl; docs/specs/target-placement.md P3, PR 2/4) – tải lười (bundles.js esl/frl/ptl, gói câu hỏi cpack/tl-placement/<tl>.js).
   • 40 câu điền từ A1→B2 (10/cấp). Thang bậc: bắt đầu A2; đúng → lên một cấp, sai/“Tôi không biết” → xuống một cấp; tối đa N câu.
   • Cấp kết quả = cấp CAO NHẤT có ≥ 2 câu và đúng ≥ 60 % (không có → A1). Lưu settings.placementTl[tl] = { level, n, right, at } (đồng bộ); day-ui.js mở lộ trình từ cấp này.
   • Khung và lớp CSS dùng lại của #/placement tiếng Anh (placement.js) – không CSS mới. Không gọi t() lúc nạp module. */
(function () {
  const g = typeof window !== 'undefined' ? window : globalThis;
  const LV = ['A1', 'A2', 'B1', 'B2'], N = 20, START = 1, MIN_N = 2, MIN_PCT = 0.6;
  // resp: [{ l: 'A2', ok: bool }] → cấp A1…B2
  function levelOf(resp) {
    let best = 0;
    LV.forEach((l, i) => { const a = resp.filter(r => r.l === l); if (a.length >= MIN_N && a.filter(r => r.ok).length / a.length >= MIN_PCT) best = i; });
    return LV[best];
  }
  // cấp của câu kế: theo câu trước (đúng +1, sai −1), kẹp A1…B2
  const nextIdx = (cur, ok) => Math.max(0, Math.min(LV.length - 1, cur + (ok ? 1 : -1)));
  // lấy một câu chưa dùng ở cấp gần cấp mong muốn nhất (ưu tiên cấp thấp hơn khi bằng khoảng cách)
  function take(items, idx, used, rnd) {
    for (let d = 0; d < LV.length; d++) for (const s of d ? [-1, 1] : [0]) {
      const l = LV[idx + d * s]; if (!l) continue;
      const c = items.filter(x => x.l === l && !used.has(x.id));
      if (c.length) { const x = c[Math.floor(rnd() * c.length)]; used.add(x.id); return x; }
    }
    return null;
  }
  g.TlPl = { levelOf, nextIdx, take, LV, N, START };

  const App = g.App; if (!App || !App.routes) return; // Node (test thuần)
  const { $, $$, esc, modal } = UI, view = App.view, state = App.state;
  const lname = tl => { const ui = window.I18N && I18N.lang ? I18N.lang() : 'en'; let n = ''; try { n = new Intl.DisplayNames([ui], { type: 'language' }).of(tl) || ''; } catch (e) { /* trình duyệt cũ */ } return !n || n === tl ? (window.Target && Target.table(tl).name) || tl : n.charAt(0).toUpperCase() + n.slice(1); };

  App.tlpl = function (tl) {
    const pack = (g.TLPL || {})[tl]; if (!pack) { view.innerHTML = `<div class="study-wrap pl-wrap"><div class="card pl-result"><p class="muted">${t('Không tải được bài. Kiểm tra mạng rồi thử lại.')}</p></div></div>`; return; }
    const L = lname(tl), home = (window.Target && Target.table(tl).home) || '#/home', rnd = Math.random, used = new Set(), resp = [];
    let cur = null, busy = false, idx = START, keys = null;
    const ask = () => {
      if (resp.length >= N) return finish();
      const item = take(pack.items, idx, used, rnd); if (!item) return finish();
      cur = item; const i = resp.length;
      view.innerHTML = `<div class="study-wrap pl-wrap"><div class="study-top"><a class="icon-btn" href="${home}" id="plX" aria-label="${t('Thoát')}" title="${t('Thoát')}">✕</a>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${i}"><i style="width:${i / N * 100}%"></i></div><span class="small muted">${i + 1}/${N}</span></div>
        <div class="card q-card"><div class="tiny muted pl-tag">${esc(L)} · ${item.l}</div><div class="pl-q" lang="${esc(tl)}" dir="auto">${esc(item.q)}</div></div>
        <div class="options">${item.o.map((o, k) => `<button type="button" class="option" data-k="${k}"><span class="kbd" aria-hidden="true">${k + 1}</span><span lang="${esc(tl)}">${esc(o)}</span></button>`).join('')}<button type="button" class="option idk" data-k="-1"><span class="kbd" aria-hidden="true">0</span><span>${t('Tôi không biết')}</span></button></div></div>`;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      busy = true; setTimeout(() => { busy = false; }, 250);
      $$('.pl-wrap .option').forEach(b => b.onclick = () => answer(b));
      $('#plX').onclick = e => {
        if (!resp.length) return; e.preventDefault();
        modal(`<div class="celebrate"><h2>${t('Thoát giữa chừng?')}</h2><p class="muted">${t('Kết quả của lượt này sẽ không được lưu.')}</p>
          <div class="row center"><button class="btn primary" data-close>${t('Làm tiếp')}</button><a class="btn" href="${home}" data-close>${t('Thoát')}</a></div></div>`);
      };
    };
    const answer = b => {
      if (busy || !cur) return; busy = true;
      const k = +b.dataset.k, ok = k === cur.a;
      resp.push({ l: cur.l, ok }); idx = nextIdx(LV.indexOf(cur.l), ok); cur = null;
      b.classList.add('picked'); b.setAttribute('aria-pressed', 'true'); setTimeout(ask, 160);
    };
    keys = e => {
      if (!/^#\/practice\/(es|fr|pt)l/.test(location.hash)) { document.removeEventListener('keydown', keys); return; }
      if (!cur || e.ctrlKey || e.metaKey || e.altKey || !$('#modal').hidden) return;
      const bs = $$('.pl-wrap .option'), k = e.key === '0' ? bs.length - 1 : /^[1-4]$/.test(e.key) ? +e.key - 1 : -1;
      if (k >= 0 && bs[k]) { e.preventDefault(); answer(bs[k]); }
    };
    App.cleanups.push(() => document.removeEventListener('keydown', keys));
    const finish = async () => {
      document.removeEventListener('keydown', keys);
      const level = levelOf(resp), right = resp.filter(r => r.ok).length;
      state.settings.placementTl = Object.assign({}, state.settings.placementTl, { [tl]: { level, n: resp.length, right, at: Date.now() } });
      await App.saveSettings(); if (window.Sync && Sync.schedule) Sync.schedule();
      Sfx.win(); if (window.confetti) confetti();
      view.innerHTML = `<div class="study-wrap pl-wrap"><div class="card pl-result" data-lesson-done>
        <div class="pl-em" aria-hidden="true">🎯</div><h2 class="pl-h">${t('Trình độ {lang} ước tính: {cefr}', { lang: esc(L), cefr: level })}</h2>
        <p>${t('Đúng {a}/{b} câu. Lộ trình {lang} sẽ mở từ cấp {cefr}.', { a: right, b: resp.length, lang: esc(L), cefr: level })}</p>
        <div class="pl-cta"><a class="btn primary lg block" href="${home}" id="plStart" data-lk-primary>${t('Bắt đầu từ cấp {cefr}', { cefr: level })} →</a><a class="btn block" href="#/practice/${tl}l">${t('Làm lại')}</a></div></div></div>`;
      { const ps = $('#plStart'); if (ps) try { ps.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ } }
    };
    view.innerHTML = `<div class="study-wrap pl-wrap"><div class="card pl-result"><div class="pl-em" aria-hidden="true">🧭</div><h2 class="pl-h">${t('Kiểm tra trình độ {lang}', { lang: esc(L) })}</h2>
      <p>${t('{n} câu điền từ từ A1 đến B2. Lexkite xếp bạn vào đúng cấp rồi mở lộ trình {lang} từ cấp đó.', { n: N, lang: esc(L) })}</p>
      <p class="small muted">${t('Không biết thì chọn “Tôi không biết” – đừng đoán, kết quả sẽ chính xác hơn.')}</p>
      <div class="pl-cta"><button class="btn primary lg block" id="go" data-lk-primary>${t('Bắt đầu →')}</button></div></div></div>`;
    $('#go').onclick = () => { if (App.holdRoute) App.holdRoute(); document.addEventListener('keydown', keys); ask(); };
  };
})();
