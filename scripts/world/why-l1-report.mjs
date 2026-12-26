#!/usr/bin/env node
/* Đo trục whyL1 THẬT theo ngôn ngữ (WORLD.md): điểm = TB 15 ngôn ngữ của min(1, số mục "vì sao"/200). Nguồn đếm = CHÍNH world-scorecard.whyLangs (một nguồn, không đếm lại).
 *   node scripts/world/why-l1-report.mjs        bảng: mỗi ngôn ngữ có bao nhiêu mục, phủ bao nhiêu/148 bài, còn thiếu bao nhiêu để đủ 200, loại lỗi (ngân hàng why-l1)
 *   node scripts/world/why-l1-report.mjs --json  cùng số liệu dạng JSON (gói Muse chữ MUSE-CHU_why-* đọc "missing" để không trùng bài đã có)
 * Ghi chú: "ngân hàng why-l1" = content/explain/why-l1/<l>.json (Muse đợt 15, 10×80) – CHƯA vào app/điểm; ghi riêng để thấy. docs/L1-NOTES.md §Đo độ phủ. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { whyLangs } from '../world-scorecard.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const LANGS = 'vi ja ko zh es fr pt de id th ar ru tr hi'.split(' '), PER = 200;
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function lessons() {
  const g = { window: {}, self: {} }; g.window = g; g.self = g; vm.createContext(g);
  for (const d of ['web/js/grammar', 'web/cpack/grammar']) for (const f of fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js'))) { try { vm.runInContext(rd(`${d}/${f}`), g); } catch { /* tệp cần DOM */ } }
  return (g.GRAMMAR || []).map(x => ({ id: x.id, unit: x.unit, level: x.level }));
}
export function report() {
  const G = lessons(), W = whyLangs(), out = { lessons: G.length, per: PER, langs: {} };
  for (const l of LANGS) {
    let notes = {}; try { const w = {}; new Function('window', rd(`web/cpack/grammar-l1/${l}.js`))(w); notes = (w.GRAMMAR_L1 || {}).notes || {}; } catch { /* thiếu tệp */ }
    const missing = G.filter(x => !(notes[x.id] || []).length), byUnit = {}; for (const x of missing) byUnit[x.unit] = (byUnit[x.unit] || 0) + 1;
    let bank = null; try { const a = JSON.parse(rd(`content/explain/why-l1/${l}.json`)), t = {}; for (const x of a) t[x.type] = (t[x.type] || 0) + 1; bank = { n: a.length, types: t }; } catch { /* không có ngân hàng */ }
    out.langs[l] = { count: W[l] || 0, notes: Object.values(notes).flat().length, lessons: G.length - missing.length, missing: missing.map(x => x.id), missingByUnit: byUnit, need: Math.max(0, PER - (W[l] || 0)), bank };
  }
  const r1 = x => Math.round(x * 10) / 10, sc = c => r1(Object.entries(c).reduce((s, [, n]) => s + Math.min(1, n / PER), 0) / 15 * 100);
  const all = { ...W }; out.score = sc(all);
  const lift = (ls) => { const c = { ...W }; for (const l of ls) c[l] = Math.max(c[l] || 0, PER); return sc(c); };
  out.projected = { 'ja ko zh es fr': lift(['ja', 'ko', 'zh', 'es', 'fr']), '+ pt de id th': lift(['ja', 'ko', 'zh', 'es', 'fr', 'pt', 'de', 'id', 'th']), '+ ar ru tr (đủ 14)': lift(LANGS) };
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const R = report();
  if (process.argv.includes('--json')) console.log(JSON.stringify(R, null, 1));
  else {
    console.log(`whyL1 = ${R.score} / 100 (đích ≥ 70) · ${R.lessons} bài ngữ pháp · đích ${R.per} mục/ngôn ngữ`);
    console.log('lang  mục  bài-có  còn-thiếu-mục  ngân-hàng(why-l1)');
    for (const l of LANGS) { const x = R.langs[l]; console.log(`${l.padEnd(5)} ${String(x.count).padStart(4)}  ${String(x.lessons).padStart(3)}/${R.lessons}  ${String(x.need).padStart(6)}        ${x.bank ? x.bank.n + ' ' + JSON.stringify(x.bank.types) : '–'}`); }
    console.log('dự phóng khi đủ 200:', JSON.stringify(R.projected));
  }
}
