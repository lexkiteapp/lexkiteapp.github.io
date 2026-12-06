// Meta Pixel + Conversions API web (docs/META-WEB.md) – 0 mạng. Chạy: node scripts/test/meta-web.mjs
import fs from 'node:fs'; import vm from 'node:vm';
import { webBody, handleMw, cleanUrl, GRAPH, WEB_EVENTS } from '../../functions/api/_meta_web.js';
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
const run = async (b, d) => handleMw(b, { env, db: db('123456789012345'), hdr, limited: async () => false, ...d });
{ let got; const f = async (u, o) => { got = { u, o }; return { ok: true }; };
  ok(await run(B, { fetcher: f }) === 'sent' && got.u === GRAPH + '123456789012345/events' && got.o.method === 'POST', 'đủ điều kiện → gửi tới /<pixel>/events');
  ok(JSON.parse(got.o.body).data[0].event_id === B.eid, 'event_id trong thân = event_id client (chống trùng với pixel)'); }
const never = async () => { throw new Error('không được gọi mạng'); };
ok(await run({ ...B, c: 'u' }, { fetcher: never }) === 'skip' && await run({ ...B, c: undefined }, { fetcher: never }) === 'skip', 'không đồng ý (c≠y) → không gửi');
ok(await run({ ...B, ev: 'Purchase' }, { fetcher: never }) === 'skip' && await run({ ...B, eid: 'x' }, { fetcher: never }) === 'skip', 'sự kiện lạ / event_id xấu → bỏ');
ok(await run(B, { fetcher: never, env: {} }) === 'skip', 'thiếu META_CAPI_TOKEN → bỏ');
ok(await run(B, { fetcher: never, db: db(null) }) === 'off' && await run(B, { fetcher: never, db: db('') }) === 'off' && await run(B, { fetcher: never, db: db('abc') }) === 'off', 'cờ meta_pixel trống/sai = tắt khẩn');
ok(await run(B, { fetcher: never, limited: async () => true }) === 'limited', 'giới hạn tần suất');
ok(await run(B, { fetcher: never }) === 'fail', 'lỗi mạng không ném ra ngoài');
// 3) máy khách (vm): không đồng ý = 0 mạng, 0 script, 0 cookie
function client(ls, extra = {}) {
  const calls = { scripts: [], beacons: [], listeners: {} };
  const doc = { cookie: '_fbp=fb.1.1700000000000.1234567890', head: { appendChild: s => { calls.scripts.push(s.src); setTimeout(() => s.onload && s.onload(), 0); } }, createElement: () => ({}) };
  const g = { addEventListener: (t, f) => { calls.listeners[t] = f; }, requestIdleCallback: f => f(), location: { search: '', origin: 'https://lexkite.com', pathname: '/en/', protocol: 'https:' }, ...extra };
  g.self = g;
  vm.runInNewContext(rd('web/js/meta-pixel.js'), { self: g, document: doc, localStorage: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = v; } }, navigator: { sendBeacon: (u, b) => { calls.beacons.push(JSON.parse(b)); return true; }, ...(extra.nav || {}) },
    crypto: { getRandomValues: a => a.fill(7) }, setTimeout: f => f(), location: g.location }, { filename: 'meta-pixel.js' });
  return { g, calls };
}
const CFG = JSON.stringify({ v: { meta_pixel: '123456789012345' } }), tick = () => new Promise(r => setTimeout(r, 5));
for (const [name, ls, extra] of [['chưa chọn', { 'lk.cfg': CFG }, {}], ['tắt', { 'lk.cfg': CFG, 'lk.metaAds': '0' }, {}], ['bé <13', { 'lk.cfg': CFG, 'lk.metaAds': '1', 'lk.u13': '1' }, {}], ['lớp học', { 'lk.cfg': CFG, 'lk.metaAds': '1', 'lk.edu': '1' }, {}],
  ['DNT', { 'lk.cfg': CFG, 'lk.metaAds': '1' }, { nav: { doNotTrack: '1' } }], ['GPC', { 'lk.cfg': CFG, 'lk.metaAds': '1' }, { nav: { globalPrivacyControl: true } }], ['cờ trống', { 'lk.metaAds': '1' }, {}], ['pixel sai dạng', { 'lk.cfg': JSON.stringify({ v: { meta_pixel: 'x"y' } }), 'lk.metaAds': '1' }, {}],
  ['công tắc khẩn', { 'lk.cfg': JSON.stringify({ v: { meta_pixel: '123456789012345', ads_kill: '1' } }), 'lk.metaAds': '1' }, {}]]) {
  const { g, calls } = client({ ...ls }, extra); calls.listeners.load && calls.listeners.load(); calls.listeners['lexkite:signup'] && calls.listeners['lexkite:signup'](); await tick();
  ok(calls.scripts.length === 0 && calls.beacons.length === 0 && !g.fbq, `${name}: không nạp script Meta, không beacon, không fbq`);
}
{ const ls = { 'lk.cfg': CFG, 'lk.metaAds': '1' }, { g, calls } = client(ls); calls.listeners.load(); await tick();
  ok(calls.scripts.length === 1 && calls.scripts[0] === 'https://connect.facebook.net/en_US/fbevents.js', 'đồng ý: nạp đúng fbevents.js');
  ok(calls.beacons.length === 1 && calls.beacons[0].t === 'mw' && calls.beacons[0].ev === 'PageView' && calls.beacons[0].c === 'y' && calls.beacons[0].url === 'https://lexkite.com/en/', 'đồng ý: PageView → beacon mw, URL không query');
  const q = g.fbq.queue.map(a => Array.from(a)); ok(q[0][0] === 'init' && q[0][1] === '123456789012345' && q[0].length === 2, 'fbq init chỉ có mã Pixel (không so khớp nâng cao/PII)');
  ok(q[1][0] === 'track' && q[1][3].eventID === calls.beacons[0].eid, 'Pixel + CAPI cùng event_id (dedup)');
  calls.listeners['lexkite:signup'](); await tick(); ok(calls.beacons.length === 2 && calls.beacons[1].ev === 'CompleteRegistration', 'đăng ký → CompleteRegistration');
  calls.listeners['lexkite:signup'](); await tick(); ok(calls.beacons.length === 2, 'không lặp sự kiện trong cùng ngày');
  calls.listeners['lexkite:first-win'](); await tick(); ok(calls.beacons.length === 3 && calls.beacons[2].ev === 'Lead', 'bài đầu tiên → Lead'); }
