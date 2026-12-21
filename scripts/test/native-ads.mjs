// Native C13: vectors luật quảng cáo (native/shared/gen/vectors/ads.json) = đúng code web/js/ads/policy.js + bất biến sản phẩm (docs/ADS.md): không quảng cáo trong bài học/thi/nói/gọi,
// <13 tuổi, lớp học, Pro; ≤ dayMax toàn màn hình/ngày, miễn phiên đầu + ngày đầu; thưởng chỉ khi người dùng chọn. Không chứa ID AdMob.
import fs from 'node:fs';
import { adsVectors, OUT } from '../native/gen-ads.mjs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error('✗ ' + m); } };
const s = adsVectors();
ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'ads.json cũ – chạy node scripts/native/gen-ads.mjs');
ok(adsVectors() === s, 'sinh hai lần ra hai kết quả khác nhau (không tất định)');
ok(Buffer.byteLength(s) < 1024 * 1024, 'ads.json < 1 MB');
ok(!/ca-app-pub-|~\d{8,}/.test(s), 'vectors không chứa ID AdMob');
const d = JSON.parse(s), by = fn => d.cases.filter(c => c.fn === fn), has = (fn, v) => by(fn).some(c => c.out === v);
for (const fn of ['flags', 'cohort', 'zone', 'blocked', 'slot', 'interstitial', 'rewarded', 'rewReady', 'rewLeft', 'npa']) ok(by(fn).length > 0, `có ca ${fn}`);
ok(has('interstitial', true) && has('interstitial', false) && has('rewarded', true) && has('slot', true) && has('blocked', ''), 'mỗi hàm có cả ca cho phép lẫn ca chặn');
const hardZones = new Set(['pro', 'mic', 'call', 'answering', 'onboarding', 'pay', 'exam', 'admin', 'classroom']);
ok(by('blocked').filter(c => ['lesson', 'speak'].includes(c.in.ctx.route) && !c.in.ctx.vid && !c.in.ctx.brk && !c.in.ctx.done && c.in.fmt === undefined).every(c => c.out !== ''), 'không toàn màn hình/ô trong bài học & nói');
ok(by('interstitial').filter(c => c.in.st && c.in.st.total !== undefined && c.in.st.total < d.consts.CAP.newbie && c.in.f === 'android').every(c => c.out === false), 'người mới (< 5 phiên) được miễn toàn màn hình');
ok(by('interstitial').filter(c => c.in.ctx.plat === 'web' || c.in.ctx.route === 'lesson').every(c => c.out === false), 'web / giữa bài học không có toàn màn hình');
ok(by('rewarded').filter(c => c.in.ctx.pro || c.in.ctx.mic || c.in.ctx.u13).every(c => c.out === false), 'Pro / đang ghi âm / <13 tuổi: không thưởng');
ok(by('rewarded').filter(c => c.in.ctx.plat === 'web' && !c.in.ctx.rwUnit).every(c => c.out === false), 'web không ô GPT: không thưởng');
ok(by('rewarded').filter(c => c.out && ['ai', 'chat'].includes(c.in.reason)).every(c => ['android', 'ios'].includes(c.in.ctx.plat)), '+lượt AI/Roleplay chỉ app (cần SSV)');
ok([...hardZones].every(k => d.cases.some(c => (c.fn === 'zone' && c.out && c.out.k === k))), 'đủ các vùng cấm trong vectors');
if (fail) process.exit(1); console.log('✓ native-ads: ' + d.cases.length + ' ca khớp web/js/ads/policy.js');
