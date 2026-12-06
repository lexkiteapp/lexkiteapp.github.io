/* 📣 Meta Pixel + Conversions API (web) – docs/META-WEB.md. Nạp lười (rảnh, sau load, KHÔNG chặn LCP) và CHỈ khi đủ 4 điều kiện:
 *  (1) người dùng bật "Đo quảng cáo (Meta)" (lk.metaAds = '1'; mặc định tắt mọi nơi, kể cả EEA/UK/Mỹ) · (2) cờ từ xa meta_pixel = mã Pixel (trống = tắt khẩn)
 *  (3) không phải bé <13 / lớp học / DNT / Global Privacy Control / sandbox / bot · (4) không phải app gốc (Android có đường riêng meta-attr.js).
 * Không đồng ý = KHÔNG tải fbevents.js, KHÔNG cookie _fbp, KHÔNG gọi mạng. Mỗi sự kiện có event_id chung cho Pixel và CAPI (Meta gộp trùng). Không gửi email/tên/nội dung học. */
(function (g) {
  const d = document, ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const EV = ['PageView', 'CompleteRegistration', 'Lead', 'StartTrial', 'Subscribe'], RE = /^\d{8,20}$/;
  const cfg = () => { try { return (JSON.parse(ls('lk.cfg') || 'null') || {}).v || {}; } catch (e) { return {}; } };
  const id = () => { const p = String(cfg().meta_pixel || ''); return RE.test(p) ? p : ''; };
  const native = !!(g.Capacitor && g.Capacitor.isNativePlatform && g.Capacitor.isNativePlatform());
  const allowed = () => ls('lk.metaAds') === '1' && !!id() && cfg().ads_kill !== '1' && !native && ls('lk.edu') !== '1' && ls('lk.u13') !== '1' && ls('lk.noTrack') !== '1'
    && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl && !navigator.webdriver && !/[?&](sandbox|demo)=/.test(location.search) && !/^(chrome|moz)-extension:/.test(location.protocol);
  const eid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const ck = n => { const m = new RegExp('(?:^|;\\s*)' + n + '=([^;]+)').exec(d.cookie || ''); return m ? m[1] : ''; };
  let ready = null; const sent = {};
  const load = () => ready || (ready = new Promise(y => {
    if (g.fbq) return y(g.fbq);
    const n = g.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; n.queue = []; n.loaded = true; n.version = '2.0'; if (!g._fbq) g._fbq = n;
    const s = d.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; s.onload = () => y(n); s.onerror = () => y(null); d.head.appendChild(s);
    n('init', id()); // chỉ ID, không so khớp nâng cao (không gửi email/SĐT)
  }));
  /** track('CompleteRegistration') – mỗi (sự kiện) tối đa 1 lần/ngày/trình duyệt trừ PageView (1 lần/lần tải). → Promise<boolean> đã gửi. */
  function track(ev) {
    if (EV.indexOf(ev) < 0 || !allowed() || sent[ev]) return Promise.resolve(false);
    if (ev !== 'PageView') { const k = 'lk.mp.' + ev; if (ls(k) === new Date().toISOString().slice(0, 10)) return Promise.resolve(false); try { localStorage.setItem(k, new Date().toISOString().slice(0, 10)); } catch (e) { /* bỏ qua */ } }
    sent[ev] = 1; const e = eid();
    return load().then(fb => {
      if (fb) fb('track', ev, {}, { eventID: e });
      try { navigator.sendBeacon && navigator.sendBeacon('/api/hit', JSON.stringify({ t: 'mw', ev, eid: e, c: 'y', fbp: ck('_fbp'), fbc: ck('_fbc'), url: location.origin + location.pathname })); } catch (x) { /* bỏ qua */ }
      return true;
    });
  }
  g.LexPixel = { track, allowed };
  g.addEventListener('lexkite:signup', () => track('CompleteRegistration'));
  g.addEventListener('lexkite:first-win', () => track('Lead')); // xong bài học đầu tiên (remind.js)
  g.addEventListener('load', () => setTimeout(() => (g.requestIdleCallback ? g.requestIdleCallback(() => track('PageView'), { timeout: 3000 }) : track('PageView')), 4000));
})(self);
