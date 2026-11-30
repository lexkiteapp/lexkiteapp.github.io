// Test client TikTok Content Posting API (functions/api/_tiktok.js): phân loại lỗi, health rẻ (creator_info), init PULL_FROM_URL + chống trùng publish_id, status, refresh token, token không lọt ra kết quả.
import * as T from '../../functions/api/_tiktok.js';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const TOK = 'act.' + 'x'.repeat(40), RT = 'rft.' + 'y'.repeat(40), SEC = 's'.repeat(32);
const calls = [];
const mk = routes => async (url, o) => { const p = new URL(url).pathname; calls.push({ p, auth: o.headers.Authorization, body: o.body }); const r = routes[p]; if (!r) return new Response('{}', { status: 404 }); const x = typeof r === 'function' ? r(o) : r; return new Response(JSON.stringify(x.body), { status: x.status || 200 }); };
const okE = { code: 'ok', message: '', log_id: 'L' };

// 1) phân loại lỗi
ok(T.ttKind('access_token_invalid', 401) === 'token' && T.ttKind('', 403) === 'token' && T.ttKind('rate_limit_exceeded', 429) === 'rate', 'token/rate');
ok(T.ttKind('spam_risk_too_many_posts', 403) === 'spam' && T.ttKind('url_ownership_unverified', 403) === 'domain' && T.ttKind('', 500) === 'down' && T.ttKind('duration_check_failed', 400) === 'content', 'spam/domain/down/content');
ok(T.ttKind('unaudited_client_can_only_post_to_private_accounts', 403) === 'perm', 'chưa audit → perm');

