// 🔻 Phễu theo nguồn (W1-1, functions/api/_funnel.js sourceFunnel + attrStmts): mọi máy mới (UTM hoặc nguồn suy từ referrer) → câu đầu → xong bài 1 → D1 → D7+ (+ chia sẻ).
// Kiểm: đếm 1 lần/thiết bị (beacon lặp, nhiều phiên, cờ gửi lại) · D1/D7 theo NGÀY ĐỊA PHƯƠNG (máy UTC−5 không bị tính D1 nhầm khi qua nửa đêm giờ VN) · máy tự động bị trừ ·
// bảng kênh (channelData) không lẫn dòng org · bảng markdown của funnel-digest. Chạy trong npm test: node scripts/test/funnel-source.mjs (SQLite trong bộ nhớ, lược đồ thật từ hit.js setup)
import { sqliteD1 } from '../capacity/meter.mjs';
import { setup } from '../../functions/api/hit.js';
import { attrStmts, sourceFunnel, channelData, orgSrc, okLd } from '../../functions/api/_funnel.js';
import { srcTable } from '../growth/funnel-digest.mjs';

const errs = []; let n = 0;
const ok = (c, m) => { n++; if (!c) errs.push(m); };
const be = sqliteD1(), db = be.raw; await setup(db);
const run = async st => { if (st && st.length) await db.batch(st); };
const row = v => be.sql.prepare('SELECT * FROM vid_attr WHERE vid = ?').get(v);
const vn = ms => new Date(ms + 7 * 3600e3).toISOString().slice(0, 10); // ngày VN (hit.js dayOf)
const local = (ms, offH) => new Date(ms + offH * 3600e3).toISOString().slice(0, 10); // ngày địa phương máy múi offH
// Beacon phiên như hit.js gọi: day = ngày VN lúc nhận, ld = ngày địa phương của máy
const beacon = (vid, ms, offH, x = {}) => run(attrStmts(db, { vid, day: vn(ms), ld: local(ms, offH), plat: 'web', lang: 'vi', ...x }));
const H = 3600e3, T0 = Date.UTC(2026, 11, 1, 0, 0, 0); // 01/12 00:00Z = 07:00 VN

// 1) Nguồn suy từ referrer + chặn ngày địa phương bịa
ok(orgSrc('', 'web') === 'direct' && orgSrc('', 'android') === 'store' && orgSrc('site:vocab') === 'site' && orgSrc('google.com') === 'google.com' && orgSrc('a b/c') === 'other', 'orgSrc sai');
ok(okLd('2026-12-02', '2026-12-01') === '2026-12-02' && okLd('2026-12-05', '2026-12-01') === '' && okLd('x', '2026-12-01') === '' && okLd(undefined, '2026-12-01') === '', 'okLd phải chỉ nhận lệch ≤ 1 ngày');
ok(attrStmts(db, { vid: 'zz', day: '2026-12-01', ret: 0 }).length === 0, 'bản cũ (không ld, không UTM) → 0 lệnh ghi');

// 2) Đếm trùng thiết bị: 1 máy mở 5 phiên ngày đầu, gửi lại cờ nhiều lần → 1 máy mới, 1 câu đầu, 1 xong bài
for (let i = 0; i < 5; i++) await beacon('dup1', T0 + i * H, 7, { ret: i ? 1 : 0 });
await beacon('dup1', T0 + 6 * H, 7, { ret: 0 }); // ret=0 lặp (xoá cờ ret ở máy) – INSERT OR IGNORE
await beacon('dup1', T0 + 7 * H, 7, { ret: 1, fl: 1 }); await beacon('dup1', T0 + 8 * H, 7, { ret: 1, fl: 1, l1: 1 }); await beacon('dup1', T0 + 9 * H, 7, { ret: 1, l1: 1, sh: 1 });
const r1 = row('dup1');
ok(r1 && r1.src === 'direct' && r1.org === 1 && r1.fl === vn(T0 + 7 * H) && r1.l1 === vn(T0 + 8 * H) && r1.sh === vn(T0 + 9 * H), 'cờ chỉ ghi lần đầu: ' + JSON.stringify(r1));
ok(be.sql.prepare("SELECT COUNT(*) AS n FROM vid_attr WHERE vid = 'dup1'").get().n === 1, 'một thiết bị = một dòng');
// xong bài 1 (l1) kéo theo câu đầu (fl, nghĩa cũ – refCount dùng) khi cờ fl bị mất
await beacon('flonly', T0, 7, { ret: 0, ref: 'google.com' }); await beacon('flonly', T0 + H, 7, { ret: 1, l1: 1 });
ok(row('flonly').fl === row('flonly').l1 && row('flonly').src === 'google.com', 'l1 phải kéo theo fl');
// UTM thắng nguồn referrer; lượt đầu thắng
await beacon('utm1', T0, 7, { ret: 0, at: { s: 'tiktok', c: 'bio' }, ref: 'google.com' }); await beacon('utm1', T0 + H, 7, { ret: 0, at: { s: 'fb' } });
ok(row('utm1').src === 'tiktok' && row('utm1').org === null, 'UTM: nguồn kênh, org NULL, lượt đầu thắng');

