/* POST /api/social-auto – autopilot social chạy nền (docs/DISTRIBUTION.md §6). Chỉ CI: HMAC X-Drive-Ts/X-Drive-Sig = LEXKITE_DRIVE_CLI_KEY (cùng cách ký /api/drive, /api/jobs).
 *   { op: 'run' }    → 1 lượt (.github/workflows/social-auto.yml, mỗi 2 giờ) – logic + ngân sách GrabCast + cầu dao: functions/api/_social_auto.js
 *   { op: 'status' } → trạng thái (không gọi GrabCast)
 *   { op: 'autofill' } → duyệt thêm clip QC-pass (≤ 150) + xếp lịch + dồn ngày (chỉ D1; social-coverage.yml gọi khi có kênh-ngày trống)
 *   { op: 'audit', days? } → bài 14 ngày tới sai page/ngôn ngữ/giờ cao điểm/trùng (_social_audit.js, chỉ đọc)
 *   { op: 'import-token', channel_id, target_id, token } → nhập token FB/IG (đã giải mã từ GrabCast) vào soc_tokens, mã hóa bằng KEYS_ENC_KEY của máy chủ (_meta_tokens.js importToken)
 *   { op: 'set-provider', mode: 'auto'|'grabcast'|'meta' } → đổi đường đăng FB/IG (meta = đăng thẳng Graph API, GrabCast chỉ dự phòng/nền tảng khác)
 *   { op: 'reup', apply? } → gỡ reup YouTube tương lai: clip ở ≥ 2 kênh YouTube (dist_social youtube / yt_plan / yt_queue) giữ 1 bản (_social_audit.js dedupeYt); autofill tự chạy apply
 *   { op: 'reconcile' } → lịch hẹn quá giờ mà chưa lên kênh (kèm mã lỗi) + 'published' thiếu post_id (_social_reconcile.js, chỉ đọc; CI social-reconcile.yml mỗi giờ)
 *   { op: 'coverage' } → kênh-ngày trống trong 30 ngày tới (_social_cover.js, chỉ đọc; CI social-coverage.yml mỗi ngày)
 *   { op: 'preview', clip? } → DRY-RUN: payload từng nền tảng cho 1 clip thật (mặc định clip QC-pass mới nhất) + kênh định tuyến theo ngôn ngữ.
 *     0 lượt GrabCast/Meta, 0 ghi, không tải file (_social_preview.js). Dùng: social-auto.yml input preview / node scripts/social/auto.mjs preview [clip].
 * Cầu dao D1 (_d1guard.js): tài khoản đã đọc ≥ 50 % hạn mức → 429 quota-guard, CI bỏ qua lượt này (không thử lại). */
import { cliVerify } from './drive.js';
import { limit } from './sync.js';
import { guardBackground } from './_d1guard.js';
import { runAuto, autoStatus, autoFill, setupLock, setProvider } from './_social_auto.js';
import { importToken } from './_meta_tokens.js';
import { coverage } from './_social_cover.js';
import { reconcile } from './_social_reconcile.js';
import { auditDb, purgeWrongLang, healChanCfg, dedupePlan, dedupeYt } from './_social_audit.js';
import { manifest } from './admin-shorts.js';
import { clipOf, socialSetup, setupDist } from './distribution.js';
import { previewClip, previewText, pickPreviewClip, PREVIEW_CLIP_RE as CLIP_RE } from './_social_preview.js';

export { pickPreviewClip }; // dùng ở scripts/social/dryrun.mjs + test (hàm nằm ở _social_preview.js để op Quản trị lk/auto/preview dùng chung)
import { readText, bodyFail } from './_body.js';

