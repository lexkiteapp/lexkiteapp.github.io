/* D4 – Ôn bằng trò chơi (docs/plans/dispatch-queue.md): Ghép thẻ + Phản xạ lấy ĐÚNG thẻ đến hạn và trả kết quả về FSRS; Hôm nay có lối "Ôn 3 phút bằng trò chơi" khi ≥ 6 thẻ đến hạn.
 * Gói lười 'd4' (cùng cpack/d4/entry.js trong gói u1home). Nhóm thử 50/50 như D2: lk.d4b ∈ [0,100): [0,p) = on, [50,50+p) = đối chứng (p = cfg d4_pct, mặc định 50);
 * cfg d4='0' tắt khẩn · '1' bật cho mọi người (không đo) · lk.d4 / ?d4=0|1 ép tay. Demo / sandbox / trình duyệt tự động không bao giờ vào nhóm.
 * Chấm FSRS (không đổi công thức SRS): sai → Quên (0) · đúng nhưng < 400 ms hoặc sau gợi ý → Khó (1) · đúng bình thường → Nhớ (2). Không bao giờ chấm Nhớ cho trả lời < 400 ms / sau gợi ý.
 * Đo (App.habTrack, 1 lượt/máy/ngày/sự kiện): d4_<on|c>_seen (thấy Hôm nay có ≥ 6 thẻ đến hạn) · _rev (ôn ≥ 1 thẻ trong ngày) · _round (xong ≥ 1 ván) · _m3 (≥ 3 phút chơi). */
(function (g) {
  const App = g.App, MIN_DUE = 6, FAST_MS = 400, ROUND_MS = 3 * 60 * 1000;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const OFF = () => /[?&](sandbox|demo)=/.test(location.search + location.hash) || !!(navigator && navigator.webdriver);
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || '{}') || {}).v || {}; } catch (e) { return {}; } };
  /** Nhóm thử: 'on' | 'off' (đối chứng) | '' (ngoài thử nghiệm). */
  const arm = () => { try { if (OFF()) return ''; const c = cfg(), p = c.d4_pct == null ? 50 : +c.d4_pct; if (c.d4 === '0' || c.d4 === '1' || !(p > 0 && p <= 50)) return ''; let b = ls.get('lk.d4b'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.d4b', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const q = /[?&]d4=([01])\b/.exec(location.search + location.hash); if (q) ls.set('lk.d4', q[1]); const f = ls.get('lk.d4'); if (f === '1' || f === '0') return f === '1'; const c = cfg(); return OFF() || c.d4 === '0' ? false : c.d4 === '1' || arm() === 'on'; } catch (e) { return false; } };
  /** Chấm một câu: ok = đúng; ms = thời gian trả lời; hint = đã xem gợi ý. 0 Quên · 1 Khó · 2 Nhớ. */
  const rate = (ok, ms, hint) => !ok ? 0 : hint || (ms != null && isFinite(ms) && ms < FAST_MS) ? 1 : 2;
  /** Thẻ đến hạn hôm nay (một định nghĩa duy nhất: Core.Cards.dueList). */
  const due = map => g.Core.Cards.dueList(map || App.state.cards, { practicable: true });
  const tag = () => { const a = arm(); return a === 'on' ? 'on' : a === 'off' ? 'c' : ''; };
  const track = e => { const a = tag(); if (a && App.habTrack) App.habTrack('d4_' + a + '_' + e); };
  const day = () => g.Core.todayKey();
  /** Cộng thời gian chơi ván (ms) trong ngày; đủ 3 phút → đo một lần. */
  const played = ms => { const d = day(); let r; try { r = JSON.parse(ls.get('lk.d4m') || '{}'); } catch (e) { r = {}; } if (r.d !== d) r = { d, ms: 0 }; r.ms += Math.max(0, Math.min(ms || 0, 20 * 60 * 1000)); ls.set('lk.d4m', JSON.stringify(r)); if (r.ms >= ROUND_MS) track('m3'); return r.ms; };
  const reviewed = () => { const s = App.state.stats; if (s && s.days && s.days[day()] > 0) track('rev'); };
  let wired = 0;
  const wire = () => { if (wired || !tag()) return; wired = 1; for (const e of ['practice-done', 'test-done', 'lesson-done']) addEventListener('lexkite:' + e, () => setTimeout(reviewed, 300)); };
  /** Một ván = một lượt (idempotent): finish() trả true đúng một lần → chỉ khi đó mới cộng nhiệm vụ ngày / đo. */
  const round = () => { const t0 = Date.now(); let fin = false; return { finish(ms) { if (fin) return false; fin = true; played(ms != null ? ms : Date.now() - t0); track('round'); reviewed(); return true; } }; };
  /** Ghi một kết quả về FSRS: chỉ thẻ ĐẾN HẠN (không đẩy lịch thẻ chưa đến hạn). → true nếu đã ghi. */
  async function record(word, grade) {
    const { SRS, Cards, Stats, endOfToday } = g.Core, k = String(word || '').toLowerCase().trim(), c = App.state.cards[k];
    if (!c || !c.srs || !(c.srs.reps > 0 || c.srs.last) || c.srs.due > endOfToday() || !(grade >= 0 && grade <= 2)) return false;
    c.srs = SRS.review(c.srs, grade); SRS.log(c, grade); App.state.cards[k] = c;
    try { await Cards.update(c); App.state.stats = await Stats.logReview(false); } catch (e) { return false; }
    return true;
  }
  /** Lô kết quả [{ word, grade }] → số thẻ đã ghi. */
  async function recordAll(list) { let n = 0; for (const r of list) if (await record(r.word, r.grade)) n++; return n; }
  /** Ghép thẻ: lỗi theo từ (ghép nhầm có từ đó) → Quên; đúng thì chấm theo thời gian chờ trước khi ghép. */
  const matchGrades = (items, wrong, lat) => items.map(w => ({ word: w.word, grade: rate(!wrong.has(w.word), lat[w.word], false) }));
  /** Phản xạ: % từ nói đúng (≥ 80 Nhớ · ≥ 50 Khó · còn lại Quên). */
  const speakGrade = (pct, ms) => rate(pct >= 50, ms, pct < 80);
  /** Lối vào trên Hôm nay (thẻ chung kiểu ux1-sc30): chỉ nhóm on, ≥ 6 thẻ đến hạn. */
  function today(root) {
    wire();
    const n = due().length; if (n < MIN_DUE || !tag()) return false;
    track('seen'); reviewed();
    const mn = root && root.querySelector('main'); if (!mn || !on() || mn.querySelector('[data-d4]')) return false;
    mn.insertAdjacentHTML('beforeend', `<a class="btn ux1-sc30" data-d4 href="#/practice/match?src=due&d4=1" style="display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;margin:12px 16px 0;flex-wrap:wrap">${g.UI.icon('zap')} ${g.t('Ôn 3 phút bằng trò chơi')}<span class="small muted" style="flex-basis:100%;text-align:center">${g.t('{n} thẻ đến hạn – ghép nhanh, nhớ lâu hơn', { n })}</span></a>`);
    return true;
  }
  App.d4Arm = arm; App.d4On = on;
  g.D4 = { MIN_DUE, FAST_MS, arm, on, rate, due, record, recordAll, matchGrades, speakGrade, round, today, track };
})(typeof self !== 'undefined' ? self : this);
