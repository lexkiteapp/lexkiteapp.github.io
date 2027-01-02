// 🗓️ Thử thách tuần (web/cpack/game/game-end.js › weekly, ROADMAP-17-12 #23): chơi ≥ 3 game KHÁC NHAU/tuần → +60 XP một lần. Lõi thuần (wkStep) chạy trong vm – không cần jsdom.
//  1) wkStep: đếm game khác nhau, bỏ trùng/id rỗng/id lạ, tuần mới làm lại, đạt mục tiêu đúng MỘT lần, giới hạn mảng;
//  2) tuần tính từ thứ Hai theo giờ máy (CN thuộc tuần trước), 3) cờ tắt khẩn (lk.noweekly, cfg từ xa weekly_off),
//  4) show() gắn dòng tiến độ + thưởng XP đúng một lần (App.reward), 5) 2 chuỗi mới có đủ 15 ngôn ngữ (en + 14 nguồn i18n/ui) và i18n-fixed.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const SRC = fs.readFileSync('web/cpack/game/game-end.js', 'utf8');
const K1 = 'Thử thách tuần: {n}/{goal} game khác nhau', K2 = 'Hoàn thành thử thách tuần! +{xp} XP';
const store = {}, ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const rewards = [], toasts = []; let hash = '#/practice/wordle';
const ctx = { localStorage: ls, location: { get hash() { return hash; } }, document: { documentElement: { lang: 'en' } }, UI: { esc: s => s, toast: m => toasts.push(m) }, App: { reward: d => rewards.push(d) }, setTimeout: f => f(), Date, Math, Intl, JSON, Set };
ctx.g = ctx; vm.createContext(ctx); vm.runInContext(SRC, ctx);
const { step, start, off, WK } = ctx.GameEnd.wk;
assert.equal(WK.goal, 3); assert.ok(WK.xp > 0 && WK.xp <= 100, 'thưởng vừa phải (≤ 100 XP)');

// 1) wkStep
const mon = new Date(2026, 11, 14, 9), tue = new Date(2026, 11, 15, 9), sun = new Date(2026, 11, 20, 23, 30), nextMon = new Date(2026, 11, 21, 0, 5);
let r = step(null, 'wordle', mon); assert.equal(r.n, 1); assert.equal(r.done, false);
r = step(r.s, 'wordle', tue); assert.equal(r.n, 1, 'cùng game chơi lại không tính thêm');
r = step(r.s, '', tue); assert.equal(r.n, 1, 'id rỗng không tính'); r = step(r.s, 'Bad-Id!', tue); assert.equal(r.n, 1, 'id lạ không tính');
r = step(r.s, 'hive', tue); assert.equal(r.n, 2); assert.equal(r.done, false);
r = step(r.s, 'piano', sun); assert.equal(r.n, 3); assert.equal(r.done, true, 'đạt mục tiêu (CN vẫn thuộc tuần bắt đầu T2 14/12)');
r = step(r.s, 'rhythm', sun); assert.equal(r.n, 3, 'n chặn ở goal'); assert.equal(r.done, false, 'chỉ thưởng MỘT lần/tuần');
r = step(r.s, 'wordle', nextMon); assert.equal(r.n, 1); assert.equal(r.s.d, 0, 'tuần mới: làm lại từ đầu, thưởng được lại');
r = step({ w: 'x', g: 'hỏng' }, 'hive', mon); assert.equal(r.n, 1, 'dữ liệu lưu hỏng → bắt đầu lại, không ném lỗi');
let big = null; for (let i = 0; i < 60; i++) big = step(big && big.s, 'g' + String.fromCharCode(97 + (i % 26)) + String.fromCharCode(97 + ((i / 26) | 0)), mon); assert.ok(big.s.g.length <= 31, 'mảng game bị chặn (không phình localStorage)');
// 2) đầu tuần
assert.equal(start(new Date(2026, 11, 20, 23, 59)), '2026-12-14', 'CN → T2 trước'); assert.equal(start(new Date(2026, 11, 21, 0, 1)), '2026-12-21', 'T2 → chính nó'); assert.equal(start(new Date(2027, 0, 1)), '2026-12-28', 'qua năm');
// 3) cờ tắt khẩn
assert.equal(off(), false);
store['lk.noweekly'] = '1'; assert.equal(off(), true); delete store['lk.noweekly'];
store['lk.cfg'] = JSON.stringify({ v: { weekly_off: 'true' } }); assert.equal(off(), true); store['lk.cfg'] = JSON.stringify({ v: { weekly_off: false } }); assert.equal(off(), false); store['lk.cfg'] = '{hỏng'; assert.equal(off(), false, 'cfg hỏng → không tắt nhầm'); delete store['lk.cfg'];

