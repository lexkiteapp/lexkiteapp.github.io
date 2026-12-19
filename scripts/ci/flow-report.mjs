// flow-report (ROADMAP-17-12 #5): đường đo thông lượng PR – p50/p90 giờ từ mở → gộp, % PR phải gộp main lại (commit "Merge branch 'main' …" / update-branch),
// và % commit main do bot ghi. Chỉ ĐỌC API. Chạy: GITHUB_TOKEN=… node scripts/ci/flow-report.mjs [--n 100] [--json]. Test thuần: scripts/test/main-guards.mjs.
import { pathToFileURL } from 'node:url';
import { ghList, REPO } from './gh-api.mjs';

/** Commit của PR là "gộp main vào nhánh" (nút Update branch hoặc `git merge main`). */
export const isMainMerge = msg => /^Merge (branch '(main|master)'|remote-tracking branch '(origin|real|upstream)\/main'|branch 'main' of)/.test(String(msg || ''));
/** Commit main do bot ghi (tác giả bot / thông điệp có [skip ci]+[CF-Pages-Skip]). */
export const isBotCommit = c => /bot|github-actions|Lexkite CI/i.test(c?.author || '') || /\[CF-Pages-Skip\]/.test(c?.message || '');
const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const r1 = x => Math.round(x * 10) / 10;
/** Hàm thuần: prs = [{ created_at, merged_at, commits: [{ message }] }] (chỉ PR đã gộp), mainCommits = [{ author, message }] → số đo. */
export function flowStats(prs, mainCommits = []) {
  const merged = prs.filter(p => p.merged_at && p.created_at), hrs = merged.map(p => (Date.parse(p.merged_at) - Date.parse(p.created_at)) / 36e5);
  const known = merged.filter(p => Array.isArray(p.commits)), re = known.filter(p => p.commits.some(c => isMainMerge(c.message)));
  const bots = mainCommits.filter(isBotCommit);
  return {
    n: merged.length, p50h: r1(pct(hrs, .5)), p90h: r1(pct(hrs, .9)),
    remergedPct: known.length ? r1(100 * re.length / known.length) : null, remerged: re.length, sampled: known.length,
    mainCommits: mainCommits.length, botCommits: bots.length, botPct: mainCommits.length ? r1(100 * bots.length / mainCommits.length) : null,
  };
}
export const toMd = s => `**Thông lượng PR** (${s.n} PR gộp gần nhất): mở→gộp p50 ${s.p50h} h · p90 ${s.p90h} h · gộp main lại ${s.remergedPct ?? '?'} % (${s.remerged}/${s.sampled}) · commit bot trên main ${s.botPct ?? '?'} % (${s.botCommits}/${s.mainCommits})`;

async function cli(argv) {
  const n = +(argv[argv.indexOf('--n') + 1] || 100), base = `/repos/${REPO}`;
  const closed = (await ghList(`${base}/pulls?state=closed&sort=updated&direction=desc&per_page=${Math.min(100, n)}`)).filter(p => p.merged_at);
  const prs = [];
  for (const p of closed.slice(0, 40)) { let commits = null; try { commits = (await ghList(`${base}/pulls/${p.number}/commits?per_page=100`)).map(c => ({ message: c.commit.message })); } catch { /* không rõ → bỏ khỏi mẫu % */ } prs.push({ created_at: p.created_at, merged_at: p.merged_at, commits }); }
  for (const p of closed.slice(40)) prs.push({ created_at: p.created_at, merged_at: p.merged_at, commits: null });
  const main = (await ghList(`${base}/commits?sha=main&per_page=100`)).map(c => ({ author: c.commit.author?.name, message: c.commit.message }));
  const s = flowStats(prs, main);
  console.log(argv.includes('--json') ? JSON.stringify(s) : toMd(s));
  if (process.env.GITHUB_STEP_SUMMARY) (await import('node:fs')).appendFileSync(process.env.GITHUB_STEP_SUMMARY, toMd(s) + '\n');
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) cli(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
