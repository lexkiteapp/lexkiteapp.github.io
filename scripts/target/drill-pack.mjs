// Gói luyện tập ngôn ngữ đích (es W2b · fr W2, --tl fr → web/cpack/fr/) (spanish-course.md §10): dựng web/cpack/es/{dr,gx-<ngôn ngữ>}.js từ NGUỒN
//   content/target/es/drills.json (câu điền từ tự soạn gắn điểm ngữ pháp A1–B1) + content/target/es/gx/<ngôn ngữ>.json (giải thích) + grammar-inventory.json.
// Bài CHIA ĐỘNG TỪ sinh ở đây bằng form()/tenses của conjugate.mjs (đáp án = bộ chia đã kiểm chéo Wiktionary 100 % ở conj-check.mjs) → không tay gõ dạng chia.
// Dùng: node scripts/target/drill-pack.mjs          (ghi gói)
//       node scripts/target/drill-pack.mjs --check [--lt]  (--lt = bắt buộc có LT_URL, CI target-content; gói khớp nguồn + bất biến; có LT_URL thì LanguageTool 0 lỗi trên mọi câu điền từ; CI trượt nếu lỗi)
import fs from 'node:fs';
import { readJSON, TL_RULES, ltErrors, ltPrefetch } from './lib.mjs';
import { TL_GEN } from './tl-gen.mjs';
import { LV, GX_LANGS, TLP, build, sayText, qualityOf, QUALITY_KEYS, QUALITY_MAX_POS } from './drill-lib.mjs';

// --quality [--bump]: cổng chất lượng mọi ngôn ngữ có drills.json (ratchet content/pipeline/target-quality-baseline.json; ngôn ngữ chưa có trong sổ phải sạch: a=c=d=e=0, b ≤ 30). --bump = ghi lại sổ khi số đo giảm.
if (process.argv.includes('--quality')) {
  const BF = 'content/pipeline/target-quality-baseline.json', tls = fs.readdirSync('content/target').filter(t => fs.existsSync(`content/target/${t}/drills.json`)).sort();
  const has = fs.existsSync(BF), boot = process.argv.includes('--bump') && !has, base = has ? readJSON(BF) : {}, cur = Object.fromEntries(tls.map(t => [t, qualityOf(t)])), bad = [];
  const next = Object.fromEntries(tls.map(t => {
    const b = base[t] || (boot ? cur[t] : { a: 0, b: QUALITY_MAX_POS, c: 0, d: 0, e: 0 }), c = cur[t];
    for (const k of QUALITY_KEYS) if (c[k] > b[k]) bad.push(`${t}: chỉ số ${k} = ${c[k]} > sổ ${b[k]}`);
    return [t, Object.fromEntries(QUALITY_KEYS.map(k => [k, Math.min(c[k], b[k])]))];
  }));
  if (bad.length) { console.error('✗ drill-quality (docs/research/target-quality-0612.md; sửa dữ liệu, không nới sổ):\n  - ' + bad.join('\n  - ')); process.exit(1); }
  const txt = JSON.stringify(next, null, 1) + '\n';
  if (process.argv.includes('--bump')) fs.writeFileSync(BF, txt);
  else if (!has) { console.error(`✗ thiếu ${BF} – chạy: node scripts/target/drill-pack.mjs --quality --bump`); process.exit(1); }
  else if (txt !== fs.readFileSync(BF, 'utf8')) console.log(`(số đo đã giảm hoặc có ngôn ngữ mới – nên chạy --bump để siết sổ)`);
  console.log('✓ drill-quality: ' + tls.map(t => `${t} a${cur[t].a} b${cur[t].b} c${cur[t].c} d${cur[t].d} e${cur[t].e}`).join(' · '));
  process.exit(0);
}

const ti = process.argv.indexOf('--tl'), TL = ti > 0 ? process.argv[ti + 1] : 'es';
if (!TLP[TL]) { console.error(`✗ tl "${TL}" chưa có dòng TLP (drill-lib.mjs)`); process.exit(2); }
const D = TLP[TL].D, OUT = TLP[TL].OUT, CHECK = process.argv.includes('--check');
const { files, dr, pts, cloze, lvs: LVS } = build(TL);
const PACKS = `web/packs/${TL}/`, dest = f => f.startsWith('@packs/') ? PACKS + f.slice(7) : OUT + f; // từ lộ trình → web/packs/<tl> (path-lib)
if (!CHECK) {
  fs.mkdirSync(OUT, { recursive: true });
  if (Object.keys(files).some(f => f.startsWith('@packs/'))) fs.mkdirSync(PACKS, { recursive: true });
  for (const [f, s] of Object.entries(files)) fs.writeFileSync(dest(f), s);
  console.log(`✓ drill-pack: ${Object.values(dr).flat().length} câu (${LVS.map(l => l + ' ' + dr[l].length).join(' · ')}), ${GX_LANGS.length} ngôn ngữ giải thích`);
  process.exit(0);
}

