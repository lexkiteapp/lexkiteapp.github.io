// Test thuộc tính (seed cố định) cho XP / cấp độ / chuỗi ngày + đóng băng: web/js/game.js, web/js/core.js (Core.Streak).
// Bất biến: XP không âm & có trần, giảm dần khi lặp (repCut), cấp độ đơn điệu theo XP, chuỗi chỉ đứt khi lỡ ngày, đóng băng không vượt số lượt, Game.track không bao giờ làm XP giảm.
// Chạy: node scripts/test/props-xp.mjs (cũng chạy trong unit.mjs)
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(1221), int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
const forAll = async (name, gen, prop, n = 250) => { for (let i = 0; i < n; i++) { const x = gen(); let r; try { r = await prop(x); } catch (e) { r = 'ném lỗi: ' + e.message; } if (r !== true && r !== undefined) { ok(false, `${name} – ví dụ #${i}: ${typeof r === 'string' ? r : ''} ${JSON.stringify(x).slice(0, 250)}`); return; } } };
const mem = {};
const sb = { console: { log() {}, warn() {}, error() {} }, Date, Math, JSON, Promise, setTimeout, clearTimeout, structuredClone, navigator: {}, t: (s, o) => (o ? s.replace(/\{(\w+)\}/g, (_, k) => o[k]) : s),
  localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }, document: { addEventListener() {}, getElementById: () => null }, addEventListener() {} };
sb.self = sb; sb.window = sb; sb.globalThis = sb; vm.createContext(sb);
for (const f of ['data.js', 'core.js', 'game.js']) vm.runInContext(fs.readFileSync(new URL('../../web/js/' + f, import.meta.url), 'utf8'), sb);
const { Streak, todayKey, Store } = sb.Core, { Game } = sb;
ok(Streak && Game && Game.levelOf, 'props-xp: không nạp được Core.Streak / Game');
const DAY = 864e5, NOW = new Date('2026-06-15T10:00:00').getTime(), key = n => todayKey(new Date(NOW - n * DAY));

// ---- XP ----
const KINDS = ['answer', 'say', 'card', 'talk', 'essay', 'learn', 'day', 'output', 'exam', 'set', 'game', 'other'];
await forAll('xpFor: số nguyên, 0 ≤ XP ≤ trần (150; game 40) với đầu vào bất kỳ', () => ({ kind: pick(KINDS), r: { right: int(-3, 50), total: int(0, 50), hints: int(0, 60), mode: pick(['pick', 'type', 'write', 'say', 'bogus']), hard: R() < 0.3, again: R() < 0.3, isNew: R() < 0.5, paid: R() < 0.3, score: R() < 0.3 ? null : int(0, 100), words: int(0, 9999), sections: int(0, 6) } }), ({ kind, r }) => {
  const x = Game.xpFor(kind, r); const cap = kind === 'game' ? Game.XPR.game : Game.XPR.cap; return (Number.isInteger(x) && x >= 0 && x <= cap) || 'XP=' + x;
});
await forAll('xpFor: thêm câu đúng không làm giảm XP (bài/đề/phiên nói)', () => ({ kind: pick(['exam', 'set', 'talk']), right: int(0, 20), total: int(3, 20) }), ({ kind, right, total }) => Game.xpFor(kind, { right: right + 1, total, mode: 'pick' }) >= Game.xpFor(kind, { right, total, mode: 'pick' }) || 'giảm khi đúng thêm');
await forAll('repCut: không tăng, không âm, lặp càng nhiều càng ít', () => ({ x: int(0, 150), c: int(1, 12) }), ({ x, c }) => { const a = Game.repCut(x, c), b = Game.repCut(x, c + 1); return (a <= x && a >= 0 && b <= a) || `${a} → ${b}`; });
await forAll('levelOf: cấp ≥1, đơn điệu theo XP, XP trong cấp ∈ [0,need)', () => ({ xp: int(0, 200000), d: int(0, 5000) }), ({ xp, d }) => { const a = Game.levelOf(xp), b = Game.levelOf(xp + d); return (a.level >= 1 && b.level >= a.level && a.into >= 0 && a.into < a.need) || JSON.stringify([a, b]); });
// Game.track: XP tích lũy đúng bằng tổng phần thưởng, không bao giờ giảm
await forAll('Game.track: XP chỉ tăng; ngày hôm nay = tổng đã cộng', () => Array.from({ length: int(1, 15) }, () => ({ xp: int(0, 40), quizzes: int(0, 2), src: R() < 0.5 ? pick(['a', 'b']) : undefined })), async ds => {
  for (const k of Object.keys(mem)) delete mem[k]; let prev = 0, sum = 0;
  for (const d of ds) { const dd = { ...d }; const r = await Game.track(dd); if (r.state.xp < prev) return 'XP giảm'; if (r.gained < 0) return 'gained < 0'; prev = r.state.xp; sum += r.gained; }
  const s = await Game.get(); return (s.xp === sum && s.days[todayKey()].xp === sum) || `xp=${s.xp} sum=${sum} ngày=${s.days[todayKey()].xp}`;
}, 60);

