// Native C06: vectors nhắc học (native/shared/gen/vectors/remind.json) = đúng code web/js/remind.js + bất biến sản phẩm (docs/REMINDERS.md).
import fs from 'node:fs';
import { remindVectors, OUT } from '../native/gen-remind.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = remindVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'remind.json cũ – chạy node scripts/native/gen-remind.mjs');
ok(remindVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
const d = JSON.parse(s), ids = new Set(Object.values(d.tpl).flat()), DAY = 864e5;
for (const p of d.plan) {
  const per = {}; for (const o of p.out) per[o.day] = (per[o.day] || 0) + 1;
  ok(Object.values(per).every(c => c <= 2), `${p.name}: ≤ 2 tin/ngày`);
  ok(p.out.every(o => o.type === 'save' || p.out.filter(x => x.day === o.day && x.type !== 'save').length === 1), `${p.name}: đúng 1 tin thường/ngày`);
  ok(p.out.every(o => ids.has(o.tpl) && d.seq.includes(o.d) && typeof o.title === 'string' && o.title && o.url.startsWith('#/')), `${p.name}: mẫu/ngày/url hợp lệ`);
  ok(p.out.every((o, i) => i === 0 || o.at >= p.out[i - 1].at), `${p.name}: thứ tự thời gian`);
  ok(p.out.every(o => o.at > d.now - DAY && o.at < d.now + 8 * DAY), `${p.name}: trong cửa sổ 7 ngày`);
  ok(!p.out.some(o => /mất chuỗi|sẽ mất/i.test(o.title + o.body)), `${p.name}: giọng không dọa`);
  const tpls = p.out.map(o => o.tpl); ok(new Set(tpls).size === tpls.length, `${p.name}: không lặp mẫu trong kế hoạch`);
  if (p.out.length && !p.in.remote && !p.name.startsWith('types')) ok(p.out[p.out.length - 1].type === 'miss' && p.out.filter(o => o.type === 'miss').length === 1, `${p.name}: lời cuối đúng 1 lần ở ngày ${d.final}`);
}
const by = Object.fromEntries(d.plan.map(p => [p.name, p]));
ok(by.off.out.length === 0, 'tắt nhắc → 0 tin');
ok(by['remote-fcm'].out.every(o => o.d < 3), 'có FCM → app chỉ lên lịch ngày 0–2');
ok(by['ignored-3'].out.every((o, i, a) => i === 0 || (o.at - a[i - 1].at) >= 2 * DAY - 1), 'bỏ qua ≥ 3 lần → cách ≥ 2 ngày');
ok(by['s2-off'].out.every(o => o.type !== 'save') && by.base.out.some(o => o.type === 'save'), 'cầu dao s2 tắt tin 2 giữ chuỗi');
ok(by['studied-today'].out.every(o => o.d > 0), 'đã học hôm nay → không nhắc hôm nay');
ok(by['quiet-clamp'].out.every(o => { const m = new Date(o.at).getUTCHours() * 60 + new Date(o.at).getUTCMinutes(); return !(m >= 1320 || m < 420); }), 'không tin nào trong giờ yên lặng 22:00–07:00');
ok(d.perm.find(x => x.prev === 'granted' && x.st === 'denied').out.ev === 'optout' && d.perm.find(x => x.prev === 'denied' && x.st === 'granted').out.ev === 'optin' && d.perm.find(x => x.prev === 'granted' && x.st === 'granted').out === null, 'permStep optout/optin/không đổi');
ok(d.ask.filter(x => x.r && x.r.n >= 2).every(x => !x.out), 'không hỏi quyền quá 2 lần');
ok(d.ask.filter(x => !x.r || !x.r.n).every(x => x.out), 'lần đầu luôn hỏi');
ok(d.quiet.every(q => q.clamp >= 0 && q.clamp < 1440 && (q.s.quietStart === q.s.quietEnd && q.s.quietStart ? true : !(q.clamp !== q.n && q.in === false))), 'clampQuiet: ngoài giờ yên lặng giữ nguyên, trong giờ → dời ra mép');
if (fail) { console.error(`✗ native-remind: ${fail}/${n} lỗi`); process.exit(1); }
console.log(`✓ native-remind: ${n} kiểm – 16 kịch bản kế hoạch + giờ yên lặng/chọn giờ/thói quen/quyền/hỏi lại khớp web/js/remind.js`);
