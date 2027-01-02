#!/usr/bin/env node
// Nạp gói MUSE CHỮ đợt 18 trả về: <zip|thư-mục> chứa answers/part-NN.json → content/dict/enrich/en-b29NN.json (lô mới, không đụng lô cũ), rồi chạy cổng dict-enrich.
// Dùng: node scripts/muse/ingest-enrich.mjs <zip|thư-mục> [--write]   (không --write = chỉ báo cáo, không ghi). Cổng: scripts/test/dict-enrich.mjs --lang en.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';

/** Gộp các phần trả về; chỉ nhận từ thuộc `allowed` (Set viết thường), bỏ từ đã có (`have`), ghi lý do loại. → { out, skipped:[[từ, lý do]] } */
export function merge(partsJson, allowed, have = new Set()) {
  const out = {}, skipped = [];
  for (const p of partsJson) for (const [k0, v] of Object.entries(p || {})) {
    const k = String(k0).toLowerCase();
    if (!allowed.has(k)) { skipped.push([k0, 'không thuộc hàng đợi/tập trang']); continue; }
    if (have.has(k) || out[k]) { skipped.push([k0, 'đã có – không ghi đè']); continue; }
    if (!v || typeof v.n !== 'string' || !Array.isArray(v.x)) { skipped.push([k0, 'sai dạng {n,x}']); continue; }
    out[k] = { n: v.n.replace(/\s+/g, ' ').trim(), x: v.x.map(e => (Array.isArray(e) ? [String(e[0]).trim(), ...(e.length > 1 ? [String(e[1] ?? '')] : [])] : [String(e).trim()])) };
  }
  return { out, skipped };
}
export const nextBatch = (files, lang = 'en') => { const n = files.map(f => (f.match(new RegExp(`^${lang}-b29(\\d\\d)\\.json`)) || [])[1]).filter(Boolean).map(Number); return `${lang}-b29${String((n.length ? Math.max(...n) : 0) + 1).padStart(2, '0')}.json`; };

async function main() {
  const src = process.argv[2], write = process.argv.includes('--write'); if (!src) { console.error('Dùng: ingest-enrich.mjs <zip|thư-mục> [--write]'); process.exit(1); }
  let dir = src; if (src.endsWith('.zip')) { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'enr-')); if (spawnSync('unzip', ['-qo', src, '-d', dir]).status !== 0) throw new Error('unzip lỗi'); }
  const files = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(path.join(d, f.name)) : /^part-\d+\.json$/.test(f.name) && path.basename(path.dirname(path.join(d, f.name))) === 'answers' && files.push(path.join(d, f.name)); })(dir);
  if (!files.length) throw new Error('không thấy answers/part-NN.json');
  const { setOf, ENR, enrichFiles } = await import('../lib/seo-words.mjs'), allowed = new Set(setOf.en.map(e => e.word.toLowerCase())), have = new Set(Object.keys(ENR.en));
  const { out, skipped } = merge(files.sort().map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), allowed, have), name = nextBatch(enrichFiles('en'));
  console.log(`${Object.keys(out).length} từ hợp lệ, ${skipped.length} bị loại${skipped.length ? ': ' + skipped.slice(0, 8).map(s => s.join(' → ')).join('; ') : ''}`);
  if (!write || !Object.keys(out).length) { console.log(write ? '(không có gì để ghi)' : '(chưa ghi – thêm --write)'); return; }
  const f = path.join('content/dict/enrich', name); fs.writeFileSync(f, JSON.stringify(out, null, 1) + '\n');
  const g = spawnSync(process.execPath, ['scripts/test/dict-enrich.mjs', '--lang', 'en'], { stdio: 'inherit' });
  if (g.status !== 0) { fs.unlinkSync(f); console.error('✗ cổng dict-enrich đỏ → đã gỡ ' + name + ' (sửa theo lỗi ở trên rồi nạp lại)'); process.exit(1); }
  console.log('✓ ' + f);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
