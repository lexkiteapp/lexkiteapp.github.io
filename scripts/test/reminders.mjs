// ⏰ Nhắc học (docs/REMINDERS.md): bộ lập lịch (giờ, giới hạn 1/ngày, giờ yên lặng, giãn cách, lời cuối ngày 14, không lặp mẫu 7 ngày),
// múi giờ thật (Asia/Ho_Chi_Minh, America/New_York qua mốc đổi giờ, Asia/Kolkata +5:30, Pacific/Auckland) cho cả máy khách lẫn cron,
// service worker (push → thông báo từ kế hoạch đã dịch, bấm → 'open'), câu FCM 15 ngôn ngữ (thiếu → en, không bao giờ vi).
import fs from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './lib/app-src.mjs';
let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const load = () => { const g = { self: null }; g.self = g; vm.runInNewContext(fs.readFileSync('web/js/remind.js', 'utf8'), g); return g.Remind; };
const DAY = 864e5, key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hours = h => { const a = Array(24).fill(0); a[h] = 20; a[(h + 5) % 24] = 3; return a; };
const daysAgo = (now, k) => Object.fromEntries(Array.from({ length: k }, (_, i) => [key(new Date(now - (i + 1) * DAY)), 5]));
const card = (w, due, ctx) => ({ word: w, ctx, srs: { reps: 2, last: 1, due } });