// 4) tĩnh: cờ không bí mật, CSP, chính sách, mặc định tắt
ok(WEB_EVENTS.every(x => /^[A-Za-z]+$/.test(x)), 'tên sự kiện chuẩn');
const hd = rd('web/_headers'); ok(/script-src[^;]*connect\.facebook\.net/.test(hd) && /connect-src[^;]*www\.facebook\.com/.test(hd), 'CSP cho phép connect.facebook.net (script) + www.facebook.com (connect)');
for (const l of ['en', 'vi']) { const pv = rd(`content/legal/${l}/privacy.html`); ok(/Meta Pixel/.test(pv) && /_fbp/.test(pv) && /Do Not Track/i.test(pv), `privacy ${l}: khai báo Meta Pixel, cookie _fbp, DNT/GPC`); ok(/IP/.test(pv.slice(pv.indexOf('Meta Pixel'))), `privacy ${l}: mục web nêu rõ gửi IP/user-agent cho Meta`); }
ok(rd('web/js/native.js').includes('js/meta-pixel.js') && !rd('web/app/index.html').includes('meta-pixel') && !/fbq|facebook/.test(rd('web/app/index.html')), 'app nạp meta-pixel.js lười từ native.js (ngoài khung), không nhúng mã Meta trong index.html');
console.log(fails ? `✗ meta-web: ${fails} lỗi / ${n}` : `✓ meta-web: ${n} kiểm tra đạt (đồng ý mới nạp, dedup event_id, không PII, URL sạch, CSP, chính sách)`);
process.exit(fails ? 1 : 0);
