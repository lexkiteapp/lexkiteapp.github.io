// Gác sao lưu (docs/BACKUP.md §2): KIỂM TUỔI SỔ hằng ngày + DIỄN TẬP KHÔI PHỤC hằng tháng cho từng loại – lỗi/quá hạn thì KÊU TO:
// cờ Quản trị › Kho Drive (backup_code | backup_d1 | backup_rel) + workflow đỏ (ci-triage mở issue ci-failure).
//   node scripts/ops/backup-health.mjs --stale                     ← tuổi mục mới nhất của mọi sổ infra/backups/*.json so với hạn (STALE)
//   node scripts/ops/backup-health.mjs --drill [--only code,media,rel] [--out out/backup-drill]
//        code : bản đầy đủ + bản tăng dần mới nhất (tải từ Drive, kiểm sha256) → repo trống → main = sổ code-mirror
//        media: mỗi kho media: bundle mới nhất → repo trống → main + tree = sổ media.json
//        rel  : bản mới nhất mỗi loại release-archive + 1 asset mỗi tag media.json › releases → tải, kiểm sha256
//        hf   : D1 (bản mã) + mã tăng dần + media m4 tải lại từ dataset Hugging Face private → sha256 = sổ offsite.json
//        (D1: d1-restore.mjs --latest --api --drill chạy trong workflow – giải mã + Miniflare + đối chiếu số dòng)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { arg, loadJson, loadLedger, summary, alert, downloadCopy } from './lib.mjs';
import { restoreChain } from './code-mirror.mjs';
import { dispatchOnce } from '../ci/dispatch-once.mjs';

const DAY = 864e5;
/** Hạn tuổi mỗi sổ (ngày) = chu kỳ chạy + 1 ngày dư. Sổ chưa có file: chỉ báo sau `grace` (workflow mới chưa kịp chạy lần đầu). */
export const STALE = [
  { file: 'infra/backups/code-bundle.json', run: 'code-bundle.yml', kind: 'backup_code', label: 'Mã nguồn – bundle đầy đủ (code-bundle, hằng tuần)', maxDays: 8, at: m => m.items && m.items[0] && m.items[0].at },
  { file: 'infra/backups/code-mirror.json', run: 'code-mirror.yml', kind: 'backup_code', label: 'Mã nguồn – bundle tăng dần (code-mirror, hằng ngày)', maxDays: 2, at: m => m.items && m.items[0] && m.items[0].at, grace: '2026-12-10' },
  { file: 'infra/backups/d1-main.json', run: 'd1-backup.yml', kind: 'backup_d1', label: 'D1 ngoài Cloudflare (d1-backup, hằng ngày)', maxDays: 2, at: m => m.items && m.items[0] && m.items[0].at },
  { file: 'infra/backups/releases.json', run: 'release-archive.yml', kind: 'backup_rel', label: 'Bản phát hành đã ký (release-archive, hằng tuần)', maxDays: 8, at: m => m.updated },
  { file: 'infra/backups/code-mirror.json', run: 'code-mirror.yml', kind: 'backup_code', label: 'Gương GitLab private (mỗi lần main đổi)', maxDays: 1, at: m => m.gitlab && m.gitlab.at, grace: '2026-12-17' },
  { file: 'infra/backups/offsite.json', run: 'offsite-sync.yml', kind: 'backup_rel', label: 'Bản sao thứ ba Hugging Face private (offsite-sync, hằng ngày)', maxDays: 2, at: m => m.updated, grace: '2026-12-17' },
  { file: 'infra/backups/media.json', run: 'media-archive.yml', kind: 'backup_rel', label: 'Kho media + GitHub Releases (media-archive, hằng tuần)', maxDays: 8, at: m => m.updated, grace: '2026-12-17' },
];
/** Kiểm tuổi (thuần): load(file) → đối tượng | null. → [{ file, kind, label, ok, days, why }]. */
export function staleness(load, now = Date.now(), rules = STALE) {
  return rules.map(r => {
    const m = load(r.file), at = m && r.at(m), days = at ? (now - Date.parse(at)) / DAY : null;
    if (!m || !at) return { ...r, ok: !!(r.grace && now < Date.parse(r.grace)), days: null, why: m ? 'sổ chưa có bản nào' : 'chưa có sổ' };
    return { ...r, ok: days <= r.maxDays, days, why: days <= r.maxDays ? '' : `bản mới nhất đã ${days.toFixed(1)} ngày (hạn ${r.maxDays})` };
  });
}