// 2) health
{
  const tc = T.ttClient({ token: TOK, fetcher: mk({ '/v2/post/publish/creator_info/query/': { body: { data: { privacy_level_options: ['PUBLIC_TO_EVERYONE', 'SELF_ONLY'], max_video_post_duration_sec: 600, creator_username: 'lexkite' }, error: okE } } }) });
  const h = await T.ttHealth(tc); ok(h.ok && h.privacy.includes('PUBLIC_TO_EVERYONE') && h.max_sec === 600 && calls.at(-1).auth === 'Bearer ' + TOK, 'health ok + Bearer');
  const bad = await T.ttHealth(T.ttClient({ token: TOK, fetcher: mk({ '/v2/post/publish/creator_info/query/': { status: 401, body: { error: { code: 'access_token_invalid', message: 'bad ' + TOK } } } }) }));
  ok(!bad.ok && bad.kind === 'token' && bad.code === 'access_token_invalid' && !JSON.stringify(bad).includes(TOK), 'health: token chết → kind=token, không lộ token');
  const e200 = await T.ttHealth(T.ttClient({ token: TOK, fetcher: mk({ '/v2/post/publish/creator_info/query/': { status: 200, body: { error: { code: 'scope_not_authorized', message: 'x' } } } }) }));
  ok(!e200.ok && e200.kind === 'token', 'HTTP 200 nhưng error.code ≠ ok vẫn là lỗi');
  const down = await T.ttHealth(T.ttClient({ token: TOK, fetcher: async () => { throw new Error('net'); } })); ok(!down.ok && down.kind === 'down', 'mất mạng → down');
}
// 3) đăng + chống trùng
{
  let inits = 0, saved = '';
  const tc = T.ttClient({ token: TOK, fetcher: mk({ '/v2/post/publish/video/init/': () => { inits++; return { body: { data: { publish_id: 'v_pub_url~v2.123' }, error: okE } }; } }) });
  const r = await T.ttPost(tc, { video_url: 'https://lexkite.com/v.mp4', title: 'a'.repeat(3000), onInit: id => { saved = id; } });
  const sent = JSON.parse(calls.at(-1).body);
  ok(r.publish_id === 'v_pub_url~v2.123' && saved === r.publish_id && sent.source_info.source === 'PULL_FROM_URL' && sent.post_info.title.length === 2200 && sent.post_info.privacy_level === 'PUBLIC_TO_EVERYONE', 'init: publish_id + onInit + cắt tiêu đề 2200');
  const again = await T.ttPost(tc, { video_url: 'https://lexkite.com/v.mp4', publish_id: saved }); ok(inits === 1 && again.publish_id === saved, 'có publish_id → KHÔNG init lần nữa (idempotent)');
  let err; try { await T.ttPost(tc, { video_url: 'http://x/v.mp4' }); } catch (e) { err = e; } ok(err && err.tiktok && err.kind === 'content' && inits === 1, 'URL không https bị chặn trước khi gọi');
  err = null; try { await T.ttPost(T.ttClient({ token: TOK, fetcher: mk({ '/v2/post/publish/video/init/': { status: 403, body: { error: { code: 'url_ownership_unverified', message: 'm' } } } }) }), { video_url: 'https://lexkite.com/v.mp4' }); } catch (e) { err = e; }
  ok(err && err.kind === 'domain' && err.step === 'init' && err.code === 'url_ownership_unverified', 'lỗi init mang kind/code/step');
}
// 4) status
{
  const st = b => T.ttStatus(T.ttClient({ token: TOK, fetcher: mk({ '/v2/post/publish/status/fetch/': { body: { data: b, error: okE } } }) }), 'p1');
  const a = await st({ status: 'PUBLISH_COMPLETE', publicaly_available_post_id: [7345] }); ok(a.done && a.post_id === '7345', 'PUBLISH_COMPLETE → post_id');
  const b = await st({ status: 'FAILED', fail_reason: 'video_pull_failed' }); ok(b.failed && b.reason === 'video_pull_failed', 'FAILED + lý do');
  const c = await st({ status: 'PROCESSING_DOWNLOAD' }); ok(!c.done && !c.failed, 'đang xử lý → chờ');
  const d = await st({ status: 'SEND_TO_USER_INBOX' }); ok(d.inbox && !d.done, 'vào hộp thư (chưa công khai)');
}
// 5) refresh
{
  let body = ''; const f = mk({ '/v2/oauth/token/': o => { body = o.body; return { body: { access_token: 'new.' + 'a'.repeat(40), refresh_token: 'nrf.' + 'b'.repeat(40), expires_in: 86400, refresh_expires_in: 31536000 } }; } });
  const r = await T.ttRefresh({ TIKTOK_CLIENT_KEY: 'ck', TIKTOK_CLIENT_SECRET: SEC }, RT, { fetcher: f, now: 1000 });
  ok(r.access.startsWith('new.') && r.expires_at === 1000 + 86400e3 && /grant_type=refresh_token/.test(body) && body.includes('refresh_token=' + RT), 'refresh: token mới + hạn');
  let e; try { await T.ttRefresh({}, RT, { fetcher: f }); } catch (x) { e = x; } ok(e && e.code === 'no-app-secret' && e.kind === 'token', 'thiếu secret app → báo rõ, không gọi');
  e = null; try { await T.ttRefresh({ TIKTOK_CLIENT_KEY: 'ck', TIKTOK_CLIENT_SECRET: SEC }, RT, { fetcher: mk({ '/v2/oauth/token/': { status: 400, body: { error: 'invalid_grant', error_description: 'bad ' + SEC } } }) }); } catch (x) { e = x; }
  ok(e && e.kind === 'token' && !String(e.message + JSON.stringify(e)).includes(SEC), 'refresh lỗi: kind=token, secret không lọt');
}