const errs = [], E = m => errs.push(m);
for (const [f, s] of Object.entries(files)) if (!fs.existsSync(dest(f)) || fs.readFileSync(dest(f), 'utf8') !== s) E(`${dest(f)} cũ so với nguồn – chạy: node scripts/target/drill-pack.mjs`);
for (const f of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) if (!files[f]) E(`${OUT}${f} mồ côi (không có trong nguồn)`);
for (const f of fs.existsSync(PACKS) ? fs.readdirSync(PACKS) : []) if (!files['@packs/' + f]) E(`${PACKS}${f} mồ côi (không có trong nguồn)`);
const VN = /[ơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđă]/i, en = readJSON(`${D}gx/en.json`), lint = TL_RULES[TL].lint || [], mix = TL_RULES[TL].mix;
const GXD = Object.fromEntries(GX_LANGS.map(l => [l, readJSON(`${D}gx/${l}.json`)])), kept = (id, seg) => GX_LANGS.filter(l => l !== 'en' && GXD[l][id] && GXD[l][id].x.includes(seg)).length;
for (const p of pts) {
  const cl = cloze[p.id] || [];
  if (cl.length < 3) E(`${p.id}: cần ≥ 3 câu điền từ (có ${cl.length})`);
  cl.forEach((it, i) => {
    const w = `${p.id}#${i + 1}`;
    if ((it.s.match(/___/g) || []).length !== 1) E(`${w}: cần đúng một ___`);
    if (!it.o.includes(it.a)) E(`${w}: đáp án không nằm trong phương án`);
    if (new Set(it.o).size !== it.o.length || it.o.length < 3 || it.o.length > 4) E(`${w}: phương án phải duy nhất, 3–4 mục`);
    if (!it.en) E(`${w}: thiếu bản dịch en`);
    const full = it.s.replace('___', it.a);
    if (lint.some(re => re.test(full))) E(`${w}: lệch chuẩn ${TL} (từ vùng/thông tục): ${full}`);
    if (mix && mix.informal.test(full) && mix.formal.test(full)) E(`${w}: trộn tu + vous: ${full}`);
    if (it.o.some(o => o !== it.a && it.s.replace('___', o) === full)) E(`${w}: phương án trùng đáp án`);
  });
  for (const l of GX_LANGS) {
    const g = GXD[l][p.id];
    if (!g || !g.t || !g.x) { E(`gx/${l}: thiếu ${p.id}`); continue; }
    if (g.x.length > 600 || g.t.length > 80) E(`gx/${l}/${p.id}: quá dài`);
    if (l !== 'vi' && VN.test(g.t + g.x)) E(`gx/${l}/${p.id}: lẫn tiếng Việt`);
    if (l !== 'en' && l !== TL && g.x === en[p.id].x) E(`gx/${l}/${p.id}: chưa dịch (trùng en)`);
    // ví dụ TBN trong "…" phải giữ nguyên: đoạn của bản en mà ĐA SỐ ngôn ngữ giữ nguyên là chữ TBN (đoạn còn lại là lời dịch tiếng Anh, được dịch)
    if (l !== 'en') for (const seg of en[p.id].x.match(/"[^"]+"/g) || []) if (kept(p.id, seg) >= 8 && !g.x.includes(seg)) E(`gx/${l}/${p.id}: mất/sửa ví dụ ${TL} ${seg}`);
  }
}
for (const l of LVS) for (const it of dr[l]) if (it[0] === 'c' && (!it[3] || /undefined/.test(it[3] + it[2]))) E(`chia động từ hỏng: ${it}`);
if (process.env.LT_URL) {
  const L = TL_GEN[TL].lt; let n = 0;
  await ltPrefetch(process.env.LT_URL, L, pts.flatMap(p => (cloze[p.id] || []).map(it => it.s.replace('___', it.a))));
  for (const p of pts) for (const it of cloze[p.id] || []) { n++; for (const m of await ltErrors(process.env.LT_URL, L, it.s.replace('___', it.a))) E(`${p.id}: LanguageTool – ${m}: ${it.s.replace('___', it.a)}`); }
  console.log(`LanguageTool: ${n} câu điền từ`);
} else if (process.argv.includes('--lt')) E('thiếu LT_URL – cổng LanguageTool bắt buộc cho câu điền từ ' + TL);
else console.log('(bỏ qua LanguageTool – chưa có LT_URL; CI chạy đủ)');
if (errs.length) { console.error('✗ drill-pack:\n  - ' + errs.slice(0, 60).join('\n  - ') + (errs.length > 60 ? `\n  … +${errs.length - 60}` : '')); process.exit(1); }
console.log(`✓ drill-pack ${TL}: ${pts.length} điểm ${LVS[0]}–${LVS.at(-1)} · ${Object.values(dr).flat().length} câu · ${GX_LANGS.length} ngôn ngữ`);
