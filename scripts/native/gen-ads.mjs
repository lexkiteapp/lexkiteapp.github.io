/* Native C13 – luật quảng cáo chung: vectors sinh từ CODE THẬT web/js/ads/policy.js (flags / zone / blocked / cohort / slot / interstitial / rewarded / rewReady / rewLeft / npa), TZ=UTC.
 * SwiftUI/Compose đọc native/shared/gen/vectors/ads.json: mỗi ca {fn, in, out} – bản port phải ra ĐÚNG kết quả (≤ 4 toàn màn hình/ngày, miễn 5 phiên đầu, không trong ngày đầu, giãn cách,
 * vùng cấm bài học/thi/nói/gọi, <13 tuổi, lớp học, Pro, nhóm đối chứng 10 %, thưởng chỉ khi chọn). KHÔNG chứa ID AdMob. Chạy: node scripts/native/gen-ads.mjs (ghi) · --check (so byte; scripts/test/native-ads.mjs).
 * docs/ADS.md, docs/NATIVE-PARITY.md (C13). */
process.env.TZ = 'UTC';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const OUT = 'native/shared/gen/vectors/ads.json';
const NOW = Date.UTC(2026, 11, 10, 15, 0), H = 3600e3, DAY = 864e5;
const load = () => { const g = { self: null }; g.self = g; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'web/js/ads/policy.js'), 'utf8'), g, { filename: 'web/js/ads/policy.js' }); return g.AdsPolicy; };
const J = x => JSON.parse(JSON.stringify(x === undefined ? null : x));
export function adsVectors() {
  const P = load(), cases = [], add = (fn, inp, out) => cases.push({ fn, in: J(inp), out: J(out) }), FN = new Map(); // f (cờ hiệu lực) ghi theo TÊN → bảng fsets (nhỏ gọn)
  // flags: cấu hình từ xa (chuỗi) × cờ trong mã
  const remotes = [{}, { ads_android: '1' }, { ads_ios: '1', ads_web: '1' }, { ads_android: '1', ads_ios: '1', ads_kill: '1' }, { ads_android: '1', ads_inter: '0' }, { ads_android: '1', ads_rew: '0' },
    { ads_android: '1', ads_guard: '0.5' }, { ads_android: '1', ads_guard: '' }, { ads_android: '1', ads_guard: 'abc' }, { ads_android: '1', ads_guard: '7' }, { ads_android: '1', ads_guard: '0.2' },
    { ads_ios: '1', ads_cap_sessions: '9', ads_cap_gap: '60', ads_cap_firstday: '48', ads_cap_newbie: '10', ads_cap_daymax: '2' }, { ads_ios: '1', ads_cap_sessions: '1', ads_cap_gap: '1', ads_cap_firstday: '1', ads_cap_newbie: '1', ads_cap_daymax: '9' },
    { ads_ios: '1', ads_cap_sessions: '999', ads_cap_gap: '9999', ads_cap_firstday: '9999', ads_cap_newbie: '999', ads_cap_daymax: '0' }, { ads_ios: '1', ads_cap_sessions: 'x', ads_cap_gap: '', ads_cap_newbie: '2.5' }];
  for (const r of remotes) for (const l of [{ enabled: true }, { enabled: false }, {}]) add('flags', { remote: r, local: l }, P.flags(r, l));
  const F0 = { android: P.flags({ ads_android: '1' }, { enabled: true }), ios: P.flags({ ads_ios: '1', ads_web: '1' }, { enabled: true }), off: P.flags({}, { enabled: true }), noInter: P.flags({ ads_android: '1', ads_inter: '0' }, { enabled: true }), noRew: P.flags({ ads_android: '1', ads_rew: '0' }, { enabled: true }),
    slow: P.flags({ ads_android: '1', ads_guard: '0.5' }, { enabled: true }), lowGuard: P.flags({ ads_android: '1', ads_guard: '0.2' }, { enabled: true }), tight: P.flags({ ads_ios: '1', ads_cap_sessions: '9', ads_cap_gap: '60', ads_cap_daymax: '2', ads_cap_newbie: '10' }, { enabled: true }) };
  const F = {}; for (const [k, v] of Object.entries(F0)) { F[k] = v; FN.set(v, k); }
  const nm = f => FN.get(f);
  // cohort + zone + blocked
  for (const v of ['', 'a', 'device-1', 'device-2', 'vid-0001', 'vid-0002', 'vid-0003', 'Ünï-cødé', '😀x', ...Array.from({ length: 24 }, (_, i) => 'v' + i * 7919)]) add('cohort', { vid: v }, P.cohort(v));
  const routes = ['home', 'vocab', 'skills', 'tests', 'me', 'lesson', 'review', 'mock', 'placement', 'toeic-test', 'toefl-p', 'listen-test', 'cbt', 'exam-x', 'test-y', 'welcome', 'onboard', 'checkout', 'plans', 'admin', 'admin-x', 'class', 'teacher-x', 'ta', 'call', 'roleplay', 'speak', 'pron', 'dictation', 'learn', 'dict', 'blog', 'stats', 'streak', 'toefl', 'quick', 'unknown'];
  const flagsC = [{}, { pro: true }, { mic: true }, { call: true }, { answering: true }, { onboard: true }, { pay: true }, { brk: true }, { done: true }, { brk: true, done: true }, { edu: true }, { u13: true }, { sandbox: true }, { bot: true }, { vid: 'vid-0001' }, { vid: 'vid-0002' }, { path: '/admin/x' }, { proto: 'chrome-extension:' }, { plat: 'ext' }];
  for (const route of routes) for (const fl of flagsC.filter((_, i) => i < 3 || route === 'home' || route === 'lesson' || i % 4 === 0)) { const ctx = { plat: 'android', route, ...fl }; add('zone', { ctx }, P.zone(ctx)); for (const fmt of [undefined, 'rew', 'done']) add('blocked', { ctx, fmt }, P.blocked(ctx, fmt)); }
  // slot
  const places = ['home', 'blog', 'blog_mid', 'dict', 'done', 'nope'];
  const paths = ['', '/app/', '/en/blog/a-post/', '/blog/', '/vi/tu-dien/hello/', '/en/dictionary/up-to-date/', '/en/dictionary/', '/app/blog/x/'];
  const plats = ['web', 'pwa', 'android', 'ios'];
  for (const plat of plats) for (const place of places) for (const route of ['home', 'blog']) for (const path_ of paths) for (const x of [{}, { done: true, ageH: 30, pct: 80 }, { done: true, ageH: 3, pct: 80 }, { done: true, ageH: 30, pct: 20 }]) {
    const ctx = { plat, route, path: path_, ...x }; for (const f of [F.ios, F.android]) add('slot', { ctx, f: nm(f), place }, P.slot(ctx, f, place));
  }
  // interstitial
  const t0 = NOW - 10 * DAY, today = new Date(NOW).toDateString(), yday = new Date(NOW - DAY).toDateString();
  const sts = [{ pending: true, firstAt: t0, sessions: 3, total: 10 }, { pending: false, firstAt: t0, sessions: 3, total: 10 }, { pending: true, firstAt: t0, sessions: 2, total: 10 }, { pending: true, firstAt: t0, sessions: 3, total: 4 }, { pending: true, firstAt: t0, sessions: 3, total: 5 },
    { pending: true, firstAt: NOW - 3 * H, sessions: 3, total: 10 }, { pending: true, firstAt: NOW - 30 * H, sessions: 3, total: 10 }, { pending: true, firstAt: NOW - 3 * H - DAY, sessions: 3, total: 10 }, { pending: true, firstAt: t0, sessions: 3, total: 10, lastAt: NOW - 5 * 60e3 }, { pending: true, firstAt: t0, sessions: 3, total: 10, lastAt: NOW - 11 * 60e3 },
    { pending: true, firstAt: t0, sessions: 3, total: 10, lastAt: NOW - 15 * 60e3 }, { pending: true, firstAt: t0, sessions: 3, total: 10, rewAt: NOW - 10 * 60e3 }, { pending: true, firstAt: t0, sessions: 3, total: 10, rewAt: NOW - 31 * 60e3 }, { pending: true, firstAt: t0, sessions: 3, total: 10, lastPct: 49 }, { pending: true, firstAt: t0, sessions: 3, total: 10, lastPct: 50 },
    { pending: true, firstAt: t0, sessions: 3, total: 10, id: { d: today, n: 4 } }, { pending: true, firstAt: t0, sessions: 3, total: 10, id: { d: today, n: 3 } }, { pending: true, firstAt: t0, sessions: 3, total: 10, id: { d: yday, n: 4 } }, { pending: true, firstAt: t0, sessions: 3, total: 10, id: { d: today, n: 2 } }, { pending: true, sessions: 3, total: 10 }, { pending: true, firstAt: t0, sessions: 5, total: 10 }, { pending: true, firstAt: t0, sessions: 7, total: 10, lastAt: NOW - 20 * 60e3 }, { pending: true, firstAt: t0, total: 10 }, { pending: true, firstAt: t0, sessions: 3 }, {}];
  for (const plat of ['android', 'ios', 'web']) for (const route of ['home', 'vocab', 'lesson']) for (const mod of [false, true]) for (const [fk, f] of Object.entries(F)) for (const st of sts) { const ctx = { plat, route, ...(mod ? { modal: true } : {}) }; if (fk !== 'ios' && fk !== 'android' && fk !== 'tight' && (route !== 'home' || mod || plat === 'web')) continue; if (plat === 'web' && (route !== 'home' || mod || fk !== 'android')) continue; if (route === 'lesson' && (mod || fk === 'tight')) continue; add('interstitial', { ctx, f: nm(f), st, now: NOW }, P.interstitial(ctx, f, st, NOW)); }
  for (const f of [F.android, F.tight]) for (const ctx of [{ plat: 'android', route: 'home', pro: true }, { plat: 'android', route: 'home', u13: true }, { plat: 'android', route: 'home', mic: true }, { plat: 'android', route: 'home', vid: 'vid-0001' }, { plat: 'android', route: 'home', edu: true }]) add('interstitial', { ctx, f: nm(f), st: sts[0], now: NOW }, P.interstitial(ctx, f, sts[0], NOW));
  // rewarded + rewReady + rewLeft + npa
  for (const reason of ['streak', 'ai', 'chat', 'retry', 'xp2', 'cosmetic', 'nope']) for (const plat of ['android', 'ios', 'web', 'pwa']) for (const x of [{}, { rwUnit: true }, { brk: true }, { pro: true }, { mic: true }, { u13: true }, { route: 'lesson' }, { route: 'lesson', brk: true }, { route: 'mock', brk: true }]) for (const [fk, f] of [['android', F.android], ['ios', F.ios], ['noRew', F.noRew], ['off', F.off]]) { const ctx = { plat, route: 'home', ...x }; add('rewarded', { ctx, f: nm(f), reason }, P.rewarded(ctx, f, reason)); }
  for (const st of [undefined, {}, { rewAt: NOW - 60e3 }, { rewAt: NOW - 3 * 60e3 }, { rewAt: NOW - 4 * 60e3 }, { rewAt: 0 }]) add('rewReady', { st, now: NOW }, P.rewReady(st, NOW));
  for (const st of [undefined, {}, { rw: { d: '2026-12-10', n: { streak: 1, ai: 2, xp2: 5 } } }, { rw: { d: '2026-12-09', n: { streak: 1 } } }, { rw: { d: '2026-12-10' } }]) for (const reason of ['streak', 'ai', 'chat', 'retry', 'xp2', 'cosmetic', 'nope']) add('rewLeft', { st, reason, day: '2026-12-10' }, P.rewLeft(st, reason, '2026-12-10'));
  for (const sig of [undefined, {}, { dnt: '1' }, { dnt: 'yes' }, { dnt: '0' }, { gpc: true }, { gpc: false }, { consent: false }, { consent: true }, { consent: null }]) add('npa', { sig }, P.npa(sig));
  const consts = { CAP: P.CAP, BOUNDS: P.BOUNDS, PER_DAY: P.PER_DAY, REWARDS: P.REWARDS, WEB_REW: P.WEB_REW, BREAK: P.BREAK, CALM_MIN: P.CALM_MIN, FAIL_PCT: P.FAIL_PCT, REW_GAP_MIN: P.REW_GAP_MIN };
  return JSON.stringify({ _doc: 'C13 ads policy vectors – generated by scripts/native/gen-ads.mjs from web/js/ads/policy.js (TZ=UTC). Do not edit by hand.', now: NOW, consts, fsets: F, cases }) + '\n';
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const txt = adsVectors(), f = path.join(ROOT, OUT);
  if (process.argv.includes('--check')) { const cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; if (cur !== txt) { console.error('✗ ' + OUT + ' lệch – chạy: node scripts/native/gen-ads.mjs'); process.exit(1); } console.log('✓ ' + OUT + ' khớp web/js/ads/policy.js'); }
  else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); console.log('wrote ' + OUT + ' (' + (txt.length / 1024 | 0) + ' KB)'); }
}
