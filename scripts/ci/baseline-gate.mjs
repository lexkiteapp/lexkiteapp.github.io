// baseline-gate (30/11): PR sửa baseline ratchet của một workflow nặng PHẢI chạy cổng của nó dù không nhãn ready/ready-heavy
//   (luật 18 bỏ qua việc nặng trên PR; #2427 hạ frame-consistency.known.json bằng tay khi cổng skipped). MỘT bảng file → workflow ở đây, mọi workflow dùng chung.
//   node scripts/ci/baseline-gate.mjs --repo o/r --pr N --workflow qa-bot.yml     in `baseline=true|false` (+ ghi $GITHUB_OUTPUT); API/đọc lỗi → true (mở cổng, không mất kiểm)
//   node scripts/ci/baseline-gate.mjs --files a,b --workflow qa-bot.yml          (thử tay)
// Không thuộc bảng: admin-tabs.baseline.json (chạy trong npm test – làn nhanh, mọi PR) · chrome-fit-baseline.json (chrome-fit.yml là fast-lane, chạy trực tiếp khi paths khớp).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

/** workflow (tên tệp trong .github/workflows) → baseline ratchet (tệp cố định) mà đổi nó thì cổng nặng của workflow đó bắt buộc chạy. */
export const BASELINES = {
  'frame-consistency.yml': ['scripts/test/frame-consistency.known.json'],
  'qa-bot.yml': ['scripts/test/qa-bot-baseline.json', 'scripts/test/nav-sweep.known.json'],
  'web-sweep.yml': ['scripts/test/web-sweep.known.json'],
  'teacher-native.yml': ['scripts/test/teacher-native.known.json'],
};

/** Hàm thuần: PR (danh sách tệp) có đổi baseline của workflow này không? Workflow không có trong bảng → false. */
export const baselineChanged = (workflow = '', files = []) => (BASELINES[String(workflow).split('/').pop()] || []).some(b => files.includes(b));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), arg = k => { const i = a.indexOf(k); return i < 0 ? '' : a[i + 1] || ''; };
  const wf = arg('--workflow');
  let r;
  if (arg('--files')) r = baselineChanged(wf, arg('--files').split(','));
  else {
    try {
      const files = JSON.parse(execFileSync('gh', ['api', '--paginate', '--slurp', `repos/${arg('--repo')}/pulls/${arg('--pr')}/files?per_page=100`], { encoding: 'utf8', maxBuffer: 1 << 26 })).flat().map(f => f.filename);
      r = baselineChanged(wf, files);
    } catch (e) { r = true; console.log(`::notice::baseline-gate: không đọc được tệp PR (${String(e.message).split('\n')[0]}) → mở cổng`); }
  }
  console.log(`baseline=${r}`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `baseline=${r}\n`);
}
