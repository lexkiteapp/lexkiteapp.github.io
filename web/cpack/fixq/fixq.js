/* FIXQ – "Sửa lỗi cuối bài" (ROADMAP-17-12 #11): hết lượt quiz thì làm lại đúng các câu vừa sai (≤ 5, xáo thứ tự) trước màn kết quả.
 * Không đổi điểm/XP gốc; gói lười 'fixq' nạp từ study.js (runQuiz). Nhóm thử 50/50 như D5: lk.fixqb ∈ [0,100): [0,p) = on, [50,50+p) = đối chứng (p = cfg fixq_pct, mặc định 50);
 * cfg fixq='0' tắt khẩn · '1' bật cho mọi người (không đo) · lk.fixq / ?fixq=0|1 ép tay. Demo / sandbox / trình duyệt tự động không bao giờ vào nhóm.
 * Đo (App.habTrack, 1 lượt/máy/ngày/sự kiện): fx_<on|c>_seen (lượt có câu sai) · fx_on_done (xong vòng sửa) · fx_on_ok (đúng ≥ 1 câu lần 2) · fx_on_all (đúng hết).
 * Tỉ lệ đúng lần 2 ≈ ok / done (mục tiêu ≥ 70 %); D7 theo nhóm đọc từ seen on/c. */
(function (g) {
  const App = g.App, CAP = 5;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } } };
  const OFF = () => /[?&](sandbox|demo)=/.test(location.search + location.hash) || !!(navigator && navigator.webdriver);
  const cfg = () => { try { return (JSON.parse(ls.get('lk.cfg') || '{}') || {}).v || {}; } catch (e) { return {}; } };
  /** Nhóm thử: 'on' | 'off' (đối chứng) | '' (ngoài thử nghiệm). */
  const arm = () => { try { if (OFF()) return ''; const c = cfg(), p = c.fixq_pct == null ? 50 : +c.fixq_pct; if (c.fixq === '0' || c.fixq === '1' || !(p > 0 && p <= 50)) return ''; let b = ls.get('lk.fixqb'); if (b == null || isNaN(+b) || +b < 0 || +b > 99) { b = String(Math.floor(Math.random() * 100)); ls.set('lk.fixqb', b); } return +b < p ? 'on' : +b >= 50 && +b < 50 + p ? 'off' : ''; } catch (e) { return ''; } };
  const on = () => { try { const q = /[?&]fixq=([01])\b/.exec(location.search + location.hash); if (q) ls.set('lk.fixq', q[1]); const f = ls.get('lk.fixq'); if (f === '1' || f === '0') return f === '1'; const c = cfg(); return OFF() || c.fixq === '0' ? false : c.fixq === '1' || arm() === 'on'; } catch (e) { return false; } };
  const tag = () => { const a = arm(); return a === 'on' ? 'on' : a === 'off' ? 'c' : ''; };
  const track = e => { const a = tag(); if (a && App.habTrack && (a === 'on' || e === 'seen')) App.habTrack('fx_' + a + '_' + e); };
  /** Hàng đợi sửa: các câu sai (mỗi từ một lần), xáo thứ tự, ≤ CAP. */
  function pick(wq, rnd = Math.random) {
    const seen = new Set(), a = [];
    for (const q of wq || []) { const k = q && q.w && q.w.word; if (k && !seen.has(k)) { seen.add(k); a.push({ ...q, hard: false }); } }
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, CAP);
  }
  // Chữ hiển thị nằm ở đây (gói lười) để khung không gánh thêm chuỗi: study.js chỉ gọi head()/sum()
  const head = () => g.t('Sửa lỗi cuối bài'), sum = (ok, n) => g.t('Sửa lại {ok}/{n} câu vừa sai', { ok, n });
  g.FixQ = { CAP, arm, on, track, pick, head, sum };
})(typeof self !== 'undefined' ? self : this);
