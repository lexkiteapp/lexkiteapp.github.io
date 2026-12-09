#!/usr/bin/env node
// Bản WEB của short bản tin (docs/VIDEO-SCALE-PLAN.md §10 "một clip – hai nơi dùng") – CHỈ chạy trên CI (.github/workflows/video-web.yml).
//   node scripts/video/web-rendition.mjs plan  <shorts-checkout>   → .webvid/dirs.txt (thư mục cần lấy từ lexkite-shorts) + .webvid/plan.json
//   node scripts/video/web-rendition.mjs build <shorts-checkout>   → ffmpeg 720×1280 H.264 CRF 23 +faststart (~2–3 MB), poster WebP,
//        phụ đề WebVTT TIẾNG ANH (mốc từng từ – video chỉ tiếng Anh, không phụ đề dịch: chủ 22/10), thẻ, câu đố tiếng Anh → .webvid/<bài>/
//   node scripts/video/web-rendition.mjs publish                   → GitHub Release 'wv-<bài>' của repo (GITHUB_TOKEN, không secret mới) – phục vụ qua media.lexkite.com/video/
//   node scripts/video/web-rendition.mjs verify                    → mọi src/poster/vtt_en vừa publish phải 200/206 + CORS qua CDN; thiếu/không CORS → đỏ,
//        CDN chưa phục vụ (429/5xx sau 3 lần) → hoãn mục (bỏ src khỏi meta, lượt sau làm lại) để trang không trỏ tới tài nguyên chưa kiểm
//   node scripts/video/web-rendition.mjs words                     → (sau scripts/video/caption_words_qa.py) words.json đạt cổng → content/video/web/captions/<bài>.words.json; không đạt → bỏ
//   node scripts/video/web-rendition.mjs manifest                  → web/data/videos.json (+ content/video/web/captions/<bài>.json cho trang /video/<slug>/)
// Chỉ clip bản tin, QA ≥ 90 và chủ đã duyệt (content/video/web/approved.json "approved") – hoặc mẫu thử ("test": ẩn trên production, chỉ hiện với ?vtest=1).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { fetchFromDrive } from './drive-fetch.mjs';
import { r2Config, r2Head, r2Put } from '../lib/media-store.mjs';
import { LANGS as PAGE_LANGS, MANIFEST, CAPTIONS_DIR, APPROVED, CDN, WORDS_QA, readJSON, sha, eligible, wordsOf, wordTokens, validateWords, wordsFailed, wordsPending, sentences, enCues, vtt, tagLesson, quizFor, titleOf, slugOf, templateOf, validateManifest, verifyAssets } from '../lib/video-web.mjs';

const [cmd, shortsDir = process.env.SHORTS_DIR || 'shorts-repo'] = process.argv.slice(2);
const W = '.webvid', NEWS = 'content/video/cine/news';
const REPO = process.env.GITHUB_REPOSITORY || 'lexkiteapp/lexkiteapp.github.io', GH = 'https://api.github.com/repos/' + REPO;
fs.mkdirSync(W, { recursive: true });
const TEXT = Object.fromEntries((readJSON(`${NEWS}/lines.json`, {}).lines || []).map(l => [l.id, l.text]));
const lessonOf = id => readJSON(`${NEWS}/${id}.json`);
const ff = args => execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

const LEDGER = readJSON(WORDS_QA, {}), revOf = it => sha(`${it.video}|${it.bytes}|${it.created}`, 8);
function pick() {
  const idx = readJSON(path.join(shortsDir, 'shorts/index.json'), { items: [] }), ap = readJSON(APPROVED, {});
  return eligible(idx.items, ap).filter(it => lessonOf(it.lesson) && !wordsFailed(LEDGER, it.lesson, revOf(it)));   // cổng timing từ đỏ (CU1) → không qua eligible()
}

