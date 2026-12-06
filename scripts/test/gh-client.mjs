// R3 (06/12): MỘT client GitHub API cho script tự động – scripts/ci/gh-api.mjs (ghFetch/ghJson/ghList). Cổng: tệp dưới scripts/ci/ chứa api.github.com phải import gh-api.mjs;
// ghList luôn trả mảng hoặc ném GhError (06/12: main-red-retry `.filter is not a function` khi API trả {message}); 403/429 hạn mức ≠ lỗi quyền; workflow chép cả cây scripts/{ci,lib}.
import fs from 'node:fs';
import path from 'node:path';
import { ghJson, ghList, GhError } from '../ci/gh-api.mjs';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
// 1) cổng nguồn
const ci = fs.readdirSync('scripts/ci').filter(f => f.endsWith('.mjs')).map(f => 'scripts/ci/' + f);
const IMP = /^import\s[^\n]*from\s+'\.\/gh-api\.mjs'/m;   // dòng import thật (chú thích nhắc tên tệp không tính)
const viol = ci.filter(f => /api\.github\.com/.test(fs.readFileSync(f, 'utf8')) && !IMP.test(fs.readFileSync(f, 'utf8')) && f !== 'scripts/ci/gh-api.mjs');
ok(!viol.length, 'tệp scripts/ci chứa api.github.com mà không import gh-api.mjs: ' + viol.join(', '));
ok(/^import\s[^\n]*from\s+'\.\/ci\/gh-api\.mjs'/m.test(fs.readFileSync('scripts/pr-unconflict.mjs', 'utf8')), 'pr-unconflict import ci/gh-api.mjs');
// ai-canary: sổ sách (issue/lượt trước) lỗi hoặc hết hạn mức KHÔNG đổi kết quả đo – bọc try/catch, mã thoát chỉ theo canary (Fable review 06/12: đỏ giả ăn vào luật 2 lượt liền)
{ const c = fs.readFileSync('scripts/ci/ai-canary.mjs', 'utf8'); ok(/if \(repo && tok && !dry\) try \{/.test(c) && /\} catch \(e\) \{[^\n]*bỏ qua sổ issue/.test(c) && c.indexOf('} catch (e) { console.log(`::warning::ai-canary') < c.indexOf('process.exit(v.red ? 1 : 0)'), 'ai-canary: lỗi sổ GitHub không làm đỏ lượt đo'); }
// 2) workflow chạy bản chép từ main: chép cả cây
for (const w of ['merge-recheck', 'gate-retest', 'gate-impact', 'budget-comment']) {
  const y = fs.readFileSync(`.github/workflows/${w}.yml`, 'utf8');
  ok(/git archive [^\n]*scripts\/ci scripts\/lib \| tar -x/.test(y), `${w}.yml: chép cả cây scripts/{ci,lib} bằng git archive`);
}
{ const y = fs.readFileSync('.github/workflows/merge-recheck.yml', 'utf8'); ok(/node --check/.test(y) && /import\(process\.argv\[1\]\)/.test(y), 'merge-recheck.yml: thử nạp cheap.mjs trước khi đo'); }
// 3) hành vi
const R = (status, body, headers = {}) => ({ ok: status >= 200 && status < 300, status, headers: new Map(Object.entries(headers)), text: async () => body == null ? '' : typeof body === 'string' ? body : JSON.stringify(body) });
const f = r => async () => r;
const code = async p => { try { await p; return 'ok'; } catch (e) { return e instanceof GhError ? e.status + (e.rateLimited ? 'R' : '') : 'other:' + e.message; } };
ok(JSON.stringify(await ghList('/x', null, {}, { fetcher: f(R(200, [1, 2])) })) === '[1,2]', 'ghList: mảng → mảng');
ok(JSON.stringify(await ghList('/x', 'workflow_runs', {}, { fetcher: f(R(200, { workflow_runs: [{ id: 1 }] })) })) === '[{"id":1}]', 'ghList: lấy khoá workflow_runs');
ok(await code(ghList('/x', null, {}, { fetcher: f(R(200, { message: 'Bad credentials' })) })) === '502', 'ghList: {message} KHÔNG bị coi là mảng → GhError');
ok(await code(ghList('/x', 'jobs', {}, { fetcher: f(R(200, { total_count: 0 })) })) === '502', 'ghList: thiếu khoá → GhError (không âm thầm rỗng)');
ok(await code(ghList('/x', null, {}, { fetcher: f(R(404, { message: 'Not Found' })) })) === '404', '404 → GhError có mã');
ok(await code(ghJson('/x', {}, { fetcher: f(R(403, 'Resource not accessible by integration')) })) === '403', '403 thiếu quyền → GhError KHÔNG rateLimited');
ok(await code(ghJson('/x', {}, { fetcher: f(R(403, 'API rate limit exceeded', { 'x-ratelimit-remaining': '0' })) })) === '403R', '403 hạn mức → rateLimited');
ok(await code(ghJson('/x', {}, { fetcher: f(R(429, '')) })) === '429R', '429 → rateLimited');
ok(await ghJson('/x', {}, { fetcher: f(R(204, null)) }) === null, '204 → null');
ok(await code(ghJson('/x', {}, { fetcher: f(R(200, '<html>')) })) === '502', 'JSON hỏng → GhError');
// ghFetch thật (retry5xx): 5xx thử lại, 4xx trả ngay
{
  const { ghFetch } = await import('../ci/gh-api.mjs'), { retry5xx } = await import('../lib/retry5xx.mjs');
  ok(typeof ghFetch === 'function' && typeof retry5xx === 'function', 'gh-api.mjs xuất ghFetch + retry5xx');
  const real = globalThis.fetch; let calls = 0;
  globalThis.fetch = async () => (++calls < 2 ? new Response('x', { status: 502 }) : new Response('{"a":1}', { status: 200 }));
  try { const r = await ghFetch('https://api.github.com/x', {}, { backoff: [5, 5], log: () => {} }); ok(r.status === 200 && calls === 2, 'ghFetch: 5xx → thử lại rồi 200 (2 lượt gọi)'); }
  finally { globalThis.fetch = real; }
}
console.log(bad ? `✗ gh-client: ${bad}/${n} lỗi` : `✓ gh-client: ${n} kiểm tra`);
process.exit(bad ? 1 : 0);
