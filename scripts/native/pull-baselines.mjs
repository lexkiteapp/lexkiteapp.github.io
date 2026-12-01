#!/usr/bin/env node
// Ảnh chuẩn snapshot native ở kho ngoài (docs/STORAGE.md §Snapshot native) – KHÔNG nằm trong cây repo chính (size-guard).
// Dùng:  node scripts/native/pull-baselines.mjs            tải đúng sha ghim ở native/snapshots.lock.json vào đường dẫn cũ (bỏ qua nếu đã khớp)
//        node scripts/native/pull-baselines.mjs --check    chỉ kiểm thư mục cục bộ khớp lock (không mạng)
//        node scripts/native/pull-baselines.mjs --push     đẩy thư mục cục bộ (sau khi ghi ảnh mới / tải artifact) lên kho ngoài, cập nhật lock (cần SNAPSHOTS_TOKEN hoặc `gh auth token`)
import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LOCK = path.join(ROOT, 'native/snapshots.lock.json');
const MAP = { ios: 'native/ios/LexkiteKit/Tests/LKSnapshotTests/__Snapshots__', android: 'native/android/app/src/test/snapshots' };
const argv = process.argv.slice(2), has = f => argv.includes(f);
const walk = (d, b = d) => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), b) : e.name.endsWith('.png') ? [path.relative(b, path.join(d, e.name)).split(path.sep).join('/')] : []);
// dấu vân tay: sha256 của các dòng "<nền>/<đường dẫn>\t<sha256 tệp>" đã sắp xếp
function fingerprint(bases) {
  const lines = []; for (const [k, dir] of Object.entries(bases)) for (const f of walk(dir)) lines.push(`${k}/${f}\t${crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex')}`);
  lines.sort(); return { count: lines.length, sha256: crypto.createHash('sha256').update(lines.join('\n')).digest('hex') };
}
const local = () => fingerprint(Object.fromEntries(Object.entries(MAP).map(([k, v]) => [k, path.join(ROOT, v)])));
const lock = JSON.parse(fs.readFileSync(LOCK, 'utf8'));
const git = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
const token = () => process.env.SNAPSHOTS_TOKEN || process.env.GITHUB_TOKEN || (() => { try { return execFileSync('gh', ['auth', 'token', '--user', 'lexkiteapp'], { encoding: 'utf8' }).trim(); } catch { return ''; } })();
const auth = () => { const t = token(); return t ? ['-c', `http.extraHeader=Authorization: Basic ${Buffer.from('x-access-token:' + t).toString('base64')}`] : []; };
const url = `https://github.com/${lock.repo}.git`;

if (has('--check')) { const f = local(); const ok = f.count === lock.count && f.sha256 === lock.sha256; console.log(`${ok ? 'OK' : 'LỆCH'}: cục bộ ${f.count} ảnh, lock ${lock.count} (${lock.commit.slice(0, 8)})`); process.exit(ok ? 0 : 1); }

if (has('--push')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-snap-')); git(tmp, 'init', '-q', '-b', 'main'); git(tmp, 'remote', 'add', 'o', url);
  git(tmp, ...auth(), 'fetch', '-q', '--depth', '1', 'o', 'main'); git(tmp, 'checkout', '-q', '-B', 'main', 'FETCH_HEAD');
  for (const [k, v] of Object.entries(MAP)) { fs.rmSync(path.join(tmp, k), { recursive: true, force: true }); fs.cpSync(path.join(ROOT, v), path.join(tmp, k), { recursive: true }); }
  git(tmp, 'add', '-A'); const st = git(tmp, 'status', '--short'); if (!st.trim()) { console.log('Không có ảnh đổi.'); process.exit(0); }
  // lô ≤ ~18 MB mỗi commit/đẩy
  const files = st.split('\n').filter(Boolean).map(l => l.slice(3)); git(tmp, 'reset', '-q'); let n = 0, sz = 0, batch = [];
  const flush = () => { if (!batch.length) return; git(tmp, 'add', '--', ...batch); git(tmp, '-c', 'user.name=lexkite-bot', '-c', 'user.email=bot@lexkite.com', 'commit', '-qm', `snapshots ${new Date().toISOString().slice(0, 10)} lô ${++n}`); git(tmp, ...auth(), 'push', '-q', 'o', 'HEAD:refs/heads/main'); batch = []; sz = 0; };
  for (const f of files) { const p = path.join(tmp, f); const s = fs.existsSync(p) ? fs.statSync(p).size : 0; if (sz + s > 18e6) flush(); batch.push(f); sz += s; } flush();
  const f = local(); fs.writeFileSync(LOCK, JSON.stringify({ ...lock, commit: git(tmp, 'rev-parse', 'HEAD').trim(), count: f.count, sha256: f.sha256 }, null, 2) + '\n');
  console.log(`Đã đẩy ${files.length} thay đổi; lock cập nhật → commit & push native/snapshots.lock.json trong PR.`); process.exit(0);
}

// mặc định: tải
const cur = local(); if (cur.count === lock.count && cur.sha256 === lock.sha256) { console.log(`snapshots: đã khớp lock (${cur.count} ảnh)`); process.exit(0); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-snap-')); git(tmp, 'init', '-q'); git(tmp, 'remote', 'add', 'o', url);
git(tmp, ...auth(), 'fetch', '-q', '--depth', '1', 'o', lock.commit); git(tmp, 'checkout', '-q', 'FETCH_HEAD');
for (const [k, v] of Object.entries(MAP)) {
  const src = path.join(tmp, k), dst = path.join(ROOT, v);
  // ảnh chuẩn đã ghim thắng ảnh cục bộ trùng tên; ảnh cục bộ mới (chưa ghim, vừa ghi) được giữ để CI so/ghi tiếp
  fs.mkdirSync(dst, { recursive: true }); for (const f of walk(src)) { fs.mkdirSync(path.dirname(path.join(dst, f)), { recursive: true }); fs.copyFileSync(path.join(src, f), path.join(dst, f)); }
}
fs.rmSync(tmp, { recursive: true, force: true });
const after = local(); if (after.count !== lock.count || after.sha256 !== lock.sha256) { console.error(`snapshots: sau tải ${after.count} ảnh ≠ lock ${lock.count} (còn ảnh cục bộ thừa hoặc kho đổi)`); process.exit(1); }
console.log(`snapshots: tải ${after.count} ảnh @ ${lock.commit.slice(0, 8)}`);
