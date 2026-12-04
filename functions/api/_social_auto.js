/* Autopilot social (chạy nền, máy owner tắt vẫn chạy) – docs/DISTRIBUTION.md §6.
 * Lỗi tạm thời của nền tảng (lỗi nội bộ/5xx/timeout): tự thử lại ≤ 3 lần (backoff 30 phút → 2 giờ → 6 giờ, cùng post_id), chỉ cảnh báo khi vẫn hỏng; spam_risk/validation không bao giờ tự thử lại.
 * Mỗi lượt (cron CI .github/workflows/social-auto.yml → POST /api/social-auto, ký HMAC; hoặc nút "Chạy ngay" trong Quản trị):
 *   1. (≥ sync_h giờ một lần) GET accounts + GET posts → ext_sync + boardSync (trạng thái Scheduled/Published/Failed) → dist_social 'published'.
 *   2. social_due (dist_social theo slot_ms, cửa sổ [now + lead, now + lookahead]) ≤ max_per_run bài, chỉ nền tảng đang bật (mặc định FB + IG).
 *   3. Mỗi bài: pushClip (cache media) → POST posts NHÁP (Idempotency-Key cố định theo clip + kênh) → soc_board 'review' (want_at = slot) → social_ack 'pushed'.
 *      Đủ điều kiện tự duyệt (công tắc auto_approve BẬT + nền tảng đã có ≥ manual_first bài duyệt TAY) → GET bài → dấu băm → schedule(scheduled_at = slot):
 *      GrabCast tự đăng lúc tới giờ. Không đủ → bài nằm ở cột Chờ duyệt, owner duyệt tay (board/approve lên lịch đúng slot).
 * An toàn tải (memory grabcast-budget): ≤ daily_calls lượt GrabCast/ngày (đếm ở D1), không thử lại vòng; 401/403/409/422/429/503/5xx = dừng CẢ lượt + cầu dao ghi D1.
 * D1: chỉ truy vấn theo khóa/chỉ mục (dist_social_slot, soc_board PK/clip/state) – không quét cả bảng. */
import { setupMgr, boardSync, contentHash, pushClip, bodyFor, PLAT, platOf, healthOf, validateCompose, boardStateOf } from './_social_mgr.js';
import { setupDist, DIST, clipOf, socialSetup, socialChannels } from './distribution.js';
import { previewClip, pickPreviewClip, PREVIEW_CLIP_RE } from './_social_preview.js';
import { isCardClip, foreignAccount, pausedAccount, extAccount, localDate, LANG_TZ, langOfChannel, dayCapOf, gapOf, peakOk, peakSlot } from './_distribution.js';
import { setup as ytSetup, chanCfg } from './youtube.js';
import { postViolation } from './_social_audit.js';
import { field } from './_clip_logic.js';
import { gcClient, gcConfigured } from './_grabcast.js';
import { manifest, signed, videoBytes } from './admin-shorts.js';
import { once } from './_schema.js';
import { clipHeld } from './_drive_state.js';
import { encReady } from './_keys.js';
import { metaClient, tokenHealth, fbReel, fbCarousel, igCarouselContainer, fbStatus, igContainer, igStatus, igQuota, igPublish, fbComment, fbFindComment } from './_meta.js';
import { firstComment, fcCaption, fcLeft, fcCount, cleanFc, clickStats, FC_DEFAULT } from './_first_comment.js';
import { setupOAuth, appStatus, setAppSecret, startOAuth, pendingPages, pickPage, reconnectUrl } from './_meta_oauth.js';
import { record as routeRecord, dueAlerts as routeAlerts } from './_social_routes.js';
import { metaChannels, tokenOf, refreshIg, igNeedsRefresh, markToken, setToken, delToken, KIND } from './_meta_tokens.js';

// ---------------- Hàm thuần (test: scripts/test/social-auto.mjs) ----------------
export const AUTO_PLATS = ['facebook_page', 'instagram', 'tiktok', 'youtube', 'threads'];
/** on = kill switch (TẮT → không gọi GrabCast gì cả) · auto_approve mặc định TẮT · TikTok BẬT (Direct Post duyệt 03/11/2026) · YouTube qua GrabCast tự bật khi workspace có kênh YouTube ok (yt_gc_auto; GrabCast qua audit YouTube 10/11/2026), plats.youtube = đường API trực tiếp. plan_daily BẬT: lịch tự xếp mỗi ngày (chỉ D1, không đăng gì khi chưa duyệt). */
export const AUTO_DEFAULT = { on: true, auto_approve: false, auto_queue: false, manual_first: 1, plats: { facebook_page: true, instagram: true, tiktok: true, youtube: false, threads: false }, max_per_run: 8, lookahead_h: 30, lead_min: 20, sync_h: 3, daily_calls: 480, plan_daily: true, provider: 'auto', meta_daily: 80, meta_map: {}, yt_gc_auto: true, fc: FC_DEFAULT };
export const PROVIDERS = ['auto', 'grabcast', 'meta'];
/** Chủ 10/11 + 16/11/2026: "tự duyệt tự đăng luôn … lên lịch sẵn" – fanpage 4–5 ngày không có video vì autopub chỉ bật YouTube: FB/IG/TikTok tạo bài nháp ở GrabCast rồi chờ duyệt mãi (log 16/11: tạo 3 · lên lịch 0 · chờ duyệt 3).
 *  Áp MỘT lần lên cấu hình đang lưu (policy khác POLICY): bỏ duyệt tay bài đầu, tự vào hàng, tự duyệt, autopub BẬT cho FB + IG + TikTok + YouTube (cổng QC/policy ở autoQueue/approve giữ nguyên). Sau đó cấu hình mang policy → anh đổi gì ở Quản trị thì giữ nguyên. Công tắc khẩn `on` không đụng. */
export const POLICY = 'owner-1116';
export const ownerPolicy = a => { a = a && typeof a === 'object' ? a : {}; return a.policy === POLICY ? a : { ...a, policy: POLICY, auto_approve: true, auto_queue: true, manual_first: 0, autopub: { ...(a.autopub && typeof a.autopub === 'object' ? a.autopub : {}), facebook_page: true, instagram: true, tiktok: true, youtube: true } }; };
const loadAuto = async db => cleanAuto(ownerPolicy(await getMeta(db, 'auto', AUTO_DEFAULT)));
const clamp = (v, lo, hi, d) => { const n = Math.round(+v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
export function cleanAuto(a) {
  a = a && typeof a === 'object' ? a : {}; const d = AUTO_DEFAULT, pl = a.plats && typeof a.plats === 'object' ? a.plats : {};
  return { on: a.on == null ? d.on : !!a.on, auto_approve: !!a.auto_approve, auto_queue: !!a.auto_queue, manual_first: clamp(a.manual_first, 0, 50, d.manual_first), policy: a.policy === POLICY ? POLICY : undefined, autopub: Object.fromEntries(AUTO_PLATS.map(p => [p, !!a.autopub && a.autopub[p] === true])),
    plats: Object.fromEntries(AUTO_PLATS.map(p => [p, pl[p] == null ? d.plats[p] : !!pl[p]])),
    max_per_run: clamp(a.max_per_run, 1, 8, d.max_per_run), lookahead_h: clamp(a.lookahead_h, 2, 72, d.lookahead_h), lead_min: clamp(a.lead_min, 10, 180, d.lead_min),
    sync_h: clamp(a.sync_h, 3, 24, d.sync_h), daily_calls: clamp(a.daily_calls, 10, 600, d.daily_calls), plan_daily: a.plan_daily == null ? d.plan_daily : !!a.plan_daily,
    yt_gc_auto: a.yt_gc_auto == null ? d.yt_gc_auto : !!a.yt_gc_auto, fc: cleanFc(a.fc), // bình luận đầu mang link (§6c): bật, ≤ per_ch_day/kênh/ngày, ≤ max_tries lần thử
    carousel: a.carousel == null ? true : !!a.carousel, // Carousel ảnh Slang Card (FB + IG, đường Meta): TẮT = không nhận/đăng carousel, Reel không đổi
    provider: PROVIDERS.includes(a.provider) ? a.provider : d.provider, meta_daily: clamp(a.meta_daily, 20, 200, d.meta_daily),
    meta_map: Object.fromEntries(['facebook_page', 'instagram'].filter(p => a.meta_map && /^gc-[a-z_]+-[A-Za-z0-9_-]{1,40}$/.test(String(a.meta_map[p] || ''))).map(p => [p, String(a.meta_map[p])])) };
}
/** Mã GrabCast buộc dừng cả lượt (không thử lại) → thời gian mở cầu dao (ms); 0 = không dừng. */
/** YouTube qua GrabCast TỰ BẬT (yt_gc_auto, mặc định bật): công tắc YouTube tắt nhưng workspace đã có kênh YouTube GrabCast đang ok
 *  (chủ chỉ nối YouTube trên GrabCast sau khi GrabCast qua audit YouTube) → coi như bật trong lượt này. Từ 10/11 không còn duyệt tay bài đầu (ownerPolicy: manual_first 0, autopub.youtube).
 *  Video lên YouTube qua GrabCast mang marker lk:<clip> → đồng bộ kênh (youtube.js sync) khớp clip, đường tay/API không đăng lại. */
export const ytViaGc = (cfg, ytChannels) => !cfg.plats.youtube && !!cfg.yt_gc_auto && (ytChannels || []).length > 0;
export const effPlats = (cfg, ytChannels) => (ytViaGc(cfg, ytChannels) ? { ...cfg, plats: { ...cfg.plats, youtube: true } } : cfg);
export function breakerMs(status) {
  if (status === 401 || status === 403) return 12 * 36e5; // khóa sai/hết quyền: chờ owner thay khóa (nút Mở lại khi xong)
  if (status === 409 || status === 422) return 3 * 36e5;
  if (status === 429 || status === 503) return 2 * 36e5;  // GrabCast quá tải / ai_exhausted / DB Neon
  if (status >= 500) return 36e5;
  return 0;
}
export const dayOf = t => new Date(t).toISOString().slice(0, 10);
/** Còn bao nhiêu lượt GrabCast hôm nay (UTC). */
export const budgetLeft = (st, cfg, now) => Math.max(0, cfg.daily_calls - ((st.calls && st.calls.day === dayOf(now)) ? +st.calls.n || 0 : 0));
/** Tự duyệt được cho nền tảng p? – cần công tắc BẬT và đã có ≥ manual_first bài duyệt TAY trên nền tảng đó. */
export const canAutoApprove = (cfg, p, manual) => !!cfg.auto_approve && !!cfg.autopub && cfg.autopub[p] === true && (+(manual || {})[p] || 0) >= cfg.manual_first; // autopub: cờ riêng từng nền tảng (mặc định tắt) – auto_approve một mình không bao giờ đủ để tự đăng
/** Hàng social_due → việc của lượt này: nền tảng bật, có account_id, slot trong cửa sổ; sớm nhất trước. */
export function pickDue(rows, cfg, now) {
  const lo = now + cfg.lead_min * 60e3, hi = now + cfg.lookahead_h * 36e5;
  return (rows || []).filter(r => cfg.plats[r.platform] && r.account_id && r.slot_ms >= lo && r.slot_ms <= hi).sort((a, b) => a.slot_ms - b.slot_ms);
}
/** Trần bài/kênh/ngày THEO LOẠI KÊNH (chủ 18/11): kênh chính (tiếng Anh) 2–3, giãn ≥ 4 giờ; kênh bản ngữ 1 – đọc từ cấu hình kênh (dayCapOf/gapOf, một nguồn), múi giờ kênh.
 *  Bài ĐÃ đăng/gửi GrabCast giữ nguyên; bài 'planned' vượt trần → dời sang ngày trống gần nhất của CHÍNH kênh đó (giữ giờ trong ngày, cách bài khác ≥ gap, không xóa clip).
 *  Trả số bài đã dời. Chỉ D1, 0 lượt GrabCast. capOver: chỉ test. */
export async function rebalanceDays(db, now, capOver = 0, horizonDays = 120, stop = () => false) {
  const rows = await all(db, 'SELECT s.clip, s.channel_id, s.slot_ms, s.state, s.source, e.title FROM dist_social s LEFT JOIN dist_ext e ON e.channel_id = s.channel_id WHERE s.slot_ms > ? AND s.slot_ms IS NOT NULL ORDER BY s.slot_ms', now - 36e5 * 36);
  const by = new Map(); for (const r of rows) (by.get(r.channel_id) || by.set(r.channel_id, []).get(r.channel_id)).push(r);
  let moved = 0;
  for (const [ch, list] of by) {
    if (stop()) break; // hết ngân sách thời gian lượt: phần còn lại để lượt sau (không 524)
    const { cap, gap, tz } = await chanCtx(db, ch, list[0].title, capOver);
    const day = ms => localDate(ms, tz), cnt = {}, fixed = r => r.state !== 'planned', holds = r => fixed(r) && !['failed', 'cancelled', 'skipped'].includes(r.state), times = list.filter(holds).map(r => r.slot_ms); // đã gửi/đăng/lỗi: không đụng; bài đã gỡ/lỗi không chiếm ngày
    for (const r of list) if (holds(r)) cnt[day(r.slot_ms)] = (cnt[day(r.slot_ms)] || 0) + 1;
    for (const r of list) {
      if (fixed(r) || r.slot_ms < now) continue;
      const d = day(r.slot_ms), clash = ms => times.some(t => Math.abs(t - ms) < gap);
      if ((cnt[d] || 0) < cap && !clash(r.slot_ms)) {
        let ms = r.slot_ms;
        if (!capOver && !peakOk(ms, tz)) { const np = peakSlot(d, tz, ch, times, gap); if (np != null && np > now + 15 * 6e4) { await run(db, "UPDATE dist_social SET slot_ms = ?, updated = ? WHERE clip = ? AND channel_id = ? AND state = 'planned'", np, now, r.clip, r.channel_id); ms = np; r.slot_ms = np; moved++; } } // 23/11: bài đã xếp lệch giờ → dời vào giờ cao điểm địa phương CÙNG ngày
        cnt[d] = (cnt[d] || 0) + 1; times.push(ms); continue;
      }
      let ms = r.slot_ms, k = 0; do { ms += 864e5; k++; } while (k <= horizonDays && ((cnt[day(ms)] || 0) >= cap || clash(ms)));
      if (k > horizonDays) continue;
      if (!capOver && !peakOk(ms, tz)) { const np = peakSlot(day(ms), tz, ch, times, gap); if (np != null) ms = np; }
      await run(db, "UPDATE dist_social SET slot_ms = ?, updated = ? WHERE clip = ? AND channel_id = ? AND state = 'planned'", ms, now, r.clip, r.channel_id);
      times.push(ms); cnt[day(ms)] = (cnt[day(ms)] || 0) + 1; r.slot_ms = ms; moved++;
    }
  }
  return moved;
}
/** Trần/ngày, giãn cách (ms), múi giờ THỊ TRƯỜNG của một kênh social – một nguồn cho rebalanceDays + fillGaps (ngôn ngữ: cấu hình > tên kênh; múi giờ ngôn ngữ thắng cfg.tz như capCfg / audit). */
async function chanCtx(db, ch, title, capOver = 0) {
  const x = (await chanCfg(db, ch).catch(() => ({ cfg: {} }))).cfg, lang = (x.lang || langOfChannel(title || '') || '').toLowerCase();
  return { cap: capOver || dayCapOf(lang, x.daily_cap), gap: capOver ? 0 : gapOf(lang, x.min_gap_min) * 6e4, tz: LANG_TZ[lang || 'en'] || x.tz || 'America/New_York' };
}
/** 03/12 (TikTok + IG 0 bài từ 02/12): purge sai ngôn ngữ 25/11 gỡ ~230 bài/kênh nhưng bài đúng ngôn ngữ còn lại đã xếp ở 01–04/2027 → 5 tuần trống, rebalanceDays chỉ biết đẩy LÙI.
 *  Ngày địa phương còn TRỐNG (0 bài) trong PULL_DAYS ngày tới ← kéo bài 'planned' tự động SỚM NHẤT nằm sau ngày đó về giờ cao điểm của ngày trống (giữ thứ tự, giữ giãn cách, không lặp clip).
 *  ≤ PULL_MAX lần ghi D1 mỗi lượt (phần còn lại lượt sau). Chỉ D1, 0 lượt GrabCast. Trả số bài đã kéo. */
export const PULL_DAYS = 30, PULL_MAX = 60;
export async function fillGaps(db, now, stop = () => false) {
  const rows = await all(db, 'SELECT s.clip, s.channel_id, s.slot_ms, s.state, s.source, e.title FROM dist_social s LEFT JOIN dist_ext e ON e.channel_id = s.channel_id WHERE s.slot_ms > ? AND s.slot_ms IS NOT NULL ORDER BY s.slot_ms', now - 864e5);
  const by = new Map(); for (const r of rows) (by.get(r.channel_id) || by.set(r.channel_id, []).get(r.channel_id)).push(r);
  let n = 0;
  for (const [ch, list] of by) {
    if (stop() || n >= PULL_MAX) break;
    const { gap, tz } = await chanCtx(db, ch, list[0].title), cnt = {}, times = [];
    for (const r of list) if (r.state !== 'cancelled' && r.state !== 'skipped' && r.state !== 'failed') { const d = localDate(r.slot_ms, tz); cnt[d] = (cnt[d] || 0) + 1; times.push(r.slot_ms); }
    n += await pullForward(db, list, { now, tz, gap, cnt, times, ch, left: PULL_MAX - n, stop });
  }
  return n;
}
async function pullForward(db, list, { now, tz, gap, cnt, times, ch, left, stop }) {
  let n = 0; const day = ms => localDate(ms, tz), lead = now + 30 * 6e4;
  for (let k = 0; k <= PULL_DAYS && n < left && !stop(); k++) {
    const d = day(lead + k * 864e5); if (cnt[d]) continue;
    const r = list.filter(x => x.state === 'planned' && x.source === 'auto' && x.slot_ms > lead && day(x.slot_ms) > d).sort((a, b) => a.slot_ms - b.slot_ms)[0];
    if (!r) break;
    const others = times.filter(t => t !== r.slot_ms), np = peakSlot(d, tz, ch, others, gap);
    if (np == null || np <= lead) continue;
    await run(db, "UPDATE dist_social SET slot_ms = ?, updated = ? WHERE clip = ? AND channel_id = ? AND state = 'planned'", np, now, r.clip, r.channel_id);
    const od = day(r.slot_ms); cnt[od] = Math.max(0, (cnt[od] || 0) - 1); cnt[d] = (cnt[d] || 0) + 1;
    const i = times.indexOf(r.slot_ms); if (i >= 0) times.splice(i, 1); times.push(np); r.slot_ms = np; n++;
  }
  return n;
}
const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
/** Idempotency-Key ổn định theo clip + kênh + bước ('c' tạo bài · 's' lên lịch) – chạy lại/CI trùng lượt không tạo bài thứ 2. */
export const idemKey = async (clip, ch, step) => 'lkap-' + step + '-' + (await hex(clip + '|' + ch)).slice(0, 40);
/** Id mục duyệt cố định theo clip + kênh (khóa chính soc_board). */
export const boardId = async (clip, ch) => 'b_ap' + (await hex(clip + '|' + ch)).slice(0, 24);
/** Khóa tạo bài theo nội dung: chạy lại/hết giờ chờ không tạo bản 2; clip đã sửa chữ không nhận lại bài cũ (GrabCast trả idempotent_replay). */
export const createKey = (clip, ch, body) => idemKey(clip, `${ch}|${body.title || ''}|${body.caption || ''}`, 'c');
/** targets của validate / problems của 422 → mã lỗi (bỏ warning), ví dụ "privacy_required,media_not_ready". */
export const problemCodes = ts => [...new Set((Array.isArray(ts) ? ts : []).flatMap(t => (t && t.problems) || []).filter(x => x && x.level === 'error' && x.code).map(x => x.code))].join(',').slice(0, 150);
export const AUTO_WHO = 'autopilot';
/** Hoãn hợp lệ (KHÔNG phải lỗi bài): sổ cái ≥4 giờ/kênh, trần đăng của nền tảng (GrabCast 422 rate_cap: YouTube 10 video/24 giờ). 30/11–01/12: các bài này bị tính là lỗi → 'gave-up' sau 2 lượt, kẹt mãi. Hoãn thì giữ nguyên, thử lại lượt sau. */
export const isDeferral = why => /^ledger-gap$|^rate-cap$|rate_cap/.test(String(why || ''));
/** Bỏ cuộc (lỗi lặp) tự hết hạn sau 6 giờ nếu chỉ do bước lên lịch (có thể là trần/hạn mức đã hồi) – nút Mở lại vẫn xóa ngay. */
export const GIVEUP_TTL_MS = 6 * 36e5;
export const gaveUp = (f, now) => !!f && f.n >= MAX_TRIES && !(f.why === 'schedule' && now - (+f.at || 0) > GIVEUP_TTL_MS);
export const MAX_TRIES = 2; // 1 clip × kênh lỗi (không phải lỗi dừng) quá 2 lượt → bỏ qua tới khi owner xem (nút Mở lại xóa đếm)

// ---------------- D1 ----------------
const all = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).all()).results || [];
const one = (db, sql, ...a) => db.prepare(sql).bind(...a).first();
const run = (db, sql, ...a) => db.prepare(sql).bind(...a).run();
const getMeta = async (db, k, d) => { const r = await one(db, 'SELECT v FROM soc_meta WHERE k = ?', k); try { return r ? JSON.parse(r.v) : d; } catch (e) { return d; } };
const setMeta = (db, k, v) => run(db, 'INSERT INTO soc_meta (k, v, at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, at = excluded.at', k, JSON.stringify(v), Date.now());
const CLIP = /^[a-z0-9-]{3,120}$/;
const stopErr = (status, code) => Object.assign(new Error('stop'), { stop: true, status, code: String(code || status) });

