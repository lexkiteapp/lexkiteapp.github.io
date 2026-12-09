/* 🖼️ D6 · Thẻ từ âm–hình–câu (cờ wi; gói lười lesson/espr, lesson/ui.js chỉ gọi) – docs/plans/dispatch-queue.md D6.
 *  Khuôn: mẫu Stitch word-intro (brand/stitch/v2/bind/word-intro.json → cpack/st/v2/word-intro.js); ở đây chỉ gắn dữ liệu + hành vi.
 *  • Ảnh đúng word#pos (App.vimgReady/App.vimg, không lấy ảnh loại từ khác); thiếu ảnh → icon lớp từ trong ô (không chữ trong ảnh).
 *  • Âm từ tự phát MỘT lần – trừ khi người học tắt "Tự phát âm khi hiện thẻ" (settings.autoSpeak) hoặc đang "Không nghe được" (listen off).
 *  • IPA · nghĩa tiếng người học · một câu ví dụ (chạm/Enter = nghe). Bước Viết cuối phiên: câu có từ → lưu vào ngữ cảnh thẻ ("Câu của tôi").
 *  Cờ (lk.cfg v): wi_pct (mặc định 50; nhóm thử [0,p) 'on' · đối chứng [50,50+p) 'off' – dạng D0 _on|_off, lk.wib) · wi='0' tắt · wi='1' bật mọi người · wi_kill khẩn. ?wi=0|1 ghim máy này (QC).
 *  @icons category bolt palette speed link text_fields */
