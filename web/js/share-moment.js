/* 🏆 Khoe mốc chuỗi đúng lúc (tải lười – gói 'shmoment'; ROADMAP-17-12 #9 điểm chạm): chuỗi đạt ĐÚNG 7 / 30 / 100 ngày → 1 hộp nhẹ mời khoe thẻ mốc (js/share-card.js, kind m7|m30|m100).
 * Chuẩn thông báo (docs/specs/notifications.md): mỗi mốc tối đa 1 lần đời, ≤ 1 hộp/ngày, không chen khi có hộp khác đang mở / vừa hỏi quyền nhắc học / học sinh lớp học / dưới 13 tuổi / đang ẩn,
 * không chặn học; đóng bằng nút/X/Esc đều là "để sau" (không hỏi lại mốc đó). Tắt khẩn: vb.flag.shms = '0' (máy này) hoặc cấu hình từ xa shms = '0' (mọi người). Mặc định BẬT.
 * Đo ẩn danh /api/hit: shms_<v|c|x>_<7|30|100> (xem · khoe · để sau). Phần thuần (scripts/test/share-moment.mjs): pick · on. */
(function (g) {
  'use strict';
  const DAY = 864e5, MS = [7, 30, 100], KEY = 'lk.shms';
  const tr = (k, p) => (g.t ? g.t(k, p) : String(k).replace(/\{(\w+)\}/g, (m, n) => (p && p[n] != null ? p[n] : m)));
  const rd = () => { try { const v = JSON.parse(g.localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
  const wr = v => { try { g.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const ev = (a, m) => { try { navigator.sendBeacon('/api/hit', JSON.stringify({ t: 'q', ev: 'shms_' + a + '_' + m })); } catch (e) { /* bỏ qua */ } };

  /** on(local:'0'|'1'|null, cfg:{shms}) → bool – cờ máy ('0' tắt, '1' bật) > cấu hình từ xa shms '0'/false (tắt khẩn); mặc định BẬT */
  function on(local, cfg) {
    if (local === '0' || local === '1') return local === '1';
    const v = cfg && cfg.shms; return !(v === '0' || v === false || v === 'false');
  }
  /** pick({ streak, rec:{ shown:{mốc: ms}, last }, now, blocked }) → 7 | 30 | 100 | 0 – chỉ khi chuỗi đúng mốc, mốc chưa hiện, hôm nay chưa hiện hộp nào, không bị chặn */
  function pick(c) {
    const rec = c.rec || {}, shown = rec.shown || {};
    if (c.blocked || !MS.includes(c.streak) || shown[c.streak]) return 0;
    if (rec.last && c.now - rec.last < DAY) return 0;
    return c.streak;
  }

  let busy = false;
  async function consider() {
    if (busy) return; busy = true;
    try {
      const A = g.App, ls = k => { try { return g.localStorage.getItem(k); } catch (e) { return null; } }, cfg = (() => { try { return JSON.parse(ls('lk.cfg') || '{}').v || {}; } catch (e) { return {}; } })();
      if (!A || !A.streak || !on(ls('vb.flag.shms'), cfg)) return;
      const modal = document.getElementById('modal'), ask = (() => { try { return (JSON.parse(ls('lk.reask') || '{}') || {}).at || 0; } catch (e) { return 0; } })(), now = Date.now();
      const blocked = ls('lk.edu') === '1' || ls('lk.u13') === '1' || !modal || !modal.hidden || now - ask < 2 * DAY || document.hidden;
      const rec = rd(), m = pick({ streak: A.streak(), rec, now, blocked }); if (!m) return;
      rec.shown = rec.shown || {}; rec.shown[m] = now; rec.last = now; wr(rec); ev('v', m);
      const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
      const box = g.UI.modal(`<div class="stack" style="text-align:center"><h2 id="smT" style="margin:0">🏆 ${esc(tr('Mốc {n} ngày liên tục!', { n: m }))}</h2><p class="small muted" id="smD" style="margin:0">${esc(tr('Bạn kiên trì thật! Khoe cho bạn bè cùng học nhé?'))}</p>
        <button class="btn primary block" id="smGo" style="min-height:48px">📤 ${esc(tr('Khoe thành tích'))}</button><button class="btn ghost block" data-close id="smNo" style="min-height:44px">${esc(tr('Để sau'))}</button></div>`);
      if (!box) return;
      box.setAttribute('aria-labelledby', 'smT'); box.setAttribute('aria-describedby', 'smD');
      let acted = false;
      box.querySelector('#smGo').addEventListener('click', () => { acted = true; ev('c', m); g.UI.closeModal(); setTimeout(() => A.need('share').then(() => g.ShareCard.open(0)).catch(() => {}), 150); });
      const mo = new MutationObserver(() => { if (document.getElementById('modal').hidden) { mo.disconnect(); if (!acted) ev('x', m); } });
      mo.observe(document.getElementById('modal'), { attributes: true, attributeFilter: ['hidden'] });
    } finally { busy = false; }
  }
  // Sau khi xong bài/bài thi (chờ 9 s: sau màn thưởng, sau hộp mời cài app 6 s) và khi mở lại app
  const later = why => setTimeout(() => consider().catch(() => {}), why === 'lesson' ? 9000 : 5000);
  for (const e of ['practice-done', 'test-done', 'lesson-done']) addEventListener('lexkite:' + e, () => later('lesson'));
  if (!document.hidden) setTimeout(() => later('open'), 9000);
  g.ShareMoment = { pick, on, consider, MS };
})(window);
