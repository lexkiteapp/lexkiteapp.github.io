// Bộ icon UI duy nhất của app: Lucide (ISC, https://lucide.dev) – chỉ các icon đang dùng, dựng thành sprite <symbol> nội tuyến trong web/app/index.html.
// Dùng: npm pack lucide-static@0.460.0 → giải nén → node scripts/build-icons.mjs <thư-mục-package> → bash scripts/build-extension.sh
// Thêm icon: thêm tên vào ICONS (đúng tên tệp Lucide), chạy lại. Quy tắc dùng: docs/DESIGN-SYSTEM.md.
import fs from 'fs';
import path from 'path';
export const ICONS = ['house', 'book-open', 'target', 'flag', 'user', 'layout-grid', 'layers', 'map', 'library', 'notebook-pen', 'zap', 'puzzle', 'search', 'headphones', 'newspaper', 'pen-line', 'mic', 'message-circle', 'ruler', 'audio-lines', 'compass', 'goal', 'chart-column', 'trophy', 'book-x', 'settings', 'flame', 'star', 'bell', 'sun-moon', 'globe', 'volume-2', 'turtle', 'x', 'chevron-left', 'chevron-right', 'snowflake', 'arrow-left', 'lightbulb', 'lock', 'circle-check', 'pencil', 'file-pen', 'hourglass', 'sparkles', 'notebook', 'a-large-small', 'book-a', 'keyboard', 'briefcase', 'users', 'graduation-cap', 'repeat', 'smartphone', 'trending-up', 'file-text', 'mail', 'brick-wall', 'smile', 'timer', 'phone', 'landmark', 'crown', 'school', 'flask-conical', 'clipboard-list', 'refresh-cw', 'cloud', 'alarm-clock', 'shield', 'luggage', 'sprout', 'monitor', 'brain', 'megaphone', 'calendar', 'medal', 'signal', 'pin', 'key-round', 'dna', 'paperclip', 'wifi-off', 'download', 'circle-x', 'party-popper', 'ellipsis', 'info', 'badge-check'];
// Icon chỉ dùng ở trang tải lười → nhúng vào chính file đó (không tính vào khung app ≤377 KB gz), thêm vào sprite lúc trang đó nạp
export const LAZY = { 'web/js/settings.js': ['palette', 'bot', 'database'], 'web/js/quick.js': ['camera'], 'web/js/grammar.js': ['link','blocks','scale','package','paintbrush','gift','link-2','circle','ban','hash','scroll-text','map-pin','tag','arrow-right','plus','flip-horizontal','magnet','calculator','handshake','equal','footprints','hand','circle-alert','clock','diamond','wrench','shuffle','dumbbell','droplet','clapperboard','film','apple','leaf','cloud-fog','circle-help','scissors','triangle-alert','umbrella','rewind','arrow-left-right','list-ordered','eye'], 'web/js/confidence.js': ['hand','coffee','shopping-bag','plane','stethoscope','handshake','package','plane-takeoff','receipt','ticket','coins','folders','wrench','sun','message-circle-question'] };
// Add-on (docs/specs/addon-design.md §5): sprite riêng extension/ui/icons.svg, chỉ các icon add-on dùng; bọc nét Lucide (fill none, stroke currentColor, 2) vì <symbol> không có thuộc tính của <svg> gốc
export const EXT = ['volume-2', 'gauge', 'bookmark', 'bookmark-check', 'x', 'chevron-down', 'languages', 'blocks', 'search', 'lightbulb', 'flame', 'alarm-clock', 'cloud', 'cloud-off', 'settings', 'external-link', 'panel-right', 'pin', 'check', 'plus', 'flag'];
const src = process.argv[2];
if (!src) { console.error('Dùng: node scripts/build-icons.mjs <lucide-static package dir>'); process.exit(1); }
const sym = n => {
  const s = fs.readFileSync(path.join(src, 'icons', n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const inner = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').replace(/\s*\/>/g, '/>');
  return `<symbol id="i-${n}" viewBox="0 0 24 24">${inner}</symbol>`;
};
const extSym = n => { const s = fs.readFileSync(path.join(src, 'icons', n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, ''); const inner = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').replace(/\s*\/>/g, '/>'); return `<symbol id="i-${n}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g></symbol>`; };
fs.mkdirSync('extension/ui', { recursive: true });
fs.writeFileSync('extension/ui/icons.svg', `<svg xmlns="http://www.w3.org/2000/svg"><!-- Lucide ISC (c) Lucide Contributors – scripts/build-icons.mjs EXT -->${EXT.map(extSym).join('')}</svg>\n`);
console.log(`✓ build-icons: add-on ${EXT.length} icon → extension/ui/icons.svg`);
if (process.argv.includes('--ext-only')) process.exit(0);
const sprite = `<!--icons--><svg id="lk-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><!-- Lucide ISC © Lucide Contributors, © Cole Bemis (Feather, MIT) – scripts/build-icons.mjs -->${ICONS.map(sym).join('')}</svg><!--/icons-->`;
for (const [f, ns] of Object.entries(LAZY)) {
  const js = fs.readFileSync(f, 'utf8'), blk = `/*icons*/UI.addIcons('${ns.map(sym).join('')}');/*/icons*/`;
  fs.writeFileSync(f, js.includes('/*icons*/') ? js.replace(/\/\*icons\*\/[\s\S]*?\/\*\/icons\*\//, blk) : js.replace(/\(function \(\) \{\n/, m => m + '  ' + blk + '\n'));
}
const F = 'web/app/index.html', html = fs.readFileSync(F, 'utf8');
const out = /<!--icons-->[\s\S]*?<!--\/icons-->/.test(html) ? html.replace(/<!--icons-->[\s\S]*?<!--\/icons-->/, sprite) : html.replace(/<body>\n/, `<body>\n  ${sprite}\n`);
fs.writeFileSync(F, out);
console.log(`✓ build-icons: ${ICONS.length} icon, sprite ${sprite.length} B`);
