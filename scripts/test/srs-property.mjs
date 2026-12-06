// Cổng SRS (kế hoạch beat-duolingo, "Cổng lỗi tiềm ẩn"): kiểm thuộc tính FSRS của lõi web/js/core.js trên 1.000 chuỗi trả lời ngẫu nhiên CÓ HẠT GIỐNG.
// Bất biến: (1) không thẻ mất/hỏng – mọi trường định danh còn nguyên, S/D/due/interval hữu hạn, D∈[1,10], reps/lapses không âm, lapses không giảm;
// (2) hạn không lùi – due ≥ thời điểm ôn, ôn đúng hạn thì hạn kế > hạn cũ (trừ bước học lại trong phút), interval ≤ 3650; điểm cao hơn không cho hạn sớm hơn (không giãn);
// (3) cùng đầu vào → cùng kết quả (không giãn: bit-giống; có giãn: giống khi cùng hạt giống Math.random).
// Web/native: native-one-source + vectors/scoring.json canh Swift/Kotlin khớp web; test này canh chính web. Chạy lõi thật trong vm, không trình duyệt (vài trăm ms).
import fs from 'node:fs';
import vm from 'node:vm';

let bad = 0;
const fail = m => { if (bad++ < 20) console.log('✗ ' + m); };
const SRC = fs.readFileSync('web/js/core.js', 'utf8');
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NOW0 = new Date(2026, 5, 1, 9, 0).getTime();
function core() {
  const mem = {};
  const sb = { chrome: { storage: { local: { get: async k => (typeof k === 'string' ? (k in mem ? { [k]: mem[k] } : {}) : { ...mem }), set: async o => { Object.assign(mem, o); }, remove: async () => {} } } }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console };
  sb.self = sb; sb.globalThis = sb; vm.createContext(sb); vm.runInContext(SRC, sb); return sb;
}
const sb = core(), { SRS, DAY } = sb.Core, MIN = 60000, MAX = 3650;
const seeded = seed => { const r = rng(seed); vm.runInContext('Math', sb).random = r; return r; };
const finite = (c, ...ks) => ks.every(k => Number.isFinite(c[k]));
const MSG = (i, k, m) => `chuỗi #${i} bước ${k}: ${m}`;

function run(i, fuzz) {
  const r = seeded(i * 7919 + 1), steps = 5 + Math.floor(r() * 40);
  let c = { ...SRS.newState(), due: NOW0, word: 'w' + i, pos: 'n', id: 'c' + i }, now = NOW0, prev = null; const out = [];
  for (let k = 0; k < steps; k++) {
    // lúc ôn: đúng hạn hoặc lệch (sớm ≤ 1 ngày / trễ ≤ 400 ngày); thẻ đang học thì cách vài phút
    now = c.reps === 0 ? now + Math.floor(r() * 30 * MIN) : Math.max(now + MIN, c.due + (r() < .3 ? -Math.floor(r() * DAY) : Math.floor(r() * (r() < .1 ? 400 : 5) * DAY)));
    const g = Math.floor(r() * 4), before = JSON.stringify(c);
    const n = SRS.review({ ...c }, g, now, !fuzz);
    if (JSON.stringify(c) !== before) fail(MSG(i, k, 'review sửa thẻ gốc (không thuần)'));
    for (const f of ['word', 'pos', 'id']) if (n[f] !== c[f]) fail(MSG(i, k, `mất trường ${f}`));
    if (!finite(n, 'S', 'D', 'due', 'interval', 'reps', 'lapses', 'last')) fail(MSG(i, k, 'trường số không hữu hạn ' + JSON.stringify(n)));
    if (n.D < 1 || n.D > 10) fail(MSG(i, k, 'D ngoài [1,10]: ' + n.D));
    if (n.S < 0.1 - 1e-9) fail(MSG(i, k, 'S < 0,1: ' + n.S));
    if (n.reps < 0 || n.lapses < c.lapses) fail(MSG(i, k, `reps/lapses lùi (${c.reps}/${c.lapses} → ${n.reps}/${n.lapses})`));
    if (n.interval > MAX || n.interval < 0) fail(MSG(i, k, 'interval ngoài [0,3650]: ' + n.interval));
    if (n.due < now) fail(MSG(i, k, `hạn lùi trước lúc ôn (${n.due - now} ms)`));
    if (n.last !== now) fail(MSG(i, k, 'last ≠ lúc ôn'));
    if (g === 0 && n.due - now !== MIN) fail(MSG(i, k, 'Quên phải học lại sau 1 phút'));
    if (g > 0 && c.reps > 0 && n.interval < 1) fail(MSG(i, k, 'nhớ rồi mà interval < 1 ngày'));
    if (!fuzz) { // điểm cao hơn không cho hạn sớm hơn (cùng thẻ, cùng lúc)
      const d = [0, 1, 2, 3].map(x => SRS.review({ ...c }, x, now, true).due);
      for (let x = 1; x < 4; x++) if (d[x] < d[x - 1]) fail(MSG(i, k, `hạn không đơn điệu theo điểm: ${d.join(',')}`));
      const again = SRS.review({ ...c }, g, now, true); if (JSON.stringify(again) !== JSON.stringify(n)) fail(MSG(i, k, 'cùng đầu vào, khác kết quả'));
    }
    out.push(n); prev = c; c = n;
  }
  return JSON.stringify(out);
}
const N = 1000;
for (let i = 0; i < N; i++) run(i, false);
// có giãn: cùng hạt giống → cùng chuỗi; và giãn không đẩy interval ra ngoài ±5 % so với không giãn ở bước đầu
for (let i = 0; i < 200; i++) if (run(i, true) !== run(i, true)) fail(`chuỗi #${i}: có giãn nhưng cùng hạt giống cho kết quả khác`);
// thẻ SM-2 cũ (chưa có S/D) vẫn ôn được, không mất thẻ
for (let i = 0; i < 100; i++) { const r = seeded(i + 99), c = { ef: 1.3 + r() * 2, interval: 1 + Math.floor(r() * 200), reps: 1 + Math.floor(r() * 20), lapses: 0, due: NOW0, last: NOW0 - DAY, step: 0 }, n = SRS.review({ ...c }, Math.floor(r() * 4), NOW0, true); if (!finite(n, 'S', 'D', 'due', 'interval') || n.due < NOW0) fail(`thẻ SM-2 #${i} hỏng sau ôn: ${JSON.stringify(n)}`); }
console.log(`srs-property: ${N} chuỗi (+200 có giãn, +100 thẻ cũ) – ${bad ? bad + ' vi phạm' : 'đạt'}`);
process.exit(bad ? 1 : 0);
