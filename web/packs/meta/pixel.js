/* Meta Pixel + CAPI (web) – docs/META-WEB.md. Nạp lười, 0 CLS. EEA/UK/CH = opt-in; Mỹ = bật + nút Từ chối; nơi khác = bật, tắt ở Cài đặt.
   Luôn tắt: cờ meta_pixel trống, <13 tuổi, lớp học, DNT/GPC, webdriver, app gốc, add-on. */
(function (g) {
  const d = document, ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ss = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* - */ } };
  const EV = ['PageView', 'CompleteRegistration', 'Lead', 'StartTrial', 'Subscribe'], RE = /^\d{8,20}$/;
  const cfg = () => { try { return (JSON.parse(ls('lk.cfg') || 'null') || {}).v || {}; } catch (e) { return {}; } };
  const id = () => { const p = String(cfg().meta_pixel || ''); return RE.test(p) ? p : ''; };
  const native = !!(g.Capacitor && g.Capacitor.isNativePlatform && g.Capacitor.isNativePlatform());
  const blocked = () => cfg().ads_kill === '1' || native || ls('lk.edu') === '1' || ls('lk.u13') === '1' || ls('lk.noTrack') === '1' || navigator.doNotTrack === '1' || !!navigator.globalPrivacyControl
    || !!navigator.webdriver || /[?&](sandbox|demo)=/.test(location.search) || /^(chrome|moz)-extension:/.test(location.protocol);
  const rg = () => { const r = ls('lk.rg'); return r === 'eea' || r === 'us' || r === 'row' ? r : ''; };
  /** 'y' bật · 'd' mặc định bật · '' không đo */
  const consent = () => { const v = ls('lk.metaAds'); if (v === '0') return ''; if (v === '1') return 'y'; const r = rg(); return r && r !== 'eea' ? 'd' : ''; };
  const allowed = () => !blocked() && !!id() && !!consent();
  const eid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const ck = n => { const m = new RegExp('(?:^|;\\s*)' + n + '=([^;]+)').exec(d.cookie || ''); return m ? m[1] : ''; };
  let ready = null; const sent = {}, day = () => new Date().toISOString().slice(0, 10);
  const load = () => ready || (ready = new Promise(y => {
    if (g.fbq) return y(g.fbq);
    const n = g.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; n.queue = []; n.loaded = true; n.version = '2.0'; if (!g._fbq) g._fbq = n;
    const s = d.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; s.onload = () => y(n); s.onerror = () => y(null); d.head.appendChild(s);
    n('init', id());
  }));
  /** track(sự kiện): PageView 1 lần/lần tải, còn lại ≤1 lần/ngày → Promise<boolean> */
  function track(ev) {
    if (EV.indexOf(ev) < 0 || !allowed() || sent[ev]) return Promise.resolve(false);
    if (ev !== 'PageView') { const k = 'lk.mp.' + ev; if (ls(k) === day()) return Promise.resolve(false); ss(k, day()); }
    sent[ev] = 1; const e = eid(), c = consent();
    return load().then(fb => {
      if (!allowed()) return false;
      if (fb) fb('track', ev, {}, { eventID: e });
      try { navigator.sendBeacon && navigator.sendBeacon('/api/hit', JSON.stringify({ t: 'mw', ev, eid: e, c, fbp: ck('_fbp'), fbc: ck('_fbc'), url: location.origin + location.pathname })); } catch (x) { /* - */ }
      return true;
    });
  }
  // ---- Thông báo đồng ý: [0]=EEA [1]=Mỹ [2]=Cho phép [3]=Từ chối [4]=Không đồng ý [5]=OK [6]=chính sách ----
  const LANGS = 'en vi es pt fr de id th zh ja ko hi ar ru tr'.split(' '); // chữ: packs/meta/mp/<lang>.json
  const tx = l => fetch('/packs/meta/mp/' + l + '.json').then(r => (r.ok ? r.json() : Promise.reject())).catch(() => (l === 'en' ? null : tx('en')));
  const lang = () => { const l = String(d.documentElement.lang || ls('vb.uiLang') || 'en').toLowerCase().split('-')[0]; return LANGS.indexOf(l) >= 0 ? l : 'en'; };
  function choose(v) { ss('lk.metaAds', v); ss('lk.mpSeen', '1'); const b = d.getElementById('lk-mp'); if (b) b.remove(); if (v === '1') { track('PageView'); } else if (g.fbq) g.fbq('consent', 'revoke'); try { d.dispatchEvent(new Event('lexkite:meta-choice')); } catch (e) { /* - */ } }
  function banner(eea) {
    if (d.getElementById('lk-mp') || (!eea && ls('lk.mpSeen') === '1')) return;
    tx(lang()).then(x => { if (x && !d.getElementById('lk-mp')) show(eea, x); });
  }
  function show(eea, x) {
    const b = d.createElement('div'), btn = (t, v) => '<button type="button" data-v="' + v + '" style="font:inherit;font-weight:600;min-height:44px;min-width:96px;padding:0 16px;border-radius:10px;border:0;background:var(--primary);color:var(--primary-ink,rgb(var(--st-surface,255 255 255)));cursor:pointer">' + t + '</button>'; // 2 nút CÙNG kiểu/cỡ (không dark pattern); màu = token thương hiệu của trang
    b.id = 'lk-mp'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Facebook (Meta)');
    b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483000;max-width:640px;margin:0 auto;padding:12px 14px;border-radius:14px;background:var(--surface,#fff);color:var(--text,#111);border:1px solid var(--line,#8886);box-shadow:0 6px 24px #0003;font:14px/1.45 system-ui,sans-serif;display:flex;gap:10px;flex-wrap:wrap;align-items:center';
    b.innerHTML = '<span style="flex:1 1 240px">' + (eea ? x[0] : x[1]) + ' <a href="/' + (lang()) + '/privacy" style="color:inherit;text-decoration:underline">' + x[6] + '</a></span><span style="display:flex;gap:8px">'
      + (eea ? btn(x[3], '0') + btn(x[2], '1') : btn(x[4], '0') + btn(x[5], 'k')) + '</span>';
    b.addEventListener('click', e => { const v = e.target && e.target.getAttribute && e.target.getAttribute('data-v'); if (v === 'k') { ss('lk.mpSeen', '1'); b.remove(); } else if (v) choose(v); });
    d.body.appendChild(b);
  }
  const getJson = (u, k, ttl) => { try { const c = JSON.parse(ls(k) || 'null'); if (c && Date.now() - c.at < ttl) return Promise.resolve(c.v); } catch (e) { /* - */ } return fetch(u).then(r => (r.ok ? r.json() : null)).then(v => { if (v) ss(k, JSON.stringify({ at: Date.now(), v })); return v; }).catch(() => null); };
  function init() {
    if (blocked() || ls('lk.metaAds') === '0') return;
    return getJson('/api/config', 'lk.cfg', 3600e3).then(() => {
      if (!id() || blocked()) return;
      const have = rg();
      return (have ? Promise.resolve(have) : fetch('/api/rg').then(r => (r.ok ? r.json() : null)).then(j => { const r = j && j.r; if (r === 'eea' || r === 'us' || r === 'row') { ss('lk.rg', r); ss('lk.rgAt', String(Date.now())); return r; } return ''; }).catch(() => '')).then(r => {
        if (!r) return; // không rõ vùng = EEA: không đo
        if (r === 'eea') { if (ls('lk.metaAds') !== '1') banner(true); } else if (r === 'us' && ls('lk.metaAds') === null) banner(false);
        return track('PageView');
      });
    });
  }
  // Công tắc ở Cài đặt (settings.js gọi sau khi vẽ #mpSlot): chỉ hiện khi có Pixel + không bị chặn
  function mount(el) {
    if (!el || blocked() || !id()) return;
    tx(lang()).then(x => { if (!x || !x[8]) return; el.innerHTML = '<label class="set-row switch"><span class="set-l"><span>' + x[7] + '</span><small>' + x[8] + '</small></span><input type="checkbox"' + (consent() ? ' checked' : '') + '></label>'; el.querySelector('input').onchange = e => choose(e.target.checked ? '1' : '0'); });
  }
  // Công tắc ở Cài đặt: tự chèn sau dòng "Nhắc học qua email" khi trang Cài đặt hiện (settings.js không cần đổi)
  if (g.MutationObserver) new MutationObserver(() => { const a = d.getElementById('sMailRem'); if (a && !d.getElementById('mpSlot')) { const s = d.createElement('div'); s.id = 'mpSlot'; (a.closest('.set-row') || a).after(s); mount(s); } }).observe(d.documentElement, { childList: true, subtree: true });
  g.LexPixel = { track, allowed, consent, choose, mount, effective: () => !!consent() };
  g.addEventListener('lexkite:signup', () => track('CompleteRegistration'));
  g.addEventListener('lexkite:first-win', () => track('Lead'));
  if (ls('lk.rgAt') && Date.now() - +ls('lk.rgAt') > 864e5) { ss('lk.rg', ''); } // làm mới vùng mỗi ngày (đi du lịch/VPN)
  const start = () => setTimeout(() => (g.requestIdleCallback ? g.requestIdleCallback(init, { timeout: 3000 }) : init()), 4000);
  d.readyState === 'complete' ? start() : g.addEventListener('load', start);
})(self);
