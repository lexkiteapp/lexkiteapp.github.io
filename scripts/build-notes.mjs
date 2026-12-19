// Tách ghi chú học từ (content/notes-src/notes-*.js) thành file nhỏ theo chữ cái đầu: web/js/notes/<a-z|_>.json
// → khi học chỉ tải đúng phần cần (≈1/26 dung lượng), không tải cả kho ghi chú. Chạy lại khi ghi chú thay đổi.
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { self: {} }; ctx.self = ctx; vm.createContext(ctx);
for (const f of fs.readdirSync('content/notes-src').filter(f => /^notes-.*\.js$/.test(f)).sort()) { try { vm.runInContext(fs.readFileSync('content/notes-src/' + f, 'utf8'), ctx); } catch (e) { console.warn('⚠ bỏ qua ' + f + ': ' + e.message); } }
const N = ctx.WORD_NOTES || {}, by = {};
for (const [w, n] of Object.entries(N)) { const c = /^[a-z]/.test(w) ? w[0] : '_'; (by[c] = by[c] || {})[w] = n; }
fs.mkdirSync('web/js/notes', { recursive: true });
for (const f of fs.readdirSync('web/js/notes')) fs.unlinkSync('web/js/notes/' + f);
for (const [c, o] of Object.entries(by)) fs.writeFileSync(`web/js/notes/${c}.json`, JSON.stringify(o));
console.log(`✓ ghi chú: ${Object.keys(N).length} từ → ${Object.keys(by).length} file theo chữ cái`);
// 🪄 Mẹo liên tưởng (Muse đợt 13+14): content/notes-src/meo-vi.json → web/js/meo/<chữ>.json {từ: mẹo} – tải lười cạnh ghi chú; chỉ q được phát hành (s/h/ex ở lại nguồn)
if (fs.existsSync('content/notes-src/meo-vi.json')) {
  const M = JSON.parse(fs.readFileSync('content/notes-src/meo-vi.json', 'utf8')).items, mb = {};
  for (const [w, o] of Object.entries(M)) { if (!N[w]) { console.error('✗ mẹo không có ghi chú gốc: ' + w); process.exit(1); } const c = /^[a-z]/.test(w) ? w[0] : '_'; (mb[c] = mb[c] || {})[w] = o.q; }
  fs.mkdirSync('web/js/meo', { recursive: true });
  for (const f of fs.readdirSync('web/js/meo')) fs.unlinkSync('web/js/meo/' + f);
  for (const [c, o] of Object.entries(mb)) fs.writeFileSync(`web/js/meo/${c}.json`, JSON.stringify(o));
  console.log(`✓ mẹo liên tưởng: ${Object.keys(M).length} từ → ${Object.keys(mb).length} file`);
}
