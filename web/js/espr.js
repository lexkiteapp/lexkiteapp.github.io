/* 🇪🇸🇫🇷🇧🇷 Luyện ngôn ngữ đích (#/practice/es?lv=A1|A2|B1 · #/practice/fr?lv=… · #/practice/pt?lv=A1…B2; MỘT engine, bảng TLC theo tl – french-course.md W2) – chia động từ + điền từ ngữ pháp, giải thích bằng ngôn ngữ người học.
 * Khung Stitch CÓ SẴN của bài học (lesson-question · feedback-correct/wrong · lesson-complete) – không CSS mới. Chấm gõ qua QE (qengine.js).
 * Dữ liệu tĩnh tải lười: cpack/es/dr.js (câu hỏi) + cpack/es/gx-<ngôn ngữ>.js (giải thích). Dựng bởi scripts/target/drill-pack.mjs (spanish-course.md W2b).
 * Vào bằng URL (không cần cờ es_course); lối vào ở Luyện tập chỉ hiện khi cờ bật. */
(function () {
  const { $, esc } = UI, App = window.App, view = App.view, N = 10, LV = ['A1', 'A2', 'B1'], LET = 'ABCD';
  // Bảng theo ngôn ngữ đích: gx = gói giải thích theo ngôn ngữ người học (khai ở app.js – đường dẫn nguyên văn để build-cpack đặt tên băm), G = biến toàn cục gói, data = gói câu hỏi (bundle), acc = nhắc thiếu dấu
  const TLC = {
    es: { gx: App.esGx, G: 'ESX', data: 'espr', day: 'esday', lv: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], get title() { return t('Luyện tiếng Tây Ban Nha'); }, acc: a => t('Cẩn thận dấu (tilde): {a}', { a }) },
    fr: { G: 'FRX', data: 'frpr', day: 'frday', lv: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], get title() { return t('Luyện tiếng Pháp'); }, acc: a => t('Cẩn thận dấu (é, è, ç…): {a}', { a }), gx: App.frGx },
    ja: { G: 'JAX', data: 'japr', day: 'jaday', get title() { return t('Luyện tiếng Nhật'); }, acc: () => '', gx: App.jaGx, lv: ['A1', 'A2', 'B1', 'B2', 'C1'] }, // N5→N1 (điểm N2 = B2, N1 = C1); chỉ điền từ (không bài chia)
    ko: { G: 'KOX', data: 'kopr', day: 'koday', get title() { return t('Luyện tiếng Hàn'); }, acc: () => '', gx: App.koGx, lv: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] }, // ko: gói packs/tl/ko/drill; chỉ điền từ (không bài chia, không xếp câu)
    zh: { G: 'ZHX', data: 'zhpr', get title() { return t('Luyện tiếng Trung'); }, acc: () => '', gx: App.zhGx, lv: ['A1', 'A2', 'B1', 'B2'] }, // zh: gói packs/tl/zh/drill; chỉ điền từ (không bài chia, không xếp câu – chữ không cách từ)
    fi: { G: 'FIX', data: 'fipr', get title() { return t('Luyện tiếng Phần Lan'); }, acc: () => '', gx: App.fiGx, lv: ['A1', 'A2', 'B1', 'B2'] }, // fi: gói packs/tl/fi/drill; chỉ điền từ
    pt: { G: 'PTX', data: 'ptpr', day: 'ptday', get title() { return t('Luyện tiếng Bồ Đào Nha'); }, acc: a => t('Cẩn thận dấu (ã, ç, é…): {a}', { a }), gx: App.ptGx, lv: ['A1', 'A2', 'B1', 'B2'] }, // pt-BR: gói có thêm B2
  };
  let TL = 'es'; const C = () => TLC[TL], LVS = () => C().lv || LV, GX = () => C().gx, KEY = () => 'lk.' + TL + '.lv';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* riêng tư */ } return null; };
  const noAcc = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let S = null, tpl = null;
  const lang = () => { const l = window.I18N && I18N.learnLang ? I18N.learnLang() : 'en'; return GX()[l] ? l : 'en'; };
  const gxFiles = l => [GX()[l]].concat((self.LK_GX2 || {})[TL] ? [self.LK_GX2[TL] + l + '.js'] : []); // gói gốc + gói cấp ngoài cpack (bundles.js)
  const X = () => (self[C().G] = self[C().G] || {});
  const speak = x => { try { UI.tts(x, window.Target ? Target.speechLang(TL) : 'es-419', 0.95); } catch (e) { /* không có giọng */ } };

  // Xếp câu (b, docs/TARGET-PARITY.md P1): câu điền từ đã điền đáp án → nghe + xếp thẻ; chỉ ngôn ngữ cách chữ bằng dấu cách (es/fr/pt), 4–10 thẻ
  const toks = s => s.split(/\s+/).filter(Boolean);
  const fullOf = it => it[2].replace('___', it[3]).replace(/\s*\([^)]*\)/, '').trim();
  const canBuild = it => it[0] === 'g' && !['ja', 'ko', 'zh'].includes(TL) && it[5] && (n => n >= 4 && n <= 10)(toks(fullOf(it)).length);
  const asBuild = (it, rnd) => { const f = fullOf(it), w = toks(f); let order = rnd(w.map((_, i) => i)); if (order.every((v, i) => v === i)) order = order.reverse(); return ['b', it[1], f, f, order.map(i => w[i]), it[5], w]; };
  // Từ mới của ngày (docs/TARGET-PARITY.md P2): wo.words = [{ w, g, ex }] (từ · nghĩa theo ngôn ngữ người học · câu ví dụ) → xen 'm' chọn nghĩa đúng và 'v' điền từ vào câu ví dụ (khi câu chứa đúng từ)
  const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function wordItems(wo) {
    const W = wo.words.filter(x => x && x.w && x.g), rnd = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    return rnd(W.map((x, k) => {
      const oth = rnd(W.filter(y => y.w !== x.w && y.g !== x.g)).filter((y, i, a) => a.findIndex(z => z.g === y.g || z.w === y.w) === i).slice(0, 3); // hai từ cùng nghĩa trong ngày → không hai ô giống nhau
      if (oth.length < 2) return null;
      const m = x.ex && new RegExp('(^|[^\\p{L}])' + reEsc(x.w) + '(?![\\p{L}])', 'u').exec(x.ex); // đúng chữ hoa/thường: đáp án không lộ vì viết hoa đầu câu
      if (m && k % 2) return ['v', '', x.ex.slice(0, m.index + m[1].length) + '___' + x.ex.slice(m.index + m[0].length), x.w, rnd([x.w].concat(oth.map(y => y.w))), x.g];
      return ['m', '', x.w, x.g, rnd([x.g].concat(oth.map(y => y.g))), x.w];
    }).filter(Boolean));
  }
  // Chọn N câu của cấp: xen điền từ (g), xếp câu (b) và chia động từ (c), mỗi điểm ngữ pháp tối đa 2 câu.
  // Thích ứng giữa các ngày (LEARN-UX-GAP #7, SkillAcc theo ngôn ngữ đích; tắt: localStorage vb.noSkillAcc=1 → 'ok' = như cũ):
  // gõ yếu ('ease') → chia động từ mỗi 4 câu + chỉ 1 câu xếp; gõ + chọn đều vững ('push') → chia động từ mỗi 2 câu.
  function pick(lv, only) {
    const adv = window.SkillAcc ? SkillAcc.advice(TL) : 'ok', cp = adv === 'ease' ? 4 : adv === 'push' ? 2 : 3;
    const all = X().dr[lv].filter(i => !only || i[1] === only), rnd = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    const g = rnd(all.filter(i => i[0] === 'g')), c = rnd(all.filter(i => i[0] === 'c')), per = {}, out = [];
    for (let k = 0; out.length < Math.min(N, all.length) && (g.length || c.length); k++) {
      const it = (k % cp === cp - 1 && c.length ? c : g.length ? g : c).shift(); if (!it) continue;
      if ((per[it[1]] = (per[it[1]] || 0) + 1) > (only ? 99 : 2)) continue;
      out.push(it[0] === 'g' ? (out.length % 3 === 1 && adv !== 'ease' && canBuild(it) ? asBuild(it, rnd) : it.map((v, j) => (j === 4 ? rnd(v) : v))) : it); // dữ liệu lưu đáp án đúng đứng đầu → trộn phương án mỗi lượt; câu thứ 2, 5, 8 → xếp câu
    }
    if (!out.some(i => i[0] === 'b')) { // các lượt 2, 5, 8 rơi đúng câu không xếp được → đổi một câu điền từ để phiên luôn có xếp câu
      const alt = all.find(canBuild), at = out.findIndex(i => i[0] === 'g' && canBuild(i)), k = at >= 0 ? at : out.findIndex(i => i[0] === 'g' && alt && i[1] === alt[1]), j = k >= 0 ? k : out.findIndex(i => i[0] === 'g');
      if (j >= 0 && (at >= 0 || alt)) out[j] = asBuild(at >= 0 ? out[j] : alt, rnd);
    }
    return out;
  }
  const gx = pid => { const at = l => ((X().gx || {})[l] || {})[pid] || ((X().gx2 || {})[l] || {})[pid], r = at(lang()) || at('en'); return r ? { t: r[0], x: r[1] } : { t: '', x: '' }; };
  const split = s => { const i = s.indexOf('___'); return [s.slice(0, i), s.slice(i + 3)]; };

  App.espr = async function (arg, pid, tl, wo) { // wo: luyện từ mới của ngày (cpack/es-app/day-ui.js) – { words, lang, back, done } // gọi từ #/practice/<tl>?lv=A1&p=<điểm ngữ pháp> (study.js MODES.es / MODES.fr)
    TL = TLC[tl] ? tl : 'es';
    const lv = LVS().includes(arg) ? arg : LVS().includes(ls(KEY())) ? ls(KEY()) : 'A1';
    ls(KEY(), lv); const tok = App.routeToken();
    view.innerHTML = UI.skelPage(t('Đang tải…')); // hiện ngay khi gói còn đang về (mạng chậm)
    try { await Promise.all([App.need('espr'), App.need(C().data), ...gxFiles(lang()).concat(lang() === 'en' ? [] : gxFiles('en')).map(f => App.loadScript(f))]); } catch (e) { if (App.routeStale(tok)) return; view.innerHTML = `<div class="card">${esc(t('Không tải được bài. Kiểm tra mạng rồi thử lại.'))}</div>`; return; }
    if (App.routeStale(tok)) return; // đã sang trang khác trong lúc nạp gói → không vẽ đè
    if (!(window.ST2 && ST2['lesson-question'] && ST2['feedback-correct'] && ST2['feedback-wrong'] && ST2['lesson-complete'] && window.QE && X().dr && X().dr[lv])) { view.innerHTML = `<div class="card">${esc(t('Không tải được bài. Kiểm tra mạng rồi thử lại.'))}</div>`; return; } // thiếu khung/dữ liệu (gói chưa về): báo, không ném lỗi
    const items = wo && wo.words ? wordItems(wo) : pick(lv, pid);
    if (!items.length) { view.innerHTML = `<div class="card">${esc(t('Chưa có bài cho mục này.'))}</div>`; return; }
    S = { tl: TL, lv, items, i: 0, ok: 0, first: 0, t0: Date.now(), best: 0, run: 0, wo: wo && wo.words ? wo : null }; tpl = null;
    if (pid && !S.wo && (gx(pid).t || gx(pid).x)) intro(pid); else ask();
  };

  // Thẻ ghi nhớ trước bài (docs/TARGET-PARITY.md P1, như bước "Hình dung" của ngữ pháp tiếng Anh): quy tắc + câu ví dụ có nghe, rồi mới làm bài – trong khung lesson-question sẵn có
  function intro(pid) {
    const g = gx(pid), ex = [...new Map(X().dr[S.lv].filter(i => i[1] === pid && i[0] === 'g').map(i => [fullOf(i), i[5] || ''])).entries()].slice(0, 3);
    frame({ close: '#/practice', title: C().title, pct: 0, combo: '', chip: S.lv + (g.t ? ' · ' + g.t : ''), play: t('Nghe lại'), who: '', teacher: '', slow: '', opts: ['off', 'on', 'off', 'off'].map((v, i) => ({ v, o: '', k: LET[i], t: '' })) });
    $('#lsnBub').innerHTML = `${ST.lsnTag(t('Mẹo nhớ:'), true)}${ST.lsnSent(esc(g.t))}<p class="m-0 mt-2 font-body-md text-body-md text-on-surface-variant" dir="auto" lang="${lang()}">${esc(g.x)}</p>`;
    const body = $('#lsnBody'); body.className = 'flex flex-col gap-2 mb-[1rem]';
    body.innerHTML = ex.length ? `<div class="${ST.XP}"><b>${esc(t('Ví dụ:'))}</b></div>` + ex.map(([s2, tr], k) => `<button type="button" class="lsn-exs flex items-start gap-2 w-full text-start p-3 rounded-xl bg-surface-container-high lt:bg-surface-container text-on-surface" data-k="${k}"><span class="material-symbols-outlined text-secondary" aria-hidden="true">volume_up</span><span><span class="block font-body-lg text-body-lg" lang="${TL}">${esc(s2)}</span>${tr ? `<span class="block text-[13px] opacity-90" lang="en">${esc(tr)}</span>` : ''}</span></button>`).join('') : '';
    body.querySelectorAll('.lsn-exs').forEach(b => { b.onclick = () => speak(ex[+b.dataset.k][0]); });
    ['#lsnPlay', '#lsnSlow', '.lsn-skipb', '#lsnRep'].forEach(q => { const x = $(q); if (x) x.hidden = true; });
    const chk = $('#lsnCheck'); chk.disabled = false; const lb = chk.querySelector('span:last-child'); if (lb) lb.textContent = t('Bắt đầu'); chk.onclick = () => { const r = $('#lsnRep'); if (r) r.hidden = false; ask(); };
    if (ex[0]) setTimeout(() => speak(ex[0][0]), 300);
  }

  function ask() {
    const it = S.items[S.i], typed = it[0] === 'c', g = gx(it[1]);
    S.pick = null; S.checked = false; S.tiles = []; if (S.arrange) { S.arrange.destroy(); S.arrange = null; }
    const d = { close: '#/practice', title: C().title, pct: Math.round(S.i / S.items.length * 100), combo: '', chip: S.lv + (g.t ? ' · ' + g.t : ''), play: t('Nghe lại'), who: '', teacher: '', slow: '',
      opts: ['off', 'on', 'off', 'off'].map((v, i) => ({ v, o: '', k: LET[i], t: '' })) };
    const body = frame(d);
    if (it[0] === 'b') return askBuild(it, body);
    if (it[0] === 'm') return askMean(it);
    const [a, b] = split(it[2]), kind = typed ? t('Chia động từ') : t('Điền từ còn thiếu');
    $('#lsnBub').innerHTML = `${ST.lsnTag(kind, false)}${ST.lsnSent(esc(a) + ST.GAP + esc(b))}${typed ? ST.lsnSub(it[4], TL) : it[0] === 'v' ? ST.lsnSub(it[5], S.wo.lang) : ''}`;
    $('#lsnPlay').hidden = true; const sl = $('#lsnSlow'); if (sl) sl.hidden = true; const sk = $('.lsn-skipb'); if (sk) sk.hidden = true;
    const chk = $('#lsnCheck'); chk.disabled = true; chk.onclick = check;
    if (typed) {
      body.className = 'flex flex-col gap-3 mb-[1rem]'; body.innerHTML = ST.lsnIn(t('Câu trả lời của bạn'));
      const inp = $('#lsnIn'); inp.lang = TL; inp.oninput = () => { chk.disabled = !inp.value.trim(); }; inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) check(); }; setTimeout(() => inp.focus(), 50);
    } else paint(it);
    $('#lsnRep').onclick = () => window.open('#/report/new', '_blank');
  }
  // Chọn nghĩa đúng (từ mới của ngày): nghe + đọc từ, chọn nghĩa theo ngôn ngữ người học
  function askMean(it) {
    $('#lsnBub').innerHTML = `${ST.lsnTag(t('Chọn nghĩa đúng'), false)}${ST.lsnSent(`<span lang="${TL}">${esc(it[2])}</span>`)}`;
    const pl = $('#lsnPlay'); if (pl) { pl.hidden = false; pl.onclick = () => speak(it[2]); } const sl = $('#lsnSlow'); if (sl) sl.hidden = true; const sk = $('.lsn-skipb'); if (sk) sk.hidden = true;
    const chk = $('#lsnCheck'); chk.disabled = true; chk.onclick = check; $('#lsnRep').onclick = () => window.open('#/report/new', '_blank');
    paint(it); setTimeout(() => speak(it[2]), 250);
  }
  // Xếp câu: thẻ + word-arrange.js dùng chung với bài học tiếng Anh (ST.lsnBuild/lsnTile, kéo-thả, bàn phím, aria-live)
  function askBuild(it, body) {
    $('#lsnBub').innerHTML = `${ST.lsnTag(t('Nghe rồi xếp thành câu'), false)}${ST.lsnSub(it[5], 'en')}`;
    const pl = $('#lsnPlay'); if (pl) { pl.hidden = false; pl.onclick = () => speak(it[3]); } const sl = $('#lsnSlow'); if (sl) sl.hidden = true; const sk = $('.lsn-skipb'); if (sk) sk.hidden = true;
    body.className = 'flex flex-col gap-3 mb-[1rem]'; body.innerHTML = ST.lsnBuild(it[4]);
    const ans = $('#lsnAns'), bank = $('#lsnBank'), chk = $('#lsnCheck'), need = it[4].length; ans.lang = TL; bank.lang = TL; ans.setAttribute('aria-label', t('Câu trả lời của bạn'));
    const draw = () => { ans.innerHTML = S.tiles.map(i => ST.lsnTile(it[4][i], `data-a="${i}"`)).join('') + '<span class="lsn-slot" aria-hidden="true"></span>'.repeat(Math.max(0, need - S.tiles.length)); chk.disabled = S.tiles.length < need; const lb = chk.querySelector('span:last-child'); if (lb) lb.textContent = chk.disabled ? t('Còn {n} từ', { n: need - S.tiles.length }) : t('Kiểm tra đáp án'); };
    S.arrange = window.WordArrange ? WordArrange.bind({ ans, bank, get: () => S.tiles, set: o => { S.tiles = o; }, draw, locked: () => S.checked, word: i => it[4][i], t, onPlace: () => { if (window.Sfx) Sfx.pop(); } }) : null;
    draw(); chk.onclick = check; $('#lsnRep').onclick = () => window.open('#/report/new', '_blank');
    setTimeout(() => speak(it[3]), 250);
  }
  // Khung câu hỏi Stitch (lesson-question) + lấy mẫu nút phương án; dùng chung với cpack/es-app/pron-ui.js qua App.esQ
  function frame(d) {
    const root = ST2.mount(view, 'lesson-question', d, null); root.id = 'lsn'; root.classList.add('lsn-v2');
    const body = $('#lsnBody'); tpl = { off: body.children[0], on: body.children[1] }; body.textContent = '';
    const f = $('#lsnFill'); if (f) f.style.width = d.pct + '%'; const pc = $('#lsnPct'); if (pc) pc.textContent = d.pct + '%';
    return body;
  }
  // Vẽ lại các nút phương án (pick = đang chọn; onPick(o) khi bấm; locked() = đã chấm thì không đổi)
  function opts(list, pick, onPick, locked, lng) { // lng = lang của phương án (mặc định es – pron-ui/exam-ui es gọi không truyền)
    const body = $('#lsnBody'); body.textContent = '';
    list.forEach((o, i) => {
      const n = tpl[pick === o ? 'on' : 'off'].cloneNode(true); n.removeAttribute('id'); n.dataset.o = o; n.lang = lng || 'es';
      n.querySelector(':scope > div > span').textContent = LET[i]; n.querySelector(':scope > span').textContent = o;
      n.onclick = () => { if (locked && locked()) return; onPick(o); const nb = body.children[i]; if (nb) nb.focus({ preventScroll: true }); };
      body.appendChild(n);
    });
    if (list.length % 2 && getComputedStyle(body).gridTemplateColumns.split(' ').length === 2) body.lastChild.style.gridColumn = '1 / -1'; // số lẻ phương án trong lưới 2 cột: ô cuối trải hết hàng (không để trống 1 ô)
    kbBody = body; kbPick = pick; if (!kbOn) { kbOn = 1; document.addEventListener('keydown', kb); }
  }
  // ⌨️ Bàn phím như bài tiếng Anh (lesson/ui.js keyH): 1–9 chọn phương án · Enter = Kiểm tra (kể cả khi đang đứng trên phương án vừa chọn) · Enter ở tấm phản hồi = Tiếp tục.
  // Một bộ nghe cho cả bài ngày, phát âm, đề thi (cùng opts); câu khác vẽ #lsnBody mới → kbBody rời DOM → bộ nghe không làm gì.
  let kbBody = null, kbPick, kbOn = 0;
  function kb(e) {
    const tg = e.target.closest ? e.target : document.body;
    if (!kbBody || !kbBody.isConnected || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || tg.closest('input,textarea,select')) return;
    const chk = $('#lsnCheck'), nx = $('#lsnFoot:not([hidden]) #lsnNext');
    if (/^[1-9]$/.test(e.key) && !nx) { const o = kbBody.querySelectorAll('[data-o]')[e.key - 1]; if (o && !o.disabled) { e.preventDefault(); o.click(); } return; }
    if (e.key !== 'Enter') return;
    if (nx) { if (!tg.closest('button,a')) { e.preventDefault(); nx.click(); } return; }
    if (chk && !chk.disabled && chk.offsetParent && (!tg.closest('button,a') || (tg.closest('[data-o]') || {}).dataset?.o === kbPick)) { e.preventDefault(); chk.click(); }
  }
  App.esQ = { frame, opts };
  function paint(it) {
    opts(it[4], S.pick, o => { S.pick = o; $('#lsnCheck').disabled = false; paint(it); }, () => S.checked, it[0] === 'm' ? S.wo.lang : S.tl);
    const g = $('#lsnGap'); if (g && S.pick) g.textContent = S.pick;
  }

  // Tấm phản hồi Stitch dưới câu hỏi (dùng chung với cpack/es-app/pron-ui.js qua App.esFoot): dd = trường của feedback-correct/wrong, tr = dòng phụ (tùy chọn), next = bấm Tiếp tục
  function foot(ok, dd, tr, next) {
    const K = ok ? 'feedback-correct' : 'feedback-wrong', qf = view.querySelector('.lsn-qfoot');
    let f = $('#lsnFoot'); if (!f) { f = document.createElement('div'); f.id = 'lsnFoot'; }
    if (qf) { qf.hidden = true; qf.after(f); }
    f.hidden = false; f.className = 'lsn-fv2 ' + (ok ? 'ok' : 'bad');
    const o2 = ST2[K](dd); f.innerHTML = `<div class="v2s-${K}">${o2.main}</div>`;
    f.querySelectorAll('.lsn-dict,.lsn-whyrow').forEach(x => x.remove()); const xp = f.querySelector('.lsn-xpp'); if (xp) xp.hidden = true; const an = f.querySelector('.lsn-ans'); if (an && ok) an.hidden = true;
    if (tr) (f.querySelector('.lsn-fb') || f).insertAdjacentHTML('afterbegin', tr); // dòng phụ (bản dịch câu) nằm TRONG tấm phản hồi, không lạc ra trên tấm
    view.querySelectorAll('.lsn-fq').forEach(x => x.remove());
    $('#lsnNext').onclick = next; $('#lsnNext').focus({ preventScroll: true });
    f.scrollIntoView({ block: 'end', behavior: 'auto' });
  }
  App.esFoot = foot;
  // Đánh dấu phương án sau khi chấm – cùng lớp/biểu tượng với bài học tiếng Anh (lesson/ui.js v2optMark): đúng = viền teal + ✓, chọn sai = viền đỏ + ✕, còn lại mờ; ô trống trong câu = viên teal/đỏ
  const OPT_OK = 'lt:!bg-[#E8F5F3] lt:!border-[#0D6964] lt:![box-shadow:0_4px_0_0_#0D6964] dk:!bg-[#163632] dk:!border-[#2BA39A] dk:![box-shadow:0_4px_0_0_#0f4f49]';
  const OPT_BAD = 'lt:!bg-[#FFEEE4] lt:!border-[#ba1a1a] lt:![box-shadow:0_4px_0_0_#ba1a1a] dk:!border-[#F2553B] dk:![box-shadow:0_4px_0_0_#9B1E0A]';
  const GAP_OK = 'lt:bg-[#0D6964]/15 lt:text-[#0D6964] border lt:border-[#0D6964]/30 dk:bg-[#2BA39A]/20 dk:text-[#4FD1C5] dk:border-[#2BA39A]/40';
  const GAP_BAD = 'lt:bg-[#ffdad6] lt:text-[#ba1a1a] lt:shadow-[0_2px_0_0_#ba1a1a] dk:bg-[#3B1510] dk:text-[#F2553B] border border-transparent dk:border-[#F2553B]/50 dk:shadow-[0_2px_0_0_#9B1E0A]';
  function markOpts(ans, given, ok) {
    $('#lsnBody').querySelectorAll('[data-o]').forEach(b => {
      const good = b.dataset.o === ans, bad = !ok && b.dataset.o === String(given) && !good;
      if (!good && !bad) { b.classList.add('opacity-60'); return; }
      b.classList.add(...(good ? OPT_OK : OPT_BAD).split(' ')); b.dataset.res = good ? 'ok' : 'bad';
      b.querySelectorAll('.material-symbols-outlined,.material-symbols-rounded').forEach(x => { const p = x.parentElement; (p !== b && !p.textContent.replace(x.textContent, '').trim() ? p : x).remove(); }); // bỏ dấu ✓ "đang chọn" của mẫu
      (b.querySelector(':scope > div') || b).insertAdjacentHTML('beforeend', `<span class="material-symbols-outlined text-[20px] ${good ? 'lt:text-[#0D6964] dk:text-[#2BA39A]' : 'lt:text-[#ba1a1a] dk:text-[#F2553B]'}" style="font-variation-settings:'FILL' 1" aria-hidden="true">${good ? 'check_circle' : 'cancel'}</span>`);
    });
    const gap = $('#lsnGap'); if (gap) gap.className = 'lsn-gap inline-block px-2.5 py-0.5 rounded-lg font-bold ' + (ok ? GAP_OK : GAP_BAD);
  }

  function check() {
    if (S.checked) return; const it = S.items[S.i], typed = it[0] === 'c', build = it[0] === 'b', ans = it[3];
    let ok, note = '', given = build ? S.tiles.map(i => it[4][i]).join(' ') : typed ? ($('#lsnIn') || {}).value || '' : S.pick;
    if (build) ok = given === ans; // thẻ = đúng các chữ của câu → so nguyên văn
    else if (typed) {
      ok = QE.gradeGap({ a: [ans], tl: 1 }, 0, given).ok;
      if (!ok && noAcc(given).trim() === noAcc(ans)) { ok = true; note = C().acc(ans); }
    } else ok = given === ans;
    if (window.SkillAcc && !S.wo) SkillAcc.rec(typed || build ? 'type' : 'mcq', ok, 0, TL); // năng lực theo ngôn ngữ đích cho phiên kế (pick)
    S.checked = true; S.last = given; S.run = ok ? S.run + 1 : 0; S.best = Math.max(S.best, S.run); if (ok) { S.ok++; S.first++; } else if (S.wo) (S.miss = S.miss || []).push(it[0] === 'm' ? it[2] : it[3]); // không làm lại câu trong phiên → đúng lần đầu = đúng (trước đây first luôn 0: màn kết hiện "0/N")
    document.querySelectorAll('#lsnBody button, #lsnIn').forEach(x => { x.disabled = true; });
    try { if (window.Sfx) { (ok ? Sfx.correct : Sfx.wrong)(); Sfx.verdict(ok, ans); } } catch (e) { /* bỏ qua */ } // âm + aria-live đúng/sai
    const mean = it[0] === 'm', full = build ? ans : mean ? it[2] : it[2].replace('___', ans).replace(/\s*\([^)]*\)/, '');
    const g = gx(it[1]);
    const word = mean || it[0] === 'v', wd = mean ? it[2] : it[3], wg = mean ? it[3] : it[5]; // câu từ mới của ngày: từ · nghĩa (+ câu ví dụ đủ) thay cho phần "vì sao" ngữ pháp
    const why = (g.t || g.x) ? `<div class="lsn-fb flex flex-col gap-[0.5rem]"><div class="${ST.XP}" dir="auto" lang="${lang()}"><b>${esc(g.t)}</b><br>${esc(g.x)}</div></div>`
      : word && wg ? `<div class="lsn-fb flex flex-col gap-[0.5rem]"><div class="${ST.XP}" dir="auto"><b lang="${TL}">${esc(wd)}</b> = <span lang="${S.wo.lang}">${esc(wg)}</span>${mean ? '' : `<br><span lang="${TL}">${esc(full)}</span>`}</div></div>` : '';
    const tr = !typed && !build && !word && it[5] ? `<span class="text-[13px] opacity-90" lang="${mean ? TL : it[0] === 'v' ? S.wo.lang : 'en'}">${esc(it[5])}</span>` : '';
    const dd = { head: ok ? t('Tuyệt!') : t('Chưa đúng'), xp: '', answer: ok ? '' : ans, tlabel: '', word: '', ipa: '', mean: '', a1: '', a2: '', acc1: '', acc2: '', url1: '', url2: '', ar1: '', ar2: '', say: '',
      qkind: build ? t('Nghe rồi xếp thành câu') : typed ? t('Chia động từ') : mean ? t('Chọn nghĩa đúng') : t('Điền từ còn thiếu'), qpre: build || mean ? '' : split(it[2])[0], qpick: ok ? ans : String(given), qpost: build || mean ? '' : split(it[2])[1], extra: note ? `<span class="text-[13px]">${esc(note)}</span>` : '', boxes: why };
    foot(ok, dd, tr, next);
    markOpts(ans, given, ok);
    if (build) { const bk = $('#lsnBank'); if (bk) bk.style.display = 'none'; }
    if (!typed || ok) setTimeout(() => speak(full), 150);
  }

  function next() {
    const f = $('#lsnFoot'); if (f) f.remove();
    if (++S.i < S.items.length) return ask();
    finish();
  }
  const finish = () => S.wo ? (Promise.resolve().then(() => S.wo.done && S.wo.done(S.ok, S.items.length)).catch(() => {}), end({ tl: S.tl, n: S.items.length, ok: S.ok, first: S.first, best: S.best, chip: S.lv, rev: t('Tiếp tục'), revHref: S.wo.back, again: S.wo.next || (() => App.espr(S.lv, undefined, S.tl, S.wo)), againL: t('Tiếp tục'), noRev: !!S.wo.next, wl: S.wo.words.map(x => ({ card: { word: x.w } })), weak: S.miss || [] })) : end({ tl: S.tl, n: S.items.length, ok: S.ok, first: S.first, best: S.best, chip: S.lv, rev: t('Cấp {l}', { l: nx() }), revHref: '#/practice/' + S.tl + '?lv=' + nx(), again: () => App.espr(S.lv, undefined, S.tl) });
  const nx = () => LVS()[(LVS().indexOf(S.lv) + 1) % LVS().length];
  // Màn kết Stitch (lesson-complete) dùng chung với cpack/es-app/pron-ui.js qua App.esEnd: o = { n, ok, first, best, chip, title, rev, revHref, again }
  async function end(o) {
    const ot = TLC[o.tl] ? o.tl : 'es', oc = TLC[ot]; // o.tl: phiên espr truyền; pron-ui/exam-ui es không truyền → es
    try { if (oc.day && sessionStorage.getItem('lk.' + ot + '.dayctx')) App.need(oc.day).then(() => App.esDayMark('gp', ot)); } catch (e) { /* bỏ qua */ } // lộ trình ngày TBN: bài ngữ pháp/phát âm xong → đánh dấu bước (cpack/es-app/day-ui.js)
    const n = o.n, acc = Math.round(o.ok / n * 100), xp = Game.xpFor('set', { right: o.ok, total: n });
    try { await App.reward({ quizzes: 1, perfect: o.ok === n ? 1 : 0, xp }); } catch (e) { /* bỏ qua */ }
    try { for (let i = 0; i < n; i++) App.state.stats = await Core.Stats.logReview(false); } catch (e) { /* bỏ qua */ } // mỗi câu = 1 lượt → mục tiêu ngày tính cả bài ngữ pháp/phát âm đích (như bài học EN)
    const run = App.streak ? App.streak() : 0;
    const d = { close: '#/practice', mapL: t('Làm lại'), title: o.title || oc.title, chip: o.chip, acc: acc + '%', xpL: '+' + xp + ' XP', combo: String(o.best), first: o.first + '/' + n, mins: '', nwords: '', streakT: t('Chuỗi hiện tại') + ': ' + run, weekN: '', streak: String(run),
      off1: Math.round(201.06 * (1 - acc / 100) * 100) / 100, off2: Math.round(144.51 * (1 - o.first / Math.max(1, n)) * 100) / 100,
      sub: acc >= 80 ? t('Tuyệt vời!') : t('Làm tốt lắm, cứ tiếp tục nhé!'), learned: ' ', wl: o.wl || [],
      more: (o.weak || []).length ? `<span class="flex flex-wrap items-center gap-1 mt-1 text-[15px] leading-5 font-medium lt:text-[#0F3D3E] dk:text-[#EEF6F7]"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">edit_note</span>${esc(t('Cần ôn lại:'))} <span lang="${ot}">${esc(o.weak.join(', '))}</span></span>` : '',
      rev: o.rev, revHref: o.revHref, revIcon: 'arrow_forward' };
    const root = ST2.mount(view, 'lesson-complete', d, null); root.id = 'lsn'; root.classList.add('lsn-v2', 'lsn-end', 'st-end');
    root.querySelectorAll('.lsn-tiles > div:nth-child(n+3), .lsn-week > div:nth-child(2)').forEach(x => { x.hidden = true; }); // bài ngữ pháp/phát âm: không có đồng hồ, không có danh sách từ, chưa có chấm tuần thật → ẩn (không vẽ số giả)
    try { const tc = root.querySelector('#lsnTch'); if (tc && window.Chars) tc.innerHTML = ST.tStill('ama', acc >= 80 ? 'cheer' : 'talk', 'absolute inset-x-0 bottom-0 mx-auto'); } catch (e) { /* không có nhân vật: thẻ vẫn có lời khen */ } // Ama trong thẻ như màn kết tiếng Anh (không còn khung trống)
    root.querySelectorAll('.lsn-learned [data-say]').forEach(b => { b.lang = ot; b.onclick = () => speak(b.dataset.say); }); // từ vừa học: chạm để nghe (giọng ngôn ngữ đích)
    if (o.againL) { const sp = root.querySelector('#lsnAgain > span'); if (sp && sp.firstChild) sp.firstChild.nodeValue = ' ' + o.againL + ' '; }
    if (o.noRev) { const rv = root.querySelector('#lsnAgain + a'); if (rv) rv.hidden = true; } // một hành động chính, không hai nút cùng nghĩa
    try { if (window.Sfx) Sfx.win(); } catch (e) { /* bỏ qua */ }
    $('#lsnAgain').onclick = o.again; $('#lsnAgain').focus({ preventScroll: true });
  }
  App.esEnd = end;
})();
