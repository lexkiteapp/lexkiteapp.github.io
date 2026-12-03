// Kiểm scripts/ops/backup-health.mjs (gác tuổi sổ sao lưu + diễn tập hằng tháng, docs/BACKUP.md §2): hàm thuần + workflow, không mạng.
//   node scripts/test/backup-health.mjs
import fs from 'fs';
import { staleness, STALE } from '../ops/backup-health.mjs';

let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
const now = Date.parse('2026-12-20T00:00:00Z'), ago = d => new Date(now - d * 864e5).toISOString();
const led = { 'infra/backups/code-bundle.json': { items: [{ at: ago(3) }] }, 'infra/backups/code-mirror.json': { items: [{ at: ago(0.2) }] }, 'infra/backups/d1-main.json': { items: [{ at: ago(1) }] },
  'infra/backups/releases.json': { updated: ago(5) }, 'infra/backups/media.json': { updated: ago(6) } };
ok(staleness(f => led[f], now).every(r => r.ok), 'mọi sổ trong hạn → xanh');
const old = { ...led, 'infra/backups/d1-main.json': { items: [{ at: ago(3) }] } }, r = staleness(f => old[f], now);
ok(r.filter(x => !x.ok).length === 1 && r.find(x => !x.ok).kind === 'backup_d1', 'D1 3 ngày (hạn 2) → đỏ đúng cờ backup_d1');
const miss = staleness(f => (f.endsWith('media.json') ? null : led[f]), now);
ok(!miss.find(x => x.file.endsWith('media.json')).ok, 'sổ media mất sau hạn ân hạn → đỏ');
ok(staleness(f => (f.endsWith('media.json') ? null : led[f]), Date.parse('2026-12-05T00:00:00Z')).find(x => x.file.endsWith('media.json')).ok, 'sổ media chưa có trong hạn ân hạn (workflow mới) → chưa báo');
ok(!staleness(f => (f.endsWith('d1-main.json') ? { items: [] } : led[f]), now).find(x => x.kind === 'backup_d1').ok, 'sổ rỗng → đỏ');
ok(STALE.every(s => ['backup_code', 'backup_d1', 'backup_rel'].includes(s.kind)), 'chỉ dùng cờ backup_* đã có (EXT_KINDS)');
ok(STALE.every(s => fs.existsSync(s.file) || s.grace), 'sổ chưa tồn tại phải có hạn ân hạn');
const backups = fs.readdirSync('infra/backups').filter(f => f.endsWith('.json'));
ok(backups.every(f => STALE.some(s => s.file === 'infra/backups/' + f)), 'mọi sổ infra/backups/*.json đều được gác tuổi');
const y = fs.readFileSync('.github/workflows/backup-health.yml', 'utf8');
ok(/cron: '50 7 \* \* \*'/.test(y) && /cron: '20 9 1 \* \*'/.test(y), 'backup-health.yml: hằng ngày (tuổi) + ngày 1 hằng tháng (diễn tập)');
ok(/backup-health\.mjs --drill/.test(y) && /d1-restore\.mjs --latest --api --drill/.test(y), 'backup-health.yml: diễn tập mã + media + bản phát hành + D1');
ok(/permissions: \{ contents: read \}/.test(y), 'backup-health.yml: chỉ đọc repo');
console.log(bad ? `✗ backup-health: ${bad}/${n} lỗi` : `✓ backup-health: ${n} kiểm tra`);
process.exit(bad ? 1 : 0);