// ---------- plan ----------
if (cmd === 'plan') {
  const el = pick(), man = readJSON(MANIFEST, { items: [] }), have = Object.fromEntries((man.items || []).map(x => [x.id, x]));
  const todo = el.filter(it => process.env.FORCE === '1' || !have[it.lesson] || have[it.lesson].rev !== sha(`${it.video}|${it.bytes}|${it.created}`, 8) || have[it.lesson].test !== it.test || !fs.existsSync(`${CAPTIONS_DIR}/${it.lesson}.json`) || wordsPending(LEDGER, it.lesson, revOf(it)));
  fs.writeFileSync(`${W}/plan.json`, JSON.stringify({ eligible: el.map(x => x.lesson), todo: todo.map(x => x.lesson) }, null, 1));
  fs.writeFileSync(`${W}/dirs.txt`, todo.map(it => '/' + path.dirname(it.video) + '/').join('\n') + (todo.length ? '\n' : ''));
  console.log(`eligible ${el.length} · todo ${todo.length}: ${todo.map(x => x.lesson).join(', ')}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `todo=${todo.length}\neligible=${el.length}\n`);
}

// ---------- build ----------
if (cmd === 'build') {
  const plan = readJSON(`${W}/plan.json`, { todo: [] }), all = pick(), todo = all.filter(it => plan.todo.includes(it.lesson));
  const LEX = readJSON('dist/lexicon.json', {});
  let GIDS = []; try { GIDS = (await import('../lib/seo-data.mjs')).loadGrammar().G.map(x => x.id); } catch { /* không có trang ngữ pháp → bỏ thẻ ngữ pháp */ }
  const pool = Object.entries(TEXT).filter(([k, v]) => /_2$/.test(k) && !/:|^Option|\?$/i.test(v)).map(([, v]) => v);   // câu đáp nhiễu: câu trần, không nhãn
  let built = 0;
  for (const it of todo) {
    const L = lessonOf(it.lesson), d = path.join(W, it.lesson), src = path.join(shortsDir, it.video);
    if (!fs.existsSync(src) && ((it.drive || {}).video || {}).fileId && !it.drive.video.retired) {   // recipe-first: master on the Drive pool, not in git
      try { await fetchFromDrive(it.drive.video.fileId, src, { sha: it.drive.video.sha256 }); } catch (e) { console.log(`::warning::${it.lesson}: Drive ${e.message}`); }
      if (it.cover && (it.drive.cover || {}).fileId) await fetchFromDrive(it.drive.cover.fileId, path.join(shortsDir, it.cover), { sha: it.drive.cover.sha256 }).catch(() => {});
    }
    if (!fs.existsSync(src)) { console.log(`::warning::${it.lesson}: thiếu master ${it.video}`); continue; }
    fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    // 720×1280 H.264 ~2–3 MB: CRF 23 có trần bitrate; quá 3,2 MB → CRF 26
    for (const crf of [23, 26]) {
      ff(['-i', src, '-vf', 'scale=720:1280:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.0', '-crf', String(crf),
        '-maxrate', '1100k', '-bufsize', '2200k', '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-ar', '48000', '-movflags', '+faststart', `${d}/v.mp4`]);
      if (fs.statSync(`${d}/v.mp4`).size <= 3.2e6) break;
    }
    const cover = it.cover && fs.existsSync(path.join(shortsDir, it.cover)) ? path.join(shortsDir, it.cover) : null;
    ff([...(cover ? ['-i', cover] : ['-ss', '1.2', '-i', src, '-frames:v', '1']), '-vf', 'scale=720:1280:flags=lanczos', '-c:v', 'libwebp', '-quality', '80', `${d}/p.webp`]);
    const tl = readJSON(src.replace(/\.mp4$/, '.timeline.json'), null), sents = sentences(tl, TEXT);
    if (!sents.length) { console.log(`::warning::${it.lesson}: không dựng được phụ đề (thiếu timeline)`); continue; }
    const cues = enCues(sents); fs.writeFileSync(`${d}/en.vtt`, vtt(cues));   // chỉ tiếng Anh
    // CU1: mốc từng từ (karaoke) – chỉ khi MỌI câu có mốc khớp token; thiếu → bỏ (vẫn phụ đề theo câu). Cổng đo lệch: scripts/video/caption_words_qa.py (CI, sau bước dựng)
    const wd = wordsOf(sents), wErr = wd ? validateWords(wd, sents.flatMap(x => wordTokens(x.text)), +it.duration || 0) : ['thiếu mốc từ ở ≥ 1 câu'];
    if (!wErr.length) fs.writeFileSync(`${d}/words.json`, JSON.stringify(wd)); else console.log(`::notice::${it.lesson}: không có timing từ (${wErr[0]}) – phụ đề theo câu`);
    const meta = {
      id: it.lesson, slug: slugOf(L), title: titleOf(L), template: templateOf(L, it.lesson), series: (L.series && L.series[0]) || '', point: L.point || '',
      tags: tagLesson(L, TEXT, LEX, GIDS), duration: +(+it.duration || 0).toFixed(1), quiz: quizFor(L, TEXT, pool), score: it.score, test: it.test,
      rev: sha(`${it.video}|${it.bytes}|${it.created}`, 8), created: it.created, bytes: fs.statSync(`${d}/v.mp4`).size,
    };
    fs.writeFileSync(`${d}/meta.json`, JSON.stringify(meta, null, 1));
    fs.mkdirSync(CAPTIONS_DIR, { recursive: true });
    fs.writeFileSync(`${CAPTIONS_DIR}/${it.lesson}.json`, JSON.stringify({ id: it.lesson, transcript: sents.map(s => ({ s: s.s, text: s.text })) }, null, 0) + '\n');
    console.log(`✓ ${it.lesson}: ${(meta.bytes / 1e6).toFixed(2)} MB · phụ đề EN ${cues.length} cụm · thẻ ${meta.tags.lex.length} từ, ngữ pháp [${meta.tags.grammar}] · quiz ${meta.quiz ? 'có' : 'không'}`);
    built++;
  }
  if (todo.length && !built) { console.error('✗ video-web: không dựng được clip nào'); process.exit(1); }
}

// ---------- publish: GitHub Release 'wv-<bài>' (tên file theo mã băm nội dung → CDN đệm vĩnh viễn) ----------
async function gh(method, url, body, type = 'application/json') {
  const r = await fetch(url.startsWith('http') ? url : GH + url, { method, headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json', 'Content-Type': type, 'User-Agent': 'lexkite-ci' }, body: body && type === 'application/json' ? JSON.stringify(body) : body });
  if (!r.ok && r.status !== 404) throw new Error(`${method} ${url}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.status === 404 ? null : r.status === 204 ? {} : r.json();
}
/** Top ~3.000 clip theo lượt xem (content/video/web/views.json {id: views}, CI analytics) – còn lại (hiếm) ở Release. */
export const R2_TOP = 3000;
export function r2Pick(ids, views = {}, n = R2_TOP) { return new Set([...ids].sort((a, b) => (+views[b] || 0) - (+views[a] || 0) || String(a).localeCompare(String(b))).slice(0, n)); }
const FILES = /\.(mp4|webp|vtt)$|^words\.json$/;
if (cmd === 'publish') {
  const dirs = fs.readdirSync(W).filter(x => fs.existsSync(`${W}/${x}/meta.json`) && !wordsFailed(LEDGER, x, readJSON(`${W}/${x}/meta.json`).rev));   // cổng timing từ đỏ → không đẩy
  const r2 = r2Config({ ...process.env, R2_BUCKET: process.env.R2_BUCKET || 'lexkite-blog-media' }), top = r2Pick(readJSON(MANIFEST, { items: [] }).items.map(x => x.id).concat(dirs), readJSON('content/video/web/views.json', {}));
  if (!r2 && !process.env.GITHUB_TOKEN) { console.error('✗ thiếu R2_* và GITHUB_TOKEN'); process.exit(1); }
  if (!r2) console.log('::warning::R2 chưa cấu hình (secret R2_ACCESS_KEY_ID/R2_SECRET_ACCESS_KEY) – tạm dùng GitHub Release qua media.lexkite.com (docs/VIDEO-STORAGE.md)');
  for (const id of dirs) {
    if (r2 && top.has(id)) {   // Cloudflare R2 free tier (10 GB): video/<bài>/<tên-băm>, immutable; Worker lexkite-media phục vụ trước Release
      const d = `${W}/${id}`, meta = readJSON(`${d}/meta.json`), T = { mp4: 'video/mp4', webp: 'image/webp', vtt: 'text/vtt', json: 'application/json' }, names = {};
      for (const f of fs.readdirSync(d).filter(f => FILES.test(f))) {
        const b = fs.readFileSync(`${d}/${f}`), ext = f.split('.').pop(), name = `${f.replace(/\.[a-z0-9]+$/, '')}-${sha(b, 8)}.${ext}`, key = `video/${id}/${name}`;
        if (!(await r2Head(r2, key))) await r2Put(r2, key, b, T[ext]); names[f] = name;
      }
      meta.src = CDN + id + '/' + names['v.mp4']; meta.poster = CDN + id + '/' + names['p.webp']; meta.vtt_en = CDN + id + '/' + names['en.vtt']; meta.origin = 'r2'; if (names['words.json']) meta.words_en = CDN + id + '/' + names['words.json'];
      fs.writeFileSync(`${d}/meta.json`, JSON.stringify(meta, null, 1)); console.log(`✓ R2 video/${id}/`); continue;
    }
    if (!process.env.GITHUB_TOKEN) continue;
    const d = `${W}/${id}`, meta = readJSON(`${d}/meta.json`), tag = 'wv-' + id;
    const files = fs.readdirSync(d).filter(f => FILES.test(f)).map(f => { const b = fs.readFileSync(`${d}/${f}`), ext = f.split('.').pop(); return { f, b, name: `${f.replace(/\.[a-z0-9]+$/, '')}-${sha(b, 8)}.${ext}`, type: { mp4: 'video/mp4', webp: 'image/webp', vtt: 'text/vtt', json: 'application/json' }[ext] }; });
    let rel = await gh('GET', `/releases/tags/${tag}`);
    if (!rel) rel = await gh('POST', '/releases', { tag_name: tag, target_commitish: process.env.GITHUB_SHA || 'main', name: `Web video ${id}`, body: 'Bản web của short bản tin (scripts/video/web-rendition.mjs) – phục vụ qua https://media.lexkite.com/video/. Không phải bản phát hành app.', prerelease: true });
    const assets = await gh('GET', `/releases/${rel.id}/assets?per_page=100`) || [], names = new Set(assets.map(a => a.name));
    for (const x of files) if (!names.has(x.name)) await gh('POST', rel.upload_url.replace(/\{.*$/, '') + '?name=' + encodeURIComponent(x.name), x.b, x.type);
    const keep = new Set(files.map(x => x.name));
    for (const a of assets) if (!keep.has(a.name)) await gh('DELETE', `/releases/assets/${a.id}`);
    const url = n => CDN + id + '/' + n, by = p => files.find(x => x.f === p);
    meta.src = url(by('v.mp4').name); meta.poster = url(by('p.webp').name);
    meta.vtt_en = url(by('en.vtt').name); if (by('words.json')) meta.words_en = url(by('words.json').name);
    fs.writeFileSync(`${d}/meta.json`, JSON.stringify(meta, null, 1));
    console.log(`✓ release ${tag}: ${files.length} file`);
  }
}

// ---------- verify: tài nguyên vừa publish thật sự tải được khác nguồn (poster <img crossorigin>, <track> phụ đề) ----------
if (cmd === 'verify') {
  const metas = fs.readdirSync(W).filter(x => fs.existsSync(`${W}/${x}/meta.json`)).map(id => ({ id, m: readJSON(`${W}/${id}/meta.json`) })).filter(x => x.m && x.m.src);
  const { bad, down } = await verifyAssets(metas.map(x => ({ ...x.m, id: x.id })));
  for (const d of down) console.log(`::warning::CDN chưa phục vụ ${d.url} (HTTP ${d.status}) – hoãn ${d.id} sang lượt sau`);
  const later = new Set(down.map(d => d.id));
  for (const id of later) { const f = `${W}/${id}/meta.json`, m = readJSON(f); delete m.src; fs.writeFileSync(f, JSON.stringify(m, null, 1)); }
  if (bad.length) { console.error('✗ tài nguyên video lỗi:\n' + bad.map(b => `  ${b.id} ${b.verdict} HTTP ${b.status} ${b.url}`).join('\n')); process.exit(1); }
  console.log(`✓ verify: ${metas.length - later.size}/${metas.length} clip đủ src/poster/vtt 200 + CORS`);
}

// ---------- words: sau caption_words_qa.py – chỉ words.json ĐẠT cổng (sổ WORDS_QA, đúng bản dựng) vào content/video/web/captions/<bài>.words.json ----------
if (cmd === 'words') {
  const led = readJSON(WORDS_QA, {}); let put = 0, drop = 0;
  for (const id of fs.existsSync(W) ? fs.readdirSync(W) : []) {
    const meta = readJSON(`${W}/${id}/meta.json`); if (!meta) continue;
    const src = `${W}/${id}/words.json`, dst = `${CAPTIONS_DIR}/${id}.words.json`, e = led[id], good = fs.existsSync(src) && e && e.rev === meta.rev && e.ok === true;
    if (good) { fs.mkdirSync(CAPTIONS_DIR, { recursive: true }); fs.copyFileSync(src, dst); put++; } else if (fs.existsSync(dst)) { fs.rmSync(dst); drop++; }
  }
  console.log(`✓ words: ${put} bản đạt cổng vào ${CAPTIONS_DIR}, ${drop} bản cũ bị bỏ`);
}

// ---------- manifest ----------
async function ytWeb() {
  if (!process.env.LEXKITE_DRIVE_CLI_KEY) return {};
  try { const { ytApi } = await import('./yt-upload.mjs'); return (await ytApi('ids')).web || {}; } catch (e) { console.log('::warning::youtube ids: ' + e.message); return {}; }
}
if (cmd === 'manifest') {
  const el = new Set(pick().map(x => x.lesson)), man = readJSON(MANIFEST, { items: [] }), by = Object.fromEntries((man.items || []).map(x => [x.id, x]));
  for (const id of fs.existsSync(W) ? fs.readdirSync(W) : []) { const m = readJSON(`${W}/${id}/meta.json`); if (m && m.src) by[id] = m; }
  const yt = await ytWeb();   // youtube_id chỉ khi video xem được (unlisted, hoặc đã tới publishAt) – functions/api/youtube.js op ids
  for (const x of Object.values(by)) { if (yt[x.id]) x.youtube_id = yt[x.id]; else delete x.youtube_id; }
  const items = Object.values(by).filter(x => el.has(x.id)).sort((a, b) => (a.test - b.test) || String(b.created).localeCompare(String(a.created)));
  const out = { version: 1, updated: new Date().toISOString().slice(0, 19) + 'Z', items, ...(Array.isArray(man.embeds) ? { embeds: man.embeds } : {}) };   // video nhúng bài học: giữ nguyên (docs/VIDEO-MOTION.md §Embedded)
  const err = validateManifest(out); if (err.length) { console.error('✗ manifest:\n' + err.join('\n')); process.exit(1); }
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true }); fs.writeFileSync(MANIFEST, JSON.stringify(out, null, 1) + '\n');
  for (const f of fs.existsSync(CAPTIONS_DIR) ? fs.readdirSync(CAPTIONS_DIR) : []) if (!el.has(f.replace(/(\.words)?\.json$/, ''))) fs.rmSync(`${CAPTIONS_DIR}/${f}`);   // clip bị gỡ duyệt → bỏ trang
  console.log(`✓ ${MANIFEST}: ${items.length} clip (${items.filter(x => x.test).length} mẫu thử)`);
  const todo = new Set((readJSON(`${W}/plan.json`, {}).todo) || []);   // chỉ báo IndexNow trang mới/đổi, không báo mẫu thử
  const urls = items.filter(x => !x.test && todo.has(x.id)).flatMap(x => PAGE_LANGS.map(l => `https://lexkite.com${l === 'en' ? '' : '/' + l}/video/${x.slug}/`));
  fs.writeFileSync(`${W}/new-urls.txt`, urls.length ? urls.join('\n') + '\n' : '');
}
