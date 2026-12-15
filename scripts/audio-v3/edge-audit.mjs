// Đo lặng đầu/đuôi (cùng phép đo + ngưỡng 0,35 s với av3lib.gate: khung RMS 10 ms, ngưỡng −40 dB so với đỉnh khung) trên MỌI clip *-s3.mp3 đã đăng.
// Dùng: node scripts/audio-v3/edge-audit.mjs <thư mục…> --out out/edge.tsv [--md out/edge.md]. CI only (audio-loudness.yml, bước "Lặng mép"). Chỉ báo cáo, thoát 0.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const A = process.argv.slice(2), val = f => (i => i >= 0 ? A[i + 1] : '')(A.indexOf(f)), dirs = A.filter((x, i) => !x.startsWith('--') && !['--out', '--md'].includes(A[i - 1]));
const MAX = 0.35;
function* walk(d) { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) yield* walk(p); else if (/-s3\.mp3$/.test(e.name)) yield p; } }
export function edges(x, sr = 16000) {   // x: Float32Array 16 kHz mono → { lead, tail } giây, hoặc null nếu im lặng
  const w = 160, n = Math.floor(x.length / w), e = new Float64Array(n); let mx = 1e-9;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * w; j < (i + 1) * w; j++) s += x[j] * x[j]; e[i] = Math.sqrt(s / w); if (e[i] > mx) mx = e[i]; }
  let a = -1, b = -1; for (let i = 0; i < n; i++) if (20 * Math.log10(e[i] + 1e-9) - 20 * Math.log10(mx) > -40) { if (a < 0) a = i; b = i; }
  return a < 0 ? null : { lead: a / 100, tail: (n - 1 - b) / 100 };
}
if (process.argv[1] && process.argv[1].endsWith('edge-audit.mjs')) {
  const rows = []; let n = 0, bad = 0, quiet = 0;
  for (const d of dirs) for (const f of walk(d)) {
    n++; const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 1 << 28 });
    const buf = r.stdout, x = new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 4)), g = edges(x);
    if (!g) { quiet++; rows.push([path.basename(f), 'im lặng', '']); continue; }
    if (g.lead > MAX || g.tail > MAX) { bad++; rows.push([path.basename(f), g.lead.toFixed(2), g.tail.toFixed(2)]); }
  }
  const out = val('--out'); if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, 'tep\tdau_s\tduoi_s\n' + rows.map(r => r.join('\t')).join('\n') + '\n'); }
  const md = `### Lặng mép (>${MAX} s)\n\n${n} clip -s3 đo · **${bad} vi phạm** · ${quiet} im lặng\n`; console.log(md); if (val('--md')) fs.writeFileSync(val('--md'), md);
}
