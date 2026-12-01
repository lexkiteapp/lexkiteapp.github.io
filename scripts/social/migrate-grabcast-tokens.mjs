// Chuyển token FB Page / IG / TikTok từ GrabCast sang D1 soc_tokens của LexKite (docs/DISTRIBUTION.md §6b). Chạy PHÍA MÁY CHỦ (máy owner hoặc CI có cả 2 khóa), KHÔNG qua chat/log:
//   SOCIAL_TOKEN_KEY=<khóa GrabCast> KEYS_ENC_KEY=<khóa LexKite> node scripts/social/migrate-grabcast-tokens.mjs --in accounts.json --out soc_tokens.sql [--tiktok-handoff-confirmed]
//   rồi: wrangler d1 execute <db> --remote --file soc_tokens.sql   (file chỉ chứa BẢN MÃ đã khóa lại bằng KEYS_ENC_KEY; xóa cả hai file sau khi chạy)
// --in = JSON mảng hàng social_accounts GrabCast: { id, user_id, platform, external_id, parent_external_id, token_enc, user_token_enc, token_expires_at, status } (backend/app/social/models.py:66-87).
// Giải mã GrabCast (crypto.py): "v1:" + b64url(nonce12 ‖ ct+tag), AES-256-GCM, AAD = "<user_id>|<platform>|<external_id>". Khóa lại bằng _keys.js encryptKey (AAD "apikey:soctok:<kênh>").
// TikTok XOAY refresh token mỗi lần làm mới ⇒ chỉ MỘT bên được giữ: chỉ chuyển TikTok khi có --tiktok-handoff-confirmed (GrabCast đã ngừng refresh tài khoản đó); mặc định BỎ QUA TikTok.
// Env Pages cần cho refresh: TIKTOK_CLIENT_KEY/TIKTOK_CLIENT_SECRET (app "Digidot") – owner tự đặt; FB/IG Page token không hết hạn nên không cần secret Meta.
import fs from 'node:fs';
import { encryptKey } from '../../functions/api/_keys.js';

export const PLAT = { facebook_page: 'fb', instagram: 'igfb', tiktok: 'tt' };   // igfb = IG qua Page token (graph.facebook.com), không refresh
const b64u = s => Uint8Array.from(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
/** Khóa GrabCast: 32 byte ở dạng hex (64 ký tự) hoặc base64/base64url. */
export function parseKey(v) { const s = String(v || '').trim(); const u = /^[0-9a-fA-F]{64}$/.test(s) ? Uint8Array.from(Buffer.from(s, 'hex')) : b64u(s); if (u.length !== 32) throw new Error('khóa phải 32 byte (hex/base64)'); return u; }
export async function gcDecrypt(blob, keyBytes, aad) {
  const m = /^v1:(.+)$/.exec(String(blob || '')); if (!m) throw new Error('định dạng v1: sai');
  const raw = b64u(m[1]); if (raw.length < 12 + 16) throw new Error('bản mã quá ngắn');
  const k = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12), additionalData: new TextEncoder().encode(aad) }, k, raw.slice(12)));
}
const q = v => v == null ? 'NULL' : typeof v === 'number' ? String(Math.trunc(v)) : "'" + String(v).replace(/'/g, "''") + "'";
const ms = t => { if (t == null || t === '') return 0; const n = typeof t === 'number' ? t : Date.parse(t); return !Number.isFinite(n) ? 0 : n < 1e11 ? n * 1000 : n; };
/** → { sql, done:[{channel_id, kind}], skipped:[{id, why}] } – không bao giờ chứa token bản rõ. */
export async function plan(rows, { gcKey, env, tiktok = false, now = Date.now() }) {
  const done = [], skipped = [], stm = [];
  for (const r of rows) {
    const kind = PLAT[r.platform], id = String(r.id ?? ''), ch = `gc-${r.platform}-${id}`;
    if (!kind) { skipped.push({ id, why: 'platform' }); continue; }
    if (!/^gc-(facebook_page|instagram|tiktok)-[A-Za-z0-9_-]{1,40}$/.test(ch)) { skipped.push({ id, why: 'id' }); continue; }
    if (r.status && r.status !== 'active') { skipped.push({ id, why: 'status:' + r.status }); continue; }
    if (r.platform === 'tiktok' && !tiktok) { skipped.push({ id, why: 'tiktok-handoff-chưa-xác-nhận' }); continue; }
    let access, refresh = '';
    try {
      const aad = `${r.user_id}|${r.platform}|${r.external_id}`;
      access = await gcDecrypt(r.token_enc, gcKey, aad);
      if (r.platform === 'tiktok') refresh = r.user_token_enc ? await gcDecrypt(r.user_token_enc, gcKey, aad) : '';
    } catch (e) { skipped.push({ id, why: 'giải-mã-lỗi' }); continue; }
    if (access.length < 20) { skipped.push({ id, why: 'token-ngắn' }); continue; }
    const payload = r.platform === 'tiktok' ? JSON.stringify({ a: access, r: refresh }) : access;
    const enc = await encryptKey(env, 'soctok:' + ch, payload), exp = r.platform === 'tiktok' ? (ms(r.token_expires_at) || now) : 0;
    stm.push(`INSERT INTO soc_tokens (channel_id, kind, target_id, name, enc, last4, expires_at, refreshed_at, status, err, updated) VALUES (${q(ch)}, ${q(kind)}, ${q(r.external_id)}, NULL, ${q(enc)}, ${q(access.slice(-4))}, ${q(exp)}, ${q(now)}, 'ok', NULL, ${q(now)}) ON CONFLICT(channel_id) DO UPDATE SET kind = excluded.kind, target_id = excluded.target_id, enc = excluded.enc, last4 = excluded.last4, expires_at = excluded.expires_at, refreshed_at = excluded.refreshed_at, status = 'ok', err = NULL, updated = excluded.updated;`);
    done.push({ channel_id: ch, kind });
  }
  return { sql: stm.join('\n') + (stm.length ? '\n' : ''), done, skipped };
}
if (process.argv[1] && /migrate-grabcast-tokens\.mjs$/.test(process.argv[1])) {
  const A = process.argv, arg = n => A.includes(n) ? A[A.indexOf(n) + 1] : '';
  const inF = arg('--in'), outF = arg('--out'); if (!inF || !outF || !process.env.SOCIAL_TOKEN_KEY || !process.env.KEYS_ENC_KEY) { console.error('thiếu --in/--out hoặc SOCIAL_TOKEN_KEY/KEYS_ENC_KEY'); process.exit(2); }
  const r = await plan(JSON.parse(fs.readFileSync(inF, 'utf8')), { gcKey: parseKey(process.env.SOCIAL_TOKEN_KEY), env: { KEYS_ENC_KEY: process.env.KEYS_ENC_KEY }, tiktok: A.includes('--tiktok-handoff-confirmed') });
  fs.writeFileSync(outF, r.sql, { mode: 0o600 });
  console.log(`chuyển ${r.done.length} kênh: ${r.done.map(d => d.channel_id + '(' + d.kind + ')').join(', ')}\nbỏ qua ${r.skipped.length}: ${r.skipped.map(s => s.id + ':' + s.why).join(', ')}`);
  process.exit(r.done.length ? 0 : 1);
}
