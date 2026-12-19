// Native C15: vectors liên kết/loại thẻ chia sẻ (native/shared/gen/vectors/share.json) = đúng code web/js/share-card.js + bất biến phễu (QR ≤ 62 byte, mã mời chỉ khi hợp lệ).
import fs from 'node:fs';
import { shareVectors, OUT, LANGS } from '../native/gen-share.mjs';
let n = 0, fail = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.error('✗ ' + m); } };
const s = shareVectors(); ok(fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s, 'share.json cũ – chạy node scripts/native/gen-share.mjs'); ok(shareVectors() === s, 'không tất định');
const d = JSON.parse(s);
ok(d.links.length === LANGS.length * 4 * 2 * 8, `số ca link ${d.links.length}`);
for (const l of d.links) {
  const u = new URL(l.url), q = u.searchParams;
  ok(u.origin === d.origin && u.pathname === `/go/${l.lang}/` && q.get('utm_campaign') === l.kind, `${l.lang}/${l.kind}/${l.medium}: đích/chiến dịch sai ${l.url}`);
  if (l.medium === 'qr') ok(q.get('utm_source') === 'qr' && !q.has('utm_medium') && !q.has('c') && new TextEncoder().encode(l.url).length <= d.qrMaxBytes, `QR sai/quá dài: ${l.url}`);
  else { ok(q.get('utm_source') === 'share' && q.get('utm_medium') === 'link', `link sai nguồn: ${l.url}`); ok(q.has('c') === (l.code != null && /^[\w.~-]{1,40}$/.test(l.code)), `mã mời sai: ${l.url}`); }
}
ok(d.kinds.some(k => k.kind === 'streak') && d.kinds.some(k => k.kind === 'result') && d.kinds.some(k => k.kind === 'goal') && d.kinds.some(k => k.kind === 'day'), 'đủ 4 loại thẻ');
if (fail) { console.error(`✗ native-share: ${fail}/${n}`); process.exit(1); }
console.log(`✓ native-share: ${n} kiểm – ${d.links.length} link × 15 ngôn ngữ + ${d.kinds.length} ca loại thẻ khớp web/js/share-card.js`);
