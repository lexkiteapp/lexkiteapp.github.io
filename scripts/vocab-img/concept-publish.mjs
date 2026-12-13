#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
// Đường ĐĂNG RIÊNG cho ô khái niệm hư từ (concept.mjs: SVG tất định, 0 credit AI, 0 R2). KHÔNG đi qua giám khảo cảnh của scene-publish.mjs
// (ảnh AI vẫn phải qua giám khảo) – thay bằng kiểm tất định ở dưới. Lưu như ảnh hiện có: tệp <h>.webp/.avif vào kho media GitHub (infra/media-repos.json, pick),
// url media.lexkite.com/vimg/<h>.webp; R2 đóng băng không ảnh hưởng (R2 chỉ là bản chép của kho GitHub).
//   node scripts/vocab-img/concept-publish.mjs --prep <dir> [--batch 40]   chọn ≤ N hư từ còn thiếu (A1→C2), kiểm tất định, ghi <dir>/targets.json + svg/
//   python3 scripts/vocab-img/scene_final.py --dir <dir>                   (CI: rsvg-convert → WebP+AVIF ≤ 6 KB → <dir>/final/<h>.* + result.json)
//   node scripts/vocab-img/concept-publish.mjs --stage <dir> --to <out>    chép <dir>/final/<h>.{webp,avif} → <out>/vimg/ (workflow đẩy vào kho media)
//   node scripts/vocab-img/concept-publish.mjs --index <dir>               ghi mục src.tier='concept' vào content/lexicon/img.json (chỉ mục có tệp thật)
//   node scripts/vocab-img/concept-publish.mjs --check                     kiểm tất định mọi hư từ còn thiếu (không ghi gì)
import fs from 'fs';
import path from 'path';
import { conceptSvg, familyOf, conceptHash, CONCEPT_V } from './concept.mjs';
import { load, pick } from './media-repo.mjs';
import { rd, key, normPos, loadAllPlus } from '../lexicon/lib.mjs';
import { STYLE } from './style.mjs';

