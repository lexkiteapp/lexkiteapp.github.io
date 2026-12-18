#!/usr/bin/env node
/* ci-autopilot (12/11, chủ giận: CI nhàn rỗi trong khi 65 PR chất đống): mỗi 10 phút duyệt MỌI PR mở không draft và làm đúng 4 việc, dùng lại hạ tầng có sẵn
 * (pr-unconflict.fix để gộp main bằng khoá deploy → CI của PR chạy lại; filler.measure/countJobs đo runner; ngân sách 40 runner giữ ≥16 trống):
 *   1. (15/11: TẮT bằng UPDATE_BEHIND=false – mỗi lần đẩy chạy lại ~40 workflow) PR tụt sau main, không xung đột → gộp main vào nhánh (bắt xung đột ẩn sớm). Có ngân sách: chỉ khi busy < 24/40, số PR ≤ min(6, floor((24 − busy) / 4)), và CHỈ PR ưu tiên (isPriority: không draft, động tĩnh ≤ 24 h, check bắt buộc xanh hoặc lượt trước chỉ hỏng hạ tầng); PR cũ/nhàn rỗi không bao giờ bị đụng.
 *   2. Xung đột → nhãn needs-rebase + 1 bình luận nêu tên tệp (có nhãn rồi thì im; hết xung đột thì gỡ nhãn).
 *   3. Check đỏ vì hạ tầng (runner mất, cài đặt/mạng/apt/playwright treo, bị huỷ) → chạy lại job hỏng, tối đa 2 lần/lượt (run_attempt ≤ 2).
 *   4. Check bắt buộc required-gate xanh + gộp được + không nhãn chặn → squash-merge. KHÔNG bao giờ gộp khi đỏ/đang chạy/thiếu status; không bỏ check nào.
 *      Gộp bằng github.token KHÔNG kích workflow push-main (deploy, codemap…) → chỉ gộp khi có secret AUTOPILOT_MERGE_TOKEN; không có thì gắn nhãn ready-to-merge + liệt kê để điều phối gộp.
 *   5. (25/11) CI TREO: lượt PR `queued` > STUCK_QUEUE_MIN (45 phút) VÀ runner không chật (saturated) → huỷ (bộ canh required-gate chạy lại ≤ 4 lần); head KHÔNG có check nào > NO_CHECK_MIN (20 phút) → 1 commit rỗng bằng khoá deploy (≤ 1 lần/3 giờ) để pull_request kích CI.
 *   6. (6/12) CỔNG TREO > 8 phút → dispatch lại required-gate (≤ 2/lượt); gate báo "Main đã đổi tệp cổng" → gộp main (luật chung mayUpdateBranch trong guards.mjs: không đẩy khi còn check chạy). Tôn trọng draft/frozen/hold.
 * Trạng thái: job summary + 1 issue ghim "CI autopilot" cập nhật tại chỗ (busy/queued, gộp/chạy lại/cập nhật 24 h, PR kẹt > 24 h + lý do).
 * Chạy: node scripts/ci/autopilot.mjs [--dry]. Test: scripts/test/ci-autopilot.mjs. Cùng chung luật với phiên khác (merge-captain…): chỉ đụng PR xanh hẳn hoặc hỏng hạ tầng rõ. */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { measure } from './filler.mjs';
import { ghFetch, yieldToGate } from './gh-api.mjs';
import { TAKE_MAIN } from '../pr-unconflict.mjs';
import { mayUpdateBranch, GATE_DRIFT_DESC } from './guards.mjs';

