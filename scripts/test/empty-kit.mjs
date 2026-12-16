// Cổng ảnh Kit màn trống: mọi data-kit trong web/js có trong thư viện + CSS; CSS khớp index.json; ảnh nhẹ (≤ 40 KB webp).
import fs from 'fs'; import assert from 'assert'; import { execFileSync } from 'child_process'; import path from 'path';
const idx = JSON.parse(fs.readFileSync('content/brand/empty-state/index.json', 'utf8')).items; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const used = new Set(); for (const f of fs.readdirSync('web/js')) if (f.endsWith('.js')) for (const m of fs.readFileSync(path.join('web/js', f), 'utf8').matchAll(/data-kit="([a-z0-9-]+)"/g)) used.add(m[1]);
ok(used.size > 0, 'chưa màn nào gắn data-kit'); for (const k of used) ok(idx[k], `data-kit="${k}" không có trong thư viện empty-state`);
for (const [k, v] of Object.entries(idx)) { ok(v.webp <= 40 * 1024 && v.avif <= 40 * 1024, `${k}: ảnh quá nặng`); ok(v.src?.orig_sha256?.length === 64, `${k}: thiếu sha256 gốc`); ok(v.src.by === 'Muse', `${k}: src.by`); }
execFileSync('node', ['scripts/vocab-img/empty-kit-css.mjs', '--check'], { stdio: 'inherit' }); n++;
console.log(`empty-kit: ${n} kiểm tra OK (${used.size} màn gắn, ${Object.keys(idx).length} ảnh)`);
