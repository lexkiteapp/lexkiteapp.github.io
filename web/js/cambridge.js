/* Cambridge English A2 Key → C2 Proficiency (#/cambridge): danh sách đề theo cấp + phòng thi 3 bài (Reading & Writing · Listening · Speaking).
 * Dữ liệu: cpack/cambridge/<cấp>/t<N>.js (self.CAMBRIDGE) + cpack/cambridge/rubric.js (tiêu chí tự diễn đạt). Định dạng: docs/specs/cambridge.md.
 * Không CSS riêng: dùng khung câu hỏi QE (qengine.js, .lq-*), ChoiceKit, trình phát nghe (listening.js), ghi âm UI.recognize, chấm AI tùy chọn (ai.js), css/exam.css.
 * Mỗi đề có phần SẢN SINH: viết (đếm từ, kiểm ý bắt buộc, từ nối, bài mẫu, tiêu chí) và nói (nghe câu hỏi, trả lời, bản ghi, độ dài, lý do, câu mẫu). */
(function () {
  const { $, $$, esc } = UI;
  const App = window.App, { state, routes } = App, view = App.view;
  const LEVELS = [['a2', 'A2 Key'], ['b1', 'B1 Preliminary'], ['b2', 'B2 First'], ['c1', 'C1 Advanced'], ['c2', 'C2 Proficiency']];
  const SPKN = { interview: 'Interview', 'long-turn': 'Long turn', collaborative: 'Collaborative task', discussion: 'Discussion' };
  const WR = new Set(['email', 'story', 'article', 'essay', 'report', 'review', 'letter', 'proposal']); // phần viết sản sinh
  const PAPERS = { rw: ['📖', 'Reading & Writing'], listening: ['🎧', 'Listening'], speaking: ['🗣️', 'Speaking'] };
  const PN = nm => ({ 'Reading & Writing': `${t('Đọc hiểu')} & ${t('Viết')}`, Listening: t('Nghe hiểu'), Speaking: t('Nói') })[nm] || nm; // nhãn phần thi theo ngôn ngữ giao diện (khóa đã có bản dịch 13 ngôn ngữ)
  const tests = () => self.CAMBRIDGE || [];
  const rub = l => (self.CAMBRIDGE_RUBRIC || {})[l] || { writing: [], speaking: [], linkers: [] };
  const best = () => ((state.game || {}).camBest = (state.game || {}).camBest || {});
  const wc = s => (String(s || '').match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  const low = s => ' ' + String(s || '').toLowerCase().replace(/[’]/g, "'") + ' ';
  // Kiểm ý: mỗi ý bắt buộc = 1 nhóm từ khóa, đạt khi bài có ít nhất 1 từ của nhóm (tự kiểm nhanh, không thay giám khảo)
  const pointHits = (text, checks) => (checks || []).map(g => g.some(w => low(text).includes(w.toLowerCase())));
  const linkersUsed = (text, L) => (L || []).filter(w => new RegExp(`\\b${w}\\b`, 'i').test(text));
  App.cambridge = { wc, pointHits, linkersUsed, build: (T, p) => build(T, p) };
  const passage = tx => (Array.isArray(tx) ? tx : String(tx || '').split('\n')).map(p => `<p style="margin:.35rem 0;white-space:pre-wrap">${esc(p).replace(/\((\d{1,2})\)/g, '<b class="qn">$1</b>')}</p>`).join('');
  const QTYPE = {
    'cross-text': 'mcq',
    'gap': 'form',
    'gapped-text': 'match',
    'matching': 'match',
    'mcq': 'mcq',
    'mcq-gap': 'mcq',
    'mcq-picture': 'mcq',
    'open-gap': 'form',
    'sentence': 'form',
    'transformation': 'form',
    'word-formation': 'form',
  };
  // Nhóm câu theo định dạng QE (qengine.js) – chấm, đánh dấu và "xem chỗ có đáp án" dùng chung với IELTS/TOEIC/TOEFL
  // Viết lại câu: số từ tối đa theo đúng đề (B2 2–5 · C1 3–6 · C2 3–8)
  const trMax = p => ({ six: 6, seven: 7, eight: 8 })[(/between \w+ and (\w+) words/i.exec(p.instr || '') || [])[1]] || 5;
  const groupOf = (p, items) => {
    const type = QTYPE[p.type];
    if (type === 'match') return { type, options: p.texts ? p.texts.map(x => `${x.code} ${x.title}`) : p.options, items };
    if (type === 'form') return { type, limit: ({ 'open-gap': 1, 'word-formation': 1, transformation: trMax(p) })[p.type] || 3, items: items.map(it => ({ ...it, text: it.text || `(${it.n}) ___` })) };
    return { type, items: items.map(it => ({ ...it, q: it.q || `(${it.n})`, options: it.pics ? it.options.map((o, k) => `${it.pics[k]} ${o}`) : it.options })) };
  };
  const head = (title, sub) => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div></div>`;

  // ---------- Danh sách đề ----------
  routes.cambridge = function (id, query) {
    if (id && tests().some(x => x.id === id)) return paper(tests().find(x => x.id === id), (query && query.get && query.get('p')) || 'rw');
    const b = best();
    view.innerHTML = head('🎓 Cambridge English', t('Đề tự biên soạn đúng định dạng Cambridge từ A2 Key đến C2 Proficiency: Đọc & Viết, Nghe, Nói – có lời giải, bài mẫu và tiêu chí chấm.'))
      + LEVELS.map(([l, name]) => { const xs = tests().filter(x => x.level === l).sort((a, c) => a.n - c.n); return `<h2 style="margin-top:1.2rem">${esc(name)}</h2>`
        + (xs.length ? `<div class="grid auto">${xs.map(x => `<div class="card"><span class="chip">${l.toUpperCase()}</span> <b>${esc(x.title)}</b>
          <div class="row" style="margin-top:.6rem;flex-wrap:wrap">${Object.entries(PAPERS).map(([k, [ic, nm]]) => `<a class="btn sm" href="#/cambridge/${x.id}?p=${k}">${ic} ${PN(nm)}${b[x.id + ':' + k] != null ? ` · ${b[x.id + ':' + k]}%` : ''}</a>`).join('')}</div></div>`).join('')}</div>`
          : `<div class="card empty-note"><p class="muted" style="margin:0">${t('Đang soạn đề cho cấp này.')}</p></div>`); }).join('')
      + `<p class="tiny muted" style="margin-top:1rem">${t('Điểm trong ứng dụng là tỉ lệ câu đúng để tự theo dõi, không phải điểm Cambridge English Scale chính thức.')}</p>`;
  };

  // ---------- Phòng thi ----------
  function paper(T, p) {
    if (!PAPERS[p]) p = 'rw';
    const tabs = `<div class="tabs" role="tablist" style="margin-bottom:.8rem">${Object.entries(PAPERS).map(([k, [ic, nm]]) => `<a role="tab" aria-selected="${k === p}" class="${k === p ? 'on' : ''}" href="#/cambridge/${T.id}?p=${k}">${ic} ${PN(nm)}</a>`).join('')}</div>`;
    view.innerHTML = head(`🎓 ${esc(T.title)}`, `<a href="#/cambridge" style="display:inline-block;padding:13px 0;margin:-6px 0">← Cambridge English</a>`) + tabs + '<div id="camBody"></div>';
    const body = $('#camBody');
    tabsIntoView();
    if (p === 'speaking') return speaking(T, body);
    const { P, groups, html } = build(T, p);
    body.innerHTML = html
      + `<div class="row" style="margin-top:1rem"><button class="btn primary" id="camSub">✅ ${t('Nộp bài & xem giải thích')}</button></div><div id="camRes" style="margin-top:1rem"></div>`;
    QE.bind(body); // một thanh "Xem lại sau" + cờ cho cả đề (Part 1 mỗi câu một khung → trước đây lặp thanh mỗi câu)
    clocksSvg(body);
    tabsIntoView();
    $$('[data-w]', body).forEach(ta => { const out = $(`[data-wc="${ta.dataset.w}"]`, body); ta.oninput = () => { out.textContent = t('{n} từ', { n: wc(ta.value) }); }; });
    if (p === 'listening') bindPlayers(P, body);
    $('#camSub').onclick = () => submit(T, p, P, groups, body);
    progressBind(T, p, body);
  }
  const tabsIntoView = () => { const on = $('.tabs[role=tablist] .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); };
  // Đồng hồ emoji (🕗…) gần như giống nhau ở cỡ nhỏ → SVG đúng giờ vẽ từ chính chữ "8.15" của đáp án
  const clockSvg = (h, m) => { const a = ((h % 12) + m / 60) * 30, b = m * 6, pt = (d, r) => [(12 + r * Math.sin(d * Math.PI / 180)).toFixed(2), (12 - r * Math.cos(d * Math.PI / 180)).toFixed(2)];
    const [hx, hy] = pt(a, 5.2), [mx, my] = pt(b, 8.2); return `<svg class="cam-clock" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#fff" stroke="currentColor" stroke-width="1.5"/>${[0, 3, 6, 9].map(k => { const [x1, y1] = pt(k * 30, 9), [x2, y2] = pt(k * 30, 10); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.2"/>`; }).join('')}<line x1="12" y1="12" x2="${hx}" y2="${hy}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="12" x2="${mx}" y2="${my}" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`; };
  function clocksSvg(body) {
    $$('.lq-opts label', body).forEach(l => { const m = /^\s*(?:[\u{1F550}-\u{1F567}]\uFE0F?)\s*(\d{1,2})[.:](\d{2})\s*$/u.exec(l.textContent.replace(/^\s*[A-D]\s*/, '')); if (!m || +m[1] > 24 || +m[2] > 59) return;
      const b = $('b', l), lab = document.createElement('span'); lab.className = 'cam-opt'; lab.innerHTML = clockSvg(+m[1], +m[2]) + `<span>${m[1]}.${m[2]}</span>`; [...l.childNodes].filter(n => n !== b && !(n.tagName === 'INPUT')).forEach(n => n.remove()); l.appendChild(lab); });
  }
  // Dựng HTML + danh sách nhóm câu [phần, khung, nhóm QE] – mỗi nhóm PHẢI có đúng một khung [data-g] (test cambridge.mjs)
  function build(T, p) {
    const P = (T[p] || {}).parts || [], groups = [];
    return { P, groups, html: P.map((x, k) => `<div class="card" data-part="${k}"><h3 style="margin-top:0">Part ${x.n}</h3><p class="lq-instr">${esc(x.instr || x.prompt || '')}</p>${partHtml(x, k, p, groups)}</div>`).join('') };
  }
  function partHtml(x, k, p, groups) {
    if (WR.has(x.type)) return `${x.points ? `<ul class="small">${x.points.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${x.pictures ? `<div class="grid g3">${x.pictures.map((pc, i) => `<div class="card" style="margin:0;text-align:center"><div style="font-size:2.4rem" aria-hidden="true">${pc.ic}</div><div class="tiny muted">${i + 1}. ${esc(pc.alt)}</div></div>`).join('')}</div>` : ''}
      <p class="small"><b>${esc(x.prompt)}</b> <span class="muted">${t('Viết {n} từ trở lên.', { n: x.min_words })}</span></p>
      <textarea class="input" data-w="${k}" style="min-height:160px;line-height:1.6" spellcheck="false" aria-label="Part ${x.n}"></textarea><div class="tiny muted" data-wc="${k}">${t('{n} từ', { n: 0 })}</div><div data-wfb="${k}"></div>`;
    if (p === 'listening') return x.units.map((u, j) => { const g = groupOf(u.options ? { ...x, options: u.options } : x, u.items); groups.push([k, j, g]);
      return `<div class="toeic-u" data-u="${k}-${j}">${u.title ? `<b>${esc(u.title)}</b>` : ''}<div class="row nowrap" style="margin:.4rem 0"><button class="btn sm${k || j ? '' : ' primary'}" data-play="${k}-${j}">▶ ${t('Nghe')}</button><span class="tiny muted" data-now="${k}-${j}"></span><progress class="cam-prog" data-prog="${k}-${j}" max="100" value="0" aria-label="${esc(t('Tiến độ nghe'))}"></progress></div>
        ${x.type === 'matching' && (u.options || j === 0) && !(g.options || []).some(o => QE.label(o)) ? `<div class="lq-box">${(u.options || x.options).map(o => `<span>${esc(o)}</span>`).join('')}</div>` : ''}<div class="lq-wrap" data-g="${k}-${j}">${QE.questionsHtml({ groups: [g] })}</div>
        <details data-tr="${k}-${j}" hidden><summary class="small"><b>📜 ${t('Lời thoại (transcript)')}</b></summary>${u.script.filter(l => l.t).map(l => `<div class="small"><b>${esc((u.speakers[l.s] || {}).name || l.s)}:</b> ${esc(l.t)}</div>`).join('')}</details></div>`; }).join('');
    const lead = x.texts ? x.texts.map(y => `<div class="card" style="margin:.4rem 0"><b>${y.code} · ${esc(y.title)}</b>${passage(y.text)}</div>`).join('')
      : x.text ? `${x.title ? `<h4 style="margin:.2rem 0">${esc(x.title)}</h4>` : ''}${x.by ? `<div class="tiny muted">${esc(x.by)}</div>` : ''}${passage(x.text)}` : '';
    // Part 1 (biển báo, tin nhắn): mỗi câu một văn bản ngắn ngay trên câu hỏi
    if (x.items.some(it => it.text && it.options)) return x.items.map(it => { const g1 = groupOf(x, [it]); groups.push([k, 'i' + it.n, g1]); return `<div class="card cam-notice"><svg class="cam-sign" viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><rect x="3" y="3" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 17v4M8 21h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M7 8h10M7 12h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><div class="cam-notice-t">${esc(it.text)}</div></div><div class="lq-wrap" data-g="${k}-i${it.n}">${QE.questionsHtml({ groups: [g1] })}</div>`; }).join('');
    const g = groupOf(x, x.items); groups.push([k, 0, g]);
    return `${lead}<div class="lq-wrap" data-g="${k}-0">${QE.questionsHtml({ groups: [g] })}</div>`;
  }
  function bindPlayers(P, body) {
    const can = App.listening && App.listening.Player, pls = [];
    P.forEach((x, k) => x.units.forEach((u, j) => {
      const id = `${k}-${j}`, btn = $(`[data-play="${id}"]`, body), now = $(`[data-now="${id}"]`, body);
      if (!can) { btn.disabled = true; now.textContent = t('Trình phát chưa sẵn sàng – hãy tải lại trang.'); return; }
      let plays = 0; const prog = $(`[data-prog="${id}"]`, body), said = () => t('Đã nghe {a}/{b} lần', { a: plays, b: 2 }); now.textContent = said(); const pl = App.listening.Player(u, { onLine: i => { if (prog) prog.value = i < 0 ? (plays ? 100 : 0) : Math.round(100 * (i + 1) / u.script.length); }, onState: on => { btn.textContent = on ? '⏸ ' + t('Tạm dừng') : '▶ ' + t('Nghe'); }, onEnd: () => { btn.textContent = '↻ ' + t('Nghe lại');  plays++; now.textContent = plays >= 2 ? '✓ ' + t('Đã nghe 2 lần (như thi thật)') : said() + ' · ' + t('Nghe lần 2'); } });
      pls.push(pl); btn.onclick = () => { if (pl.playing) return pl.pause(); pls.forEach(o => o !== pl && o.stop()); pl.play(pl.pos > 0 && pl.pos < u.script.length ? undefined : 0); };
    }));
  }
  function submit(T, p, P, groups, body) {
    let right = 0, total = 0; const all = {}, kind = p === 'listening' ? 'listening' : 'reading';
    for (const [k, j, g] of groups) {
      const root = $(`[data-g="${k}-${j}"]`, body); if (!root) continue; const res = QE.collect({ groups: [g] }, root);
      QE.mark(root, res);
      for (const it of g.items) { total++; if (res[it.n]) all[k + '-' + j + '-' + it.n] = res[it.n]; if (res[it.n] && res[it.n].ok) right++; else if (App.logMistake) App.logMistake({ kind, q: I18N.tk('Test {t} – Câu {n}: {q}', { t: T.title, n: it.n, q: (res[it.n] && res[it.n].q) || it.q || '' }), answer: res[it.n] ? res[it.n].answer : '', given: (res[it.n] && res[it.n].given) || I18N.tk('(bỏ trống)'), explain: it.explain ? QE.exT(it.explain) : '', ref: T.id }); const fb = $(`[data-item="${it.n}"] .lq-fb`, root); if (fb && it.explain) fb.insertAdjacentHTML('beforeend', `<div class="tiny muted" style="margin-top:.2rem">💡 ${esc(QE.exT(it.explain))}</div>`); }
    }
    $$('details[data-tr]', body).forEach(d => { d.hidden = false; });
    $$('.qe-rv', body).forEach(e => e.remove()); $$('.qe-flag', body).forEach(b => { b.disabled = true; }); $$('.qe-fl').forEach(b => b.classList.remove('qe-fl'));
    $$('.lq-wrap', body).forEach(w => { if ($$('.lq-item', w).length === 1) { const s = $('.qe-stats', w); if (s) s.remove(); } });
    foldParts(body);
    P.forEach((x, k) => { if (WR.has(x.type)) writeFb(T, x, k, body); });
    const pct = total ? Math.round(100 * right / total) : 0, b = best(), key = T.id + ':' + p;
    if (b[key] == null || pct > b[key]) b[key] = pct;
    progressDone(key, pct);
    $('#camRes').innerHTML = `<div class="card"><h3 style="margin-top:0">${t('Kết quả: {a}/{b} câu đúng ({p}%)', { a: right, b: total, p: pct })}</h3><p class="small muted" style="margin:0">${t('Xem lời giải dưới từng câu. Phần viết có nhận xét riêng ngay dưới bài.')}</p></div>`;
    if (window.QT) QT.record('cb', all, p === 'listening' ? null : $('.lq-wrap', body));
    { const by = {}; Object.entries(all).forEach(([id, r]) => { const k = id.split('-')[0]; (by[k] = by[k] || [0, 0])[1]++; if (r.ok) by[k][0]++; }); // 🗓️ "3 việc tuần này": Part yếu nhất của bài vừa nộp
      const host = $('#camXP') || $('#camRes').appendChild(Object.assign(document.createElement('div'), { id: 'camXP' }));
      App.lazy('xplan').then(() => XPlan.show(host, 'cambridge', Object.entries(by).map(([k, [a, n]]) => ({ key: k, label: 'Part ' + (+k + 1), s: a / n, href: '#/cambridge/' + T.id + '?p=' + p })))).catch(() => { /* bỏ qua */ }); }
    App.reward({ quizzes: 1, [p === 'listening' ? 'listens' : 'readings']: 1, xp: Game.xpFor('set', { right, total }) }); // bài Listening/Reading & Writing → đếm vào thống kê nghe/đọc
  }
  // ---------- Tiến độ làm đề: lưu cục bộ trước (game.camProg), đồng bộ đa máy qua sync.js (mergeCamProg: từng ô, bản mới thắng) ----------
  const fieldsOf = body => {
    const o = {};
    $$('input[type=radio]', body).forEach(r => { const k = 'r:' + r.name; if (!(k in o)) o[k] = ''; if (r.checked) o[k] = r.value; });
    $$('input[data-multi]', body).forEach(c => { o['m:' + c.dataset.multi] = $$(`input[data-multi="${c.dataset.multi}"]:checked`, body).map(x => x.value).join(','); });
    $$('input.gap', body).forEach(i => { o['g:' + i.dataset.qn] = i.value; });
    $$('select[data-qn]', body).forEach(i => { o['s:' + i.dataset.qn] = i.value; });
    $$('textarea[data-w]', body).forEach(i => { o['w:' + i.dataset.w] = i.value; });
    $$('.lq-item[data-item]', body).forEach(i => { o['f:' + i.dataset.item] = i.classList.contains('qe-flagged') ? '1' : ''; });
    return o;
  };
  function applyField(body, k, v) {
    const kind = k[0], id = k.slice(2);
    if (kind === 'r') { const rs = $$('input[type=radio]', body).filter(x => x.name === id); rs.forEach(x => { x.checked = x.value === v; }); }
    else if (kind === 'm') { const vs = v ? v.split(',') : []; $$(`input[data-multi="${id}"]`, body).forEach(c => { c.checked = vs.includes(c.value); }); }
    else if (kind === 'g' || kind === 's') { const e = $(kind === 'g' ? `input.gap[data-qn="${id}"]` : `select[data-qn="${id}"]`, body); if (e) e.value = v; }
    else if (kind === 'w') { const e = $(`textarea[data-w="${id}"]`, body); if (e) e.value = v; }
    else if (kind === 'f') { const it = $$('.lq-item[data-item]', body).find(x => x.dataset.item === id); if (it && it.classList.contains('qe-flagged') !== !!v) { const b = $('.qe-flag', it); if (b) b.click(); } }
  }
  async function progressBind(T, p, body) {
    const key = T.id + ':' + p; let last = fieldsOf(body), timer = 0, dirty = false;
    try { // khôi phục bản đã lưu (kể cả từ máy khác); không điền đè nếu người dùng đã làm trong lúc chờ
      const saved = ((await Game.get()).camProg || {})[key] || {};
      if (!Object.values(last).some(Boolean)) {
        Object.entries(saved).forEach(([k, e]) => { if (k !== '~' && e && e.v != null) applyField(body, k, e.v); });
        body.dispatchEvent(new Event('change', { bubbles: true })); $$('textarea[data-w]', body).forEach(ta => ta.dispatchEvent(new Event('input'))); last = fieldsOf(body);
      }
    } catch (e) { /* kho cục bộ chưa sẵn sàng → làm bài bình thường */ }
    const flush = async () => {
      timer = 0; if (!dirty) return; dirty = false;
      const now = fieldsOf(body), ch = {}, t = Date.now();
      for (const k of Object.keys(now)) if (now[k] !== (last[k] || '')) ch[k] = { v: now[k], t };
      last = now; if (!Object.keys(ch).length) return;
      try { await Game.mutate(gs => { const P = (gs.camProg = gs.camProg || {}), m = (P[key] = P[key] || {}); for (const [k, e] of Object.entries(ch)) if (!m[k] || m[k].t <= e.t) m[k] = e; }); } catch (e) { /* lưu lỗi không chặn làm bài */ }
    };
    const mark = () => { dirty = true; if (!timer) timer = setTimeout(flush, 500); };
    ['change', 'input', 'click'].forEach(ev => body.addEventListener(ev, mark));
    addEventListener('pagehide', () => { if (dirty) flush(); });
  }
  const progressDone = (key, pct) => Game.mutate(gs => { // nộp bài: mốc "~" bỏ ô cũ ở mọi máy; điểm cao nhất lấy max
    (gs.camProg = gs.camProg || {})[key] = { '~': { t: Date.now() } };
    const b = (gs.camBest = gs.camBest || {}); if (b[key] == null || pct > b[key]) b[key] = pct;
  }).catch(() => {});
  // Kết quả gọn: mỗi Part một mục gập, tiêu đề có số câu đúng; Part còn câu sai/bỏ trống mở sẵn (trang kết quả từng dài ~19.000 px ở 390)
  function foldParts(body) {
    let opened = false;
    $$('.card[data-part]', body).forEach(card => {
      const items = $$('.lq-item[data-item]', card), bad = items.filter(i => !i.classList.contains('ok')).length, h = $('h3', card); if (!h || !items.length) return;
      const d = document.createElement('details'), s = document.createElement('summary'); d.className = 'cam-fold'; d.open = !!bad && !opened; if (bad) opened = true;
      s.innerHTML = `<b>${h.innerHTML}</b> <span class="qe-cnt ${bad ? 'bad' : 'good'}">${items.length - bad}/${items.length}</span>`; h.remove();
      while (card.firstChild) d.appendChild(card.firstChild); d.prepend(s); card.appendChild(d);
    });
  }
  // Phản hồi viết: số từ, ý bắt buộc, từ nối, tiêu chí cấp, bài mẫu, AI (tùy chọn)
  function writeFb(T, x, k, body) {
    const txt = $(`[data-w="${k}"]`, body).value, n = wc(txt), hits = pointHits(txt, x.checks), L = linkersUsed(txt, rub(T.level).linkers), out = $(`[data-wfb="${k}"]`, body);
    out.innerHTML = `<div class="card" style="margin:.5rem 0 0">
      <div class="small">${n >= x.min_words ? '✅' : '⚠️'} ${t('{n} từ (tối thiểu {m})', { n, m: x.min_words })}</div>
      ${(x.points || x.pictures || []).map((pt, i) => `<div class="small">${hits[i] ? '✅' : '⚠️'} ${esc(pt.alt || pt)}</div>`).join('')}
      <div class="small">${L.length >= 2 ? '✅' : '💡'} ${t('Từ nối đã dùng: {w}', { w: L.length ? L.join(', ') : '–' })}</div>
      <ul class="tiny muted">${x.tips.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <details><summary class="small"><b>📏 ${t('Tiêu chí chấm (0–5 mỗi tiêu chí)')}</b></summary>${rub(T.level).writing.map(c => `<div class="small" style="margin:.3rem 0"><b>${esc(c.name)}</b><div class="tiny">5 · ${esc(c.b5)}</div><div class="tiny">3 · ${esc(c.b3)}</div><div class="tiny">1 · ${esc(c.b1)}</div></div>`).join('')}</details>
      <details><summary class="small"><b>📝 ${t('Bài mẫu')}</b></summary><p class="small" style="white-space:pre-wrap">${esc(x.model)}</p></details>
      ${window.AI && n ? `<button class="btn sm" data-ai="${k}">🤖 ${t('Nhận xét bằng AI')}</button><div data-aio="${k}"></div>` : ''}</div>`;
    const ai = $(`[data-ai="${k}"]`, out); if (ai) ai.onclick = () => aiFb(T, x, txt, $(`[data-aio="${k}"]`, out));
  }
  async function aiFb(T, x, txt, out) {
    const go = () => aiFb(T, x, txt, out);
    try {
      if (!(await AI.getKey())) { const st = await AI.nanoStatus(); if (st === 'none' || st === 'unavailable') return AI.keyDialog(go); }
      out.innerHTML = `<p class="small muted">⏳ ${t('Đang chấm…')}</p>`;
      const crit = rub(T.level).writing.map(c => `${c.name} (0-5): 5 = ${c.b5} 3 = ${c.b3} 1 = ${c.b1}`).join('\n');
      const r = await AI.ask(`You are a friendly, experienced Cambridge English teacher marking a ${T.level.toUpperCase()} learner's writing (task: ${x.prompt}${x.points ? ' Points: ' + x.points.join('; ') : ''}). Minimum ${x.min_words} words.\nCriteria:\n${crit}\nGive a mark 0-5 for each criterion with one short reason, then 2 corrected sentences from the text, then one tip for next time. Simple English at the learner's level.\n\nText:\n${txt}`);
      out.innerHTML = `<div class="card small" style="white-space:pre-wrap;margin-top:.4rem">${esc(r)}</div>`;
    } catch (e) { out.innerHTML = `<div class="card small">❌ ${esc(AI.errText ? AI.errText(e) : e.message)}</div>`; }
  }

  // ---------- Speaking: nghe câu hỏi giám khảo → trả lời → bản ghi + phản hồi ----------
  function speaking(T, body) {
    const S = T.speaking || { parts: [] }, R = rub(T.level), qs = [];
    const qRow = (q, models) => { const i = qs.push([q, models[q]]) - 1; return `<div class="lq-item cam-sq" data-sq="${i}"><div class="cam-sq-q"><span>${esc(q)}</span><span class="cam-sq-b"><button class="btn sm" data-hear="${i}" aria-label="${esc(t('Nghe'))}">🔊</button><button class="btn sm primary" data-rec="${i}">🎙️ ${t('Trả lời')}</button></span></div><div data-sfb="${i}" class="small"></div></div>`; };
    body.innerHTML = S.parts.map(p => `<div class="card"><h3 style="margin-top:0">Part ${p.n} · ${SPKN[p.type] || 'Discussion'}${p.minutes ? ` · ${t('{n} phút', { n: [].concat(p.minutes).join('–') })}` : ''}</h3>
      ${p.type === 'interview' ? p.phases.map(ph => `${ph.topic ? `<h4 style="margin:.6rem 0 .2rem">${esc(ph.topic)}</h4>` : ''}${[...ph.q, ...(ph.extended ? [ph.extended] : [])].map(q => qRow(q, p.models || {})).join('')}`).join('')
        : `<p class="lq-instr">${esc(p.prompt)}</p>${p.options ? `<div class="grid g3">${p.options.map(o => `<div class="card" style="margin:0;text-align:center"><div style="font-size:2rem" aria-hidden="true">${o.ic}</div><div class="small">${esc(o.label)}</div></div>`).join('')}</div>` : ''}
        ${p.partnerLines ? `<div class="small" style="margin:.6rem 0"><b>${t('Bạn cùng thi nói:')}</b>${p.partnerLines.map(l => `<div class="row" style="gap:.4rem"><button class="btn sm" data-say="${esc(l)}" aria-label="${esc(t('Nghe'))}">🔊</button><i>${esc(l)}</i></div>`).join('')}</div>` : ''}
        ${[p.prompt, ...p.follow].map(q => qRow(q, p.models || {})).join('')}<div class="tiny muted">${t('Mẫu câu hữu ích:')} ${(p.useful || []).map(esc).join(' · ')}</div>`}
      ${p.tips ? `<ul class="tiny muted">${p.tips.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</div>`).join('')
      + `<div class="card"><details><summary class="small"><b>📏 ${t('Tiêu chí chấm (0–5 mỗi tiêu chí)')}</b></summary>${R.speaking.map(c => `<div class="small" style="margin:.3rem 0"><b>${esc(c.name)}</b><div class="tiny">5 · ${esc(c.b5)}</div><div class="tiny">3 · ${esc(c.b3)}</div><div class="tiny">1 · ${esc(c.b1)}</div></div>`).join('')}</details></div>`;
    $$('[data-hear]', body).forEach(b => { b.onclick = () => UI.tts(qs[+b.dataset.hear][0], 'en-GB', 0.95); });
    $$('[data-say]', body).forEach(b => { b.onclick = () => UI.tts(b.dataset.say, 'en-US', 0.95); });
    $$('[data-rec]', body).forEach(b => { b.onclick = () => {
      const i = +b.dataset.rec, [q, model] = qs[i], out = $(`[data-sfb="${i}"]`, body), ext = /tell me|why|which|what was/i.test(q);
      out.textContent = '🔴 ' + t('Đang nghe…');
      UI.recognize('', 'en-GB', { setup: r => { r.continuous = ext; },
        result: ({ heard }) => {
          const n = wc(heard), want = ext ? 25 : 6, why = /\b(because|so|but|and)\b/i.test(heard);
          out.innerHTML = `<div>${t('máy nghe: “{heard}”', { heard: esc(heard) })}</div><div>${n >= want ? '✅' : '💡'} ${t('{n} từ – nên nói khoảng {m} từ trở lên', { n, m: want })}</div><div>${why ? '✅' : '💡'} ${t('Thêm lý do hoặc ví dụ (because, so, for example…)')}</div>${model ? `<details><summary><b>${t('Câu trả lời mẫu')}</b></summary><i>${esc(model)}</i></details>` : ''}`;
          App.reward({ spoken: 1, xp: Game.xpFor('say') });
        },
        error: e => { out.textContent = UI.recErrorText ? UI.recErrorText(e) : t('Không nhận được giọng nói'); },
      });
    }; });
  }
})();
