// ♿ Cổng tĩnh thứ tự/hiển thị focus: (1) không dùng tabindex dương (phá thứ tự Tab tự nhiên); (2) mọi luật CSS bỏ viền focus (outline:none/0)
// trên phần tử tương tác phải kèm dấu hiệu thay thế trong cùng luật (box-shadow / border-color / background / text-decoration) hoặc có luật :focus-visible riêng cho cùng bộ chọn gốc.
// Chạy: node scripts/test/focus-order.mjs (cũng chạy trong unit.mjs)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../web/', import.meta.url)); let fails = 0; const bad = m => { fails++; console.log('✗', m); };
const walk = (d, rx, out = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!/^(node_modules|i18n|lib)$/.test(f.name)) walk(p, rx, out); } else if (rx.test(f.name)) out.push(p); } return out; };
for (const f of [...walk(root, /\.(js|html)$/)]) { const s = fs.readFileSync(f, 'utf8'); for (const m of s.matchAll(/tabindex\s*=\s*["']?([1-9]\d*)\b/gi)) bad(`tabindex dương (${m[1]}) trong ${path.relative(root, f)} – dùng 0/-1 và thứ tự DOM`); for (const m of s.matchAll(/\.tabIndex\s*=\s*([1-9]\d*)\b/g)) bad(`tabIndex dương trong ${path.relative(root, f)}`); }
let n = 0;
for (const f of walk(path.join(root, 'css'), /\.css$/)) {
  if (/admin|adm\.css|st-v2-|tailwind/.test(path.basename(f))) continue;
  const css = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const fvBases = [...css.matchAll(/([^{}@]+):focus-visible[^{},]*[,{]/g)].map(m => m[1].split(',').pop().trim());
  for (const m of css.matchAll(/([^{}@]+)\{([^{}]*\boutline\s*:\s*(?:none|0)\b[^{}]*)\}/g)) {
    const sel = m[1].trim(), body = m[2];
    if (!/:focus\b/.test(sel) && !/\b(input|select|textarea|button|a|summary)\b|\.input|\.btn|\.chip|\.option|\.slot|tab/.test(sel)) continue; // chỉ phần tử tương tác
    n++;
    const hasAlt = /box-shadow|border(-color|-bottom-color|-bottom)?\s*:|background(-color)?\s*:|text-decoration|outline-offset/.test(body.replace(/outline\s*:\s*(none|0)/, ''));
    const base = sel.replace(/:(focus|focus-visible|focus-within)\b(:not\([^)]*\))?/g, '').trim();
    const hasFv = fvBases.some(b => b === base || (base && b.endsWith(base)));
    if (!hasAlt && !hasFv && !/:focus:not\(:focus-visible\)/.test(sel) && !/#view|\.view\b/.test(sel)) bad(`${path.relative(root, f)}: "${sel.slice(0, 80)}" bỏ viền focus mà không có dấu hiệu thay thế`);
  }
}
console.log(fails ? `✗ focus-order: ${fails} vi phạm` : `✓ focus-order: không tabindex dương; ${n} luật bỏ viền focus đều có dấu hiệu thay thế`); if (fails) process.exitCode = 1;
