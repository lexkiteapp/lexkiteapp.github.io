// 🗺️ Mọi ngôn ngữ đích có lộ trình ngày dùng ĐÚNG MỘT hub (web/cpack/es-app/day-ui.js, owner 23/11): liệt kê route từ bảng Target (web/js/target.js, `home` = #/practice/<tl>d)
// và kiểm mỗi route: có dòng bảng TLD trong day-ui.js, gói bundles.js `<tl>day`, route study.js, dy.js + 15 nhãn đủ khoá/chỗ giữ, và KHÔNG còn lưới ô cũ (chip số ngày).
// Thêm ngôn ngữ đích mới có `home` mà quên nối vào hub → đỏ ở đây. Render thật từng route: es-path.mjs / fr-path.mjs (jsdom) + ảnh CI tlpath-shots.yml. 0 mạng.
import fs from 'node:fs';
import { DAY_UI } from '../target/path-lib.mjs';
import { appSrc } from './lib/app-src.mjs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.error('  ✗ ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');
const tgt = rd('web/js/target.js'), ui = rd('web/cpack/es-app/day-ui.js'), bun = rd('web/js/bundles.js'), study = rd('web/js/study.js');
const TLS = [...tgt.matchAll(/^ {4}([a-z]{2}): \{ em: [^\n]*?home: '#\/practice\/([a-z]{2})d'/gm)].map(m => (ok(m[1] === m[2], `home của ${m[1]} phải là #/practice/${m[1]}d`), m[1]));
ok(TLS.includes('es') && TLS.includes('fr'), `bảng Target có es + fr làm lộ trình ngày (thấy: ${TLS.join(',')})`);
const LANGS = 'en vi es pt fr de id th zh ja ko hi ar ru tr'.split(' '), ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join();
for (const tl of TLS) {
  ok(new RegExp(`^\\s{4}${tl}: \\{ G: '[A-Z]+X', call: `, 'm').test(ui), `${tl}: dòng bảng TLD trong day-ui.js`);
  ok(new RegExp(`${tl}day: \\['cpack/${tl}/dy\\.js', 'cpack/es-app/day-ui\\.js'\\]`).test(bun), `${tl}: gói ${tl}day trong bundles.js (dy.js + day-ui.js dùng chung)`);
  ok(new RegExp(`${tl}d: \\{[^\\n]*App\\.need\\('${tl}day'\\)`).test(study), `${tl}: route #/practice/${tl}d mở gói ${tl}day`);
  ok(fs.existsSync(`web/cpack/${tl}/dy.js`) && fs.existsSync(`web/packs/${tl}/wd.json`), `${tl}: dy.js + packs/${tl}/wd.json đã dựng`);
  const pu = JSON.parse(rd(`content/target/${tl}/path-ui.json`)), en = pu.en;
  for (const l of LANGS) for (const k of DAY_UI) {
    ok(typeof pu[l]?.[k] === 'string' && pu[l][k].trim(), `${tl}/${l}: thiếu nhãn "${k}"`);
    if (pu[l]?.[k] && en[k]) ok(ph(pu[l][k]) === ph(en[k]), `${tl}/${l}/${k}: chỗ giữ {…} lệch bản en`);
  }
}
// hub dùng chung: không còn lưới ô số ngày (chip href ?d=) ở bất kỳ nhánh nào của day-ui.js
ok(!/class="chip[^"]*"[^>]*href="\$\{home\(\)\}\?d=/.test(ui) && /class="tp-ring"|tp-ring/.test(ui) && /details class="tp-w/.test(ui), 'day-ui.js: hub dùng hero vòng tiến độ + tuần <details>, không còn lưới ô cũ');
ok(/'css\/tlpath\.css'/.test(ui) && fs.existsSync('web/css/tlpath.css'), 'hub tải css/tlpath.css (token --st-* + --sp/--r/--fs)');
// Khung CHUNG với Hôm nay tiếng Anh (owner 05/12): hub gọi App.todayTL (ux1.js), App.todayTL và home2 gắn qua CÙNG mountToday (không bản song song); lộ trình ngày không phải màn focus; icon design system thay emoji
const ux = rd('web/js/ux1.js'), app = appSrc();
ok(/App\.todayTL\(\{/.test(ui) && /App\.need\('u1home'\)/.test(ui), 'day-ui.js: hub vẽ bằng App.todayTL (khung Hôm nay tiếng Anh), nạp gói u1home');
ok((ux.match(/mountToday\(/g) || []).length === 3 && /const d = Object\.assign\(b, o,[^;]*noEx: 1[^;]*\); tlD = \[tok, d\]; rail\(\);[^\n]*\n\s*return mountToday\(d,/.test(ux) && /App\.todayTL = async/.test(ux) && (ux.match(/ST2\.mount\(view, k, d, null\)/g) || []).length === 1, 'ux1.js: home2 + App.todayTL dùng chung mountToday (một chỗ ST2.mount Hôm nay)');
ok(/name === 'practice' && \/\^\[a-z\]\{2\}d\$\/\.test\(arg \|\| ''\)\)\) return 'home'/.test(ux), 'ux1.js tabOf: lộ trình ngày (#/practice/<tl>d) là tab Hôm nay (thanh bên/thanh tab sáng Hôm nay, không phải Từ vựng)');
ok(/b\.hidden = Target\.cur\(\) !== 'en'/.test(rd('web/js/hubs.js')), 'hubs.js: nút kỳ thi IELTS/TOEIC ở thanh đầu ẩn khi đang học ngôn ngữ khác tiếng Anh');
ok(/tlD && \(tlD\[0\] === location\.hash \|\| tlc\) \? Promise\.resolve\(tlD\[1\]\) : homeBase\(\)/.test(ux) && /const tlc = window\.Target && Target\.cur\(\) !== 'en'/.test(ux) && /if \(b\.noEx\) v\.querySelectorAll\('\[data-blk="exam"\]'\)/.test(ux) && /exName: LN/.test(ui), 'ux1.js: cột phải desktop (today-rail) ở lộ trình ngày (và mọi màn ngôn ngữ đích, tl-hubs) dùng CÙNG dữ liệu ngôn ngữ đích (kế hoạch, trình độ + tên ngôn ngữ), ẩn thẻ kỳ thi tiếng Anh');
ok(/App\.todayTL = async o => \{[\s\S]{0,300}?await homeBase\(\)/.test(ux) && /x\.s === 'p' \? 'lis'/.test(ui), 'ux1.js: App.todayTL lấy chuỗi/XP/mục tiêu từ CÙNG homeBase với Hôm nay EN; bước phát âm dùng hàng tai nghe');
ok(/name === 'practice' && !!arg && !\/\^\[a-z\]\{2\}d\$\/\.test\(arg\)/.test(app), 'app.js: #/practice/<tl>d không bật focus (có thanh tab, chuỗi, XP như Hôm nay)');
ok(!/[🔤📘🎧📞🏅🎯🔒▶↺🔥]/u.test(ui.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|emoji: '[^']*'/g, '')), 'day-ui.js: không emoji trong giao diện hub (Material Symbols)');
ok(/Intl\.DisplayNames\(\[ui\], \{ type: 'language' \}\)\.of\(TL\)/.test(ui), 'day-ui.js: tên ngôn ngữ đích theo ngôn ngữ giao diện (không chèn "Español" vào câu tiếng Việt)');
ok(/tlD = \[tok, d\]; rail\(\); if \(!d\.teacher && window\.Chars\) d\.teacher = Chars\.slot\('ama', \{ pose: 'happy', idle: true, size: 'm', hip: true/.test(ux), 'ux1.js todayTL: thẻ chính có giáo viên như Hôm nay tiếng Anh (không để trống chỗ nhân vật)');
console.log(fails ? `✗ tl-day-routes: ${fails}/${n} lỗi` : `✓ tl-day-routes: ${n}/${n} đạt (${TLS.join(', ')})`);
process.exit(fails ? 1 : 0);