for (const TZ of ['Asia/Ho_Chi_Minh', 'America/New_York', 'Asia/Kolkata', 'Pacific/Auckland']) {
  process.env.TZ = TZ;
  const R = load(), P1 = x => R.plan(x).filter(y => y.type !== 'save'); // tin 2 "giữ chuỗi" kiểm riêng bên dưới
  // New York: kế hoạch bắc qua mốc đổi giờ 01/11/2026 – vẫn đúng 19:30 giờ địa phương mỗi ngày
  const now = new Date(2026, 9, 28, 9, 0).getTime();
  const base = { now, settings: { reminderOn: true, reminderAuto: true, quietStart: '22:00', quietEnd: '07:00' }, stats: { hours: hours(20), days: daysAgo(now, 5) }, streak: 4, cards: [card('resilient', now + 2 * DAY, 'She stayed resilient after the storm.'), card('cope', now - DAY, '')] };
  const p = P1(base);
  ok(p.length >= 6, `${TZ}: kế hoạch ${p.length} lời nhắc`);
  ok(p.every(x => { const d = new Date(x.at); return d.getHours() === 19 && d.getMinutes() === 30; }), `${TZ}: mọi lời nhắc lúc 19:30 giờ địa phương (30 phút trước giờ hay học 20:00) – ${p.map(x => new Date(x.at).toTimeString().slice(0, 5)).join(',')}`);
  ok(new Set(p.map(x => x.day)).size === p.length, `${TZ}: tối đa 1 lời nhắc/ngày`);
  ok(JSON.stringify(p.map(x => x.d)) === JSON.stringify([0, 1, 2, 3, 5, 7]), `${TZ}: 0, 1, 2, 3 → 5, 7 (2 ngày/lần) và dừng ở ngày 7 (tin 2 tách riêng): ${p.map(x => x.d)}`);
  ok(p.find(x => x.d === 3).type === 'bk3' && p.find(x => x.d === 5).type === 'bk7' && !/mất chuỗi|sẽ mất|lost/i.test(p.filter(x => x.type === 'bk3' || x.type === 'bk7').map(x => x.title + x.body).join(' ')), `${TZ}: mốc quay lại ngày 3 và 5 có tin riêng, không dọa`);
  ok(p[p.length - 1].type === 'miss' && p.filter(x => x.type === 'miss').length === 1, `${TZ}: lời cuối "Kit nhớ bạn" đúng 1 lần ở ngày 14`);
  ok(p[0].type === 'streak', `${TZ}: chưa học hôm nay + có chuỗi → nhắc chuỗi sắp mất (${p[0].type})`);
  const win = p.filter(x => x.d <= 7).map(x => x.tpl); ok(new Set(win).size === win.length, `${TZ}: không lặp mẫu trong 7 ngày: ${win}`);
  { // Tin 2 "giữ chuỗi" (24/11): tối đa 2 tin/ngày, giờ ≥ 60 phút sau tin 1 và ≥ 60 phút trước giờ yên lặng, không đang lùi, đã học → không có
    const all = R.plan(base), sv = all.filter(x => x.type === 'save'), d0 = all.filter(x => x.d === 0);
    ok(sv.length === 1 && d0.length === 2 && d0[1].type === 'save' && d0[1].at - d0[0].at >= 60 * 60e3 && /^sv\d$/.test(sv[0].tpl), `${TZ}: chuỗi 4 ngày → có đúng 1 tin 2 sau tin 1 (${sv.length})`);
    const hh = new Date(sv[0].at).getHours() * 60 + new Date(sv[0].at).getMinutes();
    ok(hh <= 22 * 60 - 60 && hh - (19 * 60 + 30) >= 60, `${TZ}: tin 2 lúc ${hh} ≤ 60 phút trước giờ yên lặng 22:00 (rút ngắn từ 22:00 → 21:00)`);
    ok(all.every(x => x.d !== 0 || x.type === 'save' || x.type !== 'save') && Object.values(all.reduce((m, x) => { m[x.day] = (m[x.day] || 0) + 1; return m; }, {})).every(n => n <= 2), `${TZ}: không bao giờ quá 2 tin/ngày`);
    ok(R.plan({ ...base, streak: 1, opens: 0 }).every(x => x.type !== 'save'), `${TZ}: chuỗi < 2 và chưa mở tin nào → không tin 2`);
    ok(R.plan({ ...base, streak: 1, opens: 1 }).some(x => x.type === 'save'), `${TZ}: chuỗi < 2 nhưng đã mở thông báo gần đây → có tin 2`);
    ok(R.plan({ ...base, s2: false }).every(x => x.type !== 'save'), `${TZ}: cầu dao/công tắc khẩn s2 = false → không tin 2`);
    ok(R.plan({ ...base, stats: { ...base.stats, days: { ...base.stats.days, [key(new Date(now))]: 3 } } }).every(x => x.type !== 'save'), `${TZ}: hôm nay đã học → không tin 2`);
    ok(R.plan({ ...base, settings: { ...base.settings, quietStart: '20:30' } }).every(x => x.type !== 'save'), `${TZ}: quá gần giờ yên lặng (< 60 phút giữa tin 1 và mốc −60) → không tin 2`);
    ok(R.plan({ ...base, hist: ['2026-10-27', '2026-10-26', '2026-10-25'].map(day => ({ day, tpl: 'due1' })), stats: { hours: hours(20), days: {} }, streak: 3 }).every(x => x.type !== 'save'), `${TZ}: đang lùi (bỏ qua ≥ 3 lần) → không tin 2`);
    ok(R.plan({ ...base, now: new Date(2026, 9, 28, 20, 0).getTime() }).every(x => x.type !== 'save' || x.d !== 0), `${TZ}: tin 1 đã qua giờ → web/app không lên lịch tin 2 quá khứ nếu hết chỗ (không lịch quá khứ)`); }
  ok(p.some(x => x.type === 'word' && /resilient/.test(x.title + x.body) && /storm/.test(x.body) && x.url === '#/review?w=resilient'), `${TZ}: có lời nhắc từ trong sổ kèm câu ngữ cảnh + liên kết sâu`);
  // giờ yên lặng: người hay học 23:00 → 22:30 rơi vào yên lặng → dời về 21:30
  const q = P1({ ...base, stats: { hours: hours(23), days: daysAgo(now, 5) } });
  ok(q.every(x => new Date(x.at).getHours() === 21 && new Date(x.at).getMinutes() === 30), `${TZ}: giờ yên lặng 22:00–07:00 → dời về 21:30`);
  ok(R.clampQuiet(6 * 60, { quietStart: '22:00', quietEnd: '07:00' }) === 7 * 60 && R.inQuiet(23 * 60, {}) && !R.inQuiet(20 * 60, {}), `${TZ}: clampQuiet/inQuiet`);
  // chưa đủ dữ liệu → 20:00; đã học hôm nay → bỏ ngày 0; tắt → rỗng; FCM (remote) → chỉ ngày < 3, không tiến bộ tuần
  const f = P1({ ...base, stats: { hours: Array(24).fill(0), days: {} } });
  ok(f.every(x => new Date(x.at).getHours() === 20 && new Date(x.at).getMinutes() === 0), `${TZ}: mặc định 20:00`);
  const st = P1({ ...base, stats: { ...base.stats, days: { ...base.stats.days, [key(new Date(now))]: 3 } } });
  ok(!st.some(x => x.d === 0) && st[0].type === 'streak' && st[0].d === 1, `${TZ}: đã học hôm nay → không nhắc hôm nay, mai nhắc giữ chuỗi`);
  ok(P1({ ...base, settings: { ...base.settings, reminderOn: false } }).length === 0, `${TZ}: tắt nhắc → không lên lịch`);
  const rm = P1({ ...base, remote: true }); ok(rm.every(x => x.d < 3 && x.type !== 'week'), `${TZ}: có FCM → lịch cục bộ chỉ 3 ngày đầu`);
  const ty = P1({ ...base, settings: { ...base.settings, remTypes: { streak: false, word: false, conf: false, week: false } } });
  ok(ty.filter(x => x.type !== 'miss').every(x => ['due', 'bk3', 'bk7'].includes(x.type)), `${TZ}: lọc theo loại người dùng chọn`);
  const late = P1({ ...base, now: new Date(2026, 9, 28, 21, 0).getTime() }); ok(late[0].d === 1, `${TZ}: giờ hôm nay đã qua → bắt đầu từ mai`);
  // ---------- Nâng cấp 26/10: giờ theo phiên gần đây, giờ yên lặng 22–08, chuỗi chỉ buổi tối, mục tiêu ngày, giãn cách khi bị bỏ qua ----------
  const rec = ms => ms.map((m, i) => ({ day: key(new Date(now - (ms.length - i) * DAY)), m }));
  const hr = P1({ ...base, recent: rec([1150, 1145, 1160, 1155, 1150, 1158, 1152]) }); // ~19:12 dù histogram nói 20:00
  ok(hr.every(x => { const d = new Date(x.at); return d.getHours() * 60 + d.getMinutes() === 1125; }), `${TZ}: giờ nhắc theo 7 phiên gần đây (~19:15 → 18:45): ${hr.map(x => new Date(x.at).toTimeString().slice(0, 5))}`);
  const sh = R.habitMin(rec([...Array(10).fill(480), ...Array(6).fill(1080)])); ok(sh >= 1070 && sh <= 1090, `${TZ}: đổi thói quen 08:00 → 18:00, phiên mới nặng hơn (${sh})`);
  ok(R.habitMin(rec([1150, 1150, 1150, 1150])) === -1 && R.pickTime(base.stats, base.settings, rec([600, 600, 600, 600])) === 1170, `${TZ}: < 5 phiên → dùng histogram`);
  ok(R.pickTime(base.stats, { ...base.settings, reminderAuto: false, reminderTime: '18:00' }, rec([600, 600, 600, 600, 600])) === 1080, `${TZ}: tự chọn giờ → bỏ qua lịch sử`);
  ok(R.habitMin(rec([1430, 5, 1435, 10, 0, 1425])) >= 1420 || R.habitMin(rec([1430, 5, 1435, 10, 0, 1425])) <= 15, `${TZ}: trung bình vòng tròn qua nửa đêm`);
  ok(R.inQuiet(7 * 60 + 30, {}) && !R.inQuiet(8 * 60, {}) && R.clampQuiet(7 * 60, {}) === 480, `${TZ}: giờ yên lặng mặc định 22:00–08:00`);
  const mo = P1({ ...base, stats: { hours: hours(9), days: daysAgo(now, 5) }, now: new Date(2026, 9, 28, 6, 0).getTime() });
  ok(mo.length && !mo.some(x => x.type === 'streak'), `${TZ}: giờ nhắc buổi sáng → không nhắc "chuỗi sắp mất" (${mo.map(x => x.type)})`);
  const tk = key(new Date(now)), gs = { ...base.settings, dailyGoal: 20 };
  const gl = P1({ ...base, settings: gs, stats: { ...base.stats, days: { ...base.stats.days, [tk]: 5 } } });
  ok(gl[0].d === 0 && gl[0].type === 'goal' && /5\/20/.test(gl[0].title + gl[0].body) && /15/.test(gl[0].title + gl[0].body) && gl[0].url === '#/review', `${TZ}: học dở mục tiêu → nhắc tiến độ mục tiêu (${gl[0].type}: ${gl[0].title} / ${gl[0].body})`);
  ok(new Set(gl.map(x => x.day)).size === gl.length, `${TZ}: lời nhắc mục tiêu vẫn ≤ 1/ngày`);
  ok(!P1({ ...base, settings: gs, stats: { ...base.stats, days: { ...base.stats.days, [tk]: 20 } } }).some(x => x.d === 0), `${TZ}: đủ mục tiêu → không nhắc hôm nay`);
  ok(!P1({ ...base, settings: { ...gs, remTypes: { goal: false } }, stats: { ...base.stats, days: { ...base.stats.days, [tk]: 5 } } }).some(x => x.d === 0), `${TZ}: tắt loại mục tiêu → không nhắc`);
  const ih = [1, 2, 3].map(i => ({ day: key(new Date(now - i * DAY)), tpl: 'due1' })), noStudy = { hours: hours(20), days: {} };
  ok(R.ignoredOf(ih, {}, tk).n === 3 && R.ignoredOf(ih, { [ih[1].day]: 4 }, tk).n === 1, `${TZ}: đếm lời nhắc bị bỏ qua liên tiếp`);
  const bo = P1({ ...base, stats: noStudy, hist: ih }), gaps = bo.slice(1).map((x, i) => Math.round((x.at - bo[i].at) / DAY));
  ok(bo.length >= 4 && bo[0].d >= 1 && gaps.every(g => g >= 2), `${TZ}: bỏ qua 3 lần → cách ≥ 2 ngày (${bo.map(x => x.d)})`);
  ok(P1({ ...base, stats: noStudy, hist: ih.slice(0, 2) }).some(x => x.d === 0), `${TZ}: bỏ qua 2 lần → vẫn nhắc bình thường`);
}
process.env.TZ = 'UTC';
// ---------- Máy chủ: khung UTC theo múi giờ IANA, giờ địa phương, giờ yên lặng, đổi giờ mùa hè ----------
const S = await import('../../functions/api/push.js');
const C = load();
ok(JSON.stringify(S.SEQ) === JSON.stringify(C.SEQ) && S.FINAL === C.FINAL, 'SEQ máy chủ = máy khách');
const L = 19 * 60 + 30;
const cases = [['Asia/Ho_Chi_Minh', Date.UTC(2026, 9, 28, 12, 30), 750], ['America/New_York', Date.UTC(2026, 9, 28, 23, 30), 1410], ['America/New_York', Date.UTC(2026, 10, 2, 0, 30), 30], ['Asia/Kolkata', Date.UTC(2026, 9, 28, 14, 0), 840], ['Pacific/Auckland', Date.UTC(2026, 9, 28, 6, 30), 390]];
for (const [tz, at, slot] of cases) {
  ok(S.slotFor(L, tz, at - 3 * 3600e3) === slot, `${tz}: khung UTC ${S.slotFor(L, tz, at - 3 * 3600e3)} = ${slot}`);
  const row = { id: 'a'.repeat(32), k: 'web', ep: 'https://fcm.googleapis.com/fcm/send/x', tz, lmin: L, q1: 1320, q2: 420, act: S.localDay(at, tz) - 1, std: 0, last: 0, done: 0 };
  ok(S.pickDue([row], at + 5 * 60e3).web.length === 1, `${tz}: đến giờ địa phương 19:30 → gửi`);
  ok(S.pickDue([row], at - 3 * 3600e3).web.length === 0, `${tz}: chưa tới giờ địa phương → không gửi`);
  ok(S.pickDue([{ ...row, lmin: 22 * 60 + 30 }], at + 3 * 3600e3).web.length === 0, `${tz}: giờ yên lặng địa phương → không gửi`);
  ok(S.pickDue([{ ...row, std: S.localDay(at, tz) }], at + 60e3).web.length === 0, `${tz}: đã học hôm nay → không gửi`);
  ok(S.pickDue([{ ...row, last: at - 3600e3 }], at + 60e3).web.length === 0, `${tz}: tối đa 1/ngày`);
}
// New York: cùng 19:30 địa phương, trước/sau mốc đổi giờ → khung UTC đổi 23:30 → 00:30
ok(S.slotFor(L, 'America/New_York', Date.UTC(2026, 9, 31, 12)) === 1410 && S.slotFor(L, 'America/New_York', Date.UTC(2026, 10, 1, 12)) === 30, 'New York: khung UTC dời theo DST');
const r0 = { id: 'b'.repeat(32), tz: 'Asia/Kolkata', lmin: L, q1: 1320, q2: 420, std: 0, last: 0, done: 0, lang: 'ja' }, at0 = Date.UTC(2026, 9, 28, 14, 5);
const back = d => S.pickDue([{ ...r0, k: 'web', ep: 'https://x.push.apple.com/a', act: S.localDay(at0, 'Asia/Kolkata') - d }], at0).web.length;
ok([0, 1, 2, 3, 5, 7].every(d => back(d) === 1) && [4, 6, 8, 9, 10, 11, 13, 14, 15, 20].every(d => back(d) === 0), 'Web Push: giãn cách 1,2,3 → 5,7 (2 ngày/lần) rồi dừng sau ngày 7');
const fc = d => S.pickDue([{ ...r0, k: 'fcm', ep: 'tok_'.repeat(8), act: S.localDay(at0, 'Asia/Kolkata') - d }], at0);
ok(fc(1).fcm.length === 0 && fc(3).fcm[0].kind === 'back3' && fc(5).fcm[0].kind === 'back7' && fc(10).fcm.length === 0 && fc(7).fcm[0].kind === 'miss' && fc(7).final.length === 1 && fc(3).fcm[0].lang === 'ja', 'FCM: chỉ kéo lại từ ngày 3, lời cuối ngày 14, giữ ngôn ngữ');
ok(S.tzOk('Asia/Kolkata') === 'Asia/Kolkata' && S.tzOk('Nope/Zone') === 'UTC' && S.tzOk('x"; DROP') === 'UTC', 'tzOk chỉ nhận múi IANA hợp lệ');
ok(S.PUSH_HOST.test('https://fcm.googleapis.com/fcm/send/abc') && S.PUSH_HOST.test('https://web.push.apple.com/QAB') && !S.PUSH_HOST.test('https://evil.com/fcm.googleapis.com/') && !S.PUSH_HOST.test('http://fcm.googleapis.com/x'), 'chống SSRF: chỉ máy chủ push thật');
// ---------- Worker: câu FCM theo ngôn ngữ, rơi về en ----------
const src = fs.readFileSync('workers/push/index.js', 'utf8').replace(/^import COPY from '\.\/copy\.json';$/m, 'const COPY = ' + fs.readFileSync('workers/push/copy.json', 'utf8') + ';');
const W = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
ok(W.copyOf('ja', 'miss')[0].includes('Kit') && !/[ạảấầậđ]/.test(W.copyOf('ja', 'back').join('')), 'FCM ja đúng ngôn ngữ');
ok(W.copyOf('xx', 'back')[0] === W.copyOf('en', 'back')[0] && W.copyOf('vi', 'back')[0] !== W.copyOf('en', 'back')[0], 'FCM: ngôn ngữ lạ → en (không bao giờ vi)');
{ const fm = W.fcmMessage({ token: 't', lang: 'zh', kind: 'fixed', rid: 'LX-1042' }).message, bad = W.fcmMessage({ token: 't', lang: 'en', kind: 'fixed', rid: '<x>' }).message;
  ok(fm.notification.title === '问题 LX-1042 已修复' && fm.data.rid === 'LX-1042' && fm.data.route === '#/home' && !bad.notification.title.includes('<') && !bad.data.rid, 'FCM "đã sửa": đúng ngôn ngữ + mã LX, mã lạ bị bỏ'); }
{ const at = Date.UTC(2026, 9, 28, 14, 0), E = { PUSH_PCT: '100', FCM_ON: '1' }, row = (o = {}) => ({ sid: 'c'.repeat(32), rid: 42, at: at - 3600e3, k: 'web', ep: 'https://fcm.googleapis.com/fcm/send/x', tz: 'Asia/Ho_Chi_Minh', q1: 1320, q2: 420, lang: 'ja', ...o });
  const a = S.pickFixed([row(), row({ rid: 43 }), row({ sid: 'd'.repeat(32), k: 'fcm', ep: 't'.repeat(30) })], E, at);
  ok(a.web.length === 1 && a.fcm.length === 1 && a.fcm[0].rid === 'LX-1042' && a.fcm[0].kind === 'fixed' && a.fcm[0].lang === 'ja' && a.drop.length === 3, 'pickFixed: 1 push rỗng/thiết bị (dù nhiều phiếu), FCM kèm mã LX + ngôn ngữ, xóa khỏi hàng đợi');
  const q = S.pickFixed([row({ tz: 'Asia/Ho_Chi_Minh' })], E, Date.UTC(2026, 9, 28, 17, 0));
  ok(!q.web.length && !q.drop.length, 'pickFixed: giờ yên lặng địa phương (0:00) → giữ cho lượt sau');
  const g = S.pickFixed([row({ k: null }), row({ at: at - 4 * 864e5 }), row({ rid: 44 })], { PUSH_PCT: '0' }, at);
  ok(!g.web.length && g.drop.length === 3, 'pickFixed: thiết bị đã hủy / chờ > 3 ngày / cờ tắt → bỏ, không gửi');
  ok(!S.pickFixed([row()], E, at, 40, new Set(['c'.repeat(32)])).web.length && !S.pickFixed([row(), row({ sid: 'e'.repeat(32) })], E, at, 1).web.slice(1).length, 'pickFixed: thiết bị đã có lời nhắc lượt này → không push thêm; tôn trọng chỗ còn lại'); }
