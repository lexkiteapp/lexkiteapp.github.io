// Phễu lần đầu + hỏi nhắc mềm sau màn kết BÀI HỌC (docs/specs/retention-1211.md §22/11).
// 22/11: cờ ux1 bật 100 % → đường học chính là lesson engine (#/lesson) nhưng nó không phát 'lexkite:practice-done' (23/11: nay phát 'lexkite:lesson-done'),
// nên remind.js không bao giờ hỏi bật nhắc sau bài đầu (chỉ ôn thẻ .rev-done mới hỏi). Test khóa: màn kết bài học → first_win + hỏi mềm,
// máy cũ không tính first_win, quay lại đúng ngày +1/+7 → fw_d1/fw_d7 một lần, công tắc khẩn rem_lsn = '0', bài thử ?demo= không tính.
// Chạy: node scripts/test/retention-funnel.mjs
import fs from 'node:fs'; import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { appSrc } from './lib/app-src.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } };
const rd = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

// 1) Máy chủ nhận đúng các sự kiện máy khách gửi (hit.js ONB_EV ⊂ HAB_EV)
const hit = rd('functions/api/hit.js'), m = /const ONB_EV = (\[.*\]);/.exec(hit);
const ONB = m ? vm.runInNewContext(m[1]) : [];
ok(/const HAB_EV = \[[^\]]*\.\.\.ONB_EV\]/.test(hit), 'HAB_EV gồm ONB_EV');
// Mọi hab('…') máy khách gửi (kể cả thẻ chào quay lại / tổng kết tuần ở web/cpack/ret-app) phải nằm trong HAB_EV, không thì máy chủ bỏ im lặng (23/11: back_*/recap_* bị bỏ → ô quản trị luôn 0)
{ const hm = /const HAB_EV = (\[[^;]*\]);/.exec(hit), HAB = hm ? vm.runInNewContext(hm[1].replace('...ONB_EV', ONB.map(e => `'${e}'`).join(','))) : [];
  for (const f of ['web/js/plan.js', 'web/js/app.js', 'web/cpack/ret-app/cards.js']) for (const x of rd(f).matchAll(/\bhab\('([a-z0-9_]+)'\)/g)) ok(HAB.includes(x[1]), `${f}: hab('${x[1]}') có trong HAB_EV`); }
const used = new Set();
for (const f of ['web/js/welcome.js', 'web/js/onboard.js', 'web/js/remind.js']) for (const x of rd(f).matchAll(/hab(?:Track)?\('([a-z0-9_]+)'\)/g)) used.add(x[1]);
for (const e of used) if (!['plan_seen', 'plan_start', 'plan_done', 'resume_seen', 'resume_click'].includes(e)) ok(ONB.includes(e), `sự kiện ${e} có trong ONB_EV`);
// 15/12: firstlesson.js gửi onb_<fl_*> nhưng ONB_EV thiếu → máy chủ bỏ im lặng; fl60 (thử nghiệm đảo P1-11) gửi fl60_<nhóm>_seen|fw
for (const x of rd('web/js/firstlesson.js').matchAll(/\bev\('(fl_[a-z]+)'\)/g)) ok(ONB.includes('onb_' + x[1]), `firstlesson.js: onb_${x[1]} có trong ONB_EV`);
ok(['on', 'off'].every(a => ['seen', 'fw'].every(e => ONB.includes(`fl60_${a}_${e}`))) && /App\.habTrack\('fl60_' \+ a \+ '_seen'\)/.test(rd('web/js/welcome-page.js')) && /App\.habTrack\('fl60_' \+ a \+ '_fw'\)/.test(rd('web/js/fl60.js')) && /\['fl60', App\.fl60Arm\]/.test(rd('web/js/d0.js')), 'fl60: seen/fw theo nhóm được nhận + nhóm cờ trong D0');
ok(/'onb_s_' \+ STEPS\[n\]/.test(rd('web/js/onboard.js')) && ['lang', 'goal', 'level', 'target', 'pace', 'ready'].every(k => ONB.includes('onb_s_' + k)), 'mọi bước thiết lập có sự kiện');
ok(/setTimeout\(\(\) => document\.visibilityState === 'visible' && on\(\), 5e3\)/.test(rd('web/js/welcome.js')) && /'pointerdown', 'keydown', 'scroll'/.test(rd('web/js/welcome.js')), 'onb_welcome chỉ đếm khi có tương tác hoặc hiện ≥ 5 s');
ok(['onb_welcome', 'onb_done', 'first_win', 'fw_d1', 'fw_d7'].every(e => ONB.includes(e)), 'đủ mốc phễu');
ok(rd('functions/api/config.js').includes("'rem_lsn'") && rd('functions/api/admin.js').includes("'rem_lsn'"), 'rem_lsn có trong PUBLIC_KEYS + CONFIG_KEYS');

