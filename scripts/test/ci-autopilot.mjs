// Kiểm ci-autopilot (scripts/ci/autopilot.mjs + .github/workflows/ci-autopilot.yml): ngân sách runner, phân loại hạ tầng, quyết định theo PR (KHÔNG bao giờ gộp khi đỏ), nhật ký 24 h,
// và workflow giữ concurrency + timeout + không workflow_run (fan-out) + không bỏ qua check.
import fs from 'node:fs';
import { staleQueued, STALE_QUEUE_H, UNFIXABLE_H, MAX_STALE_PER_TICK, stuckQueued, saturated, needsKick, STUCK_QUEUE_MIN, NO_CHECK_MIN, UPDATE_BEHIND, behindOf, budget, isInfraJob, shouldRerun, decide, tally, parseLog, renderIssue, BUSY_MAX, KEEP_FREE, TOTAL, MAX_RERUN_ATTEMPT, isPriority, isRecent, MAX_UPDATES, QUEUE_MAX, UPDATE_GAP_H, updatedRecently, gateHung, mergeTitle } from '../ci/autopilot.mjs';
import { mayUpdateBranch } from '../ci/guards.mjs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error('✗ ' + m); } };

// --- ngân sách: chừa ≥ 16 runner trống, chỉ nạp khi busy < 24
ok(TOTAL - BUSY_MAX >= KEEP_FREE && KEEP_FREE >= 16, 'ngân sách giữ ≥ 16/40 runner trống');
ok(budget(9) === 3 && budget(20) === 1 && budget(0) === 6, 'budget = floor((24 − busy)/4)');
ok(budget(24) === 0 && budget(40) === 0, 'busy ≥ 24 → không nạp thêm');
// --- hạ tầng
const J = (conclusion, steps) => ({ conclusion, steps });
ok(isInfraJob(J('cancelled', [])) && isInfraJob(J('timed_out', [{ conclusion: 'failure', name: 'Run tests' }])), 'huỷ/timeout = hạ tầng');
ok(isInfraJob(J('failure', [])), 'không có bước nào chạy (runner mất) = hạ tầng');
ok(isInfraJob(J('failure', [{ conclusion: 'success', name: 'Set up job' }, { conclusion: 'failure', name: 'Install Playwright browsers' }])), 'playwright install treo = hạ tầng');
ok(isInfraJob(J('failure', [{ conclusion: 'success', name: 'x' }, { conclusion: 'failure', name: 'Run tests' }]), 'The runner has received a shutdown signal'), 'thông điệp runner mất = hạ tầng');
ok(!isInfraJob(J('failure', [{ conclusion: 'success', name: 'Set up job' }, { conclusion: 'failure', name: 'npm test' }])), 'test đỏ thật KHÔNG phải hạ tầng');
ok(!isInfraJob(J('success', [])), 'job xanh không phải hạ tầng');
const infra = { infra: true }, real = { infra: false };
ok(shouldRerun({ conclusion: 'failure', run_attempt: 1 }, [infra]) && shouldRerun({ conclusion: 'failure', run_attempt: MAX_RERUN_ATTEMPT }, [infra, infra]), 'chạy lại khi mọi job hỏng là hạ tầng, ≤ 2 lần');
ok(!shouldRerun({ conclusion: 'failure', run_attempt: MAX_RERUN_ATTEMPT + 1 }, [infra]), 'quá 2 lần chạy lại → thôi');
ok(!shouldRerun({ conclusion: 'failure', run_attempt: 1 }, [infra, real]) && !shouldRerun({ conclusion: 'failure', run_attempt: 1 }, []), 'có job đỏ thật → không chạy lại');
// --- quyết định: không bao giờ gộp khi đỏ / đang chạy / thiếu status / xung đột / có nhãn chặn
const P = o => ({ draft: false, labels: [], mergeable: 'MERGEABLE', gate: 'SUCCESS', behind: 0, ...o });
ok(decide(P()).act === 'merge', 'xanh + gộp được → merge');
for (const [o, m] of [[{ gate: 'FAILURE' }, 'đỏ'], [{ gate: 'ERROR' }, 'lỗi'], [{ gate: 'PENDING' }, 'đang chạy'], [{ gate: null }, 'thiếu status'], [{ mergeable: 'UNKNOWN' }, 'mergeable chưa rõ'], [{ mergeable: 'CONFLICTING' }, 'xung đột'], [{ labels: ['do-not-merge'] }, 'do-not-merge'], [{ labels: ['frozen'] }, 'frozen'], [{ draft: true }, 'draft']])
  ok(decide(P(o)).act !== 'merge', `không merge khi ${m}`);
