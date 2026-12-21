// Ôn thông minh (ROADMAP-17-12 #11, lát 2): App.forgetting() xếp nhớ THẤP nhất lên đầu. Kiểm thuộc tính trên 300 bộ thẻ ngẫu nhiên CÓ HẠT GIỐNG:
// (1) cùng tập thẻ với bản không sắp (chỉ đổi thứ tự) · (2) retention tăng dần (không giảm) · (3) không đổi state.cards · (4) cfg fgsort='0' → đúng thứ tự cũ · (5) mọi thẻ trả về đều < ngưỡng 0,85.
// Chạy đúng dòng nguồn trong web/js/app.js (cắt bằng regex) với lõi SRS thật – không trình duyệt.
import fs from 'node:fs';
import { appSrc } from './lib/app-src.mjs';
import vm from 'node:vm';
const app = appSrc(), core = fs.readFileSync('web/js/core.js', 'utf8');
const m = /const forgetting = \(\) => \{[^\n]+\};\n/.exec(app);
let bad = 0; const fail = s => { if (bad++ < 15) console.log('✗ ' + s); };
if (!m) { console.log('✗ không thấy forgetting() trong app.js'); process.exit(1); }
const mem = {}, sb = { chrome: { storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {}, onChanged: { addListener() {} } }, onChanged: { addListener() {} } }, runtime: {} }, console, setTimeout, clearTimeout };
sb.self = sb; sb.globalThis = sb; vm.createContext(sb); vm.runInContext(core, sb);
const { SRS, DAY } = sb.Core;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mk = (cards, cfg) => vm.runInNewContext(`(function(state, SRS, retCfg){ ${m[0]} return forgetting; })`, {})(
  { cards }, SRS, () => cfg);
const NOW = Date.now();
for (let i = 0; i < 300; i++) {
  const r = rng(i * 131 + 7), cards = {}, n = Math.floor(r() * 40);
  for (let k = 0; k < n; k++) cards['w' + k] = { word: 'w' + k, srs: { ...SRS.newState(), reps: r() < .15 ? 0 : 1 + Math.floor(r() * 6), S: 0.5 + r() * 40, D: 5, last: NOW - Math.floor(r() * 60 * DAY), interval: 1 + Math.floor(r() * 30) } };
  const snap = JSON.stringify(cards), cfgOn = {}, cfgOff = { fgsort: '0' };
  const a = mk(cards, cfgOn)(), b = mk(cards, cfgOff)();
  if (JSON.stringify(cards) !== snap) fail(`#${i}: làm đổi state.cards`);
  if ([...a].map(c => c.word).sort().join() !== [...b].map(c => c.word).sort().join()) fail(`#${i}: tập thẻ khác khi sắp xếp`);
  const rs = a.map(c => SRS.retention(c.srs));
  for (let k = 1; k < rs.length; k++) if (rs[k] < rs[k - 1]) { fail(`#${i}: retention không tăng dần ở vị trí ${k}`); break; }
  if (rs.some(x => !(x < 0.85))) fail(`#${i}: có thẻ ≥ ngưỡng 0,85`);
  if (b.map(c => c.word).join() !== Object.values(cards).filter(c => c.srs.reps > 0 && SRS.retention(c.srs) < Math.min(0.85, SRS.retentionTarget - 0.05)).map(c => c.word).join()) fail(`#${i}: cờ tắt không giữ thứ tự cũ`);
}
console.log(bad ? `✗ forgetting-order: ${bad} lỗi` : '✓ forgetting-order: 300 bộ thẻ – cùng tập, nhớ thấp trước, cờ tắt = thứ tự cũ');
process.exit(bad ? 1 : 0);