// 1a) Cờ l1 của beacon (app.js ax) đọc lk.fw – remind.js lưu bằng JSON.stringify nên giá trị thô là "2026-12-15" CÓ DẤU NGOẶC; 15/12: regex /^\d{4}-/ không bao giờ khớp → phễu "xong bài đầu" luôn 0
{ const rm = /f\('l1', (\/.+?\/)\.test\(L\.getItem\('lk\.fw'\)\)\)/.exec(appSrc()), re = rm ? vm.runInNewContext(rm[1]) : null;
  ok(re && re.test(JSON.stringify('2026-12-15')), 'ax l1: nhận lk.fw đúng như remind.js lưu (JSON)');
  ok(re && !re.test(JSON.stringify('old')) && !re.test('') && !re.test(null), 'ax l1: máy cũ ("old") / chưa có → không gửi'); }

// 1b) Dòng "Ngày mai" ở màn kết bài học (lesson/ui.js finishV2): có công tắc khẩn ret_tmr, không hiện ở bài thử, đủ 15 ngôn ngữ
const lu = rd('web/js/lesson/ui.js');
ok(/more: more \+ tmr/.test(lu) && lu.includes('"ret_tmr":"0"') && /!L\.demo/.test(lu), 'màn kết bài học có dòng Ngày mai + công tắc khẩn + bỏ bài thử');
ok(rd('functions/api/config.js').includes("'ret_tmr'") && rd('functions/api/admin.js').includes("'ret_tmr'"), 'ret_tmr có trong PUBLIC_KEYS + CONFIG_KEYS');
for (const k of ['Ngày mai ôn {n} từ để nhớ lâu', 'Ngày mai: bài tiếp theo đã sẵn sàng']) {
  ok(rd('web/js/i18n/en/lesson.js').includes(`'${k}'`), 'en có ' + k);
  for (const l of rd('scripts/i18n-langs.txt').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'))) { const f = rd(`i18n/ui/${l}/lesson.js`), m2 = f.match(new RegExp(JSON.stringify(k).replace(/[{}]/g, '\\$&') + ':"([^"]*)"')); ok(m2 && (!k.includes('{n}') || m2[1].includes('{n}')), `${l} dịch "${k}" (giữ {n})`); }
}

// 2) remind.js trong DOM giả
const pad = n => String(n).padStart(2, '0'), key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return key(d); };
async function boot({ hash = '#/lesson', cfg = null, store = {}, gameDays = {}, start = false } = {}) {
  const dom = new JSDOM('<!doctype html><div id="view"></div><div id="modal" hidden></div>', { url: 'https://lexkite.com/app/' + hash, runScripts: 'outside-only' });
  const w = dom.window, sent = [];
  for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, JSON.stringify(v)); // như ls.set của remind.js
  if (cfg) w.localStorage.setItem('lk.cfg', JSON.stringify({ v: cfg }));
  const view = w.document.getElementById('view');
  w.Core = { Store: { isExtension: false }, Cards: {}, todayKey: () => key(new Date()) };
  w.App = { state: { settings: {}, stats: { days: {} }, game: { days: gameDays }, cards: {} }, view, habTrack: e => sent.push(e) };
  w.UI = { icon: () => '', toast: () => {}, modal: () => w.document.createElement('div') }; // jsdom không có Notification → canAsk = false, không hiện hộp
  w.eval(rd('web/js/remind.js'));
  if (start) w.Remind.start();
  return { w, view, sent };
}
const tick = () => new Promise(r => setTimeout(r, 30));

