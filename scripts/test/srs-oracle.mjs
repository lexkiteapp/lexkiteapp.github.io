// Cổng SRS (17/12 – Stryker lõi FSRS 36,5 %: 212 đột biến sống): so SRS của web/js/core.js với một BẢN ĐỐI CHIẾU ĐỘC LẬP viết lại từ công thức FSRS-5
// (tham số mặc định FSRS-5, open-spaced-repetition) + vector chuẩn native/shared/gen/vectors/scoring.json (Swift/Kotlin cùng khớp) + các biên của
// preview/retention/level5/mastery/isLearning, bước học (1/6/10 phút), giãn ±5 %, chuyển thẻ cũ SM-2 → FSRS. srs-property canh BẤT BIẾN; test này canh GIÁ TRỊ.
// Không đổi logic FSRS: lõi sai so với công thức là đỏ. Chạy lõi thật trong vm (vài trăm ms). Điểm đột biến: security-scan.yml (scripts/ci/stryker).
import fs from 'node:fs';
import vm from 'node:vm';

let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c && bad++ < 25) console.log('✗ ' + m); };
const near = (a, b, m, eps = 1e-9) => ok(Number.isFinite(a) && Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${m}: ${a} ≠ ${b}`);
const SRC = fs.readFileSync('web/js/core.js', 'utf8');
const sb = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console, t: (s, p) => (p ? s.replace('{n}', p.n) : s) };
sb.self = sb; sb.globalThis = sb; vm.createContext(sb); vm.runInContext(SRC, sb);
const { SRS, DAY } = sb.Core, MIN = 60000;
const RND = vm.runInContext('Math', sb), realRandom = RND.random;

// ---- Bản đối chiếu FSRS-5 (viết lại từ công thức, KHÔNG dùng SRS.F) ----
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const FAC = 19 / 81, DEC = -0.5, MAXI = 3650, RT = 0.9;
const clamp = d => Math.min(10, Math.max(1, d));
const R = (t, S) => (1 + FAC * t / S) ** DEC;
const ivl = (S, r) => S / FAC * (r ** (1 / DEC) - 1);
const D0 = G => clamp(W[4] - Math.exp(W[5] * (G - 1)) + 1);
const nextD = (D, G) => clamp(W[7] * D0(4) + (1 - W[7]) * (D - W[6] * (G - 3) * (10 - D) / 9));
const recallS = (D, S, r, G) => S * (1 + Math.exp(W[8]) * (11 - D) * S ** -W[9] * (Math.exp(W[10] * (1 - r)) - 1) * (G === 2 ? W[15] : 1) * (G === 4 ? W[16] : 1));
const forgetS = (D, S, r) => Math.min(S, W[11] * D ** -W[12] * ((S + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - r)));
const shortS = (S, G) => S * Math.exp(W[17] * (G - 3 + W[18]));
const r3 = x => Math.round(x * 1000) / 1000;
const dueAt = (now, days) => { const d = new Date(now); d.setHours(4, 0, 0, 0); return d.getTime() + days * DAY; };
const NOW = new Date(2026, 5, 1, 9, 0).getTime();

// 1) Công thức thuần (oracle ↔ hằng số FSRS-5 đã biết): ivl(S, 0.9) = S; R(S, S) = 0.9
near(ivl(7, 0.9), 7, 'oracle ivl(S,0.9)=S'); near(R(7, 7), 0.9, 'oracle R(S,S)=0.9');

// 2) Thẻ mới: S0/D0 + bước học 1/6/10 phút + tốt nghiệp (Nhớ ≥ 1 ngày, Dễ ≥ 2 ngày)
for (const g of [0, 1, 2, 3]) {
  const G = g + 1, c = SRS.review({ ...SRS.newState(), due: NOW }, g, NOW, true);
  near(c.S, r3(W[G - 1]), `mới g${g} S`); near(c.D, r3(D0(G)), `mới g${g} D`); ok(c.last === NOW, `mới g${g} last`);
  if (g === 0) ok(c.due === NOW + MIN && c.step === 0 && c.reps === 0, `mới g0 → 1 phút (due ${c.due - NOW})`);
  if (g === 1) ok(c.due === NOW + 6 * MIN && c.reps === 0, `mới g1 → 6 phút (due ${c.due - NOW})`);
  if (g === 2) ok(c.due === NOW + 10 * MIN && c.step === 1 && c.reps === 0, `mới g2 → bước 1, 10 phút (${c.step}, ${c.due - NOW})`);
  if (g === 3) { const days = Math.max(2, Math.round(ivl(W[3], RT))); ok(c.reps === 1 && c.step === 0 && c.interval === days && c.due === dueAt(NOW, days), `mới g3 → ${days} ngày (${c.interval})`); }
}
{ // bước 1: Khó → 10 phút; Nhớ → tốt nghiệp ≥ 1 ngày; công thức ngắn hạn shortS + nextD
  const a = SRS.review({ ...SRS.newState(), due: NOW }, 2, NOW, true), t1 = NOW + 10 * MIN;
  const h = SRS.review({ ...a }, 1, t1, true);
  ok(h.due === t1 + 10 * MIN && h.reps === 0, `bước 1 g1 → 10 phút (${h.due - t1})`);
  near(h.S, r3(Math.max(0.1, shortS(a.S, 2))), 'bước 1 g1 shortS'); near(h.D, r3(nextD(a.D, 2)), 'bước 1 g1 nextD');
  const gd = SRS.review({ ...a }, 2, t1, true), S = r3(shortS(a.S, 3)), days = Math.max(1, Math.round(ivl(S, RT)));
  near(gd.S, S, 'bước 1 g2 shortS'); ok(gd.reps === 1 && gd.interval === days && gd.due === dueAt(t1, days), `bước 1 g2 → ${days} ngày (${gd.interval})`);
  const gx = SRS.review({ ...SRS.newState(), S: 2, D: 5, last: null }, 1, NOW, true); // S có sẵn, chưa ôn lần nào: không áp shortS
  ok(gx.S === 2 && gx.D === 5, `S có sẵn + chưa last: giữ S/D (${gx.S}/${gx.D})`);
  const lo = SRS.review({ ...SRS.newState(), S: 0.05, D: 5, last: NOW - MIN }, 0, NOW, true);
  ok(lo.S >= 0.1, `shortS chặn dưới 0.1 (${lo.S})`);
}

// 3) Thẻ ôn theo ngày: lưới D × S × t × điểm, so từng trường với oracle (kể cả ràng buộc Khó ≤ Nhớ < Dễ, trần 3650)
for (const D of [1, 2.5, 5.5, 8, 10]) for (const S of [0.3, 2, 9, 60, 900]) for (const td of [0, 1, 4, 30, 400]) {
  const s = { ...SRS.newState(), reps: 3, lapses: 1, S, D, interval: Math.max(1, Math.round(S)), last: NOW - td * DAY, due: NOW };
  const r = R(td, S), iv = {};
  for (const G of [2, 3, 4]) iv[G] = Math.min(MAXI, Math.max(1, Math.round(ivl(recallS(D, S, r, G), RT))));
  iv[2] = Math.min(iv[2], iv[3]); iv[3] = Math.max(iv[3], iv[2] + 1); iv[4] = Math.max(iv[4], iv[3] + 1);
  for (const g of [1, 2, 3]) {
    const G = g + 1, c = SRS.review({ ...s }, g, NOW, true), tag = `ôn D${D} S${S} t${td} g${g}`;
    near(c.S, r3(recallS(D, S, r, G)), tag + ' S', 1e-12); near(c.D, r3(nextD(D, G)), tag + ' D', 1e-12);
    ok(c.interval === iv[G] && c.due === dueAt(NOW, iv[G]), `${tag} interval ${c.interval} ≠ ${iv[G]}`);
    ok(c.reps === 4 && c.lapses === 1 && c.last === NOW, tag + ' reps/lapses/last');
  }
  const f = SRS.review({ ...s }, 0, NOW, true), tag = `quên D${D} S${S} t${td}`;
  near(f.S, r3(Math.max(0.1, forgetS(D, S, r))), tag + ' S', 1e-12); near(f.D, r3(nextD(D, 1)), tag + ' D', 1e-12);
  ok(f.lapses === 2 && f.reps === 0 && f.step === 0 && f.interval === 0 && f.due === NOW + MIN, tag + ' về học lại 1 phút');
}
{ // last trống → t = 0 (R = 1); thời điểm lùi (now < last) → t chặn về 0
  const s = { ...SRS.newState(), reps: 2, S: 5, D: 5, interval: 5, last: null, due: NOW };
  near(SRS.review({ ...s }, 2, NOW, true).S, r3(recallS(5, 5, 1, 3)), 'last trống: R=1', 1e-12);
  near(SRS.review({ ...s, last: NOW + DAY }, 2, NOW, true).S, r3(recallS(5, 5, 1, 3)), 'now < last: t=0', 1e-12);
  near(SRS.review({ ...s, last: NOW + DAY }, 0, NOW, true).S, r3(Math.max(0.1, forgetS(5, 5, 1))), 'quên now < last: t=0', 1e-12);
}

// 4) Thẻ cũ SM-2 (chưa có S/D) → ước lượng S = max(0.5, interval||1), D = clamp(10 − (ef − 1.3)·5)
for (const [ef, interval] of [[2.0, 10], [2.5, 3], [3.6, 40], [1.3, 1], [undefined, 0], [2.2, 0.2]]) {
  const S = Math.max(0.5, interval || 1), D = clamp(10 - ((ef || 2.5) - 1.3) * 5), td = 12;
  const c = SRS.review({ ef, interval, reps: 4, lapses: 0, last: NOW - td * DAY, due: NOW }, 2, NOW, true);
  near(c.S, r3(recallS(D, S, R(td, S), 3)), `SM-2 ef${ef} iv${interval} S`, 1e-12); near(c.D, r3(nextD(D, 3)), `SM-2 ef${ef} iv${interval} D`, 1e-12);
}
{ const c = SRS.review({ ef: 2.5, interval: 0, reps: 0, lapses: 0, due: NOW }, 3, NOW, true); near(c.S, r3(W[3]), 'thẻ mới không S: dùng S0 (không ước lượng SM-2)'); }

// 5) Giãn ±5 % (≥ 3 ngày, Math.random), không giãn khi < 3 ngày hoặc noFuzz; trần 3650
{
  const s = { ...SRS.newState(), reps: 3, S: 40, D: 5, interval: 40, last: NOW - 40 * DAY, due: NOW };
  const base = SRS.review({ ...s }, 2, NOW, true).interval;
  for (const [x, want] of [[0, Math.round(base * -0.05)], [0.999999, Math.round(base * (0.999999 * 0.1 - 0.05))], [0.5, 0]]) {
    RND.random = () => x; const c = SRS.review({ ...s }, 2, NOW); RND.random = realRandom;
    ok(c.interval === base + want && c.due === dueAt(NOW, base + want), `giãn rnd=${x}: ${c.interval} ≠ ${base + want}`);
  }
  const short = { ...SRS.newState(), reps: 3, S: 1, D: 5, interval: 1, last: NOW - DAY, due: NOW }, sb2 = SRS.review({ ...short }, 1, NOW, true).interval;
  RND.random = () => 0; const c2 = SRS.review({ ...short }, 1, NOW); RND.random = realRandom;
  ok(sb2 < 3 && c2.interval === sb2, `< 3 ngày không giãn (${c2.interval} vs ${sb2})`);
  const huge = SRS.review({ ...SRS.newState(), reps: 9, S: 5e5, D: 1, interval: 3650, last: NOW - 3650 * DAY, due: NOW }, 3, NOW);
  ok(huge.interval === MAXI, `trần 3650 ngày (${huge.interval})`);
}

// 6) Vector chuẩn (sinh từ lõi web, Swift/Kotlin khớp tới 1e-9): phát lại từng chuỗi, so mọi trường
const V = JSON.parse(fs.readFileSync('native/shared/gen/vectors/scoring.json', 'utf8'));
const tz = process.env.TZ; process.env.TZ = 'UTC'; // vector tính với TZ=UTC (giờ 04:00 của hạn)
for (const [i, seq] of V.fsrs.entries()) {
  let c = { ...SRS.newState(), due: seq.start };
  for (const [k, st] of seq.steps.entries()) {
    c = SRS.review(c, st.grade, st.now, true);
    for (const f of ['S', 'D']) near(c[f], st[f], `vector #${i} bước ${k} ${f}`);
    for (const f of ['reps', 'lapses', 'step', 'interval', 'due']) ok(c[f] === st[f], `vector #${i} bước ${k} ${f}: ${c[f]} ≠ ${st[f]}`);
  }
}
if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz;
ok(V.fsrs.length >= 5, 'vector FSRS có đủ chuỗi');

