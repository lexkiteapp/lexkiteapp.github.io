// Bất biến logic dò ngẫu nhiên (property-based, 0 phụ thuộc) cho lõi học web/js/core.js – nguồn cho trục "Lỗi tiềm ẩn & logic" của Top-1 score
// (docs/TOP1-SCORE.md). Hạt giống cố định → lặp lại được; chạy lại ở 4 múi giờ (có DST, lệch 30 phút) vì chuỗi ngày dựa vào giờ máy.
//  FSRS: S > 0, 1 ≤ D ≤ 10, không NaN, due > lúc ôn, ôn theo ngày 1 ≤ interval ≤ 3650, Khó ≤ Nhớ < Dễ, điểm cao hơn không bao giờ hẹn sớm hơn,
//        Quên ở thẻ đã thuộc → lapses +1 và về bước học, khả năng nhớ ∈ (0, 1], level5 ∈ 0..5 và không giảm khi interval tăng.
//  Chuỗi ngày: Stats.streak = mô hình tham chiếu (đếm ngày liên tiếp lùi từ hôm nay, hôm nay chưa học vẫn giữ chuỗi), todayKey ổn định qua DST.
// Chạy: node scripts/test/logic-invariants.mjs [--json]   (--json: in 1 dòng {pass, fail, checks} cho scripts/top1/score.mjs)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ZONES = ['UTC', 'America/New_York', 'Asia/Ho_Chi_Minh', 'Australia/Lord_Howe'];
const JSON_OUT = process.argv.includes('--json');

