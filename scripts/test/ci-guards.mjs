// Hồi quy máy gác CI (06/11): mỗi ý phải ĐỎ trên code cũ (không có hàm / không có bước trong workflow).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { laneVerdict, issueAction, mainRedNeeded, wipVerdict, touchesWeb, webStall, WIP_MAX, staleCi, staleCiRun, yieldByRun, yieldStreak, yieldStreakRun, yieldMarker } from '../ci/guards.mjs';
import { splitUndeployed } from '../ops/smoke.mjs';
import { lowHeadroom } from '../lib/headroom.mjs';
const wf = f => fs.readFileSync(`.github/workflows/${f}`, 'utf8');

// 3) làn nhanh: chỉ huỷ khi npm test CÙNG sha đã xong và đỏ; đang chạy / chưa có / xanh → chạy tiếp (skipped ≠ xanh giả: huỷ = đỏ trong required-gate, PR vốn đã đỏ)
const run = (conclusion, status = 'completed', started_at = '2026-11-06T01:00:00Z') => ({ name: 'npm test', status, conclusion, started_at });
assert.equal(laneVerdict([run('failure')]).red, true, 'npm test failure → đỏ');
assert.equal(laneVerdict([run('timed_out')]).red, true, 'timed_out → đỏ');
assert.equal(laneVerdict([run('success')]).red, false, 'xanh → chạy tiếp');
assert.equal(laneVerdict([run(null, 'in_progress')]).red, false, 'đang chạy → không đoán, không chờ');
assert.equal(laneVerdict([]).red, false, 'chưa có check → chạy tiếp');
assert.equal(laneVerdict([{ name: 'guard', status: 'completed', conclusion: 'failure' }]).red, false, 'check khác tên không tính');
assert.equal(laneVerdict([run('failure', 'completed', '2026-11-06T01:00:00Z'), run('success', 'completed', '2026-11-06T02:00:00Z')]).red, false, 'lượt chạy lại xanh (mới nhất) thắng');
// chạy lại cùng run: check failure/cancelled của attempt trước (cùng GITHUB_RUN_ID) bị bỏ; check của run khác vẫn tính
const own = (c, id, t) => ({ ...run(c, 'completed', t), details_url: `https://github.com/o/r/actions/runs/${id}/job/9` });
assert.equal(laneVerdict([own('failure', 777, '2026-11-06T03:00:00Z')], 'npm test', '777').red, false, 'attempt trước của CHÍNH run này không làm lane huỷ lượt chạy lại');
assert.equal(laneVerdict([own('cancelled', 777, '2026-11-06T03:00:00Z'), own('failure', 555, '2026-11-06T02:00:00Z')], 'npm test', '777').red, true, 'run khác (cùng sha) đỏ vẫn huỷ');
assert.equal(laneVerdict([own('failure', 7770, '2026-11-06T03:00:00Z')], 'npm test', '777').red, true, 'id chỉ trùng tiền tố → vẫn tính');
assert.equal(laneVerdict([own('failure', 777, '2026-11-06T03:00:00Z')]).red, true, 'không có runId → như cũ');
const HEAVY = ['stitch-diff', 'visual-qa', 'mobile-qa', 'web-sweep', 'scroll-perf', 'ux-cards', 'ux-shots'];
for (const f of HEAVY) {
  const s = wf(f + '.yml');
  assert.ok(/uses: \.\/\.github\/actions\/fast-lane/.test(s), `${f}: thiếu bước fast-lane`);
  assert.ok(/actions: write/.test(s) && /checks: read/.test(s), `${f}: fast-lane cần actions:write + checks:read`);
  assert.ok(/if: github\.event_name == 'pull_request'\n\s+uses: \.\/\.github\/actions\/fast-lane/.test(s), `${f}: fast-lane chỉ chạy trên PR`);
  assert.ok(!/^  workflow_run:/m.test(s), `${f}: không dùng workflow_run (ci-fanout-rule)`);
}
assert.ok(fs.existsSync('.github/actions/fast-lane/action.yml'), 'action fast-lane tồn tại');

// 1) main-red
assert.equal(mainRedNeeded('failure'), true); assert.equal(mainRedNeeded('success'), false); assert.equal(mainRedNeeded('cancelled'), null, 'huỷ = không biết → giữ nguyên');
assert.deepEqual(['create', 'update', 'close', 'none'], [issueAction(true, null), issueAction(true, { number: 1 }), issueAction(false, { number: 1 }), issueAction(false, null)]);
const pr = wf('prod-release.yml');
assert.ok(/main-red:\n\s+needs: gate/.test(pr) && /guards\.mjs main-red/.test(pr) && /issues: write/.test(pr), 'prod-release có job main-red sau gate');
assert.ok(/budget-watch:/.test(pr) && /guards\.mjs budget/.test(pr), 'prod-release có budget-watch');