// 6) kho token D1 (soc_tokens, mã hóa) – kênh gc-tiktok-… tách khỏi danh sách kênh Meta
{
  const { DatabaseSync } = await import('node:sqlite'); const sql = new DatabaseSync(':memory:');
  sql.exec("CREATE TABLE soc_tokens (channel_id TEXT PRIMARY KEY, kind TEXT NOT NULL, target_id TEXT NOT NULL, name TEXT, enc TEXT NOT NULL, last4 TEXT, expires_at INTEGER, refreshed_at INTEGER, status TEXT, err TEXT, updated INTEGER); CREATE TABLE dist_ext (channel_id TEXT PRIMARY KEY, platform TEXT, title TEXT); INSERT INTO dist_ext VALUES ('gc-tiktok-9','tiktok','Lexkite'),('gc-instagram-3','instagram','IG');");
  const DB = { prepare(q) { const st = { args: [], bind(...a) { return { ...st, args: a }; }, async run() { sql.prepare(q).run(...this.args); return { results: [] }; }, async all() { return { results: sql.prepare(q).all(...this.args) }; }, async first() { return sql.prepare(q).get(...this.args) || null; } }; return st; } };
  const M = await import('../../functions/api/_meta_tokens.js'); const ENV = { KEYS_ENC_KEY: Buffer.alloc(32, 7).toString('base64'), TIKTOK_CLIENT_KEY: 'ck', TIKTOK_CLIENT_SECRET: SEC };
  const hf = mk({ '/v2/post/publish/creator_info/query/': { body: { data: { privacy_level_options: ['PUBLIC_TO_EVERYONE'], creator_username: 'lexkite' }, error: okE } },
    '/v2/oauth/token/': { body: { access_token: 'new.' + 'a'.repeat(40), refresh_token: 'nrf.' + 'b'.repeat(40), expires_in: 86400, refresh_expires_in: 31536000 } } });
  const now = 1e12, r = await M.setTiktokToken(ENV, DB, { channel_id: 'gc-tiktok-9', access: TOK, refresh: RT }, { fetcher: hf, now });
  ok(r.kind === 'tt' && r.name === 'lexkite' && r.last4 === TOK.slice(-4) && !JSON.stringify(r).includes(TOK), 'setTiktokToken: kiểm creator_info rồi lưu, không trả token');
  const raw = sql.prepare('SELECT enc FROM soc_tokens').get().enc; ok(!raw.includes(TOK) && !raw.includes(RT), 'token mã hóa trong D1 (không còn bản rõ)');
  const tt = await M.tiktokChannels(DB); ok(tt.length === 1 && tt[0].channel_id === 'gc-tiktok-9', 'tiktokChannels thấy kênh');
  const mc = await M.metaChannels(ENV, DB, {}); ok(!mc.list.some(x => x.channel_id === 'gc-tiktok-9'), 'metaChannels KHÔNG lẫn kênh TikTok (không đổi đường FB/IG)');
  const t = await M.tiktokTokenOf(ENV, DB, 'gc-tiktok-9'); ok(t && t.a === TOK && t.r === RT, 'giải mã lại đúng {a,r}');
  const acc0 = await M.tiktokAccess(ENV, DB, { channel_id: 'gc-tiktok-9', expires_at: now + 20 * 36e5 }, { fetcher: hf, now }); ok(acc0 === TOK, 'còn hạn dài → không refresh');
  const acc1 = await M.tiktokAccess(ENV, DB, { channel_id: 'gc-tiktok-9', expires_at: now + 36e5, target_id: 'lexkite', name: '@lexkite' }, { fetcher: hf, now });
  const t2 = await M.tiktokTokenOf(ENV, DB, 'gc-tiktok-9'); ok(acc1.startsWith('new.') && t2.a === acc1 && t2.r.startsWith('nrf.'), 'sắp hết hạn → refresh + ghi lại D1 (refresh token mới)');
  let e = []; for (const b of [{ channel_id: 'gc-tiktok-x y', access: TOK }, { channel_id: 'gc-instagram-3', access: TOK }, { channel_id: 'gc-tiktok-9', access: 'short' }]) { try { await M.setTiktokToken(ENV, DB, b, { fetcher: hf }); e.push(0); } catch (x) { e.push(x.status); } }
  try { await M.setTiktokToken({ ...ENV, KEYS_ENC_KEY: '' }, DB, { channel_id: 'gc-tiktok-9', access: TOK }, { fetcher: hf }); e.push(0); } catch (x) { e.push(x.status); }
  try { await M.setTiktokToken(ENV, DB, { channel_id: 'gc-tiktok-77', access: TOK }, { fetcher: hf }); e.push(0); } catch (x) { e.push(x.status); }
  try { await M.setTiktokToken(ENV, DB, { channel_id: 'gc-tiktok-9', access: TOK }, { fetcher: mk({ '/v2/post/publish/creator_info/query/': { status: 401, body: { error: { code: 'access_token_invalid' } } } }) }); e.push(0); } catch (x) { e.push(x.status); }
  ok(e.join() === '400,400,400,412,404,422', 'đầu vào sai 400 · thiếu khóa mã hóa 412 · kênh lạ 404 · token chết 422 (' + e.join() + ')');
}
console.log(fails ? `✗ social-tiktok: ${fails}/${n}` : `✓ social-tiktok: ${n} kiểm`); process.exit(fails ? 1 : 0);