const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
export async function onRequestPost({ request, env }) {
  let text; try { text = await readText(request, 2048); } catch (e) { const f = bodyFail(e); return json(f.status, { error: f.error }); }
  let b; try { b = JSON.parse(text || '{}'); } catch (e) { return json(400, { error: 'json' }); }
  if (!request.headers.get('X-Drive-Sig') || !(await cliVerify(env, request, text))) return json(403, { error: 'forbidden' });
  if (b.op === 'import-token') { // nhập token FB/IG đã giải mã từ GrabCast; máy chủ mã hóa bằng KEYS_ENC_KEY của nó. 1 token/lượt (thân ≤ 2 KB), giới hạn riêng 60/10 phút/IP
    if (await limit('socimp:' + (request.headers.get('CF-Connecting-IP') || '?'), 60, 600)) return json(429, { error: 'too-fast' });
    if (!env.DB) return json(412, { error: 'not-configured' });
    try { await setupLock(env.DB, env); return json(200, { ok: true, ...(await importToken(env, env.DB, b)) }); }
    catch (e) { return json(+e.status || 500, { error: String(e.code || e.message || 'import-error').slice(0, 40) }); }
  }
  if (await limit('socauto:' + (request.headers.get('CF-Connecting-IP') || '?'), 6, 600)) return json(429, { error: 'too-fast' }); // CI 1 lượt/2 giờ; chặn vòng lặp lỗi
  if (!env.DB) return json(412, { error: 'not-configured' });
  if (b.op === 'set-provider') { try { await setupLock(env.DB, env); return json(200, { ok: true, mode: (await setProvider(env.DB, b.mode)).provider }); } catch (e) { return json(+e.status || 500, { error: String(e.code || e.message || 'error').slice(0, 40) }); } }
  if (b.op === 'status') return json(200, await autoStatus(env));
  if (b.op === 'autofill') { try { const h = await healChanCfg(env.DB, true).catch(() => null); if (h && h.relang.length) await purgeWrongLang(env.DB, ((await manifest(env)).items || []), Date.now(), true, new Set(h.relang)).catch(() => {}); await dedupePlan(env.DB, Date.now(), true).catch(() => {}); const r = await autoFill(env); const dd = await dedupePlan(env.DB, Date.now(), true).catch(() => null), ry = await dedupeYt(env.DB, Date.now(), true).catch(() => null); return json(200, { ...r, ...(dd ? { deduped: dd.removed } : {}), ...(ry ? { reup_removed: ry.cancelled_social + ry.removed_plan } : {}) }); } catch (e) { return json(500, { error: 'autofill-error', cause: String((e && e.message) || e).slice(0, 80) }); } } // máy gác tự lấp (social-coverage): duyệt thêm + xếp lịch, 0 lượt GrabCast
  if (b.op === 'audit') { await setupDist(env.DB).catch(() => {}); try { return json(200, await auditDb(env.DB, ((await manifest(env)).items || []), Date.now(), Math.min(30, Math.max(1, +b.days || 14)), Math.min(14, Math.max(0, +b.back || 0)))); } catch (e) { return json(500, { error: 'audit-error', cause: String((e && e.message) || e).slice(0, 80) }); } } // máy gác đúng page/ngôn ngữ/giờ (_social_audit.js), chỉ đọc D1
  if (b.op === 'purge') { await setupDist(env.DB).catch(() => {}); try { return json(200, await purgeWrongLang(env.DB, ((await manifest(env)).items || []), Date.now(), b.apply === true)); } catch (e) { return json(500, { error: 'purge-error', cause: String((e && e.message) || e).slice(0, 80) }); } } // gỡ bài TƯƠNG LAI sai ngôn ngữ (chưa lên nền tảng); apply=true mới ghi
  if (b.op === 'heal') { await setupDist(env.DB).catch(() => {}); try { return json(200, await healChanCfg(env.DB, b.apply === true)); } catch (e) { return json(500, { error: 'heal-error', cause: String((e && e.message) || e).slice(0, 80) }); } } // ghi lại cfg kênh đúng ngôn ngữ + múi giờ thị trường (audit map-tz); apply=true mới ghi
  if (b.op === 'dedupe') { await setupDist(env.DB).catch(() => {}); try { return json(200, await dedupePlan(env.DB, Date.now(), b.apply === true)); } catch (e) { return json(500, { error: 'dedupe-error', cause: String((e && e.message) || e).slice(0, 80) }); } } // gỡ dòng kế hoạch yt_plan trùng clip/ngày với hàng tải yt_queue (audit dup-clip/dup-title/over-day); apply=true mới ghi
  if (b.op === 'reup') { await setupDist(env.DB).catch(() => {}); try { return json(200, await dedupeYt(env.DB, Date.now(), b.apply === true)); } catch (e) { return json(500, { error: 'reup-error', cause: String((e && e.message) || e).slice(0, 80) }); } } // gỡ reup YouTube TƯƠNG LAI (clip ở ≥ 2 kênh YouTube, giữ 1 bản); apply=true mới ghi
  if (b.op === 'reconcile') { await setupDist(env.DB).catch(() => {}); try { return json(200, await reconcile(env.DB)); } catch (e) { return json(500, { error: 'reconcile-error' }); } } // chỉ đọc D1, 0 lượt GrabCast
  if (b.op === 'coverage') { await setupDist(env.DB).catch(() => {}); try { return json(200, await coverage(env.DB)); } catch (e) { return json(500, { error: 'coverage-error' }); } } // chỉ đọc D1, 0 lượt GrabCast
  if (b.op === 'preview') {
    if (b.clip != null && !CLIP_RE.test(String(b.clip))) return json(400, { error: 'bad-clip' });
    const it = pickPreviewClip((await manifest(env)).items, b.clip ? String(b.clip) : ''); if (!it) return json(404, { error: b.clip ? 'clip-not-found' : 'no-qc-pass-clip' });
    await setupDist(env.DB).catch(() => {}); const pv = previewClip({ ...clipOf(it), cover: clipOf(it).cover || it.cover || '' }, await socialSetup(env.DB).catch(() => ({})));
    return json(200, { preview: pv, text: previewText(pv), posted: 0, grabcast_calls: 0 });
  }
  if (b.op !== 'run') return json(400, { error: 'op' });
  const gb = await guardBackground(env, env.DB, json); if (gb) return gb;
  try { return json(200, { run: await runAuto(env, { src: 'cron', origin: request.url }) }); }
  catch (e) { return json(500, { error: 'run-error', cause: /7500|row read limit|exceeded/i.test(String((e && e.message) || e)) ? 'd1-quota' : String((e && e.code) || 'error').slice(0, 40) }); }
}
