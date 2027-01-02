// Khoe mốc chuỗi đúng lúc (web/js/share-moment.js): chỉ đúng 7/30/100 ngày, mỗi mốc 1 lần đời, ≤ 1 hộp/ngày, không chen; cờ tắt khẩn; đo + nối dây (bundle, app, hit.js, thẻ, admin). Chạy: node scripts/test/share-moment.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { appSrc } from './lib/app-src.mjs'; import { shareData } from '../../functions/api/_funnel.js';
let n = 0; const eq = (a, b, m) => { assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m); n++; }, ok = (v, m) => { assert.ok(v, m); n++; };
const g = { document: { hidden: true, getElementById() {} }, addEventListener() {}, setTimeout() {}, localStorage: { getItem: () => null }, navigator: {} }; g.window = g; vm.createContext(g);
vm.runInContext(fs.readFileSync('web/js/share-moment.js', 'utf8'), g); const M = g.ShareMoment, DAY = 864e5, now = 1e12;
// pick: chỉ đúng mốc
for (const s of [0, 1, 3, 6, 8, 29, 31, 99, 101]) eq(M.pick({ streak: s, rec: {}, now }), 0, 'không phải mốc ' + s);
eq([7, 30, 100].map(s => M.pick({ streak: s, rec: {}, now })), [7, 30, 100], 'đúng mốc');
// mỗi mốc 1 lần đời · ≤ 1 hộp/ngày · bị chặn thì không hiện
eq(M.pick({ streak: 7, rec: { shown: { 7: now - 40 * DAY }, last: now - 40 * DAY }, now }), 0, 'mốc đã hiện'); eq(M.pick({ streak: 30, rec: { shown: { 7: now - 23 * DAY }, last: now - 23 * DAY }, now }), 30, 'mốc 30 sau mốc 7 vẫn hiện');
eq(M.pick({ streak: 30, rec: { shown: { 7: now - 3600e3 }, last: now - 3600e3 }, now }), 0, 'hôm nay đã có hộp'); eq(M.pick({ streak: 7, rec: {}, now, blocked: true }), 0, 'bị chặn');
// cờ: mặc định BẬT; '0' máy tắt; '1' máy bật đè kill switch; cấu hình shms '0'/false tắt khẩn
eq([M.on(null, {}), M.on(null, null), M.on('0', {}), M.on('1', { shms: '0' }), M.on(null, { shms: '0' }), M.on(null, { shms: false }), M.on(null, { shms: '1' })], [true, true, false, true, false, false, true], 'cờ');
// nối dây
const B = fs.readFileSync('web/js/bundles.js', 'utf8'), H = fs.readFileSync('functions/api/hit.js', 'utf8'), C = fs.readFileSync('web/js/share-card.js', 'utf8'), AD = fs.readFileSync('web/js/admin-channels.js', 'utf8');
ok(/shmoment: \['js\/i18n\/en\/share\.js', 'js\/share-moment\.js'\]/.test(B), 'bundle'); ok(/App\.need\('shmoment'\)/.test(appSrc()), 'app.js nạp gói sau khi học');
for (const a of ['v', 'c', 'x']) for (const m of [7, 30, 100]) ok(H.includes('`shms_${a}_${m}`') && fs.readFileSync('web/js/share-moment.js', 'utf8').includes("'shms_' + a + '_' + m") && a && m, 'sự kiện shms');
ok(/'m7', 'm30', 'm100'/.test(H), 'hit.js cho phép thẻ mốc'); ok(/MS\.includes\(S\.streak\) \? 'm' \+ S\.streak/.test(C) && /Mốc \{n\} ngày liên tục!/.test(C), 'thẻ mốc'); ok(/m100: G\(/.test(AD) && /msLine\(SH\.ms\)/.test(AD), 'admin');
// đo: thẻ mốc vào byKind, hộp khoe vào ms
const s = shareData([{ kind: 'cta:share_send_m30', n: 4 }, { kind: 'cta:share_open_m30', n: 6 }, { kind: 'cta:shms_v_7', n: 10 }, { kind: 'cta:shms_c_7', n: 3 }, { kind: 'cta:shms_x_7', n: 5 }, { kind: 'cta:shms_v_100', n: 1 }, { kind: 'cta:shms_z_7', n: 9 }]);
eq([s.byKind.m30.send, s.byKind.m30.open, s.send], [4, 6, 4], 'byKind mốc'); eq(s.ms, { 7: { v: 10, c: 3, x: 5 }, 100: { v: 1, c: 0, x: 0 } }, 'ms');
console.log(`✓ share-moment: ${n} kiểm`);
