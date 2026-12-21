#!/usr/bin/env node
// Cổng "soi từng mục từ" của kho từ vựng một nguồn (scripts/lexicon/lib.mjs › loadAll). 0 token, chỉ đọc repo, tất định.
// Kiểm đột biến 21/12: chèn 20 mục từ xấu vào một bộ thì content-check + cổng QA + build-lexicon để lọt 16/22 kiểu – phần lớn chỉ là
// CẢNH BÁO không chặn (thiếu IPA/định nghĩa/ví dụ/cấp, ví dụ không chứa từ, nghĩa viết bằng tiếng Anh) hoặc không ai kiểm (chữ giữ chỗ, loại từ lạ,
// nghĩa dính nhãn loại từ, định nghĩa vòng tròn, ví dụ chỉ là chính từ đó, đồng nghĩa là chính nó, khoảng trắng thừa).
// Mục có sẵn vi phạm nằm ở content/qa/vocab-lint.baseline.json (đếm theo tệp × luật, CHỈ GIẢM): mục mới phải sạch.
// Dùng: node scripts/content-qa/vocab-lint.mjs [--write]   (--write chỉ ghi được baseline KHÔNG tệ hơn bản cũ)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAllPlus } from '../lexicon/lib.mjs';
import { has } from '../lib/irregular.mjs';

