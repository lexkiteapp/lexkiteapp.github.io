// Kiểm scripts/ops/media-archive.mjs (bản thứ hai ngoài GitHub cho kho media + GitHub Releases, docs/BACKUP.md): hàm thuần + sổ/khôi phục, không mạng.
//   node scripts/test/media-archive.mjs
import fs from 'fs';
import { mediaRepos, needRepo, pickReleases, relFresh, RELEASES } from '../ops/media-archive.mjs';
import { itemsOf, mediaKinds } from '../ops/fetch-backup.mjs';

let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
const cfg = JSON.parse(fs.readFileSync('infra/media-repos.json', 'utf8')), repos = mediaRepos(cfg);
ok(repos.length >= 3 && repos.every(r => r.state !== 'planned'), 'mọi kho media open/full được sao lưu, bỏ kho planned (chưa có repo)');
ok(['m1', 'm2', 'm4'].every(id => repos.some(r => r.id === id)), 'có m1 (ảnh), m2 (âm thanh), m4 (ảnh vocab)');
ok(needRepo([], 'a') && needRepo([{ head: 'a' }], 'b') && !needRepo([{ head: 'a' }], 'a') && needRepo([{ head: 'a' }], 'a', true), 'needRepo: chỉ bundle lại khi main đổi (hoặc --force)');

const R = (tag, days, extra = {}) => ({ tag_name: tag, created_at: new Date(Date.UTC(2026, 11, 3) - days * 864e5).toISOString(), assets: [], draft: false, ...extra });
const rels = [R('ota-1.4.0', 1), R('ota-1.3.9', 5), R('ota-1.3.8', 9), R('ota-1.3.7', 20), R('ota-manifest', 0), R('pron-model-a-20261101-0100', 30), R('pron-model-s-20261120-0100', 10),
  R('vimg-masters', 3), R('social-vi', 4), R('wv-news_x', 2), R('android-latest', 1), R('pron-distill-data', 40), R('ota-9.9.9', 0, { draft: true })];
const tags = pickReleases(rels).map(x => x.release.tag_name);
ok(['ota-1.4.0', 'ota-1.3.9'].every(t => tags.includes(t)) && !tags.includes('ota-1.3.8'), 'ota-*: giữ 2 bản mới nhất (đang phát + bản trước)');
ok(tags.includes('ota-manifest') && tags.filter(t => t === 'ota-manifest').length === 1, 'ota-manifest giữ đúng 1 lần (không lẫn quy tắc ota-)');
ok(tags.includes('pron-model-a-20261101-0100') && tags.includes('pron-model-s-20261120-0100') && tags.includes('vimg-masters') && tags.includes('social-vi'), 'pron-model-* + vimg-masters + social-*: giữ mọi release');
ok(!tags.some(t => /^(wv-|android-latest|pron-distill)/.test(t)) && !tags.includes('ota-9.9.9'), 'bỏ release dựng lại được (wv-*, android-latest, pron-distill-*) + bản nháp');
ok(RELEASES.every(r => typeof r.prefix === 'string' && r.keep >= 0), 'RELEASES hợp lệ');
const now = Date.parse('2026-12-03T00:00:00Z');
ok(relFresh({ updated: '2026-11-30T00:00:00Z' }, now) && !relFresh({ updated: '2026-11-20T00:00:00Z' }, now) && !relFresh({}, now), 'relFresh: chỉ gỡ cờ chung khi sổ release-archive ≤ 8 ngày');

// fetch-backup đọc sổ media (thư mục tạm)
const T = fs.mkdtempSync('/tmp/lk-media-'.replace('/tmp', process.env.TMPDIR || '/tmp'));
try {
  fs.mkdirSync(T + '/infra/backups', { recursive: true });
  fs.writeFileSync(T + '/infra/backups/media.json', JSON.stringify({ repos: { m2: [{ name: 'lexkite-media-2-20261203.bundle' }] }, releases: { 'ota-1.4.0': [{ name: 'bundle.zip' }] } }));
  ok(itemsOf('media-m2', T)[0].name === 'lexkite-media-2-20261203.bundle', 'fetch-backup media-m2 → bundle kho media');
  ok(itemsOf('gh-ota-1.4.0', T)[0].name === 'bundle.zip', 'fetch-backup gh-<tag> → asset Release');
  ok(mediaKinds(T).join() === 'media-m2,gh-ota-1.4.0', 'fetch-backup --list có loại media/gh');
} finally { fs.rmSync(T, { recursive: true, force: true }); }

const y = fs.readFileSync('.github/workflows/media-archive.yml', 'utf8');
ok(/lease\.mjs acquire media-archive/.test(y) && /ledger-push\.mjs infra\/backups\/media\.json/.test(y), 'media-archive.yml: thuê drive_pool + đẩy sổ qua ledger-push');
ok(!/r2|R2_/.test(y), 'media-archive.yml: không ghi R2 (đóng băng $0)');
console.log(bad ? `✗ media-archive: ${bad}/${n} lỗi` : `✓ media-archive: ${n} kiểm tra`);
process.exit(bad ? 1 : 0);
