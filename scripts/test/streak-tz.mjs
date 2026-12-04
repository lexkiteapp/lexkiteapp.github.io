// 🔥 Chuỗi ngày học qua nửa đêm ở nhiều múi giờ (web/js/core.js Core.Streak + app.js + sync.js gộp + functions/api/_streak.js admin).
// Tiến trình chính tự chạy lại chính nó với TZ = UTC+8 / UTC-5 / UTC+14 / UTC-11 / UTC / Asia/Kolkata (lệch nửa giờ) – mỗi tiến trình con kiểm phần phụ thuộc giờ máy.
// Dữ liệu giả, không tài khoản thật. Chạy: node scripts/test/streak-tz.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const SELF = fileURLToPath(import.meta.url), ROOT = new URL('../../', import.meta.url);
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', `[${process.env.TZ || 'host'}]`, m); } };
const TZS = ['Asia/Shanghai', 'America/New_York', 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'UTC', 'Asia/Kolkata'];

if (!process.env.STREAK_TZ_CHILD) {
  // ---------- Tiến trình chính: các múi giờ + phần không phụ thuộc giờ máy ----------
  for (const tz of TZS) {
    const r = spawnSync(process.execPath, [SELF], { env: { ...process.env, TZ: tz, STREAK_TZ_CHILD: '1' }, encoding: 'utf8', timeout: 60000 });
    process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
    ok(r.status === 0, `múi giờ ${tz}: tiến trình con xanh (mã ${r.status})`);
  }
  // Admin (máy chủ không biết múi giờ): khóa ngày địa phương, hợp stats ∪ game.days ∪ ngày đóng băng
  const A = await import(new URL('functions/api/_streak.js', ROOT));
  const at = s => Date.parse(s);
  // Người học UTC+8 học 1–2/12 (ngày địa phương), 3/12 09:00 giờ họ (= 01:00Z) chưa học → chuỗi vẫn sống (bản cũ dùng toISOString + chỉ stats.days)
  const d1 = { stats: { days: { '2026-12-02': 5 } }, game: { days: { '2026-12-01': { xp: 20 }, '2026-12-02': { xp: 10 } } } };
  ok(A.learnSummary(d1, at('2026-12-03T01:00:00Z')).streak === 2, 'admin: UTC+8 sáng 3/12 chưa học → chuỗi 2 (ngày chỉ có XP vẫn tính)');
  ok(A.learnSummary(d1, at('2026-12-02T17:30:00Z')).streak === 2, 'admin: UTC+8 01:30 ngày 3/12 (= 2/12 UTC) → chuỗi 2, không đếm đôi');
  ok(A.learnSummary(d1, at('2026-12-04T13:00:00Z')).streak === 0, 'admin: hết ngày 3/12 ở mọi múi giờ mà chưa học → chuỗi 0');
  // UTC-5 học 2/12 tối (22:00 = 03:00Z ngày 3/12 UTC) → khóa ngày 2/12, chuỗi vẫn sống tới hết 3/12 giờ họ
  const d2 = { stats: { days: { '2026-12-01': 3, '2026-12-02': 4 } }, game: {} };
  ok(A.learnSummary(d2, at('2026-12-04T03:00:00Z')).streak === 2, 'admin: UTC-5 22:00 ngày 3/12 chưa học → chuỗi 2 còn sống');
  // UTC+14: đã sang 4/12 giờ họ khi UTC còn 3/12 10:00 → học 4/12 vẫn là ngày hợp lệ (không phải "tương lai")
  ok(A.learnSummary({ stats: { days: { '2026-12-03': 1, '2026-12-04': 2 } } }, at('2026-12-03T10:30:00Z')).streak === 2, 'admin: UTC+14 đã sang ngày mới → tính cả ngày 4/12');
  const d3 = { stats: { days: { '2026-11-29': 2, '2026-12-02': 1, '2026-11-20': 0 } }, game: { days: { '2026-12-01': { xp: 15 }, '2026-11-25': { xp: 0 } }, frozen: { '2026-11-30': 1 } } };
  const s3 = A.learnSummary(d3, at('2026-12-02T12:00:00Z'));
  ok(s3.streak === 4, 'admin: ngày đóng băng nối chuỗi 29/11 → 2/12 = 4 – ' + s3.streak);
  ok(s3.studyDays === 3 && s3.lastStudy === '2026-12-02', 'admin: ngày đã học = hợp stats ∪ game.days (bỏ ngày 0 và ngày đóng băng)');
  ok(A.learnSummary({}, at('2026-12-02T12:00:00Z')).streak === 0 && A.learnSummary(null).studyDays === 0, 'admin: không dữ liệu → 0');
  const long = {}; for (let i = 0; i < 30; i++) long[new Date(Date.UTC(2026, 10, 3 + i)).toISOString().slice(0, 10)] = 1;
  ok(A.learnSummary({ stats: { days: long } }, at('2026-12-03T05:00:00Z')).streak === 30, 'admin: 30 ngày liền qua ranh tháng 11→12');
  const adm = fs.readFileSync(new URL('functions/api/admin.js', ROOT), 'utf8');
  ok(/learnSummary\(d\)/.test(adm) && !/toISOString\(\)\.slice\(0, 10\)\)\) t\.setUTCDate/.test(adm), 'admin.js dùng learnSummary (không còn chuỗi theo ngày UTC)');
  // App + đồng bộ: gọi đúng chỗ
  const app = fs.readFileSync(new URL('web/js/app.js', ROOT), 'utf8'), sync = fs.readFileSync(new URL('web/js/sync.js', ROOT), 'utf8');
  ok(/Core\.Streak\.active\(state\.stats, state\.game\)/.test(app) && /Core\.Streak\.count\(activeDays\(\)\)/.test(app), 'app.js: chuỗi = Core.Streak (một nguồn)');
  ok(/Core\.Streak\.grantDue\(state\.game, st\)/.test(app) && /gs\.freezeOn = todayKey\(\)/.test(app), 'app.js: tặng lượt đóng băng theo freezeOn');
  ok(/visibilitychange[^\n]*applyFreeze\(\)/.test(app), 'app.js: quay lại app (PWA nền qua đêm) → tự đóng băng');
  // P1-11: quà bài đầu (một lần đời, kiểm cờ TRONG mutate → nhiều tab/qua đêm không tặng 2 lần, trần 2), tự đóng băng 1–2 ngày, cứu chuỗi tuần đầu
  ok(/Core\.Streak\.welcomeDue\(state\.game, delta\)/.test(app) && /Game\.mutate\(gs => \{ if \(gs\.freezeWelcome\) return; gs\.freezeWelcome = todayKey\(\); gs\.freezes = Math\.min\(2, /.test(app), 'app.js: quà bài đầu kiểm cờ freezeWelcome trong mutate, giữ trần 2');
  ok(/Core\.Streak\.freezeDays\(state\.game, activeDays\(\)\)/.test(app) && /\(gs\.freezes \|\| 0\) < ys\.length/.test(app) && !/Streak\.freezeDay\(/.test(app), 'app.js: tự đóng băng theo freezeDays, đủ lượt cho mọi ngày lỡ mới áp');
  ok(/prev < \(Core\.Streak\.firstWeek\(days\) \? 1 : 2\)/.test(app), 'app.js: cứu chuỗi tuần đầu hỏi cả chuỗi 1 ngày');
  ok(/if \(freezeChecked !== todayKey\(\)\) await applyFreeze\(\)/.test(app), 'app.js: lần thưởng đầu mỗi ngày → tự đóng băng trước khi ghi hôm nay');
  ok(/await App\.load\(\);\n\s*if \(App\.applyFreeze\) await App\.applyFreeze\(\)/.test(sync), 'sync.js: gộp xong → tự đóng băng lại');
  console.log(fails ? `✗ streak-tz: ${fails}/${n} lỗi` : `✓ streak-tz: ${n} kiểm tra`);
  process.exit(fails ? 1 : 0);
}

// ---------- Tiến trình con (TZ cố định): Core.Streak + Stats.record + gộp đồng bộ với đồng hồ giả ----------
let NOW = 0;
class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(NOW); } static now() { return NOW; } }
const ctx = { console, Date: FakeDate, Math, JSON, setTimeout, clearTimeout, t: s => s, localStorage: { getItem: () => null, setItem() {} }, navigator: {} };
ctx.self = ctx; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('web/js/data.js', ROOT), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(new URL('web/js/core.js', ROOT), 'utf8'), ctx);
const { Streak, todayKey } = ctx.Core;
const loc = (y, m, d, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi).getTime(); // giờ ĐỊA PHƯƠNG của TZ đang chạy
const key = ms => todayKey(new Date(ms));
// 1) Khóa ngày theo ngày địa phương: 23:59 và 00:01 là 2 ngày; 00:01 và 23:59 cùng ngày là 1 ngày
ok(key(loc(2026, 12, 2, 23, 59)) === '2026-12-02' && key(loc(2026, 12, 3, 0, 1)) === '2026-12-03', 'khóa ngày địa phương quanh nửa đêm');
const days = new Set([key(loc(2026, 12, 2, 23, 50)), key(loc(2026, 12, 3, 0, 10))]);
ok(Streak.count(days, loc(2026, 12, 3, 0, 10)) === 2, 'học 23:50 rồi 00:10 → chuỗi 2');
const same = new Set([key(loc(2026, 12, 3, 0, 5)), key(loc(2026, 12, 3, 23, 55))]);
ok(same.size === 1 && Streak.count(same, loc(2026, 12, 3, 23, 56)) === 1, 'hai lần trong cùng ngày địa phương → không đếm đôi');
ok(Streak.count(new Set(['2026-12-01', '2026-12-02']), loc(2026, 12, 3, 23, 59)) === 2, '23:59 ngày chưa học → chuỗi từ hôm qua vẫn sống');
ok(Streak.count(new Set(['2026-12-01', '2026-12-02']), loc(2026, 12, 4, 0, 1)) === 0, 'qua nửa đêm thêm 1 ngày trống → chuỗi 0');
const run = new Set(); for (let i = 0; i < 19; i++) run.add(key(loc(2026, 11, 14 + i)));
ok(Streak.count(run, loc(2026, 12, 3, 8)) === 19, '19 ngày liền 14/11 → 2/12, sáng 3/12 chưa học → chuỗi 19');
// 2) Stats.logReview ghi theo ngày địa phương đúng lúc ghi (đồng hồ giả qua nửa đêm)
{
  const mem = {}; ctx.Core.Store.get = async (k, d) => (k in mem ? structuredClone(mem[k]) : d); ctx.Core.Store.set = async (k, v) => { mem[k] = structuredClone(v); };
  try {
    NOW = loc(2026, 12, 2, 23, 58); await ctx.Core.Stats.logReview(false); NOW = loc(2026, 12, 3, 0, 2); await ctx.Core.Stats.logReview(false);
    const sd = (mem.stats || {}).days || {};
    ok(sd['2026-12-02'] === 1 && sd['2026-12-03'] === 1, 'Stats.logReview 23:58 / 00:02 → 2 khóa ngày địa phương – ' + JSON.stringify(sd));
  } catch (e) { ok(false, 'Stats.logReview với đồng hồ giả: ' + e.message); }
}
// 3) Tự đóng băng (P1-11): lỡ 1–2 ngày liền, trước đó có học, đủ lượt cho mọi ngày lỡ → các ngày đó; thiếu lượt / lỡ ≥ 3 ngày / hôm qua có học → []
const base = new Set(['2026-11-29', '2026-11-30']), J = a => JSON.stringify(a);
NOW = loc(2026, 12, 2, 0, 5);
ok(J(Streak.freezeDays({ freezes: 1 }, base, NOW)) === J(['2026-12-01']), '00:05 ngày 2/12, lỡ 1/12, còn lượt → đóng băng 1/12');
ok(J(Streak.freezeDays({ freezes: 0 }, base, NOW)) === '[]' && J(Streak.freezeDays({}, base, NOW)) === '[]', 'hết lượt → không đóng băng');
ok(J(Streak.freezeDays({ freezes: 2 }, base, loc(2026, 12, 3, 9))) === J(['2026-12-01', '2026-12-02']), 'lỡ 2 ngày liền, còn 2 lượt → đóng băng cả 2 ngày (giữ chuỗi)');
ok(J(Streak.freezeDays({ freezes: 1 }, base, loc(2026, 12, 3, 9))) === '[]', 'lỡ 2 ngày, chỉ 1 lượt → không áp (áp 1 cũng không nối được chuỗi, giữ lượt)');
ok(J(Streak.freezeDays({ freezes: 2 }, base, loc(2026, 12, 4, 9))) === '[]', 'lỡ 3 ngày → không cứu');
ok(J(Streak.freezeDays({ freezes: 1 }, new Set([...base, '2026-12-01']), NOW)) === '[]', 'hôm qua có học → không dùng lượt');
ok(J(Streak.freezeDays({ freezes: 1 }, base, loc(2026, 12, 1, 23, 59))) === '[]', '23:59 ngày 1/12 (chưa qua nửa đêm) → chưa phải "lỡ"');
ok(J(Streak.freezeDays({ freezes: 2 }, new Set(), NOW)) === '[]', 'chưa học ngày nào → không đóng băng');
const g1 = { freezes: 1, frozen: {} }; for (const y of Streak.freezeDays(g1, base, NOW)) { g1.frozen[y] = 1; g1.freezes--; }
const act = Streak.active({ days: { '2026-11-29': 2 } }, { days: { '2026-11-30': { xp: 5 }, '2026-12-02': { xp: 9 } }, frozen: g1.frozen });
ok(Streak.count(act, loc(2026, 12, 2, 0, 30)) === 4 && J(Streak.freezeDays(g1, act, NOW)) === '[]', 'sau đóng băng: chuỗi 4 nối liền, gọi lại không tốn thêm lượt (lũy đẳng)');
{ const g2 = { freezes: 2, frozen: {} }, at = loc(2026, 12, 3, 23, 50); for (const y of Streak.freezeDays(g2, base, at)) { g2.frozen[y] = 1; g2.freezes--; }
  const a2 = Streak.active({ days: { '2026-11-29': 1, '2026-11-30': 1, '2026-12-03': 2 } }, { frozen: g2.frozen });
  ok(g2.freezes === 0 && Streak.count(a2, at) === 5 && J(Streak.freezeDays({ freezes: 2 }, a2, at)) === '[]', 'lỡ 1–2/12 (2 lượt) rồi học 3/12 → chuỗi 5 liền, gọi lại không tốn lượt'); }
