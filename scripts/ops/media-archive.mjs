// Bản thứ hai ngoài GitHub cho MEDIA (docs/BACKUP.md §1): R2 đang đóng băng ($0) nên âm thanh/ảnh chỉ còn 1 bản trên GitHub Pages.
//  1) Kho media (infra/media-repos.json, state open|full): git bundle ĐẦY ĐỦ → Kho Drive 2 bản / 2 Drive khi nhánh main đổi; diễn tập mỗi lượt
//     (verify + fetch mọi ref + fsck + clone main) và tải LẠI bản sao Drive kiểm sha256. Sổ: infra/backups/media.json › repos.<id>.
//     Sổ ghi kèm tree sha + số file của main = sổ checksum (git băm từng file; bundle khôi phục → `git ls-tree` khớp tree là đủ).
//  2) GitHub Releases KHÔNG dựng lại được (RELEASES dưới đây): từng asset → Drive 2 bản + sha256, sổ media.json › releases.<tag>.
//   node scripts/ops/media-archive.mjs [--only m1,m2,rel] [--manifest infra/backups/media.json] [--out out/media-archive] [--keep 1] [--force] [--dry-run]
// Khôi phục: node scripts/ops/fetch-backup.mjs media-m2 | gh-ota-1.4.0 … (docs/BACKUP.md §6). Không in token.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { arg, loadJson, saveJson, summary, sha256File, uploadTwoCopies, pruneOld, alert, downloadCopy, QUOTA } from './lib.mjs';
import { ghFetch, fetchRetry } from '../lib/retry5xx.mjs';
import { refMap, drill } from './code-bundle.mjs';

/** Release cần bản thứ hai: tiền tố tag → số release mới nhất giữ (0 = mọi release). Loại bỏ có lý do ở docs/BACKUP.md (wv-* dựng lại từ công thức, android-latest = build lại, pron-distill-* dữ liệu huấn luyện sinh lại). */
export const RELEASES = [
  { prefix: 'ota-manifest', keep: 1 }, { prefix: 'ota-', keep: 2, not: 'ota-manifest' },   // OTA ký bằng OTA_SIGNING_KEY: giữ bản đang phát + bản trước để quay lại
  { prefix: 'pron-model-', keep: 0 }, { prefix: 'vimg-masters', keep: 0 }, { prefix: 'social-', keep: 0 },
];
const git = (args, o = {}) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...o }).trim();

/** Kho media cần sao lưu (thuần): state open|full (planned chưa có repo). */
export const mediaRepos = cfg => (cfg.repos || []).filter(r => r.state === 'open' || r.state === 'full');
/** Có cần bundle lại không (thuần): main đổi so với bản mới nhất trong sổ. */
export const needRepo = (items, head, force = false) => force || !items || !items.length || items[0].head !== head;
/** Chọn release theo RELEASES (thuần): releases mới → cũ (created_at). → [{ rule, release }]. */
export function pickReleases(releases, rules = RELEASES) {
  const out = [];
  for (const r of rules) {
    const hit = releases.filter(x => x.tag_name.startsWith(r.prefix) && (!r.not || !x.tag_name.startsWith(r.not)) && !x.draft)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    for (const rel of r.keep ? hit.slice(0, r.keep) : hit) out.push({ rule: r, release: rel });
  }
  return out;
}

/** Sổ bản phát hành (release-archive) còn mới ≤ 8 ngày (thuần) – điều kiện để media-archive được GỠ cờ chung backup_rel. */
export const relFresh = (m, now = Date.now()) => !!(m && m.updated && now - Date.parse(m.updated) <= 8 * 864e5);

