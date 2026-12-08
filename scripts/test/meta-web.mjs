// Meta Pixel + Conversions API web (docs/META-WEB.md) – 0 mạng. Chạy: node scripts/test/meta-web.mjs
import fs from 'node:fs'; import vm from 'node:vm';
import { webBody, handleMw, cleanUrl, GRAPH, WEB_EVENTS, _resetFlag } from '../../functions/api/_meta_web.js';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.error('✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');
const B = { ev: 'CompleteRegistration', eid: 'abcdef0123456789abcdef01', c: 'y', fbp: 'fb.1.1700000000000.1234567890', url: 'https://lexkite.com/app/?token=SECRET#x' };
const env = { META_CAPI_TOKEN: 'tok' }, hdr = { ip: '1.2.3.4', ua: 'UA' };
const db = v => ({ prepare: () => ({ first: async () => (v == null ? null : { v }) }) });
// 1) gói CAPI
const p = webBody(B, hdr, { ...env, META_TEST_CODE: 'T1' }, 1700000000999), e = p.data[0];
ok(e.event_name === 'CompleteRegistration' && e.event_id === B.eid && e.action_source === 'website' && e.event_time === 1700000000 && p.test_event_code === 'T1', 'gói: tên/event_id/nguồn/giờ/test code');
ok(e.event_source_url === 'https://lexkite.com/app/', 'URL bị cắt query + fragment (không rò token)');
ok(Object.keys(e.user_data).sort().join() === 'client_ip_address,client_user_agent,fbp', 'user_data chỉ IP + UA + fbp (không email/tên/external_id)');
ok(!/em|ph|fn|ln|external_id/.test(Object.keys(e.user_data).join('|').replace(/client_\w+/g, '')), 'không khóa PII');
ok(cleanUrl('https://evil.com/x') === '' && cleanUrl('nope') === '', 'URL ngoài lexkite.com bị bỏ');
ok(!('fbp' in webBody({ ...B, fbp: 'x<script>' }, hdr, env).data[0].user_data), 'fbp sai dạng bị bỏ');
// 2) cổng máy chủ
const run = async (b, d) => (_resetFlag(), handleMw(b, { env, db: db('123456789012345'), hdr, limited: async () => false, ...d }));
{ let got; const f = async (u, o) => { got = { u, o }; return { ok: true }; };
  ok(await run(B, { fetcher: f }) === 'sent' && got.u === GRAPH + '123456789012345/events' && got.o.method === 'POST', 'đủ điều kiện → gửi tới /<pixel>/events');
  ok(JSON.parse(got.o.body).data[0].event_id === B.eid, 'event_id trong thân = event_id client (chống trùng với pixel)'); }
