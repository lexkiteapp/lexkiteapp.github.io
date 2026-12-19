// Test "3 việc tuần này" (web/js/xplan.js): chọn đúng 2 phần yếu nhất + 1 việc ôn lỗi/xem dạng yếu; mock nào cũng gọi XPlan.show; sự kiện exam_plan_open được máy chủ nhận; mọi chuỗi mới có bản en.
import fs from 'node:fs'; import vm from 'node:vm';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const R = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const ctx = { console, Date, Math, JSON, isFinite, t: (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o || {})[k]), Core: { Store: {}, todayKey: () => '2026-12-19', daysTo: () => 30 }, UI: { esc: s => String(s) }, App: { state: { settings: {} }, goalLabel: () => '7.0' } };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(R('web/js/xplan.js'), ctx);
const X = ctx.XPlan, parts = [{ key: 'a', label: 'Reading', s: 0.8, href: '#/r' }, { key: 'b', label: 'Part 3', s: 0.3, href: '#/p3' }, { key: 'c', label: 'Part 5', s: 0.5, href: '#/p5' }, { key: 'd', label: 'x', s: NaN, href: '#/x' }];
let m = X.make(parts, 4);
ok(m.length === 3 && m[0].href === '#/p3' && m[1].href === '#/p5' && m[2].href === '#/mistakes?retry=1', 'yếu nhất → yếu thứ hai → ôn lỗi sai');
m = X.make(parts, 0); ok(m[2].href === '#/qstats', 'không có lỗi sai → xem dạng yếu nhất');
ok(X.make([{ key: 'a', label: 'A', s: 0.9, href: '#/a' }], 0).length === 2, 'chỉ 1 phần → 2 việc, không vỡ');
ok(/Luyện lại Part 3 \(đang 30%\)/.test(m[0].t), 'tiêu đề nêu Part và % đúng');
// mọi mock kết thúc gọi XPlan.show
for (const [f, ex] of [['mock', 'ielts'], ['toeic', 'toeic'], ['toefl', 'toefl'], ['cambridge', 'cambridge']]) ok(new RegExp(`XPlan\\.show\\([^\\n]*'${ex}'`).test(R(`web/js/${f}.js`)), `${f}.js gọi XPlan.show('${ex}')`);
// plan.js đưa việc vào kế hoạch Hôm nay + đo exam_plan_open; máy chủ nhận sự kiện
ok(/Store\.get\('xplan'/.test(R('web/js/plan.js')) && /exam_plan_open/.test(R('web/js/plan.js')) && /exam_plan_open/.test(R('web/js/xplan.js')), 'plan.js + xplan.js đo exam_plan_open');
ok(/'exam_plan_seen', 'exam_plan_open'/.test(R('functions/api/hit.js')), 'hit.js nhận exam_plan_seen/exam_plan_open');
// i18n: mọi t('…') trong xplan.js có bản en
const enSrc = fs.readdirSync(new URL('../../web/js/i18n/en/', import.meta.url)).map(f => R('web/js/i18n/en/' + f)).join('\n'), keys = [...R('web/js/xplan.js').matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map(x => x[1]);
for (const k of new Set(keys)) ok((enSrc.includes('"' + k + '":') || enSrc.includes("'" + k + "':")), 'thiếu bản en: ' + k);
console.log(fails ? `xplan: ${fails} lỗi` : 'xplan: OK'); process.exit(fails ? 1 : 0);
