#!/usr/bin/env node
// 🎞️ Dựng bản web cho cảnh nền vòng 9:16 (docs/plans/cinema-upgrade.md, vòng 9 FT126–FT155).
// Master (mp4 gốc, có audio, 704–720×1248–1280) ở NGOÀI git: Kho Drive pool (scripts/footage/archive.mjs, docs/VIDEO.md §5b).
// Bản web (git, web/cinema/bg/): bỏ audio · vòng khớp (đoạn nối mờ chồng khi PSNR khung cuối→đầu < ngưỡng) · H.264 main 540×960 trở xuống ≤ 450 KB · poster WebP ≤ 40 KB.
// Dùng: node scripts/cinema/bg-build.mjs --src <thư mục chứa FTxxx_*.mp4 (đệ quy)> [--out web/cinema/bg] [--only FT134,FT140] [--force]
// Nặng vừa: ffmpeg 2 luồng, nice, từng clip một, mỗi lệnh có giới hạn thời gian; chạy lại bỏ qua clip đã có đúng master sha256.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const LIM = { kb: 450, posterKb: 40, psnr: 30, encPsnr: 23, fadeMin: 12, fadeMax: 36, fps: 24 };
export const RANGE = [126, 155], SKIP = new Set([148]); // FT148 (post office) chưa có – chủ sinh lại sau
// Thang nén: cỡ cao → thấp, mỗi cỡ thử crf tăng dần tới khi ≤ LIM.kb
const SIZES = [[540, 960], [504, 896], [480, 854], [432, 768], [396, 704], [360, 640]], CRFS = [24, 26, 28, 29, 30, 31, 32, 33, 34, 36, 38];

