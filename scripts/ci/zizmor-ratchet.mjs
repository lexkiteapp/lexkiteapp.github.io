#!/usr/bin/env node
// Cổng bảo mật workflow (06/12): zizmor (bản ghim trong scripts/ci/zizmor-req.txt, cấu hình .github/zizmor.yml) quét .github/**.
// Ratchet theo (luật|tệp): số phát hiện chỉ được GIẢM so với scripts/ci/zizmor.known.json – thêm phát hiện mới → đỏ.
// Giảm → in nhắc chạy `--update` để siết baseline (không đỏ, tránh hai PR cùng sửa baseline xung đột).
// Dùng: node scripts/ci/zizmor-ratchet.mjs [--in=out.json] [--update]   (ZIZMOR=đường dẫn binary, mặc định "zizmor")
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const KNOWN = 'scripts/ci/zizmor.known.json';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const update = process.argv.includes('--update');

let raw = arg('in') ? readFileSync(arg('in'), 'utf8') : '';
if (!raw) {
  try { raw = execFileSync(process.env.ZIZMOR || 'zizmor', ['--offline', '--quiet', '--format', 'json', '--no-progress', '.'], { encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { raw = e.stdout || ''; if (!raw.trim().startsWith('[')) { console.error(`zizmor không chạy được: ${e.message}\n${String(e.stderr || '').slice(-4000)}`); process.exit(2); } }   // mã ≠ 0 khi có phát hiện – vẫn đọc JSON
}
const findings = JSON.parse(raw);
const where = f => { const l = f.locations.find(x => x.symbolic?.kind === 'Primary') || f.locations[0]; return { path: (l.symbolic.key.Local?.verbatim_path || l.symbolic.key.Local?.given_path || '?').replace(/^\.\//, ''), row: (l.concrete?.location?.start_point?.row ?? -1) + 1 }; };
const now = {}, at = {};
for (const f of findings) { const { path, row } = where(f), k = `${f.ident}|${path}`; now[k] = (now[k] || 0) + 1; (at[k] ||= []).push(`${path}:${row} ${f.ident} (${f.determinations.severity}) – ${f.desc}`); }
const total = findings.length;

if (update) {
  const keys = Object.fromEntries(Object.entries(now).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(KNOWN, JSON.stringify({ note: 'zizmor ratchet – chỉ được giảm; siết bằng: node scripts/ci/zizmor-ratchet.mjs --update', total, keys }, null, 1) + '\n');
  console.log(`✓ ghi ${KNOWN}: ${total} phát hiện, ${Object.keys(keys).length} khoá`); process.exit(0);
}

const known = JSON.parse(readFileSync(KNOWN, 'utf8')).keys;
const worse = Object.keys(now).filter(k => now[k] > (known[k] || 0));
const better = Object.keys(known).filter(k => (now[k] || 0) < known[k]);
if (better.length) console.log(`ℹ ${better.length} khoá giảm (vd ${better.slice(0, 3).join(', ')}) – siết baseline: node scripts/ci/zizmor-ratchet.mjs --update`);
if (worse.length) {
  console.log(`✗ zizmor: phát hiện MỚI ở ${worse.length} khoá (luật|tệp) – sửa theo https://docs.zizmor.sh/audits/ (action bên thứ ba: ghim SHA commit + "# vX.Y.Z"):`);
  for (const k of worse) { console.log(`  ${k}: ${now[k]} > ${known[k] || 0}`); for (const s of at[k]) console.log(`    ${s}`); console.log(`::error title=zizmor ${k}::${now[k]} > ${known[k] || 0}`); }
  process.exit(1);
}
console.log(`✓ zizmor: ${total} phát hiện, không có phát hiện mới so với baseline`);
