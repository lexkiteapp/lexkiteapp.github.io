// Đường đăng bài chắc (30/11): retry/backoff + dừng khi 503 db_budget_guard, sổ cái chống trùng (posted chỉ khi có ID), đối soát lịch↔bài, và failover FB/IG sang Meta khi GrabCast 5xx 2 lượt liền.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { classify, backoffMs, budgetResetAt, isBudgetStop, MAX_TRIES, CAP_MS } from '../video/gc-retry.mjs';
import * as L from '../video/post-ledger.mjs';
import { summarize } from '../../functions/api/_social_reconcile.js';
import { gcDownWhy, decideProvider, isDeferral, gaveUp, MAX_TRIES as AUTO_TRIES, GIVEUP_TTL_MS, problemCodes } from '../../functions/api/_social_auto.js';
import { codes, budgetStop } from '../social/reconcile.mjs';
import { fbReel, metaClient } from '../../functions/api/_meta.js';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
// 1) phân loại + backoff
ok(classify(200, {}) === 'ok' && classify(429, {}) === 'retry' && classify(500, {}) === 'retry' && classify(502, {}) === 'retry' && classify(0, {}) === 'retry', '429/5xx/mạng → retry');
ok(classify(503, { error: { code: 'db_budget_guard' } }) === 'budget' && classify(503, 'db_budget_guard') === 'budget' && isBudgetStop(503, { code: 'db_budget_guard' }), '503 db_budget_guard → budget (dừng, không retry)');
ok(classify(503, { error: 'overload' }) === 'retry', '503 thường vẫn retry');
ok(['fatal'].every(k => [401, 403, 409, 422, 400].every(s => classify(s, {}) === k)), '401/403/409/422/400 → fatal (không retry)');
ok(backoffMs(0, 0, 0.5) === 2000 && backoffMs(1, 0, 0.5) === 4000 && backoffMs(4, 0, 0.5) === 32000 && backoffMs(9, 0, 0.5) === CAP_MS, 'backoff mũ 2→4→…→32 s, trần 65 s');
ok(backoffMs(0, 30, 0.5) === 30000 && backoffMs(0, 500, 0.5) === CAP_MS, 'tôn trọng Retry-After, vẫn trần 65 s');
ok(MAX_TRIES >= 5, 'ít nhất 5 lần thử (trước đây 429 chỉ 2 lần)');
ok(budgetResetAt(Date.UTC(2026, 10, 30, 13, 5)) === Date.UTC(2026, 11, 1) && budgetResetAt(Date.UTC(2026, 11, 31, 23, 59)) === Date.UTC(2027, 0, 1), 'mốc hồi = 00:00Z kế tiếp (qua tháng/năm)');
// publish-grabcast nối dây
const pg = fs.readFileSync(new URL('../video/publish-grabcast.mjs', import.meta.url), 'utf8');
ok(/classify\(status, j\)/.test(pg) && /process\.exit\(75\)/.test(pg) && /budget_stop_until/.test(pg) && !/attempt < 2/.test(pg), 'publish-grabcast dùng classify, dừng exit 75 khi db_budget, không còn 2 lần cứng');
ok(/ledger\.begin\(LEDGER/.test(pg) && /ledger\.finish\(LEDGER, lkey, \{ post_id: postId/.test(pg), 'publish-grabcast ghi sổ cái quanh bước tạo bài');
// 2) sổ cái
const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'led-')), 'l.jsonl'), T = 1e12;
ok(L.begin(f, 'k1', T).ok, 'begin lần đầu giữ khóa');
ok(!L.begin(f, 'k1', T + 1000).ok && L.begin(f, 'k1', T + 1000).why === 'pending', 'đang pending → chặn trùng');
ok(L.begin(f, 'k1', T + L.STALE_MS + 1).ok, 'pending cũ hơn 30 phút → được chiếm lại (lượt trước chết)');
ok(L.finish(f, 'k1', { post_id: 'p_123' }, T + 5) === 'posted' && L.begin(f, 'k1', T + 9).why === 'posted' && L.begin(f, 'k1', T + 9).post_id === 'p_123', 'có ID → posted, lần sau bỏ qua kèm ID');
ok(L.begin(f, 'k2', T).ok && L.finish(f, 'k2', { post_id: '' }, T + 1) === 'failed' && L.finish(f, 'k2', { post_id: undefined }) === 'failed', 'không có ID → failed, KHÔNG BAO GIỜ posted');
ok(L.begin(f, 'k2', T + 2).ok, 'failed → thử lại được');
ok(L.begin('', 'x').ok && L.finish('', 'x', {}) === 'none', 'không đặt POST_LEDGER → không làm gì');
// 3) đối soát
const now = Date.UTC(2026, 10, 30, 12, 0), rows = [{ clip: 'a', channel_id: 'c1', platform: 'tiktok', slot_ms: now - 3600e3, state: 'failed', err: 'media_rejected' }, { clip: 'b', channel_id: 'c2', platform: 'instagram', slot_ms: now - 2 * 3600e3, state: 'planned', err: null }, { clip: 'c', channel_id: 'c3', platform: 'youtube', slot_ms: now - 4000e3, state: 'pushed', err: '' }];
const sm = summarize(rows, now); ok(sm.n === 3 && sm.by_code.media_rejected === 1 && sm.by_code['not-pushed'] === 1 && sm.by_code['pending-at-provider'] === 1 && sm.items[0].late_min === 60, 'summarize gom theo mã lỗi cụ thể + phút trễ');
ok(codes(sm.by_code).includes('media_rejected×1') && codes({}) === '-', 'codes() in mã lỗi');
ok(budgetStop({ breaker: { until: Date.now() + 1e5, code: 'db_budget_guard' } }) && !budgetStop({ breaker: { until: Date.now() + 1e5, code: 'x' } }) && !budgetStop({}), 'budgetStop nhận db_budget còn hiệu lực');
const api = fs.readFileSync(new URL('../../functions/api/social-auto.js', import.meta.url), 'utf8'), rec = fs.readFileSync(new URL('../../functions/api/_social_reconcile.js', import.meta.url), 'utf8');
ok(/b\.op === 'reconcile'[^\n]*reconcile\(env\.DB\)/.test(api) && /state = 'published' AND \(post_id IS NULL/.test(rec) && !/gcClient|fetch\(/.test(rec), 'op reconcile chỉ đọc D1, không gọi GrabCast/Meta, bắt published thiếu ID');
const wf = fs.readFileSync(new URL('../../.github/workflows/social-reconcile.yml', import.meta.url), 'utf8'), jobs = JSON.parse(fs.readFileSync(new URL('../../infra/jobs.json', import.meta.url), 'utf8')), jl = jobs.jobs || jobs;
ok(/cron: '17 \* \* \* \*'/.test(wf) && /group: social-auto/.test(wf) && jl.some(j => j.id === 'social-reconcile' && j.cron[0] === '17 * * * *'), 'workflow mỗi giờ, cùng nhóm concurrency social-auto, có trong infra/jobs.json');
// 4) failover FB/IG sang Meta (đã có ở _social_auto.js – khóa bằng test)
const env = { GRABCAST_API_KEY: 'k', GRABCAST_WORKSPACE: '4' }, t = Date.now(), br = s => ({ breaker: { until: t + 36e5, status: s }, gc_err_runs: 0 });
ok(gcDownWhy(env, { ...br(503), breaker: { until: t + 36e5, status: 503, code: 'db_budget_guard' } }, t) === 'db_budget_guard', '503 db_budget_guard → failover ngay');
ok(gcDownWhy(env, { ...br(500), gc_err_runs: 1 }, t) === '' && gcDownWhy(env, { ...br(500), gc_err_runs: 2 }, t) === 'down-500', '5xx: lượt 1 chưa chuyển, 2 lượt liền → down');
ok(decideProvider({ gcWhy: 'down-500', metaOk: true }).cur === 'meta' && decideProvider({ gcWhy: 'down-500', metaOk: false }).cur === 'grabcast', '5xx kéo dài → Meta Graph nếu có token, không thì ở GrabCast (không đòi owner nạp token)');
// 5) auto.mjs (CI): timeout 150 s + thử lại có lùi bước; workflow ĐỎ khi lượt dừng vì lỗi nhà cung cấp mà còn bài quá giờ (máy gác sản lượng)
const au = fs.readFileSync(new URL('../social/auto.mjs', import.meta.url), 'utf8');
ok(/AbortSignal\.timeout\(150e3\)/.test(au) && /a < 3/.test(au) && /classify\(r\.status, j\) !== 'retry'/.test(au) && /r\.status === 429/.test(au), 'auto.mjs: timeout 150 s, tối đa 3 lần, chỉ thử lại timeout/5xx (429 quota-guard bỏ qua lượt)');
ok(/run-zero-output/.test(au) && /process\.exit\(1\)/.test(au) && /NO_HEALTH_CHECK/.test(au) && /lag\.n > 0/.test(au), 'auto.mjs: lượt dừng lỗi + còn bài trễ → issue + exit 1 (không còn xanh giả)');
ok(/NO_HEALTH_CHECK: '1'/.test(fs.readFileSync(new URL('../social/reconcile.mjs', import.meta.url), 'utf8')), 'reconcile.mjs tắt máy gác lồng khi tự gọi auto.mjs run');
// 6) Hoãn hợp lệ ≠ lỗi bài (01/12: 8 bài FB + 1 YouTube 'gave-up' vì ledger-gap / YouTube 422 rate_cap 10 video/24 giờ)
ok(isDeferral('ledger-gap') && isDeferral('rate-cap') && isDeferral('validate:rate_cap') && !isDeferral('validate:media_missing') && !isDeferral('gave-up') && !isDeferral(''), 'isDeferral: ledger-gap / rate-cap / validate:rate_cap là hoãn; lỗi nội dung thì không');
ok(problemCodes([{ problems: [{ level: 'error', code: 'rate_cap' }] }]) === 'rate_cap', 'problemCodes đọc rate_cap từ 422 validation_failed');
const nowT = 1e12;
ok(!gaveUp({ n: 1, why: 'schedule', at: nowT }, nowT) && gaveUp({ n: AUTO_TRIES, why: 'schedule', at: nowT - 3600e3 }, nowT) && !gaveUp({ n: AUTO_TRIES, why: 'schedule', at: nowT - GIVEUP_TTL_MS - 1 }, nowT) && gaveUp({ n: AUTO_TRIES, why: 'create', at: nowT - 99 * 3600e3 }, nowT), 'bỏ cuộc do bước lên lịch tự hết hạn sau 6 giờ; lỗi nội dung giữ đến khi Mở lại');
const au2 = fs.readFileSync(new URL('../../functions/api/_social_auto.js', import.meta.url), 'utf8');
ok(/rec\.scheduled === before && !rec\.skipped\.some\([^)]*isDeferral/.test(au2) && /why: 'rate-cap'/.test(au2) && /releaseLedger\(db, r\.channel_id, r\.clip\)/.test(au2), 'autopilot: rate_cap hoãn (không giveUp, không dừng cả lượt, nhả sổ cái)');
// Reel FB: có byte → đẩy thẳng lên rupload (OAuth + offset/file_size), KHÔNG gửi file_url; không byte → Meta tự kéo file_url
{
  const calls = []; const fetcher = async (url, o) => { calls.push({ url: String(url), h: o.headers, body: o.body }); const u = String(url); return new Response(JSON.stringify(u.includes('video_reels') ? { video_id: '1234567890', success: true } : { success: true }), { status: 200 }); };
  const mc = metaClient({}, { token: 'PAGETOK', fetcher });
  const bytes = new Uint8Array([1, 2, 3, 4, 5]).buffer;
  const r = await fbReel(mc, '999', { file_url: 'https://x/y.mp4', bytes, description: 'd', title: 't', at: 0, now: 1 });
  const up = calls.find(c => c.url.includes('rupload'));
  ok(r.video_id === '1234567890' && up && up.h.Authorization === 'OAuth PAGETOK' && up.h.offset === '0' && up.h.file_size === '5' && !up.h.file_url && up.body === bytes, 'fbReel có byte → rupload OAuth + offset 0 + file_size, thân là byte, không file_url');
  calls.length = 0; await fbReel(mc, '999', { file_url: 'https://x/y.mp4', description: 'd', at: 0, now: 1 });
  const up2 = calls.find(c => c.url.includes('rupload')); ok(up2 && up2.h.file_url === 'https://x/y.mp4' && up2.h.Authorization === 'Bearer PAGETOK', 'fbReel không byte → như cũ (Meta kéo file_url)');
}

ok(/ledgerBlocker\(db, r\.channel_id, r\.clip/.test(fs.readFileSync(new URL('../../functions/api/_social_auto.js', import.meta.url), 'utf8')) && /releaseLedger\(db, r\.channel_id, r\.clip\); \};/.test(fs.readFileSync(new URL('../../functions/api/_social_auto.js', import.meta.url), 'utf8')), 'ledger-gap ghi bài chặn (by); lỗi Meta trả chỗ sổ cái');
console.log(fails ? `social-reliability: ${fails} lỗi` : 'social-reliability OK'); process.exit(fails ? 1 : 0);
