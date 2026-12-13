#!/usr/bin/env node
// extension/app là BẢN SINH của web/ (build-extension.sh; docs/STORAGE.md §2c1): KHÔNG commit (tiết kiệm ~60 MB cây repo, 13/12).
// Tái phát 13/12: audio-v3 `git add` s3-index vào extension/app sau khi #4065 gỡ → 4 tệp quay lại git. Kiểm:
//  1) không tệp nào dưới extension/app/ được git theo dõi;
//  2) không workflow/script nào đưa đường dẫn extension/app/ vào lệnh commit/đẩy (commit-regen*, push-main.sh, git add).
import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
let bad = 0; const err = m => { console.error('✗ ext-app-untracked: ' + m); bad++; };
let tracked = []; try { tracked = execFileSync('git', ['ls-files', 'extension/app'], { encoding: 'utf8' }).split('\n').filter(Boolean); } catch { /* không phải git */ }
if (tracked.length) err(`${tracked.length} tệp extension/app đang trong git (vd. ${tracked.slice(0, 3).join(', ')}) → git rm --cached; nơi sinh phải ghi vào web/ (build-extension.sh dựng lại add-on)`);
const CMD = /commit-regen(?:-pr)?\.sh|push-main\.sh|\bgit(?:\s+-\S+\s+\S+)*\s+add\b/;
const files = [];
for (const d of ['.github/workflows', 'scripts']) (function walk(p) { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const f = path.join(p, e.name); if (e.isDirectory()) { if (!/node_modules|^test$/.test(e.name)) walk(f); } else if (/\.(ya?ml|mjs|sh)$/.test(e.name)) files.push(f); } })(d);
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    let cmd = lines[i], j = i; while (/\\\s*$/.test(cmd) && j + 1 < lines.length) cmd += ' ' + lines[++j].trim();
    if (/^\s*#/.test(lines[i]) || !CMD.test(cmd) || /^\s*(#|paths|paths-ignore)/.test(lines[i])) continue;
    if (/extension\/app\//.test(cmd.replace(/#.*$/, '')) && !/--check|strip|rm -rf|--exclude|ignore/.test(cmd)) err(`${f}:${i + 1} commit/đẩy đường dẫn extension/app/ (bản sinh không commit) – chỉ ghi nguồn web/`);
  }
}
if (bad) process.exit(1); console.log(`✓ ext-app-untracked: 0 tệp extension/app trong git, ${files.length} workflow/script không commit nó`);
