// ⚡ Học từ siêu tốc (web/cpack/turbo/turbo.js chạy thật trong vm): chọn từ theo CEFR + chưa thuộc · 4 tranh khác nghĩa · lịch ôn hôm sau bằng FSRS sẵn có ·
// cờ/công tắc ở lối vào · gói lười, không thêm route vào khung · ảnh chỉ từ img.json (VImg), không TTS/SRS mới.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { appSrc } from './lib/app-src.mjs';

const rd = f => fs.readFileSync(f, 'utf8');
const DAY = 864e5, NOW = Date.UTC(2026, 11, 10, 9, 0, 0), updated = [], logs = [];
const App = { state: { cards: {}, settings: { placement: { vCefr: 'B1' } } }, addWord: async w => { const c = { word: w.word, srs: { due: 0, interval: 0, reps: 0 } }; App.state.cards[w.word.toLowerCase()] = c; return c; } };
const win = { App, console, Date, Math, JSON, Promise, Set, t: x => x, UI: {}, location: { search: '', hash: '' },
  Core: { Cards: { update: async c => updated.push(c.word) }, SRS: { review: (s, g, now) => ({ ...s, reps: (s.reps || 0) + 1, interval: g ? 1 : 0, due: now + (g ? 600e3 : 60e3) }), log: (c, g) => logs.push([c.word, g]) } } };
win.self = win.window = win; vm.createContext(win);
vm.runInContext(rd('web/cpack/turbo/turbo.js'), win);
const { Turbo } = win;
const W = (word, level, pos = 'n', vi = word + '-vi') => ({ word, level, pos, vi });
const seq = () => { let i = 0; return () => ((i = (i + 7) % 11) / 11); };

// 1. Trình độ: xếp lớp (mặc định A2)
assert.equal(Turbo.level(), 2);
App.state.settings = {}; assert.equal(Turbo.level(), 1);

// 2. Chọn từ: bỏ từ đã thuộc; đúng bậc/bậc trên trước; chưa có thẻ trước; không trùng
const words = [W('a1', 'A1'), W('b1', 'B1'), W('b2', 'B2'), W('c1', 'C1'), W('known', 'B1'), W('seen', 'B1'), W('b1', 'B1')];
const cards = { known: { srs: { interval: 30 } }, seen: { srs: { interval: 3 } } };
const o = Turbo.order(words, cards, 2, seq()).map(w => w.word);
assert.ok(!o.includes('known'), 'từ đã thuộc bị bỏ'); assert.equal(o.filter(x => x === 'b1').length, 1, 'không trùng');
assert.deepEqual(o.slice(0, 2).sort(), ['b1', 'b2']); assert.equal(o[2], 'seen', 'cùng bậc: từ đã có thẻ xếp sau từ mới');
assert.deepEqual(o.slice(3), ['a1', 'c1'], 'rồi bậc dưới, rồi bậc cao hơn');

// 3. 4 tranh: có đáp án, khác từ, khác nghĩa, ưu tiên cùng loại từ; thiếu → []
const meanOf = w => w.vi, tgt = W('apple', 'A1');
const pool = [tgt, W('pear', 'A1'), W('kiwi', 'A1'), W('plum', 'A1'), W('run', 'A1', 'v'), W('same', 'A1', 'n', 'apple-vi'), W('apple', 'B1')];
for (let k = 0; k < 20; k++) {
  const c = Turbo.choices(tgt, pool, meanOf);
  assert.equal(c.length, 4); assert.ok(c.includes(tgt)); assert.equal(new Set(c.map(w => w.word)).size, 4); assert.ok(c.every(w => w === tgt || w.vi !== 'apple-vi'));
  assert.ok(!c.some(w => w.word === 'run'), 'đủ danh từ thì không lấy động từ');
}
assert.equal(Turbo.choices(tgt, [tgt, pool[1]], meanOf).length, 0);

