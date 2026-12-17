#!/usr/bin/env node
// Chuẩn bài ngữ pháp 6 phần theo ngôn ngữ đích (docs/specs/grammar-6part-tl.md, GAP-JA-KO §9 lô 3) – tầng 0, chỉ đọc repo:
//   (1) giải thích gx/en.json x ≥ 400 ký tự · (2) công thức · (3) ≥ 2 lỗi hay gặp (sai/đúng + "vì sao" 15 ngôn ngữ) · (4) ≥ 2 ví dụ (câu tl + en)
//   (5) "vì sao sai" cho TỪNG phương án nhiễu của câu điền từ (15 ngôn ngữ) · (6) ≥ 8 bài tập, đủ dạng (CHỈ BÁO CÁO: máy bài tập tl mới có 1 dạng – cloze).
// Điểm CHƯA có trường mới = "chưa chuyển" (đếm, không đỏ); điểm đã có BẤT KỲ trường mới nào phải đạt đủ (1)–(5).
// Dùng: node scripts/content-qa/grammar-6part.mjs --tl ko   → kiểm + ghi reports/grammar-6part-ko.json
//       --inv/--gx/--drills/--report: tệp/thư mục thay thế (test hồi quy scripts/test/grammar-6part.mjs)
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { ROOT, TL_RULES } from '../target/lib.mjs';

