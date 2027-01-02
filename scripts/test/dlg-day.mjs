// Hội thoại nghe-hiểu trong luồng ngày (web/js/tracks.js, gói comm): cờ mặc định BẬT (kill switch cfg dlg=0), vb.flag.dlg ép máy, cấu hình từ xa dlg bật/tắt, id xoay vòng 30/cấp, chỉ thêm bước khi cờ bật và chưa có "Hội thoại ngắn". Chạy: node scripts/test/dlg-day.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = fs.readFileSync('web/js/tracks.js', 'utf8'); let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; }, ok = (v, m) => { assert.ok(v, m); n++; };
const grab = re => { const m = src.match(re); assert.ok(m, 'không thấy ' + re); return m[0]; };
const code = grab(/const dlgOn = \(\) => \{.*\};/) + '\n' + grab(/const dlgId = \(d, tier\) => .*;/);
const mk = store => { const c = { localStorage: { getItem: k => (k in store ? store[k] : null) } }; vm.createContext(c); vm.runInContext(code + ';this.dlgOn=dlgOn;this.dlgId=dlgId;', c); return c; };
eq(mk({}).dlgOn(), true, 'mặc định BẬT'); eq(mk({ 'lk.cfg': '{"v":{}}' }).dlgOn(), true); eq(mk({ 'lk.cfg': 'hỏng' }).dlgOn(), true, 'cấu hình hỏng → vẫn bật (rollout 100 %)');
eq(mk({ 'lk.cfg': '{"v":{"dlg":"1"}}' }).dlgOn(), true); eq(mk({ 'lk.cfg': '{"v":{"dlg":"0"}}' }).dlgOn(), false, 'kill switch từ xa'); eq(mk({ 'lk.cfg': '{"v":{"dlg":false}}' }).dlgOn(), false);
eq(mk({ 'vb.flag.dlg': '0' }).dlgOn(), false, 'cờ máy tắt'); eq(mk({ 'vb.flag.dlg': '1', 'lk.cfg': '{"v":{"dlg":"0"}}' }).dlgOn(), true, 'cờ máy bật đè kill switch');
const c = mk({}); eq([c.dlgId({ n: 1 }, 0), c.dlgId({ n: 30 }, 1), c.dlgId({ n: 31 }, 1), c.dlgId({ n: 12 }, 0)], ['RP-A2-001', 'RP-B1-030', 'RP-B1-001', 'RP-A2-012']);
// id khớp gói dữ liệu (nếu đã có) – cùng quy tắc Dlg.idFor
if (fs.existsSync('web/cpack/dialog/A2.js')) { const p = {}; p.window = p; vm.createContext(p); vm.runInContext(fs.readFileSync('web/cpack/dialog/A2.js', 'utf8'), p); const ids = new Set(p.DLG.A2.map(r => r[0])); for (let k = 1; k <= 60; k++) ok(ids.has(c.dlgId({ n: k }, 0))); }
ok(/return dlgOn\(\) && main\.k !== 'rp' \? \[main, X\('dlg'/.test(src), 'chỉ thêm bước khi cờ bật và ngày chưa có hội thoại ngắn'); ok(/'#\/dlg\/' \+ dlgId\(d, tier\)/.test(src));
console.log(`✓ dlg-day: ${n} kiểm`);
