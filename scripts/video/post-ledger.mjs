// Sổ cái bài đăng bền (jsonl, mỗi lần đổi trạng thái 1 dòng): pending → posted | failed. Khóa chống đăng trùng: cùng key đã posted, hoặc pending còn mới (< STALE_MS) → bỏ qua.
// 'posted' CHỈ khi API trả ID bài (chuỗi không rỗng) – không có ID thì ghi failed (không bao giờ nhận là đã đăng). Bật bằng env POST_LEDGER=<file> (CI cache/artifact); không đặt → không làm gì.
import fs from 'node:fs';
export const STALE_MS = 30 * 60e3;
export const read = file => { try { return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; } };
/** Trạng thái mới nhất mỗi key. */
export const latest = rows => { const m = new Map(); for (const r of rows) m.set(r.key, r); return m; };
const append = (file, r) => fs.appendFileSync(file, JSON.stringify(r) + '\n');
/** → { ok:true } đã giữ khóa (ghi pending) | { ok:false, why:'posted'|'pending', post_id? } nếu trùng. */
export function begin(file, key, now = Date.now()) {
  if (!file) return { ok: true };
  const cur = latest(read(file)).get(key);
  if (cur && cur.state === 'posted') return { ok: false, why: 'posted', post_id: cur.post_id };
  if (cur && cur.state === 'pending' && now - cur.at < STALE_MS) return { ok: false, why: 'pending' };
  append(file, { key, state: 'pending', at: now }); return { ok: true };
}
export function finish(file, key, { post_id, code = '' } = {}, now = Date.now()) {
  if (!file) return 'none';
  const id = typeof post_id === 'string' || typeof post_id === 'number' ? String(post_id).trim() : '';
  const state = id ? 'posted' : 'failed';
  append(file, { key, state, at: now, ...(id ? { post_id: id } : { code: String(code || 'no-post-id').slice(0, 60) }) }); return state;
}