// 3b) Quà bài đầu: một lần đời (cờ freezeWelcome), chỉ khi thưởng là xong bài (quizzes) – XP lẻ không tính
ok(Streak.welcomeDue({}, { quizzes: 1, xp: 10 }) === true && Streak.welcomeDue(undefined, { quizzes: 1 }) === true, 'bài đầu xong → tặng');
ok(Streak.welcomeDue({ freezeWelcome: '2026-12-01' }, { quizzes: 1 }) === false, 'đã tặng (cờ freezeWelcome) → không tặng lần 2');
ok(Streak.welcomeDue({}, { xp: 5 }) === false && Streak.welcomeDue({}, { lookups: 1 }) === false && Streak.welcomeDue({}, null) === false, 'XP lẻ / tra từ → chưa phải xong bài');
// 3c) Tuần đầu học: ngày học sớm nhất trong 7 ngày qua
ok(Streak.firstWeek(new Set(['2026-11-30']), loc(2026, 12, 2, 9)) === true && Streak.firstWeek(new Set(['2026-11-20', '2026-12-01']), loc(2026, 12, 2, 9)) === false && Streak.firstWeek(new Set(), NOW) === false, 'firstWeek: mới học ≤ 7 ngày → true, lâu hơn / chưa học → false');
// 4) Tặng lượt mỗi 7 ngày: chuỗi mới chạm lại 7 vẫn được (bản cũ: freezeAt === 7 chặn mãi)
ok(Streak.grantDue({ freezes: 0, freezeAt: 7 }, 7, NOW) === true, 'chuỗi mới chạm 7 (freezeAt cũ = 7) → vẫn được tặng');
ok(Streak.grantDue({ freezes: 0, freezeAt: 7, freezeOn: key(NOW) }, 7, NOW) === false, 'đã tặng hôm nay → không tặng đôi');
ok(Streak.grantDue({ freezes: 1, freezeOn: '2026-11-20' }, 14, NOW) === true, 'mốc 14 → tặng');
ok(Streak.grantDue({ freezes: 2 }, 7, NOW) === false && Streak.grantDue({ freezes: 0 }, 6, NOW) === false && Streak.grantDue({}, 0, NOW) === false, 'đủ 2 lượt / chưa tới mốc → không tặng');
// 5) Gộp đồng bộ 2 máy (sync.js mergeStats0/mergeGame0 thật): hợp ngày, không reset chuỗi, giao hoán
{
  const src = fs.readFileSync(new URL('web/js/sync.js', ROOT), 'utf8'), s0 = src.indexOf('  function mergeStats0('), g0 = src.indexOf('  function mergeGame0(');
  const end = src.indexOf('\n  }\n', g0) + 4, body = src.slice(s0, end);
  const M = vm.runInNewContext(`(() => { const ord = f => f; ${body}\n return { mergeStats0, mergeGame0 }; })()`);
  const phone = { stats: { days: { '2026-11-28': 3, '2026-11-29': 2, '2026-11-30': 1 } }, game: { xp: 300, days: { '2026-11-30': { xp: 10 } }, freezes: 0, frozen: { '2026-12-01': 1 } } };
  const tab = { stats: { days: { '2026-12-02': 4 } }, game: { xp: 120, days: { '2026-12-03': { xp: 8 } }, freezes: 1, frozen: {} } };
  const now = loc(2026, 12, 3, 21);
  for (const [a, b, lab] of [[phone, tab, 'điện thoại ← máy tính bảng'], [tab, phone, 'máy tính bảng ← điện thoại']]) {
    const st = M.mergeStats0(a.stats, b.stats), gm = M.mergeGame0(a.game, b.game);
    ok(Streak.count(Streak.active(st, gm), now) === 6, `gộp ${lab}: chuỗi 6 (28/11 → 3/12, gồm ngày đóng băng) – ` + Streak.count(Streak.active(st, gm), now));
    ok(gm.frozen['2026-12-01'] === 1 && gm.freezes === 0, `gộp ${lab}: giữ ngày đóng băng, lượt theo bản nhiều XP`);
  }
  // quà bài đầu qua 2 máy: cờ freezeWelcome giữ ở mọi chiều gộp, lượt theo bản nhiều XP (không cộng dồn → không tặng 2 lần)
  for (const [a, b] of [[{ xp: 50, freezes: 1, freezeWelcome: '2026-12-01' }, { xp: 20, freezes: 1 }], [{ xp: 20, freezes: 1 }, { xp: 50, freezes: 1, freezeWelcome: '2026-12-01' }], [{ xp: 50, freezes: 1, freezeWelcome: '2026-12-01' }, { xp: 40, freezes: 1, freezeWelcome: '2026-12-02' }]]) {
    const gm = M.mergeGame0(a, b); ok(!!gm.freezeWelcome && gm.freezes === 1, 'gộp: giữ cờ quà bài đầu, lượt không cộng dồn – ' + J(gm));
  }
  const lo = M.mergeStats0({ days: { '2026-12-02': 7 } }, { days: { '2026-12-02': 2 } });
  ok(lo.days['2026-12-02'] === 7, 'gộp: cùng ngày lấy max, máy ít hơn không ghi đè (không last-write-wins)');
}
if (fails) { console.log(`✗ streak-tz [${process.env.TZ}]: ${fails}/${n} lỗi`); process.exit(1); }
console.log(`  ✓ ${process.env.TZ}: ${n} kiểm tra`);