/** Số bài duyệt TAY (không phải autopilot) theo nền tảng – qua chỉ mục soc_board_state. */
/** fc = true: chỉ đếm bài duyệt tay CÓ bình luận đầu – bài đầu mang bình luận link trên mỗi nền tảng vẫn do chủ duyệt tay (§6c). */
export async function manualCounts(db, { fc = false } = {}) {
  const out = {};
  for (const r of await all(db, `SELECT plats FROM soc_board WHERE state IN ('approved', 'scheduled', 'published') AND approved_by IS NOT NULL AND approved_by != ?${fc ? " AND fc IS NOT NULL AND fc != ''" : ''} LIMIT 5000`, AUTO_WHO)) {
    let ps = []; try { ps = JSON.parse(r.plats || '[]'); } catch (e) { /* hỏng */ }
    for (const p of new Set(ps.map(x => platOf({ platform: x })))) out[p] = (out[p] || 0) + 1;
  }
  return out;
}
/** Clip đã duyệt cho đúng các id cần (khóa IN, không quét yt_queue/clip_review như approvedClips). */
async function clipsFor(env, ids) {
  ids = [...new Set(ids)].filter(x => CLIP.test(x)).slice(0, 20); if (!ids.length) return new Map();
  const qs = ids.map(() => '?').join(','), m = await manifest(env), by = new Map(m.items.filter(it => it && ids.includes(it.id)).map(it => [it.id, it]));
  const q = new Set((await all(env.DB, `SELECT clip FROM yt_queue WHERE clip IN (${qs})`, ...ids).catch(() => [])).map(r => r.clip));
  const rv = new Map((await all(env.DB, `SELECT clip, state, deleted FROM clip_review WHERE clip IN (${qs})`, ...ids).catch(() => [])).map(r => [r.clip, r]));
  const out = new Map();
  for (const [id, it] of by) {
    if (!q.has(id) || clipHeld({ ...it, paused: false }, rv.get(id))) continue; // đã nằm trong hàng đợi/bảng: clip bị owner 'paused' ở manifest (chỉ chặn nhận MỚI ở autoQueue) vẫn được đăng; chặn xoá/loại/master đã rời kho
    out.set(id, { id, title: it.title || it.lesson || id, description: it.description || '', hashtags: [], template: it.template || '', hook: field(it, 'hook'), cefr: field(it, 'diff') || it.cefr || '', duration: +it.duration || 0, video: it.video, cover: it.cover, cards: Array.isArray(it.cards) ? it.cards : [], _it: it });
  }
  return out;
}

// ---------------- Provider (§6b): grabcast mặc định · meta dự phòng cho FB/IG ----------------
export const META_PLATS = ['facebook_page', 'instagram'];
export const MAYBE_LIVE = ['partial', 'needs_check', 'cancel_failed']; // GrabCast: bài có thể đã lên kênh – không làm lại, không đăng thay (tránh trùng)
export const LATE_MS = 30 * 60e3;      // GrabCast chưa đăng sau giờ hẹn + 30 phút → coi như trễ
export const MAX_LATE_MS = 12 * 36e5;  // quá 12 giờ sau slot → không cứu nữa (bài cũ); bài planned lỡ quá hạn được xếp lại
export const RESCUE_MAX_MS = 36 * 36e5; // riêng bài ĐÃ GỬI GrabCast (pushed) mà kẹt: cứu tới 36 giờ (trước 12h → kẹt qua đêm bị bỏ rơi vĩnh viễn)
export const IG_PREP_MS = 3 * 36e5;    // tạo container IG ≤ 3 giờ trước slot (container sống 24 giờ)
export const IG_EARLY_MS = 60 * 60e3;  // đăng IG khi now ≥ slot − 60 phút (cron 2 giờ ⇒ lệch ≤ ±1 giờ)
export const META_AHEAD_H = 6;         // Meta chỉ nhận bài có slot ≤ 6 giờ tới – GrabCast hồi phục kịp thì giữ các bài xa hơn
/** Mã cầu dao GrabCast có làm failover không: 401/403/429/503 ngay; 5xx/504 khi lặp ≥ 2 lượt liên tiếp; 409/422 (lỗi nội dung) thì không. */
export function gcDownWhy(env, st, now) {
  if (!gcConfigured(env)) return 'no-key';
  const b = st.breaker; if (!b || !(b.until > now)) return '';
  const s = +b.status || 0;
  if (s === 401 || s === 403) return 'auth-' + s;
  if (s === 429 || s === 503) return String(b.code || s).includes('db_budget') ? 'db_budget_guard' : 'overload-' + s;
  if ((s >= 500 || s === 504 || s === 0) && (+st.gc_err_runs || 0) >= 2) return 'down-' + (s || 'timeout');
  return '';
}
/** Lỗi GrabCast chuyển Meta NGAY trong cùng lượt (không chờ lượt sau 2 giờ): 500/502 (máy chủ báo lỗi, bài chưa tạo) và 504/timeout. Bài GrabCast đã giữ lịch vẫn được bảo vệ bởi metaStep (chỉ cứu sau slot + 30 phút) nên không đăng đôi. */
export const immediateDown = s => s === 500 || s === 502 || s === 504;
/** GrabCast sập mà Meta chưa có token (down-500:no-meta) → KHÔNG có đường dự phòng: nội dung cảnh báo (rỗng nếu không áp dụng). 24/11–30/11 chạy 'xanh' 9 ngày, 0 bài vì lý do này. */
export const noFallbackText = (prov, cfg) => prov && /:no-meta$/.test(String(prov.why)) && cfg && cfg.provider === 'auto' ? `Lexkite autopilot: GrabCast lỗi (${String(prov.why).replace(/:no-meta$/, '')}) và Meta Graph CHƯA có token nên FB/IG không có đường dự phòng – bài đến hạn không đăng được. Chạy scripts/social/migrate-grabcast-tokens.mjs (server-side) hoặc nạp token kênh ở Quản trị.` : '';
/** Chọn provider cho lượt này. mode: auto | grabcast | meta (nút chuyển tay ở Quản trị). */
export function decideProvider({ mode = 'auto', gcWhy = '', metaOk = false }) {
  if (mode === 'meta') return metaOk ? { cur: 'meta', why: 'manual' } : { cur: 'grabcast', why: 'meta-not-configured' };
  if (mode === 'grabcast') return { cur: 'grabcast', why: gcWhy ? 'manual:' + gcWhy : 'manual' };
  if (!gcWhy) return { cur: 'grabcast', why: '' };
  return metaOk ? { cur: 'meta', why: gcWhy } : { cur: 'grabcast', why: gcWhy + ':no-meta' };
}
/** Bước tiếp theo cho 1 bài qua Meta (thuần – test): wait | fb | ig-container | ig-check | done | too-late. */
export function metaStep({ platform, slot_ms, lock, state = '', gcScheduledUnreachable = false }, now) {
  if (lock && ['posted', 'scheduled'].includes(lock.state)) return lock.state === 'scheduled' && slot_ms + LATE_MS < now ? 'fb-check' : 'done';
  if (slot_ms < now - (state === 'pushed' || state === 'failed' ? RESCUE_MAX_MS : MAX_LATE_MS)) return 'too-late';
  if (gcScheduledUnreachable && now < slot_ms + LATE_MS) return 'wait'; // GrabCast còn giữ lịch mà không gọi hủy được → chỉ cứu khi nó đã trễ
  if (platform === 'facebook_page') return 'fb';
  if (lock && lock.container) return now >= slot_ms - IG_EARLY_MS ? 'ig-check' : 'wait';
  return now >= slot_ms - IG_PREP_MS ? 'ig-container' : 'wait';
}
/** Kênh dist_ext ↔ Page/IG của token Meta: cfg.meta_map[p] (id kênh) hoặc kênh DUY NHẤT của nền tảng đó. */
export function metaChannelFor(p, chans, map = {}) {
  if (map[p]) return chans.some(c => c.channel_id === map[p]) ? map[p] : null;
  const xs = chans.filter(c => c.platform === p); return xs.length === 1 ? xs[0].channel_id : null;
}
const ALERT_EVERY = { failover: 0, 'meta-token': 3 * 864e5, 'meta-down': 864e5, 'dup-published': 0, recovered: 0, 'gc-auth': 864e5, 'no-channels': 3 * 864e5, 'no-approved': 3 * 864e5, 'nothing-planned': 864e5, 'gave-up': 0, 'post-failed': 0, 'no-metadata': 0, 'no-new-clips': 7 * 864e5, 'manifest-stale': 864e5, 'fc-perm': 3 * 864e5, 'fc-gave-up': 0, 'fc-no-capability': 7 * 864e5 };
/** Đưa 1 cảnh báo vào hàng (CI mở 1 issue/email cho mỗi cảnh báo). failover chỉ 1 lần mỗi đợt (xóa khi hồi phục). */
export function pushAlert(st, k, text, now) {
  const base = k.split(':')[0], last = (st.alerted || {})[k];
  if (last && (ALERT_EVERY[base] === 0 || now - last < (ALERT_EVERY[base] || 864e5))) return false;
  st.alerted = { ...(st.alerted || {}), [k]: now }; const e = { k, text: String(text).slice(0, 400), at: now }; st.alerts = [...(st.alerts || []), e].slice(-10);
  st.log = [...(st.log || []), e].slice(-50); return true; // log: nhật ký lỗi BỀN cho Quản trị (alerts bị xóa sau khi CI mở issue → trước đây admin không thấy lịch sử)
}

// ---------------- D1 ----------------
/** Sổ cái đăng (chủ 19/11: "3 video liên tiếp trong 3 giờ"): MỘT câu INSERT nguyên tử – chỉ ghi khi kênh KHÔNG có bài khác trong ±LEDGER_GAP_MS. Gọi TRƯỚC khi lên lịch/đăng;
 *  bài bù sau sự cố (slot đã qua, đều quy về "ngay bây giờ") nhờ đó cách nhau ≥ 4 giờ thay vì dồn một lúc. Cùng clip + kênh gọi lại = idempotent (true). Bị chặn → bài để lượt sau (cron 2 giờ). */
