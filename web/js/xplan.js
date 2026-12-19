/* 🎯 "3 việc tuần này" sau mỗi bài thi thử (IELTS · TOEIC · TOEFL · Cambridge): phân loại lỗi theo kỹ năng/Part → 3 việc cụ thể
 * → lưu Store 'xplan' (plan.js đưa việc chưa làm vào kế hoạch Hôm nay) + đếm ngược ngày thi & band mục tiêu. Chỉ số đếm: exam_plan_seen / exam_plan_open.
 * XPlan.make(parts) thuần (có test): parts = [{ key, label, s: 0..1, href, wrong? }]. */
(function (g) {
  const { Store, todayKey } = Core, e = s => UI.esc(s);
  const pct = s => Math.round(s * 100);
  // Chọn 3 việc: 2 phần yếu nhất (đã hoặc chưa đủ 70%) + 1 việc ôn lỗi (SRS) hoặc xem dạng yếu
  function make(parts, mistakes) {
    const ps = parts.filter(p => p && p.s != null && isFinite(p.s)).sort((a, b) => a.s - b.s), w = ps.slice(0, 2), out = [];
    w.forEach((p, i) => out.push({ id: 'w' + i, em: i ? '🔁' : '🎯', t: t('Luyện lại {part} (đang {p}%)', { part: p.label, p: pct(p.s) }), sub: i ? t('Phần yếu thứ hai – 10 phút, làm xong xem lời giải') : t('Phần yếu nhất – 15 phút, làm xong xem lời giải'), href: p.href, mins: i ? 10 : 15, done: 0 }));
    if (mistakes > 0) out.push({ id: 's', em: '📕', t: t('Làm lại {n} lỗi sai vừa rồi', { n: Math.min(mistakes, 20) }), sub: t('Tự nhớ lại đáp án – ôn cách quãng trong Sổ lỗi sai'), href: '#/mistakes?retry=1', mins: Math.min(10, 2 + mistakes), done: 0 });
    else out.push({ id: 's', em: '📊', t: t('Xem dạng câu hỏi yếu nhất'), sub: t('Biết mình mất điểm ở dạng nào để luyện đúng chỗ'), href: '#/qstats', mins: 3, done: 0 });
    return out.slice(0, 3);
  }
  const goalOf = exam => { const s = App.state.settings, go = s.goal; return go && go.date && (!exam || go.exam === exam || go.exam === 'ieltsgt' && exam === 'ielts') ? go : null; };
  function card(rec) {
    const go = goalOf(rec.exam), left = go ? Core.daysTo(go.date) : NaN, tg = go ? App.goalLabel(go) : '';
    const head = go && left >= 0 ? `<div class="tiny muted">${t('Còn {n} ngày đến kỳ thi', { n: left })}${tg ? ' · ' + t('mục tiêu {b}', { b: e(tg) }) : ''}</div>` : `<div class="tiny muted"><a href="#/goal">${t('Đặt ngày thi & mục tiêu')} →</a></div>`;
    return `<div class="card xplan" data-xp="1"><h3 style="margin:0 0 .2rem">🗓️ ${t('3 việc tuần này')}</h3>${head}
      ${rec.tasks.map(x => `<a class="row between nowrap" href="${e(x.href)}" data-xt="${x.id}" style="padding:.55rem 0;border-top:1px solid var(--line);color:var(--text)"><span><span aria-hidden="true">${x.em}</span> <b>${e(x.t)}</b><span class="small muted" style="display:block">${e(x.sub)}</span></span><span class="tiny muted">${t('{n} phút', { n: x.mins })}</span></a>`).join('')}
      <div class="tiny muted" style="margin-top:.4rem">${t('Các việc này cũng xuất hiện trong kế hoạch Hôm nay.')}</div></div>`;
  }
  async function show(host, exam, parts) {
    if (!host || !parts || !parts.length) return null;
    const mistakes = ((await Store.get('mistakes', [])) || []).filter(x => !x.fixed).length;
    const rec = { exam, at: Date.now(), wk: todayKey(), tasks: make(parts, mistakes) };
    await Store.set('xplan', rec);
    host.innerHTML = card(rec);
    if (App.habTrack) App.habTrack('exam_plan_seen');
    host.querySelectorAll('a[data-xt]').forEach(a => a.addEventListener('click', () => { const x = rec.tasks.find(y => y.id === a.dataset.xt); if (x && !x.done) { x.done = 1; Store.set('xplan', rec); if (App.habTrack) App.habTrack('exam_plan_open'); } }));
    return rec;
  }
  g.XPlan = { make, card, show };
})(window);