const never = async () => { throw new Error('không được gọi mạng'); };
ok(await run({ ...B, c: 'u' }, { fetcher: never }) === 'skip' && await run({ ...B, c: undefined }, { fetcher: never }) === 'skip', 'không đồng ý (c lạ/thiếu) → không gửi');
ok(await run({ ...B, ev: 'Purchase' }, { fetcher: never }) === 'skip' && await run({ ...B, eid: 'x' }, { fetcher: never }) === 'skip', 'sự kiện lạ / event_id xấu → bỏ');
ok(await run(B, { fetcher: never, env: {} }) === 'skip', 'thiếu META_CAPI_TOKEN → bỏ');
ok(await run(B, { fetcher: never, db: db(null) }) === 'off' && await run(B, { fetcher: never, db: db('') }) === 'off' && await run(B, { fetcher: never, db: db('abc') }) === 'off', 'cờ meta_pixel trống/sai = tắt khẩn');
ok(await run(B, { fetcher: never, limited: async () => true }) === 'limited', 'giới hạn tần suất');
ok(await run(B, { fetcher: never }) === 'fail', 'lỗi mạng không ném ra ngoài');
// 3) máy khách (vm) – đồng ý theo vùng
function client(ls, { nav = {}, cfg = '123456789012345', lang = 'en' } = {}) {
  const calls = { scripts: [], beacons: [], fetches: [], banner: 0, listeners: {} }; let banner = null;
  const el = () => ({ style: {}, setAttribute() {}, addEventListener() {}, remove() { banner = null; }, set innerHTML(v) { this._h = v; } });
  const doc = { readyState: 'complete', documentElement: { lang }, cookie: '_fbp=fb.1.1700000000000.1234567890', head: { appendChild: s => { calls.scripts.push(s.src); setTimeout(() => s.onload && s.onload(), 0); } },
    body: { appendChild: e => { banner = e; calls.banner++; } }, getElementById: () => banner, createElement: () => el(), dispatchEvent() {} };
  const g = { addEventListener: (t, f) => { calls.listeners[t] = f; }, requestIdleCallback: f => f(), location: { search: '', origin: 'https://lexkite.com', pathname: '/en/', protocol: 'https:' } }; g.self = g;
  const fetchF = async u => { calls.fetches.push(u); if (/^\/packs\/meta\/mp\/[a-z]{2}\.json$/.test(u)) return { ok: true, json: async () => ['q', 'a', 'x', 'p', 'o', 'k'] }; return { ok: true, json: async () => (cfg ? { meta_pixel: cfg } : {}) }; };
  vm.runInNewContext(rd('web/packs/meta/pixel.js'), { self: g, document: doc, fetch: fetchF, Date, JSON, Array, Uint8Array, localStorage: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = v; } },
    navigator: { sendBeacon: (u, b) => { calls.beacons.push(JSON.parse(b)); return true; }, ...nav }, crypto: { getRandomValues: a => a.fill(7) }, setTimeout: f => f(), location: g.location, URL, Event: class {} }, { filename: 'meta-pixel.js' });
  return { g, calls, ls, banner: () => banner };
}
const tick = () => new Promise(r => setTimeout(r, 10)), none = (c, g) => c.scripts.length === 0 && c.beacons.length === 0 && !g.fbq;
{ const { g, calls } = client({}); await tick();
  ok(none(calls, g) && calls.banner === 1, 'chưa chọn (mọi nước): hiện banner, 0 script Meta, 0 beacon, 0 fbq (opt-in)');
  g.LexPixel.choose('1'); await tick();
  ok(calls.scripts.join() === 'https://connect.facebook.net/en_US/fbevents.js' && calls.beacons.length === 1 && calls.beacons[0].c === 'y' && calls.beacons[0].ev === 'PageView' && calls.beacons[0].url === 'https://lexkite.com/en/', 'bấm Cho phép → nạp fbevents + beacon c:y, URL không query');
  const q = g.fbq.queue.map(a => Array.from(a)); ok(q[0][0] === 'init' && q[0][1] === '123456789012345' && q[0].length === 2 && q[1][0] === 'track' && q[1][3].eventID === calls.beacons[0].eid, 'init chỉ có mã Pixel; Pixel + CAPI cùng event_id (dedup)');
  calls.listeners['lexkite:signup'](); await tick(); calls.listeners['lexkite:signup'](); await tick();
  ok(calls.beacons.length === 2 && calls.beacons[1].ev === 'CompleteRegistration', 'đăng ký → CompleteRegistration, không lặp trong ngày');
  calls.listeners['lexkite:first-win'](); await tick(); ok(calls.beacons[2].ev === 'Lead', 'bài đầu tiên → Lead'); }
{ const { g, calls } = client({}); await tick(); g.LexPixel.choose('0'); await tick(); calls.listeners['lexkite:signup'](); await tick(); ok(none(calls, g), 'bấm Từ chối → không bao giờ nạp/gửi'); }
const CFGJ = JSON.stringify({ at: Date.now(), v: { meta_pixel: '123456789012345' } });
for (const [name, ls, o] of [['đã Cho phép nhưng GPC', { 'lk.metaAds': '1' }, { nav: { globalPrivacyControl: true } }], ['đã Cho phép nhưng DNT', { 'lk.metaAds': '1' }, { nav: { doNotTrack: '1' } }],
  ['đã tắt ở Cài đặt', { 'lk.metaAds': '0' }, {}], ['bé <13', { 'lk.u13': '1', 'lk.metaAds': '1' }, {}], ['lớp học', { 'lk.edu': '1', 'lk.metaAds': '1' }, {}], ['cờ trống', { 'lk.metaAds': '1' }, { cfg: '' }],
  ['pixel sai dạng', { 'lk.metaAds': '1' }, { cfg: 'x"y' }], ['webdriver', { 'lk.metaAds': '1' }, { nav: { webdriver: true } }],
  ['công tắc khẩn', { 'lk.metaAds': '1', 'lk.cfg': JSON.stringify({ at: Date.now(), v: { meta_pixel: '123456789012345', ads_kill: '1' } }) }, {}]]) {
  const { g, calls } = client({ ...ls }, o); await tick(); ok(none(calls, g), `${name}: không nạp script Meta, không beacon, không fbq`); }
{ const { calls } = client({ 'lk.metaAds': '0' }); await tick(); ok(calls.fetches.length === 0, 'đã tắt: không gọi cả /api/config'); }
{ const { calls, g } = client({ 'lk.u13': '1' }); await tick(); ok(calls.banner === 0 && none(calls, g), 'bé <13: không hiện banner'); }
// máy chủ chỉ nhận c:'y' (đã bấm Cho phép); mọi giá trị khác bị bỏ, kể cả 'd' cũ
{ const f = async () => ({ ok: true }); const x = (c, country) => (_resetFlag(), handleMw({ ...B, c }, { env, db: db('123456789012345'), hdr, limited: async () => false, fetcher: f, country }));
  ok(await x('d', 'US') === 'skip' && await x('d', 'VN') === 'skip' && await x('', 'DE') === 'skip' && await x(undefined, 'VN') === 'skip', "server: c:'d'/rỗng ở mọi nước → bỏ (không còn 'mặc định bật')");
  ok(await x('y', 'DE') === 'sent' && await x('y', 'VN') === 'sent' && await x('y', undefined) === 'sent', "server: c:'y' (đã bấm Cho phép) ở mọi nước → gửi"); }
