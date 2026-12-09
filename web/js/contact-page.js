/* ✉️ Trang Liên hệ (#/contact): form gửi /api/contact + Cloudflare Turnstile (vé người thật khi không có widget).
 * Tách khỏi app.js (khung app) – chỉ nạp khi mở trang: gói 'contp' (ROUTE_BUNDLE.contact trong app.js). Khóa test: scripts/test/shell-lazy.mjs */
(function () {
  const { $, esc } = UI;
  const App = window.App;
  const { state, routes, view } = App;

  routes.contact = function () {
    const API = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) ? '/api/contact' : 'https://lexkite.com/api/contact';
    const t0 = Date.now(), u = state.user || {};
    let turnstileToken = '';
    view.innerHTML = `
      <div class="page-head"><div><h1>${t('Liên hệ')}</h1><p class="muted">${t('Góp ý, báo lỗi hay hợp tác – chúng tôi thường trả lời trong 1–2 ngày làm việc.')}</p></div></div>
      <form class="card contact-form" id="ctForm" style="max-width:640px" novalidate>
        <label>${t('Tên của bạn')}<input name="name" maxlength="100" autocomplete="name" value="${esc(u.displayName || '')}"></label>
        <label>${t('Email của bạn')} *<input name="email" type="email" required maxlength="200" autocomplete="email" value="${esc(u.email || '')}"></label>
        <label>${t('Nội dung')} *<textarea name="msg" required minlength="10" maxlength="5000" rows="4"></textarea></label>
        <input name="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
        <div id="cfTurnstile" style="margin:.6rem 0"></div>
        <div class="row" style="gap:.8rem;align-items:center"><button class="btn primary" type="submit">${t('Gửi tin nhắn')}</button><span class="small muted" id="ctMsg" role="status"></span></div>
      </form>
      <p class="small muted" style="margin-top:1rem">${t('Hoặc email trực tiếp')}: <a href="mailto:support@lexkite.com">support@lexkite.com</a></p>`;
    // Cloudflare Turnstile: tải ngầm khi mở form liên hệ (bảo vệ chống bot)
    const siteKey = window.TURNSTILE_SITE_KEY || '0x4AAAAAAAMmZ7O1jJgQv8iY';
    const noTs = !!(window.VBNative && VBNative.is); // app gốc (capacitor://localhost): Turnstile báo lỗi 400020 &… APP-NOTES §68
    if (!noTs && !window.turnstile && !document.getElementById('cf-turnstile-script')) {
      const s = document.createElement('script'); s.id = 'cf-turnstile-script';
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true; s.defer = true; document.head.appendChild(s);
    }
    const renderTurnstile = () => {
      if (window.turnstile && $('#cfTurnstile') && !$('#cfTurnstile').hasChildNodes()) {
        try {
          window.turnstile.render('#cfTurnstile', {
            sitekey: siteKey,
            callback: tok => { turnstileToken = tok; },
            'error-callback': () => { turnstileToken = ''; },
            'expired-callback': () => { turnstileToken = ''; },
            theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'auto',
          });
        } catch (e) { /* bỏ qua nếu không render được */ }
      }
    };
    if (noTs) { /* không dùng Turnstile */ } else if (window.turnstile) renderTurnstile();
    else { let c = 0; const iv = setInterval(() => { c++; if (window.turnstile) { clearInterval(iv); renderTurnstile(); } else if (c > 15) clearInterval(iv); }, 300); }

    const f = $('#ctForm'), out = $('#ctMsg');
    f.onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)) { out.textContent = t('Vui lòng nhập email hợp lệ.'); f.email.focus(); return; }
      if (d.msg.trim().length < 10) { out.textContent = t('Nội dung quá ngắn (tối thiểu 10 ký tự).'); f.msg.focus(); return; }
      const btn = f.querySelector('button'); btn.disabled = true; out.textContent = t('Đang gửi…');
      try {
        const hd = { 'Content-Type': 'application/json', 'X-Lexkite-Device': UI.dev() };
        if (!turnstileToken) { const H = await UI.human(); if (H) { await H.ticket(); H.headers(hd); } } // không widget/chưa giải → vé người thật
        const r = await fetch(API, { method: 'POST', headers: hd, body: JSON.stringify({ ...d, token: turnstileToken, lang: I18N.lang(), ms: Date.now() - t0 }) });
        if (r.status === 429) throw new Error('rate');
        if (!r.ok) throw new Error('fail');
        f.innerHTML = `<div class="center" style="padding:1.5rem"><div style="font-size:2.5rem">✉️</div><h3>${t('Đã gửi!')}</h3><p class="muted">${t('Cảm ơn bạn. Chúng tôi sẽ trả lời qua email {email}.', { email: esc(d.email) })}</p></div>`;
      } catch (err) {
        btn.disabled = false;
        out.textContent = err.message === 'rate' ? t('Bạn đã gửi nhiều tin, vui lòng thử lại sau 1 giờ.') : t('Chưa gửi được, vui lòng thử lại hoặc email support@lexkite.com.');
      }
    };
  };
})();
