// 🎧 Dựng tiếng "Nghe bài viết" trên CI (blog-listen.yml) – KHÔNG chạy trên máy cá nhân (mô hình nặng).
//   NODE_PATH=<thư mục có kokoro-js> BLOG_OUT=dist node scripts/blog-listen/render.mjs [lang] [slug,slug…] --out .listen-out [--release listen-en]
// --release: tải tệp lên Release NGAY sau mỗi bài, chỉ khi tải được mới ghi JSON (job bị cắt giữa chừng không mất bài đã xong).
// LISTEN_BUDGET_MIN: quá số phút này thì không bắt đầu bài mới (lượt sau làm tiếp nhờ băm).
// Mỗi bài: đọc trang ĐÃ BUILD (cùng bộ chọn khối với trình phát – lib.mjs SEL), Kokoro đọc từng câu (cùng một giọng), gọt lặng đầu/cuối,
// fade 8 ms vào / 12 ms ra, nghỉ 0,22 s giữa câu và 0,45 s giữa khối → MỘT tệp liền mạch, chuẩn hoá −16 LUFS một lượt, AAC 32 kbps .m4a.
// Mốc thời gian đo chính xác lúc ghép (không ước lượng). Băm nội dung trùng JSON cũ → bỏ qua (chỉ dựng lại bài đổi chữ).
import { measure, problems, encodeWithinPeak } from './qc.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { PILOT, VOICE, voiceOf, ENGINE, SEL, norm, key, sentences, textHash, audioUrl, jsonPath, release, releaseOfSrc, CPS } from './lib.mjs';
import { loadKokoro, writeWav, SR } from '../word-audio/kokoro.mjs'; import { isMain } from '../lib/is-main.mjs';

const args = process.argv.slice(2);
const opt = (name, d) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : d; };
const OUTA = opt('--out', '.listen-out'), REL = opt('--release', ''), BUDGET_MIN = +(process.env.LISTEN_BUDGET_MIN || 0);
const LANG = args[0] || 'en', SLUGS = (args[1] || (PILOT[LANG] || []).join(',')).split(',').filter(Boolean), DIST = process.env.BLOG_OUT || 'dist';
const SENT_GAP = 0.22, BLOCK_GAP = 0.45, FADE_IN = 0.008, FADE_OUT = 0.012, THR_DB = -45;
const BACKOFF = [2, 5, 15]; // giây – lỗi sinh tiếng tạm thời (bộ nhớ ONNX…) thử lại, hết lượt thì bài đó lỗi, bài khác vẫn làm
const sleep = s => new Promise(r => setTimeout(r, s * 1000));

/** Khối đọc của trang đã build: [{ text, k, s: [[a,b],…] }] */
export function blocksOfHtml(html) {
  const d = new JSDOM(html).window.document;
  return [...d.querySelectorAll(SEL)].map(n => norm(n.textContent)).filter(Boolean).map(text => ({ text, k: key(text), s: sentences(text) }));
}

/** Gọt lặng (khung 10 ms dưới −45 dB so với đỉnh) + fade 8/12 ms → không lách cách ở chỗ nối. */
export function trimPcm(pcm) {
  const F = SR / 100, n = Math.floor(pcm.length / F); let pk = 1e-9; for (const x of pcm) pk = Math.max(pk, Math.abs(x));
  const db = i => { let s = 0; for (let j = i * F; j < (i + 1) * F; j++) s += pcm[j] * pcm[j]; return 10 * Math.log10(s / F + 1e-12) - 20 * Math.log10(pk); };
  let a = 0, b = n - 1; while (a < b && db(a) < THR_DB) a++; while (b > a && db(b) < THR_DB) b--;
  const o = pcm.slice(Math.max(0, (a - 1) * F), Math.min(pcm.length, (b + 3) * F)), fi = SR * FADE_IN, fo = SR * FADE_OUT;
  if (o.length < SR * 0.15) return pcm; // câu rất ngắn/nhỏ: gọt ăn mất tiếng → giữ nguyên
  for (let i = 0; i < o.length; i++) o[i] *= Math.max(0, Math.min(1, i / fi, (o.length - 1 - i) / fo));
  return o;
}

