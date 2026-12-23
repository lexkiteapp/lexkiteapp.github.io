// Native P10: vectors đồng hồ phòng thi (native/shared/gen/vectors/exam-clock.json) = đúng code web/js/exam-clock.js + bất biến sản phẩm:
// đếm theo mốc kết thúc (không trôi khi app xuống nền / tải lại), tạm dừng giữ nguyên giờ, nhắc 5′/1′ tối đa một lần và không khi đang dừng, tự nộp đúng một lần, mốc cũ > 12 giờ không tự nộp.
import fs from 'node:fs';
import { examClockVectors, OUT } from '../native/gen-exam-clock.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = examClockVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'exam-clock.json cũ – chạy node scripts/native/gen-exam-clock.mjs');
ok(examClockVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), T5 = 'Còn 5 phút – cứ bình tĩnh làm tiếp nhé', T1 = 'Còn 1 phút – xem lại các câu đã làm';
ok(d.STD.ielts.listening === 30 && d.STD.ielts.reading === 60 && d.STD.ielts.writing === 60 && d.STD.toeic.listening === 45 && d.STD.toeic.reading === 75, 'thời lượng chuẩn IELTS 30/60/60, TOEIC 45/75 phút');
ok(d.fmt.every(f => /^(\d+:)?\d\d:\d\d$/.test(f.out)) && d.fmt.find(f => f.sec === 0.2).out === '00:01' && d.fmt.find(f => f.sec === 3600).out === '1:00:00' && d.fmt.find(f => f.sec === -5).out === '00:00', 'fmt: mm:ss / h:mm:ss, làm tròn LÊN, không âm');
for (const c of d.core) {
  let prev = null;
  for (const st of c.steps) {
    const o = st.out, x = o.stored, tag = `core "${c.name}" ${JSON.stringify(st.op)}`;
    ok(o.left === Math.ceil(o.leftMs / 1000) && o.leftMs >= 0 && o.leftMs <= o.secs * 1000 && o.started === !!x && (!x || (x.v === 1 && x.secs === o.secs && (x.paused == null) === !o.paused)), tag + ': left = ceil(ms/1000) trong 0…secs; trạng thái lưu khớp');
    if (x && !o.paused) ok(o.leftMs === Math.max(0, x.end - (d.now + st.at)), tag + ': còn lại = mốc kết thúc − giờ thật');
    if (prev && st.op[0] === 'adv') ok(o.paused ? o.leftMs === prev.leftMs : o.leftMs === Math.max(0, prev.leftMs - st.op[1]), tag + ': đang chạy trừ đúng thời gian trôi, đang dừng giữ nguyên');
    if (prev && (st.op[0] === 'reload' || st.op[0] === 'pause' || st.op[0] === 'resume')) ok(o.leftMs === prev.leftMs && o.warned5 === prev.warned5 && o.warned1 === prev.warned1, tag + ': không đổi giờ còn lại và mốc đã nhắc');
    prev = o;
  }
}
const last = name => { const c = d.core.find(x => x.name.startsWith(name)); return c.steps[c.steps.length - 1].out; };
ok(last('ended < 12 h').left === 0 && last('ended > 12 h').left === 1800 && d.staleMs === 12 * 3600e3, 'hết giờ < 12 giờ → 0 (tự nộp); > 12 giờ → lượt mới');
ok(['stored: wrong version', 'stored: secs 0', 'stored: broken JSON'].every(k => last(k).left === 1800) && last('legacy left above').left === 1800 && last('legacy left ≤ 0').left === 1800, 'dữ liệu lưu hỏng / số dư vô lý → bắt đầu đủ giờ');
ok(d.saved.find(x => x.name === 'nothing saved').out === null && d.saved.filter(x => x.state).every(x => Number.isInteger(x.out) && x.out >= 0), 'saved(): null khi chưa có, còn lại là số giây ≥ 0');
for (const m of d.mount) {
  const all = m.steps.flatMap(st => st.out.toasts), secs = m.opt.secs; let ends = 0;
  ok(all.filter(x => x === T5).length <= (secs > d.minSecs5 ? 1 : 0) && all.filter(x => x === T1).length <= (secs > d.minSecs1 ? 1 : 0) && all.every(x => x === T5 || x === T1), `mount "${m.name}": mỗi mốc nhắc ≤ 1 lần, bài ngắn không nhắc`);
  for (const st of m.steps) {
    const o = st.out, tag = `mount "${m.name}" ${JSON.stringify(st.op)}`;
    ok(o.ends >= ends && o.ends - ends <= 1 && (!o.ended || (o.left === 0 && o.stored === null)), tag + ': tự nộp không quá một lần mỗi bước, nộp xong xóa mốc');
    if (st.op[0] !== 'done') ok(o.warn === (o.left <= d.warn1 ? 1 : o.left <= d.warn5 ? 5 : 0), tag + ': màu cảnh báo theo số giây còn lại');
    if (o.toasts.length) ok(!o.paused && o.left > 0 && o.toasts.length === 1 && (o.toasts[0] === T5 ? o.left <= d.warn5 && o.left > d.warn1 && o.stored.warned === 1 : o.left <= d.warn1 && o.stored.warned === 3), tag + ': nhắc đúng mốc, một tin, không khi đang dừng');
    ends = o.ends;
  }
}
const M = Object.fromEntries(d.mount.map(m => [m.name.split(':')[0], m.steps]));
ok(M['back from background past both marks'].flatMap(x => x.out.toasts).join() === T1 && M['time ran out in the background'].at(-1).out.ends === 1 && M['reload after the 5′ reminder'].flatMap(x => x.out.toasts).join() === [T5, T1].join(), 'về từ nền: chỉ nhắc mốc gần nhất; hết giờ ở nền → nộp khi quay lại; tải lại không nhắc lại');
ok(M['practice'].filter(x => x.out.paused).every((x, i, a) => x.out.left === a[0].out.left && !x.out.toasts.length) && M['cap'].flatMap(x => x.out.toasts).length === 0 && M['cap'].at(-1).out.ends === 1 && M['done (submitted early) clears the stamp'].at(-1).out.stored === null, 'tạm dừng giữ giờ; cap không nhắc; nộp sớm xóa mốc');
ok(M['reload after time ran out'][1].out.ends === 1 && M['reload after time ran out'][2].out.left === 1800 && M['reload after time ran out'][2].out.ends === 1, 'mở lại sau khi hết giờ: < 12 giờ nộp ngay, > 12 giờ là lượt mới (không nộp bài cũ)');
if (fail) { console.error(`✗ native-exam-clock: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-exam-clock: ${n} kiểm – ${d.core.length} kịch bản lõi (${d.core.reduce((a, c) => a + c.steps.length, 0)} bước) + ${d.mount.length} kịch bản màn (${d.mount.reduce((a, c) => a + c.steps.length, 0)} bước) khớp web/js/exam-clock.js`);
