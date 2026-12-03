#!/usr/bin/env node
// Perf của bảng World đo trên dist TĨNH cục bộ, trung vị 5 lần (cách Lighthouse CI: numberOfRuns 5, aggregationMethod median-run) – #2328:
// điểm live lexkite.com dao động 94–99 (CDN/mạng/giờ) nên sàn bị nâng bởi một mẫu may. Dist cục bộ + 5 lần = ít nhiễu hơn; 0 lượt chạm prod.
// #2921: KHÔNG dùng spawnSync cho lighthouse – nó chặn vòng sự kiện của chính tiến trình đang chạy serve() → trang không bao giờ trả lời, mỗi lần treo tới timeout
//   (World 30/11: 3 lần × 240 s rồi bước 15' hết giờ, tiến trình mồ côi báo "Target closed"). Nay: spawn bất đồng bộ, mỗi lần một nhóm tiến trình riêng (Chrome riêng,
//   hết giờ/lỗi → giết cả nhóm, lần sau khởi động Chrome mới), hạn chót tổng < timeout bước, thử tối đa runs+3 lần để đủ runs lần hợp lệ; vẫn trung vị.
//   node scripts/world/lh-local.mjs [--root dist] [--runs 5] [--page en/]  → reports/world/lighthouse-local.json (cùng dạng một mục của reports/lighthouse.json)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Lần chạy có điểm trung vị (chẵn → lần thấp hơn ở giữa, bảo thủ như lighthouse.yml). runs = [{ score, ... }]. */
export function medianRun(runs) {
  const s = [...runs].sort((a, b) => a.score - b.score);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null;
}
const METRICS = ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index'];
export const summarize = (d, pages = 5) => ({
  url: d.finalDisplayedUrl, at: d.fetchTime, runs: pages, method: 'median-of-' + pages + ' local dist',
  scores: Object.fromEntries(Object.entries(d.categories).map(([k, v]) => [k, Math.round(v.score * 100)])),
  metrics: Object.fromEntries(METRICS.map(k => [k, d.audits[k].displayValue])),
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const root = arg('root', 'dist'), N = +arg('runs', 5), page = arg('page', 'en/');
  const { serve } = await import('../quality/serve.mjs'), { chromium } = await import('playwright');
  const srv = await serve(root, 0), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lhl-')), chrome = chromium.executablePath(), runs = [];
  // Cài lighthouse MỘT lần (không qua npx mỗi lần: npx không chuyển tín hiệu giết → mồ côi). Cài lỗi → dừng, World dùng reports/lighthouse.json.
  const inst = spawnSync('npm', ['i', '--no-save', '--no-audit', '--no-fund', '--prefix', tmp, 'lighthouse@12.2.1'], { stdio: 'inherit', timeout: 180e3 });
  const cli = path.join(tmp, 'node_modules/lighthouse/cli/index.js');
  if (inst.status !== 0 || !fs.existsSync(cli)) { srv.close(); console.error('✗ lh-local: không cài được lighthouse@12.2.1'); process.exit(1); }
  const RUN_MS = +arg('run-timeout', 120e3), END = Date.now() + +arg('budget', 12 * 60e3); // bước workflow 15'
  const once = out => new Promise(res => {
    const p = spawn(process.execPath, [cli, `${srv.origin}/${page}`, '--form-factor=mobile', '--only-categories=performance,accessibility,best-practices,seo', '--max-wait-for-load=45000', '--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu', '--output=json', `--output-path=${out}`, '--quiet'], { env: { ...process.env, CHROME_PATH: chrome }, stdio: 'inherit', detached: true });
    const kill = () => { try { process.kill(-p.pid, 'SIGKILL'); } catch { /* đã thoát */ } };
    const t = setTimeout(() => { kill(); res('hết giờ ' + RUN_MS / 1e3 + ' s'); }, Math.min(RUN_MS, Math.max(1, END - Date.now())));
    p.on('error', e => { clearTimeout(t); kill(); res(e.message); });
    p.on('exit', code => { clearTimeout(t); kill(); res(code === 0 ? null : 'mã ' + code); }); // giết cả nhóm: Chrome con không sống sót sang lần sau
  });
  for (let i = 1; runs.length < N && i <= N + 3 && END - Date.now() > 30e3; i++) {
    const out = path.join(tmp, `lh${i}.json`), err = await once(out);
    let d = null; try { d = !err && JSON.parse(fs.readFileSync(out, 'utf8')); } catch { /* json hỏng */ }
    if (!d || !d.categories || !d.categories.performance || d.categories.performance.score == null || d.runtimeError) { console.log(`::warning::lighthouse lần ${i} lỗi (${err || (d && d.runtimeError && d.runtimeError.code) || 'không có kết quả'}) – chạy lại với Chrome mới`); continue; }
    runs.push({ score: d.categories.performance.score, d });
    console.log(`lần ${i}: perf ${Math.round(d.categories.performance.score * 100)}`);
  }
  srv.close();
  const m = medianRun(runs);
  if (!m || runs.length < Math.ceil(N / 2)) { console.error(`✗ lh-local: chỉ ${runs.length}/${N} lần đo hợp lệ – không ghi số (World dùng reports/lighthouse.json)`); process.exit(1); }
  fs.mkdirSync('reports/world', { recursive: true });
  fs.writeFileSync('reports/world/lighthouse-local.json', JSON.stringify(summarize(m.d, runs.length), null, 1) + '\n');
  console.log(`✓ lh-local: trung vị ${runs.length} lần = ${Math.round(m.score * 100)} (${runs.map(r => Math.round(r.score * 100)).join(', ')})`);
}
