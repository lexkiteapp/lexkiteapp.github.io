// A2 (06/12): sổ bot ghi vào nhánh bot-state, KHÔNG đổi main (scripts/ops/ledger-push.mjs --branch, lib.mjs › loadLedger). Dùng kho git cục bộ (remote bare), không mạng.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pushBranch } from '../ops/ledger-push.mjs';
import { loadLedger } from '../ops/lib.mjs';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗ ' + m); } };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'ledger-branch-')), cwd0 = process.cwd();
const sh = (d, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: d, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const F = 'infra/backups/code-mirror.json', item = (run, at) => ({ run, at, name: 'b' + run });
try {
  const remote = path.join(T, 'r.git'), w = path.join(T, 'w');
  fs.mkdirSync(remote); sh(remote, 'init', '-q', '--bare', '-b', 'main'); sh(T, 'clone', '-q', remote, w);
  fs.mkdirSync(path.join(w, 'infra/backups'), { recursive: true }); fs.writeFileSync(path.join(w, F), JSON.stringify({ items: [item(1, '2026-12-01T00:00:00Z')] })); fs.writeFileSync(path.join(w, 'a.txt'), 'x');
  sh(w, 'add', '-A'); sh(w, 'commit', '-qm', 'init'); sh(w, 'push', '-q', 'origin', 'HEAD:main');
  const home = sh(w, 'rev-parse', 'HEAD').trim(); process.chdir(w);
  process.env.GIT_AUTHOR_NAME = process.env.GIT_COMMITTER_NAME = 't'; process.env.GIT_AUTHOR_EMAIL = process.env.GIT_COMMITTER_EMAIL = 't@t';
  // lần 1: nhánh chưa có → tạo nhánh mồ côi chỉ có sổ
  fs.writeFileSync(F, JSON.stringify({ items: [item(2, '2026-12-02T00:00:00Z'), item(1, '2026-12-01T00:00:00Z')] }));
  ok(pushBranch(F, 'm1', 'bot-state') === 0, 'đẩy lần đầu thành công');
  ok(sh(remote, 'rev-parse', 'main').trim() === home, 'main KHÔNG đổi');
  ok(sh(remote, 'ls-tree', '-r', '--name-only', 'bot-state').trim() === F, 'nhánh bot-state chỉ chứa sổ');
  ok(sh(w, 'rev-parse', 'HEAD').trim() === home && fs.existsSync('a.txt'), 'cây làm việc về đúng commit ban đầu (script của main còn nguyên)');
  // lần 2 từ bản cũ hơn (mô phỏng chạy song song/xung đột): sổ phải GỘP, không mất mục cũ
  fs.writeFileSync(F, JSON.stringify({ items: [item(3, '2026-12-03T00:00:00Z'), item(1, '2026-12-01T00:00:00Z'), item(0, '2026-11-30T00:00:00Z')] }));
  ok(pushBranch(F, 'm2', 'bot-state') === 0, 'đẩy lần hai thành công');
  const got = JSON.parse(sh(remote, 'show', `bot-state:${F}`)).items.map(x => x.run);
  ok(got.join() === '3,2,1', 'sổ gộp theo run, mới nhất trước: ' + got);
  ok(sh(remote, 'rev-parse', 'main').trim() === home, 'main vẫn không đổi sau lần 2');
  // không đổi → không commit mới
  const before = sh(remote, 'rev-parse', 'bot-state').trim(); fs.writeFileSync(F, JSON.stringify({ items: [item(3, '2026-12-03T00:00:00Z')] }));
  ok(pushBranch(F, 'm3', 'bot-state') === 0 && sh(remote, 'rev-parse', 'bot-state').trim() === before, 'sổ không đổi → không đẩy thêm');
  // loadLedger: ưu tiên origin/bot-state, thiếu → bản trong cây
  fs.writeFileSync(F, JSON.stringify({ items: [item(99, '2020-01-01T00:00:00Z')] }));
  ok(loadLedger(F, null, 'refs/remotes/origin/bot-state').items[0].run === 3, 'loadLedger đọc nhánh bot-state');
  ok(loadLedger(F, null, 'refs/remotes/origin/khong-co').items[0].run === 99, 'thiếu nhánh → bản trong cây');
  ok(loadLedger('infra/backups/media.json', { x: 1 }, 'refs/remotes/origin/bot-state').x === 1, 'sổ không thuộc danh sách bot → đọc cây như cũ');
  const y = fs.readFileSync(path.join(cwd0, '.github/workflows/code-mirror.yml'), 'utf8');
  ok(/ledger-push\.mjs[^\n]*--branch bot-state/.test(y) && /git fetch -q origin \+refs\/heads\/bot-state/.test(y), 'code-mirror.yml: nạp + ghi sổ qua bot-state');
  ok(!/HEAD:main/.test(y), 'code-mirror.yml: không còn đẩy main');
} finally { process.chdir(cwd0); fs.rmSync(T, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); }
console.log(bad ? `✗ ledger-branch: ${bad}/${n} lỗi` : `✓ ledger-branch: ${n} kiểm tra`);
process.exit(bad ? 1 : 0);
