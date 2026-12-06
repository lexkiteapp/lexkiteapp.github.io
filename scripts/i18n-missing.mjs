// Tìm chuỗi giao diện tiếng Việt chưa có bản tiếng Anh (en/*.js) → tránh lẫn tiếng khi người học dùng ngôn ngữ khác.
// Quét t('…'), data-i18n="…" và tên/mô tả bộ từ add(id, 'tên', emoji, 'mô tả', …). In danh sách thiếu; --strict → thoát mã 1 nếu có.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import { SCAN_ROOTS } from './lib/scan-roots.mjs';
import { firstLoadFiles } from './lib/gz-canon.mjs';
const c = { self: {} }; c.self = c; vm.createContext(c); vm.runInContext(fs.readFileSync('web/js/i18n/en.js', 'utf8'), c);
const CORE = new Set(Object.keys(c.I18N_DICT.en)); // khóa trong en.js (khung) – chụp trước khi gộp nhóm tải lười
// Nhóm tiếng Anh tải lười (LAZY trong scripts/build-i18n.sh – không gộp vào en.js) cũng tính là đã có bản tiếng Anh
for (const g of ((fs.readFileSync('scripts/build-i18n.sh', 'utf8').match(/^LAZY="([^"]*)"/m) || [])[1] || '').split(/\s+/).filter(Boolean)) vm.runInContext(fs.readFileSync(`web/js/i18n/en/${g}.js`, 'utf8'), c);
const EN = c.I18N_DICT.en, VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const files = []; const walk = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!/i18n|notes/.test(f)) walk(p); } else if (/\.(js|html)$/.test(p)) files.push(p); } }; SCAN_ROOTS.filter(r => fs.existsSync(r)).forEach(walk); files.push('web/index.html');
const miss = new Map(), un = (s, q = "'") => { try { return vm.runInNewContext(q + s + q); } catch (e) { return s; } };
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  const keys = [...s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g), ...s.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)].map(m => un(m[1], m[0][2])).concat([...s.matchAll(/data-i18n="([^"]*)"/g)].map(m => m[1].replace(/&amp;/g, '&')));
  for (const m of s.matchAll(/\badd\('[^']+', '((?:[^'\\]|\\.)*)', '[^']*', '((?:[^'\\]|\\.)*)'/g)) keys.push(un(m[1]), un(m[2]));
  for (const k of keys) if (k && VI.test(k) && !Object.hasOwn(EN, k) && !k.includes('${')) miss.set(k, f);
}
// Cổng BE1: t('…') trong script của KHUNG (SHELL ∪ nạp ngay ở app/index.html) phải ở nhóm khung (en.js), không ở nhóm tải lười – nếu không người dùng thấy khóa thô/tiếng Việt trước khi gói nạp
const lazyOnly = new Map();
for (const u of firstLoadFiles().filter(u => /^\/js\/.+\.js$/.test(u) && !u.startsWith('/js/i18n'))) {
  const s = fs.readFileSync('web' + u, 'utf8');
  for (const m of [...s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g), ...s.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)]) { const k = un(m[1], m[0][2]); if (k && VI.test(k) && !k.includes('${') && Object.hasOwn(EN, k) && !CORE.has(k)) lazyOnly.set(k, 'web' + u); }
}
for (const [k, f] of lazyOnly) console.log(`${f}: khóa nằm ở nhóm tải lười, cần ở nhóm khung: ${k.slice(0, 100)}`);
for (const [k, f] of miss) console.log(`${f}: ${k.slice(0, 110)}`);
console.log(miss.size ? `⚠ i18n: ${miss.size} chuỗi chưa có bản tiếng Anh` : '✓ i18n: mọi chuỗi giao diện đều có bản tiếng Anh');
if (lazyOnly.size) console.log(`⚠ i18n: ${lazyOnly.size} chuỗi của khung chỉ có trong nhóm tải lười`);
process.exit((miss.size || lazyOnly.size) && process.argv.includes('--strict') ? 1 : 0);
