/* Client TikTok Content Posting API (v2) – đường đăng TRỰC TIẾP cạnh _meta.js (docs/DISTRIBUTION.md §6b). Cùng khuôn: token chỉ gắn vào header ở đây, scrub khỏi nội dung trả về,
 * lỗi ném { tiktok: true, kind, code, step }; kind: token | perm | rate | spam | down | content | domain ('' = lỗi khác).
 * Token lưu ở D1 soc_tokens (mã hóa KEYS_ENC_KEY, _meta_tokens.js) dưới dạng JSON {"a": access, "r": refresh}; refresh cần secret TIKTOK_CLIENT_KEY + TIKTOK_CLIENT_SECRET.
 * Đăng: init PULL_FROM_URL (TikTok tự tải file_url – tên miền/tiền tố phải đã xác minh trong app) → status/fetch tới PUBLISH_COMPLETE; init chỉ chạy khi chưa có publish_id (onInit lưu NGAY → chống trùng). */
export const TT = 'https://open.tiktokapis.com';
const TIMEOUT = 20000;
export const scrubTT = (text, ...toks) => toks.reduce((t, k) => (k && String(k).length >= 20 ? t.split(k).join('***') : t), String(text));

/** Mã lỗi TikTok (error.code) → loại cho cầu dao/cảnh báo. */
export function ttKind(code, status) {
  code = String(code || '');
  if (['access_token_invalid', 'invalid_grant', 'scope_not_authorized', 'scope_permission_missed'].includes(code) || (!code && (status === 401 || status === 403))) return 'token';
  if (['rate_limit_exceeded', 'too_many_requests'].includes(code) || status === 429) return 'rate';
  if (/^spam_risk/.test(code) || code === 'reached_active_user_cap') return 'spam';
  if (['url_ownership_unverified', 'file_format_check_failed', 'unaudited_client_can_only_post_to_private_accounts'].includes(code)) return code === 'url_ownership_unverified' ? 'domain' : 'perm';
  if (['duration_check_failed', 'frame_rate_check_failed', 'picture_size_check_failed', 'video_pull_failed'].includes(code)) return 'content';
  if (status >= 500) return 'down';
  return '';
}
/** → tc(path, body?, { form, token }) → { status, data, code, kind } – POST JSON (hoặc form). onCall(status) đếm lượt gọi. */
export function ttClient({ token = '', fetcher = fetch, onCall = null } = {}) {
  const tok = String(token || '');
  const tc = async (p, body, o = {}) => {
    const url = TT + p, headers = { Accept: 'application/json', ...(tok || o.token ? { Authorization: 'Bearer ' + (o.token || tok) } : {}) };
    let payload;
    if (o.form) { payload = new URLSearchParams(Object.entries(body || {}).filter(([, v]) => v != null && v !== '')).toString(); headers['Content-Type'] = 'application/x-www-form-urlencoded'; }
    else { payload = JSON.stringify(body || {}); headers['Content-Type'] = 'application/json; charset=UTF-8'; }
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), TIMEOUT);
    let st = 502, text = '';
    try { const r = await fetcher(url, { method: 'POST', headers, body: payload, signal: ctl.signal }); st = r.status; text = await r.text(); }
    catch (e) { clearTimeout(timer); if (onCall) onCall(504); return { status: 504, data: { error: { code: 'timeout' } }, code: 'timeout', kind: 'down' }; }
    clearTimeout(timer); if (onCall) onCall(st);
    let data; try { data = JSON.parse(scrubTT(text, tok, o.token, o.scrub)); } catch (e) { data = { error: { code: 'upstream', message: scrubTT(text, tok).slice(0, 200) } }; }
    const er = data && data.error && typeof data.error === 'object' ? data.error : null, bad = st >= 400 || (er && er.code && er.code !== 'ok') || !!data.error_description;
    const code = bad ? String((er && er.code) || data.error || st) : '';
    return { status: bad && st < 400 ? 400 : st, data, code, kind: bad ? ttKind(code, st) : '' };
  };
  tc.tok = () => tok;
  return tc;
}
const fail = (r, step) => Object.assign(new Error('tiktok'), { tiktok: true, kind: r.kind, code: r.code || String(r.status), step });

