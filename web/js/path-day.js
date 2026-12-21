/* 📅 Lộ trình theo NGÀY kiểu Duolingo (tải lười – gói 'pathx'): Chặng CEFR → Bài (bộ từ) → Ngày 1, 2, 3…
 * Mỗi Ngày = 1 buổi 5–10 phút trộn nhiều dạng bài có sẵn, DỄ → KHÓ trong buổi: (ôn nhanh từ đến hạn) → học 6–8 từ mới (nhận diện)
 * → ghép thẻ → trắc nghiệm / nghe & chép → điền từ vào câu (dùng trong ngữ cảnh) → phần thưởng cuối: nói / ngữ pháp nhanh /
 * hội thoại ngắn / collocation – cấu trúc học thuật (chặng cao) → ngày cuối của bài: kiểm tra cuối bài (≥ 80% mở bài sau).
 * Tiến độ cũ không mất: ngày được tính xong nếu bài đã qua (unitDone), đã ghi trong 'pathDays', hoặc mọi từ của ngày đã học (srs.last). */
(function (g) {
  const { $, $$, esc, modal, ring } = UI;
  const App = g.App, { state } = App;
  const P = () => App.PathAPI;
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem('vb.' + k); if (v === null) localStorage.removeItem('vb.' + k); else localStorage.setItem('vb.' + k, v); } catch (e) { return null; } };
  let REC = null; // { [dayId]: { s: ['learn', …], done: ts } }
  const load = () => REC ? Promise.resolve(REC) : Core.Store.get('pathDays', {}).then(v => (REC = v || {})).catch(() => (REC = {}));
  const save = () => Core.Store.set('pathDays', REC).catch(() => {});
  const learned = w => { const c = state.cards[w.word.toLowerCase()]; return !!(c && c.srs && c.srs.last); };
  const allLearned = ws => { const c = g.Distract ? ws.filter(w => !Distract.isFunc(w)) : ws; return (c.length ? c : ws).every(learned); }; // từ ngữ pháp thuần không có thẻ
  const today = () => (state.game.days || {})[Core.todayKey()] || {};

  // ---------- Danh sách ngày (thứ tự toàn lộ trình) + trạng thái ----------
  // Gói học (tracks.js): mỗi gói có chặng riêng; khóa bản ghi "gói:bộ~N" (gói nhận tiến độ cũ giữ khóa "bộ~N")
  const TK = () => g.Tracks;
  // Lần đầu mở (storage trống) Tracks.cur() có thể chưa có → rơi về gói mặc định 'comm'; chặng luôn là mảng
  const curTr = () => TK().cur() || TK().TR.comm;
  const stagesOf = tr => (tr && tr.stages) || [];
  function days(tr) {
    tr = tr || curTr();
    const sid = TK().start(tr), us = P().unitState(tr.id === 'ielts' ? null : stagesOf(tr), sid), out = [], leg = TK().isLegacy(tr), old = TK().readsOld(tr);
    for (const u of us) {
      const n = App.dayN(u.topic.id);
      for (let j = 1; j <= n; j++) {
        const id = u.topic.id + '~' + j, tp = App.topicOf(id); if (!tp) continue;
        const key = TK().key(tr, id), r = REC[key] || (old && REC[id]) || {};
        out.push({ n: out.length + 1, id, key, tr, j, of: n, unit: u, topic: tp, rec: r, done: u.status === 'done' || !!r.done || (leg && !REC[key] && allLearned(tp.words)) }); // tiến độ cũ: đã học hết từ của ngày (chưa có bản ghi ngày)
      }
    }
    // Kiểm tra đầu vào / trình độ chọn → ngày bắt đầu = ngày đầu của chặng gợi ý; ngày trước đó "đã nhảy qua" (vẫn mở để học lại)
    const si = {}; for (const d of out) { const k = d.unit.stage.id; d.si = si[k] = (si[k] ?? -1) + 1; } // thứ tự ngày trong chặng → xoay vòng bài ngữ pháp/phát âm
    const st = sid ? out.findIndex(d => d.unit.stage.id === sid) : 0, start = Math.max(0, st);
    const cur = out.find(d => !d.done && d.n - 1 >= start) || out.find(d => !d.done);
    for (const d of out) d.status = d.done ? 'done' : d === cur ? 'current' : cur && d.n < cur.n ? 'skip' : 'locked';
    return out;
  }

  // ---------- Các hoạt động của 1 ngày: dễ → khó, đổi theo trình độ chặng ----------
  function plan(d) {
    const tr = d.tr || curTr(), tier = TK().tierOf(tr, d.unit.stage), src = encodeURIComponent('topic:' + d.id), lis = tr.id === 'ielts' || tr.id === 'comm';
    const S = (k, em, name, sub, mins, extra) => ({ k, em, name, sub, mins, href: `#/practice/${k}?src=${src}`, mode: k, ...extra });
    const X = (k, em, name, sub, mins, href, c) => ({ k, em, name, sub, mins, href, ext: c, tap: !c }); // tap: trang không cộng điểm → xong khi mở
    const ST = P().STEPS(), sub = k => (ST.find(x => x[0] === k) || [])[3];
    const out = [];
    // không tính từ vừa học hôm nay: "Ôn từ cũ" không tự hiện giữa buổi, mẫu số không nhảy 6 → 7
    const tk = Core.todayKey(), due = Core.Cards.dueList(state.cards, { practicable: true }).filter(c => c.srs.reps > 0 || !c.srs.last || Core.todayKey(new Date(c.srs.last)) !== tk).length;
    if (d.n > 1 && (due >= 3 || (d.rec.s || []).includes('review'))) out.push({ ...S('review', '🔁', t('Ôn nhanh từ cũ'), t('Lặp lại ngắt quãng – ưu tiên số 1'), 1), href: '#/practice/mcq?src=due', mode: 'mcq', src: 'due' });
    out.push(S('learn', '🧠', t('Học từ mới'), sub('learn'), 3));
    out.push(S('match', '⚡', t('Ghép thẻ'), sub('match'), 1));
    const early = tier === 0 && d.n <= 3; // 3 ngày đầu cho người mới: chỉ nhận diện (thắng sớm), chưa bắt gõ/nghe chép
    if (early) out.push(S('mcq', '🧩', t('Trắc nghiệm'), t('Chọn nghĩa đúng của từ vừa học'), 1));
    else {
      if (lis && tier < 2) out.push(S('listen', '🎧', t('Nghe & chép'), sub('listen'), 2));
      // 📈 thích ứng theo kỹ năng: gõ/điền đúng < 50 % (≥ 10 câu) → hôm nay dạng chọn (trắc nghiệm) thay điền từ; tự về như cũ khi khá lên
      const adv = window.SkillAcc ? SkillAcc.advice() : ''; try { if (adv && App.habTrack) App.habTrack('acc_' + adv); } catch (e) { /* bỏ qua */ } // đo thích ứng (hit.js HAB_EV acc_ease/ok/push, 1 lượt/máy/ngày)
      if (adv === 'ease' && !(d.rec.s || []).includes('cloze') && !d.done) out.push(S('mcq', '🧩', t('Trắc nghiệm'), t('Chọn nghĩa đúng của từ vừa học'), 1));
      else out.push(S('cloze', '✍️', t('Điền từ vào câu'), t('Dùng từ trong câu'), 2));
      if (lis && tier === 2) out.push(S('listen', '🎧', t('Nghe & chép'), sub('listen'), 2));
    }
    // Phần cuối buổi = kỹ năng riêng của gói (hội thoại, dạng câu đề thi, email…); ngày cuối bài: kiểm tra cuối bài thay thế → buổi vẫn ≤ 10 phút (kể cả SAU khi đạt kiểm tra: đổi danh sách bước lúc đó → ngày cuối không bao giờ xong, mất +XP)
    const last = d.j === d.of, sk = last ? [] : TK().skill(tr, d, tier, X);
    out.push(...wrSteps(d, sk, X)); // ✍️
    out.push(...swSteps(d, sk, X)); // 🗣️ 1 câu nói + ✍️ 1 câu viết chấm ngay (cờ dsw)
    out.push(...mix(d, sk, X)); // 1 bài ngữ pháp + 1 bài phát âm đúng trình độ chặng (nếu có bài khớp)
    out.push(...sk);
    if (last) out.push({ ...S('test', '🏁', t('Kiểm tra bài'), sub('test'), 3), href: P().stepHref(d.unit.topic.id, 'test'), src: 'topic:' + d.unit.topic.id });
    for (const s of out) s.ok = s.k === 'test' ? d.unit.status === 'done' : d.done || (d.rec.s || []).includes(s.k);
    return out;
  }
  // 🗣️ Vòng ngày có NÓI (ROADMAP-17-12 #2, js/day-sw.js): cờ lk.cfg.v.dsw (kill switch từ xa '0') · vb.flag.dsw '0' tắt / '1' bật trên máy này · người học tắt phần nói 1 giờ (lk.lsn.off.speak, dùng chung bài học)
  const dswOn = () => { const f = ls('flag.dsw'); if (f === '0' || f === '1') return f === '1'; try { const v = (JSON.parse(localStorage.getItem('lk.cfg') || '{}').v || {}).dsw; return v === 1 || v === '1' || v === true; } catch (e) { return false; } };
  const speakOff = () => { try { return (JSON.parse(localStorage.getItem('lk.lsn.off') || '{}').speak || 0) > Date.now(); } catch (e) { return false; } };
  function swSteps(d, sk, X) {
    if (!dswOn() || d.n < 2 || speakOff() || sk.some(s => s.ext === 'spoken') || !d.topic.words.some(w => w.ex)) return []; // ngày 1 = bài đầu; bước gói đã là nói/gọi → không thêm bài nói thứ 2
    return [X('dsay', '🎙️', t('Nói 1 câu'), t('Nghe mẫu, nói lại – chấm ngay từng từ'), 1, '#/dsay/' + d.n, 'spoken')];
  }
  // ✍️ bước viết: 1 câu ngắn có từ của ngày, chấm bằng LK_WRITE (không có gói viết/ngày 1 → bỏ); xong khi bộ đếm writes tăng
  function wrSteps(d, sk, X) {
    if (!dswOn() || d.n < 2 || sk.some(s => s.ext === 'writes') || !d.topic.words.some(w => /^[A-Za-z][A-Za-z'-]{2,}$/.test(String(w.word || '').trim()))) return [];
    return [X('dwri', '✍️', t('Viết 1 câu'), t('Dùng từ hôm nay – chấm lỗi ngay'), 1, '#/dwrite/' + d.n, 'writes')];
  }
  // CEFR của chặng ('A1 – B1', 'B2', 'C1 – C2') → danh sách mức; chọn bài theo thứ tự ngày trong chặng (dễ → khó, xoay vòng)
  const CE = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const lvls = c => { const m = String(c || '').match(/[ABC][12]/g) || []; return m.length ? CE.slice(CE.indexOf(m[0]), CE.indexOf(m[m.length - 1]) + 1) : []; };
  function mix(d, sk, X) {
    const M = g.PATH_MIX; if (!M) return [];
    const L = lvls(d.unit.stage.cefr), vi = I18N.lang() === 'vi', i = d.si || 0, out = [];
    const pick = a => { const ls = a.filter(x => L.includes(x[1])); return ls.length ? ls[i % ls.length] : null; };
    const gx = sk.some(s => s.ext === 'grammar') ? null : pick(M.g), px = pick(M.p); // bước kỹ năng của gói đã là ngữ pháp → không thêm bài thứ 2
    if (gx) out.push(X('gl', gx[2], t('Bài ngữ pháp hôm nay'), vi ? gx[3] : gx[4], 2, '#/grammar/' + encodeURIComponent(gx[0]), 'grammar'));
    if (px) out.push(X('pr', px[2], t('Bài phát âm hôm nay'), vi ? px[3] : px[4], 1, '#/pron/' + encodeURIComponent(px[0]), 'pron'));
    return out;
  }
  // Hết lộ trình → không ngõ cụt: gói học khác, khóa học, nói tự tin, ôn tập
  function nextBox(tr) {
    const others = TK().IDS.filter(id => id !== tr.id).map(id => TK().TR[id]);
    const a = (h, em, tx) => `<a class="btn" href="${h}"><span aria-hidden="true">${em}</span> ${esc(tx)}</a>`;
    return `<section class="card center path-next" role="status" aria-labelledby="pnH"><div style="font-size:2rem" aria-hidden="true">${UI.icon('trophy')}</div><h2 id="pnH" style="margin:.3rem 0">${t('Bạn đã hoàn thành toàn bộ lộ trình!')}</h2>
      <p class="muted">${t('Tiếp theo học gì? Chọn một hướng:')}</p>
      <div class="row center" style="flex-wrap:wrap;gap:.5rem">${others.map(x => a('#/tracks?use=' + x.id, x.em, x.name)).join('')}</div>
      <div class="row center" style="flex-wrap:wrap;gap:.5rem;margin-top:.6rem">${a('#/courses', '🎓', t('Khóa học'))}${a('#/confidence', '🗣️', t('Luyện nói tự tin'))}${a('#/review', '🔁', t('Ôn tập'))}</div></section>`;
  }
  const minsOf = st => st.filter(s => !s.ok).reduce((a, s) => a + s.mins, 0) || st.reduce((a, s) => a + s.mins, 0);

  // Bước ngoài bộ luyện từ (ngữ pháp, hội thoại, cách dùng từ): xong khi bộ đếm hôm nay tăng sau lúc bấm mở (không tính lúc mở)
  // 'talks' = lượt trả lời trong cuộc gọi bằng gõ/chọn gợi ý (không có micro) – cũng là làm xong bước nói
  const dayCnt = c => (today()[c] || 0) + (c === 'spoken' ? today().talks || 0 : 0);
  function settleExt() {
    let x = null; try { x = JSON.parse(ls('dayExt') || 'null'); } catch (e) { /* hỏng → bỏ */ }
    if (x && x.day !== Core.todayKey()) { const y = new Date(); y.setDate(y.getDate() - 1); if (x.day === Core.todayKey(y)) x.base = 0; else x = null; } // học qua nửa đêm: bộ đếm hôm nay bắt đầu lại từ 0
    if (!x || dayCnt(x.c) <= x.base) return false;
    ls('dayExt', null); return mark(x.id, x.k);
  }
  function mark(id, k) {
    const r = REC[id] = REC[id] || {}; r.s = r.s || []; // id = khóa ngày theo gói (d.key)
    if (!r.s.includes(k)) r.s.push(k);
    save(); return true;
  }
  // Mọi hoạt động xong → ngày xong (+XP 'day' của luật chung, 1 lần)
  async function finishIf(d) {
    const st = plan(d);
    // chỉ tính các bước làm thật trong buổi (bản ghi), không thưởng lại cho ngày cũ được tính xong từ tiến độ trước đây
    if (d.rec.done || !(d.rec.s || []).length || !st.every(s => s.k === 'test' ? s.ok : (d.rec.s || []).includes(s.k))) return false;
    REC[d.key] = { ...d.rec, ...REC[d.key], done: Date.now() }; await save();
    ls('daySess', null);
    try { await App.reward({ xp: Game.xpFor('day') }); } catch (e) { /* bỏ qua */ }
    return true;
  }
  const find = id => id && days().find(d => d.id === id);

  function css() {
    if (document.getElementById('pdCss')) return;
    const s = document.createElement('style'); s.id = 'pdCss';
    s.textContent = `.dp-unit{margin:1.2rem auto .4rem;max-width:520px;display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .6rem}.dp-unit h3{margin:0;font-size:1rem;flex:1;min-width:0}
.dp-unit .progress{width:84px;flex:none}.dp-stage>summary{list-style:none}.dp-stage>summary::-webkit-details-marker{display:none}.dp-unit .btn{min-height:40px}
.node.skip span{background:var(--surface-2)}.node .dn{font-weight:800;font-size:1.15rem;color:var(--text)}.node.current .dn{color:#fff}.node.done .dn{color:#5b3a00}
/* sao XP bước (Stitch dark: #10302f trên chip #1d2f33 → tương phản 1,0, icon tàng hình – visual-qa icon-invisible) → teal accent #2ba39a của chính bản tối */:root[data-theme=dark] .dayv2-steps span[class~="dk:text-[#10302f]"]{color:#2ba39a}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .dayv2-steps span[class~="dk:text-[#10302f]"]{color:#2ba39a}}
.day-bar:not(.day-chip){display:flex;align-items:center;gap:.6rem;padding:.45rem .8rem;margin:0 0 .8rem;border-radius:999px;background:var(--surface-2);color:var(--text);text-decoration:none;font-weight:700;font-size:.9rem;min-height:44px}
.day-bar .progress{flex:1;height:8px}.day-steps{list-style:none;margin:1rem 0;padding:0;display:grid;gap:.5rem}
.day-steps a{display:flex;gap:.7rem;align-items:center;min-height:56px;padding:.6rem .8rem;border:1px solid var(--line);border-radius:14px;color:var(--text);text-decoration:none;background:var(--surface)}
.day-steps a.ok{border-color:var(--good)}.day-steps a.next{border:2px solid var(--primary);box-shadow:0 3px 0 color-mix(in srgb,var(--primary) 40%,transparent)}
.day-steps .ds-em{font-size:1.5rem;width:2rem;text-align:center;flex:none}.day-steps .ds-min{margin-left:auto;font-size:.8rem;color:var(--muted);flex:none}
.day-hero{display:flex;gap:1rem;align-items:center}.day-hero .dh-n{flex:none;width:72px;height:72px;border-radius:22px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:1.6rem;background:var(--sc,var(--primary))}
.day-v2 .lv-card{flex-direction:column;align-items:stretch;gap:.5rem}.day-v2 .lv-card img{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:12px}.day-v2 .lv-card .lv-play{position:absolute;inset-inline-end:1.2rem;top:calc(50% - 1.2rem)}.day-v2 .lv-card{position:relative}.day-v2 a.next>div:first-child>div:first-child svg.i{width:28px;height:28px}
@media (prefers-reduced-motion:reduce){.node.current{animation:none}}`;
    document.head.appendChild(s);
  }

  // ---------- Bản đồ: chặng (gập/mở) → bài (tiến độ x/y ngày) → nút Ngày ----------
  // Nhường luồng chính giữa các bước dựng bản đồ (tính ngày ↔ vẽ; vẽ khung + điền chặng đang mở giữ CÙNG tác vụ để không CLS) → không có tác vụ dài (TBT mobile #/path 197–220 ms)
  // Chờ qua 1 khung hình (rAF → setTimeout): mỗi khung chỉ phải tính style/bố cục cho 1 lô ngày mới. scheduler.yield ưu tiên chạy tiếp
  // nên nhiều lô dồn vào cùng 1 khung → 1 lần Style+Layout 200–270 ms (trace CI #/path). Tab nền không có rAF → dự phòng 100 ms.
  const nextFrame = () => new Promise(r => { let ok = 0; const go = () => { if (!ok) { ok = 1; setTimeout(r, 0); } }; if (g.requestAnimationFrame) requestAnimationFrame(go); setTimeout(go, 100); });
  const yieldMain = () => new Promise(r => (g.scheduler && g.scheduler.yield ? g.scheduler.yield().then(r) : setTimeout(r, 0)));
  // Stitch Kit (cờ ux1 + công tắc khẩn lv2_kill – window.LK_LV2 ở js/bundles.js): khung web/cpack/learn/path.js (gói learnv2) + CSS màn; lỗi mạng → bản cũ
  const v2prep = () => (g.LK_LV2 && LK_LV2() ? App.need('learnv2').then(() => App.pathV2 && !App.pathV2.ready && App.pathV2.load()).catch(() => {}) : Promise.resolve());
  App.pathV2Prep = v2prep; // tracks.js page()
  const V2 = () => (g.LK_LV2 && LK_LV2() && App.pathV2 && App.pathV2.ready ? App.pathV2 : null);
  async function map() {
    const h0 = location.hash;
    await Promise.all([load(), v2prep()]); const tr = curTr(); await TK().ready(tr); settleExt(); css();
    const view = App.view, ds = days();
    await yieldMain(); if (location.hash !== h0) return;
    const V = V2(); // khung Stitch (cờ ux1 + lv2_kill) hay bản cũ
    if (!ds.length) { view.innerHTML = `<div class="card empty"><div class="em" data-kit="error-load-failed" aria-hidden="true">🗺️</div><h2>${t('Không tải được – thử lại sau')}</h2><button class="btn primary" id="pathRetry">${t('Thử lại')}</button></div>`; $('#pathRetry').onclick = () => App.need('words').then(map).catch(() => {}); return; }
    const ielts = tr.id === 'ielts', cur = ds.find(d => d.status === 'current'), nDone = ds.filter(d => d.done).length;
    const curSt = cur ? cur.unit.stage.id : 's0';
    if (V) V.page(view, { title: ielts ? t('Lộ trình chinh phục IELTS') : tr.em + ' ' + tr.name, sub: t('Đã xong {a}/{b} ngày · mỗi ngày 5–10 phút, dễ trước khó sau.', { a: nDone, b: ds.length }),
      ring: ring(nDone / ds.length * 100, `${Math.round(nDone / ds.length * 100)}%`, 'var(--good)'), switcher: TK().switcher('path'), next: cur ? '' : nextBox(tr),
      cta: cur && { href: '#/day/' + cur.n, label: `${(cur.rec.s || []).length ? t('Tiếp tục Ngày {n}', { n: cur.n }) : t('Bắt đầu Ngày {n}', { n: cur.n })} · ${cur.unit.topic.name}` },
      stages: stagesOf(tr).map(st => { const sd = ds.filter(d => d.unit.stage.id === st.id); return V.stage(st, { open: st.id === curSt, lv: ielts ? `${st.cefr} · ${st.band}` : `CEFR ${st.cefr}`, k: sd.filter(d => d.done).length, n: sd.length, rp: st.id === 's0' || st.id === 'comm1' }); }).join('') });
    else view.innerHTML = `<div class="page-head"><div><h1>${ielts ? t('Lộ trình chinh phục IELTS') : tr.em + ' ' + esc(tr.name)}</h1><p class="muted">${t('Đã xong {a}/{b} ngày · mỗi ngày 5–10 phút, dễ trước khó sau.', { a: nDone, b: ds.length })}</p></div>
      <div class="row">${ring(nDone / ds.length * 100, `${Math.round(nDone / ds.length * 100)}%`, 'var(--good)')}</div></div>${TK().switcher('path')}
      ${cur ? `<a class="btn primary lg block path-cta" href="#/day/${cur.n}">${(cur.rec.s || []).length ? t('Tiếp tục Ngày {n}', { n: cur.n }) : t('Bắt đầu Ngày {n}', { n: cur.n })} · ${esc(cur.unit.topic.name)} →</a>` : `${nextBox(tr)}`}
      <div class="path">${stagesOf(tr).map(st => {
        const sd = ds.filter(d => d.unit.stage.id === st.id), k = sd.filter(d => d.done).length;
        return `<details class="dp-stage" data-st="${st.id}"${st.id === curSt ? ' open' : ''}><summary class="stage-banner" style="--sc:${st.color};cursor:pointer">
          <div><div class="tiny stage-lv">${ielts ? `${st.cefr} · ${st.band}` : `CEFR ${st.cefr}`}</div><h2 style="margin:.1rem 0">${st.name}</h2><div class="small" style="opacity:.92">${st.desc}</div><div class="small stage-cando">🎯 ${st.cando}</div></div>
          <div class="stage-count">${k}/${sd.length}</div></summary>${st.id === 's0' || st.id === 'comm1' ? `<a class="chip stage-rp" href="#/roleplay">🎭 ${t('Luyện nói: tình huống hằng ngày')}</a>` : ''}<div class="dp-body"></div></details>`;
      }).join('')}</div>`;
    const fill = async el => {
      const body = el.querySelector('.dp-body'); if (body.childElementCount || body._busy) return; body._busy = 1;
      const st = stagesOf(tr).find(s => s.id === el.dataset.st), sd = ds.filter(d => d.unit.stage.id === st.id);
      const units = [...new Set(sd.map(d => d.unit))];
      let idx = 0;
      const head = (u, ud) => {
        const k = ud.filter(d => d.done).length;
        const testOut = u.status !== 'done' && ud.some(d => d.status === 'locked');
        if (V) return V.unit(u, k, ud.length, testOut ? P().stepHref(u.topic.id, 'test') : '');
        return `<div class="dp-unit"><span aria-hidden="true">${u.topic.emoji}</span><h3>${esc(u.topic.name)} <span class="small muted">· ${t('{a}/{b} ngày', { a: k, b: ud.length })}</span></h3>
          <div class="progress thin" aria-hidden="true"><i style="width:${k / ud.length * 100}%"></i></div>${testOut ? `<a class="btn sm ghost" href="${P().stepHref(u.topic.id, 'test')}" title="${esc(t('Đã biết các từ này? Đạt ≥ 80% ở bài kiểm tra cuối bài là qua cả bài.'))}">⏩ ${t('Kiểm tra vượt')}</a>` : ''}</div>`;
      };
      const node = (u, d) => {
        const off = Math.round(Math.sin(idx++ * 0.9) * 80);
        const s = { done: t('Đã hoàn thành'), current: t('Hôm nay'), skip: t('Đã nhảy qua'), locked: t('Đang khóa') }[d.status];
        if (V) return V.day(u, d, { label: s });
        return `<div class="node-wrap${d.status === 'current' ? ' cur' : ''}" style="transform:translateX(${off}px)">${d.status === 'current' ? `<div class="node-tip" data-pz aria-hidden="true">${t('Hôm nay')}</div>` : ''}
              <button class="node ${d.status === 'skip' ? 'open skip' : d.status}" data-day="${d.n}" style="--sc:${st.color};--p:${d.done ? 100 : Math.round(d.topic.words.filter(learned).length / d.topic.words.length * 100)}" aria-label="${esc(t('Ngày {n}', { n: d.n }) + ' · ' + u.topic.name + ' – ' + s)}"${d.status === 'current' ? ' aria-current="step"' : ''}>
              <span aria-hidden="true">${d.status === 'locked' ? '🔒' : d.done ? '⭐' : `<b class="dn">${d.n}</b>`}</span></button>
              <div class="node-label" aria-hidden="true">${t('Ngày {n}', { n: d.n })}</div></div>`;
      };
      const bind = root => $$('[data-day]', root).forEach(b => b.onclick = () => open(+b.dataset.day));
      // Vẽ theo NGÀY (không theo bài – 1 bài IELTS có thể hơn 10 ngày): lô đầu tới ngày hiện tại + 4 ngày (≥ 10 ngày, cao hơn màn hình) vẽ ngay
      // cùng khung trang (không CLS); phần còn lại nối từng lô 8 ngày ở tác vụ sau, nằm dưới màn → mỗi tác vụ < 50 ms (TBT mobile #/path)
      const seq = units.map(u => ({ u, ud: sd.filter(d => d.unit === u) }));
      const LO = V ? V.listOpen : '<div class="nodes">', LC = V ? V.listClose : '</div>'; // bản Stitch: danh sách ngày dọc (vpath)
      const flat = []; seq.forEach((x, ui) => x.ud.forEach((d, j) => flat.push({ ui, j, d })));
      const ciDay = flat.findIndex(f => f.d.status === 'current');
      let pos = 0;
      // Dựng lô ngày [pos, end): ngày đầu của bài → mở thẻ bài + .nodes mới; ngày tiếp của bài đã vẽ ở lô trước → nối vào .nodes cuối (tail)
      const chunk = end => {
        let html = '', tail = '', open = false;
        for (; pos < end; pos++) {
          const { ui, j, d } = flat[pos], { u, ud } = seq[ui];
          if (j === 0) { if (open) html += LC; html += head(u, ud) + LO; open = true; }
          if (open) html += node(u, d); else tail += node(u, d);
        }
        if (open) html += LC;
        return { html, tail };
      };
      const put = ({ html, tail }) => {
        if (tail) { const last = body.lastElementChild; const tmp = document.createElement('div'); tmp.innerHTML = tail; bind(tmp); last.append(...tmp.childNodes); }
        if (html) { const tmp = document.createElement('div'); tmp.innerHTML = html; bind(tmp); body.append(...tmp.childNodes); }
      };
      put(chunk(Math.min(flat.length, Math.max(10, ciDay + 5))));
      // Giữ chỗ cho phần chưa vẽ → trang không dài thêm/co lại khi đang cuộn (nhảy bố cục). Đo RIÊNG thẻ bài và dòng ngày của lô đầu
      // (17/12: chia đều cả khối cho số ngày lệch ~1600 px vì lô đầu nhiều thẻ bài hơn phần sau → bỏ giữ chỗ lúc vẽ xong là trang co giữa lúc cuộn, scroll-perf phone #/path).
      if (pos < flat.length && pos) {
        const kids = [...body.children], LIST = V ? '[data-days]' : '.nodes', cs = getComputedStyle(body);
        const end = body.getBoundingClientRect().bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth);
        let hH = 0, nH = 0, lH = 0, nD = 0;
        kids.forEach((k, i) => { const span = (i + 1 < kids.length ? kids[i + 1].getBoundingClientRect().top : end) - k.getBoundingClientRect().top; if (k.matches(LIST)) { lH += span; nD += k.childElementCount; } else { hH += span; nH++; } });
        const restHeads = flat.slice(pos).filter(f => f.j === 0).length, restDays = flat.length - pos;
        body.style.minHeight = Math.round(nD && nH ? body.offsetHeight + restHeads * hH / nH + restDays * lH / nD : body.offsetHeight / pos * flat.length) + 'px';
      }
      while (pos < flat.length) {
        await nextFrame(); if (!body.isConnected) return;
        put(chunk(Math.min(flat.length, pos + 8)));
      }
      body.style.minHeight = '';
    };
    $$('.dp-stage').forEach(el => { if (el.open) fill(el); el.addEventListener('toggle', () => el.open && fill(el)); });
    $$('.stage-rp').forEach(a => a.addEventListener('click', e => e.stopPropagation()));
    const cn = $('[data-day][aria-current]'); // nút Ngày hiện tại (bản cũ .node.current / bản Stitch)
    if (cn && !location.hash.includes('?')) setTimeout(() => cn.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }), 150);
  }

  function open(n) {
    const d = days()[n - 1]; if (!d) return;
    if (d.status !== 'locked') { location.hash = '#/day/' + n; return; }
    modal(`<div class="celebrate"><div class="em" aria-hidden="true">🔒</div><h2>${t('Ngày {n}', { n })} · ${t('Đang khóa')}</h2><p class="muted">${t('Hoàn thành ngày trước để mở. Đã biết các từ này? Đạt ≥ 80% ở bài kiểm tra cuối bài là qua cả bài.')}</p>
      <div class="row center"><a class="btn" href="${P().stepHref(d.unit.topic.id, 'test')}" data-close>⏩ ${t('Kiểm tra vượt')}</a><button class="btn primary" data-close>${t('Đã hiểu')}</button></div></div>`);
  }

  // ---------- Trang buổi học #/day/N ----------
  // Khung = Stitch v2 (brand/stitch/v2/day-light|dark.html → bind/day.json → st/v2/day.js, gói 'dayv2'); chỉ dựng dữ liệu thật d ở đây.
  async function page(arg) {
    await load(); await TK().ready(curTr()); settleExt(); css();
    await App.live(g.Game.mutate(() => {})); // (App.live: bỏ nếu đã đổi trang) chờ phần thưởng/ghi điểm đang dở (vừa xong bài rồi quay lại nhanh): reward() gán state.game xong trước khi dựng → bước "đã xong" hiện đúng (không thay object state.game)
    const view = App.view, ds = days();
    if (arg === 'go') return go(ds);
    const d = ds[(+arg || (ds.find(x => x.status === 'current') || ds[0] || {}).n) - 1];
    if (!d) { location.hash = '#/path'; return; }
    if (d.status === 'locked') { location.hash = '#/path'; setTimeout(() => open(d.n), 300); return; }
    await finishIf(d);
    await App.need('dayv2');
    const st = plan(d), okN = st.filter(s => s.ok).length, nx = st.find(s => !s.ok), stage = d.unit.stage, nextDay = ds[d.n], pct = Math.round(okN / st.length * 100);
    const cnt = t('{a}/{b} hoạt động', { a: okN, b: st.length }), more = nextDay && nextDay.status !== 'locked';
    const chev = UI.icon('chevron-right', 'i-dir');
    const IC = { review: 'repeat', learn: 'brain', match: 'zap', mcq: 'puzzle', listen: 'headphones', cloze: 'pen-line', test: 'flag', gl: 'book-a', pr: 'mic' };
    IC.dsay = 'mic'; // 🗣️ bước nói (cờ dsw)
    IC.dwri = 'pen-line'; // ✍️ bước viết (cờ dsw)
    const stepIco = s => { const g = IC[s.k] ? UI.icon(IC[s.k]) : UI.glyph(s.em); return g.startsWith('<svg') ? g : UI.icon('sparkles'); }; // luôn icon Lucide (emoji lạ như 😁 bị cắt trong vòng tròn 40 px)
    const cta = nx ? { t: (okN ? t('Tiếp tục Ngày {n}', { n: d.n }) : t('Bắt đầu Ngày {n}', { n: d.n })) + ': ' + nx.name, href: nx.href, k: nx.k }
      : { t: more ? t('Học tiếp Ngày {n}', { n: d.n + 1 }) : t('Lộ trình từ vựng'), href: more ? '#/day/' + (d.n + 1) : '#/path', k: null };
    const done = !nx ? `<div role="status" class="mt-3 rounded-[0.75rem] border p-4 text-center font-bold bg-[color:var(--surface)] border-[color:var(--line)]"><span aria-hidden="true">${UI.icon('party-popper')}</span> ${t('Hoàn thành Ngày {n}!', { n: d.n })}</div>${nextDay ? '' : nextBox(d.tr)}` : '';
    const xpAt = i => { let c = 0; for (let j = 0; j <= i; j++) c += Math.floor(15 / st.length) + (j < 15 % st.length ? 1 : 0); return c; }; // thanh +15 XP của ngày: xong bước i → đạt xpAt(i)/15 (chỉ là tiến tới thưởng; +15 trao 1 lần khi xong cả ngày)
    const root = ST2.mount(view, 'day', {
      title: t('Ngày {n}', { n: d.n }), sub: d.unit.topic.name, back: t('Quay lại'), lp: t('Tiến độ trong ngày'), la: t('Các hoạt động của ngày'), tn: Chars.name('ama', 1), teacher: Chars.slot('ama', { pose: 'point', size: 's', lazy: false }),
      n: String(d.n), chip: stage.name, h1: `${t('Ngày {n}', { n: d.n })}: ${d.unit.topic.name}`,
      words: t('{n} từ mới', { n: d.topic.words.length }), dur: t('≈ {m} phút', { m: minsOf(st) }) + (stage.band === '' || !stage.cefr ? '' : ' · CEFR ' + stage.cefr),
      pt: `${cnt} (${pct}%)`, cnt: `${okN}/${st.length} · ${t('+{n} XP', { n: 15 })}`, pct, okN, total: st.length, cta, extra: done,
      steps: st.map((s, i) => ({ v: s.ok ? 'done' : s === nx ? 'next' : 'todo', k: s.k, href: s.href, t: `${i + 1}. ${s.name}`, s: s.sub || '', m: t('{m} phút', { m: s.mins }), tag: s.ok ? t('Đã xong') : t('Tiếp theo'), ico: stepIco(s), go: chev, xp: xpAt(i) + '/15 XP' })),
      lv: `<section hidden data-lvwrap class="mt-4 rounded-[0.75rem] border p-3 bg-[color:var(--surface)] border-[color:var(--line)]"><div class="lv-slot" hidden data-lv="${esc(JSON.stringify({ mode: 'day', seed: d.n, words: d.topic.words.map(w => String(w.word || '').toLowerCase()).slice(0, 12), level: stage.cefr || '' }))}"></div></section>`,
      h: { path: '#/path', words: '#/topic/' + encodeURIComponent(d.unit.topic.id) } }, null);
    root.classList.add('day-v2'); document.body.classList.remove('st', 'v2on'); // trang con 'inner': thanh trên + #bnav + lề #view chung của app (như vocab-hub), khung Stitch chỉ là nội dung
    $$('[data-step]', view).forEach(a => a.addEventListener('click', () => {
      ls('daySess', d.id);
      const s = st.find(x => x.k === a.dataset.step);
      if (s && s.tap && !s.ok) { mark(d.key, s.k); finishIf(find(d.id)); }
      else if (s && s.ext) ls('dayExt', JSON.stringify({ id: d.key, k: s.k, c: s.ext, base: dayCnt(s.ext), day: Core.todayKey() }));
    }));
    App.lazy('lvideo').then(() => g.LessonVideo && LessonVideo.scan(view)).then(() => { const w = view.querySelector('[data-lvwrap]'), sl = w && w.querySelector('.lv-slot'); if (w && sl && !sl.hidden) w.hidden = false; }).catch(() => {}); // 🎬 "Video của ngày": thẻ Stitch chỉ hiện khi có video (facade nhẹ: poster, player chỉ tải khi bấm)
  }

  // ---------- #/day/go: vào THẲNG bài đang học (hoạt động đầu chưa xong của Ngày hiện tại) ----------
  // Sau thiết lập / bài đầu vào / nút "Bài tiếp theo": không dừng ở trang tổng (dữ liệu 3/12: 78 % học ≥ 1 ngày, chỉ 8 % xong 1 bài lộ trình).
  // location.replace → Back không quay lại #/day/go; giữ phiên buổi học (daySess) như khi bấm bước trên trang Ngày.
  function go(ds) {
    const d = ds.find(x => x.status === 'current') || ds.find(x => !x.done && x.status !== 'locked');
    const st = d ? plan(d) : [], first = !ds.some(x => x.rec.done); // bài đầu tiên (chưa xong ngày nào): vào bài học mới, không mở đầu bằng ôn bộ thẻ khởi đầu
    const nx = (first && st.find(s => !s.ok && s.k !== 'review')) || st.find(s => !s.ok);
    if (!nx) return App.replaceHash(d ? '#/day/' + d.n : '#/path');
    ls('daySess', d.id);
    if (nx.tap) { mark(d.key, nx.k); finishIf(find(d.id)); }
    else if (nx.ext) ls('dayExt', JSON.stringify({ id: d.key, k: nx.k, c: nx.ext, base: dayCnt(nx.ext), day: Core.todayKey() }));
    if (!(first && d.n === 1 && nx.k === 'learn')) return App.replaceHash(nx.href); // d.n = 1: đứng ở đầu lộ trình (đã kiểm tra trình độ xếp cao hơn → bài thường)
    App.flFirst = d.id;
    // bài đầu 3 phút: nạp gói firstlesson trước (lỗi mạng → bài thường)
    const tok = App.routeToken(); App.need('firstlesson').catch(() => {}).then(() => { if (!App.routeStale(tok)) App.replaceHash(nx.href); });
  }

  // Hàng "Ngày n · a/b" nằm trên main nên bị đầu trang dính che (audit 6/12 "Day 1 · 1/6" bị che ở Từ của tôi/Thống kê/Lỗi sai): trang có thanh hub → nhập thành chip của hàng chip
  // (chip, không thêm hàng); trang Stitch có đầu trang cố định (đã đủ 4 viên số) → đưa hàng xuống dưới phần đệm đầu trang của main. Hợp nhất với .topbar cũ: việc U3 (docs/plans/top1-master-plan.md).
  let lastDay = null;
  function place(view) {
    const row = view.querySelector('.day-bar:not(.day-chip)');
    // Trang bài tập vẽ lại (thanh thoát bài dựng lại) sau khi chip đã nhập → hàng đã bị gỡ: dựng lại chip từ dữ liệu lượt này (cùng hash)
    if (row) lastDay = { hash: location.hash, href: row.getAttribute('href'), n: row.dataset.n, ok: row.dataset.ok, of: row.dataset.of, lab: row.dataset.lab };
    else if (!lastDay || lastDay.hash !== location.hash) return;
    const dd = lastDay;
    const r2 = view.querySelector('.hb-r2');
    if (r2 && !r2.querySelector('.day-chip')) { // chip thứ 5 của hàng chip hub (không thêm hàng)
      const a = document.createElement('a'), lab = dd.lab;
      a.className = 'hb-c day-chip day-bar'; a.href = dd.href; a.setAttribute('aria-label', (lab ? lab + ' · ' : '') + t('Ngày {n}', { n: dd.n }));
      a.innerHTML = '<span><svg class="i" aria-hidden="true" focusable="false"><use href="#i-calendar"/></svg><b></b></span>'; a.querySelector('b').textContent = dd.ok + '/' + dd.of;
      r2.appendChild(a); if (row) row.remove(); return;
    }
    const ts = document.querySelector('.topbar .top-stats'), eb = view.querySelector('.lk-exitbar');
    const tsOn = ts && ts.offsetParent && getComputedStyle(ts).visibility !== 'hidden' && !document.body.classList.contains('focus'); // màn tập trung: thanh trên ẩn bằng visibility (offsetParent vẫn có)
    const host = tsOn ? ts : eb;
    if (host) { // MỘT thanh: chip vào thanh trên (hoặc thanh thoát bài), bỏ hàng riêng ~60 px
      if (!host.querySelector('.day-chip')) {
        const c = document.createElement('a'), lab = dd.lab; c.className = 'pill day-chip day-bar'; /* day-bar: móc cho test/đọc màn hình – thanh tiến độ buổi học nay là chip trong thanh trên/thanh thoát */ c.href = dd.href; c.style.minHeight = '44px'; c.style.display = 'inline-flex'; c.style.alignItems = 'center'; // vùng chạm ≥44
        c.setAttribute('aria-label', (lab ? lab + ' · ' : '') + t('Ngày {n}', { n: dd.n }));
        c.textContent = dd.ok + '/' + dd.of; c.style.cssText = 'min-width:44px;min-height:44px;padding:0 .3rem;display:inline-flex;align-items:center;justify-content:center'; // chỉ "a/b": 375 px không đẩy nút ra ngoài màn
        if (host === ts) {
          ts.insertBefore(c, ts.querySelector('#streakPill') || ts.firstChild);
          if (ts.lastElementChild.getBoundingClientRect().right > document.documentElement.clientWidth || ts.firstElementChild.getBoundingClientRect().left < 0) { c.remove(); return; } // vẫn không đủ chỗ → giữ hàng riêng
          if (App.onCleanup) App.onCleanup(() => c.remove());
        } else { c.style.marginInlineStart = 'auto'; host.appendChild(c); }
      }
      if (row) row.remove(); return;
    }
    if (!row) return;
    const hd = document.querySelector('header.fixed'), mn = view.querySelector('main');
    if (hd && mn && !mn.contains(row)) { row.style.margin = '0 var(--sp-4) var(--sp-2)'; mn.prepend(row); }
  }
  g.PathDay = Object.assign(g.PathDay || {}, { place });

  // ---------- Thanh tiến độ buổi học trên trang bài tập ----------
  async function bar() {
    await load(); await TK().ready(curTr());
    if (settleExt()) { const d0 = find(ls('daySess')); if (d0) await finishIf(d0); }
    const d = find(ls('daySess')); if (!d || d.done) { ls('daySess', null); return; }
    const view = App.view; if (view.querySelector('.day-bar')) return;
    const st = plan(d), okN = st.filter(s => s.ok).length;
    view.insertAdjacentHTML('afterbegin', `<a class="day-bar" href="#/day/${d.n}" data-n="${d.n}" data-ok="${okN}" data-of="${st.length}" data-lab="${t('{a}/{b} hoạt động', { a: okN, b: st.length })}"><span>📅 ${t('Ngày {n}', { n: d.n })}</span><span class="progress" aria-hidden="true"><i style="width:${okN / st.length * 100}%"></i></span><span>${okN}/${st.length}</span><span class="sr-only">${t('{a}/{b} hoạt động', { a: okN, b: st.length })}</span><span aria-hidden="true">›</span></a>`);
    css();
    place(view);
  }

  // ---------- Xong 1 lượt luyện (study.js → 'lexkite:practice-done') ----------
  async function done(det) {
    await load();
    const m = /^topic:(.+)$/.exec(det.src || ''), sid = m ? m[1] : '';
    let d = sid.includes('~') ? find(sid) : find(ls('daySess'));
    const st = d && plan(d), s = st && st.find(x => x.mode === det.mode && (x.src ? x.src === det.src : sid === d.id));
    if (!s) { // không thuộc buổi học theo ngày → màn thưởng theo bài như cũ
      if (m && !sid.includes('~') && P().STAGES.some(x => x.units.includes(sid))) return PathReward.done(det, sid, P());
      return;
    }
    if (det.pct === 0 && /^(mcq|cloze|listen|review)$/.test(s.k)) return; // 0 câu đúng (bấm "Không biết" hết) ≠ xong bước – màn kết giữ nút Làm lượt mới
    if (det.mode === 'learn' && det.items) { // từ vừa học vào flashcard + đánh dấu đã gặp (như path-reward.js)
      const now = Date.now(), IX = (g.IELTS_DATA || {}).INDEX || {};
      for (const w of det.items) {
        if (g.Distract && Distract.isFunc(w)) continue; // and/of/the: dạy trong bài, không thành thẻ ôn
        if (!App.inDeck(w.word)) await App.addWord(IX[w.word.toLowerCase()] || w, null, { silent: true });
        await Core.Cards.patch(w.word, c => { if (c.srs && !c.srs.last) c.srs = { ...c.srs, last: now, due: now + 6e5 }; }).catch(() => {});
      }
      state.cards = await Core.Cards.mine();
    }
    if (det.wait) await det.wait.catch(() => {});
    if (s.k !== 'test') mark(d.key, s.k);
    d = find(d.id); const fin = await finishIf(d);
    const st2 = plan(d), nx = st2.find(x => !x.ok), ds = days(), next = ds[d.n];
    PathReward.show({ unit: { topic: { name: t('Ngày {n}', { n: d.n }) + ': ' + d.unit.topic.name, emoji: '📅' } },
      steps: st2.map(x => ({ m: x.k, em: x.em, name: x.name, ok: x.ok, href: x.href })),
      next: nx ? { name: nx.name, href: nx.href, same: 1 } : fin || d.rec.done ? (next ? { name: t('Ngày {n}', { n: next.n }) + ' · ' + next.unit.topic.name, emoji: '📅', href: '#/day/go' } : { name: t('Tiếp theo học gì?'), emoji: '🧭', href: '#/path', end: 1 }) : { name: d.unit.topic.name, emoji: '📅', href: '#/day/go' },
      title: fin ? '🎉 ' + t('Hoàn thành Ngày {n}!', { n: d.n }) : '' });
    // Nút bước kế tiếp trong buổi: giữ phiên + bộ đếm cho bước ngoài bộ luyện
    const cta = App.view.querySelector('.path-reward .btn.primary');
    if (cta && nx) cta.addEventListener('click', () => { ls('daySess', d.id); if (nx.tap) mark(d.key, nx.k); else if (nx.ext) ls('dayExt', JSON.stringify({ id: d.key, k: nx.k, c: nx.ext, base: dayCnt(nx.ext), day: Core.todayKey() })); });
  }

  // ---------- Kế hoạch hôm nay: "Ngày N" là việc chính (plan.js) ----------
  async function todayTask() {
    await load(); const tr = curTr(); await TK().ready(tr); settleExt();
    const ds = days(), k = Core.todayKey();
    const doneToday = ds.filter(d => d.rec.done && Core.todayKey(new Date(d.rec.done)) === k).pop();
    const cur = ds.find(d => d.status === 'current');
    const d = doneToday && (!cur || !(cur.rec.s || []).length) ? doneToday : cur; if (!d) return null;
    const st = plan(d), okN = st.filter(s => s.ok).length;
    return { em: tr.em, day: d.n, track: tr.name, sw: TK().switcher('home'), started: okN > 0, t: t('Ngày {n}', { n: d.n }) + ': ' + d.unit.topic.name, sub: `${tr.name} · ${d.unit.stage.name} · ${t('{a}/{b} hoạt động', { a: okN, b: st.length })}`, href: '#/day/' + d.n, mins: minsOf(st), done: d.done, unit: d.unit };
  }

  g.DayPath = { days: () => load().then(() => days()), daysOf: tr => load().then(() => days(tr)), plan, map, page, bar, done, todayTask, tracks: (...a) => TK().page(...a) };
})(self);