export const LEDGER_GAP_MS = 4 * 36e5;
/** Ngày theo giờ VN (UTC+7) – chủ 16/11: "1 video/kênh/ngày" (HARD). Chỉ HẠ được trần này, không nâng khi chưa có chủ OK. */
export const ledgerDay = ms => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
/** Luật sổ cái của kênh: trần/ngày + giãn cách + múi giờ – MỘT nguồn với rebalanceDays (dayCapOf/gapOf/LANG_TZ): kênh chính 2–3/ngày ≥ 4 giờ, kênh bản ngữ 1/ngày. Lỗi đọc cấu hình → 1/ngày (an toàn). */
export async function ledgerRule(db, channel_id) {
  try {
    const t = await one(db, 'SELECT title FROM dist_ext WHERE channel_id = ?', channel_id), x = (await chanCfg(db, channel_id).catch(() => ({ cfg: {} }))).cfg || {}, lang = (x.lang || langOfChannel((t && t.title) || '') || '').toLowerCase();
    return { cap: Math.max(1, dayCapOf(lang, x.daily_cap)), gap: Math.max(LEDGER_GAP_MS, gapOf(lang, x.min_gap_min) * 6e4), tz: (x.tz && x.tz !== 'America/New_York' ? x.tz : LANG_TZ[lang || 'en']) || 'America/New_York' };
  } catch (e) { return { cap: 1, gap: LEDGER_GAP_MS, tz: 'Asia/Ho_Chi_Minh' }; }
}
export async function claimLedger(db, channel_id, clip, at_ms, now = Date.now(), rule = null) {
  const r = rule || { cap: 1, gap: LEDGER_GAP_MS, tz: 'Asia/Ho_Chi_Minh' }, day = r.tz === 'Asia/Ho_Chi_Minh' ? ledgerDay(at_ms) : localDate(at_ms, r.tz);
  await run(db, 'INSERT INTO soc_ledger (channel_id, clip, at_ms, day, created) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM soc_ledger WHERE channel_id = ? AND clip != ? AND at_ms > ? AND at_ms < ?) AND (SELECT COUNT(*) FROM soc_ledger WHERE channel_id = ? AND clip != ? AND day = ?) < ? ON CONFLICT(channel_id, clip) DO NOTHING', channel_id, clip, at_ms, day, now, channel_id, clip, at_ms - r.gap, at_ms + r.gap, channel_id, clip, day, r.cap);
  return !!(await one(db, 'SELECT 1 AS x FROM soc_ledger WHERE channel_id = ? AND clip = ?', channel_id, clip));
}
/** Dòng sổ cái đang chặn (cùng kênh, khác clip, trong khoảng gap) → 'clip@ISO' để log biết bài nào/giờ nào chặn. */
export const ledgerBlocker = async (db, channel_id, clip, at_ms) => { const b = await one(db, 'SELECT clip, at_ms FROM soc_ledger WHERE channel_id = ? AND clip != ? AND at_ms > ? AND at_ms < ? ORDER BY at_ms DESC LIMIT 1', channel_id, clip, at_ms - LEDGER_GAP_MS, at_ms + LEDGER_GAP_MS).catch(() => null); if (b) return `${b.clip}@${new Date(+b.at_ms).toISOString().slice(0, 16)}`; const d = await one(db, "SELECT l.clip, d.state FROM soc_ledger l LEFT JOIN dist_social d ON d.clip = l.clip AND d.channel_id = l.channel_id WHERE l.channel_id = ? AND l.clip != ? AND l.day = ? LIMIT 1", channel_id, clip, ledgerDay(at_ms)).catch(() => null); return d ? `day-cap:${d.clip}@${d.state || 'no-row'}` : 'day-cap'; };
export const releaseLedger = (db, channel_id, clip) => run(db, 'DELETE FROM soc_ledger WHERE channel_id = ? AND clip = ?', channel_id, clip).catch(() => {});
/** Máy gác (pure): rows [{channel_id, at_ms}] → kênh có 2 bài cách nhau < gapMs (và, nếu perDay, > perDay bài/ngày theo tz). Dùng cho health + test CI. */
export function postingViolations(rows, { gapMs = LEDGER_GAP_MS, perDay = 0, dayOf = ledgerDay } = {}) {
  const by = {}; for (const r of rows || []) (by[r.channel_id] = by[r.channel_id] || []).push(+r.at_ms);
  const out = [];
  for (const [ch, a] of Object.entries(by)) {
    a.sort((x, y) => x - y);
    for (let i = 1; i < a.length; i++) if (a[i] - a[i - 1] < gapMs) out.push({ channel_id: ch, why: 'gap', at: a[i] });
    if (perDay) { const d = {}; for (const ms of a) d[dayOf(ms)] = (d[dayOf(ms)] || 0) + 1; for (const [k, n] of Object.entries(d)) if (n > perDay) out.push({ channel_id: ch, why: 'per-day', day: k, n }); }
  }
  return out;
}
/** Khóa chống trùng theo clip + kênh (PK) – ai (grabcast|meta) đã/đang đăng bài này, id bên Meta, container IG, permalink, việc hủy GrabCast còn treo. */
export async function setupLock(db, env) {
  await once(db, 'soc-lock', 3, () => db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS soc_lock (clip TEXT NOT NULL, channel_id TEXT NOT NULL, platform TEXT, provider TEXT NOT NULL, state TEXT NOT NULL, slot_ms INTEGER, gc_post TEXT, gc_cancel TEXT, meta_id TEXT, container TEXT, permalink TEXT, err TEXT, created INTEGER, updated INTEGER, PRIMARY KEY (clip, channel_id))'),
    db.prepare('CREATE TABLE IF NOT EXISTS soc_ledger (channel_id TEXT NOT NULL, clip TEXT NOT NULL, at_ms INTEGER NOT NULL, day TEXT, created INTEGER, PRIMARY KEY (channel_id, clip))'), // sổ cái đăng theo kênh: ghi NGUYÊN TỬ trước khi lên lịch/đăng
    db.prepare('CREATE INDEX IF NOT EXISTS soc_ledger_at ON soc_ledger (channel_id, at_ms)'),
    db.prepare('CREATE INDEX IF NOT EXISTS soc_ledger_day ON soc_ledger (channel_id, day)'),
    db.prepare('CREATE INDEX IF NOT EXISTS soc_lock_cancel ON soc_lock (gc_cancel)'), // hồi phục GrabCast: chỉ đọc các bài còn treo hủy
    db.prepare('CREATE TABLE IF NOT EXISTS soc_tokens (channel_id TEXT PRIMARY KEY, kind TEXT NOT NULL, target_id TEXT NOT NULL, name TEXT, enc TEXT NOT NULL, last4 TEXT, expires_at INTEGER, refreshed_at INTEGER, status TEXT, err TEXT, updated INTEGER)'), // token Meta theo kênh (mã hóa) – functions/api/_meta_tokens.js
  ]), { env });
  await setupFc(db, env);
}
/** Cột bình luận đầu (§6c): soc_board.fc = nội dung đã gắn link · soc_lock.fc_* = trạng thái bình luận đường Meta (due → done | retry | unknown | no-perm | gave-up).
 *  ALTER từng cột riêng, bỏ qua "duplicate column" (lần chạy dở trước) – không bao giờ chặn lượt đăng. */
export async function setupFc(db, env) {
  await setupMgr(db);
  await once(db, 'soc-fc', 2, async () => {
    for (const q of ['ALTER TABLE soc_lock ADD COLUMN parts TEXT', 'ALTER TABLE soc_board ADD COLUMN fc TEXT', 'ALTER TABLE soc_lock ADD COLUMN fc_state TEXT', 'ALTER TABLE soc_lock ADD COLUMN fc_id TEXT', 'ALTER TABLE soc_lock ADD COLUMN fc_tries INTEGER', 'ALTER TABLE soc_lock ADD COLUMN fc_at INTEGER'])
      await db.prepare(q).run().catch(e => { if (!/duplicate column/i.test(String(e && e.message))) throw e; });
    await db.prepare('CREATE INDEX IF NOT EXISTS soc_lock_fc ON soc_lock (fc_state)').run(); // lượt bình luận Meta chỉ đọc hàng đang chờ (không quét bảng)
  }, { env });
}
const lockOf = (db, clip, ch) => one(db, 'SELECT * FROM soc_lock WHERE clip = ? AND channel_id = ?', clip, ch);
const setLock = (db, clip, ch, f) => { const k = Object.keys(f); return run(db, `UPDATE soc_lock SET ${k.map(x => x + ' = ?').join(', ')}, updated = ? WHERE clip = ? AND channel_id = ?`, ...k.map(x => f[x]), Date.now(), clip, ch); };

/** Trạng thái cho thẻ Quản trị. */
export async function autoStatus(env, now = Date.now()) {
  const db = env.DB; await setupMgr(db); await setupDist(db); await setupLock(db, env);
  T0 = Date.now();
  const cfg = await loadAuto(db), st = await getMeta(db, 'auto_state', {});
  const up = await all(db, 'SELECT s.clip, s.channel_id, s.platform, s.slot_ms, s.state, s.post_id, s.err, e.title AS channel FROM dist_social s LEFT JOIN dist_ext e ON e.channel_id = s.channel_id WHERE s.slot_ms BETWEEN ? AND ? ORDER BY s.slot_ms LIMIT 40', now - 6 * 36e5, now + 72 * 36e5);
  const ids = await Promise.all(up.map(r => boardId(r.clip, r.channel_id)));
  const qs = ids.map(() => '?').join(','), bs = ids.length ? new Map((await all(db, `SELECT id, state, note, err FROM soc_board WHERE id IN (${qs})`, ...ids)).map(r => [r.id, r])) : new Map();
  const ls = new Map(); for (const r of up) { const l = await lockOf(db, r.clip, r.channel_id); if (l) ls.set(r.clip + '|' + r.channel_id, l); } // ≤ 40 lượt đọc theo PK
  const { list: mlist, chans } = await metaChannels(env, db, cfg), ms = st.meta || {}; await setupOAuth(db, env);
  const ytc = await all(db, "SELECT channel_id, title FROM dist_ext WHERE platform = 'youtube' AND status = 'ok' LIMIT 5").catch(() => []);
  // Bảng Kênh (Quản trị #social): kênh GrabCast + ngôn ngữ nhận từ tên trang (0 lượt GrabCast) · kênh YouTube API trực tiếp (dự phòng, yt_channel)
  const channels = await socialChannels(db).catch(() => []), yt_direct = await all(db, 'SELECT channel_id, title, status FROM yt_channel ORDER BY id LIMIT 10').catch(() => []);
  // Click từ bình luận đầu / link bio (functions/api/go/[[path]].js → ext_events 'soc:' / 'socc:'), 28 ngày – quét theo khoảng khóa (day, kind) PK, không cả bảng
  const since = new Date(now - 28 * 864e5).toISOString().slice(0, 10), crow = await all(db, "SELECT kind, SUM(n) AS n FROM ext_events WHERE day >= ? AND ((kind >= 'soc:' AND kind < 'soc;') OR (kind >= 'socc:' AND kind < 'socc;')) GROUP BY kind LIMIT 2000", since).catch(() => []);
  const fcs = await all(db, "SELECT fc_state, COUNT(*) AS n FROM soc_lock WHERE fc_state IS NOT NULL GROUP BY fc_state").catch(() => []);
  return { cfg, yt_via_gc: ytViaGc(cfg, ytc), yt_gc_channels: ytc, channels, clicks: { days: 28, ...clickStats(crow) }, fc: { meta: Object.fromEntries(fcs.map(r => [r.fc_state, +r.n || 0])), manual: await manualCounts(db, { fc: true }), today: (st.fc && st.fc.day === dayOf(now)) ? st.fc.n : {} }, yt_direct, state: st, key: gcConfigured(env), webhook: String(env.GRABCAST_WEBHOOK_SECRET || '').length >= 24, manual: await manualCounts(db), budget_left: budgetLeft(st, cfg, now),
    provider: { ...(st.provider || { cur: 'grabcast', why: '' }), mode: cfg.provider, gc_down: gcDownWhy(env, st, now) || null },
    meta: { configured: mlist.length > 0, enc: encReady(env), apps: await appStatus(env, db), budget_left: metaLeft(st, cfg, now), channels: chans,
      tokens: mlist.map(m => ({ ...m, health: (ms.th || {})[m.channel_id] || null, breaker: (ms.br || {})[m.channel_id] && ms.br[m.channel_id].until > now ? ms.br[m.channel_id] : null })) },
    upcoming: up.map((r, i) => { const b = bs.get(ids[i]) || {}, l = ls.get(r.clip + '|' + r.channel_id) || {}; return { ...r, board_id: ids[i], board: b.state || null, note: b.note || null, provider: l.provider || null, permalink: l.permalink || null, lock: l.state || null }; }), now };
}

/** Lỗi TẠM THỜI của nền tảng (lỗi nội bộ / 5xx / quá thời gian / tạm không khả dụng) → tự thử lại. Lỗi nội dung, quyền, riêng tư, spam_risk, trùng… KHÔNG bao giờ tự thử lại (TikTok phạt spam_risk). */
export const isTransientErr = code => { const c = String(code || ''); return !/spam|valid|privat|permission|scope|auth|token|forbidden|duplicate|policy|copyright|unsupported|too_?long|invalid|not_?found|quota|limit/i.test(c) && /internal|server_?error|(?:^|\D)5\d\d(?:\D|$)|timeout|timed.?out|temporar|unavailable|upstream|bad_?gateway|n[ộo]i b[ộo]/i.test(c); };
export const TIME_BUDGET_MS = 60e3; // Cloudflare cắt ở ~100 s (524) → dừng nhận bài mới sớm, phần còn lại để lượt sau
let T0 = Date.now(); const outOfTime = () => Date.now() - T0 > TIME_BUDGET_MS;
export const RETRY_MAX = 3, RETRY_BACKOFF_MIN = [30, 120, 360]; // tối đa 3 lần/bài, cách nhau 30 phút → 2 giờ → 6 giờ (cron 2 giờ/lượt nên thực tế ≥ 1 lượt giữa các lần)
/** Bài autopilot GrabCast báo lỗi khi đăng → lỗi tạm thời: tự thử lại (retry ≤ RETRY_MAX, backoff, cùng post_id nên không đăng trùng); còn lại / hết lượt thử → dist_social 'failed' + cảnh báo. */
export async function mirrorFailed(db, st, since, now, retry) {
  let n = 0, tried = 0; const rts = st.retry = st.retry || {};
  for (const [k, v] of Object.entries(rts)) if (!v || now - v.at > 7 * 864e5) delete rts[k];
  for (const r of await all(db, "SELECT clip, accounts, plats, links, post_id FROM soc_board WHERE state = 'failed' AND by_who = ? AND updated > ? LIMIT 50", AUTO_WHO, retry ? Math.min(since, now - 864e5) : since)) {
    let a = [], p = [], ls = []; try { a = JSON.parse(r.accounts || '[]'); p = JSON.parse(r.plats || '[]'); ls = JSON.parse(r.links || '[]'); } catch (e) { continue; }
    if (a.length !== 1 || !r.clip) continue;
    const ch = `gc-${platOf({ platform: p[0] || '' })}-${a[0]}`, code = String((ls.find(x => x && x.e) || {}).e || 'failed').slice(0, 60); const msg = String((ls.find(x => x && x.e) || {}).m || '').slice(0, 160); // TikTok: mã media_rejected nhưng nội dung "internal error, retry in a few minutes" → phân loại theo cả mã lẫn nội dung
    const rt = rts[r.post_id] || { n: 0, at: 0 };
    if (r.post_id && (isTransientErr(code) || (isTransientErr(msg) && !/spam|policy|copyright|privat/i.test(code))) && rt.n < RETRY_MAX) { // lỗi tạm thời: chưa đánh dấu failed, chưa báo người
      if (retry && tried < 4 && now - rt.at >= RETRY_BACKOFF_MIN[rt.n] * 60e3) { tried++; rts[r.post_id] = { n: rt.n + 1, at: now, code }; try { await retry(r.post_id, rt.n + 1); } catch (e) { if (e && e.status) break; } }
      continue;
    }
    const res = await run(db, "UPDATE dist_social SET state = 'failed', err = ?, updated = ? WHERE clip = ? AND channel_id = ? AND state = 'pushed'", code, Date.now(), r.clip, ch);
    const hint = code === 'validation_failed' && /tiktok/.test(ch) ? ' Thường do tài khoản TikTok đang Riêng tư: chuyển sang Công khai trong app TikTok.' : '';
    if (res && res.meta && res.meta.changes) { n++; pushAlert(st, `post-failed:${r.clip}|${ch}`, `Lexkite autopilot: bài ${r.clip} đăng lỗi ở ${ch} (${code}).${hint} ${rt.n ? `Đã tự thử lại ${rt.n} lần vẫn lỗi. ` : ''}Không tự thử lại thêm – xem ở Quản trị › Hàng đợi rồi bấm Thử lại.`, now); }
  }
  for (const r of await all(db, "SELECT clip, accounts, plats FROM soc_board WHERE note = 'needs-check' AND by_who = ? AND updated > ? LIMIT 20", AUTO_WHO, since)) { // có thể đã lên kênh: báo người, tuyệt đối không đăng lại
    let a = [], p = []; try { a = JSON.parse(r.accounts || '[]'); p = JSON.parse(r.plats || '[]'); } catch (e) { continue; }
    pushAlert(st, `post-failed:${r.clip}|needs-check`, `Lexkite autopilot: bài ${r.clip} (${p[0] || ''} ${a[0] || ''}) không rõ đã lên kênh chưa. Mở kênh kiểm tra tay; hệ thống không đăng lại.`, now);
  }
  return n;
}
/** Chủ duyệt 04/11/2026: clip đạt QC tự vào hàng đăng (status 'social': chỉ social, không tạo gói YouTube), nhưng chỉ khi đã có kênh. Cùng các cổng với nút Duyệt ở youtube.js. → số clip vừa thêm. */
export async function autoQueue(env, db, cfg, now, max = 30) {
  if (!cfg.auto_queue || !cfg.auto_approve) return 0;
  const plats = AUTO_PLATS.filter(p => cfg.plats[p]); if (!plats.length) return 0;
  if (!await one(db, `SELECT 1 AS x FROM dist_ext WHERE platform IN (${plats.map(() => '?').join(',')}) AND status = 'ok' LIMIT 1`, ...plats)) return 0;
  const cand = (await manifest(env)).items.filter(it => it && it.qa && it.qa.status === 'pass' && !it.rejected && !it.paused && (isCardClip(it.id) ? cfg.carousel && it.format === 'carousel' && it.cards_ok === true && Array.isArray(it.cards) && it.cards.length >= 2 && it.drive && it.cards.every((_, i) => it.drive['card' + (i + 1)]) : it.drive && it.drive.video && !it.drive.video.retired) && CLIP.test(String(it.id)) && (it.title || it.point));
  if (!cand.length) return 0;
  const seen = new Set((await all(db, 'SELECT clip FROM yt_queue LIMIT 5000')).map(r => r.clip)), review = new Map((await all(db, 'SELECT clip, state, deleted FROM clip_review LIMIT 5000')).map(r => [r.clip, r]));
  let n = 0;
  for (const it of cand) {
    if (n >= max) break;
    if (seen.has(it.id) || clipHeld(it, review.get(it.id))) continue;
    const r = await run(db, "INSERT INTO yt_queue (clip, lesson, status, privacy, approved_by, approved_at, attempts, updated, title) VALUES (?, ?, 'social', 'private', ?, ?, 0, ?, ?) ON CONFLICT(clip) DO NOTHING", it.id, it.lesson || '', 'autopilot-qc', now, now, String(it.title || '').slice(0, 100));
    n += (r && r.meta && r.meta.changes) || 0;
  }
  return n;
}
/** Máy gác tự lấp (20/11, social-coverage đỏ 3 ngày không ai chạm): duyệt thêm clip QC-pass từ kho (≤ 150, gấp 5 lượt thường) + xếp lịch + dồn ngày – chỉ D1, 0 lượt GrabCast.
 *  → { queued, planned, rebalanced, skipped:{lý do:n} } (skipped no-channel/no-slot/duplicate cho biết ngôn ngữ nào HẾT clip bản ngữ → cần dựng thêm). */
