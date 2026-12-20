// 4 máy gác CI (23/11, docs/CI-RUNNERS.md › Máy gác main đỏ): tự revert check rẻ · kiểm lại trên main mới · không đốt runner khi main đỏ · chống dispatch trùng. Thoát 1 nếu sai.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { CHEAP, firstBad, statusOf, recheckVerdict, TOLERANCE, CONTEXT, meaningful, meaningfulAhead, isBotFile } from '../ci/cheap.mjs';
import { chain, MAX_BACK, fixForwardOnly } from '../ci/cheap-revert.mjs';
import { revertNames, duplicate, revertable, openRevertPr } from '../ci/revert-pr.mjs';
import { mainRed, pickRetry } from '../ci/main-red-retry.mjs';
import { dupActive, dispatchOnce, fillerAllowed, yieldsToPr, queueAlert, FILLER_MAX_BUSY } from '../ci/dispatch-once.mjs';
import { needsEscalation, STALE_LABEL, redSince, stale, issueTitle, hasIssue, redCount, firstRedRun, reportable, autoRuns, fullSweepDue, toCheck } from '../ci/main-red-age.mjs';
import { heavyFiles } from '../ci/heavy-rerun.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const suite = fs.readFileSync('scripts/test/suite.txt', 'utf8').split('\n').map(l => l.trim());