// 2) cảnh báo sớm ngân sách
const K = 1024;
assert.equal(lowHeadroom([{ name: 'a', used: 374 * K - 1000, cap: 374 * K }]).length, 1, 'dư < 5 KB → vàng');
assert.equal(lowHeadroom([{ name: 'a', used: 98 * K, cap: 103 * K }]).length, 1, 'dư 4,9 % (< 5 %) → vàng');
assert.equal(lowHeadroom([{ name: 'a', used: 95 * K, cap: 103 * K }]).length, 0, 'dư 7,8 % và ≥ 5 KB → im');
assert.equal(lowHeadroom([{ name: 'a', used: 11.69e6, cap: 11.78e6 }]).length, 1, 'dư 0,8 % (< 5 %) → vàng');
assert.equal(lowHeadroom([{ name: 'a', used: 300 * K, cap: 374 * K }]).length, 0, 'còn rộng → im');
assert.equal(lowHeadroom([{ name: 'a', used: 375 * K, cap: 374 * K }]).length, 0, 'đã vượt = đỏ (size-budget lo), không phải vàng');
assert.ok(/lowHeadroom/.test(fs.readFileSync('scripts/test/size-budget.mjs', 'utf8')), 'size-budget dùng lowHeadroom');

// 4) wip-guard
assert.equal(wipVerdict({ openCount: WIP_MAX, labels: [] }).freeze, false, '15 PR mở vẫn được');
assert.equal(wipVerdict({ openCount: WIP_MAX + 1, labels: [] }).freeze, true, '16 PR mở → frozen');
assert.equal(wipVerdict({ openCount: 40, labels: ['main-red'] }).freeze, false, 'main-red miễn trừ');
assert.equal(wipVerdict({ openCount: 40, labels: ['p0'] }).freeze, false, 'p0 miễn trừ');
assert.equal(wipVerdict({ openCount: 40, labels: ['main-red-fix'] }).freeze, false, 'main-red-fix miễn trừ (24/11)');
const wg = wf('wip-guard.yml');
assert.ok(/^  pull_request:$/m.test(wg) && !/^  pull_request_target:/m.test(wg) && /ref: main/.test(wg) && !/ref: \$\{\{ *github\.(head_ref|event\.pull_request\.head)/.test(wg), 'wip-guard chạy bằng pull_request (pull_request_target bị GitHub chặn → startup_failure), chỉ checkout main');

// 5) chỉ số hằng ngày
assert.equal(touchesWeb(['docs/a.md', 'web/js/app.js']), true); assert.equal(touchesWeb(['docs/a.md']), false);
assert.equal(webStall({ mergedWeb24h: 0, openWeb: 3 }), true, '0 gộp mà còn PR web mở → stall');
assert.equal(webStall({ mergedWeb24h: 0, openWeb: 0 }), false, 'không còn PR web → không báo');
assert.equal(webStall({ mergedWeb24h: 2, openWeb: 5 }), false);
assert.ok(/cron:/.test(wf('web-merge-daily.yml')) && /guards\.mjs web-daily/.test(wf('web-merge-daily.yml')));
// 06/11 Prod release đỏ giả: Pages gom deploy 180 phút → commit chưa lên site, smoke 404 tuyến mới (AASA/assetlinks) rồi ROLLBACK giả. Lỗi 404/thiếu khi 'timeout' = chưa deploy (mềm); 5xx/mạng vẫn cứng.
{ const v = splitUndeployed(['/.well-known/assetlinks.json: HTTP 404', '/x: thiếu "abc"', '/api/config: HTTP 500', '/y: lỗi mạng']);
  assert.deepEqual(v.soft, ['/.well-known/assetlinks.json: HTTP 404', '/x: thiếu "abc"']); assert.deepEqual(v.hard, ['/api/config: HTTP 500', '/y: lỗi mạng']); }
assert.ok(/verified: '\$\{\{ steps\.smoke\.outputs\.verified/.test(pr) && (pr.match(/needs\.smoke\.outputs\.verified != 'false'/g) || []).length === 2, 'mark + ota chỉ chạy khi smoke xác minh được commit');

// stale-ci (10/11): issue ci-failure > 12 giờ chưa có PR liên kết → p0 + comment + dòng bản tin; đã có PR nhắc #số / đã p0 / còn mới → bỏ qua
{ const now = Date.parse('2026-11-10T12:00:00Z'), iss = (number, h, labels = ['ci-failure']) => ({ number, title: 'CI đỏ: x' + number, created_at: new Date(now - h * 3600e3).toISOString(), labels: labels.map(name => ({ name })) });
  const issues = [iss(1, 13), iss(2, 13), iss(3, 5), iss(4, 30, ['ci-failure', 'p0']), iss(5, 40, ['bug']), { ...iss(6, 50), pull_request: {} }, iss(7, 20)];
  const prs = [{ title: 'Sửa codemap', body: 'Closes #2' }, { title: 'x', body: '', head: { ref: 'fix/issue-7-cdn' } }];
  assert.deepEqual(staleCi(issues, prs, now).map(i => i.number), [1], 'chỉ #1: >12h, ci-failure, chưa p0, không PR nhắc tới (#2 có "Closes #2", #7 có nhánh issue-7)');
  assert.deepEqual(staleCi([iss(9, 11.9)], [], now), [], '< 12 giờ → chưa gắn');
  const calls = [], api = async (p, o = {}) => { calls.push([o.method || 'GET', p, o.body]); return p.startsWith('/issues?') ? issues : p.startsWith('/pulls?') ? prs : {}; };
  const r = await staleCiRun(api, now);
  assert.equal(r.n, 1); assert.ok(/#1 CI đỏ: x1 → gắn p0/.test(r.md) && /#1/.test(r.text), 'bản tin có dòng #1');
  assert.ok(calls.some(([m, p, b]) => m === 'POST' && p === '/issues/1/labels' && b.labels[0] === 'p0') && calls.some(([m, p]) => m === 'POST' && p === '/issues/1/comments'), 'gắn nhãn p0 + comment');
  assert.ok(!calls.some(([m, p]) => m === 'POST' && /\/issues\/[2-7]\//.test(p)), 'không đụng issue khác');
  assert.ok(/staleCiRun\(gh, \+now\)/.test(fs.readFileSync('scripts/ci/triage.mjs', 'utf8')), 'ci-triage sweep gọi stale-ci mỗi giờ');
}

// 7) yield-streak (24/11): xanh mà sản lượng ≈ 0 N lượt liền → issue yield-zero mỗi workflow; hồi → đóng
{
  const row = (run, n, t) => ({ run, n, t: `2026-11-${t}T00:00:00Z` });
  const shards = [row('1', 0, '20'), row('1', 3, '20'), row('2', 1, '21'), row('2', 2, '21'), row('3', 0, '22'), row('4', 5, '23')];
  assert.deepEqual(yieldByRun(shards).map(r => [r.run, r.n]), [['1', 3], ['2', 3], ['3', 0], ['4', 5]], 'gộp shard cùng run');
  assert.equal(yieldStreak(shards, 10).dead, true, '3 lượt cuối (3,0,5) đều < 10 → chết');
  assert.equal(yieldStreak(shards, 5).dead, false, 'lượt 4 = 5 ≥ minRun → không chết');
  assert.equal(yieldStreak(shards.slice(0, 3), 10).dead, false, 'chưa đủ 3 lượt → chưa kết luận');
  assert.equal(yieldStreak(shards, 0).dead, false, 'minRun 0 = tắt');
  const calls = []; let open = [];
  const call = async (p, o = {}) => { calls.push([o.method || 'GET', p]); return p.startsWith('/issues?') ? open : null; };
  const floors = { a: { minRun: 10, unit: 'mục' }, b: { floor: 3 } };
  let r = await yieldStreakRun(call, floors, () => shards);
  assert.deepEqual(r.map(x => x.act), ['create'], 'chỉ workflow có minRun; chết + chưa có issue → tạo');
  open = [{ number: 7, title: 'x', body: yieldMarker('a') + 'cũ' }];
  r = await yieldStreakRun(call, floors, () => shards);
  assert.equal(r[0].act, 'update'); assert.ok(calls.some(c => c[0] === 'PATCH' && c[1] === '/issues/7'), 'cập nhật issue cũ');
  r = await yieldStreakRun(call, floors, () => [...shards, row('5', 40, '24'), row('6', 40, '24')]);
  assert.equal(r[0].act, 'close'); assert.ok(calls.some(c => c[1] === '/issues/7/comments'), 'hồi → đóng kèm comment');
  assert.ok(/guards\.mjs yield-streak/.test(wf('health-board.yml')), 'health-board.yml gọi yield-streak');
  const fl = JSON.parse(fs.readFileSync('infra/yield-floors.json', 'utf8'));
  assert.ok(fl['lexicon-expand'].minRun > 0 && fl['vocab-img-scene'].minRun > 0, 'hai workflow sản xuất có minRun');
}
console.log('✓ ci-guards: stale-ci p0 · làn nhanh (7 workflow nặng) · main-red · ngân sách vàng · wip-guard · chỉ số web/ hằng ngày · yield-streak');
