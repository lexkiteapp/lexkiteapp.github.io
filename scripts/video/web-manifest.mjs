#!/usr/bin/env node
// Soát lô manifest video + gỡ xuất bản (CU2, docs/plans/cinema-upgrade.md). Logic thuần: scripts/lib/video-web.mjs.
//   node scripts/video/web-manifest.mjs check   <lô.json>                    chỉ đọc: schema, id/slug trùng, URL ngoài media.lexkite.com, score < 90, trần lô; in diff; lỗi → thoát 1
//   node scripts/video/web-manifest.mjs apply   <lô.json>                    chỉ chạy khi $CI: soát rồi thêm lô vào web/data/videos.json
//   node scripts/video/web-manifest.mjs unpublish <id> --reason "<lý do>"    bỏ mục khỏi videos.json, ghi content/video/web/retired.json (media giữ nguyên)
//   node scripts/video/web-manifest.mjs restore <id>                         đưa mục từ retired.json về đúng chỗ cũ
import fs from 'node:fs';
import { MANIFEST, RETIRED, readJSON, checkBatch, applyBatch, unpublishItem, restoreItem, stringifyManifest } from '../lib/video-web.mjs';
import { isMain } from '../lib/is-main.mjs';

const now = () => new Date().toISOString().slice(0, 19) + 'Z';
const die = m => { console.error('✗ ' + m); process.exit(1); };

function report(r) {
  const fmt = o => Object.entries(o).map(([k, v]) => `${k}×${v}`).join(' ') || '-';
  console.log(`+ ${r.added.length} mục: ${r.added.join(', ') || '-'}`);
  console.log(`  CEFR: ${fmt(r.byCefr)} · mẫu: ${fmt(r.byTemplate)} · tổng sau lô: ${r.total}`);
}
function loadBatch(file) {
  if (!file) die('thiếu <lô.json>');
  const b = readJSON(file); if (!b) die(`không đọc được ${file}`);
  const cur = readJSON(MANIFEST); if (!cur) die(`không đọc được ${MANIFEST}`);
  return { b, cur, r: checkBatch(b, cur) };
}

export function main(argv = process.argv.slice(2), env = process.env) {
  const [cmd, arg] = argv, flag = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : ''; };
  if (cmd === 'check' || cmd === 'apply') {
    if (cmd === 'apply' && !env.CI) die('apply chỉ chạy trên CI ($CI) – chạy `check` ở máy');
    const { b, cur, r } = loadBatch(arg);
    report(r);
    if (r.errors.length) { r.errors.forEach(e => console.error('✗ ' + e)); die(`${r.errors.length} lỗi – không ghi gì`); }
    if (cmd === 'apply') { fs.writeFileSync(MANIFEST, stringifyManifest(applyBatch(cur, b, now()))); console.log(`✓ đã ghi ${MANIFEST}`); }
    else console.log('✓ check: lô hợp lệ (chưa ghi gì)');
  } else if (cmd === 'unpublish') {
    const man = readJSON(MANIFEST), ret = readJSON(RETIRED, { version: 1, items: [] });
    let o; try { o = unpublishItem(man, ret, arg, flag('--reason'), now()); } catch (e) { die(e.message); }
    fs.writeFileSync(MANIFEST, stringifyManifest(o.manifest)); fs.writeFileSync(RETIRED, stringifyManifest(o.retired));
    console.log(`✓ đã gỡ ${arg} (media giữ nguyên) – khôi phục: restore ${arg}`);
  } else if (cmd === 'restore') {
    const man = readJSON(MANIFEST), ret = readJSON(RETIRED, { version: 1, items: [] });
    let o; try { o = restoreItem(man, ret, arg); } catch (e) { die(e.message); }
    fs.writeFileSync(MANIFEST, stringifyManifest(o.manifest)); fs.writeFileSync(RETIRED, stringifyManifest(o.retired));
    console.log(`✓ đã đưa ${arg} về ${MANIFEST}`);
  } else die('dùng: check <lô.json> | apply <lô.json> (CI) | unpublish <id> --reason "…" | restore <id>');
}
if (isMain(import.meta.url)) main();