export const TOTAL = 40, KEEP_FREE = 16, BUSY_MAX = TOTAL - KEEP_FREE;   // 24: dưới mức này mới nạp thêm việc
// 15/11 (hàng đợi 332 lượt): TẮT gộp main vào PR chỉ 'tụt' (mergeable, không xung đột) – mỗi lần đẩy chạy lại ~40 workflow từ đầu. Chỉ PR xung đột thật (act 'conflict') mới bị đẩy nhánh. Bật lại cần OK của owner + hàng đợi ngắn.
export const UPDATE_BEHIND = false;
export const QUEUE_MAX = 30, UPDATE_GAP_H = 3;   // 12/11 bão CI: hàng chờ > 30 → ngừng đẩy nhánh; mỗi PR tối đa 1 lần đẩy/3 giờ
export const PER_PR = 4, MAX_UPDATES = 6, PRIORITY_H = 24, MAX_MERGES = 3, MAX_RERUN_ATTEMPT = 2, STUCK_H = 24, WINDOW_H = 24;
// 25/11 (CI treo): PR "Chưa có check nào chạy trên commit này" (#1939 #1928), check xếp hàng hàng giờ.
export const STUCK_QUEUE_MIN = 45, NO_CHECK_MIN = 20, KICK_GAP_H = 3, MAX_KICKS = 3, MAX_CANCELS = 6;
const ADVISORY_WF = new Set(['gate-impact']);   // workflow tư vấn (nhóm concurrency toàn cục, xếp hàng là bình thường) – không huỷ
/** Lượt PR xếp hàng quá lâu (thuần): status queued (không phải pending của concurrency), > STUCK_QUEUE_MIN phút, không phải workflow tư vấn → id cần huỷ. */
/** Thời điểm lượt (attempt hiện tại) bắt đầu xếp hàng: run_started_at đổi theo từng lần chạy lại, created_at giữ nguyên của lượt gốc (25/11: #2023 attempt 5 vừa xếp hàng đã bị coi là >45′ rồi huỷ). */
export const queuedAt = r => Date.parse(r.run_started_at || r.created_at);
/** Runner đang chật (thuần): busy ≥ BUSY_MAX hoặc hàng chờ > QUEUE_MAX → lượt queued lâu là CHỜ RUNNER, không phải treo.
 *  18/12: shard npm test chờ runner 33′ (busy 20 lượt, 90 queued) → bị huỷ ở phút 45 → bộ canh chạy lại → lại xếp cuối hàng → huỷ… (#4535/#4556/#4568 tới attempt 6, không bao giờ xanh). */
export const saturated = (busy = 0, queued = 0) => busy >= BUSY_MAX || queued > QUEUE_MAX;
export const stuckQueued = (runs, now = Date.now(), load = {}) => saturated(load.busy, load.queued) ? [] : (runs || []).filter(r => r.status === 'queued' && r.event === 'pull_request' && !ADVISORY_WF.has(r.name) && now - queuedAt(r) > STUCK_QUEUE_MIN * 60e3).map(r => r.id);
/** Head không có check nào (thuần): PR cùng repo, không draft, required-gate chưa có status, 0 check-run, commit đã > NO_CHECK_MIN phút, chưa đẩy trong KICK_GAP_H giờ. */
export const needsKick = (pr, info, events, now = Date.now()) => !pr.draft && !pr.fork && pr.gate == null && info.checkTotal === 0 && info.runsTotal === 0 && now - Date.parse(info.commitDate) > NO_CHECK_MIN * 60e3
  && !events.some(e => e.k === 'kick' && e.n === pr.number && now - Date.parse(e.t) < KICK_GAP_H * 3600e3);
export const HOLD_LABELS = ['do-not-merge', 'frozen', 'hold', 'wip', 'blocked'];
// 6/12 (chuyển từ máy điều phối vào CI): cổng treo → dispatch lại required-gate; cổng vừa đỏ (nghi hết hạn mức installation) → không dispatch.
export const GATE_HUNG_MIN = 8, GATE_DISPATCH_MAX = 2, GATE_GAP_MIN = 30, GATE_RED_PAUSE_MIN = 12;
/** required-gate pending đứng yên (thuần): quá GATE_HUNG_MIN phút VÀ (mô tả đòi chạy lại, hoặc mọi lượt của head đã xong). */
export const gateHung = (pr, runs, now = Date.now()) => !pr.draft && !held(pr) && pr.gate === 'PENDING' && !GATE_DRIFT_DESC.test(pr.gateDesc || '') && now - Date.parse(pr.gateAt) > GATE_HUNG_MIN * 60e3
  && (/merge-recheck|gate-retest/.test(pr.gateDesc || '') || (runs || []).length > 0 && runs.every(r => r.status === 'completed'));
export const gateRedRecently = (runs, now = Date.now()) => (runs || []).some(r => now - Date.parse(r.updated_at) < GATE_RED_PAUSE_MIN * 60e3);
/** Tiêu đề commit gộp: không bao giờ mang cờ bỏ CI vào main. */
export const mergeTitle = pr => `${String(pr.title || '').replace(/\[(skip ci|ci skip|no ci|skip actions|actions skip)\]/gi, '').trim()} (#${pr.number})`;
export const L_REBASE = 'needs-rebase', L_READY = 'ready-to-merge', ISSUE_TITLE = 'CI autopilot', ISSUE_LABEL = 'ci-autopilot';
const INFRA_STEP = /\b(set up job|setup[- ]node|checkout|apt|apt-get|install|npm ci|npm install|playwright|download|upload artifact|cache|ffmpeg|wrangler|retry|network|curl)\b/i;
const INFRA_MSG = /(runner (has )?(received a shutdown signal|lost)|lost communication|operation was canceled|the hosted runner|no space left|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket hang up|fetch failed|503|502|timed? ?out while|could not resolve host|unable to (fetch|connect)|temporary failure)/i;

