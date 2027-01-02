/* 🎚️ Độ khó thích ứng cho mini-game (ROADMAP-17-12 #23 phần 3): nhớ kết quả 5 ván gần nhất MỖI game trên máy ('vb.adapt', không gửi đi) → level(id, lo, hi) = -1 (dễ hơn) khi trung bình < lo,
   +1 (khó hơn) khi ≥ hi, 0 khi chưa đủ 3 ván hoặc ở giữa. Game tự quyết "dễ/khó" nghĩa là gì (Wordle: độ dài từ; Đàn trọng âm: số câu). Không đổi XP/ngưỡng/cổng nào.
   Tắt khẩn: localStorage 'lk.noadapt' = '1' hoặc cfg từ xa `adapt_off` → luôn 0 và không ghi. Gói lười cùng game (bundles.js pwd/ppn). Test: scripts/test/game-adapt.mjs. */
(function (g) {
  const KEY = 'vb.adapt', N = 5, MIN = 3, ls = () => { try { return g.localStorage; } catch (e) { return null; } };
  const off = () => { try { const s = ls(); if (s.getItem('lk.noadapt') === '1') return true; const c = JSON.parse(s.getItem('lk.cfg') || 'null'), v = c && c.v && c.v.adapt_off; return v === true || v === '1' || v === 'true'; } catch (e) { return false; } };
  const load = () => { try { const o = JSON.parse(ls().getItem(KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
  /** ghi 1 ván: score 0..1 (thắng = 1, độ chính xác = acc/100) */
  function record(id, score) {
    if (off() || !/^[a-z]{2,20}$/.test(id || '') || !(score >= 0)) return;
    try { const o = load(), a = Array.isArray(o[id]) ? o[id].filter(x => x >= 0 && x <= 1) : []; a.push(Math.round(Math.min(1, score) * 100) / 100); o[id] = a.slice(-N); ls().setItem(KEY, JSON.stringify(o)); } catch (e) { /* bỏ qua */ }
  }
  /** -1 | 0 | +1 */
  function level(id, lo, hi) {
    if (off()) return 0;
    const a = load()[id]; if (!Array.isArray(a)) return 0; const v = a.filter(x => x >= 0 && x <= 1).slice(-N); if (v.length < MIN) return 0;
    const m = v.reduce((s, x) => s + x, 0) / v.length; return m < lo ? -1 : m >= hi ? 1 : 0;
  }
  g.GameAdapt = { record, level, off, N, MIN };
})(typeof self !== 'undefined' ? self : this);
