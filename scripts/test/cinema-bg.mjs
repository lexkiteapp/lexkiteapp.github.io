// 🎞️ Cổng cảnh nền vòng 9:16 (web/cinema/bg, scripts/cinema/bg-build.mjs): đủ 29 cảnh FT126–FT155 (trừ FT148), mỗi mp4 ≤ 450 KB · H.264 main ≤ 540×960 · KHÔNG audio ·
// vòng khớp (PSNR chỗ nối sau xử lý ≥ 30 dB; sau nén ≥ sàn) · poster WebP ≤ 40 KB · sha256 khớp manifest · loop=true. ffprobe/ffmpeg có → đo lại thật; không có → chỉ kiểm sổ + byte.
// Dùng: node scripts/test/cinema-bg.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
// bộ nặng ở kho ngoài (infra/offrepo.lock.json): tải đúng commit ghim TRƯỚC khi chấm – tải lỗi/lệch sha256 = đỏ (không bỏ qua)
if (spawnSync(process.execPath, ['scripts/media/offrepo.mjs', 'pull', 'cinema-bg'], { stdio: 'inherit' }).status !== 0) { console.error('✗ cinema-bg: không tải được bộ cinema-bg từ kho ngoài'); process.exit(1); }
const D = 'web/cinema/bg', errs = [], M = JSON.parse(fs.readFileSync(`${D}/manifest.json`, 'utf8')), L = M.limits;
const have = c => spawnSync(c, ['-version'], { stdio: 'ignore' }).status === 0, probe = have('ffprobe'), ffm = have('ffmpeg');
const want = []; for (let n = 126; n <= 155; n++) if (n !== 148) want.push('FT' + n);
const ids = M.scenes.map(s => s.id);
if (ids.join() !== want.join()) errs.push(`danh sách cảnh lệch: thiếu ${want.filter(i => !ids.includes(i))} · thừa ${ids.filter(i => !want.includes(i))}`);
if (L.kb > 450 || L.posterKb > 40 || L.psnr < 30) errs.push('limits trong manifest bị nới (≤450 KB, ≤40 KB, ≥30 dB)');
const files = new Set(fs.readdirSync(D));
for (const s of M.scenes) {
  const e = m => errs.push(`${s.id}: ${m}`), f = path.join(D, s.file), p = path.join(D, s.poster);
  if (!fs.existsSync(f) || !fs.existsSync(p)) { e('thiếu tệp'); continue; }
  files.delete(s.file); files.delete(s.poster);
  const buf = fs.readFileSync(f), pb = fs.readFileSync(p);
  if (buf.length > L.kb * 1024) e(`mp4 ${(buf.length / 1024).toFixed(0)} KB > ${L.kb}`);
  if (pb.length > L.posterKb * 1024) e(`poster ${(pb.length / 1024).toFixed(0)} KB > ${L.posterKb}`);
  if (Math.ceil(buf.length / 1024) !== s.kb || Math.ceil(pb.length / 1024) !== s.posterKb) e('kb/posterKb trong manifest không khớp tệp');
  if (crypto.createHash('sha256').update(buf).digest('hex') !== s.sha256) e('sha256 không khớp manifest');
  if (pb.subarray(0, 4).toString() !== 'RIFF' || pb.subarray(8, 12).toString() !== 'WEBP') e('poster không phải WebP');
  if (buf.subarray(4, 8).toString() !== 'ftyp') e('không phải mp4');
  if (s.loop !== true || s.audio !== false) e('loop phải true, audio phải false');
  if (!(s.seamPsnr >= L.psnr)) e(`chỗ nối sau xử lý ${s.seamPsnr} dB < ${L.psnr}`);
  if (!(s.encPsnr >= L.encPsnr)) e(`chỗ nối sau nén ${s.encPsnr} dB < ${L.encPsnr}`);
  if (!/^[0-9a-f]{64}$/.test(s.master && s.master.sha256 || '')) e('thiếu sha256 master (bản gốc ở Kho Drive)');
  if (probe) {
    const r = spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', f], { encoding: 'utf8' });
    const j = r.status === 0 ? JSON.parse(r.stdout) : null, v = j && j.streams.find(x => x.codec_type === 'video');
    if (!v) { e('ffprobe không đọc được'); continue; }
    if (j.streams.some(x => x.codec_type === 'audio')) e('còn luồng audio');
    if (v.codec_name !== 'h264' || !/^(Baseline|Constrained Baseline|Main)$/.test(v.profile)) e(`codec ${v.codec_name}/${v.profile} (cần H.264 baseline/main)`);
    if (v.width > 540 || v.height > 960 || v.width * 16 !== v.height * 9 && Math.abs(v.width / v.height - 9 / 16) > 0.01) e(`khung ${v.width}×${v.height} (cần 9:16 ≤ 540×960)`);
    if (v.pix_fmt !== 'yuv420p') e('pix_fmt ' + v.pix_fmt);
    if (!(+v.duration >= 7 && +v.duration <= 12)) e('thời lượng ' + v.duration);
    if (v.width !== s.w || v.height !== s.h) e('w/h trong manifest không khớp');
  }
  if (ffm) { // đo lại chỗ nối bản đã nén: khung cuối → khung đầu
    const t = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'cbg-')), n = +(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout) || 0;
    for (const [k, i] of [['a', 0], ['b', n - 1]]) spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-threads', '2', '-i', f, '-vf', `select=eq(n\\,${i})`, '-frames:v', '1', '-vsync', '0', path.join(t, k + '.png')]);
    const q = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', path.join(t, 'a.png'), '-i', path.join(t, 'b.png'), '-lavfi', 'psnr', '-f', 'null', '-'], { encoding: 'utf8' }), m = /average:(inf|[\d.]+)/.exec(q.stderr || '');
    fs.rmSync(t, { recursive: true, force: true });
    if (!m) e('không đo được PSNR'); else if (m[1] !== 'inf' && Math.abs(+m[1] - s.encPsnr) > 0.3) e(`PSNR sau nén đo ${m[1]} ≠ sổ ${s.encPsnr}`);
  }
}
files.delete('manifest.json');
if (files.size) errs.push('tệp lạ trong web/cinema/bg: ' + [...files].join(', '));
if (errs.length) { console.error('✗ cinema-bg:\n  ' + errs.join('\n  ')); process.exit(1); }
console.log(`✓ cinema-bg: ${M.scenes.length} cảnh · ${(M.scenes.reduce((a, s) => a + s.kb, 0) / 1024).toFixed(1)} MB · mp4 ≤ ${L.kb} KB, poster ≤ ${L.posterKb} KB, không audio, nối ≥ ${L.psnr} dB${probe && ffm ? ' (đã đo lại bằng ffprobe/ffmpeg)' : ' (không có ffmpeg: chỉ kiểm sổ + byte)'}`);
