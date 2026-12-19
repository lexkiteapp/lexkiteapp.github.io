// FGT (Từ sắp quên trên Hôm nay, ROADMAP-17-12 #11): web/cpack/fgt/fgt.js chạy trong vm + kiểm nối dây plan.js / bundles.js / hit.js / i18n.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const mem = {}, tracked = [], loc = { search: '', hash: '' };
const win = { console, JSON, Math, location: loc, localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } },
  t: (k, p) => { let s = String(k); if (p) for (const [a, b] of Object.entries(p)) s = s.replaceAll('{' + a + '}', b); return s; }, App: { habTrack: e => tracked.push(e) } };
win.self = win.window = win; vm.createContext(win);
const rd = f => fs.readFileSync(f, 'utf8');
vm.runInContext(rd('web/cpack/fgt/fgt.js'), win);
const { FGT } = win, ret = s => s.r;
const cards = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((word, i) => ({ word, srs: { r: [0.8, 0.5, 0.7, 0.2, 0.6, 0.1, 0.75][i] } }));
const reset = (cfg, url = '') => { for (const k of Object.keys(mem)) delete mem[k]; tracked.length = 0; mem['lk.cfg'] = JSON.stringify({ v: cfg }); loc.search = url; };
reset({});
assert.equal(FGT.top(cards, ret).join(), 'f,d,b,e,c', 'top-5 thấp nhất trước');
assert.equal(FGT.top([{ word: 'x', srs: { r: null } }, null], ret).length, 0, 'bỏ thẻ không có độ nhớ');
const t = FGT.task(cards, ret);
assert.ok(t && t.href === '#/review?src=forgetting' && t.sub === '7 từ sắp quên · f, d, b, e, c' && t.done === false, 'việc Hôm nay');
assert.equal(tracked.join(), 'fg_seen');
assert.equal(FGT.task([], ret), null, 'không có từ → không hiện');
reset({ fgt: '0' }); assert.equal(FGT.task(cards, ret), null, 'cfg fgt=0 tắt khẩn'); assert.equal(tracked.length, 0);
reset({}, '#/today?fgt=0'); assert.equal(FGT.task(cards, ret), null, '?fgt=0 ép tắt');
reset({ fgt: '0' }, '?fgt=1'); assert.ok(FGT.task(cards, ret), '?fgt=1 ép bật');
assert.match(rd('web/js/plan.js'), /App\.lazy\('fgt'\)\.then\(\(\) => window\.FGT && FGT\.task\(App\.forgetting\(\), Core\.SRS\.retention\)\)/, 'plan.js nạp gói fgt');
assert.match(rd('web/js/bundles.js'), /fgt: \['js\/i18n\/en\/fgt\.js', 'cpack\/fgt\/fgt\.js'\]/);
assert.ok(rd('functions/api/hit.js').includes("'fg_seen'"), 'HAB_EV có fg_seen');
assert.match(rd('scripts/build-i18n.sh'), /^LAZY=".* fgt /m, 'LAZY có fgt');
const keys = ['Từ sắp quên: ôn trước khi quên', '{n} từ sắp quên · {words}'];
for (const l of ['es', 'pt', 'fr', 'de', 'id', 'th', 'zh', 'ja', 'ko', 'hi', 'ar', 'ru', 'tr']) { const s = rd(`i18n/ui/${l}/fgt.js`); for (const k of keys) assert.ok(s.includes('"' + k + '":"'), l + ' thiếu ' + k); assert.ok(s.includes('{n}') && s.includes('{words}'), l + ' giữ biến'); }
for (const k of keys) assert.ok(rd('web/js/i18n/en/fgt.js').includes('"' + k + '"'), 'en thiếu');
console.log('✓ fgt');
