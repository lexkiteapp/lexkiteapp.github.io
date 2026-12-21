/* 🔎📲 Tìm kiếm toàn cục (#gq + gợi ý) · nút/gợi ý Cài app (PWA) – nạp lúc rảnh (gói 'idlep', B3 BA4) hoặc ngay khi chạm ô #gq.
 * Tách khỏi app.js (khung app). Ở lại app.js (phải đồng bộ): bộ nghe beforeinstallprompt + App.installEvt, phím '/' (focus #gq), thuộc tính aria/placeholder của #gq,
 * netState + toast mất/có mạng, và bộ nạp gói này (chạm #gq / lúc rảnh). Khóa test: scripts/test/shell-lazy.mjs, mobile-guards.mjs */
(function () {
  const { Store } = Core;
  const { INDEX } = IELTS_DATA;
  const { $, esc, toast, modal } = UI;
  const App = window.App;
  const { state, isStandalone, isIOS } = App;

  // ---------- Cài app (PWA) & trạng thái mạng ----------
  let installEvt = null; // bắt ở app.js (App.installEvt, khung) rồi chép vào đây lúc gói tới (App.onInstall)
  const playKind = () => !!(window.LKGetApp && LKGetApp.kind() === 'play'); // Android có bản Google Play → nút cài mở Play thay vì PWA
  function showInstallBtn() {
    if (Store.isExtension || isStandalone() || $('#installBtn')) return;
    if (!installEvt && !isIOS() && !playKind()) return;
    const b = document.createElement('button');
    b.id = 'installBtn'; b.className = 'pill'; b.style.cursor = 'pointer'; b.style.color = 'var(--primary)';
    b.innerHTML = `📲 <span class="hide-sm">${playKind() ? t('Tải app') : t('Cài app')}</span>`;
    b.title = playKind() ? t('Tải app') : t('Cài Lexkite lên màn hình chính');
    b.onclick = async () => {
      if (playKind()) { LKGetApp.open('top'); return; }
      if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') { b.remove(); toast('🎉 ' + t('Đã cài Lexkite!')); } installEvt = null; return; }
      modal(`<h2>📲 ${t('Cài Lexkite lên iPhone')}</h2><ol style="line-height:2;padding-left:1.2rem"><li>${t('Bấm nút <b>Chia sẻ</b> <span style="font-size:1.2rem">⎋</span> ở thanh dưới của Safari')}</li><li>${t('Chọn <b>“Thêm vào MH chính”</b> (Add to Home Screen)')}</li><li>${t('Bấm <b>Thêm</b> – biểu tượng Lexkite sẽ xuất hiện như một app')}</li></ol><button class="btn primary block" data-close>${t('Đã hiểu')}</button>`);
    };
    $('.top-stats').prepend(b);
  }
  // Chrome bắn sự kiện này bất kỳ lúc nào: chèn nút ngay sẽ đẩy cả cụm thanh trên sang trái 50 px khi đang đọc (CLS, J8 đỏ ngẫu nhiên) → chèn ở lần chuyển trang kế tiếp
  // beforeinstallprompt: bộ nghe + App.installEvt ở app.js (sự kiện bắn một lần, sớm); gói này nhận lại qua App.onInstall (chạy ngay nếu sự kiện đã tới)
  App.onInstall = () => { installEvt = App.installEvt; window.addEventListener('hashchange', showInstallBtn, { once: true }); setTimeout(() => App.installNudge && App.installNudge(), 25000); };
  window.addEventListener('appinstalled', () => { const b = $('#installBtn'); if (b) b.remove(); });
  // Gợi ý cài app đúng lúc (như các app lớn): trên điện thoại, sau khi đã học ≥ 3 ngày, tối đa 1 lần/14 ngày – không làm phiền người mới
  App.installNudge = () => {
    try {
      if (Store.isExtension || isStandalone() || !matchMedia('(max-width: 900px)').matches || (!installEvt && !isIOS())) return;
      if (!window.LKGetApp) { App.getApp().then(() => App.installNudge()); return; } // có app trên cửa hàng (Play/App Store) → js/install-sheet.js lo lời mời, nudge PWA này chỉ là dự phòng
      if (/^(play|ios)$/.test(LKGetApp.kind())) return;
      const active = Object.values(state.game.days || {}).filter(d => d.xp || d.reviews).length, last = +localStorage.getItem('vb.nudgeAt') || 0;
      if (active < 3 || Date.now() - last < 14 * 864e5 || document.querySelector('.install-nudge')) return;
      localStorage.setItem('vb.nudgeAt', Date.now());
      const n = document.createElement('div'); n.className = 'install-nudge card';
      n.innerHTML = `<div class="row nowrap" style="gap:.7rem"><img decoding="async" src="icons/icon-192.png" alt="" width="44" height="44" style="border-radius:12px"><div style="flex:1;min-width:0"><b>${t('Cài Lexkite như một app')}</b><div class="tiny muted">${t('Mở nhanh từ màn hình chính, toàn màn hình, học được cả khi offline')}</div></div><button class="icon-btn sm" data-x aria-label="${t('Đóng')}">✕</button></div><button class="btn primary block" data-go style="margin-top:.6rem">📲 ${t('Cài ngay – miễn phí')}</button>`;
      document.body.appendChild(n);
      n.querySelector('[data-x]').onclick = () => n.remove();
      n.querySelector('[data-go]').onclick = () => { n.remove(); showInstallBtn(); const b = $('#installBtn'); if (b) b.click(); };
    } catch (e) { /* bỏ qua */ }
  };
  App.showInstallBtn = showInstallBtn; App.isStandalone = isStandalone; App.isIOS = isIOS; // app.js lên lịch gọi sau khi gói tới
  // 📲 Băng rôn mỏng "Tải app / Thêm vào Chrome" (js/getapp-bar.js, gói 'getapp', docs/specs/getapp-bar.md): chỉ nạp khi máy có đích cửa hàng; không trong add-on/app gốc/PWA
  try { if (!Store.isExtension && !isStandalone() && localStorage.getItem('vb.flag.getapp') !== '0') App.getApp().then(g => { if (g && /^(ios|play|cws)$/.test(g.kind())) return App.need('getapp'); }).catch(() => {}); } catch (e) { /* bỏ qua */ }

  // ---------- Tìm kiếm toàn cục + gợi ý ----------
  (function search() {
    const input = $('#gq'), box = $('#suggest');
    let items = [], idx = -1, timer = null, seq = 0;
    const render = () => {
      box.hidden = !items.length;
      box.innerHTML = items.map((it, i) => `<a href="#/dict/${encodeURIComponent(it.word)}" class="${i === idx ? 'on' : ''}">${it.local ? '📗' : '🔎'} <b>${esc(it.word)}</b><span class="vi">${esc(it.vi || '')}</span></a>`).join('');
    };
    const go = w => { ++seq; items = []; box.hidden = true; input.value = ''; input.blur(); location.hash = `#/dict/${encodeURIComponent(w)}`; };
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      clearTimeout(timer); idx = -1;
      if (!q) { items = []; ++seq; return render(); }
      const my = ++seq; App.typedAt = Date.now();
      const mine = window.Lex ? Lex.suggest(q, 6).then(r => r.map(x => ({ word: x.word, vi: App.meanOf(x.entry), local: true }))).catch(() => [])
        : Promise.resolve(Object.keys(INDEX).filter(k => k.startsWith(q)).slice(0, 6).map(k => ({ word: INDEX[k].word, vi: App.meanOf(INDEX[k]), local: true })));
      mine.then(local => { if (my !== seq) return; items = [...local, ...items.filter(i => !i.local && !local.some(l => l.word === i.word) && i.word.startsWith(q))].slice(0, 8); render(); }); // kết quả cũ về sau không đè
      timer = setTimeout(async () => {
        try {
          const r = await Dict.dm(`sug?s=${encodeURIComponent(q)}&max=8`);
          if (!r || my !== seq) return;
          await mine; if (my !== seq) return;
          const extra = r.map(x => x.word).filter(w => /^[a-z][a-z' -]*$/.test(w) && !items.some(i => i.word === w)).slice(0, 8 - items.length).map(w => ({ word: w, vi: INDEX[w] ? App.meanOf(INDEX[w]) : '' }));
          items = [...items, ...extra]; render();
        } catch (e) { /* offline */ }
      }, 180);
    });
    input.addEventListener('focus', () => { if (window.Lex) Lex.warm().catch(() => {}); }, { once: true });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { idx = Math.min(items.length - 1, idx + 1); render(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { idx = Math.max(-1, idx - 1); render(); e.preventDefault(); }
      else if (e.key === 'Enter') { const w = idx >= 0 ? items[idx].word : input.value.trim(); if (w) go(w); }
      else if (e.key === 'Escape') { box.hidden = true; input.blur(); }
    });
    input.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 150));
    box.addEventListener('mousedown', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); go(decodeURIComponent(a.getAttribute('href').split('/').pop())); } });
    if (document.activeElement === input) input.dispatchEvent(new Event('focus')); // gói tới sau khi người dùng đã chạm vào ô: đã gõ gì thì gợi ý ngay
    if (input.value) input.dispatchEvent(new Event('input'));
  })();
  if (App.installEvt) App.onInstall(); // sự kiện cài đã tới trước khi gói nạp xong
})();
/* 🐦 Ảnh Kit cho màn trống/lỗi (content/brand/empty-state, scripts/vocab-img/empty-kit-css.mjs): cờ lk.emptykit=1 hoặc ?emptykit=1 – mặc định TẮT tới khi ảnh lên media.lexkite.com/empty. Nằm ở gói lười (khung app đang sát trần). */
try { if (/[?&]emptykit=1/.test(location.search) || localStorage['lk.emptykit'] == 1) { document.documentElement.classList.add('kit-on'); document.head.insertAdjacentHTML('beforeend', '<link rel=stylesheet href=/css/empty-kit.css>'); } } catch (e) { /* cờ tắt */ }