// ---- Chuỗi & đóng băng ----
const genAct = () => { const s = new Set(); for (let i = 0; i < 40; i++) if (R() < 0.7) s.add(key(i)); return s; };
const refCount = act => { let n = 0, i = act.has(key(0)) ? 0 : 1; while (act.has(key(i))) { n++; i++; } return n; };
await forAll('Streak.count = độ dài dãy liên tiếp (so với bản tham chiếu)', genAct, act => Streak.count(act, NOW) === refCount(act) || `được ${Streak.count(act, NOW)} mong ${refCount(act)}`);
await forAll('Streak.count: thêm 1 ngày học không làm giảm chuỗi', () => ({ act: genAct(), i: int(0, 39) }), ({ act, i }) => { const b = Streak.count(act, NOW); act.add(key(i)); return Streak.count(act, NOW) >= b || 'giảm'; });
await forAll('freezeDays: ≤ số lượt, chỉ 1–2 ngày liền sát hôm nay, không trùng ngày đã học; áp xong chuỗi nối liền', () => ({ act: genAct(), freezes: int(0, 3) }), ({ act, freezes }) => {
  const m = Streak.freezeDays({ freezes }, act, NOW);
  if (m.length > freezes || m.length > 2) return 'vượt lượt/2 ngày';
  if (m.some(k => act.has(k))) return 'đóng băng ngày đã học';
  if (m.length) { const before = Streak.count(act, NOW); const act2 = new Set([...act, ...m]); if (Streak.count(act2, NOW) <= before) return 'đóng băng không nối được chuỗi'; if (!act.has(key(1)) === false) return 'hôm qua đã học mà vẫn đóng băng'; }
  return true;
});
await forAll('grantDue: chỉ ở bội của 7, khi còn <2 lượt, và tối đa một lần mỗi ngày', () => ({ st: int(0, 70), freezes: int(0, 3), on: pick(['', todayKey(new Date(NOW)), '2026-01-01']) }), ({ st, freezes, on }) => { const g = Streak.grantDue({ freezes, freezeOn: on }, st, NOW); return g === (st > 0 && st % 7 === 0 && freezes < 2 && on !== todayKey(new Date(NOW))) || 'sai điều kiện'; });
await forAll('Streak.active: hợp ngày học (stats ∪ game ∪ đóng băng) và bỏ ngày 0', () => ({ sd: Object.fromEntries([...Array(8)].map(() => [key(int(0, 30)), int(0, 3)])), gd: Object.fromEntries([...Array(4)].map(() => [key(int(0, 30)), { xp: int(0, 3) }])), fr: { [key(int(0, 30))]: 1 } }), ({ sd, gd, fr }) => {
  const a = Streak.active({ days: sd }, { days: gd, frozen: fr });
  for (const [k, v] of Object.entries(sd)) if ((v > 0) !== a.has(k) && !(gd[k] && gd[k].xp > 0) && !fr[k]) return 'ngày stats sai ' + k;
  return Object.keys(fr).every(k => a.has(k)) || 'mất ngày đóng băng';
});

console.log(fails ? `✗ props-xp: ${fails} thuộc tính vi phạm` : '✓ props-xp: XP, cấp độ, chuỗi & đóng băng – các thuộc tính đều đạt'); if (fails) process.exitCode = 1;