async function say(k, text, voice) {
  for (let i = 0; ; i++) {
    try { const a = (await k.tts.generate(text, { voice, speed: 1 })).audio; if (a && a.length) return a; throw new Error('rỗng'); }
    catch (e) { if (i >= BACKOFF.length) throw new Error(`Kokoro lỗi "${text.slice(0, 50)}": ${e.message}`); console.error(`thử lại ${i + 1}: ${e.message}`); await sleep(BACKOFF[i]); }
  }
}
/** Mọi câu của một bài → PCM 24 kHz. Kokoro chạy trong tiến trình; VieNeu qua python (một lần nạp mô hình mỗi bài). */
async function synth(state, texts) {
  if (ENGINE[LANG] !== 'kokoro') { // engine python: vieneu | supertonic
    const dir = fs.mkdtempSync(path.join(OUTA, 'say-'));
    try {
      const list = path.join(dir, 'in.json'); fs.writeFileSync(list, JSON.stringify(texts));
      execFileSync('python3', [fileURLToPath(new URL(`./${ENGINE[LANG]}_say.py`, import.meta.url)), list, dir, voiceOf(LANG), LANG], { stdio: 'inherit' });
      return texts.map((_, i) => { const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, `${i}.wav`), '-ar', String(SR), '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(new Uint8Array(raw).buffer); });
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
  state.k = state.k || await loadKokoro(state.require);
  const out = []; for (const t of texts) out.push(await say(state.k, t, voiceOf(LANG)));
  return out;
}
const aacEnc = () => { try { return /libfdk_aac/.test(execFileSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' })) ? ['-c:a', 'libfdk_aac', '-profile:a', 'aac_he'] : ['-c:a', 'aac']; } catch (e) { return ['-c:a', 'aac']; } };

async function upload(file, rel) {
  for (let i = 1; ; i++) {
    try { execFileSync('gh', ['release', 'upload', rel, file, '--clobber'], { stdio: 'inherit' }); return; }
    catch (e) { if (i >= 4) throw new Error(`tải lên Release ${rel} lỗi: ${e.message}`); await sleep(i * 15); }
  }
}

async function main() {
  const require = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH.split(':')[0] + '/' : import.meta.url);
  fs.mkdirSync(OUTA, { recursive: true });
  const state = { k: null, require }; const done = [], failed = [], enc = aacEnc();
  const start = Date.now();
  for (const slug of SLUGS) {
    if (BUDGET_MIN && Date.now() - start > BUDGET_MIN * 6e4) { console.log(`hết ${BUDGET_MIN} phút – phần còn lại để lượt sau`); break; }
    const page = path.join(DIST, LANG, 'blog', slug, 'index.html');
    if (!fs.existsSync(page)) { failed.push(`${slug}: chưa build (${page})`); continue; }
    const blocks = blocksOfHtml(fs.readFileSync(page, 'utf8')), h = textHash(LANG, blocks.map(b => b.text)), jf = jsonPath(LANG, slug);
    let old = {}; try { old = JSON.parse(fs.readFileSync(jf, 'utf8')); } catch (e) { /* chưa có */ }
    if (old.h === h) { console.log(`= ${slug}: chữ không đổi (băm ${h}) – bỏ qua`); continue; }
    try {
      const texts = blocks.flatMap(b => b.s.map(([a, e]) => b.text.slice(a, e).replace(/[\u200B-\u200F\u2060\uFEFF]/g, ''))); // bỏ ký tự ẩn (dấu bản quyền); vị trí ký tự giữ nguyên
      const t0 = Date.now(), parts = [], meta = []; let n = 0, next = 0;
      const audio = await synth(state, texts);
      const gap = s => { const z = new Float32Array(Math.round(s * SR)); parts.push(z); n += z.length; };
      for (const [bi, b] of blocks.entries()) {
        if (bi) gap(BLOCK_GAP);
        const ss = [];
        for (const [si, [a, e]] of b.s.entries()) {
          if (si) gap(SENT_GAP);
          const st = n / SR, pcm = trimPcm(audio[next++]);
          parts.push(pcm); n += pcm.length;
          ss.push([a, e, Math.round(st * 100), Math.round(n / SR * 100)]); // vị trí ký tự + mốc (đơn vị 1/100 s) – gọn
        }
        meta.push([b.k, ss]);
      }
      const all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
      const wav = path.join(OUTA, `${slug}.wav`), m4a = path.join(OUTA, `${slug}.m4a`);
      writeWav(wav, all);
      // −16 LUFS một lượt (loudnorm không đổi độ dài → mốc đo ở trên vẫn đúng), mono 24 kHz, 32 kbps, moov đầu tệp (phát ngay khi tải dần)
      const loud = encodeWithinPeak(tp => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-af', `loudnorm=I=-16:TP=${tp}:LRA=11`, '-ar', '24000', '-ac', '1', ...enc, '-b:a', '32k', '-movflags', '+faststart', m4a]), () => measure(m4a));
      fs.rmSync(wav);
      const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', m4a], { encoding: 'utf8' }).trim();
      const cps = blocks.reduce((s, b) => s + b.text.length, 0) / dur;
      const range = CPS[LANG] || CPS.default;
      if (!(cps >= range[0] && cps <= range[1])) throw new Error(`nhịp đọc bất thường ${cps.toFixed(1)} ký tự/s (cần ${range.join('–')})`);
      const bad = problems({ ...loud, dur, expect: n / SR, meta, sentences: texts.length });
      if (bad.length) { fs.rmSync(m4a); throw new Error(`QC trượt: ${bad.join('; ')}`); }
      const rel = releaseOfSrc(old.src) || REL || release(LANG);
      if (REL) { await upload(m4a, rel); }
      const doc = { v: 1, h, lang: LANG, voice: `${ENGINE[LANG]}:${voiceOf(LANG)}`, codec: enc.includes('aac_he') ? 'he-aac' : 'aac-lc', dur: Math.round(dur * 100) / 100, src: audioUrl(LANG, slug, rel), b: meta };
      fs.mkdirSync(path.dirname(jf), { recursive: true }); fs.writeFileSync(jf, JSON.stringify(doc) + '\n');
      done.push(`${slug} ${Math.round(dur)} s, ${blocks.length} khối, ${(fs.statSync(m4a).size / 1024).toFixed(0)} KB, dựng ${Math.round((Date.now() - t0) / 1000)} s`);
      if (REL) fs.rmSync(m4a);
      console.log('✓', done.at(-1));
    } catch (e) { failed.push(`${slug}: ${e.message}`); console.error('✗', failed.at(-1)); }
  }
  const sum = process.env.GITHUB_STEP_SUMMARY;
  if (sum) fs.appendFileSync(sum, `### 🎧 Nghe bài viết (${LANG})\n${done.map(d => `- ✓ ${d}`).join('\n') || '- (không bài nào cần dựng)'}\n${failed.map(f => `- ✗ ${f}`).join('\n')}\n`);
  if (failed.length) console.error(`::error::${failed.length} bài lỗi: ${failed.join(' | ')}`); // bài khác vẫn phát hành; chạy lại → băm bỏ qua bài đã xong
  if (failed.length && !done.length) process.exit(1);
}
if (isMain(import.meta.url)) await main();
