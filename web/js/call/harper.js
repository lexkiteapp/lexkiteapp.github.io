/* Harper: sửa ngữ pháp nâng cao cho bản chữ cuộc gọi (docs/specs/ai-speaking-first.md T4). Tắt mặc định; chỉ tải ~20 MB khi người dùng bật ở Cài đặt.
 * Chỉ bản web (add-on: CWS cấm mã tải từ xa; app gốc: không nạp mã từ mạng). CallHarper.fix(text) → Promise<câu đã sửa | null>; lỗi/quá hạn → null (luật Call vẫn chạy). */
(function (g) {
  const web = () => !g.Store?.isExtension && !g.VBNative?.is && typeof Worker !== 'undefined';
  const on = () => { try { return web() && !!g.App?.state?.settings?.harper; } catch (e) { return false; } };
  let w = null, id = 0, ready = false; const pend = new Map();
  const dead = () => { for (const [, r] of pend) r(null); pend.clear(); try { w && w.terminate(); } catch (e) { /* đã dừng */ } w = null; ready = false; };
  function spawn() {
    if (w) return w;
    w = new Worker('js/call/harper-worker.js', { type: 'module' });
    w.onmessage = ({ data: d }) => { if (d.type === 'ready') ready = true; else if (d.type === 'fixed') { const r = pend.get(d.id); pend.delete(d.id); r && r(d.out); } else if (d.type === 'fail') { const r = pend.get(d.id); if (r) { pend.delete(d.id); r(null); } else dead(); } };
    w.onerror = dead; return w;
  }
  /** Tải sẵn (gọi khi người dùng vừa bật) – resolve true khi sẵn sàng. */
  const warm = () => new Promise(res => { if (!web()) return res(false); try { spawn().postMessage({ type: 'load' }); } catch (e) { return res(false); } const t0 = Date.now(), tick = () => ready ? res(true) : !w || Date.now() - t0 > 90000 ? res(false) : setTimeout(tick, 300); tick(); });
  const fix = (text, ms = 20000) => new Promise(res => {
    if (!on()) return res(null);
    let k; try { k = ++id; pend.set(k, res); spawn().postMessage({ type: 'fix', id: k, text }); } catch (e) { pend.delete(k); return res(null); }
    setTimeout(() => { if (pend.delete(k)) res(null); }, ms);
  });
  const why = () => g.t('Gợi ý thêm từ bộ kiểm tra ngữ pháp trên máy (Harper).');
  g.CallHarper = { on, web, warm, fix, why };
})(window);
