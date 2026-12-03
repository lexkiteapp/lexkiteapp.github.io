// Gương git NGOÀI GitHub trên GitLab (miễn phí, repo PRIVATE) – đẩy main sau MỖI lần main đổi (code-mirror.yml), docs/BACKUP.md §3.
// Lấy main NÔNG (3 ngày) rồi đẩy: GitLab đã có lịch sử cũ nên chỉ gửi phần mới; lần đầu / GitLab thiếu gốc → lấy đủ lịch sử rồi đẩy lại.
// Project chưa có → GitLab tự tạo khi push (push-to-create, mặc định PRIVATE). Token chỉ qua biến môi trường git (không nằm trong URL/log).
//   GITLAB_TOKEN=… node scripts/ops/gitlab-mirror.mjs [--src <url>] [--project lexkite-mirror] [--manifest infra/backups/code-mirror.json]
// Secret: GITLAB_TOKEN (personal access token: write_repository + read_user, có hạn). Thiếu secret → bỏ qua (thoát 0, ghi "chưa cấu hình").
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { arg, loadJson, saveJson, summary, alert } from './lib.mjs';

export const HOST = 'https://gitlab.com';
export const projectUrl = (user, name = 'lexkite-mirror') => `${HOST}/${user}/${name}.git`;
/** Biến môi trường git gắn header Basic cho riêng gitlab.com (thuần) – token không vào argv, URL hay log. */
export const authEnv = token => ({ GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `http.${HOST}/.extraheader`, GIT_CONFIG_VALUE_0: 'Authorization: Basic ' + Buffer.from('oauth2:' + token).toString('base64'), GIT_TERMINAL_PROMPT: '0' });
/** Lỗi đẩy vì repo nông mà GitLab thiếu commit gốc (thuần) → cần lấy đủ lịch sử. */
export const needsFullHistory = err => /shallow update not allowed|did not receive expected object|missing necessary objects|unpack failed|remote unpack/i.test(String(err));
const redact = (s, t) => String(s || '').split(t).join('***').replace(/Basic [A-Za-z0-9+/=]+/g, 'Basic ***');

/** Dọn thư mục tạm: lỗi dọn (vd ENOTEMPTY) không được biến lượt đã đẩy + kiểm khớp thành đỏ. */
export function cleanup(dir, rm = fs.rmSync) {
  try { rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); return true; }
  catch (e) { console.warn('⚠ gitlab-mirror: không dọn được thư mục tạm (' + (e.code || e.message) + ')'); return false; }
}

async function main() {
  const A = process.argv.slice(2), T = (process.env.GITLAB_TOKEN || '').trim(), MAN = path.resolve(arg(A, 'manifest', 'infra/backups/code-mirror.json'));
  const SRC = arg(A, 'src', 'https://github.com/lexkiteapp/lexkiteapp.github.io.git'), NAME = arg(A, 'project', 'lexkite-mirror');
  if (!T) { summary('· gitlab-mirror: chưa có secret GITLAB_TOKEN – bỏ qua (bước của chủ: docs/BACKUP.md §3)'); return 0; }
  const fail = async m => { m = redact(m, T).slice(0, 240); await alert('backup_code', false, 'Gương GitLab: ' + m); summary('✗ gitlab-mirror: ' + m); return 1; };
  const me = await fetch(`${HOST}/api/v4/user`, { headers: { 'PRIVATE-TOKEN': T } });
  if (!me.ok) return fail(`GitLab /user HTTP ${me.status} (token hết hạn/thiếu quyền read_user?)`);
  const user = (await me.json()).username, url = projectUrl(user, NAME), env = { ...process.env, ...authEnv(T) };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-')), git = a => execFileSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...a], { cwd: dir, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).trim();
  try {
    git(['init', '-q', '--bare']);
    const since = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10);
    try { git(['fetch', '-q', '--shallow-since=' + since, SRC, '+refs/heads/main:refs/heads/main']); } catch { git(['fetch', '-q', '--depth=50', SRC, '+refs/heads/main:refs/heads/main']); }
    const head = git(['rev-parse', 'refs/heads/main']);
    let mode = 'nông';
    try { git(['push', '-q', '--force', url, 'refs/heads/main:refs/heads/main']); }
    catch (e) {
      if (!needsFullHistory(e.stderr || e.message)) throw e;
      mode = 'đủ lịch sử'; git(['fetch', '-q', '--unshallow', SRC, '+refs/heads/main:refs/heads/main']); git(['push', '-q', '--force', url, 'refs/heads/main:refs/heads/main']);
    }
    const remote = git(['ls-remote', url, 'refs/heads/main']).split(/\s+/)[0];
    if (remote !== head) return fail(`main trên GitLab ${String(remote).slice(0, 7)} ≠ ${head.slice(0, 7)}`);
    const man = loadJson(MAN, { version: 1, kind: 'code-mirror', items: [] }); man.gitlab = { project: `${user}/${NAME}`, main: head, at: new Date().toISOString() }; saveJson(MAN, man);
    summary(`✓ gitlab-mirror: ${user}/${NAME} main ${head.slice(0, 7)} (đẩy ${mode}, kiểm ls-remote khớp)`);
    return 0;
  } catch (e) { return fail(e.stderr || e.message); }
  finally { cleanup(dir); }
}
if (process.argv[1] && process.argv[1].endsWith(path.join('ops', 'gitlab-mirror.mjs'))) main().then(c => process.exit(c)).catch(e => { console.error('✗ gitlab-mirror: ' + redact(e.stack || e, (process.env.GITLAB_TOKEN || '').trim() || '\0').slice(0, 600)); process.exit(1); });
