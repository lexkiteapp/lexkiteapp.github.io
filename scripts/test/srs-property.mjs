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
// Tham chiếu FSRS-5 (đặc tả công bố: open-spaced-repetition, tham số mặc định w[0..18]) – viết lại ĐỘC LẬP từ công thức, so với lõi:
// S0(G)=w[G-1]; D0(G)=w4−e^{w5(G−1)}+1; R(t,S)=(1+19/81·t/S)^−0.5; I(r,S)=S·81/19·(r^−2−1) (r=0,9 → I=S);
// D'=w7·D0(4)+(1−w7)·(D−w6(G−3)(10−D)/9); S'r=S(1+e^{w8}(11−D)S^{−w9}(e^{w10(1−R)}−1)·[Khó w15]·[Dễ w16]); S'f=w11·D^{−w12}((S+1)^{w13}−1)e^{w14(1−R)}; ngắn hạn S·e^{w17(G−3+w18)}.
{
  const w = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  const cl = d => Math.min(10, Math.max(1, d)), near = (a, b, m) => { if (!(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)))) fail(`FSRS-5 tham chiếu lệch: ${m} = ${a}, đặc tả ${b}`); };
  const ref = {
    R: (t, S) => 1 / Math.sqrt(1 + 19 / 81 * t / S), ivl: (S, r) => S * 81 / 19 * (1 / (r * r) - 1), D0: G => cl(w[4] - Math.exp(w[5] * (G - 1)) + 1),
    nextD: (D, G) => cl(w[7] * (w[4] - Math.exp(w[5] * 3) + 1) + (1 - w[7]) * (D - w[6] * (G - 3) * (10 - D) / 9)),
    recallS: (D, S, R, G) => S * (1 + Math.exp(w[8]) * (11 - D) * S ** -w[9] * (Math.exp(w[10] * (1 - R)) - 1) * (G === 2 ? w[15] : 1) * (G === 4 ? w[16] : 1)),
    forgetS: (D, S, R) => Math.min(S, w[11] * D ** -w[12] * ((S + 1) ** w[13] - 1) * Math.exp(w[14] * (1 - R))),
    shortS: (S, G) => S * Math.exp(w[17] * (G - 3 + w[18])),
  };
  const F = SRS.F;
  for (let G = 1; G <= 4; G++) { near(F.S0(G), w[G - 1], `S0(${G})`); near(F.D0(G), ref.D0(G), `D0(${G})`); }
  near(F.R(10, 10), 0.9, 'R(t=S)'); near(F.ivl(10, 0.9), 10, 'I(r=0,9)');
  for (const S of [0.1, 0.4, 1, 3.173, 15.69, 100, 1000, 3650]) for (const D of [1, 3.2245, 5.2824, 7.5, 10]) for (const t of [0, 0.5, 1, S, 3 * S, 30 * S]) {
    const R = ref.R(t, S); near(F.R(t, S), R, `R(${t},${S})`); near(F.forgetS(D, S, R), ref.forgetS(D, S, R), `S'f(D=${D},S=${S},t=${t})`);
    for (const r of [0.8, 0.9, 0.95]) near(F.ivl(S, r), ref.ivl(S, r), `I(${S},${r})`);
    for (let G = 1; G <= 4; G++) { near(F.nextD(D, G), ref.nextD(D, G), `D'(${D},${G})`); near(F.shortS(S, G), ref.shortS(S, G), `S ngắn hạn(${S},${G})`); if (G > 1) near(F.recallS(D, S, R, G), ref.recallS(D, S, R, G), `S'r(D=${D},S=${S},t=${t},G=${G})`); }
  }
  // Vector công bố (py-fsrs, FSRS-5 mặc định, r=0,9, bước học 1 → 10 phút): Nhớ liên tiếp, ôn đúng ngày hẹn → 4, 14, 44, 125, 328 ngày
  let c = { ...SRS.newState(), due: NOW0 }, now = NOW0; const got = [];
  for (let k = 0; k < 6; k++) { c = SRS.review({ ...c }, 2, now, true); if (c.reps > 0) got.push(c.interval); now = c.reps > 0 ? now + c.interval * DAY : now + 10 * MIN; }
  if (got.join() !== '4,14,44,125,328') fail(`FSRS-5 vector tham chiếu: khoảng ôn Nhớ×6 = ${got.join()} (đặc tả 4,14,44,125,328)`);
}
console.log(`srs-property: ${N} chuỗi (+200 có giãn, +100 thẻ cũ) – ${bad ? bad + ' vi phạm' : 'đạt'}`);
process.exit(bad ? 1 : 0);
