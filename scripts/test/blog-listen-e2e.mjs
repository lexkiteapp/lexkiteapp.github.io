// 🎧 "Nghe bài viết" – e2e trên tệp THẬT ở GitHub Release (blog-listen.yml job e2e, sau khi dựng tiếng; không thuộc npm test vì cần mạng + tệp đã phát hành).
// Máy: WebKit desktop, iPhone 13 (WebKit), Pixel 7 (Chrome thật – Chromium của Playwright không giải mã AAC). Mỗi bài thử nghiệm:
// bấm nút → phần tử âm thanh `playing` + currentTime tăng; lần phát đầu (bấm → playing) < 1,5 s; tua 60 % → phát tiếp từ đó; tô sáng câu; 0 lỗi console.
//   node scripts/test/blog-listen-e2e.mjs <thư mục site đã build: web + blog> [máy,…]
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
import { chromium, webkit, devices } from 'playwright';
import { PILOT, jsonPath } from '../blog-listen/lib.mjs';

const ROOT = path.resolve(process.argv[2] || '.site'), OUT = 'out/blog-listen-e2e', FIRST_MS = 1500;
const MACHINES = { 'webkit-desktop': [webkit, devices['Desktop Safari']], 'iphone-13': [webkit, devices['iPhone 13']], 'pixel-7': [chromium, devices['Pixel 7'], { channel: 'chrome' }] };
const want = (process.argv[3] || Object.keys(MACHINES).join(',')).split(','), LANG = process.argv[4] || 'en';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  if (q.url.startsWith('/api/')) { r.writeHead(204); return r.end(); } // máy di động gửi /api/hit (CTA cài app) – bản tĩnh không có Functions
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
const base = `http://localhost:${srv.address().port}`;
fs.mkdirSync(OUT, { recursive: true });
// bài mẫu: PILOT nếu có, không thì 2 bài đầu đã có tiếng của ngôn ngữ đó
const dir = path.dirname(jsonPath(LANG, 'x')), have = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)) : [];
const pilot = (PILOT[LANG] || []).filter(s => have.includes(s)), slugs = pilot.length ? pilot : have.slice(0, 2);
if (!slugs.length) { console.error('✗ chưa có bài nào có tiếng (content/blog/listen/<lang>/*.json)'); process.exit(1); }
const rows = [], bad = [];
for (const m of want) {
  const [type, dev, launch = {}] = MACHINES[m];
  let br; try { br = await type.launch(launch); } catch (e) { if (!launch.channel) throw e; br = await type.launch(); console.log(`${m}: không có Chrome thật → Chromium của Playwright`); }
  for (const slug of slugs) {
    const ctx = await br.newContext({ ...dev }), page = await ctx.newPage(), errs = [];
    // chỉ tính lỗi của trang và của nút nghe; tài nguyên bên thứ ba chặn khi chạy cục bộ (quảng cáo, phân tích) không thuộc tính năng này
    page.on('console', x => { if (x.type() === 'error' && !/googlesyndication|google-analytics|cloudflareinsights|doubleclick|adtrafficquality|fonts\.g/.test(x.text() + (x.location().url || ''))) errs.push(x.text()); });
    page.on('pageerror', e => errs.push(String(e)));
    const row = { machine: m, slug };
    try {
      await page.goto(`${base}/${LANG}/blog/${slug}/`, { waitUntil: 'load' });
      const btn = page.locator('[data-listen]'); await btn.waitFor({ timeout: 10000 });
      row.label = (await btn.innerText()).replace(/\s+/g, ' ').trim();
      await btn.click();
      await page.waitForFunction(() => { const a = window.__lkListen && window.__lkListen.audio; return a && !a.paused && a.currentTime > 0.3; }, null, { timeout: 20000 });
      row.firstPlayMs = await page.evaluate(() => document.querySelector('[data-listen]')._first);
      row.dur = await page.evaluate(() => window.__lkListen.audio.duration);
      await page.waitForFunction(() => (window.CSS && CSS.highlights && CSS.highlights.get('lk-listen') && CSS.highlights.get('lk-listen').size) || document.querySelector('.lk-reading'), null, { timeout: 8000 }).then(() => { row.highlight = true; }, () => { row.highlight = false; });
      await page.evaluate(() => { const s = document.querySelector('.lk-listen-bar input'); s.value = 600; s.dispatchEvent(new Event('input')); });
      const at = await page.evaluate(() => window.__lkListen.audio.currentTime);
      await page.waitForFunction(t => window.__lkListen.audio.currentTime > t + 0.5 && !window.__lkListen.audio.paused, at, { timeout: 15000 });
      row.seekAt = Math.round(at / row.dur * 100);
      await page.screenshot({ path: `${OUT}/${m}-${slug}.png` });
      // thanh cố định: lùi/tới theo câu, dừng bằng nút tròn, đổi giao diện tối, đóng
      const t0 = await page.evaluate(() => window.__lkListen.audio.currentTime);
      await page.click('.lk-next'); await page.waitForFunction(t => window.__lkListen.audio.currentTime > t, t0, { timeout: 8000 });
      await page.click('.lk-pp'); await page.waitForFunction(() => window.__lkListen.audio.paused, null, { timeout: 5000 });
      const t1 = await page.evaluate(() => window.__lkListen.audio.currentTime);
      await page.click('.lk-prev'); await page.waitForFunction(t => window.__lkListen.audio.currentTime < t, t1, { timeout: 8000 });
      await page.click('.lk-restart'); await page.waitForFunction(() => { const a = window.__lkListen.audio; return !a.paused && a.currentTime < 5; }, null, { timeout: 8000 });
      await page.emulateMedia({ colorScheme: 'dark' }); await page.screenshot({ path: `${OUT}/${m}-${slug}-dark.png` });
      await page.click('.lk-x'); await page.waitForSelector('.lk-listen-bar', { state: 'detached', timeout: 5000 });
      if (!(row.firstPlayMs < FIRST_MS)) bad.push(`${m}/${slug}: lần phát đầu ${row.firstPlayMs} ms ≥ ${FIRST_MS}`);
      if (Math.abs(row.seekAt - 60) > 3) bad.push(`${m}/${slug}: tua tới ${row.seekAt}% (cần 60%)`);
      if (!row.highlight) bad.push(`${m}/${slug}: không tô sáng câu`);
    } catch (e) { bad.push(`${m}/${slug}: ${e.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/${m}-${slug}-fail.png` }).catch(() => {}); }
    row.consoleErrors = errs.length; if (errs.length) bad.push(`${m}/${slug}: ${errs.length} lỗi console: ${errs.slice(0, 3).join(' | ')}`);
    rows.push(row); console.log(JSON.stringify(row));
    await ctx.close();
  }
  await br.close();
}
srv.close();
fs.writeFileSync(`${OUT}/result.json`, JSON.stringify(rows, null, 1));
const md = `### 🎧 Nghe bài viết – e2e\n| máy | bài | phát đầu (ms) | tua | tô sáng | lỗi console |\n|---|---|---|---|---|---|\n${rows.map(r => `| ${r.machine} | ${r.slug} | ${r.firstPlayMs ?? '–'} | ${r.seekAt ?? '–'}% | ${r.highlight ? '✓' : '✗'} | ${r.consoleErrors} |`).join('\n')}\n${bad.map(b => `- ✗ ${b}`).join('\n')}\n`;
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md);
if (bad.length) { console.error(`✗ blog-listen-e2e: ${bad.length} lỗi`); process.exit(1); }
console.log(`✓ blog-listen-e2e: ${rows.length} lượt (${want.join(', ')}) – có tiếng, tua 60 %, phát đầu < ${FIRST_MS} ms, 0 lỗi console`);