/** Tự chữa (19/12, ROADMAP-17-12 #25): cron GitHub hay bỏ lượt tuần (code-bundle 08/12 → 16/12: backup-health đỏ 4 lần liền, ngày thứ 9,6 mới có người chạy tay; cron-watch chỉ đá khi quá 3× chu kỳ = 21 ngày).
 *  Mỗi sổ QUÁ HẠN → dispatch đúng workflow sinh ra nó (không trùng khi đang chạy). Báo động KHÔNG bị tắt: bước vẫn đỏ + cờ Quản trị như cũ. Thuần: results = staleness(); → danh sách workflow (không trùng). */
export const healPlan = results => [...new Set(results.filter(r => !r.ok && r.run).map(r => r.run))];
/** api = { runs(file) → runs[] đang chờ/chạy, dispatch(file, ref) } → [{ file, sent, why }]. Lỗi từng workflow không chặn các workflow khác. */
export async function heal(files, api, ref = 'main') {
  const out = [];
  for (const file of files) { try { const r = await dispatchOnce(api, file, ref); out.push({ file, sent: r.sent, why: r.why || 'đã dispatch' }); } catch (e) { out.push({ file, sent: false, why: 'lỗi: ' + String(e.message).slice(0, 120) }); } }
  return out;
}
const git = (args, o = {}) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...o }).trim();
async function fetchItem(it, dir) {
  const dest = path.join(dir, it.name);
  for (const c of it.copies || []) { try { const r = await downloadCopy(c.fileId, dest); if (r.sha256 === it.sha256 && r.size === it.size) return dest; } catch { /* thử bản sao kế */ } }
  throw new Error(`${it.name}: không bản sao Drive nào tải được/khớp sha256`);
}

async function drillCode(OUT) {
  const inc = (loadLedger('infra/backups/code-mirror.json', { items: [] }).items || [])[0], fulls = loadJson('infra/backups/code-bundle.json', { items: [] }).items || [];
  const full = inc ? fulls.find(x => x.name === inc.baseName) : fulls[0];
  if (!full) throw new Error('không có bản đầy đủ' + (inc ? ' ' + inc.baseName : '') + ' trong sổ code-bundle');
  const f = await fetchItem(full, OUT), i = inc ? await fetchItem(inc, OUT) : null;
  const bad = restoreChain(f, i, inc ? inc.main : full.main, OUT); fs.rmSync(f, { force: true }); if (i) fs.rmSync(i, { force: true });
  if (bad.length) throw new Error(bad.join('; '));
  return `bản đầy đủ ${full.name}${inc ? ' + tăng dần ' + inc.name : ''} → main ${(inc ? inc.main : full.main).slice(0, 7)} ✓`;
}
async function drillMedia(OUT) {
  const repos = loadJson('infra/backups/media.json', { repos: {} }).repos || {}, out = [];
  for (const [id, items] of Object.entries(repos)) {
    const it = items[0]; if (!it) continue;
    const f = await fetchItem(it, OUT), d = path.join(OUT, 'm-' + id);
    try {
      git(['init', '-q', '--bare', d]); git(['-C', d, 'fetch', '-q', f, '+refs/heads/main:refs/heads/main']);
      const head = git(['-C', d, 'rev-parse', 'refs/heads/main']), tree = git(['-C', d, 'rev-parse', 'refs/heads/main^{tree}']);
      if (head !== it.head || (it.tree && tree !== it.tree)) throw new Error(`${id}: main/tree sau khôi phục khác sổ`);
      git(['-C', d, 'fsck', '--connectivity-only', '--no-dangling']); out.push(`${id} ✓`);
    } finally { fs.rmSync(d, { recursive: true, force: true }); fs.rmSync(f, { force: true }); }
  }
  return out.length ? out.join(' · ') : 'chưa có kho media trong sổ';
}
async function drillRel(OUT) {
  const kinds = loadJson('infra/backups/releases.json', { kinds: {} }).kinds || {}, gh = loadJson('infra/backups/media.json', { releases: {} }).releases || {}, out = [];
  const picks = [...Object.entries(kinds).map(([k, l]) => [k, l[0]]), ...Object.entries(gh).map(([t, l]) => ['gh-' + t, l[0]])].filter(([, it]) => it);
  for (const [k, it] of picks) { const f = await fetchItem(it, OUT); fs.rmSync(f, { force: true }); out.push(k); }
  return `${out.length} bản sha256 khớp (${out.slice(0, 8).join(', ')}${out.length > 8 ? '…' : ''})`;
}