// 7) Hiển thị: isLearning / preview / retention / level5 / mastery – từng biên
ok(SRS.isLearning({ reps: 0 }) === true && SRS.isLearning({ reps: 1 }) === false, 'isLearning');
const L = { ...SRS.newState(), due: NOW };
ok(SRS.preview(L, 0) === '1 phút', 'preview mới g0'); ok(SRS.preview(L, 1) === '6 phút', 'preview mới g1 bước 0');
ok(SRS.preview({ ...L, step: 1 }, 1) === '10 phút', 'preview g1 bước 1'); ok(SRS.preview({ ...L, step: undefined }, 1) === '6 phút', 'preview g1 bước trống');
ok(SRS.preview(L, 2) === '10 phút', 'preview mới g2'); ok(SRS.preview({ ...L, step: undefined }, 2) === '10 phút', 'preview g2 bước trống');
{ // preview bước 1 + Nhớ / thẻ mới + Dễ → số ngày thật của review()
  const days = c => Math.round((SRS.review({ ...c }, 2, Date.now(), true).due - Date.now()) / DAY);
  const s1 = { ...L, step: 1, S: 3.173, D: 5.282, last: Date.now() - 10 * MIN }, d1 = days(s1);
  ok(SRS.preview(s1, 2) === (d1 <= 1 ? '1 ngày' : `${d1} ngày`), `preview bước 1 g2 (${SRS.preview(s1, 2)} / ${d1})`);
  const d3 = Math.round((SRS.review({ ...L }, 3, Date.now(), true).due - Date.now()) / DAY);
  ok(SRS.preview(L, 3) === (d3 <= 1 ? '1 ngày' : `${d3} ngày`), `preview mới g3 (${SRS.preview(L, 3)} / ${d3})`);
}
const rev = S => ({ ...SRS.newState(), reps: 3, S, D: 5, interval: Math.round(S), last: Date.now() - Math.round(S) * DAY });
ok(SRS.preview(rev(5), 0) === '1 phút', 'preview ôn g0 = 1 phút');
for (const S of [0.2, 3, 20, 40, 200, 1000, 5000]) {
  const d = Math.round((SRS.review(rev(S), 2, Date.now(), true).due - Date.now()) / DAY);
  const want = d <= 1 ? '1 ngày' : d < 30 ? `${d} ngày` : d < 365 ? `${Math.round(d / 30)} tháng` : `${(d / 365).toFixed(1)} năm`;
  ok(SRS.preview(rev(S), 2) === want, `preview ôn S${S}: ${SRS.preview(rev(S), 2)} ≠ ${want}`);
}
ok(SRS.retention(null) === null && SRS.retention({ reps: 3 }) === null, 'retention không last → null');
ok(SRS.retention({ reps: 0, last: NOW }, NOW + 10 * MIN) === 0.9, 'retention học: 0.9 sau 10 phút');
near(SRS.retention({ reps: 0, last: NOW }, NOW + 25 * MIN), 0.9 ** 2.5, 'retention học 25 phút');
ok(SRS.retention({ reps: 0, last: NOW }, NOW + 30 * DAY) === 0.3, 'retention học: sàn 0.3');
near(SRS.retention({ reps: 2, S: 7, last: NOW }, NOW + 7 * DAY), 0.9, 'retention FSRS R(S,S)=0.9');
near(SRS.retention({ reps: 2, S: 3, last: NOW }, NOW + 11 * DAY), R(11, 3), 'retention FSRS R(11,3)');
ok(SRS.retention({ reps: 2, S: 3, last: NOW + DAY }, NOW) === 1, 'retention now < last → 1');
near(SRS.retention({ reps: 2, interval: 4, last: NOW }, NOW + 8 * DAY), 0.81, 'retention SM-2 0.9^(t/iv)');
near(SRS.retention({ reps: 2, interval: 0, last: NOW }, NOW + 2 * DAY), 0.81, 'retention SM-2 iv<1 → 1');
ok(SRS.level5(null) === 0 && SRS.level5({ reps: 2, interval: 9 }) === 0, 'level5 chưa học = 0');
ok(SRS.level5({ reps: 0, last: NOW }) === 1, 'level5 đang học = 1');
for (const [iv, lv] of [[1, 2], [3, 2], [4, 3], [10, 3], [11, 4], [30, 4], [31, 5], [400, 5]]) ok(SRS.level5({ reps: 2, last: NOW, interval: iv }) === lv, `level5 iv${iv} = ${lv}`);
ok(SRS.mastery(null) === 0 && SRS.mastery({ reps: 0 }) === 0 && SRS.mastery({ reps: 0, last: NOW }) === 1, 'mastery mới/đang học');
for (const [iv, m] of [[1, 1], [3, 1], [4, 2], [20, 2], [21, 3], [300, 3]]) ok(SRS.mastery({ reps: 2, last: NOW, interval: iv }) === m, `mastery iv${iv} = ${m}`);

console.log(`srs-oracle: ${n} kiểm tra (FSRS-5 độc lập + ${V.fsrs.length} chuỗi vector chuẩn + biên hiển thị) – ${bad ? bad + ' sai' : 'đạt'}`);
process.exit(bad ? 1 : 0);
