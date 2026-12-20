/* 🏅 Lõi thuần bài Can-do hằng tháng (docs/specs/cando-monthly.md PR-B) – không DOM, test: scripts/test/cando-monthly.mjs.
 * CandoCore.level(settings, avail) → cấp đề (ước tính #/outcome gần nhất → settings.placement.band → A2, gần nhất trong số cấp đã có nội dung)
 * .form(hist, lv) → đề kế tiếp (1–6, chưa làm trước; làm hết thì xoay vòng sau đề gần nhất) · .due(hist, now) → { due, days } (30 ngày/lần)
 * .grade(items, ans) → { score, ok: [cando…], bad: [i…] } · .band(score) → top|good|mid|low · .merge(a, b) gộp theo at (đồng bộ 2 máy)
 * .tokens(answer, seed) → từ xáo trộn (khác thứ tự gốc) · .same(a, b) so câu bỏ dấu câu/hoa thường · .cert(score) ≥ 8 → có chứng nhận */
(function (g) {
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'], DAY = 864e5, GAP = 30, FORMS = 6, KEEP = 36;
  const norm = l => { const m = String(l || '').toUpperCase().match(/^(A1|A2|B1|B2|C1|C2)/); return m ? (m[1] === 'C2' ? 'C1' : m[1]) : ''; };
  const hist = st => (st && Array.isArray(st.cando) ? st.cando.filter(x => x && x.at && x.lv) : []);
  function level(st, avail) {
    let lv = '';
    const oc = st && st.outcomes && st.outcomes.checks;
    if (oc && oc.length && g.Outcomes && g.Outcomes.estimate) { try { lv = norm(g.Outcomes.estimate(oc[oc.length - 1]).all); } catch (e) { lv = ''; } }
    if (!lv) lv = norm(st && st.placement && st.placement.band);
    if (!lv) lv = 'A2';
    const av = (avail || []).filter(x => LV.includes(x));
    if (av.length && !av.includes(lv)) { const i = LV.indexOf(lv); lv = av.slice().sort((a, b) => Math.abs(LV.indexOf(a) - i) - Math.abs(LV.indexOf(b) - i) || LV.indexOf(a) - LV.indexOf(b))[0]; }
    return lv;
  }
  function form(h, lv) {
    const done = h.filter(x => x.lv === lv).map(x => x.form);
    for (let f = 1; f <= FORMS; f++) if (!done.includes(f)) return f;
    return (done[done.length - 1] % FORMS) + 1;
  }
  function due(h, now) {
    const l = h[h.length - 1]; if (!l) return { due: true, days: 0 };
    const d = Math.ceil((l.at + GAP * DAY - now) / DAY);
    return { due: d <= 0, days: Math.max(0, d) };
  }
  const plain = s => String(s || '').toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const same = (a, b) => !!plain(a) && plain(a) === plain(b);
  function grade(items, ans) {
    const ok = [], bad = [];
    items.forEach((it, i) => { const a = ans[i]; (it.type === 'order' ? same(a, it.answer) : a === it.answer) ? ok.push(it.cando) : bad.push(i); });
    return { score: ok.length, ok, bad };
  }
  const band = s => (s >= 9 ? 'top' : s >= 7 ? 'good' : s >= 5 ? 'mid' : 'low');
  const cert = s => s >= 8;
  function merge(a, b) {
    const m = new Map();
    for (const x of [].concat(a || [], b || [])) if (x && x.at && x.lv) m.set(x.at, x);
    return [...m.values()].sort((x, y) => x.at - y.at).slice(-KEEP);
  }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function tokens(answer, seed) {
    const w = String(answer || '').trim().split(/\s+/).filter(Boolean), r = rng(seed);
    if (w.length < 2) return w;
    for (let k = 0; k < 8; k++) {
      const x = w.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
      if (x.join(' ') !== w.join(' ')) return x;
    }
    return w.slice(1).concat(w[0]);
  }
  const seedOf = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  g.CandoCore = { LV, GAP, FORMS, norm, hist, level, form, due, grade, band, cert, merge, tokens, same, seedOf };
})(typeof self !== 'undefined' ? self : this);
