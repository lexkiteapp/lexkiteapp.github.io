/* 🎭 TeacherMood – một trạng thái cảm xúc giáo viên cho cả app (spec upgrade-2026-11 Đợt 2 #3, cổng scripts/test/teacher-mood.mjs). Tư thế Chars + Chars.POSE_EMO.
 * Đứng yên ≥ 45 s trên màn có giáo viên → gợi ý chữ 1 lần/màn, ≤ 3/ngày, không tiếng, không khi tab ẩn/hộp thoại/đang gõ; lớp cố định → CLS 0. */
(function (g) {
  const RULES = { answer: (s, d) => (d.ok ? (s.ok++, (s.bad = 0), 'cheer') : (s.bad++, (s.ok = 0), s.bad > 1 ? 'encourage' : 'concern')), streak: () => 'laugh', streakLost: () => 'empathy', idle: () => 'encourage' };
  const machine = () => { const s = { ok: 0, bad: 0 }; return { feed(type, d = {}) { const r = RULES[type]; if (!r) return null; const p = r(s, d); return { type, pose: p, emo: ((g.Chars || {}).POSE_EMO || {})[p] || p }; }, state: () => ({ ...s }) }; };
  const M = machine(), subs = new Set(), tell = m => subs.forEach(f => { try { f(m); } catch (e) { /* bỏ qua */ } });
  const emit = (type, d) => { const m = M.feed(type, d); if (m) tell(m); if (type === 'answer' && api.say) { const s = M.state(); if (d && d.ok && s.ok === 3) api.say('threeRight'); else if (d && !d.ok && s.bad === 2) api.say('twoWrong'); } return m; };
  const api = g.TeacherMood = { machine, emit, on: f => (subs.add(f), () => subs.delete(f)), state: M.state, IDLE: 45000 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  const D = g.document; if (!D || !g.addEventListener) return;
  const day = () => new Date().toDateString(), seen = new Set(); let tm = 0, el = null, hideT = 0;
  const used = () => { try { const v = JSON.parse(localStorage.getItem('lk.moodHint') || '{}'); return v.d === day() ? v.n : 0; } catch (e) { return 0; } };
  const busy = () => D.hidden || D.querySelector('#modal:not([hidden]), dialog[open]') || (/^(INPUT|TEXTAREA)$/.test((D.activeElement || {}).tagName) && D.activeElement.value);
  const hide = () => { clearTimeout(hideT); if (el && !el.hidden) { el.hidden = true; tell({ type: 'calm' }); } };
  function fire() {
    const k = (g.location.hash || '#/').split('?')[0]; if (seen.has(k) || !D.querySelector('#view .tslot, #view .tch') || busy() || used() >= 3) return;
    seen.add(k); try { localStorage.setItem('lk.moodHint', JSON.stringify({ d: day(), n: used() + 1 })); } catch (e) { /* bỏ qua */ }
    if (!el) { el = D.createElement('div'); el.className = 'tm-hint'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); D.body.appendChild(el);
      D.head.insertAdjacentHTML('beforeend', '<style>.tm-hint{position:fixed;z-index:60;left:50%;top:calc(env(safe-area-inset-top,0px) + 72px);transform:translateX(-50%);max-width:min(92vw,420px);padding:10px 16px;border-radius:16px;background:var(--surface-2);color:var(--text);border:1px solid var(--line-2);box-shadow:0 6px 20px rgb(0 0 0/.16);font:600 14px/1.4 inherit;text-align:center;pointer-events:none}.tm-hint[hidden]{display:none}@media (prefers-reduced-motion:no-preference){.tm-hint{animation:tm-in .2s ease-out both}@keyframes tm-in{from{opacity:0}}}</style>'); }
    el.textContent = '💡 ' + (g.t ? g.t('Cần giúp không? Cứ thử nhé – sai cũng không sao, mình học từ đó.') : ''); el.hidden = false; emit('idle'); hideT = setTimeout(hide, 8000);
  }
  // 💬 D10 "Nhân vật có trí nhớ": một câu ấm theo ngữ cảnh thật (cpack/teach/lines, 60 câu), sau cờ tmem. ≤ 1 câu/màn, ≤ 2/ngày, không tiếng tự phát, không nêu số chuỗi đã mất.
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* riêng tư */ } } };
  const tcfg = () => { try { return JSON.parse(LS.get('lk.cfg') || '{}').v || {}; } catch (e) { return {}; } };
  const tb = () => { let b = LS.get('lk.tb'); if (b == null || isNaN(+b)) { b = String(Math.floor(Math.random() * 100)); LS.set('lk.tb', b); } return +b; };
  // Cờ tmem: ?tmem=1/0 thử máy này > config tmem '0' tắt khẩn / '1' bật hết > tmem_pct (≤ 50): lk.tb < pct bật, [50, 50+pct) đối chứng cùng cỡ
  const tmArm = () => { const c = tcfg(), p = +c.tmem_pct; if (c.tmem === '0' || c.tmem === '1' || !(p > 0 && p <= 50)) return ''; const b = tb(); return b < p ? 'on' : b >= 50 && b < 50 + p ? 'off' : ''; };
  const tmOn = () => { const q = /[?&]tmem=([01])/.exec(g.location.search || ''); if (q) LS.set('lk.tmem', q[1]); const f = LS.get('lk.tmem'); if (f === '1' || f === '0') return f === '1'; const c = tcfg(); if (c.tmem === '0') return false; if (c.tmem === '1') return true; const p = +c.tmem_pct; return p > 0 && tb() < p; };
  if (g.App) g.App.tmemArm = tmArm;
  const MS = [3, 7, 14, 30, 50, 100, 180, 365], dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dstate = () => { try { const v = JSON.parse(LS.get('lk.d10') || '{}'); return v.d === day() ? v : { d: day(), n: 0, last: v.last || {} }; } catch (e) { return { d: day(), n: 0, last: {} }; } };
  const seenSay = new Set(); let sayEl = null, sayT = 0;
  // Neo ở góc dưới-trái ngay trên thanh dưới (gần nút giáo viên), KHÔNG che tiêu đề/thanh trên; cả khối không chặn chạm trừ nút 🔊/✕ (≥ 44 px); tự tắt sau 5 s (dừng khi đang focus nút)
  function place() {
    // Cao hơn MỌI phần tử cố định ở đáy (thanh dưới thật – Stitch hoặc cũ, nút giáo viên…) + 8 px; bỏ thanh bên (cao hơn 40 % khung) và chính bong bóng
    const H = g.innerHeight, vw = D.getElementById('view'), vr = vw ? vw.getBoundingClientRect() : { left: 0 }, left = Math.max(12, Math.round(vr.left) + 12); let top = H;
    for (const x of D.body.querySelectorAll(':scope > *, :scope > * > *')) {
      if (x === sayEl || !x.offsetParent && g.getComputedStyle(x).position !== 'fixed') continue; const cs = g.getComputedStyle(x); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = x.getBoundingClientRect(); if (!r.width || !r.height || r.top < H * 0.6 || r.bottom < H - 2 && r.bottom < H * 0.75 || r.left > left + 360) continue; top = Math.min(top, r.top);
    }
    const sa = parseFloat(g.getComputedStyle(D.documentElement).getPropertyValue('--sab')) || 0;
    sayEl.style.left = left + 'px'; sayEl.style.bottom = Math.round(H - top + 8 + (top >= H ? sa + 8 : 0)) + 'px';
  }
  const hideSay = () => { clearTimeout(sayT); if (sayEl) sayEl.hidden = true; };
  function showSay(text, who) {
    if (!sayEl) { sayEl = D.createElement('div'); sayEl.className = 'tm-say'; sayEl.setAttribute('role', 'status'); sayEl.setAttribute('aria-live', 'polite'); D.body.appendChild(sayEl);
      D.head.insertAdjacentHTML('beforeend', '<style>.tm-say{position:fixed;z-index:60;left:12px;bottom:16px;display:flex;align-items:center;gap:2px;max-width:min(calc(100vw - 24px),360px);padding:4px 4px 4px 14px;border-radius:16px;background:var(--surface-2);color:var(--text);border:1px solid var(--line-2);box-shadow:0 6px 20px rgb(0 0 0/.16);font:600 14px/1.4 inherit;pointer-events:none}.tm-say[hidden]{display:none}.tm-say button{pointer-events:auto;flex:none;min-width:44px;min-height:44px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer}</style>'); }
    const sp = g.TeachLines && g.TeachLines.canSpeak(); // giọng Kokoro đúng nhân vật chỉ có ở tiếng Anh; chỉ phát khi người học bấm (TeachLines.speak)
    sayEl.innerHTML = ''; const s = D.createElement('span'); s.style.padding = '6px 0'; s.textContent = '💬 ' + text; sayEl.appendChild(s);
    const btn = (ic, label, fn) => { const b = D.createElement('button'); b.type = 'button'; b.textContent = ic; b.setAttribute('aria-label', label); b.onclick = fn; b.onfocus = () => clearTimeout(sayT); sayEl.appendChild(b); };
    if (sp) btn('🔊', g.t ? g.t('Nghe') : '', () => g.TeachLines.speak(text, who));
    btn('✕', g.t ? g.t('Đóng') : '', hideSay);
    place(); sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(hideSay, 5000);
  }
  api.say = (ctx, o) => {
    try {
      if (!tmOn() || !g.App || !g.App.need || /[?&](sandbox|demo)=/.test(g.location.search || '')) return;
      const k = (g.location.hash || '#/').split('?')[0]; if (seenSay.has(k) || busy()) return;
      const st = dstate(); if (st.n >= 2) return; seenSay.add(k);
      g.App.need('tlines').then(() => {
        if (!g.TeachLines || (g.location.hash || '#/').split('?')[0] !== k || busy()) return;
        const day0 = Math.floor(Date.now() / 864e5), r = g.TeachLines.pick(ctx, { n: o && o.n, seed: day0 + st.n, last: st.last[ctx] });
        if (!r) return; const s2 = dstate(); s2.n++; s2.last[ctx] = r.i; LS.set('lk.d10', JSON.stringify(s2));
        showSay(r.text, ((g.App.streak ? g.App.streak() : 0) % 2) ? 'carlos' : 'ama'); if (g.App.habTrack) g.App.habTrack('tmem_' + ctx);
      }, () => {});
    } catch (e) { /* bỏ qua */ }
  };
  /** Ngữ cảnh theo trạng thái thật, ưu tiên: mốc chuỗi > lỡ chuỗi > quay lại sau nghỉ > buổi trong ngày. Trang chủ đã có lời chào riêng → bỏ qua (≤ 1 câu/màn) */
  function context() {
    const A = g.App; if (!A || !A.activeDays) return null; const ds = A.activeDays(); if (!ds.size) return null;
    const now = new Date(), n = A.streak ? A.streak() : 0, ms = MS.includes(n) && ds.has(dkey(now));
    if (ms && LS.get('lk.d10ms') !== String(n)) { LS.set('lk.d10ms', String(n)); return { ctx: 'ms', n }; }
    if (!ds.has(dkey(now))) {
      let gap = 0; const d = new Date(now); for (let i = 1; i <= 800; i++) { d.setDate(d.getDate() - 1); if (ds.has(dkey(d))) { gap = i; break; } }
      const ep = LS.get('lk.d10gap'), key = dkey(d); // d = ngày học gần nhất (vòng trên đã lùi theo lịch)
      let prior = 0; if (gap === 2) { const e = new Date(now); e.setDate(e.getDate() - 2); while (ds.has(dkey(e)) && prior < 400) { prior++; e.setDate(e.getDate() - 1); } }
      const lost = gap === 2 && prior >= 2; // lỡ chuỗi: hôm nay + hôm qua trống, trước đó ≥ 2 ngày học liền (tính tại chỗ, không phụ thuộc App.streakLost)
      if ((lost || gap >= 3) && ep !== key) { LS.set('lk.d10gap', key); return { ctx: lost ? 'lost' : gap >= 14 ? 'back14' : gap >= 7 ? 'back7' : 'back3' }; }
    }
    const h = now.getHours(); return { ctx: h >= 22 || h < 4 ? 'late' : h < 11 ? 'morning' : h >= 18 ? 'evening' : null };
  }
  const homeLike = k => /^#?\/?(home)?$/.test(k) || /^#\/(home|lesson)(\/|$)/.test(k);
  const routeSay = () => { const k = (g.location.hash || '#/').split('?')[0]; if (homeLike(k)) return; setTimeout(() => { const c = tmOn() && context(); if (c && c.ctx) api.say(c.ctx, c); }, 1200); };
  api.context = context; api.busy = () => !!busy(); // gỡ lỗi ảnh (scripts/test/d10-shots.mjs)
  g.addEventListener('hashchange', routeSay); if (tmOn()) routeSay();
  const arm = () => { clearTimeout(tm); hide(); if (!D.hidden) tm = setTimeout(fire, api.IDLE); };
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input']) g.addEventListener(e, arm, { capture: true, passive: true });
  g.addEventListener('hashchange', arm); D.addEventListener('visibilitychange', arm); api.arm = arm; arm();
})(typeof self !== 'undefined' ? self : this);
