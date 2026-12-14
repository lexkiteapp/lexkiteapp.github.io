// Sao lưu mã nguồn GẦN THỜI GIAN THỰC ra ngoài GitHub (docs/BACKUP.md §Mã nguồn): bundle TĂNG DẦN của nhánh main tính từ bản đầy đủ hằng tuần
// (code-bundle.yml, sổ infra/backups/code-bundle.json) → Kho Drive 2 bản / 2 Drive. Mỗi bản là luỹ kế từ bản đầy đủ → khôi phục chỉ cần 2 file:
// bản đầy đủ mới nhất + bản tăng dần mới nhất (không phải nối chuỗi). Chạy sau mỗi lần đẩy main (giãn cách --min-gap phút) + hằng ngày.
//   node scripts/ops/code-mirror.mjs [--src <url|đường dẫn git>] [--out out/code-mirror] [--manifest infra/backups/code-mirror.json]
//        [--base-manifest infra/backups/code-bundle.json] [--keep 6] [--min-gap 60] [--force] [--no-upload]
// Diễn tập mỗi lượt: bundle verify trong bản clone (có commit gốc) + list-heads khớp main + tải LẠI bản sao Drive, kiểm sha256.
// Diễn tập ĐẦY ĐỦ (bản đầy đủ + bản tăng dần → repo trống → so main) chạy hằng tháng: backup-drill.yml. Không in token.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { arg, loadJson, saveJson, summary, stamp, sha256File, uploadTwoCopies, pruneOld, alert, downloadCopy, QUOTA, pausedStale } from './lib.mjs';

// gc/maintenance chạy nền sau fetch còn ghi vào objects/ lúc dọn thư mục (ENOTEMPTY) → tắt cho mọi lệnh git của script.
const git = (args, o = {}) => execFileSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...o }).trim();
const tryGit = args => { try { git(args); return true; } catch { return false; } };
export const DAY = 864e5;

/** Có cần chạy không (thuần): bỏ qua khi main chưa đổi so với bản tăng dần mới nhất, hoặc bản mới nhất còn trong khoảng giãn cách. */
export function shouldRun(last, { main, now = Date.now(), minGapMin = 60, force = false } = {}) {
  if (force || !last) return { run: true };
  if (main && last.main === main) return { run: false, why: `main ${main.slice(0, 7)} chưa đổi từ ${last.name}` };
  const age = (now - Date.parse(last.at)) / 6e4;
  if (age < minGapMin) return { run: false, why: `bản mới nhất mới ${age.toFixed(0)} phút (< ${minGapMin})` };
  return { run: true };
}

/** Lấy lịch sử main trong repo trần `dir` đủ sâu để chứa commit gốc `base` (nông theo ngày, sâu dần, cuối cùng unshallow). → true nếu có base. */
export function fetchUntilBase(src, dir, base, baseAt) {
  fs.rmSync(dir, { recursive: true, force: true });
  git(['init', '-q', '--bare', dir]);
  const since = d => new Date(Date.parse(baseAt || 0) - d * DAY).toISOString().slice(0, 10);
  const tries = baseAt ? [['--shallow-since=' + since(3)], ['--shallow-since=' + since(30)], []] : [[]];
  for (const extra of tries) {
    const unshallow = !extra.length && fs.existsSync(path.join(dir, 'shallow')) ? ['--unshallow'] : [];
    try { git(['-C', dir, 'fetch', '-q', ...extra, ...unshallow, src, '+refs/heads/main:refs/heads/main']); } catch (e) { if (!extra.length) throw e; continue; } // nông theo ngày có thể "no commits selected" → lấy sâu hơn
    if (tryGit(['-C', dir, 'cat-file', '-e', base + '^{commit}']) && tryGit(['-C', dir, 'merge-base', '--is-ancestor', base, 'refs/heads/main'])) return true;
  }
  return false;
}

/** Tạo bundle tăng dần main (^base) trong repo `dir`, verify + list-heads khớp. → { file, main, commits } hoặc ném lỗi. */
export function makeIncremental(dir, base, file) {
  const main = git(['-C', dir, 'rev-parse', 'refs/heads/main']);
  const commits = +git(['-C', dir, 'rev-list', '--count', `${base}..refs/heads/main`]);
  if (!commits) return { file: null, main, commits: 0 };
  git(['-C', dir, 'bundle', 'create', '-q', path.resolve(file), 'refs/heads/main', '^' + base]);
  git(['-C', dir, 'bundle', 'verify', '-q', path.resolve(file)]);
  const heads = git(['bundle', 'list-heads', path.resolve(file)]);
  if (!heads.split('\n').some(l => l.startsWith(main + ' ') && l.endsWith('refs/heads/main'))) throw new Error('list-heads không có main ' + main.slice(0, 7));
  return { file, main, commits };
}

/** Diễn tập khôi phục ĐẦY ĐỦ (thuần, cục bộ): bundle đầy đủ + bundle tăng dần → repo trống → main phải = `expect`. → mảng lỗi. */
export function restoreChain(full, inc, expect, work) {
  const d = path.join(work, 'chain'), bad = [];
  fs.rmSync(d, { recursive: true, force: true }); git(['init', '-q', '--bare', d]);
  try {
    git(['-C', d, 'fetch', '-q', path.resolve(full), '+refs/heads/main:refs/heads/main']);
    if (inc) git(['-C', d, 'fetch', '-q', path.resolve(inc), '+refs/heads/main:refs/heads/main']);
    const got = git(['-C', d, 'rev-parse', 'refs/heads/main']);
    if (expect && got !== expect) bad.push(`main sau khôi phục ${got.slice(0, 7)} ≠ ${expect.slice(0, 7)}`);
    git(['-C', d, 'fsck', '--connectivity-only', '--no-dangling']);
  } catch (e) { bad.push('khôi phục chuỗi lỗi: ' + String(e.stderr || e.message).slice(0, 200)); }
  fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  return bad;
}

