// D5 (Lỗi sai quay lại đúng lúc): web/cpack/d5/d5.js + web/js/mistake-variant.js chạy thật trong vm (không DOM).
// Loại lỗi · ≤ 2 lỗi cũ/phiên · đóng khi đúng 2 lần cách ≥ 1 ngày · "Vì sao" một dòng qua t() · nhóm thử 50/50 + công tắc tắt · không /api/ai.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const mem = {}, store = {}, tracked = [], loc = { search: '', hash: '' };
const win = {
  console, Promise, JSON, Date, Math, setTimeout, clearTimeout, Intl, structuredClone, location: loc, navigator: {},
  localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } },
  t: (k, p) => { let s = String(k); if (p) for (const [a, b] of Object.entries(p)) s = s.replaceAll('{' + a + '}', b); return s; },
  UI: { $: () => null, $$: () => [], esc: x => x, toast() {}, icon: () => '', wordRegex: w => new RegExp('\\b' + w + '\\b', 'i') },
  Core: { Store: { get: async (k, d) => (k in store ? structuredClone(store[k]) : d), set: async (k, v) => { store[k] = structuredClone(v); } },
    SRS: { newState: () => ({ reps: 0, S: 0, D: 0, due: 0 }), review: (s, g, now = Date.now()) => ({ ...s, reps: g ? (s.reps || 0) + 1 : 0, due: now + 864e5, S: 1 }), log() {} }, Cards: { update: async () => {} } },
  App: { state: { cards: {} }, meanOf: w => w.vi || '', allWords: () => [], habTrack: e => tracked.push(e), need: async () => {} },
  IELTS_DATA: { INDEX: {} },
};
win.self = win.window = win; vm.createContext(win);
const rd = f => fs.readFileSync(f, 'utf8');
vm.runInContext(rd('web/cpack/d5/d5.js'), win);
vm.runInContext(rd('web/js/mistake-variant.js'), win);
const { D5, MVar } = win, DAY = 864e5, NOW = Date.UTC(2026, 11, 9, 9, 0, 0);
const arm = (cfg, b, url = '') => { for (const k of Object.keys(mem)) delete mem[k]; mem['lk.cfg'] = JSON.stringify({ v: cfg }); if (b != null) mem['lk.d5b'] = String(b); loc.search = url; return { arm: D5.arm(), on: D5.on() }; };

// 1. Loại lỗi
const T = x => D5.type(x);
assert.equal(T({ kind: 'vocab', given: '(bỏ trống)', answer: 'cat' }), 'skip');
assert.equal(T({ kind: 'vocab', givenK: { k: '(bỏ trống)' }, answer: 'cat' }), 'skip');
assert.equal(T({ kind: 'vocab', qK: { k: 'Gõ lại từ bạn nghe được' }, answer: 'cat', given: 'cut' }), 'hear');
assert.equal(T({ kind: 'listening', q: 'x' }), 'hear');
assert.equal(T({ kind: 'vocab', q: 'x', answer: 'receive', given: 'recieve' }), 'spell');
assert.equal(T({ kind: 'vocab', qK: { k: 'Điền từ: {sentence}' }, answer: 'mitigate', given: 'curtail' }), 'cloze');
assert.equal(T({ kind: 'vocab', q: 'Nghĩa của “x”?', answer: 'giảm nhẹ', given: 'làm dịu' }), 'meaning');
assert.equal(T({ kind: 'grammar', answer: 'has lived' }), 'rule');
assert.equal(T({ kind: 'reading', ref: 'p1' }), 'detail');
assert.equal(T({ kind: 'other' }), '');

// 2. "Vì sao": một dòng, có chữ cho mọi loại; ngữ pháp ưu tiên giải thích sẵn (câu đầu); không xuống dòng
for (const ty of ['skip', 'hear', 'spell', 'cloze', 'meaning', 'rule', 'detail']) { const w = D5.why(ty); assert.ok(w && !/\n/.test(w), 'why ' + ty); }
assert.equal(D5.why(''), '');
assert.equal(D5.line({ kind: 'grammar' }, 'Dùng thì hiện tại hoàn thành với since. Ví dụ khác.'), 'Dùng thì hiện tại hoàn thành với since.');
assert.equal(D5.line({ kind: 'vocab', et: 'spell' }, 'mitigate = giảm nhẹ'), D5.why('spell'), 'từ vựng: dùng dòng theo loại lỗi, không dùng "từ = nghĩa"');
assert.equal(D5.line({ kind: 'grammar', et: 'rule' }, 'x'.repeat(200)), D5.why('rule'), 'giải thích quá dài → dùng dòng theo loại');

