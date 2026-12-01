// Nhập token FB/IG đã giải mã từ GrabCast (op import-token, CI ký HMAC): máy chủ mã hóa bằng KEYS_ENC_KEY CỦA NÓ → người chạy không cần giữ khóa này;
// round-trip với tokenOf (đường đăng Meta đọc lại đúng), không token bản rõ trong D1, từ chối kênh/loại/token sai, TikTok không qua đường này.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const sql = new DatabaseSync(':memory:');
const DB = { prepare(q) { const st = { q, args: [], bind(...a) { return { ...st, args: a }; },
  async run() { if (/^\s*(SELECT|WITH)/i.test(q)) return { results: sql.prepare(q).all(...this.args) }; const i = sql.prepare(q).run(...this.args); return { results: [], meta: { changes: Number(i.changes) } }; },
  async all() { return /^\s*(SELECT|WITH)/i.test(q) ? { results: sql.prepare(q).all(...this.args) } : (sql.prepare(q).run(...this.args), { results: [] }); },
  async first() { return sql.prepare(q).get(...this.args) || null; } }; return st; }, async batch(l) { const o = []; for (const x of l) o.push(await x.run()); return o; } };
const A = await import(new URL('../../functions/api/_social_auto.js', import.meta.url)), T = await import(new URL('../../functions/api/_meta_tokens.js', import.meta.url));
const ENV = { DB, KEYS_ENC_KEY: Buffer.alloc(32, 9).toString('base64') }, TOK = 'EAAB' + 'p'.repeat(80), TOKI = 'EAAB' + 'q'.repeat(80);
await A.setupLock(DB, ENV);
const code = async b => { try { await T.importToken(ENV, DB, b); return 0; } catch (e) { return e.status; } };
const r1 = await T.importToken(ENV, DB, { channel_id: 'gc-facebook_page-2', target_id: '1360001063870830', token: TOK });
ok(r1.kind === 'fb' && r1.last4 === TOK.slice(-4) && !JSON.stringify(r1).includes(TOK), 'FB Page: lưu kind fb, trả về chỉ last4');
const r2 = await T.importToken(ENV, DB, { channel_id: 'gc-instagram-3', target_id: '17841400000000000', token: TOKI });
ok(r2.kind === 'igfb', 'IG: kind igfb (đăng qua Page token, graph.facebook.com, không refresh)');
const row = sql.prepare('SELECT * FROM soc_tokens WHERE channel_id = ?').get('gc-facebook_page-2');
ok(row && /^v1\./.test(row.enc) && !row.enc.includes(TOK) && row.expires_at === 0 && row.status === 'ok' && row.target_id === '1360001063870830', 'D1: bản mã v1 (AES-GCM, khóa của máy chủ), không có bản rõ');
ok(!JSON.stringify(sql.prepare('SELECT * FROM soc_tokens').all()).includes('ppppppp') && await T.tokenOf(ENV, DB, { channel_id: 'gc-facebook_page-2', src: 'd1' }) === TOK && await T.tokenOf(ENV, DB, { channel_id: 'gc-instagram-3', src: 'd1' }) === TOKI, 'tokenOf giải mã lại đúng (đường đăng Meta đọc được)');
await T.importToken(ENV, DB, { channel_id: 'gc-facebook_page-2', target_id: '1360001063870830', token: TOK.slice(0, -1) + 'Z' });
ok(sql.prepare('SELECT COUNT(*) AS c FROM soc_tokens').get().c === 2 && sql.prepare('SELECT last4 FROM soc_tokens WHERE channel_id = ?').get('gc-facebook_page-2').last4.endsWith('Z'), 'nhập lại cùng kênh = ghi đè (idempotent), không tạo dòng thứ hai');
ok(await code({ channel_id: 'gc-tiktok-5', target_id: '1', token: TOK }) === 400 && await code({ channel_id: 'gc-youtube-1', target_id: '1', token: TOK }) === 400 && await code({ channel_id: 'x', target_id: '1', token: TOK }) === 400, 'TikTok/YouTube/kênh sai không qua đường nhập (400)');
ok(await code({ channel_id: 'gc-facebook_page-9', target_id: '1', token: 'short' }) === 400 && await code({ channel_id: 'gc-facebook_page-9', target_id: '1', token: 'a b'.repeat(10) }) === 400 && await code({ channel_id: 'gc-facebook_page-9', target_id: 'bad id', token: TOK }) === 400, 'token ngắn / có khoảng trắng / target_id sai → 400');
let c412 = 0; try { await T.importToken({ DB }, DB, { channel_id: 'gc-facebook_page-9', target_id: '1360001063870830', token: TOK }); } catch (e) { c412 = e.status; } ok(c412 === 412, 'thiếu KEYS_ENC_KEY → 412 (không lưu bản rõ)');
const api = fs.readFileSync(new URL('../../functions/api/social-auto.js', import.meta.url), 'utf8');
ok(api.indexOf("b.op === 'import-token'") > api.indexOf('cliVerify(env, request, text)') && api.indexOf("b.op === 'import-token'") < api.indexOf("limit('socauto:'") && /socimp:/.test(api), 'op import-token: sau xác thực HMAC, giới hạn riêng (không dính 6 lượt/10 phút của run)');
console.log(fails ? `social-import-token: ${fails}/${n} lỗi` : `social-import-token OK (${n} kiểm)`); process.exit(fails ? 1 : 0);