async function backupRepo(r, man, OUT, o) {
  const src = `https://github.com/${r.repo}.git`, list = man.repos[r.id] || (man.repos[r.id] = []);
  const head = git(['ls-remote', src, 'refs/heads/main']).split(/\s+/)[0];
  if (!needRepo(list, head, o.force)) return `- ${r.id}: main ${head.slice(0, 7)} chưa đổi (${list[0].name})`;
  if (o.dry) return `- (thử) ${r.id}: sẽ bundle main ${head.slice(0, 7)}`;
  const dir = path.join(OUT, r.id), mirror = path.join(dir, 'mirror.git'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  try {
    git(['clone', '-q', '--mirror', src, mirror], { stdio: ['ignore', 'pipe', 'inherit'] });
    const refs = refMap(mirror), main = refs['refs/heads/main'];
    const tree = git(['-C', mirror, 'rev-parse', 'refs/heads/main^{tree}']), files = +git(['-C', mirror, 'ls-tree', '-r', '--name-only', 'refs/heads/main']).split('\n').filter(Boolean).length;
    const name = `${r.repo.split('/')[1]}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.bundle`, file = path.join(dir, name);
    git(['-C', mirror, 'bundle', 'create', '-q', file, '--branches', '--tags']); git(['-C', mirror, 'bundle', 'verify', '-q', file]);
    fs.rmSync(mirror, { recursive: true, force: true });
    const bad = drill(file, refs, dir); if (bad.length) throw new Error('diễn tập bundle lỗi – ' + bad.slice(0, 2).join('; '));
    const sha = sha256File(file), size = fs.statSync(file).size;
    const copies = await uploadTwoCopies(file, { name, folder: 'backups/media/' + r.id, sha, assetId: `backup:media:${r.id}:${main.slice(0, 12)}` });
    const back = path.join(dir, 'from-drive.bundle'), c = copies[copies.length - 1], d = await downloadCopy(c.fileId, back);
    if (d.sha256 !== sha || d.size !== size) throw new Error(`tải lại bản sao Drive ${c.driveId} sai sha256`);
    list.unshift({ name, repo: r.repo, at: new Date().toISOString(), head: main, tree, files, sha256: sha, size, copies, drill: 'ok' });
    const dropped = await pruneOld(list, o.keep); man.repos[r.id] = list.slice(0, o.keep);
    return `- ✓ ${r.id} ${r.repo}: ${files} file · ${(size / 1e6).toFixed(0)} MB · main ${main.slice(0, 7)} · ${copies.length} bản · tải lại khớp${dropped.length ? ` · bỏ ${dropped.length} bản cũ` : ''}`;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

async function backupReleases(man, OUT, o) {
  const REPO = process.env.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io', TOK = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
  if (!TOK) throw new Error('thiếu GITHUB_TOKEN');
  const H = { Authorization: 'Bearer ' + TOK, 'User-Agent': 'lexkite-media-archive', Accept: 'application/vnd.github+json' }, rels = [];
  for (let p = 1; p <= 10; p++) { const page = await (await ghFetch(`https://api.github.com/repos/${REPO}/releases?per_page=100&page=${p}`, { headers: H })).json(); if (!Array.isArray(page)) throw new Error('GitHub API releases: ' + (page.message || 'lỗi')); rels.push(...page); if (page.length < 100) break; }
  const picked = pickReleases(rels), lines = [], keepTags = new Set(picked.map(x => x.release.tag_name));
  for (const { release } of picked) {
    const list = man.releases[release.tag_name] || (man.releases[release.tag_name] = []), have = new Map(list.map(x => [x.id, x]));
    for (const a of release.assets) {
      const old = have.get(a.id); if (old && old.size === a.size && old.updated === a.updated_at && !o.force) continue;
      if (o.dry) { lines.push(`- (thử) ${release.tag_name}/${a.name} (${(a.size / 1e6).toFixed(1)} MB)`); continue; }
      const dir = path.join(OUT, 'rel'), f = path.join(dir, a.name); fs.mkdirSync(dir, { recursive: true });
      const res = await fetchRetry(a.url, { headers: { ...H, Accept: 'application/octet-stream' } }); if (!res.ok) throw new Error(`tải ${a.name}: HTTP ${res.status}`);
      fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
      const sha = sha256File(f), size = fs.statSync(f).size; if (size !== a.size) throw new Error(`${a.name}: ${size} ≠ ${a.size} byte`);
      const copies = await uploadTwoCopies(f, { name: `${release.tag_name}__${a.name}`, folder: 'releases/gh/' + release.tag_name.replace(/[^A-Za-z0-9._-]/g, '_'), sha, assetId: `release:gh:${a.id}` });
      fs.rmSync(f, { force: true });
      man.releases[release.tag_name] = [{ id: a.id, name: a.name, tag: release.tag_name, at: new Date().toISOString(), updated: a.updated_at, sha256: sha, size, copies }, ...(man.releases[release.tag_name] || []).filter(x => x.id !== a.id)];
      lines.push(`- ✓ ${release.tag_name}/${a.name} ${(size / 1e6).toFixed(1)} MB sha256 ${sha.slice(0, 12)}…`);
    }
  }
  // release đã rơi khỏi danh sách giữ (vd ota cũ hơn 3 bản) → retire bản Drive (thùng rác), bỏ khỏi sổ
  for (const tag of Object.keys(man.releases)) if (!keepTags.has(tag) && !o.dry) { await pruneOld(man.releases[tag], 0); delete man.releases[tag]; lines.push(`- ${tag}: release ra khỏi danh sách giữ – retire bản Drive`); }
  return lines;
}

async function main() {
  const A = process.argv.slice(2), MAN = path.resolve(arg(A, 'manifest', 'infra/backups/media.json')), OUT = path.resolve(arg(A, 'out', 'out/media-archive'));
  const only = arg(A, 'only', '') ? new Set(arg(A, 'only').split(',')) : null, o = { force: A.includes('--force'), dry: A.includes('--dry-run'), keep: +arg(A, 'keep', 1) };
  const man = loadJson(MAN, { version: 1, kind: 'media', repos: {}, releases: {} }); man.repos ||= {}; man.releases ||= {};
  const lines = [], errs = [];
  for (const r of mediaRepos(loadJson('infra/media-repos.json', { repos: [] })).filter(x => !only || only.has(x.id))) {
    try { lines.push(await backupRepo(r, man, OUT, o)); if (!o.dry) saveJson(MAN, { ...man, updated: new Date().toISOString() }); }
    catch (e) { if (QUOTA.test(String(e.code))) { lines.push('- ⏸ cầu dao D1 (Kho Drive): dừng, lượt sau tiếp'); break; } errs.push(`${r.id}: ${String(e.stderr || e.message).slice(0, 200)}`); }
  }
  if (!only || only.has('rel')) {
    try { lines.push(...(await backupReleases(man, OUT, o))); }
    catch (e) { if (QUOTA.test(String(e.code))) lines.push('- ⏸ cầu dao D1 (Kho Drive): dừng, lượt sau tiếp'); else errs.push('releases: ' + String(e.message).slice(0, 200)); }
  }
  if (!o.dry) { man.updated = new Date().toISOString(); saveJson(MAN, man); }
  fs.rmSync(OUT, { recursive: true, force: true });
  summary('### media-archive\n' + (lines.join('\n') || '- không có gì mới') + (errs.length ? '\n- ✗ ' + errs.join('\n- ✗ ') : ''));
  if (errs.length) { await alert('backup_rel', false, 'Sao lưu media: ' + errs.join('; ').slice(0, 240)); return 1; }
  if (!o.dry && relFresh(loadJson('infra/backups/releases.json', {}))) await alert('backup_rel', true, 'ok'); // cờ chung với release-archive: chỉ gỡ khi sổ bản phát hành cũng còn mới
  return 0;
}
if (process.argv[1] && process.argv[1].endsWith(path.join('ops', 'media-archive.mjs'))) main().then(c => process.exit(c)).catch(async e => { console.error('✗ ' + e.message); await alert('backup_rel', false, 'media-archive: ' + e.message); process.exit(1); });
