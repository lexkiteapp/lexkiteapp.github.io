// 🎧 Chia việc dựng tiếng: bài ĐÃ ĐĂNG (publishAt ≤ giờ chạy) mà chưa có tiếng hoặc chữ đã đổi (băm) → chia shard theo runner rảnh.
//   BLOG_OUT=dist GITHUB_TOKEN=… node scripts/blog-listen/plan.mjs [lang] [slug,slug…]  → ghi shards/release/left vào $GITHUB_OUTPUT
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { loadPosts, isLive, publishTime } from '../lib/blog-content.mjs';
import { VOICE, ENGINE, voiceOf, textHash, jsonPath, release, RELEASE_CAP, REPO } from './lib.mjs';
import { blocksOfHtml } from './render.mjs';
import { busyJobs, TOTAL } from '../ci/shards.mjs';
import { isMain } from '../lib/is-main.mjs';

export const MAX_SHARDS = 8, KEEP_FREE = 16, PER_SHARD = 24; // luôn chừa ≥16 runner cho PR; 24 bài × ~5 phút ≈ trong ngân sách 1 shard
export const shardsFor = (left, busy) => (left ? Math.max(1, Math.min(MAX_SHARDS, Math.ceil(left / 4), TOTAL - KEEP_FREE - busy)) : 0);
/** Chia vòng tròn (bài mới nhất làm trước), tối đa PER_SHARD bài/shard – phần dư để lượt sau. */
export function split(slugs, n) {
  const take = slugs.slice(0, n * PER_SHARD);
  return Array.from({ length: n }, (_, i) => ({ shard: i, slugs: take.filter((_, j) => j % n === i).join(',') })).filter(s => s.slugs);
}
/** Slug cần dựng, mới đăng trước. */
export function pending(lang, dist, { now = Date.now(), posts = loadPosts({ lang }), read = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } } } = {}) {
  return posts.filter(p => p.lang === lang && isLive(p, now)).sort((a, b) => publishTime(b) - publishTime(a)).filter(p => {
    const html = read(path.join(dist, lang, 'blog', p.slug, 'index.html')); if (!html) return false;
    let old = {}; try { old = JSON.parse(read(jsonPath(lang, p.slug))); } catch (e) { /* chưa có */ }
    return old?.h !== textHash(lang, blocksOfHtml(html).map(b => b.text));
  }).map(p => p.slug);
}
/** Release còn chỗ (tạo nếu chưa có). */
function pickRelease(lang) {
  const gh = a => execFileSync('gh', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  for (let n = 1; ; n++) {
    const r = release(lang, n); let count = null;
    try { const id = gh(['api', `repos/${REPO}/releases/tags/${r}`, '--jq', '.id']).trim(); count = gh(['api', '--paginate', `repos/${REPO}/releases/${id}/assets?per_page=100`, '--jq', '.[].id']).split('\n').filter(Boolean).length; }
    catch (e) { if (!/404|Not Found/.test(String(e.stderr))) throw e; }
    if (count === null) { gh(['release', 'create', r, '--title', `Listen audio (${r.slice(7)})`, '--latest=false', '--notes', 'Tiếng "Nghe bài viết" của blog, dựng bởi .github/workflows/blog-listen.yml (Kokoro-82M / VieNeu v3 Turbo, Apache-2.0). Không sửa tay.']); return r; }
    if (count < RELEASE_CAP) return r;
  }
}

if (isMain(import.meta.url)) {
  // [lang,lang…] = hàng đợi (trống = mọi ngôn ngữ có giọng): làm ngôn ngữ đầu tiên còn việc, phần sau để lượt kế
  const queue = (process.argv[2] || '').split(',').filter(Boolean), only = (process.argv[3] || '').split(',').filter(Boolean);
  if (!queue.length) queue.push(...Object.keys(VOICE));
  const trial = process.env.TRIAL === 'true'; // chạy thử: cho ứng viên, 1 bài, không đụng Release
  const bad = queue.filter(l => !(trial ? voiceOf(l) : VOICE[l])); if (bad.length) { console.error(`::error::chưa có giọng cho "${bad}"`); process.exit(2); }
  let lang, todo = [];
  while (!todo.length && queue.length) { lang = queue.shift(); todo = pending(lang, process.env.BLOG_OUT || 'dist').filter(s => !only.length || only.includes(s)); }
  let busy = TOTAL; try { busy = await busyJobs(process.env.GITHUB_REPOSITORY || REPO, process.env.GITHUB_TOKEN); } catch (e) { console.error(`không đọc được số job (${e.message}) → 1 shard`); }
  if (trial) todo = todo.slice(0, 1);
  const shards = split(todo, shardsFor(todo.length, busy)), rel = shards.length && !trial ? pickRelease(lang) : '';
  const left = todo.length - shards.reduce((s, x) => s + x.slugs.split(',').length, 0);
  const msg = `### 🎧 ${lang}: ${todo.length} bài cần dựng · ${busy} job đang chạy → ${shards.length} shard${left ? ` · ${left} bài để lượt sau` : ''}`;
  console.log(msg);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, msg + '\n');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `lang=${lang}\nengine=${ENGINE[lang]}\nrest=${queue.join(',')}\nshards=${JSON.stringify(shards)}\nrelease=${rel}\ntodo=${todo.length}\n`);
}
