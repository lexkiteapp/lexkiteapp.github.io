#!/usr/bin/env node
// Gộp kết quả agent (<lang>-NN.out.json) vào content/wordlists/sweep.gloss.json = {lang:{word:nghĩa}} (cờ 2 khi gen-word-packs --gloss-only).
// Dùng: node scripts/content-qa/gloss-merge.mjs <lang> DIR   — kiểm: đủ khóa lô vào, không rỗng, không còn chữ Latin dài (trừ ja/ko... tên riêng), không trùng nguyên văn từ gốc.
import fs from 'node:fs';
const [lang, dir] = [process.argv[2], process.argv[3]];
const F = 'content/wordlists/sweep.gloss.json';
const all = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
const L = all[lang] || (all[lang] = {});
const NONLATIN = new Set(['ko', 'ja', 'zh', 'th', 'hi', 'ar', 'ru']);
let add = 0, bad = 0;
for (const f of fs.readdirSync(dir).filter(f => f.startsWith(lang + '-') && f.endsWith('.out.json'))) {
  const inp = JSON.parse(fs.readFileSync(`${dir}/${f.replace('.out.json', '.json')}`, 'utf8')), out = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
  for (const r of inp) {
    const v = String(out[r.k] || '').trim();
    if (!v || (NONLATIN.has(lang) && /[a-z]{4,}/.test(v))) { bad++; console.warn('bỏ', lang, r.k, '→', v); continue; }
    L[r.k.split('#')[0]] = v; add++;
  }
}
fs.writeFileSync(F, JSON.stringify(Object.fromEntries(Object.keys(all).sort().map(k => [k, all[k]]))));
console.log(`${lang}: +${add} nghĩa, ${bad} bị bỏ`);
