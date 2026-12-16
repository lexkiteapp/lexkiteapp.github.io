// Sinh web/css/empty-kit.css từ content/brand/empty-state/index.json: `.kit-on .em[data-kit=…]` hiện ảnh Kit 4:3 thay emoji (khung cố định → không CLS). Chạy: node scripts/vocab-img/empty-kit-css.mjs [--check]
import fs from 'fs';
const idx = JSON.parse(fs.readFileSync('content/brand/empty-state/index.json', 'utf8')).items, B = 'https://media.lexkite.com/empty/';
const css = '/* SINH TỰ ĐỘNG (scripts/vocab-img/empty-kit-css.mjs) – ảnh Kit cho màn trống/lỗi; chỉ nạp khi cờ lk.emptykit=1 */\n'
  + '.kit-on .em[data-kit]{font-size:0;line-height:0;width:min(240px,72vw);aspect-ratio:4/3;margin:0 auto var(--sp-2);border-radius:var(--r-lg);background:var(--surface-2,#fbf7f1) center/cover no-repeat}\n.kit-on .em[data-kit] *{display:none}\n'
  + Object.keys(idx).sort().map(k => `.kit-on .em[data-kit="${k}"]{background-image:image-set(url(${B}${k}.avif) type("image/avif"),url(${B}${k}.webp) type("image/webp"))}`).join('\n') + '\n';
if (process.argv.includes('--check')) { if (fs.readFileSync('web/css/empty-kit.css', 'utf8') !== css) { console.error('empty-kit.css lệch index.json – chạy lại empty-kit-css.mjs'); process.exit(1); } console.log('empty-kit.css khớp'); } else { fs.writeFileSync('web/css/empty-kit.css', css); console.log('✓ web/css/empty-kit.css', css.length, 'B'); }