export async function autoFill(env, now = Date.now()) {
  const db = env.DB; await setupMgr(db); await setupDist(db); await setupLock(db, env); await ytSetup(db); T0 = Date.now();
  const cfg = await loadAuto(db), out = { queued: 0, planned: 0, rebalanced: 0, skipped: {} };
  if (!cfg.on) return { ...out, off: true };
  out.queued = await autoQueue(env, db, cfg, now, 150).catch(() => 0);
  const p = await DIST.plan_run(db, {}, env); out.planned = (p && p.social) || 0; for (const x of (p && p.skipped) || []) out.skipped[x.why] = (out.skipped[x.why] || 0) + 1;
  out.rebalanced = await rebalanceDays(db, now, 0, 120, outOfTime).catch(() => 0);
  out.pulled = await fillGaps(db, now, outOfTime).catch(() => 0); // ngày trống phía trước ← bài đã xếp xa (03/12: TikTok/IG trống tới 01/2027)
  return out;
}
/** Sức khỏe cả chuỗi (CI xanh mà không đăng được gì là mù): kênh đã nối? có clip đã duyệt? có lịch sắp tới? → cảnh báo + rec.health. Chỉ đọc theo khóa/chỉ mục, LIMIT 1. */
export async function chainHealth(db, cfg, now) {
  const has = async (sql, ...a) => !!(await one(db, sql, ...a).catch(() => null));
  const plats = AUTO_PLATS.filter(p => cfg.plats[p]), qs = plats.map(() => '?').join(',');
  return { channels: plats.length ? await has(`SELECT 1 AS x FROM dist_ext WHERE platform IN (${qs}) AND status = 'ok' LIMIT 1`, ...plats) : false,
    approved: await has("SELECT 1 AS x FROM yt_queue WHERE status IN ('manual', 'queued', 'uploading', 'done', 'failed', 'social') LIMIT 1"),
    planned: await has('SELECT 1 AS x FROM dist_social WHERE slot_ms > ? LIMIT 1', now),
    bursts: postingViolations(await all(db, "SELECT channel_id, slot_ms AS at_ms FROM dist_social WHERE state IN ('pushed', 'published') AND slot_ms BETWEEN ? AND ? LIMIT 400", now - 48 * 36e5, now).catch(() => []), { perDay: 1 }).length };
}
export function healthAlerts(h, st, now) {
  if (!h.channels) pushAlert(st, 'no-channels', 'Lexkite autopilot: workspace GrabCast chưa có kênh nào đang bật nên KHÔNG đăng được bài. Nối kênh Lexkite trên grabcast.click (khóa API không làm được bước này).', now);
  if (!h.approved) pushAlert(st, 'no-approved', 'Lexkite autopilot: hàng đợi không có clip đã duyệt nên KHÔNG có gì để lên lịch. Duyệt clip ở Quản trị › Video.', now);
  if (h.newest_days != null && h.newest_days > 7) pushAlert(st, 'no-new-clips', `Lexkite autopilot: ${h.newest_days} ngày chưa có clip mới trong kho – xem news-auto, video-auto và cine-render (lịch tự động có thể đang tắt).`, now);
  if (h.bursts > 0) pushAlert(st, 'post-burst', `Lexkite autopilot: ${h.bursts} vi phạm (2 bài cùng kênh cách < 4 giờ hoặc > 1 bài/ngày) trong 48 giờ qua – kiểm tra sổ cái soc_ledger và lịch (Quản trị › Hàng đợi).`, now);
  if (h.manifest === 'bundle') pushAlert(st, 'manifest-stale', 'Lexkite autopilot: không đọc được manifest trên Kho Drive, đang dùng bản đóng gói cũ – xem drive-shorts và Quản trị › Kho Drive.', now);
  if (h.channels && h.approved && !h.planned) pushAlert(st, 'nothing-planned', 'Lexkite autopilot: có kênh và clip đã duyệt nhưng không có bài nào trong lịch sắp tới – xem luật định tuyến ở Quản trị › Kênh & phân phối.', now);
}

/** Phản chiếu bài đã đăng (của autopilot) về dist_social – theo khóa chính (clip, channel_id). */
async function mirrorPublished(db, since) {
  let n = 0;
  for (const r of await all(db, "SELECT clip, accounts, plats FROM soc_board WHERE state = 'published' AND by_who = ? AND updated > ? LIMIT 200", AUTO_WHO, since)) {
    let a = [], p = []; try { a = JSON.parse(r.accounts || '[]'); p = JSON.parse(r.plats || '[]'); } catch (e) { continue; }
    if (a.length !== 1 || !r.clip) continue;
    const res = await run(db, "UPDATE dist_social SET state = 'published', updated = ? WHERE clip = ? AND channel_id = ? AND state = 'pushed'", Date.now(), r.clip, `gc-${platOf({ platform: p[0] || '' })}-${a[0]}`);
    n += (res && res.meta && res.meta.changes) || 0;
  }
  return n;
}
export const metaLeft = (st, cfg, now) => Math.max(0, cfg.meta_daily - (((st.meta || {}).calls || {}).day === dayOf(now) ? +st.meta.calls.n || 0 : 0));