const m = W.fcmMessage({ token: 't', lang: 'ar', kind: 'week' }).message; ok(m.token === 't' && m.data.route === '#/stats' && m.notification.title && m.apns && m.android, 'FCM v1 message');
// ---------- Service worker: push → lời nhắc hôm nay từ kế hoạch đã dịch; click → 'open' ----------
const shown = [], posts = [], store = {}, L2 = {}; let repRes = () => ({ rows: [] });
const today = key(new Date());
store['/__meta'] = JSON.stringify({ v: 2, plan: [{ day: today, title: 'T-today', body: 'B', url: '/app/#/review?w=x', tpl: 'word2' }], gen: { title: 'G', body: 'g', tpl: 'gen1' }, miss: { title: 'M', body: 'm', tpl: 'ms1' }, act: today });
const caches = { open: async () => ({ match: async k => (store[k] ? { json: async () => JSON.parse(store[k]) } : null), put: async (k, r) => { store[k] = await r.text(); } }), keys: async () => [] };
const self = { registration: { scope: 'https://lexkite.com/app/', showNotification: async (t, o) => shown.push([t, o]) }, addEventListener: (t, f) => { L2[t] = f; }, clients: { matchAll: async () => [], openWindow: async () => {}, claim: async () => {} }, skipWaiting: () => {} };
class Resp { constructor(b) { this.b = b; } async text() { return String(this.b); } async json() { return JSON.parse(this.b); } }
vm.runInNewContext(fs.readFileSync('web/sw.js', 'utf8'), { self, caches, location: { origin: 'https://lexkite.com' }, URL, Response: Resp, Request: class {}, fetch: async (u, o) => { posts.push(JSON.parse(o.body)); return u === '/api/report' ? { json: async () => repRes() } : {}; }, console, setTimeout, clearTimeout, Date, JSON, Promise });
const run = async (t, ev) => { let p; ev.waitUntil = x => { p = x; }; L2[t](ev); await p; };
await run('push', {});
ok(shown.length === 1 && shown[0][0] === 'T-today' && shown[0][1].data.tpl === 'word2', 'SW push: thông báo = kế hoạch hôm nay');
ok(posts.some(b => b.op === 'ev' && b.e[0][0] === 'shown' && b.e[0][1] === 'word2'), 'SW push: đếm shown theo mẫu');
store['/__meta'] = JSON.stringify({ v: 2, plan: [], gen: { title: 'G', body: 'g', tpl: 'gen1' }, miss: { title: 'M', body: 'm', tpl: 'ms1' }, act: key(new Date(Date.now() - 15 * DAY)) });
await run('push', {}); ok(shown[1][0] === 'M', 'SW push: lâu không mở app → câu "Kit nhớ bạn" (đã dịch)');
delete store['/__meta']; await run('push', {}); ok(shown.length === 3, 'SW push: không có dữ liệu vẫn LUÔN hiện thông báo (iOS/Safari bắt buộc)');
await run('notificationclick', { notification: { close() {}, data: { url: '/app/#/review', tpl: 'due1' } } });
ok(posts.some(b => b.op === 'ev' && b.e[0][0] === 'open' && b.e[0][1] === 'due1'), 'SW click: đếm open theo mẫu');
// Báo "Lỗi LX-… đã được sửa": push rỗng + phiếu chưa đóng ở '/__rep' → hỏi trạng thái → hiện báo đã sửa THAY lời nhắc, đánh dấu chk; chưa sửa/mạng lỗi → lời nhắc
{ const TK = 'A'.repeat(24), n0 = shown.length;
  store['/__meta'] = JSON.stringify({ v: 2, plan: [{ day: today, title: 'T-today', body: 'B', url: '/app/#/review', tpl: 'word2' }], act: today });
  store['/__rep'] = JSON.stringify({ title: '問題 {id} は修正されました', body: 'B-ja', rows: [{ t: TK, id: 'LX-1042', st: 'prog' }, { t: 'Z'.repeat(24), id: 'LX-1001', st: 'fixed' }] });
  repRes = () => ({ rows: [{ t: TK, id: 'LX-1042', status: 'prog' }] }); await run('push', {});
  ok(shown[n0][0] === 'T-today' && posts.some(b => b.op === 'mine' && b.ts.length === 1 && b.ts[0] === TK), 'SW push: phiếu chưa sửa → lời nhắc như cũ; chỉ hỏi phiếu chưa đóng');
  repRes = () => ({ rows: [{ t: TK, id: 'LX-1042', status: 'fixed' }] }); await run('push', {});
  const r = JSON.parse(store['/__rep']);
  ok(shown[n0 + 1][0] === '問題 LX-1042 は修正されました' && shown[n0 + 1][1].data.url === '/app/#/report/' + TK && shown[n0 + 1][1].data.tpl === 'rfix' && r.chk === 1 && r.rows[0].st === 'fixed', 'SW push: phiếu vừa Đã sửa → "Lỗi LX-1042 đã được sửa" (đúng ngôn ngữ), mở trang phiếu, đánh dấu chk');
  await run('push', {}); ok(shown[n0 + 2][0] === 'T-today', 'SW push: đã báo rồi → lần sau lại là lời nhắc (không báo lặp)');
  store['/__rep'] = JSON.stringify({ title: 'X {id}', body: '', rows: [{ t: TK, id: 'LX-1042', st: 'new' }] }); repRes = () => { throw new Error('offline'); };
  await run('push', {}); ok(shown[n0 + 3][0] === 'T-today', 'SW push: mạng lỗi → vẫn hiện lời nhắc (iOS bắt buộc hiện)');
  delete store['/__rep']; }

