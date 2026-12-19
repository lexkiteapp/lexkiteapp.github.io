// FIXQ (Sửa lỗi cuối bài, ROADMAP-17-12 #11): web/cpack/fixq/fixq.js chạy thật trong vm + kiểm nối dây study.js / bundles.js / hit.js.
// Hàng đợi ≤ 5, mỗi từ một lần, xáo; nhóm thử 50/50 + công tắc tắt khẩn (cfg fixq=0) + ép tay; đo 1 sự kiện/nhóm; không đổi điểm gốc.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const mem = {}, tracked = [], loc = { search: '', hash: '' }, nav = {};
const win = { console, JSON, Math, location: loc, navigator: nav, localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, App: { habTrack: e => tracked.push(e) } };
win.self = win.window = win; vm.createContext(win);
const rd = f => fs.readFileSync(f, 'utf8');
vm.runInContext(rd('web/cpack/fixq/fixq.js'), win);
const { FixQ } = win;
const st = (cfg, b, url = '') => { for (const k of Object.keys(mem)) delete mem[k]; tracked.length = 0; mem['lk.cfg'] = JSON.stringify({ v: cfg }); if (b != null) mem['lk.fixqb'] = String(b); loc.search = url; return { arm: FixQ.arm(), on: FixQ.on() }; };

// nhóm thử
assert.deepEqual(st({}, 10), { arm: 'on', on: true }, 'b<50 → on');
assert.deepEqual(st({}, 60), { arm: 'off', on: false }, '50≤b<100 → đối chứng');
assert.deepEqual(st({ fixq_pct: 20 }, 30), { arm: '', on: false }, 'p=20: b=30 ngoài thử nghiệm');
assert.deepEqual(st({ fixq: '0' }, 10), { arm: '', on: false }, 'cfg fixq=0 tắt khẩn dù đang ở nhóm on');
assert.deepEqual(st({ fixq: '1' }, 60), { arm: '', on: true }, 'cfg fixq=1 bật cho mọi người (không đo)');
assert.equal(st({}, 10, '#/practice?fixq=0').on, false, '?fixq=0 ép tắt'); assert.equal(st({}, 60, '#/x?fixq=1').on, true, '?fixq=1 ép bật (nhớ lk.fixq)');
nav.webdriver = true; assert.deepEqual(st({}, 10), { arm: '', on: false }, 'trình duyệt tự động không vào nhóm'); delete nav.webdriver;
assert.deepEqual(st({}, 10, '?demo=1'), { arm: '', on: false }, 'demo không vào nhóm');

// đo: nhóm on đo mọi sự kiện, đối chứng chỉ đo seen
st({}, 10); ['seen', 'done', 'ok', 'all'].forEach(FixQ.track); assert.equal(tracked.join(), 'fx_on_seen,fx_on_done,fx_on_ok,fx_on_all');
st({}, 60); ['seen', 'done', 'ok'].forEach(FixQ.track); assert.equal(tracked.join(), 'fx_c_seen', 'đối chứng chỉ seen');
st({ fixq: '1' }, 10); FixQ.track('seen'); assert.equal(tracked.length, 0, 'ngoài thử nghiệm không đo');

// hàng đợi
const wq = Array.from({ length: 8 }, (_, i) => ({ type: 'mcq-vi', w: { word: 'w' + i }, hard: true }));
const q = FixQ.pick(wq.concat([wq[0], wq[1]]));
assert.equal(q.length, 5, '≤ 5 câu'); assert.equal(new Set(q.map(x => x.w.word)).size, 5, 'mỗi từ một lần');
assert.ok(q.every(x => x.hard === false), 'bỏ chế độ khó'); assert.ok(wq.every(x => x.hard === true), 'không đổi bản gốc');
assert.equal(FixQ.pick(wq.slice(0, 2), () => 0).map(x => x.w.word).join(), 'w1,w0', 'xáo theo rnd');
assert.equal(FixQ.pick([]).length + FixQ.pick(null).length, 0);

// nối dây
const study = rd('web/js/study.js');
assert.match(study, /App\.need\('fixq'\)/, 'study.js nạp gói fixq');
assert.match(study, /if \(run\.fix\) \{ if \(ok\) run\.fix\.ok\+\+; run\.i\+\+; return next\(\); \}/, 'vòng sửa lỗi không tính điểm/XP');
assert.match(study, /!run\.fix && !run\.second && run\.wq\.length \? fixStart\(\) : finish\(\)/, 'chỉ chạy 1 lần, không chồng lên Cơ hội thứ 2');
assert.match(rd('web/js/bundles.js'), /fixq: \['js\/i18n\/en\/fixq\.js', 'cpack\/fixq\/fixq\.js'\]/, 'gói lười fixq');
const hit = rd('functions/api/hit.js');
for (const e of ['fx_on_seen', 'fx_c_seen', 'fx_on_done', 'fx_on_ok', 'fx_on_all']) assert.ok(hit.includes("'" + e + "'"), 'hit.js HAB_EV có ' + e);
// i18n: đủ 14 ngôn ngữ (en + 13), cùng 2 khóa
const keys = ['Sửa lỗi cuối bài', 'Sửa lại {ok}/{n} câu vừa sai'];
for (const l of ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) { const s = rd(`i18n/ui/${l}/fixq.js`); for (const k of keys) assert.ok(s.includes('"' + k + '":"'), l + ' thiếu ' + k); assert.ok(s.includes('{ok}') && s.includes('{n}'), l + ' giữ biến'); }
for (const k of keys) assert.ok(rd('web/js/i18n/en/fixq.js').includes('"' + k + '"'), 'en thiếu ' + k);
console.log('✓ fixq');
