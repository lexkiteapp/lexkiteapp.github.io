#!/usr/bin/env node
// Nạp gói Muse "dịch lại nội dung" (MUSE-CHU_dich-lai-noi-dung-N: TRA-VE/dich-<mã>.json = {lang, items:[{k:"chuỗi vi gốc", lang, tr}]}) vào content/i18n/native-fixed.json
// { <lang>: { "<chuỗi vi>": { l1, en: hash(en gốc) } } } – gen-content-i18n.mjs cho mục này đứng TRÊN HẾT khi en chưa đổi.
// Khác scripts/explain/fix-tr.mjs (chỉ thay khoá có sẵn trong web/i18n/explain): ở đây khoá phải có en gốc trong content/i18n/en-src (để đóng dấu hash);
// khoá CHƯA có trong native-fixed chỉ được thêm khi có --new (dịch bù); không có --new thì chỉ thay mục sẵn có. Bản dịch qua trIssues() (cổng explain-i18n) + violations() (ví dụ Anh trong ngoặc giữ nguyên).
//   node scripts/muse/ingest-native-fixed.mjs <TRA-VE|tệp>... [--new] [--write]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { loadEnSrc, hash } from '../i18n-native-score.mjs'; import { trIssues } from '../content-qa/lib.mjs'; import { violations } from '../lib/quote-english.mjs';
const FIXED = 'content/i18n/native-fixed.json', LANGS = fs.readFileSync('scripts/i18n-langs.txt', 'utf8').split('\n').map(s => s.trim()).filter(s => /^[a-z]{2}$/.test(s));
/** Thuần: kiểm một bản dịch → danh sách lỗi (rỗng = đạt). */
export function checkTr(en, tr, lang) {
  if (typeof tr !== 'string' || !tr.trim() || tr !== tr.trim()) return ['bản dịch rỗng/thừa khoảng trắng'];
  const e = trIssues(en, tr, lang); const v = violations(en, tr); if (v.length) e.push('mất ví dụ Anh trong ngoặc: ' + v.join(' | ')); return e;
}
/** Thuần: văn bản chuẩn của native-fixed.json (JSON thụt 1, xuống dòng cuối). */
export const fixedText = o => JSON.stringify(o, null, 1) + '\n';
const walk = p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).sort().flatMap(n => walk(path.join(p, n))) : /^dich-[a-z]{2}\.json$/.test(path.basename(p)) ? [p] : [];
export function run(argv) {
  const W = argv.includes('--write'), NEW = argv.includes('--new'), src = argv.filter(x => !x.startsWith('--'));
  if (!src.length) throw new Error('Dùng: ingest-native-fixed.mjs <TRA-VE|tệp>... [--new] [--write]');
  const EN = loadEnSrc().m, fixed = JSON.parse(fs.readFileSync(FIXED, 'utf8')), rep = { items: 0, replaced: 0, added: 0, same: 0, skipNew: 0, noEn: [], bad: [], dup: 0 }, seen = new Set();
  for (const f of src.flatMap(walk)) { const J = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const it of J.items || []) {
      rep.items++; const lang = it.lang || J.lang, id = lang + '|' + it.k;
      if (!LANGS.includes(lang)) { rep.bad.push(`${id.slice(0, 50)}: lang lạ`); continue; }
      if (seen.has(id)) { rep.dup++; continue; } seen.add(id);
      if (!EN[it.k]) { rep.noEn.push(id.slice(0, 60)); continue; }
      const er = checkTr(EN[it.k], it.tr, lang); if (er.length) { rep.bad.push(`${id.slice(0, 50)}: ${er.join('; ')}`); continue; }
      const cur = (fixed[lang] || {})[it.k], h = hash(EN[it.k]);
      if (cur && cur.l1 === it.tr && cur.en === h) { rep.same++; continue; }
      if (!cur && !NEW) { rep.skipNew++; continue; }
      (fixed[lang] ||= {})[it.k] = { l1: it.tr, en: h }; cur ? rep.replaced++ : rep.added++;
    } }
  console.log(JSON.stringify({ ...rep, noEn: rep.noEn.length, noEnEx: rep.noEn.slice(0, 3), bad: rep.bad.length, badEx: rep.bad.slice(0, 8) }));
  if (W && (rep.replaced || rep.added)) fs.writeFileSync(FIXED, fixedText(fixed));
  return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { try { process.exit(run(process.argv.slice(2))); } catch (e) { console.error('✗ ' + e.message); process.exit(2); } }