// 3) Múi giờ – D1 theo ngày địa phương:
// a) máy UTC−5 mở 09:00 ngày X địa phương (= 21:00 VN ngày X), quay lại 18:00 cùng ngày X (= 06:00 VN ngày X+1) → KHÔNG phải D1 (giờ VN sẽ tính nhầm)
const A0 = Date.UTC(2026, 11, 1, 14, 0, 0); // 09:00 UTC−5 · 21:00 VN
await beacon('tzW', A0, -5, { ret: 0 }); await beacon('tzW', A0 + 9 * H, -5, { ret: 1 });
ok(vn(A0 + 9 * H) !== vn(A0) && row('tzW').d1 === null, 'UTC−5 cùng ngày địa phương không được tính D1: ' + JSON.stringify(row('tzW')));
// … rồi quay lại 20:00 ngày X+1 địa phương (= 08:00 VN ngày X+2) → D1
await beacon('tzW', A0 + 35 * H, -5, { ret: 1 });
ok(row('tzW').d1 === vn(A0 + 35 * H), 'UTC−5 ngày địa phương kế phải là D1: ' + JSON.stringify(row('tzW')));
// b) máy UTC+9 mở 23:30 ngày X (= 21:30 VN X), quay lại 00:30 X+1 địa phương (= 22:30 VN cùng ngày X) → D1 (giờ VN sẽ bỏ sót)
const B0 = Date.UTC(2026, 11, 1, 14, 30, 0);
await beacon('tzE', B0, 9, { ret: 0 }); await beacon('tzE', B0 + H, 9, { ret: 1 });
ok(vn(B0 + H) === vn(B0) && row('tzE').d1 === vn(B0 + H), 'UTC+9 qua nửa đêm địa phương phải là D1: ' + JSON.stringify(row('tzE')));
// c) D7+: quay lại ngày địa phương thứ 7; ngày thứ 6 thì chưa
await beacon('tzW', A0 + (24 * 6 + 2) * H, -5, { ret: 1 }); ok(row('tzW').d7 === null, 'ngày thứ 6 chưa phải D7+');
await beacon('tzW', A0 + (24 * 7 + 2) * H, -5, { ret: 1 }); ok(row('tzW').d7 === vn(A0 + (24 * 7 + 2) * H), 'ngày thứ 7 địa phương phải là D7+');
// e) Ghi chỉ khi đổi: máy lỡ D1 quay lại nhiều phiên → UPDATE không ghi dòng nào (changes = 0); cờ đã có → 0 lượt ghi
const chg = async st => { let c = 0; for (const x of st) c += ((await x.run()).meta || {}).changes || 0; return c; };
await beacon('miss', T0, 7, { ret: 0 });
let w = 0; for (let k = 2; k <= 5; k++) w += await chg(attrStmts(db, { vid: 'miss', day: vn(T0 + k * 24 * H), ld: local(T0 + k * 24 * H, 7), ret: 1 }));
ok(w === 0, 'lỡ D1, chưa tới D7 → 0 lượt ghi (có ' + w + ')');
ok(await chg(attrStmts(db, { vid: 'miss', day: vn(T0 + 7 * 24 * H), ld: local(T0 + 7 * 24 * H, 7), ret: 1 })) === 1 && await chg(attrStmts(db, { vid: 'miss', day: vn(T0 + 8 * 24 * H), ld: local(T0 + 8 * 24 * H, 7), ret: 1 })) === 0, 'D7+ ghi đúng 1 lần');
ok(await chg(attrStmts(db, { vid: 'dup1', day: vn(T0), ret: 1, fl: 1, l1: 1, sh: 1 })) === 0, 'cờ đã có → 0 lượt ghi');
// d) ld bịa (lệch > 1 ngày) → dùng ngày VN, không ghi ld
await run(attrStmts(db, { vid: 'fake', day: '2026-12-01', ret: 0, ld: '2030-01-01' })); ok(!row('fake'), 'ld bịa + không UTM → không ghi');

