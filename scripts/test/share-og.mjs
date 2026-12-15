// 🔗 Thẻ xem trước khi chia sẻ link (Facebook/Zalo/iMessage…): trình thu thập tải URL MỘT lần, không biết ngôn ngữ người xem → ngôn ngữ xem trước = ngôn ngữ của URL.
// Kiểm: (1) mỗi /<lang>/ có og:locale/og:url/og:title/og:description/og:image khớp và không lẫn chữ ngôn ngữ khác; (2) khung /app/ (đích của link bộ thẻ/thách đấu) là tiếng Anh;
// (3) App.shareUrl luôn ra /<lang>/ + utm (mặc định /en/); (4) mã nguồn không còn link chia sẻ "/" trần hoặc cứng /vi/. Chạy: node scripts/test/share-og.mjs
import fs from 'node:fs';
import { appSrc } from './lib/app-src.mjs';
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.error('✗ ' + m); } };
const LOC = { ar: 'ar_AR', de: 'de_DE', en: 'en_US', es: 'es_ES', fr: 'fr_FR', hi: 'hi_IN', id: 'id_ID', ja: 'ja_JP', ko: 'ko_KR', pt: 'pt_BR', ru: 'ru_RU', th: 'th_TH', tr: 'tr_TR', vi: 'vi_VN', zh: 'zh_CN' };
const SCRIPT = { ar: /[؀-ۿ]/, hi: /[ऀ-ॿ]/, ja: /[぀-ヿ一-鿿]/, ko: /[가-힯]/, ru: /[Ѐ-ӿ]/, th: /[฀-๿]/, zh: /[一-鿿]/ };
const VI_ONLY = /[ăơưđẠ-ỹạ-ỹ]/i;
const meta = (s, p) => (new RegExp(`<meta property="og:${p}" content="([^"]*)"`).exec(s) || [])[1];
for (const [l, loc] of Object.entries(LOC)) {
  const s = fs.readFileSync(`web/${l}/index.html`, 'utf8'), T = meta(s, 'title') || '', D = meta(s, 'description') || '';
  ok(meta(s, 'locale') === loc, `${l}: og:locale = ${meta(s, 'locale')} (cần ${loc})`);
  ok(meta(s, 'url') === `https://lexkite.com/${l}/`, `${l}: og:url = ${meta(s, 'url')}`);
  ok(T.length > 8 && D.length > 30 && /^https:\/\/lexkite\.com\/og-default\.png$/.test(meta(s, 'image') || ''), `${l}: thiếu og:title/description/image`);
  if (l !== 'vi') ok(!VI_ONLY.test(T + D), `${l}: og:title/description lẫn chữ tiếng Việt`);
  for (const [k, re] of Object.entries(SCRIPT)) { if (k === l) ok(re.test(T) && re.test(D), `${l}: og thiếu chữ ${k}`); else if (!(l === 'ja' && k === 'zh') && !(l === 'zh' && k === 'ja')) ok(!re.test(T), `${l}: og:title lẫn chữ ${k}`); }
  if (!SCRIPT[l]) ok(/^[\x00-\u024F\u1E00-\u1EFF\u2013\u2014\u2019\u00A0]+$/.test(T) && (l === 'vi' || !/[\u1E00-\u1EFF]/.test(T)), `${l}: og:title (chữ Latin) lẫn chữ ngôn ngữ khác`);
}
const app = fs.readFileSync('web/app/index.html', 'utf8'), at = meta(app, 'title') || '', ad = meta(app, 'description') || '';
ok(/^[\x00-ɏ–—]+$/.test(at + ad) && !VI_ONLY.test(at + ad) && /learn English/i.test(at), `/app/ og tiếng Anh: "${at}"`);
ok(meta(app, 'locale') === 'en_US' && meta(app, 'url') === 'https://lexkite.com/app/' && /twitter:title" content="Lexkite – learn English/.test(app) && !/twitter:[a-z]+" content="[^"]*[ăơưđạ-ỹ]/i.test(app) && /<link rel="canonical" href="https:\/\/lexkite\.com\/en\/">/.test(app) && !/<title>[^<]*[ăơưđ]/i.test(app), '/app/: locale/url/canonical/title không còn /vi/');
const png = fs.readFileSync('web/og-default.png'); ok(png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630 && png.length < 25e3, 'og-default.png: 1200×630, bản trung tính (logo + lexkite.com, không chữ ngôn ngữ) – bản có chữ nặng > 25 KB');
// link chia sẻ trong app: https://lexkite.com/<I18N.lang()>/?utm… (không đặt trong khung app.js: ngân sách khung 278 KB gz đã kín – dựng tại chỗ trong gói lười)
const SHARE = /'https:\/\/lexkite\.com\/' \+ \(\(?(?:g\.)?(?:I18N && I18N\.lang\(\)\)|I18N\.lang\(\))? \|\| 'en'\) \+ '\/\?utm_source=app&utm_medium=share&utm_campaign=(\w+)'/;
for (const [f, camp] of [['web/js/lesson/ui.js', 'lesson'], ['web/cpack/play-app/play-crossword.js', 'crossword'], ['web/cpack/diary-app/diary.js', 'voicediary']]) { const m = SHARE.exec(fs.readFileSync(f, 'utf8')); ok(m && m[1] === camp, `${f}: link chia sẻ = /<lang>/ + utm (${camp})`); }
ok((fs.readFileSync('web/js/lesson/ui.js', 'utf8').match(/utm_campaign=lesson/g) || []).length === 2, 'lesson/ui.js: cả 2 nút chia sẻ dùng link có tiền tố ngôn ngữ');
ok(!/App\.shareUrl/.test(appSrc()), 'khung app.js không thêm hàm chia sẻ (ngân sách khung)');
// nguồn: không link chia sẻ "/" trần / cứng /vi/
const files = ['web/js/lesson/ui.js', 'web/cpack/play-app/play-crossword.js', 'web/cpack/diary-app/diary.js', 'extension/popup.js', 'web/js/deck-page.js'];
for (const f of files) { const s = fs.readFileSync(f, 'utf8'); ok(!/navigator\.share\([^)]*url: location\.origin \+ '\/'/.test(s), `${f}: navigator.share url "/" trần`); ok(!/lexkite\.com\/vi\b/.test(s), `${f}: cứng /vi/`); }
ok(/utm_source=addon&utm_medium=qr/.test(fs.readFileSync('extension/popup.js', 'utf8')) && !/LKQR\.svg\('https:\/\/lexkite\.com'\)/.test(fs.readFileSync('extension/popup.js', 'utf8')), 'add-on: QR = /<lang>/ + utm');
console.log(bad ? `✗ share-og: ${bad}/${n} lỗi` : `✓ share-og: ${n} kiểm tra`); process.exit(bad ? 1 : 0);
