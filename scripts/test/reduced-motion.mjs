// Cổng "giảm chuyển động" (ROADMAP-17-12 #24, tĩnh, < 1 s): CSS nào của web/ có animation/@keyframes phải có khối @media (prefers-reduced-motion) –
// người dùng bật "Giảm chuyển động" (vestibular, WCAG 2.3.3) không bị ép xem hiệu ứng. Trước 19/12: 71 tệp CSS có chuyển động, 4 tệp thiếu (2 sửa tay → đã thêm khối,
// 2 do Stitch/Tailwind sinh → KNOWN bên dưới, chỉ ĐI XUỐNG: tệp trong KNOWN mà đã có khối thì phải bỏ khỏi KNOWN; tệp mới thiếu khối → đỏ).
import fs from 'node:fs';
import path from 'node:path';
const KNOWN = ['web/css/st-v2-onb-ready.css', 'web/css/st-v2-today-rail.css'];   // sinh bởi build-stitch-css.mjs (Tailwind animate-*); sửa ở nguồn sinh, không sửa tay
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (/^(vendor|node_modules)$/.test(e.name) ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.css') ? [path.join(d, e.name).split(path.sep).join('/')] : []);
const animated = s => /@keyframes|[\s;{]animation(-name)?\s*:/.test(s);
const guarded = s => /prefers-reduced-motion/.test(s);
function scan(files, read = f => fs.readFileSync(f, 'utf8')) {
  const missing = files.filter(f => { const s = read(f); return animated(s) && !guarded(s); });
  return { missing, fresh: missing.filter(f => !KNOWN.includes(f)), stale: KNOWN.filter(f => !missing.includes(f)) };
}
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗ ' + m); } };
ok(animated('a{animation:x 1s}') && animated('@keyframes k{}') && !animated('a{color:red}') && !animated('a{x-animation-y:1}') && guarded('@media (prefers-reduced-motion: reduce){}'), 'bộ nhận dạng');
const t = scan(['a', 'b', 'c'], f => ({ a: 'a{animation:x 1s}', b: 'a{animation:x 1s}@media (prefers-reduced-motion:reduce){a{animation:none}}', c: 'p{margin:0}' })[f]);
ok(t.missing.join() === 'a' && t.fresh.join() === 'a', 'scan: tệp có animation mà thiếu khối → thiếu');
const r = scan(walk('web'));
ok(!r.fresh.length, `CSS có animation/@keyframes mà thiếu @media (prefers-reduced-motion): ${r.fresh.join(', ')} – thêm khối (animation:none/transition:none) cho đúng selector`);
ok(!r.stale.length, `đã có khối giảm chuyển động → bỏ khỏi KNOWN (chỉ đi xuống): ${r.stale.join(', ')}`);
console.log(bad ? `✗ reduced-motion: ${bad} lỗi` : `✓ reduced-motion: mọi CSS có chuyển động đều có khối giảm chuyển động (${KNOWN.length} tệp sinh tự động còn nợ)`);
process.exit(bad ? 1 : 0);
