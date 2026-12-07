// queue-report (05/11, PR #719 – dọn CI trước khi tính nâng gói GitHub): đo hàng chờ Actions mỗi ngày ở MỨC JOB và so với mốc 05/11.
// Đo: lượt/giờ, phút-runner/giờ, % phút bị huỷ (commit mới thay), lượt trùng cùng workflow + sha, chờ runner p50/p90 (mẫu job), job PR
// khởi động/giờ + % job < 90 s, ảnh chụp lúc chạy (job chạy/chờ, lượt zombie 0 job). Ghi 1 comment vào issue "CI hàng chờ – đo hằng ngày"
// (nhãn ci-queue, tự mở) + Summary. Chỉ ĐỌC API Actions. Chạy: ci-queue-report.yml (07:20Z) · node scripts/ci/queue-report.mjs [--dry]
// Test: scripts/test/queue-report.mjs. Bối cảnh + mốc: docs/CI-RUNNERS.md § Lượt thừa.
// R8 (docs/plans/root-causes.md): hàng việc máy đọc được = issue nhãn `queue` + `zone:<z>`, thứ tự = số ưu tiên đầu tiêu đề ("P1 …", "2: …").
//   node scripts/ci/queue-report.mjs next --zone <z>   → JSON { issue, title, url } việc kế của vùng còn < ZONE_CAP PR mở (đếm PR mở theo vùng: nhãn zone:<z>, PR chưa nhãn được `next` tự suy từ tệp đổi + gắn nhãn); { issue: null, reason } nếu đầy/hết
//   node scripts/ci/queue-report.mjs owner [--dry]     → cập nhật TẠI CHỖ issue "Chờ owner" (nhãn `owner`; danh sách + số ngày chờ); gọi mỗi giờ từ tick của coordinator, ghim 1 lần bằng tay
import { pathToFileURL } from 'node:url';
import { fetchRuns } from './ci-hog.mjs';

/** Mốc 05/11 05:50Z (1.000 lượt = 4,7 giờ, trước #719). */
export const BASELINE = { at: '2026-11-05T05:50Z', runsH: 213, minH: 2595, cancelPct: 13, dup: 0, waitP50: 2.7, waitP90: 15.3, prJobsH: 381, smallPct: 30, busy: 37, queued: 102, zombies: 18 };
export const SAMPLE = 150, SMALL_S = 90, LABEL = 'ci-queue', TITLE = 'CI hàng chờ – đo hằng ngày', MARK = '<!-- ci-queue-report -->';
const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const min = (a, b) => Math.max(0, (Date.parse(b) - Date.parse(a)) / 60e3);
const PR = new Set(['pull_request', 'pull_request_target']);

