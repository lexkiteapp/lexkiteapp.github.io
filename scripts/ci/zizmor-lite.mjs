#!/usr/bin/env node
// zizmor-lite (08/12/2026): bộ kiểm NHẸ khi máy không có zizmor – chỉ so tệp .github/** ĐÃ ĐỔI với điểm rẽ nhánh, đỏ khi một khoá (luật|tệp) TĂNG:
//   self-repository (`uses: ./…`), template-injection (`${{ … }}` không an toàn trong `run:`), unpinned-uses (bên thứ ba không ghim SHA),
//   dangerous-triggers (pull_request_target + checkout mã PR). Thuần JS, chỉ đọc; xấp xỉ zizmor (không thay thế) → luôn in "chưa chạy zizmor thật".
// Dùng: node scripts/ci/zizmor-lite.mjs [--base <rev>]   (so với rev; mặc định HEAD). Cổng thật: scripts/ci/zizmor-ratchet.mjs (CI).
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { isMain } from '../lib/is-main.mjs';

const SAFE = /^\s*(github\.(run_id|run_number|run_attempt|repository|repository_owner|event_name|sha|workflow|job|server_url|actor_id)|runner\.\w+|job\.\w+|strategy\.\w+|always\(\)|success\(\)|failure\(\)|cancelled\(\))\s*$/;
const UNSAFE_PR = /github\.event\.pull_request\.head|github\.head_ref/;

// Đếm theo luật trong MỘT tệp YAML (quét dòng, không cần bộ đọc YAML) → { ident: [số dòng…] }
export function scan(text) {
  const out = { 'self-repository': [], 'template-injection': [], 'unpinned-uses': [], 'dangerous-triggers': [] };
  const L = text.split('\n');
  for (let i = 0; i < L.length; i++) {
    const ln = L[i], uses = ln.match(/^\s*(?:-\s*)?uses:\s*['"]?([^\s'"#]+)/);
    if (uses) {
      const u = uses[1];
      if (u.startsWith('./')) out['self-repository'].push(i + 1);
      else if (!u.startsWith('docker://') && !/^actions\//.test(u) && !/@[0-9a-f]{40}$/.test(u)) out['unpinned-uses'].push(i + 1);
    }
    const run = ln.match(/^(\s*)(?:-\s*)?run:\s*(.*)$/);
    if (run) {
      const ind = run[1].length, inline = run[2].trim(), body = [];
      if (/^[|>][+-]?\d*\s*(#.*)?$/.test(inline)) { for (let j = i + 1; j < L.length && (/^\s*$/.test(L[j]) || L[j].search(/\S/) > ind); j++) body.push([j + 1, L[j]]); }
      else body.push([i + 1, inline]);
      for (const [no, b] of body) for (const m of b.matchAll(/\$\{\{([^}]*)\}\}/g)) if (!SAFE.test(m[1])) out['template-injection'].push(no);
    }
  }
  if (/^\s*pull_request_target\s*:|\bpull_request_target\b/m.test(text) && L.some(l => /^\s*(ref|repository):/.test(l) && UNSAFE_PR.test(l))) out['dangerous-triggers'].push(1);
  return out;
}

export function compare(file, now, was) {
  const worse = [];
  for (const k of Object.keys(now)) if (now[k].length > (was[k] || []).length) worse.push(`${k}|${file}: ${now[k].length} > ${(was[k] || []).length} (dòng ${now[k].join(', ')})`);
  return worse;
}

if (isMain(import.meta.url)) {
  const i = process.argv.indexOf('--base'), base = i > 0 ? process.argv[i + 1] : 'HEAD';
  const sh = a => { const r = spawnSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout : null; };
  const files = (sh(['diff', '--name-only', base, '--', '.github']) || '').split('\n').filter(f => /^\.github\/.*\.ya?ml$/.test(f));
  const worse = [];
  for (const f of files) {
    if (!existsSync(f)) continue;
    const was = scan(sh(['show', `${base}:${f}`]) || '');
    worse.push(...compare(f, scan(readFileSync(f, 'utf8')), was));
  }
  console.log('ℹ chưa chạy zizmor thật (không có zizmor trên máy) – đây là bộ kiểm nhẹ; CI vẫn chạy zizmor-ratchet');
  if (worse.length) { console.log(`✗ zizmor-lite: phát hiện MỚI so với ${base}:\n  ${worse.join('\n  ')}\n  (self-repository: mỗi workflow chỉ được giữ số \`uses: ./…\` hiện có; ghim SHA action bên thứ ba; đưa \${{ }} vào env: thay vì run:)`); process.exit(1); }
  console.log(`✓ zizmor-lite: ${files.length} tệp .github đã đổi, không khoá nào tăng so với ${base}`);
}