/** Số PR được nạp thêm (cập nhật nhánh / chạy lại) cho mức busy hiện tại (thuần): busy ≥ 24 → 0; mỗi PR ≈ 4 job. */
export const budget = (busy, queued = 0) => busy >= BUSY_MAX || queued > QUEUE_MAX ? 0 : Math.min(MAX_UPDATES, Math.floor((BUSY_MAX - busy) / PER_PR));
/** PR vừa bị đẩy nhánh (gộp main / gỡ xung đột) trong UPDATE_GAP_H giờ qua (thuần, theo nhật ký sự kiện): không đẩy lại – mỗi lần đẩy chạy lại ~40 workflow. */
export const updatedRecently = (events, n, now = Date.now()) => events.some(e => e.k === 'update' && e.n === n && now - Date.parse(e.t) < UPDATE_GAP_H * 3600e3);
/** Job hỏng do hạ tầng (thuần): bị huỷ/timeout, không có bước nào chạy (runner mất), hoặc bước hỏng là cài đặt/mạng; hoặc thông điệp chú thích khớp lỗi hạ tầng. */
export function isInfraJob(job, msg = '') {
  if (!job || !['failure', 'cancelled', 'timed_out'].includes(job.conclusion)) return false;
  if (job.conclusion !== 'failure') return true;
  const steps = job.steps || [];
  if (!steps.length || !steps.some(s => s.conclusion && s.conclusion !== 'skipped')) return true;
  if (INFRA_MSG.test(msg)) return true;
  const bad = steps.filter(s => s.conclusion === 'failure');
  return bad.length > 0 && bad.every(s => INFRA_STEP.test(s.name || ''));
}
/** Lượt hỏng đáng chạy lại (thuần): mọi job hỏng đều là hạ tầng và lượt còn trong hạn 2 lần chạy lại. */
export const shouldRerun = (run, failedJobs) => ['failure', 'cancelled', 'timed_out'].includes(run.conclusion) && (run.run_attempt || 1) <= MAX_RERUN_ATTEMPT && failedJobs.length > 0 && failedJobs.every(j => j.infra);
/** PR ưu tiên được cập nhật nhánh (thuần; 12/11 bão CI: update-branch mọi PR tụt = ~40 workflow/PR mỗi lần main nhúc nhích): không draft, có động tĩnh ≤ 24 h, và check bắt buộc xanh hoặc lượt trước chỉ hỏng vì hạ tầng (pr.infra). PR cũ/nhàn rỗi KHÔNG bao giờ bị đụng. */
export const isPriority = (pr, now = Date.now()) => !pr.draft && now - Date.parse(pr.updatedAt) <= PRIORITY_H * 3600e3 && (pr.gate === 'SUCCESS' || pr.infra === true);
/** PR còn sống (không draft, động tĩnh ≤ 24 h) – điều kiện tối thiểu để gỡ xung đột tệp tự sinh bằng đẩy nhánh. */
export const isRecent = (pr, now = Date.now()) => !pr.draft && now - Date.parse(pr.updatedAt) <= PRIORITY_H * 3600e3;
export const held = pr => pr.labels.some(l => HOLD_LABELS.includes(l));
/** Quyết định cho 1 PR (thuần). pr: { draft, labels[], mergeable: MERGEABLE|CONFLICTING|UNKNOWN, gate: SUCCESS|FAILURE|PENDING|ERROR|null, behind }. */
export function decide(pr) {
  if (pr.draft) return { act: 'skip', why: 'draft' };
  if (pr.mergeable === 'CONFLICTING') return { act: 'conflict' };
  if (held(pr)) return { act: 'skip', why: 'nhãn chặn gộp' };
  if (pr.gate === 'SUCCESS' && pr.mergeable === 'MERGEABLE') return { act: 'merge' };
  if (pr.gate === 'FAILURE' || pr.gate === 'ERROR') return { act: 'triage-red' };
  if (pr.gate === 'PENDING' && pr.mergeable === 'MERGEABLE' && GATE_DRIFT_DESC.test(pr.gateDesc || '')) return { act: 'drift' };
  if (pr.behind > 0) return { act: 'update' };
  return { act: 'wait', why: pr.gate ? 'check đang chạy' : 'chưa có check trên head' };
}
/** Lý do kẹt > 24 h (thuần). */
export function stuckReason(pr, d) {
  if (d.act === 'skip') return d.why;
  if (d.act === 'conflict') return 'xung đột với main';
  if (d.act === 'merge') return 'xanh, đang chờ gộp';
  if (d.act === 'triage-red') return 'check đỏ (lỗi thật)';
  if (d.act === 'drift') return 'main đã đổi tệp cổng';
  if (d.act === 'update') return `tụt ${pr.behind} commit sau main`;
  return d.why;
}
/** Nhật ký 24 h nhúng trong thân issue (thuần): lọc còn trong cửa sổ, đếm theo loại. */
export function tally(events, now = Date.now()) {
  const keep = events.filter(e => now - Date.parse(e.t) <= WINDOW_H * 3600e3), n = k => keep.filter(e => e.k === k).length;
  return { keep, merged: n('merge'), rerun: n('rerun'), cancelled: n('cancel'), gates: n('gate'), kicked: n('kick'), updated: n('update'), conflicts: n('conflict'), ready: n('ready') };
}
export const parseLog = body => { const m = /<!-- autopilot-log:(.*?) -->/s.exec(body || ''); try { return m ? JSON.parse(m[1]) : []; } catch { return []; } };
export function renderIssue({ busy, queued, tallyR, stuck, ready, ts, dry, canMerge }) {
  const row = s => `| #${s.n} | ${s.age} h | ${s.reason} |`;
  return `Cập nhật ${ts}${dry ? ' (chạy thử)' : ''} · tự động mỗi 10 phút bởi \`ci-autopilot\` (cập nhật tại chỗ, không tạo issue mới).\n\n` +
    `**Runner** busy ${busy}/${TOTAL} (chừa ≥ ${KEEP_FREE} trống) · queued ${queued}\n\n` +
    `**24 giờ qua:** gộp ${tallyR.merged} · chạy lại ${tallyR.rerun} · huỷ xếp hàng ${tallyR.cancelled} · kích CI ${tallyR.kicked} · chạy lại cổng ${tallyR.gates} · cập nhật nhánh ${tallyR.updated} · báo xung đột ${tallyR.conflicts}\n\n` +
    `**Sẵn sàng gộp (xanh hẳn)${canMerge ? '' : ' – chưa có AUTOPILOT_MERGE_TOKEN nên điều phối gộp tay'}:** ${ready.length ? ready.map(n => '#' + n).join(' ') : 'không'}\n\n` +
    `**PR kẹt > ${STUCK_H} giờ (${stuck.length}):**\n\n${stuck.length ? '| PR | Tuổi | Lý do |\n|---|---|---|\n' + stuck.map(row).join('\n') : 'không'}\n\n` +
    `<!-- autopilot-log:${JSON.stringify(tallyR.keep)} -->`;
}