const P = f => path.resolve(ROOT, f), rd = f => fs.readFileSync(P(f), 'utf8'), ex = f => fs.existsSync(P(f)) || fs.existsSync(P(f) + '.gz'), J = f => JSON.parse(fs.existsSync(P(f)) ? rd(f) : zlib.gunzipSync(fs.readFileSync(P(f) + '.gz')).toString('utf8')); // .gz: gx/<l>.json.gz (STORAGE §2d)
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const TL = arg('--tl', ''), TD = `content/target/${TL}`;
if (!/^[a-z]{2}$/.test(TL) || TL === 'en' || !ex(`${TD}/grammar-inventory.json`) || !ex(`${TD}/gx/en.json`)) { console.log(`✗ grammar-6part: --tl "${TL}" không có ${TD}/grammar-inventory.json + gx/en.json`); process.exit(1); }
const INV = arg('--inv', `${TD}/grammar-inventory.json`), GXD = arg('--gx', `${TD}/gx`), DR = arg('--drills', `${TD}/drills.json`), REPORT = arg('--report', `reports/grammar-6part-${TL}.json`);
const L15 = ['en', 'vi', ...rd('scripts/i18n-langs.txt').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'))];
const MIN_X = 400, MAX_X = 600, MIN_WHY = 25, MIN_EX = 8, EN_TYPES = 7; // en: 7 dạng bài ngữ pháp (fill · verb · form · rewrite · combine · error · own) + trắc nghiệm
const SCRIPT = { ko: /\p{Script=Hangul}/u, ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u }[TL] || /\p{L}/u;
const LINT = TL_RULES[TL]?.lint || [], VN = /[ơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđă]/i;
const NEW_INV = ['formula', 'mistakes', 'examples'], NEW_GX = ['mw', 'ow'];

const pts = J(INV).points || [], cloze = J(DR).cloze || {};
const GX = Object.fromEntries(L15.map(l => [l, ex(`${GXD}/${l}.json`) ? J(`${GXD}/${l}.json`) : {}]));
const errs = [], E = m => errs.push(m), str = s => typeof s === 'string' && s.trim().length > 0;
const rows = [];
for (const p of pts) {
  const id = p.id, w = `${TL}/${id}`, items = cloze[id] || [];
  const migrated = NEW_INV.some(k => k in p) || L15.some(l => NEW_GX.some(k => GX[l][id] && k in GX[l][id]));
  const types = new Set(items.length ? ['cloze'] : []), exN = items.length; // máy bài tập tl hiện chỉ có câu điền từ 4 lựa chọn (drill-pack 'g')
  rows.push({ id, level: p.level, migrated, exercises: exN, types: types.size });
  if (!migrated) continue;
  const n0 = errs.length;
  // (1) giải thích
  const x = String(GX.en[id]?.x || '');
  if (x.length < MIN_X) E(`${w}: giải thích en ${x.length} ký tự < ${MIN_X}`);
  // (2) công thức (chữ tl + ký hiệu, không dịch)
  if (!str(p.formula) || !SCRIPT.test(p.formula) || p.formula.length > 160) E(`${w}: formula phải là chuỗi có chữ ${TL}, ≤ 160 ký tự`);
  // (3) lỗi hay gặp: câu sai/đúng tl; câu đúng qua lint tl
  const M = Array.isArray(p.mistakes) ? p.mistakes : [];
  if (M.length < 2) E(`${w}: cần ≥ 2 lỗi hay gặp (có ${M.length})`);
  M.forEach((m, i) => {
    if (!str(m?.wrong) || !str(m?.right) || m.wrong === m.right || !SCRIPT.test(m.wrong + m.right)) E(`${w}: mistakes[${i}] cần wrong ≠ right, câu ${TL}`);
    else if (LINT.some(re => re.test(m.right))) E(`${w}: mistakes[${i}].right lệch chuẩn ${TL}: ${m.right}`);
  });
  if (new Set(M.map(m => m?.wrong)).size !== M.length) E(`${w}: mistakes trùng câu sai`);
  // (4) ví dụ: câu tl qua lint + bản dịch en
  const X = Array.isArray(p.examples) ? p.examples : [];
  if (X.length < 2) E(`${w}: cần ≥ 2 ví dụ (có ${X.length})`);
  X.forEach((e, i) => {
    if (!str(e?.s) || !SCRIPT.test(e.s) || LINT.some(re => re.test(e.s))) E(`${w}: examples[${i}].s phải là câu ${TL} chuẩn`);
    if (!str(e?.en) || VN.test(e.en) || !/^[\p{Script=Latin}\p{N}\p{P}\p{S}\s]+$/u.test(e.en)) E(`${w}: examples[${i}] thiếu bản dịch en`);
  });
  if (new Set(X.map(e => e?.s)).size !== X.length) E(`${w}: examples trùng câu`);
  // (5) "vì sao sai" từng phương án nhiễu (theo chuỗi phương án, trong phạm vi điểm)
  if (items.length < 3) E(`${w}: cần ≥ 3 câu điền từ để gắn "vì sao sai" (có ${items.length})`);
  const dis = [...new Set(items.flatMap(it => (it.o || []).filter(o => o !== it.a)))];
  // 15 ngôn ngữ: t/x có, x ≤ 600; mw khớp số lỗi; ow phủ đúng tập phương án nhiễu
  for (const l of L15) {
    const g = GX[l][id], wl = `${w} gx/${l}`;
    if (!g || !str(g.t) || !str(g.x)) { E(`${wl}: thiếu t/x`); continue; }
    if (g.x.length > MAX_X) E(`${wl}: x ${g.x.length} ký tự > ${MAX_X}`);
    const tx = s => { if (!str(s)) return 'rỗng'; if (l === 'en' && s.trim().length < MIN_WHY) return `< ${MIN_WHY} ký tự`; if (l !== 'vi' && VN.test(s)) return 'lẫn tiếng Việt'; return ''; };
    const mw = Array.isArray(g.mw) ? g.mw : [];
    if (mw.length !== M.length) E(`${wl}: mw có ${mw.length} mục, mistakes có ${M.length}`);
    mw.forEach((s, i) => { const b = tx(s) || (l !== 'en' && s === GX.en[id]?.mw?.[i] ? 'chưa dịch (trùng en)' : ''); if (b) E(`${wl}: mw[${i}] ${b}`); });
    const ow = g.ow && typeof g.ow === 'object' ? g.ow : {};
    for (const d of dis) if (!(d in ow)) E(`${wl}: thiếu "vì sao sai" cho phương án "${d}"`);
    for (const [k, s] of Object.entries(ow)) {
      if (!dis.includes(k)) { E(`${wl}: ow "${k}" không phải phương án nhiễu của điểm`); continue; }
      const b = tx(s) || (l !== 'en' && s === GX.en[id]?.ow?.[k] ? 'chưa dịch (trùng en)' : ''); if (b) E(`${wl}: ow "${k}" ${b}`);
    }
  }
  rows.at(-1).pass = errs.length === n0;
}
const mig = rows.filter(r => r.migrated), full = mig.filter(r => r.pass), exOk = mig.filter(r => r.exercises >= MIN_EX && r.types >= EN_TYPES);
const report = { tl: TL, points: rows.length, migrated: mig.length, passing: full.length, notMigrated: rows.length - mig.length,
  exercises: { rule: `≥ ${MIN_EX} bài, ≥ ${EN_TYPES} dạng (chỉ báo cáo – máy bài tập ${TL} mới có dạng cloze)`, met: exOk.length, ofMigrated: mig.length, typesAvailable: ['cloze'] },
  migratedIds: mig.map(r => r.id), errors: errs.length };
fs.mkdirSync(path.dirname(P(REPORT)), { recursive: true });
fs.writeFileSync(P(REPORT), JSON.stringify(report, null, 1) + '\n');
const tail = `${full.length}/${rows.length} điểm đủ 6 phần, ${report.notMigrated} chưa chuyển · bài tập ≥ ${MIN_EX} + ${EN_TYPES} dạng: ${exOk.length}/${mig.length} (báo cáo)`;
if (errs.length) { errs.slice(0, 60).forEach(e => console.log('✗', e)); if (errs.length > 60) console.log(`… +${errs.length - 60} lỗi`); console.log(`✗ grammar-6part --tl ${TL}: ${errs.length} lỗi · ${tail}`); process.exit(1); }
console.log(`✓ grammar-6part --tl ${TL}: ${tail}`);
