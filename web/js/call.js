/* 📞 Call Ama / Carlos (#/call): cuộc gọi video luyện nói có kịch bản rẽ nhánh (IELTS Speaking Part 1/2/3, TOEIC, đời sống) – logic: js/call/engine.js.
 * Giáo viên = clip 2D Ama/Carlos từ registry (js/lesson/teacher.js qua Chars): giọng Kokoro sinh sẵn trên CI (scripts/gen-audio.mjs), thiếu file → giọng máy + miệng theo chữ.
 * Lượt lời: giáo viên nói → "Đến lượt bạn" → micro nghe (vòng sáng + chữ "Đang nghe…"); bấm micro khi giáo viên đang nói = ngắt lời an toàn
 * (dừng giọng, kết quả nhận dạng của lượt cũ bị bỏ qua nhờ mã lượt). Nhận dạng TRÊN MÁY trước (Chrome processLocally / Whisper tiny.en tải 1 lần),
 * dịch vụ đám mây của trình duyệt chỉ khi người học tự chọn; luôn có gõ phím / chạm gợi ý. Âm thanh không rời khỏi máy theo mặc định.
 * Cuối cuộc gọi: điểm tử tế, từ chủ đề đã dùng, nhận xét độ trôi chảy, lời thoại có sửa lỗi (ngữ pháp + nhầm cặp âm bread ≠ breast), luyện lại câu yếu. */