// ---------- GitHub ----------
const REPO = process.env.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io';
const API = 'https://api.github.com';
async function call(token, method, p, body) {
  const r = await ghFetch(p.startsWith('http') ? p : `${API}${p}`, { method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'lexkite-ci-autopilot', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30e3) });
  const text = await r.text(); let j = null; try { j = text ? JSON.parse(text) : null; } catch { /* không JSON */ }
  return { status: r.status, ok: r.ok, body: j };
}
const QUERY = `query($o:String!,$r:String!){repository(owner:$o,name:$r){pullRequests(states:OPEN,first:100,orderBy:{field:CREATED_AT,direction:ASC}){nodes{number title isDraft createdAt updatedAt mergeable headRefName headRefOid isCrossRepository labels(first:20){nodes{name}} commits(last:1){nodes{commit{status{context(name:"required-gate"){state description createdAt}}}}}}}}}`;
export async function listPRs(token) {
  const [o, r] = REPO.split('/'), res = await call(token, 'POST', '/graphql', { query: QUERY, variables: { o, r } });
  const nodes = res.body?.data?.repository?.pullRequests?.nodes;
  if (!nodes) throw new Error('GraphQL lỗi: ' + JSON.stringify(res.body).slice(0, 200));
  return nodes.map(n => ({ number: n.number, draft: n.isDraft, createdAt: n.createdAt, updatedAt: n.updatedAt, mergeable: n.mergeable, branch: n.headRefName, sha: n.headRefOid, fork: n.isCrossRepository,
    labels: n.labels.nodes.map(l => l.name), gate: n.commits.nodes[0]?.commit.status?.context?.state ?? null,
    gateDesc: n.commits.nodes[0]?.commit.status?.context?.description ?? '', gateAt: n.commits.nodes[0]?.commit.status?.context?.createdAt ?? null, title: n.title, behind: 0 }));
}
/** Số commit main mà head chưa có, TÍNH CHO VIỆC CẬP NHẬT (thuần, nhận body của compare head...main). 14/11: bot codemap đẩy main sau MỖI lần gộp
 *  (~30 commit/ngày chỉ đổi docs/CODEMAP.md + codemap.json) → mọi PR đang chạy check thành "tụt" → autopilot gộp main → toàn bộ CI của PR chạy lại.
 *  Main chỉ đổi tệp báo cáo bot sinh (TAKE_MAIN – không có cổng nào trên PR đọc chúng, gộp sau vẫn lấy bản main) → 0. Thiếu/≥300 tệp (API cắt) → giữ ahead_by. */