const T = process.env.TMPDIR || os.tmpdir();
export function run(cmd, args, timeout = 120000) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout, maxBuffer: 1 << 26 });
  if (r.error || r.status !== 0) throw new Error(`${cmd} ${args.slice(0, 3).join(' ')}… → ${r.error ? r.error.message : 'exit ' + r.status}\n${(r.stderr || '').slice(-400)}`);
  return r;
}
const ff = (args, t) => run('nice', ['-n', '10', 'ffmpeg', '-hide_banner', '-nostdin', '-loglevel', 'error', '-threads', '2', ...args], t);
export const sha256 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
export function probe(f) {
  const j = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], 30000).stdout);
  const v = j.streams.find(s => s.codec_type === 'video');
  const [n, d] = v.r_frame_rate.split('/').map(Number);
  return { w: v.width, h: v.height, fps: n / d, frames: +v.nb_frames || Math.round(n / d * j.format.duration), dur: +j.format.duration, audio: j.streams.some(s => s.codec_type === 'audio'), codec: v.codec_name, profile: v.profile, pix: v.pix_fmt };
}
/** PSNR (dB) giữa khung i và khung j (âm = tính từ cuối; i/j tính trên clip f, scale về w×h). */
export function pairPsnr(f, i, j, w, h, frames = probe(f).frames) {
  const dir = fs.mkdtempSync(path.join(T, 'lp-')), sc = `scale=${w}:${h}:flags=bicubic`, ii = i < 0 ? frames + i : i, jj = j < 0 ? frames + j : j;
  ff(['-i', f, '-vf', `select=eq(n\\,${ii}),${sc}`, '-frames:v', '1', '-vsync', '0', path.join(dir, 'a.png')]);
  ff(['-i', f, '-vf', `select=eq(n\\,${jj}),${sc}`, '-frames:v', '1', '-vsync', '0', path.join(dir, 'b.png')]);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', path.join(dir, 'a.png'), '-i', path.join(dir, 'b.png'), '-lavfi', 'psnr', '-f', 'null', '-'], { encoding: 'utf8', timeout: 30000 });
  fs.rmSync(dir, { recursive: true, force: true });
  const m = /average:(inf|[\d.]+)/.exec(r.stderr || '');
  if (!m) throw new Error('không đọc được PSNR: ' + (r.stderr || '').slice(-200));
  return m[1] === 'inf' ? 99 : +m[1];
}
/** PSNR từng cặp khung liên tiếp (k, k+1) ở 540×960 → mảng. */
export function seqPsnr(f) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-threads', '2', '-i', f, '-i', f, '-lavfi', '[0:v]scale=540:960[a];[1:v]trim=start_frame=1,setpts=PTS-STARTPTS,scale=540:960[b];[a][b]psnr=stats_file=-', '-f', 'null', '-'], { encoding: 'utf8', timeout: 120000, maxBuffer: 1 << 26 });
  const out = [...(r.stdout || '').matchAll(/n:(\d+) .*?psnr_avg:(inf|[\d.]+)/g)].map(m => (m[2] === 'inf' ? 99 : +m[2]));
  if (out.length < 100) throw new Error('seqPsnr: thiếu số liệu');
  return out;
}
/** Chỗ nối vòng của bản đã nén: khung CUỐI → khung ĐẦU. */
export const loopPsnr = (f, w, h) => pairPsnr(f, -1, 0, w, h);
export function filter(frames, w, h, N, dn = '') { // N = số khung mờ chồng (0 = không mờ)
  const blend = N > 0;
  const base = `fps=${LIM.fps},scale=${w}:${h}:flags=lanczos,setsar=1${dn ? ',' + dn : ''}`;
  if (!blend) return `[0:v]${base}[v]`;
  const L = frames;
  // cuối clip [L-N,L) mờ dần sang đầu clip [0,N) → ra clip[N..L-N) + đoạn mờ; khung đầu = clip[N], khung cuối ≈ clip[N-1] (liền mạch)
  return `[0:v]${base},split=3[a][b][c];[a]trim=start_frame=${N}:end_frame=${L - N},setpts=PTS-STARTPTS[mid];[b]trim=start_frame=${L - N}:end_frame=${L},setpts=PTS-STARTPTS[tail];[c]trim=start_frame=0:end_frame=${N},setpts=PTS-STARTPTS[head];[tail][head]xfade=transition=fade:duration=${(N - 3) / LIM.fps}:offset=0[x];[mid][x]concat=n=2:v=1:a=0[v]`;
}
// Giữ 540×960 bất cứ khi nào vừa ≤ LIM.kb (crf thấp nhất); chỉ hạ cỡ khi crf 38 vẫn quá nặng.
// Đã thử và BỎ (9/12): hqdn3d (dung lượng gần như không đổi: bit nằm ở cấu trúc/chuyển động, không phải nhiễu), vùng QP cố định ở khung nối (+100 KB), hạ cỡ chỉ để nâng PSNR (360×640 mờ) – PSNR khung cuối→đầu SAU NÉN của cảnh nhiều chi tiết dừng ~24–27 dB ở ≤ 450 KB vì mỗi khung chỉ giống nguồn ~27 dB.
// Vì vậy cổng ≥ 30 dB đo ở bước XỬ LÝ (sau mờ chồng, trước nén = chỗ nối thật); sau nén chỉ chặn sàn LIM.encPsnr (không có cú giật thấy được).
export function encode(src, out, info, N) {
  const tried = [];
  for (const [w, h] of SIZES) for (const crf of CRFS) {
    ff(['-i', src, '-filter_complex', filter(info.frames, w, h, N), '-map', '[v]', '-an', '-c:v', 'libx264', '-profile:v', 'main', '-level', '3.1', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', String(crf), '-g', '48', '-sc_threshold', '0', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-y', out], 240000);
    const kb = fs.statSync(out).size / 1024; tried.push(`${w}x${h}/crf${crf}=${kb.toFixed(0)}KB`);
    if (kb <= LIM.kb) return { w, h, crf, tried };
  }
  throw new Error(`không nén được ≤ ${LIM.kb} KB: ${tried.join(' ')}`);
}
export function poster(mp4, out, w, h) {
  const png = path.join(fs.mkdtempSync(path.join(T, 'ps-')), 'p.png');
  ff(['-i', mp4, '-vf', 'select=eq(n\\,0)', '-frames:v', '1', png]);
  for (const size of [38000, 34000, 28000, 22000]) { // cwebp nhắm dung lượng; không đạt → giảm mục tiêu
    run('cwebp', ['-quiet', '-m', '6', '-pass', '8', '-size', String(size), '-mt', png, '-o', out], 60000);
    if (fs.statSync(out).size <= LIM.posterKb * 1024) break;
  }
  fs.rmSync(path.dirname(png), { recursive: true, force: true });
  if (fs.statSync(out).size > LIM.posterKb * 1024) throw new Error('poster > ' + LIM.posterKb + ' KB: ' + out);
}
export function findSources(dir) {
  const hit = new Map();
  const rec = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) rec(p); else { const m = /^FT(\d{3})_(.+)\.mp4$/.exec(e.name); if (m && +m[1] >= RANGE[0] && +m[1] <= RANGE[1] && !SKIP.has(+m[1])) { const id = 'FT' + m[1]; (hit.get(id) || hit.set(id, []).get(id)).push(p); } } } };
  rec(dir);
  return hit;
}
const slugOf = f => { const t = /^FT\d{3}_(.+)\.mp4$/.exec(path.basename(f))[1], h = t.length >> 1; return t.length % 2 && t[h] === '_' && t.slice(0, h) === t.slice(h + 1) ? t.slice(0, h) : t; }; // 'park_park' → 'park'

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), arg = (n, d) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : d; };
  const src = arg('src'), out = path.resolve(ROOT, arg('out', 'web/cinema/bg')), only = (arg('only', '') || '').split(',').filter(Boolean), force = a.includes('--force');
  if (!src) { console.error('thiếu --src'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const mf = path.join(out, 'manifest.json'), old = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : { scenes: [] };
  const byId = new Map(old.scenes.map(s => [s.id, s]));
  const srcs = findSources(path.resolve(src));
  for (const id of [...srcs.keys()].sort()) {
    if (only.length && !only.includes(id)) continue;
    const files = srcs.get(id), shas = new Set(files.map(sha256));
    if (shas.size > 1) throw new Error(`${id}: nhiều bản khác nhau trong --src`);
    const f = files[0], msha = [...shas][0], slug = slugOf(f), prev = byId.get(id);
    if (prev && prev.master.sha256 === msha && !force && fs.existsSync(path.join(out, prev.file))) { console.log(`= ${id} giữ nguyên`); continue; }
    const t0 = Date.now(), info = probe(f), srcPsnr = pairPsnr(f, -1, 0, 540, 960, info.frames), blend = srcPsnr < LIM.psnr, seq = blend ? seqPsnr(f) : [];
    // N: điểm trong [fadeMin, fadeMax] mà cặp khung (N-1, N) giống nhất = lúc cảnh chuyển động chậm nhất → chỗ nối liền nhất
    let N = 0, seamPsnr = srcPsnr; if (blend) { N = LIM.fadeMin; for (let k = LIM.fadeMin; k <= LIM.fadeMax; k++) if (seq[k - 1] > seq[N - 1]) N = k; seamPsnr = seq[N - 1]; }
    // // chỗ nối SAU xử lý (trước nén): khung cuối mới = clip[N-1] → khung đầu mới = clip[N]
    if (seamPsnr < LIM.psnr) throw new Error(`${id}: chỗ nối sau xử lý ${seamPsnr.toFixed(1)} dB < ${LIM.psnr} (chuyển động quá nhanh – cần cắt tay)`);
    const mp4 = path.join(out, `${id.toLowerCase()}-${slug.replace(/_/g, '-')}.mp4`), webp = mp4.replace(/\.mp4$/, '.webp');
    const enc = encode(f, mp4, info, N), pst = probe(mp4);
    poster(mp4, webp, enc.w, enc.h);
    const lp = loopPsnr(mp4, pst.w, pst.h);
    if (lp < LIM.encPsnr) throw new Error(`${id}: chỗ nối sau nén ${lp.toFixed(1)} dB < ${LIM.encPsnr}`);
    byId.set(id, { id, slug, file: path.basename(mp4), kb: Math.ceil(fs.statSync(mp4).size / 1024), poster: path.basename(webp), posterKb: Math.ceil(fs.statSync(webp).size / 1024), w: pst.w, h: pst.h, fps: LIM.fps, dur: +pst.dur.toFixed(2), loop: true, audio: false, blend, fade: N, srcPsnr: +srcPsnr.toFixed(1), seamPsnr: +seamPsnr.toFixed(1), encPsnr: +lp.toFixed(1), sha256: sha256(mp4), master: { name: path.basename(f), sha256: msha, size: fs.statSync(f).size } });
    console.log(`✓ ${id} ${slug}: ${enc.w}x${enc.h} crf${enc.crf} ${byId.get(id).kb}KB poster ${byId.get(id).posterKb}KB · PSNR nối: nguồn ${srcPsnr.toFixed(1)} → xử lý ${seamPsnr.toFixed(1)} → nén ${lp.toFixed(1)} dB${blend ? ' (mờ chồng)' : ''} · ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    fs.writeFileSync(mf, JSON.stringify({ version: 1, kind: 'cinema-bg-loop', cdn: 'web/cinema/bg', limits: LIM, scenes: [...byId.values()].sort((x, y) => (x.id < y.id ? -1 : 1)) }, null, 1) + '\n'); // ghi sau mỗi clip → dừng giữa chừng chạy lại tiếp tục
  }
}
