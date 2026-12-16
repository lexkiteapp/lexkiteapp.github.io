#!/usr/bin/env node
// Cổng trước khi đẩy ảnh Kit trạng thái trống lên m4 (workflow kit-push): mỗi tệp = <id>.webp|avif, id CÓ trong content/brand/empty-state/index.json,
// kích thước KHỚP sổ (webp/avif bytes), đủ cả hai định dạng cho mỗi id có mặt, không tệp lạ. Thiếu id nào của sổ → chỉ cảnh báo (cho phép đẩy từng phần).
//   node scripts/media/kit-check.mjs <thư mục>      (--all: bắt buộc đủ mọi id của sổ)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export function checkKit(dir, items, all = false) {
  const err = [], have = new Map();
  for (const f of fs.readdirSync(dir).sort()) {
    const m = f.match(/^([a-z0-9-]{3,60})\.(webp|avif)$/);
    if (!m) { err.push(`tên lạ: ${f}`); continue; }
    const it = items[m[1]];
    if (!it) { err.push(`id không có trong sổ: ${m[1]}`); continue; }
    const n = fs.statSync(path.join(dir, f)).size;
    if (n !== it[m[2]]) err.push(`${f}: ${n} B ≠ sổ ${it[m[2]]} B`);
    if (!have.has(m[1])) have.set(m[1], new Set()); have.get(m[1]).add(m[2]);
  }
  for (const [id, s] of have) if (s.size !== 2) err.push(`${id}: thiếu ${s.has('webp') ? 'avif' : 'webp'}`);
  const missing = Object.keys(items).filter(k => !have.has(k));
  if (all && missing.length) err.push(`thiếu ${missing.length} id: ${missing.slice(0, 10).join(' ')}`);
  return { err, ids: have.size, missing };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2], items = JSON.parse(fs.readFileSync('content/brand/empty-state/index.json', 'utf8')).items;
  if (!dir || !fs.existsSync(dir)) { console.error('dùng: kit-check.mjs <thư mục> [--all]'); process.exit(2); }
  const { err, ids, missing } = checkKit(dir, items, process.argv.includes('--all'));
  err.slice(0, 30).forEach(e => console.error('::error::' + e));
  console.log(`kit-check: ${ids} id, ${missing.length} id của sổ chưa có trong lượt này${err.length ? `, ${err.length} LỖI` : ' · OK'}`);
  process.exit(err.length ? 1 : 0);
}
