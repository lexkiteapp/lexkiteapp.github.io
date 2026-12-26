// Vòng lan truyền theo tuần (functions/api/_viral.js): share/DAU và K, từ bản tổng hợp ngày + ext_events + vid_attr (SQLite thật). Chạy: node scripts/test/viral-weekly.mjs
import fs from 'node:fs';
import { sqliteD1 } from '../capacity/meter.mjs';
import { setup } from '../../functions/api/hit.js';
import { attrStmts } from '../../functions/api/_funnel.js';
import { viralData, weekRows } from '../../functions/api/_viral.js';
import { _resetRollup } from '../../functions/api/_rollup.js';
let n = 0; const errs = []; const ok = (c, m) => { n++; if (!c) errs.push(m); }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
// 1) Phần thuần: tuần thứ Hai→Chủ nhật, share/DAU = (send+dl+inv) ÷ Σ DAU, K = bạn xong bài đầu ÷ WAU, không chia cho 0
const W = weekRows({ weeks: ['2026-12-14', '2026-12-21'], dauByDay: { '2026-12-14': 100, '2026-12-15': 100, '2026-12-16': 0, '2026-12-21': 0 }, wauByWeek: { '2026-12-14': 150 },
  shareByDay: { '2026-12-14': { open: 9, send: 6, dl: 3, inv: 1 }, '2026-12-20': { send: 1 }, '2026-12-21': { send: 5 } }, refByDay: { '2026-12-15': { joins: 10, fl: 6 }, '2026-12-21': { joins: 2, fl: 1 } } });
eq([W[0].dau, W[0].wau, W[0].shares, W[0].open, W[0].inv, W[0].sharePct], [100, 150, 11, 9, 1, 5.5], 'tuần 1 share');
eq([W[0].joins, W[0].fl, W[0].convPct, W[0].k], [10, 6, 60, 0.04], 'tuần 1 ref/K');
eq([W[1].dau, W[1].wau, W[1].sharePct, W[1].k, W[1].convPct], [0, 0, null, null, 50], 'tuần 2: không chia 0');
// 2) Có dữ liệu thật: 3 máy ở tuần 1, 1 máy tuần 2; chia sẻ + bạn được mời (xong bài đầu) rơi đúng tuần; máy quản trị bị loại
const be = sqliteD1(), db = be.raw; await setup(db); _resetRollup();
const NOW = Date.parse('2026-12-23T05:00:00Z'); // thứ Tư 23/12 giờ VN
let sid = 0; const ses = (vid, day) => db.prepare('INSERT INTO sessions (sid, vid, day, at, country, ref, dev, lang, plat, path, dur, pages, ret) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)').bind('s' + ++sid, vid, day, Date.parse(day + 'T03:00:00Z'), 'VN', null, 'mobile', 'vi', 'web', '/', 60, 3, 0).run();
for (const [v, d] of [['a', '2026-12-14'], ['b', '2026-12-14'], ['c', '2026-12-15'], ['a', '2026-12-15'], ['adm', '2026-12-15'], ['a', '2026-12-22']]) await ses(v, d);
const ev = (day, kind, c) => db.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?1, ?2, ?3)').bind(day, kind, c).run();
await ev('2026-12-14', 'cta:share_send_streak', 2); await ev('2026-12-15', 'cta:share_dl_result', 1); await ev('2026-12-15', 'cta:share_open_result', 7); await ev('2026-12-22', 'cta:share_inv_day', 1); await ev('2026-12-15', 'cta:app_head_ios', 5);
let v = 0; for (const [d, fl] of [['2026-12-15', true], ['2026-12-15', false], ['2026-12-22', true]]) { const vid = 'r' + ++v; await db.batch(attrStmts(db, { vid, day: d, ret: 0, at: { s: 'ref', m: 'invite', k: 'abcd1234' } })); if (fl) await db.batch(attrStmts(db, { vid, day: d, ret: 1, fl: 1 })); }
await db.batch(attrStmts(db, { vid: 'tt', day: '2026-12-15', ret: 0, at: { s: 'tiktok' } }));
const V = await viralData(db, NOW, new Set(['adm']), 3);
eq(V.weeks.map(w => w.wk), ['2026-12-07', '2026-12-14', '2026-12-21'], 'tuần'); eq(V.cur.wk, '2026-12-21', 'tuần hiện tại');
const w1 = V.weeks[1]; eq([w1.wau, w1.shares, w1.open, w1.joins, w1.fl], [3, 3, 7, 2, 1], 'tuần 14/12: WAU 3 (loại quản trị), gửi+tải 3, 2 bạn mời, 1 xong bài đầu');
ok(Math.abs(w1.sharePct - 75) < 0.1, 'share/DAU = 3 ÷ (2+2 máy·ngày) = 75 %'); eq(w1.k, 0.33, 'K = 1 ÷ 3');
const w2 = V.weeks[2]; eq([w2.wau, w2.shares, w2.inv, w2.joins, w2.fl, w2.k], [1, 1, 1, 1, 1, 1], 'tuần 21/12');
eq(V.weeks[0].wau, 0, 'tuần trống'); eq(V.target, { sharePct: 5, k: 0.4 }, 'đích');
// 3) Nối dây: admin.js trả viral trong op channels; admin-channels.js vẽ bảng
ok(/viral: await viralData\(db, Date\.now\(\), new Set\(vids\)\)/.test(fs.readFileSync('functions/api/admin.js', 'utf8')), 'admin channels trả viral');
ok(/d\.viral/.test(fs.readFileSync('web/js/admin-channels.js', 'utf8')), 'admin-channels vẽ viral');
if (errs.length) { console.error(`✗ viral-weekly: ${errs.length} lỗi\n` + errs.join('\n')); process.exit(1); }
console.log(`✓ viral-weekly: ${n} kiểm`);