const PAL = ['#0F3D3E', '#17595A', '#E5502F', '#FFB054', '#FFC94A', '#FFF7EA', '#FF8FA3'];
const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const LV = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
export const slug = k => k.replace(/#/g, '__').replace(/[^a-zA-Z0-9_-]+/g, '-');

/** kiểm tất định thay giám khảo: [] = đạt */
export function validate(word) {
  const bad = [], svg = conceptSvg(word), fam = familyOf(word);
  if (!/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 384 384" width="384" height="384">/.test(svg) || !svg.endsWith('</svg>')) bad.push('khung SVG sai (384×384)');
  if (/<(script|image|foreignObject|style|use|a)\b|href=|on\w+=/i.test(svg)) bad.push('thẻ/thuộc tính không cho phép');
  const tags = svg.match(/<(\w+)\b[^>]*?(\/?)>|<\/(\w+)>/g) || [], st = [];
  for (const t of tags) { const m = /^<(\w+)/.exec(t), c = /^<\/(\w+)/.exec(t); if (m && !/\/>$/.test(t)) st.push(m[1]); else if (c && st.pop() !== c[1]) { bad.push('thẻ không cân'); break; } }
  if (st.length) bad.push('thẻ không đóng');
  const colors = new Set([...svg.matchAll(/(?:fill|stroke)="(#[0-9A-Fa-f]{6})"/g)].map(m => m[1].toUpperCase())); for (const c of colors) if (!PAL.includes(c)) bad.push('màu ngoài bảng: ' + c);
  const texts = [...svg.matchAll(/<text\b[^>]*fill="(#[0-9A-Fa-f]{6})"[^>]*>([^<]*)<\/text>/g)];
  if (fam !== 'type' && /<text\b/.test(svg)) bad.push('họ sơ đồ không được chứa chữ');
  for (const [, f, t] of texts) { if (t.replace(/&#39;/g, "'") !== word) bad.push('chữ lạ ngoài từ đích: ' + t); if (contrast(f, '#0F3D3E') < 4.5) bad.push('chữ thiếu tương phản WCAG 4.5'); }
  if (fam === 'type' && texts.length !== 1) bad.push('ô chữ phải có đúng 1 chữ');
  if (svg.length > 6000) bad.push('SVG quá nặng (' + svg.length + ' B)');
  if (!/^[0-9a-f]{16}$/.test(conceptHash(word))) bad.push('conceptHash sai');
  return bad;
}
/** hư từ còn thiếu ảnh, A1→C2 rồi theo chữ cái (tất định) */
export async function missing() {
  const rows = (await loadAllPlus()).map(e => e.row), img = JSON.parse(rd('content/lexicon/img.json')).items, FUNC = new Set(['det', 'conj', 'prep', 'pron']);
  return [...new Map(rows.filter(r => FUNC.has(normPos(r[2])) && !img[key(r)]).map(r => [key(r), r])).values()].sort((a, b) => (LV[a[8]] || 9) - (LV[b[8]] || 9) || (key(a) < key(b) ? -1 : 1)).map(key);
}
/** pure: gộp kết quả scene_final (src concept, pass, có tệp) vào img → số mục thêm. fileOk(h) báo tệp .webp có thật. */
export function applyConcept(img, items, reg, fileOk, now) {
  let n = 0;
  for (const [k, r] of Object.entries(items)) {
    if (!r.pass || r.src !== 'concept' || r.kind !== 'concept' || !/^[0-9a-f]{16}$/.test(r.h || '') || !fileOk(r.h) || img.items[k] || (img.rejected || {})[k]) continue;
    img.items[k] = { h: r.h, url: img.base + r.h + '.webp', alt: k.split('#')[0], sv: STYLE.v, fmt: ['webp', 'avif'], kind: 'concept', bg: 'alpha',
      src: { tier: 'concept', lic: 'own', by: 'Lexkite', ref: CONCEPT_V }, q: { score: 1, vision: 'deterministic', rule: 'concept-' + CONCEPT_V }, at: now, repo: pick(reg, `vimg/${r.h}.webp`).id }; n++;
  }
  img.items = Object.fromEntries(Object.entries(img.items).sort(([a], [b]) => (a < b ? -1 : 1)));
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
  const IMGF = fileURLToPath(new URL('../../content/lexicon/img.json', import.meta.url));
  if (process.argv.includes('--check')) {
    const ks = await missing(); let bad = 0; for (const k of ks) { const e = validate(k.split('#')[0]); if (e.length) { bad++; console.error('✗ ' + k + ': ' + e.join('; ')); } }
    console.log(`${bad ? '✗' : '✓'} ${ks.length} hư từ còn thiếu · ${bad} lỗi kiểm tất định`); process.exit(bad ? 1 : 0);
  }
  if (arg('prep')) {
    const D = arg('prep'), N = +(arg('batch') || 40), ks = (await missing()).slice(0, N), T = {};
    fs.mkdirSync(path.join(D, 'svg'), { recursive: true });
    for (const k of ks) { const w = k.split('#')[0], e = validate(w); if (e.length) { console.error(`✗ ${k}: ${e.join('; ')}`); process.exit(1); } T[k] = { kind: 'concept', fam: familyOf(w), h: conceptHash(w), target: w }; fs.writeFileSync(path.join(D, 'svg', slug(k) + '.svg'), conceptSvg(w)); }
    fs.writeFileSync(path.join(D, 'targets.json'), JSON.stringify(T, null, 1)); console.log(`✓ chuẩn bị ${ks.length} ô khái niệm → ${D}`); process.exit(0);
  }
  const D = arg('stage') || arg('index');
  if (!D) { console.error('dùng --check | --prep <dir> | --stage <dir> --to <out> | --index <dir>'); process.exit(2); }
  const R = JSON.parse(fs.readFileSync(path.join(D, 'result.json'), 'utf8')).items;
  if (arg('stage')) {
    const dst = path.join(arg('to') || '.', 'vimg'); fs.mkdirSync(dst, { recursive: true }); let n = 0;
    for (const r of Object.values(R)) if (r.pass && r.src === 'concept' && r.kind === 'concept') for (const x of ['webp', 'avif']) { const f = path.join(D, 'final', `${r.h}.${x}`); if (fs.existsSync(f)) { fs.copyFileSync(f, path.join(dst, `${r.h}.${x}`)); n++; } }
    console.log(`✓ chuẩn bị ${n} tệp → ${dst}`); process.exit(0);
  }
  const img = JSON.parse(fs.readFileSync(IMGF, 'utf8')), n = applyConcept(img, R, load(), h => fs.existsSync(path.join(D, 'final', h + '.webp')), new Date().toISOString().slice(0, 10));
  fs.writeFileSync(IMGF, JSON.stringify(img, null, 1) + '\n'); console.log(`✓ ${n} ô khái niệm vào img.json`);
}
