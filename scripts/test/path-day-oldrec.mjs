// 🗓️ Lộ trình ngày: gói học ĐỌC tiến độ cũ (Tracks.readsOld – gói IELTS khi gói nhận dữ liệu cũ là gói khác) không được làm mất các bước đã làm.
// Lỗi thật: bản ghi cũ "bộ~N" = { s: ['learn','match'] } hiện là đã xong 2 bước; làm thêm 1 bước → mark() tạo bản ghi mới "ielts:bộ~N" = { s: [bước mới] }
// → days() chỉ đọc bản ghi mới → 2 bước cũ quay về "chưa làm", ngày không xong được nếu không học lại. APP THẬT trong jsdom. Chạy: node scripts/test/path-day-oldrec.mjs
import { bootApp } from './lib/app-dom.mjs';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗', m); } };
const setup = w => { const c = w.Tracks.cfg(); c.cur = 'ielts'; c.on = ['ielts', 'comm']; c.legacy = 'comm'; return w.Tracks.TR.ielts; }; // người học Giao tiếp (nhận dữ liệu cũ) nay theo thêm gói IELTS
// Lượt 1: chỉ để biết mã ngày đầu của gói; lượt 2: app mở với bản ghi CŨ đã có 2 bước (DayPath nạp bản ghi một lần lúc mở)
const b0 = await bootApp({ ls: { 'lk.ux1': '0' } }), id = b0.w.App.PathAPI.unitState(null, b0.w.Tracks.start(setup(b0.w)))[0].topic.id + '~1';
const { w, errors, tick, go } = await bootApp({ ls: { 'lk.ux1': '0', 'ielts.pathDays': JSON.stringify({ [id]: { s: ['learn', 'match'] } }) } }), App = w.App, Core = w.Core, TK = w.Tracks;
const tr = setup(w); ok(TK.readsOld(tr) && !TK.isLegacy(tr) && TK.key(tr, 'x~1') === 'ielts:x~1', 'tiền đề: gói IELTS đọc bản ghi cũ nhưng ghi khóa riêng');
await App.need('pathx'); const DP = w.DayPath;
const day = async () => (await DP.days()).find(d => d.id === id), oks = d => DP.plan(d).filter(s => s.ok).map(s => s.k).join(',');
let d = await day();
ok(d && d.key === 'ielts:' + id && oks(d) === 'learn,match', `trước: 2 bước cũ hiện đã xong (${d && oks(d)})`);
const nx = DP.plan(d).find(s => !s.ok); await go('#/path', 100); w.localStorage.setItem('vb.daySess', d.id);
w.dispatchEvent(new w.CustomEvent('lexkite:practice-done', { detail: { mode: nx.mode, src: nx.src || 'topic:' + d.id, pct: 100 } })); await tick(350);
d = await day();
ok(oks(d) === 'learn,match,' + nx.k, `sau khi làm thêm "${nx.k}": các bước cũ vẫn xong (${oks(d)})`);
ok((d.rec.s || []).join() === 'learn,match,' + nx.k, `bản ghi của gói kế thừa bước cũ (${(d.rec.s || []).join()})`);
const all = await Core.Store.get('pathDays', {});
ok((all[id].s || []).join() === 'learn,match', 'bản ghi khóa cũ giữ nguyên (gói nhận dữ liệu cũ vẫn đọc được)');
ok(!errors.length, 'không lỗi console: ' + errors.slice(0, 2).join(' | '));
console.log(bad ? `✗ path-day-oldrec: ${bad}/${n} lỗi` : `✓ path-day-oldrec: ${n} kiểm tra – bước cũ không mất khi gói đọc tiến độ cũ ghi bước mới`);
process.exit(bad ? 1 : 0);
