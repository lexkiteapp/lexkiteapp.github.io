#!/usr/bin/env node
// Cổng dữ liệu 120 hội thoại nhập vai A2–C1 (content/muse-text/hoi-thoai/hoithoai-<cấp>-<n>.json, Muse đợt 16/17): 30 hội thoại/cấp,
// mỗi hội thoại 8 lượt × 2 lựa chọn, đúng 1 đáp án (best 0|1), giải thích tiếng Việt từng lựa chọn; lời giải KHÔNG lặp mẫu
// (mỗi tệp ≥96% lời giải khác nhau, không lời giải nào lặp quá 6 lần toàn bộ) – lỗi đợt 16 là 16 lời giải duy nhất trên 160.
// + luật chung scripts/content-qa/muse-lint.mjs (kiểm đột biến 21/12): lượt AI, 2 lựa chọn khác nhau thật, lời giải đủ dài, đáp án không lộ qua vị trí/độ dài.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { dialogue, dialogueSet, readBase, stale } from '../content-qa/muse-lint.mjs';
const BASE = readBase(), seenF = new Set();
const D = fileURLToPath(new URL('../../content/muse-text/hoi-thoai/', import.meta.url)), VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹẠ-ỹ]/i, errs = [];
const ids = new Set(), titles = new Set(), cnt = {}, all = {};
for (const f of fs.readdirSync(D).filter(f => /^hoithoai-.*\.json$/.test(f)).sort()) {
  const L = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')).dialogues, whys = []; 
  for (const d of L) { cnt[d.level] = (cnt[d.level] || 0) + 1; const id = d.id;
    if (!/^RP-(A2|B1|B2|C1)-\d{3}$/.test(id) || id.slice(3, 5) !== d.level || ids.has(id)) errs.push(id + ': id sai/trùng'); ids.add(id);
    const t = String(d.title).toLowerCase().trim(); if (titles.has(t)) errs.push(id + ': tiêu đề trùng'); titles.add(t);
    if (!VI.test(d.settingVi || '') || !d.setting || !d.ai?.name || !d.ai?.role) errs.push(id + ': setting/ai');
    if ((d.turns || []).length !== 8) errs.push(id + ': cần 8 lượt');
    for (const [i, u] of (d.turns || []).entries()) { const o = u.options || [], tag = `${id}.t${i + 1}`;
      if (!u.ai || o.length !== 2 || o[0].text === o[1].text || ![0, 1].includes(u.best)) errs.push(tag + ': khuôn/best');
      for (const x of o) { if (!x.text || !VI.test(x.why || '')) errs.push(tag + ': why thiếu/không tiếng Việt'); whys.push(x.why); all[x.why] = (all[x.why] || 0) + 1; } } }
  seenF.add(`hoi-thoai/${f}`); for (const d of L) errs.push(...dialogue(d)); errs.push(...dialogueSet(`hoi-thoai/${f}`, L, BASE));
  const u = new Set(whys).size; if (whys.length && u / whys.length < 0.96) errs.push(`${f}: chỉ ${u}/${whys.length} lời giải khác nhau`); }
for (const [w, n] of Object.entries(all)) if (n > 6) errs.push(`lời giải lặp ${n} lần: ${w}`);
errs.push(...stale(BASE.bestLonger, seenF, 'hoi-thoai/')); errs.push(...stale(BASE.whyTpl, seenF, 'hoi-thoai/'));
for (const l of ['A2', 'B1', 'B2', 'C1']) if (cnt[l] !== 30) errs.push(`cấp ${l}: ${cnt[l]} hội thoại ≠ 30`);
if (errs.length) { console.error(`✗ muse-hoi-thoai-data: ${errs.length} lỗi\n` + errs.slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ muse-hoi-thoai-data: ${ids.size} hội thoại A2–C1 (30/cấp), 8 lượt × 2 lựa chọn, lời giải không lặp mẫu`);
