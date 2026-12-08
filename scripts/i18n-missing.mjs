// Tìm chuỗi giao diện tiếng Việt chưa có bản tiếng Anh (en/*.js) → tránh lẫn tiếng khi người học dùng ngôn ngữ khác.
// Quét t('…'), data-i18n="…" và tên/mô tả bộ từ add(id, 'tên', emoji, 'mô tả', …). In danh sách thiếu; --strict → thoát mã 1 nếu có.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import { SCAN_ROOTS } from './lib/scan-roots.mjs';
const c = { self: {} }; c.self = c; vm.createContext(c); vm.runInContext(fs.readFileSync('web/js/i18n/en.js', 'utf8'), c);
const SHELL_EN = new Set(Object.keys(c.I18N_DICT.en)); // chỉ en.js (khung) – trước khi gộp nhóm lười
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
for (const [k, f] of miss) console.log(`${f}: ${k.slice(0, 110)}`);
console.log(miss.size ? `⚠ i18n: ${miss.size} chuỗi chưa có bản tiếng Anh` : '✓ i18n: mọi chuỗi giao diện đều có bản tiếng Anh');
// Cổng khung (B3-E1): chuỗi t('…') viết thẳng trong script nạp ngay (khung) phải có trong en.js, không chỉ trong nhóm LAZY – nếu không người dùng không-vi thấy chữ nguồn tiếng Việt, không có lỗi nào được ghi.
const { firstLoadFiles } = await import('./lib/gz-canon.mjs'); const shellMiss = new Map();
// Nợ có sẵn trên main khi cổng này ra đời (6/12/2026): 8 khóa của khung đang nằm ở nhóm lười. Danh sách CHỈ ĐƯỢC rút ngắn (đưa khóa về nhóm khung rồi xoá dòng ở đây); khóa mới ngoài danh sách → đỏ.
const KNOWN_DEBT = new Set(['Tiếp tục Ngày {n}', 'Bắt đầu Ngày {n}', 'Đang luyện', 'Cơ hội thứ 2', 'Bài 3 phút: ôn nhanh 6 từ', 'Vừa đủ giữ nhịp học hôm nay – xong là xong', 'Luyện', 'Mọi bài luyện theo nhóm, luyện thi trước']);
for (const u of firstLoadFiles().filter(u => /\.js$/.test(u) && !u.startsWith('/js/i18n/'))) {
  const f = path.join('web', u); if (!fs.existsSync(f)) continue; const s = fs.readFileSync(f, 'utf8');
  for (const m of [...s.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g), ...s.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)]) { const k = un(m[1], m[0][2]); if (k && VI.test(k) && !k.includes('${') && Object.hasOwn(EN, k) && !SHELL_EN.has(k) && !KNOWN_DEBT.has(k)) shellMiss.set(k, f); }
}
for (const [k, f] of shellMiss) console.log(`${f}: [khung] khóa chỉ nằm trong nhóm tải lười: ${k.slice(0, 100)}`);
console.log(shellMiss.size ? `⚠ i18n: ${shellMiss.size} chuỗi t('…') của khung chỉ có trong nhóm tải lười (đưa về nhóm khung)` : '✓ i18n: chuỗi t(\'…\') của khung đều có trong en.js');
process.exit((miss.size || shellMiss.size) && process.argv.includes('--strict') ? 1 : 0);