export function behindOf(cmp, auto = TAKE_MAIN) {
  const n = cmp?.ahead_by ?? 0, files = cmp?.files;
  if (!n || !Array.isArray(files) || !files.length || files.length >= 300) return n;
  return files.every(f => auto.includes(f.filename)) ? 0 : n;
}
/** Hạn mức GITHUB_TOKEN ~1.000 lệnh/giờ/repo dùng chung (26/11: 403 "rate limit exceeded for installation"): mỗi vòng (10 phút) autopilot gọi `compare` cho MỌI PR đang chờ (50 PR × 6 vòng = ~300 lệnh/giờ).
 *  Mỗi PR chỉ cần biết "tụt main bao nhiêu" 1 lần/3 vòng (30 phút, xoay vòng theo số PR): cắt 2/3 số lệnh; quyết định gộp main vẫn có (đã giãn khoảng cách cập nhật bằng UPDATE_GAP_H). */
export const COMPARE_EVERY = 3, TICK_MS = 10 * 60e3;
export const compareDue = (n, now = Date.now()) => (Number(n) + Math.floor(now / TICK_MS)) % COMPARE_EVERY === 0;
const behindBy = async (token, sha) => behindOf((await call(token, 'GET', `/repos/${REPO}/compare/${sha}...main`)).body);   // main có bao nhiêu commit (đáng gộp) mà head chưa có

async function ensureLabels(token) {
  for (const [name, color, description] of [[L_REBASE, 'd93f0b', 'Xung đột với main – người phụ trách gỡ'], [L_READY, '0e8a16', 'Xanh hẳn, sẵn sàng gộp'], [ISSUE_LABEL, '5319e7', 'Bản tin CI autopilot']])
    await call(token, 'POST', `/repos/${REPO}/labels`, { name, color, description });   // 422 nếu đã có – bỏ qua
}
async function rerunInfra(token, pr, dry) {
  const runs = (await call(token, 'GET', `/repos/${REPO}/actions/runs?head_sha=${pr.sha}&per_page=100`)).body?.workflow_runs || [];
  let n = 0;
  for (const run of runs.filter(r => r.status === 'completed' && ['failure', 'cancelled', 'timed_out'].includes(r.conclusion) && r.event === 'pull_request')) {
    if ((run.run_attempt || 1) > MAX_RERUN_ATTEMPT) continue;
    const jobs = (await call(token, 'GET', `/repos/${REPO}/actions/runs/${run.id}/jobs?filter=latest&per_page=100`)).body?.jobs || [];
    const failed = [];
    for (const j of jobs.filter(j => ['failure', 'cancelled', 'timed_out'].includes(j.conclusion))) {
      const ann = j.conclusion === 'failure' ? ((await call(token, 'GET', `/repos/${REPO}/check-runs/${j.id}/annotations`)).body || []).map(a => a.message).join(' ') : '';
      failed.push({ name: j.name, infra: isInfraJob(j, ann) });
    }
    if (!shouldRerun(run, failed)) continue;
    // 14/11 (#1285): ảnh PR chụp đầu lượt có thể đã cũ – chạy lại lượt của sha cũ sẽ HUỶ lượt của head mới (concurrency cancel-in-progress) → đọc lại head trước mỗi POST.
    if (!dry && (await listOne(token, pr.number))?.sha !== pr.sha) break;
    if (dry || (await call(token, 'POST', `/repos/${REPO}/actions/runs/${run.id}/rerun-failed-jobs`)).ok) n++;
  }
  return n;
}

