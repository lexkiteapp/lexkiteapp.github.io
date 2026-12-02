// CHẶN CỨNG tài khoản Cloudflare TRẢ PHÍ khỏi mọi lời gọi Workers AI (/ai/run). 02/12: hoá đơn $8,28 «Regular Twitch Neurons» (752k neuron flux-2-dev) trên tài khoản chính.
// Không phụ thuộc env (CF_ACCOUNT_1 có thể trống ở workflow khác) – danh sách cố định trong mã; thêm tài khoản trả phí mới vào PAID_ACCOUNTS.
export const PAID_ACCOUNTS = new Set(['e34e14b7ab35eaf2b3d9d84fcce011f7']);
export const isPaidAccount = a => PAID_ACCOUNTS.has(String(a || '').trim().toLowerCase());
/** gọi TRƯỚC mỗi fetch …/accounts/<acct>/ai/run/… – ném lỗi nếu là tài khoản trả phí (không bao giờ in token) */
export function assertFreeAccount(a) { if (isPaidAccount(a)) throw new Error('chặn: tài khoản Cloudflare trả phí không được dùng cho Workers AI (scripts/lib/cf-paid-deny.mjs)'); return a; }
