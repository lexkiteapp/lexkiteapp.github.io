// 📏 Cổng "số đo không biến mất" (docs/RETENTION.md §10): phễu máy mới → câu đầu → xong bài 1 → D1 → D7 chỉ được thêm, không được mất.
// (1) mọi mốc của phễu còn được phát ở máy khách + nhận ở máy chủ + đưa vào bảng digest; (2) tin hằng ngày mang bản gọn fdj, báo cáo tuần đọc lại đúng, không vid/PII;
// (3) báo cáo tuần: điểm gãy, 3 ngưỡng chỉ nâng, thiếu ngày/thiếu mẫu không điền số giả; (4) workflow vẫn chạy hằng ngày + báo cáo tuần. Chạy trong npm test.
import fs from 'node:fs'; import assert from 'node:assert/strict';
import { format, compact } from '../growth/funnel-digest.mjs';
import { ALERT, MIN_N, parseDays, lastWeek, rollup, breakpoint, alerts, report } from '../growth/funnel-report.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), errs = []; let n = 0;
const ok = (c, m) => { n++; if (!c) errs.push(m); };

// 1) mốc đo còn nguyên cả 3 tầng: máy khách phát → máy chủ nhận → bảng digest
const first = rd('web/js/firstlesson.js'), app = rd('web/js/app.js'), d0 = rd('web/js/d0.js'), hit = rd('functions/api/hit.js'), fun = rd('functions/api/_funnel.js'), dig = rd('scripts/growth/funnel-digest.mjs');
ok(/habTrack\('onb_'\s*\+\s*name\)/.test(first) && /ev\('fl_done'\)|ev\('done'\)|onb_fl_done|'fl_done'/.test(first + app), 'firstlesson.js còn phát sự kiện onb_fl_* (xong bài 1)');
ok(fs.existsSync('web/js/d0.js') && /sendBeacon|fetch/.test(d0) && /t:\s*'d0'/.test(d0), "web/js/d0.js còn gửi beacon t:'d0' (D1/D7 theo nhóm)");
ok(/t:'d0'/.test(hit) && /d0Rows/.test(hit) && /attrStmts/.test(hit), 'hit.js còn nhận d0 + ghi vid_attr (attrStmts)');
for (const c of ['fl', 'l1', 'sh', 'd1', 'd7']) ok(new RegExp('\\b' + c + ' TEXT').test(fun) || new RegExp("'" + c + " TEXT'").test(fun), `vid_attr còn cột ${c}`);
ok(/sourceFunnel/.test(rd('functions/api/funnel-digest.js')) && /d0Data/.test(rd('functions/api/funnel-digest.js')), 'funnel-digest.js còn trả src (phễu nguồn) + d0');
ok(/srcTable\(d\.src\)/.test(dig) && /d0Table\(d\.d0\)/.test(dig), 'tin hằng ngày còn in bảng nguồn + bảng D0');

