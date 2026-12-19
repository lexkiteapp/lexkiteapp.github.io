// Tệp nguồn lớn nén gzip trong cây repo (docs/STORAGE.md §2e): đọc bản thô nếu có, không thì <tệp>.gz. Bản thô (bot/tay vừa ghi) THẮNG bản .gz.
// Nén lại: node scripts/lib/gz.mjs pack [--min=BYTE] <thư mục|tệp>… (mặc định tệp ≥ 100 KB; thô → .gz rồi xoá thô; giải nén khớp từng byte).
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
export const existsAny = f => fs.existsSync(f) || fs.existsSync(f + '.gz');
export const readText = f => !fs.existsSync(f) && fs.existsSync(f + '.gz') ? zlib.gunzipSync(fs.readFileSync(f + '.gz')).toString('utf8') : fs.readFileSync(f, 'utf8');
export const readJson = f => JSON.parse(readText(f));
/** Tên thô (không .gz) của mọi tệp trong thư mục, bỏ trùng, đã sắp. */
export const listAny = d => [...new Set(fs.readdirSync(d).map(f => f.replace(/\.gz$/, '')))].sort();
export function pack(targets, min = 1e5) {
  let n = 0, before = 0, after = 0;
  const walk = p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap(f => walk(path.join(p, f))) : [p];
  for (const f of targets.flatMap(walk)) {
    if (f.endsWith('.gz')) continue; const b = fs.readFileSync(f); if (b.length < min) continue;
    const z = zlib.gzipSync(b, { level: 9 }); if (!zlib.gunzipSync(z).equals(b)) throw new Error('giải nén lệch: ' + f);
    fs.writeFileSync(f + '.gz', z); fs.unlinkSync(f); n++; before += b.length; after += z.length;
  }
  console.log(`gz pack: ${n} tệp, ${(before / 1e6).toFixed(1)} → ${(after / 1e6).toFixed(1)} MB`);
}
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === 'pack') { const a = process.argv.slice(3), m = a.find(x => x.startsWith('--min=')); pack(a.filter(x => x !== m), m ? +m.slice(6) : 1e5); }
