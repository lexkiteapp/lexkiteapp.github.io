// Bản sao lưu THỨ BA, ngoài GitHub + ngoài Google: chép bản mới nhất của mọi sổ sao lưu (đã kiểm sha256 trên Kho Drive) lên dataset PRIVATE Hugging Face
// (miễn phí). D1 vốn là bản MÃ HOÁ (AES-256-GCM trong Worker) – chép nguyên bản mã; mã nguồn/media/bản phát hành là bundle/asset như trên Drive.
// Đường dẫn cố định mỗi loại (ghi đè khi có bản mới) + gộp lịch sử sau khi đổi → dung lượng HF ≈ 1 ảnh chụp (~6 GB), không phình.
//   HF_TOKEN=… node scripts/ops/offsite-hf.mjs [--repo <user>/lexkite-backup] [--out out/offsite] [--manifest infra/backups/offsite.json] [--dry-run]
// Sổ: infra/backups/offsite.json (đường dẫn → sha256). Thiếu HF_TOKEN → bỏ qua (thoát 0). Diễn tập: backup-health --drill (tải lại, kiểm sha256).
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { arg, loadJson, saveJson, summary, alert } from './lib.mjs';
import { itemsOf, mediaKinds } from './fetch-backup.mjs';

/** Kế hoạch (thuần): mục mới nhất mỗi loại → đường dẫn cố định trên HF. root = thư mục chứa infra/backups. */
export function plan(root = '.') {
  const out = [], add = (kind, idx, p, list = itemsOf(kind, root)) => { const it = list[idx]; if (it && it.sha256) out.push({ kind, index: idx, path: p(it), name: it.name, sha256: it.sha256, size: it.size }); };
  add('d1', 0, () => 'd1/lexkite-d1-main.bak.ndjson');
  add('code', 0, () => 'code/full.bundle');
  add('code-inc', 0, () => 'code/main-inc.bundle');
  for (const k of ['android-aab', 'ios-ipa', 'addon-zip']) add(k, 0, it => `releases/${k}/${it.name}`);
  for (const k of mediaKinds(root)) {
    if (k.startsWith('media-')) add(k, 0, () => `media/${k.slice(6)}.bundle`);
    else {
      // Asset tải đè trên GitHub (id mới, cùng tên) → sổ giữ cả hai: bản mới nhất ở đường dẫn cố định, bản cũ hơn vẫn sao lưu ở prev/<sha>.
      const list = itemsOf(k, root), newest = {}, when = x => Date.parse(x.updated || x.at) || 0;
      for (const x of list) if (!newest[x.name] || when(x) > when(newest[x.name])) newest[x.name] = x;
      list.forEach((it, i) => add(k, i, x => `releases/gh/${k.slice(3)}/${x === newest[x.name] ? '' : `prev/${x.sha256.slice(0, 12)}/`}${x.name}`, list));
    }
  }
  return out;
}
/** Việc cần làm (thuần): tải lên mục có sha khác sổ; xoá đường dẫn không còn trong kế hoạch. */
export function diff(items, files = {}) {
  const want = new Set(items.map(x => x.path));
  return { put: items.filter(x => !files[x.path] || files[x.path].sha256 !== x.sha256), rm: Object.keys(files).filter(p => !want.has(p)) };
}

async function main() {
  const A = process.argv.slice(2), OUT = path.resolve(arg(A, 'out', 'out/offsite')), MAN = path.resolve(arg(A, 'manifest', 'infra/backups/offsite.json'));
  if (!process.env.HF_TOKEN) { summary('· offsite-hf: chưa có secret HF_TOKEN – bỏ qua (bước của chủ: docs/BACKUP.md §3)'); return 0; }
  const py = (...a) => execFileSync('python3', ['scripts/ops/hf_put.py', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 24 }).trim();
  const man = loadJson(MAN, { version: 1, kind: 'offsite', hf: { repo: null, files: {} } }); man.hf ||= { files: {} }; man.hf.files ||= {};
  const repo = py('repo', arg(A, 'repo', man.hf.repo || '')).split('\n').pop(); man.hf.repo = repo;
  const items = plan(), d = diff(items, man.hf.files), lines = [];
  if (A.includes('--dry-run')) { summary(`### offsite-hf (thử) → ${repo}\n` + [...d.put.map(x => `- tải ${x.path} (${(x.size / 1e6).toFixed(1)} MB)`), ...d.rm.map(p => `- xoá ${p}`)].join('\n')); return 0; }
  fs.mkdirSync(OUT, { recursive: true });
  const errs = [];
  for (const x of d.put) {
    try {
      execFileSync('node', ['scripts/ops/fetch-backup.mjs', x.kind, '--index', String(x.index), '--out', OUT], { stdio: ['ignore', 'inherit', 'inherit'] }); // tải từ Drive + kiểm sha256
      const f = path.join(OUT, x.name); py('put', repo, f, x.path); fs.rmSync(f, { force: true });
      man.hf.files[x.path] = { sha256: x.sha256, size: x.size, src: x.name, at: new Date().toISOString() }; saveJson(MAN, man);
      lines.push(`- ✓ ${x.path} ← ${x.name} (${(x.size / 1e6).toFixed(1)} MB)`);
    } catch (e) { errs.push(`${x.path}: ${String(e.message).slice(0, 160)}`); }
  }
  for (const p of d.rm) { try { py('rm', repo, p); delete man.hf.files[p]; lines.push(`- xoá ${p}`); } catch (e) { errs.push(`xoá ${p}: ${String(e.message).slice(0, 120)}`); } }
  if (d.put.length + d.rm.length && !errs.length) { try { py('squash', repo); lines.push('- gộp lịch sử (dung lượng = 1 ảnh chụp)'); } catch (e) { lines.push('- ⚠ gộp lịch sử lỗi: ' + String(e.message).slice(0, 120)); } }
  man.updated = new Date().toISOString(); saveJson(MAN, man); fs.rmSync(OUT, { recursive: true, force: true });
  const total = Object.values(man.hf.files).reduce((s, x) => s + (x.size || 0), 0);
  summary(`### offsite-hf → ${repo} (private)\n${lines.join('\n') || '- không có bản mới'}\n- tổng ${Object.keys(man.hf.files).length} file · ${(total / 1e9).toFixed(2)} GB${errs.length ? '\n- ✗ ' + errs.join('\n- ✗ ') : ''}`);
  if (errs.length) { await alert('backup_rel', false, 'Bản sao Hugging Face: ' + errs.join('; ').slice(0, 240)); return 1; }
  return 0;
}
if (process.argv[1] && process.argv[1].endsWith(path.join('ops', 'offsite-hf.mjs'))) main().then(c => process.exit(c)).catch(async e => { console.error('✗ offsite-hf: ' + e.message); await alert('backup_rel', false, 'Bản sao Hugging Face: ' + e.message); process.exit(1); });