(function (g) {
  const ls = { get: k => { try { return g.localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { g.localStorage.setItem(k, v); } catch (e) { /* riêng tư: bỏ qua */ } } };
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || 'null') || {}).v || {}; } catch (e) { return {}; } };
  const killed = v => v.wi_kill === '1' || v.wi_kill === true;
  const bot = () => /[?&](sandbox|demo)=/.test(g.location.href) || !!g.navigator.webdriver || /jsdom/i.test(g.navigator.userAgent);
  const arm = () => { try { const v = cfg(), p = v.wi_pct == null ? 50 : +v.wi_pct; if (killed(v) || v.wi === '0' || v.wi === '1' || v.wi === true || !(p > 0 && p <= 50) || bot()) return '';
    let b = ls.get('lk.wib'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.wib', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const v = cfg(); if (killed(v)) return false; const m = /[?&]wi=([01])\b/.exec(g.location.href); if (m) ls.set('lk.wi', m[1]); const o = ls.get('lk.wi'); if (o === '1' || o === '0') return o === '1';
    return v.wi === '0' ? false : v.wi === '1' || v.wi === true || arm() === 'on'; } catch (e) { return false; } };
  const track = e => { const a = arm(); if (a && g.App && g.App.habTrack) g.App.habTrack('wi_' + a + '_' + e); }; // 1 lượt/máy/ngày: _seen (thấy thẻ) · _mine (lưu câu của mình)

  // Đo "đúng lần ôn đầu sau 1 ngày" theo nhóm (cả on lẫn off): đánh dấu từ ở bước giới thiệu → lần nạp gói sau, thẻ đã được ôn ≥ 20 giờ sau đó
  //   → wi_<nhóm>_r1ok (không thêm lần quên so với lúc học) | wi_<nhóm>_r1bad. App.habTrack đếm 1 lượt/máy/ngày mỗi sự kiện → tỉ lệ theo máy-ngày.
  const INT = 'lk.wi.int', H20 = 20 * 36e5, D30 = 30 * 864e5;
  const rd = () => { try { return JSON.parse(ls.get(INT) || '{}') || {}; } catch (e) { return {}; } };
  const mark = c => { const a = arm(); if (!a || !c || !c.word) return; const m = rd(), k = String(c.word).toLowerCase(); if (m[k]) return; m[k] = [a, Date.now()]; const ks = Object.keys(m); if (ks.length > 60) delete m[ks[0]]; ls.set(INT, JSON.stringify(m)); };
  const sweep = (now = Date.now()) => { const m = rd(), cs = g.App && g.App.state && g.App.state.cards; if (!cs) return; let ch = 0;
    for (const k of Object.keys(m)) { const [a, t, l0] = m[k], c = cs[k], s = c && c.srs;
      if (now - t > D30) { delete m[k]; ch = 1; continue; }
      if (!s) continue;
      if (!s.last || s.last - t < H20) { if (l0 == null) { m[k][2] = s.lapses || 0; ch = 1; } continue; } // chưa ôn lại: ghi mốc số lần quên lúc học
      if (g.App.habTrack) g.App.habTrack('wi_' + a + '_r1' + ((s.lapses || 0) > (l0 || 0) ? 'bad' : 'ok')); delete m[k]; ch = 1; }
    if (ch) ls.set(INT, JSON.stringify(m)); };

  let cssP = null; const loadCss = () => cssP || (cssP = g.App && g.App.loadCss ? Promise.resolve(g.App.loadCss('css/st-v2-word-intro.css')).catch(() => 0) : Promise.resolve());
  const P = () => g.ST2 && g.ST2.P && g.ST2.P['word-intro'] ? g.ST2.P['word-intro'](g.t, g.ST.esc) : null;
  const usable = () => !!P();
  const tidy = h => h.replace(/>\s+/g, '>').replace(/\s+</g, '<');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const POSI = { n: 'category', v: 'bolt', adj: 'palette', adv: 'speed', phrv: 'link' };
  const posKey = p => (g.VImg ? g.VImg.pos(p) : String(p || '').toLowerCase().replace(/^noun$/, 'n').replace(/^verb$/, 'v'));
  const icon = pos => `<span class="material-symbols-outlined text-[40px] wi-ic" aria-hidden="true">${POSI[posKey(pos)] || 'text_fields'}</span>`;
  const wordRe = w => (g.UI && g.UI.wordRegex ? g.UI.wordRegex(w) : new RegExp('\\b' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'));
  // câu ví dụ: từ đang học in đậm (đúng khuôn mẫu: <strong class=…>) – mọi chữ khác thoát HTML
  const exHtml = (ex, w, strong) => { const s = String(ex || ''), m = wordRe(w).exec(s); if (!m) return esc(s); return esc(s.slice(0, m.index)) + strong.replace('></strong>', '>' + esc(m[0]) + '</strong>') + esc(s.slice(m.index + m[0].length)); };
  const muted = () => { try { const st = g.App && g.App.state && g.App.state.settings; if (st && st.autoSpeak === false) return true; const o = JSON.parse(ls.get('lk.lsn.off') || '{}'); return (o.listen || 0) > Date.now(); } catch (e) { return false; } };

  /** Vẽ thẻ vào khung bài học. c: { word, pos, ipa, ipaUS, ex }, o: { body, foot, mean, n, total, who, say(text, slow), cur() → còn đúng bước?, done() } */
  function mount(c, o) {
    const p = P(); if (!p || !o.body) return false;
    const strong = (/<strong[^>]*><\/strong>/.exec(tidy(p.card({ pic: '', w: '', ipa: '', m: '', ex: '<strong class="font-extrabold"></strong>' }))) || ['<strong class="font-extrabold"></strong>'])[0];
    const ipa = c.ipaUS || c.ipa || '', ipaS = ipa ? (/^\/.*\/$/.test(ipa) ? ipa : '/' + ipa.replace(/^\/|\/$/g, '') + '/') : '';
    const tch = g.Chars ? g.Chars.img(o.who || 'ama', { kind: 'still', pose: 'talk', size: 56, alt: '', cls: 'w-full h-full object-contain object-bottom select-none' }) : '';
    // CSS mẫu scope theo .v2s-word-intro (build-stitch-css) → bọc thân + chân thẻ; ẩn sân khấu giáo viên/thẻ đề của khung ex (thẻ tự mang giáo viên nhỏ) – không đè nhau
    for (const h of o.hide || []) if (h) h.classList.add('wi-hide');
    const css = loadCss(); o.body.style.visibility = 'hidden'; Promise.race([css, new Promise(r => setTimeout(r, 1500))]).then(() => { o.body.style.visibility = ''; });
    o.body.innerHTML = '<div class="v2s-word-intro wi-wrap">' + tidy(p.lbl({ t: g.t('Từ mới {a}/{b}', { a: o.n || 1, b: o.total || 1 }) }) + p.card({ pic: icon(c.pos), w: c.word, ipa: ipaS, m: o.mean || '', ex: '\u0001' }) + p.coach({ tch })).replace('\u0001', c.ex ? exHtml(c.ex, c.word, strong) : '') + '</div>'; // câu ví dụ chèn SAU tidy: giữ khoảng trắng quanh chữ in đậm
    const $ = id => o.body.querySelector('#' + id);
    if (!ipaS && $('wiIpa')) $('wiIpa').hidden = true;
    if (!o.mean && $('wiMean')) $('wiMean').hidden = true;
    if (!c.ex && $('wiEx')) $('wiEx').hidden = true;
    const box = o.body.querySelector('.wi-pic'); if (box) box.classList.add('wi-noimg'); // thiếu ảnh: ô gọn cỡ icon (không chừa lỗ 144 px); có ảnh → ô đầy đủ
    if (box && g.App && g.App.vimgReady) g.App.vimgReady([c.word]).then(api => { if (!api || !box.isConnected || (o.cur && !o.cur())) return; const h = g.App.vimg(c.word, c.pos, o.mean || '', { w: 144, capt: false }, c.ex || ''); if (h) { box.innerHTML = h; box.classList.remove('wi-noimg'); box.classList.add('wi-img'); } }).catch(() => {});
    const sayW = slow => o.say && o.say(c.word, slow), sayEx = () => o.say && c.ex && o.say(c.ex, false);
    if ($('wiPlay')) $('wiPlay').onclick = () => sayW(false);
    if ($('wiSlow')) $('wiSlow').onclick = () => sayW(true);
    const ex = $('wiEx'); if (ex) { ex.onclick = sayEx; ex.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sayEx(); } }; }
    if (o.foot) { o.foot.className = 'lsn-foot wi-foot'; o.foot.innerHTML = '<div class="v2s-word-intro">' + tidy(p.cta({})) + '</div>'; const go = o.foot.querySelector('#lsnGo'); if (go) { go.type = 'button'; go.onclick = () => { if (!o.cur || o.cur()) o.done && o.done(); }; } }
    track('seen'); mark(c);
    if (!muted()) setTimeout(() => { if (!o.cur || o.cur()) sayW(false); }, 250); // tự phát MỘT lần
    return true;
  }

  /** Bước Viết: câu của người học có chứa từ → lưu vào ngữ cảnh thẻ (thêm thẻ nếu chưa có trong bộ). → Promise<boolean> */
  function save(c, text) {
    text = String(text || '').trim().slice(0, 300);
    if (!c || !c.word || !text || !wordRe(c.word).test(text) || !g.App || !g.App.addWord) return Promise.resolve(false);
    const e = { word: c.word, pos: c.pos, ipa: c.ipa, ipaUS: c.ipaUS, vi: c.vi, def: c.def, ex: c.ex, sentences: c.sentences, tl: c.tl };
    return Promise.resolve(g.App.addWord(e, { text, title: 'Câu của tôi', at: Date.now() }, { silent: true })).then(() => { track('mine'); return true; }).catch(() => false);
  }

  g.WordIntro = { on, arm, usable, mount, save, mark, sweep, _muted: muted };
  setTimeout(() => { try { sweep(); } catch (e) { /* đo không làm hỏng bài */ } }, 3000);
  if (g.App) g.App.wiArm = arm; // d0.js flags: nhóm thử/đối chứng vào bảng D0
  try { if (on()) loadCss(); } catch (e) { /* thiếu CSS: thẻ vẫn dùng được */ } // tải sẵn lúc nạp gói (trước bước giới thiệu) – nhóm đối chứng không tải
})(typeof window !== 'undefined' ? window : globalThis);