/** Health-check rẻ: creator_info/query (đọc, không tốn lượt đăng) → { ok, code, kind, privacy[], max_sec }. */
export async function ttHealth(tc, now = Date.now()) {
  const r = await tc('/v2/post/publish/creator_info/query/', {});
  if (r.status >= 400) return { ok: false, code: r.code, kind: r.kind, at: now };
  const d = (r.data && r.data.data) || {};
  return { ok: true, privacy: d.privacy_level_options || [], max_sec: +d.max_video_post_duration_sec || 0, name: d.creator_username || null, at: now };
}
/** Làm mới token: refresh_token → { access, refresh, expires_at, refresh_expires_at }. Cần secret app (client_key/secret). */
export async function ttRefresh(env, refresh, { fetcher = fetch, now = Date.now() } = {}) {
  if (!env.TIKTOK_CLIENT_KEY || !env.TIKTOK_CLIENT_SECRET) throw Object.assign(new Error('tiktok'), { tiktok: true, kind: 'token', code: 'no-app-secret', step: 'refresh' });
  const tc = ttClient({ fetcher });
  const r = await tc('/v2/oauth/token/', { client_key: env.TIKTOK_CLIENT_KEY, client_secret: env.TIKTOK_CLIENT_SECRET, grant_type: 'refresh_token', refresh_token: refresh }, { form: true, scrub: env.TIKTOK_CLIENT_SECRET });
  const d = r.data || {};
  if (r.status >= 400 || !d.access_token) throw fail({ ...r, kind: r.kind || 'token' }, 'refresh');
  return { access: d.access_token, refresh: d.refresh_token || refresh, expires_at: now + (+d.expires_in || 0) * 1000, refresh_expires_at: now + (+d.refresh_expires_in || 0) * 1000 };
}
/** Đăng video: init PULL_FROM_URL → trả { publish_id }. publish_id có sẵn (lượt trước chết giữa chừng) → bỏ qua init. onInit(publish_id) lưu id NGAY. */
export async function ttPost(tc, { video_url, title, privacy = 'PUBLIC_TO_EVERYONE', cover_ms = 0, publish_id = '', onInit = null }) {
  if (publish_id) return { publish_id };
  if (!/^https:\/\//.test(String(video_url || ''))) throw fail({ kind: 'content', code: 'bad-video-url', status: 400 }, 'init');
  const r = await tc('/v2/post/publish/video/init/', {
    post_info: { title: String(title || '').slice(0, 2200), privacy_level: privacy, disable_duet: false, disable_comment: false, disable_stitch: false, ...(cover_ms > 0 ? { video_cover_timestamp_ms: Math.floor(cover_ms) } : {}) },
    source_info: { source: 'PULL_FROM_URL', video_url } });
  const id = String((r.data && r.data.data && r.data.data.publish_id) || '');
  if (r.status >= 400 || !id) throw fail(r, 'init');
  if (onInit) await onInit(id);
  return { publish_id: id };
}
/** Trạng thái: PROCESSING_* (chờ) · PUBLISH_COMPLETE (xong, post_id) · SEND_TO_USER_INBOX (nháp trong hộp thư, chưa công khai) · FAILED (fail_reason). */
export async function ttStatus(tc, publish_id) {
  const r = await tc('/v2/post/publish/status/fetch/', { publish_id: String(publish_id) });
  if (r.status >= 400) throw fail(r, 'status');
  const d = (r.data && r.data.data) || {}, st = String(d.status || '');
  const ids = Array.isArray(d.publicaly_available_post_id) ? d.publicaly_available_post_id : (Array.isArray(d.publicly_available_post_id) ? d.publicly_available_post_id : []);
  return { status: st, done: st === 'PUBLISH_COMPLETE', failed: st === 'FAILED', inbox: st === 'SEND_TO_USER_INBOX', reason: d.fail_reason || '', post_id: ids.length ? String(ids[0]) : '' };
}
