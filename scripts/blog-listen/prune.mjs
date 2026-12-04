// 🎧 Dọn Release "listen-*": xoá tệp của bài đã gỡ khỏi repo, hoặc bản thừa khi mốc đã trỏ sang Release khác (cùng tên → --clobber tự thay).
// Chạy ở job plan (concurrency "blog-listen" → không có lượt dựng nào song song). Bài còn .md mà chưa có mốc thì GIỮ (lượt sau dùng).
//   GH_TOKEN=… node scripts/blog-listen/prune.mjs <lang> [--dry]
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { REPO, release, releaseOfSrc, jsonPath } from './lib.mjs';
import { loadPosts } from '../lib/blog-content.mjs';
import { isMain } from '../lib/is-main.mjs';

/** assets = [{ id, name, rel }] ; slugs = Set bài còn trong repo ; srcRel(slug) = Release mà mốc đang trỏ (null = chưa có mốc). */
export function stale(assets, slugs, srcRel) {
  if (!slugs.size) return []; // không đọc được danh sách bài → không xoá gì
  return assets.filter(a => a.name.endsWith('.m4a')).filter(a => { const s = a.name.slice(0, -4), r = srcRel(s); return !slugs.has(s) || (r !== null && r !== a.rel); });
}

if (isMain(import.meta.url)) {
  const lang = process.argv[2], dry = process.argv.includes('--dry');
  const gh = a => execFileSync('gh', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  const assets = [];
  for (let n = 1; ; n++) {
    const rel = release(lang, n);
    let id; try { id = gh(['api', `repos/${REPO}/releases/tags/${rel}`, '--jq', '.id']).trim(); }
    catch (e) { if (/404|Not Found/.test(String(e.stderr))) break; throw e; }
    for (const l of gh(['api', '--paginate', `repos/${REPO}/releases/${id}/assets?per_page=100`, '--jq', '.[] | "\\(.id) \\(.size) \\(.name)"']).split('\n').filter(Boolean)) { const [aid, size, name] = l.split(' '); assets.push({ id: aid, size: +size, name, rel }); }
  }
  const slugs = new Set(loadPosts({ lang }).filter(p => p.lang === lang).map(p => p.slug));
  const srcRel = s => { try { return releaseOfSrc(JSON.parse(fs.readFileSync(jsonPath(lang, s), 'utf8')).src); } catch (e) { return null; } };
  const old = stale(assets, slugs, srcRel);
  for (const a of old) { console.log(`${dry ? '(thử) ' : ''}xoá ${a.rel}/${a.name}`); if (!dry) gh(['api', '-X', 'DELETE', `repos/${REPO}/releases/assets/${a.id}`]); }
  const msg = `🎧 Release ${lang}: ${assets.length - old.length} tệp · ${(assets.reduce((s, a) => s + a.size, 0) / 1e6).toFixed(0)} MB · dọn ${old.length}`;
  console.log(msg); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, msg + '\n');
}