// ---- 1) check rẻ + bisect + revert
ok(['size-budget', 'docs-budget', 'content-qa', 'fmt', 'conflict-markers'].every(id => CHEAP.some(c => c.id === id)), 'đủ 5 check rẻ (có conflict-markers)');
for (const c of CHEAP) ok(suite.includes(c.cmd), `${c.id}: lệnh phải có NGUYÊN DÒNG trong suite.txt (đỏ ở đây = đỏ trong npm test)`);
for (let len = 2; len <= 11; len++) for (let bad = 1; bad < len; bad++) {   // w[0] xanh, w[bad..] đỏ → firstBad(len-1, i=>i+1>=bad) = bad-1 (chỉ số trong ứng viên)
  let calls = 0; const k = firstBad(len - 1, i => { calls++; return i + 1 >= bad; });
  ok(k + 1 === bad && calls <= Math.ceil(Math.log2(len)) + 1, `bisect len ${len} thủ phạm ${bad}`);
}
ok(chain(['c', 'b', 'a']).join() === 'a,b,c' && MAX_BACK === 10, 'chuỗi cũ→mới, ≤ 10 commit');
ok(revertNames('0123456789abcdef', 'Tiêu đề dài\nthân', 'main đỏ check rẻ').branch === 'revert/01234567' && /^Revert Tiêu đề dài \(main đỏ check rẻ\)$/.test(revertNames('0123456789abcdef', 'Tiêu đề dài\nthân', 'main đỏ check rẻ').title), 'tên nhánh/tiêu đề revert');
ok(duplicate([{ head: { ref: 'revert/01234567' } }], 'revert/01234567') && !duplicate([], 'revert/x') && !duplicate(null, 'x'), 'không mở PR revert lặp');
ok(fixForwardOnly(['docs-budget']) && !fixForwardOnly(['docs-budget', 'size-budget']) && !fixForwardOnly([]), 'docs-budget một mình → sửa tiếp, không revert');
{ // chạy lại idempotent (3cce8122, 05/12): nhánh đã đẩy / PR đã có / Actions không được mở PR
  const run = async ({ prs = [], remote = '', create = 201, issues = [] }) => { const calls = [], gits = [];
    const api = async (p, init = {}) => { calls.push((init.method || 'GET') + ' ' + p.split('?')[0]);
      if (p.startsWith('/pulls?')) return { status: 200, json: prs };
      if (p === '/pulls') return { status: create, json: { number: 7, html_url: 'u7' } };
      if (p.startsWith('/issues?')) return { status: 200, json: issues };
      return { status: 201, json: { html_url: 'i1' } }; };
    const r = await openRevertPr(api, { sha: 'abcdef0123', subject: 'x', suffix: 's', body: 'b' }, () => {}, (...a) => { gits.push(a[0]); return a[0] === 'ls-remote' ? remote : ''; });
    return { r, calls, gits }; };
  const fresh = await run({}), again = await run({ remote: 'sha\trefs/heads/revert/abcdef01' });
  ok(fresh.gits.includes('push') && fresh.r.number === 7, 'lần đầu: đẩy nhánh + mở PR');
  ok(!again.gits.includes('push') && again.r.number === 7, 'nhánh đã có: không đẩy lại, mở PR còn thiếu');
  const had = await run({ prs: [{ number: 3, state: 'closed', html_url: 'u3', head: { ref: 'revert/abcdef01' } }] });
  ok(had.r.existed && !had.gits.length && !had.calls.includes('POST /pulls'), 'PR đã có (kể cả đã đóng): không mở lại');
  const no = await run({ create: 403 }), no2 = await run({ create: 403, remote: 'x', issues: [{ title: 'revert chờ mở PR tay: revert/abcdef01', html_url: 'i0' }] });
  ok(no.r.pending && no.r.created && no2.r.pending && !no2.r.created && !no2.calls.includes('POST /issues'), '403 mở PR: 1 issue giữ link, không lặp');
}
ok(!revertable('Revert "x"') && revertable('Thêm gói nghĩa'), 'không revert commit Revert (vòng lặp)');
{ const w = fs.readFileSync('.github/workflows/main-red-revert.yml', 'utf8');
  ok(/branches: \[main\]/.test(w) && /BOT_DEPLOY_KEY/.test(w) && /cheap-revert\.mjs/.test(w) && /pull-requests: write/.test(w), 'workflow main-red-revert: push main + khoá deploy + quyền PR'); }
{ const r = JSON.parse(fs.readFileSync('infra/bot-push-tests.json', 'utf8')).rules.find(x => /content\//.test(x.paths) && x.tests.includes('node scripts/test/size-budget.mjs'));
  ok(r && r.tests.includes('node scripts/test/docs-budget.mjs') && ['content/lexicon/x.json', 'web/packs/a.json', 'docs/A.md'].every(f => new RegExp(r.paths).test(f)), 'bot dữ liệu chạy size-budget + docs-budget trước khi đẩy (vượt → bot-test-gate chặn)'); }

// ---- 2) kiểm lại trên main mới
const st = (state, main = 'abcdef01') => ({ state, description: `main@${main}: x` });
ok(recheckVerdict(null, 0) === 'stale' && recheckVerdict(st('success'), null) === 'stale' && recheckVerdict(st('success'), TOLERANCE + 1) === 'stale', 'chưa đo/không biết/lệch quá nhiều → đo lại');
ok(recheckVerdict(st('success'), 0) === 'clear' && recheckVerdict(st('success'), TOLERANCE) === 'clear', 'xanh, main đi tiếp ≤ dung sai → đạt');
ok(recheckVerdict(st('pending'), 1) === 'wait' && recheckVerdict(st('failure'), 1) === 'fail' && recheckVerdict({ state: 'success', description: 'không có main' }, 0) === 'stale', 'pending → chờ; đỏ → chặn; thiếu main@ → đo lại');
// A1 (06/12): commit bot (sổ sao lưu, CODEMAP, reports…) không làm kết quả merge-recheck hết hạn; commit người vẫn tính đủ, TOLERANCE giữ nguyên
ok(TOLERANCE === 5, 'TOLERANCE không đổi');
ok(['infra/backups/code-mirror.json', 'docs/CODEMAP.md', 'docs/codemap.json', 'reports/x.md'].every(isBotFile) && !['scripts/test/cpack-floor.json', 'docs/INDEX.md', 'web/js/app.js', 'infra/resources.json', 'docs/CODEMAP.md.bak'].some(isBotFile), 'danh sách tệp bot đúng, không nuốt tệp thật');
ok(meaningful(['docs/CODEMAP.md', 'docs/codemap.json']) === false && meaningful(['docs/CODEMAP.md', 'web/js/app.js']) === true && meaningful([]) === true && meaningful(null) === true, 'commit chỉ đụng tệp bot → bỏ; lẫn tệp thật/không rõ → tính');
{
  const shas = n => Array.from({ length: n }, (_, i) => ({ sha: 'c' + i })), calls = [];
  const mk = (n, bot, extra = {}) => ({ ahead_by: n, commits: shas(n), ...extra });
  const getFiles = map => async sha => { calls.push(sha); return map[sha]; };
  ok(await meaningfulAhead(null, getFiles({})) === null && await meaningfulAhead({}, getFiles({})) === null, 'không biết → null');
  ok(await meaningfulAhead(mk(TOLERANCE), getFiles({})) === TOLERANCE && calls.length === 0, '≤ dung sai: khỏi lọc, không gọi API');
  ok(await meaningfulAhead(mk(41), getFiles({})) === null && calls.length === 0, 'quá 40 commit: null = đo lại, không gọi API');
  ok(await meaningfulAhead({ ahead_by: 12, commits: shas(10) }, getFiles({})) === null && calls.length === 0, 'compare cắt bớt commit → null = đo lại');
  ok(await meaningfulAhead(mk(10, 0, { files: [{ filename: 'docs/CODEMAP.md' }, { filename: 'infra/backups/code-mirror.json' }] }), getFiles({})) === 0 && calls.length === 0, 'toàn bộ diff là tệp bot → 0, chỉ 1 lệnh compare');
  ok(await meaningfulAhead(mk(10, 0, { files: [{ filename: 'scripts/test/cpack-floor.json' }] }), getFiles({})) !== 0, 'main chỉ đổi cpack-floor.json (size-budget đọc làm trần) → vẫn tính, không bỏ qua');
  const map = {}; for (let i = 0; i < 10; i++) map['c' + i] = i < 7 ? ['infra/backups/code-mirror.json'] : ['web/js/app.js'];
  ok(await meaningfulAhead(mk(10, 0, { files: [{ filename: 'web/js/app.js' }] }), getFiles(map)) === 3, '10 commit, 7 bot → chỉ 3 commit người');
  ok(await meaningfulAhead(mk(6, 0, { files: [{ filename: 'web/js/app.js' }] }), async () => { throw new Error('x'); }) === 6, 'lỗi đọc tệp → tính là có ý nghĩa (an toàn)');
  ok(recheckVerdict(st('success'), await meaningfulAhead(mk(30, 0, { files: [{ filename: 'web/js/app.js' }] }), getFiles(Object.fromEntries(shas(30).map(c => [c.sha, ['infra/backups/code-mirror.json']])))), TOLERANCE) === 'clear', '30 commit bot → vẫn "clear"');
  ok(recheckVerdict(st('success'), await meaningfulAhead(mk(30, 0, { files: [{ filename: 'web/js/app.js' }] }), getFiles(Object.fromEntries(shas(30).map(c => [c.sha, ['web/js/app.js']])))), TOLERANCE) === 'stale', '30 commit người → vẫn "stale"');
}
ok(statusOf([{ id: 'size-budget', ok: false }, { id: 'fmt', ok: true }], 'abcdef0123').state === 'failure' && /size-budget/.test(statusOf([{ id: 'size-budget', ok: false }], 'abcdef0123').description) && statusOf([{ id: 'fmt', ok: true }], 'abcdef0123').state === 'success' && CONTEXT === 'merge-recheck', 'status ghép kết quả');
{ const g = fs.readFileSync('scripts/ci/required-gate.mjs', 'utf8'), w = fs.readFileSync('.github/workflows/merge-recheck.yml', 'utf8');
  ok(/recheck: async sha/.test(g) && /withRecheck/.test(g) && /RECHECK_CONTEXT\) continue/.test(g), 'required-gate gọi merge-recheck và không đếm status của nó như check PR');
  ok(/grep -qE '\^\(scripts\/ci\/cheap/.test(w) && /CH=scripts\/ci\/cheap\.mjs/.test(w), 'merge-recheck: PR sửa chính cổng đo → đo bằng mã của PR (bước không token)');
  ok(/steps\.post\.outcome == 'failure'/.test(w) && /context=merge-recheck/.test(w), 'merge-recheck: mã đo hỏng → status dự phòng, không treo pending');
  { // cheap.mjs chạy từ bản main chép ra RUNNER_TEMP: mọi import tương đối phải nằm trong scripts/{ci,lib} và workflow phải chép CẢ cây (26/11 + 06/12 ERR_MODULE_NOT_FOUND) – R3: một lệnh git archive, không liệt kê tay
    ok(/git archive "\$MAIN" scripts\/ci scripts\/lib \| tar -x -C "\$RUNNER_TEMP\/gate"/.test(w), 'merge-recheck chép cả cây scripts/{ci,lib} từ main');
    const rel = [...fs.readFileSync('scripts/ci/cheap.mjs', 'utf8').matchAll(/^import .*from '(\.{1,2}\/[\w./-]+)'/gm)].map(m => path.posix.normalize('scripts/ci/' + m[1]));
    for (const r of rel) ok(/^scripts\/(ci|lib)\//.test(r) && fs.existsSync(r), 'cheap.mjs: import tương đối nằm trong cây được chép', r);
    ok(/RUNNER_TEMP\/gate\/scripts\/ci\/cheap\.mjs/.test(w) && !/RUNNER_TEMP\/cheap\.mjs/.test(w), 'merge-recheck chạy cheap.mjs trong cây gate/scripts/ci'); }
  ok(/git merge --no-commit/.test(w) && /git archive "\$MAIN" scripts\/ci/.test(w) && !/GITHUB_TOKEN[^\n]*\n[^\n]*npm ci/.test(w), 'merge-recheck: ghép main, mã đo lấy từ main, bước chạy mã PR không token'); }

// ---- 3) không đốt runner khi main đỏ
const R = (conclusion, extra = {}) => ({ status: 'completed', conclusion, ...extra });
ok(mainRed([R('failure'), R('success')]) && !mainRed([R('success'), R('failure')]) && !mainRed([]) && mainRed([R('cancelled'), R('skipped'), R('failure')]) && !mainRed([{ status: 'in_progress' }, R('success')]), 'main đỏ = lượt xong gần nhất (bỏ huỷ/skipped/đang chạy) đỏ');
{ const heavy = ['size-guard.yml'], run = (id, o = {}) => ({ id, event: 'pull_request', status: 'completed', conclusion: 'failure', run_attempt: 1, path: '.github/workflows/size-guard.yml@refs/pull/1/merge', ...o });
  const jobs = { 1: [{ name: 'gate', conclusion: 'failure' }, { name: 'guard', conclusion: 'skipped' }], 2: [{ name: 'gate', conclusion: 'success' }, { name: 'guard', conclusion: 'failure' }], 3: [{ name: 'gate', conclusion: 'failure' }, { name: 'guard', conclusion: 'skipped' }] };
  ok(pickRetry([run(1)], jobs, heavy, () => false).join() === '1', 'gate dừng vì main đỏ + main xanh lại → chạy lại');
  ok(!pickRetry([run(1)], jobs, heavy, () => true).length, 'main còn đỏ → chưa chạy lại');
  ok(!pickRetry([run(2)], jobs, heavy, () => false).length, 'job nặng đỏ thật (gate xanh) → KHÔNG chạy lại');
  ok(!pickRetry([run(3, { run_attempt: 2 })], jobs, heavy, () => false).length, 'đã chạy lại 1 lần (attempt 2) → không chạy lại nữa');
  ok(!pickRetry([run(1, { path: '.github/workflows/other.yml' })], jobs, heavy, () => false).length && !pickRetry([run(1, { event: 'push' })], jobs, heavy, () => false).length, 'chỉ workflow nặng + lượt PR'); }
{ const hv = heavyFiles(), gated = hv.filter(f => /echo "go=\$go" >> "\$GITHUB_OUTPUT"/.test(fs.readFileSync(path.join('.github/workflows', f), 'utf8')));
  ok(gated.length >= 50, `đa số workflow nặng có job gate (${gated.length})`);
  for (const f of gated) { const s = fs.readFileSync(path.join('.github/workflows', f), 'utf8');
    ok(/main đỏ – chờ/.test(s) && /\[ -z "\$red" \] \|\| exit 1/.test(s) && /FIX: '\$\{\{ contains\(github\.event\.pull_request\.labels\.\*\.name, ''main-red-fix''\) \}\}'/.test(s) && /branch=main&event=push&status=completed/.test(s), `${f}: gate dừng sớm khi cùng workflow đỏ trên main (trừ PR main-red-fix)`); }
  ok(/main-red-retry\.yml': 10/.test(fs.readFileSync('scripts/ci/required-gate.mjs', 'utf8')), 'bộ canh dispatch main-red-retry theo nhịp'); }

// ---- 4) chống dispatch trùng + bơm nền
const now = Date.parse('2026-11-23T08:40:00Z'), live = (o = {}) => ({ id: 7, status: 'in_progress', head_branch: 'main', created_at: '2026-11-23T08:30:00Z', ...o });
ok(dupActive([live()], 'main', now) && dupActive([live({ status: 'queued', created_at: '2026-11-23T08:39:00Z' })], 'main', now) && !dupActive([live({ head_branch: 'x' })], 'main', now) && !dupActive([live({ status: 'completed' })], 'main', now) && !dupActive([], 'main', now), 'trùng = cùng ref đang chờ/chạy');
ok(!dupActive([live({ status: 'queued', created_at: '2026-11-23T04:00:00Z' })], 'main', now), 'lượt zombie (queued > 2 giờ) không chặn');
{ const sent = []; const api = runs => ({ runs: async () => runs, dispatch: async (f, ref, i) => { sent.push([f, ref, i]); return 'ok'; } });
  const a = await dispatchOnce(api([live()]), 'ci-filler.yml', 'main', {}, now), b = await dispatchOnce(api([]), 'ci-filler.yml', 'main', { x: '1' }, now);
  ok(!a.sent && /đã có lượt/.test(a.why) && b.sent && b.res === 'ok' && sent.length === 1 && sent[0][2].x === '1', 'dispatchOnce: có lượt → bỏ; không → gửi 1 lần'); }
ok(FILLER_MAX_BUSY === 24 && fillerAllowed(23) && !fillerAllowed(24) && !fillerAllowed(30), 'ci-filler chỉ chạy khi < 24 job');
ok(yieldsToPr([{ status: 'queued', pull_requests: [{ number: 5 }] }], new Set([5])) && !yieldsToPr([{ status: 'completed', pull_requests: [{ number: 5 }] }], new Set([5])) && !yieldsToPr([{ status: 'queued', pull_requests: [{ number: 6 }] }], new Set([5])) && !yieldsToPr([], new Set([5])), 'nền nhường PR nhãn main-red-fix/ui đang chờ');
ok(!yieldsToPr([{ status: 'in_progress', pull_requests: [{ number: 5 }] }], new Set([5])), '26/11: lượt PR nhãn đang chạy (đã có runner) không tắt filler');
ok(/nhường/.test(fs.readFileSync('scripts/ci/filler.mjs', 'utf8')) && /dispatchOnce/.test(fs.readFileSync('scripts/ci/cron-watch.mjs', 'utf8')) && /dispatchOnce/.test(fs.readFileSync('scripts/ci/required-gate.mjs', 'utf8')) && /dispatchOnce/.test(fs.readFileSync('scripts/ci/filler.mjs', 'utf8')), 'filler/cron-watch/required-gate dùng dispatchOnce; filler nhường');
ok(queueAlert({ running: 17, queued: 37 }) && /KHÔNG phải thiếu runner/.test(queueAlert({ running: 17, queued: 37 })) && !queueAlert({ running: 30, queued: 90 }) && !queueAlert({ running: 17, queued: 10 }) && !queueAlert({ running: 5, queued: 0 }), 'cảnh báo: < 30 chạy mà > 10 xếp (08:40 hôm nay 17 chạy / 37 xếp)');
// ---- health sweep: đỏ trên main > 24 giờ → issue main-red
{ const R = (c, t, st = 'completed') => ({ status: st, conclusion: c, created_at: t }), now2 = Date.parse('2026-11-23T12:00:00Z');
  const runs = [R('failure', '2026-11-23T10:00:00Z'), R('cancelled', '2026-11-22T09:00:00Z'), R('failure', '2026-11-20T11:49:27Z'), R('success', '2026-11-19T00:00:00Z')];
  ok(redSince(runs) === '2026-11-20T11:49:27Z', 'redSince: mốc lượt đỏ đầu của chuỗi (bỏ huỷ)');
  ok(redSince([R('success', '2026-11-23T10:00:00Z'), R('failure', '2026-11-20T00:00:00Z')]) === null && redSince([]) === null && redSince([R(null, '2026-11-23T10:00:00Z', 'in_progress')]) === null, 'xanh/không có lượt/đang chạy → không đỏ');
  { const E = (c, event) => ({ ...R(c, '2026-11-23T00:00:00Z'), event });
    ok(redSince(autoRuns([E('success', 'schedule'), E('failure', 'push')])) === null && redSince(autoRuns([E('success', 'workflow_dispatch'), E('failure', 'push')])) !== null, 'lượt lịch xanh gỡ đỏ; lượt tay không tính'); }
  ok(stale('2026-11-20T11:49:27Z', now2) && !stale('2026-11-23T00:00:00Z', now2) && !stale(null, now2), 'stale: > 24 giờ mới mở issue');
  ok(hasIssue([{ title: issueTitle('teacher-motion') }], 'teacher-motion') && !hasIssue([], 'teacher-motion') && !hasIssue([{ title: issueTitle('x') }], 'teacher-motion'), 'không mở issue lặp');
  { const F = (c, t, sha) => ({ status: 'completed', conclusion: c, created_at: t, head_sha: sha || 'a'.repeat(40) }), now3 = Date.parse('2026-11-24T12:00:00Z');
    const three = [F('failure', '2026-11-24T11:00:00Z'), F('failure', '2026-11-24T10:00:00Z'), F('failure', '2026-11-24T09:31:00Z', 'b'.repeat(40)), F('success', '2026-11-24T09:00:00Z')];
    ok(redCount(three) === 3 && redCount([F('success', '2026-11-24T11:00:00Z'), F('failure', '2026-11-24T10:00:00Z')]) === 0, 'redCount: số lượt đỏ liền');
    ok(firstRedRun(three).head_sha === 'b'.repeat(40) && firstRedRun([]) === null, 'firstRedRun: commit gây lỗi = lượt đỏ đầu chuỗi');
    ok(reportable(three, now3) && !reportable([F('failure', '2026-11-24T11:00:00Z'), F('success', '2026-11-24T10:00:00Z')], now3) && reportable([F('failure', '2026-11-20T00:00:00Z')], now3), 'reportable: ≥2 lượt đỏ liền (frame-consistency 24/11) hoặc > 24 giờ; 1 lượt đỏ mới thì chưa');
    { const now = Date.parse('2026-12-15T12:00:00Z'), iss = (labels = []) => ({ number: 1, labels });
    ok(needsEscalation('2026-12-13T11:00:00Z', iss(), now) && !needsEscalation('2026-12-14T00:00:00Z', iss(), now), 'needsEscalation: đỏ > 48 giờ mới nhắc');
    ok(!needsEscalation('2026-12-13T11:00:00Z', iss([{ name: STALE_LABEL }]), now) && !needsEscalation('2026-12-13T11:00:00Z', null, now) && !needsEscalation(null, iss(), now), 'needsEscalation: đã có nhãn main-red-stale / không issue / hết đỏ → không nhắc lặp'); }
  ok(hasIssue([{ title: 'main đỏ > 24 giờ: x' }], 'x'), 'issue cũ (tiêu đề > 24 giờ) vẫn khớp – không mở lặp'); }
  const y = fs.readFileSync('.github/workflows/main-red-retry.yml', 'utf8'); ok(/main-red-age\.mjs/.test(y) && /issues: write/.test(y), 'workflow chạy sweep với quyền issues:write'); }
{ const { quotaSkip } = await import('../ci/guards.mjs'); const rl = { status: 403, message: 'GET /issues → 403 API rate limit exceeded for installation' };
  ok(quotaSkip('main-red', rl) && quotaSkip('budget', rl), 'hết hạn mức: main-red/budget chỉ cảnh báo');
  ok(!quotaSkip('wip', rl) && !quotaSkip('budget', { status: 403, message: 'Resource not accessible by integration' }) && !quotaSkip('budget', new Error('x')), 'lỗi khác vẫn đỏ'); }
// 05/12: quét sức khoẻ không được hỏi API cho từng workflow ở mọi lượt (hạn mức GITHUB_TOKEN)
{ const w = [{ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'c' }];
  ok(toCheck(w, [{ workflow_id: 2 }], [{ title: 'main đỏ: c' }], false).map(x => x.id).join() === '2,3', 'lượt thường: chỉ workflow có lượt đỏ + có issue mở');
  ok(toCheck(w, [], [], true).length === 3, 'quét đủ: mọi workflow');
  ok(fullSweepDue(Date.parse('2026-12-05T06:05:00Z')) && !fullSweepDue(Date.parse('2026-12-05T07:05:00Z')) && !fullSweepDue(Date.parse('2026-12-05T06:30:00Z')), 'quét đủ 4 lần/ngày'); }
// 19/12 (#5a): mở rộng tệp bot + đường đo thông lượng
{
  const fs = await import('node:fs'), { flowStats, isMainMerge, isBotCommit } = await import('../ci/flow-report.mjs');
  ok(['content/protection/ots/a.ots', 'content/protection/tsa/x', 'content/protection/ots-orphan/y', 'content/protection/registry.jsonl', 'web/free-tier-state.json', 'infra/city-keys.txt', 'content/seo/lastmod.json'].every(isBotFile), 'sổ bot mới được nhận ra');
  ok(!['content/protection/watermark.mjs', 'content/protection/canaries.json', 'web/js/app.js', 'web/free-tier-state.json.bak', 'scripts/test/cpack-floor.json'].some(isBotFile), 'không nuốt tệp thật (watermark, canaries, cpack-floor, mã web)');
  // chứng minh "không check rẻ nào đọc": mã 5 check + content-qa không nhắc tên các tệp bot mới (thêm tên vào đó → test này đỏ, buộc bỏ khỏi BOT_FILES)
  const src = ['scripts/test/size-budget.mjs', 'scripts/test/docs-budget.mjs', 'scripts/test/fmt-stable.mjs', 'scripts/test/no-conflict-markers.mjs', 'scripts/fmt-stable.mjs', ...fs.readdirSync('scripts/content-qa').filter(f => f.endsWith('.mjs')).map(f => 'scripts/content-qa/' + f)].map(f => fs.readFileSync(f, 'utf8')).join('\n');
  for (const name of ['free-tier-state', 'city-keys', 'seo/lastmod', 'protection/ots', 'protection/tsa', 'protection/registry']) ok(!src.includes(name), `check rẻ không đọc ${name} (nếu đọc → bỏ khỏi BOT_FILES)`);
  ok(isMainMerge("Merge branch 'main' into feat/x") && isMainMerge("Merge remote-tracking branch 'origin/main' into x") && !isMainMerge('Merge pull request #1 from a/b') && !isMainMerge("Merge branch 'feat' into main"), 'nhận ra commit gộp main');
  ok(isBotCommit({ author: 'lexkite-bot', message: 'x' }) && isBotCommit({ author: 'a', message: 'y [CF-Pages-Skip]' }) && !isBotCommit({ author: 'lexkiteapp', message: 'Sửa lỗi (#1)' }), 'nhận ra commit bot');
  const H = h => new Date(Date.UTC(2026, 11, 1) + h * 36e5).toISOString(), pr = (h, merge) => ({ created_at: H(0), merged_at: H(h), commits: merge === undefined ? null : [{ message: 'a' }, ...(merge ? [{ message: "Merge branch 'main' into x" }] : [])] });
  const st = flowStats([pr(1, false), pr(2, true), pr(3, false), pr(30, true), pr(4, undefined)], [{ author: 'lexkite-bot', message: 'm' }, { author: 'u', message: 'n' }]);
  ok(st.n === 5 && st.p50h === 3 && st.p90h === 30 && st.remerged === 2 && st.sampled === 4 && st.remergedPct === 50 && st.botPct === 50, 'flowStats: p50/p90, % gộp main lại (bỏ PR không rõ commit), % commit bot ' + JSON.stringify(st));
  ok(flowStats([]).p90h === 0 && flowStats([]).remergedPct === null, 'mẫu rỗng không nổ');
}
console.log(`✓ main-guards: ${n} kiểm tra đạt (tự revert check rẻ, kiểm lại trên main mới, không đốt runner khi main đỏ, chống dispatch trùng)`);
