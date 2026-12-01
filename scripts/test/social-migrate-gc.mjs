// Test migration token GrabCast → soc_tokens (scripts/social/migrate-grabcast-tokens.mjs): giải mã đúng AAD, khóa lại KEYS_ENC_KEY, TikTok chỉ khi xác nhận handoff, SQL không chứa token bản rõ, đọc lại được bằng _meta_tokens.
import { DatabaseSync } from 'node:sqlite';
import * as MG from '../social/migrate-grabcast-tokens.mjs';
import * as M from '../../functions/api/_meta_tokens.js';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const GK = crypto.getRandomValues(new Uint8Array(32)), ENV = { KEYS_ENC_KEY: Buffer.alloc(32, 9).toString('base64') };
const b64u = u => Buffer.from(u).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function gcEnc(plain, aad) { const iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', GK, 'AES-GCM', false, ['encrypt']); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(aad) }, k, new TextEncoder().encode(plain))); const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return 'v1:' + b64u(o); }
const PG = 'EAAG' + 'p'.repeat(60), IG = 'EAAG' + 'i'.repeat(60), TA = 'act.' + 'a'.repeat(40), TR = 'rft.' + 'r'.repeat(40);
const row = async (id, platform, ext, tok, extra = {}) => ({ id, user_id: 7, platform, external_id: ext, parent_external_id: null, token_enc: await gcEnc(tok, `7|${platform}|${ext}`), user_token_enc: platform === 'tiktok' ? await gcEnc(TR, `7|${platform}|${ext}`) : null, token_expires_at: null, status: 'active', ...extra });
const rows = [await row(6, 'facebook_page', '111111111', PG), await row(3, 'instagram', '17841400000000', IG), await row(9, 'tiktok', 'open_abc', TA, { token_expires_at: '2026-12-01T00:00:00Z' }),
  await row(8, 'facebook_page', '222222222', PG, { status: 'needs_reauth' }), { ...(await row(5, 'facebook_page', '333', PG)), token_enc: 'v1:AAAA' }, await row(4, 'youtube', 'UCx', PG)];
// khóa sai AAD → giải mã lỗi
try { await MG.gcDecrypt(rows[0].token_enc, GK, '7|facebook_page|WRONG'); ok(false, 'AAD sai phải lỗi'); } catch (e) { ok(true); }
ok(await MG.gcDecrypt(rows[0].token_enc, GK, '7|facebook_page|111111111') === PG, 'giải mã GrabCast đúng AAD');
ok(MG.parseKey(Buffer.from(GK).toString('hex')).length === 32 && MG.parseKey(b64u(GK)).length === 32, 'parseKey hex + base64url');
const a = await MG.plan(rows, { gcKey: GK, env: ENV, now: 1e12 });
ok(a.done.map(d => d.channel_id + ':' + d.kind).join() === 'gc-facebook_page-6:fb,gc-instagram-3:igfb', 'mặc định chỉ FB + IG (TikTok chờ handoff)');
ok(a.skipped.map(s => s.id + ':' + s.why).join() === '9:tiktok-handoff-chưa-xác-nhận,8:status:needs_reauth,5:giải-mã-lỗi,4:platform', 'bỏ qua có lý do: tiktok/status/giải mã/platform');
ok(!a.sql.includes(PG) && !a.sql.includes(IG) && !a.sql.includes(TA), 'SQL không chứa token bản rõ');
const b = await MG.plan(rows, { gcKey: GK, env: ENV, tiktok: true, now: 1e12 }); ok(b.done.some(d => d.channel_id === 'gc-tiktok-9' && d.kind === 'tt') && !b.sql.includes(TR), 'xác nhận handoff → có TikTok, vẫn không lộ refresh token');
// chạy SQL vào D1 giả và đọc lại bằng _meta_tokens
const sql = new DatabaseSync(':memory:');
sql.exec("CREATE TABLE soc_tokens (channel_id TEXT PRIMARY KEY, kind TEXT NOT NULL, target_id TEXT NOT NULL, name TEXT, enc TEXT NOT NULL, last4 TEXT, expires_at INTEGER, refreshed_at INTEGER, status TEXT, err TEXT, updated INTEGER); CREATE TABLE dist_ext (channel_id TEXT PRIMARY KEY, platform TEXT, title TEXT);");
sql.exec(b.sql);
const DB = { prepare(q) { const st = { args: [], bind(...x) { return { ...st, args: x }; }, async run() { sql.prepare(q).run(...this.args); return { results: [] }; }, async all() { return { results: sql.prepare(q).all(...this.args) }; }, async first() { return sql.prepare(q).get(...this.args) || null; } }; return st; } };
ok(await M.tokenOf(ENV, DB, { channel_id: 'gc-facebook_page-6', platform: 'facebook_page' }) === PG, 'tokenOf đọc lại token FB sau migrate');
ok(await M.tokenOf(ENV, DB, { channel_id: 'gc-instagram-3', platform: 'instagram' }) === IG, 'tokenOf đọc lại token IG');
const t = await M.tiktokTokenOf(ENV, DB, 'gc-tiktok-9'); ok(t && t.a === TA && t.r === TR, 'TikTok {a,r} đọc lại đúng');
ok(sql.prepare("SELECT expires_at FROM soc_tokens WHERE channel_id='gc-tiktok-9'").get().expires_at === Date.parse('2026-12-01T00:00:00Z'), 'hạn TikTok từ token_expires_at');
ok(M.igNeedsRefresh({ platform: 'instagram', kind: 'igfb', src: 'd1', expires_at: 0, refreshed_at: 0 }, ENV, 1e12) === false && M.igNeedsRefresh({ platform: 'instagram', kind: 'ig', src: 'd1', expires_at: 0, refreshed_at: 0 }, ENV, 1e12) === true, 'IG qua Page token (igfb) không refresh; IG Login vẫn refresh');
console.log(fails ? `✗ social-migrate-gc: ${fails}/${n}` : `✓ social-migrate-gc: ${n} kiểm`); process.exit(fails ? 1 : 0);
