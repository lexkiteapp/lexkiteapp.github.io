// Thử lại có backoff cho cuộc gọi GrabCast (dùng chung publish-grabcast.mjs + test). Thuần, không I/O.
// 429/5xx/lỗi mạng → thử lại (mũ 2→4→8→16→32 s, nhiễu ±20 %, tôn trọng Retry-After, tối đa 65 s). 503 db_budget_guard (Neon hết quota, hồi 00:00Z) → DỪNG, không dồn gọi.
// 4xx khác (401/403/409/422…) → không thử lại (lỗi nội dung/khóa). POST /posts có Idempotency-Key nên thử lại không tạo bài đôi.
export const MAX_TRIES = 5, CAP_MS = 65e3;
/** 503 do ngân sách DB: mã nằm trong JSON (error / error.code / code) hoặc chữ thô. */
export const isBudgetStop = (status, body) => status === 503 && /db_budget/i.test(typeof body === 'string' ? body : JSON.stringify(body || {}));
/** Mốc hồi ngân sách: 00:00Z kế tiếp. */
export const budgetResetAt = (now = Date.now()) => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1); };
/** → 'ok' | 'retry' | 'budget' | 'fatal' */
export function classify(status, body) {
  if (status >= 200 && status < 300) return 'ok';
  if (isBudgetStop(status, body)) return 'budget';
  if (status === 429 || status === 408 || status >= 500 || status === 0) return 'retry';
  return 'fatal';
}
/** Chờ trước lần thử thứ attempt+1 (attempt từ 0). rand ∈ [0,1) tiêm vào để test. */
export const backoffMs = (attempt, retryAfterS = 0, rand = Math.random()) => Math.min(CAP_MS, Math.max(retryAfterS > 0 ? retryAfterS * 1000 : 0, 2000 * 2 ** attempt * (0.8 + 0.4 * rand)));
