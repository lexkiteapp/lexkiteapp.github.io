// 📏 D0 · Đo theo nhóm cờ (docs/specs/funnel.md §D0): beacon web/js/d0.js → functions/api/_funnel.js d0Rows → ext_events → _retention.js d0Data → bảng funnel-digest.
// Kiểm: công thức Dn (nhóm đủ tuổi, ngày địa phương, múi giờ −12…+14), phút/ngày bỏ khoảng nghỉ > 90 s, phiên/ngày, nhóm cờ bật/đối chứng, chặn giá trị lạ, không vid/PII, đọc theo khoá chính.
// Chạy trong npm test: node scripts/test/d0.mjs (SQLite trong bộ nhớ + vm cho d0.js, không mạng)
import fs from 'node:fs'; import vm from 'node:vm';
import { sqliteD1 } from '../capacity/meter.mjs';
import { setup } from '../../functions/api/hit.js';
import { d0Rows, isoWeek } from '../../functions/api/_funnel.js';
import { d0Data, d0Shape } from '../../functions/api/_retention.js';
import { d0Table } from '../growth/funnel-digest.mjs';

const errs = []; let n = 0;
const ok = (c, m) => { n++; if (!c) errs.push(m); };
const be = sqliteD1(), db = be.raw; await setup(db);
const H = 3600e3, DAY = 864e5;
const vnDay = ms => new Date(ms + 7 * H).toISOString().slice(0, 10), local = (ms, off) => new Date(ms + off * H).toISOString().slice(0, 10);
const put = async (rows) => { for (const [day, kind, v] of rows) be.sql.prepare('INSERT INTO ext_events (day, kind, n) VALUES (?, ?, ?) ON CONFLICT (day, kind) DO UPDATE SET n = n + excluded.n').run(day, kind, v); };
// Một máy ở múi off: beacon lúc ms (giờ thật) – máy chủ nhận ngày VN của ms
const beacon = (ms, off, x) => put(d0Rows({ p: 'web', l: 'vi', f: [], ...x, d: local(ms, off) }, vnDay(ms)));

// 1) Chặn giá trị lạ, không định danh
ok(d0Rows({ e: 'x', c: '2026-12-01', d: '2026-12-01' }, '2026-12-01').length === 0, 'sự kiện lạ → 0 dòng');
ok(d0Rows({ e: 'a', c: '2026-12-01', d: '2026-12-09' }, '2026-12-01').length === 0, 'ngày d lệch ngày VN > 1 → 0 dòng');
ok(d0Rows({ e: 'a', c: '2026-09-01', d: '2026-12-01' }, '2026-12-01').length === 0 && d0Rows({ e: 'a', c: '2026-12-02', d: '2026-12-01' }, '2026-12-01').length === 0, 'ngày nhóm ngoài [d−60, d] → 0 dòng');
ok(d0Rows({ e: 'r', c: '2026-11-30', d: '2026-12-01' }, '2026-12-01').length === 0, 'r chỉ hợp lệ ở ngày nhóm');
const junk = d0Rows({ e: 'a', c: '2026-12-01', d: '2026-12-01', p: 'evil', l: 'xx', f: ['ret_on', 'ret_on', 'bad flag', 'a_maybe', ...'abcdefgh'.split('').map(x => x + '_on')], vid: 'abc', email: 'a@b.c' }, '2026-12-01');
ok(junk.every(([, k]) => /^d0:(u|a0):(all|w:2026-W49|f:[a-z0-9]+_(on|off))$/.test(k)) && junk.filter(([, k]) => k.startsWith('d0:u:f:')).length === 4, 'nền tảng/ngôn ngữ lạ bị bỏ, cờ ≤ 4 & đúng mẫu: ' + junk.map(r => r[1]).join(','));
ok(!JSON.stringify(junk).includes('abc') && !JSON.stringify(junk).includes('@'), 'không vid/PII trong dòng ghi');
ok(junk.length <= 16, '≤ 16 dòng/beacon');
ok(isoWeek('2026-12-07') === '2026-W50' && isoWeek('2027-01-01') === '2026-W53' && isoWeek('2026-01-01') === '2026-W01', 'tuần ISO sai');
ok(d0Rows({ e: 's', c: 'old', d: '2026-12-01', m: 0 }, '2026-12-01').length === 0, 'phiên 0 giây → 0 dòng');