export const STALE_PER_SYNC = 8, STALE_RESERVE = 20; // đối soát bài cũ: ≤ 8 lượt GET/lần đồng bộ, chừa 20 lượt cho đăng bài
/** GET posts?limit=100 chỉ trả bài mới nhất → bài cũ đã lên kênh nằm 'pushed' mãi (04/12: 92/108 bài YouTube đã công khai vẫn 'pushed'). Hỏi từng bài đã qua giờ, lâu chưa hỏi trước. */
export async function reconcilePushed(db, { call, now, seen = new Set(), limit = STALE_PER_SYNC }) {
  let n = 0, asked = 0;
  const rows = await all(db, "SELECT clip, channel_id, post_id FROM dist_social WHERE slot_ms BETWEEN ? AND ? AND state = 'pushed' AND post_id IS NOT NULL AND substr(post_id, 1, 5) != 'meta_' ORDER BY updated LIMIT 60", now - 60 * 864e5, now - LATE_MS);
  for (const r of rows) {
    if (asked >= limit) break;
    if (seen.has(r.post_id)) continue; // đã có trong danh sách vừa đồng bộ
    asked++;
    const g = await call('GET', 'posts/' + r.post_id), post = (g.data && (g.data.post || g.data)) || {};
    if (g.status < 400 && post.status) await boardSync(db, [post]);
    if (g.status < 400 && post.status === 'published') { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'published', post_id: r.post_id }); n++; }
    else await run(db, "UPDATE dist_social SET updated = ? WHERE clip = ? AND channel_id = ? AND state = 'pushed'", now, r.clip, r.channel_id); // xoay vòng: lượt sau hỏi bài khác
  }
  return n;
}
/** Một lượt autopilot. → bản ghi lượt (cũng lưu ở soc_meta 'auto_state'.last_run). */
export async function runAuto(env, { src = 'cron', now = Date.now(), fetcher = fetch, origin = 'https://lexkite.com/api/social-auto', force_sync = false, sleep = ms => new Promise(r => setTimeout(r, ms)) } = {}) {
  const db = env.DB; await setupMgr(db); await setupDist(db); await setupLock(db, env);
  T0 = Date.now(); // ĐỒNG HỒ NGÂN SÁCH THỜI GIAN MỖI LƯỢT: trước đây chỉ autoStatus đặt T0 → isolate sống >60 giây thì outOfTime() luôn true, mọi vòng đăng dừng ngay (24h không bài nào, 19–20/11)
  const cfg = await loadAuto(db), st = await getMeta(db, 'auto_state', {});
  const dayCap = +env.SOCIAL_DAY_CAP || 0; // chỉ test đặt biến này; production: trần theo loại kênh (cấu hình kênh)
  const rec = { at: now, src, due: 0, created: 0, scheduled: 0, review: 0, skipped: [], calls: 0, stop: null, synced: null, provider: null, meta: { calls: 0, posted: 0, scheduled: 0, containers: 0, stop: null }, alerts: [], fc: { attached: 0, posted: 0, skipped: [] } };
  const save = async () => {
    const today = dayOf(now), calls = st.calls && st.calls.day === today ? +st.calls.n || 0 : 0;
    st.calls = { day: today, n: calls + rec.calls }; st.last_run = { ...rec, alerts: undefined };
    if (rec.meta.calls) { const m = st.meta = st.meta || {}, mc = m.calls && m.calls.day === today ? +m.calls.n || 0 : 0; m.calls = { day: today, n: mc + rec.meta.calls }; }
    st.fails = Object.fromEntries(Object.entries(st.fails || {}).filter(([, v]) => v && now - v.at < 7 * 864e5).slice(-100));
    rec.alerts = st.alerts || []; delete st.alerts; // CI (scripts/social/auto.mjs) mở issue cho từng cảnh báo – giao 1 lần
    st.alerted = Object.fromEntries(Object.entries(st.alerted || {}).filter(([, t]) => now - t < 30 * 864e5));
    await setMeta(db, 'auto_state', st); return rec;
  };
  if (!cfg.on) { rec.stop = 'off'; return save(); }
  { const yc = await all(db, "SELECT channel_id FROM dist_ext WHERE platform = 'youtube' AND status = 'ok' LIMIT 5").catch(() => []); if (ytViaGc(cfg, yc)) { Object.assign(cfg, effPlats(cfg, yc)); rec.yt_via_gc = 1; } }
  const planNow = async () => { try { await ytSetup(db); await run(db, "DELETE FROM dist_social WHERE state = 'planned' AND source = 'auto' AND slot_ms BETWEEN ? AND ?", now - 90 * 864e5, now - MAX_LATE_MS); rec.rebalanced = (rec.rebalanced || 0) + await rebalanceDays(db, now, dayCap, 120, outOfTime); const p = await DIST.plan_run(db, {}, env); rec.rebalanced += await rebalanceDays(db, now, dayCap, 120, outOfTime); if (!dayCap) rec.pulled = await fillGaps(db, now, outOfTime); st.last_plan = now; rec.planned = (p && p.social) || 0; } catch (e) { rec.skipped.push({ why: 'plan-error', err: String(e && e.message).slice(0, 120) }); } }; // chỉ D1, 0 lượt GrabCast. Slot đã lỡ quá 12 giờ (GrabCast sập, lịch CI trễ) → xóa để xếp lại, không kẹt 'planned' mãi
  const queuedNew = await ytSetup(db).then(() => autoQueue(env, db, cfg, now)).catch(() => { rec.skipped.push({ why: 'auto-queue-error' }); return 0; }); rec.auto_queued = queuedNew;
  if (cfg.plan_daily && !outOfTime() && (queuedNew || now - (+st.last_plan || 0) > 20 * 36e5)) await planNow();

  /** Bình luận đầu qua GrabCast (§6c): nội dung sản xuất + link đếm click; gắn vào target options.first_comment (1 lệnh tạo bài – không có lệnh thứ 2 nên không thể đăng trùng,
   *  nội dung nằm trong dấu băm duyệt). Chỉ khi: công tắc fc bật · kênh GrabCast báo capabilities.first_comment · còn hạn mức kênh/ngày. → { text, why } */
  const gcFirstComment = (c, p, acc, ch) => {
    const f = firstComment({ ...c, lang: (c._it && c._it.lang) || c.lang }, p);
    if (!f.text) return f.mode === 'bio' ? { text: '', why: '' } : f;
    if (!cfg.fc.on) return { text: '', why: 'off' };
    if (!((acc && acc.capabilities) || {}).first_comment) return { text: '', why: 'no-capability' };
    if (fcLeft(st, cfg.fc, ch, now) <= 0) return { text: '', why: 'rate' };
    return f;
  };

  // ---- GrabCast client (ngân sách + cầu dao) ----
  let left = budgetLeft(st, cfg, now);
  const gc = gcClient(env, { fetcher, onCall: () => { rec.calls++; left--; } });
  const call = async (m, p, body, query, idem) => {
    if (left <= 0) throw stopErr(0, 'budget');
    const r = await gc(m, p, body, query, idem);
    if (breakerMs(r.status) || r.status === 504) throw Object.assign(stopErr(r.status, r.code || r.status), { problems: r.data && r.data.problems });
    return r;
  };
  const gcStop = e => { // lỗi dừng của GrabCast → cầu dao + đếm lượt lỗi liên tiếp (failover 5xx khi lặp)
    rec.stop = e.code; const ms = breakerMs(e.status) || (e.status === 504 ? 36e5 : 0);
    if (e.status === 401 || e.status === 403) pushAlert(st, 'gc-auth', `Lexkite autopilot: khóa GrabCast bị từ chối (${e.status} ${e.code}) nên không đăng được – kiểm tra secret GRABCAST_API_KEY trên Pages.`, now);
    if (ms) st.breaker = { until: now + ms, code: e.code, status: e.status, at: now };
    if (e.status >= 500 || e.status === 504) st.gc_err_runs = (+st.gc_err_runs || 0) + 1;
  };
  const gcUsable = () => gcConfigured(env) && !(st.breaker && st.breaker.until > now) && left >= 3;

  const brOpen = ch => { const b = ((st.meta || {}).br || {})[ch]; return !!(b && b.until > now); };
  const mch = (await metaChannels(env, db, cfg)).list, metaUp = mch.some(m => !brOpen(m.channel_id));
  // ---- 0) Phát hiện GrabCast TRỄ: bài đã lên lịch trên GrabCast, quá slot + 30 phút mà chưa đăng (xác nhận bằng GET posts/{id}, ≤ 3 lượt) ----
  let late = 0;
  if (cfg.provider === 'auto' && metaUp && gcUsable()) {
    try {
      const cand = (await all(db, "SELECT clip, channel_id, platform, slot_ms, post_id FROM dist_social WHERE slot_ms BETWEEN ? AND ? AND state = 'pushed' LIMIT 20", now - RESCUE_MAX_MS, now - LATE_MS))
        .filter(r => META_PLATS.includes(r.platform) && cfg.plats[r.platform] && r.post_id && !/^meta_/.test(r.post_id) && mch.some(m => m.channel_id === r.channel_id && !brOpen(m.channel_id))).slice(0, 6);
      for (const r of cand) {
        const b = await one(db, 'SELECT id, state FROM soc_board WHERE id = ?', await boardId(r.clip, r.channel_id)); if (!b || b.state !== 'scheduled') continue; // nháp chờ duyệt không phải "trễ"
        const g = await call('GET', 'posts/' + r.post_id); const s = String(((g.data && (g.data.post || g.data)) || {}).status || '');
        if (s === 'published') { await boardSync(db, [(g.data.post || g.data)]); await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'published', post_id: r.post_id }); continue; }
        if (MAYBE_LIVE.includes(s)) continue; // có thể đã lên kênh → không chuyển Meta, tránh đăng trùng
        late++;
      }
    } catch (e) { if (!e.stop) throw e; gcStop(e); }
  }
  // ---- 1) Chọn provider: thử GrabCast trước khi nó có vẻ dùng được; lỗi dừng ngay lượt này → chuyển Meta trong CÙNG lượt ----
  const metaOk = metaUp;
  let prov = decideProvider({ mode: cfg.provider, gcWhy: gcDownWhy(env, st, now) || (late ? 'late' : ''), metaOk }), gcRan = false;
  if (prov.cur === 'grabcast') {
    if (!gcConfigured(env)) rec.stop = 'no-key';
    else if (st.breaker && st.breaker.until > now) rec.stop = 'breaker';
    else if (left < 3) rec.stop = 'budget';
    else {
      try { await gcPass(); gcRan = true; st.gc_err_runs = 0; st.routes = routeRecord(st.routes, 'grabcast', { ok: true }, now); }
      catch (e) { if (!e.stop) throw e; gcStop(e); st.routes = routeRecord(st.routes, 'grabcast', { ok: false, code: e.code || e.status }, now); const w = gcDownWhy(env, st, now) || (immediateDown(e.status) ? 'down-' + (e.status === 504 ? 'timeout' : e.status) : ''); if (w) prov = decideProvider({ mode: cfg.provider, gcWhy: w, metaOk }); }
    }
  } else if (gcUsable()) {
    // FB/IG đi qua Meta (GrabCast trễ HOẶC chủ chọn tay 'meta') – GrabCast vẫn lo nền tảng khác (TikTok, YouTube GC) + hủy bài treo.
    // 03/12: trước đây chế độ tay 'meta' bỏ hẳn lượt GrabCast → TikTok + YouTube GC 0 bài từ 02/12 ("lượt GrabCast 0 · đường FB/IG meta (manual)").
    // 'meta' chỉ nghĩa là FB/IG đăng thẳng Graph API, không phải tắt GrabCast.
    try { await gcPass(META_PLATS); } catch (e) { if (!e.stop) throw e; gcStop(e); }
  }
  { const nf = noFallbackText(prov, cfg); if (nf) pushAlert(st, 'no-fallback:' + dayOf(now), nf, now); }
  { const d = routeAlerts(st.routes, now); st.routes = d.routes; for (const x of d.alerts) pushAlert(st, 'route-red:' + x.route + ':' + dayOf(now), `Lexkite autopilot: đường đăng ${x.route} đỏ ${x.minutes} phút (${x.code}).`, now); } // health thật từ lượt gọi thật – không thêm poll
  const prev = st.provider || { cur: 'grabcast' };
  if (prov.cur === 'meta' && prev.cur !== 'meta') {
    st.provider = { ...prov, since: now, prev: prev.cur };
    if (cfg.provider === 'auto') pushAlert(st, 'failover', `Lexkite social autopilot: GrabCast lỗi (${prov.why}) → FB/IG chuyển sang đăng thẳng qua Meta Graph API.`, now);
  } else if (prov.cur === 'grabcast' && prev.cur === 'meta') {
    if (gcRan || cfg.provider === 'grabcast' || !metaOk) { // chỉ coi là hồi phục khi lượt GrabCast thật sự chạy được (hoặc chuyển tay)
      st.provider = { ...prov, since: now, prev: 'meta' }; delete (st.alerted || {}).failover;
      if (gcRan && cfg.provider === 'auto') pushAlert(st, 'recovered:' + dayOf(now), 'Lexkite social autopilot: GrabCast đã hồi phục → quay về GrabCast.', now);
    } else prov = { ...prev, cur: 'meta' }; // GrabCast chưa chạy được (cầu dao 409/422, ngân sách…) → giữ Meta
  } else st.provider = { ...prev, ...prov, since: prev.since || now };
  rec.provider = { cur: prov.cur, why: prov.why };
  // ---- 2) Lượt Meta (FB/IG) ----
  if (prov.cur === 'meta') {
    if (rec.stop === 'no-key' || rec.stop === 'breaker' || rec.stop === 'budget') rec.stop = null;
    try { await metaPass(); } catch (e) { if (!e.metaStop) throw e; }
  } else if (cfg.carousel && metaUp && await one(db, "SELECT 1 AS x FROM dist_social WHERE slot_ms BETWEEN ? AND ? AND clip LIKE '%-cards' AND state IN ('planned', 'failed', 'pushed') LIMIT 1", now - MAX_LATE_MS, now + Math.min(cfg.lookahead_h, META_AHEAD_H) * 36e5)) {
    // Carousel ảnh (Slang Card) chỉ đi đường Meta kể cả khi GrabCast khỏe: Reel vẫn do GrabCast, lượt này chỉ đụng mục "-cards" (không có thì không gọi Meta gì cả)
    try { await metaPass(true); } catch (e) { if (!e.metaStop) throw e; }
  }
  // ---- 2b) Bình luận đầu của các Reel FB đã lên qua Meta (chạy cả khi đã quay về GrabCast: bài Meta cũ vẫn cần bình luận) ----
  try { await metaFcPass(); } catch (e) { rec.fc.skipped.push({ why: 'fc-pass:' + String((e && e.code) || (e && e.message) || 'error').slice(0, 60) }); }
  if (cfg.on) {
    rec.health = await chainHealth(db, cfg, now);
    const mf = await manifest(env).catch(() => null), newest = Math.max(0, ...((mf && mf.items) || []).map(x => Date.parse(x.created || '') || 0));
    rec.health.newest_days = newest ? Math.floor((now - newest) / 864e5) : null; rec.health.manifest = (mf && mf.source) || null;
    healthAlerts(rec.health, st, now);
  }
  return save();

  // ================= Lượt GrabCast (giữ nguyên logic PR #129) =================
  async function gcPass(skipPlats = []) {
    const failed = (r, why) => { const k = r.clip + '|' + r.channel_id, f = (st.fails = st.fails || {})[k] || { n: 0 }; st.fails[k] = { n: f.n + 1, at: now, why }; };
    let accounts = null;
    const getAccounts = async () => {
      if (accounts) return accounts;
      const ar = await call('GET', 'accounts'); if (ar.status >= 400) throw stopErr(ar.status, ar.code);
      accounts = ((ar.data && ar.data.accounts) || []).filter(a => !foreignAccount(a) && !pausedAccount(a)); return accounts; // không bao giờ đăng lên Page/IG GrabCast.click hay kênh đã Pause
    };
    // Hồi phục: hủy bài GrabCast còn treo của các bài Meta đã đăng thay (≤ 3 bài/lượt, theo chỉ mục soc_lock_cancel)
    for (const l of await all(db, "SELECT clip, channel_id, gc_post FROM soc_lock WHERE gc_cancel = 'pending' LIMIT 3")) {
      const g = await call('GET', 'posts/' + l.gc_post), s = String(((g.data && (g.data.post || g.data)) || {}).status || '');
      if (MAYBE_LIVE.includes(s)) { await setLock(db, l.clip, l.channel_id, { gc_cancel: 'dup' }); pushAlert(st, 'dup-published:' + l.clip + '|' + l.channel_id, `Lexkite autopilot: bài GrabCast ${l.clip} (${l.channel_id}) báo ${s} dù Meta đã đăng thay – có thể trùng, kiểm tra tay.`, now); continue; }
      if (g.status === 404 || ['canceled', 'deleted', 'draft', 'failed', 'missed'].includes(s)) { await setLock(db, l.clip, l.channel_id, { gc_cancel: 'done' }); continue; }
      if (s === 'published') { await setLock(db, l.clip, l.channel_id, { gc_cancel: 'dup' }); pushAlert(st, 'dup-published:' + l.clip + '|' + l.channel_id, `Lexkite autopilot: GrabCast đã đăng bài ${l.clip} (${l.channel_id}) dù Meta đã đăng thay – kiểm và xóa 1 bản.`, now); continue; }
      if (/schedul/.test(s)) await call('POST', `posts/${l.gc_post}/unschedule`, {});
      const c = await call('POST', `posts/${l.gc_post}/cancel`, {});
      await setLock(db, l.clip, l.channel_id, { gc_cancel: c.status < 400 ? 'done' : 'pending' });
    }
    // 1) Đồng bộ trạng thái nền (thưa: ≥ sync_h giờ)
    if (force_sync || now - (+(st.last_sync && st.last_sync.at) || 0) >= cfg.sync_h * 36e5) {
      const accs = await getAccounts(), hadCh = +(st.last_sync && st.last_sync.channels) || 0;
      await DIST.ext_sync(db, { accounts: accs.map(extAccount) }, env); // MỘT mapper (extAccount): Pause/health/avatar/ngày nối đầy đủ
      const pr = await call('GET', 'posts', null, { limit: 100 });
      if (pr.status < 400) await boardSync(db, (pr.data && pr.data.posts) || []);
      const pub = await mirrorPublished(db, (+(st.last_sync && st.last_sync.at) || 0) - 36e5);
      const syncSince = (+(st.last_sync && st.last_sync.at) || 0) - 36e5; await mirrorFailed(db, st, syncSince, now, async (pid, i) => { try { await call('POST', `posts/${pid}/retry`, {}, null, await idemKey(pid, 'retry', 'r' + i)); } catch (e) { if (e && (e.status === 409 || e.status === 422)) return; throw e; } });
      const old = left > STALE_RESERVE ? await reconcilePushed(db, { call, now, limit: Math.min(STALE_PER_SYNC, left - STALE_RESERVE), seen: new Set(((pr.data && pr.data.posts) || []).map(p => p && p.id)) }) : 0;
      st.last_sync = { at: now, posts: ((pr.data && pr.data.posts) || []).length, published: pub + old, channels: accs.length }; rec.synced = st.last_sync;
      if (accs.length > hadCh) { const q = await autoQueue(env, db, cfg, now).catch(() => 0); rec.auto_queued = (rec.auto_queued || 0) + q; if (cfg.plan_daily) await planNow(); } // vừa nối kênh mới → duyệt clip đạt QC + xếp lịch ngay, không đợi hôm sau
    }
    // 2) Bài đến hạn (trước đó: trần cứng 1 bài/kênh/ngày – dời bài dư sang ngày trống của kênh)
    try { rec.rebalanced = (rec.rebalanced || 0) + await rebalanceDays(db, now, dayCap, 120, outOfTime); } catch (e) { rec.skipped.push({ why: 'rebalance-error', err: String(e && e.message).slice(0, 120) }); }
    const due = pickDue((await DIST.social_due(db, { from: now + cfg.lead_min * 60e3, to: now + cfg.lookahead_h * 36e5 }, env)).rows, cfg, now).filter(r => !skipPlats.includes(r.platform) && !isCardClip(r.clip)); // carousel ảnh: chỉ đường Meta (GrabCast không có bài nhiều ảnh)
    rec.due = due.length;
    const manual = cfg.auto_approve ? await manualCounts(db) : {}, manualFc = cfg.auto_approve ? await manualCounts(db, { fc: true }) : {};
    let done = 0;
    // Bài đã tạo mà chưa lên lịch: social_due không còn trả về (state 'pushed') nên phải gom riêng – vừa bật tự duyệt, hoặc lần lên lịch trước lỗi. Slot đã qua → đăng sớm nhất có thể.
    for (const b of await all(db, "SELECT id, post_id, clip, accounts, plats, want_at, state, approved_by, fc FROM soc_board WHERE state IN ('review', 'approved') AND by_who = ? AND post_id IS NOT NULL ORDER BY want_at LIMIT 10", AUTO_WHO)) {
      if (done >= cfg.max_per_run) break;
      let a = [], p = []; try { a = JSON.parse(b.accounts || '[]'); p = JSON.parse(b.plats || '[]'); } catch (e) { continue; }
      const plat = platOf({ platform: p[0] || '' }), ch = `gc-${plat}-${a[0]}`;
      if (a.length !== 1 || skipPlats.includes(plat) || !cfg.plats[plat]) continue;
      if (b.state === 'approved' ? b.approved_by !== AUTO_WHO : !canAutoApprove(cfg, plat, b.fc ? manualFc : manual)) continue; // bài duyệt tay do board/approve lo; chưa đủ điều kiện thì chờ người (bài có bình luận đầu: đếm riêng)
      const fk = 'r|' + b.clip + '|' + ch; if (gaveUp((st.fails || {})[fk], now)) { rec.skipped.push({ clip: b.clip, ch, why: 'gave-up' }); continue; }
      if (((st.fails || {})[fk] || {}).n >= MAX_TRIES) delete st.fails[fk]; // hết hạn bỏ cuộc → thử lại
      const lk = await lockOf(db, b.clip, ch); if (lk && lk.provider === 'meta') continue;
      done++; const before = rec.scheduled;
      const giveUp = () => { const f = (st.fails = st.fails || {})[fk] || { n: 0 }; st.fails[fk] = { n: f.n + 1, at: now, why: 'schedule' }; if (f.n + 1 >= MAX_TRIES) pushAlert(st, `gave-up:${b.clip}|${ch}`, `Lexkite autopilot: bài ${b.clip} ở ${ch} lên lịch lỗi ${f.n + 1} lần, đã dừng thử – xem ở Quản trị › Hàng đợi.`, now); };
      try { await approveAndSchedule(db, call, b.id, b.post_id, { clip: b.clip, channel_id: ch, slot_ms: Math.max(+b.want_at || 0, now + cfg.lead_min * 60e3) }, rec); }
      catch (e) { if (e.stop && (e.status === 409 || e.status === 422)) giveUp(); throw e; }
      if (rec.scheduled === before && !rec.skipped.some(x => x.clip === b.clip && x.ch === ch && isDeferral(x.why))) giveUp(); // hoãn (sổ cái / trần nền tảng) không phải lỗi
    }
    const clips = due.length ? await clipsFor(env, due.slice(0, cfg.max_per_run * 2).map(r => r.clip)) : new Map();
    for (const r of due) {
      if (done >= cfg.max_per_run || outOfTime()) break;
      if (((st.fails || {})[r.clip + '|' + r.channel_id] || {}).n >= MAX_TRIES) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'gave-up' }); continue; } // lỗi lặp lại → chờ người xem (không đốt lượt GrabCast)
      const lk = await lockOf(db, r.clip, r.channel_id); if (lk && lk.provider === 'meta') { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'meta' }); continue; } // Meta đã nhận bài này
      const bid = await boardId(r.clip, r.channel_id), ex = await one(db, 'SELECT id, post_id, state, fc FROM soc_board WHERE id = ?', bid);
      if (ex && ex.post_id) { // đã tạo bài ở lượt trước
        if (ex.state === 'review' && canAutoApprove(cfg, r.platform, ex.fc ? manualFc : manual)) { done++; await approveAndSchedule(db, call, ex.id, ex.post_id, r, rec); }
        else if (['scheduled', 'published'].includes(ex.state)) await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'pushed', post_id: ex.post_id });
        else rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'waiting-approval' });
        continue;
      }
      // bài tay (Hàng đợi/Soạn bài) đã có cho clip + tài khoản này → không tạo bài trùng
      const dup = (await all(db, "SELECT post_id, accounts FROM soc_board WHERE clip = ? AND post_id IS NOT NULL AND state NOT IN ('idea', 'draft') LIMIT 50", r.clip)).find(x => { try { return JSON.parse(x.accounts || '[]').includes(String(r.account_id)); } catch (e) { return false; } });
      if (dup) { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'pushed', post_id: dup.post_id }); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'exists' }); continue; }
      const c = clips.get(r.clip); if (!c) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'clip-not-approved' }); continue; }
      const a = (await getAccounts()).find(x => String(x.id) === String(r.account_id));
      if (!a) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'account-gone' }); continue; }
      const h = healthOf(a, []); if (h.state === 'reconnect' || h.state === 'limit') { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: h.state }); continue; }
      { // CỔNG đúng page/ngôn ngữ/giờ (chủ 23/11, _social_audit.js): sai ngôn ngữ page → không đăng (đánh dấu lỗi để người xem); giờ cao điểm do bộ xếp lịch + rebalanceDays giữ, audit/CI báo nếu còn lệch
        const x = (await chanCfg(db, r.channel_id).catch(() => ({ cfg: {} }))).cfg || {}, lang = (x.lang || langOfChannel(a.name || a.title || '') || 'en').toLowerCase(), v = postViolation({ lang, tz: LANG_TZ[lang] || x.tz }, c._it || c, r.slot_ms);
        if (v && v.code === 'wrong-lang') { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: 'gate-wrong-lang' }); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'gate-wrong-lang' }); continue; }
      }
      done++;
      const p = platOf(a), P = PLAT[p] || {}, acc = { id: a.id, p, kind: (a.kinds || []).includes(P.kind) ? P.kind : ((a.kinds || [])[0] || P.kind) };
      const meta = r.meta || {};
      if (meta.no_keyword) { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: 'no-metadata' }); failed(r, 'no-metadata'); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'no-metadata' }); pushAlert(st, 'no-metadata:' + r.clip, `Lexkite autopilot: clip ${r.clip} không có tiêu đề/điểm học nên không đăng (tiêu đề sẽ là id). Xem scripts/video/shorts-meta.mjs.`, now); continue; }
      try {
        const mid = await pushClip(env, c, call, origin);
        const body = bodyFor({ ...c, title: meta.title || c.title, description: meta.description || c.description, hashtags: meta.description ? [] : c.hashtags }, mid, [acc]);
        // Bình luận đầu (§6c): chỉ khi GrabCast báo kênh có quyền first_comment (capabilities), còn hạn mức kênh/ngày; IG/TikTok: link bio, không bình luận.
        const fc = gcFirstComment(c, p, a, r.channel_id); if (fc.text) { body.targets[0].options = { ...body.targets[0].options, first_comment: fc.text }; body.caption = fcCaption(body.caption, p); }
        const v = validateCompose({ caption: body.caption, title: body.title, clip: c.id }, [p]).filter(x => x.lv === 'error');
        if (v.length) { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: 'invalid:' + v.map(x => x.code).join(',') }); failed(r, 'invalid'); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'invalid' }); continue; }
        const cr = await call('POST', 'posts', body, null, await createKey(r.clip, r.channel_id, body));
        const pid = String((cr.data && (cr.data.post || cr.data).id) || '');
        if (cr.status >= 400 || !/^[A-Za-z0-9_-]{1,100}$/.test(pid)) { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: 'create:' + (cr.code || cr.status) }); failed(r, 'create'); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'create-' + (cr.code || cr.status) }); continue; }
        const t = Date.now();
        await run(db, `INSERT INTO soc_board (id, post_id, clip, title, caption, accounts, plats, template, hook, cefr, state, mode, want_at, hash, note, created, updated, by_who, fc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'review', 'sched', ?, NULL, 'autopilot', ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET post_id = excluded.post_id, state = 'review', want_at = excluded.want_at, hash = NULL, approved_by = NULL, approved_at = NULL, updated = excluded.updated, fc = excluded.fc`,
          bid, pid, c.id, String(body.title || '').slice(0, 200), String(body.caption || '').slice(0, 2200), JSON.stringify([String(a.id)]), JSON.stringify([p]), c.template || null, c.hook || null, c.cefr || null, r.slot_ms, t, t, AUTO_WHO, fc.text || null);
        await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'pushed', post_id: pid });
        rec.created++; if (fc.text) { fcCount(st, r.channel_id, now); rec.fc.attached++; } else if (fc.why) rec.fc.skipped.push({ clip: r.clip, ch: r.channel_id, why: fc.why });
        if (canAutoApprove(cfg, r.platform, fc.text ? manualFc : manual)) await approveAndSchedule(db, call, bid, pid, r, rec); else rec.review++;
      } catch (e) {
        if (e.stop && (e.status === 409 || e.status === 422)) { // lỗi NỘI DUNG của clip này: vẫn dừng lượt, nhưng phải tính cho clip – không thì lượt nào cũng kẹt đúng clip đầu hàng và chặn mọi bài sau
          if (/media|validation/.test(e.code)) await run(db, 'DELETE FROM soc_meta WHERE k = ?', 'media:' + r.clip); // media cache hết hạn → lượt sau tải lại
          const why = String(e.code) + (problemCodes(e.problems) ? ':' + problemCodes(e.problems) : ''); await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: why.slice(0, 120) }); failed(r, why);
          if (st.fails[r.clip + '|' + r.channel_id].n >= MAX_TRIES) pushAlert(st, `gave-up:${r.clip}|${r.channel_id}`, `Lexkite autopilot: bài ${r.clip} ở ${r.channel_id} bị từ chối ${MAX_TRIES} lần (${e.code}), đã bỏ qua để bài khác chạy tiếp – xem ở Quản trị › Hàng đợi.`, now);
        }
        if (e.stop) throw e;
        await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: String(e.code || 'error') }); failed(r, String(e.code || 'error'));
        rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: String(e.code || 'error') });
      }
    }
  }

  // ================= Lượt Meta (dự phòng FB/IG) =================
  async function metaPass(cardsOnly = false) {
    const M = rec.meta, ms = st.meta = st.meta || {}, br = ms.br = ms.br || {}, th = ms.th = ms.th || {};
    let mleft = metaLeft(st, cfg, now);
    const onCall = () => { M.calls++; mleft--; };
    const stopAll = () => { M.stop = 'budget'; throw Object.assign(new Error('meta-stop'), { metaStop: true }); };
    /** Dừng RIÊNG 1 kênh (token/quyền 12 giờ · giới hạn 2 giờ · sập 1 giờ) – kênh khác vẫn chạy. */
    const chStop = async (ch, kind, code, status = 'revoked') => {
      const ttl = kind === 'token' || kind === 'perm' ? 12 * 36e5 : kind === 'rate' ? 2 * 36e5 : 36e5;
      br[ch] = { until: now + ttl, kind, code, at: now }; M.stop = ch + ' ' + kind + ':' + code;
      if (kind === 'token' || kind === 'perm') { pushAlert(st, 'meta-token:' + ch, `Lexkite autopilot: token Meta của kênh ${ch} bị thu hồi/thiếu quyền (${code}) – bấm Kết nối lại: ${reconnectUrl(ch)}`, now); await markToken(db, ch, status, code); }
      else pushAlert(st, 'meta-down:' + kind, `Lexkite autopilot: Meta API lỗi ở kênh ${ch} (${kind} ${code}) – kênh này dừng ${Math.round(ttl / 36e5)} giờ.`, now);
      throw Object.assign(new Error('meta-stop'), { metaStop: true, ch });
    };
    const { list: mlist } = await metaChannels(env, db, cfg), cache = new Map(), dead = new Set();
    /** Client + sức khỏe token (≤ 1 lần/ngày/kênh: FB debug_token · IG refresh khi còn ≤ 10 ngày) cho 1 kênh. null = kênh không dùng được lượt này. */
    const chan = async ch => {
      if (cache.has(ch)) return cache.get(ch);
      const m = mlist.find(x => x.channel_id === ch); let C = null;
      if (m && !(br[ch] && br[ch].until > now)) {
        let tok = await tokenOf(env, db, m);
        if (tok) {
          const h = th[ch] || {};
          if (now - (+h.at || 0) > 864e5) {
            if (mleft <= 2) stopAll();
            if (m.platform === 'facebook_page') {
              const t = await tokenHealth(metaClient(env, { token: tok, host: 'fb', fetcher, onCall }), m.target_id, now); th[ch] = t;
              if (!t.ok && t.why === 'revoked') { cache.set(ch, null); dead.add(ch); await chStop(ch, 'token', t.code || 'revoked').catch(() => {}); return null; }
              if (!t.ok) pushAlert(st, 'meta-token:' + ch + ':' + t.why, `Lexkite autopilot: token Page ${ch} ${t.why}${t.expires_at ? ' – hết hạn ' + new Date(t.expires_at).toISOString().slice(0, 10) : ''}${t.data_access_expires_at ? ' – quyền dữ liệu hết hạn ' + new Date(t.data_access_expires_at).toISOString().slice(0, 10) : ''}${(t.missing || []).length ? ' – thiếu ' + t.missing.join(',') : ''}. Kết nối lại: ${reconnectUrl(ch)}`, now);
            } else {
              th[ch] = { ok: true, at: now, expires_at: +m.expires_at || 0 };
              if (igNeedsRefresh(m, env, now)) {
                const rf = await refreshIg(env, db, m, tok, { fetcher, now, onCall });
                if (rf.ok) { th[ch] = { ok: true, at: now, expires_at: rf.expires_at, refreshed: now }; tok = await tokenOf(env, db, { ...m, src: 'd1' }) || tok; }
                else {
                  th[ch] = { ok: false, at: now, why: 'refresh-failed', code: rf.code, expires_at: +m.expires_at || 0 };
                  pushAlert(st, 'meta-token:' + ch + ':refresh', `Lexkite autopilot: refresh token Instagram ${ch} lỗi (${rf.code})${m.expires_at ? ' – token hết hạn ' + new Date(+m.expires_at).toISOString().slice(0, 10) : ''}. Kết nối lại: ${reconnectUrl(ch)}`, now);
                  if (rf.kind === 'token') { cache.set(ch, null); dead.add(ch); await chStop(ch, 'token', rf.code, 'refresh-failed').catch(() => {}); return null; }
                }
              } else if (m.expires_at && +m.expires_at - now < 3 * 864e5) pushAlert(st, 'meta-token:' + ch + ':expiring', `Lexkite autopilot: token Instagram ${ch} hết hạn ${new Date(+m.expires_at).toISOString().slice(0, 10)} mà chưa refresh được – Kết nối lại: ${reconnectUrl(ch)}`, now);
            }
          }
          const raw = metaClient(env, { token: tok, host: m.kind === 'igfb' ? 'fb' : KIND[m.platform], fetcher, onCall }); // 'igfb' = IG qua Page token (migrate từ GrabCast): graph.facebook.com, không refresh
          const mc = async (...a) => { if (mleft <= 0) stopAll(); const r = await raw(...a); if (r.kind) await chStop(ch, r.kind, r.code); return r; };
          mc.ver = raw.ver; mc.tok = raw.tok;
          C = { m, mc, quota: null, err: async e => { if (e && e.meta && e.kind) await chStop(ch, e.kind, e.code); return e; } };
        }
      }
      cache.set(ch, C); return C;
    };
    for (const m of mlist) await chan(m.channel_id).catch(e => { if (e.metaStop && e.ch) dead.add(e.ch); else throw e; }); // sức khỏe/refresh token mỗi kênh (≤ 1 lần/ngày) – kể cả khi chưa có bài
    const served = new Set(mlist.map(m => m.channel_id));
    await run(db, "DELETE FROM soc_ledger WHERE EXISTS (SELECT 1 FROM dist_social d WHERE d.clip = soc_ledger.clip AND d.channel_id = soc_ledger.channel_id AND d.state IN ('failed', 'planned')) AND NOT EXISTS (SELECT 1 FROM soc_lock l WHERE l.clip = soc_ledger.clip AND l.channel_id = soc_ledger.channel_id AND (l.state IN ('posted', 'scheduled') OR ((l.container IS NOT NULL OR l.meta_id IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM dist_social d2 WHERE d2.clip = l.clip AND d2.channel_id = l.channel_id AND d2.state = 'failed'))))").catch(() => {}); // chỗ giữ của lần thử hỏng cũ (bài chưa đăng) không được chặn các bài khác của kênh
    const rows = (await all(db, "SELECT clip, channel_id, platform, slot_ms, state, post_id FROM dist_social WHERE slot_ms BETWEEN ? AND ? AND state IN ('planned', 'failed', 'pushed') AND platform IN ('facebook_page', 'instagram') ORDER BY slot_ms LIMIT 60", now - RESCUE_MAX_MS, now + Math.min(cfg.lookahead_h, META_AHEAD_H) * 36e5))
      .filter(r => META_PLATS.includes(r.platform) && cfg.plats[r.platform] && ['planned', 'failed', 'pushed'].includes(r.state) && (r.state !== 'planned' || r.slot_ms >= now - MAX_LATE_MS) && (cardsOnly ? isCardClip(r.clip) : !isCardClip(r.clip) || cfg.carousel));
    for (const r of rows) if (!served.has(r.channel_id)) rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'meta-no-token' });
    const mine = rows.filter(r => served.has(r.channel_id));
    rec.meta.rows = rows.length; rec.meta.mine = mine.length; // chẩn đoán: vì sao lượt Meta 0 lượt gọi (bao nhiêu dòng được chọn / có token)
    const manual = cfg.auto_approve ? await manualCounts(db) : {}, manualFc = cfg.auto_approve ? await manualCounts(db, { fc: true }) : {};
    const clips = mine.length ? await clipsFor(env, mine.slice(0, 20).map(r => r.clip)) : new Map();
    let acts = 0;
    for (const r of mine) {
      if (acts >= cfg.max_per_run || outOfTime()) break;
      if (dead.has(r.channel_id) || (br[r.channel_id] && br[r.channel_id].until > now)) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'meta-channel-paused' }); continue; }
      const fk = 'm|' + r.clip + '|' + r.channel_id; if (((st.fails || {})[fk] || {}).n >= MAX_TRIES) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'meta-gave-up' }); continue; }
      const mfail = async (why, code) => { const f = (st.fails = st.fails || {})[fk] || { n: 0 }; st.fails[fk] = { n: f.n + 1, at: now, why: why + ':' + code }; await setLock(db, r.clip, r.channel_id, { err: (why + ':' + code).slice(0, 200) }); await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'failed', err: ('meta-' + why + ':' + code).slice(0, 120) }); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'meta-' + why }); await releaseLedger(db, r.channel_id, r.clip); }; // lỗi → trả chỗ trong sổ cái (trước đây giữ 4 giờ/1 bài-ngày của kênh dù không đăng được gì)
      let lock = await lockOf(db, r.clip, r.channel_id);
      if (lock && lock.provider !== 'meta') { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'lock-' + lock.provider }); continue; }
      // --- duyệt: chỉ bài ĐÃ DUYỆT (tay hoặc tự duyệt đủ điều kiện) mới công khai ---
      const bid = await boardId(r.clip, r.channel_id); let b = await one(db, 'SELECT * FROM soc_board WHERE id = ?', bid);
      const c = clips.get(r.clip);
      if (!b) {
        if (!c) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'clip-not-approved' }); continue; }
        const due = (await DIST.social_due(db, { from: r.slot_ms, to: r.slot_ms, channel_id: r.channel_id }, env)).rows.find(x => x.clip === r.clip) || {}, meta = due.meta || {};
        if (meta.no_keyword) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'no-metadata' }); continue; }
        const body = bodyFor({ ...c, title: meta.title || c.title, description: meta.description || c.description, hashtags: meta.description ? [] : c.hashtags }, 'meta', [{ id: 0, p: r.platform }]);
        // Bình luận đầu đường Meta (§6c): chỉ FB (IG: link bio). Lượt sau khi Reel đã lên, metaFcPass đăng 1 bình luận của Page (Graph /{video-id}/comments).
        const f = r.platform === 'facebook_page' && cfg.fc.on && fcLeft(st, cfg.fc, r.channel_id, now) > 0 ? firstComment({ ...c, lang: (c._it && c._it.lang) || c.lang }, r.platform) : { text: '' };
        if (f.text) { body.caption = fcCaption(body.caption, r.platform); fcCount(st, r.channel_id, now); rec.fc.attached++; } else if (f.why && f.why !== 'bio') rec.fc.skipped.push({ clip: r.clip, ch: r.channel_id, why: f.why });
        const ok = canAutoApprove(cfg, r.platform, f.text ? manualFc : manual), t = Date.now();
        await run(db, `INSERT INTO soc_board (id, post_id, clip, title, caption, accounts, plats, template, hook, cefr, state, mode, want_at, hash, approved_by, approved_at, note, created, updated, by_who, fc) VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sched', ?, NULL, ?, ?, 'meta', ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
          bid, c.id, String(body.title || '').slice(0, 200), String(body.caption || '').slice(0, 2200), JSON.stringify([r.channel_id.split('-').pop()]), JSON.stringify([r.platform]), c.template || null, c.hook || null, c.cefr || null, ok ? 'approved' : 'review', r.slot_ms, ok ? AUTO_WHO : null, ok ? t : null, t, t, AUTO_WHO, f.text || null);
        b = await one(db, 'SELECT * FROM soc_board WHERE id = ?', bid);
        if (!ok) { rec.review++; rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'waiting-approval' }); continue; }
      }
      if (b.state === 'published') { await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: 'published', post_id: r.post_id || b.post_id }); continue; }
      if (!['approved', 'scheduled'].includes(b.state) || !b.approved_by) {
        if (b.state === 'review' && canAutoApprove(cfg, r.platform, b.fc ? manualFc : manual)) { await run(db, "UPDATE soc_board SET state = 'approved', approved_by = ?, approved_at = ?, updated = ? WHERE id = ?", AUTO_WHO, now, now, bid); b.state = 'approved'; }
        else { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'waiting-approval' }); continue; }
      }
      if (!c) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'clip-not-approved' }); continue; }
      if (isCardClip(r.clip) && (c._it.cards_ok !== true || !c._it.qa || c._it.qa.status !== 'pass' || c.cards.length < 2)) { await mfail('cards', 'gate'); continue; } // cổng QC carousel: cards.json ok + QA đạt (metadata đã qua no_keyword) – trước khóa/sổ cái, không tốn lượt
      // --- khóa chống trùng (PK clip + kênh): chỉ 1 lượt/1 provider nhận bài ---
      const gcPid = (b.post_id && !/^meta_/.test(b.post_id)) ? b.post_id : (r.post_id && !/^meta_/.test(r.post_id) ? r.post_id : null);
      if (!lock) {
        const ins = await run(db, "INSERT INTO soc_lock (clip, channel_id, platform, provider, state, slot_ms, gc_post, created, updated) VALUES (?, ?, ?, 'meta', 'claimed', ?, ?, ?, ?) ON CONFLICT(clip, channel_id) DO NOTHING", r.clip, r.channel_id, r.platform, r.slot_ms, gcPid, now, now);
        if (!ins || !ins.meta || ins.meta.changes !== 1) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'locked' }); continue; }
        lock = await lockOf(db, r.clip, r.channel_id);
      }
      // --- bài GrabCast tương ứng: GET (chưa published?) + hủy lịch nếu gọi được ---
      let gcSchedUnreach = false;
      if (gcPid && !lock.gc_cancel) {
        let handled = false;
        if (gcConfigured(env) && left >= 2 && !(st.breaker && st.breaker.until > now && [401, 403].includes(+st.breaker.status))) {
          try {
            const g = await gc('GET', 'posts/' + gcPid); const s = String(((g.data && (g.data.post || g.data)) || {}).status || '');
            if (g.status < 400) {
              if (s === 'published' || MAYBE_LIVE.includes(s)) { await boardSync(db, [(g.data.post || g.data)]); await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: s === 'published' ? 'published' : 'pushed', post_id: gcPid }); await setLock(db, r.clip, r.channel_id, { provider: 'grabcast', state: 'posted', gc_cancel: 'n/a' }); continue; }
              if (/schedul|publishing|processing/.test(s)) { const u = await gc('POST', `posts/${gcPid}/unschedule`, {}); if (u.status >= 400) throw Object.assign(new Error('x'), { unsched: true }); }
              await gc('POST', `posts/${gcPid}/cancel`, {});
              await setLock(db, r.clip, r.channel_id, { gc_cancel: 'done' }); handled = true;
            } else if (g.status === 404) { await setLock(db, r.clip, r.channel_id, { gc_cancel: 'done' }); handled = true; }
          } catch (e) { /* GrabCast không trả lời – xử lý như không gọi được */ }
        }
        if (!handled) { await setLock(db, r.clip, r.channel_id, { gc_cancel: 'pending' }); gcSchedUnreach = b.state === 'scheduled'; }
        lock = await lockOf(db, r.clip, r.channel_id);
      } else if (lock.gc_cancel === 'pending') gcSchedUnreach = b.state === 'scheduled';
      const step = metaStep({ platform: r.platform, slot_ms: r.slot_ms, lock, state: r.state, gcScheduledUnreachable: gcSchedUnreach }, now);
      if (step === 'done' || step === 'wait') { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: step === 'wait' ? 'meta-wait' : 'meta-done:' + ((lock && lock.state) || '') }); continue; }
      if (step === 'too-late') { await setLock(db, r.clip, r.channel_id, { state: 'skipped', err: 'too-late' }); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'too-late' }); continue; }
      if (['fb', 'ig-container'].includes(step) && !(await claimLedger(db, r.channel_id, r.clip, Math.max(r.slot_ms, now), now, await ledgerRule(db, r.channel_id)))) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'ledger-gap', by: await ledgerBlocker(db, r.channel_id, r.clip, Math.max(r.slot_ms, now)) }); continue; } // bài trễ không dồn một lúc
      const C = await chan(r.channel_id).catch(e => { if (e.metaStop && e.ch) { dead.add(e.ch); return null; } throw e; });
      if (!C) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'meta-channel-paused' }); continue; }
      const mc = C.mc, mErr = C.err, tgt = C.m.target_id;
      acts++;
      const card = isCardClip(r.clip), abs = u => new URL(u, 'https://lexkite.com').toString();
      let card_urls = [];
      if (card) { // URL ký từng ảnh JPEG (cổng QC cards_ok/QA đã kiểm trước sổ cái)
        for (let i = 0; i < c.cards.length; i++) { const u = await signed(env, c._it, 'card' + (i + 1), 6 * 3600); if (u) card_urls.push(abs(u)); }
        if (card_urls.length !== c.cards.length) { await mfail('clip', 'not-on-drive'); continue; }
      }
      let file_url = '';
      if (!card) { const url = await signed(env, c._it, 'video', 6 * 3600); if (!url) { await mfail('clip', 'not-on-drive'); continue; } file_url = abs(url); }
      const cu = !card && c.cover && r.platform === 'instagram' ? await signed(env, c._it, 'cover', 6 * 3600).catch(() => '') : '', cover_url = cu ? new URL(cu, 'https://lexkite.com').toString() : ''; // bìa Reels = ảnh bìa của clip (không có → Meta lấy khung đầu)
      try {
        if (step === 'fb-check') {
          const s = await fbStatus(mc, lock.meta_id, card);
          if (s.ok && s.published) { await setLock(db, r.clip, r.channel_id, { state: 'posted', permalink: s.permalink || lock.permalink }); await done(r, bid, lock.meta_id, 'fb', s.permalink || lock.permalink, true); }
          continue;
        }
        if (step === 'fb') {
          if (lock.meta_id && lock.state === 'claimed') { // lượt trước chết sau bước start → xem video đó đã lên chưa (không đăng lần 2)
            const s = await fbStatus(mc, lock.meta_id);
            if (s.ok && s.published) { await setLock(db, r.clip, r.channel_id, { state: 'posted', permalink: s.permalink }); await done(r, bid, lock.meta_id, 'fb', s.permalink, true); continue; }
          }
          if (card) { // bài nhiều ảnh – chống trùng như Reel: id ảnh lưu ngay (soc_lock.parts), dấu "đang gọi feed" lưu TRƯỚC lệnh feed; lượt sau dùng lại ảnh + tra bài có sẵn trước khi gọi feed
            let pr = (() => { try { return JSON.parse(lock.parts || '{}'); } catch (e) { return {}; } })(); const was = pr, put = o => { pr = { ...pr, ...o }; return setLock(db, r.clip, r.channel_id, { state: 'claimed', parts: JSON.stringify(pr) }); };
            const out = await fbCarousel(mc, tgt, { image_urls: card_urls, message: b.caption, at: r.slot_ms, now, photo_ids: was.photos || [], recheck: !!was.feeding, onPhoto: ids => put({ photos: ids }), onFeed: () => put({ feeding: true }) }).catch(async e => { throw await mErr(e); });
            await setLock(db, r.clip, r.channel_id, { state: out.scheduled ? 'scheduled' : 'posted', meta_id: out.post_id, permalink: out.permalink, err: null });
            await done(r, bid, out.post_id, 'fb', out.permalink, !out.scheduled);
            if (out.scheduled) M.scheduled++; else M.posted++;
            continue;
          }
          const bytes = lock.meta_id && lock.state === 'claimed' ? null : await videoBytes(env, c._it); // video_id đã có → rupload đã xong ở lượt trước
          const out = await fbReel(mc, tgt, { file_url, bytes, description: b.caption, title: b.title, at: r.slot_ms, now, video_id: lock.meta_id && lock.state === 'claimed' ? lock.meta_id : '', onStart: vid => setLock(db, r.clip, r.channel_id, { meta_id: vid }) }).catch(async e => { throw await mErr(e); });
          await setLock(db, r.clip, r.channel_id, { state: out.scheduled ? 'scheduled' : 'posted', meta_id: out.video_id, permalink: out.permalink, err: null });
          await done(r, bid, out.video_id, 'fb', out.permalink, !out.scheduled);
          if (out.scheduled) M.scheduled++; else M.posted++;
          continue;
        }
        if (step === 'ig-container') {
          const cid = await (card ? igCarouselContainer(mc, tgt, { image_urls: card_urls, caption: b.caption, kids: (() => { try { return JSON.parse(lock.parts || '{}').kids || []; } catch (e) { return []; } })(), onChild: kids => setLock(db, r.clip, r.channel_id, { parts: JSON.stringify({ kids }) }) }) : igContainer(mc, tgt, { video_url: file_url, caption: b.caption, cover_url })).catch(async e => { throw await mErr(e); });
          await setLock(db, r.clip, r.channel_id, { container: cid, err: null }); M.containers++;
          if (now < r.slot_ms - IG_EARLY_MS) continue;
          lock = await lockOf(db, r.clip, r.channel_id);
          for (let i = 0; i < 2; i++) { await sleep(20e3); const s = await igStatus(mc, cid); if (s.code !== 'IN_PROGRESS') break; } // tới giờ ngay: chờ ngắn (≤ 2 lần × 20 s), còn lại để lượt sau
        }
        // ig-check
        const s = await igStatus(mc, lock.container);
        if (s.code === 'IN_PROGRESS' || s.code === '') { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'ig-processing' }); continue; }
        if (s.code === 'EXPIRED') { await setLock(db, r.clip, r.channel_id, { container: null }); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'ig-expired' }); continue; }
        if (s.code === 'ERROR') { await setLock(db, r.clip, r.channel_id, { container: null }); await mfail('ig-container', s.detail || 'ERROR'); continue; }
        if (s.code === 'PUBLISHED') { await setLock(db, r.clip, r.channel_id, { state: 'posted' }); await done(r, bid, lock.meta_id || lock.container, 'ig', lock.permalink || '', true); continue; }
        if (!C.quota) C.quota = await igQuota(mc, tgt);
        const quota = C.quota;
        if (quota.ok && quota.used >= quota.cap) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'ig-limit' }); continue; }
        const pub = await igPublish(mc, tgt, lock.container).catch(async e => { throw await mErr(e); });
        if (quota.ok) quota.used++;
        await setLock(db, r.clip, r.channel_id, { state: 'posted', meta_id: pub.media_id, permalink: pub.permalink, err: null });
        await done(r, bid, pub.media_id, 'ig', pub.permalink, true); M.posted++;
      } catch (e) {
        if (e.metaStop) { if (e.ch) { dead.add(e.ch); continue; } throw e; }
        if (e.step === 'upload') await setLock(db, r.clip, r.channel_id, { meta_id: null }).catch(() => {}); // video_id của lượt hỏng không có byte → lượt sau phải start + upload lại (trước đây bỏ qua upload rồi finish hỏng mãi)
        await mfail(e.step || 'error', (e.code || 'error') + (e.detail ? ' ' + e.detail : ''));
      }
    }
  }
  /** Bình luận đầu đường Meta (§6c): ≤ 3 Reel/lượt có soc_lock.fc_state due|retry|unknown (chỉ mục soc_lock_fc), Reel đã lên ≤ 48 giờ.
   *  Mỗi bài tối đa 1 bình luận: lần thử > 1 hoặc lần trước hết giờ chờ → GET bình luận của Page trước, có rồi thì chỉ ghi 'done' (không đăng lần 2).
   *  Thử ≤ cfg.fc.max_tries lần; lỗi quyền (thiếu pages_manage_engagement) → 'no-perm' + 1 cảnh báo, KHÔNG dừng kênh (bài vẫn đăng bình thường). */
  async function metaFcPass() {
    if (!cfg.fc.on) return;
    const pend = await all(db, "SELECT clip, channel_id, meta_id, fc_state, fc_tries, updated FROM soc_lock WHERE fc_state IN ('due', 'retry', 'unknown') LIMIT 10");
    if (!pend.length) return;
    const { list } = await metaChannels(env, db, cfg), ms = st.meta = st.meta || {}, br = ms.br || {};
    let mleft = metaLeft(st, cfg, now), n = 0;
    for (const l of pend) {
      if (n >= 3 || mleft <= 2) break;
      const m = list.find(x => x.channel_id === l.channel_id && x.platform === 'facebook_page');
      if (!m || (br[l.channel_id] && br[l.channel_id].until > now) || !/^[\d_]{5,60}$/.test(String(l.meta_id || ''))) continue; // Reel: id số · bài carousel: <page>_<post>
      if (now - (+l.updated || 0) > 48 * 36e5 && l.fc_state !== 'due') { await setLock(db, l.clip, l.channel_id, { fc_state: 'gave-up' }); continue; }
      const b = await one(db, 'SELECT fc FROM soc_board WHERE id = ?', await boardId(l.clip, l.channel_id)), text = String((b && b.fc) || '');
      if (!text) { await setLock(db, l.clip, l.channel_id, { fc_state: 'none' }); continue; }
      const tok = await tokenOf(env, db, m); if (!tok) continue;
      n++; const mc = metaClient(env, { token: tok, host: 'fb', fetcher, onCall: () => { rec.meta.calls++; mleft--; } }), link = (/https:\/\/lexkite\.com\/api\/go\/\S+/.exec(text) || [''])[0], tries = +l.fc_tries || 0;
      if (tries > 0 || l.fc_state === 'unknown') { // chống trùng: đã có bình luận của Page mang đúng link → xong
        const f = await fbFindComment(mc, l.meta_id, m.target_id, link);
        if (f.ok && f.id) { await setLock(db, l.clip, l.channel_id, { fc_state: 'done', fc_id: f.id, fc_at: now }); rec.fc.posted++; continue; }
        if (!f.ok) { await setLock(db, l.clip, l.channel_id, { fc_state: 'retry' }); continue; } // chưa biết chắc → không đăng mù
      }
      const out = await fbComment(mc, l.meta_id, text);
      if (out.ok) { await setLock(db, l.clip, l.channel_id, { fc_state: 'done', fc_id: out.id, fc_tries: tries + 1, fc_at: now }); rec.fc.posted++; continue; }
      if (out.kind === 'perm') { await setLock(db, l.clip, l.channel_id, { fc_state: 'no-perm', fc_tries: tries + 1 }); pushAlert(st, 'fc-perm:' + l.channel_id, `Lexkite autopilot: Page ${l.channel_id} chưa cấp quyền pages_manage_engagement nên không đăng được bình luận đầu (${out.code}) – bấm Kết nối lại: ${reconnectUrl(l.channel_id)}`, now); continue; }
      const next = tries + 1 >= cfg.fc.max_tries ? 'gave-up' : out.status === 504 ? 'unknown' : 'retry';
      await setLock(db, l.clip, l.channel_id, { fc_state: next, fc_tries: tries + 1, err: ('fc:' + out.code).slice(0, 120) });
      if (next === 'gave-up') pushAlert(st, `fc-gave-up:${l.clip}|${l.channel_id}`, `Lexkite autopilot: bình luận đầu cho Reel ${l.clip} (${l.channel_id}) lỗi ${cfg.fc.max_tries} lần (${out.code}), đã dừng thử.`, now);
      if (out.kind === 'rate' || out.kind === 'down' || out.kind === 'token') break; // Meta đang giới hạn/sập/token hỏng → để lượt sau (lượt đăng bài tự xử lý token)
    }
  }
  /** Ghi kết quả Meta: dist_social (post_id meta_…, published/pushed) + soc_board (state, links có permalink + provider 'meta', bỏ post_id GrabCast để boardSync không ghi đè). */
  async function done(r, bid, id, k, permalink, published) {
    if (published && k === 'fb') await run(db, "UPDATE soc_lock SET fc_state = 'due', fc_tries = 0, updated = ? WHERE clip = ? AND channel_id = ? AND fc_state IS NULL AND EXISTS (SELECT 1 FROM soc_board WHERE id = ? AND fc IS NOT NULL AND fc != '')", Date.now(), r.clip, r.channel_id, bid);
    await DIST.social_ack(db, { clip: r.clip, channel_id: r.channel_id, state: published ? 'published' : 'pushed', post_id: `meta_${k}_${id}` });
    await run(db, "UPDATE soc_board SET state = ?, post_id = NULL, note = 'meta', links = ?, err = NULL, updated = ? WHERE id = ?", published ? 'published' : 'scheduled',
      JSON.stringify([{ a: r.channel_id.split('-').pop(), p: r.platform, s: published ? 'published' : 'scheduled', u: /^https:\/\//.test(permalink || '') ? permalink : '', e: '', v: 'meta' }]), Date.now(), bid);
  }
}
async function approveAndSchedule(db, call, bid, pid, r, rec) {
  const g = await call('GET', 'posts/' + pid); if (g.status >= 400) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'get-' + (g.code || g.status) }); return; }
  const at = new Date(r.slot_ms).toISOString(), chk = await call('POST', 'validate', { post_id: pid, scheduled_at: at }); // 200 cả khi có lỗi; warning không chặn. Không gọi TikTok: đạt vẫn có thể failed lúc đăng
  if (chk.status >= 400 || (chk.data && chk.data.ok === false)) { const why = 'validate:' + (chk.status >= 400 ? (chk.code || chk.status) : (problemCodes(chk.data.targets) || 'not-ok')); await run(db, 'UPDATE soc_board SET err = ?, updated = ? WHERE id = ?', why.slice(0, 200), Date.now(), bid); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why }); return; }
  if (!(await claimLedger(db, r.channel_id, r.clip, r.slot_ms, Date.now(), await ledgerRule(db, r.channel_id)))) { rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'ledger-gap' }); return; } // ≥ 4 giờ giữa 2 bài cùng kênh; bị chặn thì lượt sau thử lại
  const hash = await contentHash(g.data), t = Date.now();
  await run(db, "UPDATE soc_board SET state = 'approved', hash = ?, approved_by = ?, approved_at = ?, err = NULL, updated = ? WHERE id = ?", hash, AUTO_WHO, t, t, bid);
  let s; try { s = await call('POST', `posts/${pid}/schedule`, { scheduled_at: at, consent: true }); } // schedule không dùng Idempotency-Key: gọi lặp chỉ nhận 409 not_draft, không tạo bản thứ 2
  catch (e) { // 409 (not_draft, publishing_now…) hoặc hết giờ chờ (có thể đã lên lịch xong): không phải lỗi nội dung → đọc lại bài rồi mới kết luận
    if (e.status === 422) await run(db, 'UPDATE soc_board SET err = ?, updated = ? WHERE id = ?', (e.code + (problemCodes(e.problems) ? ':' + problemCodes(e.problems) : '')).slice(0, 200), Date.now(), bid);
    if (e.status === 422 && /rate_cap/.test(problemCodes(e.problems))) { await run(db, "UPDATE soc_board SET state = 'review', err = 'rate_cap', updated = ? WHERE id = ?", Date.now(), bid).catch(() => {}); await releaseLedger(db, r.channel_id, r.clip); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'rate-cap' }); return; } // trần đăng của nền tảng (vd YouTube 10 video/24 giờ): hoãn tới khi cửa sổ trống, KHÔNG dừng cả lượt, KHÔNG cầu dao 3 giờ
    if (e.status !== 409 && e.status !== 504) throw e;
    const c = await call('GET', 'posts/' + pid), cs = String(((c.data && (c.data.post || c.data)) || {}).status || ''), next = c.status < 400 ? boardStateOf(cs, '') : '';
    if (next === 'scheduled' || next === 'published') { await run(db, 'UPDATE soc_board SET state = ?, err = NULL, updated = ? WHERE id = ?', next, Date.now(), bid); rec.scheduled++; return; }
    if (e.status === 504) throw e; // hết giờ chờ và bài chưa rời nháp: GrabCast chậm thật, giữ cầu dao như cũ
    await run(db, 'UPDATE soc_board SET err = ?, updated = ? WHERE id = ?', (e.code + ':' + cs).slice(0, 200), Date.now(), bid); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'conflict-' + (cs || c.status) }); return;
  }
  if (s.status >= 400) { await releaseLedger(db, r.channel_id, r.clip); await run(db, 'UPDATE soc_board SET err = ?, updated = ? WHERE id = ?', String(s.code || s.status).slice(0, 200), Date.now(), bid); rec.skipped.push({ clip: r.clip, ch: r.channel_id, why: 'schedule-' + (s.code || s.status) }); return; }
  await run(db, "UPDATE soc_board SET state = 'scheduled', want_at = ?, updated = ? WHERE id = ?", r.slot_ms, Date.now(), bid);
  rec.scheduled++;
}

/** Webhook GrabCast (khi GrabCast mở): sự kiện bài → boardSync 1 bài + phản chiếu dist_social. Chữ ký: X-GrabCast-Signature = sha256=hex(HMAC(secret, "<ts>.<body>")), X-GrabCast-Timestamp lệch ≤ 300 s. */
export async function verifyWebhook(secret, ts, sig, body, now = Date.now()) {
  if (!secret || String(secret).length < 24 || !/^\d{10}$/.test(String(ts || '')) || Math.abs(now / 1000 - +ts) > 300) return false;
  const m = /^sha256=([0-9a-f]{64})$/.exec(String(sig || '').toLowerCase()); if (!m) return false;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const want = [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(ts + '.' + body)))].map(b => b.toString(16).padStart(2, '0')).join('');
  let d = 0; for (let i = 0; i < 64; i++) d |= want.charCodeAt(i) ^ m[1].charCodeAt(i); return d === 0;
}
export async function onWebhook(env, ev) {
  const post = ev && (ev.post || (ev.data && ev.data.post)); if (!post || !/^[A-Za-z0-9_-]{1,100}$/.test(String(post.id || ''))) return { status: 400, error: 'bad-event' };
  const db = env.DB; await setupMgr(db); await setupDist(db);
  await boardSync(db, [post]); const now = Date.now(), n = await mirrorPublished(db, now - 36e5);
  // post.failed: trước đây chỉ đồng bộ bài đã đăng → bài lỗi chỉ hiện sau lượt poll (≤ sync_h giờ). Giờ phản chiếu + báo lỗi ngay (không tự đăng lại).
  const st = await getMeta(db, 'auto_state', {}), f = await mirrorFailed(db, st, now - 36e5, now); if (f) await setMeta(db, 'auto_state', st);
  return { ok: true, published: n, failed: f };
}


// ---------------- Thao tác Quản trị (/api/social path "lk/auto…") ----------------
export const clearCh = async (db, ch) => { const st = await getMeta(db, 'auto_state', {}); if (st.meta) { if (st.meta.br) delete st.meta.br[ch]; if (st.meta.th) delete st.meta.th[ch]; } for (const k of Object.keys(st.fails || {})) if (k.startsWith('m|') && k.endsWith('|' + ch)) delete st.fails[k]; await setMeta(db, 'auto_state', st); };
const AUTO_OPS = {
  'GET auto': async ({ env }) => autoStatus(env),
  'POST auto/save': async ({ db, b }) => { const c = cleanAuto({ ...ownerPolicy(await getMeta(db, 'auto', AUTO_DEFAULT)), ...(b.cfg && typeof b.cfg === 'object' ? b.cfg : {}) }); await setMeta(db, 'auto', c); return { cfg: c }; },
  'POST auto/reset': async ({ db }) => { const st = await getMeta(db, 'auto_state', {}); delete st.breaker; delete st.fails; delete st.gc_err_runs; if (st.meta) { delete st.meta.br; delete st.meta.th; /* Mở lại sau khi thay token → kiểm token ngay lượt sau */ } await setMeta(db, 'auto_state', st); return { ok: true }; },
  /** Tạm dừng TOÀN BỘ: tắt autopilot (cfg.on) + gỡ lịch các bài autopilot đã xếp trên GrabCast (về nháp, KHÔNG xóa) ≤ 20 bài/lần bấm.
   *  Trước đây công tắc chỉ bỏ qua lượt sau: bài đã lên lịch trên GrabCast vẫn tự đăng. Lỗi dừng (401/403/409/422/429) → ngừng ngay, báo rõ. */
  'POST auto/pause_all': async ({ env, db }) => {
    const c = cleanAuto({ ...ownerPolicy(await getMeta(db, 'auto', AUTO_DEFAULT)), on: false }); await setMeta(db, 'auto', c); await setupMgr(db);
    const rows = await all(db, "SELECT id, post_id FROM soc_board WHERE by_who = ? AND state = 'scheduled' AND post_id IS NOT NULL ORDER BY want_at LIMIT 21", AUTO_WHO);
    const out = { ok: true, on: false, unscheduled: 0, left: Math.max(0, rows.length - 20), errors: [] };
    if (!rows.length || !gcConfigured(env)) return { ...out, left: gcConfigured(env) ? 0 : rows.length };
    const gc = gcClient(env);
    for (const r of rows.slice(0, 20)) {
      const x = await gc('POST', `posts/${r.post_id}/unschedule`, {});
      if (x.status < 400) { out.unscheduled++; await run(db, "UPDATE soc_board SET state = 'review', note = 'paused', updated = ? WHERE id = ?", Date.now(), r.id); continue; }
      out.errors.push({ post_id: r.post_id, status: x.status, code: x.code }); if ([401, 403, 409, 422, 429].includes(x.status)) break;
    }
    return out;
  },
  /** Xem trước (dry-run) 1 clip ở Quản trị: payload từng nền tảng + trang đích theo ngôn ngữ. 0 lượt GrabCast/Meta, 0 ghi (_social_preview.js). */
  'POST auto/preview': async ({ env, db, b }) => {
    const id = String(b.clip || ''); if (!PREVIEW_CLIP_RE.test(id)) throw Object.assign(new Error('bad-clip'), { status: 400, code: 'bad-clip' });
    const it = pickPreviewClip((await manifest(env)).items, id); if (!it) throw Object.assign(new Error('clip-not-found'), { status: 404, code: 'clip-not-found' });
    await setupDist(db); const c = clipOf(it);
    return { preview: previewClip({ ...c, cover: c.cover || it.cover || '' }, await socialSetup(db).catch(() => ({}))), posted: 0, grabcast_calls: 0 };
  },
  /** Làm mới bảng Kênh sau khi nối kênh trên grabcast.click: 1 lượt GET accounts (API GrabCast có sẵn) → dist_ext (DIST.ext_sync, như bước đồng bộ của runAuto). Không tạo/đăng bài. */
  'POST auto/channels/sync': async ({ env, db, gc, b }) => {
    if (!gcConfigured(env)) throw Object.assign(new Error('no-key'), { status: 412, code: 'no-key' });
    await setupDist(db); const t = Date.now(), last = await getMeta(db, 'ch_sync', {}), lim = b && b.force ? 20e3 : 5 * 60e3, gap = t - (+last.at || 0);
    // Giới hạn: tự Sync khi mở trang ≤ 1 lần/5 phút, bấm tay (force) ≤ 1 lần/20 giây → trả dữ liệu đã lưu, 0 lượt GrabCast (ngân sách ≤ 3000 lượt/ngày)
    if (gap >= 0 && gap < lim) return { n: null, cached: true, at: +last.at || null, retry_s: Math.ceil((lim - gap) / 1000), channels: await socialChannels(db) };
    await setMeta(db, 'ch_sync', { at: t });
    const ar = await (gc || gcClient(env))('GET', 'accounts');
    if (ar.status >= 400) throw Object.assign(new Error('grabcast'), { status: ar.status === 401 || ar.status === 403 ? 502 : ar.status, code: ar.code || 'grabcast-' + ar.status }); // lỗi → KHÔNG ext_sync (danh sách rỗng sẽ đánh dấu mọi kênh 'gone')
    const accs = (ar.data && ar.data.accounts) || [];
    await DIST.ext_sync(db, { accounts: accs.map(extAccount) }, env); // MỘT mapper (extAccount): Pause/health/avatar/ngày nối đầy đủ
    return { n: accs.length, at: t, channels: await socialChannels(db) };
  },
  'POST auto/run': async ({ env, request, b }) => ({ run: await runAuto(env, { src: 'admin', origin: request.url, force_sync: !!b.sync }) }),
  /** Nút chuyển tay provider: auto (failover tự động) | grabcast | meta. */
  'POST auto/provider': async ({ db, b }) => ({ cfg: await setProvider(db, b.mode) }),
  /** Token Meta theo kênh (đổi Page/IG ở Quản trị): kiểm bằng 1 lượt Graph rồi lưu mã hóa; xóa cầu dao + sức khỏe của kênh đó. */
  'POST auto/token': async ({ env, db, b }) => { await setupLock(db, env); const out = await setToken(env, db, b); await clearCh(db, out.channel_id); return out; },
  /** Kết nối một chạm (functions/api/_meta_oauth.js): start → { url } + cookie lk_meta; Page chờ chọn; App Secret dán 1 lần (mã hóa). */
  'POST auto/oauth/start': async ({ env, db, b, who, now }) => { await setupLock(db, env); await setupOAuth(db, env); return startOAuth(env, db, b, who, now); }, // now: đồng hồ tiêm (test); bỏ trống = Date.now()
  'POST auto/oauth/pages': async ({ env, db, b, who, now }) => { await setupOAuth(db, env); return pendingPages(env, db, b, who, now); },
  'POST auto/oauth/pick': async ({ env, db, b, who, now }) => { await setupLock(db, env); await setupOAuth(db, env); const out = await pickPage(env, db, b, who, now); await clearCh(db, out.channel_id); return out; },
  'POST auto/app': async ({ env, db, b, who }) => { await setupOAuth(db, env); return setAppSecret(env, db, b, who); },
  'POST auto/token/del': async ({ env, db, b }) => { await setupLock(db, env); const out = await delToken(db, b); await clearCh(db, String(b.channel_id)); return out; },
  /** Duyệt tay 1 bài autopilot khi đang đi qua Meta (GrabCast lỗi nên board/approve không gọi được): chỉ đánh dấu duyệt, lượt Meta đăng đúng slot. */
  'POST auto/approve': async ({ db, b, who }) => {
    const r = await one(db, 'SELECT id, state, by_who FROM soc_board WHERE id = ?', String(b.id || ''));
    if (!r || r.by_who !== AUTO_WHO) throw Object.assign(new Error('not-found'), { status: 404, code: 'not-found' });
    if (r.state !== 'review') throw Object.assign(new Error('not-in-review'), { status: 409, code: 'not-in-review' });
    const t = Date.now(); await run(db, "UPDATE soc_board SET state = 'approved', approved_by = ?, approved_at = ?, updated = ? WHERE id = ? AND state = 'review'", String(who || 'admin').slice(0, 120), t, t, r.id);
    return { id: r.id, state: 'approved' };
  },
};
export function autoOpFor(method, path) { const k = method + ' ' + String(path).replace(/^lk\//, ''); return Object.hasOwn(AUTO_OPS, k) ? AUTO_OPS[k] : null; }

/** Đổi đường đăng FB/IG (auto|grabcast|meta) – dùng chung op Quản trị lk/auto/provider và op CLI set-provider (HMAC). */
export async function setProvider(db, mode) { if (!PROVIDERS.includes(mode)) throw Object.assign(new Error('bad-input'), { status: 400, code: 'bad-input' }); const c = cleanAuto({ ...ownerPolicy(await getMeta(db, 'auto', AUTO_DEFAULT)), provider: mode }); await setMeta(db, 'auto', c); return c; }
