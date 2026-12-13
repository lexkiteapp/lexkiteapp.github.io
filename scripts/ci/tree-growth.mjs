#!/usr/bin/env node
// Cổng CẢNH BÁO tốc độ tăng cây repo chính (docs/STORAGE.md §2c2): đo tổng blob HEAD (cùng cách size-guard: git ls-tree -r -l), so với mốc ≥ 6 ngày trước
// trong infra/tree-size-history.json, tính MB/ngày. Quá --max-per-day (3) → `over=1` ở $GITHUB_OUTPUT (workflow mở issue `tree-growth`, KHÔNG làm đỏ main).
// Dùng: node scripts/ci/tree-growth.mjs [--max-per-day 3] [--tree-mb N] [--date YYYY-MM-DD] [--dry]   (--tree-mb/--date: kiểm thử; --dry: không ghi tệp)
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FILE = 'infra/tree-size-history.json', MAX = +arg('max-per-day', 3), MIN_DAYS = 6, KEEP = 90;
export function growth(hist, mb, date, minDays = MIN_DAYS) {
  const t = d => Date.parse(d + 'T00:00:00Z'), old = hist.filter(h => h.at !== date && (t(date) - t(h.at)) / 864e5 >= minDays).pop() || hist.filter(h => h.at !== date)[0];
  if (!old) return { rate: 0, days: 0, from: null };
  const days = Math.max(1, (t(date) - t(old.at)) / 864e5);
  return { rate: Math.round(((mb - old.mb) / days) * 10) / 10, days, from: old };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const date = arg('date', new Date().toISOString().slice(0, 10)); let mb = +arg('tree-mb', 0);
  if (!mb) { let n = 0; for (const ln of execFileSync('git', ['ls-tree', '-r', '-l', 'HEAD'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n')) { const m = ln.match(/^\d+ blob \w+\s+(\d+)\t/); if (m) n += +m[1]; } mb = Math.round(n / 1e5) / 10; }
  const hist = JSON.parse(fs.readFileSync(FILE, 'utf8')), g = growth(hist, mb, date), over = g.rate > MAX;
  console.log(`tree-growth: cây ${mb} MB (${date}); so mốc ${g.from ? g.from.at + ' ' + g.from.mb + ' MB' : '–'} (${g.days} ngày) → ${g.rate} MB/ngày (ngưỡng cảnh báo ${MAX})`);
  if (over) console.log(`::warning title=cây repo tăng nhanh::${g.rate} MB/ngày > ${MAX} (${g.from.mb} → ${mb} MB trong ${g.days} ngày) – xem docs/STORAGE.md §2c2`);
  if (!process.argv.includes('--dry')) fs.writeFileSync(FILE, JSON.stringify([...hist.filter(h => h.at !== date), { at: date, mb }].slice(-KEEP)) .replace(/\},\{/g, '},\n{').replace(/^\[/, '[\n').replace(/\]$/, '\n]') + '\n');
  const out = process.env.GITHUB_OUTPUT; if (out) fs.appendFileSync(out, `tree_mb=${mb}\nrate=${g.rate}\nover=${over ? 1 : 0}\ndays=${g.days}\nfrom_mb=${g.from ? g.from.mb : ''}\n`);
}
