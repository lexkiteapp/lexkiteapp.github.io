// Kiểm scripts/ops/backup-health.mjs (gác tuổi sổ sao lưu + diễn tập hằng tháng, docs/BACKUP.md §2): hàm thuần + workflow, không mạng.
//   node scripts/test/backup-health.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { staleness, STALE, healPlan, heal } from '../ops/backup-health.mjs';
import { pausedStale } from '../ops/lib.mjs';

let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
const now = Date.parse('2026-12-20T00:00:00Z'), ago = d => new Date(now - d * 864e5).toISOString();
const led = { 'infra/backups/code-bundle.json': { items: [{ at: ago(3) }] }, 'infra/backups/code-mirror.json': { items: [{ at: ago(0.2) }] }, 'infra/backups/d1-main.json': { items: [{ at: ago(1) }] },
  'infra/backups/releases.json': { updated: ago(5) }, 'infra/backups/media.json': { updated: ago(6) }, 'infra/backups/offsite.json': { updated: ago(1) } };
led['infra/backups/code-mirror.json'].gitlab = { at: ago(0.1) };
ok(staleness(f => led[f], now).every(r => r.ok), 'mọi sổ trong hạn → xanh');
const old = { ...led, 'infra/backups/d1-main.json': { items: [{ at: ago(3) }] } }, r = staleness(f => old[f], now);
ok(r.filter(x => !x.ok).length === 1 && r.find(x => !x.ok).kind === 'backup_d1', 'D1 3 ngày (hạn 2) → đỏ đúng cờ backup_d1');
const miss = staleness(f => (f.endsWith('media.json') ? null : led[f]), now);
ok(!miss.find(x => x.file.endsWith('media.json')).ok, 'sổ media mất sau hạn ân hạn → đỏ');
ok(staleness(f => (f.endsWith('media.json') ? null : led[f]), Date.parse('2026-12-05T00:00:00Z')).find(x => x.file.endsWith('media.json')).ok, 'sổ media chưa có trong hạn ân hạn (workflow mới) → chưa báo');
ok(!staleness(f => (f.endsWith('d1-main.json') ? { items: [] } : led[f]), now).find(x => x.kind === 'backup_d1').ok, 'sổ rỗng → đỏ');
ok(STALE.every(s => ['backup_code', 'backup_d1', 'backup_rel'].includes(s.kind)), 'chỉ dùng cờ backup_* đã có (EXT_KINDS)');
ok(STALE.every(s => fs.existsSync(s.file) || s.grace), 'sổ chưa tồn tại phải có hạn ân hạn');
{ const gl = { ...led, 'infra/backups/code-mirror.json': { items: [{ at: ago(0.2) }], gitlab: { at: ago(2) } } };
  ok(staleness(f => gl[f], now).filter(x => !x.ok).map(x => x.label).join() === 'Gương GitLab private (mỗi lần main đổi)', 'gương GitLab trễ 2 ngày (hạn 1) → đỏ, riêng dòng GitLab'); }