ok(decide(P({ mergeable: 'CONFLICTING' })).act === 'conflict' && decide(P({ gate: 'PENDING', behind: 3 })).act === 'update', 'xung đột → conflict; tụt + chưa xanh → update');
// --- tụt chỉ vì commit bot codemap/báo cáo → KHÔNG gộp main (14/11: mỗi lần gộp kéo CI mọi PR chạy lại)
const F = (...f) => f.map(filename => ({ filename }));
ok(behindOf({ ahead_by: 3, files: F('docs/CODEMAP.md', 'docs/codemap.json') }) === 0, 'main chỉ đổi CODEMAP/codemap.json → tụt 0, không cập nhật nhánh');
ok(behindOf({ ahead_by: 2, files: F('docs/CODEMAP.md', 'web/js/app.js') }) === 2, 'main đổi mã thật → vẫn tụt, vẫn cập nhật');
ok(behindOf({ ahead_by: 4 }) === 4 && behindOf({ ahead_by: 4, files: F(...Array(300).fill('docs/CODEMAP.md')) }) === 4 && behindOf(null) === 0, 'thiếu files / API cắt 300 tệp → giữ ahead_by');
ok(decide(P({ gate: 'PENDING', behind: behindOf({ ahead_by: 5, files: F('docs/codemap.json') }) })).act === 'wait', 'PR đang chạy check + main chỉ có commit codemap → chờ, không chạy lại CI');
ok(decide(P({ gate: 'FAILURE' })).act === 'triage-red', 'đỏ → triage (chạy lại nếu hạ tầng)');
// --- PR ưu tiên: chỉ PR sống (≤ 24 h) + xanh/hạ tầng được cập nhật nhánh; tối đa 6 PR/lượt (bão CI 12/11)
{ const N = Date.parse('2026-11-12T12:00:00Z'), at = h => new Date(N - h * 3600e3).toISOString(), Q = o => ({ draft: false, updatedAt: at(1), gate: 'SUCCESS', ...o });
  ok(MAX_UPDATES === 6 && budget(0) === 6, 'trần 6 PR mỗi lượt');
  ok(isPriority(Q(), N) && isPriority(Q({ gate: 'FAILURE', infra: true }), N), 'sống + xanh / hỏng hạ tầng → ưu tiên');
  ok(!isPriority(Q({ updatedAt: at(25) }), N) && !isPriority(Q({ draft: true }), N) && !isPriority(Q({ gate: 'PENDING' }), N) && !isPriority(Q({ gate: 'FAILURE' }), N), 'cũ > 24 h / draft / chưa xanh / đỏ thật → KHÔNG ưu tiên');
  ok(isRecent(Q({ gate: 'PENDING' }), N) && !isRecent(Q({ updatedAt: at(48) }), N), 'isRecent: động tĩnh ≤ 24 h'); }
// --- chống bão CI (12/11): hàng chờ > 30 → không đẩy nhánh; mỗi PR tối đa 1 lần đẩy / 3 giờ; chỉ đẩy khi xanh hết trừ phần cần main, hoặc xung đột thật
ok(QUEUE_MAX === 30 && UPDATE_GAP_H === 3, 'luật: hàng chờ ≤ 30, mỗi PR 1 lần/3 giờ');
ok(budget(0, 30) === 6 && budget(0, 31) === 0 && budget(5, 149) === 0 && budget(9, 40) === 0, 'hàng chờ > 30 → ngân sách 0 (tạm dừng đẩy nhánh)');
{ const N = Date.parse('2026-11-12T12:00:00Z'), E = (k, n, h) => ({ k, n, t: new Date(N - h * 3600e3).toISOString() });
  ok(updatedRecently([E('update', 5, 2.9)], 5, N) && !updatedRecently([E('update', 5, 3.1)], 5, N), 'vừa đẩy < 3 giờ → chặn; ≥ 3 giờ → được');
  ok(!updatedRecently([E('update', 6, 1), E('merge', 5, 1), E('rerun', 5, 1)], 5, N), 'chỉ sự kiện update của đúng PR đó mới chặn'); }
