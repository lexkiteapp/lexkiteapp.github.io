// Web Worker (module): Harper chạy trên máy, nạp lười từ jsDelivr (WASM ~20 MB, CDN miễn phí) – chỉ khi người dùng bật ở Cài đặt (web/js/call/harper.js).
// Nhận { type:'load' } · { type:'fix', id, text } → trả { type:'ready'|'fail'|'fixed', id?, out? }. Lời người học không gửi đi đâu: chỉ tải thư viện về.
import { fixText, HARPER_V } from './harper-fix.mjs';
const CDN = 'https://cdn.jsdelivr.net/npm/harper.js@' + HARPER_V + '/dist/';
let linter = null, loading = null;
const load = () => loading || (loading = (async () => {
  const [{ LocalLinter }, { binary }] = await Promise.all([import(CDN + 'index.js'), import(CDN + 'binary.js')]);
  linter = new LocalLinter({ binary }); await linter.setup();
})());
self.onmessage = async ({ data: d }) => {
  try {
    if (d.type === 'load') { await load(); self.postMessage({ type: 'ready' }); }
    else if (d.type === 'fix') { await load(); self.postMessage({ type: 'fixed', id: d.id, out: await fixText(linter, d.text) }); }
  } catch (e) { self.postMessage({ type: 'fail', id: d.id, error: String((e && e.message) || e) }); }
};