// 2) Công thức + múi giờ ±12: nhóm 2026-12-01 (ngày địa phương), 6 máy ở −12, −5, 0, +7, +12, +14
const NOW = Date.UTC(2026, 11, 20, 3, 0, 0), Y = vnDay(NOW - DAY); // hôm qua (giờ VN) = 2026-12-19
const zones = [-12, -5, 0, 7, 12, 14], C = '2026-12-01';
for (const [i, off] of zones.entries()) {
  const t0 = Date.parse(C + 'T09:00:00Z') - off * H; // 09:00 địa phương ngày C
  await beacon(t0, off, { e: 'r', c: C, f: [i % 2 ? 'ux1_on' : 'ux1_off'] }); await beacon(t0 + 60e3, off, { e: 'a', c: C, f: [i % 2 ? 'ux1_on' : 'ux1_off'] });
  if (i < 4) await beacon(t0 + 22 * H, off, { e: 'a', c: C, f: [i % 2 ? 'ux1_on' : 'ux1_off'] }); // 07:00 địa phương ngày C+1 → D1 (máy −12: đã sang ngày C+2 giờ VN)
  if (i === 4) await beacon(t0 + 14 * H, off, { e: 'a', c: C }); // máy +12 quay lại 23:00 cùng ngày địa phương → KHÔNG phải D1
  if (i < 2) await beacon(t0 + 7 * DAY, off, { e: 'a', c: C, f: ['ux1_on'] }); // D7
  if (i === 2) await beacon(t0 + 6 * DAY, off, { e: 'a', c: C }); // ngày 6 → không phải D7
}
const rows = be.sql.prepare("SELECT day, kind, n FROM ext_events WHERE kind LIKE 'd0:%'").all();
const sh = d0Shape(rows, Y), A = sh.find(x => x.k === 'all');
ok(A.n1 === 6 && A.d1 === Math.round(4 / 6 * 1000) / 10, `D1 = 4/6 (±12 giờ, ngày địa phương): ${JSON.stringify(A)}`);
ok(A.n7 === 6 && A.d7 === Math.round(2 / 6 * 1000) / 10, `D7 = 2/6: ${JSON.stringify(A)}`);
ok(rows.filter(r => r.kind === 'd0:r0:all').every(r => r.day === C), 'r0 luôn ghi ở ngày nhóm địa phương, kể cả máy −12/+14');
// Nhóm chưa đủ tuổi không vào mẫu số: nhóm hôm qua có r0 nhưng chưa thể có D1
await put(d0Rows({ e: 'r', c: Y, d: Y, p: 'web', l: 'vi', f: [] }, Y));
const A2 = d0Shape(be.sql.prepare("SELECT day, kind, n FROM ext_events WHERE kind LIKE 'd0:%'").all(), Y).find(x => x.k === 'all');
ok(A2.n1 === 6 && A2.n7 === 6 && A2.new === 1, 'nhóm hôm qua chưa đủ tuổi D1/D7 → không vào mẫu số; vẫn đếm máy mới 7 ngày');
// Cờ bật/đối chứng
const on = sh.find(x => x.k === 'f:ux1_on'), offG = sh.find(x => x.k === 'f:ux1_off');
ok(on && offG && on.n1 === 3 && on.d1 === 66.7 && offG.n1 === 3 && offG.d1 === 66.7, 'D1 theo nhóm cờ on/off: ' + JSON.stringify([on, offG]));

// 3) Phút/ngày + phiên/ngày (7 ngày hoạt động)
const D = vnDay(NOW - 2 * DAY);
for (const m of [300, 120]) await put(d0Rows({ e: 's', c: 'old', d: D, m, n: 1, p: 'ios', l: 'en', f: [] }, D)); // 2 phiên, máy A
await put(d0Rows({ e: 's', c: 'old', d: D, m: 60, n: 0, p: 'ios', l: 'en', f: [] }, D)); // lần gửi thứ 2 cùng phiên: chỉ cộng giây
for (let i = 0; i < 2; i++) await put(d0Rows({ e: 'a', c: 'old', d: D, p: 'ios', l: 'en', f: [] }, D)); // 2 máy·ngày học
const ios = d0Shape(be.sql.prepare("SELECT day, kind, n FROM ext_events WHERE kind LIKE 'd0:%'").all(), Y).find(x => x.k === 'p:ios');
ok(ios.act === 2 && ios.mins === 4 && ios.spd === 1, `phút/ngày = 480 s / 2 / 60 = 4, phiên/ngày = 2/2 = 1: ${JSON.stringify(ios)}`);

// 4) d0Data đọc theo khoá chính + bảng markdown
const dd = await d0Data(db, NOW);
ok(dd.all && dd.all.n1 === 6 && dd.w.some(x => x.k === '2026-W49') && dd.p.some(x => x.k === 'ios') && dd.f.length >= 2, 'd0Data nhóm theo chiều: ' + JSON.stringify(dd).slice(0, 300));
const plan = be.sql.prepare("EXPLAIN QUERY PLAN SELECT day, kind, n FROM ext_events WHERE day >= ? AND kind >= 'd0:' AND kind < 'd0;'").all('2026-11-01').map(p => String(p.detail)).join(' ');
ok(/PRIMARY KEY|USING (COVERING )?INDEX/i.test(plan) && !/SCAN ext_events$/i.test(plan), 'd0Data phải đi theo khoá chính: ' + plan);
const md = d0Table(dd).join('\n');
ok(/\| Nhóm \| Máy mới 7 ngày \| D1 \/ nhóm \| D7 \/ nhóm \| Phút\/ngày học \| Phiên\/ngày học \|/.test(md) && /\| \*\*Tất cả\*\* \| 1 \| 66\.7% \/ 6 \| 33\.3% \/ 6 \|/.test(md) && /cờ ux1_on/.test(md) && !/NaN|undefined/.test(md), 'd0Table sai:\n' + md);
ok(d0Table(null).length === 0 && d0Table({ all: null }).length === 0, 'chưa có số → không in bảng');