/** Cờ backup_code = "sao lưu mã nguồn khoẻ": chỉ gỡ khi bản đầy đủ còn mới (≤ 8 ngày, đã diễn tập ok) – không che lỗi của code-bundle. */
export const fullFresh = (baseMan, now = Date.now()) => { const b = (baseMan.items || [])[0]; return !!(b && b.drill === 'ok' && now - Date.parse(b.at) <= 8 * DAY); };

async function main() {
  const A = process.argv.slice(2), OUT = path.resolve(arg(A, 'out', 'out/code-mirror'));
  const MAN = path.resolve(arg(A, 'manifest', 'infra/backups/code-mirror.json')), BMAN = path.resolve(arg(A, 'base-manifest', 'infra/backups/code-bundle.json'));
  const SRC = arg(A, 'src', 'https://github.com/lexkiteapp/lexkiteapp.github.io.git'), KEEP = +arg(A, 'keep', 6), GAP = +arg(A, 'min-gap', 60);
  const man = loadJson(MAN, { version: 1, kind: 'code-mirror', repo: 'lexkiteapp/lexkiteapp.github.io', items: [] }), bman = loadJson(BMAN, { items: [] });
  const base = (bman.items || [])[0];
  const fail = async m => { await alert('backup_code', false, 'Sao lưu mã nguồn tăng dần: ' + m); summary('✗ code-mirror: ' + m); return 1; };
  if (!base || !base.main) return fail('chưa có bản đầy đủ trong ' + path.relative(process.cwd(), BMAN) + ' – chạy code-bundle.yml trước');
  const remoteMain = (() => { try { return git(['ls-remote', SRC, 'refs/heads/main']).split(/\s+/)[0]; } catch { return null; } })();
  const go = shouldRun(man.items[0], { main: remoteMain, minGapMin: GAP, force: A.includes('--force') });
  if (!go.run) { summary('✓ code-mirror: bỏ qua – ' + go.why); return 0; }
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  try {
    const dir = path.join(OUT, 'main.git');
    if (!fetchUntilBase(SRC, dir, base.main, base.at)) return fail(`main không chứa commit gốc ${base.main.slice(0, 7)} của ${base.name} (lịch sử bị viết lại?)`);
    const name = `lexkite-main-${stamp()}-${new Date().toISOString().slice(11, 16).replace(':', '')}.inc.bundle`;
    const r = makeIncremental(dir, base.main, path.join(OUT, name));
    if (!r.file) { summary(`✓ code-mirror: main = bản đầy đủ ${base.name} – không có gì mới`); return 0; }
    const sha = sha256File(r.file), size = fs.statSync(r.file).size;
    summary(`### code-mirror ${name}\n- ${r.commits} commit từ ${base.name} (${base.main.slice(0, 7)}) → main ${r.main.slice(0, 7)} · ${(size / 1e6).toFixed(1)} MB · sha256 ${sha.slice(0, 12)}…\n- ✓ bundle verify + list-heads khớp main`);
    if (A.includes('--no-upload')) return 0;
    const copies = await uploadTwoCopies(r.file, { name, folder: 'backups/code-inc', sha, assetId: 'backup:code-inc:' + r.main.slice(0, 12) });
    const back = path.join(OUT, 'from-drive.bundle'), c = copies[copies.length - 1], d = await downloadCopy(c.fileId, back);
    if (d.sha256 !== sha || d.size !== size) return fail(`tải lại bản sao Drive ${c.driveId} sai sha256`);
    man.items.unshift({ name, at: new Date().toISOString(), sha256: sha, size, base: base.main, baseName: base.name, main: r.main, commits: r.commits, copies, drill: 'ok' });
    const dropped = await pruneOld(man.items, KEEP); man.items = man.items.slice(0, KEEP); man.updated = man.items[0].at; saveJson(MAN, man);
    if (fullFresh(bman)) await alert('backup_code', true, 'ok');
    summary(`✓ code-mirror: ${copies.length} bản / ${new Set(copies.map(x => x.driveId)).size} Drive · tải lại khớp sha256 · giữ ${man.items.length} (bỏ ${dropped.length})`);
    return 0;
  } catch (e) {
    if (QUOTA.test(String(e.code))) { summary('⏸ code-mirror: cầu dao D1 (Kho Drive) – lượt sau tiếp'); const w = pausedStale('code-mirror', man.items[0] && man.items[0].at, 2); if (w) console.log(w); return 0; }
    return fail(String(e.stderr || e.message).slice(0, 240));
  } finally { fs.rmSync(OUT, { recursive: true, force: true }); }
}
if (process.argv[1] && process.argv[1].endsWith(path.join('ops', 'code-mirror.mjs'))) main().then(c => process.exit(c)).catch(async e => { console.error('✗ ' + e.message); await alert('backup_code', false, 'Sao lưu mã nguồn tăng dần: ' + e.message); process.exit(1); });
