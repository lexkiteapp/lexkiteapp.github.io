// Kiểm scripts/ops/code-mirror.mjs (sao lưu mã nguồn tăng dần ngoài GitHub, docs/BACKUP.md): repo git tạm cục bộ, không mạng, không Drive.
//   node scripts/test/code-mirror.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { shouldRun, fetchUntilBase, makeIncremental, restoreChain, fullFresh, DAY } from '../ops/code-mirror.mjs';

let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-mirror-'));
const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
const git = (cwd, ...a) => execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
try {
  // shouldRun (thuần)
  const now = Date.parse('2026-12-03T10:00:00Z'), last = { name: 'x', main: 'a'.repeat(40), at: '2026-12-03T09:30:00Z' };
  ok(shouldRun(null).run, 'chưa có bản → chạy');
  ok(!shouldRun(last, { main: 'a'.repeat(40), now }).run, 'main chưa đổi → bỏ qua');
  ok(!shouldRun(last, { main: 'b'.repeat(40), now, minGapMin: 60 }).run, 'trong giãn cách 60 phút → bỏ qua');
  ok(shouldRun(last, { main: 'b'.repeat(40), now, minGapMin: 20 }).run, 'quá giãn cách + main đổi → chạy');
  ok(shouldRun(last, { main: 'a'.repeat(40), now, force: true }).run, '--force → chạy');
  ok(fullFresh({ items: [{ at: new Date(now - 2 * DAY).toISOString(), drill: 'ok' }] }, now), 'bản đầy đủ 2 ngày → khoẻ');
  ok(!fullFresh({ items: [{ at: new Date(now - 9 * DAY).toISOString(), drill: 'ok' }] }, now), 'bản đầy đủ 9 ngày → không gỡ cờ');
  ok(!fullFresh({ items: [] }, now), 'không có bản đầy đủ → không gỡ cờ');

  // repo nguồn: 3 commit → bản đầy đủ; 2 commit nữa → bản tăng dần
  const src = path.join(T, 'src'); fs.mkdirSync(src); git(src, 'init', '-q', '-b', 'main');
  const commit = (i, date) => { fs.writeFileSync(path.join(src, 'f.txt'), 'v' + i); git(src, 'add', '.'); execFileSync('git', ['commit', '-qm', 'c' + i], { cwd: src, env: { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } }); };
  commit(1, '2026-11-01T00:00:00Z'); commit(2, '2026-11-10T00:00:00Z'); commit(3, '2026-11-20T00:00:00Z');
  const base = git(src, 'rev-parse', 'HEAD'), full = path.join(T, 'full.bundle');
  git(src, 'bundle', 'create', '-q', full, '--branches', '--tags');
  commit(4, '2026-11-25T00:00:00Z'); commit(5, '2026-11-26T00:00:00Z');
  const head = git(src, 'rev-parse', 'HEAD'), url = 'file://' + src, dir = path.join(T, 'main.git');

  ok(fetchUntilBase(url, dir, base, '2026-11-20T00:00:00Z'), 'lấy main nông theo ngày vẫn có commit gốc');
  ok(fs.existsSync(path.join(dir, 'shallow')), 'lấy NÔNG (không kéo toàn bộ lịch sử)');
  const r = makeIncremental(dir, base, path.join(T, 'inc.bundle'));
  ok(r.file && r.main === head && r.commits === 2, 'bundle tăng dần: 2 commit, main = HEAD nguồn');
  ok(restoreChain(full, r.file, head, T).length === 0, 'khôi phục: bản đầy đủ + tăng dần → main đúng HEAD');
  ok(restoreChain(full, null, head, T).length > 0, 'chỉ bản đầy đủ → phát hiện thiếu commit');
  ok(fetchUntilBase(url, path.join(T, 'deep.git'), base, '2026-11-30T00:00:00Z'), 'ngày gốc sai (quá mới) → tự lấy sâu hơn vẫn tìm thấy gốc');
  ok(!fetchUntilBase(url, path.join(T, 'none.git'), 'f'.repeat(40), '2026-11-20T00:00:00Z'), 'gốc không tồn tại (lịch sử viết lại) → false');
  const same = makeIncremental(dir, head, path.join(T, 'none.bundle'));
  ok(!same.file && same.commits === 0, 'main = gốc → không tạo bundle rỗng');

  // workflow + sổ việc nền
  const y = fs.readFileSync('.github/workflows/code-mirror.yml', 'utf8');
  ok(/branches:\s*\[\s*main\s*\]/.test(y) && /schedule:/.test(y), 'code-mirror.yml: chạy khi đẩy main + hằng ngày');
  ok(/concurrency:\s*{\s*group:\s*code-mirror/.test(y), 'code-mirror.yml: gộp lượt đẩy dồn dập (1 chạy + 1 chờ)');
  ok(y.includes('scripts/ops/flag.mjs backup_code') && /failure\(\)/.test(y), 'code-mirror.yml: bước failure() đặt cờ backup_code');
  ok(/gitlab-mirror\.mjs/.test(y) && y.indexOf('gitlab-mirror.mjs') < y.indexOf('ledger-push.mjs') && !/if:[^\n]*!= 'push'[^\n]*\n[^\n]*GITLAB/.test(y), 'code-mirror.yml: gương GitLab chạy MỌI lượt (cả push), trước khi ghi sổ');
  { const { authEnv, projectUrl, needsFullHistory } = await import('../ops/gitlab-mirror.mjs'), e = authEnv('glpat-SECRET');
    ok(!Object.values(e).some(v => v.includes('glpat-SECRET')) && /^Authorization: Basic /.test(e.GIT_CONFIG_VALUE_0) && e.GIT_CONFIG_KEY_0 === 'http.https://gitlab.com/.extraheader', 'gitlab-mirror: token chỉ trong header Basic qua biến môi trường, không lộ nguyên văn');
    ok(projectUrl('lk') === 'https://gitlab.com/lk/lexkite-mirror.git' && !projectUrl('lk').includes('@'), 'gitlab-mirror: URL không chứa token');
    ok(needsFullHistory('! [remote rejected] main -> main (shallow update not allowed)') && !needsFullHistory('HTTP 403'), 'gitlab-mirror: nhận diện lỗi đẩy nông → lấy đủ lịch sử'); }
  { const { cleanup } = await import('../ops/gitlab-mirror.mjs'), w = console.warn; console.warn = () => {};
    const r = cleanup('x', () => { throw Object.assign(new Error('not empty'), { code: 'ENOTEMPTY' }); }); console.warn = w;
    ok(r === false, 'gitlab-mirror: lỗi dọn thư mục tạm không làm đỏ lượt đã đẩy xong'); }
  ok(/'code-inc'/.test(fs.readFileSync('scripts/ops/fetch-backup.mjs', 'utf8')), 'fetch-backup.mjs: tải được bản code-inc');
} finally { fs.rmSync(T, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); }
console.log(bad ? `✗ code-mirror: ${bad}/${n} lỗi` : `✓ code-mirror: ${n} kiểm tra`);
process.exit(bad ? 1 : 0);
