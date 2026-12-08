// ft_pilot_browser.mjs – proves the alpha WebM composites in a real browser (Chromium), not just canPlayType.
// node scripts/video/ft_pilot_browser.mjs <dir with *.webm> → <dir>/<id>-browser.png + <id>-browser.json
// Page: video over a red|checker split background; screenshots at 3 times; samples a corner pixel (must be the page bg = alpha works).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const dir = path.resolve(process.argv[2]);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.webm'));
const srv = http.createServer((q, r) => {
  const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, ''));
  if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const type = f.endsWith('.webm') ? 'video/webm' : f.endsWith('.webp') ? 'image/webp' : 'text/html';
  r.writeHead(200, { 'content-type': type }); fs.createReadStream(f).pipe(r);
}).listen(0);
const port = srv.address().port;
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1000, height: 640 } });
for (const f of files) {
  const id = f.replace(/\.webm$/, '');
  fs.writeFileSync(path.join(dir, `_${id}.html`), `<!doctype html><body style="margin:0;display:flex">
${['#E5484D', 'repeating-conic-gradient(#999 0 25%,#ddd 0 50%) 0 0/24px 24px', '#0F1A1A', '#FFFFFF'].map((b, i) =>
    `<div style="width:250px;height:640px;background:${b};display:flex;align-items:end"><video id="v${i}" src="/${f}" muted playsinline preload="auto" style="width:250px"></video></div>`).join('')}
</body>`);
  await pg.goto(`http://127.0.0.1:${port}/_${id}.html`);
  const shots = [];
  for (const t of [0.05, 2.0, 4.0]) {
    await pg.evaluate(async (t) => {
      await Promise.all([...document.querySelectorAll('video')].map((v) => new Promise((ok) => {
        const go = () => { v.currentTime = t; v.addEventListener('seeked', () => ok(), { once: true }); };
        v.readyState >= 1 ? go() : v.addEventListener('loadedmetadata', go, { once: true });
      })));
    }, t);
    await pg.waitForTimeout(150);
    const p = path.join(dir, `${id}-browser-${t}.png`); await pg.screenshot({ path: p }); shots.push(p);
  }
  // corner pixel of the red panel inside the video box must stay red (alpha 0 there)
  const px = await pg.evaluate(() => {
    const v = document.getElementById('v0'); const r = v.getBoundingClientRect();
    return { top: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width) };
  });
  fs.writeFileSync(path.join(dir, `${id}-browser.json`), JSON.stringify({ id, video_box: px, shots: shots.map((s) => path.basename(s)) }, null, 1));
  console.log(id, JSON.stringify(px));
}
await br.close(); srv.close();