/** Lượt mẫu đều nhau (thuần): ≤ n lượt completed, không skipped. */
export function sampleRuns(runs, n = SAMPLE) {
  const c = runs.filter(r => r.status === 'completed' && r.conclusion !== 'skipped'), step = Math.max(1, Math.ceil(c.length / n));
  return c.filter((_, i) => i % step === 0).slice(0, n);
}
/** Hàm thuần: runs 24 h + jobs của lượt mẫu ({ runId: [job] }) + ảnh chụp { busy, queued, zombies } → { m, md }. */
export function report(runs, jobsByRun = {}, live = {}, { hours = 24 } = {}) {
  const done = runs.filter(r => r.status === 'completed' && r.conclusion !== 'skipped' && r.run_started_at);
  const runMin = done.reduce((s, r) => s + min(r.run_started_at, r.updated_at), 0);
  const cancMin = done.filter(r => r.conclusion === 'cancelled').reduce((s, r) => s + min(r.run_started_at, r.updated_at), 0);
  const g = new Map();
  for (const r of done) { if (r.conclusion === 'cancelled' || !(PR.has(r.event) || r.event === 'push')) continue; const k = `${r.path}|${r.head_sha}|${r.event}`; g.set(k, (g.get(k) || 0) + 1); }
  const dupBy = {}; let dup = 0;
  for (const [k, n] of g) if (n > 1) { dup += n - 1; const w = k.split('|')[0].split('/').pop(); dupBy[w] = (dupBy[w] || 0) + n - 1; }
  const waits = [], prJobs = [], sampled = Object.keys(jobsByRun);
  const byId = new Map(runs.map(r => [String(r.id), r]));
  for (const id of sampled) for (const j of jobsByRun[id] || []) {
    if (!j.started_at || j.conclusion === 'skipped') continue;
    waits.push(min(j.created_at, j.started_at));
    if (PR.has((byId.get(id) || {}).event) && j.completed_at) prJobs.push(min(j.started_at, j.completed_at) * 60);
  }
  const prSampled = sampled.filter(id => PR.has((byId.get(id) || {}).event)).length, prRuns = done.filter(r => PR.has(r.event)).length;
  const m = {
    runsH: Math.round(runs.length / hours), minH: Math.round(runMin / hours), cancelPct: runMin ? Math.round(100 * cancMin / runMin) : 0, dup,
    waitP50: +pct(waits, 0.5).toFixed(1), waitP90: +pct(waits, 0.9).toFixed(1),
    prJobsH: prSampled ? Math.round(prJobs.length / prSampled * prRuns / hours) : 0, smallPct: prJobs.length ? Math.round(100 * prJobs.filter(s => s < SMALL_S).length / prJobs.length) : 0,
    busy: live.busy ?? null, queued: live.queued ?? null, zombies: live.zombies ?? null,
  };
  const B = BASELINE, rows = [
    ['Lượt / giờ', 'runsH'], ['Phút lượt chạy / giờ (wall, gồm job chờ trong lượt)', 'minH'], ['% phút bị huỷ (commit mới thay)', 'cancelPct'], ['Lượt trùng cùng workflow + sha (24 h)', 'dup'],
    ['Chờ runner p50 (phút, mẫu job)', 'waitP50'], ['Chờ runner p90 (phút)', 'waitP90'], ['Job PR khởi động / giờ', 'prJobsH'], [`% job PR < ${SMALL_S} s`, 'smallPct'],
    ['Lúc đo: job chạy /40', 'busy'], ['Lúc đo: job chờ', 'queued'], ['Lúc đo: lượt zombie 0 job', 'zombies'],
  ];
  const top = Object.entries(dupBy).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w, n]) => `${w} ×${n}`).join(', ');
  const md = `${MARK}\n### Hàng chờ CI ${new Date().toISOString().slice(0, 16)}Z (24 h: ${runs.length} lượt, mẫu ${sampled.length} lượt / ${waits.length} job)\n\n| Chỉ số | Mốc ${B.at} | Nay |\n|---|---|---|\n`
    + rows.map(([t, k]) => `| ${t} | ${B[k]} | ${m[k] ?? '–'} |`).join('\n')
    + `\n\n${top ? `Trùng nhiều nhất: ${top}.` : 'Không có lượt trùng.'} Nâng gói chỉ khi chờ p90 > 15 phút kéo dài sau khi đã hết lãng phí (docs/CI-RUNNERS.md).`;
  return { m, md };
}
/** Ảnh chụp lúc chạy (đọc): job in_progress/queued trong lượt queued + in_progress, lượt queued 0 job > 2 giờ. */
export async function snapshot(gh, now = Date.now()) {
  let busy = 0, queued = 0, zombies = 0;
  for (const st of ['in_progress', 'queued']) {
    const runs = ((await gh(`/actions/runs?status=${st}&per_page=100`)) || {}).workflow_runs || [];
    for (const r of runs) {
      const js = ((await gh(`/actions/runs/${r.id}/jobs?per_page=100`)) || {}).jobs || [];
      if (!js.length && st === 'queued' && now - Date.parse(r.created_at) > 2 * 3600e3) zombies++;
      busy += js.filter(j => j.status === 'in_progress').length; queued += js.filter(j => j.status === 'queued').length;
    }
  }
  return { busy, queued, zombies };
}
export const ZONE_CAP = 2, OWNER_LABEL = 'owner', OWNER_TITLE = 'Chờ owner', OWNER_MARK = '<!-- queue-owner -->';
/** Số ưu tiên ở đầu tiêu đề: "P1 …", "[2] …", "3: …"; không có → 999 (cuối hàng). Thuần. */
export const priority = t => { const m = /^\s*[[(]?P?(\d{1,3})(?![\w])/i.exec(t || ''); return m ? +m[1] : 999; };
const names = i => (i.labels || []).map(l => (typeof l === 'string' ? l : l.name));
/** Việc kế của vùng (thuần): `items` = issue+PR mở mang nhãn zone:<z> (API /issues trộn cả hai). null + lý do nếu vùng đã đủ PR hoặc hết việc. */
export function nextInZone(items, zone, cap = ZONE_CAP) {
  const open = items.filter(i => (i.state || 'open') === 'open' && names(i).includes(`zone:${zone}`));
  const prs = open.filter(i => i.pull_request).length;
  if (prs >= cap) return { issue: null, reason: 'zone-full', prs };
  const q = open.filter(i => !i.pull_request && names(i).includes('queue') && !names(i).includes(OWNER_LABEL))
    .sort((a, b) => priority(a.title) - priority(b.title) || a.number - b.number)[0];
  return q ? { issue: q.number, title: q.title, url: q.html_url, prs } : { issue: null, reason: 'empty', prs };
}
/** Thân issue "Chờ owner" (thuần): mỗi việc nhãn `owner` một dòng + số ngày chờ, lâu nhất trước. Không có giờ trong thân → chỉ đổi khi danh sách đổi. */
export function ownerBody(issues, now = Date.now()) {
  const l = issues.filter(i => !i.pull_request && names(i).includes(OWNER_LABEL) && !(i.body || '').includes(OWNER_MARK))
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  return `${OWNER_MARK}\nViệc chỉ owner làm được (nhãn \`${OWNER_LABEL}\`), cập nhật tại chỗ bởi scripts/ci/queue-report.mjs owner. ${l.length ? `${l.length} việc:` : 'Không có việc nào chờ.'}\n\n`
    + l.map(i => `- #${i.number} ${i.title} — chờ ${Math.floor((now - Date.parse(i.created_at)) / 864e5)} ngày`).join('\n');
}
async function client() {
  const { ghApi } = await import('./gh-api.mjs'), R = `/repos/${process.env.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io'}`;
  return async (p, o = {}) => { const r = await ghApi(o.method || 'GET', R + p, o.body ? { data: JSON.stringify(o.body) } : {}); if (r.rateLimited) throw new Error('rate-limited'); if (r.status >= 400) throw new Error(`${o.method || 'GET'} ${p.slice(0, 60)} → ${r.status}`); return typeof r.body === 'string' ? JSON.parse(r.body || '{}') : r.body; };
}
/** Vùng tệp (thuần): tệp đầu khớp bảng → vùng; PR thuộc vùng có nhiều tệp nhất (hòa → thứ tự bảng); không khớp → 'other'. */
export const ZONES = [['ci', /^(\.github\/|scripts\/(ci|lib|test)\/|docs\/(CI|plans))/], ['ext-ui', /^(extension\/|web\/(js|css|app)\/)/], ['content', /^(content\/|i18n\/|web\/(cpack|packs|i18n)\/)/], ['native', /^native\//], ['infra', /^(infra\/|functions\/)/]];
export function zoneOf(files) {
  const n = new Map(); for (const f of files) { const z = (ZONES.find(([, re]) => re.test(f)) || ['other'])[0]; n.set(z, (n.get(z) || 0) + 1); }
  const order = [...ZONES.map(z => z[0]), 'other'];
  return [...n].sort((x, y) => y[1] - x[1] || order.indexOf(x[0]) - order.indexOf(y[0]))[0]?.[0] || 'other';
}
const zoneLabel = i => names(i).find(l => l.startsWith('zone:'));
async function pages(gh, path) { const out = []; for (let n = 1; n <= 10; n++) { const r = (await gh(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${n}`)) || []; out.push(...r); if (r.length < 100) break; } return out; }
/** PR mở chưa có nhãn zone: → suy từ tệp đổi rồi gắn nhãn (một lần mỗi PR, bền vững) – máy gắn nhãn chính là `next`, nên trần luôn tính đủ PR. */
export async function labelOpenPRs(gh, prs) {
  const out = [];
  for (const p of prs) {
    let z = zoneLabel(p);
    if (!z) {
      const files = (await pages(gh, `/pulls/${p.number}/files`)).map(f => f.filename); z = 'zone:' + zoneOf(files);
      await gh('/labels', { method: 'POST', body: { name: z, color: 'ededed' } }).catch(() => {});   // đã có → 422, bỏ qua
      await gh(`/issues/${p.number}/labels`, { method: 'POST', body: { labels: [z] } });
    }
    out.push({ number: p.number, state: 'open', pull_request: {}, labels: [{ name: z }] });
  }
  return out;
}
async function nextCmd() {
  const a = process.argv, k = a.findIndex(x => x === '--zone' || x.startsWith('--zone=')), zone = k < 0 ? '' : a[k].includes('=') ? a[k].split('=')[1] : a[k + 1];
  if (!/^[\w-]+$/.test(zone || '')) throw new Error('thiếu --zone <vùng> (vd. ci, ext-ui)');
  const gh = await client();
  try {
    const prs = await labelOpenPRs(gh, (await pages(gh, '/pulls?state=open')));
    const issues = (await pages(gh, `/issues?state=open&labels=${encodeURIComponent('queue,zone:' + zone)}`)).filter(i => !i.pull_request);
    console.log(JSON.stringify(nextInZone([...issues, ...prs], zone)));
  } catch (e) { if (e.message !== 'rate-limited') throw e; console.log(JSON.stringify({ issue: null, reason: 'rate-limited' })); }   // hết hạn mức → bỏ lượt, không đỏ
}
async function ownerCmd() {
  const gh = await client(), list = (await gh(`/issues?state=open&labels=${OWNER_LABEL}&per_page=100`)) || [], body = ownerBody(list), self = list.find(i => (i.body || '').includes(OWNER_MARK));
  console.log(body);
  if (process.argv.includes('--dry')) return;
  if (!self) { const c = await gh('/issues', { method: 'POST', body: { title: OWNER_TITLE, labels: [OWNER_LABEL], body } }); console.log(`→ tạo #${c.number} (ghim bằng tay một lần)`); }
  else if (self.body !== body) { await gh(`/issues/${self.number}`, { method: 'PATCH', body: { body } }); console.log(`→ cập nhật #${self.number}`); }
  else console.log(`• #${self.number} không đổi`);
}
async function main() {
  if (process.argv[2] === 'next') return nextCmd();
  if (process.argv[2] === 'owner') return ownerCmd();
  const { ghApi } = await import('./gh-api.mjs'), dry = process.argv.includes('--dry'), R = `/repos/${process.env.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io'}`;
  const gh = async (p, o = {}) => { const r = await ghApi(o.method || 'GET', R + p, o.body ? { data: JSON.stringify(o.body) } : {}); if (r.rateLimited) throw new Error('rate-limited'); if (r.status >= 400) throw new Error(`${o.method || 'GET'} ${p.slice(0, 60)} → ${r.status}`); return typeof r.body === 'string' ? JSON.parse(r.body || '{}') : r.body; };
  const now = Date.now(), runs = await fetchRuns(gh, now, 24, 2), jobs = {};
  for (const r of sampleRuns(runs)) jobs[r.id] = ((await gh(`/actions/runs/${r.id}/jobs?per_page=100`)) || {}).jobs || [];
  const { md } = report(runs, jobs, await snapshot(gh, now));
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) (await import('node:fs')).appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
  if (dry) return;
  if (!runs.length) throw new Error('0 lượt trong 24 giờ – API hỏng, không ghi số 0');
  let issue = ((await gh(`/issues?state=open&labels=${LABEL}&per_page=20`)) || []).find(i => (i.body || '').includes(MARK));
  if (!issue) issue = await gh('/issues', { method: 'POST', body: { title: TITLE, labels: [LABEL], body: `${MARK}\nĐo hàng chờ CI mỗi ngày (ci-queue-report.yml) – so với mốc 05/11 trước PR #719. Mỗi ngày 1 comment.` } });
  await gh(`/issues/${issue.number}/comments`, { method: 'POST', body: { body: md } });
  console.log(`→ issue #${issue.number}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.log('::error::queue-report: ' + e.message); process.exit(1); });