// 4) Đọc theo nguồn: nhóm ngày D, D1 nhóm D−1, D7+ nhóm D−7; trừ máy tự động
const D = '2026-12-09', c1 = '2026-12-08', c7 = '2026-12-02';
const mk = async (vid, day, x = {}) => { await run(attrStmts(db, { vid, day, ld: day, ret: 0, ref: x.ref, at: x.at, plat: 'web' })); if (x.fl || x.l1 || x.sh) await run(attrStmts(db, { vid, day, ret: 1, fl: x.fl, l1: x.l1, sh: x.sh })); if (x.back) await run(attrStmts(db, { vid, day: x.back, ld: x.back, ret: 1 })); };
await mk('n1', D, { fl: 1 }); await mk('n2', D, { l1: 1, sh: 1 }); await mk('n3', D, { ref: 'google.com', fl: 1 }); await mk('n4', D, { at: { s: 'tiktok' } });
await mk('bot1', D); be.sql.prepare("INSERT INTO sessions (sid, vid, day, at, bot) VALUES ('sb', 'bot1', ?, 0, 'dc')").run(D);
await mk('o1', c1, { back: D }); await mk('o2', c1); await mk('w1', c7, { back: D }); await mk('w2', c7, { ref: 'google.com', back: '2026-12-08' });
const f = await sourceFunnel(db, D), dir = f.rows.find(r => r.src === 'direct'), g = f.rows.find(r => r.src === 'google.com');
ok(f.total.new === 4, 'máy mới (trừ bot) phải = 4: ' + JSON.stringify(f.total));
ok(dir.new === 2 && dir.fa === 2 && dir.l1 === 1 && dir.sh === 1, 'direct sai: ' + JSON.stringify(dir));
ok(dir.n1 === 2 && dir.d1 === 1 && dir.n7 === 1 && dir.d7 === 1, 'direct D1/D7+ sai: ' + JSON.stringify(dir));
ok(g.new === 1 && g.fa === 1 && g.n7 === 1 && g.d7 === 0 && f.rows.find(r => r.src === 'tiktok').new === 1, 'google/tiktok sai: ' + JSON.stringify(f.rows));
const many = []; for (let i = 0; i < 12; i++) many.push(mk('m' + i, D, { ref: `s${i}.com` })); await Promise.all(many);
const f2 = await sourceFunnel(db, D);
ok(f2.rows.length === 9 && f2.rows[8].src === 'other' && f2.total.new === 16, 'top 8 + other: ' + f2.rows.map(r => r.src).join(','));
// Bảng kênh không lẫn org: chỉ máy có UTM
const ch = await channelData(db, 30, Date.parse(D + 'T12:00:00Z'));
ok(ch.rows.every(r => r.src !== 'direct' && r.src !== 'google.com'), 'channelData không được lẫn dòng org');
const plan = be.sql.prepare("EXPLAIN QUERY PLAN SELECT src FROM vid_attr WHERE day IN (?1, ?2, ?3) GROUP BY day, src").all(D, c1, c7).map(p => String(p.detail)).join(' ');
ok(/vid_attr_day/.test(plan), 'sourceFunnel phải đọc theo chỉ mục day: ' + plan);

// 5) Bảng markdown
const md = srcTable(f).join('\n');
ok(/\| Nguồn \| Máy mới \| Câu đầu \| Xong bài 1 \| D1 \| D7\+ \| Chia sẻ \|/.test(md) && /\| direct \| 2 \| 2 \(100%\) \| 1 \(50%\) \| 1 \(50%\) \/ 2 \| 1 \(100%\) \/ 1 \| 1 \(50%\) \|/.test(md) && /\*\*Tổng\*\*/.test(md) && !/NaN|undefined/.test(md), 'srcTable sai:\n' + md);
ok(srcTable(null).length === 0 && srcTable({ rows: [] }).length === 0, 'không có số → không in bảng');

if (errs.length) { console.error('✗ funnel-source:\n' + errs.map(e => ' - ' + e).join('\n')); process.exit(1); }
console.log(`✓ funnel-source: ${n} kiểm, 0 lỗi`);
