// MỘT cách mở PR revert cho bot (heavy-main.mjs = phần nặng; cheap-revert.mjs = check rẻ). Chạy trong checkout cầm khoá deploy SSH
// (đẩy nhánh bằng token workflow KHÔNG kích CI của PR). Test thuần: scripts/test/main-guards.mjs (revertNames, duplicate).
import { execFileSync } from 'node:child_process';

/** Hàm thuần: tên nhánh + tiêu đề PR revert của commit (tiêu đề cắt 70 ký tự, giữ nguyên bản cũ của heavy-main). */
export const revertNames = (sha, subject, suffix) => ({ branch: `revert/${sha.slice(0, 8)}`, title: `Revert ${String(subject).split('\n')[0].slice(0, 70)} (${suffix})` });
/** Hàm thuần: đã có PR mở cho nhánh revert này chưa (tránh mở lặp mỗi lần push main làm đỏ). */
export const duplicate = (openPrs, branch) => (openPrs || []).some(p => p.head && p.head.ref === branch);
/** Hàm thuần: PR (mọi trạng thái) đã có của nhánh revert này; ưu tiên PR đang mở. */
export const existingPr = (prs, branch) => { const m = (prs || []).filter(p => p.head && p.head.ref === branch); return m.find(p => p.state === 'open') || m[0] || null; };
/** Hàm thuần: không revert một commit revert (vòng lặp) và không revert commit nằm trong danh sách miễn (vd. sửa workflow – token không đẩy được). */
export const revertable = subject => !/^Revert /.test(String(subject));

/**
 * Mở PR revert, chạy lại được (idempotent). api(path, init) → { status, json }. opts: { sha, subject, suffix, body, labels }.
 * Trả { url, number } (mới mở) | { url, number, existed } (PR đã có, kể cả đã đóng → không mở lại) | { url, pending, created } (không có quyền mở PR → issue giữ link) | null (xung đột / lỗi).
 * Không tự gộp – caller lo.
 */
export async function openRevertPr(api, { sha, subject, suffix, body, labels = ['main-red-revert'] }, log = console.log, git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })) {
  const { branch, title } = revertNames(sha, subject, suffix), repo = process.env.GITHUB_REPOSITORY || '';
  const prs = (await api(`/pulls?state=all&head=${encodeURIComponent(repo.split('/')[0] + ':' + branch)}`)).json;
  const old = existingPr(Array.isArray(prs) ? prs : [], branch);
  if (old) { log(`đã có PR revert #${old.number} (${old.state}) cho ${branch} – không mở lặp`); return { url: old.html_url, number: old.number, existed: true }; }
  try {
    if (String(git('ls-remote', '--heads', 'origin', `refs/heads/${branch}`) || '').trim()) log(`nhánh ${branch} đã có (lượt trước) – chỉ mở PR còn thiếu`);
    else {
      git('config', 'user.name', 'lexkite-bot'); git('config', 'user.email', 'lexkite-bot@users.noreply.github.com');
      git('fetch', '-q', 'origin', 'main'); git('checkout', '-q', '-B', branch, 'origin/main');
      git('revert', '--no-edit', sha); git('push', '-q', 'origin', `HEAD:refs/heads/${branch}`);
    }
  } catch (e) { log('::error::không tự revert được (xung đột?) – ' + String(e.message).split('\n')[0] + ' → revert tay'); return null; }
  const pr = await api('/pulls', { method: 'POST', body: JSON.stringify({ title, head: branch, base: 'main', body }) });
  if (pr.status === 403) return pendingIssue(api, { repo, branch, title, body }, log);
  if (pr.status !== 201) { log(`::error::mở PR revert lỗi ${pr.status} ${JSON.stringify(pr.json).slice(0, 200)}`); return null; }
  log(`đã mở PR revert: ${pr.json.html_url}`);
  await api(`/issues/${pr.json.number}/labels`, { method: 'POST', body: JSON.stringify({ labels }) });
  return { url: pr.json.html_url, number: pr.json.number };
}
/** Repo không cho GitHub Actions mở PR (403) → 1 issue giữ link mở PR tay; lượt sau thấy issue thì thôi. */
async function pendingIssue(api, { repo, branch, title, body }, log) {
  const name = `revert chờ mở PR tay: ${branch}`, link = `https://github.com/${repo}/compare/main...${branch}?expand=1`;
  const open = (await api('/issues?state=open&labels=main-red&per_page=100')).json;
  const had = (Array.isArray(open) ? open : []).find(i => i.title === name);
  if (had) { log(`::warning::${name} – đã có issue ${had.html_url}`); return { url: had.html_url, pending: true, created: false }; }
  const r = await api('/issues', { method: 'POST', body: JSON.stringify({ title: name, labels: ['main-red'], body: `GitHub Actions không được phép mở PR (403). Nhánh \`${branch}\` đã đẩy; mở PR tay: ${link}\n\n**${title}**\n\n${body}` }) });
  if (r.status !== 201) { log(`::error::không mở được PR lẫn issue (${r.status}) – mở tay: ${link}`); return null; }
  log(`::warning::Actions không được mở PR → issue ${r.json.html_url}`);
  return { url: r.json.html_url, pending: true, created: true };
}
