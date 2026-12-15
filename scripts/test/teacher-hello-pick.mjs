// 🎬 Chọn clip giáo viên ảnh trên thẻ Hôm nay (web/js/teacher-hello.js auto): mốc streak (fist) > xong kế hoạch hôm nay (thumbs, MỘT lần/ngày, dấu riêng lk.thello.dd) > chào/thumbs theo chuỗi (lk.thello).
// Tôn trọng công tắc khẩn lk.tmotion=0, giảm chuyển động, tiết kiệm dữ liệu. Chạy: node scripts/test/teacher-hello-pick.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const src = fs.readFileSync(fileURLToPath(new URL('../../web/js/teacher-hello.js', import.meta.url)), 'utf8');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗', m); } };
const day = new Date().toISOString().slice(0, 10);
function run({ store = {}, streak = 0, ms = [7, 30], calm = false, save = false, tphoto = true } = {}) {
  const ls = { ...store }, g = {};
  g.self = g; g.window = g; g.location = { search: '', hash: '' };
  g.document = { hidden: false, documentElement: { getAttribute: () => null }, createElement: () => ({ style: {}, addEventListener() {}, setAttribute() {} }), addEventListener() {}, removeEventListener() {} };
  g.localStorage = { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } };
  g.navigator = { connection: save ? { saveData: true } : undefined };
  g.matchMedia = q => ({ matches: /reduced-motion/.test(q) ? calm : false });
  g.TPhoto = { on: () => tphoto, OFF: () => false, cfg: () => ({}) };
  g.App = { streak: () => streak }; g.Core = { MILESTONES: ms };
  g.setTimeout = setTimeout; g.clearTimeout = clearTimeout; g.Date = Date;
  vm.runInNewContext(src, g); return { auto: o => g.TeacherHello.auto(null, o), speak: () => g.TeacherHello.speak(null), ls };
}
const A = (o, ctx) => { const r = run(o); return r.auto(ctx); };
ok(A({}, { dayDone: false }) === 'hello', 'ngày thường, chưa chào → hello');
ok(A({ store: { 'lk.thello': day } }, { dayDone: false }) === '', 'đã chào hôm nay, chưa xong kế hoạch → không phát');
ok(A({ store: { 'lk.thello': day } }, { dayDone: true }) === 'thumbs', 'đã chào sáng nay nhưng vừa xong kế hoạch → thumbs (dấu riêng)');
ok(A({ store: { 'lk.thello': day, 'lk.thello.dd': day } }, { dayDone: true }) === '', 'xong kế hoạch nhưng đã phát thumbs-ngày hôm nay → không phát lại');
ok(A({}, { dayDone: true }) === 'thumbs', 'chưa chào + xong kế hoạch → thumbs xong ngày (lần chào vẫn còn cho lần mở sau)');
ok(A({ streak: 7 }, { dayDone: true }) === 'fist', 'mốc streak 7 + xong kế hoạch → fist (mốc hơn)');
ok(A({ streak: 3 }, { dayDone: false }) === 'thumbs', 'chuỗi 3 (không mốc) → thumbs');
ok(A({ store: { 'lk.tmotion': '0' } }, { dayDone: true }) === '', 'công tắc khẩn lk.tmotion=0 → không phát');
ok(A({ calm: true }, { dayDone: true }) === '', 'giảm chuyển động → không phát');
ok(A({ save: true }, { dayDone: true }) === '', 'tiết kiệm dữ liệu → không phát');
ok(A({ tphoto: false }, { dayDone: true }) === '', 'cờ tphoto tắt → không phát');
ok(A({}, { lost: true, dayDone: false }) === 'try', 'mất chuỗi/vắng, chưa chào → try (thay chào)');
ok(A({ streak: 7 }, { lost: true }) === 'try', 'mất chuỗi ưu tiên hơn mốc/chào (không dọa người vừa quay lại)');
ok(A({ store: { 'lk.thello': day } }, { lost: true }) === '', 'đã phát hôm nay → không phát lại clip try');
ok(A({ store: { 'lk.tmotion': '0' } }, { lost: true }) === '', 'lost: công tắc khẩn tmotion=0 → không phát');
ok(A({ calm: true }, { lost: true }) === '' && A({ save: true }, { lost: true }) === '', 'lost: giảm chuyển động/tiết kiệm dữ liệu → không phát');
const S = o => run(o).speak();
ok(S({}) === 'thumbs', 'thẻ Nói: chưa phát hôm nay → ngón cái');
ok(S({ store: { 'lk.thello.sp': day } }) === '', 'thẻ Nói: đã phát hôm nay → không phát lại (dấu lk.thello.sp)');
ok(S({ store: { 'lk.thello': day } }) === 'thumbs', 'thẻ Nói độc lập dấu chào Hôm nay');
ok(S({ store: { 'lk.tmotion': '0' } }) === '' && S({ calm: true }) === '' && S({ save: true }) === '' && S({ tphoto: false }) === '', 'thẻ Nói: tmotion=0 / giảm chuyển động / tiết kiệm dữ liệu / tắt ảnh → không phát');
const ux = fs.readFileSync(fileURLToPath(new URL('../../web/js/ux1.js', import.meta.url)), 'utf8');
ok(/TeacherHello\.auto\(.*\{ dayDone, lost \}/.test(ux), 'ux1.js gọi TeacherHello.auto với dayDone + lost');
ok(!/if \(!lost && window\.TPhoto/.test(ux), 'ux1.js không còn chặn clip khi lost');
ok(/d\.p\.left === 0 && .*d\.p\.done/.test(ux), 'dayDone = kế hoạch còn 0 việc và đã xong ≥ 1 (không tính ngày trống)');
console.log(bad ? `✗ teacher-hello-pick: ${bad}/${n} lỗi` : `✓ teacher-hello-pick: ${n} kiểm tra`); process.exit(bad ? 1 : 0);