// 4) tĩnh: cờ không bí mật, CSP, chính sách, mặc định tắt
ok(WEB_EVENTS.every(x => /^[A-Za-z]+$/.test(x)), 'tên sự kiện chuẩn');
const hd = rd('web/_headers'); ok(/script-src[^;]*connect\.facebook\.net/.test(hd) && /connect-src[^;]*www\.facebook\.com/.test(hd), 'CSP cho phép connect.facebook.net (script) + www.facebook.com (connect)');
for (const l of ['en', 'vi']) { const pv = rd(`content/legal/${l}/privacy.html`); ok(/Meta Pixel/.test(pv) && /_fbp/.test(pv) && /Do Not Track/i.test(pv), `privacy ${l}: khai báo Meta Pixel, cookie _fbp, DNT/GPC`); ok(/IP/.test(pv.slice(pv.indexOf('Meta Pixel'))), `privacy ${l}: mục web nêu rõ gửi IP/user-agent cho Meta`); }
ok(rd('web/js/native.js').includes('packs/meta/pixel.js') && !rd('web/app/index.html').includes('meta-pixel') && !/fbq|facebook/.test(rd('web/app/index.html')), 'app nạp meta-pixel.js lười từ native.js (ngoài khung), không nhúng mã Meta trong index.html');
console.log(fails ? `✗ meta-web: ${fails} lỗi / ${n}` : `✓ meta-web: ${n} kiểm tra đạt (đồng ý mới nạp, dedup event_id, không PII, URL sạch, CSP, chính sách)`);
process.exit(fails ? 1 : 0);