// 25/11 (điều phối: 175 lượt queued, 89 lượt chờ > 1 giờ, cũ nhất 26/10): lượt BẤT KỲ queued > STALE_QUEUE_H giờ → huỷ; cancel không ăn (vẫn queued sau vài giây) → huỷ cưỡng bức (endpoint thứ hai).
// Lượt 0 job mà cả hai cách đều 409 (zombie > 24 giờ, DELETE cũng 403) chỉ GitHub Support gỡ được → đếm riêng, không thử lại mỗi nhịp (UNFIXABLE_H).
export const STALE_QUEUE_H = 6, UNFIXABLE_H = 24 * 7, MAX_STALE_PER_TICK = 10;
/** Lượt queued quá STALE_QUEUE_H giờ (thuần), cũ nhất trước; lượt quá UNFIXABLE_H giờ tách riêng (không thể gỡ qua API). */
export function staleQueued(runs, now = Date.now()) {
  const old = (runs || []).filter(r => r.status === 'queued' && now - queuedAt(r) > STALE_QUEUE_H * 3600e3).sort((a, b) => queuedAt(a) - queuedAt(b));
  const dead = old.filter(r => now - queuedAt(r) > UNFIXABLE_H * 3600e3);
  return { todo: old.filter(r => !dead.includes(r)).slice(0, MAX_STALE_PER_TICK).map(r => r.id), dead: dead.length };
}
/** Huỷ lượt queued quá hạn: cancel → (vẫn queued) huỷ cưỡng bức. Trả { cancelled, hard, dead }. */
async function sweepStale(token, dry, now, sleep = ms => new Promise(r => setTimeout(r, ms))) {
  const runs = (await call(token, 'GET', `/repos/${REPO}/actions/runs?status=queued&per_page=100`)).body?.workflow_runs || [];
  const { todo, dead } = staleQueued(runs, now); let cancelled = 0, hard = 0;
  for (const id of todo) {
    if (dry) { cancelled++; continue; }
    await call(token, 'POST', `/repos/${REPO}/actions/runs/${id}/cancel`); await sleep(3000);
    if ((await call(token, 'GET', `/repos/${REPO}/actions/runs/${id}`)).body?.status !== 'queued') { cancelled++; continue; }
    if ((await call(token, 'POST', `/repos/${REPO}/actions/runs/${id}/force-cancel`)).ok) hard++;
  }
  return { cancelled, hard, dead };
}
const headRuns = async (token, sha) => (await call(token, 'GET', `/repos/${REPO}/actions/runs?head_sha=${sha}&per_page=100`)).body?.workflow_runs || [];
const headChecks = async (token, sha) => (await call(token, 'GET', `/repos/${REPO}/commits/${sha}/check-runs?per_page=100&filter=latest`)).body?.check_runs;
/** Huỷ lượt PR xếp hàng quá lâu của head này; trả số lượt đã huỷ (409 = lượt ma 0 job, để ci-triage xoá). */
async function unstickQueued(token, pr, dry, now, load) {
  const runs = (await call(token, 'GET', `/repos/${REPO}/actions/runs?head_sha=${pr.sha}&status=queued&per_page=100`)).body?.workflow_runs || [];
  let n = 0;
  for (const id of stuckQueued(runs, now, load).slice(0, MAX_CANCELS)) if (dry || (await call(token, 'POST', `/repos/${REPO}/actions/runs/${id}/cancel`)).ok) n++;
  return n;
}
/** Head không có check nào: đo thông tin cần cho needsKick (3 lời gọi nhẹ). */
async function headInfo(token, sha) {
  const [cr, runs, c] = await Promise.all([call(token, 'GET', `/repos/${REPO}/commits/${sha}/check-runs?per_page=1`), call(token, 'GET', `/repos/${REPO}/actions/runs?head_sha=${sha}&per_page=1`), call(token, 'GET', `/repos/${REPO}/commits/${sha}`)]);
  return { checkTotal: cr.body?.total_count ?? -1, runsTotal: runs.body?.total_count ?? -1, commitDate: c.body?.commit?.committer?.date || new Date().toISOString() };
}
/** Commit rỗng bằng khoá deploy (push của github.token không kích CI) → sự kiện synchronize chạy lại CI của PR. */
function kick(branch) {
  const g = (...a) => execFileSync('git', a, { stdio: 'pipe' });
  g('fetch', '-q', 'origin', `${branch}:refs/remotes/origin/${branch}`); g('checkout', '-q', '-f', '-B', 'kick', `origin/${branch}`);
  g('commit', '-q', '--allow-empty', '-m', 'ci: kích lại CI (head không có check nào) [autopilot]'); g('push', '-q', 'origin', `HEAD:refs/heads/${branch}`);
}