// 5) Máy khách d0.js (vm): mẫu hit_rate, ngày nhóm, 'a' 1 lần/ngày, giây học bỏ nghỉ > 90 s, 's' khi ẩn tab, máy cũ → 'old', không gửi vid
const src = fs.readFileSync(new URL('../../web/js/d0.js', import.meta.url), 'utf8');
function client({ vid = '000aaa', days = {}, hr, now0 = Date.UTC(2026, 11, 1, 2, 0, 0), arms = { ret: '', ux1: 'off' } } = {}) {
  const store = { 'lk.vid': vid, ...(hr ? { 'lk.hr': hr } : {}) }, sent = [], ev = {}; let t = now0;
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const App = { state: { game: { days }, stats: { days: {} } }, reward: d => d, retArm: () => arms.ret, ux1Arm: () => arms.ux1 };
  const RealDate = Date; class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [t])); } static now() { return t; } }
  const ctx = { window: null, App, localStorage: ls, location: { search: '', hostname: 'lexkite.com', protocol: 'https:' }, navigator: { sendBeacon: (u, b) => { sent.push(JSON.parse(b)); return true; } },
    document: { visibilityState: 'visible' }, matchMedia: () => ({ matches: false }), addEventListener: (k, f) => { (ev[k] ||= []).push(f); }, Date: FakeDate, JSON, Math, Object, Array, Set, parseInt, isNaN, String,
    Core: { todayKey: () => { const d = new FakeDate(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; } }, I18N: { lang: () => 'es' } };
  ctx.window = ctx; vm.runInNewContext(src, ctx);
  return { sent, store, App, tick: ms => { t += ms; }, hide: () => { ctx.document.visibilityState = 'hidden'; (ev.visibilitychange || []).forEach(f => f()); ctx.document.visibilityState = 'visible'; } };
}
const c1 = client();
ok(c1.sent.length === 1 && c1.sent[0].e === 'r' && c1.sent[0].c === c1.sent[0].d && c1.store['lk.d0c'] === c1.sent[0].c, 'máy mới: gửi r 1 lần với ngày nhóm = hôm nay: ' + JSON.stringify(c1.sent));
ok(c1.sent[0].p === 'web' && c1.sent[0].l === 'es' && JSON.stringify(c1.sent[0].f) === '["ux1_off"]' && !('vid' in c1.sent[0]) && !JSON.stringify(c1.sent).includes('000aaa'), 'beacon mang nền tảng/ngôn ngữ/cờ, KHÔNG mang vid');
c1.App.reward({ xp: 5 }); c1.tick(30e3); c1.App.reward({ xp: 5 }); c1.tick(200e3); c1.App.reward({ xp: 5 }); c1.tick(40e3); c1.App.reward({ quizzes: 1 }); c1.App.reward({ lookups: 1 });
ok(c1.sent.filter(x => x.e === 'a').length === 1, "'a' chỉ 1 lần/ngày");
c1.hide(); const s1 = c1.sent.filter(x => x.e === 's');
ok(s1.length === 1 && s1[0].m === 70 && s1[0].n === 1, `giây học = 30 + 40 (bỏ khoảng 200 s > 90 s): ${JSON.stringify(s1)}`);
c1.App.reward({ xp: 1 }); c1.tick(10e3); c1.App.reward({ xp: 1 }); c1.hide();
ok(c1.sent.filter(x => x.e === 's').length === 2 && c1.sent.filter(x => x.e === 's')[1].n === 0, 'lần ẩn tab thứ 2 cùng phiên: chỉ cộng giây (n:0)');
c1.hide(); ok(c1.sent.filter(x => x.e === 's').length === 2, 'không có giây học mới → không gửi');
c1.tick(DAY); c1.App.reward({ xp: 1 }); ok(c1.sent.filter(x => x.e === 'a').length === 2 && c1.sent.at(-1).d !== c1.sent[0].d, "sang ngày mới → 'a' lần nữa với ngày mới");
const old = client({ days: { '2026-11-20': { xp: 10 } } });
ok(old.sent.length === 0 && old.store['lk.d0c'] === 'old', 'máy có lịch sử trước D0 → old, không gửi r');
old.App.reward({ xp: 1 }); ok(old.sent[0].e === 'a' && old.sent[0].c === 'old', "máy cũ vẫn gửi 'a' (u) với c = old");
const out = client({ vid: 'zzzzzz', hr: '0.1' }); out.App.reward({ xp: 1 });
ok(out.sent.length === 0, 'ngoài mẫu hit_rate → không gửi gì');

if (errs.length) { console.error('✗ d0:\n' + errs.map(e => ' - ' + e).join('\n')); process.exit(1); }
console.log(`✓ d0: ${n} kiểm, 0 lỗi`);
