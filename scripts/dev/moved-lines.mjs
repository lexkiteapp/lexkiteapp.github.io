#!/usr/bin/env node
// Tỉ lệ dòng "chuyển đi" khi tách một tệp (B3): dòng bị xoá khỏi <tệp> so với main có xuất hiện (nguyên văn, bỏ khoảng trắng đầu/cuối) trong các tệp mới/đổi khác không.
// Dùng: node scripts/dev/moved-lines.mjs <tệp> [--base origin/main]   → in số dòng xoá, số dòng tìm thấy ở nơi khác, tỉ lệ. Ghi số này vào mô tả PR tách.
import { execFileSync } from 'node:child_process';
const a = process.argv.slice(2), file = a.find(x => !x.startsWith('--')), bi = a.indexOf('--base'), base = bi >= 0 ? a[bi + 1] : 'origin/main';
if (!file) { console.error('Dùng: moved-lines.mjs <tệp> [--base <ref>]'); process.exit(2); }
const git = (...x) => execFileSync('git', x, { encoding: 'utf8', maxBuffer: 1 << 28 });
const diff = git('diff', '--unified=0', base, '--', '.').split('\n');
let cur = '', removed = [], added = new Set();
for (const l of diff) {
  if (l.startsWith('+++ b/')) cur = l.slice(6);
  else if (l.startsWith('--- a/')) cur = l.slice(6);
  else if (l.startsWith('-') && !l.startsWith('---') && cur === file) removed.push(l.slice(1).trim());
  else if (l.startsWith('+') && !l.startsWith('+++') && cur !== file) added.add(l.slice(1).trim());
}
const rem = removed.filter(x => x.length > 3), moved = rem.filter(x => added.has(x));
console.log(`${file}: xoá ${removed.length} dòng (${rem.length} dòng đáng kể), chuyển nguyên văn ${moved.length} (${rem.length ? Math.round(moved.length / rem.length * 100) : 0}%)`);
