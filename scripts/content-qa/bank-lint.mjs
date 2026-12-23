#!/usr/bin/env node
// Cổng "soi từng câu / từng bài" của kho trắc nghiệm (kiểm đột biến 21/12: bơm 40 câu xấu vào MỘT chương thì content-check, bank-balance,
// cổng QA và sàn điểm "Chất lượng đề" đều lọt, vì các chỉ số chỉ tính TRUNG BÌNH cả nhóm ≥ 60 câu). 0 token, chỉ đọc repo, tất định.
// Luật theo CÂU (rules): chữ giữ chỗ còn sót, câu hỏi cụt không ngữ cảnh, phương án chỉ khác hoa/thường hay dấu chấm cuối,
//   "all/none of the above", đáp án in sẵn trong ngoặc ở câu hỏi, lời giải quá ngắn, lời giải khẳng định sai chữ đáp án, lời giải chép y một câu khác.
// Luật theo BÀI (unit = nhóm + id chương/đề gần gốc nhất, ≥ 12 câu): đáp án dồn một ô, đáp án đúng lộ qua độ dài, lời giải rập khuôn.
// Lỗi có sẵn nằm ở content/qa/bank-lint.baseline.json (CHỈ GIẢM: số lỗi theo nhóm × luật không được tăng; bài mới phải sạch,
//   bài trong baseline không được tệ hơn, hết đỏ thì phải xoá). Không có ngưỡng nào ở đây thay cho ngưỡng của cổng khác.
// Dùng: node scripts/content-qa/bank-lint.mjs [--write]   (--write chỉ ghi được baseline KHÔNG tệ hơn bản cũ)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent, ROOT } from '../lib/content-load.mjs';
import { auditBank } from './bank-audit.mjs';