const VIS = /[ăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáâãèéêìíòóôõùúý]/i;
const HOLD = /\b(?:TODO|TBD|FIXME)\b|\bNaN\b|[Ll]orem ipsum|\[object Object\]|\bundefined\b|\{\{?[a-z_]\w*\}?\}/; // phân biệt hoa-thường: "nan giải" (vi), "todo" (es/pt) là chữ thật
const EN = new Set('a an the of to is are in on for with and or that this thing something someone number used which'.split(' '));
const POS = new Set(['n', 'v', 'adj', 'adv', 'prep', 'conj', 'pron', 'det', 'phr', 'phrase', 'num', 'int', 'modal', 'aux', 'excl', 'idiom', 'phr v', 'pv', 'abbr', 'prefix', 'suffix', 'art', 'collocation', 'phrasal v']);
const VI_ONLY = /[ăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, COL_WORDS = 9; // chữ CHỈ tiếng Việt có (café, fiancé là cụm thật)
const lc = s => String(s ?? '').toLowerCase().trim(), toks = s => lc(s).match(/[\p{L}\p{N}']+/gu) || [];
const bare = s => lc(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
// Một mục từ → tên luật vi phạm. row = [word, ipa, pos, vi, def, ex, col, syn, level, emoji, ipaUS?]
export function rules(row) {
  const [w, ipa, pos, vi, def, ex, col, syn, level] = row.map(x => String(x ?? '')), r = [], word = lc(w);
  if (w !== w.trim() || /\s{2,}/.test(w)) r.push('từ-thừa-khoảng-trắng');
  for (const p of pos.split(/[\/,]/).map(lc).filter(Boolean)) if (!POS.has(p)) { r.push('loại-từ-lạ'); break; }
  if (HOLD.test([vi, def, ex].join(' ¦ '))) r.push('giữ-chỗ');
  if (/^\(?\s*(?:n|v|adj|adv|prep)\s*[).:]\s/i.test(vi)) r.push('nghĩa-dính-nhãn-loại-từ');
  if (vi.trim() && !VIS.test(vi)) { const t = toks(vi); if (t.length >= 3 && t.filter(x => EN.has(x)).length >= 2) r.push('nghĩa-tiếng-Anh'); } // từ mượn (video, yoga) có nghĩa = chính từ là hợp lệ
  const single = !/\s/.test(word) && !/^[A-Z0-9][A-Z0-9/&.-]+s?$/.test(w.trim());
  if (!ipa.trim() && single) r.push('thiếu-ipa'); else if (ipa.trim() && !/^\/.+\/$|^\[.+\]$/.test(ipa.trim())) r.push('ipa-sai-khuôn');
  if (!def.trim()) r.push('thiếu-định-nghĩa'); else if (lc(def).replace(/[.\s]+$/, '') === word) r.push('định-nghĩa-vòng-tròn');
  else if (single && toks(def).length < 2) r.push('định-nghĩa-một-từ'); // "big: large" chỉ là từ đồng nghĩa, không giải thích nghĩa
  if (!ex.trim()) r.push('thiếu-ví-dụ');
  else {
    if (toks(ex).length < 3) r.push('ví-dụ-cụt');
    if (/\s{2,}|\s[,.;!?](?:\s|$)/.test(ex.trim())) r.push('ví-dụ-lỗi-khoảng-trắng'); // câu nguồn bị rụng công thức/ký hiệu: "that   is a  -vector space", "looks like ?"
    const w1 = w.trim().split(/[\s\/(]/)[0], k = bare(w1).replace(/[^a-z-']/g, '').slice(0, Math.max(3, w.trim().length - 3));
    if (k.length >= 3 && !bare(ex).includes(k) && !has(w1, ex)) r.push('ví-dụ-không-chứa-từ');
  }
  if (!level.trim()) r.push('thiếu-cấp');
  if (syn.split(/[|,;]/).map(lc).includes(word)) r.push('đồng-nghĩa-là-chính-nó');
  // Cụm hay gặp (ô 7, "cụm 1|cụm 2"): kiểm đột biến 22/12 – trước đây không cổng nào đọc ô này ở tệp nguồn (build-lexicon chỉ soát col.json)
  if (col.trim()) {
    const cs = col.split('|'), L = cs.map(lc);
    if (L.some(c => !c)) r.push('cụm-rỗng');
    if (new Set(L).size < L.length) r.push('cụm-lặp');
    if (L.includes(word)) r.push('cụm-là-chính-từ');
    if (HOLD.test(col)) r.push('cụm-giữ-chỗ');
    if (VI_ONLY.test(col)) r.push('cụm-tiếng-Việt');
    if (cs.some(c => (/[.!?]$/.test(c.trim()) && !/(?:\.\.\.|…)$/.test(c.trim())) || toks(c).length > COL_WORDS)) r.push('cụm-là-cả-câu');
  }
  return r;
}
// Luật theo tệp: mục từ viết tay (web/cpack/…) phải có cụm hay gặp; mục mở rộng 20k (content/lexicon/expand) do máy sinh, col.json lấp dần
export const fileRules = (file, row) => (/(?:^|\/)web\/cpack\//.test(String(file).replace(/\\/g, '/')) && !String(row[6] ?? '').trim() ? ['thiếu-cụm'] : []);
function scan(entries) {
  const cnt = {}, sample = {}, exOf = new Map(); // ví dụ (đã chuẩn hoá) → từ đầu mục đầu tiên dùng nó
  const dupEx = row => { const k = lc(row[5]).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' '), w = lc(row[0]); if (k.split(' ').length < 4) return []; const o = exOf.get(k); if (o === undefined) { exOf.set(k, w); return []; } return o === w || ` ${w} `.includes(` ${o} `) || ` ${o} `.includes(` ${w} `) ? [] : ['ví-dụ-trùng-mục-khác']; }; // cụm chứa chính từ đầu mục (pose / pose a threat) được chung ví dụ
  for (const { file, line, row } of entries) for (const rule of [...rules(row), ...fileRules(file, row), ...dupEx(row)]) { const k = `${path.basename(file)}/${rule}`; cnt[k] = (cnt[k] || 0) + 1; (sample[k] ||= []).length < 3 && sample[k].push(`${row[0]} (dòng ${line + 1})`); }
  return { cnt, sample };
}
export function check(entries, base = {}) {
  const errs = [], { cnt, sample } = scan(entries), bc = base.counts || {};
  for (const [k, n] of Object.entries(cnt)) if (n > (bc[k] || 0)) errs.push(`${k}: ${n} mục > baseline ${bc[k] || 0} – vd ${sample[k].join(' · ')}`);
  for (const [k, n] of Object.entries(bc)) if ((cnt[k] || 0) < n) errs.push(`${k}: còn ${cnt[k] || 0} < baseline ${n} – hạ baseline (chỉ giảm): node scripts/content-qa/vocab-lint.mjs --write`);
  return { errs, cnt };
}
export async function run(argv) {
  const BASE = fileURLToPath(new URL('../../content/qa/vocab-lint.baseline.json', import.meta.url)), base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {}, entries = await loadAllPlus(); // kể cả mục mở rộng 20k (infra/lexicon-consumers.json)
  const sum = c => Object.values(c).reduce((a, x) => a + x, 0);
  if (argv.includes('--write')) {
    const { cnt } = scan(entries), bc = base.counts || {}, up = Object.keys(bc).length ? Object.keys(cnt).filter(k => cnt[k] > (bc[k] || 0)) : [];
    if (up.length) { console.log(`✗ vocab-lint --write: không được ghi baseline tệ hơn (${up.slice(0, 5).join(', ')}) – sửa mục từ`); process.exit(1); }
    fs.writeFileSync(BASE, JSON.stringify({ _note: 'Mục từ có sẵn vi phạm scripts/content-qa/vocab-lint.mjs, đếm theo tệp × luật. CHỈ GIẢM (ghi bằng --write sau khi sửa mục từ).', counts: cnt }, null, 1) + '\n');
    console.log(`✓ vocab-lint: ghi baseline ${sum(cnt)} vi phạm có sẵn`); return;
  }
  const { errs, cnt } = check(entries, base);
  if (errs.length) { errs.slice(0, 40).forEach(e => console.log('✗', e)); console.log(`✗ vocab-lint: ${errs.length} lỗi`); process.exit(1); }
  console.log(`✓ vocab-lint: ${entries.length} mục từ · vi phạm có sẵn ${sum(cnt)} (baseline, chỉ giảm) · 0 mới`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run(process.argv.slice(2));
