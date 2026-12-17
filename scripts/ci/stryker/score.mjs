// Điểm đột biến lõi SRS (web/js/core.js FSRS) từ out/stryker.json → tóm tắt + sàn chỉ tăng (floor.json). Đột biến sống = chỗ test chưa canh.
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('out/stryker.json', 'utf8')), floor = JSON.parse(fs.readFileSync('scripts/ci/stryker/floor.json', 'utf8')).score;
const ms = Object.values(d.files).flatMap(f => f.mutants.map(m => ({ ...m, src: f.source.split('\n') })));
const n = s => ms.filter(m => m.status === s).length, k = n('Killed') + n('Timeout'), all = k + n('Survived') + n('NoCoverage');
const md = x => String(x).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/`/g, "'"); // ô bảng markdown: thoát \ trước rồi |
const score = all ? Math.round(1000 * k / all) / 10 : 0;
const out = [`### Đột biến lõi SRS: ${score}% (${k}/${all} bị test bắt) – sàn ${floor}%`, '', '| dòng | đột biến | mã |', '|---|---|---|',
  ...ms.filter(m => m.status === 'Survived').slice(0, 60).map(m => `| ${m.location.start.line} | ${m.mutatorName} → \`${md(String(m.replacement || '').slice(0, 40))}\` | \`${md(m.src[m.location.start.line - 1].trim().slice(0, 70))}\` |`)];
console.log(out.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join('\n') + '\n');
if (score < floor) { console.log(`✗ điểm ${score}% < sàn ${floor}% – test lõi SRS yếu đi`); process.exit(1); }
