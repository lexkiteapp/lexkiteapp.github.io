// 📏 D0 · Đo theo nhóm cờ (docs/specs/funnel.md §D0): beacon web/js/d0.js → functions/api/_funnel.js d0Rows → bảng d0_day → _retention.js d0Data → bảng funnel-digest.
// Kiểm: công thức Dn (nhóm đủ tuổi, ngày địa phương, múi giờ −12…+14, kẹp a ≤ r0), phút chấm bài bỏ nghỉ > 90 s, phiên/ngày, cờ nhóm chốt lúc vào nhóm, ngân sách ghi/beacon,
// chặn giá trị lạ, không vid/PII, đọc theo khoá chính; máy khách: mẫu, r xác nhận / a0 mang r, gộp giây ≤ 1 lần/5 phút. Chạy trong npm test: node scripts/test/d0.mjs (SQLite + vm, không mạng)
import fs from 'node:fs'; import vm from 'node:vm';
import { sqliteD1 } from '../capacity/meter.mjs';
import { setup } from '../../functions/api/hit.js';
import { d0Rows, d0Stmts, isoWeek, D0_FLAG_MAX } from '../../functions/api/_funnel.js';
import { d0Data, d0Shape } from '../../functions/api/_retention.js';
import { d0Table } from '../growth/funnel-digest.mjs';

const errs = []; let n = 0;
const ok = (c, m) => { n++; if (!c) errs.push(m); };
const be = sqliteD1(), db = be.raw; await setup(db);
const H = 3600e3, DAY = 864e5;
const vnDay = ms => new Date(ms + 7 * H).toISOString().slice(0, 10), local = (ms, off) => new Date(ms + off * H).toISOString().slice(0, 10);
const put = async rows => { const st = d0Stmts(db, rows); if (st.length) await db.batch(st); };
const all = () => be.sql.prepare('SELECT * FROM d0_day').all();
// Một máy ở múi off: beacon lúc ms (giờ thật) – máy chủ nhận ngày VN của ms
const beacon = (ms, off, x) => put(d0Rows({ p: 'web', l: 'vi', f: [], ...x, d: local(ms, off) }, vnDay(ms)));

