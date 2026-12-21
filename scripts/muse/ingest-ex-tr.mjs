#!/usr/bin/env node
// Nạp gói Muse "ví dụ dịch" (MUSE-CHU_<tl>-vi-du-dich-NN: dich-*.json = [{id:"<tl>:<từ>:<pos>", tr:{13 ngôn ngữ nghĩa}}]) vào trường `exTr` của từ trong content/target/<tl>/core-NN.json
// (hoặc muse-pending/*.json khi từ chưa vào lõi). exTr = {<tl>: ex[tl], en: ex.en, ...tr} – đúng luật validate() (scripts/target/lib.mjs): đủ MEAN_LANGS, đúng chữ viết, không lẫn tiếng Việt.
//   node scripts/muse/ingest-ex-tr.mjs <tl> <thư-mục-gói|tệp.json>... [--write]
import fs from 'node:fs'; import path from 'node:path';
import { coreFiles, validate, MEAN_LANGS, ROOT } from '../target/lib.mjs';
const a = process.argv.slice(2), W = a.includes('--write'), tl = a[0], src = a.slice(1).filter(x => !x.startsWith('--'));
if (!/^[a-z]{2}$/.test(tl || '') || !src.length) { console.error('Dùng: node scripts/muse/ingest-ex-tr.mjs <tl> <gói|tệp>... [--write]'); process.exit(2); }
const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), walk = p => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).sort().flatMap(n => walk(path.join(p, n))) : /dich-.*\.json$/.test(p) ? [p] : []);
const items = src.flatMap(walk).flatMap(f => J(f));
const POSMAP = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', pronoun: 'pron', preposition: 'prep', conjunction: 'conj', numeral: 'num', interjection: 'interj', determiner: 'det' };
const files = [...coreFiles(tl), ...(fs.existsSync(path.join(ROOT, 'content/target', tl, 'muse-pending')) ? fs.readdirSync(path.join(ROOT, 'content/target', tl, 'muse-pending')).filter(f => /\.json$/.test(f) && !/truyen/.test(f)).map(f => path.join(ROOT, 'content/target', tl, 'muse-pending', f)) : [])];
const decks = new Map(files.map(f => [f, J(f)])), where = new Map();
for (const [f, d] of decks) for (const w of d.words || []) where.set(`${w.word}#${w.pos}`, [f, w]);
const rep = { items: items.length, applied: 0, same: 0, missing: [], bad: [], dup: 0 }, seen = new Set(), touched = new Set();
for (const it of items) {
  const p = String(it.id).split(':'); if (p.length < 3 || p[0] !== tl) { rep.bad.push(it.id + ': id sai'); continue; }
  if (seen.has(it.id)) { rep.dup++; continue; } seen.add(it.id);
  const pos = POSMAP[p[2]] || p[2], hit = where.get(`${p[1]}#${pos}`) || where.get(`${p[1]}#${p[2]}`);
  if (!hit) { rep.missing.push(it.id); continue; }
  const [f, w] = hit, ex = w.ex || {};
  if (!ex[tl] || !ex.en) { rep.bad.push(it.id + ': từ chưa có ex.' + tl + '/ex.en'); continue; }
  const T = { [tl]: ex[tl], en: ex.en }; for (const L of MEAN_LANGS) if (L !== 'en' && L !== tl) T[L] = String((it.tr || {})[L] || '').trim();
  if (w.exTr && JSON.stringify(w.exTr) === JSON.stringify(T)) { rep.same++; continue; }
  w.exTr = T; touched.add(f); rep.applied++;
}
// cổng: mọi lõi đã đổi phải qua validate() (pending: chỉ kiểm exTr bằng cách dựng bộ tạm cùng luật)
const errs = [];
for (const f of touched) {
  const d = decks.get(f), core = /core(-\d+)?\.json$/.test(f);
  if (core) { for (const e of validate(d).filter(e => /exTr/.test(e))) errs.push(path.basename(f) + ': ' + e); }
  else for (const w of d.words) if (w.exTr) {
    for (const L of MEAN_LANGS) if (!w.exTr[L]) errs.push(`${w.word}: exTr thiếu ${L}`);
    if (Object.values(w.exTr).some(x => typeof x !== 'string' || !x.trim())) errs.push(`${w.word}: exTr rỗng`);
  }
}
console.log(JSON.stringify({ ...rep, missing: rep.missing.length, missingEx: rep.missing.slice(0, 5), bad: rep.bad.length, badEx: rep.bad.slice(0, 5), errs: errs.length, errEx: errs.slice(0, 8), files: touched.size }));
if (errs.length || rep.bad.length) process.exit(1);
if (W) for (const f of touched) { // giữ nguyên định dạng tệp (thụt 1 hoặc 2 cách, có/không xuống dòng cuối) → diff chỉ gồm exTr
  const o = fs.readFileSync(f, 'utf8'), ind = /^\{\n  "/.test(o) ? 2 : 1, nl = o.endsWith('\n') ? '\n' : '';
  const orig = JSON.parse(o); if (JSON.stringify(orig, null, ind) + nl !== o) { console.error('định dạng không khớp, bỏ qua: ' + f); process.exit(1); }
  fs.writeFileSync(f, JSON.stringify(decks.get(f), null, ind) + nl);
}