const UNIT_MIN = 12, POS_MAX = 0.5, LONG_MAX = 0.5, LEAD_MAX = 0.5, SHORT = 40;
const words = s => String(s || '').match(/\p{L}{2,}/gu) || [];
const lc = o => String(o).toLowerCase().replace(/\s+/g, ' ').trim();
const HOLD = /\b(?:TODO|TBD|FIXME)\b|\bNaN\b|[Ll]orem ipsum|\[object Object\]|\bundefined\b|\{\{?[a-z_]\w*\}?\}/; // phân biệt hoa-thường: "nan giải" (vi), "todo" (es/pt) là chữ thật
// Lời giải KHẲNG ĐỊNH chữ đáp án ở bất kỳ đâu: “đáp án (B) đúng”, “Đáp án B.” cuối lời giải (content-check chỉ bắt ở đầu lời giải)
const CLAIM = /[Đđ]áp án(?: đúng)?(?: là)?:?\s*\(?([A-E])\)?\s*(?:(?:là )?đúng(?![\p{L}])|\.?\s*$)/gu;
// Luật theo câu → tên luật (mảng rỗng = sạch). `it` = một mục của auditBank().items
export function rules(it) {
  const r = [], o = it.options.map(String), ex = String(it.explain || '');
  if (HOLD.test([it.q, ex, ...o].join(' ¦ '))) r.push('giữ-chỗ');
  if (!it.ctx && (it.q.trim() ? words(it.q).length < 2 : true)) r.push('câu-cụt');
  if (new Set(o.map(lc)).size < o.length) r.push('phương-án-trùng-hoa-thường');
  else if (new Set(o.map(x => lc(x).replace(/[.\s]+$/, ''))).size < o.length) r.push('phương-án-chỉ-khác-dấu-chấm');
  if (o.some(x => /\b(?:all|none|both) of the above\b|tất cả (?:các )?(?:đáp án|phương án|ý) trên/i.test(x))) r.push('all-of-the-above');
  const key = lc(o[it.a] ?? ''); if (key.length > 1 && lc(it.q).includes(`(${key})`)) r.push('đáp-án-lộ-trong-câu-hỏi');
  if (ex.trim() && ex.trim().length < SHORT) r.push('lời-giải-ngắn');
  for (const m of ex.matchAll(CLAIM)) if (m[1] !== 'ABCDE'[it.a]) { r.push('lời-giải-trỏ-sai-chữ'); break; }
  return r;
}
const lead = ex => lc(ex).replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\d+/g, '#').split(/\s+/).filter(Boolean).slice(0, 4).join(' ');
// Chỉ số theo bài: tỉ lệ đáp án dồn một ô (theo số phương án phổ biến nhất), đáp án dài nhất rõ rệt, lời giải cùng 4 từ đầu
export function unitStats(list) {
  const n = list.length, byN = {}; let long = 0; const leads = new Map();
  for (const it of list) {
    (byN[it.options.length] ||= []).push(it.a);
    const L = it.options.map(o => String(o).length), mx = Math.max(...L);
    if (it.options.length > 2 && L[it.a] === mx && L.filter(x => x === mx).length === 1 && mx - Math.max(...L.filter((_, i) => i !== it.a)) >= 4) long++;
    const k = lead(it.explain); if (k.split(' ').length === 4) leads.set(k, (leads.get(k) || 0) + 1);
  }
  const main = Object.values(byN).sort((a, b) => b.length - a.length)[0] || [], cnt = {}; for (const a of main) cnt[a] = (cnt[a] || 0) + 1;
  return { n, pos: main.length >= UNIT_MIN ? +(Math.max(...Object.values(cnt)) / main.length).toFixed(3) : 0, long: +(long / n).toFixed(3), lead: +(Math.max(0, ...leads.values()) / n).toFixed(3) };
}
export const unitBad = s => s.n >= UNIT_MIN && (s.pos > POS_MAX || s.long > LONG_MAX || s.lead > LEAD_MAX);
export function scan(items) {
  const cnt = {}, sample = {}, units = {}, expl = new Map();
  const C = (g, rule, it) => { const k = `${g}/${rule}`; cnt[k] = (cnt[k] || 0) + 1; (sample[k] ||= []).length < 3 && sample[k].push(`${it.unit || g}: ${(it.q || it.options.join(' | ')).slice(0, 70)}`); };
  for (const it of items) {
    for (const r of rules(it)) C(it.group, r, it);
    const e = lc(it.explain); if (e.length >= SHORT) { if (expl.has(e)) C(it.group, 'lời-giải-chép-y', it); else expl.set(e, 1); }
    (units[`${it.group}:${it.unit || ''}`] ||= []).push(it);
  }
  const bad = {}; for (const [id, list] of Object.entries(units)) { const s = unitStats(list); if (unitBad(s)) bad[id] = s; }
  return { cnt, sample, bad, units: Object.keys(units).length };
}
const why = s => [s.pos > POS_MAX && `đáp án dồn một ô ${Math.round(s.pos * 100)} %`, s.long > LONG_MAX && `đáp án đúng dài nhất ${Math.round(s.long * 100)} %`, s.lead > LEAD_MAX && `lời giải rập khuôn ${Math.round(s.lead * 100)} %`].filter(Boolean).join(', ');
export function check(items, base = {}) {
  const errs = [], { cnt, sample, bad, units } = scan(items), bc = base.counts || {}, bu = base.units || {};
  for (const [k, n] of Object.entries(cnt)) if (n > (bc[k] || 0)) errs.push(`${k}: ${n} câu > baseline ${bc[k] || 0} – vd ${sample[k].join(' ¦ ')}`);
  for (const [k, n] of Object.entries(bc)) if ((cnt[k] || 0) < n) errs.push(`${k}: còn ${cnt[k] || 0} < baseline ${n} – hạ baseline (chỉ giảm): node scripts/content-qa/bank-lint.mjs --write`);
  for (const [id, s] of Object.entries(bad)) {
    const b = bu[id];
    if (!b) errs.push(`bài ${id} (${s.n} câu): ${why(s)} – sửa bài (ngưỡng ${POS_MAX * 100}/${LONG_MAX * 100}/${LEAD_MAX * 100} %)`);
    else if (s.pos > Math.max(b.pos, POS_MAX) + 1e-9 || s.long > Math.max(b.long, LONG_MAX) + 1e-9 || s.lead > Math.max(b.lead, LEAD_MAX) + 1e-9) errs.push(`bài ${id}: tệ hơn baseline (${why(s)})`);
  }
  for (const id of Object.keys(bu)) if (!bad[id]) errs.push(`bài ${id}: đã sạch hoặc không còn – xoá khỏi bank-lint.baseline.json (baseline chỉ giảm)`);
  return { errs, cnt, bad, units };
}
export function run(argv) {
  const BASE = path.join(ROOT, 'content/qa/bank-lint.baseline.json'), base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
  const items = auditBank(loadContent()).items;
  if (argv.includes('--write')) {
    const { cnt, bad } = scan(items), bc = base.counts || {}, bu = base.units || {}, had = Object.keys(bc).length + Object.keys(bu).length > 0;
    const up = Object.keys(cnt).filter(k => had && cnt[k] > (bc[k] || 0)), worse = Object.keys(bad).filter(id => had && (!bu[id] || bad[id].pos > Math.max(bu[id].pos, POS_MAX) || bad[id].long > Math.max(bu[id].long, LONG_MAX) || bad[id].lead > Math.max(bu[id].lead, LEAD_MAX)));
    if (up.length || worse.length) { console.log(`✗ bank-lint --write: không được ghi baseline tệ hơn (${[...up, ...worse].slice(0, 5).join(', ')}) – sửa nội dung`); process.exit(1); }
    fs.writeFileSync(BASE, JSON.stringify({ _note: 'Lỗi có sẵn của kho trắc nghiệm theo scripts/content-qa/bank-lint.mjs. CHỈ GIẢM (ghi bằng --write sau khi sửa nội dung).', counts: cnt, units: bad }, null, 1) + '\n');
    console.log(`✓ bank-lint: ghi baseline ${Object.values(cnt).reduce((a, x) => a + x, 0)} câu, ${Object.keys(bad).length} bài`); return;
  }
  const { errs, cnt, bad, units } = check(items, base);
  if (errs.length) { errs.slice(0, 40).forEach(e => console.log('✗', e)); if (errs.length > 40) console.log(`… +${errs.length - 40} lỗi`); console.log(`✗ bank-lint: ${errs.length} lỗi`); process.exit(1); }
  console.log(`✓ bank-lint: ${items.length} câu, ${units} bài · lỗi có sẵn ${Object.values(cnt).reduce((a, x) => a + x, 0)} câu / ${Object.keys(bad).length} bài (baseline, chỉ giảm) · 0 lỗi mới`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run(process.argv.slice(2));
