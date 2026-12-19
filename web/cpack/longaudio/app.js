/* 🎧 Bài nghe dài giọng người thật (Muse): nghe thi (ls###) + hội thoại A2–B1 (dA/dB###). Route #/longaudio/listen · #/longaudio/dialog (docs/specs/long-audio-ingest.md).
 * Dữ liệu cpack/longaudio/data.js (tự sinh từ docs/muse/long-*.csv) · chỉ mục cpack/longaudio/keys.js (tự sinh bởi merge.mjs): chỉ hiện bài ĐÃ có mp3 thật.
 * mp3: <id>-s3.mp3 ở kho media qua audio.lexkite.com (UI.AUDIO_BASES; tự lùi gốc kế khi lỗi). Kill switch dùng chung: lk.cfg.audio_v3 = 0. Nạp lười: App.need('longaudio'). */
(function (g) {
  'use strict';
  if (typeof App === 'undefined' || !App.routes) return; // nạp trong test thuần (không có app)
  const { routes } = App, { esc } = UI, d = document, T = (k, v) => g.t(k, v);
  const KINDS = { listen: { key: 'ls', tabs: ['cambridge', 'ielts', 'toeic'], name: { cambridge: 'Cambridge', ielts: 'IELTS', toeic: 'TOEIC' } }, dialog: { key: 'd', tabs: ['A2', 'B1'], name: { A2: 'A2', B1: 'B1' } } };
  const FLAG = { 'en-GB': '🇬🇧', 'en-US': '🇺🇸', 'en-AU': '🇦🇺' };
  const off = () => { try { return /"audio_v3":\s*"?0/.test(localStorage.getItem('lk.cfg') || '') || localStorage.getItem('lk.v3') === '0'; } catch (e) { return false; } };
  const cssOnce = () => {
    if (d.getElementById('la-css')) return;
    const st = d.createElement('style'); st.id = 'la-css';
    st.textContent = `.la{display:grid;gap:.8rem;padding:0 0 1rem}.la .sub{color:var(--muted,#5c5349);margin:0}.la .tabs{display:flex;gap:.5rem;flex-wrap:wrap}.la .tabs a{min-height:44px;display:inline-flex;align-items:center;padding:0 1rem;border:2px solid var(--line,#eae1d8);border-radius:999px;font-weight:800;text-decoration:none;color:inherit}.la .tabs a[aria-current=page]{border-color:var(--primary,#E5502F);color:var(--primary,#E5502F)}
.la .it{border:2px solid var(--line,#eae1d8);border-radius:16px;padding:.8rem 1rem;display:grid;gap:.5rem}.la .it h3{margin:0;font-size:1rem}.la .it .meta{font-size:.85rem;color:var(--muted,#5c5349)}.la .row{display:flex;gap:.5rem;flex-wrap:wrap}.la .row .btn{min-height:44px}
.la .tx{margin:0;padding:0;list-style:none;display:grid;gap:.35rem;font-size:.95rem}.la .tx b{font-size:.8rem;margin-inline-end:.4rem}.la .tx[hidden]{display:none}`;
    d.head.appendChild(st);
  };
  const urls = id => (g.AUDIO_BASES || ['https://audio.lexkite.com/audio/l/']).map(b => b + id + '-s3.mp3');
  let cur = null; // MỘT trình phát chung: bấm bài khác thì dừng bài cũ
  const stop = () => { if (cur) { cur.a.pause(); cur.btn.textContent = cur.lbl; cur.btn.setAttribute('aria-pressed', 'false'); cur = null; } };
  function play(id, btn) {
    if (cur && cur.id === id) return stop();
    stop(); const us = urls(id), a = new Audio(), lbl = btn.dataset.lbl; let i = 0;
    cur = { a, id, btn, lbl }; btn.textContent = btn.dataset.stop; btn.setAttribute('aria-pressed', 'true');
    a.onerror = () => { if (g.audioFail) g.audioFail(); if (++i < us.length) { a.src = us[i]; a.play().catch(() => {}); } else stop(); };
    a.onended = stop; a.src = us[0]; a.play().catch(() => {});
  }
  const lineHtml = ([w, t]) => `<li><b>${esc(w[0] === 'F' ? '♀' : '♂')} ${esc(w.slice(2))}</b>${esc(t)}</li>`;
  routes.longaudio = App.guard(async function (arg) {
    const [kd, tab0] = String(arg || 'listen').split('/'), K = KINDS[kd] || KINDS.listen, ok = g.LONG_AUDIO_OK || new Set(), all = ((g.LONG_AUDIO || {})[K.key] || []).filter(x => ok.has(x.id));
    const tab = K.tabs.includes(tab0) ? tab0 : K.tabs.find(tb => all.some(x => x.g === tb)) || K.tabs[0], view = d.querySelector('#view'), base = '#/longaudio/' + (KINDS[kd] ? kd : 'listen');
    cssOnce(); stop();
    const title = kd === 'dialog' ? T('Hội thoại hằng ngày giọng người thật') : T('Bài nghe thi giọng người thật');
    let body;
    if (off()) body = `<p class="sub">${esc(T('Giọng người thật đang tạm tắt – app dùng giọng máy.'))}</p>`;
    else if (!all.length) body = `<p class="sub">${esc(T('Chưa có bài nào – sẽ có sớm.'))}</p>`;
    else body = `<nav class="tabs" aria-label="${esc(title)}">${K.tabs.filter(tb => all.some(x => x.g === tb)).map(tb => `<a href="${base}/${tb}"${tb === tab ? ' aria-current="page"' : ''}>${esc(K.name[tb])}</a>`).join('')}</nav>`
      + all.filter(x => x.g === tab).map(x => `<article class="it"><h3 lang="en">${esc(x.t)}</h3><div class="meta">${esc(x.a.map(a => FLAG[a] || '').join(' '))} ${esc(x.w.map(w => (w[0] === 'F' ? '♀' : '♂')).join(' '))}</div>
        <div class="row"><button class="btn primary" type="button" data-id="${x.id}" data-lbl="🎧 ${esc(T('Nghe bài này'))}" data-stop="⏹ ${esc(T('Dừng nghe'))}" aria-pressed="false">🎧 ${esc(T('Nghe bài này'))}</button>
        <button class="btn ghost" type="button" data-tx="${x.id}" aria-expanded="false">${esc(T('Xem lời thoại'))}</button></div>
        <ul class="tx" id="tx-${x.id}" lang="en" hidden>${x.l.map(lineHtml).join('')}</ul></article>`).join('');
    view.innerHTML = `<div class="page-head"><div><h1>${esc(title)}</h1></div></div><div class="la">${body}</div>`;
    view.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => play(b.dataset.id, b); });
    view.querySelectorAll('[data-tx]').forEach(b => {
      b.onclick = () => { const u = d.getElementById('tx-' + b.dataset.tx), open = u.hidden; u.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? T('Ẩn lời thoại') : T('Xem lời thoại'); };
    });
  });
})(typeof self !== 'undefined' ? self : this);
