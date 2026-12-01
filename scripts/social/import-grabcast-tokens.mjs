// Nhập token FB Page / IG từ GrabCast vào LexKite KHÔNG cần KEYS_ENC_KEY: giải mã ở máy chạy (SOCIAL_TOKEN_KEY), gửi từng token qua HTTPS (ký HMAC LEXKITE_DRIVE_CLI_KEY) tới
// POST /api/social-auto op import-token – máy chủ tự mã hóa bằng KEYS_ENC_KEY của nó vào D1 soc_tokens. Không in token/khóa; chỉ in kênh + last4. TikTok bỏ qua (refresh token xoay).
// Dùng: SOCIAL_TOKEN_KEY=<khóa GrabCast> node scripts/social/import-grabcast-tokens.mjs --in accounts.json   (accounts.json = hàng social_accounts, xem migrate-grabcast-tokens.mjs)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
import { parseKey, gcDecrypt } from './migrate-grabcast-tokens.mjs';
const BASE = String(process.env.LEXKITE_API_BASE || 'https://lexkite.com').replace(/\/+$/, '');
const key = process.env.LEXKITE_DRIVE_CLI_KEY || (() => { try { return fs.readFileSync(path.join(os.homedir(), '.config/lexkite/drive-cli-key'), 'utf8').trim(); } catch { return ''; } })();
const sign = text => { const ts = String(Math.floor(Date.now() / 1000)); return { 'X-Drive-Ts': ts, 'X-Drive-Sig': crypto.createHmac('sha256', key).update(ts + '.' + crypto.createHash('sha256').update(text).digest('hex')).digest('hex') }; };
const A = process.argv, inF = A.includes('--in') ? A[A.indexOf('--in') + 1] : '';
if (!inF || !process.env.SOCIAL_TOKEN_KEY || !key) { console.error('thiếu --in / SOCIAL_TOKEN_KEY / LEXKITE_DRIVE_CLI_KEY (~/.config/lexkite/drive-cli-key)'); process.exit(2); }
const gcKey = parseKey(process.env.SOCIAL_TOKEN_KEY), rows = JSON.parse(fs.readFileSync(inF, 'utf8')); let done = 0, bad = 0;
for (const r of rows) {
  if (!['facebook_page', 'instagram'].includes(r.platform) || (r.status && r.status !== 'active')) { console.log(`bỏ qua ${r.platform}-${r.id}: ${r.platform === 'tiktok' ? 'tiktok' : r.status || 'nền tảng'}`); continue; }
  const ch = `gc-${r.platform}-${r.id}`; let tok;
  try { tok = await gcDecrypt(r.token_enc, gcKey, `${r.user_id}|${r.platform}|${r.external_id}`); } catch { console.log(`✗ ${ch}: giải mã lỗi`); bad++; continue; }
  const text = JSON.stringify({ op: 'import-token', channel_id: ch, target_id: String(r.external_id), token: tok });
  let res = null; for (let i = 0; i < 3 && !(res && res.ok); i++) { try { res = await fetch(BASE + '/api/social-auto', { method: 'POST', headers: { 'Content-Type': 'application/json', ...sign(text) }, body: text, signal: AbortSignal.timeout(60e3) }); } catch { res = null; } if (!res || res.status >= 500 || res.status === 429) await new Promise(s => setTimeout(s, 3000 * (i + 1))); else break; }
  const j = res ? await res.json().catch(() => ({})) : {};
  if (res && res.ok && j.ok) { done++; console.log(`✓ ${ch} (${j.kind}) …${j.last4}`); } else { bad++; console.log(`✗ ${ch}: ${res ? res.status : 'mạng'} ${j.error || ''}`); }
}
console.log(`nhập ${done}/${done + bad} kênh`); process.exit(bad ? 1 : 0);
