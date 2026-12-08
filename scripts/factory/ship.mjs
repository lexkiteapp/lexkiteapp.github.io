#!/usr/bin/env node
// Xưởng nội dung – MỘT lệnh từ nguồn tới PR (P5, docs/plans/beat-duolingo-plan.md): bấm content-factory.yml với tham số, in link lượt chạy và PR bot.
//   npm run content:ship -- --area <all|comm|grammar> [--kind k] [--max n] [--n m] [--ref main] [--wait] [--dry]
//   --dry: chỉ in tham số sẽ gửi · --wait: chờ lượt chạy xong rồi in PR bot (bot/content-factory-<ngày>-<run id>)
// Token: GH_TOKEN | GITHUB_TOKEN (quyền actions:write). Không thêm workflow: chỉ gọi workflow_dispatch của content-factory.yml.
import { AREAS, loadKinds } from './lib.mjs';
import { isMain } from '../lib/is-main.mjs';
import { ghFetch } from '../lib/retry5xx.mjs';

const REPO = process.env.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io', WF = 'content-factory.yml';
/** Hàm thuần: tham số dòng lệnh → inputs của workflow (chuỗi) hoặc ném lỗi dễ đọc */
export function buildInputs(argv, areas = AREAS) {
  const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
  const area = opt('area'); if (!area) throw new Error('thiếu --area (all | ' + areas.join(' | ') + ')');
  if (area !== 'all' && !areas.includes(area)) throw new Error(`--area ${area} không có (all | ${areas.join(' | ')})`);
  const kind = opt('kind', ''); if (kind && area === 'all') throw new Error('--kind cần đi kèm một --area cụ thể');
  const num = (k, d) => { const v = opt(k, d); if (!/^[1-9]\d{0,3}$/.test(String(v))) throw new Error(`--${k} phải là số nguyên dương (≤ 9999)`); return String(v); };
  return { area, kind, max: num('max', '4'), n: num('n', '25') };
}
export const runUrl = id => `https://github.com/${REPO}/actions/runs/${id}`;

async function main() {
  const A = process.argv.slice(2), inputs = buildInputs(A), ref = A.includes('--ref') ? A[A.indexOf('--ref') + 1] : 'main';
  if (inputs.kind) { const K = await loadKinds(inputs.area); if (!K[inputs.kind]) throw new Error(`--kind ${inputs.kind} không có trong ${inputs.area} (có: ${Object.keys(K).join(', ')})`); }
  console.log(`ship: ${WF}@${ref} ${JSON.stringify(inputs)}`);
  if (A.includes('--dry')) return;
  const tok = process.env.GH_TOKEN || process.env.GITHUB_TOKEN; if (!tok) throw new Error('thiếu GH_TOKEN');
  const api = async (p, init) => { const r = await ghFetch(`https://api.github.com/repos/${REPO}/${p}`, { ...init, headers: { authorization: `Bearer ${tok}`, accept: 'application/vnd.github+json', 'content-type': 'application/json' } }); if (!r.ok && r.status !== 204) throw new Error(`${p}: ${r.status} ${(await r.text()).slice(0, 200)}`); return r.status === 204 ? null : r.json(); };
  const t0 = Date.now() - 5000;
  await api(`actions/workflows/${WF}/dispatches`, { method: 'POST', body: JSON.stringify({ ref, inputs }) });
  let run = null;
  for (let i = 0; i < 12 && !run; i++) { // lượt vừa bấm xuất hiện sau vài giây
    await new Promise(r => setTimeout(r, 5000));
    run = (await api(`actions/workflows/${WF}/runs?event=workflow_dispatch&branch=${encodeURIComponent(ref)}&per_page=5`)).workflow_runs.find(r => Date.parse(r.created_at) >= t0) || null;
  }
  if (!run) { console.log(`ship: đã gửi, chưa thấy lượt chạy – xem ${`https://github.com/${REPO}/actions/workflows/${WF}`}`); return; }
  console.log(`ship: lượt chạy ${runUrl(run.id)}`);
  console.log(`ship: PR bot sẽ có tên nhánh bot/content-factory-*-${run.id} → https://github.com/${REPO}/pulls?q=is%3Apr+head%3Abot%2Fcontent-factory`);
  if (!A.includes('--wait')) return;
  while (run.status !== 'completed') { await new Promise(r => setTimeout(r, 30000)); run = await api(`actions/runs/${run.id}`); }
  const prs = await api(`pulls?state=all&per_page=30&sort=created&direction=desc`), pr = prs.find(p => p.head.ref.endsWith(`-${run.id}`));
  console.log(`ship: lượt chạy ${run.conclusion}${pr ? ` · PR ${pr.html_url}` : ' · không có PR bot (không có thay đổi hoặc lô không đạt)'}`);
  if (run.conclusion !== 'success') process.exitCode = 1;
}
if (isMain(import.meta.url)) main().catch(e => { console.error('✗ ship: ' + e.message); process.exit(1); });