export function loadCore() {
  const ctx = { console, Math, Date, JSON, Promise, setTimeout, clearTimeout };
  ctx.self = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'web/js/core.js'), 'utf8'), ctx);
  return { Core: ctx.Core, ctx };
}
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Mô hình tham chiếu chuỗi ngày: bước theo ngày lịch (không cộng 86400000 ms – sai ở ngày đổi giờ). */
export function refStreak(days, todayKey, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!days[todayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0; while (days[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function run({ Core, ctx }, { seed = 20261103, cases = 400 } = {}) {
  const fails = [], checks = { n: 0 };
  const ok = (c, m) => { checks.n++; if (!c && fails.length < 20) fails.push(m); };
  const { SRS, Stats, todayKey, DAY } = Core, r = rng(seed);
  const fin = x => typeof x === 'number' && Number.isFinite(x);
  // --- FSRS
  for (let c = 0; c < cases; c++) {
    let s = SRS.newState(), now = Date.UTC(2026, 0, 1) + Math.floor(r() * 300) * DAY;
    s.due = now;
    for (let step = 0; step < 25; step++) {
      const g = Math.floor(r() * 4), wasReview = s.reps > 0, lapses = s.lapses || 0;
      if (wasReview && s.S != null) {
        const iv = SRS._reviewIvls(s, now); ok(iv[2].ivl <= iv[3].ivl && iv[3].ivl < iv[4].ivl, `#${c}.${step} Khó ≤ Nhớ < Dễ: ${iv[2].ivl}/${iv[3].ivl}/${iv[4].ivl}`);
        const dues = [1, 2, 3].map(G => SRS.review(JSON.parse(JSON.stringify(s)), G, now, true).due);
        ok(dues[0] <= dues[1] && dues[1] <= dues[2], `#${c}.${step} điểm cao hơn hẹn sớm hơn: ${dues.join('/')}`);
      }
      s = SRS.review(s, g, now, r() < 0.5);
      ok(fin(s.S) && s.S > 0, `#${c}.${step} S = ${s.S}`); ok(fin(s.D) && s.D >= 1 && s.D <= 10, `#${c}.${step} D = ${s.D}`);
      ok(fin(s.due) && s.due > now, `#${c}.${step} due ≤ lúc ôn`); ok(s.last === now, `#${c}.${step} last`);
      if (s.reps > 0) ok(Number.isInteger(s.interval) && s.interval >= 1 && s.interval <= 3650, `#${c}.${step} interval = ${s.interval}`);
      if (wasReview && g === 0) ok(s.lapses === lapses + 1 && s.reps === 0 && s.step === 0, `#${c}.${step} Quên → lapses+1, về bước học`);
      const later = now + Math.floor(r() * 400) * DAY + Math.floor(r() * DAY), R = SRS.retention(s, later);
      ok(R == null || (fin(R) && R > 0 && R <= 1), `#${c}.${step} retention = ${R}`);
      const lv = SRS.level5(s); ok(Number.isInteger(lv) && lv >= 0 && lv <= 5, `#${c}.${step} level5 = ${lv}`);
      now = r() < 0.7 ? Math.max(now + 60e3, s.due + Math.floor((r() - 0.3) * 3 * DAY)) : now + Math.floor(r() * 30) * 60e3 + 60e3;
    }
  }
  for (let i = 1; i < 3650; i += 37) ok(SRS.level5({ last: 1, reps: 1, interval: i }) <= SRS.level5({ last: 1, reps: 1, interval: i + 37 }), `level5 giảm khi interval ${i} → ${i + 37}`);
  // --- chuỗi ngày
  for (let c = 0; c < cases; c++) {
    const now = new Date(2026, Math.floor(r() * 12), 1 + Math.floor(r() * 28), Math.floor(r() * 24), Math.floor(r() * 60));
    const days = {}, d = new Date(now); d.setHours(12);
    for (let i = 0; i < 60; i++) { if (r() < 0.8) days[todayKey(d)] = 1 + Math.floor(r() * 5); d.setDate(d.getDate() - 1); }
    const RealDate = ctx.Date; let got; // core.js đọc Date của ngữ cảnh vm → giả "bây giờ" ở đó
    try { ctx.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(now.getTime()); } static now() { return now.getTime(); } }; got = Stats.streak({ days }); }
    finally { ctx.Date = RealDate; }
    ok(got === refStreak(days, todayKey, now), `chuỗi #${c} ${now.toISOString()}: ${got} ≠ ${refStreak(days, todayKey, now)}`);
  }
  // todayKey: 48 mốc 30 phút mỗi ngày của cả năm → đúng 1 khoá/ngày lịch, tăng dần, định dạng YYYY-MM-DD
  let prev = '', seen = new Set();
  for (let t = new Date(2026, 0, 1).getTime(); t < new Date(2027, 0, 1).getTime(); t += 30 * 60e3) {
    const k = todayKey(new Date(t)); ok(/^\d{4}-\d{2}-\d{2}$/.test(k) && k >= prev, `todayKey lùi/sai dạng: ${prev} → ${k}`); prev = k; seen.add(k);
  }
  ok(seen.size === 365, `todayKey: ${seen.size} ngày trong 2026 (≠ 365)`);
  d4Checks(Core, ctx, ok);
  return { pass: checks.n - fails.length, fail: fails.length, checks: checks.n, fails };
}

/** D4 (Ôn bằng trò chơi): chọn thẻ đến hạn · < 400 ms / gợi ý → Khó · ngưỡng ≥ 6 · một ván = một nhiệm vụ · chia nhóm 50/50 (web/cpack/d4/d4.js chạy thật trong vm, không trình duyệt). */
function d4Checks(Core, ctx, ok) {
  const mem = {}, loc = { search: '', hash: '' }, tracked = [];
  const sb = { Core, self: null, location: loc, navigator: {}, localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, UI: { icon: () => '' }, t: x => x, Date, Math, JSON, Set, isNaN, isFinite, setTimeout, addEventListener: () => {},
    App: { state: { cards: {}, stats: { days: {} } }, habTrack: e => tracked.push(e) } };
  sb.self = sb; vm.createContext(sb); vm.runInContext(fs.readFileSync(path.join(ROOT, 'web/cpack/d4/d4.js'), 'utf8'), sb);
  const D = sb.D4, { SRS, DAY } = Core, now = Date.now();
  // chấm: Quên / Khó / Nhớ
  ok(D.FAST_MS === 400 && D.MIN_DUE === 6, 'D4: ngưỡng 400 ms và ≥ 6 thẻ đến hạn');
  ok(D.rate(false, 5000, false) === 0 && D.rate(false, 100, true) === 0, 'D4: sai → Quên (0) dù nhanh/gợi ý');
  ok(D.rate(true, 399, false) === 1 && D.rate(true, 0, false) === 1, 'D4: đúng < 400 ms → Khó (1), không Nhớ');
  ok(D.rate(true, 5000, true) === 1 && D.rate(true, 400, true) === 1, 'D4: đúng sau gợi ý → Khó (1), không Nhớ');
  ok(D.rate(true, 400, false) === 2 && D.rate(true, 1800, false) === 2 && D.rate(true, undefined, false) === 2, 'D4: đúng, ≥ 400 ms, không gợi ý → Nhớ (2)');
  for (let ms = 0; ms < 3000; ms += 37) for (const hint of [false, true]) ok(D.rate(true, ms, hint) !== 2 || (ms >= 400 && !hint), `D4: Nhớ chỉ khi ≥ 400 ms và không gợi ý (ms=${ms}, hint=${hint})`);
  ok(D.speakGrade(95, 3000) === 2 && D.speakGrade(95, 200) === 1 && D.speakGrade(60, 3000) === 1 && D.speakGrade(30, 3000) === 0, 'D4: Phản xạ ≥ 80 Nhớ · 50–79 Khó · < 50 Quên · < 400 ms Khó');
  // Ghép thẻ: ghép nhầm → Quên; nhanh → Khó; còn lại Nhớ
  const items = [{ word: 'a' }, { word: 'b' }, { word: 'c' }], mg = D.matchGrades(items, new Set(['a']), { a: 9000, b: 100, c: 2500 });
  ok(mg[0].grade === 0 && mg[1].grade === 1 && mg[2].grade === 2, 'D4: Ghép thẻ → [Quên (nhầm), Khó (100 ms), Nhớ]');
  // chọn thẻ đến hạn: đúng định nghĩa Cards.dueList (đã học, hạn ≤ cuối hôm nay, có nghĩa) – thẻ mới / chưa đến hạn không vào ván
  const mk = (w, due, reps, vi) => ({ word: w, vi, srs: { ...SRS.newState(), due, reps, last: reps ? now - DAY : 0 } });
  sb.App.state.cards = { due1: mk('due1', now - DAY, 3, 'x'), due2: mk('due2', now - 1, 1, 'x'), later: mk('later', now + 5 * DAY, 3, 'x'), fresh: mk('fresh', now, 0, 'x'), novi: mk('novi', now - DAY, 3, '') };
  const sel = D.due().map(c => c.word).sort().join();
  ok(sel === 'due1,due2', `D4: chỉ thẻ đến hạn có nghĩa vào ván (${sel})`);
  // ≥ 6 thẻ đến hạn mới hiện lối vào
  const root = { html: '', querySelector() { return { querySelector: () => null, insertAdjacentHTML: (_, h) => { root.html += h; } }; } };
  mem['lk.d4'] = '1'; mem['lk.cfg'] = ''; D.today(root); ok(root.html === '', 'D4: 2 thẻ đến hạn (< 6) → không hiện lối "Ôn 3 phút bằng trò chơi"');
  for (let i = 0; i < 3; i++) sb.App.state.cards['x' + i] = mk('x' + i, now - DAY, 2, 'x');
  D.today(root); ok(root.html === '', 'D4: 5 thẻ đến hạn (< 6) → không hiện lối vào');
  sb.App.state.cards.x9 = mk('x9', now - DAY, 2, 'x'); sb.localStorage.setItem('lk.d4b', '10'); delete mem['lk.d4'];
  D.today(root); ok(/data-d4/.test(root.html) && /src=due/.test(root.html), 'D4: đủ 6 thẻ đến hạn, nhóm on → có lối vào Ghép thẻ từ thẻ đến hạn (src=due)');
  // một ván = một nhiệm vụ ngày: finish() chỉ true đúng một lần
  const R = D.round(); ok(R.finish(1000) === true && R.finish(1000) === false && R.finish() === false, 'D4: một ván = một lượt nhiệm vụ (finish idempotent)');
  // chia nhóm 50/50 như D2
  const arm = (cfg, b, extra = {}) => { for (const k of Object.keys(mem)) delete mem[k]; mem['lk.cfg'] = JSON.stringify({ v: cfg }); if (b != null) mem['lk.d4b'] = String(b); if (extra.force) mem['lk.d4'] = extra.force; loc.search = extra.url || ''; return { arm: D.arm(), on: D.on() }; };
  const sp = [0, 25, 49, 50, 75, 99].map(b => arm({}, b).arm).join();
  ok(sp === 'on,on,on,off,off,off', `D4: mặc định 50/50 → [0,50) on · [50,100) đối chứng (${sp})`);
  ok(arm({ d4_pct: 20 }, 60).arm === 'off' && arm({ d4_pct: 20 }, 30).arm === '' && arm({ d4_pct: 20 }, 10).on, 'D4: d4_pct=20 → on [0,20), đối chứng [50,70)');
  ok(!arm({ d4: '0' }, 10).on && arm({ d4: '0' }, 10).arm === '', 'D4: công tắc tắt khẩn cfg d4="0"');
  ok(arm({ d4: '1' }, 90).on && arm({ d4: '1' }, 90).arm === '', 'D4: cfg d4="1" → bật cho mọi người, không đo');
  ok(!arm({}, 70).on && arm({}, 10).on, 'D4: nhóm đối chứng không bật tính năng, nhóm on bật');
  ok(arm({}, 10, { url: '?d4=0' }).on === false && arm({}, 90, { url: '?d4=1' }).on === true, 'D4: ?d4=0|1 ép tay');
  sb.navigator.webdriver = true; ok(arm({}, 10).arm === '' && !arm({}, 10).on, 'D4: trình duyệt tự động không bao giờ vào nhóm'); sb.navigator.webdriver = false;
  ok(arm({}, 10, { url: '?demo=1' }).arm === '', 'D4: demo/sandbox không vào nhóm');
  ok(arm({}, null).arm !== undefined && mem['lk.d4b'] != null, 'D4: máy mới được gán nhóm cố định (lk.d4b)');
  // đo theo nhóm: sự kiện gắn d4_on_* / d4_c_*
  arm({}, 10); tracked.length = 0; D.track('seen'); arm({}, 90); D.track('seen'); ok(tracked.join() === 'd4_on_seen,d4_c_seen', `D4: sự kiện đo gắn nhóm (${tracked})`);
  // mã nguồn: ván dùng đúng thẻ đến hạn & chỉ ghi FSRS khi nhóm on; không tự đặt XP; một lệnh thưởng mỗi ván
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), sg = rd('web/js/study-games.js'), rf = rd('web/js/reflex.js'), en = rd('web/js/lesson/engine.js');
  ok(/src === 'due' \? App\.need\('d4'\)/.test(sg) && /D\.on\(\)/.test(sg) && /D\.recordAll\(D\.matchGrades\(/.test(sg), 'D4: Ghép thẻ lấy src=due và ghi FSRS qua D4.recordAll chỉ khi D4.on()');
  ok((sg.match(/App\.reward\(\{ matches: 1/g) || []).length === 1, 'D4: Ghép thẻ: một ván = một App.reward (một lượt nhiệm vụ ngày)');
  ok(/src=due/.test(rf) && /d4\.finish\(60000\)/.test(rf) && /D4\.record\(it\.word/.test(rf), 'D4: Phản xạ lấy câu của thẻ đến hạn, ghi FSRS, một ván một lượt');
  ok(/meta\.hint \|\| meta\.ms < 400/.test(en) && /sess\.soft\.has\(k\) \? 1 : 2/.test(en), 'D4: engine.results: đúng < 400 ms / sau gợi ý → Khó (1), không Nhớ (2)');
  ok(!/xp:\s*\d/.test(rd('web/cpack/d4/d4.js')) && !/Game\.xp|App\.reward/.test(rd('web/cpack/d4/d4.js')), 'D4: cpack/d4 không tự đặt XP / không gọi reward');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.env.LI_CHILD) { // 1 múi giờ, Date của vm dùng chung TZ tiến trình
    const out = run(loadCore());
    process.stdout.write(JSON.stringify(out));
    process.exit(0);
  }
  let pass = 0, fail = 0, checks = 0; const fails = [];
  for (const tz of ZONES) {
    const p = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, TZ: tz, LI_CHILD: '1' }, encoding: 'utf8', timeout: 120e3 });
    let o; try { o = JSON.parse(p.stdout); } catch { o = { pass: 0, fail: 1, checks: 1, fails: [`không chạy được: ${(p.stderr || '').slice(0, 300)}`] }; }
    pass += o.pass; fail += o.fail; checks += o.checks; for (const f of o.fails) fails.push(`[${tz}] ${f}`);
  }
  if (JSON_OUT) console.log(JSON.stringify({ pass, fail, checks, fails: fails.slice(0, 10) }));
  else if (fail) { console.error(`✗ logic-invariants: ${fail}/${checks} bất biến trượt\n  ` + fails.slice(0, 15).join('\n  ')); }
  else console.log(`✓ logic-invariants: ${checks} bất biến FSRS + chuỗi ngày + todayKey đạt ở ${ZONES.length} múi giờ`);
  process.exit(fail ? 1 : 0);
}
