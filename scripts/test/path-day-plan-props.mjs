// 🗓️ Thuộc tính của kế hoạch ngày (web/js/path-day.js plan): danh sách bước ỔN ĐỊNH trong lúc làm – bước đã làm không biến mất, buổi học xong sau đúng số bước đã hiện.
// Lỗi thật bắt được: người gõ yếu (SkillAcc.advice = 'ease') được đổi "Điền từ" → "Trắc nghiệm"; làm xong Trắc nghiệm rồi độ chính xác gõ nhích lên (bước Nghe & chép, bài ngữ pháp)
// hoặc sang hôm sau → advice hết 'ease' → kế hoạch quay lại đòi "Điền từ", bước Trắc nghiệm đã làm biến mất: thanh tiến độ lùi, phải làm thêm 1 bước mới được +XP ngày.
// (Chiều ngược lại – đã làm Điền từ thì không đổi sang Trắc nghiệm – vốn đã được chặn.) APP THẬT trong jsdom, advice và thứ tự làm ngẫu nhiên có hạt giống.
// Chạy: node scripts/test/path-day-plan-props.mjs
import { bootApp } from './lib/app-dom.mjs';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad <= 6) console.log('✗', m); } };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rng(20261221), pick = a => a[Math.floor(R() * a.length)];
const { w, errors } = await bootApp({ ls: { 'lk.ux1': '0' } }), App = w.App, TK = w.Tracks;
await App.need('pathx'); const DP = w.DayPath;
ok(w.SkillAcc && typeof w.SkillAcc.advice === 'function', 'tiền đề: SkillAcc.advice có trong app');
let adv = 'ok'; w.SkillAcc.advice = () => adv; if (App.habTrack) App.habTrack = () => {};
const ADV = ['ok', 'ease', 'push'], keys = st => st.map(s => s.k).join(',');
let runs = 0, flips = 0, eased = 0;
for (const id of TK.IDS) {
  const all = await DP.daysOf(TK.TR[id]); ok(all.length > 5, `gói ${id}: có ngày học (${all.length})`);
  const sample = [...all.slice(0, 6), ...Array.from({ length: 14 }, () => pick(all))].filter(d => !d.done);
  for (const d0 of sample) for (let rep = 0; rep < 6; rep++) {
    const d = { ...d0, rec: { s: [] } }; adv = pick(ADV);
    const first = DP.plan(d).filter(s => s.k !== 'test'), ctx = `gói ${id} ngày ${d.n} (${d.id})`;
    ok(first.length >= 3 && new Set(first.map(s => s.k)).size === first.length, `${ctx}: ≥ 3 bước, không trùng khóa (${keys(first)})`);
    ok(first.every(s => !s.ok), `${ctx}: ngày chưa làm → chưa bước nào xong`);
    if (first.some(s => s.k === 'mcq') && adv === 'ease') eased++;
    let marks = 0, seen = keys(first);
    for (let guard = 0; guard < 30; guard++) {
      const st = DP.plan(d).filter(s => s.k !== 'test'), todo = st.filter(s => !s.ok);
      ok(d.rec.s.every(k => st.some(s => s.k === k && s.ok)), `${ctx}: bước đã làm [${d.rec.s}] phải còn trong kế hoạch và hiện đã xong – advice=${adv}, kế hoạch: ${keys(st)} (lúc đầu: ${seen})`);
      ok(st.length === first.length, `${ctx}: số bước không đổi giữa buổi (${first.length} → ${st.length}, advice=${adv})`);
      if (!todo.length) break;
      d.rec.s.push(pick(todo).k); marks++;                        // người học làm một bước bất kỳ còn lại
      if (R() < 0.5) { adv = pick(ADV); flips++; }                // độ chính xác gõ đổi giữa buổi / hôm sau
    }
    ok(marks === first.length, `${ctx}: xong buổi sau đúng ${first.length} bước đã hiện (thực tế ${marks})`); runs++;
  }
}
ok(runs > 100 && flips > 200 && eased > 10, `kịch bản đủ đa dạng (${runs} buổi, ${flips} lần đổi advice, ${eased} buổi có Trắc nghiệm thay Điền từ)`);
ok(!errors.length, 'không lỗi console: ' + errors.slice(0, 2).join(' | '));
console.log(bad ? `✗ path-day-plan-props: ${bad}/${n} lỗi` : `✓ path-day-plan-props: ${n} kiểm tra – ${runs} buổi học, bước đã làm không mất, xong sau đúng số bước đã hiện`);
process.exit(bad ? 1 : 0);