// 4) show(): dòng tiến độ + thưởng đúng một lần. Dựng khung tối thiểu cho show() (không DOM thật: ST2.mount trả về đối tượng giả).
const seen = [], rootStub = { id: '', classList: { add() {} }, querySelector: () => null, querySelectorAll: () => ({ forEach() {}, length: 0 }) };
Object.assign(ctx, { t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k]) : s), Intl, window: ctx, scrollTo() {}, Sfx: { finish() {} }, Core: { todayKey: () => 'k' }, Game: { weekDots: () => ({ on: [], today: 0, n: 0, days: [] }), runOf: () => 0 }, ST2: { mount: (view, name, d) => { seen.push(d); return rootStub; } } });
ctx.App.streak = () => 0; ctx.App.activeDays = () => new Set();
for (const k of Object.keys(store)) delete store[k];
const play = id => { hash = '#/practice/' + id; ctx.GameEnd.show({}, { chip: id, acc: 80, xp: 10 }); return seen[seen.length - 1].more; };
assert.match(play('wordle'), /Weekly|Thử thách tuần: 1\/3 game khác nhau/, 'dòng tiến độ 1/3'); assert.equal(rewards.length, 0);
assert.match(play('hive'), /2\/3/); assert.equal(rewards.length, 0);
assert.match(play('piano'), /3\/3[\s\S]*✓/); assert.equal(JSON.stringify(rewards), JSON.stringify([{ xp: WK.xp }]), 'đủ 3 game → thưởng đúng một lần'); assert.equal(toasts.length, 1);
play('rhythm'); assert.equal(rewards.length, 1, 'game thứ 4 không thưởng thêm');
const keep = JSON.stringify(store); store['lk.noweekly'] = '1'; assert.equal(play('crossword').includes('Thử thách tuần'), false, 'tắt khẩn → không dòng, không thưởng'); assert.equal(rewards.length, 1);
assert.equal(JSON.stringify({ ...store, 'lk.noweekly': undefined }), JSON.stringify({ ...JSON.parse(keep), 'lk.noweekly': undefined }), 'tắt khẩn không ghi thêm trạng thái'); delete store['lk.noweekly'];

// 5) i18n đủ 15 ngôn ngữ
const LANGS = ['ar', 'de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt', 'ru', 'th', 'tr', 'zh'], miss = [];
for (const l of LANGS) { const s = fs.readFileSync(`i18n/ui/${l}/lesson.js`, 'utf8'); for (const k of [K1, K2]) if (!s.includes(`"${k}":"`)) miss.push(`${l}: ${k}`); }
const en = fs.readFileSync('web/js/i18n/en/lesson.js', 'utf8'); for (const k of [K1, K2]) if (!en.includes(`"${k}": "`)) miss.push('en: ' + k);
assert.deepEqual(miss, [], 'thiếu bản dịch: ' + miss.join(' | '));
const fixed = JSON.parse(fs.readFileSync('scripts/i18n-fixed.json', 'utf8')); for (const k of [K1, K2]) assert.ok(fixed[k] && LANGS.every(l => fixed[k][l]), 'i18n-fixed.json đủ 13 ngôn ngữ cho: ' + k);
for (const l of LANGS) for (const k of [K1, K2]) { const v = fixed[k][l]; assert.ok((k.match(/\{\w+\}/g) || []).every(p => v.includes(p)), `${l}: giữ đủ ${(k.match(/\{\w+\}/g) || []).join(' ')} trong "${v}"`); }
console.log('✓ weekly-challenge: đếm game khác nhau, thưởng 1 lần/tuần, tuần từ T2, tắt khẩn, dòng tiến độ ở màn kết, 15 ngôn ngữ');