// 3. stamp: gắn loại + mốc đầu tiên, idempotent
const L = [{ key: 'a', kind: 'grammar', at: NOW - 3 * DAY }, { key: 'b', kind: 'vocab', et: 'hear', t0: 5 }];
assert.equal(D5.stamp(L, NOW), true); assert.equal(L[0].et, 'rule'); assert.equal(L[0].t0, NOW - 3 * DAY); assert.equal(L[1].et, 'hear'); assert.equal(L[1].t0, 5);
assert.equal(D5.stamp(L, NOW), false);

// 4. Đóng: đúng 2 lần cách ≥ 1 ngày; sai đếm lại; cùng ngày không tính lần 2; ghi lại lỗi → đếm lại
const mk = () => ({ key: 'k', kind: 'vocab', ref: 'mitigate', at: NOW - 2 * DAY, n: 1 });
let x = mk();
MVar.grade(x, true, NOW, D5); assert.ok(!x.fixed, 'một lần đúng chưa đóng'); assert.ok(x.vs.srs.due >= NOW + DAY, 'hẹn lại ≥ 1 ngày');
MVar.grade(x, true, NOW + 3600e3, D5); assert.ok(!x.fixed, 'đúng lần 2 trong cùng ngày không tính');
MVar.grade(x, true, NOW + DAY, D5); assert.equal(x.fixed, true, 'đúng lần 2 sau ≥ 1 ngày → đóng');
x = mk(); MVar.grade(x, true, NOW, D5); MVar.grade(x, false, NOW + DAY, D5); MVar.grade(x, true, NOW + 2 * DAY, D5);
assert.ok(!x.fixed, 'sai xen giữa → đếm lại từ đầu'); MVar.grade(x, true, NOW + 3 * DAY, D5); assert.equal(x.fixed, true);
x = mk(); MVar.grade(x, true, NOW, D5); x.at = NOW + 1000; MVar.grade(x, true, NOW + DAY + 2000, D5); assert.ok(!x.fixed, 'lỗi bị ghi lại sau lần đúng → đếm lại');
x = mk(); MVar.grade(x, true, NOW); MVar.grade(x, true, x.vs.srs.due); assert.equal(x.fixed, true, 'đối chứng/tắt: hành vi cũ không đổi (2 lượt FSRS)');

// 5. Nhóm thử 50/50 + công tắc tắt (như D2/D4)
assert.equal([0, 25, 49, 50, 75, 99].map(b => arm({}, b).arm).join(), 'on,on,on,off,off,off');
assert.ok(arm({}, 10).on && !arm({}, 70).on);
assert.ok(arm({ d5_pct: 20 }, 60).arm === 'off' && arm({ d5_pct: 20 }, 30).arm === '');
assert.ok(!arm({ d5: '0' }, 10).on && arm({ d5: '0' }, 10).arm === '');
assert.ok(arm({ d5: '1' }, 90).on && arm({ d5: '1' }, 90).arm === '');
assert.ok(!arm({}, 10, '?d5=0').on && arm({}, 90, '?d5=1').on);
win.navigator.webdriver = true; assert.ok(arm({}, 10).arm === '' && !arm({}, 10).on); win.navigator.webdriver = false;
assert.equal(arm({}, 10, '?demo=1').arm, '');
tracked.length = 0; arm({}, 10); D5.track('seen'); arm({}, 90); D5.track('seen'); arm({ d5: '1' }, 5); D5.track('seen'); assert.equal(tracked.join(), 'd5_on_seen,d5_c_seen');
tracked.length = 0; arm({}, 10); D5.closed({ t0: Date.now() - 2 * DAY }); D5.closed({ t0: Date.now() - 9 * DAY }); assert.equal(tracked.join(), 'd5_on_close,d5_on_c7,d5_on_close', 'đo: đóng + đóng trong 7 ngày');

// 6. Mã nguồn: tối đa 2 lỗi cũ/phiên (nhóm on), không /api/ai
const mv = rd('web/js/mistake-variant.js'), d5s = rd('web/cpack/d5/d5.js');
assert.ok(D5.CAP === 2 && /d5 \? d5\.CAP : MAX/.test(mv) && /qs\.length >= cap/.test(mv), '≤ 2 lỗi cũ mỗi phiên khi D5 bật');
assert.ok(!/api\/ai|fetch\(/.test(d5s) && !/api\/ai/.test(mv), 'D5 không gọi /api/ai');
assert.ok(!/Game\.xp|App\.reward|xp:\s*\d/.test(d5s), 'cpack/d5 không tự đặt XP');
assert.ok(/d5: \['js\/i18n\/en\/d5\.js', 'cpack\/d5\/d5\.js'\]/.test(rd('web/js/bundles.js')), 'gói lười d5 đã khai trong bundles.js');
console.log('✓ mistakes-d5: loại lỗi · Vì sao · đóng sau 2 lần cách ≥ 1 ngày · ≤ 2 lỗi/phiên · nhóm thử + công tắc tắt');
