/* 🧩 Bài học trộn bài tập nhỏ (#/lesson) – giao diện. Lõi: js/lesson/engine.js · giáo viên: js/lesson/teacher.js · thiết kế: docs/LESSON-ENGINE.md.
 * Cờ `lesson_mix` (App.lessonOn). Demo: #/lesson?demo=1 (bộ từ mẫu, KHÔNG ghi FSRS/XP). 0 tim, 0 năng lượng, không giới hạn số bài.
 * Ghi FSRS cuối bài (LessonEngine.results): sai → Quên (grade 0, chưa có thẻ thì thêm thẻ) · đến hạn + đúng ngay → Nhớ (grade 2). */
(function () {
  const { $, esc } = UI;
  const App = window.App, { state, routes } = App, view = App.view, E = window.LessonEngine;
  const OFF_KEY = 'lk.lsn.off', HOUR = 36e5;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* riêng tư */ } } };
  const offNow = () => { try { const o = JSON.parse(ls.get(OFF_KEY) || '{}'), now = Date.now(); return { listen: (o.listen || 0) > now, speak: (o.speak || 0) > now }; } catch (e) { return {}; } };
  const setOff = k => { let o = {}; try { o = JSON.parse(ls.get(OFF_KEY) || '{}'); } catch (e) { /* hỏng → mới */ } o[k] = Date.now() + HOUR; ls.set(OFF_KEY, JSON.stringify(o)); };
  const learnVi = () => (typeof nativeLang === 'function' ? nativeLang() === 'vi' : true); // ngôn ngữ nghĩa của người học
  const meanOf = c => (c ? (App.meanOf ? App.meanOf(c) : '') || (typeof I18N !== 'undefined' && I18N.meanLang && I18N.meanLang() !== 'vi' ? '' : c.vi) || c.def || '' : ''); // thẻ null (bài ghép cặp, card: null) → '' như App.meanOf

  // Bộ khởi đầu (người mới, chưa có thẻ) và bộ demo cho anh duyệt
  const now0 = Date.now();
  const SRS = (due, reps) => ({ ef: 2.5, interval: reps ? 3 : 0, reps: reps || 0, lapses: 0, due, last: reps ? due - 3 * 864e5 : null, step: 0, S: reps ? 3 : null, D: reps ? 5 : null });
  const DEMO = () => [
    { word: 'consider', pos: 'verb', ipa: '/kənˈsɪd.ər/', ipaUS: '/kənˈsɪd.ɚ/', vi: 'cân nhắc, xem xét', def: 'to think carefully about something', ctx: "We're considering moving to a new city.", src: 'news.example.com', sentences: [{ en: "We're considering moving to a new city.", vi: 'Chúng tôi đang cân nhắc chuyển tới một thành phố mới.' }], srs: SRS(now0 - 864e5, 2) },
    { word: 'afraid', pos: 'adjective', ipa: '/əˈfreɪd/', ipaUS: '/əˈfreɪd/', vi: 'sợ', def: 'feeling fear', ex: "She's afraid of the dark.", sentences: [{ en: "She's afraid of the dark.", vi: 'Cô ấy sợ bóng tối.' }], srs: SRS(now0 - 2 * 864e5, 3) },
    { word: 'salary', pos: 'noun', ipa: '/ˈsæl.ər.i/', ipaUS: '/ˈsæl.ɚ.i/', vi: 'tiền lương', def: 'money you get every month for your job', ex: 'Her salary is paid every month.', sentences: [{ en: 'Her salary is paid every month.', vi: 'Lương của cô ấy được trả hằng tháng.' }], srs: SRS(now0, 0) },
    { word: 'key card', pos: 'noun', ipa: '/ˈkiː ˌkɑːd/', ipaUS: '/ˈkiː ˌkɑːrd/', vi: 'thẻ từ (mở cửa phòng)', def: 'a plastic card that opens a door', ex: "My key card doesn't work.", srs: SRS(now0, 0) },
    { word: 'decide', pos: 'verb', ipa: '/dɪˈsaɪd/', ipaUS: '/dɪˈsaɪd/', vi: 'quyết định', def: 'to choose after thinking', ctx: 'We decided to stay at home tonight.', src: 'blog.example.com', sentences: [{ en: 'We decided to stay at home.', vi: 'Chúng tôi quyết định ở nhà.' }], srs: SRS(now0 + 5 * 864e5, 2) },
    { word: 'listening', pos: 'noun', ipa: '/ˈlɪs.ən.ɪŋ/', ipaUS: '/ˈlɪs.ən.ɪŋ/', vi: 'sự lắng nghe', def: 'the act of paying attention to sound', ex: 'I like listening to music.', srs: SRS(now0 - 864e5, 1) },
  ].map(c => (learnVi() ? c : Object.assign({}, c, { sentences: [] }))); // câu song ngữ mẫu chỉ có tiếng Việt → ngôn ngữ khác bỏ dạng dịch
  const STARTER = () => DEMO().map(c => Object.assign({}, c, { ctx: '', src: '', srs: SRS(now0, 0) }));

  // Ảnh đúng từ#loại qua VImg (chỉ mục v3 theo mảnh, cùng cờ bật dần)
  const imgUrl = (w, p) => (window.VImg ? VImg.quizUrl(w, p) : '');

  function css() {
    if ($('#lsnCss')) return;
    const st = document.createElement('style'); st.id = 'lsnCss';
    st.textContent = `.lsn{max-width:640px;margin:0 auto;display:flex;flex-direction:column;padding:0 1rem calc(var(--lsn-fh,8rem) + 1.5rem)}
/* 🎨 Giao diện câu hỏi/tấm phản hồi = class Tailwind của mẫu Stitch (web/js/st/lesson.js · css/st-lesson.css); dưới đây chỉ bố cục + trạng thái */
.lsn-combo{visibility:hidden}.lsn-combo.on{visibility:visible}
/* 🧩 Stitch v2.1 lesson-question (khung tự sinh: brand/stitch/v2/bind/lesson-question.json) – Ama đứng SAU thẻ đề bài đục; không vòng/hào quang/khung/mặt nạ */
.lsn-v2 [hidden]{display:none}.lsn-v2 .lsn-qcard #lsnSlow{right:auto;inset-inline-end:1.25rem}.lsn-v2 .lsn-qcard #lsnPlay{width:calc(100% - 4.75rem)}.lsn-v2 .lsn-fv2{margin:0 0 1rem}.lsn-v2 .tch-rig.posed img.tch-still{visibility:visible}.lsn-v2 .tch-rig.posed canvas,.lsn-v2 .tch-rig.posed img.tch-poster{visibility:hidden}.lsn-v2 .tch,.lsn-v2 .tch-rig{position:absolute;inset:0}.lsn-v2 .tch-rig img,.lsn-v2 .tch-rig canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}.lsn-v2 .tch-rig.live img{visibility:hidden}
.lsn-tbox{position:relative;width:5.5rem!important;height:6.75rem!important;margin-bottom:-.75rem;overflow:hidden}.lsn-tbox .lsn-pod{position:absolute;left:0;right:0;bottom:0;height:2.2rem;background:var(--lsn-c);border-radius:999px 999px 0 0;z-index:9;pointer-events:none}.lsn-v2.st-dim::after{content:"";position:fixed;inset:0;z-index:25;background:rgb(var(--st-surface)/.6);pointer-events:none}.lsn-v2.st-end .lsn-tchw,.lsn-v2.st-end .lsn-qcard,.lsn-v2.st-end .lsn-qfoot,.lsn-v2.st-end .lsn-qchips{display:none}.lsn-v2.lsn-end .lsn-tchw.lsn-endt{display:flex}.lsn-v2 .lsn-endt #lsnTch{position:relative;inset:auto;margin-inline:auto}.lsn-end.lsn-ptr :focus{outline:none}[dir=rtl] .lsn-end #lsnAgain>.material-symbols-outlined:last-child{scale:-1 1}
.lsn-ask{display:flex;align-items:flex-end;gap:.7rem}.lsn-ask .tch{flex:none;width:112px;height:138px;position:relative;margin-bottom:-6px;z-index:1}
.tch-rig{position:absolute;inset:0;filter:drop-shadow(0 4px 5px rgb(0 0 0 / .22))}.tch::after{content:"";position:absolute;left:18%;right:18%;bottom:-3px;height:8px;border-radius:50%;background:radial-gradient(rgb(0 0 0 / .18),transparent 70%);z-index:-1}.tch-rig img,.tch-rig canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}.tch-rig.live img{visibility:hidden}
/* bán thân: đầu + vai + áo tươi (áo gánh độ nổi trên nền tối như Duolingo, tóc giữ đen); eo mờ dần (không khung, không ô) – docs/CHARACTERS.md */
.lsn-ask .tch,.lsn-duo .tch{-webkit-mask-image:linear-gradient(#000 80%,transparent 100%);mask-image:linear-gradient(#000 80%,transparent 100%)}.lsn-ask .tch .tch-rig,.lsn-duo .tch .tch-rig{overflow:hidden}.lsn-ask .tch-rig img,.lsn-ask .tch-rig canvas,.lsn-duo .tch-rig img,.lsn-duo .tch-rig canvas{inset:auto;left:50%;top:-2%;width:172%;height:auto;object-fit:fill;transform:translateX(-50%)}
.lsn-opt.done{opacity:.35}.lsn-opt.miss{background:rgb(var(--st-error-container))}
.lsn-foot{position:fixed;left:0;right:0;bottom:0;z-index:30;max-height:80vh;overflow-y:auto;padding:1rem 1rem calc(1rem + env(safe-area-inset-bottom))}
.lsn-foot>*{max-width:608px;margin-inline:auto}.lsn-foot.sheet{display:flex;flex-direction:column;gap:1rem;padding-bottom:calc(1.5rem + env(safe-area-inset-bottom))}.lsn-foot.sheet>*{width:100%}
.lsn.st-end .lsn-ask,.lsn.st-end .lsn-meta{display:none}.lsn.st-dim::after{content:"";position:fixed;inset:0;z-index:25;background:rgb(var(--st-surface)/.6);animation:st-fade .18s ease both;pointer-events:none} /* tấm phản hồi: phần câu hỏi lùi sau lớp phủ (mẫu Stitch) */
.lsn-end{text-align:center}@media (max-width:420px){.lsn-stats{grid-template-columns:repeat(2,1fr)!important}}.lsn-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.6rem;margin:1rem 0}.lsn-stats div{background:var(--surface-2);border-radius:14px;padding:.7rem .3rem}.lsn-stats b{display:block;font-size:1.4rem}
.lsn-duo{position:relative;display:flex;justify-content:center;gap:1rem}.lsn-duo .tch{width:110px;height:146px;position:relative;transition:transform .2s ease,filter .2s ease}
.lsn-duo .tch.talk{transform:scale(1.06);filter:drop-shadow(0 0 5px var(--primary))}.lsn-air{position:absolute;top:-.6rem;left:50%;transform:translateX(-50%);z-index:2;font-size:.7rem;font-weight:800;color:#fff;background:var(--again);border-radius:99px;padding:.1rem .5rem}
.lsn-chat{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.4rem;max-height:38vh;overflow:auto}.lsn-chat .lsn-ln{background:var(--surface-2);border-radius:14px;padding:.45rem .7rem;max-width:85%}.lsn-chat .lsn-ln.carlos{align-self:flex-end;background:var(--primary-soft)}.lsn-chat .lsn-ln b{display:block;font-size:.75rem;color:var(--muted)}
/* bản đồ */
.lsn-map .lsn-path{list-style:none;margin:1rem 0;padding:0;display:flex;flex-direction:column;align-items:center;gap:1.4rem}
.lsn-map .lsn-node{position:relative;transform:translateX(var(--x));display:flex;flex-direction:column;align-items:center}
.lsn-map .lsn-dot{width:76px;height:70px;border-radius:50%;display:grid;place-items:center;background:var(--surface-3);color:var(--muted);box-shadow:0 6px 0 var(--line);text-decoration:none}
.lsn-map .lsn-dot svg{width:32px;height:32px}.lsn-map .lsn-node.done .lsn-dot{background:var(--done);color:var(--on-done);box-shadow:0 6px 0 var(--done-ink)}
.lsn-map .lsn-node.next .lsn-dot{width:92px;height:84px;background:var(--primary);color:#fff;box-shadow:0 7px 0 var(--primary-ink);animation:lsnGlow 1.6s ease-in-out infinite}
.lsn-map .lsn-start{margin-bottom:.7rem;min-width:180px;animation:lsnBob 1.6s ease-in-out infinite}
@keyframes lsnGlow{0%,100%{filter:drop-shadow(0 0 0 transparent)}50%{filter:drop-shadow(0 0 14px var(--primary))}}
@keyframes lsnBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.lsn-tw{position:relative;flex:none}.lsn-emo{position:absolute;right:-8px;top:-8px;font-size:1.2rem;opacity:0}.lsn-emo.on{animation:lsnEmo .9s ease forwards}
@keyframes lsnEmo{0%{opacity:0}25%{opacity:1}70%{opacity:1}100%{opacity:0}}
/* Chuyển động tiết chế (chủ 28/10): chỉ mờ dần 150–200 ms, không nảy/rung/phát sáng/pháo giấy */
.lsn-combo.on,.lsn-tile.pop,.tch.nod,.tch.shake,.lsn-bar.glow i,.lsn-node.next .lsn-dot,.lsn-start{animation:none} /* nút nhún khi bấm do lớp active: (Stitch) – chủ mở luật 28/10 */
.lsn-emo{display:none}.lsn-bar i{transition:width .18s ease}
.lsn-foot.ok,.lsn-foot.bad{animation:lsnFade .18s ease-out}@keyframes lsnFade{from{opacity:0}to{opacity:1}}
/* 🧱 Khung bài tập chung (mọi dạng): cột 640 px · thanh kết quả CỐ ĐỊNH đáy cao ≤ 35 % màn (Tiếp tục không phải cuộn) · thẻ từ gọn, Vì sao? chạm mới mở · ô chờ xếp câu */
.lsn-v2 main>div{max-width:640px;margin-inline:auto;padding-bottom:1.5rem}
.lsn-fv2{margin:0 0 1rem!important}
.lsn-fv2>div{max-width:608px;margin-inline:auto}.lsn-fv2 .lsn-dict>div:first-child{display:none}.lsn-aux{flex-wrap:wrap;justify-content:center}
.lsn-slot{flex:none;min-width:44px;min-height:44px;border:2px dashed currentColor;border-radius:.75rem;opacity:.25;pointer-events:none}
/* 🏁 Màn Hoàn thành gọn: vòng nhỏ lại, 4 ô chỉ số một hàng (nhãn HOA, không xuống dòng), nút chính cố định đáy */
.lsn-end main>div>div:nth-child(1){padding-bottom:.75rem}.lsn-end main>div>div:nth-child(1)>h1{margin-bottom:.25rem}
.lsn-end .lsn-tiles.grid.grid-cols-3{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:.4rem}.lsn-end .lsn-tiles>div{padding:.375rem .125rem;gap:0}.lsn-end .lsn-sub :is(h1,h2,h3,p,div,span):not(.lsn-learned,.lsn-learned *,.material-symbols-outlined){font-size:.875rem!important;line-height:1.25rem!important}.lsn-end .lsn-week{padding-block:.5rem!important;row-gap:.5rem!important}.lsn-end .lsn-tiles>div>div:first-child{display:none}.lsn-end .lsn-tiles>div>span:nth-child(2){font-size:1.25rem;line-height:1.5rem}.lsn-end .lsn-tiles>div>span:last-child{text-transform:uppercase;font-size:10px;line-height:12px;letter-spacing:0;text-wrap:balance;overflow-wrap:anywhere;margin:0}.lsn-v2.lsn-end main>div{padding-bottom:.5rem}
.lsn-end .lsn-cta{position:sticky;bottom:0;z-index:30;background:linear-gradient(transparent,rgb(var(--st-surface)/.96) .75rem);padding-bottom:calc(.5rem + env(safe-area-inset-bottom));margin-inline:-1rem;padding-inline:1rem}
.lsn-end .lsn-ama{display:flex;align-items:flex-end;gap:.5rem;margin-bottom:.5rem}.lsn-end .lsn-ama>.lsn-endt{flex:none;width:76px;height:92px;margin:0}.lsn-end .lsn-ama>.lsn-endt>div{width:76px;height:92px}.lsn-end .lsn-ama>.lsn-sub{flex:1;min-width:0;margin:0}
.lsn-learned{display:flex;flex-wrap:wrap;gap:.25rem;margin-top:.25rem;font-size:.875rem}.lsn-learned button,.lsn-learned a{display:inline-flex;align-items:center;min-height:44px;padding:.25rem .5rem;border-radius:9999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}.lsn-learned a{border-style:dashed}
.lsn-learned button{text-rendering:geometricPrecision}
.lsn-end .lsn-week{flex-wrap:wrap}.lsn-end .lsn-week>div:first-child{flex:1 1 7.5rem;min-width:0}.lsn-end .lsn-week>div:last-child{flex:none;gap:.25rem;margin-inline-start:auto}
.lsn-end .lsn-week .lsn-wk-h{display:flex;justify-content:space-between;align-items:center;gap:.5rem;font-weight:700}.lsn-end .lsn-wk-h :not(.material-symbols-outlined){font-size:.8125rem!important;line-height:1.25rem!important;white-space:nowrap;margin:0}
@media (prefers-reduced-motion:reduce){.lsn-bar i,.lsn-combo.on,.lsn-node.next .lsn-dot,.lsn-start,.lsn-tile.pop,.lsn-emo.on,.tch.nod,.tch.shake,.lsn-bar.glow i,.lsn-foot.ok,.lsn-foot.bad{transition:none;animation:none}.lsn-emo.on{opacity:1;transform:none}}`;
    document.head.appendChild(st);
  }

  let L = null; // bài đang chạy
  App.lessonState = () => L; // cho test CI (scripts/test/lesson.mjs) – chỉ đọc
  const cleanup = () => { if (L) { if (L.teacher) L.teacher.destroy(); if (L.teachers && L.teachers.carlos) L.teachers.carlos.destroy(); if (L.rec && L.rec.stop) try { L.rec.stop(); } catch (e) { /* đã dừng */ } L.dead = true; if (L.enterH) document.removeEventListener('keydown', L.enterH); if (L.keyH) document.removeEventListener('keydown', L.keyH); } L = null; if (footRO) { footRO.disconnect(); footRO = null; } const f = $('#lsnFoot'); if (f) f.remove(); };
  let footRO = null; // chân bài học cố định: đo chiều cao thật (phiếu đúng/sai + "Vì sao?") → chừa đủ chỗ cuối trang, không che nội dung

  // Tiến độ bản đồ: số nút đã xong (bền, không theo ngày – như lộ trình). Demo dùng khóa riêng.
  let pnSeq = 0;
  const PKEY = demo => (demo ? 'lk.lsn.path.demo' : 'lk.lsn.path');
  const pathN = demo => Math.max(0, parseInt(ls.get(PKEY(demo)) || '0', 10) || 0);
  const Q = demo => (demo ? '?demo=1' : '');
  const SDKEY = demo => 'lk.lsn.sd' + (demo ? '.demo' : ''); // id truyện/radio đã học xong
  const sDone = demo => { try { const a = JSON.parse(ls.get(SDKEY(demo)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const againGo = (xs, demo) => () => { if (xs) location.hash = '#/lesson/go' + Q(demo); else routes.lesson('go'); }; // truyện mở từ Hôm nay: bỏ ?story= để sang bài kế, không học lại đúng truyện vừa xong
  const KICON = { lesson: 'star', listen: 'headphones', speak: 'mic', review: 'repeat', story: 'book-open', radio: 'audio-lines' };
  const KNAME = k => ({ lesson: t('Bài học'), listen: t('Nghe'), speak: t('Nói'), review: t('Ôn lỗi'), story: t('Truyện'), radio: 'Radio' }[k]);
  const STORIES = kind => (window.LESSON_STORIES || []).filter(s => s.kind === kind && !s.tl); // truyện ngôn ngữ đích (s.tl, gói storyfr…) chỉ mở theo #/lesson/go?story=<id>, không lẫn vào vòng trộn tiếng Anh
  const meanLang = () => { try { return (I18N.meanLang && I18N.meanLang()) || I18N.lang() || 'en'; } catch (e) { return 'en'; } };
  // 🌐 Ngôn ngữ mẹ đẻ của người học cho đề bài
  const nativeLang = () => { try { return I18N.meanLang && I18N.meanLang() === 'vi' ? 'vi' : (I18N.lang() === 'en' ? '' : I18N.lang()); } catch (e) { return ''; } };
  const nativeMean = c => { const L = nativeLang(); if (!c || !L) return ''; if (L === 'vi') return c.vi || ''; return (App.nativeGloss && App.nativeGloss(c.word, c.pos)) || ''; };
  // Bản dịch câu ví dụ (web/packs/sent/<lang>/<mảnh>.json – scripts/gen-sent-packs.mjs), chỉ nạp mảnh của các từ trong bài; khớp đúng câu EN mới dùng
  const SENTP = {}, SENT = {}, shardOf = w => { const c = String(w || '').trim().toLowerCase()[0] || '_'; return c >= 'a' && c <= 'z' ? c : '_'; };
  const sentLoad = words => { const L = nativeLang(); if (!L) return Promise.resolve(); const base = /(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) ? '' : 'https://lexkite.com';
    return Promise.all([...new Set(words.map(shardOf))].map(k => SENTP[L + k] || (SENTP[L + k] = fetch(`${base}/packs/sent/${L}/${k}.json`).then(r => (r.ok ? r.json() : {})).then(j => { SENT[L + k] = j; }).catch(() => { delete SENTP[L + k]; })))).then(() => {}); };
  const PBASE = () => (/(^|\.)lexkite\.(com|pages\.dev)$/.test(location.hostname) || (/^(localhost|127\.)/.test(location.hostname) && location.port) ? '' : 'https://lexkite.com');
  const goldLoad = () => App.need('lgold').catch(() => {});
  const sentGloss = (c, en) => { const L = nativeLang(), w = c && String(c.word || '').toLowerCase().trim(), v = w && (SENT[L + shardOf(w)] || {})[w]; return v && E.norm(v[0]) === E.norm(en) ? v[1] : ''; };

  // 🎞️ Cờ lv_embed: bước đầu của bài từ vựng (học/nghe/nói/ôn, không truyện/radio) = video nhúng (4:5 / 16:9, docs/VIDEO-MOTION.md §Embedded)
  const lvOn = () => {
    try { const m = /[?&]lvembed=([01])\b/.exec(location.href); if (m) ls.set('lk.lv_embed', m[1]); const f = ls.get('lk.lv_embed'); if (f === '1' || f === '0') return f === '1'; const c = JSON.parse(ls.get('lk.cfg') || 'null'), v = c && c.v && c.v.lv_embed; return v === true || v === '1' || v === 'true'; } catch (e) { return false; }
  };
  const sesCfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || 'null') || {}).v || {}; } catch (e) { return {}; } };
  const sesArm = () => { try { const v = sesCfg(), p = v.ses_pct == null ? 50 : +v.ses_pct; if (v.ses_kill === '1' || v.ses_kill === true || v.ses === '0' || v.ses === '1' || !(p > 0 && p <= 50) || /[?&](sandbox|demo)=/.test(location.href) || navigator.webdriver || /jsdom/i.test(navigator.userAgent)) return ''; let b = ls.get('lk.sesb'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.sesb', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'c' : ''; } catch (e) { return ''; } };
  const sesOn = () => { try { const v = sesCfg(); if (v.ses_kill === '1' || v.ses_kill === true) return false; const m = /[?&]ses=([01])\b/.exec(location.href); if (m) ls.set('lk.ses', m[1]); const o = ls.get('lk.ses'); if (o === '1' || o === '0') return o === '1'; return v.ses === '0' ? false : v.ses === '1' || v.ses === true || sesArm() === 'on'; } catch (e) { return false; } }; // 🕔 cờ ses: Phiên 5 phút, nhóm thử 50/50 như D2/D4 (lk.sesb: [0,p) on · [50,50+p) đối chứng 'c'; ses_pct mặc định 50; ses='0' tắt, '1' bật mọi người; ses_kill khẩn) – docs/specs/session-5min.md
  const sesTrack = e => { const a = sesArm(); if (a && App.habTrack) App.habTrack('ses_' + a + '_' + e); }; // đo 1 lượt/máy/ngày: _seen (vào bài học từ vựng) · _done (xong bài)
  const lsnHab = e => { try { if (ls.get('vb.flag.lsnHab') !== '0' && App.habTrack) App.habTrack('lsn_' + e); } catch (x) { /* bỏ qua */ } }; // bỏ ngang (docs/LEARN-UX-GAP.md §4): lsn_start · lsn_done · lsn_quit = rời bài chưa xong; hit.js HAB_EV, 1 lượt/máy/ngày, chỉ đếm; tắt: vb.flag.lsnHab=0
  routes.lesson = async function (arg) {
    css(); cleanup();
    // mặt vẽ + mốc nạp theo Ý ĐỊNH (bản đồ bài cũng là trang chủ khi lesson_mix → không nạp sẵn ở đó): vào bài, hoặc vừa chạm/focus nút vào bài → câu đầu kịp mốc CI (pre)
    const prep = () => { if (window.LessonTeacher && LessonTeacher.prep) LessonTeacher.prep(); }, intent = e => { if (e.target.closest && e.target.closest('a[href*="#/lesson/go"]')) prep(); };
    if (arg) prep(); else { view.addEventListener('pointerdown', intent, true); view.addEventListener('focusin', intent, true); App.onCleanup(() => { view.removeEventListener('pointerdown', intent, true); view.removeEventListener('focusin', intent, true); }); }
    const demo = /[?&]demo=1\b/.test(location.hash);
    if (/[?&]lvembed=[01]\b/.test(location.href)) lvOn(); // cờ thử trên URL bản đồ/Hôm nay → nhớ ngay
    if (!demo && !(App.lessonOn && App.lessonOn())) { view.innerHTML = `<div class="card center lsn-soon"><p>${t('Bài học trộn đang thử nghiệm, sắp ra mắt.')}</p><a class="btn primary" href="#/home">${t('Quay về trang chủ')}</a></div>`; return; }
    if (window.I18N && I18N.whenReady) await I18N.whenReady();
    if (arg === 'go' && !demo && !/[?&]story=/.test(location.hash) && window.Ux1 && Ux1.needLevel && Ux1.needLevel() && !((state.game || {}).xp)) { location.hash = '#/home'; Ux1.levelInvite(() => { location.hash = '#/lesson/go'; }); return; } // bài đầu của người chọn kỳ thi: mời kiểm tra trình độ, Bỏ qua thì vào học ngay
    const cards = demo ? DEMO() : Object.values(state.cards || {});
    const ux = !!(window.Ux1 && App.ux1On && App.ux1On()), has = { story: STORIES('story').length, radio: STORIES('radio').length }; let n = pathN(demo); if (ux && window.PathTrail && !(arg === 'go' && /[?&]story=/.test(location.hash))) { const h0 = location.hash, sq = ++pnSeq; await App.need('pnodes').catch(() => {}); if (sq !== pnSeq || location.hash !== h0) return; /* có lượt vẽ mới hơn trong lúc tải: đừng vẽ đè */ const m = PathTrail.skip(n, Ux1.unitAt); if (m !== n) { ls.set(PKEY(demo), String(m)); n = m; } } // 🧭 cờ ux1: chặng theo mục tiêu + trình độ
    { const sm = arg === 'go' && /[?&]story=([a-z]{2})-/.exec(location.hash), SB = { fr: 'storyfr', es: 'storyes', pt: 'storypt', zh: 'storyzh', fi: 'storyfi' }; if (sm && SB[sm[1]] && App.need) await App.need(SB[sm[1]]).catch(() => {}); } // truyện ngôn ngữ đích: nạp gói theo tiền tố id (fr-…)
    const redo = arg === 'go' && /[?&]redo=(\d+)/.test(location.hash) ? +RegExp.$1 : -1, xs = arg === 'go' && ((location.hash.match(/[?&]story=([\w-]+)/) || [])[1]), XS = xs ? (self.LESSON_STORIES || []).find(x => x.id === xs) : null; // Hôm nay v2: chạm thẻ truyện → mở đúng truyện đó
    const plan = ux ? Ux1.plan(E, cards, has, n) : E.pathPlan(cards, Date.now(), has), node = XS ? { kind: XS.kind } : redo >= 0 ? { kind: PathTrail.SLOTS[redo % plan.length] } : plan[n % plan.length], wn = redo >= 0 ? redo : n; // Ôn lại nút đã xong: đúng từ của nút đó, không đẩy tiến độ
    if (arg !== 'go') return ux ? Ux1.map({ demo, plan, n }) : map(demo, plan, n);
    if (node.kind === 'exam') { ls.set(PKEY(demo), String(n + 1)); location.hash = Ux1.check(n).href; return; } // nút kiểm tra kỹ năng thi → module thi có sẵn
    // Truyện / Radio: bài tiếp theo chưa nghe (xoay vòng), Ama ↔ Carlos đọc bằng giọng Kokoro sinh sẵn
    const SK = 'lk.lsn.s.' + node.kind + (demo ? '.demo' : ''), sl = STORIES(node.kind), nsId = node.kind === 'story' && redo < 0 && ux && window.PathTrail ? PathTrail.storyOf(n, Ux1.unitAt) : '', sAt = parseInt(ls.get(SK) || '0', 10) || 0, sOrd = sl.map((_, i) => sl[(sAt + i) % sl.length]), sSeen = sDone(demo), story = XS || (nsId && sl.find(x => x.id === nsId)) || sOrd.find(x => !sSeen.includes(x.id)) || sOrd[0] || null;
    const picks = story ? [] : E.pickWords(cards, { n: 4, starter: ux ? Ux1.words(wn, plan.length, node.kind).map(w => Object.assign({}, w, { ctx: '', src: '', srs: SRS(now0, 0) })).concat(STARTER()) : STARTER(), fixed: !!(ux && window.PathTrail && PathTrail.wordsOf(wn, Ux1.unitAt, node.kind)), mode: node.kind }); // ux1: từ chủ đề vừa sức (i+1) // 4 từ ≈ 9 bài ≈ 2–3 phút
    let pool0 = [], nearW = [], lvlS = 0;
    if (!story) { const pk = App.loadPack ? App.loadPack().catch(() => {}) : null; await Promise.all([pk, sentLoad(picks.map(p => p.card.word)), App.vimgReady && App.vimgReady(picks.map(p => p.card.word)), goldLoad()]); } // nghĩa từ + bản dịch câu tiếng mẹ đẻ trước khi dựng đề
    if (!story) { // nhiễu cùng chủ đề + câu đúng trình độ mục tiêu: từ cùng chặng (nearW) + thẻ của người học; STARTER (từ lạc chủ đề) chỉ là dự phòng khi kho quá ít
      nearW = ux && window.Ux1 && Ux1.unitAt ? (Ux1.unitAt(wn, plan.length).words || []).filter(w => w && w.word) : [];
      pool0 = cards.concat(nearW); if (new Set(pool0.map(c => c.word)).size < 10) pool0 = pool0.concat(STARTER());
      const stg = state.settings || {}; lvlS = E.sentLevel(window.Ux1 && Ux1.level ? Ux1.level() : 2, App.exam ? App.exam() : '', (stg.goalPick || {}).target || stg.examTarget);
    }
    if (!story && !XS && redo < 0 && node.kind !== 'listen') sesTrack('seen');
    const SES = !story && !XS && redo < 0 && node.kind !== 'listen' && sesOn();
    let sesMeta = null;
    const items = story ? E.storyItems(story, meanLang(), n + 1) : SES ? (r => (sesMeta = r.meta, r.items))(E.session(cards, { seed: demo ? 7 + n : Date.now(), pool: pool0, near: nearW, level: lvlS, hasImg: (w, p) => !!imgUrl(w, p), off: offNow(), lpic: true, mpic: true, dict: true, gold: w => (self.LESSON_GOLD || {})[String(w || '').toLowerCase().trim()], calm: ux, gloss: sentGloss, mean: nativeMean, vi: nativeLang() === 'vi', starter: STARTER() })) : E.build(picks, { seed: demo ? 7 + n : Date.now(), pool: pool0, near: nearW, level: lvlS, hasImg: (w, p) => !!imgUrl(w, p), off: offNow(), lpic: true, mpic: true, dict: true, gold: w => (self.LESSON_GOLD || {})[String(w || '').toLowerCase().trim()], only: node.kind === 'listen' ? E.KIND.listen.concat('lpic', 'dict') : E.KIND[node.kind], calm: ux, gloss: sentGloss, mean: nativeMean, vi: nativeLang() === 'vi' });
    if (!story && lvOn()) items.unshift({ id: 0, type: 'video', free: true, word: '#video', card: null, retry: 0, words: picks.map(p => p.word) }); // 🎞️ demo video nhúng (cờ lv_embed)
    const prev = ls.get('lk.lsn.who'), V2 = !story && v2On(), DUO = !!story && duoOn(), who = V2 ? 'ama' : prev === 'ama' ? 'carlos' : 'ama'; if (!V2) ls.set('lk.lsn.who', who); // xen kẽ Ama / Carlos mỗi bài
    if (cardOn()) setTimeout(cardReady, 800);
    L = { v2: V2, duo: DUO, demo, items, sess: new E.Session(items, { ease: ux }), picks, pool: pool0, who: story ? 'ama' : who, t0: Date.now(), spoken: 0, kind: node.kind, story, SK, xs: !!XS || redo >= 0, s0: App.streak ? App.streak() : 0 };
    if (!demo) { const me = L, quit = () => { if (!me.fin) { me.fin = 1; lsnHab('quit'); } }; lsnHab('start'); addEventListener('pagehide', quit); App.onCleanup(() => { removeEventListener('pagehide', quit); quit(); }); }
    if (SES && sesMeta) L.sess.tm = sesMeta; // 🕔 thích nghi Phiên (Session.tune) – dòng riêng, không nối vào dòng L = {…}
    if (window.TeacherMood) moodSub(); else if (App.loadScript) App.loadScript('js/teacher-mood.js').then(moodSub).catch(() => {});
    if (window.LKAudio && LKAudio.offline.on()) LKAudio.offline.lesson(story || items, (state.settings || {}).accent); // 📥 gói offline đang bật → cất audio bài đang học
    if (demo || /[?&]sandbox=1/.test(location.search)) App._lsn = L; // bài thử / sandbox: gác bố cục CI
    App.onCleanup(cleanup);
    const X = (App.EXAMS || {})[App.exam ? App.exam() : ''], tg = (state.settings || {}).examTarget; // chip kỳ thi trên thẻ câu hỏi: "IELTS · Mục tiêu 7.5"
    document.body.classList.add('st'); App.onCleanup(() => document.body.classList.remove('st'));
    const sh = { close: `#/lesson${Q(demo)}`, closeLabel: t('Thoát bài học'), title: KNAME(node.kind) || t('Bài học'), icon: { lesson: 'star', listen: 'headphones', speak: 'mic', review: 'replay', story: 'auto_stories', radio: 'radio' }[node.kind] || 'star', barLabel: t('Tiến độ bài học'), chip: X ? X.short + (tg && (!window.LessonEx || LessonEx.targetOk(App.exam(), tg)) ? ' · ' + t('Mục tiêu {s}', { s: tg }) : '') : '', who: TNAME(L.who) + ' · ' + t('Giáo viên của bạn') };
    sh.short = X ? X.short : '';
    L.title = sh.title; L.chip = sh.chip; // màn kết (lesson-complete) dùng lại
    { const u = ux && window.Ux1 && Ux1.unitAt && !story ? Ux1.unitAt(wn, plan.length) : null; L.endChip = u ? u.name + ' · ' + t('Bài {a}/{b}', { a: wn % plan.length + 1, b: plan.length }) : sh.title; } // chip màn kết = chặng + số bài thật
    L.sh = sh;
    const LVD = demo && /[?&]lvl=1\b/.test(location.hash); /* ?demo=1&lvl=1: bài thử ép màn Lên cấp (cổng stitch-screens) */
    if (ux && window.Ux1 && Ux1.unitAt && !story && !L.xs && (!demo || LVD) && ((wn + 1) % plan.length === 0 || LVD)) { const u0 = Ux1.unitAt(wn, plan.length), u1 = Ux1.unitAt(wn + 1, plan.length); L.lvl = { a: u0.no, b: u1.no, from: u0.name || '', name: u1.name || '', words: (u1.words || []).length, kinds: plan.slice(0, 2).map(p => KNAME(p.kind)).filter(Boolean), exam: X ? X.short : 'IELTS' }; } // bài cuối của chặng → màn Lên cấp (Stitch lsn-levelup) trước màn Hoàn thành
    if (V2) v2shell(sh);
    else if (DUO) { /* khung truyện dựng ở frame() theo từng bước */ }
    else view.innerHTML = ST.lsnShell(Object.assign(sh, { story: story ? ST.lsnStory(story.kind === 'radio' ? '● ON AIR' : '') : '' })); // 🎨 mẫu Stitch "Speaking Micro-Drill" (web/js/st/lesson.js) – dự phòng khi chưa bật cờ ux1
    const foot = document.createElement('div'); foot.className = ST.FOOT; foot.id = 'lsnFoot'; foot.hidden = V2 || DUO; document.body.appendChild(foot); L.foot = foot;
    if (window.ResizeObserver) { footRO = new ResizeObserver(() => view.style.setProperty('--lsn-fh', foot.offsetHeight + 'px')); footRO.observe(foot); }
    if (!DUO) try { L.teacher = window.LessonTeacher ? LessonTeacher.mount($('#lsnTch'), L.who, { cast: !!L.story }) : null; if (story && L.teacher) L.teachers = { ama: L.teacher, carlos: LessonTeacher.mount($('#lsnTch2'), 'carlos', { cast: !!L.story }) }; } catch (e) { L.teacher = null; L.teachers = null; }
    next();
  };

  // 🗺️ Bản đồ chặng: MỘT nút "tiếp theo" phát sáng + nút BẮT ĐẦU to
  function map(demo, plan, n) {
    const unit = Math.floor(n / plan.length) + 1, at = n % plan.length;
    const nodes = plan.map((p, i) => {
      const st = i < at ? 'done' : i === at ? 'next' : 'lock', x = [0, 34, 0, -34, 0, 34][i % 6];
      return `<li class="lsn-node ${st}" style="--x:${x}px">${st === 'next' ? `<a class="btn primary lg lsn-start" href="#/lesson/go${Q(demo)}">${t('Bắt đầu')}</a>` : ''}
        ${st === 'next' ? `<a class="lsn-dot" href="#/lesson/go${Q(demo)}" aria-label="${esc(KNAME(p.kind))}">` : `<span class="lsn-dot" role="img" aria-label="${esc(KNAME(p.kind))}${st === 'done' ? ' ✓' : ''}">`}${st === 'done' ? UI.icon('circle-check') : UI.icon(KICON[p.kind])}${st === 'next' ? '</a>' : '</span>'}</li>`;
    }).join('');
    view.innerHTML = `<div class="lsn lsn-map"><div class="lsn-top"><a class="icon-btn lsn-x" href="#/home?all=1" aria-label="${t('Quay về trang chủ')}">${UI.icon('layout-grid')}</a><b class="grow center">${t('Chặng học {n}', { n: unit })}</b><span class="chip">${at}/${plan.length}</span></div>
      ${demo ? `<p class="tiny muted center" style="margin:0">${t('Bài thử (không lưu tiến độ)')}</p>` : ''}
      <ol class="lsn-path">${nodes}</ol><p class="tiny muted center">${t('Miễn phí, không giới hạn')}</p></div>`;
  }

  // 🧩 Stitch v2.1 lesson-question (cờ ux1): khung tự sinh, Ama (Chars+LessonTeacher, 2D) đứng sau thẻ đề bài đục
  const v2On = () => !!(window.ST2 && window.ST2['lesson-question'] && window.Chars && window.LessonTeacher && App.ux1On && App.ux1On());
  const GRID = 'grid grid-cols-2 gap-[1rem] mb-[1rem] lsn-opts', FLOW = 'flex flex-col gap-3 mb-[1rem]', LET = 'ABCDEFGH';
  const EXU = () => window.LessonEx && LessonEx.usable();
  const SLOW = 'absolute top-[1rem] right-[1.25rem] z-20 h-8 min-w-[44px] px-2 gap-1 flex items-center justify-center rounded-[9999px] active:scale-95 transition-transform lt:bg-[#FFFFFF] lt:text-[#0D6964] dk:bg-[#142328] dk:text-[#2BA39A] motion-reduce:transition-none after:absolute after:-inset-2 after:content-[\'\']';
  function v2shell(sh) {
    if (EXU()) return LessonEx.shell(view, sh, L, App);
    const d = { close: sh.close, title: sh.title, pct: 0, combo: '', chip: sh.chip, play: t('Nghe lại'), who: sh.who,
      teacher: LessonTeacher.stage('lsnTch'), // sân khấu chuẩn: người to đứng sau thẻ đề bài (thẻ che hông) + bong bóng lời – lesson/teacher.js stage()
      slow: `<button id="lsnSlow" type="button" class="${SLOW}" hidden aria-label="${esc(t('Nghe chậm hơn'))}"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">slow_motion_video</span><span class="text-[12px] font-bold" dir="ltr">0.75×</span></button>`,
      opts: ['off', 'on', 'off', 'off'].map((v, i) => ({ v, o: '', k: LET[i], t: '' })) };
    const root = ST2.mount(view, 'lesson-question', d, null); root.id = 'lsn'; root.classList.add('lsn-v2');
    const g = root.querySelector('#lsnBody'); L.tpl = { off: g.children[0], on: g.children[1] }; g.textContent = ''; // khuôn thẻ đáp án (chưa chọn / đã chọn) lấy từ khung Stitch
    if (!sh.chip) root.querySelector('.lsn-combo').nextElementSibling.hidden = true;
    root.classList.add('lsn-fx'); root.style.opacity = '0'; const shown = () => { root.style.opacity = ''; }; /* opacity, không visibility: ExitGuard chèn thêm .lk-exitbar */ setTimeout(shown, 1600);
    L.cssP = (App.loadCss ? App.loadCss('css/story-stage.css') : Promise.resolve()).catch(() => 0).then(() => { shown(); let n = root.querySelector('#lsnBub'), c = ''; while (n && n !== root) { c = getComputedStyle(n).backgroundColor; if (c && !/rgba?\(.*(, ?0\)| 0\))$/.test(c) && c !== 'transparent') break; n = n.parentElement; } if (c) root.style.setProperty('--ss-floor', c); }); // bệ = đúng màu thẻ đề bài
  }
  // lpic (nghe → chọn 1/4 ảnh): thẻ đáp án đổi nhãn chữ thành ảnh vuông (alt = từ; ảnh hỏng → hiện từ); v2 xếp 2×2, chữ cái + dấu ✓ ở hàng trên – chỉ style nội tuyến, dùng lại khuôn/màu Stitch
  const lpTile = (b, o, it) => {
    const ss = [...b.querySelectorAll('span')].filter(x => x.textContent === o), im = document.createElement('img'), v = !!L.v2;
    im.src = imgUrl(o, (it.ipos || {})[o]); im.alt = o; im.width = im.height = 144; im.decoding = 'async'; im.draggable = false;
    im.style.cssText = (v ? 'flex:0 0 100%;order:3;width:100%;' : 'width:5.5rem;') + 'aspect-ratio:1;object-fit:cover;border-radius:.75rem;background:rgb(var(--st-surface-container-highest,236 228 215))';
    if (ss.length) ss[ss.length - 1].replaceWith(im); b.classList.remove('h-24'); b.dataset.o = o;
    if (v) b.style.cssText = 'flex-wrap:wrap;height:auto;min-height:0;gap:.5rem;width:100%;max-width:11rem;justify-self:center';
    return b;
  };
  // mpic (ghép từ ↔ ảnh): ô cột phải của khuôn ghép cặp đổi chữ thành ảnh vuông (alt = từ; ảnh hỏng → hiện từ) – dùng lại khuôn/màu Stitch
  const mpTile = (b, c) => {
    const im = document.createElement('img'); im.src = imgUrl(c.word, c.pos); im.alt = c.word; im.lang = 'en'; im.width = im.height = 120; im.decoding = 'async'; im.draggable = false;
    im.style.cssText = 'width:100%;max-width:7.5rem;aspect-ratio:1;object-fit:cover;border-radius:.75rem;background:rgb(var(--st-surface-container-highest,236 228 215))';
    im.onerror = () => { im.replaceWith(document.createTextNode(c.word)); };
    b.textContent = ''; b.appendChild(im); b.style.padding = '.375rem';
  };
  const v2opt = (state, i, o) => { const n = L.tpl[state].cloneNode(true); n.removeAttribute('id'); n.dataset.o = o; n.lang = 'en'; n.querySelector(':scope > div > span').textContent = LET[i]; n.querySelector(':scope > span').textContent = o; const c = L.sess.cur; return c && c.type === 'lpic' ? lpTile(n, o, c) : n; };
  function v2foot(it, foot) {
    foot.className = ST.FOOT; foot.innerHTML = ''; foot.hidden = true; // chân cố định chỉ dành cho tấm phản hồi
    const q = view.querySelector('.lsn-qfoot'); q.hidden = false;
    $('#lsnPlay').hidden = $('#lsnSlow').hidden = !LISTENS(it);
    view.querySelectorAll('.lsn-skip2').forEach(x => x.remove());
    const sk = q.querySelector('.lsn-skipb'),  list = [LISTENS(it) && ['lsnNoL', t('Không nghe được'), 'hearing_disabled'], SPEAKS(it) && ['lsnNoS', t('Không nói được'), 'mic_off'], HINTABLE(it) && ['lsnHint', t('Gợi ý'), 'lightbulb']].filter(Boolean);
    const set = (b, [id, lb, ic]) => { b.id = id; b.setAttribute('aria-label', lb); b.title = lb; b.querySelector('.material-symbols-outlined').textContent = ic; const tx = b.querySelector('span:not(.material-symbols-outlined)'); if (tx) tx.textContent = lb; }; // nhãn nhìn thấy = đúng tên nút (trước: 3 nút cùng chữ "Bỏ qua")
    // "Bỏ qua" có ở MỌI dạng bài (không bao giờ nhốt người học): tính là sai + hiện đáp án + gặp lại (báo lỗi #13)
    list.push(['lsnIdk', t('Bỏ qua'), 'fast_forward']);
    sk.hidden = false; set(sk, list[0]);
    if (sk.parentElement) sk.parentElement.classList.add('lsn-aux'); list.slice(1).reverse().forEach(x => { const c = sk.cloneNode(true); c.classList.add('lsn-skip2'); set(c, x); sk.after(c); });
    const rt = $('#lsnRep > span:last-child'); if (rt) { $('#lsnRep').setAttribute('aria-label', rt.textContent.trim()); rt.hidden = true; } // Báo lỗi: chỉ biểu tượng (nhãn cho trình đọc màn hình) → đủ chỗ cho 3 nút trên một hàng
    const chk = $('#lsnCheck'); chk.hidden = SPEAKS(it); chk.disabled = true;
    $('#lsnRep').onclick = () => { const cid = 'lesson:' + it.type + ':' + String(it.word || (it.card && it.card.word) || '').slice(0, 40); if (window.LexReportLoad) LexReportLoad().then(R => R.open({ cat: 'content', cid })).catch(() => {}); else window.open('#/report/new', '_blank'); };
  }
  const VOICE = w => (window.Chars && Chars.voice ? Chars.voice(w || (L && L.who) || 'ama') : null); // giọng đúng của giáo viên đang nói

  const say = (text, slow, who, onEnd, cap) => {
    if (!L) { if (cap) cap.all(); return; }
    const T = (L.teachers && who && L.teachers[who]) || L.teacher, rate = slow ? 0.75 : 0.95;
    if (L.teachers) { ['ama', 'carlos'].forEach(k => { const el = $(k === 'ama' ? '#lsnTch' : '#lsnTch2'); if (el) el.classList.toggle('talk', k === who); }); }
    const done = onEnd; if (L.ss) { L.ss.speaker(who); onEnd = () => { if (L && L.ss) L.ss.speaker(''); if (done) done(); }; }
    // show:false → bong bóng giữ nguyên lời hiện có (đề bài), KHÔNG lộ đáp án và không bao giờ để '🔊 · · ·' trống
    const tl = L.story && L.story.tl, vo = tl && window.Target && Target.teacherVoice(who, tl) || VOICE(who), ac = tl && window.Target ? Target.accent('en-US', tl) : 'en-US'; // truyện ngôn ngữ đích: giọng + accent của ngôn ngữ đó (Target.table), tiếng Anh giữ nguyên
    if (T) T.say(text, { rate, voice: vo, accent: tl ? ac : undefined, onEnd, caption: cap, show: false }); else { if (cap) cap.clock(cap.est * 70); UI.tts(text, ac, rate, { voice: vo, onEnd }); }
  };
  // Chip kỳ thi trên thẻ câu hỏi (Tactile): "IELTS · Mục tiêu 7.5" – lấy từ mục tiêu đã chọn, không có thì ẩn
  const examChip = () => { const s = state.settings || {}, X = (App.EXAMS || {})[App.exam ? App.exam() : ''], tg = s.examTarget; return X ? `<div class="lsn-ex"><span class="tk-chip gold">${esc(X.short)}${tg ? ' · ' + esc(t('Mục tiêu {s}', { s: tg })) : ''}</span></div>` : ''; };
  const TNAME = w => Chars.name(w === 'carlos' ? w : 'ama', !(L && L.story)); // truyện hai người: tên theo vai; còn lại: tên giáo viên dẫn (Cài đặt)
  const TITLE = it => ({
    gap: t('Chọn từ còn thiếu'),
    intro: t('Từ mới'), write: it.word2 ? t('Viết một câu với “{w}” và “{v}”', { w: it.word, v: it.word2 }) : t('Viết một câu với “{w}”', { w: it.word }),
    build: it.prompt ? t('Xếp câu tiếng Anh') : t('Nghe rồi xếp thành câu'),
    say: t('Nói câu này'),
    pic: it.choice ? t('Đây là gì?') : t('Nói tên hình'),
    lpic: t('Nghe, chọn ảnh'),
    fix: t('Tìm từ sai'),
    dict: t('Nghe và chép câu'),
    tr: t('Dịch câu này'),
    mean: t('Chọn từ đúng'),
    type: t('Gõ từ tiếng Anh'), // luôn có nghĩa/định nghĩa + độ dài + chữ đầu (không chỉ nghe)
    match: it.pics ? t('Ghép từ, ảnh') : t('Ghép cặp'),
    q: t('Trả lời câu hỏi'),
    line: '',
  }[it.type]);
  const HINTABLE = it => it.type === 'gap' || it.type === 'mean' || it.type === 'q' || it.type === 'build' || it.type === 'tr' || it.type === 'type' || it.type === 'lpic' || it.type === 'fix' || (it.type === 'pic' && !!it.choice);
  const LISTENS = it => !it.noAudio && (it.type === 'gap' || it.type === 'build' || it.type === 'say' || it.type === 'type' || it.type === 'lpic' || it.type === 'dict');
  const SPEAKS = it => it.type === 'say' || (it.type === 'pic' && !it.choice);
  const SW = () => !!(window.SpeakWrite && SpeakWrite.on()); // 🎙️✍️ D7 cờ sw: phản hồi nói/viết trong phiên (cpack/speakwrite/sw.js)

  function bar(cur) { // cur = câu đang hiện trên màn (sau khi chấm vẫn là câu VỪA làm, không nhảy sang nhãn câu kế)
    const s = L.sess, b = $('.lsn-bar'); if (!b) return;
    if (L.duo && L.frame === 'duo') { const pc = Math.round(s.progress * 100), fl = $('#lsnFill'), pe = $('#lsnPct'); if (fl) fl.style.width = pc + '%'; b.setAttribute('aria-valuenow', pc); if (pe) pe.textContent = pc + '%'; if (window.Feel && Feel.on && Feel.fill) Feel.fill(b, pc); return; } // khung story-duo: 1 dải liền + %
    if (L.v2) { // khung Stitch: 1 thanh đầy dần + % + chip COMBO
      const pc = Math.round(s.progress * 100), fl = $('#lsnFill'), pe = $('#lsnPct'), qn2 = $('#lsnQn'), cb = $('#lsnCombo'), ct = $('#lsnComboT');
      if (fl) fl.style.width = pc + '%'; b.setAttribute('aria-valuenow', pc); if (pe) pe.textContent = pc + '%';
      if (qn2) qn2.textContent = t('Câu {a}/{b}', { a: Math.min(s.solved + 1, s.total), b: s.total });
      const half = s.total >= 6 && s.solved === Math.floor(s.total / 2), last = s.total >= 3 && s.solved === s.total - 1; // nhịp bài: giữa chặng / câu cuối → lời nhắn thay nhãn dạng câu (không combo)
      if (s.combo < 3 && (last || half)) lsnHab('pace'); // đo: đã thấy lời nhắn nhịp (≤1 lượt/máy/ngày)
      const kind = s.combo >= 3 ? '' : last ? t('Câu cuối rồi!') : half ? t('Nửa chặng rồi!') : (cur && TITLE(cur)) || '';
      if (ct) ct.textContent = s.combo >= 3 ? t('COMBO ×{n}', { n: s.combo }) : kind; if (cb) { cb.classList.toggle('on', s.combo >= 3); cb.style.visibility = ct && ct.textContent ? 'visible' : ''; const ic = cb.querySelector('.material-symbols-outlined'); if (ic) ic.textContent = s.combo >= 3 ? 'local_fire_department' : last || half ? 'flag' : 'edit_note'; }
      if (window.Feel && Feel.on) { if (Feel.fill) Feel.fill(b, pc); if (Feel.combo && s.combo >= 3 && cb) Feel.combo(cb, s.combo); }
      return;
    }
    const nS = Math.max(1, Math.min(12, s.total)); b.innerHTML = ST.lsnSegs(nS, Math.round(s.progress * nS)); b.setAttribute('aria-valuenow', Math.round(s.progress * 100)); // thanh chia đoạn = số câu (mẫu Stitch: viên thuốc)
    const qn = $('#lsnQn'), pc = $('#lsnPct'); if (qn) qn.textContent = t('Câu {a}/{b}', { a: Math.min(s.solved + 1, s.total), b: s.total }); if (pc) pc.textContent = Math.round(s.progress * 100) + '%';
    const c = $('#lsnCombo'); if (c) { c.textContent = s.combo >= 3 ? '🔥 ' + t('COMBO ×{n}', { n: s.combo }) : ''; c.classList.toggle('on', s.combo >= 3); }
  }

  function next() {
    if (!L || L.dead) return;
    if (L.duo && L.sess.cur) frame(L.sess.cur);
    view.querySelectorAll('.lsn-fq').forEach(x => x.remove()); // thẻ câu của tấm phản hồi chỉ sống tới câu kế
    if (L.rec && L.rec.stop) { try { L.rec.stop(); } catch (e) { /* bỏ qua */ } } L.rec = null;
    L.cardIt = null;
    bar(L.sess.cur);
    if (L.teacher && L.teacher.pose) L.teacher.pose(null); // ra khỏi tư thế phản hồi (cheer/concern) → lại nghe/nói sống
    if (L.sess.tune) L.sess.tune(); // 🕔 Phiên: thích nghi giữa bài (spec §3)
    const it = L.sess.cur;
    if (!it) return finish();
    L.pick = null; L.tiles = []; L.checked = false; L.gone = []; L.hinted = false; L.swSpk = null;
    if (it.type === 'line' && L.frame === 'duo') return lineDuo(it);
    if (it.type === 'q' && L.frame === 'duo') return qDuo(it);
    const bub = $('#lsnBub'), body = $('#lsnBody');
    const tag = it.retry ? ST.lsnTag('↺ ' + t('Lỗi cũ')) : (it.own && (it.type === 'gap' || it.type === 'build') ? ST.lsnTag('🔎 ' + t('Từ bạn đã tra'), true) : '');
    const lv = view.querySelector('#lsn'); if (lv) lv.classList.remove('st-dim', 'ses-i', 'ses-w', 'wi-on');
    let sub = '';
    if (it.type === 'tr') sub = it.prompt;
    else if (it.type === 'mean') sub = meanOf(it.card);
    else if (it.type === 'type') sub = [it.mean, it.noAudio || !it.mean ? it.def : ''].filter(Boolean).join(' · '); // chỉ cho nghĩa; chữ đầu + số ký tự chỉ hiện khi bấm Gợi ý (trừ XP)
    else if (it.type === 'dict') sub = it.prompt; // chép chính tả: chỉ cho bản dịch câu (không lộ chữ)
    else if (it.type === 'build') sub = it.prompt; // bản dịch CÂU (không bao giờ là định nghĩa của từ)
    bub.innerHTML = tag + (L.v2 ? `<span class="sr-only">${esc(TITLE(it))}</span>` : esc(TITLE(it))) + (sub ? ST.lsnSub(sub, '') : ''); // v2: đề bài = lời giáo viên trong bong bóng
    if (L.v2 && L.teacher && L.teacher.line) L.teacher.line(TITLE(it));
    const V = L.v2, snd = LISTENS(it) && !V ? ST.lsnSnd({ play: t('Nghe lại'), slow: t('Nghe chậm hơn'), label: t('Mẫu âm thanh'), name: TNAME(it.who || L.who) }) : '';
    const fill = (html, grid) => { if (V) body.className = grid ? GRID : FLOW; body.innerHTML = V && grid ? '' : html; }; // v2: lưới 2 cột cho trắc nghiệm
    const audioText = it.type === 'gap' || it.type === 'build' ? it.sent : it.answer;
    if (it.type === 'line') return L.frame === 'duo' ? lineDuo(it) : line(it);
    if (it.type === 'video') return video(it);
    if (it.type === 'intro') return intro(it);
    if (it.type === 'write') return write(it);
    const chat = $('#lsnChat'); if (chat) chat.hidden = true; // bài kiểm giữa truyện: ẩn lời thoại
    if (it.type === 'q') {
      bub.innerHTML = tag + (L.v2 && L.teacher && L.teacher.line ? `<span class="sr-only">${esc(TITLE(it))}</span>` : esc(TITLE(it))) + ST.lsnSub(it.prompt, 'en');
      fill(ST.lsnOpts(it.options), true);
    } else if (it.type === 'gap') {
      const T = it.blank.toks, sent = T.map((w, i) => (i === it.blank.i ? ST.GAP : i > it.blank.i && i < it.blank.i + it.blank.n ? '' : esc(w))).filter(Boolean).join(' ');
      if (V) bub.insertAdjacentHTML('beforeend', ST.lsnSent(sent)); // câu có chỗ trống nằm trong thẻ đề bài
      fill(V ? '' : snd + ST.lsnSent(sent) + ST.lsnOpts(it.options), true);
    } else if (it.type === 'type' || it.type === 'dict') {
      fill(snd + ST.lsnIn(t('Câu trả lời của bạn')), false);
    } else if (it.type === 'match') {
      const L1 = E.shuffle(it.pairs.map((c, i) => i), Math.random), L2 = E.shuffle(it.pairs.map((c, i) => i), Math.random);
      const W1 = it.pairs.map((p, i) => ({ i, t: p.word, pic: imgUrl(p.word, p.pos), ic: p.pos ? 'menu_book' : 'record_voice_over' })), M1 = it.pairs.map((p, i) => ({ i, t: p.mean || meanOf(p) })); L.mx = { W1, M1 };
      if (V && EXU() && !it.pics) fill(LessonEx.match(L1.map(i => W1[i]), L2.map(i => M1[i])), false); // mpic (ghép từ ↔ ảnh) giữ khuôn ghép cặp cũ + mpTile
      else { fill(ST.lsnMatch(L1.map(i => W1[i]), L2.map(i => M1[i])), false); if (it.pics) body.querySelectorAll('.lsn-match [data-s=m]').forEach(b => mpTile(b, it.pairs[+b.dataset.m])); } // mpic: cột phải = ảnh
    } else if (it.type === 'lpic') {
      fill(V ? '' : snd + ST.lsnOpts(it.options), true); // v2: bindItem vẽ 4 thẻ ảnh; v1: 4 hàng có ảnh thu nhỏ
      if (!V) body.querySelectorAll('.lsn-opt').forEach(b => lpTile(b, b.dataset.o, it));
    } else if (it.type === 'fix') { // sửa lỗi câu: câu sai trong thẻ đề (lang=en) + 4 từ của câu, chọn từ sai; dùng lại khuôn trắc nghiệm
      if (V) bub.insertAdjacentHTML('beforeend', ST.lsnSent(esc(it.sent)));
      fill(V ? '' : ST.lsnSent(esc(it.sent)) + ST.lsnOpts(it.options), true);
    } else if (it.type === 'mean' || (it.type === 'pic' && it.choice)) {
      const pic = it.type === 'pic' ? ST.lsnPic(imgUrl(it.word, it.card.pos), t('Ảnh minh họa')) : '';
      if (V) bub.insertAdjacentHTML('beforeend', pic); // ảnh nằm trong thẻ đề bài
      fill(V ? '' : pic + ST.lsnOpts(it.options), true);
    } else if (it.type === 'build' || it.type === 'tr') {
      fill(snd + ST.lsnBuild(it.tiles), false); $('#lsnAns').setAttribute('aria-label', t('Câu trả lời của bạn'));
    } else {
      fill((it.type === 'pic' ? ST.lsnPic(imgUrl(it.word, it.card.pos), t('Ảnh minh họa')) : snd + ST.lsnSent(`<b>${esc(it.answer)}</b>`, true)) + ST.lsnMic('🎤 ' + t('Chạm để nói')), false);
    }
    // chân trang: bỏ qua nghe/nói + Kiểm tra
    const foot = $('#lsnFoot'); foot.className = ST.FOOT;
    if (V) v2foot(it, foot); else foot.innerHTML = ST.lsnFoot({ skips: [LISTENS(it) ? ['lsnNoL', t('Không nghe được lúc này')] : null, SPEAKS(it) ? ['lsnNoS', t('Không nói được lúc này')] : null].filter(Boolean), check: SPEAKS(it) ? '' : t('Kiểm tra') });
    const slot = $('#lsnSndSlot'), sn = body.querySelector('.lsn-snd'); if (slot) { slot.innerHTML = ''; if (sn) slot.appendChild(sn); } // mẫu v2: 2 nút loa nằm trong bong bóng lời
    if (V && window.LessonEx) LessonEx.decorate(it, { title: TITLE(it), short: L.sh.short, img: imgUrl });
    if (it.type === 'say' && window.SpeakWrite) SpeakWrite.track('seen'); // D7 đo cả hai nhóm: gặp bước nói
    bindItem(it, audioText);
    if (LISTENS(it)) setTimeout(() => say(audioText, false, it.who), 250);
  }

  // 🧩 Stitch v2.1 story-duo (cờ ux1): câu thoại = khung 'story-duo' (Ama trái + Carlos phải, cả hai Chars/LessonTeacher đứng SAU khung chat đục)
  const duoOn = () => v2On() && !!ST2['story-duo'], RADIO = '🔊 · · ·';
  function frame(it) {
    const want = it.type === 'line' || (it.type === 'q' && L.duo) ? 'duo' : 'q-' + (it.who || 'ama'); if (L.frame === want) return;
    [L.teacher, L.teachers && L.teachers.carlos].forEach(x => { if (x) { try { x.destroy(); } catch (e) { /* bỏ qua */ } } }); L.teacher = null; L.teachers = null; L.frame = want; if (L.ss) { L.ss.destroy(); L.ss = null; }
    if (L.foot) { L.foot.hidden = true; L.foot.innerHTML = ''; L.foot.className = ST.FOOT; document.body.appendChild(L.foot); } // tấm phản hồi nằm trong khung cũ → đưa về body trước khi dựng khung mới
    if (want === 'duo') return duoMount();
    L.v2 = true; L.who = it.who || 'ama'; v2shell(L.sh);
    try { L.teacher = window.LessonTeacher ? LessonTeacher.mount($('#lsnTch'), L.who, { cast: !!L.story }) : null; } catch (e) { L.teacher = null; }
  }
  function duoMount() {
    L.v2 = false; L.log = L.log || [];
    const row = x => ({ v: x.who === 'carlos' ? 'carlos' : 'ama', name: TNAME(x.who), en: x.radio ? RADIO : x.sent, play: t('Nghe lại') + ' · ' + TNAME(x.who) });
    const box = (id, w) => `<div class="lsn-tchw ss-seat" data-who="${w}" aria-hidden="true"><div id="${id}" class="ss-fig"></div></div>`;
    const d = { close: L.sh.close, title: L.sh.title, pct: '0%', na: TNAME('ama'), nb: TNAME('carlos'), mid: L.story.kind === 'radio' ? '● ON AIR' : t('Đối thoại'), duo: `${box('lsnTch', 'ama')}${box('lsnTch2', 'carlos')}<i class="ss-floor" aria-hidden="true"></i>`,
      log: [{ who: 'ama' }, { who: 'carlos' }].concat(L.log).map(row), qt: '', opts: ['on', 'off', 'off'].map((v, i) => ({ v, o: '', k: LET[i], t: '' })) };
    d.log[0].v = 'ama'; d.log[1].v = 'carlos';
    const root = ST2.mount(view, 'story-duo', d, null); root.id = 'lsn'; root.classList.add('lsn-v2', 'lsn-story');
    root.style.opacity = '0'; const shown = () => { root.style.opacity = ''; }; root.addEventListener('pointerdown', () => { if (L) L.tapped = true; }, { capture: true, once: true });
    Promise.all([App.loadCss ? App.loadCss('css/story-stage.css') : 0, App.loadScript ? App.loadScript('js/lesson/story-stage.js') : 0]).catch(() => 0).then(() => { if (!L || L.dead || !window.StoryStage || !L.teachers) { shown(); return; } L.ss = StoryStage.attach(root, { say: (x, slow, who) => say(x, slow, who), teachers: () => L && L.teachers, vids: () => (L && L.vids) || {} }); const last = $('#lsnChat').lastElementChild; if (L.ss && last && last.dataset.who) L.ss.line(last, L.log[L.log.length - 1] || { who: last.dataset.who, sent: '' }); shown(); }); // khung hiện sau khi dòng đầu đã dựng 🔊/🐢 → không dịch bố cục (CLS 0)
    setTimeout(shown, 4000); // dự phòng mạng chậm
    const chat = $('#lsnChat'); L.tl = { ama: chat.children[0], carlos: chat.children[1] }; L.tl.ama.remove(); L.tl.carlos.remove(); // 2 bong bóng mẫu = khuôn cho câu thoại mới
    const og = $('#lsnBody'); L.tplq = { on: og.children[0], off: og.children[1] }; og.textContent = ''; L.qblk = view.querySelector('.lsn-qblk'); L.qfootEl = view.querySelector('.lsn-qfoot'); L.qblk.style.display = og.style.display = 'none'; // khuôn thẻ đáp án (đã chọn / chưa) lấy từ mẫu; khối câu hỏi chỉ hiện ở bước kiểm
    chat.querySelectorAll('.lsn-ln button').forEach((b, i) => { const ln = L.log[i]; if (ln) b.onclick = () => say(ln.sent, false, ln.who); }); // giữ câu lúc gắn: bấm sau khi L.log đổi/L = null từng ném 'n.log[h].sent' undefined
    const grab = who => { const got = [], ce = document.createElement; document.createElement = function (tg) { const e = ce.apply(this, arguments); if (String(tg).toLowerCase() === 'video') got.push(e); return e; }; try { return [LessonTeacher.mount($(who === 'ama' ? '#lsnTch' : '#lsnTch2'), who, { cast: !!L.story }), got]; } finally { document.createElement = ce; } };
    try { L.vids = {}; const [ama, va] = window.LessonTeacher ? grab('ama') : [null, []]; L.teacher = ama; if (ama) { const [car, vc] = grab('carlos'); L.teachers = { ama, carlos: car }; L.vids = { ama: va, carlos: vc }; } else L.teachers = null; } catch (e) { L.teacher = null; L.teachers = null; }
  }
  // Khung story-duo có 2 chế độ trên MỘT màn: thoại (khối câu hỏi ẩn, nút = Tiếp tục #lsnGo) / kiểm (khối câu hỏi + thẻ A/B/C hiện, nút = Kiểm tra #lsnCheck)
  function duoMode(q) {
    const foot = $('#lsnFoot'); if (foot) { foot.hidden = true; foot.innerHTML = ''; foot.className = ST.FOOT; document.body.appendChild(foot); } // tấm phản hồi của câu trước → về body
    const lv = view.querySelector('#lsn'); if (lv) lv.classList.remove('st-dim');
    L.v2 = !!q; L.qblk.style.display = $('#lsnBody').style.display = q ? '' : 'none';
    L.qfootEl.hidden = false; // LX-1001: tấm phản hồi của bài kiểm giữa truyện ẩn chân nút → câu thoại kế tiếp phải hiện lại, nếu không mất nút Tiếp tục (kẹt bài)
    const b = L.qfootEl.querySelector('button'), sp = b.querySelector('span:not(.material-symbols-outlined)');
    b.id = q ? 'lsnCheck' : 'lsnGo'; b.classList.toggle('lsn-gonext', !q); sp.textContent = q ? t('Kiểm tra đáp án') : t('Tiếp tục'); b.disabled = q;
  }
  function qDuo(it) {
    duoMode(true); L.v2 = true; L.who = it.who || L.who || 'ama';
    const og = $('#lsnBody'), chk = $('#lsnCheck'); { const qh = $('#lsnBub'), sl = (L.story && L.story.tl) || 'en'; qh.textContent = it.prompt; qh.lang = sl; qh.dir = 'auto'; if (it.gl) { const g = document.createElement('small'); g.style.cssText = 'display:block;font-size:.8em;opacity:.7;margin-top:.25rem'; g.textContent = it.gl; qh.appendChild(g); } } og.textContent = '';
    const paint = () => { og.textContent = ''; it.options.forEach((o, i) => { const n = L.tplq[L.pick === o ? 'on' : 'off'].cloneNode(true); n.removeAttribute('id'); n.dataset.o = o; n.lang = (L.story && L.story.tl) || 'en'; n.dir = 'auto'; n.classList.add('lsn-opt'); n.setAttribute('aria-checked', String(L.pick === o)); n.tabIndex = 0;
      const sp = n.querySelectorAll(':scope > div > span'); sp[0].textContent = LET[i]; sp[1].textContent = o;
      const pickIt = () => { if (L.checked) return; L.pick = o; chk.disabled = false; paint(); const nb = og.children[i]; if (nb) nb.focus({ preventScroll: true }); };
      n.onclick = pickIt; n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickIt(); } }; og.appendChild(n); }); };
    paint(); chk.onclick = () => submit(L.pick);
    const c = $('#lsnChat'); c.scrollIntoView({ block: 'nearest' }); const cap = window.SayText && SayText.prep($('#lsnBub')); setTimeout(() => say(it.prompt, false, it.who, undefined, cap), 200);
  }
  function lineDuo(it) {
    const chat = $('#lsnChat'), s = it.who === 'carlos' ? 'carlos' : 'ama', name = TNAME(it.who);
    if (L.log.indexOf(it) < 0) L.log.push(it); duoMode(false);
    const n = L.tl[s].cloneNode(true), p = n.querySelector('p'), b = n.querySelector('button');
    n.querySelector(':scope > div:nth-child(1) > span').textContent = name; p.textContent = it.radio ? RADIO : it.sent; p.dir = 'auto'; if (L.story && L.story.tl) p.lang = L.story.tl; if (it.gl && !it.radio) { const g = document.createElement('p'); g.className = 'lsn-gl'; g.textContent = it.gl; g.style.cssText = 'font-size:.85em;opacity:.7;margin:.25rem 0 0'; p.after(g); } b.setAttribute('aria-label', t('Nghe lại') + ' · ' + name); // nghĩa dòng theo ngôn ngữ mẹ đẻ (truyện ngôn ngữ đích)
    chat.querySelectorAll('#lsnPlay').forEach(x => x.removeAttribute('id')); b.id = 'lsnPlay'; b.onclick = () => say(it.sent, false, it.who);
    chat.appendChild(n);
    const go = $('#lsnGo'); go.onclick = () => { L.tapped = true; if (L.teacher) L.teacher.stop(); if (L.teachers) L.teachers.carlos.stop(); L.sess.answer(true); next(); };
    if (L.ss) { L.ss.line(n, it); L.ss.scrollTo(n, go); } else { n.scrollIntoView({ block: 'nearest' }); go.scrollIntoView({ block: 'nearest' }); } go.focus({ preventScroll: true });
    const cap = !it.radio && window.SayText ? SayText.prep(p) : null;
    setTimeout(() => { if (!(L && L.tapped)) return; say(it.sent, false, it.who, undefined, cap); }, 200);
  }
  // Một câu thoại của truyện/radio: người nói sáng lên + đọc (giọng Kokoro), truyện hiện chữ (radio chỉ nghe), chạm Tiếp tục
  function line(it) {
    const name = TNAME(it.who);
    $('#lsnBub').innerHTML = `<b>${name}</b>` + (it.radio ? ` <span aria-hidden="true">🔊 · · ·</span>` : ST.lsnSub(it.sent, 'en'));
    const log = $('#lsnChat'); $('#lsnBody').innerHTML = ''; log.hidden = false;
    if (!it.radio) { const li = document.createElement('li'); li.className = 'lsn-ln ' + it.who; li.lang = (L.story && L.story.tl) || 'en'; li.innerHTML = `<b>${name}</b> ${esc(it.sent)}` + (it.gl ? `<br><small style="opacity:.7">${esc(it.gl)}</small>` : ''); log.appendChild(li); li.scrollIntoView({ block: 'nearest' }); }
    const foot = $('#lsnFoot'); foot.className = ST.FOOT;
    foot.innerHTML = ST.lsnGo(t('Nghe lại'), t('Tiếp tục'));
    $('#lsnPlay').onclick = () => say(it.sent, false, it.who);
    $('#lsnGo').onclick = () => { if (L.teacher) L.teacher.stop(); if (L.teachers) L.teachers.carlos.stop(); L.sess.answer(true); next(); };
    const cap = !it.radio && window.SayText ? SayText.prep([$('#lsnBub'), log.lastElementChild], { skip: 'b' }) : null;
    setTimeout(() => say(it.sent, false, it.who, undefined, cap), 200);
  }

  // 🎞️ Bước xem video: gói lvideo + manifest chỉ tải khi bước này mở
  const lv0 = () => view.querySelector('#lsn');
  const deco = it => { if (L.v2 && window.LessonEx && L.sh) LessonEx.decorate(it, { title: TITLE(it), short: L.sh.short, img: imgUrl }); }; // chip + tiêu đề thẻ theo bước (không để chữ của câu trước)
  function intro(it) { // 🕔 giới thiệu 1 từ (không chấm): từ + nghĩa trong thẻ đề, câu mẫu bên dưới → Tiếp tục
    const c = it.card, m = nativeMean(c) || meanOf(c);
    $('#lsnBub').innerHTML = esc(c.word) + (m ? ST.lsnSub(m, '') : '');
    if (window.WordIntro && WordIntro.usable() && WordIntro.on() && lv0()) { // D6 cờ wi: thẻ âm–hình–câu (mẫu Stitch word-intro, web/cpack/wordintro/wi.js); không vẽ được → thẻ cũ bên dưới
      const ins = L.items.filter(x => x.type === 'intro'); deco(it); lv0().classList.add('wi-on'); $('#lsnBody').className = FLOW;
      if (WordIntro.mount(c, { body: $('#lsnBody'), foot: $('#lsnFoot'), mean: m, hide: [...[$('#lsnSay'), $('#lsnBub')].map(e => e && e.closest('section')), lv0().querySelector('.lsn-tchw')].filter(x => x && !x.contains($('#lsnBody'))), n: ins.indexOf(it) + 1, total: ins.length, who: L.who, say: (w, slow) => say(w, slow), cur: () => !!L && !L.dead && L.sess.cur === it, done: () => { L.sess.answer(true); next(); } })) return;
      lv0().classList.remove('wi-on');
    }
    if (window.WordIntro) WordIntro.mark(c); // D6 đo: nhóm đối chứng (thẻ cũ) cũng đánh dấu để so "đúng lần ôn đầu sau 1 ngày"
    deco(it); if (lv0()) lv0().classList.add('ses-i'); // thẻ giới thiệu: 1 nút nghe (nghe từ) – bỏ nút chậm cho cột chữ đủ rộng ở 320
    $('#lsnBody').className = FLOW; $('#lsnBody').innerHTML = c.ex ? ST.lsnSent(esc(c.ex)) : ''; // FLOW: đừng thừa lớp lưới 2 cột của câu trước (tràn 320 RTL)
    const foot = $('#lsnFoot'); foot.className = 'lsn-foot';
    foot.innerHTML = `<div><span class="grow"></span><button class="btn primary lg" id="lsnGo">${t('Tiếp tục')}</button></div>`;
    const pl = $('#lsnPlay'); if (pl) pl.onclick = () => say(c.word, false);
    $('#lsnGo').onclick = () => { if (!L || L.dead || L.sess.cur !== it) return; L.sess.answer(true); next(); };
  }
  function write(it) { // 🕔 Viết 1 câu với từ vừa học: bỏ qua được, không trừ điểm
    $('#lsnBub').textContent = TITLE(it); deco(it); if (lv0()) lv0().classList.add('ses-w');
    $('#lsnBody').className = FLOW; $('#lsnBody').innerHTML = ST.lsnIn(t('Câu của bạn')) + (it.sent ? `<p class="small">${esc(it.sent)}</p>` : '');
    const foot = $('#lsnFoot'); foot.className = 'lsn-foot';
    foot.innerHTML = `<div><button class="btn lg" id="lsnSk" type="button">${t('Bỏ qua')}</button><span class="grow"></span><button class="btn primary lg" id="lsnGo">${t('Xong')}</button></div>`;
    const go = () => { if (!L || L.dead || L.sess.cur !== it) return; it.free = true; L.sess.answer(true); next(); };
    $('#lsnGo').onclick = $('#lsnSk').onclick = go;
    const keep = v => { if (window.WordIntro && WordIntro.on() && it.card && v) WordIntro.save(it.card, v); }; // D6: câu của mình (có từ) → ngữ cảnh thẻ
    $('#lsnGo').onclick = () => { keep(($('#lsnBody .lsn-in') || {}).value); go(); };
    if (!SW()) return;
    // D7: Kiểm tra → câu đã sửa + "Vì sao" một dòng (luật trên máy; AI trên máy chỉ khi đã có mô hình); câu mẫu chỉ hiện sau khi viết để so
    const smp = $('#lsnBody p.small'); if (smp) smp.remove();
    $('#lsnBody').insertAdjacentHTML('beforeend', '<div id="swWr" aria-live="polite"></div>');
    const gk = $('#lsnGo'); gk.textContent = t('Kiểm tra'); $('#lsnSk').onclick = () => { SpeakWrite.track('skip'); go(); };
    let done = null, busy = false;
    gk.onclick = () => {
      if (done) { keep(done); return go(); }
      const inp = $('#lsnBody .lsn-in'), v = ((inp || {}).value || '').trim(); if (busy || !L || L.dead || L.sess.cur !== it) return;
      if (!v) { if (inp) inp.focus(); return; }
      busy = true; gk.disabled = true; gk.setAttribute('aria-busy', 'true');
      SpeakWrite.fix(v, it.word, { E }).then(r => {
        busy = false; gk.disabled = false; gk.removeAttribute('aria-busy'); if (!L || L.dead || L.sess.cur !== it) return;
        SpeakWrite.writeFb($('#swWr'), r, { text: v, word: it.word, sample: it.sent });
        if (r.state === 'noword' || r.state === 'short') { gk.textContent = t('Kiểm tra'); if (inp) inp.focus(); return; }
        SpeakWrite.track('wrote'); if (r.state === 'fixed') SpeakWrite.track('fixed');
        done = r.fixed; if (inp) inp.readOnly = true; gk.textContent = t('Tiếp tục'); gk.focus();
      });
    };
  }

  function video(it) {
    $('#lsnBub').textContent = t('Xem video bài học');
    $('#lsnBody').innerHTML = '<div class="lsn-vid" id="lsnVid"></div>';
    const foot = $('#lsnFoot'); foot.className = 'lsn-foot';
    foot.innerHTML = `<div><span class="grow"></span><button class="btn primary lg" id="lsnGo">${t('Tiếp tục')}</button></div>`;
    const go = () => { if (!L || L.dead || L.sess.cur !== it) return; const v = $('#lsnVid video'); if (v) v.pause(); L.sess.answer(true); next(); };
    $('#lsnGo').onclick = go;
    App.need('lvideo').then(() => (window.LessonVideo ? LessonVideo.embed($('#lsnVid'), { words: it.words, onEnd: () => { const b = $('#lsnGo'); if (b && L && L.sess.cur === it) b.click(); } }) : false))
      .then(ok => { if (!ok) go(); }).catch(go); // không có video (manifest rỗng / lỗi mạng) → bỏ qua bước, bài vẫn chạy
  }

  function bindItem(it, audioText) {
    const chk = $('#lsnCheck');
    const on = (id, fn) => { const b = $('#' + id); if (b) b.onclick = fn; };
    on('lsnPlay', () => say(audioText, false, it.who)); on('lsnSlow', () => say(audioText, true, it.who));
    on('lsnNoL', () => { setOff('listen'); L.sess.replace(x => E.adapt(x, offNow())); next(); });
    on('lsnIdk', () => { if (it.type === 'say' && SW()) { SpeakWrite.track('skip'); L.sess.skip(); return next(); } submit(null, undefined, true); }); // D7: bỏ bước nói = không trừ điểm
    on('lsnHint', () => hint(it)); // 💡 Gợi ý (−1 XP mỗi lần): bỏ 1 đáp án sai · hiện từ kế tiếp · chữ đầu + số ký tự
    on('lsnNoS', () => { setOff('speak'); L.sess.replace(x => E.adapt(x, offNow())); next(); });
    if (L.enterH) { document.removeEventListener('keydown', L.enterH); L.enterH = null; }
    if (L.keyH) document.removeEventListener('keydown', L.keyH);
    // ⌨️ Desktop: 1–4 chọn đáp án (thẻ A–D) · Enter = Tiếp tục khi đã chấm (Enter = Kiểm tra do enterH bên dưới)
    L.keyH = e => {
      if (!L || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select'))) return;
      if (/^[1-4]$/.test(e.key) && !L.checked) { const o = document.querySelectorAll('#lsnBody.lsn-opts .lsn-opt')[+e.key - 1]; if (o && !o.disabled) { e.preventDefault(); o.click(); } }
      else if (e.key === 'Enter' && L.checked && Date.now() - (L.fbAt || 0) > 500 && !(e.target.closest && e.target.closest('button,a'))) { const n = $('#lsnNext'); if (n && n.isConnected) { e.preventDefault(); n.click(); } }
    };
    document.addEventListener('keydown', L.keyH);
    if (chk) { L.enterH = e => { if (e.key === 'Enter' && !e.isComposing && !(e.target.closest && e.target.closest('button,a,input,textarea,select,[role="button"]')) && chk.isConnected && !chk.disabled && !L.checked) { e.preventDefault(); chk.click(); } }; document.addEventListener('keydown', L.enterH); }
    if (chk) chk.onclick = () => submit(it.type === 'build' || it.type === 'tr' ? L.tiles.map(i => it.tiles[i]) : it.type === 'type' || it.type === 'dict' ? ($('#lsnIn') || {}).value : L.pick);
    const inp = $('#lsnIn');
    if (inp) { inp.oninput = () => { chk.disabled = !inp.value.trim(); }; inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) chk.click(); }; setTimeout(() => inp.focus(), 50); }
    if (it.type === 'match' && !it.pics && document.querySelector('.lsn-xframe .lsn-match.v2s-ex-match')) { if (chk) chk.hidden = true; LessonEx.matchBind(it, { say: w => say(w), submit, checked: () => L.checked }, L.mx.W1, L.mx.M1); }
    else if (it.type === 'match') {
      // chạm 1 ô trái + 1 ô phải; đúng → cả 2 mờ đi, sai → rung và tính 1 lỗi; ghép xong cả 4 → chấm (0 lỗi = đúng)
      let sel = null, miss = 0, done = 0;
      if (chk) chk.hidden = true;
      document.querySelectorAll('.lsn-match .lsn-opt').forEach(b => { b.onclick = () => {
        if (L.checked || b.disabled) return;
        if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.setAttribute('aria-pressed', 'false'); sel = b; b.setAttribute('aria-pressed', 'true'); if (b.dataset.s === 'w') say(b.textContent); return; }
        if (sel.dataset.m === b.dataset.m) { [sel, b].forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', 'false'); x.classList.add('done'); }); done++; }
        else { miss++; [sel, b].forEach(x => { x.classList.add('miss'); setTimeout(() => x.classList.remove('miss'), 400); }); sel.setAttribute('aria-pressed', 'false'); }
        sel = null;
        if (done === it.pairs.length) setTimeout(() => submit(miss === 0), 250);
      }; });
    }
    const og = $('#lsnBody.lsn-opts');
    if (L.v2 && og) { // khung Stitch: vẽ lại 4 thẻ A–D mỗi lần chọn (khuôn chưa chọn / đã chọn)
      const paint = focus => { og.textContent = ''; it.options.filter(o => !L.gone.includes(o)).forEach((o, i) => { const b = v2opt(L.pick === o ? 'on' : 'off', i, o); b.onclick = () => { if (L.checked) return; L.pick = o; const g = $('#lsnGap'); if (g) g.textContent = o; if (chk) chk.disabled = false; paint(true); }; if (EXU() && it.type !== 'lpic') LessonEx.optSay(og, b, o, { say: w => say(w) }, it); else og.appendChild(b); if (focus && L.pick === o) setTimeout(() => b.focus(), 0); }); };
      paint(false);
    } else if (!L.v2) document.querySelectorAll('.lsn-opts .lsn-opt').forEach(b => { b.onclick = () => { if (L.checked) return; document.querySelectorAll('.lsn-opts .lsn-opt').forEach(x => x.setAttribute('aria-pressed', String(x === b))); L.pick = b.dataset.o; const g = $('#lsnGap'); if (g) g.textContent = L.pick; if (chk) chk.disabled = false; }; });
    const ans = $('#lsnAns'), bank = $('#lsnBank');
    if (bank) {
      // Xếp câu: component chung (word-arrange.js) – chạm thêm nhanh, kéo chèn vào giữa / đổi chỗ / kéo ra để gỡ, bàn phím, aria-live
      const need = String(it.answer).split(/\s+/).length; // ô chờ đúng số từ cần xếp; nút Kiểm tra mờ → "Còn N từ"
      const draw = () => { ans.innerHTML = L.tiles.map(i => ST.lsnTile(it.tiles[i], `data-a="${i}"`)).join('') + '<span class="lsn-slot" aria-hidden="true"></span>'.repeat(Math.max(0, need - L.tiles.length)); if (chk) { chk.disabled = !L.tiles.length; const lb = chk.querySelector('span:last-child'); if (lb) lb.textContent = chk.disabled ? t('Còn {n} từ', { n: need }) : t('Kiểm tra đáp án'); } };
      if (L.arrange) L.arrange.destroy();
      L.arrange = WordArrange.bind({ ans, bank, get: () => L.tiles, set: o => { L.tiles = o; }, draw, locked: () => L.checked, word: i => it.tiles[i], t, onPlace: () => { if (window.Sfx) Sfx.pop(); } });
      if (L.cssP) { const ar = L.arrange; L.cssP.then(() => { if (L && L.arrange === ar && ar.reserve) ar.reserve(); }); } // đo lại chỗ dành sẵn khi CSS về
    }
    on('lsnMic', () => {
      const out = $('#lsnHeard'), mic = $('#lsnMic'); if (L.checked) return;
      const lab = mic.querySelector('span:not(.material-symbols-outlined)'), retry = msg => { out.textContent = msg; if (lab) lab.textContent = t('Thử lại'); };
      let fin = false; // mỗi lần chạm micro luôn kết thúc bằng câu trả lời hoặc lời nhắn rõ ràng + nút Thử lại
      mic.disabled = true; out.textContent = t('Đang nghe bạn nói…');
      L.rec = UI.recognize(it.answer, 'en-US', {
        result: ({ heard, score, audio }) => { fin = true; mic.disabled = false; out.textContent = t('Bạn nói: {s}', { s: heard || '…' }); L.spoken++; L.micErr = 0; if (window.SpeakWrite) SpeakWrite.track('said');
          const fb = note => { if (SW()) { L.swSpk = { target: it.answer, heard, audio, say: s => say(s, false, it.who) }; SpeakWrite.speak(out, Object.assign({ note }, L.swSpk)); } }; // D7: từng từ đúng/sai + nghe lại mình ↔ mẫu
          if (score >= 70) { fb(''); submit(score / 100, heard); } else { L.tries = (L.tries || 0) + 1; if (L.tries >= 2) { L.tries = 0; fb(''); submit(score / 100, heard); } else { out.textContent += ' · ' + t('Chưa rõ – thử lại nhé'); fb(t('Chưa rõ – thử lại nhé')); if (lab) lab.textContent = t('Thử lại'); } } },
        error: code => {
          fin = true; mic.disabled = false;
          const nb = SW() && /^(not-allowed|audio-capture|unsupported)$/.test(code) ? SpeakWrite.toBuild(it, E) : null; // D7: micro bị từ chối / không có → xếp câu cùng câu
          if (nb) { out.textContent = SpeakWrite.micNote(); SpeakWrite.track('mic'); L.sess.replace(x => (x === it ? nb : x)); setTimeout(() => { if (L && !L.dead && L.sess.cur === nb) next(); }, 900); return; }
          if (code === 'unsupported') { out.textContent = t('Thiết bị này chưa nhận được giọng nói.'); setOff('speak'); L.sess.replace(x => E.adapt(x, offNow())); setTimeout(next, 900); return; }
          L.micErr = code === 'no-speech' ? L.micErr || 0 : (L.micErr || 0) + 1; // micro/quyền/mạng hỏng 2 lần → chỉ lối học tiếp
          retry(UI.recErrorText(code) + (L.micErr >= 2 ? ' ' + t('Hoặc chọn “Không nói được lúc này” để học tiếp.') : ''));
        },
        end: () => { L.rec = null; mic.disabled = false; if (!fin) retry(UI.recErrorText('no-speech')); },
      });
      if (!L.rec) { mic.disabled = false; }
    });
  }

  // 💡 Gợi ý: trừ 1 XP mỗi lần (L.hints → finish). fifty = bỏ 1 phương án sai · first = đặt từ đúng kế tiếp · letter = chữ đầu + số ký tự (dạng gõ từ)
  function hint(it) {
    if (!L || L.checked || L.dead) return; const b = $('#lsnHint');
    if (it.options) {
      const bad = it.options.filter(o => o !== it.answer && !L.gone.includes(o)); if (bad.length < 2) { if (b) b.disabled = true; return; } // luôn còn ≥ 2 phương án
      L.gone.push(bad[0]); L.hints = (L.hints || 0) + 1; if (L.pick === bad[0]) { L.pick = null; const c = $('#lsnCheck'); if (c) c.disabled = true; }
      const og = $('#lsnBody.lsn-opts'); if (og) { const keep = L.pick; og.textContent = ''; it.options.filter(o => !L.gone.includes(o)).forEach((o, i) => { const n = v2opt(keep === o ? 'on' : 'off', i, o); n.onclick = () => { if (L.checked) return; L.pick = o; const g = $('#lsnGap'); if (g) g.textContent = o; const c = $('#lsnCheck'); if (c) c.disabled = false; og.querySelectorAll('.lsn-opt').forEach(x => x.setAttribute('aria-pressed', String(x === n))); }; og.appendChild(n); }); }
      if (it.options.length - L.gone.length <= 2 && b) b.disabled = true;
    } else if (it.type === 'build' || it.type === 'tr') {
      const W = it.answer.split(/\s+/), okPre = () => L.tiles.every((ti, k) => E.norm(it.tiles[ti]) === E.norm(W[k]));
      while (L.tiles.length && !okPre() && L.arrange && L.arrange.undo) L.arrange.undo();
      const k = L.tiles.length, ix = it.tiles.findIndex((x, i) => !L.tiles.includes(i) && E.norm(x) === E.norm(W[k])); if (ix < 0 || !L.arrange) return;
      L.arrange.place(ix); L.hints = (L.hints || 0) + 1;
    } else if (it.type === 'type' && !L.hinted) {
      L.hinted = true; L.hints = (L.hints || 0) + 1; if (b) b.disabled = true;
      $('#lsnBub').insertAdjacentHTML('beforeend', ST.lsnSub(t('bắt đầu bằng “{letter}”, {n} ký tự', { letter: it.first, n: it.len }), ''));
    }
  }

  function submit(ans, heard, idk) {
    if (!L || L.checked) return; L.checked = true; L.fbAt = Date.now(); L.ans = ans;
    const it = L.sess.cur, ok = idk ? false : E.check(it, ans);
    L.sess.maxRetry = (L.reQ || 0) >= Math.max(2, Math.ceil(L.sess.total / 5)) ? 0 : 2; // quỹ gặp lại cả bài: sai nhiều vẫn có đích, không lặp mãi
    const r = L.sess.answer(ok); if (r && r.requeued) L.reQ = (L.reQ || 0) + 1;
    document.querySelectorAll('#lsnBody button, #lsnIn').forEach(x => { x.disabled = true; }); // đã chấm: khóa đáp án (luật QA)
    bar(it);
    react(ok, r.combo); try { Sfx.verdict(ok, it.type === 'match' ? '' : it.answer); } catch (e) { /* bỏ qua */ } // aria-live đúng/sai + đáp án
    feedback(it, ok, heard);
    if (it.type === 'say' && L.swSpk && SW()) SpeakWrite.sheet($('#lsnFoot'), L.swSpk); // D7: phản hồi nói cũng nằm trên tấm (thân bài mờ đi)
  }

  // 🎮 Phản hồi kiểu game: âm + rung (Sfx dùng chung, tắt theo Cài đặt › Hiệu ứng âm thanh / giảm chuyển động) + giáo viên phản ứng mỗi câu
  // 🎭 TeacherMood (teacher-mood.js) quyết tư thế; chưa nạp → tư thế cũ
  const MOOD = (e, d, def) => { try { return window.TeacherMood ? TeacherMood.emit(e, d).pose : def; } catch (x) { return def; } };
  let moodOn = false;
  const moodSub = () => { if (moodOn || !window.TeacherMood) return; moodOn = true; TeacherMood.on(m => { if (!L || L.dead || !L.teacher || !L.teacher.pose || L.checked) return; if (m.type === 'idle') L.teacher.pose(m.pose); else if (m.type === 'calm') L.teacher.pose(null); }); };
  const OK_LINES = ['Nice!', 'Great!', 'Yes!', 'Perfect!', 'Well done!'], NO_LINES = ['Almost!', 'Not quite.', "Let's try again."];
  function react(ok, combo) {
    L.pose = MOOD('answer', { ok }, ok ? 'cheer' : 'concern');
    try { if (window.Sfx && Sfx.haptic) Sfx.haptic(ok ? 'soft' : 'wrong'); } catch (e) { /* bỏ qua */ } // một cổng rung (công tắc Rung, tắt âm, giảm chuyển động)
    try { if (window.Sfx) { if (ok && combo >= 3 && combo % 3 === 0 && Sfx.combo) Sfx.combo(combo); else (ok ? Sfx.correct : Sfx.wrong)(); } } catch (e) { /* bỏ qua */ }
    const el = $('#lsnTch'), pop = $('#lsnEmo');
    if (el) { el.classList.remove('nod', 'shake'); requestAnimationFrame(() => el.classList.add(ok ? 'nod' : 'shake')); } // khởi động lại animation ở khung kế, không ép layout ngay trong lượt chạm
    if (pop) { pop.textContent = ok ? (combo >= 3 ? '🔥' : '✓') : '↺'; pop.classList.remove('on'); requestAnimationFrame(() => pop.classList.add('on')); } // ký hiệu, KHÔNG emoji nhân vật (luật: chỉ Ama/Carlos bank v2)
    const lines = ok ? OK_LINES : NO_LINES;
    const mt = window.KVoice && KVoice.teacherLine ? KVoice.teacherLine(ok ? 'praise' : 'fix', L.who, L.sess.n + (combo || 0)) : null; // lời Muse (đã có bản thu) → ưu tiên; chưa có → lời cũ
    if (L.teacher) L.teacher.say(mt ? mt.text : lines[(L.sess.n + (combo || 0)) % lines.length], { rate: 1, voice: VOICE(L.who) });
    const b = $('.lsn-bar'); if (b && ok) { b.classList.remove('glow'); requestAnimationFrame(() => b.classList.add('glow')); }
  }

  // Dải chip đầu tấm phản hồi (Tactile): đúng/sai + XP câu này + chuỗi ngày (không có "tim/mạng" – luật chủ app)
  const chips = ok => ST.lsnChips({ ok, face: ST.tStill(L.who === 'carlos' ? 'carlos' : 'ama', L.pose || (ok ? 'cheer' : 'concern')), okText: t('Đúng rồi!') + (L.sess.log.slice(-1)[0] && L.sess.log.slice(-1)[0].retry ? '' : ' +2 XP'), badText: t('Chưa đúng'), streak: App.streak && App.streak() ? t('{n} ngày liên tiếp', { n: App.streak() }) : '' });
  // 💬 Câu hỏi hiểu của truyện/radio (không có thẻ từ)
  const storyWhy = it => (!it.card && it.why ? `<div class="${ST.XP} lsn-swhy"><p class="m-0 font-bold">${UI.icon('lightbulb')} ${esc(t('Vì sao?'))}</p><p class="m-0" lang="en">${esc(it.why)}</p></div>` : '');
  // 🎨 Tấm phản hồi = mẫu Stitch "Instant Feedback & Band Booster"
  const dictDiff = it => it.type === 'dict' && L.ans && !E.check(it, L.ans) ? `<p class="lsn-ddiff m-0 text-[15px] leading-5" lang="en">${E.diffWords(L.ans, it.answer).map(x => x.ok ? esc(x.w) : `<s class="font-bold">${esc(x.w)}</s>`).join(' ')}</p>` : ''; // chính tả: câu đã gõ, từ sai/thừa gạch ngang (cạnh đáp án đúng)
  function feedback(it, ok, heard) {
    if (L.v2 && window.ST2 && ST2['feedback-correct'] && ST2['feedback-wrong']) return feedbackV2(it, ok);
    const foot = $('#lsnFoot'), lv = view.querySelector('#lsn');
    foot.hidden = false; const qf = view.querySelector('.lsn-qfoot'); if (qf) qf.hidden = true;
    foot.className = ST.SHEET + ' ' + (ok ? ST.SHEET_OK : ST.SHEET_BAD); if (lv) lv.classList.add('st-dim'); // phần câu hỏi lùi lại sau tấm (mẫu: opacity 40 %)
    const c = it.card, w = L.who === 'carlos' ? 'carlos' : 'ama';
    const coach = c ? ST.lsnCoach({ why: t('Vì sao?'), name: TNAME(L.who), role: t('Giáo viên của bạn'), head: ok ? praise(L.sess.combo) : t('Đáp án'),
      body: `${ok && it.type !== 'fix' ? '' : `<p class="m-0 font-body-md text-body-md text-primary font-bold"><b lang="en">${esc(it.type === 'fix' ? it.fixed : it.answer)}</b></p>${dictDiff(it)}`}<p class="m-0 font-headline-sm text-headline-sm text-on-surface leading-snug"><b lang="en">${esc(c.word)}</b> <span class="font-body-sm text-body-sm">${UI.pronHtml(c, { noEx: true })}</span></p><p class="m-0 font-body-md text-body-md text-on-surface-variant">${esc(meanOf(c))}</p>` }) : ''; // mẫu v2: từ (to) · phát âm · nghĩa (nhạt)
    foot.innerHTML = ST.lsnSheet({ ok, chips: chips(ok), coach, card: !!c, head: ok ? '✓ ' + praise(L.sess.combo) : '✗ ' + (it.type === 'match' ? t('Có cặp ghép nhầm') : wrongHead()), answer: !c && !ok && it.type !== 'match' ? it.answer : '',
      why: c ? t('Vì sao?') : '', next: t('Tiếp tục') });
    if (c) $('#lsnWhy').onclick = () => explain(it);
    const sw = storyWhy(it), fb0 = foot.querySelector('.lsn-fb'); if (sw && fb0) fb0.insertAdjacentHTML('beforeend', sw);
    $('#lsnNext').onclick = () => next();
    $('#lsnNext').focus();
    L.cardIt = it;
    const nx = $('#lsnNext'); nx.insertAdjacentHTML('beforebegin', '<div id="lsnCard" class="lsn-fb"></div>'); mountCard(it, ok);
    if (c) booster(it);
  }

  // 🧩 Stitch v2.1 feedback-correct / feedback-wrong
  // Giáo viên (Ama/Carlos) đổi sang ảnh tĩnh cheer (đúng) / concern (sai) NGAY chỗ cũ
  // Stitch feedback-correct/wrong: sau Kiểm tra, thẻ đáp án đúng = thẻ teal "đúng" (✓), đáp án người học chọn sai = thẻ đỏ (✕), còn lại mờ nhẹ (opacity 90 %)
  const OPT_OK = 'lt:!bg-[#E8F5F3] lt:!border-[#0D6964] lt:![box-shadow:0_4px_0_0_#0D6964] dk:!bg-[#163632] dk:!border-[#2BA39A] dk:![box-shadow:0_4px_0_0_#0f4f49]';
  const OPT_BAD = 'lt:!bg-[#FFEEE4] lt:!border-[#ba1a1a] lt:![box-shadow:0_4px_0_0_#ba1a1a] dk:!border-[#F2553B] dk:![box-shadow:0_4px_0_0_#9B1E0A]';
  function v2optMark(it, ok) {
    const og = $('#lsnBody.lsn-opts'); if (!og) return;
    og.querySelectorAll('.lsn-opt').forEach(b => {
      const good = b.dataset.o === String(it.answer), bad = !ok && b.dataset.o === L.pick && !good;
      if (good) b.classList.add(...OPT_OK.split(' ')); else if (bad) b.classList.add(...OPT_BAD.split(' ')); else b.classList.add('opacity-90');
      if (good || bad) { const ds = b.querySelectorAll(':scope > div'), hd = ds[ds.length - 1]; if (ds.length > 1) hd.className = 'w-6 h-6 flex items-center justify-center shrink-0'; hd.querySelectorAll('.material-symbols-outlined,.material-symbols-rounded').forEach(x => { const p = x.parentElement; (p !== hd && !p.textContent.replace(x.textContent, '').trim() ? p : x).remove(); }); } // cả vòng tròn chứa dấu ✓ // bỏ dấu ✓ 'đang chọn' của mẫu → chỉ còn 1 dấu kết quả
      if (good || bad) { const ds = b.querySelectorAll(':scope > div'); ds[ds.length - 1].insertAdjacentHTML('beforeend', `<span class="material-symbols-outlined text-[20px] ${good ? 'lt:text-[#0D6964] dk:text-[#2BA39A]' : 'lt:text-[#ba1a1a] dk:text-[#F2553B]'}" style="font-variation-settings:'FILL' 1" aria-hidden="true">${good ? 'check_circle' : 'cancel'}</span>`); }
      if (!ok) v2optWrong(it, b, good, bad);
    });
    const gap = $('#lsnGap'); if (gap) gap.className = 'lsn-gap inline-block px-2.5 py-0.5 rounded-lg font-bold ' + (ok ? GAP_OK : GAP_BAD); // Stitch: từ điền vào câu = viên teal (đúng) / viên đỏ "lỗi" (sai)
  }
  // Stitch feedback-wrong: thẻ đáp án chữ to + nhãn phụ (nghĩa của từ, ngôn ngữ người học) + tag "Đáp án của bạn" (✕) / "Lựa chọn đúng" (✓)
  const GAP_OK = 'lt:bg-[#0D6964]/15 lt:text-[#0D6964] border lt:border-[#0D6964]/30 dk:bg-[#2BA39A]/20 dk:text-[#4FD1C5] dk:border-[#2BA39A]/40';
  const GAP_BAD = 'lt:bg-[#ffdad6] lt:text-[#ba1a1a] lt:shadow-[0_2px_0_0_#ba1a1a] dk:bg-[#3B1510] dk:text-[#F2553B] border border-transparent dk:border-[#F2553B]/50 dk:shadow-[0_2px_0_0_#9B1E0A]';
  const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  function optMean(it, o) {
    if (it.type === 'fix') return ''; // ô là từ của câu sai, không phải từ đang học
    if (it.card && (same(o, it.answer) || same(o, it.card.word))) return meanOf(it.card);
    const c = (L.pool || []).find(x => x && same(x.word, o)); return c ? meanOf(c) : '';
  }
  function v2optWrong(it, b, good, bad) {
    const w = b.querySelector(':scope > span'); if (!w) return;
    b.classList.remove('h-24'); b.classList.add('min-h-[6rem]');
    const k = b.querySelector(':scope > div > span'); if (k) k.className = 'w-6 h-6 rounded-full flex items-center justify-center text-[13px] leading-[18px] font-bold ' + (good ? 'lt:bg-[#0D6964] lt:text-white dk:bg-[#2BA39A] dk:text-[#091518]' : bad ? 'lt:bg-[#b42814] lt:text-white dk:bg-[#F2553B] dk:text-[#2A0700]' : 'lt:bg-[#e6e9e8] lt:text-[#0F3D3E] dk:bg-[#1D323A] dk:text-[#EEF6F7]'); // chữ cái trong vòng tròn
    w.className = 'block text-[22px] leading-[30px] tracking-tight font-bold ' + (good ? 'lt:text-[#0D6964] dk:text-[#EEF6F7]' : bad ? 'lt:text-[#b42814] dk:text-[#EEF6F7]' : 'lt:text-[#0F3D3E] dk:text-[#EEF6F7]');
    const box = document.createElement('div'); box.className = 'my-1 min-w-0'; w.replaceWith(box); box.appendChild(w);
    const m = optMean(it, b.dataset.o);
    if (m) { const sub = document.createElement('span'); sub.className = 'lsn-osub block text-[11px] leading-[14px] tracking-[0.04em] font-semibold break-words ' + (good ? 'lt:text-[#0F6B63] dk:text-[#4FD1C5]' : bad ? 'lt:text-[#900f00] dk:text-[#ff8a7a]' : 'lt:text-[#4A5F65] dk:text-[#9DB5BA]'); sub.lang = document.documentElement.lang || ''; sub.dir = 'auto'; sub.textContent = m; box.appendChild(sub); }
    box.insertAdjacentHTML('afterend', good || bad ? `<div class="lsn-otag mt-1 flex items-center gap-1 ${good ? 'lt:text-[#0D6964] dk:text-[#4FD1C5]' : 'lt:text-[#ba1a1a] dk:text-[#ff8a7a]'}" lang="${esc(document.documentElement.lang || '')}" dir="auto"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">${good ? 'check' : 'arrow_downward'}</span><span class="text-[11px] leading-[14px] tracking-[0.04em] font-bold">${esc(good ? t('Lựa chọn đúng') : t('Đáp án của bạn'))}</span></div>` : '<div class="h-4" aria-hidden="true"></div>');
  }
  // Lời khen đổi theo nhịp (đỡ nhàm): combo ≥ 5 → "Quá đỉnh!", còn lại xoay 3 câu theo số câu đã xong. Chỉ chữ, không đổi bố cục.
  // 2 câu sai liền (lần này tính cả) → giọng động viên thay "Chưa đúng" (không dọa, không đổi ngưỡng). Tắt: localStorage vb.noWrongCheer = '1'
  function wrongHead() { let n = 0; try { if (ls.get('vb.noWrongCheer') !== '1') for (let i = L.sess.log.length - 1; i >= 0 && L.sess.log[i].ok === false; i--) n++; } catch (e) { n = 0; } if (n >= 2) { lsnHab('steady'); return t('Chậm mà chắc nhé'); } return t('Chưa đúng'); }
  function praise(combo) { lsnHab(combo >= 5 ? 'combo5' : 'praise'); return combo >= 5 ? t('Quá đỉnh!') : [t('Đúng rồi!'), t('Chuẩn rồi!'), t('Tuyệt!')][(L.sess.solved || 0) % 3]; }
  function feedbackV2(it, ok) {
    const foot = $('#lsnFoot'), c = it.card, last = L.sess.log.slice(-1)[0] || {}, qf = view.querySelector('.lsn-qfoot'), combo = L.sess.combo, streak = App.streak ? App.streak() : 0;
    if (qf) { qf.hidden = true; qf.after(foot); }
    foot.hidden = false; foot.className = 'lsn-fv2 ' + (ok ? 'ok' : 'bad');
    if (L.teacher && L.teacher.pose) L.teacher.pose(L.pose || (ok ? 'cheer' : 'concern'));
    const PILL = 'inline-flex items-center gap-1 min-h-[28px] px-3 rounded-[9999px] border border-white/60 text-white text-[11px] leading-[14px] tracking-[0.04em] font-bold';
    const pills = (!ok && streak > 0 ? `<span class="${PILL}">${esc(t('Chuỗi {n} ngày', { n: streak }))}</span>` : '') + (combo >= 3 ? `<span class="${PILL}"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">bolt</span>${esc(t('COMBO ×{n}', { n: combo }))}</span>` : '');
    // Thẻ từ điển + nút Vì sao? = khuôn Stitch v2.1 "dict" (brand/stitch/v2/feedback-*-light.html); chỉ gắn dữ liệu thật: giáo viên · từ · IPA (2 giọng khác nhau → cả 2) · 2 loa đúng giọng · nghĩa
    const ord = UI.accOrder ? UI.accOrder() : ['en-GB', 'en-US'], LB = { 'en-GB': 'UK', 'en-US': 'US' }, AR = { 'en-GB': 'Nghe giọng Anh–Anh', 'en-US': 'Nghe giọng Anh–Mỹ' };
    const ip = a => (c ? UI.ipaHtml(c, a, { noEx: true }) : ''), i1 = ip(ord[0]), i2 = ip(ord[1]), one = !i2 || E.sameVoice(i1, i2); // UK = US → MỘT loa + MỘT IPA, không nhãn UK/US
    const dict = c ? { tlabel: esc(TNAME(L.who)) + ' · ' + esc(t('Giáo viên của bạn')), word: `<span lang="en">${esc(c.word)}</span>`, ipa: !one ? `${LB[ord[0]]} ${i1} · ${LB[ord[1]]} ${i2}` : i1 || i2, mean: esc(meanOf(c)),
      a1: one ? '' : LB[ord[0]], a2: LB[ord[1]], acc1: ord[0], acc2: ord[1], url1: UI.audioFor(c, ord[0]), url2: UI.audioFor(c, ord[1]), ar1: one ? t('Chạm để nghe') : t(AR[ord[0]]), ar2: t(AR[ord[1]]), say: c.word } : { tlabel: '', word: '', ipa: '', mean: '', a1: '', a2: '', acc1: '', acc2: '', url1: '', url2: '', ar1: '', ar2: '', say: '' };
    boostOpen = false;
    const en = sentOf(it), box = c ? `<div class="${ST.BOOST}" id="lsnBoost" hidden></div><div class="${ST.XP}" id="lsnXp" hidden></div>` : en ? `<div class="${ST.XP}" id="lsnXp" hidden></div>` : '';
    const extra = pills + dictDiff(it) + (it.type === 'fix' ? `<p class="lsn-fixed m-0 text-[15px] leading-5 font-bold" lang="en">✓ ${esc(it.fixed)}</p>${it.note ? `<p class="m-0 text-[13px] leading-[18px]" lang="en">${esc(it.note)}</p>` : ''}` : '') + (en ? '<div id="lsnCard" class="lsn-fb"></div>' : '') + storyWhy(it);
    const q = { qkind: '', qpre: '', qpick: '', qpost: '' }; // đáp án chỉ hiện MỘT lần, ngay tại chỗ (viên tô màu trong câu / thẻ đáp án / ô nhập): không còn thẻ lặp câu trên cùng
    const d = Object.assign(ok ? { head: praise(combo), xp: last.retry ? '' : '+2 XP' } : { head: it.type === 'match' ? t('Có cặp ghép nhầm') : wrongHead(), answer: it.type === 'match' ? '' : it.answer }, dict, q, { extra, boxes: box ? `<div class="lsn-fb flex flex-col gap-[0.5rem]">${box}</div>` : '' });
    const K = ok ? 'feedback-correct' : 'feedback-wrong', o2 = ST2[K](d);
    foot.innerHTML = `<div class="v2s-${K}">${o2.main}</div>`;
    view.querySelectorAll('.lsn-fq').forEach(x => x.remove());
    const xp = foot.querySelector('.lsn-xpp'); if (xp && !d.xp) xp.hidden = true; const an = foot.querySelector('.lsn-ans'); if (an && !d.answer) an.hidden = true;
    if (!c) foot.querySelectorAll(en ? '.lsn-dict' : '.lsn-dict,.lsn-whyrow').forEach(x => x.remove());
    v2optMark(it, ok);
    if (ok && an && ($('#lsnBody.lsn-opts') || (c && same(it.answer, c.word)))) an.hidden = true; // đáp án đã hiện ở thẻ đáp án / dòng từ → không nhắc lần hai
    const nx = $('#lsnNext'); if (nx && nx.parentElement) nx.parentElement.classList.add('lsn-nextrow');
    if (one && c) { const b2 = foot.querySelector('.lsn-dict button:nth-child(2)'); if (b2) b2.remove(); } // chỉ một nút loa khi UK = US
    const inp = $('#lsnIn'); if (inp) { inp.readOnly = true; inp.classList.add(...(ok ? GAP_OK : GAP_BAD).split(' ')); } // gõ từ: khóa ô nhập + tô màu ngay tại đó
    const aa = $('#lsnAns'); if (aa && $('#lsnBank')) aa.classList.add(...(ok ? GAP_OK : GAP_BAD).split(' '));
    if (c || en) $('#lsnWhy').onclick = () => explain(it);
    if (it.type === 'build' || it.type === 'tr') { const bk = $('#lsnBank'), an2 = $('#lsnAns'); if (bk) bk.style.display = 'none'; if (an2 && ok) an2.style.display = 'none'; } // đã chấm: thẻ kết quả thay hàng ô chữ (sai → giữ câu người học xếp để so)
    L.cardIt = it;
    $('#lsnNext').onclick = () => next();
    $('#lsnNext').focus({ preventScroll: true });
    if (en) mountCard(it, ok);
    if (c) booster(it);
  }

  // Thẻ kết quả (cpack/lesson/card.js, docs/specs/learn-card.md)
  const sentOf = it => (it.type === 'gap' || it.type === 'build' || it.type === 'tr' || it.type === 'dict' ? it.sent || '' : it.type === 'q' ? it.prompt || '' : it.type === 'say' && /\s/.test(it.answer || '') ? it.answer : '');
  const cardOn = () => { try { return ls.get('lk.lcard') !== '0'; } catch (e) { return true; } };
  let CARDP = null;
  const cardReady = () => CARDP || (CARDP = App.need('lcard').then(() => (window.LearnCard ? LearnCard.load(nativeLang()) : null)).catch(() => { CARDP = null; }));
  async function mountCard(it, ok) {
    if (!cardOn()) return;
    await cardReady();
    const C = window.LearnCard, host = $('#lsnCard'); if (!C || !host || !L || L.cardIt !== it) return;
    if (L.lcS !== L) { L.lcS = L; C.newLesson(); }
    const en = sentOf(it);
    await C.mount(host, { en, ok, demo: L.demo, ...C.ctx(it, en, L, E, state, meanLang(), meanOf, sentGloss), speak: x => say(x, false, L.who), hold: r => { if (L) L.rec = r; } });
    if (!L || L.cardIt !== it) return;
    C.adopt(view, host, ok, () => explain(it));
    const nx = $('#lsnNext'); if (nx && document.activeElement === document.body) nx.focus({ preventScroll: true });
  }

  let boostOpen = false;
  async function booster(it) {
    await goldLoad(); await cardReady();
    if (window.LessonWhy) LessonWhy.boost(it, { L, E, t, ST, say: x => say(x, false, L.who) });
    const bx = $('#lsnBoost'); if (bx && !boostOpen) bx.hidden = true; // "Tăng điểm" thu gọn: chạm "Vì sao?" mới mở
  }

  // "Giải thích" từ dữ liệu sẵn có, 0 lượt AI: gold bank
  async function explain(it) {
    const box = $('#lsnXp'); if (!box) return;
    const bst = $('#lsnBoost');
    if (!box.hidden) { box.hidden = true; boostOpen = false; if (bst) bst.hidden = true; return; }
    boostOpen = true; if (bst && bst.innerHTML) bst.hidden = false;
    box.hidden = false; box.textContent = '…';
    await goldLoad();
    await Promise.race([cardReady(), new Promise(r => setTimeout(r, 1200))]);
    if (window.LessonWhy && LessonWhy.show) LessonWhy.show(box, it, { L, E, t, esc, meanOf }); else box.innerHTML = `<p class="small">${t('Chưa có giải thích riêng cho từ này.')}</p>`;
  }

  const weak0 = s => [...s.wrong.keys()].filter(k => k[0] !== '#');
  // 🧩 Stitch v2.1 lesson-complete (brand/stitch/v2/bind/lesson-complete.json)
  // Số + đơn vị theo ngôn ngữ giao diện
  const unitFmt = (n, unit) => { try { return new Intl.NumberFormat((window.I18N && I18N.lang && I18N.lang()) || undefined, { style: 'unit', unit, unitDisplay: 'long' }).format(n).replace(/^(?!.*\p{Nd})(.*)$/u, m => n + ' ' + m); } catch (e) { return n + ' ' + unit; } };
  let kbd = false; addEventListener('keydown', () => { kbd = true; }, true); addEventListener('pointerdown', () => { kbd = false; }, true); // thiết bị nhập gần nhất: bàn phím mới hiện vòng focus
  // 🧩 Stitch lsn-levelup: bài cuối chặng → chặng vừa xong → chặng mới (số + tên + số từ thật), XP bài vừa học; Tiếp tục = màn Hoàn thành bài
  function levelUp(xp, go) {
    const v = L.lvl, a = v.kinds[0] || t('Bài học'), b = v.kinds[1] || t('Ôn lỗi');
    const d = { close: `#/lesson${Q(L.demo)}`, chip: v.exam + (v.from ? ' · ' + v.from : ''), mile: v.a + ' → ' + v.b, from: t('Chặng học {n}', { n: v.a }), to: t('Chặng học {n}', { n: v.b }), xp: '+' + xp + ' XP', unit: v.name || t('Chặng học {n}', { n: v.b }),
      desc: v.words ? t('Từ mới') + ': ' + v.words : '', c1: a, c2: b };
    if (L.teachers && L.teachers.carlos) { try { L.teachers.carlos.destroy(); } catch (e) { /* bỏ qua */ } } L.teachers = null;
    if (L.teacher) { try { L.teacher.destroy(); } catch (e) { /* bỏ qua */ } L.teacher = null; }
    const root = ST2.mount(view, 'lsn-levelup', d, null); root.id = 'lsn'; root.classList.add('lsn-v2', 'lsn-end', 'st-end', 'lsn-lvl');
    try { window.scrollTo(0, 0); } catch (e) { /* bỏ qua */ }
    App.need('badges').then(() => { const ex = root.isConnected && [...root.querySelectorAll('.material-symbols-outlined')].find(x => x.textContent === 'explore'); if (ex && window.LKBadge) { ex.outerHTML = LKBadge.svg('level_up', { size: 48, label: t('Chặng học {n}', { n: v.b }) }); } }, () => {});
    const c = $('#lsnLvGo'); if (c) { c.onclick = go; c.focus({ preventScroll: true }); }
    const sh = $('#lsnLvShare'); if (sh) sh.onclick = async () => { const text = t('Chặng học {n}', { n: v.b }) + ' · +' + xp + ' XP · Lexkite'; try { if (navigator.share) await navigator.share({ title: 'Lexkite', text, url: 'https://lexkite.com/' + (I18N.lang() || 'en') + '/?utm_source=app&utm_medium=share&utm_campaign=lesson' }); else if (navigator.clipboard) { await navigator.clipboard.writeText(text); UI.toast(t('Đã sao chép')); } } catch (e) { /* người dùng hủy */ } };
  }

  function finishV2(s, xp, weak, cheer) {
    if (L.lvl && !L.lvlDone && window.ST2 && ST2['lsn-levelup']) { L.lvlDone = true; return levelUp(xp, () => finishV2(s, xp, weak, cheer)); }
    const mins = Math.max(1, Math.round((Date.now() - L.t0) / 60000)), streak = App.streak ? App.streak() : 0, w = L.picks || [], q = Q(L.demo);
    const ic = n => `<span class="material-symbols-outlined text-[16px]" aria-hidden="true">${n}</span>`, ROW = 'flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[15px] leading-5 font-bold lt:text-[#0F3D3E] dk:text-[#EEF6F7]';
    const bad = new Set(weak.map(x => E.norm(x))), got = w.filter(p => !bad.has(E.norm(p.card.word))).length; // từ nhớ ngay: không sai lần nào trong cả bài
    const more = (weak.length ? `<span class="${ROW} font-medium"><span class="inline-flex items-start gap-1">${ic('edit_note')}<span>${esc(t('Cần ôn lại:'))} <span lang="en">${esc(weak.join(', '))}</span></span></span></span>` : '');
    // Ngày mai: từ đến hạn tới hết mai; tắt khẩn config ret_tmr='0'
    let tmr = ''; try { if (!L.demo && !/"ret_tmr":"0"/.test(ls.get('lk.cfg') || '')) { const e = new Date(); e.setDate(e.getDate() + 1); e.setHours(23, 59, 59); const n = Object.values(state.cards).filter(c => c.srs && (c.srs.reps || c.srs.last) && c.srs.due <= +e).length;
      tmr = `<span class="${ROW} font-medium lsn-tmr"><span class="inline-flex items-start gap-1">${ic('event')}<span>${esc(n ? t('Ngày mai ôn {n} từ để nhớ lâu', { n }) : t('Ngày mai: bài tiếp theo đã sẵn sàng'))}</span></span></span>`; } } catch (x) { /**/ }
    // 🎯 Mục tiêu ngày (tách khỏi chuỗi): lượt ôn hôm nay / dailyGoal; đạt → lời mừng riêng. Tắt: localStorage vb.noGoalEnd = '1'
    let gl = ''; try { if (!L.demo && ls.get('vb.noGoalEnd') !== '1') { const goal = +(state.settings || {}).dailyGoal || 0, now = ((state.stats || {}).days || {})[Core.todayKey()] || 0;
      if (goal > 0) gl = `<span class="${ROW} font-medium lsn-goal"><span class="inline-flex items-start gap-1">${ic(now >= goal ? 'task_alt' : 'flag')}<span>${esc(now >= goal ? t('Bạn đã đạt mục tiêu hôm nay!') : t('Mục tiêu hôm nay: {a}/{b} lượt ôn', { a: now, b: goal }))}</span></span></span>`; } } catch (x) { /**/ }
    // 🌱 Tiến bộ cụ thể: số từ thêm trong 7 ngày qua mà độ nhớ hiện ≥ 80 % (chỉ hiện khi ≥ 3 từ, tránh số nhỏ nản); tắt: localStorage vb.noWeekWords = '1'
    let wkw = ''; try { if (!L.demo && ls.get('vb.noWeekWords') !== '1') { const from = Date.now() - 7 * 864e5, n = Object.values(state.cards).filter(c => c.srs && c.srs.reps > 0 && (c.added || 0) >= from && Core.SRS.retention(c.srs) >= 0.8).length;
      if (n >= 3) wkw = `<span class="${ROW} font-medium lsn-wkw"><span class="inline-flex items-start gap-1">${ic('event')}<span>${esc(t('Tuần này bạn đã nhớ {n} từ mới', { n }))}</span></span></span>`; } } catch (x) { /**/ }
    tmr = gl + wkw + tmr; // giữ `more: more + tmr` (retention-funnel kiểm đúng chuỗi này)
    const lang = document.documentElement.lang || 'en', W = Game.weekDots(App.activeDays ? App.activeDays() : new Set(), new Date(), Core.todayKey), wk = { on: W.on, n: W.n, lt: W.days.map(x => { try { return new Intl.DateTimeFormat(lang, { weekday: 'narrow' }).format(x); } catch (e) { return ''; } }) }; // 7 chấm tuần này (thứ 2 → CN): sáng = ngày đã học (hôm nay tính luôn)
    const run = Math.max(streak, Game.runOf(App.activeDays ? App.activeDays() : new Set(), new Date(), Core.todayKey)); // chuỗi LIỀN tới hôm nay – KHÁC số ngày học trong tuần (hai nhãn riêng, không mâu thuẫn)
    let minsS = String(mins); try { minsS = new Intl.NumberFormat(lang, { style: 'unit', unit: 'minute', unitDisplay: 'narrow' }).format(mins); } catch (e) { /* bỏ qua */ }
    const d = {
      close: `#/lesson${q}`,
      mapL: t('Bản đồ bài học'),
      title: L.title,
      chip: L.endChip || L.title,
      acc: s.accuracy + '%',
      xpL: '+' + xp + ' XP',
      combo: String(s.best),
      first: got + '/' + w.length,
      mins: minsS,
      nwords: String(w.length),
      streakT: t('Chuỗi hiện tại') + ': ' + unitFmt(run, 'day'),
      weekN: t('Tuần này') + ': ' + unitFmt(wk.n, 'day'),
      streak: String(run),
      off1: Math.round(201.06 * (1 - Math.min(100, s.accuracy) / 100) * 100) / 100,
      off2: Math.round(144.51 * (1 - (w.length ? got / w.length : 1)) * 100) / 100,
      sub: s.accuracy >= 80 ? t('Tuyệt vời!') : t('Làm tốt lắm, cứ tiếp tục nhé!'),
      learned: ' ',
      more: more + tmr,
      wl: w,
      rev: weak.length ? t('Sổ lỗi sai') : t('Bản đồ bài học'),
      revIcon: weak.length ? 'edit_note' : 'map',
      revHref: weak.length ? '#/mistakes' : `#/lesson${q}`,
    };
    if (L.teachers && L.teachers.carlos) { try { L.teachers.carlos.destroy(); } catch (e) { /* bỏ qua */ } } L.teachers = null;
    if (L.teacher) { try { L.teacher.destroy(); } catch (e) { /* bỏ qua */ } L.teacher = null; }
    const root = ST2.mount(view, 'lesson-complete', d, null); root.id = 'lsn'; root.setAttribute('data-lesson-done', ''); root.classList.add('lsn-v2', 'lsn-end', 'st-end'); root.classList.toggle('lsn-ptr', !kbd);
    try { window.scrollTo(0, 0); } catch (e) { /* bỏ qua */ } // câu cuối kéo trang xuống (tấm phản hồi): màn kết luôn bắt đầu ở đỉnh, nút ✕ không bị thanh trên che
    { const wd = root.querySelectorAll('.lsn-week > div:nth-child(2) > div'); if (wd.length === 7) { const onD = wd[0].firstElementChild, offD = wd[6].firstElementChild, onC = onD.className, onH = onD.innerHTML, offC = offD.className, offH = offD.innerHTML, onL = wd[0].lastElementChild.className, offL = wd[6].lastElementChild.className, todL = wd[5].lastElementChild.className, tod = (new Date().getDay() + 6) % 7;
      wd.forEach((el, i) => { const dot = el.firstElementChild, lab = el.lastElementChild; dot.className = wk.on[i] ? onC : offC; dot.innerHTML = wk.on[i] ? onH : offH; lab.className = i === tod ? todL : wk.on[i] ? onL : offL; lab.textContent = wk.lt[i]; if (i === tod && wk.on[i]) dot.classList.add('ring-2', 'ring-offset-1', 'ring-[#F2553B]'); }); } } // chấm tuần: lấy lớp "sáng/tắt" có sẵn từ khung Stitch (không thêm CSS)
    if (!w.length) { const t4 = root.querySelector('.lsn-tiles > div:nth-child(2)'); if (t4) t4.hidden = true; const t5 = root.querySelector('.lsn-tiles > div:nth-child(4)'); if (t5) t5.hidden = true; const r2 = root.querySelector('.lsn-ring svg > circle:nth-child(3), .lsn-ring svg > circle:nth-child(4)'); if (r2) r2.parentNode.querySelectorAll('circle:nth-child(n+3)').forEach(c => { c.style.display = 'none'; }); const lb = root.querySelector('.lsn-sub > div:nth-child(2) > div:first-child > span:nth-child(2)'); if (lb) lb.hidden = true; } // truyện/radio không có từ học: bỏ ô "nhớ ngay" + "từ mới" + vòng trong + dòng "đã học"
    root.querySelectorAll('.lsn-sub [data-say]').forEach(b => { b.onclick = () => say(b.dataset.say, false, 'ama'); });
    { const ag = $('#lsnAgain'); if (ag && ag.parentElement) { ag.parentElement.classList.add('lsn-cta'); } }
    { const cd = root.querySelector('.lsn-sub'), bx = cd && cd.firstElementChild; if (bx) { bx.style.setProperty('--lsn-c', getComputedStyle(cd).backgroundColor); bx.classList.add('lsn-tbox'); if (!bx.querySelector('.lsn-pod')) { const pd = document.createElement('i'); pd.className = 'lsn-pod'; pd.setAttribute('aria-hidden', 'true'); bx.appendChild(pd); } } } // Ama đứng SAU mặt thẻ (bệ cùng màu thẻ che đường hông) + cao ≥ 12 % màn
    try { L.teacher = window.LessonTeacher ? LessonTeacher.mount($('#lsnTch'), 'ama') : null; if (L.teacher) { if (L.teacher.pose) L.teacher.pose(App.streak && App.streak() > L.s0 ? MOOD('streak', {}, 'cheer') : 'cheer'); L.teacher.say(cheer, { rate: 1, voice: VOICE('ama') }); } } catch (e) { L.teacher = null; }
    if (window.Feel && Feel.on) { const x = root.querySelector('.lsn-xp > span'); if (x && Feel.count) Feel.count(x, xp, { prefix: '+', suffix: ' XP', from: 0 }); const b = root.querySelector('[role=progressbar]'); if (b && Feel.fill) Feel.fill(b, 100); }
    if (s.accuracy >= 80 && !navigator.webdriver && typeof window.confetti === 'function') try { window.confetti(90); } catch (e) { /* bỏ qua */ } // ăn mừng 1 lần khi vào màn: pháo giấy dùng chung (game.js; reduced-motion → Kit đứng yên, không chặn chạm)
    App.need('badges').then(() => { const x = root.isConnected && root.querySelector('.lsn-xp > div'); if (x && window.LKBadge) { x.className = 'shrink-0 flex'; LKBadge.put(x, s.accuracy >= 100 ? 'perfect_lesson' : 'xp_gain', { size: 24 }); } }, () => {}); // huy hiệu SVG thay biểu tượng ⚡ trang trí ở chip XP (vòng số liệu .lsn-ring giữ nguyên); lỗi mạng → giữ icon cũ
    const sh = $('#lsnShare'); if (sh) sh.onclick = async () => { const text = t('Mình vừa hoàn thành một bài học Lexkite: {a}% đúng, +{x} XP', { a: s.accuracy, x: xp }); try { if (navigator.share) await navigator.share({ title: 'Lexkite', text, url: 'https://lexkite.com/' + (I18N.lang() || 'en') + '/?utm_source=app&utm_medium=share&utm_campaign=lesson' }); else if (navigator.clipboard) { await navigator.clipboard.writeText(text); UI.toast(t('Đã sao chép')); } } catch (e) { /* người dùng hủy */ } };
    $('#lsnAgain').onclick = againGo(L.xs, L.demo);
    $('#lsnAgain').focus({ preventScroll: true });
  }

  async function finish() {
    const s = L.sess, res = E.results(s, L.items, L.demo ? {} : state.cards), foot = $('#lsnFoot');
    if (!L.story && !L.xs && L.kind !== 'listen') sesTrack('done');
    if (!L.demo && !L.fin) { L.fin = 1; lsnHab('done'); }
    if (foot) foot.remove();
    const CV = L.v2 && window.ST2 && ST2['lesson-complete']; // khung Stitch lesson-complete (cờ ux1); không có → màn kết cũ
    const cheer = s.accuracy >= 80 ? 'Great job!' : 'Good work. Keep going!';
    if (L.teacher && !CV) L.teacher.say(cheer, { rate: 1, voice: VOICE(L.who) });
    if (!L.demo && !L.xs) try { const k = 'lk.ux1.st', m = JSON.parse(ls.get(k) || '{}'), i = pathN(false); m[i] = s.accuracy >= 90 ? 3 : s.accuracy >= 70 ? 2 : 1; Object.keys(m).filter(x => +x < i - 60).forEach(x => delete m[x]); ls.set(k, JSON.stringify(m)); } catch (e) { /* bỏ qua */ } // sao thật của nút vừa xong (bản đồ ux1)
    if (!L.xs) ls.set(PKEY(L.demo), String(pathN(L.demo) + 1)); // truyện mở từ Hôm nay (?story=) không đẩy nút bản đồ
    ls.set('lk.lsn.acc', String(s.accuracy)); // nút kế tiếp thích nghi theo bài này (ux1)
    if (L.story && L.story.id) { const a = sDone(L.demo); if (!a.includes(L.story.id)) ls.set(SDKEY(L.demo), JSON.stringify(a.concat(L.story.id))); }
    if (L.story && !L.xs) ls.set(L.SK, String((parseInt(ls.get(L.SK) || '0', 10) || 0) + 1)); // truyện/radio kế tiếp lần sau // nút bản đồ xong
    try { if (window.Sfx) Sfx.win(); /* không pháo giấy: chuyển động tiết chế (chủ 28/10) */ } catch (e) { /* bỏ qua */ }
    let added = 0; const xp = Game.xpFor('set', { right: s.ok1, total: s.total, hints: L.hints || 0 }); // XP hiện cả ở bài thử (không ghi)
    if (!L.demo) {
      for (const r of res) {
        try {
          if (r.add) { const e = r.entry; await App.addWord({ word: e.word, pos: e.pos, ipa: e.ipa, ipaUS: e.ipaUS, vi: e.vi, def: e.def, ex: e.ex, sentences: e.sentences }, null, { silent: true }); added++; }
          const k = Core.keyOf(r.word), c = state.cards[k];
          if (c) { c.srs = Core.SRS.review(c.srs, r.grade); Core.SRS.log(c, r.grade); await Core.Cards.update(c); state.cards[k] = c; state.stats = await Core.Stats.logReview(false); } // mỗi từ chấm = 1 lượt ôn → vòng mục tiêu ngày/giờ học thói quen tính cả bài học (như trò chơi/thẻ)
        } catch (e) { /* một thẻ lỗi không làm hỏng màn kết */ }
      }
      try { await App.reward({ quizzes: 1, spoken: L.spoken, perfect: s.wrong.size ? 0 : 1, xp }); } catch (e) { /* bỏ qua */ }
    }
    // Xong bài thật → 'lexkite:lesson-done' (nhắc học mềm, mời cài app, mốc chuỗi nghe; không dùng practice-done để quảng cáo/lớp học không đọc nhầm). Tắt khẩn config rem_lsn='0'
    if (!L.demo && !/"rem_lsn":"0"/.test(ls.get('lk.cfg') || '')) setTimeout(() => dispatchEvent(new CustomEvent('lexkite:lesson-done', { detail: { acc: s.accuracy } })), 0);
    const weak = weak0(s);
    if (CV) return finishV2(s, xp, weak0(s), cheer);
    view.querySelector('#lsnBody').innerHTML = ''; if (L.v2) view.querySelector('#lsnBody').className = FLOW;
    $('#lsnBub').textContent = s.accuracy >= 80 ? t('Tuyệt vời!') : t('Làm tốt lắm, cứ tiếp tục nhé!');
    const lv = view.querySelector('#lsn'); if (lv) lv.classList.add('st-end'); // 🎨 màn hoàn thành = khoảnh khắc ăn mừng
    const w = L.who === 'carlos' ? 'carlos' : 'ama', mins = Math.max(1, Math.round((Date.now() - L.t0) / 60000));
    view.querySelector('#lsnBody').innerHTML = ST.lsnEnd({ face: ST.tFace(w, s.accuracy >= 80 ? 'cheer' : 'encourage', 'absolute inset-0 w-full h-full object-contain object-bottom'),
      title: t('Hoàn thành bài học!'), sub: s.accuracy >= 80 ? t('Tuyệt vời!') : t('Làm tốt lắm, cứ tiếp tục nhé!'),
      stats: [{ icon: 'bolt', val: '+' + xp + ' XP', label: 'XP', tone: 'gold' }, { icon: 'target', val: s.accuracy + '%', label: t('Tỉ lệ trả lời đúng'), tone: 'teal' }, { icon: 'local_fire_department', val: String(s.best), label: t('COMBO cao nhất'), tone: 'coral' }, { icon: 'timer', val: unitFmt(mins, 'minute'), label: t('Thời gian') }],
      learnedL: t('Bạn đã học:'), learned: (L.picks || []).map(p => p.card.word).join(' · '), weak: weak.join(', '), perfect: t('Không sai câu nào!'), again: t('Bài tiếp theo'), mapHref: `#/lesson${Q(L.demo)}`, mapL: t('Bản đồ bài học') });
    bar();
    $('#lsnAgain').onclick = againGo(L.xs, L.demo);
    $('#lsnAgain').focus();
  }
})();
