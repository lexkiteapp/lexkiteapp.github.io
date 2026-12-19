#!/usr/bin/env node
// Nạp gói MUSE CHỮ truyện ngắn trả về → content/target/<tl>/stories.json, chạy cổng stories-check (--min n); đỏ → gỡ, không để lại tệp hỏng.
// Dùng: node scripts/muse/ingest-stories.mjs <zip|thư-mục> <ja|ko> [--write] [--min 30]. Không --write = chỉ kiểm. Test: scripts/test/muse-stories-pack.mjs.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';

/** Thuần: gộp các tệp trả về thành { v:1, tl, items } (đúng tl, bỏ trùng id, giữ thứ tự cấp A1→B2 rồi id). */
export function combine(files, tl) {
  const seen = new Set(), items = [], skipped = [];
  for (const j of files) { if (!j || j.tl !== tl || !Array.isArray(j.items)) { skipped.push('tệp sai tl/items'); continue; }
    for (const s of j.items) { if (!s || seen.has(s.id)) { skipped.push(`${s && s.id}: trùng id`); continue; } seen.add(s.id); items.push(s); } }
  const o = { A1: 1, A2: 2, B1: 3, B2: 4 }; items.sort((a, b) => (o[a.cefr] || 9) - (o[b.cefr] || 9) || String(a.id).localeCompare(b.id));
  return { json: { v: 1, tl, items }, skipped };
}

function main() {
  const A = process.argv.slice(2), [src, tl] = A, write = A.includes('--write'), min = +(A[A.indexOf('--min') + 1]) || 30;
  if (!src || !/^(ja|ko)$/.test(tl || '')) { console.error('Dùng: ingest-stories.mjs <zip|thư-mục> <ja|ko> [--write] [--min 30]'); process.exit(1); }
  let dir = src; if (src.endsWith('.zip')) { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stories-')); if (spawnSync('unzip', ['-qo', src, '-d', dir]).status !== 0) throw new Error('unzip lỗi'); }
  const found = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(path.join(d, f.name)) : /^stories.*\.json$/.test(f.name) && path.basename(d) === 'answers' && found.push(path.join(d, f.name)); })(dir);
  if (!found.length) throw new Error('không thấy answers/stories*.json');
  const { json, skipped } = combine(found.sort().map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), tl), dest = `content/target/${tl}/stories.json`;
  console.log(`${json.items.length} truyện${skipped.length ? `, bỏ: ${skipped.slice(0, 5).join('; ')}` : ''}`);
  if (!write) { console.log('(chưa ghi – thêm --write)'); return; }
  const old = fs.existsSync(dest) ? fs.readFileSync(dest) : null; fs.writeFileSync(dest, JSON.stringify(json, null, 1) + '\n');
  const g = spawnSync(process.execPath, ['scripts/target/stories-check.mjs', '--tl', tl, '--min', String(min)], { stdio: 'inherit' });
  if (g.status !== 0) { if (old) fs.writeFileSync(dest, old); else fs.unlinkSync(dest); console.error(`✗ stories-check đỏ → đã khôi phục ${dest}; sửa theo lỗi rồi nạp lại`); process.exit(1); }
  const p = spawnSync(process.execPath, ['scripts/target/stories-pack.mjs', tl], { stdio: 'inherit' }); if (p.status !== 0) { console.error('✗ stories-pack lỗi'); process.exit(1); }
  console.log(`✓ ${dest} + web/packs/tl/${tl}/st.js`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) try { main(); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
