#!/usr/bin/env node
// Đo THIẾU của kho từ#loại (hạng mục #22 ROADMAP-17-12): chỉ đọc, tất định, không mạng.
//   node scripts/lexicon/kho-thieu.mjs            → in tóm tắt
//   node scripts/lexicon/kho-thieu.mjs --write    → ghi content/lexicon/kho-thieu.json (báo cáo + sàn)
//   node scripts/lexicon/kho-thieu.mjs --check    → cổng: báo cáo khớp số đo thật VÀ không số "thiếu" nào tệ hơn sàn (chỉ đi xuống)
// Thiếu = ví dụ yếu (rỗng, không chứa từ, ≤5 từ, hoặc ≤6 từ ở B2–C2 – cùng định nghĩa gói Muse "ví dụ tự nhiên"), collocation (col), đồng nghĩa (syn), ảnh nghĩa (img.json).
import fs from 'node:fs';
import { rd, key, loadAllPlus } from './lib.mjs';
import { WORD_TARGET } from './target.mjs';
const REPORT = 'content/lexicon/kho-thieu.json', LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const all = await loadAllPlus(), rows = new Map(), setsOf = new Map();
for (const e of all) { const k = key(e.row); if (!rows.has(k)) rows.set(k, e.row); (setsOf.get(k) || setsOf.set(k, new Set()).get(k)).add(e.set || ''); }
const SYNL = fs.existsSync('content/lexicon/syn-lazy.json') ? JSON.parse(rd('content/lexicon/syn-lazy.json')) : {};
const img = JSON.parse(rd('content/lexicon/img.json')).items || {};
const wc = s => (String(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
const stem = w => { const s = w.toLowerCase().replace(/(e|y)$/, ''); return s.slice(0, Math.max(3, s.length - 1)); };
const weakEx = (r) => { const ex = String(r[5] || '').trim(); if (!ex) return true; const w = wc(ex), L = r[8]; return !ex.toLowerCase().includes(stem(r[0])) || w <= 5 || (w <= 6 && ['B2', 'C1', 'C2'].includes(L)); };
// gói Muse "ví dụ tự nhiên 1200" (content/muse-text/vi-du) – chờ áp vào kho; tính là ĐÃ XỬ LÝ để không giao trùng
const MUSE = new Set(); const vd = 'content/muse-text/vi-du'; if (fs.existsSync(vd)) for (const f of fs.readdirSync(vd).filter(f => /^ex-\d+\.json$/.test(f))) for (const r of JSON.parse(rd(`${vd}/${f}`)).items) MUSE.add(r.k);
const LISTS = { NGSL: s => /^ngsl/.test(s), AWL: s => /^(awl|nawl)/.test(s), BSL: s => /^(bsl|office)/.test(s) };
const fileSets = new Map(); for (const e of all) { const k = key(e.row), f = String(e.file || '').split('/').pop(); (fileSets.get(k) || fileSets.set(k, new Set()).get(k)).add(f); }
const by = {}, bump = (g, f) => { const o = by[g] || (by[g] = { n: 0, weakEx: 0, noCol: 0, noSyn: 0, noImg: 0 }); o.n++; for (const [a, b] of Object.entries(f)) if (b) o[a]++; };
const out = { target: WORD_TARGET, senseKeys: rows.size, gapToTarget: Math.max(0, WORD_TARGET - rows.size), museViDuStaged: MUSE.size };
let weakAll = 0, weakNotMuse = 0; const prio = [];
for (const [k, r] of rows) {
  const f = { weakEx: weakEx(r), noCol: !String(r[6] || '').trim(), noSyn: !String(r[7] || '').trim() && !SYNL[k], noImg: !img[k] };
  bump('all', f); bump('level:' + (r[8] || '?'), f);
  for (const [name, test] of Object.entries(LISTS)) if ([...(fileSets.get(k) || [])].some(test)) bump('list:' + name, f);
  if (f.weakEx) { weakAll++; if (!MUSE.has(k)) { weakNotMuse++; } }
  const miss = f.noCol + f.noSyn + f.noImg + (f.weakEx && !MUSE.has(k));
  if (miss) prio.push({ k, miss, lv: r[8] });
}
out.weakExNotInMusePack = weakNotMuse; out.by = Object.fromEntries(Object.entries(by).sort(([a], [b]) => a.localeCompare(b)));
// các cặp (từ#loại thiếu ≥1 trường) theo cấp – độ ưu tiên giao Muse: cấp thấp trước (tần suất cao), nhiều trường thiếu trước
out.needAny = Object.fromEntries(LV.map(l => [l, prio.filter(p => p.lv === l).length]));
const floorKeys = ['gapToTarget', 'weakExNotInMusePack'];
if (process.argv.includes('--write')) { const old = fs.existsSync(REPORT) ? JSON.parse(rd(REPORT)) : null; const floor = old?.floor || Object.fromEntries(floorKeys.map(k => [k, out[k]])); for (const k of floorKeys) floor[k] = Math.min(floor[k], out[k]); fs.writeFileSync(REPORT, JSON.stringify({ _doc: 'Số đo THIẾU của kho từ#loại (scripts/lexicon/kho-thieu.mjs; docs/LEXICON.md). floor = sàn chỉ đi xuống.', ...out, floor }, null, 1) + '\n'); console.log('ghi', REPORT); }
if (process.argv.includes('--check')) { const cur = JSON.parse(rd(REPORT)), errs = []; for (const k of floorKeys) if (out[k] > cur.floor[k]) errs.push(`${k}: ${out[k]} > sàn ${cur.floor[k]}`); const { floor, _doc, ...rep } = cur; if (JSON.stringify(rep) !== JSON.stringify(out)) errs.push('báo cáo cũ – chạy: node scripts/lexicon/kho-thieu.mjs --write');
  if (errs.length) { console.error('✗ kho-thieu:\n' + errs.join('\n')); process.exit(1); } console.log(`✓ kho-thieu: ${out.senseKeys}/${out.target} từ#loại (thiếu ${out.gapToTarget}) · ví dụ yếu chưa có gói ${out.weakExNotInMusePack}`); }
else console.log(JSON.stringify(out, null, 1));