// 2) tin hằng ngày → fdj → báo cáo tuần
const mkDay = (day, k = 1) => ({ day, views: 100 * k, ctas: 30, app: 50 * k, fl: 20 * k, src: { total: { new: 60 * k, fa: 30 * k, l1: 12 * k, sh: 1, n1: 60 * k, d1: 12 * k, n7: 60 * k, d7: 6 * k } }, d0: { yesterday: day, all: { new: 60 * k, d1: 20, n1: 60 * k, d7: 10, n7: 60 * k, mins: 4.2, spd: 1.3, act: 30 } }, vid: 'SECRET-VID', email: 'a@b.c' });
const c1 = compact(mkDay('2026-12-10'));
ok(c1.new === 60 && c1.d1 === 12 && c1.mins === 4.2 && !('vid' in c1) && !JSON.stringify(c1).includes('SECRET') && !JSON.stringify(c1).includes('@'), 'compact: đủ số đếm, không vid/email');
ok(compact({ day: '2026-12-10' }).new === 0 && compact({ day: '2026-12-10' }).mins === null, 'compact: thiếu dữ liệu → 0/null, không NaN');
const md = format({ ...mkDay('2026-12-10'), prevViews: 0, prevCtas: 0, prevApp: 0, prevFl: 0 });
ok(/<!-- fd:2026-12-10 -->/.test(md) && /<!-- fdj:\{/.test(md) && !md.includes('SECRET') && !/NaN|undefined/.test(md), 'format: có dấu fd + fdj, không vid, không NaN');
const days = Array.from({ length: 9 }, (_, i) => format({ ...mkDay('2026-12-' + String(10 + i)), prevViews: 0, prevCtas: 0, prevApp: 0, prevFl: 0 }));
const got = parseDays([...days].reverse().map(b => ({ body: b })).concat([{ body: 'x <!-- fdj:{hỏng --> y' }]));
ok(got.length === 9 && got[0].day === '2026-12-10' && got[8].day === '2026-12-18', 'parseDays: 9 ngày, sắp cũ → mới, bỏ khối hỏng');
const wk = lastWeek(got); ok(wk && wk.length === 7 && wk[0].day === '2026-12-12' && wk[6].day === '2026-12-18', 'lastWeek: 7 ngày liên tiếp kết thúc ở ngày mới nhất');
ok(lastWeek(got.filter(d => d.day !== '2026-12-15')) === null && lastWeek([]) === null, 'lastWeek: thiếu 1 ngày → null (không điền số giả)');

// 3) báo cáo tuần
const r = rollup(wk);
ok(r.new === 420 && r.fa_p === 50 && r.l1_p === 20 && r.d1_p === 20 && r.d7_p === 10, 'rollup: 420 máy · câu đầu 50% · bài 1 20% · D1 20% · D7 10%: ' + JSON.stringify(r));
ok(breakpoint(r) === 'D7+' , 'điểm gãy = bước thấp nhất đủ mẫu: ' + breakpoint(r));
ok(breakpoint({ new: 5, n1: 5, n7: 5, fa_p: 1, l1_p: 1, d1_p: 1, d7_p: 1 }) === null, 'thiếu mẫu (< ' + MIN_N + ') → không nêu điểm gãy');
ok(alerts(r).every(x => x.startsWith('✓')), 'đủ ngưỡng → ✓ cả 3');
ok(alerts({ ...r, d1_p: 5 }).some(x => /⚠ D1 5% < ngưỡng/.test(x)) && alerts({ ...r, n1: 3 }).some(x => /D1: chưa đủ mẫu/.test(x)), 'D1 thấp → ⚠; ít mẫu → "chưa đủ mẫu"');
const rep = report(wk);
ok(/\| \*\*Tuần\*\* \| \*\*420\*\*/.test(rep) && /<!-- fw:2026-W51 -->/.test(rep) && /Điểm gãy lớn nhất: \*\*D7\+\*\*/.test(rep) && !/NaN|undefined|SECRET/.test(rep), 'report: hàng tuần, dấu fw, điểm gãy, sạch');
ok(ALERT.fa >= 30 && ALERT.d1 >= 15 && ALERT.d7 >= 8, 'ngưỡng cảnh báo chỉ được nâng (≥ 30 / 15 / 8)');

// 4) lịch chạy còn nguyên
const wf = rd('.github/workflows/funnel-digest.yml');
ok(/cron: '5 1 \* \* \*'/.test(wf) && /funnel-digest\.mjs/.test(wf) && /funnel-report\.mjs/.test(wf) && /functions\/api\/_funnel\.js/.test(wf), 'funnel-digest.yml còn chạy hằng ngày + báo cáo tuần + checkout _funnel.js');

if (errs.length) { console.error('funnel-measure ✗\n- ' + errs.join('\n- ')); process.exit(1); }
console.log(`funnel-measure ok (${n} kiểm tra)`);
