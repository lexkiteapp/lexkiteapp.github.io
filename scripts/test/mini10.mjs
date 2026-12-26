// Mini-test 10 phút (docs/specs/exam-mini-test-srs.md): thẻ "dạng yếu nhất" trỏ ?mini=10 cho Reading theo dạng; rtype.js dùng ExamClock, hết giờ tự nộp; gói mock có exam-clock; chuỗi mới có en + 13 ngôn ngữ.
import fs from 'node:fs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const R = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const rt = R('web/js/rtype.js'), wk = R('web/cpack/qstats/week.js'), bd = R('web/js/bundles.js'), en = R('web/js/i18n/en/qtips.js'), fx = JSON.parse(R('scripts/i18n-fixed.json'));
ok(/mini=10/.test(rt) && /ExamClock\.mount/.test(rt) && /secs: 600/.test(rt), 'rtype.js: đồng hồ ExamClock 10 phút khi ?mini=10');
ok(/onEnd:[^}]*#rSub[^}]*click\(\)/.test(rt), 'rtype.js: hết giờ tự bấm nộp (#rSub → QT.record + Sổ lỗi sai)');
ok(/\?mini=10/.test(wk) && /sk === 'ir'/.test(wk), 'week.js: thẻ dạng yếu nhất → ?mini=10 cho Reading theo dạng');
ok(/mock: \['js\/lexis\.js', 'js\/exam-clock\.js'/.test(bd), "bundles.js: gói 'mock' (route rtype) có exam-clock.js");
for (const k of ['Mini-test 10 phút', 'Hết 10 phút – bài đã được tự nộp']) { ok(en.includes('"' + k + '":'), 'thiếu en: ' + k); ok(fx[k] && Object.keys(fx[k]).length === 13, 'thiếu 13 ngôn ngữ: ' + k); }
console.log(fails ? `mini10: ${fails} lỗi` : 'mini10: OK'); process.exit(fails ? 1 : 0);
