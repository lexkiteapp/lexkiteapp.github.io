/* 🏙️ Truyện tranh LexKite City (#/stories/city[/sNN] · #/stories/city-sNN-eNN/<chương>[/<khung>]) – gói lười 'city', chỉ nạp khi cờ bật (StoriesUI.cityOn, công tắc khẩn city_kill).
 * Chọn tập → lật khung (chữ HTML trong dải chữ phía trên ảnh) → nói thử → quiz/tổng kết dùng lại của stories/ui.js. Ảnh WebP ở kho media, không trong repo. Spec: docs/specs/lexkite-city.md. */
(function (g) {
  const { $, $$, esc } = UI, S = g.Stories, App = g.App, view = App.view, K = g.StoriesUI.kit, ALL = se => (g.STORIES_CITY || []).filter(x => x.id.startsWith(se.id + '-'));
  const HOSTS = ['https://lexkiteapp.github.io/lexkite-media-4/', 'https://raw.githubusercontent.com/lexkiteapp/lexkite-media-4/main/'];
  const url = (ep, f, h, sz) => `${HOSTS[h]}city/${ep}/${f}${sz}.webp`, isCover = f => f.startsWith('cover'), epOf = x => x.id.slice(5).replace('-', '/'); // city-s01-e02 → s01/e02
  // Khung có hai cỡ: 720 (điện thoại, kể cả màn 3×) và 1280 (màn lớn); bìa một cỡ 640. h trong nội dung = chiều cao khi rộng 1080
  const put = (im, ep, f, h) => { if (isCover(f)) { im.src = url(ep, f, h, ''); return; } im.sizes = '(max-width: 700px) 240px, 640px'; im.srcset = `${url(ep, f, h, '-720')} 720w, ${url(ep, f, h, '')} 1280w`; im.src = url(ep, f, h, '-720'); };
  const pic = (x, f, h, w, alt, lazy) => `<img data-f="${f}" data-ep="${epOf(x)}" width="${w}" height="${h}" alt="${esc(alt)}" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
  // kho chính lỗi → kho dự phòng; vẫn lỗi (mất mạng…) → ẩn ảnh, giữ nguyên chỗ, hiện nút Thử lại (bìa: tự thử lại khi có mạng). Chữ luôn đọc được
  const load = im => {
    const { ep, f } = im.dataset, re = im.nextElementSibling, off = v => { im.classList.toggle('cm-noimg', v); if (re) re.hidden = !v; };
    let h = 0; off(false); if (re) re.onclick = () => load(im);
    im.onerror = () => { if (++h < HOSTS.length) put(im, ep, f, h); else { im.onerror = null; off(true); } };
    put(im, ep, f, 0);
  };
  const guard = root => $$('img[data-f]', root).forEach(load);
  addEventListener('online', () => $$('img.cm-noimg', view).forEach(load));
  const pos = () => K.LS.get('cp', {}) || {};
  const at = x => { const p = pos()[x.id]; return p && x.chapters[p[0]] ? p : [K.nextCh(x), 0]; };
  const go = (x, c, p) => `#/stories/${x.id}/${c}/${p}`;
  const pctOf = x => { const n = K.doneCount(x), p = at(x), part = n < x.chapters.length && !K.mine().done[x.id + '#' + p[0]] ? p[1] / x.chapters[p[0]].sentences.length : 0; return Math.round((n + part) / x.chapters.length * 100); };

  // ================= Chọn tập =================
  function list(se, on) {
    K.stopAll();
    const L = ALL(se), cur = L.find(x => pos()[x.id] && K.doneCount(x) < x.chapters.length);
    view.innerHTML = `<div class="st-lib cm-lib"><div class="st-top"><a class="icon-btn" href="#/stories" aria-label="${t('Thư viện truyện')}">${UI.icon('arrow-left')}</a><div class="st-ttl"><h1 lang="en" dir="ltr">LexKite City</h1><span class="tiny muted" lang="en" dir="ltr">${esc(se.title)}</span></div></div>
      ${on.length > 1 ? `<div class="st-lvs cm-ses" role="radiogroup" aria-label="${t('Thư viện truyện')}">${on.map(s => `<button type="button" role="radio" class="chip st-lvb" data-s="${s.id.slice(5)}" aria-checked="${s === se}" lang="en" dir="ltr">${esc(s.title)}</button>`).join('')}</div>` : ''}
      <p class="muted">${t('Một bí ẩn trong thành phố, kể qua {n} tập truyện tranh từ A1 đến B1.', { n: L.length })}</p>
      ${cur ? `<a class="btn primary cm-go" href="${go(cur, ...at(cur))}">${UI.icon('play')} <span>${t('Đọc tiếp tập {n}', { n: cur.no })}</span></a>` : ''}
      <div class="cm-eps">${L.map((x, i) => { const p = pctOf(x), end = K.doneCount(x) >= x.chapters.length; return `<a class="card cm-ep" href="${go(x, ...(end ? [0, 0] : at(x)))}" aria-label="${esc(t('Tập {n}', { n: x.no }) + ': ' + x.title)}"><span class="cm-cv">${pic(x, x.cover.img, x.cover.h, 640, '', i > 3)}</span><span class="cm-et"><span class="st-meta"><span class="chip">${x.level}</span><span class="tiny muted">${t('Tập {n}', { n: x.no })}</span>${end ? `<span class="st-done" aria-label="${t('Đã đọc hết')}">${UI.icon('check')}</span>` : ''}</span><b lang="en" dir="ltr">${esc(x.title)}</b></span>${p && !end ? K.bar(p, t('Tiến độ')) : ''}</a>`; }).join('')}</div></div>`;
    $$('.cm-ses .st-lvb').forEach(b => { b.onclick = () => { location.hash = '#/stories/city/' + b.dataset.s; }; });
    guard(view);
  }

  // ================= Đọc từng khung =================
  function read(x, ci, p0) {
    K.stopAll();
    const ch = x.chapters[ci], N = ch.sentences.length, texts = S.sentencesOf(ch), t0 = Date.now(), wset = new Set(ch.words.map(S.base)), au = x.audio || {}, file = au.files && au.files[ci], mk = file && au.marks && au.marks[ci];
    let i = Math.min(N, Math.max(0, p0 | 0)), seq = 0, auto = false, audio = null, src = 0, dead = false, wait = 0;
    const urls = !file ? [] : UI.audioUrls ? UI.audioUrls(file) : ['https://audio.lexkite.com/audio/l/' + file + '.mp3'];
    const rate = () => K.LS.get('rate', 1), still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    view.innerHTML = `<div class="st-reader cm-reader" id="stReader">
      <div class="st-top"><a class="icon-btn" href="#/stories/city" aria-label="${t('Chọn tập')}">${UI.icon('arrow-left')}</a><div class="st-ttl"><b lang="en" dir="ltr">${esc(x.title)}</b><span class="tiny muted">${t('Chương {n}/{m}', { n: ci + 1, m: x.chapters.length })} · <span lang="en" dir="ltr">${esc(ch.title)}</span></span></div><span class="tiny muted cm-n" id="cmN" dir="ltr"></span></div>
      ${K.bar(0, t('Tiến độ')).replace('class="st-bar"', 'class="st-bar" id="cmBar"')}
      <div id="cmStage" tabindex="-1"></div>
      <div class="cm-ctl" role="group" aria-label="${t('Trình phát')}"><button class="btn" id="cmPrev" type="button" aria-label="${t('Khung trước')}">${UI.icon('chevron-left')}</button><button class="btn" id="cmPlay" type="button"></button><button class="btn primary" id="cmNext" type="button" aria-label="${t('Khung tiếp')}">${UI.icon('chevron-right')}</button></div>
      <div class="st-rate cm-rate" role="radiogroup" aria-label="${t('Tốc độ')}">${[0.8, 0.9, 1].map(r => `<button type="button" role="radio" class="chip st-rb" data-r="${r}" aria-checked="${r === rate()}">${r}×</button>`).join('')}</div>
      <p class="tiny muted st-hint">${t('Chạm từ gạch chân để xem nghĩa và lưu vào thẻ ôn.')}</p></div>`;
    const st = $('#cmStage');
    const setPlay = () => { const b = $('#cmPlay'); if (!b) return; b.innerHTML = `${UI.icon(auto ? 'pause' : 'volume-2')} <span>${auto ? t('Dừng') : t('Nghe')}</span>`; b.setAttribute('aria-pressed', String(auto)); };
    const hush = () => { seq++; clearTimeout(wait); if (audio) { audio.ontimeupdate = audio.onended = null; audio.pause(); } if (UI.stopSpeak) UI.stopSpeak(); };
    const stop = () => { auto = false; hush(); setPlay(); };
    const mark = tk => { const q = K.mine(), ls = tk.l, key = ls.some(l => wset.has(l)), known = q.known[tk.w] || ls.some(l => q.known[l]); return !key ? '' : App.inDeck(tk.w) ? ' st-mine' : known ? '' : ' st-new'; };
    const speak = done => {
      hush(); const my = seq, k = i, s = ch.sentences[k], end = () => { if (my === seq) done(); };
      const tts = () => UI.tts(s.text, K.accent(), rate(), { who: (x.speakers || {})[s.who], onEnd: end, onErr: () => { if (my === seq) stop(); } });
      if (!file || !mk || dead) { tts(); return; }
      // một mp3 cho cả chương: tua tới mốc của khung, dừng ngay trước mốc khung sau. Nguồn lỗi → nguồn kế (UI.audioUrls); hết nguồn → cả chương đọc bằng TTS
      const to = k + 1 < N ? mk[k + 1] - 0.2 : Infinity, run = () => { if (my !== seq) return; audio.playbackRate = rate(); audio.currentTime = mk[k]; const n = src; audio.play().catch(() => { if (my === seq && n === src && !audio.error) tts(); }); }; // đổi nguồn/lỗi tải: để onerror lo, khỏi đọc chồng hai giọng
      const fresh = !audio; if (fresh) { audio = new Audio(); audio.preload = 'auto'; }
      audio.onerror = () => { if (++src < urls.length) { audio.src = urls[src]; audio.load(); } else { dead = true; if (my === seq) tts(); } };
      audio.onended = end; audio.ontimeupdate = () => { if (my === seq && audio.currentTime >= to) { audio.pause(); end(); } };
      audio.onloadedmetadata = run; if (fresh) { audio.src = urls[0]; audio.load(); } else if (audio.readyState > 0) run(); // load() ngay trong cú chạm: iOS mới cho phát sau khi tải xong
    };
    const play = () => { auto = true; setPlay(); speak(() => { if (!auto) return; wait = setTimeout(() => { if (!auto) return; if (i + 1 >= N) { stop(); return; } show(i + 1); play(); }, 500); }); };
    function show(k) {
      i = Math.min(N, Math.max(0, k)); const old = $('#stSheet'); if (old) old.remove();
      K.LS.set('cp', { ...pos(), [x.id]: [ci, Math.min(i, N - 1)] });
      try { history.replaceState(history.state, '', location.pathname + location.search + go(x, ci, i)); } catch (e) { /* khung nhúng */ }
      const pc = Math.round(Math.min(i + 1, N) / N * 100), b = $('#cmBar'); b.setAttribute('aria-valuenow', pc); b.firstElementChild.style.width = pc + '%';
      $('#cmN').textContent = Math.min(i + 1, N) + '/' + N; $('#cmPrev').disabled = i === 0; $('#cmNext').disabled = i >= N; $('#cmPlay').disabled = i >= N;
      if (i >= N) { finish(); return; }
      const s = ch.sentences[i], clue = ch.clue && ch.clue.at === i ? ch.clue.q : '';
      st.innerHTML = `<figure class="cm-fig${still() ? '' : ' cm-in'}"><figcaption aria-live="polite"><span class="cm-who" dir="ltr">${esc(s.who)}</span><p lang="en" dir="ltr">${S.tokens(s.text).map(tk => tk.w ? `<button type="button" class="st-w${mark(tk)}" data-w="${esc(tk.w)}">${esc(tk.t)}</button>` : esc(tk.t)).join('')}</p></figcaption><span class="cm-pic" style="aspect-ratio:1080/${s.h}">${pic(x, s.img, s.h, 1080, t('Khung {n}/{m}', { n: i + 1, m: N }))}<button type="button" class="btn cm-re" hidden>${UI.icon('refresh-cw')} <span>${t('Thử lại')}</span></button></span></figure>${clue ? `<p class="cm-clue">${UI.icon('search')} <span lang="en" dir="ltr">${esc(clue)}</span></p>` : ''}`;
      guard(st);
      if (!(navigator.connection || {}).saveData) ch.sentences.slice(i + 1, i + 3).forEach(n => put(new Image(), epOf(x), n.img, 0)); // đón trước đúng 2 khung; máy bật tiết kiệm dữ liệu thì không
    }
    function finish() {
      const y = ch.say || { a: [] };
      st.innerHTML = `<div class="card cm-say"><b>${t('Đến lượt bạn nói')}</b><p lang="en" dir="ltr">${esc(y.q || '')}</p><button class="btn" id="cmSay" type="button">${UI.icon('eye')} <span>${t('Xem câu mẫu')}</span></button><div id="cmA" aria-live="polite"></div></div><button class="btn primary cm-go" id="cmQuiz" type="button">${t('Làm bài kiểm tra')}</button>`;
      $('#cmSay').onclick = e => { e.currentTarget.remove(); $('#cmA').innerHTML = y.a.map((a, k) => `<div class="row nowrap"><button class="icon-btn st-rp" data-a="${k}" type="button" aria-label="${t('Nghe lại câu này')}">${UI.icon('volume-2')}</button><span lang="en" dir="ltr">${esc(a)}</span></div>`).join(''); $$('[data-a]').forEach(b => { b.onclick = () => { hush(); UI.tts(y.a[+b.dataset.a], K.accent(), rate(), { who: 'ama' }); }; }); };
      $('#cmQuiz').onclick = () => { stop(); K.quiz(x, ci, t0); };
    }
    const step = d => { const was = auto; stop(); show(i + d); if (was && i < N) play(); };
    $('#cmPrev').onclick = () => step(-1); $('#cmNext').onclick = () => step(1); $('#cmPlay').onclick = () => (auto ? stop() : play());
    $$('.cm-rate .st-rb').forEach(b => { b.onclick = () => { K.LS.set('rate', +b.dataset.r); $$('.cm-rate .st-rb').forEach(e => e.setAttribute('aria-checked', String(e === b))); if (auto) play(); }; });
    st.onclick = e => { const w = e.target.closest('.st-w'); if (w) { stop(); K.openCard(x, ci, w.dataset.w, i, texts[i], w); } };
    // vuốt ngang để lật (bỏ qua khi cuộn dọc)
    let sx = 0, sy = 0; st.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    st.addEventListener('touchend', e => { const c = e.changedTouches[0], dx = c.clientX - sx, dy = c.clientY - sy; if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) { const d = (dx < 0 ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1); if (i + d >= 0 && i + d <= N) step(d); } }, { passive: true });
    const keys = e => { if (!document.getElementById('cmStage')) { off(); return; } if ($('#stSheet') || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || (e.target && e.target.getAttribute && e.target.getAttribute('role') === 'radio')) return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && i + d >= 0 && i + d <= N) { e.preventDefault(); step(d); } };
    const hide = () => { if (document.hidden) stop(); };
    const off = () => { document.removeEventListener('keydown', keys); document.removeEventListener('visibilitychange', hide); };
    document.addEventListener('keydown', keys); document.addEventListener('visibilitychange', hide);
    K.setPlayer({ stop: () => { stop(); off(); } }); K.startClock();
    addEventListener('hashchange', () => { if (document.getElementById('cmStage') === st) K.stopAll(); off(); }, { once: true });
    setPlay(); show(i);
  }

  g.StoriesComic = { open(arg, se, on) { const [id, c, p] = String(arg).split('/'), x = K.byId(id); if (id === 'city') { list(se, on); return; } const ci = Math.max(0, parseInt(c || '0', 10) || 0); if (!x || !x.chapters[ci]) { location.replace(location.pathname + location.search + '#/stories/city'); return; } read(x, ci, parseInt(p || '0', 10) || 0); } };
})(self);