// 1) Chặn giá trị lạ, không định danh, ngân sách ghi
ok(d0Rows({ e: 'x', c: '2026-12-01', d: '2026-12-01' }, '2026-12-01').length === 0, 'sự kiện lạ → 0 dòng');
ok(d0Rows({ e: 'a', c: '2026-12-01', d: '2026-12-09' }, '2026-12-01').length === 0, 'ngày d lệch ngày VN > 1 → 0 dòng');
ok(d0Rows({ e: 'a', c: '2026-09-01', d: '2026-12-01' }, '2026-12-01').length === 0 && d0Rows({ e: 'a', c: '2026-12-02', d: '2026-12-01' }, '2026-12-01').length === 0, 'ngày nhóm ngoài [d−60, d] → 0 dòng');
ok(d0Rows({ e: 'r', c: '2026-11-30', d: '2026-12-01' }, '2026-12-01').length === 0, 'r chỉ hợp lệ ở ngày nhóm');
const junk = d0Rows({ e: 'a', c: '2026-12-01', d: '2026-12-01', p: 'evil', l: 'xx', f: ['ret_on', 'ret_on', 'bad flag', 'a_maybe', ...'abcdefghijklmnopqrst'.split('').map(x => x + '_on')], vid: 'abc', email: 'a@b.c' }, '2026-12-01');
ok(junk.every(([, k]) => /^(all|w:2026-W49|f:[a-z0-9]+_(on|off))$/.test(k)) && junk.filter(([, k]) => k.startsWith('f:')).length === D0_FLAG_MAX, `nền tảng/ngôn ngữ lạ bị bỏ, cờ ≤ ${D0_FLAG_MAX} & đúng mẫu: ` + junk.map(r => r[1]).join(','));
// Hồi quy .slice(0, 4): mọi cờ thật của web/js/d0.js flags() (nguồn duy nhất) đều vào phễu, kể cả cờ thứ 5, 6… – thêm cờ mới vượt trần → đỏ ở đây
{ const src = fs.readFileSync('web/js/d0.js', 'utf8'), m = /const flags = \(\) => \[(.*?)\]\.map\(/.exec(src), names = m ? [...m[1].matchAll(/\['([a-z0-9]+)',/g)].map(x => x[1]) : [];
  ok(names.length >= 5, 'đọc được danh sách cờ của d0.js: ' + names.join(','));
  ok(names.length <= D0_FLAG_MAX - 2, `số cờ d0.js (${names.length}) còn chỗ dưới trần D0_FLAG_MAX ${D0_FLAG_MAX} (chừa 2 cờ mới)`);
  const all = [...names, 'x5_on', 'x6_off'].map((n, i) => n.includes('_') ? n : n + (i % 2 ? '_off' : '_on')); // ≥ 6 cờ, mọi cờ thật + 2 cờ giả định
  for (const k of ['f', 'fc']) { const rows = d0Rows({ e: 'a', c: '2026-12-01', d: '2026-12-01', p: 'web', l: 'vi', f: all, fc: k === 'fc' ? all : undefined }, '2026-12-01'), got = new Set(rows.map(r => r[1]).filter(x => x.startsWith('f:')).map(x => x.slice(2)));
    ok(all.length >= 6 && all.every(x => got.has(x)), `beacon ${k} với ${all.length} cờ: không cờ nào bị cắt (thiếu: ${all.filter(x => !got.has(x)).join(',') || 'không'})`); } }
ok(!JSON.stringify(junk).includes('abc') && !JSON.stringify(junk).includes('@'), 'không vid/PII trong dòng ghi');
const big = d0Rows({ e: 'a', c: '2026-11-30', d: '2026-12-01', p: 'web', l: 'vi', f: ['a_on', 'b_on', 'c_off', 'd_on'], fc: ['a_on', 'b_on', 'c_off', 'd_on'] }, '2026-12-01');
ok(big.length <= 16 && d0Rows({ e: 'a', c: '2026-12-01', d: '2026-12-01', p: 'web', l: 'vi', f: ['ux1_on'], fc: ['ux1_on'], r: 1 }, '2026-12-01').length === 5, 'beacon a: 1 dòng/chiều (u + a0 + r0 cùng dòng) – ' + big.length);
const sRows = d0Rows({ e: 's', c: 'old', d: '2026-12-01', m: 90, n: 1, p: 'web', l: 'vi', f: ['ux1_on'] }, '2026-12-01');
ok(sRows.length === 3 && sRows.every(([, k]) => !/^(l|w):/.test(k)) && sRows[0][2].s === 1 && sRows[0][2].m === 90, 's/m chỉ ghi all · p · f, 1 dòng/chiều: ' + JSON.stringify(sRows));
ok(isoWeek('2026-12-07') === '2026-W50' && isoWeek('2027-01-01') === '2026-W53' && isoWeek('2026-01-01') === '2026-W01', 'tuần ISO sai');
ok(d0Rows({ e: 's', c: 'old', d: '2026-12-01', m: 0 }, '2026-12-01').length === 0, 'phiên 0 giây → 0 dòng');

// 2) Công thức + múi giờ ±12: nhóm 2026-12-01 (ngày địa phương), 6 máy ở −12, −5, 0, +7, +12, +14; cờ nhóm chốt (fc), cờ hiện tại (f) đổi sau
const NOW = Date.UTC(2026, 11, 20, 3, 0, 0), Y = vnDay(NOW - DAY); // hôm qua (giờ VN) = 2026-12-19
const zones = [-12, -5, 0, 7, 12, 14], C = '2026-12-01';
for (const [i, off] of zones.entries()) {
  const t0 = Date.parse(C + 'T09:00:00Z') - off * H, fc = [i % 2 ? 'ux1_on' : 'ux1_off']; // 09:00 địa phương ngày C
  await beacon(t0, off, { e: 'r', c: C, f: fc, fc }); await beacon(t0 + 60e3, off, { e: 'a', c: C, f: fc, fc });
  if (i < 4) await beacon(t0 + 22 * H, off, { e: 'a', c: C, f: [], fc }); // 07:00 địa phương ngày C+1 → D1 (máy −12: đã sang ngày C+2 giờ VN); cờ hiện tại đã đổi → D1 vẫn theo nhóm
  if (i === 4) await beacon(t0 + 14 * H, off, { e: 'a', c: C, fc }); // máy +12 quay lại 23:00 cùng ngày địa phương → KHÔNG phải D1
  if (i < 2) await beacon(t0 + 7 * DAY, off, { e: 'a', c: C, fc }); // D7
  if (i === 2) await beacon(t0 + 6 * DAY, off, { e: 'a', c: C, fc }); // ngày 6 → không phải D7
}
const sh = d0Shape(all(), Y), A = sh.find(x => x.k === 'all');
ok(A.n1 === 6 && A.d1 === Math.round(4 / 6 * 1000) / 10, `D1 = 4/6 (±12 giờ, ngày địa phương): ${JSON.stringify(A)}`);
ok(A.n7 === 6 && A.d7 === Math.round(2 / 6 * 1000) / 10, `D7 = 2/6: ${JSON.stringify(A)}`);
ok(all().filter(r => r.dim === 'all' && r.r0).every(r => r.day === C), 'r0 luôn ghi ở ngày nhóm địa phương, kể cả máy −12/+14');
const on = sh.find(x => x.k === 'f:ux1_on'), offG = sh.find(x => x.k === 'f:ux1_off');
ok(on && offG && on.n1 === 3 && on.d1 === 66.7 && offG.n1 === 3 && offG.d1 === 66.7, 'D1 theo cờ nhóm chốt (cờ hiện tại đổi không làm lệch): ' + JSON.stringify([on, offG]));
// Nhóm chưa đủ tuổi không vào mẫu số
await put(d0Rows({ e: 'r', c: Y, d: Y, p: 'web', l: 'vi', f: [] }, Y));
const A2 = d0Shape(all(), Y).find(x => x.k === 'all');
ok(A2.n1 === 6 && A2.n7 === 6 && A2.new === 1, 'nhóm hôm qua chưa đủ tuổi D1/D7 → không vào mẫu số; vẫn đếm máy mới 7 ngày');
// Mất beacon r: a1 > r0 ở một ngày nhóm → kẹp, tỉ lệ ≤ 100 %
const C2 = '2026-12-05'; await put(d0Rows({ e: 'r', c: C2, d: C2, p: 'ios', f: [] }, C2)); for (let i = 0; i < 3; i++) await put(d0Rows({ e: 'a', c: C2, d: '2026-12-06', p: 'ios', f: [] }, '2026-12-06'));
const iosK = d0Shape(all(), Y).find(x => x.k === 'p:ios'); ok(iosK.d1 === 100 && iosK.n1 === 1, 'a1 > r0 → kẹp về 100 %: ' + JSON.stringify(iosK));
// a0 mang r:1 khi r chưa xác nhận → r0 vẫn có
await put(d0Rows({ e: 'a', c: '2026-12-10', d: '2026-12-10', p: 'pwa', r: 1, f: [] }, '2026-12-10'));
ok(all().some(r => r.day === '2026-12-10' && r.dim === 'p:pwa' && r.r0 === 1 && r.a0 === 1 && r.u === 1), 'a0 + r:1 → r0, a0, u cùng một dòng');

// 3) Phút chấm bài/ngày + phiên/ngày (7 ngày hoạt động)
const D = vnDay(NOW - 2 * DAY);
for (const m of [300, 120]) await put(d0Rows({ e: 's', c: 'old', d: D, m, n: 1, p: 'android', l: 'en', f: [] }, D)); // 2 phiên
await put(d0Rows({ e: 's', c: 'old', d: D, m: 60, n: 0, p: 'android', l: 'en', f: [] }, D)); // lần gửi thứ 2 cùng phiên: chỉ cộng giây
for (let i = 0; i < 2; i++) await put(d0Rows({ e: 'a', c: 'old', d: D, p: 'android', l: 'en', f: [] }, D)); // 2 máy·ngày học
const and = d0Shape(all(), Y).find(x => x.k === 'p:android');
ok(and.act === 2 && and.mins === 4 && and.spd === 1, `phút = 480 s / 2 / 60 = 4, phiên/ngày = 2/2 = 1: ${JSON.stringify(and)}`);

// 4) d0Data đọc theo khoá chính + bảng markdown
const dd = await d0Data(db, NOW);
ok(dd.all && dd.all.n1 === 8 && dd.all.d1 === 62.5 && dd.all.d7 === 25 && dd.w.find(x => x.k === 'old').mins === null && dd.w.some(x => x.k === '2026-W49') && dd.p.some(x => x.k === 'android') && dd.f.length >= 2, 'd0Data nhóm theo chiều: ' + JSON.stringify(dd).slice(0, 300));
const plan = be.sql.prepare('EXPLAIN QUERY PLAN SELECT day, dim, r0, a1, a7, u, s, m FROM d0_day WHERE day >= ?').all('2026-11-01').map(p => String(p.detail)).join(' ');
ok(/PRIMARY KEY|SEARCH/i.test(plan), 'd0Data phải đi theo khoá chính: ' + plan);
const md = d0Table(dd).join('\n');
ok(/\| Nhóm \| Máy mới 7 ngày \| D1 \/ nhóm \| D7 \/ nhóm \| Phút chấm bài\/ngày \| Phiên\/ngày học \|/.test(md) && /\| \*\*Tất cả\*\* \| 1 \| 62\.5% \/ 8 \| 25% \/ 8 \| 4 \| 1 \| 2 \|/.test(md) && /cờ ux1_on/.test(md) && /D7\+/.test(md) && !/NaN|undefined/.test(md), 'd0Table sai:\n' + md);
ok(d0Table(null).length === 0 && d0Table({ all: null }).length === 0, 'chưa có số → không in bảng');

// 5) Máy khách d0.js (vm)
const src = fs.readFileSync(new URL('../../web/js/d0.js', import.meta.url), 'utf8');
function client({ vid = '000aaa', days = {}, hr, cfg = true, fetchOk = true, now0 = Date.UTC(2026, 11, 1, 2, 0, 0), arms = { ret: '', ux1: 'off' } } = {}) {
  const store = { 'lk.vid': vid, ...(hr ? { 'lk.hr': hr } : {}), ...(cfg ? { 'lk.cfg': '{}' } : {}) }, sent = [], ev = {}, timers = []; let t = now0;
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const App = { state: { game: { days }, stats: { days: {} } }, reward: d => d, retArm: () => arms.ret, ux1Arm: () => arms.ux1 };
  const RealDate = Date; class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }
  const done = []; const fetch = (u, o) => { sent.push(JSON.parse(o.body)); const p = fetchOk ? Promise.resolve({ status: 204 }) : Promise.reject(new Error('offline')); done.push(p.catch(() => {})); return p; };
  const ctx = { window: null, App, localStorage: ls, location: { search: '', hostname: 'lexkite.com', protocol: 'https:' }, navigator: { sendBeacon: (u, b) => { sent.push(JSON.parse(b)); return true; } }, fetch,
    setTimeout: f => timers.push(f), document: { visibilityState: 'visible' }, matchMedia: () => ({ matches: false }), addEventListener: (k, f) => { (ev[k] ||= []).push(f); }, Date: FakeDate, JSON, Math, Object, Array, Set, parseInt, isNaN, String,
    Core: { todayKey: () => { const d = new FakeDate(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; } }, I18N: { lang: () => 'es' } };
  ctx.window = ctx; vm.runInNewContext(src, ctx);
  return { sent, store, App, settle: () => Promise.all(done), tick: ms => { t += ms; }, timers, hide: () => { ctx.document.visibilityState = 'hidden'; (ev.visibilitychange || []).forEach(f => f()); ctx.document.visibilityState = 'visible'; }, leave: () => (ev.pagehide || []).forEach(f => f()) };
}
const c1 = client(); await c1.settle();
ok(c1.sent.length === 1 && c1.sent[0].e === 'r' && c1.sent[0].c === c1.sent[0].d && c1.store['lk.d0c'] === c1.sent[0].c && c1.store['lk.d0r'] === 'ok', 'máy mới (cấu hình đã về): gửi r 1 lần, xác nhận: ' + JSON.stringify(c1.sent));
ok(c1.sent[0].p === 'web' && c1.sent[0].l === 'es' && JSON.stringify(c1.sent[0].f) === '["ux1_off"]' && c1.store['lk.d0f'] === '["ux1_off"]' && !('vid' in c1.sent[0]) && !JSON.stringify(c1.sent).includes('000aaa'), 'beacon mang nền tảng/ngôn ngữ/cờ, chốt cờ nhóm, KHÔNG mang vid');
c1.App.reward({ xp: 5 }); c1.tick(30e3); c1.App.reward({ xp: 5 }); c1.tick(200e3); c1.App.reward({ xp: 5 }); c1.tick(40e3); c1.App.reward({ quizzes: 1 }); c1.App.reward({ lookups: 1 });
const a1s = c1.sent.filter(x => x.e === 'a'); ok(a1s.length === 1 && !a1s[0].r && JSON.stringify(a1s[0].fc) === '["ux1_off"]', "'a' 1 lần/ngày, mang fc, không r khi r đã xác nhận");
c1.leave(); const s1 = c1.sent.filter(x => x.e === 's');
ok(s1.length === 1 && s1[0].m === 70 && s1[0].n === 1, `giây học = 30 + 40 (bỏ khoảng 200 s > 90 s): ${JSON.stringify(s1)}`);
c1.App.reward({ xp: 1 }); c1.tick(10e3); c1.App.reward({ xp: 1 }); c1.hide();
ok(c1.sent.filter(x => x.e === 's').length === 1, 'ẩn tab < 5 phút sau lần gửi trước → gộp, chưa gửi');
c1.tick(5 * 60e3); c1.App.reward({ xp: 1 }); c1.hide(); const s2 = c1.sent.filter(x => x.e === 's');
ok(s2.length === 2 && s2[1].n === 0 && s2[1].m === 10, 'ẩn tab sau ≥ 5 phút → gửi phần gộp (n:0, 10 s): ' + JSON.stringify(s2));
c1.leave(); ok(c1.sent.filter(x => x.e === 's').length === 2, 'không có giây học mới → không gửi');
c1.tick(DAY); c1.App.reward({ xp: 1 }); ok(c1.sent.filter(x => x.e === 'a').length === 2 && c1.sent.at(-1).d !== c1.sent[0].d, "sang ngày mới → 'a' lần nữa với ngày mới");
// Chưa có cấu hình cờ: chưa gửi r, chờ; câu đầu tới trước → gửi r (chốt cờ lúc đó); r lỗi mạng → a0 mang r:1
const c2 = client({ cfg: false, fetchOk: false }); ok(c2.sent.length === 0 && c2.timers.length === 1, 'chưa có lk.cfg → chưa gửi r, đặt hẹn chờ');
c2.App.reward({ xp: 1 }); await c2.settle();
ok(c2.sent[0].e === 'r' && c2.sent[1].e === 'a' && c2.sent[1].r === 1 && !c2.store['lk.d0r'], 'r lỗi mạng → a0 mang r:1: ' + JSON.stringify(c2.sent));
const old = client({ days: { '2026-11-20': { xp: 10 } } });
ok(old.sent.length === 0 && old.store['lk.d0c'] === 'old', 'máy có lịch sử trước D0 → old, không gửi r');
old.App.reward({ xp: 1 }); ok(old.sent[0].e === 'a' && old.sent[0].c === 'old' && !old.sent[0].r, "máy cũ vẫn gửi 'a' (u) với c = old");
const out = client({ vid: 'zzzzzz', hr: '0.1' }); out.App.reward({ xp: 1 });
ok(out.sent.length === 0, 'ngoài mẫu hit_rate → không gửi gì');

if (errs.length) { console.error('✗ d0:\n' + errs.map(e => ' - ' + e).join('\n')); process.exit(1); }
console.log(`✓ d0: ${n} kiểm, 0 lỗi`);