async function drillHf(OUT) {
  const m = loadJson('infra/backups/offsite.json', { hf: { files: {} } }), repo = m.hf && m.hf.repo, files = (m.hf && m.hf.files) || {};
  if (!repo || !process.env.HF_TOKEN) return 'chưa cấu hình (HF_TOKEN) – bỏ qua';
  const pick = Object.keys(files).filter(p => /^(d1\/|code\/main-inc|media\/m4)/.test(p)), out = [];
  for (const p of pick) {
    const f = execFileSync('python3', ['scripts/ops/hf_put.py', 'get', repo, p, OUT], { encoding: 'utf8' }).trim().split('\n').pop();
    const { createHash } = await import('crypto'), h = createHash('sha256').update(fs.readFileSync(f)).digest('hex'); fs.rmSync(f, { force: true });
    if (h !== files[p].sha256) throw new Error(`${p}: sha256 trên Hugging Face khác sổ`); out.push(p);
  }
  return `${out.length} file tải lại từ ${repo} khớp sha256 (${out.join(', ')})`;
}

async function main() {
  const A = process.argv.slice(2), lines = [], fails = [];
  if (A.includes('--stale')) {
    for (const r of staleness(f => loadLedger(f, null))) {
      lines.push(`| ${r.ok ? '✓' : '✗'} | ${r.label} | ${r.days == null ? '–' : r.days.toFixed(1) + ' ngày'} | ${r.maxDays} | ${r.why || ''} |`);
      if (!r.ok) fails.push([r.kind, `${r.label}: ${r.why}`]);
    }
    const res = staleness(f => loadLedger(f, null)), todo = A.includes('--heal') && process.env.GITHUB_TOKEN ? healPlan(res) : [];
    if (todo.length) {
      const H = { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json' }, base = `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/actions/workflows`;
      const api = { runs: async f => (await Promise.all(['queued', 'in_progress'].map(async st => ((await (await fetch(`${base}/${f}/runs?status=${st}&per_page=20`, { headers: H })).json()).workflow_runs) || []))).flat(),
        dispatch: async (f, ref) => { const r = await fetch(`${base}/${f}/dispatches`, { method: 'POST', headers: H, body: JSON.stringify({ ref }) }); if (!r.ok) throw new Error('HTTP ' + r.status); } };
      lines.push(...(await heal(todo, api)).map(h => `| ↻ | tự chữa: ${h.file} | | | ${h.sent ? 'đã dispatch' : h.why} |`));
    }
    summary('### Tuổi bản sao lưu\n| | Loại | Tuổi | Hạn (ngày) | |\n|---|---|---|---|---|\n' + lines.join('\n'));
  }
  if (A.includes('--drill')) {
    const OUT = path.resolve(arg(A, 'out', 'out/backup-drill')), only = arg(A, 'only', '') ? new Set(arg(A, 'only').split(',')) : null;
    fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
    for (const [k, kind, fn] of [['code', 'backup_code', drillCode], ['media', 'backup_rel', drillMedia], ['rel', 'backup_rel', drillRel], ['hf', 'backup_rel', drillHf]]) {
      if (only && !only.has(k)) continue;
      try { lines.push(`- ✓ ${k}: ${await fn(OUT)}`); } catch (e) { lines.push(`- ✗ ${k}: ${String(e.stderr || e.message).slice(0, 240)}`); fails.push([kind, `Diễn tập khôi phục ${k} lỗi: ${String(e.message).slice(0, 200)}`]); }
    }
    fs.rmSync(OUT, { recursive: true, force: true });
    summary('### Diễn tập khôi phục hằng tháng\n' + lines.filter(l => l.startsWith('- ')).join('\n'));
  }
  for (const [kind, msg] of fails) await alert(kind, false, msg);
  if (fails.length) { console.error('✗ backup-health: ' + fails.map(x => x[1]).join(' | ')); return 1; }
  console.log('✓ backup-health: mọi bản sao lưu còn mới' + (A.includes('--drill') ? ' + diễn tập khôi phục đạt' : ''));
  return 0;
}
if (process.argv[1] && process.argv[1].endsWith(path.join('ops', 'backup-health.mjs'))) main().then(c => process.exit(c)).catch(e => { console.error('✗ ' + e.message); process.exit(1); });
