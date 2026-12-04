// Bộ báo lỗi JS (app.js → D1 errors): bỏ nhiễu ngoài tầm sửa (add-on trình duyệt, lỗi nội bộ Firebase Auth), VẪN báo lỗi thật của Lexkite.
// Từ D1 30 ngày: 'M_ID' (chrome-extension://…/executors), 'Window message "chrome: call method"', Firebase 'Pending promise was never set' (#/settings 33×),
// IndexedDB 'get records … without an in-progress transaction' (#/welcome 11×, getAll của bộ lưu phiên Firebase trên Safari).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const app = fs.readFileSync(fileURLToPath(new URL('../../web/js/app.js', import.meta.url)), 'utf8');
let fail = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} err-noise: ${m}`); if (!c) fail++; };
const line = (app.match(/const err = \(msg, src, line\) => \{[^\n]+/) || [''])[0];
ok(line, 'tìm thấy hàm err() trong app.js');
// ngữ cảnh của err() trong app.js: send/location + ver (bản dựng, tính lười 1 lần qua verOf – P1-11 review-errors)
let verCalls = 0; const verOf = () => (verCalls++, 'web:ab12cd34ef');
const sent = [], mk = () => new Function('send', 'location', 'verOf', 'let errs = 0, ver = \'\'; ' + line + '\nreturn err;')(x => sent.push(x), { origin: 'https://lexkite.com', hash: '#/review' }, verOf);
const report = (msg, src) => { sent.length = 0; mk()(msg, src, 1); return sent.length === 1; };
ok(!report('Cannot read properties of undefined (reading \'M_ID\')', 'at Y (chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/executors/200.js:1:761)'), 'bỏ lỗi từ add-on Chrome');
ok(!report('Window message "chrome: call method" timed out.', 'at chrome-extension://ddgilliopjknmglnpkegbjpoilgachlm/script/content.js:1:5260'), 'bỏ lỗi content script add-on');
ok(!report('x', 'moz-extension://abc/x.js'), 'bỏ lỗi add-on Firefox');
ok(!report('INTERNAL ASSERTION FAILED: Pending promise was never set', '$@https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js:1:23308'), 'bỏ lỗi nội bộ Firebase Auth (popup)');
ok(!report('Attempt to get records from database without an in-progress transaction', ''), 'bỏ lỗi IndexedDB getAll nội bộ Firebase (Safari)');
ok(report("Cannot set properties of null (setting 'textContent')", 'at $.onclick (/app/js/study.js:335:36)'), 'VẪN báo lỗi thật của Lexkite');
ok(report('Re is not a function', 'at pe (/js/klocal.js:1:6873)') && report('boom', undefined), 'VẪN báo lỗi không có nguồn / mã của mình');
{ sent.length = 0; const f = mk(); for (let i = 0; i < 6; i++) f('INTERNAL ASSERTION FAILED: Pending promise was never set', ''); for (let i = 0; i < 6; i++) f('real ' + i, '/js/app.js'); ok(sent.length === 5, 'nhiễu đã bỏ không ăn hạn mức 5 lỗi/trang'); }
{ sent.length = 0; verCalls = 0; const f = mk(); f('a', '/js/app.js'); f('b', '/js/app.js'); ok(sent.length === 2 && sent.every(x => x.ver === 'web:ab12cd34ef') && sent[0].path === 'review' && verCalls === 1, 'gửi ver bản dựng (tính 1 lần) + path'); }
if (fail) process.exit(1);