ok(pausedStale('x', ago(3), 8, now) === '' && pausedStale('x', ago(9), 8, now).startsWith('::error') && pausedStale('x', undefined, 8, now).startsWith('::error'), 'pausedStale: trong hạn → im; quá tuổi/chưa có → ::error::');
const backups = fs.readdirSync('infra/backups').filter(f => f.endsWith('.json'));
ok(backups.every(f => STALE.some(s => s.file === 'infra/backups/' + f)), 'mọi sổ infra/backups/*.json đều được gác tuổi');
const y = fs.readFileSync('.github/workflows/backup-health.yml', 'utf8');
ok(/cron: '50 7 \* \* \*'/.test(y) && /cron: '20 9 1 \* \*'/.test(y), 'backup-health.yml: hằng ngày (tuổi) + ngày 1 hằng tháng (diễn tập)');
ok(/backup-health\.mjs --drill/.test(y) && /d1-restore\.mjs --latest --api --drill/.test(y), 'backup-health.yml: diễn tập mã + media + bản phát hành + D1');
ok(/permissions: \{ contents: read, actions: write \}/.test(y) && !/contents: write/.test(y), 'backup-health.yml: repo chỉ đọc (contents: read); actions: write chỉ để --heal dispatch');
// sao lưu file riêng tư (ACCOUNTS.local.md) – mã hoá/giải mã khứ hồi với khoá giả, sai AAD/khoá → lỗi
{
  const { seal, open } = await import('../ops/private-backup.mjs'), k = Buffer.alloc(32, 7), body = Buffer.from('| dịch vụ | email |\n'.repeat(50));
  const env = seal(body, 'ACCOUNTS.local.md', k);
  ok(open(env, k).equals(body) && !env.ct.includes(body.toString('base64').slice(0, 20)), 'private-backup: khứ hồi đúng, bản mã không lộ nội dung');
  let threw = 0; try { open({ ...env, name: 'khac.md' }, k); } catch { threw++; } try { open(env, Buffer.alloc(32, 8)); } catch { threw++; }
  ok(threw === 2, 'private-backup: sai tên (AAD) hoặc sai khoá → không giải mã được');
  ok(fs.readFileSync('.gitignore', 'utf8').split('\n').some(l => l.trim() === '*.local.md'), '*.local.md bị .gitignore (sổ tài khoản không vào repo)');
}
// bản sao thứ ba Hugging Face (offsite-hf): kế hoạch đường dẫn cố định + chỉ tải phần đổi + xoá phần thừa
{
  const { plan, diff } = await import('../ops/offsite-hf.mjs'), items = plan();
  ok(items.some(x => x.path === 'd1/lexkite-d1-main.bak.ndjson' && /\.bak\.ndjson$/.test(x.name)), 'offsite-hf: D1 chép NGUYÊN bản mã (.bak.ndjson mã hoá trong Worker)');
  ok(new Set(items.map(x => x.path)).size === items.length, 'offsite-hf: đường dẫn không trùng');
  // asset tải đè cùng tên (ota-manifest/latest.json): bản mới giữ đường dẫn cố định, bản cũ không bị bỏ
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'offsite-'));
  fs.mkdirSync(path.join(tmp, 'infra/backups'), { recursive: true });
  const asset = (sha, updated) => ({ name: 'latest.json', sha256: sha.repeat(64), size: 1, updated });
  fs.writeFileSync(path.join(tmp, 'infra/backups/media.json'), JSON.stringify({ repos: {}, releases: { t: [asset('a', '2026-01-01T00:00:00Z'), asset('b', '2026-02-01T00:00:00Z')] } }));
  const dup = plan(tmp).map(x => `${x.index}:${x.path}`).join();
  ok(dup === '0:releases/gh/t/prev/aaaaaaaaaaaa/latest.json,1:releases/gh/t/latest.json', 'offsite-hf: asset cùng tên → đường dẫn riêng, giữ đủ');
  fs.rmSync(tmp, { recursive: true, force: true });
  const d = diff([{ path: 'a', sha256: '1' }, { path: 'b', sha256: '2' }], { a: { sha256: '1' }, b: { sha256: 'x' }, c: { sha256: '3' } });
  ok(d.put.map(x => x.path).join() === 'b' && d.rm.join() === 'c', 'offsite-hf: chỉ tải mục đổi sha, xoá mục không còn trong kế hoạch');
  const { originals } = await import('../ops/offsite-hf.mjs'), sha = 'a'.repeat(64);
  const o = originals([{ tag_name: 'city-s01-originals', draft: true, assets: [{ name: 'x.zip', size: 1, url: 'u', digest: 'sha256:' + sha }] }, { tag_name: 'khac', assets: [{ name: 'y' }] }]);
  ok(o.length === 1 && o[0].path === 'originals/city-s01-originals/x.zip' && o[0].sha256 === sha, 'offsite-hf: ảnh gốc trong release nháp vào kế hoạch kèm sha256');
  ok(diff([], { [o[0].path]: { sha256: sha } }).rm.length === 0, 'offsite-hf: không bao giờ xoá ảnh gốc trên HF');
  const y = fs.readFileSync('.github/workflows/offsite-sync.yml', 'utf8'), py = fs.readFileSync('scripts/ops/hf_put.py', 'utf8');
  ok(/private=True/.test(py) && /KHÔNG private/.test(py) && /super_squash_history/.test(py), 'hf_put.py: repo PRIVATE (dừng nếu không) + gộp lịch sử');
  ok(/except EntryNotFoundError:/.test(py), 'hf_put.py rm: file đã không còn = đã xoá (idempotent)');
  ok(/HF_TOKEN: '\$\{\{ secrets\.HF_TOKEN \}\}'/.test(y) && !/echo[^\n]*HF_TOKEN/.test(y), 'offsite-sync.yml: token chỉ qua secret, không in');
}
// Tự chữa (ROADMAP-17-12 #25): sổ quá hạn → dispatch đúng workflow sản xuất, không trùng, lỗi 1 file không chặn file khác
{
  ok(STALE.every(r => r.run && fs.existsSync('.github/workflows/' + r.run)), 'mọi luật STALE có run trỏ tới workflow tồn tại');
  const res = [{ ok: false, run: 'a.yml' }, { ok: false, run: 'a.yml' }, { ok: true, run: 'b.yml' }, { ok: false }, { ok: false, run: 'c.yml' }];
  ok(healPlan(res).join() === 'a.yml,c.yml', 'healPlan: chỉ sổ hỏng, bỏ trùng, bỏ mục không có run');
  const sent = [], api = { runs: async f => f === 'c.yml' ? [{ id: 9, status: 'queued', head_branch: 'main', created_at: new Date().toISOString() }] : [], dispatch: async (f, ref) => { if (f === 'x.yml') throw new Error('403'); sent.push(f + '@' + ref); return {}; } };
  const h = await heal(['a.yml', 'c.yml', 'x.yml', 'd.yml'], api);
  ok(sent.join() === 'a.yml@main,d.yml@main', 'heal: dispatch ref main, bỏ file đã có lượt chạy, lỗi x.yml không chặn d.yml');
  ok(h.length === 4 && h[1].sent === false && h[2].sent === false && /403/.test(h[2].why), 'heal: báo lý do từng file (trùng / lỗi)');
  const y = fs.readFileSync('.github/workflows/backup-health.yml', 'utf8');
  ok(/actions: write/.test(y) && /--stale --heal/.test(y) && /GITHUB_TOKEN: '\$\{\{ github\.token \}\}'/.test(y), 'backup-health.yml: --heal + actions: write + token qua env');
}
console.log(bad ? `✗ backup-health: ${bad}/${n} lỗi` : `✓ backup-health: ${n} kiểm tra`);
process.exit(bad ? 1 : 0);