const done = w => w.dispatchEvent(new w.CustomEvent('lexkite:lesson-done', { detail: { acc: 90 } }));
{ // máy mới: lesson engine phát lexkite:lesson-done khi xong bài
  const { w, sent } = await boot();
  done(w); await tick();
  ok(sent.includes('first_win'), 'lesson-done → first_win – ' + sent);
  ok(/^\d{4}-\d\d-\d\d$/.test(JSON.parse(w.localStorage.getItem('lk.fw'))), 'lk.fw = ngày bài đầu');
  done(w); await tick();
  ok(sent.filter(e => e === 'first_win').length === 1, 'first_win chỉ 1 lần');
  w.close();
}
{ // màn kết ôn thẻ .rev-done vẫn tính (đường cũ)
  const { w, view, sent } = await boot(); w.App.state.stats.days[w.Core.todayKey()] = 3;
  view.innerHTML = '<div class="rev-done"></div>'; await tick();
  ok(sent.includes('first_win'), 'màn kết ôn thẻ → first_win');
  w.close();
}
{ // máy đã học từ trước bản này: không tính first_win
  const { w, sent } = await boot({ gameDays: { [dayAgo(3)]: { xp: 20 } } });
  done(w); await tick();
  ok(!sent.includes('first_win') && JSON.parse(w.localStorage.getItem('lk.fw')) === 'old', 'máy cũ → lk.fw = old, không first_win');
  w.close();
}
// Nguồn sự kiện + người nghe: lesson/ui.js phát (bỏ bài thử, công tắc khẩn rem_lsn), remind/install-sheet/retention nghe; KHÔNG phát practice-done (quảng cáo toàn màn/lớp học không đọc nhầm)
{ const u = rd('web/js/lesson/ui.js');
  ok(/if \(!L\.demo && !\/"rem_lsn":"0"\/\.test\(ls\.get\('lk\.cfg'\) \|\| ''\)\) setTimeout\(\(\) => dispatchEvent\(new CustomEvent\('lexkite:lesson-done'/.test(u), 'lesson/ui.js phát lesson-done (bỏ bài thử, công tắc rem_lsn)');
  ok(!/lexkite:practice-done/.test(u), 'lesson/ui.js không phát practice-done');
  for (const f of ['web/js/remind.js', 'web/js/install-sheet.js', 'web/js/retention.js']) ok(/'lesson-done'/.test(rd(f)), f + ' nghe lesson-done');
  ok(!/'lesson-done'/.test(rd('web/js/ads/run.js')) && !/'lesson-done'/.test(rd('web/js/classroom.js')), 'quảng cáo/lớp học không nghe lesson-done'); }
{ // quay lại sau bài đầu
  const a = await boot({ store: { 'lk.fw': dayAgo(1) }, start: true }); await tick();
  ok(a.sent.includes('fw_d1') && !a.sent.includes('fw_d7'), 'mở lại ngày +1 → fw_d1 – ' + a.sent);
  a.w.close();
  const b = await boot({ store: { 'lk.fw': dayAgo(1), 'lk.fw1': 1 }, start: true }); await tick();
  ok(!b.sent.includes('fw_d1'), 'fw_d1 chỉ 1 lần'); b.w.close();
  const c = await boot({ store: { 'lk.fw': dayAgo(7) }, start: true }); await tick();
  ok(c.sent.includes('fw_d7') && !c.sent.includes('fw_d1'), 'ngày +7 → fw_d7'); c.w.close();
  const d = await boot({ store: { 'lk.fw': dayAgo(2) }, start: true }); await tick();
  ok(!d.sent.some(e => /^fw_/.test(e)), 'ngày +2 → không gửi'); d.w.close();
  const e = await boot({ store: { 'lk.fw': 'old' }, start: true }); await tick();
  ok(!e.sent.some(x => /^fw_/.test(x)), 'máy cũ → không gửi'); e.w.close();
}
console.log(fails ? `✗ retention-funnel: ${fails} lỗi` : '✓ retention-funnel');
process.exit(fails ? 1 : 0);