// 4. Lịch ôn: thẻ mới được thêm + chấm, hạn ≥ sáng mai; sai → 0; thẻ chưa đến hạn / đã thuộc giữ nguyên
assert.ok(Turbo.tomorrow(NOW) > NOW && Turbo.tomorrow(NOW) - NOW <= DAY);
App.state.cards = {};
assert.equal(await Turbo.schedule(W('cat', 'A1'), true, NOW), true);
assert.ok(App.state.cards.cat.srs.due >= Turbo.tomorrow(NOW), 'không đến hạn lại trong hôm nay'); assert.deepEqual(logs.pop(), ['cat', 2]);
await Turbo.schedule(W('dog', 'A1'), false, NOW); assert.deepEqual(logs.pop(), ['dog', 0]); assert.ok(App.state.cards.dog.srs.due >= Turbo.tomorrow(NOW));
App.state.cards.later = { word: 'later', srs: { due: NOW + 5 * DAY, interval: 5, reps: 3 } }; updated.length = 0;
assert.equal(await Turbo.schedule(W('later', 'A1'), true, NOW), false); assert.equal(App.state.cards.later.srs.due, NOW + 5 * DAY); assert.deepEqual(updated, []);

// 5. Mã nguồn: dùng lại mã sẵn có, nạp lười, cờ + công tắc, ảnh từ VImg, không đụng khung
const src = rd('web/cpack/turbo/turbo.js'), hub = rd('web/js/vocab-hub.js'), bd = rd('web/js/bundles.js'), vimg = rd('web/js/vocab-img.js');
assert.ok(/UI\.speak\(/.test(src) && /UI\.recognize\(/.test(src) && /VImg\.has\(|V\.has\(/.test(src) && /SRS\.review\(/.test(src), 'dùng lại TTS/nhận dạng/ảnh/FSRS');
assert.ok(!/speechSynthesis|SpeechRecognition|kokoro-js|\/api\//.test(src), 'không TTS/ASR/API mới');
assert.ok(/data-skip/.test(src), 'luôn bỏ qua được phần nói'); assert.ok(/new Audio\(r\.audio\)/.test(src), 'nghe lại giọng mình cạnh giọng mẫu');
assert.ok(/turbo: \['js\/i18n\/en\/turbo\.js', 'cpack\/turbo\/turbo\.js'\]/.test(bd), 'gói lười turbo');
assert.ok(/String\(c && c\.v && c\.v\.turbo\) !== '0'/.test(hub) && /turboOn\(\) && query/.test(hub), 'cfg turbo=0 tắt cả lối vào lẫn màn');
assert.ok(!/turbo/.test(appSrc()), 'không thêm route/mã vào khung app.js');
assert.ok(/if \(off1\(v\)\) return 0;\n\s*if \(api\.forced\) return 1;/.test(vimg), 'ép ảnh chỉ sau các công tắc tắt');
// 6. Nhẹ: nạp mảnh ảnh theo đợt (đủ nhóm thì dừng), chỉ tải trước thẻ kế, bản ghi giọng chỉ trong bộ nhớ và bỏ khi xong, không gửi đi
{ const asked = [], V = { ready: async l => asked.push(l.length), has: () => true, slot: () => '<img loading="lazy">' };
  win.VImg = V; App.meanOf = w => w.vi;
  const got = await Turbo.withPics(V, Array.from({ length: 144 }, (_, i) => W('w' + i, 'A1')));
  assert.ok(got.length >= 24 && asked.length === 1 && asked[0] === 24, 'một đợt đủ nhóm thì không nạp thêm'); }
assert.ok(/preload\(list\[i \+ 1\]\)/.test(src), 'chỉ tải trước thẻ kế tiếp'); assert.ok((src.match(/UI\.clearRecs\(\)/g) || []).length >= 2, 'bỏ bản ghi giọng');
assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|localStorage|Store\.set|indexedDB/.test(src), 'không lưu / không gửi bản ghi');
assert.ok(/VIMG_MAX = 800/.test(rd('web/sw.js')), 'cache ảnh của SW có trần');
console.log('✓ turbo-words: chọn từ theo CEFR/chưa thuộc · 4 tranh khác nghĩa · lịch ôn hôm sau · cờ + công tắc · gói lười');