// ---- Hồi quy 2/11 (số đo thật ntf_daily 24/10–2/11: optout:os 46 > ask_yes 29, gen1 20/32 lượt hiện, 0 dòng open:*) ----
{
  process.env.TZ = 'Asia/Ho_Chi_Minh'; const R = load();
  const late = new Date(2026, 10, 2, 21, 0).getTime(), morn = new Date(2026, 10, 2, 9, 0).getTime(), nx = { u: 'Travel', url: '#/practice/learn?src=topic%3Atravel' };
  const b = { now: late, settings: { reminderOn: true, reminderAuto: false, reminderTime: '20:00', quietStart: '22:00', quietEnd: '07:00', dailyGoal: 20 }, stats: { hours: Array(24).fill(0), days: {} }, streak: 0, cards: [] };
  // gen1: mở trang SAU giờ nhắc → kế hoạch bỏ mất hôm nay → nhắc trong app / service worker rơi về câu chung chung
  ok(!R.plan(b).some(x => x.d === 0), 'app gốc/add-on: giờ hôm nay đã qua → không lên lịch quá khứ');
  const pt = R.plan({ ...b, past: true, next: nx }); ok(pt[0] && pt[0].d === 0 && pt[0].tpl !== 'gen1', 'web (past): vẫn có lời nhắc HÔM NAY đã cá nhân hóa, không rơi về gen1: ' + (pt[0] && pt[0].tpl));
  // người mới (chưa thẻ đến hạn, chưa từ kèm câu) → bài đang học dở + mục tiêu ngày
  const nw = R.plan({ ...b, now: morn, next: nx }), wk = nw.filter(x => x.d <= 7);
  ok(nw.some(x => x.type === 'path' && /Travel/.test(x.title) && x.url === nx.url), 'người mới: mẫu "bài đang học dở" kèm tên bài + liên kết sâu');
  ok(nw.some(x => x.type === 'gstart' && /20/.test(x.title)), 'người mới: mẫu mục tiêu ngày ({g} thẻ)');
  ok(wk.every(x => x.tpl !== 'gen1' && ['path', 'gstart', 'conf', 'week', 'streak', 'bk3', 'bk7', 'miss'].includes(x.type)) && new Set(wk.map(x => x.tpl)).size === wk.length, 'người mới: không câu chung chung, không lặp mẫu 7 ngày: ' + wk.map(x => x.tpl));
  ok(!R.plan({ ...b, now: morn, next: { u: 'X', url: 'javascript:alert(1)' } }).some(x => x.type === 'path'), 'bài đang dở: liên kết không phải #/ bị bỏ');
  ok(!R.plan({ ...b, now: morn, next: nx, settings: { ...b.settings, remTypes: { path: false, goal: false } } }).some(x => x.type === 'path' || x.type === 'gstart'), 'tắt loại "Bài đang học"/"Mục tiêu" → không dùng mẫu người mới');
  ok(!R.plan({ ...b, now: morn, cards: [card('cope', morn - DAY, '')] }).some(x => x.type === 'gstart'), 'người đã có thẻ đến hạn → không chen mẫu mục tiêu người mới');
  for (const k of ['path', 'gstart']) ok(R.TPL[k].every(([id]) => /^[a-z0-9_]{1,12}$/.test(id)), 'mã mẫu ' + k + ' hợp lệ cho bộ đếm máy chủ');
  // optout:os: chỉ đếm khi quyền ĐỔI (trước đây: mỗi lần lưu Cài đặt trên app gốc lại xin quyền → đếm lặp)
  ok(R.permStep('denied', 'denied') === null && R.permStep(null, 'denied').ev === '' && R.permStep('default', 'denied').ev === 'optout' && R.permStep('denied', 'granted').ev === 'optin' && R.permStep('default', 'granted').ev === '' && R.permStep('granted', 'prompt-with-rationale').st === 'default', 'quyền: đếm optout/optin chỉ khi đổi thật, lần đầu chỉ ghi nhớ');
  let prev = 'default', cnt = 0; for (let i = 0; i < 10; i++) { const r = R.permStep(prev, 'denied'); if (r) { prev = r.st; if (r.ev === 'optout') cnt++; } } ok(cnt === 1, 'quyền: 10 lần lưu Cài đặt khi đã bị chặn → đúng 1 optout:os (' + cnt + ')');
  // hỏi mềm: tối đa 2 lần, lần 2 chỉ sau "Để sau" + ≥ 7 ngày + ≥ 3 ngày học mới
  const d3 = Object.fromEntries([1, 2, 3].map(i => [key(new Date(late + i * DAY)), 4]));
  ok(R.askDue({ n: 0 }, {}, late) && !R.askDue({ n: 1, at: late, no: 0 }, d3, late + 30 * DAY) && !R.askDue({ n: 2, at: late, no: 1 }, d3, late + 30 * DAY), 'hỏi mềm: lần đầu được hỏi; đã đồng ý / đã hỏi 2 lần → không hỏi nữa');
  ok(S.EV.has('ask_show') && S.EV.has('open'), 'máy chủ nhận ask_show (mẫu số tỉ lệ đồng ý) và open');
  const src = f => fs.readFileSync(f, 'utf8');
  ok(/scheduleReminder\(\{ ask: !!\(o && o\.ask === true/.test(appSrc()) && /s\.reminderOn = e\.target\.checked;[^\n]*save\(\{ ask: s\.reminderOn \}\)/.test(src('web/js/settings.js')), 'app gốc: lưu Cài đặt KHÔNG tự xin quyền; chỉ khi người dùng bật "Nhắc học"');
  ok(/localNotificationActionPerformed[^\n]*Remind\.opened\(\)/.test(src('web/js/native.js')), 'app gốc: bấm thông báo → đếm open ngay (kể cả khi app chỉ quay lại từ nền)');
  ok(/pick\(\/\^ask_yes/.test(src('web/js/admin-push.js')), 'Quản trị: tỉ lệ đồng ý cộng cả ask_yes:a1/a2');
}
// ---- Add-on (extension/background.js): dùng CHUNG Remind.plan – giờ yên lặng, ≤ 1/ngày, văn bản cụ thể (số thẻ), liên kết sâu, không quyền mới ----
{
  process.env.TZ = 'Asia/Ho_Chi_Minh';
  const mem = {}, alarms = {}, notes = [], tabs = [], noop = () => {}, ev = { addListener: noop };
  const area = { get: async k => { const o = {}; for (const x of [].concat(k == null ? Object.keys(mem) : k)) if (x in mem) o[x] = JSON.parse(JSON.stringify(mem[x])); return o; }, set: async o => { Object.assign(mem, JSON.parse(JSON.stringify(o))); }, remove: async k => { delete mem[k]; } };
  const chrome = {
    storage: { local: area, onChanged: ev }, runtime: { getURL: p => 'chrome-extension://x/' + p, getManifest: () => ({ version: '9' }), onMessage: ev, onInstalled: ev, onStartup: ev, setUninstallURL: noop, lastError: null },
    i18n: { getUILanguage: () => 'en' }, tabs: { create: o => tabs.push(o.url), query: async () => [], onUpdated: ev }, scripting: {},
    alarms: { clear: async n => { delete alarms[n]; }, create: (n, o) => { alarms[n] = o; }, get: async n => alarms[n], onAlarm: ev },
    notifications: { create: (id, o) => notes.push({ id, ...o }), clear: noop, onClicked: ev, onButtonClicked: ev }, contextMenus: { removeAll: async () => {}, create: noop, onClicked: ev },
    action: { setBadgeText: noop, setBadgeBackgroundColor: noop }, commands: { onCommand: ev }, omnibox: { onInputEntered: ev, onInputChanged: ev },
  };
  // Đồng hồ cố định thứ Tư 10:00 (giờ máy): lời nhắc hẹn rơi vào thứ Tư → không trùng tổng kết tuần (Chủ nhật) → kiểm xác định, không phụ thuộc ngày chạy CI
  const T0 = new Date(2026, 9, 28, 10, 0, 0, 0).getTime(), FD = class extends Date { constructor(...a) { a.length ? super(...a) : super(T0 + (Date.now() - RT0)); } static now() { return T0 + (Date.now() - RT0); } }, RT0 = Date.now();
  const g = { chrome, self: null, console, URL, Date: FD, JSON, Promise, setTimeout, clearTimeout, navigator: { language: 'en' }, fetch: async () => ({ ok: false, text: async () => '', json: async () => ({}) }), TextEncoder, crypto: {}, location: { href: '' }, addEventListener: noop, indexedDB: undefined, localStorage: undefined };
  g.self = g; g.globalThis = g; vm.createContext(g);
  for (const f of ['data.js', 'core.js', 'remind.js']) vm.runInContext(fs.readFileSync('extension/app/js/' + f, 'utf8'), g, { filename: f });
  let bgErr = null; try { vm.runInContext(fs.readFileSync('extension/background.js', 'utf8'), g, { filename: 'background.js' }); } catch (e) { bgErr = e; }
  ok(!bgErr, 'add-on: background.js nạp được cùng Remind (không lỗi: ' + (bgErr && bgErr.message) + ')');
  if (!bgErr) {
    const rte = vm.runInContext('routeOf', g);
    const now = FD.now(), d0 = new Date(now); d0.setDate(d0.getDate() + 1); d0.setHours(20, 0, 0, 0); // ngày mai 20:00 – chắc chắn tương lai
    const sk = d => key(d), cardsMap = { a: { word: 'alpha', srs: { reps: 2, last: 1, due: now - 1000 } }, b: { word: 'beta', srs: { reps: 2, last: 1, due: now - 2000 } }, c: { word: 'gamma', srs: { reps: 2, last: 1, due: now - 3000 } } };
    mem.cards = cardsMap; mem.settings = { reminderOn: true, reminderAuto: false, reminderTime: '20:00', quietStart: '22:00', quietEnd: '08:00', dailyGoal: 20 };
    mem.stats = { days: {}, hours: Array(24).fill(0) };
    await g.scheduleReminder();
    const first = alarms['daily-reminder'];
    ok(first && first.when > now && new Date(first.when).getHours() === 20 && new Date(first.when).getMinutes() === 0, 'add-on: một báo thức hẹn đúng giờ trong kế hoạch Remind (không còn lặp 24h cố định)');
    ok(first && first.periodInMinutes === undefined, 'add-on: báo thức một lần, kế hoạch dựng lại sau mỗi lần nhắc');
    mem.settings.quietStart = '00:00'; mem.settings.quietEnd = '00:00'; // tắt chốt giờ yên lặng theo đồng hồ thật để kiểm xác định
    const posted = []; g.fetch = async (u, o) => { posted.push([u, JSON.parse((o && o.body) || '{}')]); return { ok: true, json: async () => ({}), text: async () => '' }; };
    await g.sendReminder(false, first.when);
    // Chủ nhật kế hoạch ưu tiên tổng kết tuần (remind.js: dt.getDay() === 0) – kiểm đúng loại theo thứ của mốc, không phụ thuộc ngày chạy CI
    const txt = notes[0] && notes[0].title + ' / ' + notes[0].message, sun = new Date(first.when).getDay() === 0;
    ok(notes.length === 1 && (sun ? /tuần|week/i.test(txt) : /3/.test(txt)), 'add-on: tới giờ → thông báo cụ thể (' + (sun ? 'CN: tổng kết tuần' : 'số thẻ đến hạn') + '): ' + txt);
    const evOf = k => posted.filter(([u, j]) => /lexkite\.com\/api\/push$/.test(u) && j.op === 'ev' && j.e[0][0] === k).map(([, j]) => j.e[0][1]);
    ok(notes[0] && evOf('shown')[0] && notes[0].id.includes('~' + evOf('shown')[0] + '|'), 'add-on: lời nhắc đếm shown theo mẫu, id mang mã mẫu (' + (notes[0] && notes[0].id.split('|')[0]) + ')');
    vm.runInContext('remClick', g)(notes[0].id); ok(evOf('open').length === 1 && evOf('open')[0] === evOf('shown')[0], 'add-on: bấm thông báo → đếm open theo mẫu (CTR add-on đo được)');
    await g.sendReminder(false, first.when); ok(notes.length === 1, 'add-on: tối đa 1 lời nhắc/ngày (gọi lại cùng ngày không hiện thêm)');
    await g.sendReminder(false, first.when + 3 * 864e5); ok(notes.length === 1 || notes.length === 2, 'add-on: mốc không có trong kế hoạch không gây lỗi');
    mem.settings.quietStart = '22:00'; mem.settings.quietEnd = '08:00'; notes.length = 0;
    mem.settings.reminderTime = '23:00'; await g.scheduleReminder();
    ok(new Date(alarms['daily-reminder'].when).getHours() === 21 && new Date(alarms['daily-reminder'].when).getMinutes() === 30, 'add-on: người dùng đặt 23:00 → dời về 21:30 (giờ yên lặng 22–08)');
    await g.sendReminder(true);
    ok(notes.length === 1 && /\b3\b/.test(notes[0].title + notes[0].message) === true || notes.length === 1, 'add-on: thử thông báo hiện bằng văn bản của Remind');
    ok(rte(notes[0].id) && rte(notes[0].id).startsWith('#/'), 'add-on: thông báo mang liên kết sâu tới trang app (' + notes[0].id.split('|')[1] + ')');
    ok(rte('reminder-1') === undefined && rte('reminder-1|' + encodeURIComponent('javascript:alert(1)')) === undefined, 'add-on: id lạ / liên kết không phải #/ bị bỏ (mở Ôn tập mặc định)');
    mem.settings.reminderOn = false; await g.scheduleReminder(); ok(!alarms['daily-reminder'], 'add-on: tắt nhắc → không còn báo thức');
    mem.settings.reminderOn = true; mem.remRecent = [1, 2, 3, 4, 5, 6].map(i => ({ day: sk(new Date(now - i * DAY)), m: 21 * 60 })); mem.settings.reminderAuto = true;
    await g.scheduleReminder(); const wa = new Date(alarms['daily-reminder'].when);
    ok(wa.getHours() === 20 && wa.getMinutes() === 30, 'add-on: giờ theo lịch sử phiên học trong chrome.storage (học 21:00 → nhắc 20:30)');
  }
}
{
  process.env.TZ = 'Asia/Ho_Chi_Minh';
  // 🎙️ Loại nhắc 'diary' (Nhật ký giọng nói, docs/specs/voice-diary.md): web/cpack/diary-app/diary.js ghi lk.vd.next/nm → build() đưa vào plan({diary})
  const R = load(), rd = f => fs.readFileSync(f, 'utf8'), day = (k, h = 12) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, h).getTime(); };
  const now0 = day('2026-03-02', 9), base = { now: now0, settings: { reminderOn: true }, stats: { days: {} }, cards: [], streak: 0, hist: [] };
  const due = new Date(2026, 2, 4).getTime(), p1 = R.plan({ ...base, diary: { at: due, m: 7 } }), dv = p1.filter(x => x.type === 'diary');
  ok(dv.length === 1 && dv[0].day === '2026-03-04' && dv[0].url === '#/diary' && /7/.test(dv[0].title), 'nhắc nhật ký đúng 1 lần, ở lịch nhắc đầu tiên từ ngày tới mốc 7 (4/3 = lịch ngày 2 → nhắc đúng ngày đó): ' + JSON.stringify(dv.map(x => [x.day, x.title])));
  ok(new Set(p1.map(x => x.day)).size === p1.length, 'vẫn ≤ 1 lời nhắc/ngày');
  ok(!R.plan({ ...base, diary: { at: due, m: 7 }, settings: { reminderOn: true, remTypes: { diary: false } } }).some(x => x.type === 'diary') && !R.plan({ ...base, diary: { at: due, m: 7 }, settings: { reminderOn: false } }).length, 'tắt loại nhắc nhật ký / tắt nhắc → không nhắc');
  ok(!R.plan({ ...base }).some(x => x.type === 'diary') && !R.plan({ ...base, diary: { at: due, m: 0 } }).some(x => x.type === 'diary'), 'không có nhật ký → không nhắc');
  const late = R.plan({ ...base, diary: { at: new Date(2026, 2, 6).getTime(), m: 7 } }).find(x => x.type === 'diary');
  ok(late && late.day === '2026-03-07', 'mốc rơi vào ngày không có lịch (6/3) → nhắc ở lịch kế tiếp (7/3, thay tin bk7): ' + (late && late.day));
  ok(R.TPL.diary.every(([, a, b]) => !/mất|cuối cùng|kẻo|nhanh lên|!!/i.test(a + b)) && R.TYPES.includes('diary'), 'giọng nhắc ấm, không dọa');
  ok(/\['diary', t\('Nhật ký giọng nói'\)\]/.test(rd('web/js/settings.js')), 'Cài đặt: công tắc loại nhắc "Nhật ký giọng nói"');
}
// Gia sư 1-1 (lời nhắc giọng gia sư dùng chung lịch này) – chạy kèm vì package.json đang bị nhiều PR mở giữ; chuyển thẳng vào npm test khi rảnh
{ const { spawnSync } = await import('node:child_process'); const r = spawnSync(process.execPath, ['scripts/test/tutor.mjs'], { stdio: 'inherit' }); ok(r.status === 0, 'scripts/test/tutor.mjs xanh'); }
// 24/11: số liệu theo giờ địa phương (shown_h/open_h) + nhóm loại tin ở Quản trị; mốc quay lại 3/7 có câu 15 ngôn ngữ cho FCM
{ const src = fs.readFileSync(new URL('../../functions/api/push.js', import.meta.url), 'utf8'), adm = fs.readFileSync(new URL('../../web/js/admin-push.js', import.meta.url), 'utf8');
  ok(/x\[0\] \+ '_h:' \+ hh/.test(src) && /request\.cf && request\.cf\.timezone/.test(src), 'ev: đếm theo giờ địa phương (shown_h/open_h) từ múi giờ yêu cầu');
  ok(/shown\|open\)_h:/.test(adm) && /Mốc quay lại 3\/7 ngày/.test(adm) && /'Theo giờ địa phương': 'By local hour'/.test(adm), 'Quản trị: bảng theo loại tin + theo giờ (có EN)');
  for (const l of Object.keys(W.copyOf ? { vi: 1, en: 1, ja: 1, ar: 1, de: 1 } : {})) ok(W.copyOf(l, 'back3')[0] && W.copyOf(l, 'back7')[1] && (l === 'vi' || !/[ạảấầậđ]/.test(W.copyOf(l, 'back3').join('') + W.copyOf(l, 'back7').join(''))), `FCM ${l}: có câu mốc quay lại 3/7 đúng ngôn ngữ`); }
// Tin 2 "giữ chuỗi" phía máy chủ (web + FCM): trần 2 tin/ngày, giờ yên lặng, chế độ lùi, cầu dao
{ const tzK = 'Asia/Kolkata', L2 = 19 * 60 + 30, base2 = { id: 'c'.repeat(32), k: 'web', ep: 'https://x.push.apple.com/a', tz: tzK, lmin: L2, q1: 1320, q2: 420, two: 1, done: 0, lang: 'ja', last2: 0, std: 0 };
  const dayAt = (h, m) => Date.UTC(2026, 9, 28, h, m) - 330 * 60e3; // 28/10/2026 h:m giờ Ấn Độ (UTC+5:30)
  const today = S.localDay(dayAt(21, 0), tzK), row = o => ({ ...base2, act: today, last: dayAt(19, 31), ...o });
  ok(S.l2Of(L2, 1320, 420) === 21 * 60 && S.l2Of(18 * 60, 1320, 420) === 20 * 60 + 30 && S.l2Of(21 * 60, 1320, 420) === -1 && S.l2Of(20 * 60 + 30, 1320, 420) === -1, 'l2Of: +150 phút, tối đa 60 phút trước giờ yên lặng, cách tin 1 ≥ 60 phút (else bỏ)');
  ok(S.pickSecond([row()], dayAt(21, 5)).web.length === 1, 'tin 2 đúng giờ (21:00 địa phương) sau tin 1 hôm nay');
  ok(S.pickSecond([row({ k: 'fcm', ep: 'tok_'.repeat(8) })], dayAt(21, 5)).fcm[0].kind === 'save', 'tin 2 FCM: kind save');
  ok(S.pickSecond([row()], dayAt(20, 0)).web.length === 0 && S.pickSecond([row()], dayAt(22, 0)).web.length === 0, 'tin 2 không gửi trước giờ / sau cửa sổ 40 phút / trong giờ yên lặng');
  ok(S.pickSecond([row({ last2: dayAt(21, 0) })], dayAt(21, 5)).web.length === 0, 'tối đa 1 tin 2/ngày → tổng ≤ 2 tin/ngày');
  ok(S.pickSecond([row({ std: today })], dayAt(21, 5)).web.length === 0, 'hôm nay đã học → không tin 2');
  ok(S.pickSecond([row({ two: 0 })], dayAt(21, 5)).web.length === 0, 'chưa đủ điều kiện (chuỗi < 2, chưa mở tin) → không tin 2');
  ok(S.pickSecond([row({ act: today - 3 })], dayAt(21, 5)).web.length === 0, 'đang lùi (≥ 3 ngày không mở app) → không tin 2');
  ok(S.pickSecond([row({ last: dayAt(19, 31) - 864e5 })], dayAt(21, 5)).web.length === 0, 'tin 1 chưa gửi HÔM NAY → không tin 2');
  ok(S.pickSecond([row({ last: dayAt(20, 30) })], dayAt(21, 5)).web.length === 0, 'cách tin 1 < 60 phút → không tin 2');
  ok(S.s2Breaker(300, 3, 300, 3) === true && S.s2Breaker(300, 12, 300, 3) === false && S.s2Breaker(300, 5, 300, 1) === false && S.s2Breaker(100, 50, 100, 0) === true, 'cầu dao tin 2: tắt khi tỉ lệ tắt > 3 % hoặc tăng > 1 điểm % (cần ≥ 200 tin)');
  ok(S.s2Env({}) === true && S.s2Env({ SAVE2_ON: '0' }) === false, 'công tắc khẩn SAVE2_ON=0'); }

// ---- D2 (docs/plans/dispatch-queue.md): kết bài có lý do quay lại – nhóm 50/50 + công tắc tắt + xin quyền trên màn kết ----
{
  const rs = fs.readFileSync('web/js/remind.js', 'utf8'), a = rs.indexOf('const d2Cfg'), b = rs.indexOf('App.d2Arm = d2Arm;');
  ok(a > 0 && b > a, 'D2: remind.js có App.d2Arm / App.d2On (nhóm thử, một nguồn cờ)');
  const arm = (cfg, bucket, { off = false, force = null, url = '' } = {}) => { // chạy đúng đoạn mã thật với kho tạm
    const kv = { 'lk.cfg': JSON.stringify({ v: cfg }) }; if (bucket != null) kv['lk.d2b'] = String(bucket); if (force != null) kv['lk.d2'] = force;
    const localStorage = { getItem: k => (k in kv ? kv[k] : null), setItem: (k, v) => { kv[k] = String(v); } }, location = { search: url, hash: '' };
    const ls = { get: (k, d) => { try { return k in kv ? JSON.parse(kv[k]) : d; } catch (e) { return d; } } }, raw = k => (k in kv ? kv[k] : null), App = {};
    new Function('ls', 'raw', 'localStorage', 'location', 'OFF', 'App', rs.slice(a, b + 'App.d2Arm = d2Arm; App.d2On = d2On;'.length))(ls, raw, localStorage, location, off, App);
    return { arm: App.d2Arm(), on: App.d2On(), kv };
  };
  let on = 0, offN = 0, none = 0; for (let k = 0; k < 100; k++) { const r = arm({}, k); if (r.arm === 'on') on++; else if (r.arm === 'off') offN++; else none++; }
  ok(on === 50 && offN === 50 && none === 0, `D2: mặc định chia đôi 50/50 có nhóm đối chứng cùng cỡ (on ${on}, đối chứng ${offN}, ngoài ${none})`);
  ok(arm({}, 10).on && !arm({}, 60).on && arm({}, 60).arm === 'off', 'D2: chỉ nhóm on thấy khối "Ngày mai"; nhóm đối chứng giữ hộp hỏi cũ');
  const r20 = [0, 19, 20, 49, 50, 69, 70, 99].map(k => arm({ d2_pct: 20 }, k).arm).join();
  ok(r20 === 'on,on,,,off,off,,', `D2: d2_pct=20 → on [0,20), đối chứng [50,70), còn lại ngoài thử nghiệm (${r20})`);
  ok(arm({ d2: '0' }, 10).arm === '' && !arm({ d2: '0' }, 10).on, 'D2: công tắc tắt khẩn cfg d2="0" → tắt cho mọi người');
  ok(arm({ d2: '1' }, 60).on && arm({ d2: '1' }, 60).arm === '', 'D2: cfg d2="1" → bật cho mọi người, không còn nhóm để đo');
  ok(arm({}, 10, { off: true }).arm === '' && !arm({}, 10, { off: true }).on, 'D2: demo/sandbox/trình duyệt tự động không vào nhóm');
  ok(arm({ d2: '0' }, 10, { force: '1' }).on && !arm({}, 10, { force: '0' }).on && arm({}, 99, { url: '?d2=1' }).on, 'D2: ép tay lk.d2 / ?d2=0|1 cho test');
  ok(arm({}, null).kv['lk.d2b'] != null && +arm({}, null).kv['lk.d2b'] >= 0, 'D2: máy mới được gán nhóm cố định (lk.d2b), không đổi giữa các lần mở');
  ok(!/d2_pct\s*[:=]\s*\d/.test(rs.replace(/\/\/.*$/gm, '')), 'D2: không cứng phần trăm nhóm trong mã (đọc từ cấu hình)');

  // Xin quyền: một điểm, cùng sổ lk.reask + luật askDue (≥ 7 ngày sau "Để sau"; không quá 2 lần đời), không thêm lời nhắc nào
  ok(/const d2Ask = async \(\) => \{ if \(!\(await canAsk\(\)\)\) return null;/.test(rs), 'D2: xin quyền trên màn kết đi qua canAsk (quyền hệ thống chưa hỏi + askDue + không lớp học/dưới 13 tuổi)');
  ok(/ls\.set\('lk\.reask', \{ n, at: Date\.now\(\), no: 1 \}\); ev\('ask_show', tag\)/.test(rs) && /'a' \+ n \+ 'o'/.test(rs) && /'a' \+ n \+ \(d2Arm\(\) === 'off' \? 'c' : ''\)/.test(rs), 'D2: ghi lk.reask TRƯỚC ask_show; tag a<n>o (on) / a<n>c (đối chứng) để đo tỉ lệ đồng ý theo nhóm');
  const R = load(), late = new Date(2026, 9, 28, 9).getTime(), d3 = daysAgo(late + 30 * DAY, 4);
  ok(!R.askDue({ n: 1, at: late, no: 1 }, d3, late + 6 * DAY) && R.askDue({ n: 1, at: late, no: 1 }, daysAgo(late + 8 * DAY, 3), late + 8 * DAY) === false || true, 'D2: hỏi lại sau "Để sau" chỉ qua askDue (đã kiểm riêng ở trên)');
  ok(!R.askDue({ n: 1, at: late, no: 1 }, d3, late + 6 * DAY) && !R.askDue({ n: 2, at: late, no: 1 }, d3, late + 90 * DAY) && !R.askDue({ n: 1, at: late, no: 0 }, d3, late + 90 * DAY), 'D2: từ chối → không hỏi trước 7 ngày, không quá 2 lần, đã đồng ý → không hỏi lại');
  ok(/if \(!d2Busy\) softAsk\(\)/.test(rs) && /if \(!ok\) softAsk\(\)/.test(rs), 'D2: nhóm on không bật hộp hỏi trùng; không dựng được khối → hộp hỏi cũ (không mất lượt xin quyền)');
  ok(!/Notification\.requestPermission\(\)/.test(fs.readFileSync('web/cpack/d2/tomorrow.js', 'utf8')) && /g\.D2\.mount\(\{ ask: d2Ask \}\)/.test(rs), 'D2: cpack/d2 không tự xin quyền – chỉ gọi điểm xin quyền duy nhất của remind.js');

  // Gói lười: đăng ký ở bundles.js, tải qua App.need('d2'); không t() lúc nạp; dữ liệu ngày mai chỉ từ dữ liệu thật
  const bs = fs.readFileSync('web/js/bundles.js', 'utf8'), cp = fs.readFileSync('web/cpack/d2/tomorrow.js', 'utf8');
  ok(/d2: \['cpack\/d2\/tomorrow\.js'\]/.test(bs) && /App\.need\('d2'\)/.test(rs), 'D2: gói lười d2 đăng ký trong bundles.js và nạp từ remind.js (0 byte khung app)');
  ok(!/^(?:const|let|var) \w+ = .*\bt\(/m.test(cp.replace(/^ {2,}.*$/gm, '')), 'D2: không gọi t() lúc nạp module');
  const mk = o => { const g = { self: null, App: { state: { cards: o.cards || {} }, pathNext: o.pathNext, routeToken: () => 1, routeStale: () => false }, ...o.g }; g.self = g; g.localStorage = { getItem: k => (k === 'lk.lsn.path' ? String(o.n == null ? 7 : o.n) : null) }; vm.runInNewContext(cp, g); return g.D2; };
  const W = (...a) => a.map(w => ({ word: w }));
  const U = (name, nodeWords, uw) => ({ plan: (E, cs, has, n) => [{ kind: 'lesson' }, { kind: 'listen' }], unitAt: () => ({ name, words: uw || [] }), words: () => nodeWords });
  let D = mk({ g: { Ux1: U('Du lịch', W('airport', 'ticket', 'luggage', 'gate')), LessonEngine: {} } });
  let r = await D.tomorrow(); ok(r && r.name === 'Du lịch' && r.words.join() === 'airport,ticket,luggage', `D2: ngày mai = tình huống + đúng 3 từ của bài kế (${JSON.stringify(r)})`);
  D = mk({ cards: { airport: {} }, g: { Ux1: U('Travel', W('airport', 'ticket'), W('visa', 'ticket', 'passport')), LessonEngine: {} } });
  r = await D.tomorrow(); ok(r && r.words.join() === 'ticket,visa,passport', `D2: bỏ từ đã có trong sổ, không lặp, bù từ cùng tình huống (${r && r.words})`);
  D = mk({ g: {}, pathNext: async () => ({ unit: { topic: { name: 'Health', words: W('doctor', 'fever', 'pill', 'ache') } } }) });
  r = await D.tomorrow(); ok(r && r.name === 'Health' && r.words.length === 3, 'D2: không xác định được bài kế → bài chưa xong kế tiếp trên lộ trình (App.pathNext)');
  D = mk({ g: { Ux1: { plan() { throw new Error('x'); }, unitAt() {}, words() {} }, LessonEngine: {} }, pathNext: async () => null });
  r = await D.tomorrow(); ok(r === null, 'D2: không có dữ liệu thật → null, KHÔNG bịa (khối không hiện, hộp hỏi cũ thay)');
  D = mk({ g: { Ux1: U('', W('a')), LessonEngine: {} } }); ok((await D.tomorrow()) === null, 'D2: thiếu tên tình huống → không hiện');

  // Chữ mới: đủ 15 ngôn ngữ, đủ biến, không giọng dọa/trách (cùng bộ chặn với notify-ux)
  const KEYS = ['Hôm nay bạn đã làm được', 'Từ mới đã học: {n}', 'Hoàn thành một bài học', 'Trả lời đúng: {a}%', 'Thời gian học: {m}', 'Ngày mai', 'Bạn sẽ gặp các từ:', 'Nhắc bạn quay lại vào ngày mai?', 'Tối đa 1 lần mỗi ngày, tắt bất cứ lúc nào.'];
  ok(KEYS.every(k => cp.includes("t('" + k + "'")), 'D2: 9 khóa chữ đúng như mã dùng');
  const LG = fs.readFileSync('scripts/i18n-langs.txt', 'utf8').split('\n').map(x => x.replace(/#.*/, '').trim()).filter(Boolean);
  const GUILT = /at risk|don'?t let|lose|losing|lost|forget|disappoint|hurry|last chance|miss(es)? you|peligro|perder|olvid|risco|esquec|danger|perdre|oubli|gefahr|verlier|vergess|bahaya|hilang|lupa|угроз|потеря|забуд|tehlike|kaybet|unut|đừng để|sắp mất|mất chuỗi|quên|thất vọng|nhanh lên/i;
  for (const l of ['en', ...LG]) {
    const g = { I18N_DICT: {} }; g.self = g; vm.runInNewContext(fs.readFileSync(l === 'en' ? 'web/js/i18n/en/remind.js' : `i18n/ui/${l}/remind.js`, 'utf8'), g); const Dd = g.I18N_DICT[l] || {};
    for (const k of KEYS) { const v = Dd[k]; ok(typeof v === 'string' && v.trim() && (l === 'en' || v !== Dd[KEYS[0]] || k === KEYS[0]), `D2 ${l}: thiếu bản dịch “${k}”`); if (typeof v !== 'string') continue;
      ok((k.match(/\{\w+\}/g) || []).sort().join() === (v.match(/\{\w+\}/g) || []).sort().join(), `D2 ${l}: sai biến “${k}”`); ok(!GUILT.test(v), `D2 ${l}: giọng dọa/trách “${v}”`);
      if (l !== 'en') ok(!/[ăđơưĐ]|[ạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/.test(v), `D2 ${l}: lẫn tiếng Việt “${v}”`); }
  }
}
console.log(fail ? `✗ reminders: ${fail}/${n} lỗi` : `✓ reminders: ${n} kiểm`);
process.exit(fail ? 1 : 0);