export async function main({ dry = process.argv.includes('--dry') } = {}) {
  const token = process.env.GITHUB_TOKEN, mergeToken = process.env.AUTOPILOT_MERGE_TOKEN || '', now = Date.now(), ts = new Date(now).toISOString().slice(0, 16) + 'Z';
  if (!dry && await yieldToGate(token)) return;
  const uc = await import('../pr-unconflict.mjs');
  const m = await measure(), prs = (await listPRs(token)).filter(p => !p.draft), events = [], log = [];
  const issues = (await call(token, 'GET', `/repos/${REPO}/issues?labels=${ISSUE_LABEL}&state=open&per_page=5`)).body || [];
  const issue = issues.find(i => i.title === ISSUE_TITLE), prev = parseLog(issue?.body);
  if (!dry) await ensureLabels(token);
  let left = budget(m.busy, m.queued), merges = 0, kicks = 0, dispatches = 0;
  const gateRed = gateRedRecently((await call(token, 'GET', `/repos/${REPO}/actions/workflows/required-gate.yml/runs?per_page=10&status=failure`)).body?.workflow_runs, now);
  const ready = [], stuck = [], mark = (k, n) => events.push({ k, n, t: new Date().toISOString() });
  if (left >= 0) { const st = await sweepStale(token, dry, now); if (st.cancelled + st.hard) { mark('cancel', 0); log.push(`lượt queued > ${STALE_QUEUE_H} giờ: huỷ ${st.cancelled}, huỷ cưỡng bức ${st.hard}`); } if (st.dead) log.push(`${st.dead} lượt queued > ${UNFIXABLE_H / 24} ngày không gỡ được qua API (cần GitHub Support)`); }
  const decided = [];
  for (const pr of prs) {   // cũ nhất trước (GraphQL ASC)
    let d = decide(pr);
    if (['wait', 'triage-red'].includes(d.act) && !pr.fork && compareDue(pr.number, now)) { pr.behind = await behindBy(token, pr.sha); /* chỉ PR chưa gộp được cần biết tụt bao nhiêu */ if (pr.behind > 0 && d.act === 'wait') d = decide(pr); }
    decided.push([pr, d]);
  }
  for (const [pr, d] of decided) {
    const n = pr.number;
    if (d.act === 'merge') {
      ready.push(n);
      if (!pr.labels.includes(L_READY) && !dry) await call(token, 'POST', `/repos/${REPO}/issues/${n}/labels`, { labels: [L_READY] });
      if (mergeToken && merges < MAX_MERGES && !dry) {
        const fresh = (await listOne(token, n));   // đọc lại ngay trước khi gộp: không bao giờ gộp theo ảnh cũ
        if (fresh && decide(fresh).act === 'merge' && fresh.sha === pr.sha) {
          const r = await call(mergeToken, 'PUT', `/repos/${REPO}/pulls/${n}/merge`, { merge_method: 'squash', sha: pr.sha, commit_title: mergeTitle(pr), commit_message: '' });
          log.push(`#${n}: gộp → ${r.status}`); if (r.ok) { merges++; mark('merge', n); ready.splice(ready.indexOf(n), 1); continue; }
        }
      }
    } else {
      if (pr.labels.includes(L_READY) && !dry) await call(token, 'DELETE', `/repos/${REPO}/issues/${n}/labels/${L_READY}`);
      if (d.act === 'conflict' && !pr.fork && left > 0 && isRecent(pr, now) && !updatedRecently([...prev, ...events], n, now)) {   // đẩy nhánh = chạy lại ~40 workflow: chỉ PR còn sống, trong ngân sách
        const r = dry ? 'dry' : uc.fix({ number: n, head: { ref: pr.branch } }, false);   // tự gỡ tệp tự sinh; ngoài ra 'manual'
        if (r === 'fixed') { left--; mark('update', n); log.push(`#${n}: gỡ xung đột tệp tự sinh`); continue; }
        if (r === 'manual' && !pr.labels.includes(L_REBASE) && !dry) {
          await call(token, 'POST', `/repos/${REPO}/issues/${n}/labels`, { labels: [L_REBASE] });
          await call(token, 'POST', `/repos/${REPO}/issues/${n}/comments`, { body: `⚠️ **ci-autopilot:** nhánh xung đột với \`main\` ở tệp: ${uc.lastConflicts.map(f => '`' + f + '`').join(', ') || '(không rõ)'}. Phiên phụ trách gộp main vào nhánh rồi đẩy lại; nhãn \`${L_REBASE}\` tự gỡ khi hết xung đột. (Chỉ báo 1 lần.)` });
          mark('conflict', n);
        }
      } else if (pr.labels.includes(L_REBASE) && d.act !== 'conflict' && !dry) await call(token, 'DELETE', `/repos/${REPO}/issues/${n}/labels/${L_REBASE}`);
      if (pr.gate === 'PENDING' && d.act !== 'drift' && !gateRed && dispatches < GATE_DISPATCH_MAX && now - Date.parse(pr.gateAt) > GATE_HUNG_MIN * 60e3
        && !prev.some(e => e.k === 'gate' && e.n === n && now - Date.parse(e.t) < GATE_GAP_MIN * 60e3) && gateHung(pr, await headRuns(token, pr.sha), now)) {
        if (dry || (await call(token, 'POST', `/repos/${REPO}/actions/workflows/required-gate.yml/dispatches`, { ref: 'main', inputs: { pr: String(n) } })).ok) { dispatches++; mark('gate', n); log.push(`#${n}: cổng treo > ${GATE_HUNG_MIN} phút → chạy lại required-gate`); }
      }
      if (['wait', 'update', 'drift'].includes(d.act) || pr.gate === 'PENDING') { const k = await unstickQueued(token, pr, dry, now, m); if (k) { mark('cancel', n); log.push(`#${n}: huỷ ${k} lượt xếp hàng > ${STUCK_QUEUE_MIN} phút (bộ canh chạy lại)`); } }
      if (d.act === 'wait' && pr.gate == null && kicks < MAX_KICKS && needsKick(pr, await headInfo(token, pr.sha), [...prev, ...events], now)) { if (!dry) try { kick(pr.branch); } catch (e) { log.push(`#${n}: kích CI lỗi ${String(e.message).split('\n')[0]}`); continue; } kicks++; mark('kick', n); log.push(`#${n}: head không có check nào > ${NO_CHECK_MIN} phút → commit rỗng kích CI`); }
      if (d.act === 'triage-red' && left > 0 && isRecent(pr, now)) { const k = await rerunInfra(token, pr, dry); if (k) { left--; pr.infra = true; mark('rerun', n); log.push(`#${n}: chạy lại ${k} lượt (hạ tầng)`); } }
      const behindDue = UPDATE_BEHIND && d.act === 'update' && isPriority(pr, now);   // đang TẮT
      const driftDue = d.act === 'drift' && isRecent(pr, now) && mayUpdateBranch({ mergeable: pr.mergeable, gateDesc: pr.gateDesc, checkRuns: await headChecks(token, pr.sha) ?? [{ status: 'unknown' }] }) === 'drift';
      if ((behindDue || driftDue) && left > 0 && !pr.fork && !updatedRecently([...prev, ...events], n, now)) { const r = dry ? 'dry' : uc.fix({ number: n, head: { ref: pr.branch } }, false); if (r === 'fixed') { left--; mark('update', n); log.push(`#${n}: gộp main vào nhánh`); } }
    }
    if (now - Date.parse(pr.createdAt) > STUCK_H * 3600e3 && !(d.act === 'merge' && !ready.includes(n))) stuck.push({ n, age: Math.round((now - Date.parse(pr.createdAt)) / 3600e3), reason: stuckReason(pr, d) });
  }
  const tallyR = tally([...prev, ...events], now), body = renderIssue({ busy: m.busy, queued: m.queued, tallyR, stuck, ready, ts, dry, canMerge: !!mergeToken });
  const head = `busy ${m.busy}/${TOTAL} · queued ${m.queued} · PR mở ${prs.length} · ngân sách nạp việc ${budget(m.busy, m.queued)}${m.queued > QUEUE_MAX ? ` (tạm dừng: hàng chờ > ${QUEUE_MAX})` : ''}`;
  const md = `### ci-autopilot\n${head}\n${log.map(l => '- ' + l).join('\n') || '- không có hành động'}\n\n${body.replace(/<!--.*?-->/s, '')}`;
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n'); console.log(md);
  if (!dry) {
    if (issue) await call(token, 'PATCH', `/repos/${REPO}/issues/${issue.number}`, { body });
    else {
      const c = await call(token, 'POST', `/repos/${REPO}/issues`, { title: ISSUE_TITLE, body, labels: [ISSUE_LABEL] });
      if (c.body?.node_id) await call(token, 'POST', '/graphql', { query: 'mutation($i:ID!){pinIssue(input:{issueId:$i}){issue{number}}}', variables: { i: c.body.node_id } });
    }
  }
  console.log(`RESULT merged=${events.filter(e => e.k === 'merge').length} updated=${events.filter(e => e.k === 'update').length} rerun=${events.filter(e => e.k === 'rerun').length} ready=${ready.length} stuck=${stuck.length}`);
}
async function listOne(token, n) {
  const r = (await call(token, 'GET', `/repos/${REPO}/pulls/${n}`)).body; if (!r) return null;
  const st = (await call(token, 'GET', `/repos/${REPO}/commits/${r.head.sha}/status`)).body?.statuses?.find(s => s.context === 'required-gate');
  return { draft: r.draft, labels: r.labels.map(l => l.name), mergeable: r.mergeable === false ? 'CONFLICTING' : r.mergeable ? 'MERGEABLE' : 'UNKNOWN', gate: st ? st.state.toUpperCase() : null, behind: 0, sha: r.head.sha };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { execFileSync } = await import('node:child_process');
  if (!process.argv.includes('--dry')) for (const [k, v] of [['user.name', 'Lexkite CI'], ['user.email', 'lexkiteapp@users.noreply.github.com']]) execFileSync('git', ['config', k, v]);
  main().catch(e => { console.log(`::error::ci-autopilot: ${e.message}`); process.exitCode = 1; });
}