// 15/11 (hàng đợi 332 lượt): PR chỉ 'tụt' main KHÔNG bị gộp main; nhánh update chỉ chạy khi UPDATE_BEHIND bật, uc.fix còn đúng 2 chỗ gọi (conflict + update có cờ)
ok(UPDATE_BEHIND === false && /UPDATE_BEHIND && d\.act === 'update'/.test(src0()), 'autopilot không gộp main vào PR chỉ tụt (UPDATE_BEHIND tắt, nhánh update có cờ chặn)');
ok(/budget\(m\.busy, m\.queued\)/.test(src0()) && (src0().match(/updatedRecently\(\[\.\.\.prev, \.\.\.events\], n, now\)/g) || []).length === 2, 'autopilot áp luật hàng chờ + 3 giờ cho cả gỡ xung đột lẫn gộp main');
{ // 6/12: luật gộp lại main + cổng treo
  const R = s => [{ name: 'e2e', status: s }], D = 'Main đã đổi tệp cổng (x.mjs): gộp lại main rồi chờ CI';
  ok(mayUpdateBranch({ mergeable: 'MERGEABLE', gateDesc: D, checkRuns: R('completed') }) === 'drift' && mayUpdateBranch({ mergeable: 'CONFLICTING', checkRuns: [] }) === 'conflict', 'chỉ gộp main khi xung đột hoặc đổi tệp cổng');
  ok(mayUpdateBranch({ mergeable: 'MERGEABLE', gateDesc: D, checkRuns: R('in_progress') }) === null && mayUpdateBranch({ mergeable: 'MERGEABLE', gateDesc: 'Chờ 2/60', checkRuns: [] }) === null, 'check đang chạy / chỉ tụt → không đẩy');
  ok(mayUpdateBranch({ mergeable: 'MERGEABLE', gateDesc: D, checkRuns: [{ name: 'required-gate-eval', status: 'in_progress' }] }) === 'drift', 'lượt của chính bộ canh không tính là check nặng');
  const now = Date.parse('2026-12-06T12:00:00Z'), H = o => ({ draft: false, labels: [], gate: 'PENDING', gateDesc: 'Chờ 1/60', gateAt: '2026-12-06T11:40:00Z', ...o });
  ok(gateHung(H(), R('completed'), now) && !gateHung(H(), R('queued'), now) && !gateHung(H(), [], now) && gateHung(H({ gateDesc: 'đang merge-recheck' }), R('queued'), now), 'cổng treo: mọi lượt đã xong hoặc mô tả đòi chạy lại');
  ok(!gateHung(H({ draft: true }), R('completed'), now) && !gateHung(H({ labels: ['hold'] }), R('completed'), now) && !gateHung(H({ labels: ['frozen'] }), R('completed'), now) && !gateHung(H({ gateAt: '2026-12-06T11:55:00Z' }), R('completed'), now), 'draft/hold/frozen/mới 5 phút → không');
  ok(decide({ draft: false, labels: ['frozen'], mergeable: 'MERGEABLE', gate: 'PENDING', gateDesc: D, behind: 0 }).act === 'skip' && decide({ draft: false, labels: [], mergeable: 'MERGEABLE', gate: 'PENDING', gateDesc: D, behind: 0 }).act === 'drift', 'frozen không bị đẩy; drift được nhận');
  ok(mergeTitle({ title: 'x [skip ci]', number: 3 }) === 'x (#3)', 'tiêu đề gộp không mang cờ bỏ CI');
}
function src0() { return fs.readFileSync(new URL('../ci/autopilot.mjs', import.meta.url), 'utf8'); }
// --- nhật ký 24 h + issue
const now = Date.parse('2026-11-12T12:00:00Z'), ev = (k, h) => ({ k, n: 1, t: new Date(now - h * 3600e3).toISOString() });
const t = tally([ev('merge', 1), ev('merge', 30), ev('rerun', 5), ev('update', 23)], now);
ok(t.merged === 1 && t.rerun === 1 && t.updated === 1 && t.keep.length === 3, 'tally chỉ đếm 24 h');
const body = renderIssue({ busy: 9, queued: 2, tallyR: t, stuck: [{ n: 5, age: 30, reason: 'x' }], ready: [7], ts: 'T', dry: false, canMerge: false });
ok(parseLog(body).length === 3 && /busy 9\/40/.test(body) && /#5/.test(body) && /#7/.test(body), 'issue: số liệu + log nhúng đọc lại được');
// --- workflow
const wf = fs.readFileSync(new URL('../../.github/workflows/ci-autopilot.yml', import.meta.url), 'utf8'), src = fs.readFileSync(new URL('../ci/autopilot.mjs', import.meta.url), 'utf8');
ok(/concurrency:\s*\{[^}]*group: ci-autopilot/.test(wf) && /timeout-minutes:\s*\d+/.test(wf), 'workflow có concurrency + timeout-minutes');
ok(/cron:/.test(wf) && /workflow_dispatch:/.test(wf) && !/workflow_run|check_suite|check_run|pull_request/.test(wf.replace(/^#.*$/gm, '')), 'lịch + dispatch, KHÔNG fan-out workflow_run/check_suite/PR');
ok(/\(await listOne\(token, pr\.number\)\)\?\.sha !== pr\.sha\) break;\n\s*if \(dry \|\| \(await call\(token, 'POST', `\/repos\/\$\{REPO\}\/actions\/runs\/\$\{run\.id\}\/rerun-failed-jobs/.test(src), 'rerun: đọc lại head ngay trước POST – không chạy lại lượt sha cũ (huỷ lượt head mới, #1285)');
ok(!/--no-verify|force|skip.?check|enable.?auto/i.test(src.replace(/^\s*\/?\*.*$/gm, '').replace(/\/\/.*$/gm, '').replace(/`[^`]*`/g, '')), 'mã không bỏ check / force');
ok(/decide\(fresh\)\.act === 'merge'/.test(src) && /merge_method: 'squash'/.test(src) && /sha: pr\.sha/.test(src), 'gộp: đọc lại + quyết định lại ngay trước khi gộp, squash, ghim sha');
ok(/process\.env\.AUTOPILOT_MERGE_TOKEN/.test(src) && /mergeToken && merges < MAX_MERGES/.test(src), 'chỉ gộp khi có token gộp riêng (github.token không kích workflow push-main)');

// --- 25/11 CI treo: huỷ lượt xếp hàng > 45 phút; head không có check nào → kích CI (≤ 1 lần/3 giờ)
{ const now = Date.parse('2026-11-25T12:00:00Z'), ago = m => new Date(now - m * 60e3).toISOString(), R = (id, name, status, m, event = 'pull_request') => ({ id, name, status, event, created_at: ago(m) });
  const got = stuckQueued([R(1, 'e2e', 'queued', STUCK_QUEUE_MIN + 1), R(2, 'e2e', 'queued', STUCK_QUEUE_MIN - 1), R(3, 'gate-impact', 'queued', 500), R(4, 'x', 'in_progress', 500), R(5, 'x', 'pending', 500), R(6, 'x', 'queued', 500, 'push')], now);
  ok(got.length === 1 && got[0] === 1, 'chỉ huỷ lượt PR queued > 45 phút (không huỷ lượt mới, in_progress, pending của concurrency, push, workflow tư vấn)');
  const pr = { number: 7, draft: false, fork: false, gate: null }, info = { checkTotal: 0, runsTotal: 0, commitDate: ago(NO_CHECK_MIN + 1) };
  ok(needsKick(pr, info, [], now), 'head không check nào > 20 phút → kích');
  ok(!needsKick(pr, { ...info, commitDate: ago(5) }, [], now) && !needsKick(pr, { ...info, checkTotal: 3 }, [], now) && !needsKick(pr, { ...info, runsTotal: 1 }, [], now), 'commit mới / đã có check / đã có lượt → không kích');
  ok(!needsKick({ ...pr, gate: 'PENDING' }, info, [], now) && !needsKick({ ...pr, fork: true }, info, [], now) && !needsKick({ ...pr, draft: true }, info, [], now), 'đã có status / fork / draft → không kích');
  ok(!needsKick(pr, info, [{ k: 'kick', n: 7, t: ago(60) }], now) && needsKick(pr, info, [{ k: 'kick', n: 7, t: ago(400) }, { k: 'kick', n: 8, t: ago(10) }], now), 'mỗi PR kích ≤ 1 lần/3 giờ');
  const src = fs.readFileSync('scripts/ci/autopilot.mjs', 'utf8');
  ok(/unstickQueued/.test(src) && /needsKick\(pr, await headInfo/.test(src) && /--allow-empty/.test(src), 'main() nối huỷ xếp hàng + kích CI'); }


// --- 25/11 lượt queued > 6 giờ (mọi sự kiện) bị huỷ; > 7 ngày = không gỡ được qua API, không thử lại mỗi nhịp
{ const now = Date.parse('2026-11-25T12:00:00Z'), ago = h => new Date(now - h * 3600e3).toISOString(), R = (id, h, status = 'queued') => ({ id, status, created_at: ago(h) });
  const r = staleQueued([R(1, STALE_QUEUE_H + 1), R(2, STALE_QUEUE_H - 1), R(3, 30), R(4, UNFIXABLE_H + 5), R(5, 10, 'in_progress'), R(6, 8)], now);
  ok(r.todo.join() === '3,6,1' && r.dead === 1, 'huỷ lượt queued > 6 giờ (cũ nhất trước); lượt > 7 ngày tách riêng: ' + JSON.stringify(r));
  const many = Array.from({ length: 40 }, (_, i) => R(100 + i, 10 + i));
  ok(staleQueued(many, now).todo.length === MAX_STALE_PER_TICK, `mỗi nhịp tối đa ${MAX_STALE_PER_TICK} lượt`);
  const src = fs.readFileSync('scripts/ci/autopilot.mjs', 'utf8');
  ok(/force-cancel/.test(src) && /sweepStale\(token, dry, now\)/.test(src), 'main() huỷ rồi force-cancel khi cancel không ăn'); }

// --- 26/11 chạy lại (rerun): created_at giữ của lượt gốc, run_started_at = attempt hiện tại → tuổi xếp hàng tính theo run_started_at (#2023 attempt 5 bị huỷ oan)
{ const now = Date.parse('2026-11-25T12:00:00Z'), ago = m => new Date(now - m * 60e3).toISOString();
  const rr = (id, createdMin, startMin) => ({ id, name: 'npm test', status: 'queued', event: 'pull_request', created_at: ago(createdMin), run_started_at: ago(startMin) });
  ok(stuckQueued([rr(1, 500, 2)], now).length === 0, 'rerun: created_at cũ nhưng run_started_at mới → không huỷ (stuckQueued)');
  ok(stuckQueued([rr(2, 500, STUCK_QUEUE_MIN + 1)], now).join() === '2', 'rerun xếp hàng thật > 45 phút theo run_started_at → vẫn huỷ');
  ok(stuckQueued([rr(2, 500, STUCK_QUEUE_MIN + 1)], now, { busy: BUSY_MAX, queued: 0 }).length === 0 && stuckQueued([rr(2, 500, STUCK_QUEUE_MIN + 1)], now, { busy: 5, queued: QUEUE_MAX + 1 }).length === 0, '18/12: runner chật (busy ≥ BUSY_MAX / hàng chờ > QUEUE_MAX) → chờ runner, không huỷ (vòng huỷ–chạy lại #4535)');
  ok(stuckQueued([rr(2, 500, STUCK_QUEUE_MIN + 1)], now, { busy: BUSY_MAX - 1, queued: QUEUE_MAX }).join() === '2' && saturated(BUSY_MAX, 0) && !saturated(0, 0), 'runner rảnh mà vẫn queued > 45 phút → vẫn huỷ (treo thật)');
  ok(/unstickQueued\(token, pr, dry, now, m\)/.test(fs.readFileSync('scripts/ci/autopilot.mjs', 'utf8')), 'main() truyền số đo runner vào unstickQueued');
  ok(staleQueued([rr(3, 30 * 60, 5)], now).todo.length === 0, 'rerun: created_at 30 giờ trước, run_started_at 5 phút → không huỷ (staleQueued)');
  ok(staleQueued([{ id: 4, status: 'queued', created_at: ago((STALE_QUEUE_H + 1) * 60) }], now).todo.join() === '4', 'không có run_started_at → dùng created_at như cũ'); }

if (fail) { console.error(`ci-autopilot: ${fail} lỗi`); process.exit(1); }
console.log('ci-autopilot: OK');
