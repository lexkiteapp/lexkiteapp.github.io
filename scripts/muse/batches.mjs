// Xuất các lô CSV cho Muse từ corpus câu (docs/MUSE.md): mọi câu app đọc → gom theo (giáo viên, chữ) → xếp theo tầng ưu tiên + độ phủ → CSV ≤ N câu/lô.
//   node scripts/muse/batches.mjs --out <thư mục> [--size 200]   → <out>/<tầng>-NN.csv + muc-luc.md
// Giáo viên: giọng nữ (af_*, bf_*) → Emma, giọng nam (am_*, bm_*) → James. Cùng (giáo viên, chữ) mà khác giọng/giọng Anh–Mỹ → MỘT lần thu phục vụ nhiều khóa (cột `khoa`, ngăn bằng ;).
// Tầng = tầng audio-v3 (scripts/audio-v3/s3.mjs TIERS) để rollback/kill switch cùng đơn vị; trong tầng: nhiều nhóm dùng chung trước, ngắn trước (câu ngắn dùng nhiều nhất).
import fs from 'node:fs'; import { collect } from '../sentence-audio/corpus.mjs'; import { TIERS } from '../audio-v3/s3.mjs';
const A = process.argv, opt = (k, d) => { const i = A.indexOf('--' + k); return i > 0 ? A[i + 1] : d; }, OUT = opt('out', '.muse-out'), SIZE = +opt('size', 200);
// Chữ gửi Muse: corpus ghi một số từ theo âm tiết ("BI-cy-cle", "an-es-THE-sia", "ay-tee-EM") – Muse sẽ đánh vần chữ cái → gửi dạng viết thường bình thường ("bicycle", "ATM"). Giữ nguyên khóa/tên tệp đích.
const OVERRIDE = { 'ay-tee-EM': 'ATM', 'gee-pee-AY': 'GPay', 'self-CHECK-out': 'self-checkout' };
export const museText = t => { const x = t.trim(); if (OVERRIDE[x]) return OVERRIDE[x]; return /^[A-Za-z]+(?:-[A-Za-z]+)+$/.test(x) && x.split('-').some(g => /^[A-Z]{2,}$/.test(g)) && x.split('-').some(g => /^[a-z]+$/.test(g)) ? x.split('-').join('').toLowerCase() : t; };
const { jobs, groups } = collect(), tierOf = new Map(), grp = new Map(), FIXED = new Set(['lesson-teacher', 'ui-lines']);
TIERS.forEach((gs, t) => gs.forEach(g => { for (const k of groups.get(g) || []) if (!tierOf.has(k)) tierOf.set(k, t); }));
for (const [g, ks] of groups) for (const k of ks) { if (!grp.has(k)) grp.set(k, []); grp.get(k).push(g); }
const who = v => (v[1] === 'f' ? 'emma' : 'james'), acc = v => (v[0] === 'b' ? 'uk' : 'us'), by = new Map();
for (const [k, j] of jobs) { const t = tierOf.get(k) ?? TIERS.length - 1, id = `${t}|${who(j.voice)}|${museText(j.text.replace(/\s+/g, ' ').trim()).toLowerCase()}`;
  const e = by.get(id) || { t, who: who(j.voice), text: museText(j.text.replace(/\s+/g, ' ').trim()), keys: [], acc: new Set(), g: new Set(), fixed: false }; e.keys.push(k); e.acc.add(acc(j.voice)); (grp.get(k) || []).forEach(x => { e.g.add(x); if (FIXED.has(x)) e.fixed = true; }); by.set(id, e); }
const q = s => `"${String(s).replace(/"/g, '""')}"`, H = ['id', 'nhom', 'cau_EN', 'cau_vi_neu_app_noi_vi', 'cam_xuc', 'toc_do', 'nguon', 'giong', 'ten_tep_dich', 'khoa', 'giong_anh_my'];
const label = t => (t === 'F' ? 'F-loigiaovien' : `T${t}`), order = [['F', [...by.values()].filter(e => e.fixed)], ...TIERS.map((_, t) => [t, [...by.values()].filter(e => e.t === t && !e.fixed)])];
fs.mkdirSync(OUT, { recursive: true }); const toc = []; const used = new Set();
for (const [t, es] of order) {
  es.sort((a, b) => b.g.size - a.g.size || a.text.split(' ').length - b.text.split(' ').length || (a.text < b.text ? -1 : 1));
  let n = 0; for (let i = 0; i < es.length; i += SIZE) { const b = es.slice(i, i + SIZE), name = `${label(t)}-${String(++n).padStart(3, '0')}`;
    const rows = b.map((e, j) => { const file = `${e.who}/${e.keys[0]}.mp3`; if (used.has(file)) throw new Error('trùng tên tệp ' + file); used.add(file);
      return [`${name}-${String(j + 1).padStart(3, '0')}`, [...e.g][0], e.text, '', 'tự nhiên, đúng ngữ cảnh', 'vừa', `corpus (${[...e.g].slice(0, 3).join(', ')})`, e.who === 'emma' ? 'Emma' : 'James', file, e.keys.join(';'), [...e.acc].join('+')].map(q).join(','); });
    fs.writeFileSync(`${OUT}/${name}.csv`, '﻿' + H.join(',') + '\n' + rows.join('\n') + '\n'); }
  toc.push({ t: label(t), cau: es.length, tep: es.length, khoa: es.reduce((s, e) => s + e.keys.length, 0), lo: n, emma: es.filter(e => e.who === 'emma').length, james: es.filter(e => e.who === 'james').length }); }
const tot = toc.reduce((a, r) => ({ cau: a.cau + r.cau, khoa: a.khoa + r.khoa, lo: a.lo + r.lo }), { cau: 0, khoa: 0, lo: 0 });
const md = `# Mục lục lô thu Muse (tự sinh: node scripts/muse/batches.mjs)\n\nMỗi dòng CSV = một tệp mp3 (≤ ${SIZE} câu/lô). Cột \`khoa\`: các khóa câu của app dùng chung bản thu này (Anh/Mỹ, giọng khác nhau cùng chữ).\n\n| tầng | số câu = số tệp | số khóa app phủ | số lô | Emma | James |\n|---|---|---|---|---|---|\n` +
  toc.map(r => `| ${r.t} | ${r.cau} | ${r.khoa} | ${r.lo} | ${r.emma} | ${r.james} |`).join('\n') + `\n| **tổng** | **${tot.cau}** | **${tot.khoa}** | **${tot.lo}** | | |\n`;
fs.writeFileSync(`${OUT}/muc-luc.md`, md); console.log(md);
