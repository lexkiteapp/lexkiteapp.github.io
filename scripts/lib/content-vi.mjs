// Chuỗi tiếng Việt trong NỘI DUNG bài học (nguồn tĩnh) – một nguồn cho harvest-content.mjs (đưa vào content/i18n/strings.json để CI dịch sẵn)
// và scripts/test/vi-in-en.mjs (cổng: giao diện en không được lộ tiếng Việt). Duyệt jsdom (harvest) chỉ thấy trang đã vẽ → bài ngữ pháp lọt (1/12/2026).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
export const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáàãéèíìĩóòõúùũý]/i;
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
export const norm = s => String(s).trim().replace(/\s+/g, ' ');
/** nạp mọi bài ngữ pháp (web/cpack/grammar/*.js đẩy vào window.GRAMMAR) */
export function loadGrammar(root = '.') {
  const ctx = {}; ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
  const dir = path.join(root, 'web/cpack/grammar');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) { try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { timeout: 5000 }); } catch (e) { /* tệp cần DOM/phụ thuộc: bỏ qua, test gác số bài */ } }
  return ctx.GRAMMAR || [];
}
/** { id → Set(chuỗi Việt) } của từng bài */
export function grammarViByLesson(root = '.') {
  const out = {};
  for (const x of loadGrammar(root)) { const set = out[x.id] = out[x.id] || new Set(); (function w(o) { if (typeof o === 'string') { if (VI.test(o) && norm(o).length > 1) set.add(norm(o)); } else if (o && typeof o === 'object') for (const k in o) w(o[k]); })(x); }
  return out;
}
/** bài tập (drills): dữ liệu viết thành mảng/biến cục bộ, không đẩy vào GRAMMAR → quét chuỗi nguyên văn trong tệp (bỏ chuỗi có ${…}) */
export const DRILL_FILES = ['web/cpack/grammar/drills-a.js', 'web/cpack/grammar/drills-b.js', 'web/cpack/grammar/check.js', 'web/cpack/grammar/drills-c.js', 'web/cpack/grammar/drills-d.js', 'web/cpack/grammar/drills-own.js'];
export function drillViStrings(root = '.') {
  const out = {};
  for (const f of DRILL_FILES) {
    const src = fs.readFileSync(path.join(root, f), 'utf8'), set = out['drills:' + path.basename(f, '.js')] = new Set();
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\$]|\\.)*)`/g)) { const x = norm((m[1] || m[2] || m[3] || '').replace(/\\'/g, "'").replace(/\\"/g, '"')); if (x.length > 3 && VI.test(x)) set.add(x); }
  }
  return out;
}
export const allViByGroup = (root = '.') => ({ ...grammarViByLesson(root), ...drillViStrings(root) });
export const staticViStrings = (root = '.') => new Set(Object.values(allViByGroup(root)).flatMap(s => [...s]));
/** chuỗi đã có bản en: viết tay (en-src, seo-en) ∪ bản dịch sẵn hiện có */
export function enCovered(root = '.', { hand = false } = {}) {
  const have = new Set();
  const dir = path.join(root, 'content/i18n/en-src');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) for (const [k, v] of Object.entries(rd(path.join(dir, f), {}))) if (v) have.add(norm(k));
  const ex = path.join(root, 'content/i18n/en-extra'); // chuỗi ghép/mảnh hiển thị lúc chạy (không nằm nguyên văn trong nguồn) – ngoài en-src để không dính cổng 'khóa có thật trong bài'
  if (fs.existsSync(ex)) for (const f of fs.readdirSync(ex).filter(f => f.endsWith('.json'))) for (const [k, v] of Object.entries(rd(path.join(ex, f), {}))) if (v) have.add(norm(k));
  for (const [k, v] of Object.entries(rd(path.join(root, 'content/seo-en/grammar.json'), {}))) if (v) have.add(norm(k));
  if (!hand) for (const k of Object.keys(rd(path.join(root, 'web/i18n/content/en.json'), {}))) have.add(norm(k));
  return have;
}