(function () {
  const { $, $$, esc, toast } = UI;
  const App = window.App;
  const { routes } = App;
  const view = App.view;
  const E = window.CallEngine;
  // Ngôn ngữ đích (Target.cur): 'en' = hành vi cũ từng byte; es → cuộc gọi gắn tl:'es' từ gói cpack/es/cl.js, giọng/ASR/lang theo bảng Target
  let TLC = 'en', ACCENT = 'en-US', TLG = 'en';
  const TLB = { es: 'calles', fr: 'callfr', pt: 'callpt', ja: 'callja', ...(App.shellOn('ko') ? { ko: 'callko' } : {}) },
    TLD = {
      es: 'esday',
      fr: 'frday',
      pt: 'ptday',
      ko: 'koday',
      ja: 'jaday',
    }; // gói cuộc gọi + gói lộ trình ngày theo tl (bundles.js)
  const setTl = id => { const m = /^([a-z]{2})-/.exec(id || ''); TLC = m && TLB[m[1]] ? m[1] : window.Target ? Target.cur() : 'en'; ACCENT = TLC !== 'en' ? Target.accent('en-US', TLC) : 'en-US'; // id 'es-…' (từ lộ trình ngày) mở thẳng cuộc gọi es, không đổi ngôn ngữ đang học
    TLG = TLC === 'en' ? 'en' : TLC; };
  const callsNow = () => (window.CALLS || []).filter(x => (x.tl || 'en') === TLC);
  // Giáo viên: CHỈ qua Chars (web/js/characters.js, registry web/teach/characters.json) – 2 người 2D Ama/Carlos, không đường dẫn cứng. Thiếu ảnh → ô chữ cái trung tính
  const poster = w => Chars.poster(w);
  const poFix = root => $$('img[data-po]', root).forEach(i => { i.onerror = () => { i.onerror = null; const d = document.createElement('span'); d.className = 'call-ini ' + (i.className || ''); d.setAttribute('aria-hidden', 'true'); d.textContent = (i.alt || i.dataset.po || 'A')[0]; i.replaceWith(d); }; });
  const NAME = {
    coffee: () => t('Mua cà phê cho cả nhóm'), weekend: () => t('Kể chuyện cuối tuần'), 'first-day': () => t('Ngày đầu đi làm ở Mỹ'), standup: () => t('Họp đầu ngày (stand-up)'), doctor: () => t('Đặt lịch khám bác sĩ'), apartment: () => t('Gọi hỏi thuê căn hộ'),
    'ielts-p1-home': () => t('IELTS Part 1: quê nhà, công việc, thời gian rảnh'), 'ielts-p2-place': () => t('IELTS Part 2: tả một nơi bạn thích đến'), 'ielts-p3-tech': () => t('IELTS Part 3: công nghệ và việc học'),
    'toeic-reschedule': () => t('TOEIC: dời lịch họp với khách hàng'), bakery: () => t('Mua bánh mì ở tiệm bánh'),
  };
  const nameOf = c => (NAME[c.id] ? NAME[c.id]() : c.title);
  const GROUP = { ielts: () => 'IELTS', toeic: () => 'TOEIC', everyday: () => t('Đời sống') };
  const groupOf = c => (/^ielts/.test(c.exam) ? 'ielts' : c.exam === 'toeic' ? 'toeic' : 'everyday');
  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('vb.call.' + k); localStorage.setItem('vb.call.' + k, v); } catch (e) { return null; } };
  // An toàn: lời lẽ thô tục/nhạy cảm → giáo viên nhẹ nhàng đưa cuộc gọi về chủ đề, không lặp lại lời đó
  const UNSAFE_X = { pt: /(^|[^\p{L}])(merda|porra|puta|puto|caralho|foder|foda|cuz[aã]o|viado|matar|suic[ií]d|droga|sexo|crioulo)\p{L}*/iu, es: /\b(mierda|puta|puto|joder|verga|pendej|cabron|coño|matar|suicid|droga|sexo|negrata)\w*/i, fr: /(^|[^\p{L}])(merde|putain|pute|connard|connasse|salope|enculé|encule|nique|baiser|tuer|suicid|drogue|sexe|nègre|negre)\p{L}*/iu };
  const SAFE_SAY = { pt: 'Vamos manter a conversa gentil e no assunto.', es: 'Mantengamos la charla amable y en el tema.', fr: 'Gardons une conversation aimable et sur le sujet.' };
  window.CallX = { UNSAFE_X, SAFE_SAY }; // gói ngôn ngữ (packs/tl/<tl>/cl.js) bổ sung bảng của nó
  const UNSAFE = { test: s => (UNSAFE_X[TLC] || /\b(fuck|shit|bitch|asshole|dick|sex|kill|suicide|drugs?|nigg|whore|slut)\w*/i).test(s) };
  // 🧩 Stitch v2.1 teacher-call (cờ ux1): khung tự sinh brand/stitch/v2/bind/teacher-call.json (ST2.mount → .v2s-teacher-call), giáo viên = c.who (Ama/Carlos) CHỈ qua Chars + LessonTeacher,
  // giọng = Chars.voice(who). Logic giữ nguyên CallEngine (nhánh, quyền riêng tư, lượt dài, gõ phím); trang cũ (.call-ov) làm dự phòng khi chưa bật cờ / thiếu khung.
  const v2On = () => !!(window.ST2 && window.ST2['teacher-call'] && window.Chars && window.LessonTeacher && App.ux1On && App.ux1On());
  const CHIP = 'w-full min-h-[44px] px-3.5 py-2 rounded-[0.75rem] text-start text-[14px] leading-[20px] font-[600] transition-transform active:translate-y-0.5 lt:bg-[#f2f4f3] lt:text-[#0D6964] dk:[background-color:rgba(43,_163,_154,_0.15)] dk:[border:1px_solid_rgba(43,_163,_154,_0.3)] dk:text-[#EEF6F7]';
  const MUT = 'lt:text-[#4E5F62] dk:text-[#9DB5BA]';
  // nút biểu tượng nhỏ cùng hàng "Gợi ý trả lời" (không thêm chiều cao khung Stitch; vùng chạm 44px bằng lề âm) · @icons lock cloud edit
  const IB = 'inline-flex items-center justify-center min-w-[44px] min-h-[44px] -my-[12px] -me-[10px] bg-transparent border-0 p-0 cursor-pointer lt:text-[#0D6964] dk:text-[#2BA39A]';
  const PRIV_IC = { cloud: 'cloud', tap: 'edit' };
  const TIP_FIX = (bad, good, why) => `<span lang="${TLG}"><s>${esc(bad)}</s> → <b>${esc(good)}</b></span> <span class="block ${MUT}">${esc(why)}</span>`;
  const vOf = w => (TLC !== 'en' && Target.teacherVoice(w, TLC)) || (Chars.voice ? Chars.voice(w) : (window.LessonTeacher && LessonTeacher.VOICE || {})[w]);
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.max(0, s) % 60).padStart(2, '0');

  // ---------- Nhận dạng: dò khả năng trên máy (1 lần) ----------
  const SRC = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  let probeP = null;
  const env = { local: false, localDl: false, sr: false, media: false, ext: false };
  function probe() {
    if (probeP) return probeP;
    const SR = SRC();
    Object.assign(env, { sr: !!SR, media: !!(navigator.mediaDevices && window.MediaRecorder), ext: !!(window.Core && Core.Store && Core.Store.isExtension) });
    probeP = (async () => {
      try {
        if (!SR || typeof SR.available !== 'function' || !('processLocally' in SR.prototype)) return;
        const s = await SR.available({ langs: [ACCENT], processLocally: true });
        env.local = s === 'available'; env.localDl = s === 'downloadable' || s === 'downloading';
      } catch (e) { /* trình duyệt cũ */ }
    })();
    return probeP;
  }
  const mode = () => E.asrMode(Object.assign({}, env, { whisper: (() => { try { return localStorage.getItem('vb.whisper') === '1'; } catch (e) { return false; } })(), pref: pref('asr') }));
  const PRIV = {
    local: () => '🔒 ' + t('Nhận dạng ngay trên máy – âm thanh không rời khỏi máy bạn.'),
    whisper: () => '🔒 ' + t('Nhận dạng ngay trên máy – âm thanh không rời khỏi máy bạn.'),
    cloud: () => '☁️ ' + t('Đang dùng nhận dạng của trình duyệt: âm thanh được gửi tới máy chủ của trình duyệt.'),
    ask: () => '🔒 ' + t('Mặc định Lexkite không gửi âm thanh của bạn đi đâu.'),
    tap: () => '⌨️ ' + t('Trả lời bằng cách chạm gợi ý hoặc gõ phím.'),
  };

  function css() {
    if ($('#callCss')) return;
    const st = document.createElement('style'); st.id = 'callCss';
    st.textContent = `.call-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.8rem}
.call-card{display:flex;gap:.8rem;align-items:center;padding:.9rem;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--surface);color:var(--text);text-decoration:none;min-height:44px}
.call-card:hover{background:var(--surface-3)}.call-card img,.call-card .call-ini{width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:50% 0;flex:none}.call-card b{display:block}
.call-flt{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .8rem}.call-flt button{min-height:36px}
.call-ov{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;background:radial-gradient(120% 80% at 50% 0%,#1f4f4d 0%,#0f2223 55%,#0a1414 100%);color:#fff;padding:max(14px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));overflow-y:auto}
.call-top{width:100%;max-width:560px;display:flex;justify-content:space-between;align-items:center;gap:.6rem;font-size:.85rem;opacity:.9}
.call-av{position:relative;width:min(46vw,210px);aspect-ratio:3/4;margin:1.4vh auto .8vh;border-radius:22px;overflow:hidden;background:transparent;box-shadow:0 0 0 4px rgba(255,255,255,.08);flex:none;transition:box-shadow .2s}
.call-av>img.call-po{width:100%;height:100%;object-fit:contain;object-position:50% 100%}.call-av:has(>.tch:not([style*="none"]))>img.call-po{visibility:hidden}.call-av .tch{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.tch-rig{position:absolute;inset:0}.tch-rig img,.tch-rig canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}.tch-rig.live img{visibility:hidden}
.call-ini{display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.4rem;color:var(--primary,#0D6964);background:rgba(13,105,100,.12);border-radius:50%}
.call-rp{width:120px;height:160px;object-fit:contain;object-position:50% 100%;margin:0 auto}.call-ini.call-rp{border-radius:18px}
.call-av .call-ini{width:100%;height:100%;border-radius:22px;font-size:3rem;color:#fff;background:rgba(255,255,255,.08)}
.call-av.talk{box-shadow:0 0 0 4px rgba(255,165,130,.55),0 0 36px rgba(255,132,102,.4)}
.call-av.listen{box-shadow:0 0 0 4px rgba(94,234,212,.75),0 0 40px rgba(94,234,212,.4)}
.call-st{display:inline-flex;align-items:center;gap:.45rem;min-height:28px;padding:.15rem .7rem;border-radius:99px;background:rgba(255,255,255,.1);font-size:.85rem}
.call-st i{display:inline-flex;gap:2px;align-items:flex-end;height:14px}.call-st i b{width:3px;height:4px;border-radius:2px;background:#5eead4}
.call-st.listen i b{animation:callBar .9s ease-in-out infinite}.call-st.listen i b:nth-child(2){animation-delay:.15s}.call-st.listen i b:nth-child(3){animation-delay:.3s}
@keyframes callBar{0%,100%{height:4px}50%{height:14px}}
@keyframes callPulse{from{transform:scale(1)}to{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.call-st.listen i b,.call-mic.on{animation:none!important}}
.call-name{font-weight:800;font-size:1.15rem}.call-sub{font-size:.82rem;opacity:.8;text-align:center}
.call-cap{width:100%;max-width:560px;min-height:4.6em;margin:1vh 0;padding:.65rem .9rem;border-radius:16px;background:rgba(0,0,0,.35);text-align:center;line-height:1.45}
.call-cap .l1{font-size:1.08rem;font-weight:600}.call-cap .l2{font-size:.9rem;opacity:.82;margin-top:.25rem}
.call-cue{width:100%;max-width:560px;margin:0 0 .6rem;padding:.6rem .9rem;border-radius:14px;background:rgba(255,255,255,.1);border:1px dashed rgba(255,255,255,.35);font-size:.92rem}
.call-cue ul{margin:.3rem 0 0;padding-inline-start:1.1rem}.call-clock{font-variant-numeric:tabular-nums;font-weight:800;font-size:1.1rem}
.call-tip{width:100%;max-width:560px;padding:.6rem .8rem;border-radius:14px;background:rgba(245,165,36,.18);border:1px solid rgba(245,165,36,.45);font-size:.92rem;margin-bottom:.6rem}
.call-tip s{opacity:.75}.call-you{width:100%;max-width:560px;font-size:.92rem;opacity:.9;margin:-.2rem 0 .5rem;text-align:end}
.call-opts{width:100%;max-width:560px;display:flex;flex-direction:column;gap:.45rem}
.call-opts button,.call-ask button{min-height:44px;padding:.55rem .9rem;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;font:inherit;text-align:start;cursor:pointer}
.call-opts button:hover,.call-opts button:focus-visible,.call-ask button:hover,.call-ask button:focus-visible{background:rgba(255,255,255,.18)}
.call-type{width:100%;max-width:560px;display:flex;gap:.4rem;margin-top:.5rem}.call-type input{flex:1;min-width:0;min-height:44px;padding:.5rem .8rem;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;font:inherit}
.call-type button{min-height:44px;padding:0 .9rem;border-radius:12px;border:0;background:#0D6964;color:#fff;font:inherit;cursor:pointer}
.call-ask{width:100%;max-width:560px;display:flex;flex-direction:column;gap:.45rem;padding:.8rem;border-radius:16px;background:rgba(0,0,0,.35);margin-bottom:.6rem}
.call-ctl{display:flex;gap:1.2rem;justify-content:center;align-items:center;margin-top:auto;padding-top:1rem}
.call-ctl button{width:64px;height:64px;border-radius:50%;border:0;font-size:1.6rem;cursor:pointer;color:#fff}
.call-mic{background:#0D6964}.call-mic.on{background:#14b8a6;animation:callPulse .6s ease-in-out infinite alternate}.call-mic:disabled{opacity:.4}.call-end{background:#d1343a}
.call-sm{background:rgba(255,255,255,.16)!important;font-size:1rem!important;width:52px!important;height:52px!important}
.call-done{min-height:44px;padding:0 1rem;border-radius:99px;border:0;background:#15803d;color:#fff;font:inherit;font-weight:700;cursor:pointer}
.call-tx{border-top:1px solid var(--line);padding:.6rem 0}.call-tx .q{color:var(--muted)}.call-tx .a{margin:.2rem 0}.call-tx.weak .a::before{content:'↻ ';color:var(--warn,#b45309)}
.call-score{display:flex;gap:1rem;align-items:center;flex-wrap:wrap}.call-chips{display:flex;gap:.35rem;flex-wrap:wrap}
body.call-on{overflow:hidden}
.v2-teacher-call [hidden]{display:none}.v2-teacher-call .tch{overflow:visible}
.v2-teacher-call .call-cue,.v2-teacher-call .call-ask{max-width:none;margin:.6rem 0 0;padding:.6rem .8rem;border-radius:.75rem;background:transparent;border:1px dashed currentColor;color:inherit}
.v2-teacher-call .call-ask{border-style:solid}.v2-teacher-call .call-you{max-width:none;margin:.5rem 0 0;opacity:1}
.v2-teacher-call .call-type{max-width:none}.v2-teacher-call .call-type input{border-radius:.75rem;border:1px solid currentColor;background:transparent;color:inherit}
.v2-teacher-call .call-done{background:#0D6964}`;
    document.head.appendChild(st);
  }

  routes.call = function (arg) {
    setTl(arg);
    if (TLC !== 'en' && !(window.CALLS || []).some(x => x.tl === TLC)) {
      // Gói cuộc gọi của tl đã "nạp xong" mà thiếu dữ liệu (bị gán đè, lỗi mạng): tải lại tối đa 1 lần rồi báo lỗi – KHÔNG lặp (trước đây need() trả ngay → routes.call gọi lại vô hạn, treo trang, nút X không bấm được)
      routes.call.miss = (routes.call.miss || 0) + 1;
      if (routes.call.miss > 2) { routes.call.miss = 0; view.innerHTML = `<div class="card center"><a class="btn primary" href="${window.Target && Target.homeOf(TLC) || '#/home'}">${t('Thoát')}</a></div>`; return; } // chỉ nút Thoát (khóa t() có sẵn, native strings.json không cần khóa mới)
      view.innerHTML = '<div class="page-head"><div class="muted">…</div></div>'; (routes.call.miss > 1 ? App.reneed : App.need)(TLB[TLC] || 'calles').then(() => routes.call(arg)).catch(() => { TLC = 'en'; routes.call.miss = 0; }); return;
    }
    routes.call.miss = 0;
    css(); probe();
    const list = callsNow().map(E.prep);
    const c = list.find(x => x.id === arg);
    if (c) return ring(c);
    const flt = TLC === 'en' ? (pref('flt') || 'all') : 'all';
    const groups = ['all', 'ielts', 'toeic', 'everyday'];
    view.innerHTML = `<div class="page-head"><div><h1>📞 ${t('Gọi cho {a} & {b}', { a: Chars.name('ama'), b: Chars.name('carlos') })}</h1><p class="muted">${t('Cuộc gọi video luyện nói: giáo viên hỏi, bạn trả lời bằng giọng nói. Câu hỏi rẽ nhánh theo câu trả lời, lỗi được sửa nhẹ nhàng, cuối cuộc gọi có tổng kết và luyện lại câu yếu.')}</p></div></div>
      ${TLC !== 'en' ? '' : `<div class="call-flt" role="group" aria-label="${t('Lọc theo kỳ thi')}">${groups.map(gr => `<button type="button" class="chip ${flt === gr ? 'on' : ''}" data-g="${gr}" aria-pressed="${flt === gr}">${gr === 'all' ? t('Tất cả') : GROUP[gr]()}</button>`).join('')}</div>`}
      <div class="call-grid">${list.filter(x => flt === 'all' || groupOf(x) === flt).map(x => `<a class="call-card" href="#/call/${x.id}"><img decoding="async" data-po="${Chars.name(x.who)}" src="${poster(x.who)}" alt="" width="56" height="56" loading="lazy"><span><b>${x.em} ${esc(nameOf(x))}</b><span class="tiny muted"><span class="chip lv">${x.lv}</span> ${Chars.name(x.who)} · <span lang="${TLG}">${esc(x.title)}</span></span></span></a>`).join('')}</div>
      <p class="tiny muted" style="margin-top:1rem"><span id="callPriv">${PRIV.ask()}</span>${pref('asr') ? ` <button type="button" class="btn sm ghost" id="callAsr">${t('Đổi cách nhận dạng')}</button>` : ''}</p>`;
    const ab = $('#callAsr'); if (ab) ab.onclick = () => { try { localStorage.removeItem('vb.call.asr'); } catch (e) { /* bỏ qua */ } toast(t('Lần gọi sau Lexkite sẽ hỏi lại cách nhận dạng.')); routes.call(); };
    poFix(view);
    $$('[data-g]', view).forEach(b => b.onclick = () => { pref('flt', b.dataset.g); routes.call(); });
    probe().then(() => { const p = $('#callPriv'); if (p) p.textContent = (PRIV[mode()] || PRIV.ask)(); });
  };

  // Màn "đang gọi đến" – chạm Nghe máy để bắt đầu (trình duyệt cần 1 lần chạm để phát âm thanh)
  function ring(c) {
    const nm = Chars.name(c.who);
    view.innerHTML = `<div class="page-head"><div><h1>📞 ${esc(nameOf(c))}</h1><p class="muted"><span class="chip lv">${c.lv}</span> <span lang="${TLG}">${esc(c.title)}</span></p></div></div>
      <div class="card center"><img decoding="async" class="call-rp" data-po style="border-radius:0 0 50% 50%/0 0 7% 7%" src="${poster(c.who)}" alt="${nm}" width="120" height="160"><p><b>${nm}</b> – <span lang="${TLG}">${esc(c.role)}</span></p>
      <p class="tiny muted" id="callPriv">${PRIV.ask()}</p>
      <div class="row center" style="gap:.6rem;flex-wrap:wrap"><button class="btn primary lg" id="callGo">📞 ${t('Gọi ngay')}</button><a class="btn" href="#/call">${t('Cuộc gọi khác')}</a></div></div>`;
    poFix(view);
    probe().then(() => { const p = $('#callPriv'); if (p) p.textContent = (PRIV[mode()] || PRIV.ask)(); });
    $('#callGo').onclick = () => start(c);
    if (window.LessonTeacher && LessonTeacher.prep) LessonTeacher.prep(true); // mặt vẽ + mốc nạp trong lúc đổ chuông → câu chào đầu phát bản -ls.mp3 (pre)
  }

  function start(c) {
    E.prep(c);
    const nm = Chars.name(c.who), voice = vOf(c.who), V2 = v2On(); // giọng = ĐÚNG giọng của người hiện trên màn (Chars.voice)
    let ov = null;
    if (!V2) { ov = document.createElement('div'); ov.className = 'call-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t('Cuộc gọi với {name}', { name: nm }));
      document.body.appendChild(ov); document.body.classList.add('call-on'); }
    let id = c.start, rec = null, dead = false, t0 = Date.now(), tick = 0, autoMic = false, showTr = pref('tr') !== '0' && I18N.lang() !== 'en', busy = false;
    let turn = 0, phase = 'talk', tAsk = 0, longBuf = [], longEnd = 0, prepEnd = 0, tch = null, sayRun = 0;
    const log = [], lat = [], tr = {};
    // Call RT (cờ lk.call_rt, docs/specs/call-realtime.md): VAD trên máy biết nói xong → dừng nhận dạng ngay · nói chen → giáo viên im · câu đệm che trễ
    const RT = window.CallRT && CallRT.on() ? CallRT.session() : null;
    let det = null, barge = null, filling = 0, fillT = 0, afterFill = null;
    const rtOff = () => { clearTimeout(fillT); if (det) { det.stop(); det = null; } if (barge) { barge.stop(); barge = null; } };
    const close = () => { dead = true; clearInterval(tick); sayRun++; rtOff(); if (RT) RT.stop(); if (tch) try { tch.stop(); tch.destroy && tch.destroy(); } catch (e) { /* bỏ qua */ } UI.stopSpeak(); stopRec(); if (!V2) ov.remove(); document.body.classList.remove('call-on'); document.removeEventListener('keydown', onKey); };
    App.cleanups.push(close);
    const onKey = e => { if (e.key === 'Escape') hang(); };
    document.addEventListener('keydown', onKey);
    const TYPE = `<form class="call-type" id="cType" autocomplete="off"><input id="cIn" lang="${TLG}" aria-label="${t('Gõ câu trả lời')}" placeholder="${t('Hoặc gõ câu trả lời…')}" enterkeyhint="send"><button type="submit">${t('Gửi')}</button></form>`;
    if (V2) {
      const canTrV = I18N.lang() !== 'en';
      const d = { pct: 0, title: nameOf(c), lv: c.lv, who: nm, line: '', tip: t('Gợi ý trả lời'), micLbl: t('Nói'), canTr: canTrV, showTr: String(showTr), trLbl: t('Bật/tắt phụ đề dịch'),
        trHtml: canTrV ? '<span class="text-[14px] font-extrabold" aria-hidden="true">Aa</span>' : '<span class="material-symbols-outlined text-[20px]" aria-hidden="true">graphic_eq</span>',
        teacher: '<div id="cTch" class="absolute bottom-0 left-1/2 -translate-x-1/2 w-[270px] h-[234px] max-w-full z-0 pointer-events-none" aria-hidden="true"></div>',
        l2: `<p id="cL2" class="text-[14px] leading-[20px] mt-1 ${MUT}"></p>`,
        // khối của CallEngine (lượt dài, chọn nhận dạng, lời bạn, gõ phím, quyền riêng tư, trạng thái lượt lời cho trình đọc màn hình) nằm trong vùng gợi ý của khung
        opts: `<div id="cCue"></div><div id="cAsk"></div><div class="call-you text-[14px] ${MUT}" id="cYou" lang="${TLG}" aria-live="polite"></div>
          <div id="cOpts" role="group" aria-label="${esc(t('Gợi ý trả lời'))}" class="flex flex-col gap-2 mt-3"></div><div id="cTypeW" class="mt-2" hidden>${TYPE}</div>
          <span class="sr-only" id="cSt" role="status" aria-live="polite"><span id="cStT"></span></span>` };
      ov = ST2.mount(view, 'teacher-call', d, null);
      const tp = $('#cTip', ov), tn = document.createElement('span'); tn.id = 'cTipT'; tn.className = 'flex-1'; if (tp && tp.lastChild) tp.replaceChild(tn, tp.lastChild); tn.textContent = t('Gợi ý trả lời');
      // cuối hàng gợi ý: 🔒/☁️ quyền riêng tư (chạm = đọc đủ câu; trình đọc màn hình đọc #cPriv) · ✏️ mở ô gõ câu trả lời (ẩn mặc định → khung giữ đúng chiều cao Stitch)
      tp.insertAdjacentHTML('beforeend', `<button type="button" id="cPrivB" class="${IB}"><span class="material-symbols-outlined text-[18px]" aria-hidden="true" id="cPrivI">lock</span><span class="sr-only" id="cPriv"></span></button>`
        + `<button type="button" id="cKb" class="${IB}" aria-expanded="false" aria-controls="cTypeW" aria-label="${esc(t('Gõ câu trả lời'))}"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span></button>`);
      const kb = $('#cKb', ov), tw = $('#cTypeW', ov); kb.onclick = () => { const open = tw.hidden; tw.hidden = !open; kb.setAttribute('aria-expanded', String(open)); if (open) $('#cIn', ov).focus(); };
      $('#cPrivB', ov).onclick = () => toast($('#cPriv', ov).textContent, 5000);
    } else ov.innerHTML = `<div class="call-top"><span id="cPriv">${(PRIV[mode()] || PRIV.ask)()}</span><span id="cT" aria-live="off">00:00</span></div>
      <div class="call-av" id="cAv"><img decoding="async" class="call-po" data-po src="${poster(c.who)}" alt="${nm}" width="210" height="280"></div>
      <div class="call-name">${nm}</div><div class="call-sub" lang="${TLG}">${esc(c.role)}</div>
      <div style="margin-top:.4rem"><span class="call-st" id="cSt" role="status" aria-live="polite"><i aria-hidden="true"><b></b><b></b><b></b></i><span id="cStT"></span></span></div>
      <div class="call-cap" id="cCap" aria-live="polite"><div class="l1" lang="${TLG}" id="cL1"></div><div class="l2" id="cL2"></div></div>
      <div id="cCue" style="width:100%;display:flex;justify-content:center"></div>
      <div id="cAsk" style="width:100%;display:flex;justify-content:center"></div>
      <div class="call-you" id="cYou" lang="${TLG}" aria-live="polite"></div>
      <div id="cTip" style="width:100%;display:flex;justify-content:center"></div>
      <div class="call-opts" id="cOpts" role="group" aria-label="${t('Gợi ý trả lời')}"></div>
      ${TYPE}
      <div class="call-ctl">${I18N.lang() !== 'en' ? `<button class="call-sm" id="cTr" aria-pressed="${showTr}" aria-label="${t('Bật/tắt phụ đề dịch')}">Aa</button>` : ''}<button class="call-mic" id="cMic" aria-label="${t('Nói')}">🎙️</button><button class="call-end" id="cEnd" aria-label="${t('Kết thúc cuộc gọi')}">📵</button></div>`;
    poFix(ov);
    function privPaint() { const m = mode(), p = $('#cPriv', ov); if (p) p.textContent = (PRIV[m] || PRIV.ask)(); const ic = $('#cPrivI', ov); if (ic) ic.textContent = PRIV_IC[m] || 'lock'; }
    privPaint();
    const alive = () => !dead && document.body.contains(ov);
    const node = () => c.nodes[id];
    tick = setInterval(() => {
      const el = $('#cT', ov); if (el) el.textContent = mmss(Math.floor((Date.now() - t0) / 1000));
      const ck = $('#cClock', ov), now = Date.now();
      if (ck && prepEnd) { const s = Math.ceil((prepEnd - now) / 1000); ck.textContent = mmss(s); if (s <= 0) { prepEnd = 0; answer(t('(đã chuẩn bị xong)'), true, true); } }
      else if (ck && longEnd) { const s = Math.ceil((longEnd - now) / 1000); ck.textContent = mmss(s); if (s <= 0) { longEnd = 0; endLong(); } }
    }, 500);

    // Giáo viên động: clip 2D registry (teacher.js, qua Chars) – lỗi/thiếu clip → giữ poster 2D tĩnh, cuộc gọi vẫn chạy
    if (V2) tch = LessonTeacher.mount($('#cTch', ov), c.who, { lip: true }); // Ama/Carlos đứng sau thẻ phụ đề: mặt vẽ khớp miệng (cờ lk.lipsync) hoặc clip talk/listen (poster khi tiết kiệm dữ liệu / giảm chuyển động)
    else if (window.LessonTeacher) { const host = document.createElement('div'); host.className = 'tch'; $('#cAv', ov).appendChild(host); tch = LessonTeacher.mount(host, c.who, { lip: true }); }

    // Phụ đề dịch (dòng 2): dịch sẵn mọi câu của giáo viên 1 lần – không chặn cuộc gọi; lỗi mạng thì chỉ hiện tiếng Anh
    const pieces = [...new Set(Object.values(c.nodes).flatMap(x => [x.m, x.re, ...(x.br || []).map(b => b[1])]).concat(c.end).filter(Boolean))];
    const canTr = I18N.lang() !== 'en' && window.Dict && Dict.translateTo;
    if (canTr) Dict.translateTo(pieces.join('\n'), I18N.lang()).then(out => { const ls = String(out || '').split('\n'); if (ls.length === pieces.length) pieces.forEach((p, k) => { tr[p] = ls[k]; }); paintTr(); }).catch(() => {});
    let cur = [];
    const fetchTr = ps => ps.filter(p => !tr[p]).forEach(p => Dict.translateTo(p, I18N.lang()).then(o => { if (o && alive()) { tr[p] = o; paintTr(); } }).catch(() => {}));
    const paintTr = () => { const l2 = $('#cL2', ov); if (l2) l2.textContent = showTr && cur.every(p => tr[p]) ? cur.map(p => tr[p]).join(' ') : ''; };

    // Trạng thái lượt lời: talk (giáo viên nói) · you (đến lượt bạn) · listen (đang nghe) · think (đang hiểu câu)
    function setPhase(p) {
      phase = p;
      if (tch && tch.listen) { tch.listen(p === 'listen'); if (p === 'think') tch.react('thinking', 1500); } // mặt vẽ: nghe khi người học nói, nghĩ khi app đang hiểu câu (vòng clip: không đổi)
      const av = $('#cAv', ov), st = $('#cSt', ov), txt = $('#cStT', ov), mic = $('#cMic', ov); if (!st || !mic) return;
      if (av) { av.classList.toggle('talk', p === 'talk'); av.classList.toggle('listen', p === 'listen'); } st.className = (V2 ? 'sr-only call-st ' : 'call-st ') + p; // v2: tư thế do clip giáo viên (talk/listen), không vòng sáng
      txt.textContent = p === 'talk' ? t('{name} đang nói…', { name: nm }) : p === 'listen' ? t('Đang nghe bạn…') : p === 'think' ? t('Đang hiểu câu của bạn…') : p === 'done' ? t('Cuộc gọi kết thúc') : t('Đến lượt bạn – bấm micro để nói');
      mic.classList.toggle('on', p === 'listen'); mic.setAttribute('aria-label', p === 'listen' ? t('Dừng nghe') : t('Nói'));
      if (V2) { mic.setAttribute('aria-pressed', String(p === 'listen')); const ml = $('#cMicL', ov); if (ml) ml.textContent = p === 'listen' ? t('Đang nghe') : t('Nói'); }
    }
    // Nói lần lượt từng câu (mỗi câu 1 file Kokoro sinh sẵn) – sayRun đổi = bị ngắt lời → bỏ phần còn lại
    let caps = null;
    function say(parts, then) {
      cur = parts.filter(Boolean); const my = ++sayRun;
      const l1 = $('#cL1', ov); if (caps) caps.forEach(c => c && c.all()); caps = null; l1.textContent = '';
      cur.forEach((x, i) => { if (i) l1.append(' '); const sp = document.createElement('span'); sp.textContent = x; l1.append(sp); });
      if (tch && window.SayText) caps = [...l1.children].map(sp => SayText.prep(sp, { wait: 0 }));
      paintTr(); if (canTr && showTr) setTimeout(() => alive() && fetchTr(cur), 1200);
      setPhase('talk');
      const done = () => { if (my !== sayRun || !alive()) return; if (caps) caps.forEach(c => c && c.all()); if (barge) { barge.stop(); barge = null; } setPhase('you'); if (then) then(); else if (autoMic && node() && !node().prep) listen(); };
      const one = k => {
        if (my !== sayRun || !alive()) return;
        if (k >= cur.length) return done();
        const text = cur[k]; let fin = false; const next = () => { if (fin) return; fin = true; one(k + 1); };
        if (RT && !k) RT.mark('say');
        if (tch) tch.say(text, { voice, accent: ACCENT, onEnd: next, caption: caps && caps[k] }); else UI.tts(text, ACCENT, undefined, { voice, onEnd: next });
        setTimeout(next, Math.min(15000, 1500 + text.length * 90)); // trình duyệt không báo kết thúc → vẫn đi tiếp
      };
      if (RT && autoMic && RT.live() && node() && /^(local|whisper|cloud)$/.test(mode())) { // người học nói chen → giáo viên im, mở nghe ngay
        if (barge) barge.stop();
        barge = RT.detect({ mode: 'barge' }, { start: () => { if (my !== sayRun || !alive()) return; barge.stop(); barge = null; hush(); RT.mark('hushed'); listen(); } });
      }
      if (filling) afterFill = () => one(0); else one(0); // câu đệm đang nói → câu đáp xếp ngay sau, không cắt
    }
    const hush = () => { if (caps) caps.forEach(c => c && c.all()); sayRun++; filling = 0; afterFill = null; clearTimeout(fillT); if (tch) try { tch.stop(); } catch (e) { /* bỏ qua */ } UI.stopSpeak(); };
    // câu đệm Kokoro (call/fillers.js) đúng giọng giáo viên: 180 ms sau khi nói xong mà chưa có câu đáp
    const fill = () => {
      if (!RT || !alive() || phase === 'talk') return; const x = RT.filler(c.who); if (!x) return;
      filling = 1; RT.mark('filler', { text: x });
      const end = () => { if (!filling) return; filling = 0; clearTimeout(fillT); const f = afterFill; afterFill = null; if (f) f(); };
      fillT = setTimeout(end, 1500);
      if (tch) tch.say(x, { voice, accent: ACCENT, onEnd: end }); else UI.tts(x, ACCENT, undefined, { onEnd: end });
    };

    const showOpts = () => {
      const box = $('#cOpts', ov), n = node(), cue = $('#cCue', ov);
      cue.innerHTML = n && (n.cue || n.long) ? `<div class="call-cue"><div class="row between">${n.prep ? `<b lang="${TLG}">${esc(n.m.split('. ').slice(-1)[0])}</b>` : `<b>${esc(t('Lượt nói dài: 1–2 phút'))}</b>`}<span class="call-clock" id="cClock" aria-live="off"></span></div>${(n.cue || (c.nodes[c.start] && c.nodes[c.start].cue) || []).length ? `<div class="tiny" style="opacity:.8;margin-top:.3rem">${t('Bạn nên nói:')}</div><ul lang="${TLG}">${(n.cue || c.nodes[c.start].cue).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${n.long ? `<div class="row" style="margin-top:.5rem;gap:.5rem;align-items:center"><button type="button" class="call-done" id="cLongDone">✓ ${t('Tôi nói xong')}</button><span class="tiny" id="cLongN" style="opacity:.8"></span></div>` : ''}</div>` : '';
      const ld = $('#cLongDone', cue); if (ld) ld.onclick = () => endLong();
      box.innerHTML = n ? n.o.map((o, k) => `<button type="button" data-o="${k}" lang="${TLG}"${V2 ? ` class="${CHIP}"` : ''}>${V2 ? '' : '💬 '}${esc(n.long ? o.split(/(?<=\.)\s/).slice(0, 2).join(' ') + ' …' : o)}</button>`).join('') : '';
      $$('[data-o]', box).forEach(b => b.onclick = () => (n.long ? answer(n.o[+b.dataset.o], true, true) : answer(n.o[+b.dataset.o], true)));
    };

    // text: câu trả lời · picked: chạm gợi ý · force: kết thúc lượt dài/chuẩn bị
    function answer(text, picked, force, extra = {}) {
      text = String(text || '').replace(/\s+/g, ' ').trim();
      const n = node();
      if (!text || busy || !alive() || !n) return;
      if (n.long && !force) { // Part 2: gom từng đoạn nói đến khi hết giờ / bấm "Tôi nói xong"
        longBuf.push(text); const all = longBuf.join(' ');
        $('#cYou', ov).textContent = all; const ln = $('#cLongN', ov); if (ln) ln.textContent = t('{n} từ', { n: E.fluency(all).words });
        if (longEnd && Date.now() < longEnd - 3000 && autoMic) setTimeout(() => alive() && phase !== 'listen' && listen(), 250);
        return;
      }
      busy = true; setPhase('think'); prepEnd = 0;
      const a0 = performance.now(); stopRec(); if (RT) { if (det) { det.stop(); det = null; } RT.mark('result'); } if (!filling) hush();
      if (n.long && longBuf.length && !picked) text = longBuf.join(' ');
      if (n.long) { longEnd = 0; longBuf = []; }
      const tipBox = V2 ? $('#cTipT', ov) : $('#cTip', ov); if (V2) tipBox.textContent = t('Gợi ý trả lời'); else tipBox.innerHTML = '';
      if (UNSAFE.test(text)) { busy = false; say([SAFE_SAY[TLC] || 'Let\'s keep our chat friendly and on topic!', n.m]); return; }
      const secs = tAsk ? Math.max(0, (Date.now() - tAsk) / 1000) : 0;
      if (!n.prep) log.push(Object.assign({ id, text, picked: !!picked, secs: extra.secs != null ? extra.secs : (picked ? 0 : secs) }, extra));
      if (!picked) $('#cYou', ov).textContent = '🗣️ ' + text;
      const fix = picked || n.prep ? null : E.correct(text, n.m), sl = picked || n.prep ? [] : E.slips(text, c, n);
      if (tch && tch.react) { tch.react(fix || sl.length ? 'encourage' : 'happy', 2200); if (tch.gesture) tch.gesture(fix || sl.length ? 'nod' : turn % 3 === 2 ? 'thumbs_up' : 'nod'); } // khen / sửa nhẹ: biểu cảm + cử chỉ của TeacherRig (rig lười: chỉ khi mặt vẽ chạy), câu đáp kế tiếp mang theo biểu cảm
      if (fix && V2) tipBox.innerHTML = TIP_FIX(fix.bad, fix.good, fix.why);
      else if (sl.length && V2) tipBox.textContent = '👂 ' + t('Nghe giống “{said}” – bạn muốn nói “{meant}”? Hai từ này chỉ khác một âm.', { said: sl[0].said, meant: sl[0].meant });
      else if (fix) tipBox.innerHTML = `<div class="call-tip">💡 ${t('{name} hiểu ý bạn! Nói tự nhiên hơn:', { name: nm })}<div lang="${TLG}"><s>${esc(fix.bad)}</s> → <b>${esc(fix.good)}</b></div><div class="small">${esc(fix.why)}</div></div>`;
      else if (sl.length) tipBox.innerHTML = `<div class="call-tip">👂 ${t('Nghe giống “{said}” – bạn muốn nói “{meant}”? Hai từ này chỉ khác một âm.', { said: sl[0].said, meant: sl[0].meant })}</div>`;
      const r = E.step(c, id, text);
      id = r.next; turn++;
      const nx = node();
      if (V2) { const pc = nx ? Math.min(95, Math.round(log.length / Math.max(1, E.depth(c)) * 100)) : 100, pe = $('#cPct', ov), pb = $('#cBar', ov); if (pe) pe.textContent = pc + '%'; if (pb) pb.style.width = pc + '%'; if (window.Feel && Feel.on && Feel.fill && pb) Feel.fill(pb.parentElement, pc); }
      lat.push(performance.now() - a0);
      busy = false;
      $('#cIn', ov).value = '';
      say([r.react, nx ? nx.m : c.end], () => enter(nx));
      showOpts();
      if (!nx) $('#cOpts', ov).innerHTML = '';
    }
    // Vào lượt mới sau khi giáo viên nói xong: chuẩn bị (đếm ngược) · lượt dài (đồng hồ 2 phút, micro tự mở lại sau mỗi đoạn) · lượt thường
    function enter(nx) {
      tAsk = Date.now();
      if (!nx) { setPhase('done'); $('#cMic', ov).disabled = true; setTimeout(() => alive() && finish(), 900); return; }
      if (nx.prep) { prepEnd = Date.now() + nx.prep * 1000; showOpts(); return; }
      if (nx.long) { longEnd = Date.now() + 120000; longBuf = []; showOpts(); }
      if (autoMic) listen();
    }
    function endLong() { const n = node(); if (!n || !n.long) return; const all = longBuf.join(' '); if (all) answer(all, false, true); else answer(n.o[0], true, true); }

    function stopRec() { if (rec) { const r0 = rec; rec = null; try { r0.stop(); } catch (e) { /* bỏ qua */ } } }
    function listen() {
      if (!alive() || rec) return;
      const n = node(); if (!n || n.prep) return;
      const m = mode();
      if (m === 'ask') return askAsr();
      if (m === 'tap') { autoMic = false; const tw = V2 && $('#cTypeW', ov); if (tw && tw.hidden) $('#cKb', ov).click(); toast(t('Trên thiết bị này hãy chạm gợi ý hoặc gõ câu trả lời.'), 3500); return; }
      hush(); setPhase('listen');
      const my = ++turn, s0 = Date.now(), words = [...new Set(E.words(n.o.join(' ') + ' ' + (n.kw || []).join(' ') + ' ' + (c.words || []).join(' ')))].filter(w => w.length > 3).slice(0, 40);
      const cb = {
        start: () => { if (my === turn) setPhase('listen'); },
        result: ({ heard, score }) => { if (my !== turn || !alive()) return; turn++; if (heard) answer(heard, false, false, { secs: (Date.now() - s0) / 1000, asr: score }); else setPhase('you'); },
        error: code => { if (my !== turn) return; autoMic = false; setPhase('you'); if (code !== 'no-speech') toast(UI.recErrorText(code), 3500); else toast(UI.recErrorText('no-speech'), 2500); },
        end: () => { if (rec && rec._my === my) rec = null; if (!rec && phase === 'listen') setPhase('you'); }, // result đến trước end (UI.recognize) → Part 2 vẫn mở micro cho đoạn kế
      };
      if (m === 'local') cb.setup = r => { r.processLocally = true; if (n.long) r.continuous = false; if (typeof window.SpeechRecognitionPhrase === 'function' && 'phrases' in r) r.phrases = words.map(w => new window.SpeechRecognitionPhrase(w, 3)); };
      if (m === 'whisper') { cb.whisper = true; cb.maxMs = n.long ? 28000 : Math.min(15000, 3000 + (n.min || 8) * 450); }
      if (RT) { // chữ tạm (interim) chỉ để chọn độ chờ im – UI.recognize vẫn chỉ nhận câu cuối
        const s0u = cb.setup; cb.setup = r => { if (s0u) s0u(r); r.interimResults = true; let fn = null;
          Object.defineProperty(r, 'onresult', { configurable: true, get: () => fn, set: f => { fn = f; } });
          r.addEventListener('result', e => { const rs = [...e.results], fin = rs.length && rs.every(x => x.isFinal); if (det) det.hint(rs.map(x => x[0].transcript).join(' ')); if (fin && fn) fn(e); }); };
        if (det) det.stop();
        RT.start().then(() => { if (my !== turn || !alive()) return;
          det = RT.detect({ mode: 'turn', long: !!n.long, minWords: n.min || 3 }, { end: () => { if (my !== turn || !alive()) return; det.stop(); det = null; try { if (rec) rec.stop(); } catch (e) { /* bỏ qua */ } if (!n.long) fillT = setTimeout(fill, 180); } });
        }).catch(() => RT.mark('mic-fail'));
      }
      rec = UI.recognize(n.o[0], ACCENT, cb);
      if (rec) rec._my = my; else setPhase('you');
    }
    // Lần đầu (trình duyệt chưa có gói nhận dạng trên máy): người học chọn – trên máy là lựa chọn đầu, đám mây ghi rõ
    function askAsr() {
      const box = $('#cAsk', ov); if (!box || box.firstChild) return;
      const SR = SRC();
      box.innerHTML = `<div class="call-ask" role="group" aria-label="${t('Chọn cách nhận dạng giọng nói')}"><b>🎙️ ${t('Chọn cách nhận dạng giọng nói')}</b>
        ${env.localDl && SR && SR.install ? `<button type="button" data-a="chrome"${V2 ? ` class="${CHIP}"` : ''}>🔒 ${t('Tải gói nhận dạng của Chrome (chạy trên máy)')}</button>` : ''}
        ${env.media && !env.ext ? `<button type="button" data-a="device"${V2 ? ` class="${CHIP}"` : ''}>🔒 ${t('Nhận dạng trên máy bằng Whisper (tải ~40 MB một lần, nên dùng Wi-Fi)')}</button>` : ''}
        ${env.sr ? `<button type="button" data-a="cloud"${V2 ? ` class="${CHIP}"` : ''}>☁️ ${t('Dùng dịch vụ của trình duyệt (âm thanh được gửi đi để nhận dạng)')}</button>` : ''}
        <button type="button" data-a="tap"${V2 ? ` class="${CHIP}"` : ''}>⌨️ ${t('Chỉ chạm gợi ý hoặc gõ phím')}</button></div>`;
      $$('[data-a]', box).forEach(b => b.onclick = async () => {
        const a = b.dataset.a; box.innerHTML = '';
        if (a === 'chrome') { try { toast(t('Đang tải gói nhận dạng…'), 3000); const okI = await SR.install({ langs: [ACCENT], processLocally: true }); if (okI) { env.local = true; env.localDl = false; } } catch (e) { /* lỗi → hỏi lại */ } }
        else if (a === 'device') { try { localStorage.setItem('vb.whisper', '1'); } catch (e) { /* bỏ qua */ } pref('asr', 'device'); if (UI.whisperWarm) UI.whisperWarm(p => { const st = $('#cStT', ov); if (st && phase !== 'listen') st.textContent = t('Đang tải mô hình nhận dạng giọng nói… {p}%', { p: Math.round(p) }); }).catch(() => {}); }
        else pref('asr', a);
        privPaint();
        if (mode() === 'tap') { $('#cMic', ov).disabled = true; return; }
        autoMic = true; listen();
      });
      setPhase('you');
    }

    $('#cMic', ov).onclick = () => { if (phase === 'listen' && rec) { const r0 = rec; try { r0.stop(); } catch (e) { /* bỏ qua */ } return; } autoMic = true; listen(); };
    $('#cType', ov).onsubmit = e => { e.preventDefault(); const v = $('#cIn', ov).value; if (!v.trim()) return; turn++; stopRec(); answer(v, false, false, { typed: true }); };
    const trBtn = I18N.lang() !== 'en' ? $('#cTr', ov) : null; if (trBtn) trBtn.onclick = () => { showTr = !showTr; pref('tr', showTr ? '1' : '0'); trBtn.setAttribute('aria-pressed', String(showTr)); paintTr(); };
    const hang = () => { if (log.length) finish(); else { close(); location.hash = '#/call'; } };
    $('#cEnd', ov).onclick = hang;
    if (V2) { // chỗ mới của các nút Stitch: ✕ & Kết thúc = cúp máy · caret = thu/mở gợi ý trả lời · loa = nghe lại câu vừa nói (đúng giọng giáo viên)
      $('#cEnd2', ov).onclick = hang;
      const og = $('#cOptTog', ov), ob = $('#cOpts', ov); og.onclick = () => { const open = ob.hidden; ob.hidden = !open; og.setAttribute('aria-expanded', String(open)); };
      // loa = nghe lại câu giáo viên; chạm lần 2 liên tiếp (≤ 10 s) = nói CHẬM (như nhờ "nói chậm lại" trong cuộc gọi thật) – kill switch vb.noCallSlow = '1'
      let lastSpk = 0;
      $('#cSpk', ov).onclick = () => {
        const x = cur.join(' '); if (!x || phase === 'listen') return;
        const now = Date.now(), slow = now - lastSpk < 10000 && (() => { try { return localStorage.getItem('vb.noCallSlow') !== '1'; } catch (e) { return true; } })(); lastSpk = slow ? 0 : now;
        if (slow) { toast('🐢 ' + t('Nói chậm hơn'), 1800); UI.tts(x, ACCENT, 0.7, { voice }); return; }
        if (tch) tch.say(x, { voice, accent: ACCENT }); else UI.tts(x, ACCENT, undefined, { voice });
      };
    }

    function finish() {
      if (!alive()) return;
      const secs = Math.round((Date.now() - t0) / 1000), avgLat = lat.length ? Math.round(lat.reduce((a, b) => a + b, 0) / lat.length) : 0;
      close();
      summary(c, log, secs, avgLat);
    }
    probe().then(() => { if (alive()) privPaint(); });
    showOpts();
    const first = c.nodes[c.start];
    say([first.m], () => enter(first));
    $('#cMic', ov).focus({ preventScroll: true });
    window.__callState = () => ({ id, phase, turn, log: log.slice(), mode: mode(), lip: tch && tch.lip ? Object.assign({ now: performance.now() }, tch.lip()) : null }); // để kiểm thử e2e
  }

  const NOTE = {
    short: x => t('Có {n} câu trả lời hơi ngắn – hãy trả lời đầy đủ hơn: thêm một lý do (because…) hoặc một ví dụ (for example…).', { n: x.n }),
    link: () => t('Dùng thêm từ nối như because, so, however, for example để câu trả lời liền mạch như bài thi band cao.'),
    fillers: x => t('Bạn dùng {n} từ đệm (um, uh…). Thử dừng ngắn và thở thay vì “um” – nghe tự tin hơn.', { n: x.n }),
    slips: () => t('Có từ nghe thành một từ khác chỉ khác một âm – luyện cặp âm đó ở mục Phát âm.'),
    slow: x => t('Tốc độ khoảng {wpm} từ/phút. Cứ thong thả, nhưng cố nói liền từng cụm thay vì từng từ.', { wpm: x.wpm }),
    speak: () => t('Lần sau hãy thử nói bằng giọng – chỉ cần một câu ngắn cũng được.'),
    good: () => t('Câu trả lời đầy đủ và tự nhiên – tuyệt vời! Thử một cuộc gọi khó hơn nhé.'),
  };
  const BAND = { great: () => t('Xuất sắc!'), good: () => t('Tốt lắm – tiến bộ rõ!'), keep: () => t('Khởi đầu tốt – luyện thêm chút nữa nhé!') };
  const sayBtn = (w, rate) => `<button type="button" class="icon-btn sm" data-say="${esc(w)}" data-rate="${rate || ''}" aria-label="${t('Nghe')}">🔊</button>`;

  // Harper (đã bật ở Cài đặt): sửa thêm ngữ pháp ngay trong bản tổng kết, không chặn màn hình; lỗi/quá hạn → bỏ qua, luật Call vẫn đủ
  async function harperPass(c, r) {
    if (c.tl || !window.CallHarper || !CallHarper.on()) return;
    const rows = $$('.call-tx', view), why = CallHarper.why(); // chuỗi nằm ở harper.js: tính năng chỉ web, không thuộc màn gọi của app gốc (native-m2-vectors M4)
    for (let i = 0; i < r.turns.length; i++) {
      const x = r.turns[i], row = rows[i]; if (x.picked || !row) continue;
      const base = x.fix ? x.fix.good : x.text, out = await CallHarper.fix(base);
      if (!row.isConnected) return;
      if (!out || out.trim() === base.trim()) continue;
      (row.querySelector('[data-fix]') || row.querySelector('.a')).insertAdjacentHTML('afterend', `<div class="small" data-harper><span lang="${TLG}"><s>${esc(base)}</s> → <b>${esc(out)}</b></span> <span class="muted">${esc(why)}</span></div>`);
    }
  }

  function summary(c, log, secs, avgLat) {
    const r = E.recap(c, log), nm = Chars.name(c.who);
    try { if (TLD[c.tl] && sessionStorage.getItem('lk.' + c.tl + '.dayctx')) App.need(TLD[c.tl]).then(() => App.esDayMark('c', c.tl)); } catch (e) { /* bỏ qua */ } // lộ trình ngày TBN: cuộc gọi xong → đánh dấu bước (cpack/es-app/day-ui.js)
    const voiced = log.filter(x => !x.picked && !x.typed).length, xp = Game.xpFor('talk', { right: voiced });
    App.reward({ spoken: voiced, talks: log.length - voiced, xp });
    const tx = r.turns.map(x => `<div class="call-tx ${x.weak ? 'weak' : ''}"><div class="small q" lang="${TLG}"><b>${nm}:</b> ${esc(x.m || '')}</div>
        <div class="a" lang="${TLG}"><b>${t('Bạn')}:</b> ${esc(x.text)}${x.picked ? ` <span class="chip">${t('gợi ý')}</span>` : ''}</div>
        ${x.fix ? `<div class="small" data-fix><span lang="${TLG}"><s>${esc(x.fix.bad)}</s> → <b>${esc(x.fix.good)}</b></span> <span class="muted">${esc(x.fix.why)}</span></div>` : ''}
        ${x.slips.map(s => `<div class="small">👂 <span lang="${TLG}"><b>${esc(s.meant)}</b> ${UI.ipaTag ? UI.ipaTag(s.meant, ACCENT) : ''} ${sayBtn(s.meant)} ≠ ${esc(s.said)} ${UI.ipaTag ? UI.ipaTag(s.said, ACCENT) : ''} ${sayBtn(s.said)}</span> <a href="#/pron/${encodeURIComponent(s.skill)}" class="tiny">${t('Luyện cặp âm này')}</a></div>`).join('')}
        ${x.fl.short ? `<div class="small muted">↻ ${t('Trả lời đầy đủ hơn: thêm lý do hoặc ví dụ.')}</div>` : ''}
        ${x.weak || x.picked ? `<div class="small muted">${t('Câu mẫu')}: <span lang="${TLG}">${esc(x.model)}</span> ${sayBtn(x.model)} ${sayBtn(x.model, 0.7)}🐢</div>` : ''}</div>`).join('');
    view.innerHTML = `<div class="page-head"><div><h1>📞 ${t('Tổng kết cuộc gọi')}</h1><p class="muted">${esc(nameOf(c))}${c.retry ? ' · ' + t('Luyện lại') : ''} · ${t('{m} phút {s} giây', { m: Math.floor(secs / 60), s: secs % 60 })} · +${xp} XP</p></div></div>
      <div class="card" data-latency="${avgLat}" data-score="${r.score}">
        <div class="call-score">${UI.ring(r.score, r.score)}<div><b>${BAND[r.band]()}</b><p class="small muted" style="margin:.2rem 0 0">${t('Bạn đã trả lời {n} lượt, trong đó {s} lượt bằng giọng nói.', { n: r.turns.length, s: voiced })}${r.words ? ' · ' + t('{n} từ', { n: r.words }) : ''}</p></div></div>
        ${r.target.length ? `<h2 class="set-h">🧩 ${t('Bạn đã dùng {n}/{k} từ chủ đề', { n: r.used.length, k: r.target.length })}</h2><div class="call-chips" lang="${TLG}">${r.target.map(w => `<span class="chip ${r.used.includes(w) ? 'ok' : ''}">${r.used.includes(w) ? '✓ ' : ''}${esc(w)}</span>`).join('')}</div>` : ''}
        <h2 class="set-h">📈 ${t('Nhận xét độ trôi chảy')}</h2><ul class="small" style="padding-inline-start:1.1rem">${r.notes.map(x => `<li>${esc(NOTE[x.id](x))}</li>`).join('')}</ul>
        <h2 class="set-h">📝 ${t('Lời thoại & sửa lỗi')}</h2>${tx || `<p class="muted">${t('Chưa có lượt nào.')}</p>`}
        <h2 class="set-h">💬 ${t('Cụm từ nên nhớ')}</h2>
        <ul class="small" style="padding-inline-start:1.1rem">${c.phrases.map(([p, d]) => `<li lang="${TLG}"><b>${esc(p)}</b> – <span class="muted">${esc(d)}</span></li>`).join('')}</ul>
        <div class="row" style="gap:.6rem;flex-wrap:wrap;margin-top:1rem">${r.weak.length ? `<button class="btn primary" id="cRetry">↻ ${t('Luyện lại {n} câu yếu', { n: r.weak.length })}</button>` : ''}<button class="btn ${r.weak.length ? '' : 'primary'}" id="cSave">+ ${t('Thêm vào thẻ ôn')}</button><a class="btn" href="#/call/${c.id}">📞 ${t('Gọi lại')}</a><a class="btn" href="#/call">${t('Cuộc gọi khác')}</a></div>
        <p class="tiny muted" style="margin-top:.8rem">${t('Lời bạn nói chỉ được xử lý trên máy để chấm và hiện lời thoại – Lexkite không lưu lại.')}</p></div>`;
    $$('[data-say]', view).forEach(b => b.onclick = () => UI.tts(b.dataset.say, ACCENT, b.dataset.rate ? +b.dataset.rate : undefined));
    const rb = $('#cRetry'); if (rb) rb.onclick = () => { const base = (window.CALLS || []).find(x => x.id === c.id) || c; start(E.retry(E.prep(base), r.weak)); };
    harperPass(c, r);
    $('#cSave').onclick = async () => {
      const b = $('#cSave'); b.disabled = true;
      const fixes = r.turns.filter(x => x.fix).map(x => x.fix);
      for (const [p, d] of c.phrases) await App.addWord({ word: p, def: d, pos: 'phrase', emoji: '📞', topic: 'call' }, { text: d, title: 'Call ' + nm + ': ' + c.title }, { silent: true });
      for (const x of fixes) await App.addWord({ word: x.good, pos: 'phrase', ex: x.good, emoji: '📞', topic: 'call' }, { text: x.good, title: 'Call ' + nm + ': ' + c.title }, { silent: true });
      b.textContent = '✓ ' + t('Đã thêm {n} thẻ', { n: c.phrases.length + fixes.length }); toast(t('Đã thêm {n} thẻ', { n: c.phrases.length + fixes.length }));
    };
  }
})();
