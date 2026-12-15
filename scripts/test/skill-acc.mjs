// Test (node) web/js/skill-acc.js: nhóm kỹ năng, EWMA, ngưỡng mẫu, câu gặp lại không ghi, lời khuyên 'ease'/'push', khoá riêng ngôn ngữ đích (espr.js), kill switch.
import fs from 'node:fs';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('✗', m); } };
const store = {}; const g = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } } };
new Function('self', fs.readFileSync('web/js/skill-acc.js', 'utf8'))(g);
const S = g.SkillAcc;
ok(S.group('mcq-vi') === 'recog' && S.group('type-cloze') === 'produce' && S.group('build') === 'produce' && S.group('dict') === 'listen' && S.group('say') === 'speak' && S.group('pic') === 'recog', 'nhóm kỹ năng');
ok(S.get('produce') === null && S.advice() === 'ok', 'chưa có mẫu → null/ok');
for (let i = 0; i < 9; i++) S.rec('type', false, 0);
ok(S.get('produce') === null, '9 mẫu < 10 → chưa đủ');
S.rec('type', false, 0);
ok(S.get('produce').n === 10 && S.get('produce').p < 0.5 && S.advice() === 'ease', '10 câu gõ sai → ease');
S.rec('type', true, 1); ok(S.get('produce').n === 10, 'câu gặp lại (retry>0) không ghi');
for (let i = 0; i < 20; i++) S.rec('type', true, 0);
ok(S.get('produce').p > 0.5 && S.advice() === 'ok', 'khá lên → về ok');
ok(S.get('recog') === null, 'nhóm khác độc lập');
// Ngôn ngữ đích (espr.js): khoá riêng theo ns, 'push' khi gõ + chọn đều vững, phiên kế đổi tỉ lệ câu gõ/xếp
ok(S.get('produce', 'es') === null && S.advice('es') === 'ok' && !('vb.skillAcc.es' in store), 'es chưa có mẫu, không lẫn năng lực tiếng Anh');
for (let i = 0; i < 12; i++) S.rec('type', false, 0, 'es');
ok(S.advice('es') === 'ease' && S.advice() === 'ok' && JSON.parse(store['vb.skillAcc.es']).produce.n === 12, 'es gõ yếu → ease (khoá vb.skillAcc.es), tiếng Anh giữ ok');
for (let i = 0; i < 40; i++) { S.rec('type', true, 0, 'fr'); S.rec('mcq', true, 0, 'fr'); }
ok(S.advice('fr') === 'push' && S.advice('es') === 'ease', 'fr gõ + chọn ≥ 85 % → push');
for (let i = 0; i < 40; i++) S.rec('type', true, 0, 'pt');
ok(S.advice('pt') === 'ok', 'push cần cả câu chọn vững (thiếu mẫu chọn → ok)');
const es = fs.readFileSync('web/js/espr.js', 'utf8');
ok(/const adv = window\.SkillAcc \? SkillAcc\.advice\(TL\) : 'ok', cp = adv === 'ease' \? 4 : adv === 'push' \? 2 : 3;/.test(es) && /k % cp === cp - 1 && c\.length/.test(es), 'espr pick(): nhịp chia động từ 4/3/2 theo ease/ok/push');
ok(/out\.length % 3 === 1 && adv !== 'ease' && canBuild\(it\)/.test(es) && /if \(!out\.some\(i => i\[0\] === 'b'\)\)/.test(es), 'ease: chỉ giữ 1 câu xếp bắt buộc');
ok(/if \(window\.SkillAcc && !S\.wo\) SkillAcc\.rec\(typed \|\| build \? 'type' : 'mcq', ok, 0, TL\);/.test(es), 'espr ghi năng lực theo ngôn ngữ đích (không tính bài từ mới của ngày)');
ok(/espr: \[[^\]]*'js\/skill-acc\.js'/.test(fs.readFileSync('web/js/bundles.js', 'utf8')), "gói 'espr' nạp skill-acc.js");
store['vb.noSkillAcc'] = '1'; ok(S.advice('fr') === 'ok', 'kill switch tắt cả thích ứng ngôn ngữ đích'); S.rec('type', false, 0); ok(S.get('produce') === null && S.advice() === 'ok', 'kill switch');
// đo thích ứng + bài 3 phút (docs/LEARN-UX-GAP.md §4): sự kiện phải được gửi VÀ được hit.js nhận (thiếu ở 1 đầu = số đo = 0 mà không ai biết)
{ const pd = fs.readFileSync('web/js/path-day.js', 'utf8'), st = fs.readFileSync('web/js/study.js', 'utf8'), hit = fs.readFileSync('functions/api/hit.js', 'utf8');
  ok(/App\.habTrack\('acc_' \+ adv\)/.test(pd) && /if \(adv === 'ease'/.test(pd), "path-day gửi acc_<advice> và vẫn dùng cùng lời khuyên để chọn dạng bài");
  ok(/hab\('mini_start'\)/.test(st) && /hab\('mini_done'\)/.test(st) && /mini && App\.habTrack/.test(st), 'study gửi mini_start/mini_done chỉ khi ?mini=1');
  const lu = fs.readFileSync('web/js/lesson/ui.js', 'utf8');
  ok(/lsnHab\('start'\)/.test(lu) && /lsnHab\('done'\)/.test(lu) && /lsnHab\('quit'\)/.test(lu) && /addEventListener\('pagehide', quit\)/.test(lu) && /App\.onCleanup\(\(\) => \{ removeEventListener\('pagehide', quit\); quit\(\); \}\)/.test(lu), 'bài học gửi lsn_start/done/quit (rời route hoặc đóng trang khi chưa xong)');
  ok(/if \(!me\.fin\) \{ me\.fin = 1/.test(lu) && /if \(!L\.demo && !L\.fin\) \{ L\.fin = 1; lsnHab\('done'\)/.test(lu), 'xong bài thì không tính bỏ ngang; mỗi bài chỉ 1 kết cục');
  for (const ev of ['mini_start', 'mini_done', 'acc_ease', 'acc_ok', 'acc_push', 'lsn_start', 'lsn_done', 'lsn_quit']) ok(new RegExp(`const HAB_EV = \\[[^\\]]*'${ev}'`).test(hit), `hit.js HAB_EV nhận ${ev}`); }
console.log(fails ? `✗ ${fails}/${n}` : `✓ skill-acc ${n} kiểm tra`); process.exit(fails ? 1 : 0);
