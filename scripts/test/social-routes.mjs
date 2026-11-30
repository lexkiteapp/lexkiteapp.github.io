// Test bộ chọn đường đăng nhiều nhánh (functions/api/_social_routes.js).
import * as R from '../../functions/api/_social_routes.js';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const now = 1e12, all = { grabcast: true, meta: true, tiktok: true, youtube: true };
ok(R.pickRoute('facebook_page', {}, all, { now }).route === 'grabcast', 'khỏe/chưa đo → đường chính GrabCast');
let st = R.record({}, 'grabcast', { ok: false, code: '500' }, now);
let p = R.pickRoute('facebook_page', st, all, { now: now + 6e4 }); ok(p.route === 'meta' && /^failover:grabcast:red/.test(p.why), 'GrabCast đỏ → Meta');
ok(R.pickRoute('facebook_page', st, { ...all, meta: false }, { now: now + 6e4 }).route === null && R.pickRoute('facebook_page', st, { ...all, meta: false }, { now: now + 6e4 }).why === 'all-down', 'không đường nào dùng được → all-down (không đăng bừa)');
ok(R.pickRoute('tiktok', st, all, { now: now + 6e4 }).route === 'tiktok' && R.pickRoute('youtube', st, all, { now }).route === 'youtube', 'TikTok → tiktok-direct; YouTube luôn ưu tiên trực tiếp');
ok(R.pickRoute('youtube', R.record({}, 'youtube', { ok: false, code: '403' }, now), all, { now: now + 1 }).route === 'grabcast', 'YouTube trực tiếp đỏ → GrabCast');
st = R.record(st, 'grabcast', { ok: true }, now + 2 * 36e5); ok(R.pickRoute('instagram', st, all, { now: now + 2 * 36e5 }).route === 'grabcast', 'hồi phục → quay về GrabCast');
ok(R.pickRoute('facebook_page', R.record({}, 'grabcast', { ok: false }, now), all, { now: now + 7 * 36e5 }).route === 'grabcast', 'kết quả health quá cũ (>6 giờ) → thử lại đường chính');
ok(R.pickRoute('facebook_page', st, all, { mode: 'meta' }).why === 'manual' && R.pickRoute('facebook_page', {}, all, { mode: 'tiktok' }).route === 'grabcast', 'ép tay chỉ nhận đường hợp lệ của nền tảng');
ok(R.pickRoute('threads', {}, all).route === null, 'nền tảng lạ → null');
// since giữ nguyên khi đỏ liên tục; cảnh báo > 30 phút, 1 lần/24 giờ
let r = R.record({}, 'meta', { ok: false, code: '190' }, now); r = R.record(r, 'meta', { ok: false, code: '190' }, now + 20 * 6e4);
ok(r.meta.since === now, 'since = lúc bắt đầu đỏ liên tục');
ok(R.dueAlerts(r, now + 25 * 6e4).alerts.length === 0, 'đỏ 25 phút chưa cảnh báo');
const d = R.dueAlerts(r, now + 31 * 6e4); ok(d.alerts.length === 1 && d.alerts[0].route === 'meta' && d.alerts[0].minutes === 31 && d.alerts[0].code === '190', 'đỏ 31 phút → cảnh báo kèm mã');
ok(R.dueAlerts(d.routes, now + 3 * 36e5).alerts.length === 0 && R.dueAlerts(d.routes, now + 25 * 36e5).alerts.length === 1, 'không báo lại trong 24 giờ, sau đó báo lại');
r = R.record(r, 'meta', { ok: true }, now + 40 * 6e4); ok(R.dueAlerts(r, now + 99 * 6e4).alerts.length === 0 && r.meta.since === 0, 'xanh lại → hết cảnh báo');
console.log(fails ? `✗ social-routes: ${fails}/${n}` : `✓ social-routes: ${n} kiểm`); process.exit(fails ? 1 : 0);
