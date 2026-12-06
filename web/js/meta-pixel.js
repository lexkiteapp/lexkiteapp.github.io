/* 📣 Meta Pixel + Conversions API (web) – docs/META-WEB.md. Nạp lười (rảnh, sau load, KHÔNG chặn LCP; banner position:fixed = 0 CLS).
 * Đồng ý theo vùng (nước do /api/rg trả, theo Cloudflare): EEA/UK/CH = OPT-IN rõ ràng (banner, chưa bấm Cho phép = 0 script/cookie/mạng) ·
 * Mỹ = mặc định bật + thông báo có nút Từ chối · nơi khác = mặc định bật, tắt ở Cài đặt › Dữ liệu. Lựa chọn lưu ở lk.metaAds ('1' bật · '0' tắt, dùng chung với app Android).
 * Luôn tắt: cờ meta_pixel trống, <13 tuổi (lk.u13), lớp học (lk.edu), DNT / Global Privacy Control, sandbox/demo, webdriver, app gốc, tiện ích Chrome. */
(function (g) {
  const d = document, ls = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ss = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } };
  const EV = ['PageView', 'CompleteRegistration', 'Lead', 'StartTrial', 'Subscribe'], RE = /^\d{8,20}$/;
  const cfg = () => { try { return (JSON.parse(ls('lk.cfg') || 'null') || {}).v || {}; } catch (e) { return {}; } };
  const id = () => { const p = String(cfg().meta_pixel || ''); return RE.test(p) ? p : ''; };
  const native = !!(g.Capacitor && g.Capacitor.isNativePlatform && g.Capacitor.isNativePlatform());
  const blocked = () => cfg().ads_kill === '1' || native || ls('lk.edu') === '1' || ls('lk.u13') === '1' || ls('lk.noTrack') === '1' || navigator.doNotTrack === '1' || !!navigator.globalPrivacyControl
    || !!navigator.webdriver || /[?&](sandbox|demo)=/.test(location.search) || /^(chrome|moz)-extension:/.test(location.protocol);
  const rg = () => { const r = ls('lk.rg'); return r === 'eea' || r === 'us' || r === 'row' ? r : ''; };
  /** 'y' = người dùng đã bật · 'd' = mặc định bật (ngoài EEA, chưa bấm gì) · '' = không đo. */
  const consent = () => { const v = ls('lk.metaAds'); if (v === '0') return ''; if (v === '1') return 'y'; const r = rg(); return r && r !== 'eea' ? 'd' : ''; };
  const allowed = () => !blocked() && !!id() && !!consent();
  const eid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const ck = n => { const m = new RegExp('(?:^|;\\s*)' + n + '=([^;]+)').exec(d.cookie || ''); return m ? m[1] : ''; };
  let ready = null; const sent = {}, day = () => new Date().toISOString().slice(0, 10);
  const load = () => ready || (ready = new Promise(y => {
    if (g.fbq) return y(g.fbq);
    const n = g.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; n.queue = []; n.loaded = true; n.version = '2.0'; if (!g._fbq) g._fbq = n;
    const s = d.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; s.onload = () => y(n); s.onerror = () => y(null); d.head.appendChild(s);
    n('init', id()); // chỉ ID, không so khớp nâng cao (không gửi email/SĐT)
  }));
  /** track('CompleteRegistration') – trừ PageView (1 lần/lần tải), mỗi sự kiện tối đa 1 lần/ngày/trình duyệt. → Promise<boolean> đã gửi. */
  function track(ev) {
    if (EV.indexOf(ev) < 0 || !allowed() || sent[ev]) return Promise.resolve(false);
    if (ev !== 'PageView') { const k = 'lk.mp.' + ev; if (ls(k) === day()) return Promise.resolve(false); ss(k, day()); }
    sent[ev] = 1; const e = eid(), c = consent();
    return load().then(fb => {
      if (!allowed()) return false; // người dùng vừa từ chối trong lúc đang nạp
      if (fb) fb('track', ev, {}, { eventID: e });
      try { navigator.sendBeacon && navigator.sendBeacon('/api/hit', JSON.stringify({ t: 'mw', ev, eid: e, c, fbp: ck('_fbp'), fbc: ck('_fbc'), url: location.origin + location.pathname })); } catch (x) { /* bỏ qua */ }
      return true;
    });
  }
  // ---- Thông báo / hỏi đồng ý (15 ngôn ngữ; a = Cho phép · x = Từ chối · o = Không đồng ý (Mỹ) · k = OK · m = EEA · u = Mỹ · p = chính sách) ----
  const T = {
    en: ['Allow Facebook (Meta) to measure our ads on this site (visits, sign-ups, first lesson)? No name or email is sent.', 'We measure our Facebook ads (visits, sign-ups, first lesson). No name or email is sent.', 'Allow', 'Decline', 'Opt out', 'OK', 'Privacy'],
    vi: ['Cho phép Facebook (Meta) đo quảng cáo của chúng tôi trên trang này (lượt truy cập, đăng ký, bài đầu tiên)? Không gửi tên hay email.', 'Chúng tôi đo quảng cáo Facebook (lượt truy cập, đăng ký, bài đầu tiên). Không gửi tên hay email.', 'Cho phép', 'Từ chối', 'Không đồng ý', 'OK', 'Quyền riêng tư'],
    es: ['¿Permitir que Facebook (Meta) mida nuestros anuncios en este sitio (visitas, registros, primera lección)? No se envía nombre ni correo.', 'Medimos nuestros anuncios de Facebook (visitas, registros, primera lección). No se envía nombre ni correo.', 'Permitir', 'Rechazar', 'No participar', 'OK', 'Privacidad'],
    pt: ['Permitir que o Facebook (Meta) meça nossos anúncios neste site (visitas, cadastros, primeira lição)? Nenhum nome ou e-mail é enviado.', 'Medimos nossos anúncios do Facebook (visitas, cadastros, primeira lição). Nenhum nome ou e-mail é enviado.', 'Permitir', 'Recusar', 'Não participar', 'OK', 'Privacidade'],
    fr: ['Autoriser Facebook (Meta) à mesurer nos publicités sur ce site (visites, inscriptions, première leçon) ? Aucun nom ni e-mail n’est envoyé.', 'Nous mesurons nos publicités Facebook (visites, inscriptions, première leçon). Aucun nom ni e-mail n’est envoyé.', 'Autoriser', 'Refuser', 'Refuser le suivi', 'OK', 'Confidentialité'],
    de: ['Facebook (Meta) erlauben, unsere Werbung auf dieser Seite zu messen (Besuche, Anmeldungen, erste Lektion)? Es werden weder Name noch E-Mail gesendet.', 'Wir messen unsere Facebook-Werbung (Besuche, Anmeldungen, erste Lektion). Es werden weder Name noch E-Mail gesendet.', 'Erlauben', 'Ablehnen', 'Widersprechen', 'OK', 'Datenschutz'],
    id: ['Izinkan Facebook (Meta) mengukur iklan kami di situs ini (kunjungan, pendaftaran, pelajaran pertama)? Nama dan email tidak dikirim.', 'Kami mengukur iklan Facebook kami (kunjungan, pendaftaran, pelajaran pertama). Nama dan email tidak dikirim.', 'Izinkan', 'Tolak', 'Tidak setuju', 'OK', 'Privasi'],
    th: ['อนุญาตให้ Facebook (Meta) วัดผลโฆษณาของเราบนเว็บไซต์นี้ (การเข้าชม การสมัคร บทเรียนแรก) หรือไม่ ไม่ส่งชื่อหรืออีเมล', 'เราวัดผลโฆษณา Facebook ของเรา (การเข้าชม การสมัคร บทเรียนแรก) ไม่ส่งชื่อหรืออีเมล', 'อนุญาต', 'ปฏิเสธ', 'ไม่ยินยอม', 'ตกลง', 'ความเป็นส่วนตัว'],
    zh: ['允许 Facebook（Meta）衡量我们在本站的广告效果（访问、注册、第一课）吗？不会发送姓名或邮箱。', '我们会衡量 Facebook 广告效果（访问、注册、第一课），不会发送姓名或邮箱。', '允许', '拒绝', '退出', '好的', '隐私'],
    ja: ['このサイトでの広告効果（訪問、登録、最初のレッスン）を Facebook（Meta）が測定することを許可しますか？氏名やメールは送信されません。', 'Facebook 広告の効果（訪問、登録、最初のレッスン）を測定しています。氏名やメールは送信されません。', '許可', '拒否', 'オプトアウト', 'OK', 'プライバシー'],
    ko: ['이 사이트의 광고 성과(방문, 가입, 첫 레슨)를 Facebook(Meta)이 측정하도록 허용할까요? 이름이나 이메일은 전송되지 않습니다.', 'Facebook 광고 성과(방문, 가입, 첫 레슨)를 측정합니다. 이름이나 이메일은 전송되지 않습니다.', '허용', '거부', '수신 거부', '확인', '개인정보'],
    hi: ['क्या Facebook (Meta) को इस साइट पर हमारे विज्ञापनों को मापने दें (विज़िट, साइन-अप, पहला पाठ)? नाम या ईमेल नहीं भेजा जाता।', 'हम अपने Facebook विज्ञापनों को मापते हैं (विज़िट, साइन-अप, पहला पाठ)। नाम या ईमेल नहीं भेजा जाता।', 'अनुमति दें', 'अस्वीकार', 'ऑप्ट आउट', 'ठीक है', 'गोपनीयता'],
    ar: ['هل تسمح لـ Facebook (Meta) بقياس إعلاناتنا على هذا الموقع (الزيارات، التسجيل، الدرس الأول)؟ لا يتم إرسال الاسم أو البريد.', 'نقيس إعلاناتنا على Facebook (الزيارات، التسجيل، الدرس الأول). لا يتم إرسال الاسم أو البريد.', 'سماح', 'رفض', 'إلغاء الاشتراك', 'حسنًا', 'الخصوصية'],
    ru: ['Разрешить Facebook (Meta) измерять нашу рекламу на этом сайте (визиты, регистрации, первый урок)? Имя и e-mail не передаются.', 'Мы измеряем нашу рекламу в Facebook (визиты, регистрации, первый урок). Имя и e-mail не передаются.', 'Разрешить', 'Отклонить', 'Отказаться', 'ОК', 'Конфиденциальность'],
    tr: ['Facebook’un (Meta) bu sitedeki reklamlarımızı ölçmesine izin verilsin mi (ziyaret, kayıt, ilk ders)? Ad veya e-posta gönderilmez.', 'Facebook reklamlarımızı ölçüyoruz (ziyaret, kayıt, ilk ders). Ad veya e-posta gönderilmez.', 'İzin ver', 'Reddet', 'Vazgeç', 'Tamam', 'Gizlilik'],
  };
  const lang = () => { const l = String(d.documentElement.lang || ls('vb.uiLang') || 'en').toLowerCase().split('-')[0]; return T[l] ? l : 'en'; };
  function choose(v) { ss('lk.metaAds', v); ss('lk.mpSeen', '1'); const b = d.getElementById('lk-mp'); if (b) b.remove(); if (v === '1') { track('PageView'); } else if (g.fbq) g.fbq('consent', 'revoke'); try { d.dispatchEvent(new Event('lexkite:meta-choice')); } catch (e) { /* bỏ qua */ } }
  function banner(eea) {
    if (d.getElementById('lk-mp') || (!eea && ls('lk.mpSeen') === '1')) return;
    const x = T[lang()], b = d.createElement('div'), btn = (t, v, cls) => '<button type="button" data-v="' + v + '" class="' + cls + '" style="font:inherit;min-height:44px;min-width:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line,#8886);background:' + (cls === 'p' ? 'var(--accent,#1d4ed8)' : 'transparent') + ';color:' + (cls === 'p' ? '#fff' : 'inherit') + ';cursor:pointer">' + t + '</button>';
    b.id = 'lk-mp'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Facebook (Meta)');
    b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483000;max-width:640px;margin:0 auto;padding:12px 14px;border-radius:14px;background:var(--surface,#fff);color:var(--text,#111);border:1px solid var(--line,#8886);box-shadow:0 6px 24px #0003;font:14px/1.45 system-ui,sans-serif;display:flex;gap:10px;flex-wrap:wrap;align-items:center';
    b.innerHTML = '<span style="flex:1 1 240px">' + (eea ? x[0] : x[1]) + ' <a href="/' + (lang()) + '/privacy" style="color:inherit;text-decoration:underline">' + x[6] + '</a></span><span style="display:flex;gap:8px">'
      + (eea ? btn(x[3], '0', 'n') + btn(x[2], '1', 'p') : btn(x[4], '0', 'n') + btn(x[5], 'k', 'p')) + '</span>';
    b.addEventListener('click', e => { const v = e.target && e.target.getAttribute && e.target.getAttribute('data-v'); if (v === 'k') { ss('lk.mpSeen', '1'); b.remove(); } else if (v) choose(v); });
    d.body.appendChild(b);
  }
  const getJson = (u, k, ttl) => { try { const c = JSON.parse(ls(k) || 'null'); if (c && Date.now() - c.at < ttl) return Promise.resolve(c.v); } catch (e) { /* bỏ qua */ } return fetch(u).then(r => (r.ok ? r.json() : null)).then(v => { if (v) ss(k, JSON.stringify({ at: Date.now(), v })); return v; }).catch(() => null); };
  function init() {
    if (blocked() || ls('lk.metaAds') === '0') return;
    return getJson('/api/config', 'lk.cfg', 3600e3).then(() => {
      if (!id() || blocked()) return;
      const have = rg(); // vùng nhớ 1 ngày (lk.rg = 'eea'|'us'|'row')
      return (have ? Promise.resolve(have) : fetch('/api/rg').then(r => (r.ok ? r.json() : null)).then(j => { const r = j && j.r; if (r === 'eea' || r === 'us' || r === 'row') { ss('lk.rg', r); ss('lk.rgAt', String(Date.now())); return r; } return ''; }).catch(() => '')).then(r => {
        if (!r) return; // không biết vùng → coi như EEA: không đo, không hỏi tới lần sau
        if (r === 'eea') { if (ls('lk.metaAds') !== '1') banner(true); } else if (r === 'us' && ls('lk.metaAds') === null) banner(false);
        return track('PageView');
      });
    });
  }
  g.LexPixel = { track, allowed, consent, choose, effective: () => !!consent() };
  g.addEventListener('lexkite:signup', () => track('CompleteRegistration'));
  g.addEventListener('lexkite:first-win', () => track('Lead')); // xong bài học đầu tiên (remind.js)
  if (ls('lk.rgAt') && Date.now() - +ls('lk.rgAt') > 864e5) { ss('lk.rg', ''); } // làm mới vùng mỗi ngày (đi du lịch/VPN)
  const start = () => setTimeout(() => (g.requestIdleCallback ? g.requestIdleCallback(init, { timeout: 3000 }) : init()), 4000);
  d.readyState === 'complete' ? start() : g.addEventListener('load', start);
})(self);
