#!/usr/bin/env node
// Đo ĐỘ PHỦ kho ảnh từ vựng (chỉ đọc, 0 mạng, 0 credit): tổng nghĩa, có ảnh, thiếu theo cấp độ/loại từ, ảnh dùng chung (trùng), hạng nguồn (scene/icon/photo)
// + danh sách ƯU TIÊN sinh ảnh mới để xin chủ duyệt credit. Ảnh gắn theo word#pos (không theo ngôn ngữ): 15 ngôn ngữ dùng chung một ảnh.
//   node scripts/vocab-img/coverage.mjs [--json] [--md]
import { fileURLToPath } from 'node:url';
import { rd, key, normPos, loadAllPlus } from '../lexicon/lib.mjs';

export const FUNC = new Set(['det', 'conj', 'prep', 'pron']);          // hư từ → ô khái niệm tất định (concept.mjs), không vẽ AI
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export async function coverage() {
  const rows = (await loadAllPlus()).map(e => e.row);
  const IMG = JSON.parse(rd('content/lexicon/img.json')), img = IMG.items;
  const L = new Map(); for (const r of rows) L.set(key(r), { lv: r[8] || '?', pos: normPos(r[2]) });
  const byLv = {}, missPos = {}, missing = [];
  for (const [k, v] of L) {
    const b = (byLv[v.lv] ||= { total: 0, img: 0 }); b.total++;
    if (img[k]) b.img++; else { missing.push(k); missPos[v.pos] = (missPos[v.pos] || 0) + 1; }
  }
  const hashOf = x => x.h || (x.photo && x.photo.h);
  const H = new Map(); for (const k in img) { const h = hashOf(img[k]); if (h) (H.get(h) || H.set(h, []).get(h)).push(k); }
  const shared = [...H.values()].filter(a => a.length > 1).map(a => a.sort());
  const tier = {}; for (const k in img) { const t = img[k].kind === 'scene' ? 'scene(AI)' : (img[k].photo ? 'photo' : (img[k].src && img[k].src.tier) || '?'); tier[t] = (tier[t] || 0) + 1; }
  const iconByLv = {}; for (const k in img) if (!img[k].kind && L.has(k) && !img[k].photo) iconByLv[L.get(k).lv] = (iconByLv[L.get(k).lv] || 0) + 1;
  const missFunc = missing.filter(k => FUNC.has(L.get(k).pos)), missOther = missing.filter(k => !FUNC.has(L.get(k).pos));
  const imgNotInLex = Object.keys(img).filter(k => !L.has(k));
  const sharedKeys = shared.flatMap(a => a.slice(1));                 // mỗi nhóm giữ 1 chủ, còn lại cần ảnh riêng
  return { senses: L.size, withImg: Object.keys(img).length, coverage: +(Object.keys(img).length / L.size).toFixed(4), byLv, missPos, missing: missing.length,
    missFunc, missOther, shared, sharedKeys, tier, iconByLv, imgNotInLex, rejected: Object.keys(IMG.rejected || {}).length,
    priority: [
      { p: 'P0', what: 'ô khái niệm hư từ (concept.mjs, SVG tất định, 0 credit AI)', n: missFunc.length, cost: '0 credit; cần CI raster + đăng media (R2 đang frozen → kho GitHub)' },
      { p: 'P1', what: 'nghĩa dùng chung ảnh với từ anh em (ảnh riêng, luật §8.2 "lẫn từ anh em")', n: sharedKeys.length, cost: `~${sharedKeys.length} ảnh cảnh` },
      { p: 'P2', what: 'nghĩa còn thiếu không phải hư từ (idiom/cụm/n/v)', n: missOther.length, cost: `~${missOther.length} ảnh cảnh` },
      { p: 'P3', what: 'ảnh hạng icon emoji → nâng thành ảnh cảnh, theo cấp A1→C2', n: Object.values(iconByLv).reduce((a, b) => a + b, 0), cost: 'tối đa ~n ảnh cảnh (tuỳ chọn, sau P1–P2)' },
    ] };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = await coverage();
  if (process.argv.includes('--json')) { console.log(JSON.stringify(c)); process.exit(0); }
  const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : '0') + '%';
  console.log(`Nghĩa (word#pos): ${c.senses} · có ảnh: ${c.withImg} (${pct(c.withImg, c.senses)}) · thiếu: ${c.missing} (hư từ ${c.missFunc.length}, khác ${c.missOther.length}) · rejected: ${c.rejected} · ảnh ngoài kho từ: ${c.imgNotInLex.length}`);
  console.log('| Cấp | Tổng | Có ảnh | Thiếu |\n|---|---|---|---|');
  for (const l of LV) { const b = c.byLv[l]; if (b) console.log(`| ${l} | ${b.total} | ${b.img} | ${b.total - b.img} |`); }
  console.log('Thiếu theo loại từ: ' + JSON.stringify(c.missPos));
  console.log('Nguồn ảnh: ' + JSON.stringify(c.tier) + ' · icon theo cấp: ' + JSON.stringify(c.iconByLv));
  console.log(`Ảnh dùng chung: ${c.shared.length} nhóm / ${c.shared.flat().length} nghĩa`); for (const a of c.shared) console.log('  ' + a.join(', '));
  console.log('Ưu tiên:'); for (const p of c.priority) console.log(`  ${p.p} ${p.n} · ${p.what} · ${p.cost}`);
  if (c.missOther.length) console.log('Thiếu (không phải hư từ): ' + c.missOther.join(', '));
}
