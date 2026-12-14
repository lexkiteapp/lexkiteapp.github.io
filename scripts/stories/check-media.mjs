// Gác ảnh truyện tranh LexKite City trên kho media (docs/specs/lexkite-city.md). Đọc content/stories/city-*.json rồi kiểm với kho THẬT:
//  1) đủ tệp: mỗi khung hai cỡ (1280 + -720), mỗi tập một bìa; mỗi seri ≤ 100 MB, cỡ 720 ≤ 100 KB, cỡ 1280 ≤ 220 KB
//  2) CDN: cả hai kho (Pages, raw) trả 200/206 image/webp, đúng đầu tệp WebP, đúng tỉ lệ khung ghi trong nội dung (khỏi nhảy bố cục)
// Thiếu/sai một tệp = thoát 1. Chạy: node scripts/stories/check-media.mjs [--sample N]  (mặc định kiểm hết ở Pages, mẫu 60 ở raw)
import fs from 'node:fs';
import { isMain } from '../lib/is-main.mjs';
const DIR = new URL('../../content/stories/', import.meta.url), REPO = 'lexkiteapp/lexkite-media-4';
const HOSTS = [`https://lexkiteapp.github.io/lexkite-media-4/`, `https://raw.githubusercontent.com/${REPO}/main/`];
const at = process.argv.indexOf('--sample'), SAMPLE = at > 0 ? +process.argv[at + 1] : 0;

/** Mọi tệp ảnh kịch bản cần: [đường dẫn, tỉ lệ cao/rộng] (thuần – test: stories-city.mjs). */
export const wanted = list => list.flatMap(x => { const d = `city/${x.id.slice(5).replace('-', '/')}/`; return [[`${d}${x.cover.img}.webp`, x.cover.h / 640], ...x.chapters.flatMap(c => c.sentences.flatMap(s => ['', '-720'].map(z => [`${d}${s.img}${z}.webp`, s.h / 1080])))]; });
/** Rộng × cao từ 30 byte đầu của WebP (VP8 / VP8L / VP8X), sai định dạng → null. */
export const webpSize = b => {
  if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const k = b.toString('latin1', 12, 16);
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : null;
};
/** So danh sách cần với danh sách có trong kho (đường dẫn → byte) → mảng lỗi. */
export const audit = (want, have) => {
  const bad = [], by = {}; let sum = 0;
  for (const [p] of want) { const n = have.get(p); if (n == null) { bad.push(`thiếu ${p}`); continue; } sum += n; const se = p.split('/')[1]; by[se] = (by[se] || 0) + n; const max = (p.endsWith('-720.webp') ? 100 : 220) * 1024; if (n > max) bad.push(`quá nặng ${p}: ${Math.round(n / 1024)} KB`); }
  for (const [se, n] of Object.entries(by)) if (n > 100 * 1024 * 1024) bad.push(`seri ${se} ${(n / 1048576).toFixed(1)} MB > 100 MB`);
  return { bad, sum };
};

/** Chờ bao lâu khi CDN báo 429 (ms): theo Retry-After (giây), không có → 30 s × lần, tối đa 120 s (thuần – test). */
export const coolMs = (retryAfter, i) => Math.min(120, +retryAfter > 0 ? +retryAfter : 30 * i) * 1000;
const sleep = ms => new Promise(r => setTimeout(r, ms)); let pauseTo = 0;
// Nhiều nghìn tệp → GitHub Pages chặn nhịp (429): MỌI luồng cùng nghỉ rồi thử lại; hết 8 lần vẫn 429 thì trả về để báo đỏ.
const get = async (u, init, n = 4, n429 = 8) => { for (let i = 1, k = 1; ;) { while (Date.now() < pauseTo) await sleep(pauseTo - Date.now()); try { const r = await fetch(u, { ...init, signal: AbortSignal.timeout(20000) }); if (r.status === 429 && k <= n429) { pauseTo = Math.max(pauseTo, Date.now() + coolMs(r.headers.get('retry-after'), k++)); continue; } if (r.status < 500 || i >= n) return r; } catch (e) { if (i >= n) throw e; } await sleep(1500 * i++); } };
async function main() {
  const list = fs.readdirSync(DIR).filter(f => /^city-s\d\d-e\d\d\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8'))), want = wanted(list);
  if (!want.length) throw new Error('không thấy nội dung city-*.json');
  const tk = process.env.GITHUB_TOKEN, r = await get(`https://api.github.com/repos/${REPO}/git/trees/main:city?recursive=1`, { headers: { 'User-Agent': 'lexkite-ci', ...(tk ? { Authorization: 'Bearer ' + tk } : {}) } });
  if (!r.ok) throw new Error('GitHub API ' + r.status); const tree = await r.json(); if (tree.truncated) throw new Error('danh sách tệp bị cắt');
  const { bad, sum } = audit(want, new Map(tree.tree.filter(x => x.type === 'blob').map(x => ['city/' + x.path, x.size])));
  for (const [h, host] of HOSTS.entries()) {
    const n = SAMPLE || (h ? 60 : want.length), step = Math.max(1, Math.floor(want.length / n)), Q = want.filter((_, i) => i % step === 0); let k = 0, c206 = 0;
    await Promise.all(Array.from({ length: 12 }, async () => { while (k < Q.length) { const [p, ratio] = Q[k++]; try {
      const x = await get(host + p, { headers: { Range: 'bytes=0-63' } }), b = Buffer.from(await x.arrayBuffer()), z = webpSize(b); if (x.status === 206) c206++;
      if (![200, 206].includes(x.status)) bad.push(`${x.status} ${host}${p}`); else if (!/image\/webp/.test(x.headers.get('content-type') || '') || !z) bad.push(`không phải WebP ${host}${p}`); else if (Math.abs(z[1] / z[0] - ratio) > 0.006) bad.push(`sai tỉ lệ ${p}: ${z.join('×')}`);
    } catch (e) { bad.push(`${(e && e.message) || e} ${host}${p}`); } } }));
    console.log(`${new URL(host).host}: kiểm ${Q.length} tệp, ${c206} trả 206`);
  }
  if (bad.length) { bad.slice(0, 20).forEach(x => console.error('✗ ' + x)); console.error(`✗ check-media: ${bad.length} lỗi`); process.exit(1); }
  console.log(`✓ check-media: ${list.length} tập · ${want.length} ảnh đủ, ${(sum / 1048576).toFixed(1)} MB`);
}
if (isMain(import.meta.url)) await main();
